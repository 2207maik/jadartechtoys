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
  Star,
  Cpu,
  Scale,
  Settings,
} from 'lucide-react';
import {
  Product,
  OrderRecord,
  INITIAL_PRODUCTS,
  DEFAULT_CATEGORIES,
  getStoredProducts,
  getStoredCategories,
  fetchProductsCloud,
  fetchCategoriesCloud,
  registerOrderAndDeductStock,
} from '../data/products';


import Snowfall from '../components/Snowfall';
import GiftFinderModal from '../components/GiftFinderModal';
import TechSpecsModal from '../components/TechSpecsModal';

export default function JadarTechtoysHome() {
  const [products, setProducts] = useState<Array<Product>>(INITIAL_PRODUCTS);
    const [categories, setCategories] = useState<Array<string>>(DEFAULT_CATEGORIES);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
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
    fetchProductsCloud().then((cloudProds) => {
      if (cloudProds.length > 0) setProducts(cloudProds);
    });
    fetchCategoriesCloud().then((cloudCats) => {
      if (cloudCats.length > 0) setCategories(cloudCats);
    });
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesCat = activeCategory === 'Todos' || p.category === activeCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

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
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-red-50/40 text-slate-800 selection:bg-red-200">
      <Snowfall />

      <div className="bg-gradient-to-r from-red-500 via-rose-500 to-amber-500 text-white text-center py-2 px-4 text-xs md:text-sm font-bold tracking-wide shadow-sm">
        🎄 ENVÍO GRATIS NAVIDEÑO por compras superiores a $250.000 • Juguetes con Tecnología de Otro Nivel 🚀
      </div>

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-sky-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        
           
                    <Link href="/" className="flex items-center shrink-0">
            <img
              src="/logo-Jadar-navidad.png"
              alt="JadarTechtoys"
              className="h-21 md:h-25 w-auto object-contain"
            />
          </Link>


          <div className="flex-1 max-w-md relative order-3 md:order-2 w-full">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Buscar robots, drones, juguetes IA..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2 rounded-full bg-sky-50/90 border border-sky-200 focus:outline-none focus:ring-2 focus:ring-red-400 text-sm text-slate-800 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-2.5 order-2 md:order-3">
            {compareList.length > 0 && (
              <button
                onClick={() => setIsCompareOpen(true)}
                className="flex items-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold px-3.5 py-2 rounded-full text-xs transition"
              >
                <Scale className="w-4 h-4" /> Comparar ({compareList.length})
              </button>
            )}

            <button
              onClick={() => setIsFinderOpen(true)}
              className="flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold px-4 py-2 rounded-full text-sm transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span className="hidden sm:inline">Buscador de Regalos</span>
            </button>

            <Link
              href="/admin"
              className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="Panel Administrador"
            >
              <Settings className="w-5 h-5" />
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-200 transition"
              aria-label="Abrir carrito"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cart.reduce((a, b) => a + b.qty, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 pt-8 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl bg-gradient-to-br from-white via-sky-50/80 to-emerald-50/70 border-2 border-white shadow-xl shadow-sky-100/60 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="max-w-xl space-y-5">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-600 font-extrabold text-xs uppercase tracking-wider">
              🎅 Tecnologia y Colección de Navidad 
            </span>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
              La magia de la Navidad con{' '}
              <span className="text-red-500">juguetes del futuro</span>
            </h1>
            <p className="text-slate-600 text-lg">
              Tienda Tecnologica interactiva Y jueguetes diseñados para sorprender en esta Navidad.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#catalogo"
                className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-red-200 flex items-center gap-2 transition"
              >
                <Rocket className="w-5 h-5" /> Explorar Juguetes
              </a>
              <button
                onClick={() => setIsFinderOpen(true)}
                className="bg-white hover:bg-sky-50 text-slate-800 border border-slate-200 font-bold px-6 py-3.5 rounded-2xl transition shadow-sm"
              >
                ¿Qué regalar? ✨
              </button>
            </div>
          </div>

          <div className="relative w-full max-w-sm">
            <div className="aspect-square rounded-3xl bg-white p-4 shadow-lg border border-sky-100 flex items-center justify-center overflow-hidden">
              <img
                src="https://unsplash.com"
                alt="Juguete Estrella Navidad"
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            <div className="absolute -bottom-3 -left-3 bg-white px-4 py-2 rounded-2xl shadow-md border border-amber-100 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-extrabold text-slate-800">
                Top Ventas Navidad
              </span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/90 rounded-2xl p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">Envíos Rápidos o Recogida</h4>
              <p className="text-xs text-slate-500">Contra entrega o retiro directo en Bucaramanga</p>
            </div>
          </div>
          <div className="bg-white/90 rounded-2xl p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">Garantía Tecnologica Certificada</h4>
              <p className="text-xs text-slate-500">Materiales seguros y soporte especializado</p>
            </div>
          </div>
          <div className="bg-white/90 rounded-2xl p-4 border border-sky-100 flex items-center gap-3 shadow-sm">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">Pagos Flexibles</h4>
              <p className="text-xs text-slate-500">Efectivo, transferencia o contra entrega</p>
            </div>
          </div>
        </div>
      </section>
      <main id="catalogo" className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-black text-slate-800">
            Juguetes 🎁 Tecnologia 
          </h2>
          <div className="flex flex-wrap gap-2">
            {['Todos', 'Televisores', 'Accesorios', 'Jugueteria', 'Gamers', 'Tablet y Celulares'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                    activeCategory === cat
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const isComparing = compareList.some((p) => p.id === product.id);
            const currentStock = product.stock ?? 0;
            const isOutOfStock = currentStock <= 0;

            return (
              <motion.div
                key={product.id}
                whileHover={{ y: -6 }}
                className="bg-white rounded-3xl p-4 border border-sky-100 shadow-md hover:shadow-xl transition flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-sky-50 mb-4 cursor-pointer group"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${
                        isOutOfStock ? 'opacity-50 grayscale' : ''
                      }`}
                    />
                    {isOutOfStock ? (
                      <span className="absolute top-3 left-3 bg-slate-800 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow">
                        Agotado
                      </span>
                    ) : (
                      product.badge && (
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-red-600 text-xs font-extrabold px-3 py-1 rounded-full shadow">
                          {product.badge}
                        </span>
                      )
                    )}
                    <span className="absolute bottom-3 right-3 bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                      {product.ageRange}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-600 uppercase">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-[11px] font-bold text-slate-500 hover:text-sky-600 flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-lg transition"
                      >
                        <Cpu className="w-3 h-3" /> Ficha
                      </button>
                      <button
                        onClick={() => toggleCompare(product)}
                        className={`text-[11px] font-bold px-2 py-1 rounded-lg transition ${
                          isComparing
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-100 text-slate-500 hover:text-sky-600'
                        }`}
                      >
                        {isComparing ? '✓' : '+'} Comp
                      </button>
                    </div>
                  </div>

                  <h3
                    onClick={() => setSelectedProduct(product)}
                    className="text-lg font-extrabold text-slate-800 mt-1.5 cursor-pointer hover:text-red-500 transition"
                  >
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {product.description}
                  </p>
                  {!isOutOfStock && currentStock <= 5 && (
                    <p className="text-[11px] font-bold text-amber-600 mt-1">
                      ⚡ ¡Últimas {currentStock} unidades en bodega!
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    {product.oldPrice && (
                      <span className="text-xs text-slate-400 line-through block">
                        ${product.oldPrice.toLocaleString('es-CO')}
                      </span>
                    )}
                    <span className="text-lg font-black text-slate-900">
                      ${product.price.toLocaleString('es-CO')}
                    </span>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock}
                    className={`px-3.5 py-2.5 rounded-2xl shadow-md transition flex items-center gap-1 font-bold text-xs ${
                      isOutOfStock
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                        : 'bg-red-500 hover:bg-red-600 text-white shadow-red-100'
                    }`}
                  >
                    <Plus className="w-4 h-4" /> {isOutOfStock ? 'Sin stock' : 'Agregar'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-white/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-sky-100 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-xl font-black text-slate-800">
                  Tu Bolsa Navideña 🎄
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-500 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 p-3 rounded-2xl bg-sky-50 border border-sky-100">
                <p className="text-xs font-bold text-slate-700 mb-2">
                  {remainingForFreeShipping === 0
                    ? '🎉 ¡Felicidades! Tienes ENVÍO GRATIS navideño'
                    : `Te faltan $${remainingForFreeShipping.toLocaleString(
                        'es-CO'
                      )} para obtener envío gratis`}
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

              <div className="space-y-3 mt-4 max-h-[28vh] overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <p className="text-slate-500 text-center py-8 text-sm">
                    Aún no has agregado juguetes mágicos a tu bolsa.
                  </p>
                ) : (
                  cart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-sky-50/60 border border-sky-100"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover bg-white"
                        />
                        <div>
                          <h4 className="font-bold text-xs text-slate-800">
                            {product.name}
                          </h4>
                          <p className="text-xs font-extrabold text-emerald-600">
                            ${(product.price * qty).toLocaleString('es-CO')}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={() => updateQty(product.id, -1)}
                              className="w-5 h-5 rounded bg-white border border-slate-200 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold">{qty}</span>
                            <button
                              onClick={() => updateQty(product.id, 1)}
                              className="w-5 h-5 rounded bg-white border border-slate-200 text-xs font-bold"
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
                <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <div>
                    <p className="text-[11px] font-extrabold text-slate-700 uppercase mb-1.5">
                      1. ¿Cómo recibes tu pedido? 🚚
                    </p>
                    <div className="grid grid-cols-2 gap-2">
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
                              : '🏪 Recoge en Punto'}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold text-slate-700 uppercase mb-1.5">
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
                          className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition ${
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

                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      placeholder="Tu nombre completo"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                    {deliveryMethod === 'Envío a Domicilio' && (
                      <div className="grid grid-cols-2 gap-2">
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
              <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                <div className="flex justify-between text-lg font-black text-slate-900">
                  <span>Total:</span>
                  <span>${totalAmount.toLocaleString('es-CO')}</span>
                </div>
                <button
                  onClick={sendWhatsAppOrder}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition"
                >
                  <Send className="w-5 h-5" /> Confirmar Orden y Pedir
                </button>
              </div>
            )}
          </div>
        </div>
      )}
            {/* Botón Flotante Asesoría WhatsApp */}
      <button
        type="button"
        onClick={() => {
          const params = new URLSearchParams({
            phone: '573046729437',
            text: '🎄 ¡Hola JadarTechtoys! Quisiera asesoría sobre un juguete navideño 🎁',
          });
          window.open(
            'https://whatsapp.com' + '/send?' + params.toString(),
            '_blank',
            'noopener,noreferrer'
          );
        }}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-4 py-3.5 rounded-full shadow-xl shadow-emerald-200 transition hover:scale-105"
        aria-label="Asesoría por WhatsApp"
      >
        <Send className="w-5 h-5" />
        <span className="hidden sm:inline text-sm">Asesoría Navideña</span>
      </button>

      {/* Pie de Página (Footer) Luminoso */}
      <footer className="bg-white border-t border-sky-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-500 via-rose-500 to-amber-400 flex items-center justify-center text-white font-black text-lg">
                J
              </div>
              <span className="text-xl font-black bg-gradient-to-r from-red-600 via-rose-500 to-emerald-600 bg-clip-text text-transparent">
                JadarTechtoys
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tienda especializada en juguetes y tecnológia de última generación.
            </p>
            <p className="text-xs font-bold text-slate-700">
              📍 Bucaramanga, Santander • Envíos a toda Colombia 🇨🇴
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Medios de Pago Aceptados 💳
            </h4>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
                Nequi
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-100">
                Bancolombia
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-100">
                Daviplata
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                Efectivo
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
                Pago Contra Entrega
              </span>
            </div>
            <p className="text-xs text-slate-500 pt-1">
              🚚 Domicilios express en Bucaramanga y área metropolitana o recogida en punto físico.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Atención Navideña 🎄
            </h4>
            <p className="text-xs text-slate-600">
              Lunes a Domingo: 8:00 a.m. – 8:00 p.m.
            </p>
            <p className="text-xs font-extrabold text-emerald-600">
              📱 WhatsApp Directo: +57 304 672 9437
            </p>
            <div className="pt-2">
              <Link
                href="/admin"
                className="text-xs font-bold text-slate-400 hover:text-red-500 transition"
              >
                Acceso Administrativo →
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
          © 2026 JadarTechtoys • Todos los derechos reservados • Jugueteria Y Full Tecnología ✨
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
