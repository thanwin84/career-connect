import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { app } from '../../app';
import { prisma } from '../../db/prisma';
import * as embeddingsUtil from '../../utils/embeddings';
import { upsertJobEmbedding } from '../../service/jobEmbedding.service';
import {
  registerAndLogin,
  resetDatabase,
  seedTestRoles,
} from '../helpers/db.helper';

/**
 * FULL JOBS API INTEGRATION TEST SUITE:
 * Covers all 6 endpoints in `server/src/routes/job.route.ts`:
 * - POST   /api/v1/jobs
 * - GET    /api/v1/jobs/all-jobs
 * - GET    /api/v1/jobs
 * - GET    /api/v1/jobs/:id
 * - PATCH  /api/v1/jobs/:id
 * - DELETE /api/v1/jobs/:id
 */
describe('Jobs API (integration)', () => {
  beforeAll(async () => {
    await seedTestRoles();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  const sampleJobBody = (
    companyId?: string,
    overrides: Record<string, unknown> = {}
  ) => ({
    ...(companyId ? { companyId } : {}),
    position: 'Backend Engineer',
    description:
      '<p>We are looking for a <strong>Backend Engineer</strong> to build scalable APIs with Node.js and PostgreSQL.</p>',
    jobType: 'full-time',
    jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
    salary: { min: 60000, max: 90000 },
    experianceLevel: 'mid',
    openRoles: 2,
    applicationDeadline: '2026-12-31T00:00:00.000Z',
    ...overrides,
  });

  const createTestCompany = async (adminID: string, name: string) => {
    const res = await request(app)
      .post('/api/v1/companies')
      .send({
        name,
        location: { city: 'Dhaka', country: 'Bangladesh' },
        adminID,
      });
    expect(res.status).toBe(201);
    return res.body.data._id as string;
  };

  describe('POST /api/v1/jobs', () => {
    it('blocks unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/v1/jobs').send({});
      expect(res.status).toBe(401);
    });

    it('blocks a regular user without job:create permission (403)', async () => {
      // First account in an empty DB becomes admin in registerUser(), so seed one admin first
      await registerAndLogin({ email: 'first-admin@test.com', role: 'admin' });
      const { cookies } = await registerAndLogin({
        email: 'candidate@test.com',
        role: 'user',
      });

      const res = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send({});

      expect(res.status).toBe(403);
    });

    it('allows a recruiter with explicit companyId to create a job and persists it in PostgreSQL', async () => {
      await registerAndLogin({ email: 'first-admin@test.com', role: 'admin' });
      const { user, cookies } = await registerAndLogin({
        email: 'recruiter@test.com',
        role: 'recruiter',
      });
      const companyId = await createTestCompany(user._id, 'Acme Engineering');

      const res = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(companyId));

      expect(res.status).toBe(201);
      expect(res.body.job.position).toBe('Backend Engineer');
      expect(res.body.job.jobType).toBe('full-time');
      expect(res.body.job.salary).toEqual({ min: 60000, max: 90000 });

      const dbJob = await prisma.job.findUnique({
        where: { id: res.body.job._id },
      });
      expect(dbJob).not.toBeNull();
      expect(dbJob?.jobType).toBe('full_time');
    });

    it('auto-resolves the recruiter company when companyId is omitted', async () => {
      await registerAndLogin({ email: 'first-admin@test.com', role: 'admin' });
      const { user, cookies } = await registerAndLogin({
        email: 'recruiter-auto@test.com',
        role: 'recruiter',
      });
      const companyId = await createTestCompany(user._id, 'Auto Company');

      const res = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(undefined, { position: 'Platform Engineer' }));

      expect(res.status).toBe(201);
      expect(res.body.job.company._id).toBe(companyId);
    });

    it('returns 400 when no companyId is provided and user owns no company', async () => {
      const { cookies } = await registerAndLogin({
        email: 'no-company@test.com',
        role: 'recruiter',
      });

      const res = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(undefined));

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/company is required/i);
    });

    it('returns 400 when required job fields are missing', async () => {
      const { cookies } = await registerAndLogin({
        email: 'recruiter-invalid@test.com',
        role: 'recruiter',
      });

      const res = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send({ position: 'Incomplete Job' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('sanitizes unsafe HTML tags in job description and rejects empty rich-text', async () => {
      await registerAndLogin({ email: 'first-admin@test.com', role: 'admin' });
      const { user, cookies } = await registerAndLogin({
        email: 'recruiter-xss@test.com',
        role: 'recruiter',
      });
      const companyId = await createTestCompany(user._id, 'Safe Co');

      // Empty HTML tags should fail 20-char plain-text validation
      const emptyRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(companyId, { description: '<p>   </p>' }));
      expect(emptyRes.status).toBe(400);

      // Script tags should be stripped while safe formatting tags are preserved
      const xssRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            description:
              '<h2>About the role</h2><p>Build <strong>reliable</strong> APIs with our engineering team.</p><script>alert("xss")</script>',
          })
        );
      expect(xssRes.status).toBe(201);
      expect(xssRes.body.job.description).toContain('<h2>About the role</h2>');
      expect(xssRes.body.job.description).toContain('<strong>reliable</strong>');
      expect(xssRes.body.job.description).not.toContain('<script>');
      expect(xssRes.body.job.description).not.toContain('alert("xss")');
    });
  });

  describe('GET /api/v1/jobs/all-jobs', () => {
    it('fetches public jobs with search, location, jobType, salary, experience, sorting, and pagination', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'poster@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Global Tech');

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Alpha Backend Developer',
            jobType: 'remote',
            experianceLevel: 'senior',
            jobLocation: { city: 'London', country: 'UK' },
            salary: { min: 100000, max: 140000 },
          })
        );

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Zeta Frontend Intern',
            jobType: 'internship',
            experianceLevel: 'entry',
            jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
            salary: { min: 20000, max: 35000 },
          })
        );

      // Unauthenticated public fetch with sorting + pagination
      const allRes = await request(app).get(
        '/api/v1/jobs/all-jobs?page=1&limit=1&sort=a-z'
      );
      expect(allRes.status).toBe(200);
      expect(allRes.body.data.jobs).toHaveLength(1);
      expect(allRes.body.data.jobs[0].position).toBe('Alpha Backend Developer');
      expect(allRes.body.data.pagination).toEqual({
        totalPages: 2,
        currentPage: 1,
        totalItems: 2,
      });

      // Filter by search + location + jobType + experience + salary range
      const filteredRes = await request(app).get(
        '/api/v1/jobs/all-jobs?search=backend&location=london&jobType=remote&experianceLevel=senior&minSalary=90000&maxSalary=150000'
      );
      expect(filteredRes.status).toBe(200);
      expect(filteredRes.body.data.jobs).toHaveLength(1);
      expect(filteredRes.body.data.jobs[0].position).toBe(
        'Alpha Backend Developer'
      );
    });
  });

  describe('GET /api/v1/jobs', () => {
    it('blocks unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/v1/jobs');
      expect(res.status).toBe(401);
    });

    it('returns only own jobs for a recruiter and all jobs for an admin, with filters', async () => {
      const admin = await registerAndLogin({
        email: 'admin-owner@test.com',
        role: 'admin',
      });
      const recA = await registerAndLogin({
        email: 'recruiter-a@test.com',
        role: 'recruiter',
      });
      const recB = await registerAndLogin({
        email: 'recruiter-b@test.com',
        role: 'recruiter',
      });

      const compA = await createTestCompany(recA.user._id, 'Company A');
      const compB = await createTestCompany(recB.user._id, 'Company B');

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', recA.cookies)
        .send(
          sampleJobBody(compA, {
            position: 'RecA Fulltime Role',
            jobType: 'full-time',
          })
        );

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', recA.cookies)
        .send(
          sampleJobBody(compA, {
            position: 'RecA Remote Role',
            jobType: 'remote',
          })
        );

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', recB.cookies)
        .send(
          sampleJobBody(compB, {
            position: 'RecB Hybrid Role',
            jobType: 'hybrid',
          })
        );

      // Recruiter A only sees their own 2 jobs
      const recARes = await request(app)
        .get('/api/v1/jobs')
        .set('Cookie', recA.cookies);
      expect(recARes.status).toBe(200);
      expect(recARes.body.data.jobs).toHaveLength(2);

      // Recruiter A filtering by jobType & search
      const recAFiltered = await request(app)
        .get('/api/v1/jobs?jobType=remote&search=RecA')
        .set('Cookie', recA.cookies);
      expect(recAFiltered.status).toBe(200);
      expect(recAFiltered.body.data.jobs).toHaveLength(1);
      expect(recAFiltered.body.data.jobs[0].position).toBe('RecA Remote Role');

      // Admin sees all 3 jobs across recruiters
      const adminRes = await request(app)
        .get('/api/v1/jobs')
        .set('Cookie', admin.cookies);
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.data.jobs).toHaveLength(3);
    });
  });

  describe('GET /api/v1/jobs/:id', () => {
    it('fetches a single job by ID publicly with company and creator info', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'single-job@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Single Co');

      const createRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(companyId));
      const jobId = createRes.body.job._id;

      const res = await request(app).get(`/api/v1/jobs/${jobId}`);
      expect(res.status).toBe(200);
      expect(res.body.data.job._id).toBe(jobId);
      expect(res.body.data.job.company.name).toBe('Single Co');
      expect(res.body.data.job.createdBy.email).toBe('single-job@test.com');
    });

    it('returns 404 for a non-existent valid UUID', async () => {
      const res = await request(app).get(
        '/api/v1/jobs/00000000-0000-0000-0000-000000000000'
      );
      expect(res.status).toBe(404);
    });

    it('returns 400 for an invalid non-UUID job ID', async () => {
      const res = await request(app).get('/api/v1/jobs/not-a-uuid');
      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/v1/jobs/:id', () => {
    it('blocks unauthenticated requests with 401', async () => {
      const res = await request(app)
        .patch('/api/v1/jobs/00000000-0000-0000-0000-000000000000')
        .send({ position: 'Updated' });
      expect(res.status).toBe(401);
    });

    it('partially updates a job and persists changes in PostgreSQL', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'updater@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Update Co');

      const createRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(companyId));
      const jobId = createRes.body.job._id;

      const patchRes = await request(app)
        .patch(`/api/v1/jobs/${jobId}`)
        .set('Cookie', cookies)
        .send({
          position: 'Principal Backend Engineer',
          jobType: 'part-time',
          openRoles: 5,
          salary: { min: 110000, max: 160000 },
          jobLocation: { city: 'Chittagong', country: 'Bangladesh' },
        });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body.job.position).toBe('Principal Backend Engineer');
      expect(patchRes.body.job.jobType).toBe('part-time');
      expect(patchRes.body.job.openRoles).toBe(5);
      expect(patchRes.body.job.salary).toEqual({ min: 110000, max: 160000 });

      const dbJob = await prisma.job.findUnique({
        where: { id: jobId },
        include: { jobLocation: true },
      });
      expect(dbJob?.position).toBe('Principal Backend Engineer');
      expect(dbJob?.jobType).toBe('part_time');
      expect(dbJob?.jobLocation?.city).toBe('Chittagong');
    });

    it('returns 404 when updating a non-existent job UUID', async () => {
      const { cookies } = await registerAndLogin({
        email: 'updater-404@test.com',
        role: 'admin',
      });

      const res = await request(app)
        .patch('/api/v1/jobs/00000000-0000-0000-0000-000000000000')
        .set('Cookie', cookies)
        .send({ position: 'Ghost Job' });

      expect(res.status).toBe(404);
    });

    it('returns 400 when updating with invalid jobType or invalid UUID', async () => {
      const { cookies } = await registerAndLogin({
        email: 'updater-400@test.com',
        role: 'admin',
      });

      const badIdRes = await request(app)
        .patch('/api/v1/jobs/not-a-uuid')
        .set('Cookie', cookies)
        .send({ position: 'Updated' });
      expect(badIdRes.status).toBe(400);

      const badBodyRes = await request(app)
        .patch('/api/v1/jobs/00000000-0000-0000-0000-000000000000')
        .set('Cookie', cookies)
        .send({ jobType: 'freelance-invalid' });
      expect(badBodyRes.status).toBe(400);
    });
  });

  describe('DELETE /api/v1/jobs/:id', () => {
    it('blocks unauthenticated requests with 401', async () => {
      const res = await request(app).delete(
        '/api/v1/jobs/00000000-0000-0000-0000-000000000000'
      );
      expect(res.status).toBe(401);
    });

    it('deletes an existing job and removes it from PostgreSQL', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'deleter@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Delete Co');

      const createRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(sampleJobBody(companyId));
      const jobId = createRes.body.job._id;

      const delRes = await request(app)
        .delete(`/api/v1/jobs/${jobId}`)
        .set('Cookie', cookies);

      expect(delRes.status).toBe(200);

      const dbJob = await prisma.job.findUnique({ where: { id: jobId } });
      expect(dbJob).toBeNull();
    });

    it('returns 404 when deleting a non-existent job UUID', async () => {
      const { cookies } = await registerAndLogin({
        email: 'deleter-404@test.com',
        role: 'admin',
      });

      const res = await request(app)
        .delete('/api/v1/jobs/00000000-0000-0000-0000-000000000000')
        .set('Cookie', cookies);

      expect(res.status).toBe(404);
    });

    it('returns 400 when deleting with an invalid non-UUID job ID', async () => {
      const { cookies } = await registerAndLogin({
        email: 'deleter-400@test.com',
        role: 'admin',
      });

      const res = await request(app)
        .delete('/api/v1/jobs/not-a-uuid')
        .set('Cookie', cookies);

      expect(res.status).toBe(400);
    });
  });

  describe('Semantic Job Search (pgvector)', () => {
    const makeBasisVector = (
      primaryIdx: number,
      secondaryIdx?: number,
      secondaryWeight = 0
    ) => {
      const vec = new Array<number>(embeddingsUtil.EMBEDDING_DIMENSIONS).fill(0);
      vec[primaryIdx] = 1;
      if (secondaryIdx !== undefined) {
        vec[secondaryIdx] = secondaryWeight;
      }
      return embeddingsUtil.normalizeVector(vec);
    };

    it('ranks jobs semantically using pgvector cosine distance and respects structured filters', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'semantic-recruiter@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Semantic Labs');

      const backendJobRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Platform API Architect',
            description:
              '<p>Design distributed microservices, relational databases, and high-throughput servers.</p>',
            jobType: 'remote',
            jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
          })
        );
      const designJobRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Brand Visual Designer',
            description:
              '<p>Create marketing illustrations, typography guidelines, and print brochures.</p>',
            jobType: 'remote',
            jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
          })
        );
      const onsiteBackendRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Server Systems Engineer',
            description:
              '<p>Build REST services and tune SQL queries for enterprise banking.</p>',
            jobType: 'full-time',
            jobLocation: { city: 'Sylhet', country: 'Bangladesh' },
          })
        );

      const backendId = backendJobRes.body.job._id;
      const designId = designJobRes.body.job._id;
      const onsiteId = onsiteBackendRes.body.job._id;

      await upsertJobEmbedding(backendId, makeBasisVector(0));
      await upsertJobEmbedding(onsiteId, makeBasisVector(0, 1, 0.3));
      await upsertJobEmbedding(designId, makeBasisVector(5));

      const spy = vi
        .spyOn(embeddingsUtil, 'generateEmbedding')
        .mockResolvedValue(makeBasisVector(0));

      try {
        const semanticRes = await request(app)
          .get('/api/v1/jobs/all-jobs')
          .query({ search: 'Node.js developer', mode: 'semantic' });

        expect(semanticRes.status).toBe(200);
        expect(semanticRes.body.data.searchMode).toBe('semantic');
        expect(semanticRes.body.data.jobs).toHaveLength(2);
        expect(semanticRes.body.data.jobs[0]._id).toBe(backendId);
        expect(semanticRes.body.data.jobs[0].matchScore).toBeGreaterThanOrEqual(
          70
        );
        expect(semanticRes.body.data.jobs[1]._id).toBe(onsiteId);

        const filteredRes = await request(app)
          .get('/api/v1/jobs/all-jobs')
          .query({
            search: 'Node.js developer',
            mode: 'semantic',
            jobType: 'remote',
          });

        expect(filteredRes.status).toBe(200);
        expect(filteredRes.body.data.searchMode).toBe('semantic');
        expect(filteredRes.body.data.jobs).toHaveLength(1);
        expect(filteredRes.body.data.jobs[0]._id).toBe(backendId);

        const keywordRes = await request(app)
          .get('/api/v1/jobs/all-jobs')
          .query({ search: 'Brand Visual', mode: 'keyword' });

        expect(keywordRes.status).toBe(200);
        expect(keywordRes.body.data.searchMode).toBe('keyword');
        expect(keywordRes.body.data.jobs).toHaveLength(1);
        expect(keywordRes.body.data.jobs[0]._id).toBe(designId);
      } finally {
        spy.mockRestore();
      }
    });

    it('gracefully falls back to keyword search when embedding generation returns null', async () => {
      const { user, cookies } = await registerAndLogin({
        email: 'fallback-recruiter@test.com',
        role: 'admin',
      });
      const companyId = await createTestCompany(user._id, 'Fallback Corp');

      await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', cookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Kotlin Android Engineer',
          })
        );

      const spy = vi
        .spyOn(embeddingsUtil, 'generateEmbedding')
        .mockResolvedValue(null);

      try {
        const res = await request(app)
          .get('/api/v1/jobs/all-jobs')
          .query({ search: 'Kotlin', mode: 'semantic' });

        expect(res.status).toBe(200);
        expect(res.body.data.searchMode).toBe('keyword');
        expect(res.body.data.jobs).toHaveLength(1);
        expect(res.body.data.jobs[0].position).toBe('Kotlin Android Engineer');
      } finally {
        spy.mockRestore();
      }
    });

    it('recommends jobs for a saved resume, enforces ownership, and omits internal rankingScore', async () => {
      const { user: recruiter, cookies: recruiterCookies } =
        await registerAndLogin({
          email: 'rec-match@test.com',
          role: 'admin',
        });
      const companyId = await createTestCompany(
        recruiter._id,
        'Match Engine Co'
      );

      const fullStackRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', recruiterCookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Full Stack TypeScript Engineer',
            description:
              '<p>Build React, Next.js, Node.js, and PostgreSQL web applications with Docker.</p>',
            jobType: 'remote',
          })
        );
      const designRes = await request(app)
        .post('/api/v1/jobs')
        .set('Cookie', recruiterCookies)
        .send(
          sampleJobBody(companyId, {
            position: 'Print Editorial Illustrator',
            description: '<p>Create book covers and print layouts.</p>',
            jobType: 'full-time',
          })
        );

      const fullStackId = fullStackRes.body.job._id;
      const designId = designRes.body.job._id;

      await upsertJobEmbedding(fullStackId, makeBasisVector(2));
      await upsertJobEmbedding(designId, makeBasisVector(7));

      const { cookies: candidateCookies } = await registerAndLogin({
        email: 'candidate-match@test.com',
        role: 'user',
      });
      const { cookies: otherCookies } = await registerAndLogin({
        email: 'other-user@test.com',
        role: 'user',
      });

      const createResumeRes = await request(app)
        .post('/api/v1/resumes')
        .set('Cookie', candidateCookies)
        .send({ title: 'My Full Stack CV', templateId: 'modern_pro' });
      const resumeId = createResumeRes.body.data.resume.id;

      await request(app)
        .patch(`/api/v1/resumes/${resumeId}`)
        .set('Cookie', candidateCookies)
        .send({
          content: {
            personalInfo: {
              fullName: 'Candidate One',
              headline: 'Full Stack Developer',
            },
            summary: {
              heading: 'Summary',
              text: 'Experienced with React, TypeScript, Node.js, and PostgreSQL.',
            },
            skills: {
              technical: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
              soft: [],
            },
          },
        });

      // Unauthenticated blocked
      const unauthRes = await request(app).get(
        `/api/v1/jobs/match-resume/${resumeId}`
      );
      expect(unauthRes.status).toBe(401);

      // Ownership isolation enforced
      const intruderRes = await request(app)
        .get(`/api/v1/jobs/match-resume/${resumeId}`)
        .set('Cookie', otherCookies);
      expect(intruderRes.status).toBe(404);

      const embSpy = vi
        .spyOn(embeddingsUtil, 'generateEmbedding')
        .mockResolvedValue(makeBasisVector(2));

      try {
        const matchRes = await request(app)
          .get(`/api/v1/jobs/match-resume/${resumeId}`)
          .set('Cookie', candidateCookies)
          .query({ jobType: 'remote' });

        expect(matchRes.status).toBe(200);
        expect(matchRes.body.data.searchMode).toBe('resume-match');
        expect(matchRes.body.data.resume.id).toBe(resumeId);
        expect(matchRes.body.data.jobs).toHaveLength(1);

        const topJob = matchRes.body.data.jobs[0];
        expect(topJob._id).toBe(fullStackId);
        expect(topJob.matchScore).toBeGreaterThanOrEqual(75);
        expect(topJob.matchScore).toBeLessThanOrEqual(99);
        expect(topJob.matchLabel).toBe('Strong Match');
        expect(topJob.rankingScore).toBeUndefined();

        // Explain Match endpoint (heuristic fallback when GEMINI_API_KEY is absent in test env)
        const prevKey = process.env.GEMINI_API_KEY;
        delete process.env.GEMINI_API_KEY;
        try {
          const fitRes = await request(app)
            .post(`/api/v1/jobs/${fullStackId}/fit-explanation`)
            .set('Cookie', candidateCookies)
            .send({ resumeId });

          expect(fitRes.status).toBe(200);
          expect(fitRes.body.data.explanation.source).toBe('heuristic');
          expect(fitRes.body.data.explanation.matchedSkills).toEqual(
            expect.arrayContaining(['React', 'Node.js', 'PostgreSQL'])
          );
          expect(fitRes.body.data.explanation.missingSkills).toContain(
            'Docker'
          );
        } finally {
          if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
        }
      } finally {
        embSpy.mockRestore();
      }
    });
  });
});
