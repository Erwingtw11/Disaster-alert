import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function GET(request: any) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) return auth;

    // @ts-ignore
    const auditLogs = await prisma.auditLog.findMany({
      take: 10,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        report: {
          select: {
            id: true,
            type: true,
          },
        },
        admin: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(auditLogs);
  } catch (error) {
    console.error("Fetch audit logs error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
