import request from 'supertest';
import { app } from '../../app';
import { prisma } from '../../db/prisma';
import { populateRoles } from '../../scripts/seedRoles';

/**
 * Ensures static roles (admin, recruiter, user, etc.) exist in the test DB.
 * Call this once inside `beforeAll()`.
 */
export const seedTestRoles = async () => {
  await populateRoles();
};

/**
 * Wipes all dynamic tables in foreign-key-safe order so every test starts
 * with a clean, isolated database. Call this inside `beforeEach()`.
 */
export const resetDatabase = async () => {
  await prisma.notification.deleteMany();
  await prisma.jobStatusHistory.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.job.deleteMany();
  await prisma.companyRole.deleteMany();
  await prisma.company.deleteMany();
  await prisma.educationRecord.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.user.deleteMany();
  await prisma.location.deleteMany();
};

type RegisterAndLoginOptions = {
  email?: string;
  password?: string;
  role?: 'user' | 'recruiter' | 'admin';
  firstName?: string;
  lastName?: string;
};

/**
 * Helper to register a fresh user and sign them in, returning both the user
 * payload and the `Set-Cookie` header to attach to protected requests.
 */
export const registerAndLogin = async (
  overrides: RegisterAndLoginOptions = {}
) => {
  const email = overrides.email ?? `user_${Date.now()}_${Math.random()}@test.com`;
  const password = overrides.password ?? 'Password123!';

  const registerRes = await request(app)
    .post('/api/v1/auth/register')
    .send({
      firstName: overrides.firstName ?? 'Alex',
      lastName: overrides.lastName ?? 'Morgan',
      email,
      password,
      role: overrides.role ?? 'user',
      location: {
        city: 'Dhaka',
        country: 'Bangladesh',
      },
    });

  if (registerRes.status !== 201) {
    throw new Error(
      `registerAndLogin failed during register (${registerRes.status}): ${JSON.stringify(registerRes.body)}`
    );
  }

  const loginRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password });

  if (loginRes.status !== 200) {
    throw new Error(
      `registerAndLogin failed during login (${loginRes.status}): ${JSON.stringify(loginRes.body)}`
    );
  }

  const cookies = loginRes.headers['set-cookie'];
  return {
    user: loginRes.body.data,
    cookies,
    email,
    password,
  };
};
