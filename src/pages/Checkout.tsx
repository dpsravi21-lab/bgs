import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Truck, Banknote, Upload, ShieldCheck, Lock, MapPin, Navigation, Search, Loader2 } from 'lucide-react';
import Map, { Marker, NavigationControl, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAdminStore } from '../store/useAdminStore';
import { toast } from 'sonner';
import { motion } from 'motion/react';


export default function Checkout() {
  const { items, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const addOrder = useAdminStore((state) => state.addOrder);
  const [paymentMethod, setPaymentMethod] = useState<'EASYPAISA' | 'JAZZCASH'>('EASYPAISA');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postal, setPostal] = useState('');

  const [locationMode, setLocationMode] = useState<'MANUAL' | 'MAP'>('MANUAL');
  const [mapLocation, setMapLocation] = useState<{lat: number, lng: number} | null>({ lat: 30.6682, lng: 73.1114 });
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [viewState, setViewState] = useState({
    longitude: 73.1114,
    latitude: 30.6682,
    zoom: 15.5,
    pitch: 60,
    bearing: 20
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ', Sahiwal')}&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        const result = data[0];
        const newLoc = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
        setMapLocation(newLoc);
        setViewState(prev => ({ ...prev, longitude: newLoc.lng, latitude: newLoc.lat, zoom: 15 }));
        toast.success(`Found: ${result.display_name.split(',')[0]}`);
      } else {
        toast.error('Location not found. Try variations.');
      }
    } catch (error) {
      toast.error('Error searching location.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleGeolocate = () => {
    toast.info("Discovering your location...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLoc = { lat: position.coords.latitude, lng: position.coords.longitude };
          setMapLocation(newLoc);
          setViewState(prev => ({ ...prev, longitude: newLoc.lng, latitude: newLoc.lat, zoom: 15 }));
        },
        (error) => {
          toast.error("Could not get your location.");
        }
      );
    } else {
       toast.error("Geolocation is not supported by your browser.");
    }
  };


  if (user?.role === 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  const subtotal = getTotal();
  const deliveryFee = 150;
  const totalAmount = subtotal + deliveryFee;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!screenshot && (paymentMethod === 'EASYPAISA' || paymentMethod === 'JAZZCASH')) {
      toast.error('Please upload your payment screenshot.');
      return;
    }
    
    setIsSubmitting(true);
    
    const processCheckout = () => {
      // Simulate API call for order creation
      setTimeout(() => {
        const customerName = firstName && lastName ? `${firstName} ${lastName}` : (user?.name || 'Guest');
        const newOrderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

        addOrder({
          id: newOrderId,
          customer: customerName,
          userEmail: user?.email,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          amount: `Rs. ${totalAmount}`,
          status: 'New'
        });

        // Create WhatsApp Link logic
        const phoneNumberStr = "923000000000"; // BGS store number
        const cartText = items.map(i => `${i.quantity}x ${i.name} - Rs. ${i.price * i.quantity}`).join('%0A');
        
        let deliveryAddressText = locationMode === 'MANUAL' 
          ? `${address}, Sahiwal ${postal ? `(${postal})` : ''}` 
          : `Map Location: https://maps.google.com/?q=${mapLocation?.lat},${mapLocation?.lng}`;

        const waMessage = `*New Order - Bilal General Store*%0A%0A*Customer:* ${customerName}%0A*Phone:* ${phone}%0A*Delivery To:* ${deliveryAddressText}%0A%0A*Items:*%0A${cartText}%0A%0ASubtotal: Rs. ${subtotal}%0ADelivery: Rs. ${deliveryFee}%0A*Total: Rs. ${totalAmount}*%0A%0APayment Method: ${paymentMethod}%0A%0A[Payment Screenshot Attached]`;
        
        const waUrl = `https://wa.me/${phoneNumberStr}?text=${waMessage}`;
        
        setIsSubmitting(false);
        setIsSuccess(true);
        clearCart();
        window.open(waUrl, "_blank");
      }, 1500);
    };

    if (screenshot && (paymentMethod === 'EASYPAISA' || paymentMethod === 'JAZZCASH')) {
      const reader = new FileReader();
      reader.readAsDataURL(screenshot);
      reader.onload = async () => {
        try {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];
          
          toast.info('Verifying payment screenshot...');
          
          const verifyRes = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              image: base64Data,
              mimeType: screenshot.type,
              amount: totalAmount,
              paymentMethod: paymentMethod
            })
          });
          
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.valid) {
             toast.error(`Verification Failed: ${verifyData.message || 'Invalid receipt.'}`);
             setIsSubmitting(false);
             return;
          }
          
          toast.success(verifyData.message || 'Payment verified successfully!');
          processCheckout();
        } catch (error) {
           console.error("Verification error:", error);
           toast.error('An error occurred during verification.');
           setIsSubmitting(false);
        }
      };
      reader.onerror = () => {
        toast.error('Failed to read the image file.');
        setIsSubmitting(false);
      };
      return; // Validation continues in onload
    }
    
    processCheckout();
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto px-4 py-32 text-center"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
          className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"
        >
          <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-500" />
        </motion.div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">Order Placed Successfully!</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-10 max-w-md mx-auto text-lg leading-relaxed">
          Thank you for shopping at Bilal General Store. Your order has been submitted and redirected to our WhatsApp for quick processing.
        </p>
        <Button size="lg" className="bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl h-14 px-8 shadow-lg font-semibold" render={<Link to="/" />}>
          Return to Home
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">
        <Link to="/cart" className="hover:text-slate-900 dark:hover:text-white transition-colors">Cart</Link>
        <ChevronRight className="w-4 h-4 mx-2 text-slate-400 dark:text-slate-600" />
        <span className="text-slate-900 dark:text-white font-bold">Checkout</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
              <Card className="border-0 shadow-sm rounded-3xl overflow-hidden ring-1 ring-slate-100 dark:ring-slate-800 bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl flex items-center justify-center">
                      <Truck className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Delivery Details</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Please enter your shipping information.</p>
                    </div>
                  </div>
                  
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6">
                    <button
                      type="button"
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors ${locationMode === 'MANUAL' ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                      onClick={() => setLocationMode('MANUAL')}
                    >
                      Manual Address
                    </button>
                    <button
                      type="button"
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-colors ${locationMode === 'MAP' ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                      onClick={() => setLocationMode('MAP')}
                    >
                      <MapPin className="w-4 h-4" /> Map Location
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <Label htmlFor="firstName" className="text-slate-700 dark:text-slate-300 font-semibold">First Name</Label>
                      <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} required placeholder="Ali" className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:text-white" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <Label htmlFor="lastName" className="text-slate-700 dark:text-slate-300 font-semibold">Last Name</Label>
                      <Input id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} required placeholder="Raza" className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:text-white" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="phone" className="text-slate-700 dark:text-slate-300 font-semibold">Phone Number</Label>
                      <Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="0300 1234567" className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:text-white" />
                    </div>

                    {locationMode === 'MANUAL' ? (
                      <>
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="address" className="text-slate-700 dark:text-slate-300 font-semibold">Street Address</Label>
                          <Input id="address" value={address} onChange={e => setAddress(e.target.value)} required placeholder="House 123, Street 4" className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:text-white" />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <Label htmlFor="city" className="text-slate-700 dark:text-slate-300 font-semibold">City</Label>
                          <Input id="city" required defaultValue="Sahiwal" className="h-12 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border-transparent text-slate-500 dark:text-slate-500" readOnly />
                        </div>
                        <div className="col-span-2 sm:col-span-1 space-y-2">
                          <Label htmlFor="postal" className="text-slate-700 dark:text-slate-300 font-semibold">Postal Code (Optional)</Label>
                          <Input id="postal" value={postal} onChange={e => setPostal(e.target.value)} placeholder="57000" className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 dark:text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <Label className="text-slate-700 dark:text-slate-300 font-semibold">Select Location on Map</Label>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Drag the pin, tap on the map, or search.</p>
                          </div>
                          <Button type="button" variant="outline" size="sm" onClick={handleGeolocate} className="text-yellow-600 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-900/50 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 hover:text-yellow-700 dark:hover:text-yellow-500">
                            <Navigation className="w-4 h-4 mr-2" /> Current Location
                          </Button>
                        </div>

                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input 
                              placeholder="Search area (e.g. Farid Town)..." 
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              onKeyDown={(e) => {
                                 if (e.key === 'Enter') {
                                   e.preventDefault();
                                   handleSearch();
                                 }
                              }}
                              className="pl-10 h-11 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            />
                          </div>
                          <Button type="button" onClick={handleSearch} disabled={isSearching} className="h-11 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold">
                            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
                          </Button>
                        </div>
                        
                          <div className="h-[400px] w-full rounded-xl overflow-hidden ring-1 ring-slate-200 dark:ring-slate-800 shadow-inner bg-slate-100 dark:bg-slate-900 z-0 relative">
                            <Map
                              {...viewState}
                              onMove={evt => setViewState(evt.viewState)}
                              mapStyle="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
                              style={{ width: '100%', height: '100%' }}
                              cooperativeGestures={true}
                              onClick={e => setMapLocation({ lat: e.lngLat.lat, lng: e.lngLat.lng })}
                            >
                              <NavigationControl position="bottom-right" visualizePitch={true} />
                              <Layer 
                                id="3d-buildings"
                                source="carto"
                                source-layer="building"
                                type="fill-extrusion"
                                minzoom={14}
                                paint={{
                                  'fill-extrusion-color': ['case', ['boolean', ['feature-state', 'hover'], false], '#cbd5e1', '#e2e8f0'],
                                  'fill-extrusion-height': ['get', 'render_height'],
                                  'fill-extrusion-base': ['get', 'render_min_height'],
                                  'fill-extrusion-opacity': 0.8
                                }}
                              />
                              {mapLocation && (
                                <Marker 
                                  longitude={mapLocation.lng} 
                                  latitude={mapLocation.lat} 
                                  draggable 
                                  onDragEnd={e => setMapLocation({ lat: e.lngLat.lat, lng: e.lngLat.lng })}
                                  anchor="bottom"
                                >
                                  <img alt="Marker" src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png" style={{width: 25, height: 41}} />
                                </Marker>
                              )}
                            </Map>
                          </div>
                        {mapLocation && (
                          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded-lg text-yellow-600 dark:text-yellow-500">
                                <MapPin className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">Selected Location</p>
                                <p className="text-xs text-slate-500 font-mono mt-1">{mapLocation.lat.toFixed(6)}, {mapLocation.lng.toFixed(6)}</p>
                              </div>
                            </div>
                            <a 
                              href={`https://maps.google.com/?q=${mapLocation.lat},${mapLocation.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
                            >
                              Preview Maps
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm rounded-3xl ring-1 ring-slate-100 dark:ring-slate-800 bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                      <Banknote className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Payment Method</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Choose how you want to pay.</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <label className={`group flex items-center p-5 border rounded-2xl cursor-pointer transition-all duration-200 ${paymentMethod === 'JAZZCASH' ? 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10 shadow-sm ring-1 ring-yellow-500/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-950'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        className="w-5 h-5 text-yellow-600 focus:ring-yellow-500 border-slate-300 dark:border-slate-700 cursor-pointer" 
                        checked={paymentMethod === 'JAZZCASH'}
                        onChange={() => setPaymentMethod('JAZZCASH')}
                      />
                      <div className="ml-4 flex-1">
                        <span className="block font-bold text-slate-900 dark:text-white text-lg">JazzCash</span>
                        <span className="block text-slate-500 dark:text-slate-400 text-sm mt-0.5">Online transfer via JazzCash app.</span>
                      </div>
                    </label>

                    <label className={`group flex items-center p-5 border rounded-2xl cursor-pointer transition-all duration-200 ${paymentMethod === 'EASYPAISA' ? 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10 shadow-sm ring-1 ring-yellow-500/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-950'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        className="w-5 h-5 text-yellow-600 focus:ring-yellow-500 border-slate-300 dark:border-slate-700 cursor-pointer" 
                        checked={paymentMethod === 'EASYPAISA'}
                        onChange={() => setPaymentMethod('EASYPAISA')}
                      />
                      <div className="ml-4 flex-1">
                        <span className="block font-bold text-slate-900 dark:text-white text-lg">Easypaisa</span>
                        <span className="block text-slate-500 dark:text-slate-400 text-sm mt-0.5">Online transfer via Easypaisa app.</span>
                      </div>
                    </label>
                  </div>

                  <motion.div 
                    initial={false}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm">
                      <div className="flex items-start gap-3 mb-6">
                        <ShieldCheck className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-base mb-1">Secure Transfer</p>
                          <p className="text-slate-600 dark:text-slate-400">Please transfer <span className="font-bold text-yellow-600 dark:text-yellow-500">Rs. {totalAmount}</span> to the following account:</p>
                        </div>
                      </div>
                      
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 mb-6 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Account Title:</span>
                          <span className="font-bold text-slate-900 dark:text-white">Bilal General Store</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Account Number:</span>
                          <span className="font-bold text-slate-900 dark:text-white tracking-wider">0300 1234567</span>
                        </div>
                      </div>
                      
                      <Label className="block mb-3 font-semibold text-slate-700 dark:text-slate-300">Upload Payment Screenshot</Label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <Button type="button" variant="outline" className={`border-2 border-dashed h-14 w-full rounded-xl transition-colors ${screenshot ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-500' : 'border-slate-300 dark:border-slate-700 hover:border-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 hover:text-yellow-700 dark:hover:text-yellow-500 text-slate-500 dark:text-slate-400 dark:bg-transparent'}`}>
                          {screenshot ? (
                            <><CheckCircle2 className="w-5 h-5 mr-3 text-green-600 dark:text-green-500" /> {screenshot.name}</>
                          ) : (
                            <><Upload className="w-5 h-5 mr-3" /> Click to browse or drag image here</>
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </CardContent>
              </Card>
            </form>
          </motion.div>
        </div>

        <div className="lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-0 shadow-sm rounded-3xl sticky top-24 ring-1 ring-slate-100 dark:ring-slate-800 bg-white dark:bg-slate-900">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 tracking-tight">Order Summary</h2>
                
                <ul className="space-y-4 mb-8 max-h-[40vh] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                  {items.map(item => (
                    <li key={item.id} className="flex gap-5">
                      <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/5 relative flex-shrink-0">
                        <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover p-1 rounded-xl" />
                        <span className="absolute -top-2 -right-2 w-6 h-6 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <h4 className="font-semibold text-slate-900 dark:text-white line-clamp-2 leading-tight pr-4">{item.name}</h4>
                        <p className="font-bold text-slate-900 dark:text-white mt-2">Rs. {item.price}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                
                <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />
                
                <div className="space-y-4 text-slate-600 dark:text-slate-400 text-lg">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900 dark:text-white">Rs. {subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="font-semibold text-slate-900 dark:text-white">Rs. {deliveryFee}</span>
                  </div>
                </div>
                
                <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />
                
                <div className="flex justify-between items-center mb-10">
                  <span className="font-bold text-xl text-slate-900 dark:text-white">Total</span>
                  <span className="font-extrabold text-3xl text-yellow-600 dark:text-yellow-500">Rs. {totalAmount}</span>
                </div>
                
                <Button 
                  type="submit" 
                  form="checkout-form"
                  disabled={isSubmitting || items.length === 0}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-slate-900 shadow-xl shadow-yellow-500/20 h-14 rounded-xl text-lg font-bold transition-all border-0"
                >
                  {isSubmitting ? (
                    'Confirming...'
                  ) : (
                    <>
                      Confirm on WhatsApp <Lock className="ml-2 w-4 h-4 opacity-50" />
                    </>
                  )}
                </Button>
                
                <div className="flex items-center justify-center gap-2 mt-6 text-sm text-slate-400 dark:text-slate-500">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Secure checkout process</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
