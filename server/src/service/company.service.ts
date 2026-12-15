/* eslint-disable @typescript-eslint/no-explicit-any */
import { DuplicateResourceError, NotFoundError } from '../errors/customErrors';
import { prisma } from '../db/prisma';
import { companySchema } from '../schemas/company.schema';
import { Pagination } from '../types';
import { validId } from '../utils';
import { formatCompanyResponse } from '../utils/format';

const companyInclude = {
  location: true,
  roles: { include: { role: true } },
  employees: { select: { id: true } },
};

export const createCompanyService = async (data: any) => {
  const parsed = companySchema
    .omit({ role: true, employees: true })
    .parse(data);

  const companyExists = await prisma.company.findUnique({
    where: { name: parsed.name },
  });
  if (companyExists) {
    throw new DuplicateResourceError('Company is already registered');
  }

  const company = await prisma.company.create({
    data: {
      name: parsed.name,
      description: parsed.description,
      admin: { connect: { id: parsed.adminID } },
      location: parsed.location
        ? {
            create: {
              city: parsed.location.city,
              country: parsed.location.country,
              detailsAddress: parsed.location.detailsAddress,
            },
          }
        : undefined,
    },
    include: companyInclude,
  });

  return formatCompanyResponse(company);
};

export const updateCompanyService = async (data: any, companyId: string) => {
  const parsed = companySchema.partial().parse(data);
  validId('companyId').parse(companyId);

  const existing = await prisma.company.findUnique({
    where: { id: companyId },
    include: { location: true },
  });
  if (!existing) {
    throw new NotFoundError('Company is not found');
  }

  const updateData: any = {};
  if (parsed.name !== undefined) updateData.name = parsed.name;
  if (parsed.description !== undefined)
    updateData.description = parsed.description;
  if (parsed.adminID !== undefined) {
    updateData.admin = { connect: { id: parsed.adminID } };
  }
  if (parsed.location) {
    if (existing.locationId) {
      updateData.location = {
        update: {
          city: parsed.location.city,
          country: parsed.location.country,
          detailsAddress: parsed.location.detailsAddress,
        },
      };
    } else {
      updateData.location = {
        create: {
          city: parsed.location.city,
          country: parsed.location.country,
          detailsAddress: parsed.location.detailsAddress,
        },
      };
    }
  }
  if (Array.isArray(parsed.role)) {
    updateData.roles = {
      deleteMany: {},
      create: parsed.role.map((roleId) => ({ roleId })),
    };
  }
  if (Array.isArray(parsed.employees)) {
    updateData.employees = {
      set: parsed.employees.map((id) => ({ id })),
    };
  }

  const updatedCompany = await prisma.company.update({
    where: { id: companyId },
    data: updateData,
    include: companyInclude,
  });

  return formatCompanyResponse(updatedCompany);
};

export const deleteCompanyService = async (companyId: string) => {
  validId('companyId').parse(companyId);
  const existing = await prisma.company.findUnique({
    where: { id: companyId },
  });
  if (!existing) {
    throw new NotFoundError('Company is not found');
  }
  const deletedCompany = await prisma.company.delete({
    where: { id: companyId },
    include: companyInclude,
  });
  return formatCompanyResponse(deletedCompany);
};

export const getCompanyListService = async (
  page: number = 1,
  limit: number = 10
) => {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const skip = (safePage - 1) * safeLimit;

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      skip,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
      include: companyInclude,
    }),
    prisma.company.count(),
  ]);

  const pagination: Pagination = {
    currentPage: safePage,
    totalPages: Math.ceil(total / safeLimit),
    totalItems: total,
  };

  return { data: companies.map(formatCompanyResponse), pagination };
};

export const getCompanyService = async (companyId: string) => {
  validId('companyId').parse(companyId);
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: companyInclude,
  });
  if (!company) {
    throw new NotFoundError('Company is not found');
  }
  return formatCompanyResponse(company);
};
