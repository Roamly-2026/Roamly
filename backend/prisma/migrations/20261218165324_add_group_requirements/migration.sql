-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "required_document_types" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "rules_text" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "rules_version" INTEGER NOT NULL DEFAULT 0;
