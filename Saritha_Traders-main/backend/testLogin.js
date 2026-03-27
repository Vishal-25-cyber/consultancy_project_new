const axios = require("axios");

async function testLogin() {
  try {
    // Test admin login
    const loginRes = await axios.post("http://localhost:5001/api/login", {
      email: "admin@saritha.com",
      password: "admin123"
    });

    console.log("✅ Login successful!");
    console.log("Token:", loginRes.data.token);
    console.log("User:", loginRes.data.user);

    // Test dashboard API with token
    const dashboardRes = await axios.get("http://localhost:5001/api/dashboard", {
      headers: {
        Authorization: `Bearer ${loginRes.data.token}`
      }
    });

    console.log("\n✅ Dashboard data loaded!");
    console.log("Total Sales:", dashboardRes.data.kpis?.totalSales);
    console.log("Total Orders:", dashboardRes.data.kpis?.totalOrders);
    console.log("Total Profit:", dashboardRes.data.kpis?.totalProfit);

    // Test sales API with token
    const salesRes = await axios.get("http://localhost:5001/api/sales?page=1&limit=15", {
      headers: {
        Authorization: `Bearer ${loginRes.data.token}`
      }
    });

    console.log("\n✅ Sales data loaded!");
    console.log("Total items in DB:", salesRes.data.total);
    console.log("First item:", salesRes.data.items[0]);
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
  }
}

testLogin();
