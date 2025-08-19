-- SQL queries to add missing columns to the batches table
-- Run these in your Supabase SQL Editor (Dashboard > SQL Editor)

-- Add the 'code' column (if it doesn't exist)
ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS code VARCHAR(20) UNIQUE;

-- Add the 'capacity' column (if it doesn't exist)
ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS capacity INTEGER DEFAULT 0;

-- Add other potentially missing columns for completeness
ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS fees DECIMAL(10,2) DEFAULT 0;

ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS enrolled INTEGER DEFAULT 0;

ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS coordinator_email VARCHAR(255);

ALTER TABLE batches 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Update existing batches to have a default code if needed
-- This will generate codes like 'BATCH001', 'BATCH002', etc.
UPDATE batches 
SET code = 'BATCH' || LPAD(id::text, 3, '0')
WHERE code IS NULL;

-- Add comments to describe the columns
COMMENT ON COLUMN batches.code IS 'Unique batch identifier code';
COMMENT ON COLUMN batches.capacity IS 'Maximum number of students in the batch';
COMMENT ON COLUMN batches.fees IS 'Batch fees amount';
COMMENT ON COLUMN batches.enrolled IS 'Number of currently enrolled students';
COMMENT ON COLUMN batches.coordinator_email IS 'Email of the batch coordinator';
COMMENT ON COLUMN batches.status IS 'Current status of the batch (active, inactive, completed)';

-- Verify the table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'batches' 
ORDER BY ordinal_position;
