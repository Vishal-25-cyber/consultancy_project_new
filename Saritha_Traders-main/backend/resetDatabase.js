const mongoose = require("mongoose");
const fs = require("fs");
const csv = require("csv-parser");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

(async () => {
  try {
    // Drop existing sales collection
    await Sale.collection.drop();
    console.log("✅ Cleared existing sales data");

    // Import fresh data
    const results = [];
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
      .on("end", async () => {
        await Sale.insertMany(results);
        console.log(`✅ Imported exactly ${results.length} original records`);
        mongoose.connection.close();
        process.exit(0);
      });
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
