-- Add sample lecturers to profiles table
-- Only run this if you don't have any lecturers yet

INSERT INTO profiles (id, email, full_name, role) 
VALUES 
  (gen_random_uuid(), 'dr.smith@university.edu', 'Dr. John Smith', 'lecturer'),
  (gen_random_uuid(), 'prof.johnson@university.edu', 'Prof. Sarah Johnson', 'lecturer'),
  (gen_random_uuid(), 'dr.brown@university.edu', 'Dr. Michael Brown', 'lecturer'),
  (gen_random_uuid(), 'prof.davis@university.edu', 'Prof. Emily Davis', 'lecturer'),
  (gen_random_uuid(), 'dr.wilson@university.edu', 'Dr. Robert Wilson', 'lecturer')
ON CONFLICT (email) DO NOTHING;
