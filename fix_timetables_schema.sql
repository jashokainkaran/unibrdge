-- Add lecturer_id column to timetables table
ALTER TABLE timetables 
ADD COLUMN lecturer_id UUID REFERENCES profiles(id);

-- Add an index for better performance
CREATE INDEX IF NOT EXISTS idx_timetables_lecturer_id ON timetables(lecturer_id);

-- Check the updated schema
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'timetables' 
ORDER BY ordinal_position;
