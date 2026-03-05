import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Fixed Left */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-[260px]">
        <Topbar title="Executive Dashboard" />
        <main className="mt-16 min-h-[calc(100-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
