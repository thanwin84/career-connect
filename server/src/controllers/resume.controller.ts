import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import { statusCodes } from '../constants';
import { ApiResponse } from '../utils/ApiResponse';
import {
  createResumeService,
  deleteResumePhotoService,
  deleteResumeService,
  duplicateResumeService,
  getMyResumesService,
  getResumeByIdService,
  importResumeService,
  updateResumeService,
  uploadResumePhotoService,
} from '../service/resume.service';
import { BadRequestError } from '../errors/customErrors';

export const getMyResumes = asyncHandler(async (req: Request, res: Response) => {
  const resumes = await getMyResumesService(req.user.userId);
  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(
        statusCodes.OK,
        { resumes },
        'Resumes fetched successfully'
      )
    );
});

export const getResumeById = asyncHandler(
  async (req: Request, res: Response) => {
    const { resumeId } = req.params;
    const resume = await getResumeByIdService(resumeId, req.user.userId);
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(statusCodes.OK, { resume }, 'Resume fetched successfully')
      );
  }
);

export const createResume = asyncHandler(async (req: Request, res: Response) => {
  const resume = await createResumeService(req.user.userId, req.body);
  res
    .status(statusCodes.CREATED)
    .json(
      new ApiResponse(
        statusCodes.CREATED,
        { resume },
        'Resume created successfully'
      )
    );
});

export const updateResume = asyncHandler(async (req: Request, res: Response) => {
  const { resumeId } = req.params;
  const resume = await updateResumeService(
    resumeId,
    req.user.userId,
    req.body
  );
  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(statusCodes.OK, { resume }, 'Resume updated successfully')
    );
});

export const duplicateResume = asyncHandler(
  async (req: Request, res: Response) => {
    const { resumeId } = req.params;
    const resume = await duplicateResumeService(resumeId, req.user.userId);
    res
      .status(statusCodes.CREATED)
      .json(
        new ApiResponse(
          statusCodes.CREATED,
          { resume },
          'Resume duplicated successfully'
        )
      );
  }
);

export const deleteResume = asyncHandler(async (req: Request, res: Response) => {
  const { resumeId } = req.params;
  await deleteResumeService(resumeId, req.user.userId);
  res
    .status(statusCodes.OK)
    .json(new ApiResponse(statusCodes.OK, {}, 'Resume deleted successfully'));
});

export const uploadResumePhoto = asyncHandler(
  async (req: Request, res: Response) => {
    const { resumeId } = req.params;
    if (!req.file?.path) {
      throw new BadRequestError('Photo file is required');
    }
    const resume = await uploadResumePhotoService(
      resumeId,
      req.user.userId,
      req.file.path
    );
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          { resume },
          'Resume photo uploaded successfully'
        )
      );
  }
);

export const deleteResumePhoto = asyncHandler(
  async (req: Request, res: Response) => {
    const { resumeId } = req.params;
    const resume = await deleteResumePhotoService(resumeId, req.user.userId);
    res
      .status(statusCodes.OK)
      .json(
        new ApiResponse(
          statusCodes.OK,
          { resume },
          'Resume photo removed successfully'
        )
      );
  }
);

export const importResume = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new BadRequestError('Please upload a PDF or DOCX resume file');
    }
    const { title, templateId } = req.body as {
      title?: string;
      templateId?: string;
    };
    const result = await importResumeService(req.user.userId, req.file, {
      title,
      templateId,
    });
    res
      .status(statusCodes.CREATED)
      .json(
        new ApiResponse(
          statusCodes.CREATED,
          result,
          'Resume imported successfully'
        )
      );
  }
);
