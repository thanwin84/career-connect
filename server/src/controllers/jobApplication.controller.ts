import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import { prisma } from '../db/prisma';
import { statusCodes } from '../constants';
import { ApiResponse } from '../utils/ApiResponse';
import {
  createJobApplicationService,
  deleteJobApplicationService,
  getAllJobApplicationsService,
  getAppliedJobIdsService,
  getJobApplicationService,
  getMyApplicationsService,
  jobApplicationStatsService,
  updateJobApplicationStatusService,
  updateManyJobApplicationStatusService,
} from '../service/jobApplication.service';
import { JobStatus } from '../types';
import { Job_Update_Notification } from '../types/shared';
import { onlineUsers, io } from '..';

const apply = asyncHandler(async (req: Request, res: Response) => {
  const { jobId, id } = req.body;

  const newApplication = await createJobApplicationService({
    userId: req.user.userId as string,
    jobId: jobId as string,
    id: id,
  });

  res
    .status(statusCodes.CREATED)
    .json(
      new ApiResponse(
        statusCodes.CREATED,
        { jobApplication: newApplication },
        'Job application is created successfully'
      )
    );
});

const updateApplicationStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { applicationId } = req.params;

    const application = await updateJobApplicationStatusService({
      applicationId: applicationId as string,
      userId: req.user.userId as string,
      status: req.body.status,
    });

    const data: Job_Update_Notification = {
      company: application.job?.company?.name || 'Company',
      position: application.job?.position || '',
      status: req.body.status,
      date: new Date().toString(),
    };
    const notification = await prisma.notification.create({
      data: {
        userId: application.candidateId,
        type: 'job_update',
        data: data as unknown as object,
      },
    });
    const recipentSocketId = onlineUsers.get(application.candidateId);

    if (recipentSocketId) {
      io.to(recipentSocketId).emit('new_notification', notification);
    }

    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          {},
          'Application status is updated successfully'
        )
      );
  }
);

const updateManyApplicationStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { applicationIds } = req.query;
    const { status } = req.body;

    const applicationIdList = Array.isArray(applicationIds)
      ? applicationIds.map((item) => String(item))
      : typeof applicationIds === 'string' && applicationIds.trim()
        ? applicationIds
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

    const { modifiedCount } = await updateManyJobApplicationStatusService(
      status,
      applicationIdList,
      req.user.userId
    );
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          {},
          `${modifiedCount} applications updated successfully`
        )
      );
  }
);

const getAllJobApplications = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      limit = 10,
      page = 1,
      status,
      candidateId,
      recruiterId,
      sort,
      candidateName,
    } = req.query;
    const data = await getAllJobApplicationsService({
      limit: Number(limit),
      page: Number(page),
      status: status as string,
      candidateId: candidateId as string,
      recruiterId: recruiterId as string,
      sort: sort as string,
      candidateName: candidateName as string,
    });
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          data,
          'All jobs are fetched successfully'
        )
      );
  }
);

const getMyApplications = asyncHandler(async (req: Request, res: Response) => {
  const { limit = 10, page = 1, sort, status } = req.query;
  const myApplications = await getMyApplicationsService({
    page: Number(page),
    limit: Number(limit),
    userId: req.user.userId,
    sort: sort as string,
    status: status as JobStatus,
  });
  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(
        statusCodes.OK,
        myApplications,
        'All your applications are fetched successfully'
      )
    );
});

const getJobApplication = asyncHandler(async (req: Request, res: Response) => {
  const { applicationId } = req.params;
  const data = await getJobApplicationService(applicationId);
  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(
        statusCodes.OK,
        data,
        `Applicaiton with id ${applicationId} is fetched successfully`
      )
    );
});

const deleteJobApplication = asyncHandler(
  async (req: Request, res: Response) => {
    const { applicationId } = req.params;

    await deleteJobApplicationService(
      applicationId,
      req.user.userId,
      req.user.role
    );
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          {},
          'Application is deleted successfully'
        )
      );
  }
);

const getJobApplicationStats = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user.userId;
    const { defaultStats, monthlyApplications } =
      await jobApplicationStatsService(userId);
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          { defaultStats, monthlyApplications },
          'Job application stats have been fetched successfully'
        )
      );
  }
);

export const getAppliedIdList = asyncHandler(
  async (req: Request, res: Response) => {
    const idList = await getAppliedJobIdsService(req.user.userId);
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          { ids: idList },
          'Applied id list is feched successfully'
        )
      );
  }
);

export {
  apply,
  updateApplicationStatus,
  getAllJobApplications,
  getJobApplication,
  getMyApplications,
  deleteJobApplication,
  updateManyApplicationStatus,
  getJobApplicationStats,
};
