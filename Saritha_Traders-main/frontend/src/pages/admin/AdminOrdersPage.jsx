import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001");

const STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusStyles = {
    Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    Packed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    Shipped: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    Delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    Cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
  };

  const statusIcons = {
    Pending: "⏳",
    Packed: "📦",
    Shipped: "🚚",
    Delivered: "✅",
    Cancelled: "❌"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] || ""}`}>
      {statusIcons[status]} {status}
    </span>
  );
};

// KPI Card Component
const StatCard = ({ icon, label, value, color = "blue" }) => {
  const colorClasses = {
    blue: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
    green: "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800",
    purple: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800"
  };

  const iconColorClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    green: "text-green-600 dark:text-green-400",
    purple: "text-purple-600 dark:text-purple-400"
  };

  return (
    <div className={`rounded-lg border p-4 ${colorClasses[color]}`}>
      <div className="flex items-center gap-3">
        <div className={`text-2xl ${iconColorClasses[color]}`}>{icon}</div>
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
      </div>
    </div>
  );
};

const AdminOrdersPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [totalOrders, setTotalOrders] = useState(0);
  const limit = 15;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit, search: search || undefined, status: statusFilter || undefined };
      const { data } = await api.get("/sales", { params });
      setItems(data.items || []);
      setTotalPages(data.totalPages || 0);
      setTotalOrders(data.total || 0);
    } catch {
      toast.error("Failed to load orders");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onRefresh = () => load();
    socket.on("sale:created", onRefresh);
    socket.on("order:status_updated", onRefresh);
    return () => {
      socket.off("sale:created", onRefresh);
      socket.off("order:status_updated", onRefresh);
    };
  }, [load]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/sales/${id}/status`, { status });
      toast.success("Order status updated");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const deliveredCount = items.filter(o => o.status === "Delivered").length;
  const pendingCount = items.filter(o => o.status === "Pending").length;
  const totalValue = items.reduce((sum, o) => sum + (Number(o.total_sales) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Order Management</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">View and manage all customer orders in real-time</p>
      </div>

      {/* Stats Cards */}
      {!loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard icon="📋" label="Total Orders" value={totalOrders} color="blue" />
          <StatCard icon="⏳" label="Pending" value={pendingCount} color="purple" />
          <StatCard icon="✅" label="Delivered" value={deliveredCount} color="green" />
        </div>
      )}
      {/* Search & Filter Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1 relative">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Search Orders</label>
          <div className="relative">
            <svg className="absolute left-3 top-3 h-5 w-5 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 placeholder:text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name or order ID..."
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Filter by Status</label>
          <select
            className="w-full sm:w-48 rounded-lg border border-slate-300 bg-white py-2 px-3 dark:border-slate-600 dark:bg-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading orders..." />}
      {!loading && !items.length && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <EmptyState title="No orders found" subtitle="Try adjusting your search or filters." />
        </div>
      )}
      {!loading && !!items.length && (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Order ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((o) => (
                  <tr key={o._id} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">{o.order_id}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{o.product_name}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{o.customer_name || "Walk-in"}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100">₹{Number(o.total_sales || 0).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status || "Pending"} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        value={o.status || "Pending"}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const pageNum = page <= 2 ? i + 1 : Math.max(1, page - 2 + i);
              if (pageNum > totalPages) return null;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${
                    page === pageNum
                      ? "bg-blue-600 text-white dark:bg-blue-700"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={page >= totalPages}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
