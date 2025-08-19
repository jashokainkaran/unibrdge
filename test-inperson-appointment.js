import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testInPersonAppointment() {
  console.log('=== TESTING IN-PERSON APPOINTMENT CREATION ===');
  
  // Get a valid lecturer ID
  const { data: lecturers } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'lecturer')
    .limit(1);
  
  if (!lecturers || lecturers.length === 0) {
    console.log('No lecturers found');
    return;
  }
  
  const lecturer = lecturers[0];
  console.log('Using lecturer:', lecturer.full_name, lecturer.id);
  
  // Test creating an in-person appointment (this should now work with 'physical')
  try {
    const appointmentData = {
      student_id: '064a9699-666d-42f2-83a3-78d4319fa353',
      lecturer_id: lecturer.id,
      title: 'Test In-Person Meeting',
      description: 'Testing physical meeting type',
      start_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      end_time: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(), // Tomorrow + 1 hour
      meeting_type: 'physical', // Use the correct enum value
      status: 'confirmed'
    };
    
    const { data, error } = await supabase
      .from('appointments')
      .insert([appointmentData])
      .select()
      .single();
    
    if (error) {
      console.log('❌ Failed to create in-person appointment:', error.message);
    } else {
      console.log('✅ In-person appointment created successfully:', data);
      
      // Clean up - delete the test record
      await supabase
        .from('appointments')
        .delete()
        .eq('id', data.id);
      console.log('🧹 Cleaned up test appointment');
    }
  } catch (err) {
    console.log('❌ Exception creating in-person appointment:', err.message);
  }
}

testInPersonAppointment().catch(console.error);
