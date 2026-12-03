import { NextFunction, Request, Response } from 'express';
import { Permissions } from '../constants/permissions';
import { NotFoundError, UnauthorizedError } from '../errors/customErrors';
import { prisma } from '../db/prisma';

export const authorize = (requiredPermission: Permissions) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const userId = req.user.userId;
    if (!userId) {
      return next(new UnauthorizedError('Unauthorized'));
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        roles: {
          select: {
            role: {
              select: { permissions: true },
            },
          },
        },
      },
    });

    if (!user) {
      return next(new NotFoundError(`user with id ${userId} is not found`));
    }

    const hasPermission = user.roles.some((userRole) =>
      userRole.role.permissions.includes(requiredPermission)
    );

    if (hasPermission) {
      return next();
    }

    return next(
      new UnauthorizedError('You are not authorized to perform this action')
    );
  };
};
