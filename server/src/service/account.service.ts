import {
  NotFoundError,
  BadRequestError,
  UnauthenticatedError,
} from '../errors/customErrors';
import { prisma } from '../db/prisma';
import { changePasswordSchema, userSchema } from '../schemas/userSchema';
import { scheduleDeleteAccountJob } from '../tasks/account-deletion/deleteAccountQueue';
import { validId } from '../utils';
import { logger } from '../utils/logger';
import { comparePassword, hashPassword } from '../utils/password';

export const changePasswordService = async ({
  userId,
  oldPassword,
  newPassword,
}: {
  userId: string;
  oldPassword: string;
  newPassword: string;
}) => {
  changePasswordSchema.parse({ oldPassword, newPassword });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError(`User with id ${userId} not found`);
  }
  const isPasswordValid = await comparePassword(oldPassword, user.password);
  if (!isPasswordValid) {
    throw new BadRequestError('Your current password is incorrect');
  }
  const hashedPassword = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });
};

export const reEnterPasswordService = async (
  password: string,
  userId: string
) => {
  validId('userId').parse(userId);
  userSchema.pick({ password: true }).parse({ password });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError(`User with id ${userId} not found`);
  }
  const isPasswordCorrect = await comparePassword(password, user.password);
  if (!isPasswordCorrect) {
    throw new UnauthenticatedError('invalid credentials');
  }
};

export const toggleTwoStepAuthenticationService = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError(`user with id ${userId} not found`);
  }
  if (!user.phoneNumber) {
    throw new BadRequestError(
      'Please provide your phone number to enable this'
    );
  }
  await prisma.user.update({
    where: { id: userId },
    data: { twoStepAuthentication: !user.twoStepAuthentication },
  });
};

export const deleteAccountService = async (userId: string) => {
  const existingUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!existingUser) {
    throw new NotFoundError(`User with id ${userId} could not be found`);
  }
  await prisma.user.update({
    where: { id: userId },
    data: { isDeleted: new Date() },
  });
  scheduleDeleteAccountJob(userId);
  logger.info(`user with ${existingUser.email} has deleted account`);
};
