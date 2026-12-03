import { z } from 'zod';

export const validId = (IdName: string) => {
  return z
    .string({ required_error: `${IdName} is required` })
    .min(1, `${IdName} is required`)
    .uuid(`Invalid ${IdName} Id`);
};
