// Test which status values work
import { supabase } from './src/lib/supabase.js';

async function testStatuses() {
  console.log('Testing status enum values...');
  
  const statuses = ['pending', 'confirmed', 'completed', 'cancelled', 'scheduled', 'active'];
  
  for (const status of statuses) {
    console.log(`Testing status: ${status}`);
    
    const { data, error } = await supabase
      .from('appointments')
      .insert([{
        student_id: '064a9699-666d-42f2-83a3-78d4319fa353',
        lecturer_id: '5f8c2e4d-1a6b-4c9e-8f7d-3e2a1b4c5d6e',
        title: `Test ${status}`,
        start_time: new Date().toISOString(),
        end_time: new Date(Date.now() + 30*60000).toISOString(),
        meeting_type: 'virtual',
        status: status
      }])
      .select()
      .single();
      
    if (error) {
      console.log(`❌ Status '${status}' failed: ${error.message}`);
    } else {
      console.log(`✅ Status '${status}' works!`);
      // Clean up - delete the test record
      await supabase.from('appointments').delete().eq('id', data.id);
    }
  }
}

testStatuses();
