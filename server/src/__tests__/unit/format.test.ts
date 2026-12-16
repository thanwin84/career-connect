import { describe, it, expect } from 'vitest';
import {
  formatMonth,
  formatUserResponse,
  fromPrismaJobType,
  toPrismaJobType,
} from '../../utils/format';
import { userSchema } from '../../schemas/userSchema';

/**
 * UNIT TESTS:
 * Fast, pure tests with NO database and NO HTTP calls.
 * Every test follows Arrange -> Act -> Assert (AAA).
 */
describe('format utilities (unit)', () => {
  it('converts 0-indexed month numbers into month names', () => {
    // Arrange & Act & Assert
    expect(formatMonth(0)).toBe('January');
    expect(formatMonth(11)).toBe('December');
  });

  it('maps hyphenated API job types to Prisma enum values and back', () => {
    expect(toPrismaJobType('full-time')).toBe('full_time');
    expect(toPrismaJobType('part-time')).toBe('part_time');
    expect(toPrismaJobType('remote')).toBe('remote');

    expect(fromPrismaJobType('full_time')).toBe('full-time');
    expect(fromPrismaJobType('part_time')).toBe('part-time');
    expect(fromPrismaJobType('hybrid')).toBe('hybrid');
  });

  it('formats a Prisma user into the client shape and strips password', () => {
    // Arrange: simulate a raw Prisma User with nested `roles` join records
    const prismaUser = {
      id: 'user-uuid-1',
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'alex@example.com',
      password: '$2b$10$hashedpassword',
      avatarUrl: 'https://cdn.example.com/avatar.png',
      avatarPublicId: 'avatar_123',
      roles: [
        {
          userId: 'user-uuid-1',
          roleId: 'role-uuid-1',
          role: {
            id: 'role-uuid-1',
            role: 'user',
            permissions: ['application:create', 'profile:write'],
          },
        },
      ],
      educationRecords: [{ id: 'edu-uuid-1', school: 'State University' }],
    };

    // Act
    const formatted = formatUserResponse(prismaUser);

    // Assert
    expect(formatted._id).toBe('user-uuid-1');
    expect(formatted.password).toBeUndefined();
    expect(formatted.avatar).toEqual({
      url: 'https://cdn.example.com/avatar.png',
      publicId: 'avatar_123',
    });
    expect(formatted.role).toEqual([
      {
        id: 'role-uuid-1',
        _id: 'role-uuid-1',
        role: 'user',
        permissions: ['application:create', 'profile:write'],
      },
    ]);
    expect(formatted.educationRecords[0]._id).toBe('edu-uuid-1');
  });
});

describe('userSchema validation (unit)', () => {
  const validPayload = {
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex@example.com',
    password: 'Password123!',
    role: 'user',
    location: { city: 'Dhaka', country: 'Bangladesh' },
  };

  it('accepts a valid user payload', () => {
    const result = userSchema.omit({ educationRecords: true }).safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = userSchema
      .omit({ educationRecords: true })
      .safeParse({ ...validPayload, password: 'short' });

    expect(result.success).toBe(false);
  });

  it('rejects an invalid email format', () => {
    const result = userSchema
      .omit({ educationRecords: true })
      .safeParse({ ...validPayload, email: 'not-an-email' });

    expect(result.success).toBe(false);
  });
});
