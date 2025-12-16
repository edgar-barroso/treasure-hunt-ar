-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add geography column to Item table
ALTER TABLE "Item" ADD COLUMN "point" geography(Point, 4326);

-- Populate point column with existing latitude/longitude data
UPDATE "Item" SET "point" = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography;

-- Make point column NOT NULL
ALTER TABLE "Item" ALTER COLUMN "point" SET NOT NULL;

-- Create spatial index on point column
CREATE INDEX "Item_point_idx" ON "Item" USING GIST ("point");

-- Remove old latitude/longitude columns
ALTER TABLE "Item" DROP COLUMN "latitude";
ALTER TABLE "Item" DROP COLUMN "longitude";