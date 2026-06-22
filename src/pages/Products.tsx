import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';
import { Search, SlidersHorizontal, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'motion/react';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  images: string[];
  description: string;
  category: { name: string };
  isFeatured?: boolean;
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const addItem = useCartStore(state => state.addItem);
  const user = useAuthStore(state => state.user);

  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleAddToCart = (product: Product) => {
    if (user?.role === 'ADMIN') {
      toast.error('Admin accounts cannot place orders.');
      return;
    }
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const loadMore = () => {
    setVisibleCount(prev => prev + 24);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Our Collection</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Browse our complete range of premium products.</p>
        </div>
        <div className="flex w-full md:w-auto gap-4">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 bg-slate-50 dark:bg-slate-950 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-yellow-500 rounded-xl"
            />
          </div>
          <Button variant="outline" className="h-12 px-6 rounded-xl border-slate-200 dark:border-slate-700 dark:text-white">
            <SlidersHorizontal className="h-5 w-5 mr-2" /> Filters
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="animate-pulse bg-slate-100 dark:bg-slate-800 aspect-[4/5] rounded-2xl"></div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
          <Search className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">No products found</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Try adjusting your search terms.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {visibleProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (index % 24) * 0.05, duration: 0.5 }}
                whileHover={{ y: -5 }}
              >
                <Card className="overflow-hidden group flex flex-col border-0 shadow-sm hover:shadow-2xl transition-all duration-300 rounded-2xl bg-white dark:bg-slate-900 h-full ring-1 ring-slate-100 dark:ring-slate-800">
                  <Link to={`/product/${product.id}`} className="aspect-square relative bg-slate-50 dark:bg-slate-800/50 overflow-hidden p-4 block">
                    <img 
                      src={product.images[0] || 'https://via.placeholder.com/400'} 
                      alt={product.name}
                      className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-700 select-none"
                    />
                    <Badge className="absolute top-6 left-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white border-0 shadow-sm font-semibold pointer-events-none">
                      {product.category?.name || 'Item'}
                    </Badge>
                  </Link>
                  <CardContent className="p-6 flex-1 flex flex-col pt-4">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-semibold text-xl text-slate-900 dark:text-white line-clamp-2 leading-tight group-hover:text-yellow-600 dark:group-hover:text-yellow-500 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6 tracking-tight">Rs. {product.price}</p>
                    <Button 
                      className="mt-auto w-full bg-slate-900 dark:bg-white hover:bg-yellow-500 dark:hover:bg-yellow-500 text-white dark:text-slate-900 hover:text-slate-900 rounded-xl text-md font-semibold transition-colors h-12 shadow-md"
                      onClick={(e) => {
                        e.preventDefault();
                        handleAddToCart(product);
                      }}
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          
          {visibleCount < filteredProducts.length && (
            <div className="mt-16 flex justify-center">
              <Button 
                variant="outline" 
                size="lg" 
                className="rounded-full px-12 h-14 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 hover:text-yellow-700 dark:hover:text-yellow-500 hover:border-yellow-200 dark:hover:border-yellow-900"
                onClick={loadMore}
              >
                Load More Products
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
