import { supabase, supabaseAdmin } from './src/lib/supabase.js';

async function testDatabase() {
  console.log('Testing database connection...');
  
  try {
    // Test 1: Check if batches table exists
    console.log('1. Testing batches table access...');
    const { data, error } = await supabase
      .from('batches')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('Batches table error:', error);
      
      // If table doesn't exist, try to create it
      console.log('2. Trying to create batches table...');
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS public.batches (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          department TEXT NOT NULL,
          program TEXT NOT NULL,
          capacity INTEGER DEFAULT 50,
          start_date DATE,
          end_date DATE,
          coordinator_email TEXT,
          fees DECIMAL(10,2) DEFAULT 0,
          description TEXT,
          prerequisites JSONB DEFAULT '[]',
          status TEXT DEFAULT 'upcoming',
          enrolled INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        -- Enable RLS
        ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
        
        -- Create policy for admins
        CREATE POLICY "Admins can do everything" ON public.batches
          FOR ALL USING (true);
      `;
      
      const { error: createError } = await supabaseAdmin.rpc('exec_sql', { sql: createTableQuery });
      if (createError) {
        console.error('Failed to create table:', createError);
      } else {
        console.log('Batches table created successfully!');
      }
    } else {
      console.log('Batches table exists and accessible:', data);
    }
    
    // Test 2: Try creating a test batch with admin client
    console.log('3. Testing batch creation with admin client...');
    const testBatch = {
      code: 'TEST-001',
      name: 'Test Batch',
      department: 'Computer Science',
      program: 'Bachelor',
      capacity: 30,
      start_date: '2025-08-01',
      end_date: '2025-12-01',
      coordinator_email: 'test@example.com',
      fees: 1000,
      description: 'Test batch for debugging',
      status: 'upcoming',
      enrolled: 0
    };
    
    const { data: createdBatch, error: createError } = await supabaseAdmin
      .from('batches')
      .insert([testBatch])
      .select()
      .single();
    
    if (createError) {
      console.error('Failed to create test batch:', createError);
    } else {
      console.log('Test batch created successfully:', createdBatch);
      
      // Clean up: delete the test batch
      await supabaseAdmin.from('batches').delete().eq('id', createdBatch.id);
      console.log('Test batch cleaned up');
    }
    
  } catch (error) {
    console.error('Database test failed:', error);
  }
}

testDatabase();
