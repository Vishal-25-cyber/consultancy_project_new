const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

const results = [];
let recordCount = 0;

fs.createReadStream("C:\\Users\\Vishal K\\Downloads\\sales-export-1774463077629.csv")
  .pipe(csv())
  .on("data", (data) => {
    recordCount++;
    
    // Convert numbers properly
    data.quantity_sold = Number(data.quantity_sold);
    data.unit_price = Number(data.unit_price);
    data.total_sales = Number(data.total_sales);
    data.profit = Number(data.profit);
    
    // Parse date if it's a string
    if (typeof data.sale_date === "string") {
      data.sale_date = new Date(data.sale_date);
    }
    
    // Generate Order ID if empty
    if (!data.order_id || data.order_id.trim() === "") {
      data.order_id = `ORD-${String(recordCount).padStart(6, '0')}`;
    }
    
    // Generate Customer Name if empty
    if (!data.customer_name || data.customer_name.trim() === "") {
      data.customer_name = data.customer_type === "Business" 
        ? `Business Customer #${recordCount}` 
        : `Customer #${recordCount}`;
    }
    
    results.push(data);
  })
  .on("end", async () => {
    try {
      // Clear existing data
      await Sale.deleteMany({});
      console.log("✅ Old data cleared");
      
      // Insert new data
      await Sale.insertMany(results);
      console.log(`✅ Data Imported Successfully - ${results.length} records inserted`);
      console.log(`📊 Generated Order IDs and Customer Names for all records`);
    } catch (error) {
      console.error("❌ Error importing data:", error.message);
    }
    mongoose.connection.close();
  });