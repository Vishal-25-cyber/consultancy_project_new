const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

(async () => {
  try {
    console.log("🔄 Updating sales dates to recent dates for demand forecast...");

    const totalSales = await Sale.countDocuments({});
    console.log(`Found ${totalSales} sales records`);

    // Calculate date range: spread sales across last 30 days
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    let updated = 0;
    const batchSize = 1000;

    for (let i = 0; i < totalSales; i += batchSize) {
      const batch = await Sale.find({}).skip(i).limit(batchSize);

      for (const sale of batch) {
        // Spread sales randomly across last 30 days
        const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
        const newDate = new Date(randomTime);

        await Sale.findByIdAndUpdate(sale._id, {
          sale_date: newDate,
          createdAt: newDate,
          date_time: newDate.toISOString().split('T')[0]
        });
        updated++;

        if (updated % 5000 === 0) {
          console.log(`✅ Updated ${updated}/${totalSales} records...`);
        }
      }
    }

    // Verify and get forecast data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentSales = await Sale.aggregate([
      { $match: { sale_date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: "$product_name",
          totalQty: { $sum: "$quantity_sold" }
        }
      },
      {
        $project: {
          _id: 0,
          product_name: "$_id",
          avg_daily_demand: { $divide: ["$totalQty", 7] },
          predicted_demand: "*$totalQty"
        }
      },
      { $sort: { predicted_demand: -1 } },
      { $limit: 10 }
    ]);

    console.log(`\n✅ Complete!`);
    console.log(`  Total records updated: ${updated}`);
    console.log(`  Records in last 7 days: ${await Sale.countDocuments({ sale_date: { $gte: sevenDaysAgo } })}`);
    console.log(`\nSample products for demand forecast:`);
    recentSales.slice(0, 5).forEach(p => {
      console.log(`  - ${p.product_name}: ${Math.round(p.avg_daily_demand)} units/day`);
    });

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
