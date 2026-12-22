/* eslint-disable no-console */
import '../config/appConfig';
import { ExperienceLevel, JobType } from '@prisma/client';
import { prisma } from '../db/prisma';
import { indexJobEmbedding } from '../service/jobEmbedding.service';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const COMPANIES = [
  {
    name: 'Dhaka Digital Labs',
    description:
      'Product engineering studio building high-scale web and mobile platforms for local and international clients.',
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    name: 'Apex FinTech BD',
    description:
      'Digital payments, wallet infrastructure, and financial services platform serving millions of users in Bangladesh.',
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    name: 'CloudScale Systems',
    description:
      'Distributed cloud infrastructure and AI developer tooling company with a remote-first engineering culture.',
    city: 'Singapore',
    country: 'Singapore',
  },
  {
    name: 'PixelCraft Studio',
    description:
      'Design-led digital agency specializing in SaaS interfaces, brand systems, and interactive web applications.',
    city: 'Chattogram',
    country: 'Bangladesh',
  },
];

type SeedJobSpec = {
  companyName: string;
  position: string;
  description: string;
  jobType: JobType;
  experianceLevel: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  openRoles: number;
  city: string;
  country: string;
};

const SEED_JOBS: SeedJobSpec[] = [
  {
    companyName: 'Apex FinTech BD',
    position: 'Senior Node.js & PostgreSQL Backend Engineer',
    description:
      '<p>Build high-throughput digital wallet and payment APIs using Node.js, Express, TypeScript, and PostgreSQL. You will optimize relational SQL queries, implement Redis caching and BullMQ background workers, and ensure bank-grade authentication and KYC security.</p>',
    jobType: 'full_time',
    experianceLevel: 'senior',
    salaryMin: 95000,
    salaryMax: 140000,
    openRoles: 2,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'Dhaka Digital Labs',
    position: 'Next.js & React Frontend Developer',
    description:
      '<p>Craft fast, accessible user interfaces with React, Next.js App Router, TypeScript, and Tailwind CSS. Experience with TanStack Query, Zustand state management, server-side rendering (SSR), and responsive design is strongly preferred.</p>',
    jobType: 'hybrid',
    experianceLevel: 'mid',
    salaryMin: 60000,
    salaryMax: 90000,
    openRoles: 3,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'CloudScale Systems',
    position: 'Full Stack TypeScript Engineer',
    description:
      '<p>Own end-to-end product features across our React/Next.js web application and Node.js/Prisma backend. You will design RESTful APIs, model PostgreSQL schemas, integrate real-time Socket.IO notifications, and ship clean tested code in a remote team.</p>',
    jobType: 'remote',
    experianceLevel: 'mid',
    salaryMin: 110000,
    salaryMax: 155000,
    openRoles: 2,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'CloudScale Systems',
    position: 'Platform API Architect (Go & Microservices)',
    description:
      '<p>Architect distributed backend services in Go and gRPC handling tens of thousands of requests per second. Strong experience with event-driven messaging (Kafka), database sharding, observability, and zero-downtime deployments.</p>',
    jobType: 'remote',
    experianceLevel: 'expert',
    salaryMin: 160000,
    salaryMax: 220000,
    openRoles: 1,
    city: 'Singapore',
    country: 'Singapore',
  },
  {
    companyName: 'Dhaka Digital Labs',
    position: 'AI / Machine Learning Engineer (LLM & RAG)',
    description:
      '<p>Design retrieval-augmented generation (RAG) pipelines, semantic search systems using pgvector embeddings, and structured LLM workflows with Python, PyTorch, and Gemini/OpenAI APIs. Help evaluate model accuracy and reduce inference latency.</p>',
    jobType: 'hybrid',
    experianceLevel: 'mid',
    salaryMin: 90000,
    salaryMax: 135000,
    openRoles: 2,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'Apex FinTech BD',
    position: 'Flutter Cross-Platform Mobile Developer',
    description:
      '<p>Develop smooth iOS and Android financial apps using Flutter and Dart. Integrate biometric authentication, QR code payments, push notifications, and offline-first state management with REST APIs.</p>',
    jobType: 'full_time',
    experianceLevel: 'mid',
    salaryMin: 65000,
    salaryMax: 95000,
    openRoles: 2,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'Dhaka Digital Labs',
    position: 'Android Engineer (Kotlin & Jetpack Compose)',
    description:
      '<p>Build native Android applications using Kotlin, Jetpack Compose, Coroutines, and Clean Architecture. Collaborate with backend engineers to consume GraphQL and REST endpoints and maintain high crash-free session rates.</p>',
    jobType: 'full_time',
    experianceLevel: 'junior',
    salaryMin: 45000,
    salaryMax: 70000,
    openRoles: 2,
    city: 'Sylhet',
    country: 'Bangladesh',
  },
  {
    companyName: 'CloudScale Systems',
    position: 'DevOps & Kubernetes Cloud Engineer',
    description:
      '<p>Automate cloud infrastructure using Terraform, Docker, Kubernetes, and GitHub Actions CI/CD pipelines on AWS and GCP. Monitor production clusters with Prometheus, Grafana, and manage PostgreSQL backups and failover.</p>',
    jobType: 'remote',
    experianceLevel: 'senior',
    salaryMin: 120000,
    salaryMax: 170000,
    openRoles: 1,
    city: 'Singapore',
    country: 'Singapore',
  },
  {
    companyName: 'PixelCraft Studio',
    position: 'UI/UX Product Designer (Figma & Design Systems)',
    description:
      '<p>Lead user research, wireframing, interactive prototyping, and component design systems in Figma for B2B SaaS dashboards and consumer mobile apps. Partner closely with frontend developers to polish typography, spacing, and accessibility.</p>',
    jobType: 'hybrid',
    experianceLevel: 'mid',
    salaryMin: 55000,
    salaryMax: 85000,
    openRoles: 2,
    city: 'Chattogram',
    country: 'Bangladesh',
  },
  {
    companyName: 'Apex FinTech BD',
    position: 'QA Automation Engineer (Playwright & API Testing)',
    description:
      '<p>Build reliable end-to-end browser test suites in Playwright and automated API regression tests with Postman and Vitest. Work with developers in agile sprints to catch bugs before production releases.</p>',
    jobType: 'full_time',
    experianceLevel: 'mid',
    salaryMin: 55000,
    salaryMax: 80000,
    openRoles: 2,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'Apex FinTech BD',
    position: 'Data Analyst & Business Intelligence Specialist',
    description:
      '<p>Analyze transaction funnels, customer retention, and fraud patterns using advanced SQL, Python (Pandas), and Power BI / Looker dashboards. Present clear insights and KPIs to product and executive leadership.</p>',
    jobType: 'full_time',
    experianceLevel: 'junior',
    salaryMin: 45000,
    salaryMax: 68000,
    openRoles: 1,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
  {
    companyName: 'Dhaka Digital Labs',
    position: 'Software Engineering Intern (Web Development)',
    description:
      '<p>Great opportunity for CS students and fresh graduates to gain hands-on experience with JavaScript, TypeScript, React, Node.js, and Git. You will pair with senior mentors on real production features and participate in code reviews.</p>',
    jobType: 'internship',
    experianceLevel: 'entry',
    salaryMin: 15000,
    salaryMax: 25000,
    openRoles: 4,
    city: 'Dhaka',
    country: 'Bangladesh',
  },
];

async function run() {
  const adminUser = await prisma.user.findFirst({
    orderBy: { createdAt: 'asc' },
    select: { id: true, email: true },
  });

  if (!adminUser) {
    console.error(
      'No users found in the database. Please register at least one user first.'
    );
    process.exit(1);
  }

  console.log(`Seeding jobs using owner: ${adminUser.email}`);

  const companyIdByName = new Map<string, string>();
  for (const comp of COMPANIES) {
    let existing = await prisma.company.findFirst({
      where: { name: comp.name },
      select: { id: true },
    });
    if (!existing) {
      existing = await prisma.company.create({
        data: {
          name: comp.name,
          description: comp.description,
          admin: { connect: { id: adminUser.id } },
          location: {
            create: {
              city: comp.city,
              country: comp.country,
            },
          },
        },
        select: { id: true },
      });
      console.log(`Created company: ${comp.name}`);
    }
    companyIdByName.set(comp.name, existing.id);
  }

  const deadline = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60);
  let createdCount = 0;
  let embeddedCount = 0;

  for (const spec of SEED_JOBS) {
    const companyId = companyIdByName.get(spec.companyName)!;
    const existingJob = await prisma.job.findFirst({
      where: {
        position: spec.position,
        companyId,
      },
      include: {
        company: { select: { name: true } },
        jobLocation: { select: { city: true, country: true } },
      },
    });

    const job =
      existingJob ??
      (await prisma.job.create({
        data: {
          position: spec.position,
          description: spec.description,
          jobType: spec.jobType,
          experianceLevel: spec.experianceLevel,
          salaryMin: spec.salaryMin,
          salaryMax: spec.salaryMax,
          openRoles: spec.openRoles,
          applicationDeadline: deadline,
          company: { connect: { id: companyId } },
          createdBy: { connect: { id: adminUser.id } },
          jobLocation: {
            create: {
              city: spec.city,
              country: spec.country,
            },
          },
        },
        include: {
          company: { select: { name: true } },
          jobLocation: { select: { city: true, country: true } },
        },
      }));

    if (!existingJob) {
      createdCount += 1;
    }

    const ok = await indexJobEmbedding(job);
    if (ok) {
      embeddedCount += 1;
      console.log(`Indexed (${embeddedCount}/${SEED_JOBS.length}): ${job.position}`);
    } else {
      console.warn(`Could not embed: ${job.position}`);
    }
    await sleep(150);
  }

  console.log(
    `Done! Created ${createdCount} new job(s), embedded ${embeddedCount}/${SEED_JOBS.length} with Gemini pgvector.`
  );
  await prisma.$disconnect();
  process.exit(0);
}

run().catch(async (err) => {
  console.error('Seed failed:', err);
  await prisma.$disconnect();
  process.exit(1);
});
