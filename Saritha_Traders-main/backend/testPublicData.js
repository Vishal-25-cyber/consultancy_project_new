const http = require("http");

http.get("http://localhost:5001/api/sales/public?page=1&limit=5", (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    try {
      const json = JSON.parse(data);
      console.log("✅ Data retrieved successfully!");
      console.log("Total items in DB:", json.total);
      console.log("Items on this page:", json.items.length);
      if (json.items.length > 0) {
        console.log("\nFirst item:", JSON.stringify(json.items[0], null, 2));
      }
    } catch (e) {
      console.error("Error parsing", e.message);
      console.log("Response:", data);
    }
  });
}).on("error", err => console.error("Connection error:", err.message));
