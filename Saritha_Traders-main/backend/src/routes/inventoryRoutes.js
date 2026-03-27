const express = require("express");
const { getInventory, getReorderAlerts, updateProductStock } = require("../controllers/inventoryController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("admin", "manager"), getInventory);
router.get("/alerts", protect, authorize("admin", "manager"), getReorderAlerts);
router.put("/:productId/stock", protect, authorize("admin", "manager"), updateProductStock);

module.exports = router;
