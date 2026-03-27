import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001");

// KPI Card Component
const KpiCard = ({ icon, label, value, color = "blue" }) => {
  const colorClasses = {
    blue: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
    green: "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800",
    yellow: "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800",
    red: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800"
  };
  
  const iconColorClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    green: "text-green-600 dark:text-green-400",
    yellow: "text-yellow-600 dark:text-yellow-400",
    red: "text-red-600 dark:text-red-400"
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

// Product Row Component
const ProductRow = ({ product, statusClass, onStockUpdate }) => {
  const stockPercentage = product.reorderLevel > 0 ? (product.stock / (product.reorderLevel * 5)) * 100 : 0;
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(product.stock.toString());
  const [isSaving, setIsSaving] = useState(false);
  
  const handleStockChange = async () => {
    const newStock = parseInt(editValue);
    if (isNaN(newStock) || newStock < 0) {
      toast.error("Please enter a valid stock number");
      return;
    }
    
    setIsSaving(true);
    try {
      await onStockUpdate(product._id, newStock);
      setIsEditing(false);
      toast.success("Stock updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update stock");
      setEditValue(product.stock.toString());
    } finally {
      setIsSaving(false);
    }
  };
  
  return (
    <tr className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
      <td className="p-4">
        <p className="font-medium text-slate-900 dark:text-slate-100">{product.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{product.category}</p>
      </td>
      <td className="p-4">
        <span className="text-sm text-slate-700 dark:text-slate-300">{product.category}</span>
      </td>
      <td className="p-4">
        <div className="flex flex-col gap-1">
          {isEditing ? (
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-16 rounded border border-blue-300 bg-blue-50 px-2 py-1 text-sm font-semibold dark:border-blue-600 dark:bg-blue-900/30"
                disabled={isSaving}
              />
              <button
                onClick={handleStockChange}
                disabled={isSaving}
                className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700 disabled:opacity-50"
              >
                ✓
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditValue(product.stock.toString());
                }}
                className="rounded bg-slate-400 px-2 py-1 text-xs text-white hover:bg-slate-500"
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <p 
                className="text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors" 
                onClick={() => setIsEditing(true)}
                title="Click to edit"
              >
                {product.stock}
              </p>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full transition-all ${
                    product.stockStatus === 'low' ? 'bg-red-500' : 
                    product.stockStatus === 'medium' ? 'bg-yellow-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                ></div>
              </div>
            </>
          )}
        </div>
      </td>
      <td className="p-4">
        <span className="text-sm text-slate-700 dark:text-slate-300">{product.reorderLevel}</span>
      </td>
      <td className="p-4">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusClass[product.stockStatus] || ""}`}>
          <span className={`w-2 h-2 rounded-full mr-1.5 ${
            product.stockStatus === 'low' ? 'bg-red-600' : 
            product.stockStatus === 'medium' ? 'bg-yellow-600' : 
            'bg-green-600'
          }`}></span>
          {product.stockStatus.charAt(0).toUpperCase() + product.stockStatus.slice(1)}
        </span>
      </td>
    </tr>
  );
};

const InventoryPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/inventory", { params: { page, limit, search: search || undefined } });
      setData(res.data);
    } catch {
      toast.error("Failed to load inventory");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  const handleStockUpdate = useCallback(async (productId, newStock) => {
    await api.put(`/inventory/${productId}/stock`, {
      stock: newStock,
      reason: "Manual adjustment"
    });
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    const onInv = () => loadInventory();
    socket.on("inventory:updated", onInv);
    socket.on("sale:created", onInv);
    return () => {
      socket.off("inventory:updated", onInv);
      socket.off("sale:created", onInv);
    };
  }, [loadInventory]);

  if (loading && !data) return <LoadingSpinner text="Loading inventory..." />;
  if (!loading && !data) {
    return (
      <div className="space-y-4">
        <EmptyState title="Could not load inventory" subtitle="Check your connection and try again." />
        <button type="button" onClick={() => loadInventory()} className="rounded bg-slate-800 px-4 py-2 text-white dark:bg-slate-700">
          Retry
        </button>
      </div>
    );
  }
  if (!loading && !data?.products?.length && page === 1 && !search) {
    return <EmptyState title="No inventory records" subtitle="Add products or import sales to monitor stock." />;
  }

  const statusClass = {
    low: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-100",
    high: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-100"
  };

  // Calculate stats
  const totalProducts = data?.products?.length || 0;
  const lowStockCount = data?.lowStockCount || 0;
  const healthyStockCount = data?.products?.filter(p => p.stockStatus === 'high').length || 0;
  const totalStockValue = data?.products?.reduce((sum, p) => sum + (p.stock * (p.reorderLevel || 1)), 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Inventory Management</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Track and manage your product stock levels</p>
        </div>
        <div className="relative">
          <svg className="absolute left-3 top-3 h-5 w-5 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 placeholder:text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:placeholder:text-slate-400"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* KPI Cards */}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard icon="📦" label="Total Products" value={totalProducts} color="blue" />
          <KpiCard icon="⚠️" label="Low Stock" value={lowStockCount} color={lowStockCount > 0 ? "red" : "green"} />
          <KpiCard icon="✅" label="Healthy Stock" value={healthyStockCount} color="green" />
          <KpiCard icon="💰" label="Stock Value" value={`₹${(totalStockValue / 100000).toFixed(1)}L`} color="yellow" />
        </div>
      )}

      {/* Alerts Section */}
      {data?.lowStockItems?.length > 0 && (
        <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-4 dark:bg-red-950/30 dark:border-red-800">
          <div className="flex gap-3">
            <div className="text-2xl">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-200">Low Stock Alert</h3>
              <p className="text-sm text-red-800 dark:text-red-300 mt-1">
                {data.lowStockCount} product{data.lowStockCount !== 1 ? 's' : ''} below reorder level
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.lowStockItems.map((item) => (
                  <span key={item._id} className="inline-block rounded-lg bg-red-100 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-900/50 dark:text-red-300">
                    {item.name} ({item.stock})
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Table Section */}
      {!data?.products?.length && !loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <EmptyState title="No inventory records" subtitle="Add products or import sales to monitor stock." />
          <button
            type="button"
            onClick={() => loadInventory()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {loading && data && (
            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">🔄 Refreshing inventory…</p>
            </div>
          )}
          
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Stock Level</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Reorder</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.products?.map((p) => (
                    <ProductRow key={p._id} product={p} statusClass={statusClass} onStockUpdate={handleStockUpdate} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Pagination */}
      {(data?.totalPages || 0) > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pageNum) => (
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
            ))}
          </div>
          <button
            type="button"
            disabled={page >= (data?.totalPages || 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
