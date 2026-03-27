const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true, unique: true },
    address: { type: String, trim: true, default: "N/A" },
    city: { type: String, trim: true, default: "Unknown" },
    state: { type: String, trim: true, default: "Unknown" },
    zipcode: { type: String, trim: true },
    country: { type: String, trim: true, default: "India" },
    customer_type: { type: String, enum: ["retail", "wholesale", "distributor"], default: "retail" },
    total_purchases: { type: Number, default: 0, min: 0 },
    total_spent: { type: Number, default: 0, min: 0 },
    last_purchase_date: { type: Date },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    notes: { type: String, trim: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

customerSchema.index({ email: 1 });
customerSchema.index({ phone: 1 });
customerSchema.index({ customer_type: 1 });
customerSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Customer", customerSchema);
