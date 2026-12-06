-- AlterTable
ALTER TABLE "group_profiles" ADD COLUMN     "location_shared_until" TIMESTAMP(6),
ADD COLUMN     "share_location" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "last_latitude" DOUBLE PRECISION,
ADD COLUMN     "last_longitude" DOUBLE PRECISION,
ADD COLUMN     "last_seen_at" TIMESTAMP(6);
