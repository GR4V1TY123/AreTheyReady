-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "graph" JSONB,
ADD COLUMN     "requiredSkills" TEXT[],
ALTER COLUMN "batchName" DROP NOT NULL,
ALTER COLUMN "batchName" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "description" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "questons" JSONB[];
