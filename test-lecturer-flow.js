import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM2MTcyMzEsImV4cCI6MjA2OTE5MzIzMX0.USqK0-DB_JC8iNhXgiRkCpibj0PuSZ7H6quS8xQTeE4';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Import the same dbQueries structure used in the app
const dbQueries = {
  async convertTo24Hour(time12h) {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
  },

  async sendMessage(messageData) {
    console.log('Sending message:', messageData);
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        sender_id: messageData.senderId,
        recipient_id: messageData.recipientId,
        content: messageData.content,
        message_type: 'text'
      }]);
    
    if (error) {
      console.error('Message error:', error);
      throw error;
    }
    
    return data;
  },

  async createAppointmentAsLecturer(appointmentData) {
    try {
      console.log('Lecturer creating appointment:', appointmentData);
      
      // Convert the appointment data to match your database schema
      const appointmentDateTime = `${appointmentData.appointment_date}T${await this.convertTo24Hour(appointmentData.appointment_time)}`;
      const startTime = new Date(appointmentDateTime);
      const endTime = new Date(startTime.getTime() + (appointmentData.duration || 30) * 60000);
      
      // Map meeting_type to match your database enum values
      const dbMeetingType = appointmentData.meeting_type === 'online' ? 'virtual' : 'physical';
      
      const dbAppointment = {
        student_id: appointmentData.student_id,
        lecturer_id: appointmentData.lecturer_id,
        title: appointmentData.title,
        description: appointmentData.description,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        meeting_type: dbMeetingType,
        status: appointmentData.status || 'confirmed'
      };

      const { data, error } = await supabase
        .from('appointments')
        .insert([dbAppointment])
        .select()
        .single();

      if (error) {
        console.error('Database error creating appointment:', error);
        throw error;
      }
      
      console.log('Successfully created appointment:', data);
      
      // Send message to student about the appointment (lecturer creating appointment)
      try {
        const { data: studentData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', appointmentData.student_id)
          .single();
        
        const studentName = studentData?.full_name || 'Student';
        
        const messageContent = dbMeetingType === 'virtual' 
          ? `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}`
          : `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nDescription: ${appointmentData.description || 'No description provided'}`;
        
        await this.sendMessage({
          senderId: appointmentData.lecturer_id,
          recipientId: appointmentData.student_id,
          content: messageContent
        });
        
        console.log('Appointment notification sent to student');
      } catch (messageError) {
        console.error('Failed to send appointment notification:', messageError);
        // Don't throw error here - appointment was created successfully
      }
      
      return data;
      
    } catch (error) {
      console.error('Error in createAppointmentAsLecturer:', error);
      throw error;
    }
  }
};

async function testLecturerAppointmentFlow() {
  console.log('=== TESTING LECTURER APPOINTMENT FLOW (LIKE UI) ===');
  
  // Get a valid lecturer and student
  const { data: lecturers } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'lecturer')
    .limit(1);
  
  const { data: students } = await supabase
    .from('profiles')
    .select('id, full_name, email')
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
  
  // Simulate form data from lecturer UI
  const formData = {
    student_id: student.id,
    lecturer_id: lecturer.id,
    title: 'Office Hours - Programming Discussion',
    description: 'Lecturer initiated appointment to discuss programming assignment progress',
    appointment_date: '2025-08-19', // Tomorrow
    appointment_time: '02:30 PM',
    meeting_type: 'in-person', // UI sends this
    duration: 60,
    status: 'scheduled'  // Valid status
  };
  
  console.log('Form data (as sent from lecturer UI):', formData);
  
  try {
    const createdAppointment = await dbQueries.createAppointmentAsLecturer(formData);
    console.log('✅ Lecturer appointment created successfully!');
    console.log('Created appointment:', createdAppointment);
    
    // Check if student received a message
    const { data: messages } = await supabase
      .from('messages')
      .select('*')
      .eq('recipient_id', student.id)
      .eq('sender_id', lecturer.id)
      .order('created_at', { ascending: false })
      .limit(1);
    
    if (messages && messages.length > 0) {
      console.log('✅ Student received notification message:');
      console.log('Subject:', messages[0].subject);
      console.log('Content preview:', messages[0].content.substring(0, 100) + '...');
    } else {
      console.log('❌ No message found for student');
    }
    
    // Clean up - delete the test records
    if (createdAppointment) {
      await supabase
        .from('appointments')
        .delete()
        .eq('id', createdAppointment.id);
      console.log('🧹 Cleaned up test appointment');
    }
    
    if (messages && messages.length > 0) {
      await supabase
        .from('messages')
        .delete()
        .eq('id', messages[0].id);
      console.log('🧹 Cleaned up test message');
    }
    
  } catch (error) {
    console.log('❌ Failed to create lecturer appointment:', error.message);
    console.log('Error details:', error);
  }
}

testLecturerAppointmentFlow().catch(console.error);
