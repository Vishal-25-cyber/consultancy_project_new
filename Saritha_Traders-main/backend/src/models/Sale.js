const mongoose = require("mongoose");

const ORDER_STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

const saleSchema = new mongoose.Schema(
  {
    order_id: { type: String },
    sale_date: { type: Date, default: Date.now },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    product_name: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: "General" },
    region: { type: String, trim: true, default: "Unknown" },
    vehicle_type: { type: String, trim: true, default: "N/A" },
    sale_type: { type: String, trim: true, default: "offline" },
    payment_method: { type: String, trim: true, default: "cash" },
    customer_type: { type: String, trim: true, default: "regular" },
    delivery_status: { type: String, trim: true, default: "pending" },
    order_status: { type: String, trim: true, default: "confirmed" },
    status: { type: String, enum: ORDER_STATUSES, default: "Pending" },
    quantity_sold: { type: Number, required: true, min: 1 },
    unit_price: { type: Number, required: true, min: 0 },
    total_sales: { type: Number, required: true, min: 0 },
    unit_cost: { type: Number, default: 0, min: 0 },
    profit: { type: Number, default: 0 },
    stock_after: { type: Number, default: 0 },
    reorder_flag: { type: Boolean, default: false },
    customer_name: { type: String, trim: true, default: "Walk-in Customer" },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true, strict: false }
);

saleSchema.index({ sale_date: -1 });
saleSchema.index({ product_name: 1 });
saleSchema.index({ category: 1 });
saleSchema.index({ user_id: 1 });
saleSchema.index({ customer_name: 1 });
saleSchema.index({ status: 1 });
saleSchema.index({ product_id: 1 });
saleSchema.index({ createdAt: -1 }); // For sorting in listSales
saleSchema.index({ status: 1, createdAt: -1 }); // Compound index for filtering and sorting
saleSchema.index({ product_name: "text" }); // Text index for search

module.exports = mongoose.model("Sale", saleSchema);
