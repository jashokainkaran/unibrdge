// Quick test for batch creation with minimal data
// Run this in browser console to test

async function testMinimalBatch() {
  try {
    console.log('Testing minimal batch creation...');
    
    // Test with only the most basic fields
    const testBatch = {
      name: 'Test Batch Simple',
      department: 'Computer Science',
      program: 'Bachelor'
    };

    console.log('Attempting to create minimal batch:', testBatch);
    
    // Try direct supabase call first
    const { data, error } = await window.supabaseAdmin
      .from('batches')
      .insert([testBatch])
      .select()
      .single();
    
    if (error) {
      console.error('Direct insert failed:', error);
      console.log('Error details:', {
        code: error.code,
        message: error.message,
        details: error.details
      });
      
      // Try to see what columns exist
      const { data: sample, error: sampleError } = await window.supabase
        .from('batches')
        .select('*')
        .limit(1);
      
      if (!sampleError && sample && sample.length > 0) {
        console.log('Current table columns:', Object.keys(sample[0]));
      }
    } else {
      console.log('Minimal batch created successfully:', data);
      
      // Clean up
      await window.supabaseAdmin.from('batches').delete().eq('id', data.id);
      console.log('Test batch cleaned up');
    }
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Make it available globally
window.testMinimalBatch = testMinimalBatch;
console.log('Run testMinimalBatch() to test with minimal data');
