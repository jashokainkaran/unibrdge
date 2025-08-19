// Test appointment creation with correct schema
import { supabase } from './src/lib/supabase.js';

async function testAppointmentCreation() {
  console.log('Testing appointment creation with correct schema...');
  
  try {
    // Test data that matches the actual schema
    const testAppointment = {
      student_id: '064a9699-666d-42f2-83a3-78d4319fa353', // The logged-in student
      lecturer_id: '5f8c2e4d-1a6b-4c9e-8f7d-3e2a1b4c5d6e', // Prof. Logan Smith
      title: 'Test Appointment',
      description: 'Testing the appointment system',
      start_time: new Date('2025-08-19T14:00:00Z').toISOString(),
      end_time: new Date('2025-08-19T14:30:00Z').toISOString(),
      meeting_type: 'virtual',
      status: 'pending'
    };
    
    console.log('Creating appointment with data:', testAppointment);
    
    const { data, error } = await supabase
      .from('appointments')
      .insert([testAppointment])
      .select()
      .single();
      
    if (error) {
      console.error('❌ Error creating appointment:', error);
    } else {
      console.log('✅ Appointment created successfully:', data);
      
      // Now try to fetch it
      const { data: appointments, error: fetchError } = await supabase
        .from('appointments')
        .select('*')
        .eq('student_id', testAppointment.student_id)
        .order('start_time', { ascending: true });
        
      if (fetchError) {
        console.error('❌ Error fetching appointments:', fetchError);
      } else {
        console.log('✅ Fetched appointments:', appointments?.length || 0);
        appointments?.forEach((apt, i) => {
          console.log(`📅 Appointment ${i + 1}:`, {
            id: apt.id,
            title: apt.title,
            start_time: apt.start_time,
            meeting_type: apt.meeting_type,
            status: apt.status
          });
        });
      }
    }
    
  } catch (err) {
    console.error('❌ Test failed:', err);
  }
}

testAppointmentCreation();
