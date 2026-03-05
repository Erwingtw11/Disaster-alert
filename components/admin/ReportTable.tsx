"use client";

import { useState } from "react";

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

interface ReportTableProps {
  reports: Report[];
  processingIds?: string[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onUpdateStatus: (id: string, status: "APPROVED" | "REJECTED") => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterStatus: string;
  onStatusChange: (status: string) => void;
  typeFilter: string;
  onTypeChange: (type: string) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onResetFilters: () => void;
  sortOrder: "newest" | "oldest";
  onSortChange: (sort: "newest" | "oldest") => void;
  onExportCSV: () => void;
}

export default function ReportTable({
  reports,
  processingIds = [],
  loading,
  currentPage,
  totalPages,
  onPageChange,
  onUpdateStatus,
  searchQuery,
  onSearchChange,
  filterStatus,
  onStatusChange,
  typeFilter,
  onTypeChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onResetFilters,
  sortOrder,
  onSortChange,
  onExportCSV,
}: ReportTableProps) {
  
  const hasActiveFilters = startDate || endDate || filterStatus !== "ALL" || searchQuery || typeFilter;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header & Controls */}
      <div className="p-6 border-b border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-slate-800">Daftar Laporan Masuk</h3>
          
          <div className="flex items-center gap-3">
            <div className="relative group flex-1 md:w-64">
              <input 
                type="text" 
                placeholder="Cari laporan..." 
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium text-slate-700"
              />
              <div className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            <select 
              value={filterStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="px-4 py-2 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
            >
              <option value="ALL">Status</option>
              <option value="PENDING">🕒 Pending</option>
              <option value="APPROVED">✅ Approved</option>
              <option value="REJECTED">❌ Rejected</option>
            </select>

            <select 
              value={sortOrder}
              onChange={(e) => onSortChange(e.target.value as "newest" | "oldest")}
              className="px-4 py-2 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
            >
              <option value="newest">🆕 Terbaru</option>
              <option value="oldest">⏳ Terlama</option>
            </select>

            <button
               onClick={onExportCSV}
               className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-sm active:scale-95 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Export
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-50">
           <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center bg-slate-50 rounded-xl px-2 py-1 gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase ml-2 pointer-events-none">Range:</span>
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => onStartDateChange(e.target.value)} 
                  className="bg-transparent border-none text-[12px] font-bold text-slate-600 focus:ring-0 p-1"
                />
                <span className="text-slate-300">→</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => onEndDateChange(e.target.value)} 
                  className="bg-transparent border-none text-[12px] font-bold text-slate-600 focus:ring-0 p-1"
                />
              </div>

              <select 
                value={typeFilter}
                onChange={(e) => onTypeChange(e.target.value)}
                className="px-4 py-1.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              >
                <option value="">Kategori</option>
                <option value="Banjir">🌊 Banjir</option>
                <option value="Kebakaran">🔥 Kebakaran</option>
                <option value="Gempa Bumi">🌋 Gempa Bumi</option>
                <option value="Tanah Longsor">⛰️ Tanah Longsor</option>
                <option value="Angin Puting Beliung">🌪️ Angin Puting Beliung</option>
                <option value="Lainnya">📦 Lainnya</option>
              </select>
           </div>

            {hasActiveFilters && (
            <button 
              onClick={onResetFilters}
              className="px-4 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-lg transition-colors border border-rose-100 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        {loading && reports.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Sinkronisasi Data...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
             </div>
             <p className="text-slate-500 font-bold">Data Tidak Ditemukan</p>
             <p className="text-xs text-slate-400 mt-1">Coba sesuaikan filter atau kata kunci pencarian Anda.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200">
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Kategori</th>
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Informasi Pelapor</th>
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Detail Deskripsi</th>
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest text-center">SLA Status</th>
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest text-center">Time Box</th>
                <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest text-right">Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((report) => (
                <tr key={report.id} className="group hover:bg-slate-50 transition-all duration-150">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.5)]"></div>
                      <span className="font-bold text-slate-700 text-sm capitalize tracking-tight">{report.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 text-sm leading-tight truncate max-w-[150px]">{report.user?.name || "Anonymous User"}</span>
                      <span className="text-[10px] text-slate-400 font-bold lowercase truncate max-w-[150px] mt-0.5">{report.user?.email || "relay-service"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 max-w-[250px]">
                    <p className="text-slate-600 text-sm font-medium line-clamp-1 group-hover:text-slate-900 transition-colors" title={report.description}>
                      {report.description}
                    </p>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${
                      report.status.toUpperCase() === "PENDING" ? "bg-amber-50 text-amber-600 border-amber-100" :
                      report.status.toUpperCase() === "APPROVED" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                      "bg-rose-50 text-rose-600 border-rose-100"
                    }`}>
                      <span className={`w-1 h-1 rounded-full ${
                          report.status.toUpperCase() === "PENDING" ? "bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]" :
                          report.status.toUpperCase() === "APPROVED" ? "bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" :
                          "bg-rose-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]"
                      }`}></span>
                      {report.status}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-500 text-[11px] font-black text-center whitespace-nowrap">
                    {new Date(report.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-5 text-right">
                    {report.status.toUpperCase() === "PENDING" ? (
                      <div className="flex justify-end gap-2">
                        <button
                          disabled={processingIds.includes(report.id)}
                          onClick={() => onUpdateStatus(report.id, "APPROVED")}
                          className="px-4 py-1.5 bg-slate-900 text-white rounded-xl text-[10px] font-black hover:bg-indigo-600 transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:scale-100 flex items-center justify-center min-w-[70px]"
                        >
                          {processingIds.includes(report.id) ? "..." : "Verify"}
                        </button>
                        <button
                          disabled={processingIds.includes(report.id)}
                          onClick={() => onUpdateStatus(report.id, "REJECTED")}
                          className="px-4 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all active:scale-95 disabled:opacity-50 disabled:scale-100 flex items-center justify-center min-w-[70px]"
                        >
                          {processingIds.includes(report.id) ? "..." : "Ignore"}
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 text-slate-300">
                         <span className="text-[10px] font-black italic uppercase tracking-[0.2em] opacity-60">Verified</span>
                         <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                         </svg>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Improved Pagination */}
        <div className="px-6 py-4 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Halaman <span className="text-slate-900">{currentPage}</span> Dari <span className="text-slate-900">{totalPages}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1 || loading}
              onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
              className="p-1.5 border border-slate-200 rounded-lg bg-white text-slate-400 hover:text-indigo-600 disabled:opacity-50 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              disabled={currentPage >= totalPages || loading}
              onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
              className="p-1.5 border border-slate-200 rounded-lg bg-white text-slate-400 hover:text-indigo-600 disabled:opacity-50 transition-all font-bold"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
