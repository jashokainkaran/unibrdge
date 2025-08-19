// Test what columns exist in appointments table
import { supabase } from './src/lib/supabase.js';

async function checkColumns() {
  console.log('Testing appointments table columns...');
  
  // Try different column combinations to see what exists
  const tests = [
    'id',
    'student_id',
    'lecturer_id', 
    'title',
    'scheduled_at',
    'appointment_date',
    'appointment_time',
    'start_time',
    'end_time',
    'meeting_type',
    'location',
    'zoom_join_url',
    'zoom_meeting_id',
    'status',
    'duration_minutes'
  ];
  
  for (const column of tests) {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(column)
        .limit(1);
        
      if (error) {
        console.log(`❌ Column "${column}" does NOT exist: ${error.message}`);
      } else {
        console.log(`✅ Column "${column}" exists`);
      }
    } catch (err) {
      console.log(`❌ Column "${column}" test failed: ${err.message}`);
    }
  }
}

checkColumns();
