import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testMeetingTypeEnum() {
  console.log('=== TESTING MEETING TYPE ENUM VALUES ===');
  
  // First get a valid lecturer ID
  const { data: lecturers } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'lecturer')
    .limit(1);
  
  if (!lecturers || lecturers.length === 0) {
    console.log('No lecturers found');
    return;
  }
  
  const lecturerId = lecturers[0].id;
  console.log('Using lecturer ID:', lecturerId);
  
  // Try different meeting type values to see what's accepted
  const testValues = ['online', 'offline', 'in-person', 'physical', 'face-to-face', 'remote', 'virtual'];
  
  for (const meetingType of testValues) {
    try {
      console.log(`\nTesting meeting_type: "${meetingType}"`);
      
      const { data, error } = await supabase
        .from('appointments')
        .insert({
          student_id: '064a9699-666d-42f2-83a3-78d4319fa353',
          lecturer_id: lecturerId,
          title: `Test ${meetingType}`,
          description: `Testing ${meetingType} meeting type`,
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          meeting_type: meetingType,
          status: 'confirmed'
        })
        .select();
      
      if (error) {
        console.log(`❌ "${meetingType}" failed:`, error.message);
      } else {
        console.log(`✅ "${meetingType}" succeeded!`);
        // Clean up - delete the test record
        if (data && data[0]) {
          await supabase
            .from('appointments')
            .delete()
            .eq('id', data[0].id);
          console.log(`🧹 Cleaned up test record for "${meetingType}"`);
        }
      }
    } catch (err) {
      console.log(`❌ "${meetingType}" exception:`, err.message);
    }
  }
}

testMeetingTypeEnum().catch(console.error);
