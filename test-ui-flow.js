import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Simulate the UI form submission for in-person appointment
async function testInPersonAppointmentFlow() {
  console.log('=== TESTING IN-PERSON APPOINTMENT FLOW ===');
  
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
  
  // Simulate the form data from UI (using 'in-person' as the UI does)
  const formData = {
    student_id: '064a9699-666d-42f2-83a3-78d4319fa353',
    lecturer_id: lecturer.id,
    title: 'Test In-Person Meeting from UI',
    description: 'Testing the fixed mapping from in-person to physical',
    appointment_date: '2025-08-19', // Tomorrow
    appointment_time: '02:00 PM',
    meeting_type: 'in-person', // UI sends this
    duration: 30,
    status: 'pending'
  };
  
  console.log('Form data (as sent from UI):', formData);
  
  // Test the mapping logic that should convert 'in-person' to 'physical'
  const dbMeetingType = formData.meeting_type === 'online' ? 'virtual' : 'physical';
  console.log('Mapped meeting type for DB:', dbMeetingType);
  
  // Convert datetime
  const appointmentDateTime = `${formData.appointment_date}T14:00:00`; // 2:00 PM
  const startTime = new Date(appointmentDateTime);
  const endTime = new Date(startTime.getTime() + (formData.duration || 30) * 60000);
  
  const dbAppointment = {
    student_id: formData.student_id,
    lecturer_id: formData.lecturer_id,
    title: formData.title,
    description: formData.description,
    start_time: startTime.toISOString(),
    end_time: endTime.toISOString(),
    meeting_type: dbMeetingType, // Should be 'physical' now
    status: 'confirmed'
  };
  
  console.log('Database appointment data:', dbAppointment);
  
  try {
    const { data, error } = await supabase
      .from('appointments')
      .insert([dbAppointment])
      .select()
      .single();
    
    if (error) {
      console.log('❌ Failed to create appointment:', error.message);
      console.log('Error details:', error);
    } else {
      console.log('✅ In-person appointment created successfully!');
      console.log('Created appointment:', data);
      
      // Clean up - delete the test record
      await supabase
        .from('appointments')
        .delete()
        .eq('id', data.id);
      console.log('🧹 Cleaned up test appointment');
    }
  } catch (err) {
    console.log('❌ Exception:', err.message);
  }
}

testInPersonAppointmentFlow().catch(console.error);
