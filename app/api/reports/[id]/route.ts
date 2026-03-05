import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireAdmin } from "@/lib/requireAdmin";

const updateStatusSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"], {
    message: "Status must be APPROVED or REJECTED",
  }),
});

export async function PATCH(
  request: any,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Role Check using helper (handles cookie check and role validation)
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) return auth;

    const { id } = params;
    const body = await request.json();

    // 3. Status Validation
    const validation = updateStatusSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid status",
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { status: newStatus } = validation.data;

    // 4. Update Report & Create Audit Log in Transaction
    const existingReport = await prisma.report.findUnique({
      where: { id },
    });

    if (!existingReport) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const previousStatus = existingReport.status;

    // Use a transaction to ensure both updates succeed or fail together
    const updatedReport = await prisma.$transaction(async (tx) => {
      const updated = await tx.report.update({
        where: { id },
        data: { status: newStatus },
      });

      // @ts-ignore - auditLog available after npx prisma generate
      await tx.auditLog.create({
        data: {
          reportId: id,
          adminId: (auth as any).userId,
          action: newStatus === "APPROVED" ? "APPROVED" : "REJECTED",
          previousStatus,
          newStatus,
        },
      });

      return updated;
    });

    return NextResponse.json(updatedReport, { status: 200 });
  } catch (error: any) {
    console.error("Update report status error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}