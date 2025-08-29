-- DropForeignKey
ALTER TABLE "public"."Prompt" DROP CONSTRAINT "Prompt_projectId_fkey";

-- AlterTable
ALTER TABLE "public"."Project" ADD COLUMN     "promptId" TEXT;

-- CreateTable
CREATE TABLE "public"."_CompanyPrompts" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CompanyPrompts_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CompanyPrompts_B_index" ON "public"."_CompanyPrompts"("B");

-- AddForeignKey
ALTER TABLE "public"."Project" ADD CONSTRAINT "Project_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "public"."Prompt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_CompanyPrompts" ADD CONSTRAINT "_CompanyPrompts_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_CompanyPrompts" ADD CONSTRAINT "_CompanyPrompts_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."Prompt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
