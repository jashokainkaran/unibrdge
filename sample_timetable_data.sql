-- Sample data for testing the Global Timetable Management system
-- Run this in your Supabase SQL Editor to add test data

-- First, let's check if we need to add some subjects (assuming you have lecturers and batches already)
-- You can modify the IDs below to match your actual lecturer and batch IDs

-- Sample subjects (replace lecturer_id and batch_id with actual IDs from your database)
INSERT INTO subjects (name, code, batch_id, lecturer_id) VALUES 
('Mathematics', 'MATH101', (SELECT id FROM batches LIMIT 1), (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1)),
('Physics', 'PHY101', (SELECT id FROM batches LIMIT 1), (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1)),
('Computer Science', 'CS101', (SELECT id FROM batches LIMIT 1), (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1))
ON CONFLICT DO NOTHING;

-- Sample timetable entries
INSERT INTO timetables (subject_id, day_of_week, start_time, end_time, room, notes) VALUES 
(
  (SELECT id FROM subjects WHERE code = 'MATH101' LIMIT 1),
  1, -- Monday
  '09:00:00',
  '10:30:00',
  'Room 101',
  'Introduction to Calculus'
),
(
  (SELECT id FROM subjects WHERE code = 'PHY101' LIMIT 1),
  2, -- Tuesday
  '11:00:00',
  '12:30:00',
  'Lab 201',
  'Classical Mechanics Lab'
),
(
  (SELECT id FROM subjects WHERE code = 'CS101' LIMIT 1),
  3, -- Wednesday
  '14:00:00',
  '15:30:00',
  'Computer Lab',
  'Programming Fundamentals'
)
ON CONFLICT DO NOTHING;
