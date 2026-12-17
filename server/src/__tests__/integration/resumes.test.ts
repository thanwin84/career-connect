import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { app } from '../../app';
import { prisma } from '../../db/prisma';
import {
  registerAndLogin,
  resetDatabase,
  seedTestRoles,
} from '../helpers/db.helper';

describe('Resumes API & Job Application Snapshot (integration)', () => {
  beforeAll(async () => {
    await seedTestRoles();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  it('blocks unauthenticated access with 401', async () => {
    const listRes = await request(app).get('/api/v1/resumes');
    expect(listRes.status).toBe(401);

    const createRes = await request(app)
      .post('/api/v1/resumes')
      .send({ title: 'Blocked' });
    expect(createRes.status).toBe(401);
  });

  it('creates a blank resume, lists it, updates all sections, duplicates, and deletes it', async () => {
    const { cookies } = await registerAndLogin({
      firstName: 'Farhana',
      lastName: 'Rahman',
      email: 'farhana@test.com',
      role: 'user',
    });

    // 1. Create blank resume
    const createRes = await request(app)
      .post('/api/v1/resumes')
      .set('Cookie', cookies)
      .send({
        title: 'Software Engineer CV',
        templateId: 'traditional_bd',
        source: 'blank',
      });

    expect(createRes.status).toBe(201);
    const resume = createRes.body.data.resume;
    expect(resume.title).toBe('Software Engineer CV');
    expect(resume.templateId).toBe('traditional_bd');
    expect(resume.isDefault).toBe(true);
    expect(resume.themeConfig.showPhoto).toBe(true);
    expect(resume.content.summary.heading).toBe('Career Objective');

    // 2. Update with full sections, template switch, and custom section order
    const patchRes = await request(app)
      .patch(`/api/v1/resumes/${resume.id}`)
      .set('Cookie', cookies)
      .send({
        title: 'Senior Frontend CV',
        templateId: 'modern_pro',
        sectionOrder: [
          'summary',
          'skills',
          'experience',
          'education',
          'projects',
          'certifications',
          'languages',
          'references',
          'custom-1',
        ],
        hiddenSections: ['certifications'],
        themeConfig: {
          accentColor: '#0f766e',
          photoPosition: 'sidebar',
          photoShape: 'circle',
        },
        content: {
          personalInfo: {
            fullName: 'Farhana Rahman',
            headline: 'Frontend Engineer',
            email: 'farhana@test.com',
            phone: '+8801711000000',
            address: 'Dhanmondi, Dhaka, Bangladesh',
            dateOfBirth: '1997-05-14',
            nationality: 'Bangladeshi',
            showPersonalDetails: true,
          },
          summary: {
            heading: 'Professional Summary',
            text: 'Experienced React & TypeScript engineer.',
          },
          experience: [
            {
              id: 'exp-1',
              company: 'Dhaka Tech Ltd',
              position: 'Software Engineer',
              location: 'Dhaka',
              startDate: 'Jan 2022',
              endDate: '',
              current: true,
              responsibilities: 'Built scalable React applications.',
            },
          ],
          education: [
            {
              id: 'edu-1',
              institution: 'BUET',
              degree: 'B.Sc. in CSE',
              department: 'Computer Science & Engineering',
              result: 'CGPA 3.82 / 4.00',
              startYear: '2017',
              graduationYear: '2021',
              currentlyStudying: false,
            },
          ],
          skills: {
            technical: ['React', 'TypeScript', 'Node.js'],
            soft: ['Leadership', 'Communication'],
          },
          projects: [
            {
              id: 'proj-1',
              name: 'Career Connect',
              technologies: ['React', 'Prisma'],
              link: 'https://career-connect.example.com',
              description: 'Full-stack job portal.',
            },
          ],
          certifications: [
            {
              id: 'cert-1',
              name: 'AWS Certified Developer',
              issuer: 'Amazon',
              date: '2024',
            },
          ],
          languages: [
            { id: 'lang-1', language: 'Bengali', proficiency: 'Native' },
            { id: 'lang-2', language: 'English', proficiency: 'Fluent' },
          ],
          references: {
            availableOnRequest: false,
            items: [
              {
                id: 'ref-1',
                name: 'Dr. Mahmud Hasan',
                designation: 'Professor',
                organization: 'BUET',
                email: 'mahmud@buet.ac.bd',
                phone: '+8801700000001',
              },
            ],
          },
          customSections: [
            {
              id: 'custom-1',
              title: 'Awards & Honors',
              items: [
                {
                  id: 'award-1',
                  heading: 'Dean List Award',
                  subheading: 'BUET',
                  date: '2020',
                  description: 'Awarded for academic excellence.',
                },
              ],
            },
          ],
        },
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.resume.title).toBe('Senior Frontend CV');
    expect(patchRes.body.data.resume.templateId).toBe('modern_pro');
    expect(patchRes.body.data.resume.content.education[0].result).toBe(
      'CGPA 3.82 / 4.00'
    );
    expect(patchRes.body.data.resume.content.customSections).toHaveLength(1);

    // 3. Duplicate resume
    const dupRes = await request(app)
      .post(`/api/v1/resumes/${resume.id}/duplicate`)
      .set('Cookie', cookies);

    expect(dupRes.status).toBe(201);
    const copy = dupRes.body.data.resume;
    expect(copy.title).toBe('Senior Frontend CV (Copy)');
    expect(copy.isDefault).toBe(false);
    expect(copy.content.personalInfo.fullName).toBe('Farhana Rahman');

    // 4. List returns both resumes
    const listRes = await request(app)
      .get('/api/v1/resumes')
      .set('Cookie', cookies);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.resumes).toHaveLength(2);

    // 5. Delete original default resume -> promotes copy to default
    const delRes = await request(app)
      .delete(`/api/v1/resumes/${resume.id}`)
      .set('Cookie', cookies);
    expect(delRes.status).toBe(200);

    const remainingCopy = await prisma.resume.findUnique({
      where: { id: copy.id },
    });
    expect(remainingCopy?.isDefault).toBe(true);
  });

  it('prefills resume from existing Career Connect profile and education records', async () => {
    const { user, cookies } = await registerAndLogin({
      firstName: 'Tanvir',
      lastName: 'Ahmed',
      email: 'tanvir@test.com',
      role: 'user',
    });

    await prisma.user.update({
      where: { id: user._id },
      data: {
        phoneNumber: '+8801812345678',
        avatarUrl: 'https://res.cloudinary.com/test/image/upload/avatar.png',
      },
    });

    await prisma.educationRecord.create({
      data: {
        userId: user._id,
        school: 'University of Dhaka',
        department: 'Software Engineering',
        degree: 'BSSE',
        startMonth: 'January',
        startYear: '2018',
        endMonth: 'December',
        endYear: '2022',
        currentlyStudying: false,
      },
    });

    const createRes = await request(app)
      .post('/api/v1/resumes')
      .set('Cookie', cookies)
      .send({
        source: 'profile',
        templateId: 'traditional_bd',
      });

    expect(createRes.status).toBe(201);
    const resume = createRes.body.data.resume;
    expect(resume.title).toBe('Tanvir Ahmed - Resume');
    expect(resume.photoUrl).toBe(
      'https://res.cloudinary.com/test/image/upload/avatar.png'
    );
    expect(resume.content.personalInfo.fullName).toBe('Tanvir Ahmed');
    expect(resume.content.personalInfo.email).toBe('tanvir@test.com');
    expect(resume.content.personalInfo.phone).toBe('+8801812345678');
    expect(resume.content.personalInfo.address).toContain('Dhaka, Bangladesh');
    expect(resume.content.personalInfo.nationality).toBe('Bangladeshi');
    expect(resume.content.education).toHaveLength(1);
    expect(resume.content.education[0].institution).toBe('University of Dhaka');
    expect(resume.content.education[0].degree).toBe('BSSE');
  });

  it('enforces ownership isolation between users', async () => {
    const userA = await registerAndLogin({ email: 'owner@test.com' });
    const userB = await registerAndLogin({ email: 'intruder@test.com' });

    const createRes = await request(app)
      .post('/api/v1/resumes')
      .set('Cookie', userA.cookies)
      .send({ title: 'Private Resume' });
    const resumeId = createRes.body.data.resume.id;

    const getRes = await request(app)
      .get(`/api/v1/resumes/${resumeId}`)
      .set('Cookie', userB.cookies);
    expect(getRes.status).toBe(404);

    const patchRes = await request(app)
      .patch(`/api/v1/resumes/${resumeId}`)
      .set('Cookie', userB.cookies)
      .send({ title: 'Hacked' });
    expect(patchRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/v1/resumes/${resumeId}`)
      .set('Cookie', userB.cookies);
    expect(delRes.status).toBe(404);
  });

  it('uploads and removes a resume profile photo and rejects non-image uploads', async () => {
    const { cookies } = await registerAndLogin({ email: 'photo@test.com' });

    const createRes = await request(app)
      .post('/api/v1/resumes')
      .set('Cookie', cookies)
      .send({ title: 'Photo Resume' });
    const resumeId = createRes.body.data.resume.id;

    const uploadRes = await request(app)
      .post(`/api/v1/resumes/${resumeId}/photo`)
      .set('Cookie', cookies)
      .attach('photo', Buffer.from('fake-image-bytes'), {
        filename: 'portrait.png',
        contentType: 'image/png',
      });

    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.data.resume.photoUrl).toContain('cloudinary.com');
    expect(uploadRes.body.data.resume.themeConfig.showPhoto).toBe(true);

    const badMimeRes = await request(app)
      .post(`/api/v1/resumes/${resumeId}/photo`)
      .set('Cookie', cookies)
      .attach('photo', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(badMimeRes.status).toBe(400);

    const removeRes = await request(app)
      .delete(`/api/v1/resumes/${resumeId}/photo`)
      .set('Cookie', cookies);
    expect(removeRes.status).toBe(200);
    expect(removeRes.body.data.resume.photoUrl).toBeNull();
  });

  it('attaches an immutable resume snapshot to a job application that survives resume edits and deletion', async () => {
    // Seed admin + recruiter + candidate
    await registerAndLogin({ email: 'admin@test.com', role: 'admin' });
    const recruiter = await registerAndLogin({
      email: 'recruiter@test.com',
      role: 'recruiter',
    });
    const candidate = await registerAndLogin({
      firstName: 'Nadia',
      lastName: 'Islam',
      email: 'nadia@test.com',
      role: 'user',
    });

    // Create company & job
    const compRes = await request(app)
      .post('/api/v1/companies')
      .send({
        name: 'BD Softworks',
        location: { city: 'Dhaka', country: 'Bangladesh' },
        adminID: recruiter.user._id,
      });
    expect(compRes.status).toBe(201);

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Cookie', recruiter.cookies)
      .send({
        companyId: compRes.body.data._id,
        position: 'Full Stack Developer',
        description:
          '<p>Looking for a skilled Full Stack Developer to join our Dhaka team.</p>',
        jobType: 'full-time',
        jobLocation: { city: 'Dhaka', country: 'Bangladesh' },
        salary: { min: 50000, max: 80000 },
        experianceLevel: 'mid',
        openRoles: 1,
        applicationDeadline: '2026-12-31T00:00:00.000Z',
      });
    expect(jobRes.status).toBe(201);
    const jobId = jobRes.body.job._id;

    // Candidate creates resume
    const resumeRes = await request(app)
      .post('/api/v1/resumes')
      .set('Cookie', candidate.cookies)
      .send({
        title: 'Nadia BD CV v1',
        source: 'profile',
        templateId: 'traditional_bd',
      });
    const resumeId = resumeRes.body.data.resume.id;

    // Candidate applies with resumeId
    const applyRes = await request(app)
      .post('/api/v1/job-applications')
      .set('Cookie', candidate.cookies)
      .send({ jobId, resumeId });

    expect(applyRes.status).toBe(201);
    const application = applyRes.body.data.jobApplication;
    expect(application.resumeId).toBe(resumeId);
    expect(application.resumeSnapshot.title).toBe('Nadia BD CV v1');
    expect(application.resumeSnapshot.content.personalInfo.fullName).toBe(
      'Nadia Islam'
    );

    // Candidate deletes the resume afterwards
    const delRes = await request(app)
      .delete(`/api/v1/resumes/${resumeId}`)
      .set('Cookie', candidate.cookies);
    expect(delRes.status).toBe(200);

    // Recruiter fetches applications and still sees the exact submitted snapshot
    const appsRes = await request(app)
      .get(`/api/v1/job-applications?recruiterId=${recruiter.user._id}`)
      .set('Cookie', recruiter.cookies);

    expect(appsRes.status).toBe(200);
    const fetchedApp = appsRes.body.data.jobApplications[0];
    expect(fetchedApp.resumeId).toBeNull();
    expect(fetchedApp.resumeSnapshot.title).toBe('Nadia BD CV v1');
    expect(fetchedApp.resumeSnapshot.content.personalInfo.fullName).toBe(
      'Nadia Islam'
    );
  });

  it('imports a text-based PDF resume into a structured editable Resume and rejects invalid files', async () => {
    const { cookies } = await registerAndLogin({
      firstName: 'Imran',
      lastName: 'Khan',
      email: 'imran@test.com',
      role: 'user',
    });

    // Reject unsupported file type
    const txtRes = await request(app)
      .post('/api/v1/resumes/import')
      .set('Cookie', cookies)
      .attach('file', Buffer.from('plain text resume'), {
        filename: 'resume.txt',
        contentType: 'text/plain',
      });
    expect(txtRes.status).toBe(400);

    // Build a valid minimal single-page PDF containing readable text
    const pdfLines = [
      'Imran Khan',
      'imran.khan@example.com',
      'Summary',
      'Backend engineer with Node.js and PostgreSQL expertise.',
      'Skills',
      'Technical Skills: Node.js, TypeScript, Prisma',
    ];
    const streamBody =
      'BT\n/F1 12 Tf\n50 750 Td\n16 TL\n' +
      pdfLines.map((l) => `(${l}) Tj T*`).join('\n') +
      '\nET';
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${Buffer.byteLength(streamBody)} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    ];
    let pdfStr = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(Buffer.byteLength(pdfStr));
      pdfStr += obj;
    }
    const xrefStart = Buffer.byteLength(pdfStr);
    pdfStr += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdfStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdfStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    const importRes = await request(app)
      .post('/api/v1/resumes/import')
      .set('Cookie', cookies)
      .field('templateId', 'modern_pro')
      .attach('file', Buffer.from(pdfStr, 'utf-8'), {
        filename: 'Imran_Khan_CV.pdf',
        contentType: 'application/pdf',
      });

    expect(importRes.status).toBe(201);
    const { resume, parseSummary } = importRes.body.data;
    expect(resume.templateId).toBe('modern_pro');
    expect(resume.content.personalInfo.fullName).toBe('Imran Khan');
    expect(resume.content.personalInfo.email).toBe('imran.khan@example.com');
    expect(resume.content.skills.technical).toEqual(
      expect.arrayContaining(['Node.js', 'TypeScript', 'Prisma'])
    );
    expect(parseSummary.extractedSections).toEqual(
      expect.arrayContaining(['Personal Information', 'Summary', 'Skills'])
    );
  });
});
