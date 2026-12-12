import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const DEFAULT_CATEGORIES: Array<string> = [
  'Juguetes',
  'Forros y Vidrios',
  'Cargadores y Cables',
  'Bafles y Audio',
  'Televisores',
  'Accesorios',
  'Tablets y Celulares',
];

export interface Product {
  id: string;
  name: string;
  category: string;
  ageRange: string;
  price: number;
  oldPrice?: number;
  cost: number;
  stock: number;
  image: string;
  badge?: string;
  isStarToy?: boolean;
  description: string;
  specs: {
    battery: string;
    connectivity: string;
    smartFeature: string;
  };
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  customerCity: string;
  customerAddress: string;
  paymentMethod: 'Efectivo' | 'Transferencia' | 'Contra Entrega';
  deliveryMethod: 'Envío a Domicilio' | 'Recoge en Tienda';
  items: Array<{
    productId: string;
    name: string;
    qty: number;
    price: number;
    cost: number;
  }>;
  total: number;
  profit: number;
  status: 'Pendiente' | 'Completado';
}
export const INITIAL_PRODUCTS: Array<Product> = [
  {
    id: 'jt-01',
    name: 'Bafle Cabina Bluetooth RGB Potente',
    category: 'Bafles y Audio',
    ageRange: 'Audio Pro',
    price: 280000,
    oldPrice: 340000,
    cost: 170000,
    stock: 10,
    image: 'https://unsplash.com',
    badge: 'Fiesta Navidad 🔊',
    isStarToy: true,
    description: 'Sonido envolvente de alta potencia con luces LED rítmicas, micrófono inalámbrico y bajos profundos.',
    specs: {
      battery: '8 horas de música continua recargable',
      connectivity: 'Bluetooth 5.3 + USB + MicroSD + Auxiliar',
      smartFeature: 'Función TWS para enlazar 2 bafles en estéreo',
    },
  },
  {
    id: 'jt-02',
    name: 'Smart TV 43" 4K UHD Frameless',
    category: 'Televisores',
    ageRange: 'Hogar Tech',
    price: 1190000,
    oldPrice: 1380000,
    cost: 890000,
    stock: 5,
    image: 'https://unsplash.com',
    badge: 'Súper Promo 📺',
    isStarToy: true,
    description: 'Televisor inteligente sin bordes con resolución 4K HDR, control por voz y apps integradas.',
    specs: {
      battery: 'Conexión directa 110V con ahorro energético',
      connectivity: 'Wi-Fi Dual Band + 3 HDMI + 2 USB + Bluetooth',
      smartFeature: 'Netflix, YouTube, Disney+ y duplicación de pantalla',
    },
  },
  {
    id: 'jt-03',
    name: 'Cargador Rápido 35W Dual USB-C + Cable',
    category: 'Cargadores y Cables',
    ageRange: 'Carga Rápida',
    price: 55000,
    oldPrice: 75000,
    cost: 28000,
    stock: 30,
    image: 'https://unsplash.com',
    badge: 'Carga Turbo ⚡',
    description: 'Adaptador de carga ultra rápida con protección inteligente contra sobrecarga y cable reforzado.',
    specs: {
      battery: 'Salida 35W Power Delivery (0% a 60% en 30 min)',
      connectivity: 'Puerto USB-C + Puerto USB-A',
      smartFeature: 'Chip regulador de temperatura para cuidar tu batería',
    },
  },
  {
    id: 'jt-04',
    name: 'Combo Forro Antigolpes + Vidrio Templado 9D',
    category: 'Forros y Vidrios',
    ageRange: 'iPhone / Samsung / Xiaomi',
    price: 35000,
    oldPrice: 48000,
    cost: 14000,
    stock: 50,
    image: 'https://unsplash.com',
    badge: 'Protección Total 🛡️',
    description: 'Estuche transparente reforzado en las 4 esquinas más vidrio templado cerámico borde a borde.',
    specs: {
      battery: 'No requiere energía',
      connectivity: 'Ajuste preciso para botones y carga inalámbrica',
      smartFeature: 'Dureza 9H anti-rayones y absorción de impactos',
    },
  },
];
export const STORAGE_KEY = 'jadartechtoys_catalog_v4';
export const CATEGORIES_STORAGE_KEY = 'jadartechtoys_categories_v1';
export const ORDERS_STORAGE_KEY = 'jadartechtoys_orders_v1';

function mapRowToProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    ageRange: String(row.age_range || 'Todo público'),
    price: Number(row.price || 0),
    oldPrice: row.old_price ? Number(row.old_price) : undefined,
    cost: Number(row.cost || 0),
    stock: Number(row.stock ?? 0),
    image: String(row.image || ''),
    badge: row.badge ? String(row.badge) : undefined,
    isStarToy: Boolean(row.is_star_toy),
    description: String(row.description || ''),
    specs: (row.specs as Product['specs']) || {
      battery: 'Estándar',
      connectivity: 'Universal',
      smartFeature: 'Garantía JadarTechtoys',
    },
  };
}

function mapProductToRow(p: Product) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    age_range: p.ageRange,
    price: p.price,
    old_price: p.oldPrice ?? null,
    cost: p.cost ?? 0,
    stock: p.stock ?? 0,
    image: p.image,
    badge: p.badge ?? null,
    is_star_toy: p.isStarToy ?? false,
    description: p.description,
    specs: p.specs,
  };
}

export async function fetchProductsCloud(): Promise<Array<Product>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      if (data.length === 0) {
        await supabase.from('products').insert(INITIAL_PRODUCTS.map(mapProductToRow));
        return INITIAL_PRODUCTS;
      }
      return data.map(mapRowToProduct);
    }
  }
  return getStoredProducts();
}

export async function upsertProductCloud(product: Product) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('products').upsert(mapProductToRow(product));
  }
}

export async function deleteProductCloud(id: string) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('products').delete().eq('id', id);
  }
}

export async function fetchCategoriesCloud(): Promise<Array<string>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('name')
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((r) => String(r.name));
    }
  }
  return getStoredCategories();
}

export async function addCategoryCloud(name: string) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('categories').upsert({ name });
  }
}

export async function deleteCategoryCloud(name: string) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('categories').delete().eq('name', name);
  }
}

export async function fetchOrdersCloud(): Promise<Array<OrderRecord>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => ({
        id: String(r.id),
        date: String(r.date),
        customerName: String(r.customer_name),
        customerCity: String(r.customer_city),
        customerAddress: String(r.customer_address),
        paymentMethod: r.payment_method as OrderRecord['paymentMethod'],
        deliveryMethod: r.delivery_method as OrderRecord['deliveryMethod'],
        items: (r.items as OrderRecord['items']) || [],
        total: Number(r.total || 0),
        profit: Number(r.profit || 0),
        status: (r.status as OrderRecord['status']) || 'Pendiente',
      }));
    }
  }
  return getStoredOrders();
}

export async function updateOrderStatusCloud(id: string, status: OrderRecord['status']) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').update({ status }).eq('id', id);
  }
}

export async function registerOrderCloud(order: OrderRecord, updatedProducts: Array<Product>) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').insert({
      id: order.id,
      date: order.date,
      customer_name: order.customerName,
      customer_city: order.customerCity,
      customer_address: order.customerAddress,
      payment_method: order.paymentMethod,
      delivery_method: order.deliveryMethod,
      items: order.items,
      total: order.total,
      profit: order.profit,
      status: order.status,
    });

    for (const bought of order.items) {
      const target = updatedProducts.find((p) => p.id === bought.productId);
      if (target) {
        await supabase
          .from('products')
          .update({ stock: target.stock })
          .eq('id', target.id);
      }
    }
  }
}

export function getStoredCategories(): Array<string> {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!saved) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveStoredCategories(categories: Array<string>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
}

export function getStoredProducts(): Array<Product> {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveStoredProducts(products: Array<Product>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export function getStoredOrders(): Array<OrderRecord> {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: Array<OrderRecord>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function registerOrderAndDeductStock(order: OrderRecord) {
  const currentProducts = getStoredProducts();
  const updatedProducts = currentProducts.map((prod) => {
    const boughtItem = order.items.find((i) => i.productId === prod.id);
    if (!boughtItem) return prod;
    return {
      ...prod,
      stock: Math.max(0, (prod.stock ?? 0) - boughtItem.qty),
    };
  });
  saveStoredProducts(updatedProducts);

  const currentOrders = getStoredOrders();
  saveStoredOrders([order, ...currentOrders]);

  registerOrderCloud(order, updatedProducts);
  return updatedProducts;
  
}
export async function updateOrderCloud(order: OrderRecord) {
  if (isSupabaseConfigured && supabase) {
    await supabase
      .from('orders')
      .update({
        customer_name: order.customerName,
        customer_city: order.customerCity,
        customer_address: order.customerAddress,
        payment_method: order.paymentMethod,
        delivery_method: order.deliveryMethod,
        total: order.total,
        profit: order.profit,
        status: order.status,
      })
      .eq('id', order.id);
  }
}

export async function deleteOrderCloud(id: string) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').delete().eq('id', id);
  }
}

export async function clearAllOrdersCloud() {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').delete().neq('id', '');
  }
}
