const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

(async () => {
  try {
    const total = await Sale.countDocuments({});
    console.log(`Total sales records: ${total}`);

    const hasCustomer = await Sale.countDocuments({ customer_name: { $exists: true, $ne: null } });
    console.log(`Records with customer_name: ${hasCustomer}`);

    // Check sample
    const samples = await Sale.find({}).limit(5).lean();
    console.log("\nSample records:");
    samples.forEach((s, i) => {
      console.log(`${i + 1}. Product: ${s.product_name}, Customer: ${s.customer_name || "NONE"}`);
    });

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
