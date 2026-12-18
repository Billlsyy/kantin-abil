import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  PackageCheck,
  ReceiptText,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { formatOrderTime, formatRupiah, ORDER_STATUS_META } from '../data/seedData';
import type { Order, OrderStatus } from '../types/canteen';

interface OrdersViewProps {
  orders: Order[];
  initialQuery?: string;
  onReorder: (order: Order) => void;
  onCancelOrder: (orderId: string) => void;
  onBrowseMenu: () => void;
}

const PROGRESS_STEPS = [
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'disiapkan', label: 'Disiapkan' },
  { key: 'siap', label: 'Siap Diambil' },
  { key: 'selesai', label: 'Selesai' },
] as const;

function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'menunggu':
      return <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'disiapkan':
      return <ChefHat className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'siap':
      return <PackageCheck className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'selesai':
      return <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'dibatalkan':
      return <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

export function OrdersView({
  orders,
  initialQuery = '',
  onReorder,
  onCancelOrder,
  onBrowseMenu,
}: OrdersViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [filterScope, setFilterScope] = useState<'semua' | 'aktif' | 'riwayat'>('semua');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (
        filterScope === 'aktif' &&
        (order.status === 'selesai' || order.status === 'dibatalkan')
      ) {
        return false;
      }
      if (
        filterScope === 'riwayat' &&
        order.status !== 'selesai' &&
        order.status !== 'dibatalkan'
      ) {
        return false;
      }
      if (needle) {
        const match =
          order.code.toLowerCase().includes(needle) ||
          order.customerName.toLowerCase().includes(needle) ||
          order.studentId.toLowerCase().includes(needle);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, query, filterScope]);

  const activeCount = useMemo(
    () => orders.filter((o) => o.status !== 'selesai' && o.status !== 'dibatalkan').length,
    [orders]
  );

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E2E5E2]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141816]">
            Lacak Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-[#525B56]">
            Pantau antrean dan status penyajian secara langsung menggunakan kode pesanan atau nama pemesan.
          </p>
        </div>
        <p className="text-sm text-[#525B56] tabular-nums whitespace-nowrap">
          {activeCount} pesanan aktif · {orders.length} total tercatat
        </p>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter daftar pesanan"
          className="inline-flex items-center gap-1 p-1 bg-[#EFEFEE] rounded-lg self-start"
        >
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'aktif', label: 'Sedang Berjalan' },
              { id: 'riwayat', label: 'Riwayat' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterScope === tab.id}
              onClick={() => setFilterScope(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                filterScope === tab.id
                  ? 'bg-white text-[#141816] shadow-xs'
                  : 'text-[#525B56] hover:text-[#141816]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#525B56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode (mis. KS-1042)..."
            aria-label="Cari kode pesanan atau nama"
            className="w-full h-10 pl-10 pr-9 rounded-lg border border-[#E2E5E2] bg-white text-sm text-[#141816] placeholder:text-[#525B56]/70 focus:border-[#14532D] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center text-[#525B56] hover:text-[#141816]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="mt-8 bg-white border border-[#E2E5E2] rounded-xl py-16 px-6 text-center">
          <ReceiptText className="w-9 h-9 text-[#525B56]/50 mx-auto stroke-[1.5]" aria-hidden="true" />
          <p className="mt-4 text-base font-semibold text-[#141816]">
            {orders.length === 0 ? 'Belum ada pesanan tersimpan' : 'Pesanan tidak ditemukan'}
          </p>
          <p className="mt-1.5 text-sm text-[#525B56]">
            {orders.length === 0
              ? 'Setelah Anda membuat pesanan, kode dan status antrean akan muncul di sini.'
              : 'Periksa kembali kode pesanan atau hapus kata kunci pencarian.'}
          </p>
          {orders.length === 0 ? (
            <button
              type="button"
              onClick={onBrowseMenu}
              className="mt-5 px-4 py-2.5 min-h-10 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors"
            >
              Lihat Menu Kantin
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilterScope('semua');
              }}
              className="mt-5 px-4 py-2.5 min-h-10 rounded-lg border border-[#141816] text-sm font-medium text-[#141816] hover:bg-[#141816] hover:text-white transition-colors"
            >
              Tampilkan semua pesanan
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            return (
              <article
                key={order.id}
                className="bg-white border border-[#E2E5E2] rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#EFEFEE]">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2 className="font-mono text-lg font-medium text-[#141816] tracking-tight">
                        {order.code}
                      </h2>
                      <span className="text-[#E2E5E2]" aria-hidden="true">
                        /
                      </span>
                      <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${meta.textClass}`}>
                        <StatusIcon status={order.status} />
                        <span>{meta.label}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#525B56] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{order.customerName}</span>
                      {order.studentId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{order.studentId}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatOrderTime(order.createdAt)}</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-mono text-base font-medium tabular-nums text-[#141816]">
                      {formatRupiah(order.total)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#525B56]">
                      {order.pickupMethod === 'meja'
                        ? `Antar ke ${order.tableNumber}`
                        : 'Ambil di stan'}{' '}
                      · {order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai'}
                    </p>
                  </div>
                </div>

                {/* 4-step progress tracker */}
                {order.status !== 'dibatalkan' ? (
                  <div className="py-5 border-b border-[#EFEFEE]">
                    <ol className="grid grid-cols-4 gap-2 sm:gap-4" aria-label="Tahap pesanan">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = idx <= meta.stepIndex;
                        const current = idx === meta.stepIndex;
                        return (
                          <li key={step.key} className="space-y-2">
                            <div
                              className={`h-1.5 w-full rounded-full transition-colors ${
                                completed ? 'bg-[#14532D]' : 'bg-[#EFEFEE]'
                              }`}
                            />
                            <p
                              className={`text-xs leading-tight ${
                                current
                                  ? 'font-semibold text-[#141816]'
                                  : completed
                                    ? 'text-[#14532D] font-medium'
                                    : 'text-[#525B56]/70'
                              }`}
                            >
                              {step.label}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                    <p className="mt-3 text-xs text-[#525B56]">{meta.description}</p>
                  </div>
                ) : (
                  <div className="py-3 border-b border-[#EFEFEE]">
                    <p className="text-xs text-red-800">{meta.description}</p>
                  </div>
                )}

                <ul className="py-4 space-y-2 text-sm">
                  {order.items.map((item, idx) => (
                    <li key={`${item.menuId}-${idx}`} className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[#141816]">
                          <span className="font-medium tabular-nums">{item.quantity}×</span>{' '}
                          {item.name}{' '}
                          <span className="text-xs text-[#525B56]">({item.variantLabel})</span>
                        </p>
                        <p className="text-xs text-[#525B56]">
                          {item.stallName}
                          {item.note ? ` · Catatan: ${item.note}` : ''}
                        </p>
                      </div>
                      <span className="font-mono text-xs sm:text-sm tabular-nums text-[#525B56] shrink-0">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {order.note && (
                  <p className="pb-4 text-xs text-[#525B56]">
                    Catatan pesanan: <span className="text-[#141816]">{order.note}</span>
                  </p>
                )}

                <div className="pt-3 border-t border-[#EFEFEE] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {order.status === 'menunggu' &&
                      (confirmCancelId === order.id ? (
                        <div className="inline-flex items-center gap-2">
                          <span className="text-xs text-[#525B56]">Batalkan pesanan ini?</span>
                          <button
                            type="button"
                            onClick={() => {
                              onCancelOrder(order.id);
                              setConfirmCancelId(null);
                            }}
                            className="px-3 py-1.5 rounded-md bg-red-800 hover:bg-red-900 text-white text-xs font-medium"
                          >
                            Ya, batalkan
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#525B56] hover:text-[#141816]"
                          >
                            Tidak
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order.id)}
                          className="text-xs font-medium text-red-800 hover:underline underline-offset-4 py-1"
                        >
                          Batalkan pesanan
                        </button>
                      ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-9 rounded-lg border border-[#E2E5E2] hover:border-[#141816] text-xs font-semibold text-[#141816] transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pesan Lagi</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
