import { Queue } from 'bullmq';
import { redisConnectionConfig } from '../../config/redisConnection.config';
import { appConfig } from '../../config/appConfig';
import { logger } from '../../utils/logger';

export const deleteAccountQueue = appConfig.REDIS_HOST
  ? new Queue('deleteAccount', {
      connection: redisConnectionConfig,
    })
  : null;

export const scheduleDeleteAccountJob = (userId: string) => {
  if (!deleteAccountQueue) {
    logger.warn(
      'REDIS_HOST is not configured; cannot schedule deleteAccount job'
    );
    return;
  }
  deleteAccountQueue.add('deleteAccount', { userId }, { delay: 2 * 60 * 1000 });
};
