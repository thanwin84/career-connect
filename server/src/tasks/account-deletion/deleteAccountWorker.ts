import { Worker } from 'bullmq';
import { deleteAccountTask } from './accountDeletionService';
import { redisConnectionConfig } from '../../config/redisConnection.config';
import { appConfig } from '../../config/appConfig';
import { logger } from '../../utils/logger';

export const deleteAccountWorker = appConfig.REDIS_HOST
  ? new Worker(
      'deleteAccount',
      async (job) => {
        const { userId } = job.data;
        await deleteAccountTask(userId);
      },
      {
        connection: redisConnectionConfig,
      }
    )
  : null;

if (!appConfig.REDIS_HOST) {
  logger.warn('REDIS_HOST is not configured; deleteAccountWorker is disabled');
}
