"use client";

import { Line, Pie } from 'react-chartjs-2';

interface AnalyticsSectionProps {
  loading: boolean;
  trendChartData: any;
  typeChartData: any;
  typeDistribution: { type: string; count: number }[];
  dailyTrendData?: any;
  approvalRate?: number;
}

export default function AnalyticsSection({ 
  loading, 
  trendChartData, 
  typeChartData, 
  typeDistribution,
  dailyTrendData,
  approvalRate = 0
}: AnalyticsSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Line Chart - Col Span 2 */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-black text-slate-800 text-lg tracking-tight">Trend Aktivitas (7 Hari)</h3>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">Volume Laporan Masuk Harian</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100/50 text-[10px] font-black text-indigo-600 rounded-xl shadow-sm">
              <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
              REAL-TIME DATA
            </div>
          </div>
          
          {loading ? (
            <div className="flex-1 flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <div className="flex-1 min-h-[300px]">
              <Line 
                data={dailyTrendData || trendChartData} 
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false, 
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { 
                      beginAtZero: true, 
                      grid: { color: '#F1F5F9', drawTicks: false }, 
                      border: { display: false },
                      ticks: { color: '#94A3B8', font: { size: 11, weight: 'bold' }, padding: 10, stepSize: 1 } 
                    },
                    x: { 
                      grid: { display: false },
                      border: { display: false },
                      ticks: { color: '#94A3B8', font: { size: 11, weight: 'bold' }, padding: 10 }
                    }
                  }
                }} 
              />
            </div>
          )}
        </div>

        {/* Approval Rate & Type Distribution */}
        <div className="lg:col-span-1 space-y-6 flex flex-col">
          {/* Approval Rate Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-black text-slate-800 text-sm tracking-tight mb-4">Approval Rate</h3>
            <div className="flex items-center gap-6">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-emerald-500" strokeWidth="3" strokeDasharray={`${approvalRate}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-slate-800 text-sm">
                  {approvalRate}%
                </div>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Status Laporan</p>
                <p className="text-xs text-slate-600 font-medium mt-1">Efisiensi verifikasi data oleh tim admin.</p>
              </div>
            </div>
          </div>

          {/* Type Distribution Pie Chart */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col">
            <h3 className="font-black text-slate-800 text-lg tracking-tight">Kategori Bencana</h3>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1 mb-8">Distribusi Tipe</p>
            
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center">
                <div className="h-40 w-40 mb-6 relative">
                  <Pie 
                    data={typeChartData} 
                    options={{ 
                      responsive: true, 
                      maintainAspectRatio: false, 
                      plugins: { legend: { display: false } } 
                    }} 
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div className="w-12 h-12 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
                        <span className="text-[10px] font-black text-slate-800 leading-none">100%</span>
                     </div>
                  </div>
                </div>
                
                <div className="space-y-2 w-full mt-auto">
                   {typeDistribution.slice(0, 3).map((item, idx) => (
                     <div key={item.type} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-3">
                           <div className="h-2 w-2 rounded-full shadow-sm" style={{ backgroundColor: typeChartData.datasets[0].backgroundColor[idx] }}></div>
                           <span className="text-[10px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors truncate max-w-[80px]">{item.type}</span>
                        </div>
                        <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-lg group-hover:bg-white group-hover:text-slate-900 transition-all border border-transparent group-hover:border-slate-100">{item.count}</span>
                     </div>
                   ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
