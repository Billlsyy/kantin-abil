import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  formatOrderTime,
  formatRupiah,
  getStallName,
  ORDER_STATUS_META,
  STALLS,
} from '../data/seedData';
import type {
  Category,
  MenuFormValues,
  MenuItem,
  MenuVariant,
  Order,
  OrderStatus,
} from '../types/canteen';

interface AdminViewProps {
  menus: MenuItem[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onSaveMenu: (values: MenuFormValues) => void;
  onDeleteMenu: (menuId: string) => void;
  onToggleAvailability: (menuId: string) => void;
  onResetDefaults: () => void;
}

const ORDER_STATUS_FILTERS: Array<{ value: OrderStatus | 'semua'; label: string }> = [
  { value: 'semua', label: 'Semua' },
  { value: 'menunggu', label: 'Menunggu' },
  { value: 'disiapkan', label: 'Disiapkan' },
  { value: 'siap', label: 'Siap Diambil' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
];

const NEXT_STATUS_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  menunggu: { next: 'disiapkan', label: 'Terima & Siapkan' },
  disiapkan: { next: 'siap', label: 'Tandai Siap' },
  siap: { next: 'selesai', label: 'Selesaikan' },
};

function createEmptyForm(): MenuFormValues {
  return {
    name: '',
    stallId: STALLS[0].id,
    category: CATEGORIES[0],
    price: 12000,
    prepMinutes: 5,
    description: '',
    available: true,
    variantGroupLabel: 'Pilihan',
    variants: [{ id: 'standar', label: 'Standar', priceDelta: 0 }],
  };
}

export function AdminView({
  menus,
  orders,
  onUpdateOrderStatus,
  onSaveMenu,
  onDeleteMenu,
  onToggleAvailability,
  onResetDefaults,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<'antrean' | 'menu'>('antrean');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'semua'>('semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<MenuFormValues>(createEmptyForm);
  const [formError, setFormError] = useState('');

  const metrics = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => o.status === 'menunggu' || o.status === 'disiapkan' || o.status === 'siap'
    ).length;
    const completedOrders = orders.filter((o) => o.status === 'selesai').length;
    const revenue = orders
      .filter((o) => o.status !== 'dibatalkan')
      .reduce((sum, o) => sum + o.total, 0);
    const availableMenus = menus.filter((m) => m.available).length;
    return { activeOrders, completedOrders, revenue, availableMenus };
  }, [orders, menus]);

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'semua') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const openCreateModal = () => {
    setFormValues(createEmptyForm());
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (menu: MenuItem) => {
    setFormValues({
      id: menu.id,
      name: menu.name,
      stallId: menu.stallId,
      category: menu.category,
      price: menu.price,
      prepMinutes: menu.prepMinutes,
      description: menu.description,
      available: menu.available,
      variantGroupLabel: menu.variantGroupLabel || 'Pilihan',
      variants:
        menu.variants.length > 0
          ? menu.variants.map((v) => ({ ...v }))
          : [{ id: 'standar', label: 'Standar', priceDelta: 0 }],
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleVariantChange = (index: number, patch: Partial<MenuVariant>) => {
    setFormValues((prev) => ({
      ...prev,
      variants: prev.variants.map((v, idx) => (idx === index ? { ...v, ...patch } : v)),
    }));
  };

  const handleAddVariant = () => {
    setFormValues((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { id: `var-${Date.now()}-${prev.variants.length}`, label: '', priceDelta: 0 },
      ],
    }));
  };

  const handleRemoveVariant = (index: number) => {
    setFormValues((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, idx) => idx !== index),
    }));
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!formValues.name.trim()) {
      setFormError('Nama menu wajib diisi.');
      return;
    }
    if (!Number.isFinite(formValues.price) || formValues.price < 1000) {
      setFormError('Harga minimal adalah Rp1.000.');
      return;
    }
    if (!Number.isFinite(formValues.prepMinutes) || formValues.prepMinutes < 1) {
      setFormError('Estimasi penyajian minimal 1 menit.');
      return;
    }
    if (!formValues.description.trim()) {
      setFormError('Deskripsi singkat wajib diisi.');
      return;
    }

    const cleanedVariants = formValues.variants
      .map((v, idx) => ({
        id: v.id || `var-${idx}`,
        label: v.label.trim(),
        priceDelta: Number.isFinite(v.priceDelta) ? Math.round(v.priceDelta) : 0,
      }))
      .filter((v) => v.label.length > 0);

    onSaveMenu({
      ...formValues,
      variants:
        cleanedVariants.length > 0
          ? cleanedVariants
          : [{ id: 'standar', label: 'Standar', priceDelta: 0 }],
    });
    setFormOpen(false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E5E2]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141816]">
            Kelola Kantin
          </h1>
          <p className="mt-1.5 text-sm text-[#525B56]">
            Perbarui status antrean pesanan dan kelola ketersediaan menu. Perubahan langsung terlihat pada halaman utama.
          </p>
        </div>

        <div className="shrink-0">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2 text-xs">
              <span className="text-[#525B56]">Kembalikan data contoh?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-md bg-[#141816] text-white font-medium"
              >
                Ya, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1.5 text-[#525B56] hover:text-[#141816] font-medium"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs font-medium text-[#525B56] hover:text-[#141816] underline underline-offset-4"
            >
              Reset data awal
            </button>
          )}
        </div>
      </div>

      {/* 4-column KPI strip */}
      <div className="mt-6 bg-white border border-[#E2E5E2] rounded-xl grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        <div className="p-5 border-b border-r lg:border-b-0 border-[#E2E5E2]">
          <p className="text-xs text-[#525B56]">Pesanan Aktif</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#141816]">
            {metrics.activeOrders}
          </p>
          <p className="mt-1 text-xs text-[#525B56]">Menunggu, diproses, atau siap</p>
        </div>
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-[#E2E5E2]">
          <p className="text-xs text-[#525B56]">Selesai</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#141816]">
            {metrics.completedOrders}
          </p>
          <p className="mt-1 text-xs text-[#525B56]">Dari total {orders.length} pesanan</p>
        </div>
        <div className="p-5 border-r border-[#E2E5E2]">
          <p className="text-xs text-[#525B56]">Estimasi Pendapatan</p>
          <p className="mt-2 font-mono text-xl sm:text-2xl font-medium tabular-nums text-[#141816]">
            {formatRupiah(metrics.revenue)}
          </p>
          <p className="mt-1 text-xs text-[#525B56]">Pesanan tidak dibatalkan</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#525B56]">Menu Tersedia</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#141816]">
            {metrics.availableMenus} / {menus.length}
          </p>
          <p className="mt-1 text-xs text-[#525B56]">Tersebar di {STALLS.length} stan</p>
        </div>
      </div>

      {/* Workspace tabs */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Bagian pengelolaan kantin"
          className="inline-flex items-center gap-1 p-1 bg-[#EFEFEE] rounded-lg self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'antrean'}
            onClick={() => setActiveTab('antrean')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'antrean'
                ? 'bg-white text-[#141816] shadow-xs'
                : 'text-[#525B56] hover:text-[#141816]'
            }`}
          >
            Antrean Pesanan ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'menu'}
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'menu'
                ? 'bg-white text-[#141816] shadow-xs'
                : 'text-[#525B56] hover:text-[#141816]'
            }`}
          >
            Daftar Menu ({menus.length})
          </button>
        </div>

        {activeTab === 'antrean' ? (
          <label className="flex items-center gap-2 text-sm text-[#525B56]">
            <span className="whitespace-nowrap">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'semua')}
              className="h-10 px-3 rounded-lg border border-[#E2E5E2] bg-white text-sm text-[#141816]"
            >
              {ORDER_STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-10 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Menu</span>
          </button>
        )}
      </div>

      {/* Tab 1: Order Queue */}
      {activeTab === 'antrean' && (
        <div className="mt-6">
          {visibleOrders.length === 0 ? (
            <div className="bg-white border border-[#E2E5E2] rounded-xl py-14 px-6 text-center">
              <p className="text-sm font-semibold text-[#141816]">
                Tidak ada pesanan pada status ini
              </p>
              <p className="mt-1 text-xs text-[#525B56]">
                Pesanan baru yang dibuat dari halaman menu akan tampil otomatis di sini.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#E2E5E2] rounded-xl overflow-hidden divide-y divide-[#E2E5E2]">
              {visibleOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const nextAction = NEXT_STATUS_ACTION[order.status];
                return (
                  <div
                    key={order.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="font-mono text-sm font-medium text-[#141816]">
                          {order.code}
                        </span>
                        <span className="text-[#E2E5E2]" aria-hidden="true">
                          /
                        </span>
                        <span className={`text-xs font-semibold ${meta.textClass}`}>
                          {meta.label}
                        </span>
                        <span className="text-[#525B56] text-xs" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-[#525B56] tabular-nums">
                          {formatOrderTime(order.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-[#141816]">
                        {order.customerName}
                        <span className="font-normal text-[#525B56]">
                          {' '}
                          ·{' '}
                          {order.pickupMethod === 'meja'
                            ? `Antar ke ${order.tableNumber}`
                            : 'Ambil di stan'}{' '}
                          · {order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai'}
                        </span>
                      </p>

                      <p className="text-xs text-[#525B56] leading-relaxed">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.name} (${i.variantLabel})`)
                          .join(', ')}
                        {order.note ? ` — Catatan: ${order.note}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-medium tabular-nums text-[#141816] mr-2">
                        {formatRupiah(order.total)}
                      </span>

                      {nextAction && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, nextAction.next)}
                          className="px-3.5 py-2 min-h-9 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          {nextAction.label}
                        </button>
                      )}

                      {order.status !== 'selesai' && order.status !== 'dibatalkan' && (
                        <select
                          aria-label={`Ubah status pesanan ${order.code}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 px-2.5 rounded-lg border border-[#E2E5E2] bg-white text-xs text-[#141816]"
                        >
                          <option value="menunggu">Menunggu</option>
                          <option value="disiapkan">Disiapkan</option>
                          <option value="siap">Siap Diambil</option>
                          <option value="selesai">Selesai</option>
                          <option value="dibatalkan">Dibatalkan</option>
                        </select>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Menu Management */}
      {activeTab === 'menu' && (
        <div className="mt-6 bg-white border border-[#E2E5E2] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#E2E5E2] bg-[#F7F8F7] text-xs font-semibold text-[#525B56]">
                  <th className="py-3.5 px-5">Menu</th>
                  <th className="py-3.5 px-4">Stan</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4 text-right">Harga</th>
                  <th className="py-3.5 px-4">Ketersediaan</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEE] text-sm">
                {menus.map((menu) => (
                  <tr key={menu.id} className="hover:bg-[#F7F8F7]/60">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#141816] leading-snug">{menu.name}</p>
                      <p className="text-xs text-[#525B56] tabular-nums">
                        {menu.prepMinutes} mnt · {menu.variants.length} varian
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#525B56] whitespace-nowrap">
                      {getStallName(menu.stallId)}
                    </td>
                    <td className="py-3.5 px-4 text-[#525B56] whitespace-nowrap">
                      {menu.category}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#141816] whitespace-nowrap">
                      {formatRupiah(menu.price)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleAvailability(menu.id)}
                        className={`text-xs font-semibold underline underline-offset-4 ${
                          menu.available
                            ? 'text-[#14532D] decoration-[#14532D]/40'
                            : 'text-red-800 decoration-red-800/40'
                        }`}
                      >
                        {menu.available ? 'Tersedia' : 'Habis'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {confirmDeleteId === menu.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteMenu(menu.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-md bg-red-800 text-white font-medium"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 text-[#525B56] hover:text-[#141816]"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(menu)}
                            aria-label={`Edit ${menu.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#141816] hover:bg-[#EFEFEE]"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(menu.id)}
                            aria-label={`Hapus ${menu.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-800 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Menu Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141816]/45 p-4"
          onClick={() => setFormOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-form-title"
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl border border-[#E2E5E2] overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 h-15 border-b border-[#E2E5E2] flex items-center justify-between gap-4 shrink-0">
              <h2 id="menu-form-title" className="text-lg font-bold text-[#141816]">
                {formValues.id ? 'Edit Menu' : 'Tambah Menu Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Tutup formulir menu"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#525B56] hover:bg-[#EFEFEE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {formError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div>
                  <label htmlFor="mf-name" className="block text-xs font-semibold text-[#141816] mb-1.5">
                    Nama Menu
                  </label>
                  <input
                    id="mf-name"
                    type="text"
                    required
                    maxLength={90}
                    value={formValues.name}
                    onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
                    placeholder="Contoh: Nasi Pecel Madiun"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E5E2] text-sm focus:border-[#14532D] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="mf-stall" className="block text-xs font-semibold text-[#141816] mb-1.5">
                      Stan
                    </label>
                    <select
                      id="mf-stall"
                      value={formValues.stallId}
                      onChange={(e) => setFormValues({ ...formValues, stallId: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E5E2] bg-white text-sm"
                    >
                      {STALLS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="mf-cat" className="block text-xs font-semibold text-[#141816] mb-1.5">
                      Kategori
                    </label>
                    <select
                      id="mf-cat"
                      value={formValues.category}
                      onChange={(e) =>
                        setFormValues({ ...formValues, category: e.target.value as Category })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E5E2] bg-white text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="mf-price" className="block text-xs font-semibold text-[#141816] mb-1.5">
                      Harga Dasar (Rp)
                    </label>
                    <input
                      id="mf-price"
                      type="number"
                      min={1000}
                      step={500}
                      required
                      value={formValues.price}
                      onChange={(e) =>
                        setFormValues({ ...formValues, price: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E5E2] text-sm font-mono tabular-nums focus:border-[#14532D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="mf-prep" className="block text-xs font-semibold text-[#141816] mb-1.5">
                      Estimasi (menit)
                    </label>
                    <input
                      id="mf-prep"
                      type="number"
                      min={1}
                      max={60}
                      required
                      value={formValues.prepMinutes}
                      onChange={(e) =>
                        setFormValues({ ...formValues, prepMinutes: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E5E2] text-sm font-mono tabular-nums focus:border-[#14532D] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mf-desc" className="block text-xs font-semibold text-[#141816] mb-1.5">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    id="mf-desc"
                    rows={2}
                    required
                    maxLength={220}
                    value={formValues.description}
                    onChange={(e) => setFormValues({ ...formValues, description: e.target.value })}
                    placeholder="Jelaskan bahan utama dan pelengkap hidangan..."
                    className="w-full p-3 rounded-lg border border-[#E2E5E2] text-sm focus:border-[#14532D] focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-[#EFEFEE] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="mf-vgroup" className="text-xs font-semibold text-[#141816]">
                      Varian / Pilihan
                    </label>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="text-xs font-semibold text-[#14532D] hover:underline underline-offset-4"
                    >
                      + Tambah opsi
                    </button>
                  </div>
                  <input
                    id="mf-vgroup"
                    type="text"
                    maxLength={40}
                    value={formValues.variantGroupLabel}
                    onChange={(e) =>
                      setFormValues({ ...formValues, variantGroupLabel: e.target.value })
                    }
                    placeholder="Label grup (mis. Tingkat Pedas, Porsi)"
                    className="w-full h-9 px-3 rounded-lg border border-[#E2E5E2] text-xs focus:border-[#14532D] focus:outline-none"
                  />
                  <div className="space-y-2">
                    {formValues.variants.map((variant, idx) => (
                      <div key={variant.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={variant.label}
                          onChange={(e) => handleVariantChange(idx, { label: e.target.value })}
                          placeholder="Nama pilihan"
                          aria-label={`Nama varian ${idx + 1}`}
                          className="flex-1 h-9 px-3 rounded-lg border border-[#E2E5E2] text-xs"
                        />
                        <input
                          type="number"
                          step={500}
                          value={variant.priceDelta}
                          onChange={(e) =>
                            handleVariantChange(idx, { priceDelta: Number(e.target.value) })
                          }
                          aria-label={`Selisih harga varian ${idx + 1}`}
                          className="w-28 h-9 px-2.5 rounded-lg border border-[#E2E5E2] text-xs font-mono tabular-nums"
                        />
                        {formValues.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            aria-label={`Hapus varian ${idx + 1}`}
                            className="w-8 h-9 inline-flex items-center justify-center text-[#525B56] hover:text-red-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <p className="text-[11px] text-[#525B56]">
                      Kolom kanan adalah selisih harga dalam rupiah (isi 0 jika sama dengan harga dasar).
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#141816] pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formValues.available}
                    onChange={(e) => setFormValues({ ...formValues, available: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#14532D]"
                  />
                  <span>Tersedia untuk dipesan</span>
                </label>
              </div>

              <div className="p-4 border-t border-[#E2E5E2] bg-[#F7F8F7] flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 min-h-10 rounded-lg border border-[#E2E5E2] bg-white text-sm font-medium text-[#141816] hover:bg-[#EFEFEE]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-10 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold"
                >
                  Simpan Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
