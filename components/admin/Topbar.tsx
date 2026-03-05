"use client";

import LogoutButton from "@/components/LogoutButton";

interface TopbarProps {
  title: string;
  adminName?: string;
  adminEmail?: string;
}

export default function Topbar({ title, adminName, adminEmail }: TopbarProps) {
  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 fixed top-0 right-0 left-[260px] z-40 px-8 flex items-center justify-between">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{adminName || "Administrator"}</p>
            <p className="text-[11px] text-slate-400 font-medium mt-1 uppercase tracking-tighter">{adminEmail || "admin@example.com"}</p>
          </div>
          <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-sm shadow-sm">
            {adminName ? adminName.charAt(0).toUpperCase() : "A"}
          </div>
        </div>
        
        <div className="h-6 w-px bg-slate-200"></div>
        
        <LogoutButton />
      </div>
    </header>
  );
}
