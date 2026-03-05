import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here';

export interface TokenPayload {
  userId: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Generates a JSON Web Token (JWT) for a given payload.
 * @param payload The data to include in the token (userId and role).
 * @returns A signed JWT string that expires in 7 days.
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verifies a JSON Web Token (JWT).
 * @param token The JWT string to verify.
 * @returns The decoded payload if valid, otherwise throws an error.
 */
export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}
