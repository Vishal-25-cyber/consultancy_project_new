const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

(async () => {
  try {
    // Get one sample record to see structure
    const sample = await Sale.findOne({});
    console.log("Sample record:", JSON.stringify(sample, null, 2));

    // Count records by customer_name
    const customerCounts = await Sale.aggregate([
      {
        $group: {
          _id: "$customer_name",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    console.log("\nCustomer names in sales:");
    customerCounts.forEach(c => {
      console.log(`  "${c._id}": ${c.count} records`);
    });

    // Count null/missing customer_name
    const nullCount = await Sale.countDocuments({ customer_name: { $exists: false } });
    const nullValueCount = await Sale.countDocuments({ customer_name: null });
    
    console.log(`\nRecords with no customer_name field: ${nullCount}`);
    console.log(`Records with customer_name = null: ${nullValueCount}`);

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
