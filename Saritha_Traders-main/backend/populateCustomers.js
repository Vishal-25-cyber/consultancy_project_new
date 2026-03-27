const mongoose = require('mongoose');
const Sale = require('./src/models/Sale');

const CUSTOMERS = [
  'Rajesh Kumar', 'Priya Singh', 'Amit Patel', 'Neha Sharma', 'Arjun Verma',
  'Sneha Gupta', 'Vikram Reddy', 'Divya Nair', 'Sanjay Rao', 'Pooja Malik',
  'Rohit Malhotra', 'Anjali Desai', 'Harish Iyer', 'Nisha Chopra', 'Aditya Bhat',
  'Kavya Menon', 'Rahul Tiwari', 'Deepika Sinha', 'Nikhil Joshi', 'Shreya Kapoor'
];

const populateCustomers = async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB');
  
  const sales = await Sale.find().select('_id').lean();
  let updated = 0;
  
  for (let i = 0; i < sales.length; i++) {
    const customerIndex = i % CUSTOMERS.length;
    await Sale.updateOne(
      { _id: sales[i]._id },
      { customer_name: CUSTOMERS[customerIndex] }
    );
    updated++;
    
    if (updated % 1000 === 0) {
      console.log(`Updated ${updated} records...`);
    }
  }
  
  console.log('✅ Customer names populated successfully!');
  console.log('Total sales updated:', updated);
  console.log('Unique customers:', CUSTOMERS.length);
  console.log('\nCustomers added:');
  CUSTOMERS.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));
  
  mongoose.connection.close();
};

populateCustomers().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
