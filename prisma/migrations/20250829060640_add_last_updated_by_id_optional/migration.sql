/*
  Warnings:

  - You are about to drop the column `promptId` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `lastSavedBy` on the `Prompt` table. All the data in the column will be lost.
  - The `status` column on the `Prompt` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `_CompanyPrompts` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `createdById` on table `Prompt` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "public"."PromptStatus" AS ENUM ('ACTIVE', 'PAUSED', 'NON_ACTIVE');

-- DropForeignKey
ALTER TABLE "public"."Project" DROP CONSTRAINT "Project_promptId_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CompanyPrompts" DROP CONSTRAINT "_CompanyPrompts_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CompanyPrompts" DROP CONSTRAINT "_CompanyPrompts_B_fkey";

-- AlterTable
ALTER TABLE "public"."Project" DROP COLUMN "promptId";

-- AlterTable
ALTER TABLE "public"."Prompt" DROP COLUMN "lastSavedBy",
ADD COLUMN     "lastUpdatedById" TEXT,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."PromptStatus" NOT NULL DEFAULT 'ACTIVE',
ALTER COLUMN "createdById" SET NOT NULL;

-- DropTable
DROP TABLE "public"."_CompanyPrompts";

-- CreateIndex
CREATE INDEX "Prompt_status_idx" ON "public"."Prompt"("status");

-- CreateIndex
CREATE INDEX "Prompt_createdById_idx" ON "public"."Prompt"("createdById");

-- CreateIndex
CREATE INDEX "Prompt_lastUpdatedById_idx" ON "public"."Prompt"("lastUpdatedById");

-- AddForeignKey
ALTER TABLE "public"."Prompt" ADD CONSTRAINT "Prompt_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Prompt" ADD CONSTRAINT "Prompt_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Prompt" ADD CONSTRAINT "Prompt_lastUpdatedById_fkey" FOREIGN KEY ("lastUpdatedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
