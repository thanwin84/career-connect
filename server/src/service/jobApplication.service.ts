/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../errors/customErrors';
import { prisma } from '../db/prisma';
import { JobStatus, Pagination } from '../types';
import { JOB_STATUS, NotificationTypes } from '../constants';
import { formatJobApplicationResponse, formatMonth } from '../utils/format';
import { emitToUser } from '../socket';
import { jobApplicationSchema } from '../schemas/jobApplicationSchema';
import { validId } from '../utils';
import { buildResumeSnapshot } from './resume.service';

const applicationInclude = {
  candidate: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      avatarPublicId: true,
    },
  },
  job: {
    include: {
      jobLocation: true,
      company: { include: { location: true } },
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
    },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
    include: {
      updatedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  },
};

export const getAllJobApplicationsService = async ({
  page,
  limit,
  candidateId,
  status,
  recruiterId,
  sort,
  candidateName,
}: {
  page: number;
  limit: number;
  candidateId?: string;
  status?: string;
  recruiterId?: string;
  sort?: string;
  candidateName?: string;
}) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (candidateId) {
    validId('candidateId').parse(candidateId);
    where.candidateId = candidateId;
  }
  if (recruiterId) {
    validId('recruiterId').parse(recruiterId);
    where.job = { createdById: recruiterId };
  }
  if (candidateName) {
    where.candidate = {
      firstName: { contains: candidateName, mode: 'insensitive' },
    };
  }

  const orderBy =
    sort === 'old' ? { createdAt: 'asc' as const } : { createdAt: 'desc' as const };

  const [rows, total] = await Promise.all([
    prisma.jobApplication.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      include: applicationInclude,
    }),
    prisma.jobApplication.count({ where }),
  ]);

  const pagination: Pagination = {
    totalPages: Math.ceil(total / safeLimit),
    currentPage: safePage,
    totalItems: total,
  };
  return {
    jobApplications: rows.map(formatJobApplicationResponse),
    pagination,
  };
};

type GetMyApplication = {
  page: number;
  limit: number;
  userId: string;
  status?: JobStatus;
  sort?: string;
};

export const getMyApplicationsService = async ({
  page,
  limit,
  userId,
  status,
  sort,
}: GetMyApplication) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const where: any = { candidateId: userId };
  if (status && status !== 'all') where.status = status;

  const orderBy =
    sort === 'old' ? { createdAt: 'asc' as const } : { createdAt: 'desc' as const };

  const [rows, total] = await Promise.all([
    prisma.jobApplication.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      include: applicationInclude,
    }),
    prisma.jobApplication.count({ where }),
  ]);

  const pagination: Pagination = {
    totalPages: Math.ceil(total / safeLimit),
    totalItems: total,
    currentPage: safePage,
  };
  return {
    jobApplications: rows.map(formatJobApplicationResponse),
    pagination,
  };
};

export const jobApplicationStatsService = async (userId: string) => {
  const applications = await prisma.jobApplication.findMany({
    where: { candidateId: userId },
    select: { status: true, createdAt: true },
  });

  const statsObject: Record<string, number> = {};
  const monthlyMap = new Map<string, { year: number; month: number; count: number }>();

  for (const app of applications) {
    statsObject[app.status] = (statsObject[app.status] || 0) + 1;
    const year = app.createdAt.getUTCFullYear();
    const month = app.createdAt.getUTCMonth();
    const key = `${year}-${month}`;
    const existing = monthlyMap.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      monthlyMap.set(key, { year, month, count: 1 });
    }
  }

  const defaultStats = {
    [JOB_STATUS.APPLIED]: statsObject.applied || 0,
    [JOB_STATUS.SHORTLISTED]: statsObject.shortListed || 0,
    [JOB_STATUS.INTERVIEW]: statsObject.interview || 0,
    [JOB_STATUS.DECLINED]: statsObject.declined || 0,
    [JOB_STATUS.HIRED]: statsObject.hired || 0,
  };

  const monthlyApplications = Array.from(monthlyMap.values())
    .sort((a, b) => (b.year !== a.year ? b.year - a.year : b.month - a.month))
    .slice(0, 12)
    .map((item) => ({
      date: `${formatMonth(item.month)} ${item.year}`,
      count: item.count,
    }));

  return { defaultStats, monthlyApplications };
};

