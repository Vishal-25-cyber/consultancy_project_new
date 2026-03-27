const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    const regions = await Sale.distinct('region');
    console.log('Unique regions:', regions);
    
    const vehicles = await Sale.distinct('vehicle_type');
    console.log('\nUnique vehicles:', vehicles);
    
    const products = await Sale.find().select('product_name').limit(5);
    console.log('\nSample product names:');
    products.forEach(p => console.log(`  "${p.product_name}"`));
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
