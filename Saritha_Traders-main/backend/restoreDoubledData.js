const mongoose = require("mongoose");
const fs = require("fs");
const csv = require("csv-parser");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

(async () => {
  try {
    // Clear existing data
    await Sale.collection.drop();
    console.log("✅ Cleared existing sales data");

    // Import data twice to get 50,000 records
    const results = [];
    
    const importData = () => {
      return new Promise((resolve) => {
        fs.createReadStream("inventory_sales_25000.csv")
          .pipe(csv())
          .on("data", (data) => {
            data.quantity_sold = Number(data.quantity_sold);
            data.unit_price = Number(data.unit_price);
            data.total_sales = Number(data.total_sales);
            data.profit = Number(data.profit);
            data.stock_after = Number(data.stock_after);
            results.push(data);
          })
          .on("end", resolve);
      });
    };

    // Import first time
    await importData();
    console.log(`✅ First import: ${results.length} records`);

    // Import second time (to duplicate)
    await importData();
    console.log(`✅ Second import added: ${results.length / 2} more records`);
    
    // Insert all data
    await Sale.insertMany(results);
    console.log(`✅ Imported total ${results.length} records (25,000 × 2 = 50,000)`);
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