export const getJobApplicationService = async (applicationId: string) => {
  validId('applicationId').parse(applicationId);

  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: applicationInclude,
  });
  if (!application) {
    throw new NotFoundError(
      `Job application with id ${applicationId} is not found`
    );
  }
  return formatJobApplicationResponse(application);
};

type CreateJobApplicationService = {
  userId: string;
  jobId: string;
  id?: string;
  resumeId?: string;
};

export const createJobApplicationService = async ({
  userId,
  jobId,
  id,
  resumeId,
}: CreateJobApplicationService) => {
  jobApplicationSchema.pick({ jobId: true }).parse({ jobId });
  if (id) {
    validId('id').parse(id);
  }
  if (resumeId) {
    validId('resumeId').parse(resumeId);
  }

  return await prisma.$transaction(async (tx) => {
    const existingApplication = await tx.jobApplication.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: userId,
          jobId,
        },
      },
    });
    if (existingApplication) {
      throw new BadRequestError(`You've already applied to this job`);
    }

    const job = await tx.job.findUnique({ where: { id: jobId } });
    if (!job) {
      throw new NotFoundError(`Job with id ${jobId} not found`);
    }

    let resumeSnapshot: Prisma.InputJsonValue | undefined;
    if (resumeId) {
      const resume = await tx.resume.findFirst({
        where: { id: resumeId, userId },
      });
      if (!resume) {
        throw new NotFoundError(`Resume with id ${resumeId} not found`);
      }
      resumeSnapshot = buildResumeSnapshot(resume) as unknown as Prisma.InputJsonValue;
    }

    const newApplication = await tx.jobApplication.create({
      data: {
        ...(id ? { id } : {}),
        candidateId: userId,
        jobId,
        ...(resumeId ? { resumeId } : {}),
        ...(resumeSnapshot ? { resumeSnapshot } : {}),
        status: 'applied',
        statusHistory: {
          create: {
            status: 'applied',
            updatedById: userId,
          },
        },
      },
      include: applicationInclude,
    });

    await tx.job.update({
      where: { id: jobId },
      data: { numberOfApplicants: { increment: 1 } },
    });

    const notificationItem = await tx.notification.create({
      data: {
        userId: job.createdById,
        type: NotificationTypes.JOB_APPLY,
        data: {
          jobTitle: job.position,
          userId,
        },
      },
    });

    emitToUser(job.createdById, 'new_notification', notificationItem);

    return formatJobApplicationResponse(newApplication);
  });
};

type UpdateJobApplicationStatus = {
  applicationId: string;
  userId: string;
  status: JobStatus;
};

export const updateJobApplicationStatusService = async ({
  applicationId,
  userId,
  status,
}: UpdateJobApplicationStatus) => {
  validId('applicationId').parse(applicationId);
  jobApplicationSchema.pick({ status: true }).parse({ status });

  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: {
      job: {
        include: { company: true },
      },
    },
  });
  if (!application) {
    throw new NotFoundError(
      `Application with id ${applicationId} does not exists`
    );
  }

  await prisma.jobApplication.update({
    where: { id: applicationId },
    data: {
      status,
      statusHistory: {
        create: {
          status,
          updatedById: userId,
        },
      },
    },
  });

  return application;
};

export const updateManyJobApplicationStatusService = async (
  status: JobStatus,
  applicationIds: string[],
  userId: string
) => {
  jobApplicationSchema.pick({ status: true }).parse({ status });
  const ids = applicationIds.filter(Boolean);
  ids.forEach((id) => validId('applicationId').parse(id));

  if (ids.length === 0) {
    return { modifiedCount: 0 };
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.jobApplication.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });

    const existingApps = await tx.jobApplication.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });

    if (existingApps.length > 0) {
      await tx.jobStatusHistory.createMany({
        data: existingApps.map((a) => ({
          applicationId: a.id,
          status,
          updatedById: userId,
        })),
      });
    }

    return updated.count;
  });

  return { modifiedCount: result };
};

export const deleteJobApplicationService = async (
  applicationId: string,
  _userId: string,
  _userRole: string
) => {
  validId('applicationId').parse(applicationId);
  const jobApplication = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
  });
  if (!jobApplication) {
    throw new NotFoundError(
      `Job application with id ${applicationId} is not found`
    );
  }
  await prisma.jobApplication.delete({ where: { id: applicationId } });
};

export const getAppliedJobIdsService = async (userId: string) => {
  const result = await prisma.jobApplication.findMany({
    where: { candidateId: userId },
    select: { jobId: true },
  });
  return result.map((item) => item.jobId);
};
