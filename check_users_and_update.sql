-- Check existing users in profiles table
SELECT 'EXISTING PROFILES:' as info;
SELECT id, email, full_name, role FROM profiles;

-- Check the exact foreign key constraint causing the issue
SELECT 'FOREIGN KEY CONSTRAINTS ON PROFILES:' as info;
SELECT 
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
LEFT JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.table_name = 'profiles' 
AND tc.table_schema = 'public'
AND tc.constraint_type = 'FOREIGN KEY';
