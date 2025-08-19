-- Create the appointments table if it doesn't exist
CREATE TYPE IF NOT EXISTS appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lecturer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  location TEXT,
  zoom_meeting_id TEXT,
  zoom_join_url TEXT,
  zoom_password TEXT,
  status appointment_status DEFAULT 'pending',
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_appointments_student ON appointments(student_id);
CREATE INDEX IF NOT EXISTS idx_appointments_lecturer ON appointments(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_at ON appointments(scheduled_at);

-- Enable RLS if not already enabled
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'appointments' 
        AND policyname = 'Users can view their own appointments'
    ) THEN
        CREATE POLICY "Users can view their own appointments" ON appointments FOR SELECT USING (
          auth.uid() = student_id OR auth.uid() = lecturer_id
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'appointments' 
        AND policyname = 'Students can create appointments'
    ) THEN
        CREATE POLICY "Students can create appointments" ON appointments FOR INSERT WITH CHECK (
          auth.uid() = student_id
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'appointments' 
        AND policyname = 'Participants can update appointments'
    ) THEN
        CREATE POLICY "Participants can update appointments" ON appointments FOR UPDATE USING (
          auth.uid() = student_id OR auth.uid() = lecturer_id
        );
    END IF;
END
$$;

-- Check if table was created successfully
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'appointments') 
        THEN 'Appointments table exists!'
        ELSE 'Failed to create appointments table'
    END as result;
