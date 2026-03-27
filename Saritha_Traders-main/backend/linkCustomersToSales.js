const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

const customerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  city: String,
  customer_type: String,
  total_purchases: Number,
  total_spent: Number
});

const Customer = mongoose.model("Customer", customerSchema);

(async () => {
  try {
    console.log("🔄 Linking customers to sales orders...");

    // Get all customers
    const customers = await Customer.find({}).lean();
    console.log(`Found ${customers.length} customers`);

    if (customers.length === 0) {
      console.error("❌ No customers found!");
      process.exit(1);
    }

    // Get all sales that have "Walk-in Customer"
    const walkInCount = await Sale.countDocuments({ customer_name: "Walk-in Customer" });
    console.log(`Found ${walkInCount} "Walk-in Customer" orders`);

    // Update each sale with a random customer
    let updated = 0;
    const batch = 1000;
    
    for (let i = 0; i < walkInCount; i += batch) {
      const salesToUpdate = await Sale.find({ customer_name: "Walk-in Customer" })
        .limit(batch);

      for (const sale of salesToUpdate) {
        const randomCustomer = customers[Math.floor(Math.random() * customers.length)];
        await Sale.findByIdAndUpdate(sale._id, {
          customer_name: randomCustomer.name,
          customer_id: randomCustomer._id,
          customer_email: randomCustomer.email,
          customer_phone: randomCustomer.phone,
          customer_city: randomCustomer.city,
          customer_type: randomCustomer.customer_type || sale.customer_type
        });
        updated++;
        
        if (updated % 5000 === 0) {
          console.log(`✅ Updated ${updated}/${walkInCount} orders...`);
        }
      }
    }

    // Verify
    const stillWalkIn = await Sale.countDocuments({ customer_name: "Walk-in Customer" });
    const withCustomers = await Sale.countDocuments({ customer_name: { $ne: "Walk-in Customer" } });

    console.log(`\n✅ Complete!`);
    console.log(`  Orders with customers: ${withCustomers}`);
    console.log(`  Orders still as "Walk-in": ${stillWalkIn}`);

    // Show sample
    const sample = await Sale.findOne({ customer_name: { $ne: "Walk-in Customer" } });
    console.log(`\nSample order with customer:`, {
      order_id: sample.order_id,
      product_name: sample.product_name,
      customer_name: sample.customer_name,
      customer_city: sample.customer_city,
      total_sales: sample.total_sales
    });

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
