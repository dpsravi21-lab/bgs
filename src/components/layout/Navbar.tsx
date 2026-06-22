import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, UserCircle, Sun, Moon } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';

export function Navbar() {
  const cartItemsCount = useCartStore((state) => state.items.reduce((acc, item) => acc + item.quantity, 0));
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { theme, toggleTheme } = useThemeStore();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Beauty', path: '/category/beauty' },
    { name: 'Jewelry', path: '/category/jewelry' },
    { name: 'Perfumes', path: '/category/perfumes' },
    { name: 'Gifts', path: '/category/gifts' },
  ];

  if (user?.role === 'ADMIN') {
    navLinks.push({ name: 'Admin', path: '/admin' });
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-slate-900 text-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-slate-800" />}>
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="left" className="bg-slate-900 border-none text-white">
              <div className="flex flex-col gap-4 mt-8">
                {navLinks.map((link) => (
                  <Link key={link.name} to={link.path} className="text-lg font-medium hover:text-yellow-500">
                    {link.name}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">BGS</span>
            <span className="hidden sm:inline-block font-medium text-sm text-yellow-500">Bilal General Store</span>
          </Link>
        </div>

        <div className="hidden md:flex flex-1 items-center justify-center gap-6 px-8">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path} className="text-sm font-medium hover:text-yellow-500 transition-colors">
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden md:flex relative w-64">
            <Input type="search" placeholder="Search products..." className="w-full bg-slate-800 border-slate-700 text-white pl-10 h-9" />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>
          <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-slate-800">
            <Search className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon" className="text-white hover:bg-slate-800" onClick={toggleTheme}>
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <Button variant="ghost" size="icon" className="text-white hover:bg-slate-800" render={<Link to="/account" />}>
            <UserCircle className="h-6 w-6" />
          </Button>

          <Button variant="ghost" size="icon" className="relative text-white hover:bg-slate-800" render={<Link to="/cart" />}>
            <ShoppingCart className="h-6 w-6" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-[10px] font-bold text-slate-900">
                {cartItemsCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </nav>
  );
}
