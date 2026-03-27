const Customer = require("../models/Customer");
const Sale = require("../models/Sale");

// Create a new customer
const createCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, city, state, zipcode, country, customer_type, notes } = req.body;

    // Check if customer already exists
    const existing = await Customer.findOne({
      $or: [{ email: email?.toLowerCase() }, { phone }]
    });

    if (existing) {
      return res.status(400).json({ message: "Customer with this email or phone already exists" });
    }

    const customer = await Customer.create({
      name,
      email: email?.toLowerCase(),
      phone,
      address,
      city,
      state,
      zipcode,
      country,
      customer_type: customer_type || "retail",
      notes,
      created_by: req.user.id
    });

    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all customers
const getAllCustomers = async (req, res) => {
  try {
    const { status, customer_type, search } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (customer_type) filter.customer_type = customer_type;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }

    const customers = await Customer.find(filter)
      .populate("created_by", "name email")
      .sort({ createdAt: -1 });

    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single customer
const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).populate("created_by", "name email");
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Get customer's purchase history
    const orders = await Sale.find({ customer_id: req.params.id })
      .sort({ sale_date: -1 })
      .limit(10);

    res.json({ customer, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update customer
const updateCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, city, state, zipcode, country, customer_type, status, notes } = req.body;

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Check if email/phone is being updated and if new one exists elsewhere
    if (email && email?.toLowerCase() !== customer.email) {
      const existing = await Customer.findOne({ email: email?.toLowerCase(), _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    if (phone && phone !== customer.phone) {
      const existing = await Customer.findOne({ phone, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ message: "Phone number already in use" });
      }
    }

    const updated = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        name: name || customer.name,
        email: email ? email.toLowerCase() : customer.email,
        phone: phone || customer.phone,
        address: address !== undefined ? address : customer.address,
        city: city || customer.city,
        state: state || customer.state,
        zipcode: zipcode || customer.zipcode,
        country: country || customer.country,
        customer_type: customer_type || customer.customer_type,
        status: status || customer.status,
        notes: notes !== undefined ? notes : customer.notes
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete customer
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json({ message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get customer analytics
const getCustomerAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let dateFilter = {};

    if (startDate || endDate) {
      dateFilter.sale_date = {};
      if (startDate) dateFilter.sale_date.$gte = new Date(startDate);
      if (endDate) dateFilter.sale_date.$lte = new Date(endDate);
    }

    // Top customers by spent
    const topCustomers = await Sale.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$customer_id",
          totalSpent: { $sum: "$total_sales" },
          totalOrders: { $sum: 1 },
          lastOrder: { $max: "$sale_date" }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "customers",
          localField: "_id",
          foreignField: "_id",
          as: "customer"
        }
      },
      { $unwind: "$customer" }
    ]);

    // Customer acquisition trend
    const acquisitionTrend = await Customer.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Customer type distribution
    const customerTypeDistribution = await Customer.aggregate([
      {
        $group: {
          _id: "$customer_type",
          count: { $sum: 1 }
        }
      }
    ]);

    // Repeat customer percentage
    const totalCustomers = await Customer.countDocuments();
    const repeatOrders = await Sale.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$customer_id",
          orderCount: { $sum: 1 }
        }
      },
      {
        $match: {
          orderCount: { $gt: 1 }
        }
      }
    ]);

    res.json({
      topCustomers,
      acquisitionTrend,
      customerTypeDistribution,
      repeatCustomers: repeatOrders.length,
      totalCustomers,
      repeatCustomerPercentage: totalCustomers > 0 ? ((repeatOrders.length / totalCustomers) * 100).toFixed(2) : 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCustomer,
  getAllCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerAnalytics
};
