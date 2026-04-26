/*
  Warnings:

  - You are about to drop the column `questons` on the `Resume` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "embeddings" BYTEA;

-- AlterTable
ALTER TABLE "Resume" DROP COLUMN "questons",
ADD COLUMN     "questions" JSONB[];
