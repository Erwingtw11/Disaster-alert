"use client";

import { useEffect, useState } from "react";

type AuditLog = {
  id: string;
  action: string;
  previousStatus: string;
  newStatus: string;
  createdAt: string;
  report: {
    id: string;
    type: string;
  };
  admin: {
    name: string;
    email: string;
  };
};

export default function RecentActivity() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch("/api/admin/audit-logs");
        if (res.ok) {
          const data = await res.json();
          setLogs(data);
        }
      } catch (error) {
        console.error("Failed to fetch audit logs", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
    // Refresh every 30 seconds
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading && logs.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Activity</h3>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-slate-100 rounded w-3/4"></div>
                <div className="h-2 bg-slate-100 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-50">
        <h3 className="text-lg font-bold text-slate-800">Recent Activity</h3>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Audit Log Perubahan Status</p>
      </div>

      <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
        {logs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-slate-400 text-sm font-medium">Belum ada aktivitas terbaru</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors group">
              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                  log.action === "APPROVED" 
                    ? "bg-emerald-50 border-emerald-100 text-emerald-600" 
                    : "bg-rose-50 border-rose-100 text-rose-600"
                }`}>
                  {log.action === "APPROVED" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <p className="text-sm font-black text-slate-900 truncate">
                      {log.admin.name}
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                    {log.action === "APPROVED" ? "Menyetujui" : "Menolak"} laporan <span className="font-bold text-slate-900">{log.report.type}</span>
                  </p>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-black uppercase tracking-tighter">
                      {log.previousStatus}
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter ${
                      log.newStatus === "APPROVED" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    }`}>
                      {log.newStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="p-4 bg-slate-50/50 border-t border-slate-50">
        <button className="w-full py-2 text-[11px] font-black text-slate-500 hover:text-indigo-600 uppercase tracking-widest transition-colors">
          Lihat Semua Aktivitas
        </button>
      </div>
    </div>
  );
}
