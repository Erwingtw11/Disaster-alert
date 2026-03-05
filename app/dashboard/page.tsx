"use client";

import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

type ReportStatus = "PENDING" | "APPROVED" | "REJECTED";

type Report = {
  id: string;
  type: string;
  description: string;
  latitude: number;
  longitude: number;
  status: ReportStatus;
  createdAt: string;
};

// No client-side token decoding needed

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const [formData, setFormData] = useState({
    type: "",
    description: "",
    latitude: "",
    longitude: "",
  });

  // =========================
  // Fetch Reports
  // =========================
  const fetchReports = async () => {
    setLoadingReports(true);
    setError(null);

    try {
      const res = await fetch("/api/reports");

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        // Surface the real server error message instead of a generic one
        const reason = data?.error || "Gagal memuat laporan";
        throw new Error(reason);
      }

      setReports(data.reports || []);
    } catch (err: any) {
      const msg = err?.message || "Gagal memuat laporan";
      console.error("Fetch reports error:", msg);
      setError(msg);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    const initDashboard = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          window.location.href = "/login";
          return;
        }
        const data = await res.json();
        setUser(data.user);
        
        // After auth, fetch reports
        fetchReports();
      } catch (err) {
        console.error("Dashboard init error:", err);
        window.location.href = "/login";
      }
    };

    initDashboard();
  }, []);

  // =========================
  // Update Report Status (Admin Only)
  // =========================
  const updateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      const data = await res.json();

      // Update state tanpa refetch
      // Note: Backend returns the report directly, so we use 'data' instead of 'data.report'
      setReports((prev) =>
        prev.map((report) => (report.id === id ? data : report))
      );
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // Submit Report
  // =========================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      type: formData.type,
      description: formData.description,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
    };

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim laporan");
      }

      // Optimistic update (langsung tambahkan ke atas list)
      setReports((prev) => [data.report, ...prev]);

      // Reset form
      setFormData({
        type: "",
        description: "",
        latitude: "",
        longitude: "",
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =========================
  // Render
  // =========================
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Laporan
            </h1>
            <p className="text-gray-500 text-sm">
              Kelola laporan bencana Anda di sini.
            </p>
          </div>
          <LogoutButton />
        </div>

        {/* Form */}
        <div className="bg-white p-8 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold mb-6">
            Buat Laporan Baru
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="md:col-span-2">
              <label className="block text-sm mb-1">
                Tipe Bencana
              </label>
              <input
                type="text"
                name="type"
                required
                value={formData.type}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm mb-1">
                Deskripsi
              </label>
              <textarea
                name="description"
                required
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Latitude
              </label>
              <input
                type="number"
                step="any"
                name="latitude"
                required
                value={formData.latitude}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Longitude
              </label>
              <input
                type="number"
                step="any"
                name="longitude"
                required
                value={formData.longitude}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {error && (
              <div className="md:col-span-2 text-red-500 text-sm">
                {error}
              </div>
            )}

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className={`w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition ${
                  submitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {submitting ? "Mengirim..." : "Kirim Laporan"}
              </button>
            </div>
          </form>
        </div>

        {/* Report List */}
        <div className="bg-white p-8 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold mb-6">
            Daftar Laporan Anda
          </h2>

          {loadingReports ? (
            <p className="text-center text-gray-500">
              Memuat laporan...
            </p>
          ) : error ? (
            <p className="text-center text-red-500">
              ⚠️ {error}
            </p>
          ) : reports.length === 0 ? (
            <p className="text-center text-gray-500">
              Belum ada laporan.
            </p>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => {
                const date = new Date(report.createdAt);

                return (
                  <div
                    key={report.id}
                    className="p-5 border rounded-xl bg-gray-50"
                  >
                    <div className="flex justify-between mb-2">
                      <h3 className="font-bold capitalize">
                        {report.type}
                      </h3>

                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          report.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-700"
                            : report.status === "APPROVED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3">
                      {report.description}
                    </p>

                    <div className="flex justify-between text-xs text-gray-400 border-t pt-3">
                      <div className="flex gap-4">
                        <span>Lat: {report.latitude}</span>
                        <span>Lon: {report.longitude}</span>
                      </div>
                      <span>
                        {date.toLocaleDateString()}{" "}
                        {date.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}