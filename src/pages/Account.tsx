import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '../store/useAuthStore';
import { useAdminStore } from '../store/useAdminStore';
import { motion } from 'motion/react';
import { UserCircle, LogOut, Package, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Account() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { orders } = useAdminStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Filter orders by the current user's email or name
  // Note: For demo purposes, if userEmail isn't set, we might also match by name.
  const userOrders = orders.filter(
    (order) => order.userEmail === user.email || order.customer.includes(user.name)
  );

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'Processing':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'Cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-700';
      case 'Processing':
        return 'bg-yellow-100 text-yellow-700';
      case 'Cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-blue-100 text-blue-700';
    }
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 tracking-tight">My Account</h1>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 text-slate-400 dark:text-slate-500">
                <UserCircle className="w-16 h-16" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-6">{user.email}</p>
              
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="w-full text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-300 rounded-xl"
              >
                <LogOut className="w-4 h-4 mr-2" /> Sign out
              </Button>
            </div>
          </div>
          
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
                <Package className="w-5 h-5 mr-2 text-yellow-500" /> Order History
              </h3>
              
              {userOrders.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <Package className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No orders found.</p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Looks like you haven't made your first order yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userOrders.map((order) => (
                    <motion.div 
                      key={order.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-900 dark:text-white">{order.id}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{order.date}</p>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-slate-900 dark:text-white">{order.amount}</span>
                          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold leading-none ${getStatusStyle(order.status)}`}>
                            {getStatusIcon(order.status)}
                            {order.status}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
