/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto';
import path from 'path';
import { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import {
  BadRequestError,
  NotFoundError,
} from '../errors/customErrors';
import {
  createResumeSchema,
  DEFAULT_SECTION_ORDER,
  getDefaultThemeConfig,
  getEmptyResumeContent,
  RESUME_TEMPLATES,
  resumeContentSchema,
  ResumeContent,
  ResumeTemplateId,
  themeConfigSchema,
  ThemeConfig,
  updateResumeSchema,
} from '../schemas/resumeSchema';
import { validId } from '../utils';
import { deleteAsset, uploadOnCloudinary } from '../utils/cloudinary';
import { formatResumeResponse } from '../utils/format';
import {
  extractResumeDocument,
  parseResumeTextToContent,
} from '../utils/resumeParser';

export type ResumeSnapshot = {
  resumeId: string;
  title: string;
  templateId: ResumeTemplateId;
  themeConfig: ThemeConfig;
  sectionOrder: string[];
  hiddenSections: string[];
  photoUrl: string | null;
  content: ResumeContent;
  capturedAt: string;
};

const cleanupCloudinaryAssetIfUnused = async (
  publicId: string | null | undefined,
  excludeResumeId?: string
) => {
  if (!publicId) return;

  const [resumeRefs, userRefs] = await Promise.all([
    prisma.resume.count({
      where: {
        photoPublicId: publicId,
        ...(excludeResumeId ? { id: { not: excludeResumeId } } : {}),
      },
    }),
    prisma.user.count({
      where: { avatarPublicId: publicId },
    }),
  ]);

  if (resumeRefs === 0 && userRefs === 0) {
    await deleteAsset(publicId);
  }
};

export const buildResumeSnapshot = (resume: {
  id: string;
  title: string;
  templateId: string;
  themeConfig: unknown;
  sectionOrder: string[];
  hiddenSections: string[];
  photoUrl: string | null;
  content: unknown;
}): ResumeSnapshot => {
  return {
    resumeId: resume.id,
    title: resume.title,
    templateId: resume.templateId as ResumeTemplateId,
    themeConfig: themeConfigSchema.parse(resume.themeConfig ?? {}),
    sectionOrder: resume.sectionOrder,
    hiddenSections: resume.hiddenSections,
    photoUrl: resume.photoUrl ?? null,
    content: resumeContentSchema.parse(resume.content ?? {}),
    capturedAt: new Date().toISOString(),
  };
};

const buildPrefilledContentFromUser = (
  user: any,
  templateId: ResumeTemplateId
): { content: ResumeContent; photoUrl: string | null; defaultTitle: string } => {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  const addressParts = [
    user.location?.detailsAddress,
    user.location?.city,
    user.location?.country,
  ].filter(Boolean);

  const education = Array.isArray(user.educationRecords)
    ? user.educationRecords.map((rec: any) => ({
        id: crypto.randomUUID(),
        institution: rec.school || '',
        degree: rec.degree || '',
        department: rec.department || '',
        result: '',
        startYear: rec.startYear || '',
        graduationYear: rec.currentlyStudying
          ? 'Present'
          : rec.endYear || '',
        currentlyStudying: Boolean(rec.currentlyStudying),
      }))
    : [];

  const experience = user.worksAt?.name
    ? [
        {
          id: crypto.randomUUID(),
          company: user.worksAt.name,
          position: '',
          location: [
            user.worksAt.location?.city,
            user.worksAt.location?.country,
          ]
            .filter(Boolean)
            .join(', '),
          startDate: '',
          endDate: '',
          current: true,
          responsibilities: '',
        },
      ]
    : [];

  const content = resumeContentSchema.parse({
    personalInfo: {
      fullName,
      email: user.email || '',
      phone: user.phoneNumber || '',
      address: addressParts.join(', '),
      nationality:
        user.location?.country?.toLowerCase() === 'bangladesh'
          ? 'Bangladeshi'
          : '',
      showPersonalDetails: templateId === 'traditional_bd',
    },
    summary: {
      heading:
        templateId === 'traditional_bd'
          ? 'Career Objective'
          : 'Professional Summary',
      text: '',
    },
    education,
    experience,
  });

  const defaultTitle = fullName ? `${fullName} - Resume` : 'My Career Connect Resume';

  return {
    content,
    photoUrl: user.avatarUrl || null,
    defaultTitle,
  };
};

export const getMyResumesService = async (userId: string) => {
  validId('userId').parse(userId);
  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
  });
  return resumes.map(formatResumeResponse);
};

