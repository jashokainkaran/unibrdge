// Test script to fix RLS policies directly
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2NzaW5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNDA0MTcxNSwiZXhwIjoyMDQ5NjE3NzE1fQ.8QSFJZgEV8xXjD4mXXqbMPVAUEXa5RHI7zHy8Gy1S_M';

const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

async function fixRLSPolicies() {
  try {
    console.log('Attempting to fix RLS policies...');
    
    // First, drop the existing restrictive policy
    const { error: dropError } = await supabaseAdmin.rpc('exec_sql', {
      sql: `DROP POLICY IF EXISTS "Students can create appointments" ON appointments;`
    });
    
    if (dropError && !dropError.message.includes('does not exist')) {
      console.error('Error dropping policy:', dropError);
      return;
    }
    console.log('Dropped old policy successfully');
    
    // Create new policy that allows both students and lecturers
    const { error: createError } = await supabaseAdmin.rpc('exec_sql', {
      sql: `CREATE POLICY "Students and lecturers can create appointments" ON appointments FOR INSERT WITH CHECK (
        (auth.uid() = student_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student')) OR
        (auth.uid() = lecturer_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'lecturer'))
      );`
    });
    
    if (createError) {
      console.error('Error creating new policy:', createError);
      return;
    }
    console.log('Created new policy successfully');
    
    console.log('RLS policies fixed successfully!');
    
  } catch (error) {
    console.error('Error fixing RLS policies:', error);
  }
}

fixRLSPolicies();
