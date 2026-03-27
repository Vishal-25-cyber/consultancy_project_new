const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');
const { buildMatchStage } = require('./src/utils/saleFilters');

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    const query = {
      startDate: '2026-03-16',
      endDate: '2026-03-20',
      product: 'bale tape',
      region: 'bangalore',
      vehicle: 'van',
      payment: 'cash'
    };
    
    const match = buildMatchStage(query);
    console.log('Match stage:', JSON.stringify(match, null, 2));
    
    const salesCount = await Sale.countDocuments(match);
    console.log(`\nSales matching filters: ${salesCount}`);
    
    if (salesCount > 0) {
      const salesTrend = await Sale.aggregate([
        { $match: match },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$sale_date' } }, totalSales: { $sum: '$total_sales' } } },
        { $sort: { _id: 1 } }
      ]);
      console.log('Sales trend:', salesTrend);
    }
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
