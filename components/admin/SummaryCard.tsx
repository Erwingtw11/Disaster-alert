"use client";

import { ReactNode } from "react";

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  color: "indigo" | "amber" | "emerald" | "rose" | "violet";
  label: string;
}

export default function SummaryCard({ title, value, icon, color, label }: SummaryCardProps) {
  const colorClasses = {
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-600",
      border: "hover:border-indigo-200",
      accent: "border-l-indigo-500",
      iconBg: "bg-indigo-600 text-white"
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "hover:border-amber-200",
      accent: "border-l-amber-500",
      iconBg: "bg-amber-600 text-white"
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "hover:border-emerald-200",
      accent: "border-l-emerald-500",
      iconBg: "bg-emerald-600 text-white"
    },
    rose: {
      bg: "bg-rose-50",
      text: "text-rose-600",
      border: "hover:border-rose-200",
      accent: "border-l-rose-500",
      iconBg: "bg-rose-600 text-white"
    },
    violet: {
      bg: "bg-violet-50",
      text: "text-violet-600",
      border: "hover:border-violet-200",
      accent: "border-l-violet-500",
      iconBg: "bg-violet-600 text-white"
    }
  };

  const activeColor = colorClasses[color];

  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-200 group transition-all duration-300 ${activeColor.border} border-l-4 ${activeColor.accent} flex items-center gap-6 hover:shadow-md hover:-translate-y-1`}>
       <div className={`w-14 h-14 flex items-center justify-center rounded-2xl ${activeColor.iconBg} shadow-sm transition-transform duration-300 group-hover:scale-110`}>
         {/* Mapping to w-6 h-6 strictly */}
         <div className="w-6 h-6">
            {icon}
         </div>
       </div>
       <div>
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
         <h4 className="text-slate-500 text-xs font-bold">{title}</h4>
         <p className="text-3xl font-black text-slate-900 tracking-tighter mt-1">{value}</p>
       </div>
    </div>
  );
}
