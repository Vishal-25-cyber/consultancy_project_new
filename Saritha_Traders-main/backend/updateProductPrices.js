const mongoose = require('mongoose');
const Product = require('./src/models/Product');

// Realistic Indian rupee pricing for each product type
const PRODUCT_PRICES = {
  'HP Cover': { unitPrice: 450, unitCost: 300 },
  'Brown Paper': { unitPrice: 85, unitCost: 55 },
  'Cardboard Box': { unitPrice: 120, unitCost: 75 },
  'Clip': { unitPrice: 25, unitCost: 15 },
  'LD Plastic': { unitPrice: 180, unitCost: 110 },
  'HM Plastic': { unitPrice: 210, unitCost: 130 },
  'Market Ink': { unitPrice: 380, unitCost: 240 },
  'Woven Fabric': { unitPrice: 320, unitCost: 200 },
  'Carry Cover': { unitPrice: 150, unitCost: 95 },
  'Bale Tape': { unitPrice: 95, unitCost: 60 },
  'Touch Film': { unitPrice: 270, unitCost: 170 },
  'Brown Tape': { unitPrice: 110, unitCost: 70 }
};

mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB').then(async () => {
  try {
    console.log('Updating product prices...\n');
    
    for (const [productName, prices] of Object.entries(PRODUCT_PRICES)) {
      const result = await Product.updateMany(
        { name: { $regex: new RegExp(`^${productName}$`, 'i') } },
        {
          unitPrice: prices.unitPrice,
          unitCost: prices.unitCost
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✓ ${productName}`);
        console.log(`  Unit Price: ₹${prices.unitPrice} | Unit Cost: ₹${prices.unitCost}`);
        console.log(`  Updated ${result.modifiedCount} record(s)\n`);
      }
    }

    // Show final product list
    console.log('\n=== Final Product Prices ===\n');
    const products = await Product.find().sort({ name: 1 });
    products.forEach((p) => {
      console.log(`${p.name}`);
      console.log(`  Price: ₹${p.unitPrice} | Cost: ₹${p.unitCost} | Stock: ${p.stock}\n`);
    });

    console.log('✅ Product prices updated successfully!');
    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
    mongoose.connection.close();
  }
}).catch(e => console.error('Connection Error:', e.message));
