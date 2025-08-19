-- Add sample data to test the timetable system
-- This script assumes you have profiles with role='lecturer' and some batches

-- First, let's see what we have
SELECT 'Current Lecturers' as info, count(*) as count FROM profiles WHERE role = 'lecturer'
UNION ALL
SELECT 'Current Batches' as info, count(*) as count FROM batches
UNION ALL  
SELECT 'Current Subjects' as info, count(*) as count FROM subjects;

-- Add some sample batches if none exist
INSERT INTO batches (name, year, department, created_at) VALUES
('CS-2024-A', 2024, 'Computer Science', NOW()),
('CS-2024-B', 2024, 'Computer Science', NOW()),
('EE-2024-A', 2024, 'Electrical Engineering', NOW()),
('ME-2024-A', 2024, 'Mechanical Engineering', NOW())
ON CONFLICT (name) DO NOTHING;

-- Add sample subjects with existing lecturers
-- This will create subjects and assign them to existing lecturers
WITH lecturer_batch_pairs AS (
  SELECT 
    l.id as lecturer_id,
    b.id as batch_id,
    l.full_name,
    b.name as batch_name,
    ROW_NUMBER() OVER() as rn
  FROM profiles l 
  CROSS JOIN batches b 
  WHERE l.role = 'lecturer'
  LIMIT 15  -- Create up to 15 subjects
)
INSERT INTO subjects (name, code, batch_id, lecturer_id, created_at)
SELECT 
  CASE 
    WHEN rn = 1 THEN 'Introduction to Programming'
    WHEN rn = 2 THEN 'Data Structures and Algorithms' 
    WHEN rn = 3 THEN 'Database Management Systems'
    WHEN rn = 4 THEN 'Web Development'
    WHEN rn = 5 THEN 'Software Engineering'
    WHEN rn = 6 THEN 'Computer Networks'
    WHEN rn = 7 THEN 'Operating Systems'
    WHEN rn = 8 THEN 'Machine Learning'
    WHEN rn = 9 THEN 'Artificial Intelligence'
    WHEN rn = 10 THEN 'Computer Graphics'
    WHEN rn = 11 THEN 'Mobile App Development'
    WHEN rn = 12 THEN 'Cybersecurity'
    WHEN rn = 13 THEN 'Computer Architecture'
    WHEN rn = 14 THEN 'Theory of Computation'
    ELSE 'Advanced Programming'
  END as name,
  CASE 
    WHEN rn = 1 THEN 'CS101'
    WHEN rn = 2 THEN 'CS201' 
    WHEN rn = 3 THEN 'CS301'
    WHEN rn = 4 THEN 'CS401'
    WHEN rn = 5 THEN 'SE301'
    WHEN rn = 6 THEN 'CS302'
    WHEN rn = 7 THEN 'CS303'
    WHEN rn = 8 THEN 'CS501'
    WHEN rn = 9 THEN 'CS502'
    WHEN rn = 10 THEN 'CS403'
    WHEN rn = 11 THEN 'CS404'
    WHEN rn = 12 THEN 'CS503'
    WHEN rn = 13 THEN 'CS304'
    ELSE 'CS505'
  END as code,
  batch_id,
  lecturer_id,
  NOW() as created_at
FROM lecturer_batch_pairs
ON CONFLICT (code) DO NOTHING;

-- Check what we created
SELECT 
  s.name as subject_name,
  s.code,
  b.name as batch_name,
  p.full_name as lecturer_name
FROM subjects s
JOIN batches b ON s.batch_id = b.id  
JOIN profiles p ON s.lecturer_id = p.id
ORDER BY s.name;
