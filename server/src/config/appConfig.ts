import * as dotenv from 'dotenv';
import path from 'path';

if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
  dotenv.config({
    path: path.resolve(__dirname, '../../.env.test'),
    override: true,
  });
} else {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config();
  dotenv.config({ path: path.resolve(process.cwd(), 'src/.env') });
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

const rawRedisHost = (process.env.REDIS_HOST || '').trim();
let parsedRedisHost = rawRedisHost;
let parsedRedisPort = process.env.REDIS_PORT;

if (rawRedisHost && !rawRedisHost.includes('://')) {
  const lastColon = rawRedisHost.lastIndexOf(':');
  if (lastColon > 0) {
    const possiblePort = rawRedisHost.slice(lastColon + 1);
    if (/^\d+$/.test(possiblePort)) {
      parsedRedisHost = rawRedisHost.slice(0, lastColon);
      if (!parsedRedisPort) {
        parsedRedisPort = possiblePort;
      }
    }
  }
}

export const appConfig = {
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  DATABASE_URL: process.env.DATABASE_URL,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_MESSAGING_SERVICE_ID: process.env.TWILIO_MESSAGING_SERVICE_ID,
  FRONT_END_BASE_URL: process.env.FRONT_END_BASE_URL,
  REDIS_USERNAME: process.env.REDIS_USERNAME,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  REDIS_HOST: parsedRedisHost,
  REDIS_PORT: parsedRedisPort,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  MAILTRAP_AUTH_USER: process.env.MAILTRAP_AUTH_USER,
  MAILTRAP_PASSWORD: process.env.MAILTRAP_PASSWORD,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_EMBEDDING_MODEL:
    process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  GEMINI_FLASH_MODEL: process.env.GEMINI_FLASH_MODEL || 'gemini-3.5-flash-lite',
};

export const sortOptions = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'a-z': { position: 1 },
  'z-a': { position: -1 },
};

export const prismaSortOptions = {
  newest: { createdAt: 'desc' as const },
  oldest: { createdAt: 'asc' as const },
  'a-z': { position: 'asc' as const },
  'z-a': { position: 'desc' as const },
};
