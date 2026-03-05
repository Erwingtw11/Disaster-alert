"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import SummaryCard from "@/components/admin/SummaryCard";
import ReportTable from "@/components/admin/ReportTable";
import AnalyticsSection from "@/components/admin/AnalyticsSection";
import RecentActivity from "@/components/admin/RecentActivity";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement,
  LineElement,
  ArcElement,
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement,
  LineElement,
  ArcElement,
  Tooltip, 
  Legend,
  Filler
);

type ReportStatus = "PENDING" | "APPROVED" | "REJECTED";

type Report = {
  id: string;
  type: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
};

type GlobalStats = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
};

type AnalyticsData = {
  totalReports: number;
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  approvalRate: number;
  reportsLast7Days: { date: string; count: number }[];
  mostActiveAdmin: { name: string; totalActions: number } | null;
  monthlyTrend: { month: string; count: number }[];
  typeDistribution: { type: string; count: number }[];
};

export default function AdminDashboard() {
  const router = useRouter();
  
  // Auth State
  const [admin, setAdmin] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data State
  const [reports, setReports] = useState<Report[]>([]);
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  const [stats, setStats] = useState<GlobalStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  const [filterStatus, setFilterStatus] = useState<ReportStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  useEffect(() => {
    const initPage = async () => {
      setLoading(true);
      try {
        const meRes = await fetch("/api/auth/me");
        if (!meRes.ok) {
          router.push("/login");
          return;
        }
        const meData = await meRes.json();
        if (meData.user?.role !== "ADMIN") {
          router.push("/dashboard");
          return;
        }
        setAdmin({ name: meData.user.name, email: meData.user.email });

        await Promise.all([
          fetchReports(currentPage, filterStatus, searchQuery, startDate, endDate, typeFilter, sortOrder),
          fetchAnalytics()
        ]);
      } catch (err) {
        setError("Gagal melakukan inisialisasi dashboard");
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [router, currentPage, filterStatus, searchQuery, startDate, endDate, typeFilter, sortOrder]);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/admin/analytics");
      if (!res.ok) throw new Error("Gagal mengambil data analitik");
      const data = await res.json();
      setAnalytics(data);
      setStats({
        total: data.totalReports,
        pending: data.totalPending,
        approved: data.totalApproved,
        rejected: data.totalRejected
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchReports = async (page: number, status: string, q: string, from: string, to: string, type: string, sort: string) => {
    try {
      const url = new URL("/api/admin/reports", window.location.origin);
      url.searchParams.append("page", page.toString());
      url.searchParams.append("limit", limit.toString());
      if (status !== "ALL") url.searchParams.append("status", status);
      if (q) url.searchParams.append("q", q);
      if (from) url.searchParams.append("from", from);
      if (to) url.searchParams.append("to", to);
      if (type) url.searchParams.append("type", type);
      if (sort) url.searchParams.append("sort", sort);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Gagal mengambil data laporan");

      const result = await res.json();
      // Sync with { data, total, totalPages, currentPage }struktur
      setReports(result.data || []);
      setTotalPages(result.totalPages || 1);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    setProcessingIds(prev => [...prev, id]);
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Gagal memperbarui status");

      // Refetch both for consistency
      await Promise.all([
        fetchReports(currentPage, filterStatus, searchQuery, startDate, endDate, typeFilter, sortOrder),
        fetchAnalytics()
      ]);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessingIds(prev => prev.filter(pid => pid !== id));
    }
  };

  const handleExportCSV = () => {
    const url = new URL("/api/admin/reports/export", window.location.origin);
    if (filterStatus !== "ALL") url.searchParams.append("status", filterStatus);
    if (searchQuery) url.searchParams.append("q", searchQuery);
    if (startDate) url.searchParams.append("from", startDate);
    if (endDate) url.searchParams.append("to", endDate);
    
    window.open(url.toString(), "_blank");
  };

  // Chart Mappings
  const trendChartData = {
    labels: analytics?.monthlyTrend.map((t: any) => t.month) || [],
    datasets: [{
      label: 'Laporan',
      data: analytics?.monthlyTrend.map((t: any) => t.count) || [],
      fill: true,
      backgroundColor: 'rgba(79, 70, 229, 0.05)',
      borderColor: '#4f46e5',
      borderWidth: 2,
      tension: 0.4,
    }],
  };

  const dailyTrendData = {
    labels: analytics?.reportsLast7Days.map((t: any) => {
        const d = new Date(t.date);
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }) || [],
    datasets: [{
      label: 'Laporan Harian',
      data: analytics?.reportsLast7Days.map((t: any) => t.count) || [],
      fill: true,
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      borderColor: '#6366f1',
      borderWidth: 3,
      tension: 0.4,
      pointBackgroundColor: '#6366f1',
      pointBorderColor: '#fff',
      pointRadius: 4,
    }],
  };

  const typeChartData = {
    labels: analytics?.typeDistribution.map((t: any) => t.type) || [],
    datasets: [{
      data: analytics?.typeDistribution.map((t: any) => t.count) || [],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      hoverOffset: 8,
      borderWidth: 0,
    }],
  };

  if (loading && reports.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="text-slate-500 font-black text-sm uppercase tracking-widest">Sinkronisasi Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 pb-20 max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
        {/* Global Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <SummaryCard 
            title="Total Laporan" value={stats.total} label="Database" color="indigo"
            icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          />
          <SummaryCard 
            title="Perlu Review" value={stats.pending} label="Action Required" color="amber"
            icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <SummaryCard 
            title="Laporan Valid" value={stats.approved} label="Verified" color="emerald"
            icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <SummaryCard 
            title="Laporan Ditolak" value={stats.rejected} label="Declined" color="rose"
            icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <SummaryCard 
            title={analytics?.mostActiveAdmin?.name || "-"} value={analytics?.mostActiveAdmin?.totalActions || 0} label="Top Admin" color="violet"
            icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
          />
        </div>

        {/* Analytic Visuals Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnalyticsSection 
              loading={loadingAnalytics}
              trendChartData={trendChartData}
              dailyTrendData={dailyTrendData}
              typeChartData={typeChartData}
              typeDistribution={analytics?.typeDistribution || []}
              approvalRate={analytics?.approvalRate}
            />
          </div>
          <div className="lg:col-span-1">
            <RecentActivity />
          </div>
        </div>

        {/* Data Management Section */}
        <ReportTable 
          reports={reports}
          processingIds={processingIds}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onUpdateStatus={updateStatus}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterStatus={filterStatus}
          onStatusChange={(s) => setFilterStatus(s as any)}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onResetFilters={() => {
            setSearchQuery("");
            setFilterStatus("ALL");
            setStartDate("");
            setEndDate("");
            setTypeFilter("");
            setSortOrder("newest");
            setCurrentPage(1);
          }}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          onExportCSV={handleExportCSV}
        />

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 px-6 py-4 rounded-2xl flex items-center gap-3">
             <div className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse"></div>
             <span className="text-sm font-black uppercase tracking-widest">{error}</span>
          </div>
        )}
      </div>
  );
}
