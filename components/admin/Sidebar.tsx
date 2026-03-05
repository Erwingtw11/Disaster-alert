"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { 
    name: "Dashboard", 
    href: "/admin", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ) 
  },
  { 
    name: "Reports", 
    href: "/admin?tab=reports", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ) 
  },
  { 
    name: "Analytics", 
    href: "/admin?tab=analytics", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
      </svg>
    ) 
  },
  { 
    name: "Users", 
    href: "#", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    isPlaceholder: true
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[260px] bg-slate-900 min-h-screen flex flex-col fixed left-0 top-0 z-50 overflow-y-auto">
      {/* Brand */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800">
        <div className="bg-indigo-600 p-2 rounded-xl mr-3 shadow-indigo-600/20 shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div className="flex flex-col">
          <span className="text-white font-bold tracking-tight text-lg leading-none">Disaster Alert</span>
          <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Admin Panel</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-6 space-y-2">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-2">Main Menu</p>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${
                isActive 
                  ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/20" 
                  : item.isPlaceholder 
                    ? "text-slate-600 cursor-not-allowed" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <div className={isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300 transition-colors"}>
                {item.icon}
              </div>
              {item.name}
              {item.isPlaceholder && (
                <span className="ml-auto text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-bold uppercase tracking-tighter">Soon</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / System Info */}
      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-800/40 rounded-2xl p-4 border border-slate-800/50">
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Network Status</p>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            <span className="text-xs text-slate-300 font-bold tracking-tight">System Operational</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
