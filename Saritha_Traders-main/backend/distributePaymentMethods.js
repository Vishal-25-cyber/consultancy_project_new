const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

const PAYMENT_METHODS = ['cash', 'check', 'credit', 'online'];

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    console.log('Distributing payment methods evenly...');
    
    // Get all sales
    const sales = await Sale.find().select('_id').limit(50000);
    console.log(`Found ${sales.length} sales to update`);
    
    // Update in batches with different payment methods
    let i = 0;
    for (const sale of sales) {
      const paymentMethod = PAYMENT_METHODS[i % PAYMENT_METHODS.length];
      await Sale.updateOne({ _id: sale._id }, { payment_method: paymentMethod });
      i++;
    }
    
    console.log('Update complete!');
    
    // Verify
    const payments = await Sale.aggregate([
      { $group: { _id: '$payment_method', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    console.log('\n=== Payment Methods Distribution ===');
    payments.forEach(p => console.log(`${p._id}: ${p.count} sales`));
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
