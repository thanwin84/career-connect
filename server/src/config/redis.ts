import { createClient } from 'redis';
import { appConfig } from './appConfig';
import { logger } from '../utils/logger';

const redisClient = createClient({
  username: appConfig.REDIS_USERNAME,
  password: appConfig.REDIS_PASSWORD,
  socket: {
    host: appConfig.REDIS_HOST || '127.0.0.1',
    port: Number(appConfig.REDIS_PORT) || 6379,
  },
});

if (appConfig.REDIS_HOST) {
  (async () => {
    redisClient.on('error', (err) => logger.error(err));
    redisClient.on('ready', () => logger.info('Redis is ready'));
    await redisClient.connect();
  })();
} else {
  logger.warn('REDIS_HOST is not configured; Redis caching is disabled');
}

export { redisClient };

