import { cookies } from "next/headers";
import { verifyToken, TokenPayload } from "./jwt";

/**
 * Retrieves the current authenticated user's information from the 'token' cookie.
 * @returns TokenPayload if authenticated, otherwise null.
 */
export async function getCurrentUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const decoded = verifyToken(token);
    return decoded;
  } catch (error) {
    return null;
  }
}

/**
 * Checks if the current user has one of the allowed roles.
 * @param allowedRoles Array of role names that are permitted.
 * @returns TokenPayload if authorized, otherwise null.
 */
export async function requireRole(allowedRoles: string[]): Promise<TokenPayload | null> {
  const user = await getCurrentUser();
  
  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return user;
}
