import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

// Skema validasi menggunakan Zod
const reportSchema = z.object({
  type: z.string().min(1, "Tipe laporan wajib diisi"),
  description: z.string().min(5, "Deskripsi minimal 5 karakter"),
  latitude: z.number(),
  longitude: z.number(),
});

const db = prisma as any;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = reportSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: "Validasi gagal", 
          details: validation.error.flatten().fieldErrors 
        },
        { status: 400 }
      );
    }

    const { type, description, latitude, longitude } = validation.data;

    const report = await db.report.create({
      data: {
        type,
        description,
        latitude,
        longitude,
        userId: user.userId,
      },
    });

    return NextResponse.json(
      { 
        message: "Laporan berhasil dikirim", 
        report 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Report submission error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}

/**
 * GET ALL REPORTS (WITH PAGINATION)
 */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const whereClause = user.role === "ADMIN" ? {} : { userId: user.userId };

    const totalItems = await db.report.count({ where: whereClause });

    let reports;
    if (user.role === "ADMIN") {
      reports = await db.report.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });
    } else {
      reports = await db.report.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });
    }

    const totalPages = Math.ceil(totalItems / limit);

    return NextResponse.json({ 
      reports,
      totalPages,
      currentPage: page,
      totalItems
    }, { status: 200 });

  } catch (error) {
    console.error("Fetch reports error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}