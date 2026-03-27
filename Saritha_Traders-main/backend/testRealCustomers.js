const http = require("http");

console.log("Testing Orders API with real customer names...\n");

http.get("http://localhost:5001/api/sales/public?page=1&limit=3", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    try {
      const json = JSON.parse(data);
      console.log("✅ Orders loaded successfully!\n");
      console.log("Sample Orders with Real Customer Names:\n");
      
      json.items.forEach((item, i) => {
        console.log(`${i+1}. Order: ${item.order_id}`);
        console.log(`   Customer: ${item.customer_name} (${item.customer_city})`);
        console.log(`   Product: ${item.product_name}`);
        console.log(`   Amount: ₹${item.total_sales} | Status: ${item.status}\n`);
      });
    } catch (e) {
      console.error("Error:", e.message);
    }
  });
}).on("error", err => console.error("Connection error:", err.message));
