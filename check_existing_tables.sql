-- Check structure of existing timetables and profiles tables
-- Run this to see what columns your existing tables have

-- 1. Check existing timetables table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'timetables' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Check profiles table structure (might be your users table)
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Check subjects table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'subjects' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Check batches table structure again to confirm
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'batches' 
AND table_schema = 'public'
ORDER BY ordinal_position;
