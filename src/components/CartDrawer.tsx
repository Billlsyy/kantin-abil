import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatOrderTime, formatRupiah } from '../data/seedData';
import type { CartItem, CheckoutPayload, Order, PaymentMethod, PickupMethod } from '../types/canteen';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  cartTotal: number;
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (payload: CheckoutPayload) => Order | null;
  onTrackOrder: (orderCode: string) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'receipt';

export function CartDrawer({
  open,
  cart,
  cartTotal,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onTrackOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [pickupMethod, setPickupMethod] = useState<PickupMethod>('ambil');
  const [tableNumber, setTableNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!open) {
      setStep('cart');
      setError('');
      setCompletedOrder(null);
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (cart.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [cart.length, step]);

  if (!open) return null;

  const handleClose = () => {
    onClose();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!customerName.trim()) {
      setError('Mohon isi nama pemesan terlebih dahulu.');
      return;
    }
    if (pickupMethod === 'meja' && !tableNumber.trim()) {
      setError('Mohon isi nomor meja untuk layanan antar ke meja.');
      return;
    }
    setError('');
    const created = onPlaceOrder({
      customerName,
      studentId,
      pickupMethod,
      tableNumber,
      paymentMethod,
      note,
    });
    if (created) {
      setCompletedOrder(created);
      setStep('receipt');
      setNote('');
    }
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141816]/45"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang dan pemesanan"
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#E2E5E2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 h-16 border-b border-[#E2E5E2] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  setError('');
                }}
                aria-label="Kembali ke keranjang"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#141816] hover:bg-[#EFEFEE]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-lg font-bold text-[#141816] truncate">
              {step === 'cart' && `Keranjang (${totalItems})`}
              {step === 'checkout' && 'Detail Pemesanan'}
              {step === 'receipt' && 'Pesanan Diterima'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup panel keranjang"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#525B56] hover:text-[#141816] hover:bg-[#EFEFEE]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-9 h-9 text-[#525B56]/50 stroke-[1.5]" aria-hidden="true" />
                  <p className="mt-4 text-base font-semibold text-[#141816]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1.5 text-sm text-[#525B56] max-w-[28ch]">
                    Tambahkan makanan atau minuman dari daftar menu untuk mulai memesan.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 px-4 py-2.5 min-h-10 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors"
                  >
                    Pilih Menu
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#EFEFEE]">
                  {cart.map((item) => (
                    <li key={item.key} className="py-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#141816] leading-snug">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#525B56]">
                            {item.stallName} · {item.variantLabel}
                          </p>
                          {item.note && (
                            <p className="mt-1 text-xs text-[#525B56] italic">
                              Catatan: {item.note}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Hapus ${item.name} dari keranjang`}
                          className="p-1.5 text-[#525B56] hover:text-red-800 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#E2E5E2] rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141816] hover:bg-[#EFEFEE]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141816] hover:bg-[#EFEFEE]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-medium tabular-nums text-[#141816]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-[#E2E5E2] bg-[#F7F8F7] space-y-4 shrink-0">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-[#525B56]">
                    <span>Subtotal ({totalItems} item)</span>
                    <span className="font-mono tabular-nums">{formatRupiah(cartTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#525B56]">
                    <span>Biaya layanan</span>
                    <span className="font-mono tabular-nums">Gratis</span>
                  </div>
                  <div className="pt-2 border-t border-[#E2E5E2] flex items-center justify-between font-semibold text-[#141816]">
                    <span>Total Pembayaran</span>
                    <span className="font-mono text-base tabular-nums">
                      {formatRupiah(cartTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors"
                >
                  Lanjut ke Pemesanan
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="checkout-name" className="block text-sm font-semibold text-[#141816] mb-1.5">
                  Nama Pemesan
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  maxLength={80}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Dinda Maharani"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E2E5E2] text-sm text-[#141816] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-nim" className="block text-sm font-semibold text-[#141816] mb-1.5">
                  NIM atau Program Studi <span className="font-normal text-[#525B56]">(opsional)</span>
                </label>
                <input
                  id="checkout-nim"
                  type="text"
                  maxLength={60}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Contoh: 23051204018 · Sistem Informasi"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E2E5E2] text-sm text-[#141816] focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#141816] mb-2">Cara Pengambilan</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: 'ambil', label: 'Ambil di Stan' },
                      { value: 'meja', label: 'Antar ke Meja' },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPickupMethod(option.value)}
                      className={`py-2.5 px-3 min-h-10 rounded-lg border text-sm font-medium transition-colors ${
                        pickupMethod === option.value
                          ? 'border-[#14532D] bg-[#EDF5F0] text-[#14532D]'
                          : 'border-[#E2E5E2] bg-white text-[#141816] hover:bg-[#F7F8F7]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {pickupMethod === 'meja' && (
                <div>
                  <label htmlFor="checkout-table" className="block text-sm font-semibold text-[#141816] mb-1.5">
                    Nomor Meja
                  </label>
                  <input
                    id="checkout-table"
                    type="text"
                    required
                    maxLength={24}
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="Contoh: Meja 12 (area taman)"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E2E5E2] text-sm text-[#141816] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-[#141816] mb-2">Metode Pembayaran</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: 'qris', label: 'QRIS Kampus' },
                      { value: 'tunai', label: 'Bayar Tunai' },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPaymentMethod(option.value)}
                      className={`py-2.5 px-3 min-h-10 rounded-lg border text-sm font-medium transition-colors ${
                        paymentMethod === option.value
                          ? 'border-[#14532D] bg-[#EDF5F0] text-[#14532D]'
                          : 'border-[#E2E5E2] bg-white text-[#141816] hover:bg-[#F7F8F7]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#525B56] leading-relaxed">
                  {paymentMethod === 'qris'
                    ? 'Tunjukkan kode pesanan di kasir stan untuk memindai QRIS Kantin Abil.'
                    : 'Siapkan uang pas saat mengambil pesanan atau ketika hidangan diantar ke meja.'}
                </p>
              </div>

              <div>
                <label htmlFor="checkout-note" className="block text-sm font-semibold text-[#141816] mb-1.5">
                  Catatan Tambahan <span className="font-normal text-[#525B56]">(opsional)</span>
                </label>
                <textarea
                  id="checkout-note"
                  rows={2}
                  maxLength={160}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: tolong sertakan sendok plastik dan tisu"
                  className="w-full p-3 rounded-lg border border-[#E2E5E2] text-sm text-[#141816] focus:border-[#14532D] focus:outline-none resize-none"
                />
              </div>

              <div className="pt-4 border-t border-[#EFEFEE]">
                <p className="text-xs font-semibold text-[#525B56] mb-2.5">
                  Ringkasan ({totalItems} item)
                </p>
                <ul className="space-y-1.5 text-xs text-[#141816]">
                  {cart.map((item) => (
                    <li key={item.key} className="flex items-start justify-between gap-3">
                      <span>
                        <span className="tabular-nums font-medium">{item.quantity}×</span> {item.name}{' '}
                        <span className="text-[#525B56]">({item.variantLabel})</span>
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 border-t border-[#E2E5E2] bg-[#F7F8F7] space-y-3 shrink-0">
              <div className="flex items-center justify-between text-sm font-semibold text-[#141816]">
                <span>Total Bayar</span>
                <span className="font-mono text-base tabular-nums">{formatRupiah(cartTotal)}</span>
              </div>
              <button
                type="submit"
                className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors tabular-nums"
              >
                Buat Pesanan · {formatRupiah(cartTotal)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'receipt' && completedOrder && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
              <div className="text-center py-4 border-b border-[#EFEFEE]">
                <CheckCircle2 className="w-10 h-10 text-[#14532D] mx-auto stroke-[1.75]" aria-hidden="true" />
                <p className="mt-3 text-sm text-[#525B56]">Kode Pesanan Anda</p>
                <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#141816]">
                  {completedOrder.code}
                </p>
                <p className="mt-2 text-xs text-[#525B56]">
                  {formatOrderTime(completedOrder.createdAt)} · Menunggu konfirmasi stan
                </p>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#525B56]">Pemesan</dt>
                  <dd className="font-medium text-[#141816] text-right">
                    {completedOrder.customerName}
                  </dd>
                </div>
                {completedOrder.studentId && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#525B56]">NIM / Prodi</dt>
                    <dd className="text-[#141816] text-right">{completedOrder.studentId}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-[#525B56]">Pengambilan</dt>
                  <dd className="text-[#141816] text-right">
                    {completedOrder.pickupMethod === 'meja'
                      ? `Antar ke ${completedOrder.tableNumber}`
                      : 'Ambil langsung di stan'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#525B56]">Pembayaran</dt>
                  <dd className="text-[#141816] text-right">
                    {completedOrder.paymentMethod === 'qris' ? 'QRIS Kampus (di kasir)' : 'Tunai'}
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-[#EFEFEE]">
                <p className="text-xs font-semibold text-[#525B56] mb-3">Rincian Item</p>
                <ul className="space-y-2.5 text-sm">
                  {completedOrder.items.map((item, idx) => (
                    <li key={`${item.menuId}-${idx}`} className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[#141816]">
                          <span className="tabular-nums font-medium">{item.quantity}×</span>{' '}
                          {item.name}
                        </p>
                        <p className="text-xs text-[#525B56]">
                          {item.stallName} · {item.variantLabel}
                        </p>
                      </div>
                      <span className="font-mono text-sm tabular-nums shrink-0 text-[#141816]">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-3 border-t border-[#E2E5E2] flex justify-between text-sm font-semibold text-[#141816]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(completedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-[#E2E5E2] bg-[#F7F8F7] space-y-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const code = completedOrder.code;
                  handleClose();
                  onTrackOrder(code);
                }}
                className="w-full min-h-11 px-4 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors"
              >
                Lacak Status Pesanan
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full min-h-11 px-4 py-2.5 rounded-lg border border-[#E2E5E2] bg-white hover:bg-[#EFEFEE] text-[#141816] text-sm font-medium transition-colors"
              >
                Kembali ke Menu
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
