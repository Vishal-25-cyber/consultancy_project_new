const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

const PAYMENT_METHODS = ['cash', 'check', 'credit', 'online'];

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    console.log('Updating payment methods...');
    const result = await Sale.updateMany(
      { payment_method: null },
      { $set: { payment_method: PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)] } }
    );
    console.log(`Updated ${result.modifiedCount} sales with random payment methods`);
    
    // Verify
    const payments = await Sale.aggregate([
      { $group: { _id: '$payment_method', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    console.log('\n=== Updated Payment Methods ===');
    payments.forEach(p => console.log(`${p._id}: ${p.count} sales`));
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
