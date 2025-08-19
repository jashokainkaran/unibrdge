import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testLecturerAppointmentCreation() {
  console.log('=== TESTING LECTURER APPOINTMENT CREATION ===');
  
  // Get a valid lecturer and student
  const { data: lecturers } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'lecturer')
    .limit(1);
  
  const { data: students } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'student')
    .limit(1);
  
  if (!lecturers || lecturers.length === 0) {
    console.log('No lecturers found');
    return;
  }
  
  if (!students || students.length === 0) {
    console.log('No students found');
    return;
  }
  
  const lecturer = lecturers[0];
  const student = students[0];
  
  console.log('Using lecturer:', lecturer.full_name, lecturer.id);
  console.log('Using student:', student.full_name, student.id);
  
  // Test creating a lecturer-initiated appointment
  try {
    const appointmentData = {
      student_id: student.id,
      lecturer_id: lecturer.id,
      title: 'Office Hours - Programming Help',
      description: 'Lecturer scheduled appointment to help with programming assignment',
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
      console.log('❌ Failed to create lecturer appointment:', error.message);
    } else {
      console.log('✅ Lecturer appointment created successfully:', data);
      
      // Clean up - delete the test record
      await supabase
        .from('appointments')
        .delete()
        .eq('id', data.id);
      console.log('🧹 Cleaned up test appointment');
    }
  } catch (err) {
    console.log('❌ Exception creating lecturer appointment:', err.message);
  }
}

testLecturerAppointmentCreation().catch(console.error);
