import axios from 'axios';

async function testRegistration() {
  const baseUrl = 'http://localhost:3000/api/auth/register';

  console.log('--- Testing Successful Registration ---');
  try {
    const res = await axios.post(baseUrl, {
      name: 'Test user',
      email: `test-${Date.now()}@example.com`,
      password: 'password123'
    });
    console.log('Response:', res.data);
  } catch (err: any) {
    console.error('Error:', err.response?.data || err.message);
  }

  console.log('\n--- Testing Duplicate Email ---');
  try {
    const fixedEmail = 'duplicate@example.com';
    // Create first
    await axios.post(baseUrl, { name: 'User 1', email: fixedEmail, password: 'password123' }).catch(() => {});
    // Try to create second
    const res = await axios.post(baseUrl, { name: 'User 2', email: fixedEmail, password: 'password123' });
    console.log('Response (Unexpected Success):', res.data);
  } catch (err: any) {
    console.log('Expected Error:', err.response?.data);
  }

  console.log('\n--- Testing Validation Failure ---');
  try {
    const res = await axios.post(baseUrl, {
      name: 'A', // Too short
      email: 'invalid-email',
      password: '123' // Too short
    });
    console.log('Response (Unexpected Success):', res.data);
  } catch (err: any) {
    console.log('Expected Error:', err.response?.data);
  }
}

// Note: This requires the dev server to be running.
// Since I cannot guarantee the server is up in this environment, 
// I will provide this to the user for manual verification or attempt to run if possible.
testRegistration();
