/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ExperianceLevel,
  JobStatus,
  JobType,
  Pagination,
  Sort,
  UserRole,
} from '../types';
import { prisma } from '../db/prisma';
import { BadRequestError, NotFoundError } from '../errors/customErrors';
import { redisClient } from '../config/redis';
import { jobSchema } from '../schemas/jobSchema';
import { validId } from '../utils';
import { formatJobResponse, toPrismaJobType } from '../utils/format';
import { sanitizeJobDescription } from '../utils/sanitize';
import {
  extractResumeKeywords,
  isSemanticSearchConfigured,
} from '../utils/embeddings';
import { resumeContentSchema } from '../schemas/resumeSchema';
import { generateJobFitExplanation } from '../utils/fitExplainer';
import {
  indexJobEmbedding,
  searchJobsForResume,
  searchJobsSemantic,
} from './jobEmbedding.service';

const jobInclude = {
  jobLocation: true,
  company: {
    include: {
      location: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatarUrl: true,
      avatarPublicId: true,
    },
  },
};

export const getSingleJobService = async (jobId: string) => {
  validId('jobId').parse(jobId);
  if (redisClient.isReady) {
    const cachedJob = await redisClient.get(`jobs:${jobId}`);
    if (cachedJob) {
      return JSON.parse(cachedJob);
    }
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: jobInclude,
  });

  if (!job) {
    throw new NotFoundError(`Job with id ${jobId} is not found`);
  }

  const formatted = formatJobResponse(job);
  if (redisClient.isReady) {
    await redisClient.set(`jobs:${jobId}`, JSON.stringify(formatted), {
      EX: 60 * 60,
    });
  }

  return formatted;
};

type GetAllJobsCreatedByUser = {
  page: number;
  limit: number;
  search?: string;
  jobStatus?: JobStatus;
  jobType?: JobType;
  sort: Sort;
  currentUserRole: UserRole;
  userId: string;
};

export const getAllJobsCreatedByUserService = async ({
  page,
  limit,
  search,
  jobType,
  sort,
  currentUserRole,
  userId,
}: GetAllJobsCreatedByUser) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const where: any = currentUserRole === 'admin' ? {} : { createdById: userId };

  if (search) {
    where.OR = [
      { position: { contains: search, mode: 'insensitive' } },
      { company: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }
  if (jobType && jobType !== 'all') {
    where.jobType = toPrismaJobType(jobType);
  }

  const orderByMap: Record<string, any> = {
    newest: { createdAt: 'desc' },
    oldest: { createdAt: 'asc' },
    'a-z': { position: 'asc' },
    'z-a': { position: 'desc' },
  };
  const orderBy = orderByMap[sort] || orderByMap.newest;

  const [rows, totalJobs] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      include: jobInclude,
    }),
    prisma.job.count({ where }),
  ]);

  const pagination: Pagination = {
    totalPages: Math.ceil(totalJobs / safeLimit),
    currentPage: safePage,
    totalItems: totalJobs,
  };

  return { jobs: rows.map(formatJobResponse), pagination };
};

type GetJobs = {
  page: number;
  limit: number;
  jobType?: JobType | JobType[];
  sort?: Sort;
  minSalary?: number;
  maxSalary?: number;
  location?: string;
  search?: string;
  experianceLevel?: ExperianceLevel | ExperianceLevel[];
  mode?: 'semantic' | 'keyword';
};

