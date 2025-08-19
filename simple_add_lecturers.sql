-- Simple approach: Just update existing profiles to be lecturers
-- This avoids the foreign key constraint issue

-- First, let's see what we have
SELECT 'CURRENT PROFILES AND ROLES:' as info;
SELECT id, email, full_name, role, created_at FROM profiles ORDER BY created_at;

-- If you have any existing profiles, we can update some to be lecturers
-- Uncomment and modify the lines below after seeing your existing data:

-- UPDATE profiles SET role = 'lecturer' 
-- WHERE email = 'replace_with_actual_email@example.com';

-- Or if you want to add a new profile manually with a specific UUID:
-- INSERT INTO profiles (id, email, full_name, role) 
-- VALUES 
-- ('replace-with-actual-uuid-from-auth-users', 'lecturer1@university.edu', 'Dr. Sample Lecturer', 'lecturer');
