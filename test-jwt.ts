import { generateToken, verifyToken } from './lib/jwt';
import dotenv from 'dotenv';

dotenv.config();

function test() {
  const payload = { 
    userId: '12345', 
    name: 'Test User', 
    email: 'test@example.com', 
    role: 'admin' 
  };
  console.log('Original Payload:', payload);

  const token = generateToken(payload);
  console.log('Generated Token:', token);

  try {
    const decoded = verifyToken(token);
    console.log('Decoded Payload:', decoded);

    if (
      decoded.userId === payload.userId && 
      decoded.role === payload.role &&
      decoded.name === payload.name &&
      decoded.email === payload.email
    ) {
      console.log('Verification SUCCESS');
    } else {
      console.log('Verification FAILED: Payload mismatch');
    }
  } catch (error) {
    console.error('Verification FAILED:', error);
  }

  try {
    verifyToken('invalid-token');
    console.error('Invalid token verification FAILED (should have thrown)');
  } catch (error) {
    console.log('Invalid token correctly rejected');
  }
}

test();
