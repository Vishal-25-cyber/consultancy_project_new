const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    const sales = await Sale.find().select('sale_date product_name region vehicle_type payment_method').limit(5);
    console.log('\n=== Sample sales ===');
    sales.forEach(s => {
      console.log(`Date: ${s.sale_date}, Product: ${s.product_name}, Region: ${s.region}, Vehicle: ${s.vehicle_type}, Payment: ${s.payment_method}`);
    });
    
    const dateRange = await Sale.aggregate([
      { $group: { _id: null, minDate: { $min: '$sale_date' }, maxDate: { $max: '$sale_date' } } }
    ]);
    console.log('\n=== Date Range ===');
    console.log(`Min: ${dateRange[0]?.minDate}, Max: ${dateRange[0]?.maxDate}`);
    
    const products = await Sale.distinct('product_name');
    console.log('\n=== Sample Products ===');
    console.log(products.slice(0, 10).join(', '));
    
    // Count sales by region
    const regions = await Sale.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    console.log('\n=== Top Regions ===');
    regions.slice(0, 5).forEach(r => console.log(`${r._id}: ${r.count} sales`));
    
    // Count sales by payment method
    const payments = await Sale.aggregate([
      { $group: { _id: '$payment_method', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    console.log('\n=== Payment Methods ===');
    payments.forEach(p => console.log(`${p._id}: ${p.count} sales`));
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
