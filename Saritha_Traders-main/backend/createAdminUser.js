const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "user"], default: "user" },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", UserSchema);

async function createAdminUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Hash password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@saritha.com" });
    if (existingAdmin) {
      console.log("Admin user already exists!");
      mongoose.connection.close();
      return;
    }

    // Create admin user
    const admin = await User.create({
      name: "Admin User",
      email: "admin@saritha.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("✅ Admin user created successfully!");
    console.log("Email: admin@saritha.com");
    console.log("Password: admin123");
    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
    mongoose.connection.close();
  }
}

createAdminUser();
