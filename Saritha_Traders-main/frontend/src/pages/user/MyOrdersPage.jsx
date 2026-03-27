import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001");

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { bg: "bg-yellow-100 dark:bg-yellow-900/30", text: "text-yellow-800 dark:text-yellow-300", icon: "⏳", label: "Pending" },
    packed: { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-800 dark:text-blue-300", icon: "📦", label: "Packed" },
    shipped: { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-800 dark:text-purple-300", icon: "🚚", label: "Shipped" },
    delivered: { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-800 dark:text-green-300", icon: "✅", label: "Delivered" },
    cancelled: { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-800 dark:text-red-300", icon: "❌", label: "Cancelled" }
  };

  const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;

  return (
    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </div>
  );
};

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = useCallback(() => {
    return api.get("/sales/my-orders").then((res) => {
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setOrders(data);
    });
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    const onStatusUpdate = (data) => {
      console.log("Order status updated:", data);
      load();
    };
    
    const onNewSale = () => {
      console.log("New sale created");
      load();
    };
    
    socket.on("order:status_updated", onStatusUpdate);
    socket.on("sale:created", onNewSale);
    
    return () => {
      socket.off("order:status_updated", onStatusUpdate);
      socket.off("sale:created", onNewSale);
    };
  }, [load]);

  const filteredOrders = filter === "all" 
    ? orders 
    : orders.filter(o => o.status?.toLowerCase() === filter.toLowerCase());

  if (loading) return <LoadingSpinner text="Loading your orders..." />;
  if (!orders.length) return <EmptyState title="No orders yet" subtitle="Create your first order to start tracking sales." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">My Orders</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Track the status of your orders in real-time</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{filteredOrders.length}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Orders</div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {["all", "pending", "packed", "shipped", "delivered", "cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === status
                ? "bg-blue-600 text-white dark:bg-blue-700"
                : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all dark:border-slate-700 dark:bg-slate-900"
            >
              {/* Order ID */}
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Order ID</p>
                  <p className="font-mono font-bold text-slate-900 dark:text-slate-100">{order.order_id}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              {/* Divider */}
              <div className="my-3 border-t border-slate-200 dark:border-slate-700" />

              {/* Order Details */}
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Product</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{order.product_name}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Quantity</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{order.quantity_sold}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Category</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{order.category}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total Price</p>
                    <p className="font-bold text-blue-600 dark:text-blue-400">₹{Number(order.total_sales || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Region</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{order.region}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Order Date</p>
                  <p className="text-slate-900 dark:text-slate-100">
                    {order.sale_date ? new Date(order.sale_date).toLocaleDateString('en-IN') : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {order.delivery_status === 'delivered' ? '✅ Successfully delivered' : '⏳ Awaiting admin update'}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border-2 border-dashed border-slate-300 p-8 text-center dark:border-slate-600">
          <p className="text-slate-500 dark:text-slate-400">No orders found with status "{filter}"</p>
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
