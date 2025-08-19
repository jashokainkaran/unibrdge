-- SQL script to create timetable_entries table
-- Run this in your Supabase SQL Editor

-- Create timetable_entries table
CREATE TABLE IF NOT EXISTS timetable_entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    lecturer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(100) NOT NULL,
    semester VARCHAR(50) DEFAULT 'current',
    academic_year INTEGER DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_timetable_entries_lecturer_id ON timetable_entries(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_batch_id ON timetable_entries(batch_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_day_time ON timetable_entries(day_of_week, start_time);

-- Create unique constraint to prevent time conflicts for same room
CREATE UNIQUE INDEX IF NOT EXISTS idx_timetable_entries_no_room_conflict 
ON timetable_entries(room, day_of_week, start_time);

-- Enable Row Level Security (RLS)
ALTER TABLE timetable_entries ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view timetable entries" ON timetable_entries
    FOR SELECT USING (true);

CREATE POLICY "Admin can manage timetable entries" ON timetable_entries
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.role = 'admin'
        )
    );

CREATE POLICY "Lecturers can view their timetable entries" ON timetable_entries
    FOR SELECT USING (
        lecturer_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.role IN ('admin', 'lecturer')
        )
    );

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_timetable_entries_updated_at 
    BEFORE UPDATE ON timetable_entries 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data (optional)
INSERT INTO timetable_entries (subject, lecturer_id, batch_id, day_of_week, start_time, end_time, room) 
SELECT 
    'Database Systems',
    (SELECT id FROM users WHERE role = 'lecturer' LIMIT 1),
    (SELECT id FROM batches LIMIT 1),
    'Monday',
    '09:00:00',
    '10:30:00',
    'Room 301'
WHERE EXISTS (SELECT 1 FROM users WHERE role = 'lecturer')
AND EXISTS (SELECT 1 FROM batches);

-- Verify the table was created
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'timetable_entries' 
ORDER BY ordinal_position;
