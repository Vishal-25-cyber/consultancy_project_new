import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Line,
  LineChart,
  CartesianGrid
} from "recharts";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#7c3aed"];
const shortLabel = (value = "", max = 10) => (String(value).length > max ? `${String(value).slice(0, max)}...` : String(value));
const numberTick = (value) => Number(value || 0).toLocaleString();

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const loadForecast = async () => {
    try {
      const { data: f } = await api.get("/forecast");
      setForecast(f.forecast || []);
    } catch {
      setForecast([]);
    }
  };

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/analytics");
      setData(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch analytics");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    loadForecast();
  }, []);

  const downloadExport = async () => {
    try {
      setExporting(true);
      const res = await api.get("/export", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sales-export-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV download started");
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-semibold">Analytics</h2>
        <button
          type="button"
          onClick={downloadExport}
          disabled={exporting}
          className="rounded bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-50 dark:bg-emerald-800"
        >
          {exporting ? "Preparing…" : "Download CSV"}
        </button>
      </div>

      {loading && <LoadingSpinner text="Loading analytics..." />}
      {!loading && error && (
        <div className="space-y-3">
          <EmptyState title={error} subtitle="Please try again." />
          <button
            type="button"
            onClick={() => load()}
            className="rounded bg-slate-800 px-4 py-2 text-sm text-white dark:bg-slate-700"
          >
            Retry
          </button>
        </div>
      )}
      {!loading && data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <KpiCard title="Total Sales" value={data.kpis?.totalSales} />
            <KpiCard title="Total Profit" value={data.kpis?.totalProfit} />
            <KpiCard title="Total Orders" value={data.kpis?.totalOrders} />
            <KpiCard title="Avg Order Value" value={data.kpis?.avgOrderValue} />
            <KpiCard title="Profit Margin %" value={data.kpis?.profitMargin} suffix="%" />
            <KpiCard title="Repeat Customers" value={data.customerAnalytics?.repeatCustomers} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Insight label="Repeat Customer %" value={data.customerAnalytics?.repeatCustomerPercentage} suffix="%" />
            <Insight label="Turnover rate" value={data.inventoryInsights?.turnoverRate} />
            <Insight label="Avg stock on hand" value={data.inventoryInsights?.averageStockOnHand} />
          </div>
          {(data.salesInsights?.bestDay || data.salesInsights?.worstDay) && (
            <div className="grid grid-cols-1 gap-2 rounded bg-white p-4 text-sm shadow dark:bg-slate-900 dark:ring-1 dark:ring-slate-700 md:grid-cols-2">
              <p>
                <span className="font-medium">Best day: </span>
                {data.salesInsights.bestDay?.date || "—"} ({numberTick(data.salesInsights.bestDay?.totalSales)})
              </p>
              <p>
                <span className="font-medium">Worst day: </span>
                {data.salesInsights.worstDay?.date || "—"} ({numberTick(data.salesInsights.worstDay?.totalSales)})
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ChartCard title="Sales Trend (Daily)">
              {data.salesTrend && data.salesTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data.salesTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={numberTick} width={90} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="totalSales" stroke="#2563eb" isAnimationActive animationDuration={600} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            <ChartCard title="Orders Count Over Time">
              {data.ordersTrend && data.ordersTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data.ordersTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={numberTick} width={70} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="totalOrders" stroke="#dc2626" isAnimationActive animationDuration={600} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            <ChartCard title="Sales by Hour (All 24 Hours)">
              {data.salesInsights?.salesByHour && data.salesInsights.salesByHour.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.salesInsights.salesByHour} margin={{ top: 8, right: 12, left: 10, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" interval={0} tickFormatter={(h) => `${h}h`} tick={{ fontSize: 10 }} />
                    <YAxis tickFormatter={numberTick} width={90} />
                    <Tooltip labelFormatter={(h) => `${h}:00`} />
                    <Bar dataKey="totalSales" fill="#6366f1" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            <ChartCard title="Top 10 Customers">
              {data.customerAnalytics?.topCustomers && data.customerAnalytics.topCustomers.length > 0 ? (
                <ResponsiveContainer width="100%" height={360}>
                  <BarChart
                    data={data.customerAnalytics.topCustomers}
                    layout="vertical"
                    margin={{ top: 8, right: 12, left: 200, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={numberTick} />
                    <YAxis type="category" dataKey="name" width={195} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#0ea5e9" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No customer data available" />
              )}
            </ChartCard>
            <ChartCard title="Category Distribution">
              {data.categoryWise && data.categoryWise.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={data.categoryWise} dataKey="totalSales" nameKey="_id" outerRadius={90} isAnimationActive animationDuration={500}>
                      {data.categoryWise.map((entry, i) => (
                        <Cell key={entry._id || i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No category data available" />
              )}
            </ChartCard>

            <ChartCard title="Sales by Region">
              {data.regionWise && data.regionWise.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.regionWise} margin={{ top: 8, right: 12, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" interval={0} angle={-45} textAnchor="end" height={70} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={numberTick} width={90} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#16a34a" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No region data available" />
              )}
            </ChartCard>

            <ChartCard title="Vehicle-wise Sales">
              {data.vehicleWise && data.vehicleWise.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.vehicleWise} margin={{ top: 8, right: 12, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" interval={0} angle={-45} textAnchor="end" height={70} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={numberTick} width={90} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#0891b2" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No vehicle data available" />
              )}
            </ChartCard>

            <ChartCard title="Top 5 Products">
              {data.productWise?.top && data.productWise.top.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={data.productWise.top.slice(0, 5)} layout="vertical" margin={{ top: 8, right: 12, left: 180, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={numberTick} />
                    <YAxis type="category" dataKey="_id" width={175} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#6d28d9" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No product data available" />
              )}
            </ChartCard>

            <ChartCard title="Slow Moving Products">
              {data.productWise?.bottom && data.productWise.bottom.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={data.productWise.bottom} layout="vertical" margin={{ top: 8, right: 12, left: 180, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={numberTick} />
                    <YAxis type="category" dataKey="_id" width={175} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#f59e0b" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No slow-moving products" />
              )}
            </ChartCard>

            <ChartCard title="Profit Margin by Category">
              {data.profitMarginByCategory && data.profitMarginByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.profitMarginByCategory} margin={{ top: 8, right: 12, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" interval={0} angle={-45} textAnchor="end" height={70} tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={numberTick} width={90} />
                    <Tooltip />
                    <Bar dataKey="profitMargin" fill="#22c55e" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No profit margin data" />
              )}
            </ChartCard>

            <ChartCard title="Payment Mode Distribution">
              {data.paymentWise && data.paymentWise.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={data.paymentWise} dataKey="totalSales" nameKey="_id" outerRadius={90} isAnimationActive animationDuration={500}>
                      {data.paymentWise.map((entry, i) => (
                        <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No payment data available" />
              )}
            </ChartCard>
          </div>

          {/* Customer Analytics Section */}
          <h3 className="text-xl font-semibold mt-6">Customer Analytics</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ChartCard title="Top Customers by Spend">
              {data.customerAnalytics?.topCustomers && data.customerAnalytics.topCustomers.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.customerAnalytics.topCustomers} layout="vertical" margin={{ top: 8, right: 12, left: 200, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={numberTick} />
                    <YAxis type="category" dataKey="name" width={195} tickFormatter={(v) => shortLabel(v, 18)} />
                    <Tooltip />
                    <Bar dataKey="totalSales" fill="#f59e0b" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No customer data available" />
              )}
            </ChartCard>

            <ChartCard title="Customer Type Distribution by Sales">
              {data.customerAnalytics?.customerTypeDistribution && data.customerAnalytics.customerTypeDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie 
                      data={data.customerAnalytics.customerTypeDistribution} 
                      dataKey="totalSales" 
                      nameKey="_id" 
                      outerRadius={90} 
                      isAnimationActive 
                      animationDuration={500}
                    >
                      {data.customerAnalytics.customerTypeDistribution.map((entry, i) => (
                        <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => numberTick(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No customer type data" />
              )}
            </ChartCard>

            <ChartCard title="Top Customers Orders Count">
              {data.customerAnalytics?.topCustomers && data.customerAnalytics.topCustomers.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.customerAnalytics.topCustomers} margin={{ top: 8, right: 12, left: 200, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" interval={0} angle={-35} textAnchor="end" height={70} tickFormatter={(v) => shortLabel(v, 12)} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#06b6d4" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No customer order data" />
              )}
            </ChartCard>

            <ChartCard title="Customer Type by Orders">
              {data.customerAnalytics?.customerTypeDistribution && data.customerAnalytics.customerTypeDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.customerAnalytics.customerTypeDistribution} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#8b5cf6" isAnimationActive animationDuration={500} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart text="No order distribution data" />
              )}
            </ChartCard>
          </div>

          <ChartCard title="Demand forecast (next 7 days from 7-day average)">
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              Uses global last-7-days sales. Filter panel does not change this projection yet.
            </p>
            {forecast && forecast.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={forecast} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="product_name" interval={0} angle={-35} textAnchor="end" height={70} tickFormatter={(v) => shortLabel(v, 14)} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip />
                  <Bar dataKey="predicted_demand" fill="#8b5cf6" name="Predicted demand" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart text="No forecast data available" />
            )}
          </ChartCard>
        </>
      )}
    </div>
  );
};

const KpiCard = ({ title, value, suffix = "" }) => (
  <div className="rounded bg-white p-3 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <p className="text-xs text-slate-500 dark:text-slate-400">{title}</p>
    <p className="mt-1 text-xl font-bold">
      {Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
      {suffix}
    </p>
  </div>
);

const Insight = ({ label, value, suffix = "" }) => (
  <div className="rounded bg-white p-3 text-sm shadow dark:bg-slate-900 dark:ring-1 dark:ring-slate-700">
    <p className="text-slate-500 dark:text-slate-400">{label}</p>
    <p className="text-lg font-semibold">{Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}{suffix}</p>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="rounded bg-white p-4 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <h3 className="mb-3 font-semibold">{title}</h3>
    {children}
  </div>
);

const EmptyChart = ({ text = "No data available" }) => (
  <div className="flex h-64 items-center justify-center rounded bg-slate-50 dark:bg-slate-800">
    <div className="text-center">
      <svg className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text}</p>
    </div>
  </div>
);

export default AnalyticsPage;
