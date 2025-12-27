
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Leaf, 
  ShoppingCart, 
  User, 
  ChevronRight, 
  Trash2, 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Lock,
  Search,
  CheckCircle2,
  FileUp,
  Send,
  Sparkles,
  Menu
} from 'lucide-react';
import { PRODUCTS } from './constants';
import { 
  Product, 
  CartItem, 
  Order, 
  ProductForm, 
  QuantityOption, 
  WEIGHT_MULTIPLIERS, 
  FORM_MULTIPLIER 
} from './types';
import { getHerbalAdvice } from './geminiService';

// --- Components ---

const Navbar: React.FC<{ 
  cartCount: number; 
  onOpenCart: () => void; 
  onOpenAdmin: () => void;
  isAdmin: boolean;
}> = ({ cartCount, onOpenCart, onOpenAdmin, isAdmin }) => (
  <nav className="fixed top-0 left-0 right-0 bg-forest text-cream z-50 px-6 py-4 shadow-xl">
    <div className="max-w-7xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.hash = '#'}>
        <Leaf className="w-8 h-8 text-earth" />
        <span className="text-2xl font-bold font-serif tracking-tight">PrakAmrit</span>
      </div>
      <div className="hidden md:flex gap-8 items-center text-sm uppercase tracking-widest font-medium">
        <a href="#catalog" className="hover:text-earth transition-colors">Raw Materials</a>
        <a href="#about" className="hover:text-earth transition-colors">Our Ethos</a>
        <a href="#contact" className="hover:text-earth transition-colors">Contact</a>
      </div>
      <div className="flex items-center gap-4">
        <button 
          onClick={onOpenAdmin}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-earth transition-all ${isAdmin ? 'bg-earth text-forest' : 'hover:bg-earth hover:text-forest'}`}
        >
          <Lock className="w-4 h-4" />
          <span className="text-xs font-bold">{isAdmin ? 'Dashboard' : 'Admin'}</span>
        </button>
        <button onClick={onOpenCart} className="relative p-2 hover:bg-white/10 rounded-full transition-colors">
          <ShoppingCart className="w-6 h-6" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-earth text-forest text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-forest">
              {cartCount}
            </span>
          )}
        </button>
        <div className="md:hidden">
           <Menu className="w-6 h-6 cursor-pointer" />
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-forest text-cream pt-20 pb-10 px-6" id="contact">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-2">
        <div className="flex items-center gap-2 mb-6">
          <Leaf className="w-8 h-8 text-earth" />
          <span className="text-2xl font-bold font-serif">PrakAmrit</span>
        </div>
        <p className="text-white/70 max-w-sm mb-8">
          Sourcing the finest Ayurvedic raw materials directly from organic farms. 
          Purity in every form—Raw or Powder.
        </p>
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-earth transition-colors cursor-pointer"><Mail size={18} /></div>
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-earth transition-colors cursor-pointer"><Phone size={18} /></div>
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-earth transition-colors cursor-pointer"><MapPin size={18} /></div>
        </div>
      </div>
      <div>
        <h4 className="text-xl font-serif mb-6">Catalog</h4>
        <ul className="space-y-4 text-white/70">
          <li className="hover:text-earth cursor-pointer">Ashwagandha</li>
          <li className="hover:text-earth cursor-pointer">Shatavari</li>
          <li className="hover:text-earth cursor-pointer">Turmeric</li>
          <li className="hover:text-earth cursor-pointer">Brahmi</li>
        </ul>
      </div>
      <div>
        <h4 className="text-xl font-serif mb-6">Company</h4>
        <ul className="space-y-4 text-white/70">
          <li className="hover:text-earth cursor-pointer">Bulk Supply</li>
          <li className="hover:text-earth cursor-pointer">Quality Labs</li>
          <li className="hover:text-earth cursor-pointer">Sustainability</li>
          <li className="hover:text-earth cursor-pointer">Privacy Policy</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10 mt-16 pt-8 text-center text-white/40 text-sm">
      © 2024 PrakAmrit Ayurvedic Raw Materials. All rights reserved.
    </div>
  </footer>
);

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Persistence
  useEffect(() => {
    const savedOrders = localStorage.getItem('prakamrit_orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('prakamrit_orders', JSON.stringify(newOrders));
  };

  const addToCart = (product: Product, form: ProductForm, qty: QuantityOption) => {
    const basePrice = product.basePrice;
    const finalPrice = Math.round(basePrice * WEIGHT_MULTIPLIERS[qty] * (form === 'Powder' ? FORM_MULTIPLIER : 1));
    
    const newItem: CartItem = {
      id: `${product.id}-${form}-${qty}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      form,
      quantity: qty,
      price: finalPrice
    };

    setCart([...cart, newItem]);
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0);

  const handleCheckoutSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      items: [...cart],
      total: cartTotal,
      status: 'pending',
      timestamp: Date.now()
    };

    const updatedOrders = [newOrder, ...orders];
    saveOrders(updatedOrders);
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    alert('Order Placed Successfully! Our team will send a quotation to your email shortly.');
  };

  const handleAdminLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = (e.currentTarget.elements.namedItem('password') as HTMLInputElement).value;
    if (password === 'admin123') {
      setIsAdminLoggedIn(true);
    } else {
      alert('Invalid Password');
    }
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    saveOrders(updated);
  };

  const handleAiAsk = async () => {
    if (!aiQuery) return;
    setIsAiLoading(true);
    const advice = await getHerbalAdvice(aiQuery);
    setAiResponse(advice);
    setIsAiLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar 
        cartCount={cart.length} 
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isAdmin={isAdminLoggedIn}
      />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1543258103-a62bdc069871?auto=format&fit=crop&q=80&w=2000" 
            className="w-full h-full object-cover brightness-50"
            alt="Ayurveda Background"
          />
        </div>
        <div className="relative z-10 text-center px-6 max-w-4xl">
          <h1 className="text-5xl md:text-8xl text-cream font-serif mb-8 leading-tight">
            Nurtured by Nature, <br/>
            <span className="text-earth italic">Trusted by Tradition</span>
          </h1>
          <p className="text-xl md:text-2xl text-cream/80 mb-12 font-light max-w-2xl mx-auto">
            Source premium Ayurvedic raw materials directly from India's most pristine farms. Authentic, potent, and pure.
          </p>
          <div className="flex flex-col md:flex-row gap-6 justify-center">
            <a href="#catalog" className="bg-earth text-forest font-bold py-4 px-10 rounded-full text-lg hover:scale-105 transition-transform shadow-2xl flex items-center justify-center gap-2">
              Browse Catalog <ChevronRight className="w-5 h-5" />
            </a>
            <button 
              onClick={() => {
                document.getElementById('ai-consultant')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white/10 backdrop-blur-md text-cream border border-white/20 font-bold py-4 px-10 rounded-full text-lg hover:bg-white/20 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-earth" /> AI Herbal Guide
            </button>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section id="catalog" className="py-24 px-6 bg-cream">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl text-forest font-serif mb-4">Our Premium Catalog</h2>
            <div className="w-24 h-1 bg-earth mx-auto mb-6"></div>
            <p className="text-forest/60 max-w-lg mx-auto">Choose your preferred form and quantity. Pricing updates automatically based on current market rates.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {PRODUCTS.map(product => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* AI Consultant Section */}
      <section id="ai-consultant" className="py-24 px-6 bg-forest text-cream">
        <div className="max-w-4xl mx-auto bg-white/5 p-10 rounded-3xl border border-white/10 backdrop-blur-lg">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-earth/20 p-3 rounded-2xl">
              <Sparkles className="w-8 h-8 text-earth" />
            </div>
            <div>
              <h2 className="text-3xl font-serif">AI Herbal Consultant</h2>
              <p className="text-white/60">Powered by Gemini for personalized Ayurvedic wisdom.</p>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="relative">
              <textarea 
                placeholder="What herb should I use for natural stress relief or digestive health?"
                className="w-full bg-forest border border-white/20 rounded-2xl p-6 text-cream placeholder-white/30 focus:outline-none focus:border-earth resize-none h-32"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
              />
              <button 
                onClick={handleAiAsk}
                disabled={isAiLoading || !aiQuery}
                className="absolute bottom-4 right-4 bg-earth text-forest px-6 py-2 rounded-xl font-bold hover:scale-105 transition-transform disabled:opacity-50"
              >
                {isAiLoading ? 'Analyzing...' : 'Ask Consultant'}
              </button>
            </div>

            {aiResponse && (
              <div className="bg-white/10 rounded-2xl p-6 border-l-4 border-earth animate-fade-in">
                <p className="leading-relaxed italic text-white/90">"{aiResponse}"</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-cream h-full shadow-2xl flex flex-col p-8 transform transition-transform animate-slide-in">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-3xl font-serif text-forest flex items-center gap-2">
                Your Selection
                <span className="text-xs bg-earth text-forest px-2 py-0.5 rounded-full font-bold">{cart.length}</span>
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-forest/10 rounded-full transition-colors">
                <X className="w-6 h-6 text-forest" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-2">
              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingCart className="w-16 h-16 text-forest/20 mx-auto mb-4" />
                  <p className="text-forest/40">Your basket is empty</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 p-4 bg-white rounded-2xl shadow-sm border border-forest/5 group">
                    <div className="flex-1">
                      <h4 className="font-bold text-forest">{item.name}</h4>
                      <p className="text-xs text-forest/60 uppercase tracking-widest">{item.form} · {item.quantity}</p>
                      <div className="mt-2 text-earth font-bold">₹{item.price.toLocaleString()}</div>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-8 border-t border-forest/10 mt-6">
                <div className="flex justify-between items-end mb-6">
                  <span className="text-forest/60 font-medium">Subtotal</span>
                  <span className="text-4xl font-serif text-forest">₹{cartTotal.toLocaleString()}</span>
                </div>
                <button 
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full bg-forest text-cream py-5 rounded-2xl font-bold text-lg hover:bg-forest/90 transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  Confirm & Request Quotation <ChevronRight className="w-5 h-5" />
                </button>
                <p className="text-[10px] text-center mt-4 text-forest/40 uppercase tracking-widest font-bold">Secure SSL Encrypted Checkout</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Panel */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-forest/95 backdrop-blur-xl" onClick={() => setIsAdminOpen(false)} />
          <div className="relative w-full max-w-5xl bg-cream h-[85vh] rounded-[40px] shadow-3xl overflow-hidden flex flex-col">
            <div className="bg-forest px-10 py-8 flex justify-between items-center text-cream">
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-earth" />
                <h3 className="text-2xl font-serif">Admin Command Center</h3>
              </div>
              <button onClick={() => setIsAdminOpen(false)} className="hover:bg-white/10 p-2 rounded-full"><X /></button>
            </div>

            <div className="flex-1 overflow-hidden">
              {!isAdminLoggedIn ? (
                <div className="h-full flex items-center justify-center">
                  <form onSubmit={handleAdminLogin} className="max-w-sm w-full space-y-6 px-10">
                    <div className="text-center mb-8">
                      <p className="text-forest/60 uppercase text-xs tracking-widest font-bold">Security Access Required</p>
                    </div>
                    <input 
                      type="password" 
                      name="password"
                      placeholder="Enter Master Key"
                      className="w-full px-6 py-4 rounded-2xl bg-white border border-forest/10 focus:outline-none focus:ring-2 ring-earth"
                    />
                    <button className="w-full bg-earth text-forest font-bold py-4 rounded-2xl hover:scale-[1.02] transition-transform">Unlock Dashboard</button>
                    <p className="text-center text-[10px] text-forest/30">Hint: admin123</p>
                  </form>
                </div>
              ) : (
                <div className="h-full flex flex-col p-10">
                  <div className="flex justify-between items-end mb-10">
                    <div>
                      <h4 className="text-4xl font-serif text-forest mb-2">Pending Requests</h4>
                      <p className="text-forest/60">Review and send quotations to waiting clients.</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="bg-white px-6 py-3 rounded-2xl border border-forest/5 shadow-sm text-center">
                        <div className="text-xs text-forest/40 font-bold uppercase tracking-widest mb-1">Total Orders</div>
                        <div className="text-2xl font-serif text-forest">{orders.length}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    {orders.length === 0 ? (
                      <div className="text-center py-20 border-2 border-dashed border-forest/10 rounded-3xl">
                        <p className="text-forest/40">No pending requests found</p>
                      </div>
                    ) : (
                      orders.map(order => (
                        <div key={order.id} className="bg-white rounded-3xl p-6 shadow-sm border border-forest/5 hover:shadow-md transition-shadow">
                          <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                            <div>
                              <div className="flex items-center gap-3 mb-1">
                                <span className="text-lg font-bold text-forest">{order.customerName}</span>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${order.status === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                  {order.status}
                                </span>
                              </div>
                              <div className="text-sm text-forest/60 font-medium">{order.email} · {order.phone}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-forest/30 font-bold uppercase mb-1">{order.id}</div>
                              <div className="text-sm text-forest/60">{new Date(order.timestamp).toLocaleDateString()}</div>
                            </div>
                          </div>

                          <div className="bg-cream/50 rounded-2xl p-4 mb-6 border border-forest/5">
                            <ul className="space-y-2">
                              {order.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between text-sm">
                                  <span className="text-forest/70">{item.name} ({item.form} - {item.quantity})</span>
                                  <span className="font-bold text-forest">₹{item.price.toLocaleString()}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="border-t border-forest/10 mt-4 pt-4 flex justify-between items-center">
                              <span className="text-xs font-bold text-forest/40 uppercase">Total Estimate</span>
                              <span className="text-xl font-serif text-forest">₹{order.total.toLocaleString()}</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                             <div className="flex gap-2">
                                <label className="cursor-pointer bg-white border border-forest/20 text-forest/70 px-4 py-2 rounded-xl text-sm flex items-center gap-2 hover:bg-forest hover:text-white transition-all">
                                  <FileUp size={16} />
                                  Attach Quotation
                                  <input type="file" className="hidden" onChange={() => updateOrderStatus(order.id, 'quoted')} />
                                </label>
                             </div>
                             {order.status === 'quoted' ? (
                               <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
                                 <CheckCircle2 size={18} /> Sent to Client
                               </div>
                             ) : (
                               <button 
                                onClick={() => {
                                  alert(`Quotation for ${order.id} has been simulated and "sent" to ${order.email}`);
                                  updateOrderStatus(order.id, 'quoted');
                                }}
                                className="bg-earth text-forest px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                               >
                                <Send size={16} /> Finalize & Send
                               </button>
                             )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsCheckoutOpen(false)} />
          <div className="relative w-full max-w-lg bg-cream rounded-3xl p-10 shadow-2xl animate-fade-in">
            <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-6 right-6 p-2 hover:bg-forest/10 rounded-full"><X /></button>
            
            <div className="text-center mb-10">
              <h3 className="text-3xl font-serif text-forest mb-2">Finalize Your Order</h3>
              <p className="text-forest/60">Fill in your details for the official quotation.</p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-forest/40 mb-2">Full Name</label>
                  <input required name="name" className="w-full bg-white border border-forest/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 ring-earth" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest/40 mb-2">Email</label>
                    <input required type="email" name="email" className="w-full bg-white border border-forest/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 ring-earth" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest/40 mb-2">Phone</label>
                    <input required name="phone" className="w-full bg-white border border-forest/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 ring-earth" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-forest/40 mb-2">Shipping Address</label>
                  <textarea required name="address" rows={3} className="w-full bg-white border border-forest/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 ring-earth" />
                </div>
              </div>

              <div className="bg-forest/5 p-6 rounded-2xl flex justify-between items-center mb-8 border border-forest/10">
                <span className="font-bold text-forest">Amount to be Quoted</span>
                <span className="text-2xl font-serif text-forest">₹{cartTotal.toLocaleString()}</span>
              </div>

              <button className="w-full bg-forest text-cream py-5 rounded-2xl font-bold text-lg hover:bg-forest/90 transition-all shadow-xl">
                Place Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Sub-Components ---

const ProductCard: React.FC<{ 
  product: Product; 
  onAddToCart: (p: Product, f: ProductForm, q: QuantityOption) => void 
}> = ({ product, onAddToCart }) => {
  const [form, setForm] = useState<ProductForm>('Raw');
  const [quantity, setQuantity] = useState<QuantityOption>('250g');

  const currentPrice = Math.round(
    product.basePrice * WEIGHT_MULTIPLIERS[quantity] * (form === 'Powder' ? FORM_MULTIPLIER : 1)
  );

  return (
    <div className="bg-white rounded-[40px] overflow-hidden shadow-lg border border-forest/5 hover:shadow-2xl transition-all group flex flex-col h-full">
      <div className="relative h-64 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg">
          <span className="text-forest font-bold text-lg">₹{currentPrice.toLocaleString()}</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
          <p className="text-white/60 text-xs italic font-serif">{product.scientificName}</p>
          <h3 className="text-white text-2xl font-serif mt-1">{product.name}</h3>
        </div>
      </div>

      <div className="p-8 flex flex-col flex-1">
        <p className="text-forest/60 text-sm mb-8 leading-relaxed line-clamp-2">{product.description}</p>
        
        <div className="space-y-6 mt-auto">
          {/* Toggle Form */}
          <div className="flex gap-2 p-1 bg-cream rounded-2xl">
            {(['Raw', 'Powder'] as ProductForm[]).map(f => (
              <button 
                key={f}
                onClick={() => setForm(f)}
                className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${form === f ? 'bg-forest text-cream shadow-md' : 'text-forest/50 hover:bg-white'}`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Quantity Select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-forest/40 mb-2 px-1">Choose Weight</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(WEIGHT_MULTIPLIERS) as QuantityOption[]).map(q => (
                <button
                  key={q}
                  onClick={() => setQuantity(q)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${quantity === q ? 'bg-forest text-cream border-forest' : 'border-forest/10 text-forest/60 hover:border-earth'}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => onAddToCart(product, form, quantity)}
            className="w-full bg-forest text-cream py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-earth hover:text-forest transition-colors shadow-lg"
          >
            Add to Basket <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
