export const appConfig = {
  API_BASE_URL:
    process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5100/api/v1',
  BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5100',
  EMAIL_VERIFICATION_EXPIRY_TIME: Number(
    process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_EXPIRY_TIME || 15
  ),
  // Legacy aliases kept so existing imports keep working
  VITE_BASE_URL:
    process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5100/api/v1',
  VITE_BACkEND_URL:
    process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5100',
};

export const constants = {
  JOB_STATUS: {
    INTERVIEW: 'interview',
    DECLINED: 'declined',
    SHORTLISTED: 'shortListed',
    APPLIED: 'applied',
    HIRED: 'hired',
    ALL: 'all',
  } as const,
  JOB_TYPE: {
    FULL_TIME: 'full-time',
    PART_TIME: 'part-time',
    INTERNSHIP: 'internship',
    REMORE: 'remote',
    HYBRID: 'hybrid',
  } as const,
  JOB_SORT_BY: {
    NEWEST_FIRST: 'newest',
    OLDEST_FIRST: 'oldest',
    ASCENDING: 'a-z',
    DESCENDING: 'z-a',
  } as const,
  experianceLevel: {
    ENTRY: 'entry',
    MID: 'mid',
    SENIOR: 'senior',
    EXPERT: 'expert',
  } as const,
  UserRoles: {
    GUEST: 'guest',
    RECRUITER: 'recruiter',
    ADMIN: 'admin',
    MODERATOR: 'moderator',
    PREMIUM_USER: 'premium_user',
    PREMIUM_RECRUITER: 'premium_recruiter',
    USER: 'user',
  } as const,
};
