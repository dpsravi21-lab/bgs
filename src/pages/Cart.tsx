import { Link, Navigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { motion, AnimatePresence } from 'motion/react';

export default function Cart() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore();
  const user = useAuthStore(state => state.user);
  const subtotal = getTotal();
  const deliveryFee = subtotal > 0 ? 150 : 0; // Flat local delivery fee for Sahiwal
  const totalAmount = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="max-w-4xl mx-auto px-4 py-32 text-center"
      >
        <div className="bg-slate-100 dark:bg-slate-900 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <ShoppingBag className="w-16 h-16 text-slate-300 dark:text-slate-700" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">Your cart is empty</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-10 max-w-md mx-auto text-lg">Looks like you haven't added anything to your cart yet. Browse our collections and discover premium products.</p>
        <Button render={<Link to="/products" />} className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold px-10 h-14 rounded-xl text-lg shadow-lg shadow-yellow-500/20" size="lg">
          Start Shopping
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl font-bold text-slate-900 dark:text-white mb-10 tracking-tight"
      >
        Shopping Cart
      </motion.h1>
      
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-0 shadow-sm rounded-3xl overflow-hidden ring-1 ring-slate-100 dark:ring-slate-800">
              <CardContent className="p-0">
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.li 
                        key={item.id} 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 md:gap-8 bg-white hover:bg-slate-50/50 transition-colors"
                      >
                        <div className="w-28 h-28 sm:w-36 sm:h-36 flex-shrink-0 bg-slate-50 dark:bg-slate-800 rounded-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5 p-2">
                          <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover rounded-xl" />
                        </div>
                        
                        <div className="flex-1 flex flex-col w-full">
                          <div className="flex justify-between items-start mb-2 gap-4">
                            <h3 className="font-semibold text-xl text-slate-900 dark:text-white line-clamp-2">{item.name}</h3>
                            <p className="font-bold text-xl text-slate-900 dark:text-white whitespace-nowrap">Rs. {item.price}</p>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 bg-slate-100 dark:bg-slate-800 w-fit px-3 py-1 rounded-full font-medium">Category Item</p>
                          
                          <div className="flex items-center justify-between mt-auto">
                            <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm h-12 p-1">
                              <button 
                                className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors disabled:opacity-50"
                                onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-12 text-center font-semibold text-slate-900 dark:text-white select-none text-lg">{item.quantity}</span>
                              <button 
                                className="w-10 h-full flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            
                            <Button 
                              variant="ghost" 
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50 h-12 px-4 rounded-xl"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="w-5 h-5 md:mr-2" /> 
                              <span className="hidden md:inline">Remove</span>
                            </Button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="lg:col-span-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-0 shadow-sm rounded-3xl sticky top-24 ring-1 ring-slate-100 dark:ring-slate-800 bg-white dark:bg-slate-900">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 tracking-tight">Order Summary</h2>
                
                <div className="space-y-4 text-slate-600 dark:text-slate-400 text-lg">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900 dark:text-white">Rs. {subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Local Delivery</span>
                    <span className="font-semibold text-slate-900 dark:text-white">Rs. {deliveryFee}</span>
                  </div>
                </div>
                
                <Separator className="my-8 dark:bg-slate-800" />
                
                <div className="flex justify-between items-center mb-10">
                  <span className="font-bold text-xl text-slate-900 dark:text-white">Total</span>
                  <span className="font-extrabold text-3xl text-slate-900 dark:text-white">Rs. {totalAmount}</span>
                </div>
                
                {user?.role === 'ADMIN' ? (
                  <Button 
                    className="w-full bg-slate-900 dark:bg-slate-800 text-white h-14 rounded-xl text-lg opacity-50 cursor-not-allowed"
                    onClick={() => toast.error('Admin accounts cannot checkout.')}
                  >
                    Proceed to Checkout <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                ) : (
                  <Button className="w-full bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 h-14 rounded-xl text-lg shadow-xl shadow-slate-900/10 dark:shadow-white/5" render={<Link to="/checkout" />}>
                    Proceed to Checkout <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                )}
                
                <p className="text-center text-sm text-slate-500 dark:text-slate-500 mt-6 leading-relaxed flex items-center justify-center gap-2">
                  <span>Taxes are included.</span>
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
