import path from 'path';
import dotenv from 'dotenv';
import { afterAll, vi } from 'vitest';

// 1. Always load .env.test BEFORE app/prisma modules initialize so tests NEVER hit dev DB or Redis
process.env.NODE_ENV = 'test';
dotenv.config({
  path: path.resolve(__dirname, '../../.env.test'),
  override: true,
});

// 2. Mock external 3rd-party services so tests never send real emails, SMS, or upload files
vi.mock('../utils/sendEmail', () => ({
  sendEmail: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../utils/cloudinary', () => ({
  uploadOnCloudinary: vi.fn().mockResolvedValue({
    url: 'https://res.cloudinary.com/test/image/upload/sample.png',
    public_id: 'test-public-id',
  }),
  deleteAsset: vi.fn().mockResolvedValue({ result: 'ok' }),
}));

vi.mock('../third party/twillioService', () => ({
  default: {
    sendVerificationToken: vi.fn().mockResolvedValue({ status: 'pending' }),
    verificationCheck: vi.fn().mockResolvedValue({ status: 'approved' }),
  },
}));

// 3. Disconnect Prisma cleanly after each test file finishes so Vitest exits immediately
afterAll(async () => {
  const { prisma } = await import('../db/prisma');
  await prisma.$disconnect();
});
