const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

const generateOrderId = async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB');
  
  const sales = await Sale.find({ order_id: { $in: [null, '', undefined] } }).lean();
  const allSales = await Sale.find().lean();
  
  console.log(`Found ${allSales.length} total sales`);
  console.log(`Found ${sales.length} sales without order IDs`);
  
  let updated = 0;
  
  // If no sales have order IDs, generate for all
  if (sales.length === 0 && allSales.length > 0) {
    for (let i = 0; i < allSales.length; i++) {
      const orderId = `ORD-${String(i + 1).padStart(6, '0')}`;
      await Sale.updateOne(
        { _id: allSales[i]._id },
        { order_id: orderId }
      );
      updated++;
      
      if (updated % 5000 === 0) {
        console.log(`Generated ${updated} order IDs...`);
      }
    }
  } else {
    // Generate for missing ones
    for (let i = 0; i < sales.length; i++) {
      const orderId = `ORD-${Date.now()}-${i}`;
      await Sale.updateOne(
        { _id: sales[i]._id },
        { order_id: orderId }
      );
      updated++;
    }
  }
  
  console.log('✅ Order IDs generated successfully!');
  console.log('Total order IDs created:', updated);
  
  mongoose.connection.close();
};

generateOrderId().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
