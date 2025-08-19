import { supabase } from '../lib/supabase';

export const testSupabaseConnection = async () => {
  try {
    console.log('Testing Supabase connection...');
    
    const startTime = Date.now();
    
    // Simple test to check if Supabase is reachable
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`Supabase connection test completed in ${duration}ms`);
    
    if (error && !error.message.includes('does not exist')) {
      console.error('Supabase connection error:', error);
      return { success: false, error: error.message, duration };
    }
    
    console.log('Supabase connection successful');
    return { success: true, duration };
    
  } catch (error) {
    console.error('Supabase connection test failed:', error);
    return { success: false, error: error.message };
  }
};

export const testAuth = async () => {
  try {
    console.log('Testing Supabase auth...');
    
    const startTime = Date.now();
    
    // Test auth by getting session
    const { data: { session }, error } = await supabase.auth.getSession();
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`Auth test completed in ${duration}ms`);
    
    if (error) {
      console.error('Auth test error:', error);
      return { success: false, error: error.message, duration };
    }
    
    console.log('Auth test successful, session:', session ? 'exists' : 'none');
    return { success: true, session, duration };
    
  } catch (error) {
    console.error('Auth test failed:', error);
    return { success: false, error: error.message };
  }
};
