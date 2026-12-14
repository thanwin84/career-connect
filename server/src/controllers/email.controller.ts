import { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import { prisma } from '../db/prisma';
import { NotFoundError } from '../errors/customErrors';
import { statusCodes } from '../constants';
import { ApiResponse } from '../utils/ApiResponse';
import { logger } from '../utils/logger';

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body;
  const user = await prisma.user.findFirst({
    where: {
      emailVerifyToken: token,
      emailVerifyTokenExpiry: { gt: new Date() },
    },
  });
  if (!user) {
    throw new NotFoundError('Token is expired or Invalid');
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerifyToken: null,
      emailVerifyTokenExpiry: null,
    },
  });
  logger.info(`User with ${user.id} has verified email`);
  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(statusCodes.OK, {}, 'Your email is verified successfully')
    );
});