export const getResumeByIdService = async (resumeId: string, userId: string) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);

  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!resume) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }
  return formatResumeResponse(resume);
};

export const createResumeService = async (userId: string, payload: unknown) => {
  validId('userId').parse(userId);
  const parsed = createResumeSchema.parse(payload ?? {});

  const templateId = parsed.templateId;
  const baseTheme = getDefaultThemeConfig(templateId);
  const themeConfig = themeConfigSchema.parse({
    ...baseTheme,
    ...(parsed.themeConfig ?? {}),
  });

  let content = getEmptyResumeContent(templateId);
  let photoUrl: string | null = null;
  let defaultTitle = 'Untitled Resume';

  if (parsed.source === 'profile') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        location: true,
        educationRecords: { orderBy: { createdAt: 'desc' } },
        worksAt: { include: { location: true } },
      },
    });
    if (!user) {
      throw new NotFoundError(`User with id ${userId} not found`);
    }
    const prefilled = buildPrefilledContentFromUser(user, templateId);
    content = prefilled.content;
    photoUrl = prefilled.photoUrl;
    defaultTitle = prefilled.defaultTitle;
  }

  if (parsed.content) {
    content = resumeContentSchema.parse({
      ...content,
      ...parsed.content,
    });
  }

  const sectionOrder = parsed.sectionOrder ?? [...DEFAULT_SECTION_ORDER];
  const hiddenSections = parsed.hiddenSections ?? [];

  const existingCount = await prisma.resume.count({ where: { userId } });
  const shouldBeDefault = parsed.isDefault ?? existingCount === 0;

  const created = await prisma.$transaction(async (tx) => {
    if (shouldBeDefault) {
      await tx.resume.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.resume.create({
      data: {
        userId,
        title: parsed.title || defaultTitle,
        templateId,
        themeConfig: themeConfig as unknown as Prisma.InputJsonValue,
        sectionOrder,
        hiddenSections,
        photoUrl,
        photoPublicId: null,
        content: content as unknown as Prisma.InputJsonValue,
        isDefault: shouldBeDefault,
      },
    });
  });

  return formatResumeResponse(created);
};

export const updateResumeService = async (
  resumeId: string,
  userId: string,
  payload: unknown
) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);
  const parsed = updateResumeSchema.parse(payload ?? {});

  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!existing) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  const updateData: Prisma.ResumeUpdateInput = {};

  if (parsed.title !== undefined) updateData.title = parsed.title;
  if (parsed.templateId !== undefined) updateData.templateId = parsed.templateId;
  if (parsed.sectionOrder !== undefined)
    updateData.sectionOrder = parsed.sectionOrder;
  if (parsed.hiddenSections !== undefined)
    updateData.hiddenSections = parsed.hiddenSections;
  if (parsed.content !== undefined) {
    updateData.content = parsed.content as unknown as Prisma.InputJsonValue;
  }
  if (parsed.themeConfig !== undefined) {
    const mergedTheme = themeConfigSchema.parse({
      ...(existing.themeConfig as Record<string, unknown>),
      ...parsed.themeConfig,
    });
    updateData.themeConfig = mergedTheme as unknown as Prisma.InputJsonValue;
  }
  if (parsed.photoUrl !== undefined) {
    updateData.photoUrl = parsed.photoUrl;
    if (parsed.photoUrl === null) {
      updateData.photoPublicId = null;
    }
  }
  if (parsed.isDefault !== undefined) {
    updateData.isDefault = parsed.isDefault;
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.isDefault === true) {
      await tx.resume.updateMany({
        where: { userId, isDefault: true, id: { not: resumeId } },
        data: { isDefault: false },
      });
    }

    return tx.resume.update({
      where: { id: resumeId },
      data: updateData,
    });
  });

  if (parsed.photoUrl === null && existing.photoPublicId) {
    await cleanupCloudinaryAssetIfUnused(existing.photoPublicId, resumeId);
  }

  return formatResumeResponse(updated);
};

export const duplicateResumeService = async (
  resumeId: string,
  userId: string
) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);

  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!existing) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  const copyTitle = `${existing.title} (Copy)`.slice(0, 120);

  const duplicated = await prisma.resume.create({
    data: {
      userId,
      title: copyTitle,
      templateId: existing.templateId,
      themeConfig: existing.themeConfig as Prisma.InputJsonValue,
      sectionOrder: existing.sectionOrder,
      hiddenSections: existing.hiddenSections,
      photoUrl: existing.photoUrl,
      photoPublicId: existing.photoPublicId,
      content: existing.content as Prisma.InputJsonValue,
      isDefault: false,
    },
  });

  return formatResumeResponse(duplicated);
};

