'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  ArrowLeft,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Package,
  Upload,
  Image as ImageIcon,
  Lock,
  Warehouse,
  TrendingUp,
  LogOut,
  DollarSign,
  ShoppingBag,
  Check,
  Pencil,
  Download,
  X,
  Tag,
} from 'lucide-react';
import {
  Product,
  OrderRecord,
  SubcategoryItem,
  INITIAL_PRODUCTS,
  DEFAULT_CATEGORIES,
  DEFAULT_SUBCATEGORIES,
  getStoredProducts,
  saveStoredProducts,
  getStoredCategories,
  saveStoredCategories,
  getStoredSubcategories,
  saveStoredSubcategories,
  getStoredOrders,
  saveStoredOrders,
  fetchProductsCloud,
  upsertProductCloud,
  deleteProductCloud,
  fetchCategoriesCloud,
  addCategoryCloud,
  deleteCategoryCloud,
  fetchSubcategoriesCloud,
  addSubcategoryCloud,
  deleteSubcategoryCloud,
  fetchOrdersCloud,
  updateOrderStatusCloud,
  updateOrderCloud,
  deleteOrderCloud,
  clearAllOrdersCloud,
} from '../../data/products';

const ADMIN_PIN = '2702';

export default function JadarAdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [activeTab, setActiveTab] = useState<'productos' | 'bodega' | 'contabilidad'>('productos');
  const [products, setProducts] = useState<Array<Product>>([]);
  const [categories, setCategories] = useState<Array<string>>(DEFAULT_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [subcategories, setSubcategories] = useState<Array<SubcategoryItem>>(DEFAULT_SUBCATEGORIES);
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [subcategory, setSubcategory] = useState<string>('');
  const [orders, setOrders] = useState<Array<OrderRecord>>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Juguetes');
  const [ageRange, setAgeRange] = useState('Todo público');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('10');
  const [badge, setBadge] = useState('Top Navidad 🎄');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [battery, setBattery] = useState('Batería de larga duración / Carga rápida');
  const [connectivity, setConnectivity] = useState('Compatibilidad universal');
  const [smartFeature, setSmartFeature] = useState('Garantía certificada JadarTechtoys');

  useEffect(() => {
    const auth = sessionStorage.getItem('jadar_admin_auth');
    if (auth === 'true') setIsAuthenticated(true);
    setProducts(getStoredProducts());
    setCategories(getStoredCategories());
    setSubcategories(getStoredSubcategories());
    setOrders(getStoredOrders());

    fetchProductsCloud().then(setProducts);
    fetchCategoriesCloud().then(setCategories);
    fetchSubcategoriesCloud().then(setSubcategories);
    fetchOrdersCloud().then(setOrders);
  }, []);
  const handlePinChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    setPinInput(clean);
    setAuthError(false);

    if (clean.length === 4) {
      if (clean === ADMIN_PIN) {
        setIsAuthenticated(true);
        sessionStorage.setItem('jadar_admin_auth', 'true');
      } else {
        setAuthError(true);
        setTimeout(() => setPinInput(''), 500);
      }
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('jadar_admin_auth');
    setPinInput('');
  };

  const notifySaved = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleAddCategory = () => {
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCategory(clean);
      setNewCategoryName('');
      return;
    }
    const updated = [...categories, clean];
    setCategories(updated);
    saveStoredCategories(updated);
    addCategoryCloud(clean);
    setCategory(clean);
    setSubcategory('');
    setNewCategoryName('');
    notifySaved();
  };

  const handleDeleteCategory = (catToRemove: string) => {
    if (categories.length <= 1) return;
    const updated = categories.filter((c) => c !== catToRemove);
    setCategories(updated);
    saveStoredCategories(updated);
    deleteCategoryCloud(catToRemove);
    if (category === catToRemove) {
      setCategory(updated[0]);
      setSubcategory('');
    }
    notifySaved();
  };

  const handleAddSubcategory = () => {
    const clean = newSubcategoryName.trim();
    if (!clean) return;
    const exists = subcategories.find(
      (s) => s.categoryName === category && s.name.toLowerCase() === clean.toLowerCase()
    );
    if (exists) {
      setSubcategory(exists.name);
      setNewSubcategoryName('');
      return;
    }
    const newItem: SubcategoryItem = {
      id: `sub-${Date.now()}`,
      categoryName: category,
      name: clean,
    };
    const updated = [...subcategories, newItem];
    setSubcategories(updated);
    saveStoredSubcategories(updated);
    addSubcategoryCloud(newItem);
    setSubcategory(clean);
    setNewSubcategoryName('');
    notifySaved();
  };

  const handleDeleteSubcategory = (idToRemove: string, subName: string) => {
    const updated = subcategories.filter((s) => s.id !== idToRemove);
    setSubcategories(updated);
    saveStoredSubcategories(updated);
    deleteSubcategoryCloud(idToRemove);
    if (subcategory === subName) setSubcategory('');
    notifySaved();
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory(categories[0] || 'Juguetes');
    setSubcategory('');
    setAgeRange('Todo público');
    setPrice('');
    setOldPrice('');
    setCost('');
    setStock('10');
    setBadge('Top Navidad 🎄');
    setImageUrl('');
    setDescription('');
    setBattery('Batería de larga duración / Carga rápida');
    setConnectivity('Compatibilidad universal');
    setSmartFeature('Garantía certificada JadarTechtoys');
  };

  const startEditing = (item: Product) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setSubcategory(item.subcategory || '');
    setAgeRange(item.ageRange);
    setPrice(String(item.price));
    setOldPrice(item.oldPrice ? String(item.oldPrice) : '');
    setCost(item.cost ? String(item.cost) : '');
    setStock(String(item.stock ?? 0));
    setBadge(item.badge || '');
    setImageUrl(item.image);
    setDescription(item.description);
    setBattery(item.specs?.battery || 'Batería de larga duración');
    setConnectivity(item.specs?.connectivity || 'Compatibilidad universal');
    setSmartFeature(item.specs?.smartFeature || 'Garantía certificada');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 650;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setImageUrl(optimizedDataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const numPrice = Number(price);
    const productData: Product = {
      id: editingId || `jt-${Date.now()}`,
      name,
      category,
      subcategory: subcategory.trim() || undefined,
      ageRange,
      price: numPrice,
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      cost: cost ? Number(cost) : Math.round(numPrice * 0.6),
      stock: Number(stock) || 0,
      image:
        imageUrl.trim() ||
        'https://unsplash.com',
      badge: badge.trim() || undefined,
      description:
        description.trim() ||
        'Producto tecnológico seleccionado por JadarTechtoys.',
      specs: {
        battery,
        connectivity,
        smartFeature,
      },
    };

    const okCloud = await upsertProductCloud(productData);
    if (!okCloud) {
      alert('⚠️ No se pudo guardar en la nube. Revisa tu conexión o las claves de Supabase en Vercel.');
    }

    const updated = editingId
      ? products.map((p) => (p.id === editingId ? productData : p))
      : [productData, ...products];

    setProducts(updated);
    saveStoredProducts(updated);
    notifySaved();
    resetForm();
  };

  const adjustStock = (id: string, delta: number) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, stock: Math.max(0, (p.stock ?? 0) + delta) } : p
    );
    setProducts(updated);
    saveStoredProducts(updated);
    const changed = updated.find((p) => p.id === id);
    if (changed) upsertProductCloud(changed);
    notifySaved();
  };

  const toggleOrderStatus = (id: string) => {
    const updated = orders.map((o) =>
      o.id === id
        ? {
            ...o,
            status:
              o.status === 'Pendiente'
                ? ('Completado' as const)
                : ('Pendiente' as const),
          }
        : o
    );
    setOrders(updated);
    saveStoredOrders(updated);
    const changedOrder = updated.find((o) => o.id === id);
    if (changedOrder) updateOrderStatusCloud(id, changedOrder.status);
    notifySaved();
  };

  const handleDeleteOrder = (id: string) => {
    if (!window.confirm('¿Eliminar esta orden de prueba de la contabilidad?')) return;
    const updated = orders.filter((o) => o.id !== id);
    setOrders(updated);
    saveStoredOrders(updated);
    deleteOrderCloud(id);
    notifySaved();
  };

  const handleResetAllOrders = () => {
    if (!window.confirm('⚠️ ¿Estás seguro de borrar TODAS las ventas de prueba y dejar la contabilidad en $0?')) return;
    setOrders([]);
    saveStoredOrders([]);
    clearAllOrdersCloud();
    notifySaved();
  };

  const handleSaveOrderEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const updated = orders.map((o) => (o.id === editingOrder.id ? editingOrder : o));
    setOrders(updated);
    saveStoredOrders(updated);
    updateOrderCloud(editingOrder);
    setEditingOrder(null);
    notifySaved();
  };
  const exportAccountingCSV = () => {
    if (orders.length === 0) return;
    const headers = [
      'Orden',
      'Fecha',
      'Cliente',
      'Ciudad',
      'Direccion',
      'Modalidad Entrega',
      'Medio de Pago',
      'Productos',
      'Total Venta (COP)',
      'Ganancia Neta (COP)',
      'Estado',
    ];
    const rows = orders.map((o) => [
      o.id,
      `"${o.date}"`,
      `"${o.customerName}"`,
      `"${o.customerCity}"`,
      `"${o.customerAddress}"`,
      `"${o.deliveryMethod}"`,
      `"${o.paymentMethod}"`,
      `"${o.items.map((i) => `${i.qty}x ${i.name}`).join(' | ')}"`,
      o.total,
      o.profit,
      o.status,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Contabilidad_JadarTechtoys_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveStoredProducts(updated);
    deleteProductCloud(id);
    if (editingId === id) resetForm();
    notifySaved();
  };

  const handleReset = () => {
    setProducts(INITIAL_PRODUCTS);
    saveStoredProducts(INITIAL_PRODUCTS);
    setCategories(DEFAULT_CATEGORIES);
    saveStoredCategories(DEFAULT_CATEGORIES);
    setSubcategories(DEFAULT_SUBCATEGORIES);
    saveStoredSubcategories(DEFAULT_SUBCATEGORIES);
    resetForm();
    notifySaved();
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-red-50/50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl border-2 border-red-100 space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-red-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-red-200">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Acceso Admin • PIN
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Ingresa tu PIN de 4 dígitos de JadarTechtoys
            </p>
          </div>

          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={pinInput}
            onChange={(e) => handlePinChange(e.target.value)}
            className="w-40 mx-auto block px-4 py-3 rounded-2xl bg-sky-50 border-2 border-sky-200 text-center text-2xl tracking-[0.5em] font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-400"
          />

          <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(
              (digit, idx) =>
                digit === '' ? (
                  <div key={idx} />
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      digit === '⌫'
                        ? setPinInput((p) => p.slice(0, -1))
                        : handlePinChange(pinInput + digit)
                    }
                    className="h-11 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 font-extrabold text-slate-700 transition"
                  >
                    {digit}
                  </button>
                )
            )}
          </div>

          {authError && (
            <p className="text-xs font-bold text-red-500">
              PIN incorrecto. Intenta de nuevo.
            </p>
          )}

          <Link
            href="/"
            className="inline-block text-xs font-bold text-slate-500 hover:text-red-500 pt-2"
          >
            ← Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalProfit = orders.reduce((acc, o) => acc + o.profit, 0);
  const warehouseValue = products.reduce(
    (acc, p) => acc + (p.cost ?? 0) * (p.stock ?? 0),
    0
  );
  const totalUnitsInStock = products.reduce((acc, p) => acc + (p.stock ?? 0), 0);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-sky-50 via-white to-emerald-50/30 text-slate-800 p-3 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-3xl shadow-sm border border-sky-100 mb-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo-jadar-navidad.png"
              alt="JadarTechtoys"
              className="h-11 sm:h-12 w-auto object-contain"
            />
            <div>
              <h1 className="text-base sm:text-xl font-black text-slate-900">
                Panel Empresarial
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Catálogo, subcategorías, bodega y contabilidad
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full">
                <CheckCircle2 className="w-4 h-4" /> Guardado
              </span>
            )}
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-extrabold text-white bg-emerald-500 hover:bg-emerald-600 px-3.5 py-2.5 rounded-xl shadow-sm transition"
            >
              <ArrowLeft className="w-4 h-4" /> Ver Tienda
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-red-50 hover:text-red-500 px-3 py-2.5 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          <button
            onClick={() => setActiveTab('productos')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 transition ${
              activeTab === 'productos'
                ? 'bg-red-500 text-white shadow-md shadow-red-200'
                : 'bg-white text-slate-600 border border-sky-100 hover:bg-sky-50'
            }`}
          >
            <Package className="w-4 h-4" /> Catálogo y Categorías
          </button>
          <button
            onClick={() => setActiveTab('bodega')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 transition ${
              activeTab === 'bodega'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-200'
                : 'bg-white text-slate-600 border border-sky-100 hover:bg-sky-50'
            }`}
          >
            <Warehouse className="w-4 h-4" /> Bodega ({totalUnitsInStock} unds)
          </button>
          <button
            onClick={() => setActiveTab('contabilidad')}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 transition ${
              activeTab === 'contabilidad'
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                : 'bg-white text-slate-600 border border-sky-100 hover:bg-sky-50'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Contabilidad ({orders.length} ventas)
          </button>
        </div>

        {activeTab === 'productos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            <form
              onSubmit={handleSaveProduct}
              className="bg-white p-5 sm:p-6 rounded-3xl shadow-md border border-sky-100 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase">
                  <Sparkles className="w-4 h-4" />
                  {editingId ? 'Editando Producto' : 'Nuevo Producto'}
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-bold text-slate-400 hover:text-red-500 flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Cancelar
                  </button>
                )}
              </div>

              <h2 className="text-lg font-black text-slate-900">
                {editingId ? 'Actualizar Producto' : 'Agregar Producto Tech'}
              </h2>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nombre del producto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Scooter Eléctrico / iPhone 15 Pro"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-red-500" /> Categoría Principal
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setSubcategory('');
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-800"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Nueva categoría (ej. Audífonos)"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold transition"
                    >
                      + Crear
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <label className="text-xs font-extrabold text-slate-700 block">
                    Subcategoría de {category} (Opcional)
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    <option value="">-- Sin subcategoría --</option>
                    {subcategories
                      .filter((s) => s.categoryName === category)
                      .map((sub) => (
                        <option key={sub.id} value={sub.name}>
                          {sub.name}
                        </option>
                      ))}
                  </select>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder={`Nueva en ${category} (ej. Muñecas)`}
                      value={newSubcategoryName}
                      onChange={(e) => setNewSubcategoryName(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubcategory}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold transition"
                    >
                      + Sub
                    </button>
                  </div>

                  {subcategories.filter((s) => s.categoryName === category).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {subcategories
                        .filter((s) => s.categoryName === category)
                        .map((sub) => (
                          <span
                            key={sub.id}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold"
                          >
                            {sub.name}
                            <button
                              type="button"
                              onClick={() => handleDeleteSubcategory(sub.id, sub.name)}
                              className="text-slate-400 hover:text-red-500 font-black"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Detalle / Compatibilidad
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Universal / 6-12 años"
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Stock en Bodega *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Precio Venta (COP) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="250000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Costo Compra (Contable)
                  </label>
                  <input
                    type="number"
                    placeholder="150000"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Precio Anterior (Oferta)
                  </label>
                  <input
                    type="number"
                    placeholder="310000"
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Etiqueta navideña
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200">
                <label className="text-xs font-extrabold text-sky-800 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-sky-600" /> Foto Real del Producto
                </label>

                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-white border-2 border-dashed border-sky-300 hover:border-red-400 text-xs font-bold text-slate-700 cursor-pointer transition">
                  <Upload className="w-4 h-4 text-red-500" />
                  <span>Subir desde PC o Celular</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  placeholder="O pega URL / ruta (ej. /foto.jpg)"
                  value={
                    imageUrl.startsWith('data:')
                      ? '✅ Imagen cargada desde dispositivo'
                      : imageUrl
                  }
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs"
                />

                {imageUrl && (
                  <div className="relative mt-2 rounded-xl overflow-hidden bg-white border border-sky-100 h-28">
                    <img
                      src={imageUrl}
                      alt="Vista previa"
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Descripción corta
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200 text-sm"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-extrabold text-sky-600 uppercase">
                  Especificaciones Técnicas
                </p>
                <input
                  type="text"
                  placeholder="Potencia / Batería"
                  value={battery}
                  onChange={(e) => setBattery(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Conectividad / Compatibilidad"
                  value={connectivity}
                  onChange={(e) => setConnectivity(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Característica destacada"
                  value={smartFeature}
                  onChange={(e) => setSmartFeature(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 text-sm transition"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Guardar Cambios' : 'Publicar en JadarTechtoys'}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-5">
              <div className="bg-white p-4 rounded-2xl border border-sky-100 shadow-sm">
                <p className="text-xs font-extrabold text-slate-700 uppercase mb-2.5">
                  Categorías Activas en la Tienda (clic en × para quitar)
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold"
                    >
                      {cat}
                      {categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="text-slate-400 hover:text-red-500 font-black"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">
                  Catálogo Activo ({products.length} productos)
                </h2>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-xl"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restaurar demo
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-4 rounded-2xl border border-sky-100 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover bg-sky-50"
                      />
                                            <div>
                        <span className="text-[10px] font-bold uppercase text-sky-600">
                          {item.category}
                          {item.subcategory ? ` › ${item.subcategory}` : ''} • Stock: {item.stock ?? 0}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900">
                          {item.name}
                        </h3>
                        <p className="text-sm font-black text-emerald-600">
                          ${item.price.toLocaleString('es-CO')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEditing(item)}
                        className="p-2.5 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-500 hover:text-white transition"
                        title="Editar producto"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'bodega' && (
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border border-sky-100 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Control de Bodega en Tiempo Real 📦
                </h2>
                <p className="text-xs text-slate-500">
                  Cada venta desde la tienda descuenta automáticamente las unidades aquí
                </p>
              </div>
              <div className="bg-sky-50 px-4 py-2 rounded-2xl border border-sky-100 text-xs font-extrabold text-sky-800">
                Capital en Bodega: ${warehouseValue.toLocaleString('es-CO')}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                    <th className="py-3 px-2">Producto</th>
                    <th className="py-3 px-2">Costo Unit.</th>
                    <th className="py-3 px-2">Precio Venta</th>
                    <th className="py-3 px-2">Estado</th>
                    <th className="py-3 px-2 text-right">Ajustar Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const currentStock = p.stock ?? 0;
                    return (
                      <tr key={p.id} className="hover:bg-sky-50/40">
                        <td className="py-3 px-2 font-bold text-slate-800 flex items-center gap-2.5">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                          />
                          <span className="line-clamp-1">{p.name}</span>
                        </td>
                        <td className="py-3 px-2 text-slate-500">
                          ${(p.cost ?? 0).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-800">
                          ${p.price.toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 px-2">
                          {currentStock === 0 ? (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-red-100 text-red-600">
                              Agotado (0)
                            </span>
                          ) : currentStock <= 3 ? (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-700">
                              Bajo ({currentStock})
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-700">
                              Disponible ({currentStock})
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-right">
                          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                            <button
                              onClick={() => adjustStock(p.id, -1)}
                              className="w-7 h-7 rounded-lg bg-white font-black text-slate-700 hover:bg-red-50 hover:text-red-500"
                            >
                              -
                            </button>
                            <span className="w-7 text-center font-black text-xs sm:text-sm">
                              {currentStock}
                            </span>
                            <button
                              onClick={() => adjustStock(p.id, 1)}
                              className="w-7 h-7 rounded-lg bg-white font-black text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
                            >
                              +
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'contabilidad' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-sky-100 shadow-sm">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-emerald-500" /> Ventas Totales
                </span>
                <p className="text-lg sm:text-2xl font-black text-slate-900 mt-1.5">
                  ${totalRevenue.toLocaleString('es-CO')}
                </p>
              </div>
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-sky-100 shadow-sm">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-sky-500" /> Ganancia Neta
                </span>
                <p className="text-lg sm:text-2xl font-black text-emerald-600 mt-1.5">
                  ${totalProfit.toLocaleString('es-CO')}
                </p>
              </div>
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-sky-100 shadow-sm">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
                  <ShoppingBag className="w-4 h-4 text-red-500" /> Pedidos
                </span>
                <p className="text-lg sm:text-2xl font-black text-slate-900 mt-1.5">
                  {orders.length}
                </p>
              </div>
              <div className="bg-white p-4 sm:p-5 rounded-3xl border border-sky-100 shadow-sm">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
                  <Warehouse className="w-4 h-4 text-amber-500" /> Bodega (Costo)
                </span>
                <p className="text-lg sm:text-2xl font-black text-slate-900 mt-1.5">
                  ${warehouseValue.toLocaleString('es-CO')}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-sky-100 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Historial de Ventas, Pagos y Entregas 🧾
                </h3>
                {orders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={exportAccountingCSV}
                      className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl shadow-sm transition"
                    >
                      <Download className="w-4 h-4" /> Excel (CSV)
                    </button>
                    <button
                      onClick={handleResetAllOrders}
                      className="flex items-center gap-1.5 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white border border-red-200 text-xs font-extrabold px-3.5 py-2 rounded-xl transition"
                    >
                      <RotateCcw className="w-4 h-4" /> Reiniciar Ventas
                    </button>
                  </div>
                )}
              </div>

              {orders.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Contabilidad en cero ($0). Cuando registres una venta en la tienda, aparecerá aquí automáticamente.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 uppercase text-slate-400">
                        <th className="py-3 px-2">Orden / Fecha</th>
                        <th className="py-3 px-2">Cliente</th>
                        <th className="py-3 px-2">Productos</th>
                        <th className="py-3 px-2">Pago y Entrega</th>
                        <th className="py-3 px-2">Total / Utilidad</th>
                        <th className="py-3 px-2 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-sky-50/40">
                          <td className="py-3 px-2">
                            <span className="font-black text-slate-900 block">
                              {ord.id}
                            </span>
                            <span className="text-slate-400">{ord.date}</span>
                          </td>
                          <td className="py-3 px-2">
                            <span className="font-bold text-slate-800 block">
                              {ord.customerName}
                            </span>
                            <span className="text-slate-500">
                              {ord.customerCity} • {ord.customerAddress}
                            </span>
                          </td>
                          <td className="py-3 px-2 space-y-0.5">
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="text-slate-700">
                                {it.qty}x {it.name}
                              </div>
                            ))}
                          </td>
                          <td className="py-3 px-2">
                            <span className="font-extrabold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md inline-block mb-1">
                              💳 {ord.paymentMethod}
                            </span>
                            <span className="block text-slate-600 font-semibold">
                              🚚 {ord.deliveryMethod}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <span className="font-black text-slate-900 block">
                              ${ord.total.toLocaleString('es-CO')}
                            </span>
                            <span className="text-emerald-600 font-bold">
                              +${ord.profit.toLocaleString('es-CO')} gan.
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => toggleOrderStatus(ord.id)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-extrabold transition ${
                                  ord.status === 'Completado'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700 hover:bg-emerald-50'
                                }`}
                              >
                                {ord.status === 'Completado' && (
                                  <Check className="w-3 h-3" />
                                )}
                                {ord.status}
                              </button>
                              <button
                                onClick={() => setEditingOrder(ord)}
                                className="p-1.5 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-500 hover:text-white transition"
                                title="Editar orden"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteOrder(ord.id)}
                                className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition"
                                title="Eliminar orden"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <form
              onSubmit={handleSaveOrderEdit}
              className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-sky-100 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-slate-900">
                  Editar Orden {editingOrder.id}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Cliente
                  </label>
                  <input
                    type="text"
                    value={editingOrder.customerName}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        customerName: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Medio de Pago
                    </label>
                    <select
                      value={editingOrder.paymentMethod}
                      onChange={(e) =>
                        setEditingOrder({
                          ...editingOrder,
                          paymentMethod: e.target
                            .value as OrderRecord['paymentMethod'],
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200"
                    >
                      <option value="Transferencia">Transferencia</option>
                      <option value="Efectivo">Efectivo</option>
                      <option value="Contra Entrega">Contra Entrega</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Entrega
                    </label>
                    <select
                      value={editingOrder.deliveryMethod}
                      onChange={(e) =>
                        setEditingOrder({
                          ...editingOrder,
                          deliveryMethod: e.target
                            .value as OrderRecord['deliveryMethod'],
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200"
                    >
                      <option value="Envío a Domicilio">Envío a Domicilio</option>
                      <option value="Recoge en Tienda">Recoge en Tienda</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Total Venta (COP)
                    </label>
                    <input
                      type="number"
                      value={editingOrder.total}
                      onChange={(e) =>
                        setEditingOrder({
                          ...editingOrder,
                          total: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Ganancia Neta (COP)
                    </label>
                    <input
                      type="number"
                      value={editingOrder.profit}
                      onChange={(e) =>
                        setEditingOrder({
                          ...editingOrder,
                          profit: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-sky-50/70 border border-sky-200"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-2xl text-sm transition"
              >
                Guardar Cambios
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

