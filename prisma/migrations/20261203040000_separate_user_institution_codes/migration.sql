-- Add role-specific institution code columns.
ALTER TABLE "user" ADD COLUMN "mssv" TEXT;
ALTER TABLE "user" ADD COLUMN "mscb" TEXT;

-- Move existing institutionCode values to the matching role column.
UPDATE "user"
SET "mssv" = "institutionCode"
WHERE "role" = 'STUDENT' AND "institutionCode" IS NOT NULL;

UPDATE "user"
SET "mscb" = "institutionCode"
WHERE "role" = 'LECTURER' AND "institutionCode" IS NOT NULL;

DROP INDEX "user_institutionCode_key";
ALTER TABLE "user" DROP COLUMN "institutionCode";

CREATE UNIQUE INDEX "user_mssv_key" ON "user"("mssv");
CREATE UNIQUE INDEX "user_mscb_key" ON "user"("mscb");
