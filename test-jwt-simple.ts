import { generateToken, verifyToken } from './lib/jwt';

function test() {
  process.env.JWT_SECRET = 'test-secret';
  const payload = { userId: '12345', role: 'admin' };
  console.log('Original Payload:', payload);

  const token = generateToken(payload);
  console.log('Generated Token:', token);

  try {
    const decoded = verifyToken(token);
    console.log('Decoded Payload:', decoded);
    console.log('Verification SUCCESS');
  } catch (error) {
    console.error('Verification FAILED:', error);
  }
}

test();