export const GetJobsService = async ({
  page,
  limit,
  jobType,
  sort,
  minSalary,
  maxSalary,
  location,
  search,
  experianceLevel,
  mode,
}: GetJobs) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const trimmedSearch = search?.trim();
  const shouldTrySemantic =
    Boolean(trimmedSearch) &&
    mode !== 'keyword' &&
    (mode === 'semantic' || isSemanticSearchConfigured());

  if (shouldTrySemantic && trimmedSearch) {
    const semanticResult = await searchJobsSemantic({
      search: trimmedSearch,
      page: safePage,
      limit: safeLimit,
      jobType,
      minSalary,
      maxSalary,
      location,
      experianceLevel,
    });

    if (semanticResult !== null) {
      const hydrated =
        semanticResult.ids.length > 0
          ? await prisma.job.findMany({
              where: { id: { in: semanticResult.ids } },
              include: jobInclude,
            })
          : [];

      const byId = new Map(hydrated.map((row) => [row.id, row]));
      const orderedJobs = semanticResult.ids
        .map((id) => byId.get(id))
        .filter((row): row is NonNullable<typeof row> => Boolean(row))
        .map((row) => {
          const relevance = semanticResult.matchById.get(row.id);
          return {
            ...formatJobResponse(row),
            matchScore: relevance?.matchScore,
            matchLabel: relevance?.matchLabel,
          };
        });

      const pagination: Pagination = {
        totalPages: Math.ceil(semanticResult.totalItems / safeLimit),
        currentPage: safePage,
        totalItems: semanticResult.totalItems,
      };

      return {
        jobs: orderedJobs,
        pagination,
        searchMode: 'semantic' as const,
      };
    }
  }

  const andConditions: any[] = [];

  if (location) {
    andConditions.push({
      jobLocation: {
        OR: [
          { city: { contains: location, mode: 'insensitive' } },
          { country: { contains: location, mode: 'insensitive' } },
        ],
      },
    });
  }
  if (search) {
    andConditions.push({
      OR: [
        { position: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { company: { name: { contains: search, mode: 'insensitive' } } },
      ],
    });
  }
  if (Number.isFinite(minSalary) && (minSalary as number) > 0) {
    andConditions.push({ salaryMin: { gte: Number(minSalary) } });
  }
  if (Number.isFinite(maxSalary) && (maxSalary as number) > 0) {
    andConditions.push({ salaryMax: { lte: Number(maxSalary) } });
  }
  if (jobType) {
    if (Array.isArray(jobType)) {
      const mapped = jobType
        .filter((t) => t && t !== 'all')
        .map((t) => toPrismaJobType(t));
      if (mapped.length > 0) {
        andConditions.push({ jobType: { in: mapped } });
      }
    } else if (jobType !== 'all') {
      andConditions.push({ jobType: toPrismaJobType(jobType) });
    }
  }
  if (experianceLevel) {
    if (Array.isArray(experianceLevel)) {
      const filtered = experianceLevel.filter(Boolean);
      if (filtered.length > 0) {
        andConditions.push({ experianceLevel: { in: filtered } });
      }
    } else {
      andConditions.push({ experianceLevel });
    }
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};

  const orderByMap: Record<string, any> = {
    newest: { createdAt: 'desc' },
    oldest: { createdAt: 'asc' },
    'a-z': { position: 'asc' },
    'z-a': { position: 'desc' },
  };
  const orderBy = (sort && orderByMap[sort]) || orderByMap.newest;

  const [rows, jobsCount] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      include: jobInclude,
    }),
    prisma.job.count({ where }),
  ]);

  const pagination: Pagination = {
    totalPages: Math.ceil(jobsCount / safeLimit),
    currentPage: safePage,
    totalItems: jobsCount,
  };
  return {
    jobs: rows.map(formatJobResponse),
    pagination,
    searchMode: 'keyword' as const,
  };
};

