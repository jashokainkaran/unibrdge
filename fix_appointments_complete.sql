-- Comprehensive fix for appointments table and RLS policies

-- First, let's add missing fields to match the code expectations
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS start_time TIMESTAMPTZ;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS end_time TIMESTAMPTZ;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS meeting_type TEXT DEFAULT 'physical';

-- Update existing records to have start_time from scheduled_at
UPDATE appointments SET start_time = scheduled_at WHERE start_time IS NULL;
UPDATE appointments SET end_time = scheduled_at + INTERVAL '1 hour' * (duration_minutes / 60.0) WHERE end_time IS NULL;

-- Drop the restrictive RLS policy
DROP POLICY IF EXISTS "Students can create appointments" ON appointments;

-- Create new RLS policy that allows both students and lecturers to create appointments
CREATE POLICY "Students and lecturers can create appointments" ON appointments FOR INSERT WITH CHECK (
  (auth.uid() = student_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student')) OR
  (auth.uid() = lecturer_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'lecturer'))
);

-- Ensure participants can update appointments
DROP POLICY IF EXISTS "Participants can update appointments" ON appointments;
CREATE POLICY "Participants can update appointments" ON appointments FOR UPDATE USING (
  auth.uid() = student_id OR auth.uid() = lecturer_id
);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON appointments TO authenticated;

-- Verify the table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'appointments' 
ORDER BY ordinal_position;
