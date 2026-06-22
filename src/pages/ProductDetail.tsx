import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, ChevronLeft, User, Package, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useReviewStore } from '../store/useReviewStore';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  images: string[];
  description: string;
  category?: { name: string };
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  
  // Review System State
  const { reviews, addReview } = useReviewStore();
  const productReviews = reviews.filter(r => r.productId === id);
  const user = useAuthStore(state => state.user);
  
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const addItem = useCartStore(state => state.addItem);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load product", err);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    if (user?.role === 'ADMIN') {
      toast.error('Admin accounts cannot place orders.');
      return;
    }
    
    addItem(product, quantity);
    toast.success(`${quantity}x ${product.name} added to cart`);
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  const handleIncreaseQuantity = () => {
    setQuantity(q => q + 1);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Please write a comment for your review.');
      return;
    }
    
    setIsSubmittingReview(true);
    
    setTimeout(() => {
      addReview({
        id: `rev-${Date.now()}`,
        productId: id!,
        userName: user?.name || 'Guest User',
        rating: newRating,
        comment: newComment,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      });
      
      setNewComment('');
      setNewRating(5);
      setIsSubmittingReview(false);
      toast.success('Your review has been submitted!');
    }, 600);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-yellow-200 border-t-yellow-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Product Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Button render={<Link to="/products" />} className="bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200">Return to Catalog</Button>
      </div>
    );
  }

  const averageRating = productReviews.length > 0 
    ? productReviews.reduce((acc, curr) => acc + curr.rating, 0) / productReviews.length 
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/products" className="inline-flex items-center text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-8 transition-colors">
        <ChevronLeft className="w-4 h-4 mr-1" /> Back to all products
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Product Image */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-8 flex items-center justify-center border border-slate-100 dark:border-slate-800"
        >
          <img 
            src={product.images[0] || 'https://via.placeholder.com/600'} 
            alt={product.name} 
            className="w-full max-w-md object-cover rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-white/5"
          />
        </motion.div>

        {/* Product Details */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center"
        >
          <Badge className="w-max bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 border-0 mb-4 px-3 py-1 text-sm font-bold">
            {product.category?.name || 'General'}
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight mb-4 tracking-tight">
            {product.name}
          </h1>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex text-yellow-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-5 h-5 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
              ))}
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {productReviews.length} {productReviews.length === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>
          
          <p className="text-4xl font-black text-slate-900 dark:text-white mb-8 bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Rs. {product.price}
          </p>

          <p className="text-slate-600 dark:text-slate-400 text-lg mb-8 leading-relaxed">
            Premium quality {product.name.toLowerCase()} sourced specifically for our customers. Enjoy durable build quality and long-lasting value with every purchase from Bilal General Store.
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <Package className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">In Stock</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{product.stock} units available</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <ShieldCheck className="w-6 h-6 text-green-600" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Warranty</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">7-day return policy</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center justify-between border-2 border-slate-200 dark:border-slate-700 rounded-xl h-14 px-4 w-full sm:w-40 font-bold">
              <button onClick={handleDecreaseQuantity} className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors p-2 text-xl">−</button>
              <span className="text-slate-900 dark:text-white select-none mx-4">{quantity}</span>
              <button onClick={handleIncreaseQuantity} className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors p-2 text-xl">+</button>
            </div>
            <Button 
              onClick={handleAddToCart}
              className="flex-1 bg-slate-900 dark:bg-white hover:bg-yellow-500 dark:hover:bg-yellow-500 hover:text-slate-900 text-white dark:text-slate-900 h-14 rounded-xl text-lg font-bold transition-colors shadow-lg shadow-slate-900/10 dark:shadow-white/5"
            >
              <ShoppingCart className="w-6 h-6 mr-3" /> Add to Cart
            </Button>
          </div>
        </motion.div>
      </div>

      <Separator className="my-16 dark:bg-slate-800" />

      {/* Reviews Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-10 tracking-tight text-center">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 bg-slate-50 dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 h-max sticky top-24">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Write a Review</h3>
            <form onSubmit={submitReview} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Rate this product</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star className={`w-8 h-8 ${star <= newRating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 dark:text-slate-700 hover:text-yellow-200 dark:hover:text-yellow-600'}`} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Your Comment</label>
                <textarea 
                  placeholder="What did you like or dislike about this product?" 
                  className="w-full p-4 resize-none h-32 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 dark:text-white"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
              </div>
              
              <Button 
                type="submit" 
                disabled={isSubmittingReview}
                className="w-full bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 h-12 rounded-xl font-bold shadow-md shadow-slate-900/10 dark:shadow-white/5"
              >
                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
              </Button>
              
              {!user && (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-4">
                  You are submitting as a guest. <Link to="/login" className="text-slate-900 dark:text-white font-bold hover:underline">Log in</Link> to tie this review to your account.
                </p>
              )}
            </form>
          </div>

          <div className="md:col-span-7 space-y-6">
            <AnimatePresence>
              {productReviews.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-20 px-8 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800"
                >
                  <Star className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No reviews yet</h4>
                  <p className="text-slate-500 dark:text-slate-400">Be the first to review this product and help others make a decision.</p>
                </motion.div>
              ) : (
                productReviews.map((review, idx) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className="border-0 shadow-sm ring-1 ring-slate-100 dark:ring-slate-800 rounded-2xl bg-white dark:bg-slate-900">
                      <CardContent className="p-6">
                        <div className="flex flex-wrap justify-between items-start mb-4 gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400">
                              <User className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white leading-tight">{review.userName}</p>
                              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{review.date}</p>
                            </div>
                          </div>
                          <div className="flex text-yellow-400">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-800'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.comment}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
