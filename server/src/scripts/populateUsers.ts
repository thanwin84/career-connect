import { prisma } from '../db/prisma';
import { hashPassword } from '../utils/password';
import { logger } from '../utils/logger';
import { populateRoles } from './seedRoles';
import { users } from './users';

export const populateUsers = async () => {
  const usersCount = await prisma.user.count();
  if (usersCount > 0) {
    logger.info('Users already exist, skipping seeding');
    return;
  }

  await populateRoles();
  const roles = await prisma.role.findMany();
  const roleMap = new Map(roles.map((r) => [r.role.toLowerCase(), r.id]));

  for (const user of users) {
    const hashedPassword = await hashPassword(user.password);
    const roleId = roleMap.get(user.role.toLowerCase());

    await prisma.user.create({
      data: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: hashedPassword,
        accessStatus: user.accessStatus ?? true,
        twoStepAuthentication: user.twoStepAuthentication ?? false,
        phoneNumber: user.phoneNumber,
        isEmailVerified: user.isEmailVerified ?? false,
        location: user.location
          ? {
              create: {
                city: user.location.city,
                country: user.location.country,
                detailsAddress: user.location.detailsAddress,
              },
            }
          : undefined,
        roles: roleId
          ? {
              create: [{ roleId }],
            }
          : undefined,
      },
    });
  }

  logger.info('Users seeded successfully');
};
