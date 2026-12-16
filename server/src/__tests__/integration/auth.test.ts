import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { app } from '../../app';
import { prisma } from '../../db/prisma';
import { sendEmail } from '../../utils/sendEmail';
import { uploadOnCloudinary } from '../../utils/cloudinary';
import {
  registerAndLogin,
  resetDatabase,
  seedTestRoles,
} from '../helpers/db.helper';

/**
 * FULL AUTH INTEGRATION TEST SUITE:
 * Covers every auth endpoint and middleware path against `career_connect_test`:
 * - POST  /api/v1/auth/register
 * - POST  /api/v1/auth/login
 * - GET   /api/v1/auth/logout
 * - POST  /api/v1/auth/check-email
 * - PATCH /api/v1/verifications/verify-email
 * - authenticateUser middleware (missing & invalid JWT cookies)
 */
describe('Auth API (integration)', () => {
  beforeAll(async () => {
    await seedTestRoles();
  });

  beforeEach(async () => {
    await resetDatabase();
    vi.clearAllMocks();
  });

  const validRegisterPayload = (overrides: Record<string, unknown> = {}) => ({
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@test.com',
    password: 'Password123!',
    role: 'user',
    location: { city: 'Dhaka', country: 'Bangladesh' },
    ...overrides,
  });

  describe('POST /api/v1/auth/register', () => {
    it('registers a user, hashes password in PostgreSQL, and triggers verification email', async () => {
      const payload = validRegisterPayload();

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);

      const dbUser = await prisma.user.findUnique({
        where: { email: 'jane@test.com' },
        include: {
          roles: { include: { role: true } },
          location: true,
        },
      });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.password).not.toBe('Password123!');
      expect(dbUser?.location?.city).toBe('Dhaka');
      expect(dbUser?.roles.map((r) => r.role.role)).toEqual(['user']);

      expect(sendEmail).toHaveBeenCalledTimes(1);
      expect(sendEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          emailType: 'emailVerify',
          to: 'jane@test.com',
        })
      );
    });

    it('promotes the first non-user account to admin and assigns recruiter to subsequent recruiters', async () => {
      // First account requesting non-user role becomes admin
      const firstRes = await request(app)
        .post('/api/v1/auth/register')
        .send(
          validRegisterPayload({
            email: 'first@test.com',
            role: 'recruiter',
          })
        );
      expect(firstRes.status).toBe(201);

      const firstUser = await prisma.user.findUnique({
        where: { email: 'first@test.com' },
        include: { roles: { include: { role: true } } },
      });
      expect(firstUser?.roles.map((r) => r.role.role)).toEqual(
        expect.arrayContaining(['user', 'admin'])
      );

      // Second account requesting recruiter stays recruiter
      const secondRes = await request(app)
        .post('/api/v1/auth/register')
        .send(
          validRegisterPayload({
            email: 'second@test.com',
            role: 'recruiter',
          })
        );
      expect(secondRes.status).toBe(201);

      const secondUser = await prisma.user.findUnique({
        where: { email: 'second@test.com' },
        include: { roles: { include: { role: true } } },
      });
      const secondRoles = secondUser?.roles.map((r) => r.role.role) ?? [];
      expect(secondRoles).toEqual(expect.arrayContaining(['user', 'recruiter']));
      expect(secondRoles).not.toContain('admin');
    });

    it('uploads an optional avatar via multipart form-data and stores Cloudinary URL', async () => {
      const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
      fs.mkdirSync(uploadsDir, { recursive: true });
      const uploadedFilePath = path.join(uploadsDir, 'test-avatar.png');

      try {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .field('firstName', 'Alex')
          .field('lastName', 'Avatar')
          .field('email', 'avatar@test.com')
          .field('password', 'Password123!')
          .field('role', 'user')
          .field('location[city]', 'Dhaka')
          .field('location[country]', 'Bangladesh')
          .attach('avatar', Buffer.from('fake-png-bytes'), 'test-avatar.png');

        expect(res.status).toBe(201);
        expect(uploadOnCloudinary).toHaveBeenCalledTimes(1);

        const dbUser = await prisma.user.findUnique({
          where: { email: 'avatar@test.com' },
        });
        expect(dbUser?.avatarUrl).toBe(
          'https://res.cloudinary.com/test/image/upload/sample.png'
        );
        expect(dbUser?.avatarPublicId).toBe('test-public-id');
      } finally {
        if (fs.existsSync(uploadedFilePath)) {
          fs.unlinkSync(uploadedFilePath);
        }
      }
    });

    it('rejects duplicate email registration with 400', async () => {
      const payload = validRegisterPayload({ email: 'dup@test.com' });

      await request(app).post('/api/v1/auth/register').send(payload);
      const secondRes = await request(app)
        .post('/api/v1/auth/register')
        .send(payload);

      expect(secondRes.status).toBe(400);
      expect(secondRes.body.success).toBe(false);
    });

    it('rejects invalid email or short password with 400 Zod error', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(
          validRegisterPayload({
            email: 'not-an-email',
            password: '123',
          })
        );

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.message)).toBe(true);
    });

    it('rejects an invalid role with 400', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(validRegisterPayload({ role: 'superhero' }));

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('logs in, sets HttpOnly token cookie, and authenticates /current-user', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'login@test.com',
        role: 'user',
      });

      expect(user._id).toBeTypeOf('string');
      expect(user.password).toBeUndefined();
      expect(Array.isArray(user.role)).toBe(true);
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain('token=');
      expect(cookies[0]).toContain('HttpOnly');

      const meRes = await request(app)
        .get('/api/v1/users/current-user')
        .set('Cookie', cookies);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data._id).toBe(user._id);
      expect(meRes.body.data.email).toBe('login@test.com');
    });

    it('rejects wrong password with 401', async () => {
      await registerAndLogin({
        email: 'wrongpw@test.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'wrongpw@test.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects non-existent email with 404', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'ghost@test.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('rejects a blocked user (accessStatus: false) with 401 Access Denied', async () => {
      const { user } = await registerAndLogin({
        email: 'blocked@test.com',
        password: 'Password123!',
      });

      await prisma.user.update({
        where: { id: user._id },
        data: { accessStatus: false },
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'blocked@test.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Access Denied');
    });

    it('rejects malformed login payload with 400', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'invalid-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/logout', () => {
    it('clears the token cookie so protected endpoints reject it with 401', async () => {
      const { cookies } = await registerAndLogin({ email: 'logout@test.com' });

      const logoutRes = await request(app)
        .get('/api/v1/auth/logout')
        .set('Cookie', cookies);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);

      const clearedCookies = logoutRes.headers['set-cookie'];
      expect(clearedCookies).toBeDefined();
      expect(clearedCookies[0]).toContain('token=;');

      const meRes = await request(app)
        .get('/api/v1/users/current-user')
        .set('Cookie', clearedCookies);

      expect(meRes.status).toBe(401);
    });
  });

  describe('POST /api/v1/auth/check-email', () => {
    it('returns exists: true when the email is registered', async () => {
      await registerAndLogin({ email: 'taken@test.com' });

      const res = await request(app)
        .post('/api/v1/auth/check-email')
        .send({ email: 'taken@test.com' });

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual({ exists: true });
    });

    it('returns exists: false when the email is available', async () => {
      const res = await request(app)
        .post('/api/v1/auth/check-email')
        .send({ email: 'available@test.com' });

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual({ exists: false });
    });

    it('rejects missing email with 400', async () => {
      const res = await request(app).post('/api/v1/auth/check-email').send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/v1/verifications/verify-email', () => {
    it('verifies a valid unexpired token and clears token fields in PostgreSQL', async () => {
      const { user } = await registerAndLogin({ email: 'verify@test.com' });
      const validToken = 'valid-verify-token-123';

      await prisma.user.update({
        where: { id: user._id },
        data: {
          isEmailVerified: false,
          emailVerifyToken: validToken,
          emailVerifyTokenExpiry: new Date(Date.now() + 5 * 60 * 1000),
        },
      });

      const res = await request(app)
        .patch('/api/v1/verifications/verify-email')
        .send({ token: validToken });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const updated = await prisma.user.findUnique({ where: { id: user._id } });
      expect(updated?.isEmailVerified).toBe(true);
      expect(updated?.emailVerifyToken).toBeNull();
      expect(updated?.emailVerifyTokenExpiry).toBeNull();
    });

    it('rejects an invalid verification token with 404', async () => {
      const res = await request(app)
        .patch('/api/v1/verifications/verify-email')
        .send({ token: 'does-not-exist' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('rejects an expired verification token with 404', async () => {
      const { user } = await registerAndLogin({ email: 'expired@test.com' });
      const expiredToken = 'expired-token-123';

      await prisma.user.update({
        where: { id: user._id },
        data: {
          emailVerifyToken: expiredToken,
          emailVerifyTokenExpiry: new Date(Date.now() - 60 * 1000),
        },
      });

      const res = await request(app)
        .patch('/api/v1/verifications/verify-email')
        .send({ token: expiredToken });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('authenticateUser middleware', () => {
    it('rejects protected routes without a cookie (401)', async () => {
      const res = await request(app).get('/api/v1/users/current-user');
      expect(res.status).toBe(401);
    });

    it('rejects protected routes with an invalid/tampered JWT cookie (401)', async () => {
      const res = await request(app)
        .get('/api/v1/users/current-user')
        .set('Cookie', ['token=invalid.jwt.token']);

      expect(res.status).toBe(401);
    });
  });
});