export const deleteResumeService = async (resumeId: string, userId: string) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);

  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!existing) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  await prisma.resume.delete({ where: { id: resumeId } });

  if (existing.photoPublicId) {
    await cleanupCloudinaryAssetIfUnused(existing.photoPublicId);
  }

  if (existing.isDefault) {
    const latestRemaining = await prisma.resume.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
    if (latestRemaining) {
      await prisma.resume.update({
        where: { id: latestRemaining.id },
        data: { isDefault: true },
      });
    }
  }
};

export const uploadResumePhotoService = async (
  resumeId: string,
  userId: string,
  localFilePath: string
) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);

  if (!localFilePath) {
    throw new BadRequestError('Photo file is required');
  }

  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!existing) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  const uploaded = await uploadOnCloudinary(localFilePath);
  if (!uploaded) {
    throw new BadRequestError('Failed to upload photo. Please try again.');
  }

  const currentTheme = themeConfigSchema.parse(existing.themeConfig ?? {});
  const updatedTheme = {
    ...currentTheme,
    showPhoto: true,
  };

  const updated = await prisma.resume.update({
    where: { id: resumeId },
    data: {
      photoUrl: uploaded.secure_url || uploaded.url,
      photoPublicId: uploaded.public_id,
      themeConfig: updatedTheme as unknown as Prisma.InputJsonValue,
    },
  });

  if (existing.photoPublicId && existing.photoPublicId !== uploaded.public_id) {
    await cleanupCloudinaryAssetIfUnused(existing.photoPublicId, resumeId);
  }

  return formatResumeResponse(updated);
};

export const deleteResumePhotoService = async (
  resumeId: string,
  userId: string
) => {
  validId('resumeId').parse(resumeId);
  validId('userId').parse(userId);

  const existing = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!existing) {
    throw new NotFoundError(`Resume with id ${resumeId} not found`);
  }

  const updated = await prisma.resume.update({
    where: { id: resumeId },
    data: {
      photoUrl: null,
      photoPublicId: null,
    },
  });

  if (existing.photoPublicId) {
    await cleanupCloudinaryAssetIfUnused(existing.photoPublicId, resumeId);
  }

  return formatResumeResponse(updated);
};

export const importResumeService = async (
  userId: string,
  file: Express.Multer.File,
  options?: { title?: string; templateId?: string }
) => {
  validId('userId').parse(userId);

  if (!file?.buffer) {
    throw new BadRequestError('A PDF or DOCX resume file is required');
  }

  const templateId: ResumeTemplateId =
    options?.templateId &&
    (RESUME_TEMPLATES as readonly string[]).includes(options.templateId)
      ? (options.templateId as ResumeTemplateId)
      : 'traditional_bd';

  const { text: rawText, headerLinks } = await extractResumeDocument(
    file.buffer,
    file.mimetype,
    file.originalname
  );

  const { content, parseSummary } = parseResumeTextToContent(
    rawText,
    templateId,
    headerLinks
  );

  const baseFileName = path
    .basename(file.originalname || 'Imported Resume', path.extname(file.originalname || ''))
    .replace(/[_-]+/g, ' ')
    .trim();

  const title =
    options?.title?.trim() ||
    (content.personalInfo.fullName
      ? `${content.personalInfo.fullName} - Imported Resume`
      : baseFileName || 'Imported Resume');

  const themeConfig = getDefaultThemeConfig(templateId);
  const existingCount = await prisma.resume.count({ where: { userId } });
  const shouldBeDefault = existingCount === 0;

  const sectionOrder = [
    ...DEFAULT_SECTION_ORDER,
    ...content.customSections.map((sec) => `custom:${sec.id}`),
  ];

  const created = await prisma.resume.create({
    data: {
      userId,
      title: title.slice(0, 120),
      templateId,
      themeConfig: themeConfig as unknown as Prisma.InputJsonValue,
      sectionOrder,
      hiddenSections: [],
      photoUrl: null,
      photoPublicId: null,
      content: content as unknown as Prisma.InputJsonValue,
      isDefault: shouldBeDefault,
    },
  });

  return {
    resume: formatResumeResponse(created),
    parseSummary,
  };
};
