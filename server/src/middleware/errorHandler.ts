import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { statusCodes } from '../constants';
import { logger } from '../utils/logger';
import { z } from 'zod';

interface CustomError extends Error {
  statusCode?: number;
  status?: number;
}
const maskSessitiveData = (body: Record<string, string>) => {
  if (!body) {
    return {};
  }
  const filteredBody = { ...body };
  if (filteredBody.password) {
    filteredBody.password = '******';
  }
  return filteredBody;
};
const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) => {
  logger.error({
    message: err.message || 'Intenal Server Error',
    statusCodes: err.statusCode || statusCodes.INTERNAL_SERVER_ERROR,
    stack: err.stack,
    method: req.method,
    url: maskSessitiveData(req.body),
    params: req.params,
    query: req.query,
  });

  if (err instanceof z.ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: formattedErrors,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target =
        (err.meta?.target as string[] | undefined)?.join(', ') || 'resource';
      res.status(statusCodes.CONFLICT).json({
        success: false,
        message: `Duplicate value for ${target}`,
      });
      return;
    }
    if (err.code === 'P2025') {
      res.status(statusCodes.NOT_FOUND).json({
        success: false,
        message: (err.meta?.cause as string) || 'Record not found',
      });
      return;
    }
    if (err.code === 'P2003') {
      res.status(statusCodes.BAD_REQUEST).json({
        success: false,
        message: `Invalid reference for ${String(err.meta?.field_name || 'related record')}`,
      });
      return;
    }
    res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Invalid database query payload',
    });
    return;
  }

  const resolvedStatus =
    err.statusCode || err.status || statusCodes.INTERNAL_SERVER_ERROR;
  res.status(resolvedStatus).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};

export default errorHandler;