export const createJobService = async (data: any, userId: string) => {
  const parsed = jobSchema.omit({ companyId: true, createdBy: true }).parse(data);

  let companyId: string | undefined = data.companyId;
  if (companyId) {
    validId('companyId').parse(companyId);
  } else {
    const company = await prisma.company.findFirst({
      where: { adminId: userId },
      select: { id: true },
    });
    companyId = company?.id;
  }

  if (!companyId) {
    throw new BadRequestError('Company is required to create a job');
  }

  const job = await prisma.job.create({
    data: {
      position: parsed.position,
      description: sanitizeJobDescription(parsed.description),
      jobType: toPrismaJobType(parsed.jobType)!,
      experianceLevel: parsed.experianceLevel,
      salaryMin: parsed.salary?.min ?? 0,
      salaryMax: parsed.salary?.max ?? 0,
      openRoles: parsed.openRoles ?? 0,
      numberOfApplicants: parsed.numberOfApplicants ?? 0,
      applicationDeadline: parsed.applicationDeadline,
      company: { connect: { id: companyId } },
      createdBy: { connect: { id: userId } },
      jobLocation: parsed.jobLocation
        ? {
            create: {
              city: parsed.jobLocation.city,
              country: parsed.jobLocation.country,
              detailsAddress: parsed.jobLocation.detailsAddress,
            },
          }
        : undefined,
    },
    include: jobInclude,
  });

  await indexJobEmbedding(job);

  return formatJobResponse(job);
};

export const updateJobService = async (updatedJob: any, jobId: string) => {
  validId('jobId').parse(jobId);
  const parsed = jobSchema
    .omit({ createdBy: true, companyId: true })
    .partial()
    .parse(updatedJob);

  const existing = await prisma.job.findUnique({ where: { id: jobId } });
  if (!existing) {
    throw new NotFoundError(`Job with id ${jobId} is not found`);
  }

  const updateData: any = {};
  if (parsed.position !== undefined) updateData.position = parsed.position;
  if (parsed.description !== undefined)
    updateData.description = sanitizeJobDescription(parsed.description);
  if (parsed.jobType !== undefined)
    updateData.jobType = toPrismaJobType(parsed.jobType);
  if (parsed.experianceLevel !== undefined)
    updateData.experianceLevel = parsed.experianceLevel;
  if (parsed.salary?.min !== undefined) updateData.salaryMin = parsed.salary.min;
  if (parsed.salary?.max !== undefined) updateData.salaryMax = parsed.salary.max;
  if (parsed.openRoles !== undefined) updateData.openRoles = parsed.openRoles;
  if (parsed.applicationDeadline !== undefined)
    updateData.applicationDeadline = parsed.applicationDeadline;
  if (parsed.jobLocation) {
    if (existing.jobLocationId) {
      updateData.jobLocation = {
        update: {
          city: parsed.jobLocation.city,
          country: parsed.jobLocation.country,
          detailsAddress: parsed.jobLocation.detailsAddress,
        },
      };
    } else {
      updateData.jobLocation = {
        create: {
          city: parsed.jobLocation.city,
          country: parsed.jobLocation.country,
          detailsAddress: parsed.jobLocation.detailsAddress,
        },
      };
    }
  }

  const job = await prisma.job.update({
    where: { id: jobId },
    data: updateData,
    include: jobInclude,
  });

  if (
    parsed.position !== undefined ||
    parsed.description !== undefined ||
    parsed.jobType !== undefined ||
    parsed.experianceLevel !== undefined ||
    parsed.jobLocation !== undefined
  ) {
    await indexJobEmbedding(job);
  }

  const formatted = formatJobResponse(job);
  if (redisClient.isReady) {
    await redisClient.set(`jobs:${job.id}`, JSON.stringify(formatted));
  }
  return formatted;
};

export const deleteJobService = async (jobId: string) => {
  validId('jobId').parse(jobId);
  const existing = await prisma.job.findUnique({ where: { id: jobId } });
  if (!existing) {
    throw new NotFoundError('Job is not found');
  }
  const job = await prisma.job.delete({
    where: { id: jobId },
    include: jobInclude,
  });
  if (redisClient.isReady) {
    await redisClient.del(`jobs:${jobId}`);
  }
  return formatJobResponse(job);
};

