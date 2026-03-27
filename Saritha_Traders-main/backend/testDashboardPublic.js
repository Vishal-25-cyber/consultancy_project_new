const http = require("http");

// Test 1: Check debug endpoint
console.log("Test 1: Checking debug endpoint...");
http.get("http://localhost:5001/api/debug", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    try {
      const json = JSON.parse(data);
      console.log("Debug info:", json);
    } catch (e) {
      console.error("Parse error:", e.message);
    }
    
    // Test 2: Check public dashboard
    console.log("\nTest 2: Checking public dashboard data...");
    http.get("http://localhost:5001/api/dashboard/public", (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          console.log("✅ Dashboard data found!");
          console.log("Total Orders:", json.kpis?.totalOrders);
          console.log("Total Sales:", json.kpis?.totalSales);
          console.log("Total Profit:", json.kpis?.totalProfit);
          console.log("Data present:", json.kpis?.totalOrders > 0 ? "YES ✅" : "NO ❌");
        } catch (e) {
          console.error("❌ Parse error:", e.message);
          console.log("Response:", data.substring(0, 200));
        }
      });
    }).on("error", err => console.error("Connection error:", err.message));
  });
}).on("error", err => console.error("Connection error:", err.message));
