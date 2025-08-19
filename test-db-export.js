// Test if dbQueries functions are properly exported
import { dbQueries } from './src/lib/supabase.js';

console.log('=== TESTING DB QUERIES EXPORT ===');

console.log('Available methods in dbQueries:');
const methods = Object.getOwnPropertyNames(dbQueries)
  .filter(name => typeof dbQueries[name] === 'function')
  .sort();

methods.forEach(method => {
  console.log(`  ✓ ${method}`);
});

console.log('\nLooking for lecturer appointment functions:');
console.log('  createAppointmentAsLecturer:', typeof dbQueries.createAppointmentAsLecturer);
console.log('  createAppointmentWithZoomAsLecturer:', typeof dbQueries.createAppointmentWithZoomAsLecturer);

console.log('\nComparing with student appointment functions:');
console.log('  createAppointment:', typeof dbQueries.createAppointment);
console.log('  createAppointmentWithZoom:', typeof dbQueries.createAppointmentWithZoom);

if (typeof dbQueries.createAppointmentAsLecturer !== 'function') {
  console.log('\n❌ createAppointmentAsLecturer is NOT a function!');
} else {
  console.log('\n✅ createAppointmentAsLecturer is available!');
}

if (typeof dbQueries.createAppointmentWithZoomAsLecturer !== 'function') {
  console.log('❌ createAppointmentWithZoomAsLecturer is NOT a function!');
} else {
  console.log('✅ createAppointmentWithZoomAsLecturer is available!');
}
