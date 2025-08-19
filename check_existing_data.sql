-- Check current data in your database
-- Run this first to see what data you have

SELECT 'LECTURERS IN PROFILES TABLE:' as info;
SELECT id, full_name, email, role FROM profiles WHERE role = 'lecturer';

SELECT 'ALL USERS IN PROFILES TABLE:' as info;
SELECT id, full_name, email, role FROM profiles ORDER BY role;

SELECT 'EXISTING BATCHES:' as info;
SELECT id, name, department, year FROM batches;

SELECT 'EXISTING SUBJECTS:' as info;
SELECT id, name, code, batch_id, lecturer_id FROM subjects;
