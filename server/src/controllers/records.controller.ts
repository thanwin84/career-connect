import asyncHandler from '../utils/asyncHandler';
import { prisma } from '../db/prisma';
import { Request, Response } from 'express';
import { NotFoundError } from '../errors/customErrors';
import { validId } from '../utils';

const getCountryList = asyncHandler(async (_req: Request, res: Response) => {
  const countries = await prisma.country.findMany({
    include: { cities: true },
    orderBy: { name: 'asc' },
  });

  const formatted = countries.map((c) => ({
    ...c,
    _id: c.id,
    cities: c.cities.map((city) => ({ ...city, _id: city.id })),
  }));

  res.status(200).json({ data: formatted });
});

const getCityList = asyncHandler(async (req: Request, res: Response) => {
  const { countryId } = req.params;
  validId('countryId').parse(countryId);
  const country = await prisma.country.findUnique({
    where: { id: countryId },
    include: { cities: true },
  });
  if (!country) {
    throw new NotFoundError(`Country with id ${countryId} is not found`);
  }

  res.status(200).json({
    data: {
      ...country,
      _id: country.id,
      cities: country.cities.map((city) => ({ ...city, _id: city.id })),
    },
  });
});

export { getCountryList, getCityList };