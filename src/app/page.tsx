'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Search,
  ShoppingBag,
  Sparkles,
  Rocket,
  Plus,
  Trash2,
  Send,
  X,
  ShieldCheck,
  Truck,
  Cpu,
  Scale,
  Settings,
} from 'lucide-react';
import {
  Product,
  OrderRecord,
  SubcategoryItem,
  INITIAL_PRODUCTS,
  DEFAULT_CATEGORIES,
  DEFAULT_SUBCATEGORIES,
  getStoredProducts,
  getStoredCategories,
  getStoredSubcategories,
  fetchProductsCloud,
  fetchCategoriesCloud,
  fetchSubcategoriesCloud,
  registerOrderAndDeductStock,
} from '../data/products';
import Snowfall from '../components/Snowfall';
import GiftFinderModal from '../components/GiftFinderModal';
import TechSpecsModal from '../components/TechSpecsModal';

export default function JadarTechtoysHome() {
  const [products, setProducts] = useState<Array<Product>>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Array<string>>(DEFAULT_CATEGORIES);
  const [subcategories, setSubcategories] = useState<Array<SubcategoryItem>>(DEFAULT_SUBCATEGORIES);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [activeSubcategory, setActiveSubcategory] = useState('Todas');
  const [cart, setCart] = useState<Array<{ product: Product; qty: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFinderOpen, setIsFinderOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [compareList, setCompareList] = useState<Array<Product>>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('Bucaramanga');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Transferencia' | 'Contra Entrega'>('Transferencia');
  const [deliveryMethod, setDeliveryMethod] = useState<'Envío a Domicilio' | 'Recoge en Tienda'>('Envío a Domicilio');

  useEffect(() => {
    setProducts(getStoredProducts());
    setCategories(getStoredCategories());
    setSubcategories(getStoredSubcategories());

    fetchProductsCloud().then((cloudProds) => {
      if (cloudProds && cloudProds.length > 0) setProducts(cloudProds);
    });
    fetchCategoriesCloud().then((cloudCats) => {
      if (cloudCats && cloudCats.length > 0) setCategories(cloudCats);
    });
    fetchSubcategoriesCloud().then((cloudSubs) => {
      if (cloudSubs && cloudSubs.length > 0) setSubcategories(cloudSubs);
    });
  }, []);
  const filteredProducts = products.filter((p) => {
    const prodCat = (p.category || '').trim().toLowerCase();
    const selCat = activeCategory.trim().toLowerCase();
    const matchesCat = activeCategory === 'Todos' || prodCat === selCat;

    const prodSub = (p.subcategory || '').trim().toLowerCase();
    const selSub = activeSubcategory.trim().toLowerCase();
    const matchesSub =
      activeCategory === 'Todos' ||
      activeSubcategory === 'Todas' ||
      prodSub === selSub;

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      prodSub.includes(q);

    return matchesCat && matchesSub && matchesSearch;
  });

  const currentCategorySubcategories = subcategories.filter(
    (s) => s.categoryName.trim().toLowerCase() === activeCategory.trim().toLowerCase()
  );

  const addToCart = (product: Product) => {
    const availableStock = product.stock ?? 0;
    if (availableStock <= 0) return;

    const currentInCart = cart.find((i) => i.product.id === product.id)?.qty ?? 0;
    if (currentInCart >= availableStock) return;

    confetti({ particleCount: 45, spread: 65, origin: { y: 0.75 } });
    setCart((prev) => {
      const exists = prev.find((i) => i.product.id === product.id);
      if (exists) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const toggleCompare = (product: Product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 3) return [...prev.slice(1), product];
      return [...prev, product];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== id) return item;
          const maxStock = item.product.stock ?? 99;
          const nextQty = Math.min(maxStock, item.qty + delta);
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce(
    (acc, item) => acc + item.product.price * item.qty,
    0
  );

  const totalCost = cart.reduce(
    (acc, item) => acc + (item.product.cost ?? 0) * item.qty,
    0
  );

  const freeShippingGoal = 250000;
  const remainingForFreeShipping = Math.max(0, freeShippingGoal - totalAmount);
  const sendWhatsAppOrder = () => {
    const orderCode = `JADAR-2026-${Math.floor(100 + Math.random() * 900)}`;
    const nowStr = new Date().toLocaleString('es-CO', {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    const newOrder: OrderRecord = {
      id: orderCode,
      date: nowStr,
      customerName: customerName.trim() || 'Cliente Web',
      customerCity: customerCity.trim() || 'Bucaramanga',
      customerAddress:
        deliveryMethod === 'Recoge en Tienda'
          ? 'Recoge en punto físico'
          : customerAddress.trim() || 'Por confirmar',
      paymentMethod,
      deliveryMethod,
      items: cart.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        qty: i.qty,
        price: i.product.price,
        cost: i.product.cost ?? 0,
      })),
      total: totalAmount,
      profit: totalAmount - totalCost,
      status: 'Pendiente',
    };

    const updatedProducts = registerOrderAndDeductStock(newOrder);
    setProducts(updatedProducts);

    const lines = cart.map(
      (i) =>
        `• ${i.qty}x ${i.product.name} ($${(
          i.product.price * i.qty
        ).toLocaleString('es-CO')})`
    );
    const shippingInfo = `\n👤 *Cliente:* ${newOrder.customerName}\n🚚 *Modalidad:* ${deliveryMethod}\n📍 *Ciudad:* ${newOrder.customerCity}\n🏠 *Dirección:* ${newOrder.customerAddress}\n💳 *Medio de pago:* ${paymentMethod}`;
    const message = `🎄 *ORDEN ${orderCode} - JadarTechtoys* 🎁\n\n${lines.join(
      '\n'
    )}\n${shippingInfo}\n\n💰 *Total a pagar:* $${totalAmount.toLocaleString(
      'es-CO'
    )}`;

    setCart([]);
    setIsCartOpen(false);

    const params = new URLSearchParams({
      phone: '573046729437',
      text: message,
    });
    const urlWeb = 'https://whatsapp.com' + '/send?' + params.toString();
    const urlApp = 'whatsapp://send?' + params.toString();
    const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (esMovil) {
      window.location.href = urlApp;
      setTimeout(() => {
        if (!document.hidden) window.location.href = urlWeb;
      }, 1500);
    } else {
      window.open(urlWeb, '_blank', 'noopener,noreferrer');
    }
  };
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-sky-50 via-white to-red-50/40 text-slate-800 selection:bg-red-200">
      <Snowfall />

      <div className="bg-gradient-to-r from-red-500 via-rose-500 to-amber-500 text-white text-center py-1.5 sm:py-2 px-3 text-[11px] sm:text-sm font-bold tracking-wide shadow-sm">
        🎄 ENVÍO GRATIS por compras +$250.000 • Juguetes y Full Tecnología 🚀
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-lg border-b border-sky-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex flex-wrap items-center justify-between gap-2">
          <Link href="/" className="flex items-center shrink-0 py-0.5">
            <img
              src="/logo-jadar-navidad.png"
              alt="JadarTechtoys"
              className="h-16 sm:h-20 md:h-24 w-auto object-contain transition-transform duration-300 hover:scale-105"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 order-2 md:order-3">
            {compareList.length > 0 && (
              <button
                onClick={() => setIsCompareOpen(true)}
                className="flex items-center gap-1 bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold px-2.5 sm:px-3.5 py-2 rounded-full text-xs transition"
              >
                <Scale className="w-4 h-4" />
                <span>({compareList.length})</span>
              </button>
            )}

            <button
              onClick={() => setIsFinderOpen(true)}
              className="flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Asistente</span>
            </button>

            <Link
              href="/admin"
              className="p-2 sm:p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="Panel Administrador"
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 sm:p-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-200 transition"
              aria-label="Abrir carrito"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cart.reduce((a, b) => a + b.qty, 0)}
                </span>
              )}
            </button>
          </div>

          <div className="w-full md:flex-1 md:max-w-md relative order-3 md:order-2">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar bafles, TV, cargadores, forros, juguetes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-sky-50/90 border border-sky-200 focus:outline-none focus:ring-2 focus:ring-red-400 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400"
            />
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 sm:pt-8 pb-6 sm:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl bg-gradient-to-br from-white via-sky-50/90 to-emerald-50/70 border-2 border-white shadow-lg shadow-sky-100/60 p-5 sm:p-10 md:p-12 text-center max-w-4xl mx-auto space-y-3.5 sm:space-y-5"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-600 font-extrabold text-[11px] sm:text-xs uppercase tracking-wider">
            🎅 Navidad Full Tecnología & Juguetes
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight">
            Lo mejor de la Navidad en {' '}
            <span className="text-red-500">juguetes y full tecnología</span>
          </h1>
          <p className="text-slate-600 text-xs sm:text-base md:text-lg max-w-2xl mx-auto">
            Bafles, televisores, cargadores, forros, vidrios templados y los mejores regalos tecnológicos para sorprender esta Navidad.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-2.5 sm:gap-3 pt-1">
            <a
              href="#catalogo"
              className="w-full sm:w-auto justify-center bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-red-200 flex items-center gap-2 text-sm sm:text-base transition"
            >
              <Rocket className="w-4 h-4 sm:w-5 sm:h-5" /> Ver Catálogo
            </a>
            <button
              onClick={() => setIsFinderOpen(true)}
              className="w-full sm:w-auto bg-white hover:bg-sky-50 text-slate-800 border border-slate-200 font-bold px-6 py-3 rounded-2xl text-sm sm:text-base transition shadow-sm"
            >
              ¿Qué buscas hoy? ✨
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 mt-4 sm:mt-6">
          <div className="bg-white/95 rounded-2xl p-3 sm:p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-800">Envíos o Recogida</h4>
              <p className="text-[11px] sm:text-xs text-slate-500">Contra entrega o punto en Bucaramanga</p>
            </div>
          </div>
          <div className="bg-white/95 rounded-2xl p-3 sm:p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2 rounded-xl bg-sky-100 text-sky-600 shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-800">Garantía Certificada</h4>
              <p className="text-[11px] sm:text-xs text-slate-500">Productos probados y soporte directo</p>
            </div>
          </div>
          <div className="bg-white/95 rounded-2xl p-3 sm:p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-600 shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-800">Pagos Flexibles</h4>
              <p className="text-[11px] sm:text-xs text-slate-500">Nequi, Bancolombia, efectivo o contra entrega</p>
            </div>
          </div>
        </div>
      </section>
      <main id="catalogo" className="max-w-7xl mx-auto px-3 sm:px-4 pb-20">
        <div className="space-y-3 mb-5 sm:mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <h2 className="text-lg sm:text-2xl font-black text-slate-800">
              Catálogo Destacado 🎁
            </h2>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
              {['Todos', ...categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setActiveSubcategory('Todas');
                  }}
                  className={`px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition ${
                    activeCategory === cat
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {activeCategory !== 'Todos' && currentCategorySubcategories.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 overflow-x-auto py-2 px-3 rounded-2xl bg-sky-50/90 border border-sky-200"
            >
              <span className="text-[11px] font-extrabold text-sky-700 uppercase shrink-0">
                {activeCategory}:
              </span>
              {['Todas', ...currentCategorySubcategories.map((s) => s.name)].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setActiveSubcategory(sub)}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition ${
                    activeSubcategory === sub
                      ? 'bg-red-500 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-sky-200 hover:border-red-300'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </motion.div>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {filteredProducts.map((product) => {
            const isComparing = compareList.some((p) => p.id === product.id);
            const currentStock = product.stock ?? 0;
            const isOutOfStock = currentStock <= 0;

            return (
              <motion.div
                key={product.id}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 border border-sky-100 shadow-sm sm:shadow-md hover:shadow-xl transition flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square rounded-xl sm:rounded-2xl overflow-hidden bg-sky-50 mb-2.5 sm:mb-4 cursor-pointer group"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${
                        isOutOfStock ? 'opacity-50 grayscale' : ''
                      }`}
                    />
                    {isOutOfStock ? (
                      <span className="absolute top-2 left-2 bg-slate-800 text-white text-[10px] sm:text-xs font-extrabold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow">
                        Agotado
                      </span>
                    ) : (
                      product.badge && (
                        <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-sm text-red-600 text-[10px] sm:text-xs font-extrabold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow">
                          {product.badge}
                        </span>
                      )
                    )}
                    <span className="hidden sm:inline-block absolute bottom-2.5 right-2.5 bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                      {product.ageRange}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[10px] sm:text-xs font-bold text-sky-600 uppercase truncate max-w-[115px] sm:max-w-[165px]">
                      {product.category}
                      {product.subcategory ? ` › ${product.subcategory}` : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-[10px] sm:text-[11px] font-bold text-slate-500 hover:text-sky-600 flex items-center gap-0.5 bg-slate-100 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg transition"
                      >
                        <Cpu className="w-3 h-3" /> <span className="hidden sm:inline">Ficha</span>
                      </button>
                      <button
                        onClick={() => toggleCompare(product)}
                        className={`text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg transition ${
                          isComparing
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-100 text-slate-500 hover:text-sky-600'
                        }`}
                      >
                        {isComparing ? '✓' : '+'}
                      </button>
                    </div>
                  </div>

                  <h3
                    onClick={() => setSelectedProduct(product)}
                    className="text-xs sm:text-base md:text-lg font-extrabold text-slate-800 mt-1 cursor-pointer hover:text-red-500 transition line-clamp-2 leading-snug"
                  >
                    {product.name}
                  </h3>
                  <p className="hidden sm:block text-xs text-slate-500 mt-1 line-clamp-2">
                    {product.description}
                  </p>
                  {!isOutOfStock && currentStock <= 5 && (
                    <p className="text-[10px] sm:text-[11px] font-bold text-amber-600 mt-1">
                      ⚡ Quedan {currentStock}
                    </p>
                  )}
                </div>

                <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    {product.oldPrice && (
                      <span className="text-[10px] sm:text-xs text-slate-400 line-through block leading-none">
                        ${product.oldPrice.toLocaleString('es-CO')}
                      </span>
                    )}
                    <span className="text-sm sm:text-lg font-black text-slate-900">
                      ${product.price.toLocaleString('es-CO')}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock}
                    className={`w-full sm:w-auto justify-center px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-sm transition flex items-center gap-1 font-bold text-[11px] sm:text-xs ${
                      isOutOfStock
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                        : 'bg-red-500 hover:bg-red-600 text-white shadow-red-100'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{isOutOfStock ? 'Agotado' : 'Agregar'}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-sm">
          <div className="w-full sm:max-w-md bg-white h-full shadow-2xl border-l border-sky-100 p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100">
                <h3 className="text-lg sm:text-xl font-black text-slate-800">
                  Tu Bolsa Navideña 🎄
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-500 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-3 p-2.5 sm:p-3 rounded-2xl bg-sky-50 border border-sky-100">
                <p className="text-xs font-bold text-slate-700 mb-1.5">
                  {remainingForFreeShipping === 0
                    ? '🎉 ¡Tienes ENVÍO GRATIS navideño!'
                    : `Te faltan $${remainingForFreeShipping.toLocaleString(
                        'es-CO'
                      )} para envío gratis`}
                </p>
                <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (totalAmount / freeShippingGoal) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2.5 mt-3 max-h-[26vh] overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <p className="text-slate-500 text-center py-8 text-sm">
                    Aún no has agregado productos a tu bolsa.
                  </p>
                ) : (
                  cart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-sky-50/60 border border-sky-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-11 rounded-xl object-cover bg-white shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-xs text-slate-800 line-clamp-1">
                            {product.name}
                          </h4>
                          <p className="text-xs font-extrabold text-emerald-600">
                            ${(product.price * qty).toLocaleString('es-CO')}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={() => updateQty(product.id, -1)}
                              className="w-6 h-6 rounded bg-white border border-slate-200 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold">{qty}</span>
                            <button
                              onClick={() => updateQty(product.id, 1)}
                              className="w-6 h-6 rounded bg-white border border-slate-200 text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setCart(
                            cart.filter((i) => i.product.id !== product.id)
                          )
                        }
                        className="text-slate-400 hover:text-red-500 p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
                  <div>
                    <p className="text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      1. ¿Cómo recibes tu pedido? 🚚
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Envío a Domicilio', 'Recoge en Tienda'] as const).map(
                        (mod) => (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => setDeliveryMethod(mod)}
                            className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                              deliveryMethod === mod
                                ? 'bg-sky-500 text-white border-sky-500'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}
                          >
                            {mod === 'Envío a Domicilio'
                              ? '🚚 Domicilio'
                              : '🏪 Recoge'}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                      2. Medio de Pago 💳
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        ['Transferencia', 'Efectivo', 'Contra Entrega'] as const
                      ).map((pay) => (
                        <button
                          key={pay}
                          type="button"
                          onClick={() => setPaymentMethod(pay)}
                          className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition ${
                            paymentMethod === pay
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {pay}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <input
                      type="text"
                      placeholder="Tu nombre completo"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                    {deliveryMethod === 'Envío a Domicilio' && (
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          placeholder="Ciudad"
                          value={customerCity}
                          onChange={(e) => setCustomerCity(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Dirección / Barrio"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-3 mt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex justify-between text-base sm:text-lg font-black text-slate-900">
                  <span>Total:</span>
                  <span>${totalAmount.toLocaleString('es-CO')}</span>
                </div>
                <button
                  onClick={sendWhatsAppOrder}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 text-sm transition"
                >
                  <Send className="w-5 h-5" /> Confirmar Orden y Pedir
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          const params = new URLSearchParams({
            phone: '573046729437',
            text: '🎄 ¡Hola JadarTechtoys! Quisiera asesoría sobre un producto 🎁',
          });
          window.open(
            'https://whatsapp.com' + '/send?' + params.toString(),
            '_blank',
            'noopener,noreferrer'
          );
        }}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold p-3.5 sm:px-4 sm:py-3.5 rounded-full shadow-xl shadow-emerald-200 transition hover:scale-105"
        aria-label="Asesoría por WhatsApp"
      >
        <Send className="w-5 h-5" />
        <span className="hidden sm:inline text-sm">Asesoría Navideña</span>
      </button>

      <footer className="bg-white border-t border-sky-100 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="space-y-2.5">
            <img
              src="/logo-jadar-navidad.png"
              alt="JadarTechtoys"
              className="h-24 sm:h-28 w-auto object-contain"
            />
            <p className="text-xs text-slate-500 leading-relaxed">
              Tienda especializada en juguetes y full tecnología: bafles, televisores, cargadores, forros y accesorios.
            </p>
            <p className="text-xs font-bold text-slate-700">
              📍 Bucaramanga, Santander • Envíos a toda Colombia 🇨🇴
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
              Medios de Pago Aceptados 💳
            </h4>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-100">
                Nequi
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-100">
                Bancolombia
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-100">
                Daviplata
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                Efectivo
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                Contra Entrega
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
              Atención Navideña 🎄
            </h4>
            <p className="text-xs text-slate-600">
              Lunes a Domingo: 8:00 a.m. – 8:00 p.m.
            </p>
            <p className="text-xs font-extrabold text-emerald-600">
              📱 WhatsApp: +57 304 672 9437
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400">
          © 2026 JadarTechtoys • Todos los derechos reservados ✨
        </div>
      </footer>
      <GiftFinderModal
        isOpen={isFinderOpen}
        onClose={() => setIsFinderOpen(false)}
        products={products}
        categories={categories}
        onAddToCart={addToCart}
      />

      <TechSpecsModal
        product={selectedProduct}
        compareList={compareList}
        isCompareOpen={isCompareOpen}
        onClose={() => setSelectedProduct(null)}
        onCloseCompare={() => setIsCompareOpen(false)}
        onAddToCart={addToCart}
        onToggleCompare={toggleCompare}
      />
    </div>
  );
}
