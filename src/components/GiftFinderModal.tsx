'use client';

import { useState } from 'react';
import { Sparkles, X, Gift } from 'lucide-react';
import { Product } from '../data/products';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  products: Array<Product>;
  categories: Array<string>;
  onAddToCart: (p: Product) => void;
}

export default function GiftFinderModal({
  isOpen,
  onClose,
  products,
  categories,
  onAddToCart,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  if (!isOpen) return null;

  const recommended =
    selectedCategory === 'Todos'
      ? products.slice(0, 3)
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-md p-4">
      <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border-2 border-red-100 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-red-50 hover:text-red-500 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" /> Asistente Navideño Tech
        </div>
        <h3 className="text-2xl font-extrabold text-slate-800 mb-4">
          Encuentra el regalo o accesorio ideal
        </h3>

        <p className="text-sm text-slate-600 mb-3">¿Qué estás buscando hoy?</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {['Todos', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-red-500 text-white shadow-md shadow-red-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-red-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {recommended.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              Aún no hay productos en esta categoría.
            </p>
          ) : (
            recommended.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-sky-50/70 border border-sky-100"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover bg-white"
                  />
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">
                      {item.name}
                    </h4>
                    <span className="text-xs font-semibold text-emerald-600">
                      ${item.price.toLocaleString('es-CO')}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onAddToCart(item);
                    onClose();
                  }}
                  disabled={(item.stock ?? 0) <= 0}
                  className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-bold px-3 py-2 rounded-xl transition"
                >
                  <Gift className="w-4 h-4" /> Elegir
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
