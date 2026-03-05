import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

const db = prisma as any;

export async function GET(request: any) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const q = searchParams.get("q");

    // Build Where Clause (same as main reports API)
    const where: any = {};
    if (status && status !== "ALL") where.status = status;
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

    // Fetch all matching data
    const reports = await db.report.findMany({
      where,
      include: {
        user: { select: { name: true } },
        auditLogs: {
          where: { action: { in: ["APPROVED", "REJECTED"] } },
          include: { admin: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: 1
        }
      },
      orderBy: { createdAt: "desc" }
    });

    // Generate CSV
    const header = "ID,Type,Status,Reporter,ApprovedBy,CreatedAt\n";
    const rows = reports.map((r: any) => {
      const approvedBy = r.auditLogs?.[0]?.admin?.name || "-";
      return `"${r.id}","${r.type}","${r.status}","${r.user?.name || "Anonim"}","${approvedBy}","${r.createdAt.toISOString()}"`;
    }).join("\n");

    const csv = header + rows;

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename=reports_export_${new Date().getTime()}.csv`
      }
    });

  } catch (error) {
    console.error("CSV Export error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
