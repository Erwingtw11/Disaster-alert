import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { ReportStatus } from "@prisma/client"

export async function GET() {
  const user = await requireRole(["ADMIN"])

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const totalReports = await prisma.report.count()

  const totalPending = await prisma.report.count({
    where: { status: ReportStatus.PENDING },
  })

  const totalApproved = await prisma.report.count({
    where: { status: ReportStatus.APPROVED },
  })

  const totalRejected = await prisma.report.count({
    where: { status: ReportStatus.REJECTED },
  })

  const approvalRate =
    totalReports === 0
      ? 0
      : Number(((totalApproved / totalReports) * 100).toFixed(2))

  return NextResponse.json({
    totalReports,
    totalPending,
    totalApproved,
    totalRejected,
    approvalRate,
  })
}