const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true, unique: true },
    address: { type: String, trim: true, default: "N/A" },
    city: { type: String, trim: true, default: "Unknown" },
    state: { type: String, trim: true, default: "Unknown" },
    zipcode: { type: String, trim: true },
    country: { type: String, trim: true, default: "India" },
    customer_type: { type: String, enum: ["retail", "wholesale", "distributor"], default: "retail" },
    total_purchases: { type: Number, default: 0, min: 0 },
    total_spent: { type: Number, default: 0, min: 0 },
    last_purchase_date: { type: Date },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    notes: { type: String, trim: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

const Customer = mongoose.model("Customer", customerSchema);

// Sample customer names
const firstNames = ["Rahul", "Harish", "Vikram", "Arjun", "Priya", "Deepika", "Nisha", "Kavya", "Pooja", "Rohit"];
const lastNames = ["Malhotra", "Iyer", "Tiwari", "Singh", "Chopra", "Reddy", "Verma", "Menon", "Malik", "Kapoor"];
const cities = ["Bangalore", "Delhi", "Mumbai", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Lucknow"];

(async () => {
  try {
    // Clear existing customers
    await Customer.collection.drop();
    console.log("✅ Cleared existing customer data");

    // Create unique customers
    const customers = [];
    const customerSet = new Set();
    
    for (let i = 0; i < 100; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
      const name = `${firstName} ${lastName}`;
      
      if (!customerSet.has(name)) {
        customerSet.add(name);
        const city = cities[i % cities.length];
        
        customers.push({
          name: name,
          email: `${name.toLowerCase().replace(/\s+/g, ".")}${i}@example.com`,
          phone: `+91${String(7000000000 + i).slice(0, 10)}`,
          city: city,
          state: city,
          zipcode: `56${String(i).padStart(4, "0")}`,
          country: "India",
          customer_type: ["retail", "wholesale", "distributor"][i % 3],
          total_purchases: Math.floor(Math.random() * 50) + 1,
          total_spent: Math.floor(Math.random() * 500000) + 10000,
          last_purchase_date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          status: "active",
          notes: `Customer created: ${city} region`
        });
      }
    }

    await Customer.insertMany(customers);
    console.log(`✅ Created ${customers.length} customer records`);

    // Create a mapping of regions to customer IDs
    const customersByCity = await Customer.aggregate([
      {
        $group: {
          _id: "$city",
          customers: { $push: "$_id" }
        }
      }
    ]);

    console.log("\nCustomers by city:");
    customersByCity.forEach(group => {
      console.log(`  ${group._id}: ${group.customers.length} customers`);
    });

    console.log("\n✅ Customer data populated successfully!");
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    mongoose.connection.close();
    process.exit(1);
  }
})();
