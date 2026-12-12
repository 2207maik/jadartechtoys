export const DEFAULT_CATEGORIES: Array<string> = [
  'Juguetes',
  'Forros y Vidrios',
  'Cargadores y Cables',
  'Bafles y Audio',
  'Televisores y Video',
  'Accesorios Tech',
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
    category: 'Televisores y Video',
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
  return updatedProducts;
}
