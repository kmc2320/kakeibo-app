/*
  Warnings:

  - You are about to drop the column `english` on the `Point` table. All the data in the column will be lost.
  - You are about to drop the column `math` on the `Point` table. All the data in the column will be lost.
  - Added the required column `grade` to the `Point` table without a default value. This is not possible if the table is not empty.
  - Added the required column `studentNum` to the `Point` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Point" DROP COLUMN "english",
DROP COLUMN "math",
ADD COLUMN     "grade" INTEGER NOT NULL,
ADD COLUMN     "studentNum" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "public"."Student" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "studentNum" INTEGER NOT NULL,
    "grade" INTEGER NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);
