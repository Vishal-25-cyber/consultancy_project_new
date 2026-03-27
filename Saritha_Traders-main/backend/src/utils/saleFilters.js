const normalizeFilterValue = (value) => {
  if (typeof value !== "string") return value;
  return value.trim();
};

const ORDER_STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

const buildMatchStage = (query) => {
  const {
    startDate,
    endDate,
    category,
    product,
    region,
    sale_type,
    vehicle,
    payment,
    customer_type,
    delivery_status,
    status
  } = query;
  const match = {};

  if (startDate || endDate) {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (startDate && Number.isNaN(start?.getTime())) {
      throw new Error("Invalid startDate");
    }
    if (endDate && Number.isNaN(end?.getTime())) {
      throw new Error("Invalid endDate");
    }
    if (start && end && start > end) {
      throw new Error("startDate cannot be greater than endDate");
    }
    match.sale_date = {};
    if (start) match.sale_date.$gte = start;
    if (end) match.sale_date.$lte = end;
  }
  if (category) match.category = { $regex: normalizeFilterValue(category), $options: "i" };
  if (product) match.product_name = { $regex: normalizeFilterValue(product), $options: "i" };
  if (region) match.region = { $regex: normalizeFilterValue(region), $options: "i" };
  if (sale_type) match.sale_type = { $regex: normalizeFilterValue(sale_type), $options: "i" };
  if (vehicle) match.vehicle_type = { $regex: normalizeFilterValue(vehicle), $options: "i" };
  if (payment) match.payment_method = { $regex: normalizeFilterValue(payment), $options: "i" };
  if (customer_type) match.customer_type = { $regex: normalizeFilterValue(customer_type), $options: "i" };
  if (delivery_status) match.delivery_status = { $regex: normalizeFilterValue(delivery_status), $options: "i" };
  if (status && ORDER_STATUSES.includes(status)) match.status = status;

  return match;
};

module.exports = { buildMatchStage, normalizeFilterValue, ORDER_STATUSES };
