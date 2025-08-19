// Test script to check database state and fix RLS
const { supabase, adminSupabase } = require('./src/lib/supabase.js');

async function debugDatabase() {
  try {
    console.log('=== DEBUGGING DATABASE STATE ===');
    
    // 1. Check current user and role
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      console.log('Current user ID:', session.user.id);
      console.log('Current user email:', session.user.email);
      
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();
        
      if (profileError) {
        console.log('Profile error:', profileError);
      } else {
        console.log('User profile:', profile);
      }
    }
    
    // 2. Check appointments table structure
    console.log('\n=== CHECKING TABLE STRUCTURE ===');
    const { data: structure, error: structureError } = await adminSupabase
      .rpc('exec_sql', { 
        sql: `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'appointments' ORDER BY ordinal_position;`
      });
    
    if (structureError) {
      console.log('Structure error:', structureError);
    } else {
      console.log('Table structure:', structure);
    }
    
    // 3. Check RLS policies
    console.log('\n=== CHECKING RLS POLICIES ===');
    const { data: policies, error: policyError } = await adminSupabase
      .rpc('exec_sql', { 
        sql: `SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual FROM pg_policies WHERE tablename = 'appointments';`
      });
    
    if (policyError) {
      console.log('Policy error:', policyError);
    } else {
      console.log('Current policies:', policies);
    }
    
    // 4. Try a simple appointment creation test
    console.log('\n=== TESTING APPOINTMENT CREATION ===');
    const testData = {
      student_id: '00000000-0000-0000-0000-000000000001', // dummy ID
      lecturer_id: session?.user?.id,
      title: 'Test Appointment',
      description: 'Testing RLS',
      start_time: new Date().toISOString(),
      end_time: new Date(Date.now() + 3600000).toISOString(),
      meeting_type: 'physical',
      status: 'pending'
    };
    
    const { data: testResult, error: testError } = await supabase
      .from('appointments')
      .insert([testData])
      .select()
      .single();
    
    if (testError) {
      console.log('Test creation error:', testError);
    } else {
      console.log('Test creation successful:', testResult);
      
      // Clean up test data
      await supabase.from('appointments').delete().eq('id', testResult.id);
    }
    
  } catch (error) {
    console.error('Debug error:', error);
  }
}

debugDatabase();
