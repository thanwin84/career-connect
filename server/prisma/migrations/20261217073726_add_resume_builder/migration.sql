-- CreateEnum
CREATE TYPE "ResumeTemplate" AS ENUM ('traditional_bd', 'modern_pro', 'ats_friendly');

-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN     "resumeId" TEXT,
ADD COLUMN     "resumeSnapshot" JSONB;

-- CreateTable
CREATE TABLE "Resume" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'Untitled Resume',
    "templateId" "ResumeTemplate" NOT NULL DEFAULT 'traditional_bd',
    "themeConfig" JSONB NOT NULL,
    "sectionOrder" TEXT[],
    "hiddenSections" TEXT[],
    "photoUrl" TEXT,
    "photoPublicId" TEXT,
    "content" JSONB NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Resume_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resume_userId_updatedAt_idx" ON "Resume"("userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resume" ADD CONSTRAINT "Resume_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
