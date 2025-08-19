import { createClient } from '@supabase/supabase-js';

// Use the same Supabase config as the frontend
const supabaseUrl = 'https://xtfxnykxlhqkqgtqppqy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0ZnhueWt4bGhxa3FndHFwcHF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1MDY4MTUsImV4cCI6MjA1MDA4MjgxNX0.L1qJMUNrDT3SXy0mEJbGj9VqMm3scdm4c-KXp2pQKqM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAppointments() {
  console.log('🔍 Checking appointments table...');
  
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
      
    if (error) {
      console.error('❌ Error:', error);
      return;
    }
    
    console.log(`📊 Found ${data?.length || 0} appointments`);
    
    if (data && data.length > 0) {
      data.forEach((apt, i) => {
        console.log(`\n📅 Appointment ${i + 1}:`);
        console.log(`  - ID: ${apt.id}`);
        console.log(`  - Title: ${apt.title}`);
        console.log(`  - Date: ${apt.appointment_date}`);
        console.log(`  - Time: ${apt.appointment_time}`);
        console.log(`  - Status: ${apt.status}`);
        console.log(`  - Meeting Type: ${apt.meeting_type}`);
        console.log(`  - Student ID: ${apt.student_id}`);
        console.log(`  - Lecturer ID: ${apt.lecturer_id}`);
        console.log(`  - Created: ${apt.created_at}`);
      });
    } else {
      console.log('❌ No appointments found in database');
    }
    
    // Also check if there are any appointments for today or future
    const today = new Date().toISOString().split('T')[0];
    console.log(`\n🗓️ Checking appointments from ${today} onwards...`);
    
    const { data: futureAppts, error: futureError } = await supabase
      .from('appointments')
      .select('*')
      .gte('appointment_date', today)
      .order('appointment_date', { ascending: true });
      
    if (futureError) {
      console.error('❌ Error checking future appointments:', futureError);
    } else {
      console.log(`📊 Found ${futureAppts?.length || 0} upcoming appointments`);
    }
    
  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
}

// Also check the appointments table schema
async function checkSchema() {
  console.log('\n🔍 Checking appointments table schema...');
  
  try {
    // Try to get the enum values for meeting_type and status
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .limit(0); // Just get schema info
      
    if (error) {
      console.error('❌ Schema error:', error);
    } else {
      console.log('✅ Table exists and is accessible');
    }
  } catch (err) {
    console.error('❌ Schema check failed:', err);
  }
}

// Run both checks
console.log('🚀 Starting database checks...\n');
await checkSchema();
await checkAppointments();
console.log('\n✅ Database checks complete!');
