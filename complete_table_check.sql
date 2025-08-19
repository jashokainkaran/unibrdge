-- Complete SQL query to check all table structures
-- Copy and paste this entire script into your Supabase SQL Editor and run it

-- 1. Check existing timetables table structure
SELECT 'TIMETABLES TABLE:' as info;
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
SELECT 'PROFILES TABLE:' as info;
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
SELECT 'SUBJECTS TABLE:' as info;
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
SELECT 'BATCHES TABLE:' as info;
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'batches' 
AND table_schema = 'public'
ORDER BY ordinal_position;
