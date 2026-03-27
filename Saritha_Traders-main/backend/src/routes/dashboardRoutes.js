const express = require("express");
const { getDashboardSummary } = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/public", getDashboardSummary); // Public for testing
router.get("/", protect, authorize("admin"), getDashboardSummary);

module.exports = router;
