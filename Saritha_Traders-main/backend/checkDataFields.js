const http = require("http");

console.log("Checking what fields are in the data...\n");

http.get("http://localhost:5001/api/sales/public?page=1&limit=1", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    try {
      const json = JSON.parse(data);
      if (json.items && json.items.length > 0) {
        const item = json.items[0];
        console.log("✅ Sample data record:");
        console.log(JSON.stringify(item, null, 2));
        
        console.log("\n🔍 Key fields check:");
        console.log("  order_id:", item.order_id || "❌ EMPTY");
        console.log("  customer_name:", item.customer_name || "❌ EMPTY");
        console.log("  product_name:", item.product_name || "❌ EMPTY");
        console.log("  payment_method:", item.payment_method || "❌ EMPTY");
        console.log("  status:", item.status || "❌ EMPTY");
      }
    } catch (e) {
      console.error("Error:", e.message);
    }
  });
}).on("error", err => console.error("Connection error:", err.message));
