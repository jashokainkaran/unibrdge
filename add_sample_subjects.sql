-- Add sample subjects to your database
-- This script will create subjects using existing lecturers and batches

-- First, let's see what lecturers and batches we have
SELECT 'Available Lecturers:' as info;
SELECT id, full_name, email FROM profiles WHERE role = 'lecturer';

SELECT 'Available Batches:' as info;
SELECT id, name, department FROM batches;

-- Now add some sample subjects
-- Replace the subqueries with actual IDs if you prefer

-- Sample subjects for different departments/batches
INSERT INTO subjects (id, name, code, batch_id, lecturer_id) 
VALUES 
  -- Computer Science subjects
  (
    gen_random_uuid(),
    'Programming Fundamentals',
    'CS101',
    (SELECT id FROM batches WHERE department ILIKE '%computer%' OR department ILIKE '%cs%' OR department ILIKE '%it%' LIMIT 1),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 0)
  ),
  (
    gen_random_uuid(),
    'Data Structures',
    'CS201',
    (SELECT id FROM batches WHERE department ILIKE '%computer%' OR department ILIKE '%cs%' OR department ILIKE '%it%' LIMIT 1),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 0)
  ),
  
  -- Mathematics subjects
  (
    gen_random_uuid(),
    'Calculus I',
    'MATH101',
    (SELECT id FROM batches LIMIT 1 OFFSET 0),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 1)
  ),
  (
    gen_random_uuid(),
    'Linear Algebra',
    'MATH201',
    (SELECT id FROM batches LIMIT 1 OFFSET 0),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 1)
  ),
  
  -- General subjects that can be added to any batch
  (
    gen_random_uuid(),
    'Physics I',
    'PHY101',
    (SELECT id FROM batches LIMIT 1 OFFSET 1),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 0)
  ),
  (
    gen_random_uuid(),
    'English Literature',
    'ENG101',
    (SELECT id FROM batches LIMIT 1 OFFSET 1),
    (SELECT id FROM profiles WHERE role = 'lecturer' LIMIT 1 OFFSET 1)
  )
ON CONFLICT (code) DO NOTHING;
