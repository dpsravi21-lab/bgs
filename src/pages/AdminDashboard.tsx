import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Package, Users, ShoppingBag, TrendingUp, Settings, Bell, Search, Activity, ChevronRight, LogOut, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '../store/useAuthStore';
import { useAdminStore } from '../store/useAdminStore';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [visibleAdminProductsCount, setVisibleAdminProductsCount] = useState(24);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { 
    products, customers, orders, settings,
    updateOrderStatus, toggleProductActive, updateSettings, clearData, resetDemoData 
  } = useAdminStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-slate-900 md:min-h-screen p-6 flex flex-col shadow-2xl relative z-10 hidden md:flex">
        <div className="flex items-center gap-3 mb-10 pl-2">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20">
            <span className="font-bold text-slate-900 tracking-tight">BGS</span>
          </div>
          <span className="text-xl font-bold font-sans text-white tracking-tight">Dashboard</span>
        </div>
        
        <nav className="flex flex-col gap-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 pl-2">Overview</p>
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`group flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'dashboard' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-3">
              <TrendingUp className={`w-5 h-5 transition-transform ${activeTab === 'dashboard' ? 'text-yellow-400 group-hover:scale-110' : 'group-hover:text-yellow-400'}`} /> Dashboard
            </div>
            {activeTab === 'dashboard' && <div className="w-1.5 h-1.5 rounded-full bg-yellow-400"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            className={`group flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'orders' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className={`w-5 h-5 transition-colors ${activeTab === 'orders' ? 'text-yellow-400' : 'group-hover:text-yellow-400'}`} /> Orders
            </div>
            <span className="bg-yellow-500 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">12</span>
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'products' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Package className={`w-5 h-5 transition-colors ${activeTab === 'products' ? 'text-yellow-400' : 'group-hover:text-yellow-400'}`} /> Products
          </button>
          <button 
            onClick={() => setActiveTab('customers')} 
            className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'customers' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Users className={`w-5 h-5 transition-colors ${activeTab === 'customers' ? 'text-yellow-400' : 'group-hover:text-yellow-400'}`} /> Customers
          </button>
          
          <button 
            onClick={() => setActiveTab('gifts')} 
            className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'gifts' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Package className={`w-5 h-5 transition-colors ${activeTab === 'gifts' ? 'text-yellow-400' : 'group-hover:text-yellow-400'}`} /> Gifts
          </button>
          
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-8 mb-2 pl-2">System</p>
          <button 
            onClick={() => setActiveTab('settings')} 
            className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'settings' ? 'text-white bg-white/10 shadow-inner shadow-white/5 border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Settings className={`w-5 h-5 transition-colors ${activeTab === 'settings' ? 'text-yellow-400' : 'group-hover:text-yellow-400'}`} /> Settings
          </button>
        </nav>
        
        <div className="mt-auto pt-8 border-t border-slate-800">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-yellow-500 border border-slate-700">
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{user?.name || 'Admin User'}</p>
                <p className="text-xs text-slate-500">{user?.email || 'admin@bgs.pk'}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 text-slate-900 relative h-screen overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 px-6 sm:px-10 py-5 flex justify-between items-center">
          <div className="flex items-center gap-4 hidden sm:flex">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Search orders, products..." className="pl-10 w-80 bg-slate-50 border-slate-200 rounded-full h-10 focus-visible:ring-yellow-500" />
            </div>
          </div>
          <div className="flex items-center gap-6 ml-auto">
            <button className="relative text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="md:hidden w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center font-bold text-slate-900 shadow-md">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto p-6 sm:p-10 pb-24">
          {activeTab === 'dashboard' && (
            <>
              <motion.div 
                className="mb-10"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Analytics Overview</h1>
                <p className="text-slate-500 mt-2 text-lg">Here's what's happening at Bilal General Store today.</p>
              </motion.div>

              <motion.div 
                className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {[
                  { title: "Total Revenue", value: "Rs. 1.2M", change: "+12.5%", isPositive: true, subtext: "from last month" },
                  { title: "Active Orders", value: "42", change: "+5", isPositive: true, subtext: "since yesterday" },
                  { title: "New Customers", value: "128", change: "-2.4%", isPositive: false, subtext: "from last month" },
                  { title: "Low Stock Items", value: "8", change: "Alert", isPositive: false, subtext: "Needs attention", isCritical: true },
                ].map((stat, i) => (
                  <motion.div key={i} variants={itemVariants}>
                    <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white overflow-hidden group">
                      <CardContent className="p-6">
                        <p className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">{stat.title}</p>
                        <p className={`text-4xl font-black mb-3 tracking-tight ${stat.isCritical ? 'text-yellow-600' : 'text-slate-900'}`}>{stat.value}</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${stat.isPositive ? 'bg-green-100 text-green-700' : (stat.isCritical ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700')}`}>
                            {stat.change}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">
                            {stat.subtext}
                          </span>
                        </div>
                      </CardContent>
                      <div className="h-1 w-full bg-slate-50 group-hover:bg-gradient-to-r group-hover:from-yellow-400 group-hover:to-yellow-500 transition-all duration-500 delay-100"></div>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              <div className="grid lg:grid-cols-3 gap-8">
                <motion.div 
                  className="lg:col-span-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white">
                    <CardContent className="p-8">
                      <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xl font-bold tracking-tight">Recent Orders</h2>
                        <button onClick={() => setActiveTab('orders')} className="text-sm font-semibold text-yellow-600 hover:text-yellow-700 flex items-center">
                          View All <ChevronRight className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                            <tr>
                              <th className="px-4 py-4 font-semibold rounded-tl-xl rounded-bl-xl">Order ID</th>
                              <th className="px-4 py-4 font-semibold">Customer</th>
                              <th className="px-4 py-4 font-semibold">Date</th>
                              <th className="px-4 py-4 font-semibold">Amount</th>
                              <th className="px-4 py-4 font-semibold rounded-tr-xl rounded-br-xl">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orders.slice(0, 4).map((order, i) => (
                              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-4 font-bold text-slate-900">{order.id}</td>
                                <td className="px-4 py-4 font-medium text-slate-700">{order.customer}</td>
                                <td className="px-4 py-4 text-slate-500">{order.date}</td>
                                <td className="px-4 py-4 font-bold text-slate-900">{order.amount}</td>
                                <td className="px-4 py-4">
                                  <span className={`px-3 py-1 rounded-full text-xs font-bold leading-none ${
                                    order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                    order.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' :
                                    order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                    'bg-blue-100 text-blue-700'
                                  }`}>
                                    {order.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                    <CardContent className="p-8 relative z-10">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                          <Activity className="w-5 h-5 text-yellow-400" />
                        </div>
                        <h2 className="text-xl font-bold tracking-tight">System Status</h2>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-300 font-medium">WhatsApp Sync</span>
                            <span className="text-green-400 font-bold">Online</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5">
                            <div className="bg-green-400 h-1.5 rounded-full" style={{ width: '100%' }}></div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-300 font-medium">Inventory DB</span>
                            <span className="text-green-400 font-bold">Online</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5">
                            <div className="bg-green-400 h-1.5 rounded-full" style={{ width: '100%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-300 font-medium">Storage Capacity</span>
                            <span className="text-yellow-400 font-bold">68%</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5">
                            <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: '68%' }}></div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 p-4 bg-white/5 border border-white/10 rounded-2xl">
                        <p className="text-sm text-slate-300 leading-relaxed text-center">
                          All systems are operating normally. Database backup completed 2 hours ago.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">All Orders</h1>
                <div className="flex gap-2">
                  <Input placeholder="Search orders..." className="w-64 border-slate-200" />
                  <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                    Filter
                  </button>
                </div>
              </div>
              <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Order ID</th>
                        <th className="px-6 py-4 font-semibold">Customer</th>
                        <th className="px-6 py-4 font-semibold">Date</th>
                        <th className="px-6 py-4 font-semibold">Amount</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, i) => (
                        <tr key={order.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900">{order.id}</td>
                          <td className="px-6 py-4 font-medium text-slate-700">{order.customer}</td>
                          <td className="px-6 py-4 text-slate-500">{order.date}</td>
                          <td className="px-6 py-4 font-bold text-slate-900">{order.amount}</td>
                          <td className="px-6 py-4">
                            <select 
                              className={`px-3 py-1.5 rounded-full text-xs font-bold leading-none appearance-none cursor-pointer outline-none ${
                                order.status === 'Delivered' ? 'bg-green-100 text-green-700 shadow-sm' :
                                order.status === 'Processing' ? 'bg-yellow-100 text-yellow-700 shadow-sm' :
                                order.status === 'Cancelled' ? 'bg-red-100 text-red-700 shadow-sm' :
                                'bg-blue-100 text-blue-700 shadow-sm'
                              }`}
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                            >
                              <option value="New">New</option>
                              <option value="Processing">Processing</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors">View Details</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'products' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Products Catalog</h1>
                <div className="flex gap-4">
                  <Input placeholder="Search products..." className="w-64 border-slate-200 hidden sm:block" />
                  <button className="bg-slate-900 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    + Add Product
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.slice(0, visibleAdminProductsCount).map((product, i) => (
                  <Card key={product.id} className={`border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl overflow-hidden group ${!product.active ? 'opacity-60 bg-slate-50' : 'bg-white'}`}>
                    <div className="aspect-[4/3] bg-slate-100 relative">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg text-xs font-bold text-slate-900 shadow-sm">
                        Rs. {product.price}
                      </div>
                    </div>
                    <CardContent className="p-5 relative">
                      <h3 className="font-bold text-slate-900 mb-1 truncate">{product.name}</h3>
                      <p className="text-sm text-slate-500 mb-4">Stock: <span className={product.stock <= 5 ? 'text-red-500 font-bold' : 'text-slate-700 font-medium'}>{product.stock <= 5 ? `Low (${product.stock})` : product.stock}</span></p>
                      <div className="flex items-center justify-between mt-4">
                        <button className="text-sm font-semibold text-yellow-600 hover:text-yellow-700 transition-colors">Edit Product</button>
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-500 font-medium">Active</label>
                          <input type="checkbox" className="toggle toggle-warning toggle-sm" checked={product.active} onChange={() => toggleProductActive(product.id)} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {visibleAdminProductsCount < products.length && (
                <div className="mt-8 flex justify-center">
                  <button 
                    onClick={() => setVisibleAdminProductsCount(prev => prev + 24)}
                    className="bg-white border border-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    Load More Products
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'customers' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Customers</h1>
                <div className="flex gap-2">
                  <Input placeholder="Search customers..." className="w-64 border-slate-200" />
                  <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                    Export
                  </button>
                </div>
              </div>
              <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Name</th>
                        <th className="px-6 py-4 font-semibold">Email / Contact</th>
                        <th className="px-6 py-4 font-semibold">Total Orders</th>
                        <th className="px-6 py-4 font-semibold">Total Spent</th>
                        <th className="px-6 py-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((customer, i) => (
                        <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                              {customer.name.charAt(0)}
                            </div>
                            {customer.name}
                          </td>
                          <td className="px-6 py-4 text-slate-500">{customer.contact}</td>
                          <td className="px-6 py-4 font-semibold text-slate-700">{customer.orders}</td>
                          <td className="px-6 py-4 font-bold text-green-600">{customer.spent}</td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-slate-400 hover:text-slate-900 transition-colors mx-1">
                              <Search className="w-4 h-4 inline" />
                            </button>
                            <button className="text-slate-400 hover:text-red-600 transition-colors mx-1">
                              <Activity className="w-4 h-4 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'gifts' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gifts Catalog</h1>
                <div className="flex gap-4">
                  <Input placeholder="Search gifts..." className="w-64 border-slate-200 hidden sm:block" />
                  <button className="bg-slate-900 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    + Add Gift Box
                  </button>
                </div>
              </div>
              <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white">
                <CardContent className="p-8 text-center text-slate-500 py-20">
                  <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-xl font-bold text-slate-900">Gifts Management</p>
                  <p className="mt-2 text-slate-500">Manage all your personalized gift boxes here.</p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-8">Store Settings</h1>
              
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white">
                    <CardContent className="p-8">
                      <h2 className="text-xl font-bold tracking-tight mb-6">General Information</h2>
                      <div className="space-y-5">
                        <div className="grid sm:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-900">Store Name</label>
                            <Input value={settings.storeName} onChange={e => updateSettings({ storeName: e.target.value })} className="h-12 bg-slate-50 rounded-xl" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-900">Contact Email</label>
                            <Input value={settings.contactEmail} onChange={e => updateSettings({ contactEmail: e.target.value })} type="email" className="h-12 bg-slate-50 rounded-xl" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">Store Address</label>
                          <textarea className="w-full rounded-xl bg-slate-50 border-slate-200 p-3 text-sm min-h-[100px] outline-none focus:ring-2 focus:ring-yellow-500/50" value={settings.address} onChange={e => updateSettings({ address: e.target.value })}></textarea>
                        </div>
                        <div className="flex justify-end pt-4">
                          <button onClick={() => toast.success('Settings saved!')} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                            Save Changes
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white">
                    <CardContent className="p-8">
                      <h2 className="text-xl font-bold tracking-tight mb-6">WhatsApp Integration</h2>
                      <div className="space-y-5">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">WhatsApp Business Number</label>
                          <Input value={settings.whatsapp} onChange={e => updateSettings({ whatsapp: e.target.value })} className="h-12 bg-slate-50 rounded-xl" />
                          <p className="text-xs text-slate-500 mt-1">This number will receive all order notifications via WhatsApp.</p>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">Checkout Message Template</label>
                          <textarea className="w-full rounded-xl bg-slate-50 border-slate-200 p-3 text-sm min-h-[100px] outline-none focus:ring-2 focus:ring-yellow-500/50" value={settings.checkoutTemplate} onChange={e => updateSettings({ checkoutTemplate: e.target.value })}></textarea>
                        </div>
                        <div className="flex justify-end pt-4">
                          <button onClick={() => toast.success('Integration updated!')} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                            Update Integration
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-white">
                    <CardContent className="p-6">
                      <h2 className="font-bold tracking-tight mb-4">Currency Settings</h2>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-slate-900">Store Currency</label>
                          <select value={settings.currency} onChange={e => updateSettings({ currency: e.target.value })} className="w-full h-11 bg-slate-50 border border-slate-200 rounded-lg px-3 text-sm font-medium outline-none text-slate-900">
                            <option value="PKR">Pakistani Rupee (Rs.)</option>
                            <option value="USD">US Dollar ($)</option>
                            <option value="EUR">Euro (€)</option>
                            <option value="GBP">British Pound (£)</option>
                          </select>
                        </div>
                        <button onClick={() => toast.success('Currency updated!')} className="w-full bg-slate-100 text-slate-900 px-4 py-2 rounded-lg font-bold hover:bg-slate-200 transition-colors text-sm">
                          Update Currency
                        </button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl bg-red-50">
                    <CardContent className="p-6">
                      <h2 className="font-bold tracking-tight mb-2 text-red-900">Danger Zone</h2>
                      <p className="text-xs text-red-700/80 mb-4 leading-relaxed">
                        These actions are irreversible. Please be careful.
                      </p>
                      <div className="space-y-3 mt-4">
                        <button onClick={() => { clearData(); toast.success('System caches cleared'); }} className="w-full bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-50 transition-colors text-sm text-left">
                          Clear Cache & Sessions
                        </button>
                        <button onClick={() => { resetDemoData(); toast.success('Demo data restored'); }} className="w-full bg-red-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-700 transition-colors text-sm text-left">
                          Reset Demo Data
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </main>
    </div>
  );
}
