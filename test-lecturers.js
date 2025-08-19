// Quick test to verify lecturers are being fetched correctly
import { dbQueries } from './src/lib/supabase.js';

async function testLecturers() {
  try {
    console.log('Testing lecturer fetching...');
    const lecturers = await dbQueries.getLecturers();
    console.log('Fetched lecturers:', lecturers);
    console.log('Number of lecturers found:', lecturers.length);
    
    lecturers.forEach((lecturer, index) => {
      console.log(`${index + 1}. ${lecturer.name} - ${lecturer.subject} (${lecturer.email})`);
    });
  } catch (error) {
    console.error('Error testing lecturers:', error);
  }
}

testLecturers();
