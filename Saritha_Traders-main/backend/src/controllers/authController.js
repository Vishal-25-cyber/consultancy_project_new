const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const allowed = ["admin", "manager", "staff", "user"];
  const resolvedRole = allowed.includes(role) ? role : "staff";

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role: resolvedRole
  });

  const token = generateToken({ id: user._id, role: user.role });
  return res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
};

// Hard-coded demo credentials for easy testing
const DEMO_CREDENTIALS = [
  { email: "admin@saritha.com", password: "admin123", name: "Admin User", role: "admin" },
  { email: "user@saritha.com", password: "user123", name: "Regular User", role: "user" }
];

const login = async (req, res) => {
  const { email, password } = req.body;
  const lowerEmail = email?.toLowerCase();

  // Check database users first
  let user = await User.findOne({ email: lowerEmail });
  if (user) {
    const valid = await bcrypt.compare(password, user.password);
    if (valid) {
      const token = generateToken({ id: user._id, role: user.role });
      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
      });
    }
  }

  // Check demo credentials as fallback
  const demoUser = DEMO_CREDENTIALS.find(u => u.email === lowerEmail && u.password === password);
  if (demoUser) {
    // Try to find or create user document for demo credentials
    let demoDbUser = await User.findOne({ email: demoUser.email });
    if (!demoDbUser) {
      demoDbUser = await User.create({
        name: demoUser.name,
        email: demoUser.email,
        password: await bcrypt.hash(demoUser.password, 10),
        role: demoUser.role
      });
    }
    const token = generateToken({ id: demoDbUser._id, role: demoDbUser.role });
    return res.json({
      token,
      user: { id: demoDbUser._id, name: demoDbUser.name, email: demoDbUser.email, role: demoDbUser.role }
    });
  }

  return res.status(401).json({ message: "Invalid credentials" });
};

module.exports = { register, login, DEMO_CREDENTIALS };
