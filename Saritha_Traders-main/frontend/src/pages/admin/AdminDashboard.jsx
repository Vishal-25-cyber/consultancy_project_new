import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { io } from "socket.io-client";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5001");
const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#7c3aed", "#0891b2", "#6d28d9", "#ea580c"];
const shortLabel = (value = "", max = 10) => (String(value).length > max ? `${String(value).slice(0, max)}...` : String(value));
const numberTick = (value) => Number(value || 0).toLocaleString();

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const res = await api.get("/dashboard");
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error(err);
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
    socket.on("sale:created", load);
    socket.on("order:status_updated", load);
    return () => {
      socket.off("sale:created", load);
      socket.off("order:status_updated", load);
    };
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (!data) return <EmptyState title="No dashboard data" subtitle="Start creating sales to see dashboard insights." />;
  if (error) return <EmptyState title="Error" subtitle={error} />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <Card title="Total Sales" value={data.kpis?.totalSales || 0} />
        <Card title="Total Profit" value={data.kpis?.totalProfit || 0} />
        <Card title="Total Orders" value={data.kpis?.totalOrders || 0} />
        <Card title="Avg Order Value" value={data.kpis?.avgOrderValue || 0} />
        <Card title="Profit Margin %" value={data.kpis?.profitMargin || 0} suffix="%" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Sales Trend (Last 60 Days)">
          {data.salesTrend && data.salesTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={numberTick} width={90} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line dataKey="totalSales" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>

        <ChartCard title="Category-wise Sales">
          {data.categoryWise && data.categoryWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.categoryWise} dataKey="totalSales" nameKey="_id" outerRadius={90}>
                  {data.categoryWise.map((entry, i) => (
                    <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Vehicle-wise Sales">
          {data.vehicleWise && data.vehicleWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.vehicleWise} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#0891b2" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>

        <ChartCard title="Region-wise Sales">
          {data.regionWise && data.regionWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.regionWise} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Payment Mode Distribution">
          {data.paymentWise && data.paymentWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.paymentWise} dataKey="totalSales" nameKey="_id" outerRadius={90}>
                  {data.paymentWise.map((entry, i) => (
                    <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>

        <ChartCard title="Profit vs Cost Analysis">
          {data.costVsProfit ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={[data.costVsProfit]} margin={{ top: 8, right: 12, left: 10, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={() => "Overview"} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="totalCost" fill="#f59e0b" name="Cost" />
                <Bar dataKey="totalProfit" fill="#10b981" name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>
      </div>

      {/* Charts Row 4 */}
      <div className="grid grid-cols-1 gap-4">
        <ChartCard title="Top 5 Products">
          {data.topProducts && data.topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data.topProducts} layout="vertical" margin={{ top: 8, right: 12, left: 150, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={numberTick} />
                <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#6d28d9" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoDataPlaceholder />
          )}
        </ChartCard>
      </div>
    </div>
  );
};

const Card = ({ title, value, suffix = "" }) => (
  <div className="bg-white rounded shadow p-4 dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <p className="text-slate-500 dark:text-slate-400 text-sm">{title}</p>
    <p className="text-2xl font-bold mt-2 dark:text-white">
      {Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
      <span className="ml-1">{suffix}</span>
    </p>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-white rounded shadow p-4 dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <h3 className="mb-4 text-base font-semibold dark:text-white">{title}</h3>
    {children}
  </div>
);

const NoDataPlaceholder = () => (
  <div className="flex items-center justify-center h-[280px] bg-slate-50 rounded dark:bg-slate-800">
    <p className="text-slate-400 dark:text-slate-500">No data available</p>
  </div>
);

export default AdminDashboard;
