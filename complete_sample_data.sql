-- Complete sample data setup for timetable system
-- This script will create all necessary data for testing

-- Step 1: Check current state
SELECT 'Current Data Summary' as section, '' as details
UNION ALL
SELECT 'Lecturers', CAST(count(*) as TEXT) FROM profiles WHERE role = 'lecturer'
UNION ALL
SELECT 'Students', CAST(count(*) as TEXT) FROM profiles WHERE role = 'student'
UNION ALL
SELECT 'Admins', CAST(count(*) as TEXT) FROM profiles WHERE role = 'admin'
UNION ALL
SELECT 'Batches', CAST(count(*) as TEXT) FROM batches
UNION ALL  
SELECT 'Subjects', CAST(count(*) as TEXT) FROM subjects
UNION ALL
SELECT 'Timetable Entries', CAST(count(*) as TEXT) FROM timetables;

-- Step 2: Create sample lecturers if none exist
INSERT INTO profiles (id, email, full_name, role, created_at) VALUES
(gen_random_uuid(), 'john.smith@university.edu', 'Dr. John Smith', 'lecturer', NOW()),
(gen_random_uuid(), 'sarah.johnson@university.edu', 'Prof. Sarah Johnson', 'lecturer', NOW()),
(gen_random_uuid(), 'michael.brown@university.edu', 'Dr. Michael Brown', 'lecturer', NOW()),
(gen_random_uuid(), 'emily.davis@university.edu', 'Dr. Emily Davis', 'lecturer', NOW()),
(gen_random_uuid(), 'david.wilson@university.edu', 'Prof. David Wilson', 'lecturer', NOW()),
(gen_random_uuid(), 'lisa.anderson@university.edu', 'Dr. Lisa Anderson', 'lecturer', NOW())
ON CONFLICT (email) DO NOTHING;

-- Step 3: Create sample batches
INSERT INTO batches (name, year, department, created_at) VALUES
('CS-2024-A', 2024, 'Computer Science', NOW()),
('CS-2024-B', 2024, 'Computer Science', NOW()),
('CS-2023-A', 2023, 'Computer Science', NOW()),
('EE-2024-A', 2024, 'Electrical Engineering', NOW()),
('ME-2024-A', 2024, 'Mechanical Engineering', NOW()),
('IT-2024-A', 2024, 'Information Technology', NOW())
ON CONFLICT (name) DO NOTHING;

