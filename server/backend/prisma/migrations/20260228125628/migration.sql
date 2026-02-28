/*
  Warnings:

  - Added the required column `capacity` to the `Batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subheading` to the `Batch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `Resume` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Status" AS ENUM ('Pending', 'Rejected', 'Accepted');

-- AlterTable
ALTER TABLE "Batch" ADD COLUMN     "capacity" INTEGER NOT NULL,
ADD COLUMN     "completed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "subheading" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "note" TEXT,
ADD COLUMN     "score" INTEGER,
ADD COLUMN     "status" "Status" NOT NULL;
