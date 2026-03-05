import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

const db = prisma as any;

/**
 * GET ALL REPORTS FOR ADMIN (WITH PAGINATION, FILTER, SEARCH)
 */
export async function GET(request: any) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort") || "newest";

    const skip = (page - 1) * limit;

    // Build Dynamic Where Clause
    const where: any = {};
    
    if (status && status !== "ALL") {
      where.status = status;
    }

    if (q) {
      where.OR = [
        { type: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { user: { name: { contains: q, mode: "insensitive" } } }
      ];
    }

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        where.createdAt.lte = endDate;
      }
    }

    const [data, total] = await Promise.all([
      db.report.findMany({
        where,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            }
          }
        },
        orderBy: { createdAt: sort === "oldest" ? "asc" : "desc" },
        skip,
        take: limit,
      }),
      db.report.count({ where }),
    ]);

    return NextResponse.json({
      data,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });

  } catch (error) {
    console.error("Admin Fetch reports error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
