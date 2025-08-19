-- Fix appointments RLS policy to allow lecturers to create appointments

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Students can create appointments" ON appointments;

-- Create a new policy that allows both students and lecturers to create appointments
CREATE POLICY "Students and lecturers can create appointments" ON appointments FOR INSERT WITH CHECK (
  (auth.uid() = student_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student')) OR
  (auth.uid() = lecturer_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'lecturer'))
);

-- Also ensure the update policy allows both participants to modify appointments
DROP POLICY IF EXISTS "Participants can update appointments" ON appointments;

CREATE POLICY "Participants can update appointments" ON appointments FOR UPDATE USING (
  auth.uid() = student_id OR auth.uid() = lecturer_id
);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON appointments TO authenticated;
