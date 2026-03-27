import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "../../api/client";

// Predefined options for dropdowns
const OPTIONS = {
  regions: ["Bangalore", "Chennai", "Delhi", "Hyderabad", "Mumbai"],
  vehicles: ["Van", "Tempo", "Pickup", "Lorry"],
  paymentMethods: ["cash", "check", "credit", "online"],
  saleTypes: ["offline", "online"],
  customerTypes: ["regular", "retail", "wholesale", "distributor"],
  deliveryStatus: ["pending", "processing", "shipped", "delivered"]
};

// Input Field Component
const FormField = ({ label, name, value, onChange, type = "text", placeholder, required, error }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={type === "number" ? "0" : undefined}
      className={`w-full rounded-lg border px-3 py-2 bg-white text-slate-900 placeholder:text-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 transition-all ${
        error
          ? "border-red-500 dark:border-red-600 focus:ring-2 focus:ring-red-500"
          : "border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:focus:border-blue-400"
      }`}
    />
    {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

// Select Field Component
const SelectField = ({ label, name, value, onChange, options, required, error }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className={`w-full rounded-lg border px-3 py-2 bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-all ${
        error
          ? "border-red-500 dark:border-red-600 focus:ring-2 focus:ring-red-500"
          : "border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:focus:border-blue-400"
      }`}
    >
      <option value="">Select {label.toLowerCase()}...</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt.charAt(0).toUpperCase() + opt.slice(1)}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
  </div>
);

// Order Summary Card Component - User View (compact)
const OrderSummary = ({ quantity, unitPrice, totalSales }) => (
  <div className="rounded-xl border-0 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 p-5 shadow-lg text-white w-full h-full flex flex-col justify-between">
    <div className="flex items-center justify-between">
      <span className="text-2xl">🛒</span>
      <h3 className="text-xs font-bold tracking-wider">BILL</h3>
    </div>
    
    <div className="space-y-2">
      <div className="flex justify-between text-xs gap-2">
        <span className="opacity-90">Items: {quantity}</span>
        <span className="font-semibold text-sm">₹{unitPrice.toLocaleString('en-IN')}</span>
      </div>
      <div className="h-px bg-white/30"></div>
      <div className="flex justify-between items-center gap-2">
        <span className="font-semibold text-sm">Total</span>
        <span className="text-2xl font-black">₹{totalSales.toLocaleString('en-IN')}</span>
      </div>
    </div>
    
    <div className="text-xs text-center opacity-80">✓ Ready</div>
  </div>
);

// Success Message Component
const SuccessMessage = ({ orderId, totalSales, profit, onClose }) => (
  <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-4 dark:bg-green-950/30 dark:border-green-800">
    <div className="flex items-start gap-3">
      <span className="text-2xl">✅</span>
      <div className="flex-1">
        <h3 className="font-semibold text-green-900 dark:text-green-200">Order Created Successfully!</h3>
        <p className="text-green-800 dark:text-green-300 text-sm mt-1">Order ID: <span className="font-mono font-bold">{orderId}</span></p>
        <p className="text-green-800 dark:text-green-300 text-sm">Total Sales: ₹{totalSales.toLocaleString()} | Profit: ₹{profit.toLocaleString()}</p>
        <p className="text-green-700 dark:text-green-400 text-xs mt-2">The order is now visible in the admin orders page</p>
        <button
          onClick={onClose}
          className="mt-2 rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
        >
          Create Another Order
        </button>
      </div>
    </div>
  </div>
);

const CreateOrderPage = () => {
  const [form, setForm] = useState({
    product_name: "",
    quantity_sold: 1,
    unit_price: 0,
    category: "",
    region: "",
    vehicle_type: "",
    sale_type: "offline",
    payment_method: "",
    customer_type: "regular",
    unit_cost: 0,
    customer_name: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Fetch products on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await api.get("/products");
        const productList = Array.isArray(data.data) ? data.data : [];
        setProducts(productList);
      } catch (err) {
        console.error("Failed to load products:", err);
        toast.error("Failed to load products");
      } finally {
        setProductsLoading(false);
      }
    };
    loadProducts();
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    
    // Handle product selection to auto-populate unit price and unit cost
    if (name === "product_name" && value) {
      const selectedProduct = products.find(
        (p) => p.product_name === value
      );
      
      if (selectedProduct) {
        setForm((prev) => ({
          ...prev,
          product_name: value,
          unit_price: selectedProduct.unit_price || 0,
          unit_cost: selectedProduct.unitCost || 0
        }));
      } else {
        setForm((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validation function
  const validateForm = () => {
    const newErrors = {};
    
    if (!form.product_name.trim()) newErrors.product_name = "Product name is required";
    if (!form.quantity_sold || Number(form.quantity_sold) < 1) newErrors.quantity_sold = "Quantity must be at least 1";
    if (!form.unit_price || Number(form.unit_price) <= 0) newErrors.unit_price = "Unit price must be greater than 0";
    if (Number(form.unit_cost) > Number(form.unit_price)) newErrors.unit_cost = "Unit cost cannot exceed unit price";
    if (!form.category.trim()) newErrors.category = "Category is required";
    if (!form.region) newErrors.region = "Region is required";
    if (!form.vehicle_type) newErrors.vehicle_type = "Vehicle type is required";
    if (!form.payment_method) newErrors.payment_method = "Payment method is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const quantity = Number(form.quantity_sold || 0);
  const unitPrice = Number(form.unit_price || 0);
  const unitCost = Number(form.unit_cost || 0);
  const totalSales = quantity * unitPrice;
  const profit = totalSales - quantity * unitCost;

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/sales", form);
      const { sale } = response.data;

      // Show success message with order details
      setSuccessData({
        orderId: sale.order_id,
        totalSales,
        profit
      });

      toast.success("Order created successfully!");

      // Auto-reset form after 2 seconds
      setTimeout(() => {
        resetForm();
        setSuccessData(null);
      }, 3000);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create order";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      product_name: "",
      quantity_sold: 1,
      unit_price: 0,
      category: "",
      region: "",
      vehicle_type: "",
      sale_type: "offline",
      payment_method: "",
      customer_type: "regular",
      unit_cost: 0,
      customer_name: ""
    });
    setErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Create New Order</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Fill in the order details below and submit to add to inventory</p>
      </div>

      {/* Success Message */}
      {successData && (
        <SuccessMessage
          orderId={successData.orderId}
          totalSales={successData.totalSales}
          profit={successData.profit}
          onClose={() => setSuccessData(null)}
        />
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Product & Customer Section */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">📦 Product & Customer</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SelectField
              label="Product Name"
              name="product_name"
              value={form.product_name}
              onChange={onChange}
              options={products.map(p => p.product_name)}
              required
              error={errors.product_name}
            />
            <FormField
              label="Customer Name"
              name="customer_name"
              value={form.customer_name}
              onChange={onChange}
              placeholder="e.g., Rajesh Kumar"
            />
            <SelectField
              label="Category"
              name="category"
              value={form.category}
              onChange={onChange}
              options={["General", "Electronics", "Packaging", "Office Supplies"]}
              required
              error={errors.category}
            />
            <SelectField
              label="Customer Type"
              name="customer_type"
              value={form.customer_type}
              onChange={onChange}
              options={OPTIONS.customerTypes}
              required
            />
          </div>
        </div>

        {/* Quantity & Pricing Section */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">💰 Quantity & Pricing</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5 h-32">
            <FormField
              label="Quantity"
              name="quantity_sold"
              type="number"
              value={form.quantity_sold}
              onChange={onChange}
              required
              error={errors.quantity_sold}
            />
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Unit Price <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="flex items-center justify-between h-11 px-4 rounded-lg border-2 border-blue-300 dark:border-blue-600 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 shadow-sm">
                <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                  ₹{Number(form.unit_price || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <div className="md:col-span-3">
              <OrderSummary quantity={quantity} unitPrice={unitPrice} totalSales={totalSales} />
            </div>
          </div>
        </div>

        {/* Logistics Section */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">🚚 Logistics & Payment</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <SelectField
              label="Region"
              name="region"
              value={form.region}
              onChange={onChange}
              options={OPTIONS.regions}
              required
              error={errors.region}
            />
            <SelectField
              label="Vehicle Type"
              name="vehicle_type"
              value={form.vehicle_type}
              onChange={onChange}
              options={OPTIONS.vehicles}
              required
              error={errors.vehicle_type}
            />
            <SelectField
              label="Payment Method"
              name="payment_method"
              value={form.payment_method}
              onChange={onChange}
              options={OPTIONS.paymentMethods}
              required
              error={errors.payment_method}
            />
            <SelectField
              label="Sale Type"
              name="sale_type"
              value={form.sale_type}
              onChange={onChange}
              options={OPTIONS.saleTypes}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 flex items-center gap-1">
            <span>ℹ️</span> Delivery status will be set by admin after order creation
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 font-semibold text-white hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl dark:from-blue-700 dark:to-blue-800"
          >
            {loading ? "Creating Order..." : "Create Order"}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-all"
          >
            Clear Form
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateOrderPage;
