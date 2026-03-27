const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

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

const Customer = mongoose.model("Customer", customerSchema);

(async () => {
  try {
    // Clear existing customers
    await Customer.collection.drop();
    console.log("✅ Cleared existing customer data");

    // Get all unique customers from sales
    const uniqueCustomers = await Sale.aggregate([
      { $match: { customer_name: { $exists: true, $ne: null, $ne: "Walk-in Customer" } } },
      {
        $group: {
          _id: "$customer_name",
          customer_type: { $first: "$customer_type" },
          city: { $first: "$city" },
          region: { $first: "$region" },
          total_spent: { $sum: "$total_sales" },
          order_count: { $sum: 1 },
          last_purchase: { $max: "$sale_date" }
        }
      },
      { $sort: { total_spent: -1 } }
    ]);

    console.log(`Found ${uniqueCustomers.length} unique customers from sales`);

    // Create customer documents
    const customers = uniqueCustomers.map((uc, index) => ({
      name: uc._id,
      email: `${uc._id.toLowerCase().replace(/\s+/g, ".")}.${index}@example.com`,
      phone: `+91${String(7000000000 + index).slice(0, 10)}`,
      city: uc.city || "Unknown",
      state: uc.region || "Unknown",
      country: "India",
      customer_type: uc.customer_type || "retail",
      total_purchases: uc.order_count || 0,
      total_spent: uc.total_spent || 0,
      last_purchase_date: uc.last_purchase,
      status: "active",
      notes: `Auto-imported from sales data - ${uc.order_count} orders`
    }));

    await Customer.insertMany(customers);
    console.log(`✅ Created ${customers.length} customer records`);

    // Update sales records to reference customer IDs
    const customerMap = new Map();
    const allCustomers = await Customer.find({}, { name: 1 });
    allCustomers.forEach(c => customerMap.set(c.name, c._id));

    let updated = 0;
    for (const [customerName, customerId] of customerMap) {
      const result = await Sale.updateMany(
        { customer_name: customerName },
        { $set: { customer_id: customerId } }
      );
      updated += result.modifiedCount;
    }

    console.log(`✅ Updated ${updated} sales records with customer IDs`);
    console.log("✅ Customer data populated successfully!");
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
