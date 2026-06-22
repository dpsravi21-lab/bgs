import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  active: boolean;
  image: string;
}

export interface AdminCustomer {
  id: string;
  name: string;
  contact: string;
  orders: number;
  spent: string;
}

export interface AdminOrder {
  id: string;
  customer: string;
  userEmail?: string;
  date: string;
  amount: string;
  status: 'New' | 'Processing' | 'Delivered' | 'Cancelled';
}

export interface AdminSettings {
  storeName: string;
  contactEmail: string;
  address: string;
  whatsapp: string;
  checkoutTemplate: string;
  currency: string;
}

interface AdminState {
  products: AdminProduct[];
  customers: AdminCustomer[];
  orders: AdminOrder[];
  settings: AdminSettings;
  
  // Actions
  addProduct: (product: AdminProduct) => void;
  updateProduct: (id: string, updates: Partial<AdminProduct>) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  
  addOrder: (order: AdminOrder) => void;
  updateOrderStatus: (id: string, status: AdminOrder['status']) => void;
  
  updateSettings: (settings: Partial<AdminSettings>) => void;
  
  clearData: () => void;
  resetDemoData: () => void;
}

const generateProducts = (): AdminProduct[] => {
  const products: AdminProduct[] = [];
  const adjs = ['Premium', 'Luxury', 'Classic', 'Modern', 'Elegant', 'Essential', 'Pro', 'Elite'];
  const nouns = ['Watch', 'Bag', 'Sunglasses', 'Perfume', 'Wallet', 'Shoes', 'Headphones', 'Speaker', 'Ring', 'Necklace'];
  
  for (let i = 1; i <= 2000; i++) {
    const adj = adjs[Math.floor(Math.random() * adjs.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const priceId = Math.floor(Math.random() * 50) + 10;
    
    products.push({
      id: `${i}`,
      name: `${adj} ${noun} ${i}`,
      price: priceId * 100,
      stock: Math.floor(Math.random() * 100),
      active: true,
      image: `https://picsum.photos/seed/product${i}/400/400`
    });
  }
  return products;
};

const defaultProducts: AdminProduct[] = generateProducts();

const defaultCustomers: AdminCustomer[] = [
  { id: 'c1', name: 'Ali Khan', contact: 'ali.k@example.com', orders: 12, spent: 'Rs. 24,500' },
  { id: 'c2', name: 'Sara Ahmed', contact: '+92 300 1234567', orders: 3, spent: 'Rs. 4,200' },
  { id: 'c3', name: 'Usman Tariq', contact: 'u.tariq@example.com', orders: 8, spent: 'Rs. 15,800' },
];

const defaultOrders: AdminOrder[] = [
  { id: 'ORD-84321', customer: 'Ali Khan', date: 'Today, 10:42 AM', amount: 'Rs. 4,500', status: 'New' },
  { id: 'ORD-84320', customer: 'Sara Ahmed', date: 'Yesterday, 4:15 PM', amount: 'Rs. 12,800', status: 'Processing' },
  { id: 'ORD-84319', customer: 'Usman Tariq', date: 'Yesterday, 1:30 PM', amount: 'Rs. 3,250', status: 'Delivered' },
];

const defaultSettings: AdminSettings = {
  storeName: 'Bilal General Store',
  contactEmail: 'support@bgs.pk',
  address: 'Main Market, Gulberg, Lahore, Pakistan',
  whatsapp: '+923001234567',
  checkoutTemplate: 'New Order #{{order_id}}\nCustomer: {{customer_name}}\nTotal: {{total_amount}}',
  currency: 'PKR'
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      products: defaultProducts,
      customers: defaultCustomers,
      orders: defaultOrders,
      settings: defaultSettings,
      
      addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
      updateProduct: (id, updates) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
      })),
      deleteProduct: (id) => set((state) => ({ products: state.products.filter(p => p.id !== id) })),
      toggleProductActive: (id) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, active: !p.active } : p)
      })),
      
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
      updateOrderStatus: (id, status) => set((state) => ({
        orders: state.orders.map(o => o.id === id ? { ...o, status } : o)
      })),
      
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates }
      })),
      
      clearData: () => set({ orders: [], customers: [], products: [] }),
      resetDemoData: () => set({
        products: defaultProducts,
        customers: defaultCustomers,
        orders: defaultOrders,
        settings: defaultSettings,
      }),
    }),
    {
      name: 'admin-storage',
    }
  )
);
