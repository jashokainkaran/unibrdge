import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNjk1NDc2OSwiZXhwIjoyMDUyNTMwNzY5fQ.JT9VbP0YYWJHaHuaJzYClEhZqJTvUwPUE5Jz31bA7Vs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAppointmentsTable() {
  try {
    console.log('Checking if appointments table exists...');
    
    // Try to query the appointments table
    const { data, error } = await supabase
      .from('appointments')
      .select('id')
      .limit(1);
    
    if (error) {
      console.log('Error querying appointments table:', error);
      console.log('Table might not exist. Creating it...');
      
      // Check what tables actually exist
      const { data: tables, error: tablesError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');
      
      if (tablesError) {
        console.log('Error checking tables:', tablesError);
      } else {
        console.log('Existing tables:', tables.map(t => t.table_name));
      }
      
    } else {
      console.log('Appointments table exists and is accessible!');
      console.log('Sample query result:', data);
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

checkAppointmentsTable();
