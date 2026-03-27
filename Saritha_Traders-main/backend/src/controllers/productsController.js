const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    // Fetch all products from MongoDB
    const products = await Product.find().select('name category unitPrice unitCost stock').sort({ name: 1 });
    
    // Transform to match frontend expectations
    const transformedProducts = products.map(product => ({
      product_name: product.name,
      category: product.category,
      unit_price: product.unitPrice,
      unitCost: product.unitCost,
      stock: product.stock,
      _id: product._id
    }));

    res.json({
      message: 'Products fetched successfully',
      count: transformedProducts.length,
      data: transformedProducts
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

module.exports = { getProducts };
