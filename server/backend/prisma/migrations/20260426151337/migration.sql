/*
  Warnings:

  - You are about to drop the column `embeddings` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `graph` on the `Batch` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Batch" DROP COLUMN "embeddings",
DROP COLUMN "graph";
