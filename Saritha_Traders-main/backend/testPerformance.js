const http = require("http");

console.log("Performance test: Testing /api/sales/public with 15 items (same as frontend)...\n");

const startTime = Date.now();

http.get("http://localhost:5001/api/sales/public?page=1&limit=15", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    const elapsed = Date.now() - startTime;
    try {
      const json = JSON.parse(data);
      console.log("✅ Query successful!");
      console.log(`⚡ Response time: ${elapsed}ms`);
      console.log(`📊 Total records: ${json.total}`);
      console.log(`📄 Records returned: ${json.items.length}`);
      console.log(`📑 Total pages: ${json.totalPages}`);
      console.log("\nSample records:");
      json.items.slice(0, 3).forEach((item, i) => {
        console.log(`  ${i+1}. ${item.product_name} - $${item.total_sales} (Status: ${item.status})`);
      });
    } catch (e) {
      console.error("❌ Parse error:", e.message);
    }
  });
}).on("error", err => console.error("❌ Connection error:", err.message));
