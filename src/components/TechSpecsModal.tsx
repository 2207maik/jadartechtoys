'use client';

import { X, Cpu, BatteryCharging, Wifi, Sparkles, Plus, Scale } from 'lucide-react';
import { Product } from '../data/products';

interface Props {
  product: Product | null;
  compareList: Product[];
  isCompareOpen: boolean;
  onClose: () => void;
  onCloseCompare: () => void;
  onAddToCart: (p: Product) => void;
  onToggleCompare: (p: Product) => void;
}

export default function TechSpecsModal({
  product,
  compareList,
  isCompareOpen,
  onClose,
  onCloseCompare,
  onAddToCart,
  onToggleCompare,
}: Props) {
  if (isCompareOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 backdrop-blur-md p-4">
        <div className="relative w-full max-w-4xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl border-2 border-sky-100 max-h-[90vh] overflow-y-auto">
          <button
            onClick={onCloseCompare}
            className="absolute right-5 top-5 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-red-50 hover:text-red-500 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-sky-600 font-bold text-xs uppercase tracking-wider mb-1">
            <Scale className="w-4 h-4" /> Comparador Inteligente JadarTechtoys
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-6">
            Compara especificaciones lado a lado
          </h3>

          {compareList.length === 0 ? (
            <p className="text-slate-500 text-center py-10">
              Selecciona hasta 3 juguetes con el botón &quot;Comparar&quot; en el catálogo.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {compareList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-sky-50/50 border border-sky-100 p-4 flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-40 object-cover rounded-xl bg-white mb-3"
                    />
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      {item.ageRange}
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-2">
                      {item.name}
                    </h4>
                    <p className="text-lg font-black text-red-500 mt-1">
                      ${item.price.toLocaleString('es-CO')}
                    </p>

                    <div className="mt-4 space-y-2.5 text-xs text-slate-600 border-t border-sky-100 pt-3">
                      <div>
                        <strong className="text-slate-800 block">🔋 Energía:</strong>
                        {item.specs?.battery || 'Batería recargable de larga duración'}
                      </div>
                      <div>
                        <strong className="text-slate-800 block">📡 Conectividad:</strong>
                        {item.specs?.connectivity || 'Control inalámbrico inteligente'}
                      </div>
                      <div>
                        <strong className="text-slate-800 block">✨ Tecnología clave:</strong>
                        {item.specs?.smartFeature || 'Sensores interactivos avanzados'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-sky-100 flex gap-2">
                    <button
                      onClick={() => {
                        onAddToCart(item);
                        onCloseCompare();
                      }}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-xl text-xs transition"
                    >
                      Elegir regalo
                    </button>
                    <button
                      onClick={() => onToggleCompare(item)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-red-500 text-xs font-bold"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl border-2 border-red-100">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-red-50 hover:text-red-500 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="aspect-square rounded-2xl bg-sky-50 overflow-hidden border border-sky-100">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                {product.category}
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                {product.ageRange}
              </span>
            </div>

            <h3 className="text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h3>
            <p className="text-sm text-slate-600">{product.description}</p>

            <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs">
              <div className="flex items-start gap-2.5">
                <BatteryCharging className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Batería: </span>
                  <span className="text-slate-600">
                    {product.specs?.battery || 'Batería recargable incluida'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Wifi className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Conexión: </span>
                  <span className="text-slate-600">
                    {product.specs?.connectivity || 'Sistema inalámbrico seguro'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Cpu className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Tecnología: </span>
                  <span className="text-slate-600">
                    {product.specs?.smartFeature || 'Sensores interactivos'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <div>
                {product.oldPrice && (
                  <span className="text-xs text-slate-400 line-through block">
                    ${product.oldPrice.toLocaleString('es-CO')}
                  </span>
                )}
                <span className="text-2xl font-black text-slate-900">
                  ${product.price.toLocaleString('es-CO')}
                </span>
              </div>

              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="bg-red-500 hover:bg-red-600 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-red-200 flex items-center gap-2 text-sm transition"
              >
                <Plus className="w-4 h-4" /> Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
