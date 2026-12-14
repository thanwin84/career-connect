import { DuplicateResourceError, NotFoundError } from '../errors/customErrors';
import { prisma } from '../db/prisma';
import { addRoleSchema, removeRoleSchema, roleSchema } from '../schemas/role';

export const createRoleService = async (
  role: string,
  permissions: string[]
) => {
  roleSchema.parse({ role, permissions });
  await prisma.role.create({
    data: {
      role: role.trim().toLowerCase(),
      permissions,
    },
  });
};

export const removeRoleService = async (roleId: string, userId: string) => {
  removeRoleSchema.parse({ roleId, userId });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError('User is not found');
  }
  const userRole = await prisma.userRole.findUnique({
    where: {
      userId_roleId: { userId, roleId },
    },
  });
  if (!userRole) {
    throw new NotFoundError(`Role with id ${roleId} does not exists`);
  }
  await prisma.userRole.delete({
    where: {
      userId_roleId: { userId, roleId },
    },
  });
};

export const addRoleservice = async (roleId: string, userId: string) => {
  addRoleSchema.parse({ roleId, userId });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError('User is not found');
  }
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) {
    throw new NotFoundError(`Role with id ${roleId} does not exists`);
  }
  const roleExists = await prisma.userRole.findUnique({
    where: {
      userId_roleId: { userId, roleId },
    },
  });
  if (roleExists) {
    throw new DuplicateResourceError('Role already exists');
  }
  await prisma.userRole.create({
    data: { userId, roleId },
  });
};

export const getRolesService = async () => {
  const roles = await prisma.role.findMany();
  return roles;
};
