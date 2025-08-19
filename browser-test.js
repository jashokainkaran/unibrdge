// Simple browser console test
// Open browser console and paste this code

console.log('Testing lecturer fetch...');

// Simulate the database call to see what's happening
async function testDirectDatabaseCall() {
  try {
    // This should work if you're on the website with the running app
    if (typeof dbQueries !== 'undefined') {
      console.log('Using app dbQueries...');
      const lecturers = await dbQueries.getLecturers();
      console.log('Lecturers from app:', lecturers);
      return lecturers;
    } else {
      console.log('dbQueries not available in this context');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testDirectDatabaseCall();
