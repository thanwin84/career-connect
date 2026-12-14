/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} from '../errors/customErrors';
import { prisma } from '../db/prisma';
import { uploadOnCloudinary } from '../utils/cloudinary';
import { logger } from '../utils/logger';
import { sendEmail } from '../utils/sendEmail';
import { userSchema } from '../schemas/userSchema';
import { comparePassword, hashPassword } from '../utils/password';

export const registerUser = async (data: any, file?: Express.Multer.File) => {
  const parsed = userSchema.omit({ educationRecords: true }).parse(data);
  const isFirstAccount = (await prisma.user.count()) === 0;

  let avatarUrl: string | undefined;
  let avatarPublicId: string | undefined;
  if (file) {
    const uploadResponse = await uploadOnCloudinary(file.path);
    if (uploadResponse) {
      avatarPublicId = uploadResponse.public_id;
      avatarUrl = uploadResponse.url;
    }
  }

  return await prisma.$transaction(
    async (tx) => {
      let primaryRole = null;
      if (parsed.role !== 'user') {
        const userRole = isFirstAccount ? 'admin' : parsed.role;
        primaryRole = await tx.role.findUnique({ where: { role: userRole } });
      }
      const defaultRole = await tx.role.findUnique({ where: { role: 'user' } });

      if (!defaultRole) {
        logger.error('Role not found for user');
        throw new NotFoundError(`role: ${parsed.role} is not found`);
      }

      const userExists = await tx.user.findUnique({
        where: { email: parsed.email },
      });

      if (userExists) {
        logger.warn(
          `Registration attempt failed: User with email ${parsed.email} already exists`
        );
        throw new BadRequestError('User is already registered');
      }

      const hashedPassword = await hashPassword(parsed.password);
      const roleIds = [defaultRole.id];
      if (primaryRole && primaryRole.id !== defaultRole.id) {
        roleIds.push(primaryRole.id);
      }

      const user = await tx.user.create({
        data: {
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          email: parsed.email,
          password: hashedPassword,
          phoneNumber: parsed.phoneNumber,
          accessStatus: parsed.accessStatus ?? true,
          twoStepAuthentication: parsed.twoStepAuthentication ?? false,
          isEmailVerified: parsed.isEmailVerified ?? false,
          avatarUrl,
          avatarPublicId,
          worksAt: parsed.worksAt
            ? { connect: { id: parsed.worksAt } }
            : undefined,
          location: parsed.location
            ? {
                create: {
                  city: parsed.location.city,
                  country: parsed.location.country,
                  detailsAddress: parsed.location.detailsAddress,
                },
              }
            : undefined,
          roles: {
            create: roleIds.map((roleId) => ({ roleId })),
          },
        },
        include: {
          roles: { include: { role: true } },
          location: true,
        },
      });

      await sendEmail({
        emailType: 'emailVerify',
        to: user.email,
        userId: user.id,
        tx,
      });

      logger.info(
        `New user registered: ${user.email} with role ${user.roles
          .map((r) => r.role.role)
          .join(', ')}`
      );
      return user;
    },
    { timeout: 15000 }
  );
};

export const loginUser = async (email: string, password: string) => {
  userSchema.pick({ email: true, password: true }).parse({ email, password });
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      roles: { include: { role: true } },
      worksAt: true,
      location: true,
      educationRecords: true,
    },
  });

  if (!user) {
    throw new NotFoundError('user does not exist');
  }
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new UnauthenticatedError('invalid credentials');
  }
  if (!user.accessStatus) {
    logger.warn(`Blocked user ${user.email} attempted to login`);
    throw new UnauthenticatedError('Access Denied');
  }
  logger.info(`${user.id} has accessed the site`);
  return user;
};

export const checkEmailService = async (email: string) => {
  if (!email) {
    throw new BadRequestError('Email does not exists');
  }
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  return {
    exists: Boolean(user),
  };
};
