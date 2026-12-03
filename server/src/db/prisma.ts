import { PrismaClient } from '@prisma/client';
import { appConfig } from '../config/appConfig';
import { logger } from '../utils/logger';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      appConfig.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (appConfig.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export const connectToPostgres = async () => {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL connected successfully via Prisma');
  } catch (error) {
    logger.error('PostgreSQL connection failed', error);
    process.exit(1);
  }
};
