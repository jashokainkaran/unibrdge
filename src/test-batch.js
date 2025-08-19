console.log('Testing batch creation...');

// Simple test function that can be run in browser console
async function testBatchCreation() {
  try {
    // Test with a simple batch object
    const testBatch = {
      code: 'TEST2024',
      name: 'Test Batch 2024',
      department: 'Computer Science',
      program: 'Bachelor',
      capacity: 50,
      start_date: '2024-08-01',
      end_date: '2024-12-01',
      coordinator_email: 'test@example.com',
      fees: 1000,
      description: 'Test batch',
      status: 'upcoming',
      enrolled: 0
    };

    console.log('Attempting to create batch:', testBatch);
    
    // Use the api helper from supabase.js
    const result = await window.api.createBatch(testBatch);
    console.log('Batch created successfully:', result);
    
    return result;
  } catch (error) {
    console.error('Error creating batch:', error);
    throw error;
  }
}

// Make it available globally
window.testBatchCreation = testBatchCreation;

console.log('Test function ready. Run testBatchCreation() in console.');
