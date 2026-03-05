import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_jwt_key_here";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Ambil token dari cookie
  const token = request.cookies.get("token")?.value;

  // 2. Jika tidak ada token, langsung redirect ke /login
  if (!token) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json(
        { error: "Unauthorized: Token tidak ditemukan" },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    // 3. Verifikasi JWT menggunakan jose (Edge compatible)
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    // 4. Role Check: Hanya ADMIN yang boleh akses /admin atau /api/admin
    const isAdmin = payload.role === "ADMIN";

    if (!isAdmin) {
      if (pathname.startsWith("/api")) {
        return NextResponse.json(
          { error: "Forbidden: Akses hanya untuk ADMIN" },
          { status: 403 }
        );
      }
      // Jika nyasar ke /admin tapi bukan ADMIN, lempar ke /dashboard
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Jika valid dan ADMIN, lanjutkan
    return NextResponse.next();

  } catch (error) {
    console.error("Middleware Auth Error:", error);
    
    if (pathname.startsWith("/api")) {
      return NextResponse.json(
        { error: "Unauthorized: Token tidak valid" },
        { status: 401 }
      );
    }
    
    // Hapus cookie rusak dan redirect ke login
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("token");
    return response;
  }
}

// 6. Config Matcher: Fokus pada admin routes
export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
