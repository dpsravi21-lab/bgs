import { useState } from 'react';
import { Gift, Package, Check, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'motion/react';

import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';

export default function GiftBuilder() {
  const [step, setStep] = useState(1);
  const [selectedWrap, setSelectedWrap] = useState<string | null>(null);
  const user = useAuthStore(state => state.user);

  const wraps = [
    { id: 'standard', name: 'Standard Elegant', price: 200, desc: 'Classic BGS premium paper wrap with ribbon.' },
    { id: 'premium', name: 'Premium Gold Box', price: 500, desc: 'Hardcover gold box with velvet interior.' },
    { id: 'birthday', name: 'Happy Birthday', price: 300, desc: 'Festive wrap with confetti pattern and huge bow.' },
    { id: 'wedding', name: 'Wedding Pearl', price: 800, desc: 'Luxurious pearl-white wrap with silk bow.' }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 text-yellow-600 mb-6 shadow-inner ring-4 ring-yellow-50">
          <Gift className="w-10 h-10" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">Custom Gift Box</h1>
        <p className="text-slate-500 mt-4 max-w-xl mx-auto text-lg leading-relaxed">
          Create the perfect gift. Choose your products, select premium wrapping, and add a personalized message.
        </p>
      </motion.div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-16">
        <div className={`flex items-center transition-colors duration-300 ${step >= 1 ? 'text-yellow-600' : 'text-slate-400'}`}>
          <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold mr-3 transition-colors duration-300 ${step >= 1 ? 'border-yellow-600 bg-yellow-50' : 'border-slate-300 bg-white'}`}>1</div>
          <span className="font-semibold hidden sm:inline text-slate-900">Choose Items</span>
        </div>
        <div className="w-12 sm:w-24 h-1 mx-4 sm:mx-6 rounded-full bg-slate-100 overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-yellow-500" 
            initial={{ width: '0%' }}
            animate={{ width: step >= 2 ? '100%' : '0%' }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
        
        <div className={`flex items-center transition-colors duration-300 ${step >= 2 ? 'text-yellow-600' : 'text-slate-400'}`}>
          <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold mr-3 transition-colors duration-300 ${step >= 2 ? 'border-yellow-600 bg-yellow-50' : 'border-slate-300 bg-white'}`}>2</div>
          <span className="font-semibold hidden sm:inline text-slate-900 opacity-60">Wrapping Style</span>
        </div>
        <div className="w-12 sm:w-24 h-1 mx-4 sm:mx-6 rounded-full bg-slate-100 overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-yellow-500" 
            initial={{ width: '0%' }}
            animate={{ width: step >= 3 ? '100%' : '0%' }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
        
        <div className={`flex items-center transition-colors duration-300 ${step >= 3 ? 'text-yellow-600' : 'text-slate-400'}`}>
          <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold mr-3 transition-colors duration-300 ${step >= 3 ? 'border-yellow-600 bg-yellow-50' : 'border-slate-300 bg-white'}`}>3</div>
          <span className="font-semibold hidden sm:inline text-slate-900 opacity-60">Message</span>
        </div>
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-0 ring-1 ring-slate-100 shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardContent className="p-12 text-center flex flex-col items-center">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 ring-1 ring-slate-100">
                    <Package className="w-12 h-12 text-slate-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Start by adding items to your cart</h2>
                  <p className="text-slate-500 mb-10 max-w-lg text-lg leading-relaxed">
                    Browse our collections and add the items you want to gift into your shopping cart. Come back here once you're ready!
                  </p>
                  <Button onClick={() => setStep(2)} className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold px-10 h-14 rounded-xl text-lg shadow-xl shadow-yellow-500/20 w-full max-w-sm border-0 transition-all">
                    I have items in Cart <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center tracking-tight">Select your wrapping style</h2>
              <div className="grid sm:grid-cols-2 gap-6 mb-10">
                {wraps.map((wrap) => (
                  <motion.div 
                    key={wrap.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedWrap(wrap.id)}
                    className={`p-8 border-2 rounded-3xl cursor-pointer transition-all duration-300 ${
                      selectedWrap === wrap.id 
                        ? 'border-yellow-500 bg-yellow-50/50 shadow-md ring-1 ring-yellow-500/20' 
                        : 'border-slate-100 hover:border-yellow-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-xl text-slate-900">{wrap.name}</h3>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${selectedWrap === wrap.id ? 'border-yellow-500 bg-yellow-500' : 'border-slate-300'}`}>
                        {selectedWrap === wrap.id && <Check className="text-white w-4 h-4" />}
                      </div>
                    </div>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">{wrap.desc}</p>
                    <p className="font-extrabold text-xl text-yellow-600">Rs. {wrap.price}</p>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)} className="h-14 px-8 rounded-xl font-semibold border-slate-200">Back</Button>
                <Button 
                  onClick={() => setStep(3)} 
                  disabled={!selectedWrap}
                  className="bg-slate-900 hover:bg-slate-800 text-white h-14 px-10 rounded-xl font-semibold shadow-lg shadow-slate-900/10"
                >
                  Next Step <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-0 shadow-sm ring-1 ring-slate-100 rounded-3xl overflow-hidden bg-white">
                <CardContent className="p-8 sm:p-12">
                  <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center tracking-tight">Add a personalized touch</h2>
                  <div className="space-y-8 max-w-2xl mx-auto">
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label htmlFor="toName" className="text-slate-700 font-semibold">To (Recipient Name)</Label>
                        <Input id="toName" placeholder="e.g. Sarah" className="h-12 rounded-xl bg-slate-50 border-slate-200" />
                      </div>
                      <div className="space-y-3">
                        <Label htmlFor="fromName" className="text-slate-700 font-semibold">From (Your Name)</Label>
                        <Input id="fromName" placeholder="e.g. Ahmed" className="h-12 rounded-xl bg-slate-50 border-slate-200" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="message" className="text-slate-700 font-semibold">Custom Message</Label>
                      <textarea 
                        id="message" 
                        rows={5}
                        className="w-full flex rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-yellow-500 disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-colors"
                        placeholder="Write a sweet message to attach to the gift..."
                      ></textarea>
                    </div>
                  </div>
                  <div className="flex justify-between mt-10 max-w-2xl mx-auto">
                    <Button variant="outline" onClick={() => setStep(2)} className="h-14 px-8 rounded-xl font-semibold border-slate-200">Back</Button>
                    <Button 
                      onClick={() => {
                        if (user?.role === 'ADMIN') {
                          toast.error('Admin accounts cannot place orders.');
                          return;
                        }
                        toast.success('Gift box configuration saved! Proceeding to cart...');
                        setStep(1); 
                      }}
                      className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-slate-900 h-14 px-10 rounded-xl font-bold shadow-xl shadow-yellow-500/20 border-0"
                    >
                      Add to Custom Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
