import { BadRequestError } from '../../errors/customErrors';
import { prisma } from '../../db/prisma';

export const deleteAccountTask = async (userId: string) => {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BadRequestError(`User with id ${userId} could not be found`);
    }
    await tx.jobApplication.deleteMany({ where: { candidateId: userId } });
    await tx.job.deleteMany({ where: { createdById: userId } });
    await tx.user.delete({ where: { id: userId } });
  });
};
