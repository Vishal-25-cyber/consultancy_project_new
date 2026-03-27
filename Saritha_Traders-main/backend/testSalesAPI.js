const http = require("http");

console.log("Testing /api/sales/public endpoint...");
http.get("http://localhost:5001/api/sales/public?page=1&limit=5", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    try {
      const json = JSON.parse(data);
      console.log("✅ Sales API working!");
      console.log("Status Code:", res.statusCode);
      console.log("Total items in DB:", json.total);
      console.log("Items returned:", json.items ? json.items.length : 0);
      if (json.items && json.items.length > 0) {
        console.log("\nFirst item:", {
          product_name: json.items[0].product_name,
          total_sales: json.items[0].total_sales,
          profit: json.items[0].profit,
          status: json.items[0].status
        });
      }
    } catch (e) {
      console.error("❌ Parse error:", e.message);
      console.log("Response:", data.substring(0, 200));
    }
  });
}).on("error", err => console.error("❌ Connection error:", err.message));
