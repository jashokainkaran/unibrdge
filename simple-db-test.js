// Simple test to check appointments table and policies using admin client
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const adminClient = createClient(supabaseUrl, supabaseServiceKey);

async function checkAndFixDatabase() {
  try {
    console.log('=== CHECKING APPOINTMENTS TABLE STRUCTURE ===');
    
    // Check table columns
    const { data: columns, error: colError } = await adminClient
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_name', 'appointments')
      .order('ordinal_position');
    
    if (colError) {
      console.log('Column check error:', colError);
    } else {
      console.log('Current columns:', columns?.map(c => `${c.column_name} (${c.data_type})`));
    }
    
    console.log('\n=== CHECKING RLS POLICIES ===');
    
    // Raw SQL query to check policies
    const { data: policies, error: policyError } = await adminClient.rpc('sql', {
      query: `SELECT policyname, cmd, qual FROM pg_policies WHERE tablename = 'appointments'`
    });
    
    if (policyError) {
      console.log('Policy error:', policyError);
    } else {
      console.log('Current policies:', policies);
    }
    
    console.log('\n=== ATTEMPTING TO FIX RLS POLICIES ===');
    
    // Try to fix the RLS policies
    const statements = [
      `DROP POLICY IF EXISTS "Students can create appointments" ON appointments;`,
      `CREATE POLICY "Students and lecturers can create appointments" ON appointments FOR INSERT WITH CHECK (
        (auth.uid() = student_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'student')) OR
        (auth.uid() = lecturer_id AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'lecturer'))
      );`
    ];
    
    for (const statement of statements) {
      console.log(`Executing: ${statement.substring(0, 50)}...`);
      const { error } = await adminClient.rpc('sql', { query: statement });
      if (error) {
        console.log('Error:', error);
      } else {
        console.log('Success');
      }
    }
    
    console.log('\n=== VERIFYING POLICIES AFTER FIX ===');
    const { data: newPolicies, error: newPolicyError } = await adminClient.rpc('sql', {
      query: `SELECT policyname, cmd, qual FROM pg_policies WHERE tablename = 'appointments'`
    });
    
    if (newPolicyError) {
      console.log('New policy error:', newPolicyError);
    } else {
      console.log('Updated policies:', newPolicies);
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkAndFixDatabase();
