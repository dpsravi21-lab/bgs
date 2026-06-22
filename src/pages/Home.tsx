import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Gift, Sparkles, Clock, CheckCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'motion/react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  images: string[];
  description: string;
  category: { name: string };
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore(state => state.addItem);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        // Just take the first 4 for featured
        setFeaturedProducts(data.slice(0, 4));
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

  const categories = [
    { name: 'Beauty & Cosmetics', icon: Sparkles, path: '/category/beauty', img: 'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?w=400&q=80' },
    { name: 'Jewelry', icon: Sparkles, path: '/category/jewelry', img: 'https://images.unsplash.com/photo-1605100804763-247f661c9e94?w=400&q=80' },
    { name: 'Perfumes', icon: Sparkles, path: '/category/perfumes', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80' },
    { name: 'Gifts', icon: Gift, path: '/category/gifts', img: 'https://images.unsplash.com/photo-1549465220-1a8b923832d2?w=400&q=80' },
    { name: 'Bags', icon: ShoppingBag, path: '/category/bags', img: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?w=400&q=80' },
    { name: 'Clocks', icon: Clock, path: '/category/clocks', img: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full bg-slate-900 text-white overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000')] bg-cover bg-center" />
        <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 border-yellow-500/50 mb-6 px-4 py-1.5 flex items-center gap-2 text-sm backdrop-blur-md">
              <Sparkles className="w-4 h-4" />
              Premium Quality, Local Charm
            </Badge>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight"
          >
            Everything You Need, <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-600">
              Just Around The Corner.
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 max-w-2xl text-lg sm:text-xl text-slate-300 mb-10 font-light"
          >
            Welcome to Bilal General Store. Sahiwal's finest selection of beauty products, exquisite jewelry, alluring fragrances, and perfect gifts.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex gap-4"
          >
            <Button size="lg" className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 hover:from-yellow-400 hover:to-yellow-500 font-bold px-8 shadow-lg shadow-yellow-500/20 border-0" render={<Link to="/products" />}>
              Shop Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 backdrop-blur-sm" render={<Link to="/gifts" />}>
              Gift Boxes
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight"
            >
              Shop by Category
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-4 text-slate-600 dark:text-slate-400 text-lg"
            >
              Discover our wide range of products across various departments.
            </motion.p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={category.path} className="group block h-full">
                  <Card className="h-full border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-white dark:bg-slate-950 rounded-2xl">
                    <div className="aspect-[4/5] relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img src={category.img} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out opacity-90 dark:opacity-75" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-5">
                        <span className="text-white font-semibold text-lg flex items-center gap-2 group-hover:text-yellow-400 transition-colors">
                          {category.name}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <motion.h2 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight"
              >
                Featured Products
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="mt-3 text-slate-600 dark:text-slate-400 text-lg"
              >
                Handpicked items just for you.
              </motion.p>
            </div>
            <Button variant="ghost" className="text-yellow-600 dark:text-yellow-500 hover:text-yellow-700 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 font-medium" render={<Link to="/products" />}>
              View All Collection <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1,2,3,4].map(i => (
                <div key={i} className="animate-pulse bg-slate-100 dark:bg-slate-800 aspect-[4/5] rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden group flex flex-col border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl h-full dark:bg-slate-900">
                    <Link to={`/product/${product.id}`} className="aspect-square relative bg-slate-50 dark:bg-slate-800/50 overflow-hidden p-4 block">
                      <img 
                        src={product.images[0] || 'https://via.placeholder.com/400'} 
                        alt={product.name}
                        className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
                      />
                      <Badge className="absolute top-6 left-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-slate-900 dark:text-white hover:bg-white dark:hover:bg-slate-900 border-0 shadow-sm font-medium">
                        {product.category?.name || 'Item'}
                      </Badge>
                    </Link>
                    <CardContent className="p-6 flex-1 flex flex-col pt-4">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-semibold text-lg text-slate-900 dark:text-white line-clamp-2 leading-tight group-hover:text-yellow-600 dark:group-hover:text-yellow-500 transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                      </div>
                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <span className="font-bold text-xl text-slate-900 dark:text-white">Rs. {product.price}</span>
                        <Button 
                          size="icon" 
                          className="bg-slate-900 dark:bg-white hover:bg-yellow-500 dark:hover:bg-yellow-500 text-white dark:text-slate-900 hover:text-slate-900 rounded-full transition-colors shadow-md"
                          onClick={(e) => {
                            e.preventDefault();
                            handleAddToCart(product);
                          }}
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-slate-900 text-white py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1605100804763-247f661c9e94?q=80&w=2000')] bg-cover bg-center" />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-16 tracking-tight"
          >
            Why Shop With <span className="text-yellow-500">Us?</span>
          </motion.h2>
          <div className="grid sm:grid-cols-3 gap-12 text-center px-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center bg-white/5 p-8 rounded-3xl backdrop-blur-sm border border-white/10"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-yellow-500/20 transform -rotate-6">
                <CheckCircle className="w-8 h-8 text-slate-900" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Quality Assured</h3>
              <p className="text-slate-400 leading-relaxed text-sm">100% genuine products selected carefully from trusted distributors and brands.</p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center bg-white/5 p-8 rounded-3xl backdrop-blur-sm border border-white/10"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-yellow-500/20 transform rotate-3">
                <ShoppingBag className="w-8 h-8 text-slate-900" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Local Delivery</h3>
              <p className="text-slate-400 leading-relaxed text-sm">Fast and reliable same-day or next-day delivery within Sahiwal and nearby areas.</p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center bg-white/5 p-8 rounded-3xl backdrop-blur-sm border border-white/10"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-yellow-500/20 transform -rotate-3">
                <Gift className="w-8 h-8 text-slate-900" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Gift Wrapping</h3>
              <p className="text-slate-400 leading-relaxed text-sm">Beautiful custom gift wrapping services to make your presents truly special.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-16 px-4 sm:px-6 lg:px-8 mt-auto border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">BGS</span>
              <span className="font-semibold text-white tracking-wide">Bilal General Store</span>
            </Link>
            <p className="mb-6 max-w-sm leading-relaxed text-sm">
              Your one-stop shop for beauty, jewelry, perfumes, and gifts. Providing quality products to our community since establishment.
            </p>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 w-fit">
              <p className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-yellow-500 text-lg">📍</span> 
                <span>Near Imam Bargah, Street 5,<br/>Kot Khadam Ali Shah,<br/>Sahiwal, Punjab, Pakistan</span>
              </p>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/products" className="hover:text-yellow-500 transition-colors">All Products</Link></li>
              <li><Link to="/gifts" className="hover:text-yellow-500 transition-colors">Gift Box Builder</Link></li>
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">About Us</Link></li>
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide">Customer Service</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">Track Order</Link></li>
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">Returns & Exchanges</Link></li>
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">Shipping Info</Link></li>
              <li><Link to="/" className="hover:text-yellow-500 transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-16 pt-8 text-sm text-center flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Bilal General Store. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
