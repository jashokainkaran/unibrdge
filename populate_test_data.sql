-- Check if we have subjects and lecturers
SELECT 'Subjects' as table_name, count(*) as row_count FROM subjects
UNION ALL
SELECT 'Lecturers' as table_name, count(*) as row_count FROM profiles WHERE role = 'lecturer'
UNION ALL
SELECT 'Batches' as table_name, count(*) as row_count FROM batches
UNION ALL
SELECT 'Timetables' as table_name, count(*) as row_count FROM timetables;

-- If subjects table is empty, let's add some sample data
-- First, ensure we have some batches
INSERT INTO batches (name, year, department, created_at) VALUES
('CS-2024-A', 2024, 'Computer Science', NOW()),
('CS-2024-B', 2024, 'Computer Science', NOW()),
('EE-2024-A', 2024, 'Electrical Engineering', NOW())
ON CONFLICT (name) DO NOTHING;

-- Add some sample subjects with lecturers
-- Note: Replace the lecturer_id with actual IDs from your profiles table
WITH sample_lecturers AS (
  SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 3
),
sample_batches AS (
  SELECT id, name FROM batches LIMIT 3
)
INSERT INTO subjects (name, code, batch_id, lecturer_id, created_at)
SELECT 
  CASE 
    WHEN ROW_NUMBER() OVER() = 1 THEN 'Data Structures'
    WHEN ROW_NUMBER() OVER() = 2 THEN 'Database Systems' 
    WHEN ROW_NUMBER() OVER() = 3 THEN 'Web Development'
    WHEN ROW_NUMBER() OVER() = 4 THEN 'Algorithm Analysis'
    WHEN ROW_NUMBER() OVER() = 5 THEN 'Software Engineering'
    ELSE 'Programming Fundamentals'
  END as name,
  CASE 
    WHEN ROW_NUMBER() OVER() = 1 THEN 'CS201'
    WHEN ROW_NUMBER() OVER() = 2 THEN 'CS301' 
    WHEN ROW_NUMBER() OVER() = 3 THEN 'CS401'
    WHEN ROW_NUMBER() OVER() = 4 THEN 'CS202'
    WHEN ROW_NUMBER() OVER() = 5 THEN 'CS302'
    ELSE 'CS101'
  END as code,
  sb.id as batch_id,
  sl.id as lecturer_id,
  NOW() as created_at
FROM sample_batches sb
CROSS JOIN sample_lecturers sl
ON CONFLICT (code) DO NOTHING;
