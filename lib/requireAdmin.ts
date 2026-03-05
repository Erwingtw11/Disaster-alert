import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./jwt";

/**
 * Helper to require ADMIN role in API routes.
 * @param request The incoming NextRequest
 * @returns Decoded user payload if valid and admin, otherwise a NextResponse (401 or 403)
 */
export async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized: Token tidak ditemukan" },
      { status: 401 }
    );
  }

  try {
    const decoded = verifyToken(token);

    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Akses hanya untuk ADMIN" },
        { status: 403 }
      );
    }

    return decoded;
  } catch (error) {
    return NextResponse.json(
      { error: "Unauthorized: Token tidak valid" },
      { status: 401 }
    );
  }
}
