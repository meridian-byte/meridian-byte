-- AlterEnum
BEGIN;
CREATE TYPE "atlas"."Priority_new" AS ENUM ('HIGH', 'MEDIUM', 'LOW', 'NONE');
ALTER TABLE "atlas"."tasks" ALTER COLUMN "priority" DROP DEFAULT;
ALTER TABLE "atlas"."tasks" ALTER COLUMN "priority" TYPE "atlas"."Priority_new" USING ("priority"::text::"atlas"."Priority_new");
ALTER TYPE "atlas"."Priority" RENAME TO "Priority_old";
ALTER TYPE "atlas"."Priority_new" RENAME TO "Priority";
DROP TYPE "atlas"."Priority_old";
ALTER TABLE "atlas"."tasks" ALTER COLUMN "priority" SET DEFAULT 'NONE';
COMMIT;

-- AlterTable
ALTER TABLE "atlas"."tasks" ALTER COLUMN "priority" SET DEFAULT 'NONE';

