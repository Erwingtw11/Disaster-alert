import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";
import { generateToken } from "@/lib/jwt";

// Skema validasi menggunakan Zod
const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Validasi input
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: "Validasi gagal", 
          details: validation.error.flatten().fieldErrors 
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // 2. Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 401 }
      );
    }

    // 3. Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 401 }
      );
    }

    // 4. Generate JWT
    const token = generateToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    // 5. Hilangkan password dari user object
    const { password: _, ...userWithoutPassword } = user;

    // 6. Buat response dan set cookie
    const response = NextResponse.json(
      { 
        message: "Login berhasil", 
        user: userWithoutPassword 
      },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: false, // Set to true in production if using HTTPS
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