-- Step 4: Create subjects with proper lecturer assignments
WITH lecturer_ids AS (
  SELECT id, full_name, ROW_NUMBER() OVER(ORDER BY full_name) as rn
  FROM profiles WHERE role = 'lecturer'
),
batch_ids AS (
  SELECT id, name, department, ROW_NUMBER() OVER(ORDER BY name) as rn
  FROM batches
)
INSERT INTO subjects (name, code, batch_id, lecturer_id, created_at)
SELECT 
  CASE 
    WHEN s.subject_num = 1 THEN 'Introduction to Programming'
    WHEN s.subject_num = 2 THEN 'Data Structures and Algorithms'
    WHEN s.subject_num = 3 THEN 'Database Management Systems'
    WHEN s.subject_num = 4 THEN 'Web Development'
    WHEN s.subject_num = 5 THEN 'Software Engineering'
    WHEN s.subject_num = 6 THEN 'Computer Networks'
    WHEN s.subject_num = 7 THEN 'Operating Systems'
    WHEN s.subject_num = 8 THEN 'Artificial Intelligence'
    WHEN s.subject_num = 9 THEN 'Machine Learning'
    WHEN s.subject_num = 10 THEN 'Computer Graphics'
    WHEN s.subject_num = 11 THEN 'Mobile App Development'
    WHEN s.subject_num = 12 THEN 'Cybersecurity'
    WHEN s.subject_num = 13 THEN 'Computer Architecture'
    WHEN s.subject_num = 14 THEN 'Theory of Computation'
    WHEN s.subject_num = 15 THEN 'Digital Signal Processing'
    WHEN s.subject_num = 16 THEN 'Circuit Analysis'
    WHEN s.subject_num = 17 THEN 'Thermodynamics'
    WHEN s.subject_num = 18 THEN 'Fluid Mechanics'
    WHEN s.subject_num = 19 THEN 'Network Security'
    ELSE 'Advanced Programming'
  END as name,
  CASE 
    WHEN s.subject_num = 1 THEN 'CS101'
    WHEN s.subject_num = 2 THEN 'CS201'
    WHEN s.subject_num = 3 THEN 'CS301'
    WHEN s.subject_num = 4 THEN 'CS401'
    WHEN s.subject_num = 5 THEN 'SE301'
    WHEN s.subject_num = 6 THEN 'CS302'
    WHEN s.subject_num = 7 THEN 'CS303'
    WHEN s.subject_num = 8 THEN 'CS501'
    WHEN s.subject_num = 9 THEN 'CS502'
    WHEN s.subject_num = 10 THEN 'CS403'
    WHEN s.subject_num = 11 THEN 'CS404'
    WHEN s.subject_num = 12 THEN 'CS503'
    WHEN s.subject_num = 13 THEN 'CS304'
    WHEN s.subject_num = 14 THEN 'CS504'
    WHEN s.subject_num = 15 THEN 'EE301'
    WHEN s.subject_num = 16 THEN 'EE201'
    WHEN s.subject_num = 17 THEN 'ME301'
    WHEN s.subject_num = 18 THEN 'ME302'
    WHEN s.subject_num = 19 THEN 'IT401'
    ELSE 'CS505'
  END as code,
  b.id as batch_id,
  l.id as lecturer_id,
  NOW() as created_at
FROM (
  SELECT generate_series(1, 20) as subject_num
) s
CROSS JOIN lecturer_ids l
CROSS JOIN batch_ids b
WHERE s.subject_num <= 20 
  AND ((s.subject_num - 1) % (SELECT COUNT(*) FROM lecturer_ids)) + 1 = l.rn
  AND ((s.subject_num - 1) % (SELECT COUNT(*) FROM batch_ids)) + 1 = b.rn
ON CONFLICT (code) DO NOTHING;

-- Step 5: Create some sample timetable entries
WITH sample_subjects AS (
  SELECT 
    s.id, 
    s.name, 
    s.code,
    ROW_NUMBER() OVER(ORDER BY s.name) as rn
  FROM subjects s
  LIMIT 10
)
INSERT INTO timetables (subject_id, day_of_week, start_time, end_time, room, notes, created_at)
SELECT 
  s.id,
  ((s.rn - 1) % 5) + 1 as day_of_week, -- Distribute across Monday(1) to Friday(5)
  CASE 
    WHEN (s.rn - 1) % 4 = 0 THEN '09:00'
    WHEN (s.rn - 1) % 4 = 1 THEN '10:30'
    WHEN (s.rn - 1) % 4 = 2 THEN '13:00'
    ELSE '14:30'
  END as start_time,
  CASE 
    WHEN (s.rn - 1) % 4 = 0 THEN '10:30'
    WHEN (s.rn - 1) % 4 = 1 THEN '12:00'
    WHEN (s.rn - 1) % 4 = 2 THEN '14:30'
    ELSE '16:00'
  END as end_time,
  'Room ' || (100 + s.rn) as room,
  'Sample class for ' || s.name as notes,
  NOW() as created_at
FROM sample_subjects s;

-- Step 6: Verify the data was created
SELECT 'Final Data Summary' as section, '' as details
UNION ALL
SELECT 'Total Subjects Created', CAST(count(*) as TEXT) FROM subjects
UNION ALL
SELECT 'Total Timetable Entries', CAST(count(*) as TEXT) FROM timetables
UNION ALL
SELECT 'Sample Subject with Details', 
       s.name || ' (' || s.code || ') - ' || b.name || ' - ' || p.full_name
FROM subjects s
JOIN batches b ON s.batch_id = b.id
JOIN profiles p ON s.lecturer_id = p.id
LIMIT 3;
