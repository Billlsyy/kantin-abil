import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatRupiah, getStallName } from '../data/seedData';
import type { MenuItem, MenuVariant } from '../types/canteen';
import { SafeImage } from './SafeImage';

interface MenuDetailModalProps {
  menu: MenuItem | null;
  onClose: () => void;
  onAddToCart: (menu: MenuItem, variant: MenuVariant, quantity: number, note: string) => void;
}

export function MenuDetailModal({ menu, onClose, onAddToCart }: MenuDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!menu) return;
    setSelectedVariantId(menu.variants[0]?.id ?? 'standar');
    setQuantity(1);
    setNote('');
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menu, onClose]);

  if (!menu) return null;

  const variants =
    menu.variants.length > 0
      ? menu.variants
      : [{ id: 'standar', label: 'Standar', priceDelta: 0 }];
  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const unitPrice = Math.max(1000, menu.price + selectedVariant.priceDelta);
  const subtotal = unitPrice * quantity;

  const handleSubmit = () => {
    if (!menu.available) return;
    onAddToCart(menu, selectedVariant, quantity, note);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141816]/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-detail-title"
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden border border-[#E2E5E2] max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          {menu.image ? (
            <div className="aspect-[16/10] w-full bg-[#EFEFEE] overflow-hidden">
              <SafeImage src={menu.image} alt={menu.name} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="h-14 border-b border-[#EFEFEE]" />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail menu"
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 border border-[#E2E5E2] text-[#141816] inline-flex items-center justify-center hover:bg-[#EFEFEE] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B56]">
              <span>{getStallName(menu.stallId)}</span>
              <span aria-hidden="true">·</span>
              <span>{menu.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Estimasi {menu.prepMinutes} menit</span>
            </div>
            <h2
              id="menu-detail-title"
              className="mt-1.5 text-xl sm:text-2xl font-bold text-[#141816] leading-snug"
            >
              {menu.name}
            </h2>
            <p className="mt-2 text-sm text-[#525B56] leading-relaxed">{menu.description}</p>
            <p className="mt-3 font-mono text-base font-medium tabular-nums text-[#141816]">
              {formatRupiah(menu.price)}
              {!menu.available && (
                <span className="ml-3 font-sans text-xs font-medium text-red-800">
                  Saat ini sedang habis
                </span>
              )}
            </p>
          </div>

          {variants.length > 0 && (
            <div className="pt-4 border-t border-[#EFEFEE]">
              <p className="text-sm font-semibold text-[#141816] mb-3">
                {menu.variantGroupLabel || 'Pilihan Varian'}
              </p>
              <div className="space-y-2">
                {variants.map((variant) => {
                  const checked = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm transition-colors duration-150 ${
                        checked
                          ? 'border-[#14532D] bg-[#EDF5F0] text-[#141816] font-medium'
                          : 'border-[#E2E5E2] bg-white text-[#141816] hover:bg-[#F7F8F7]'
                      }`}
                    >
                      <span>{variant.label}</span>
                      <span className="font-mono text-xs tabular-nums text-[#525B56]">
                        {variant.priceDelta === 0
                          ? 'Termasuk'
                          : variant.priceDelta > 0
                            ? `+${formatRupiah(variant.priceDelta)}`
                            : formatRupiah(variant.priceDelta)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#EFEFEE]">
            <label htmlFor="menu-item-note" className="block text-sm font-semibold text-[#141816] mb-2">
              Catatan untuk stan
            </label>
            <input
              id="menu-item-note"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: tanpa seledri, sambal dipisah"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E2E5E2] bg-white text-sm text-[#141816] placeholder:text-[#525B56]/70 focus:border-[#14532D] focus:outline-none"
            />
          </div>
        </div>

        <div className="p-4 sm:p-5 border-t border-[#E2E5E2] bg-[#F7F8F7] flex items-center gap-3">
          <div className="inline-flex items-center border border-[#E2E5E2] rounded-lg bg-white overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="w-10 h-11 inline-flex items-center justify-center text-[#141816] hover:bg-[#EFEFEE]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center text-sm font-semibold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(30, q + 1))}
              aria-label="Tambah jumlah"
              className="w-10 h-11 inline-flex items-center justify-center text-[#141816] hover:bg-[#EFEFEE]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!menu.available}
            onClick={handleSubmit}
            className="flex-1 min-h-11 px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] disabled:bg-[#525B56]/40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors duration-150 tabular-nums"
          >
            {menu.available ? `Tambah · ${formatRupiah(subtotal)}` : 'Menu Sedang Habis'}
          </button>
        </div>
      </div>
    </div>
  );
}
