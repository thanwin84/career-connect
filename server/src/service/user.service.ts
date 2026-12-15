/* eslint-disable @typescript-eslint/no-explicit-any */
import { redisClient } from '../config/redis';
import { prisma } from '../db/prisma';
import { NotFoundError } from '../errors/customErrors';
import { educationSchema, userSchema } from '../schemas/userSchema';
import { Pagination } from '../types';
import { validId } from '../utils';
import { formatUserResponse } from '../utils/format';
import { deleteAsset, uploadOnCloudinary } from '../utils/cloudinary';

const userInclude = {
  roles: { include: { role: true } },
  worksAt: { include: { location: true } },
  location: true,
  educationRecords: true,
};

const cacheUser = async (userId: string, formattedUser: any) => {
  if (redisClient.isReady) {
    await redisClient.set(`users:${userId}`, JSON.stringify(formattedUser), {
      EX: 60 * 60 * 6,
    });
  }
};

export const currentUser = async (userId: string) => {
  validId('userId').parse(userId);
  let user;
  if (redisClient.isReady) {
    const cachedUser = await redisClient.get(`users:${userId}`);
    if (cachedUser) {
      user = JSON.parse(cachedUser);
    }
  }
  if (!user) {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: userInclude,
    });
    if (dbUser) {
      user = formatUserResponse(dbUser);
      await cacheUser(userId, user);
    }
  }

  if (!user) {
    throw new NotFoundError(`User with id ${userId} not found`);
  }
  return user;
};

export const getApplicationStatsService = async () => {
  const [users, jobs] = await Promise.all([
    prisma.user.count(),
    prisma.job.count(),
  ]);
  return { users, jobs };
};

export const updateUserService = async (
  data: any,
  userId: string,
  file?: Express.Multer.File
) => {
  validId('userId').parse(userId);
  const updatedUser = { ...data };
  delete updatedUser.password;
  const parsed = userSchema
    .omit({ educationRecords: true, password: true, role: true })
    .partial()
    .parse(updatedUser);

  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new NotFoundError('User does not exist');
  }

  const updateData: any = {};
  if (parsed.firstName !== undefined) updateData.firstName = parsed.firstName;
  if (parsed.lastName !== undefined) updateData.lastName = parsed.lastName;
  if (parsed.email !== undefined) updateData.email = parsed.email;
  if (parsed.phoneNumber !== undefined)
    updateData.phoneNumber = parsed.phoneNumber;
  if (parsed.accessStatus !== undefined)
    updateData.accessStatus = parsed.accessStatus;
  if (parsed.twoStepAuthentication !== undefined)
    updateData.twoStepAuthentication = parsed.twoStepAuthentication;
  if (parsed.worksAt) {
    updateData.worksAt = { connect: { id: parsed.worksAt } };
  }
  if (parsed.location) {
    if (existing.locationId) {
      updateData.location = {
        update: {
          city: parsed.location.city,
          country: parsed.location.country,
          detailsAddress: parsed.location.detailsAddress,
        },
      };
    } else {
      updateData.location = {
        create: {
          city: parsed.location.city,
          country: parsed.location.country,
          detailsAddress: parsed.location.detailsAddress,
        },
      };
    }
  }

  if (file) {
    const updatedAvatarPath = await uploadOnCloudinary(file.path);
    if (existing.avatarPublicId) {
      await deleteAsset(existing.avatarPublicId);
    }
    if (updatedAvatarPath) {
      updateData.avatarUrl = updatedAvatarPath.url;
      updateData.avatarPublicId = updatedAvatarPath.public_id;
    }
  }

  const dbUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    include: userInclude,
  });

  const formatted = formatUserResponse(dbUser);
  await cacheUser(userId, formatted);
  return formatted;
};

export const uploadPhotoService = async (
  localFilePath: string,
  userId: string
) => {
  validId('userId').parse(userId);
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new NotFoundError(`User with id ${userId} is not found`);
  }

  let avatarUrl = existing.avatarUrl;
  let avatarPublicId = existing.avatarPublicId;
  if (localFilePath) {
    const uploadedPhoto = await uploadOnCloudinary(localFilePath);
    if (uploadedPhoto) {
      avatarPublicId = uploadedPhoto.public_id;
      avatarUrl = uploadedPhoto.url;
    }
    if (existing.avatarPublicId) {
      await deleteAsset(existing.avatarPublicId);
    }
  }

  const dbUser = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl, avatarPublicId },
    include: userInclude,
  });

  const formatted = formatUserResponse(dbUser);
  await cacheUser(userId, formatted);
  return formatted;
};

