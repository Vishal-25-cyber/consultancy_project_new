import { useEffect, useState } from "react";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/products");
      
      // Get unique products and use first occurrence for image consistency
      const uniqueProducts = [];
      const seenProducts = new Set();
      
      data.data?.forEach(item => {
        if (!seenProducts.has(item.product_name)) {
          seenProducts.add(item.product_name);
          uniqueProducts.push({
            name: item.product_name,
            price: item.unit_price,
            category: item.category,
            image: getProductImage(item.product_name, item.category)
          });
        }
      });
      
      console.log("Unique products:", uniqueProducts);
      
      // Take first 12 products for display
      setProducts(uniqueProducts.slice(0, 12));
    } catch (err) {
      console.error("Products API error:", err);
      setError(err.response?.data?.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (productName, category) => {
    const name = productName.toLowerCase();
    const cat = category.toLowerCase();
    
    // Product-specific images
    if (name.includes('bale tape')) return 'https://images.unsplash.com/photo-1608889335516-52d47e60f5f5?w=400&h=300&fit=crop';
    if (name.includes('brown paper')) return 'https://images.unsplash.com/photo-1611521651162-c0d5e0f2c5c1?w=400&h=300&fit=crop';
    if (name.includes('brown tape')) return 'https://images.unsplash.com/photo-1577267098271-99a2cdcecc54?w=400&h=300&fit=crop';
    if (name.includes('cardboard box')) return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=300&fit=crop';
    if (name.includes('carry cover')) return 'https://images.unsplash.com/photo-1595777712802-bed7fb6f5f0b?w=400&h=300&fit=crop';
    if (name.includes('clip')) return 'https://images.unsplash.com/photo-1631937459241-1c280d0eb86c?w=400&h=300&fit=crop';
    if (name.includes('hm plastic') || name.includes('ld plastic')) return 'https://images.unsplash.com/photo-1574482620811-1aa16ffe3c82?w=400&h=300&fit=crop';
    if (name.includes('hp cover')) return 'https://images.unsplash.com/photo-1595777712802-bed7fb6f5f0b?w=400&h=300&fit=crop';
    if (name.includes('market ink')) return 'https://images.unsplash.com/photo-1585826916743-53bb20e1d0cf?w=400&h=300&fit=crop';
    if (name.includes('touch film')) return 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=400&h=300&fit=crop';
    if (name.includes('woven fabric')) return 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=300&fit=crop';
    
    // Category-based fallback images
    if (cat.includes('box')) return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=300&fit=crop';
    if (cat.includes('fabric')) return 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=300&fit=crop';
    if (cat.includes('paper')) return 'https://images.unsplash.com/photo-1611521651162-c0d5e0f2c5c1?w=400&h=300&fit=crop';
    if (cat.includes('plastic')) return 'https://images.unsplash.com/photo-1574482620811-1aa16ffe3c82?w=400&h=300&fit=crop';
    if (cat.includes('cover')) return 'https://images.unsplash.com/photo-1595777712802-bed7fb6f5f0b?w=400&h=300&fit=crop';
    
    // Default product image
    return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=300&fit=crop';
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Products</h2>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          Showing {products.length} products
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading products..." />}
      
      {!loading && error && (
        <div className="space-y-3">
          <EmptyState title={error} subtitle="Please try again later." />
          <button
            type="button"
            onClick={loadProducts}
            className="rounded bg-slate-800 px-4 py-2 text-sm text-white dark:bg-slate-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:scale-105 dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700 dark:hover:ring-emerald-600"
            >
              {/* Product Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Category Badge */}
                <div className="absolute top-4 left-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-emerald-600 dark:to-teal-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
                  {product.category}
                </div>
              </div>

              {/* Product Details */}
              <div className="space-y-3 p-4">
                {/* Product Name */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-200">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide font-medium">
                    {product.category}
                  </p>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Price</p>
                    <p className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  
                  <button className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-emerald-600 dark:to-teal-600 p-2.5 text-white shadow-md transition-all duration-200 hover:shadow-lg hover:scale-110 active:scale-95">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.403 2.31L7 13z" />
                    </svg>
                  </button>
                </div>
              </div>


            </div>
          ))}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState 
          title="No products found" 
          subtitle="Check back later for new products." 
        />
      )}
    </div>
  );
};

export default ProductsPage;
