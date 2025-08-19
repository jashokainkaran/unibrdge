-- Add lecturer_id column to timetables table if it doesn't exist
ALTER TABLE timetables 
ADD COLUMN IF NOT EXISTS lecturer_id UUID REFERENCES profiles(id);

-- Check the updated schema
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'timetables' 
ORDER BY ordinal_position;
