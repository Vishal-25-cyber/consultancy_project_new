const express = require("express");
const {
  createCustomer,
  getAllCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerAnalytics
} = require("../controllers/customerController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All customer routes require authentication
router.use(protect);

// Analytics endpoint
router.get("/analytics/data", authorize("admin"), getCustomerAnalytics);

// Customer CRUD operations
router.post("/", authorize("admin", "staff"), createCustomer);
router.get("/", getAllCustomers); // All authenticated users can view customers
router.get("/:id", getCustomer);
router.put("/:id", authorize("admin", "staff"), updateCustomer);
router.delete("/:id", authorize("admin"), deleteCustomer);

module.exports = router;