type MatchJobsByResumeInput = {
  userId: string;
  resumeId: string;
  page: number;
  limit: number;
  jobType?: JobType | JobType[];
  minSalary?: number;
  maxSalary?: number;
  location?: string;
  experianceLevel?: ExperianceLevel | ExperianceLevel[];
};

export const matchJobsByResumeService = async ({
  userId,
  resumeId,
  page,
  limit,
  jobType,
  minSalary,
  maxSalary,
  location,
  experianceLevel,
}: MatchJobsByResumeInput) => {
  validId('userId').parse(userId);
  validId('resumeId').parse(resumeId);

  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });

  if (!resume) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  const parsedContent = resumeContentSchema.parse(resume.content);
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;

  const vectorResult = await searchJobsForResume({
    resumeId: resume.id,
    resumeUpdatedAt: resume.updatedAt,
    resumeContent: parsedContent,
    page: safePage,
    limit: safeLimit,
    jobType,
    minSalary,
    maxSalary,
    location,
    experianceLevel,
  });

  if (vectorResult !== null) {
    const hydrated =
      vectorResult.ids.length > 0
        ? await prisma.job.findMany({
            where: { id: { in: vectorResult.ids } },
            include: jobInclude,
          })
        : [];

    const byId = new Map(hydrated.map((row) => [row.id, row]));
    const orderedJobs = vectorResult.ids
      .map((id) => byId.get(id))
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .map((row) => {
        const relevance = vectorResult.matchById.get(row.id);
        return {
          ...formatJobResponse(row),
          matchScore: relevance?.matchScore,
          matchLabel: relevance?.matchLabel,
        };
      });

    const pagination: Pagination = {
      totalPages: Math.ceil(vectorResult.totalItems / safeLimit),
      currentPage: safePage,
      totalItems: vectorResult.totalItems,
    };

    return {
      jobs: orderedJobs,
      pagination,
      resume: {
        id: resume.id,
        title: resume.title,
        updatedAt: resume.updatedAt,
      },
      searchMode: 'resume-match' as const,
    };
  }

  const fallbackKeywords = extractResumeKeywords(parsedContent).slice(0, 5);
  const fallbackSearch = fallbackKeywords[0] || undefined;

  const fallbackResult = await GetJobsService({
    page: safePage,
    limit: safeLimit,
    jobType,
    minSalary,
    maxSalary,
    location,
    experianceLevel,
    search: fallbackSearch,
    mode: 'keyword',
  });

  return {
    ...fallbackResult,
    resume: {
      id: resume.id,
      title: resume.title,
      updatedAt: resume.updatedAt,
    },
  };
};

export const getJobFitExplanationService = async ({
  userId,
  jobId,
  resumeId,
}: {
  userId: string;
  jobId: string;
  resumeId: string;
}) => {
  validId('userId').parse(userId);
  validId('jobId').parse(jobId);
  validId('resumeId').parse(resumeId);

  const [resume, job] = await Promise.all([
    prisma.resume.findFirst({ where: { id: resumeId, userId } }),
    prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: { select: { name: true } },
        jobLocation: { select: { city: true, country: true } },
      },
    }),
  ]);

  if (!resume) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }
  if (!job) {
    throw new NotFoundError(`Job with id ${jobId} is not found`);
  }

  const parsedContent = resumeContentSchema.parse(resume.content);
  const explanation = await generateJobFitExplanation({
    resumeId: resume.id,
    resumeUpdatedAt: resume.updatedAt,
    resumeContent: parsedContent,
    job: {
      id: job.id,
      updatedAt: job.updatedAt,
      position: job.position,
      description: job.description,
      jobType: job.jobType,
      experianceLevel: job.experianceLevel,
      company: job.company,
      jobLocation: job.jobLocation,
    },
  });

  return {
    explanation,
    job: {
      id: job.id,
      position: job.position,
      companyName: job.company.name,
    },
    resume: {
      id: resume.id,
      title: resume.title,
    },
  };
};