export const addEducationEntryService = async (data: any, userId: string) => {
  validId('userId').parse(userId);
  const parsed = educationSchema.parse(data);

  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new NotFoundError(`User with id ${userId} is not found`);
  }

  await prisma.educationRecord.create({
    data: {
      userId,
      school: parsed.school,
      department: parsed.department,
      degree: parsed.degree,
      startMonth: parsed.startMonth,
      startYear: parsed.startYear,
      endMonth: parsed.endMonth,
      endYear: parsed.endYear,
      currentlyStudying: parsed.currentlyStudying ?? false,
    },
  });

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: userInclude,
  });

  const formatted = formatUserResponse(dbUser);
  await cacheUser(userId, formatted);
  return formatted;
};

export const deleteAddEducationEntryService = async (
  recordId: string,
  userId: string
) => {
  validId('recordId').parse(recordId);
  validId('userId').parse(userId);

  const record = await prisma.educationRecord.findFirst({
    where: { id: recordId, userId },
  });
  if (!record) {
    throw new NotFoundError('Record does not exists');
  }

  await prisma.educationRecord.delete({ where: { id: recordId } });

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: userInclude,
  });
  if (dbUser) {
    await cacheUser(userId, formatUserResponse(dbUser));
  }
};

export const updateEducationEntryService = async (
  data: any,
  userId: string,
  recordId: string
) => {
  validId('userId').parse(userId);
  validId('recordId').parse(recordId);
  const parsed = educationSchema.parse(data);

  const record = await prisma.educationRecord.findFirst({
    where: { id: recordId, userId },
  });
  if (!record) {
    throw new NotFoundError('Record is not found');
  }

  await prisma.educationRecord.update({
    where: { id: recordId },
    data: {
      school: parsed.school,
      department: parsed.department,
      degree: parsed.degree,
      startMonth: parsed.startMonth,
      startYear: parsed.startYear,
      endMonth: parsed.endMonth,
      endYear: parsed.endYear,
      currentlyStudying: parsed.currentlyStudying ?? false,
    },
  });

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: userInclude,
  });
  if (dbUser) {
    await cacheUser(userId, formatUserResponse(dbUser));
  }
};

export const getUserListService = async (
  page: number,
  limit: number,
  sort: string = 'desc',
  _id?: string
) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const where: any = {};
  if (_id) {
    validId('_id').parse(_id);
    where.id = _id;
  }

  const orderBy =
    sort === 'asc'
      ? { createdAt: 'asc' as const }
      : { createdAt: 'desc' as const };

  const [rows, usersCount] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: safeLimit,
      include: userInclude,
    }),
    prisma.user.count({ where }),
  ]);

  const pagination: Pagination = {
    totalPages: Math.ceil(usersCount / safeLimit),
    currentPage: safePage,
    totalItems: usersCount,
  };
  return {
    users: rows.map(formatUserResponse),
    pagination,
  };
};

export const addPhoneNumberService = async (
  phoneNumber: string,
  userId: string
) => {
  validId('userId').parse(userId);
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new NotFoundError(`User with id ${userId} is not found`);
  }

  const dbUser = await prisma.user.update({
    where: { id: userId },
    data: { phoneNumber },
    include: userInclude,
  });
  await cacheUser(userId, formatUserResponse(dbUser));
};

export const toggleAccessStatusService = async (userId: string) => {
  validId('userId').parse(userId);
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new NotFoundError(`User with id ${userId} is not found`);
  }

  const dbUser = await prisma.user.update({
    where: { id: userId },
    data: { accessStatus: !existing.accessStatus },
    include: userInclude,
  });
  const formatted = formatUserResponse(dbUser);
  await cacheUser(userId, formatted);
  return formatted;
};

export const usersNameAutocompleteSuggestionService = async (
  search: string = ''
) => {
  const term = (search || '').trim();
  const rows = await prisma.user.findMany({
    where: term
      ? {
          OR: [
            { firstName: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
          ],
        }
      : undefined,
    take: 10,
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  });

  return rows.map((u) => ({
    _id: u.id,
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
  }));
};

export const getUserByIdService = async (userId: string) => {
  validId('userId').parse(userId);
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: userInclude,
  });
  if (!dbUser) {
    throw new NotFoundError(`User with id ${userId} is not found`);
  }
  return formatUserResponse(dbUser);
};
