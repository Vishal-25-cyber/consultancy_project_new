const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const saleSchema = new mongoose.Schema({}, { strict: false });
const Sale = mongoose.model("Sale", saleSchema);

const customerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  city: String,
  customer_type: String
});

const Customer = mongoose.model("Customer", customerSchema);

(async () => {
  try {
    console.log("🔄 Adding customers to all sales orders...");

    // Get all customers
    const customers = await Customer.find({}).lean();
    console.log(`Found ${customers.length} customers`);

    if (customers.length === 0) {
      console.error("❌ No customers found!");
      process.exit(1);
    }

    // Get total sales
    const totalSales = await Sale.countDocuments({});
    console.log(`Found ${totalSales} total sales records`);

    // Update all sales with random customers
    let updated = 0;
    const batchSize = 1000;
    
    for (let i = 0; i < totalSales; i += batchSize) {
      const batch = await Sale.find({}).skip(i).limit(batchSize);
      
      const bulkOps = batch.map(sale => {
        const randomCustomer = customers[Math.floor(Math.random() * customers.length)];
        return {
          updateOne: {
            filter: { _id: sale._id },
            update: {
              $set: {
                customer_name: randomCustomer.name,
                customer_id: randomCustomer._id,
                customer_email: randomCustomer.email,
                customer_phone: randomCustomer.phone,
                customer_city: randomCustomer.city,
                customer_type: randomCustomer.customer_type
              }
            }
          }
        };
      });

      if (bulkOps.length > 0) {
        await Sale.bulkWrite(bulkOps);
        updated += bulkOps.length;
        console.log(`✅ Updated ${updated}/${totalSales} orders...`);
      }
    }

    // Verify
    const withCustomers = await Sale.countDocuments({ customer_name: { $exists: true } });
    console.log(`\n✅ Complete! ${withCustomers}/${totalSales} orders now have customer names`);

    // Show sample
    const sample = await Sale.findOne({ customer_name: { $exists: true } });
    if (sample) {
      console.log(`\nSample order:`, {
        product_name: sample.product_name,
        customer_name: sample.customer_name,
        customer_city: sample.customer_city,
        total_sales: sample.total_sales
      });
    }

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
