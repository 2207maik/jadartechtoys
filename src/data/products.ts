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

export interface SubcategoryItem {
  id: string;
  categoryName: string;
  name: string;
}

export const DEFAULT_SUBCATEGORIES: Array<SubcategoryItem> = [
  { id: 'sub-1', categoryName: 'Juguetes', name: 'Muñecas' },
  { id: 'sub-2', categoryName: 'Juguetes', name: 'Muñecos' },
  { id: 'sub-3', categoryName: 'Juguetes', name: 'Monopatín' },
  { id: 'sub-4', categoryName: 'Juguetes', name: 'Scooter eléctricos' },
  { id: 'sub-5', categoryName: 'Tablets y Celulares', name: 'iPhone' },
  { id: 'sub-6', categoryName: 'Tablets y Celulares', name: 'Samsung' },
  { id: 'sub-7', categoryName: 'Tablets y Celulares', name: 'Xiaomi' },
  { id: 'sub-8', categoryName: 'Tablets y Celulares', name: 'Tablets' },
];

export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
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

export const INITIAL_PRODUCTS: Array<Product> = [];

export const STORAGE_KEY = 'jadartechtoys_catalog_v5';
export const CATEGORIES_STORAGE_KEY = 'jadartechtoys_categories_v2';
export const SUBCATEGORIES_STORAGE_KEY = 'jadartechtoys_subcategories_v1';
export const ORDERS_STORAGE_KEY = 'jadartechtoys_orders_v2';
function mapRowToProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    subcategory: row.subcategory ? String(row.subcategory) : undefined,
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
    subcategory: p.subcategory ?? null,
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
      const mapped = data.map(mapRowToProduct);
      saveStoredProducts(mapped);
      return mapped;
    }
  }
  return getStoredProducts();
}

export async function upsertProductCloud(product: Product): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('products')
      .upsert(mapProductToRow(product), { onConflict: 'id' });

    if (error) {
      console.error('Error guardando producto en Supabase:', error.message);
      return false;
    }
    return true;
  }
  return false;
}

export async function deleteProductCloud(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    return !error;
  }
  return false;
}

export async function fetchCategoriesCloud(): Promise<Array<string>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('name')
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      const names = data.map((r) => String(r.name));
      saveStoredCategories(names);
      return names;
    }
  }
  return getStoredCategories();
}

export async function addCategoryCloud(name: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('categories')
      .upsert({ name }, { onConflict: 'name' });
    return !error;
  }
  return false;
}

export async function deleteCategoryCloud(name: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('name', name);
    return !error;
  }
  return false;
}

export async function fetchSubcategoriesCloud(): Promise<Array<SubcategoryItem>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('subcategories')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      const mapped = data.map((r) => ({
        id: String(r.id),
        categoryName: String(r.category_name),
        name: String(r.name),
      }));
      saveStoredSubcategories(mapped);
      return mapped;
    }
  }
  return getStoredSubcategories();
}

export async function addSubcategoryCloud(item: SubcategoryItem): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('subcategories')
      .upsert(
        { id: item.id, category_name: item.categoryName, name: item.name },
        { onConflict: 'id' }
      );
    return !error;
  }
  return false;
}

export async function deleteSubcategoryCloud(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('subcategories').delete().eq('id', id);
    return !error;
  }
  return false;
}
export async function fetchOrdersCloud(): Promise<Array<OrderRecord>> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mapped = data.map((r) => ({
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
      saveStoredOrders(mapped);
      return mapped;
    }
  }
  return getStoredOrders();
}

export async function updateOrderStatusCloud(id: string, status: OrderRecord['status']) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('orders').update({ status }).eq('id', id);
  }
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

export function getStoredSubcategories(): Array<SubcategoryItem> {
  if (typeof window === 'undefined') return DEFAULT_SUBCATEGORIES;
  try {
    const saved = localStorage.getItem(SUBCATEGORIES_STORAGE_KEY);
    if (!saved) return DEFAULT_SUBCATEGORIES;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SUBCATEGORIES;
  } catch {
    return DEFAULT_SUBCATEGORIES;
  }
}

export function saveStoredSubcategories(items: Array<SubcategoryItem>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SUBCATEGORIES_STORAGE_KEY, JSON.stringify(items));
}

export function getStoredProducts(): Array<Product> {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : INITIAL_PRODUCTS;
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
