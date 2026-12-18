import { useMemo } from 'react';
import { ArrowDownRight, ArrowRight, Minus, Plus, Search, X } from 'lucide-react';
import { CATEGORIES, formatRupiah, getStallName, HERO_IMAGE, STALLS } from '../data/seedData';
import type { CartItem, Category, MenuItem } from '../types/canteen';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  menus: MenuItem[];
  cart: CartItem[];
  searchQuery: string;
  selectedCategory: Category | 'Semua';
  selectedStall: string;
  availableOnly: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: Category | 'Semua') => void;
  onStallChange: (value: string) => void;
  onAvailableOnlyChange: (value: boolean) => void;
  onResetFilters: () => void;
  onSelectMenu: (menu: MenuItem) => void;
  onQuickAdd: (menu: MenuItem) => void;
  onQuickDecrement: (menuId: string) => void;
  onOpenOrders: () => void;
  onScrollToMenu: () => void;
}

export function HomeView({
  menus,
  cart,
  searchQuery,
  selectedCategory,
  selectedStall,
  availableOnly,
  onSearchChange,
  onCategoryChange,
  onStallChange,
  onAvailableOnlyChange,
  onResetFilters,
  onSelectMenu,
  onQuickAdd,
  onQuickDecrement,
  onOpenOrders,
  onScrollToMenu,
}: HomeViewProps) {
  const qtyByMenuId = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((item) => {
      map.set(item.menuId, (map.get(item.menuId) ?? 0) + item.quantity);
    });
    return map;
  }, [cart]);

  const isFiltered =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'Semua' ||
    selectedStall !== 'semua' ||
    availableOnly;

  const featuredMenus = useMemo(
    () => menus.filter((item) => item.featured && item.image).slice(0, 5),
    [menus]
  );

  const featuredTopRow = featuredMenus.slice(0, 3);
  const featuredBottomRow = featuredMenus.slice(3, 5);

  const filteredMenus = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (selectedStall !== 'semua' && item.stallId !== selectedStall) return false;
      if (availableOnly && !item.available) return false;
      if (needle.length > 0) {
        const stallName = getStallName(item.stallId).toLowerCase();
        const haystack = `${item.name} ${item.description} ${item.category} ${stallName}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [menus, searchQuery, selectedCategory, selectedStall, availableOnly]);

  const availableCount = useMemo(() => menus.filter((m) => m.available).length, [menus]);

  const renderQtyControl = (menu: MenuItem) => {
    const qty = qtyByMenuId.get(menu.id) ?? 0;
    if (!menu.available) {
      return (
        <span className="text-xs font-medium text-[#525B56] py-2 px-3 whitespace-nowrap shrink-0">
          Stok habis
        </span>
      );
    }

    if (qty > 0) {
      return (
        <div className="inline-flex items-center border border-[#14532D] rounded-lg bg-white overflow-hidden shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickDecrement(menu.id);
            }}
            aria-label={`Kurangi ${menu.name}`}
            className="w-9 h-9 inline-flex items-center justify-center text-[#14532D] hover:bg-[#EDF5F0] transition-colors duration-150"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#141816]">
            {qty}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(menu);
            }}
            aria-label={`Tambah ${menu.name}`}
            className="w-9 h-9 inline-flex items-center justify-center text-[#14532D] hover:bg-[#EDF5F0] transition-colors duration-150"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onQuickAdd(menu);
        }}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-9 rounded-lg border border-[#141816] text-[#141816] hover:bg-[#141816] hover:text-white text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Tambah</span>
      </button>
    );
  };

  const renderFeaturedCard = (menu: MenuItem, aspectClass: string) => (
    <article
      key={menu.id}
      onClick={() => onSelectMenu(menu)}
      className={`group flex flex-col bg-white border border-[#E2E5E2] rounded-xl overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer ${
        !menu.available ? 'opacity-70' : ''
      }`}
    >
      <div className={`w-full overflow-hidden bg-[#EFEFEE] ${aspectClass}`}>
        <SafeImage
          src={menu.image ?? ''}
          alt={menu.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-center gap-2 text-xs text-[#525B56] min-w-0">
          <span className="truncate">{getStallName(menu.stallId)}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap shrink-0 tabular-nums">{menu.prepMinutes} mnt</span>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold leading-snug text-[#141816] group-hover:text-[#14532D] transition-colors">
            {menu.name}
          </h3>
          <p className="text-sm text-[#525B56] line-clamp-2 leading-relaxed">{menu.description}</p>
        </div>
        <div className="mt-auto pt-3 border-t border-[#EFEFEE] flex items-center justify-between gap-3">
          <span className="font-mono text-sm font-medium tabular-nums text-[#141816]">
            {formatRupiah(menu.price)}
          </span>
          {renderQtyControl(menu)}
        </div>
      </div>
    </article>
  );

  return (
    <div>
      {/* Section 1: Storefront Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 md:pt-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-sm text-[#525B56] flex flex-wrap items-center gap-2 mb-4">
              <span>Kantin Kampus</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Buka 07.00–17.00 WIB</span>
            </p>
            <h1 className="text-[#141816] font-bold tracking-tight leading-[1.08] text-balance text-[clamp(2.25rem,3.8vw,3.45rem)]">
              Makan siang hangat tanpa antre panjang.
            </h1>
            <p className="mt-5 text-base text-[#525B56] leading-relaxed max-w-[48ch]">
              Pesan langsung dari empat stan favorit kampus, pilih bayar tunai atau QRIS di kasir, lalu ambil saat hidangan siap disajikan.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onScrollToMenu}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-11 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
              >
                <span>Lihat Menu Hari Ini</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenOrders}
                className="inline-flex items-center gap-1.5 px-2 py-2 min-h-11 text-sm font-medium text-[#141816] hover:text-[#14532D] underline underline-offset-4 decoration-[#E2E5E2] hover:decoration-[#14532D] transition-colors duration-150 whitespace-nowrap"
              >
                <span>Lacak pesanan</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[380px] rounded-2xl overflow-hidden bg-[#EFEFEE] border border-[#E2E5E2]">
              <SafeImage
                src={HERO_IMAGE}
                alt="Meja kayu Kantin Abil dengan hidangan ayam geprek, mie ayam bakso, dan es kopi susu gula aren"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip */}
        <div className="mt-10 md:mt-12 border-y border-[#E2E5E2] grid grid-cols-2 lg:grid-cols-4">
          <div className="py-5 pr-4 lg:pr-6 border-b border-r lg:border-b-0 border-[#E2E5E2]">
            <p className="font-display text-lg font-semibold text-[#141816] tabular-nums">
              {STALLS.length} Stan Aktif
            </p>
            <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
              Nasi rumahan, bakmi, kopi, dan cemilan
            </p>
          </div>
          <div className="py-5 pl-4 lg:px-6 border-b lg:border-b-0 lg:border-r border-[#E2E5E2]">
            <p className="font-display text-lg font-semibold text-[#141816] tabular-nums">
              {availableCount} Menu Tersedia
            </p>
            <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
              Dari total {menus.length} pilihan dimasak harian
            </p>
          </div>
          <div className="py-5 pr-4 lg:px-6 border-r border-[#E2E5E2]">
            <p className="font-display text-lg font-semibold text-[#141816] tabular-nums">
              5–8 Menit
            </p>
            <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
              Rata-rata waktu penyajian per pesanan
            </p>
          </div>
          <div className="py-5 pl-4 lg:pl-6">
            <p className="font-display text-lg font-semibold text-[#141816]">Tunai & QRIS</p>
            <p className="mt-1 text-xs text-[#525B56] leading-relaxed">
              Ambil langsung di stan atau antar ke meja
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Unified Menu Catalog */}
      <section id="menu" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141816]">
              Menu Hari Ini
            </h2>
            <p className="mt-1.5 text-sm text-[#525B56]">
              Pilih langsung untuk menambah ke keranjang, atau klik hidangan untuk mengatur varian dan catatan.
            </p>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <Search
              className="w-4 h-4 text-[#525B56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari menu, kategori, atau stan..."
              aria-label="Cari menu"
              className="w-full h-11 pl-10 pr-9 rounded-lg border border-[#E2E5E2] bg-white text-sm text-[#141816] placeholder:text-[#525B56]/70 focus:border-[#14532D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center text-[#525B56] hover:text-[#141816]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive filter controls */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter kategori menu"
            className="flex items-center gap-1 p-1 bg-[#EFEFEE] rounded-lg overflow-x-auto"
          >
            {(['Semua', ...CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#141816] shadow-xs'
                      : 'text-[#525B56] hover:text-[#141816]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-[#525B56]">
              <span className="whitespace-nowrap">Stan</span>
              <select
                value={selectedStall}
                onChange={(e) => onStallChange(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#E2E5E2] bg-white text-sm text-[#141816]"
              >
                <option value="semua">Semua Stan</option>
                {STALLS.map((stall) => (
                  <option key={stall.id} value={stall.id}>
                    {stall.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#141816] select-none cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => onAvailableOnlyChange(e.target.checked)}
                className="w-4 h-4 rounded accent-[#14532D]"
              />
              <span className="whitespace-nowrap">Tersedia saja</span>
            </label>

            {isFiltered && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-sm font-medium text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap"
              >
                Reset filter
              </button>
            )}
          </div>
        </div>

        {/* Featured photo showcase (shown when browsing unfiltered) */}
        {!isFiltered && featuredMenus.length > 0 && (
          <div className="mt-8 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-base font-semibold text-[#141816]">Pilihan Favorit</h3>
              <span className="text-xs text-[#525B56] tabular-nums">
                {featuredMenus.length} hidangan unggulan
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredTopRow.map((menu) => renderFeaturedCard(menu, 'aspect-[4/3]'))}
            </div>

            {featuredBottomRow.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featuredBottomRow.map((menu) => renderFeaturedCard(menu, 'aspect-[16/10]'))}
              </div>
            )}
          </div>
        )}

        {/* Complete filterable editorial menu ledger */}
        <div className={isFiltered ? 'mt-8' : 'mt-12 md:mt-14'}>
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#E2E5E2]">
            <h3 className="text-base font-semibold text-[#141816]">
              {isFiltered ? 'Hasil Pencarian Menu' : 'Daftar Menu Lengkap'}
            </h3>
            <span className="text-xs text-[#525B56] tabular-nums">
              Menampilkan {filteredMenus.length} dari {menus.length} menu
            </span>
          </div>

          {filteredMenus.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E2E5E2] border-t-0 rounded-b-xl px-4">
              <p className="text-base font-semibold text-[#141816]">
                Menu yang dicari tidak ditemukan
              </p>
              <p className="mt-1.5 text-sm text-[#525B56]">
                Coba ubah kata kunci pencarian atau pilih kategori dan stan lain.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 px-4 py-2 min-h-10 rounded-lg border border-[#141816] text-sm font-medium text-[#141816] hover:bg-[#141816] hover:text-white transition-colors"
              >
                Tampilkan semua menu
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12">
              {filteredMenus.map((menu) => (
                <div
                  key={menu.id}
                  onClick={() => onSelectMenu(menu)}
                  className={`py-5 border-b border-[#E2E5E2] flex items-start justify-between gap-4 group cursor-pointer ${
                    !menu.available ? 'opacity-65' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#525B56]">
                      <span>{getStallName(menu.stallId)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{menu.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{menu.prepMinutes} mnt</span>
                    </div>
                    <h4 className="mt-1 text-base font-semibold text-[#141816] group-hover:text-[#14532D] transition-colors leading-snug">
                      {menu.name}
                    </h4>
                    <p className="mt-1 text-sm text-[#525B56] line-clamp-2 leading-relaxed">
                      {menu.description}
                    </p>
                    <p className="mt-2 font-mono text-sm font-medium tabular-nums text-[#141816]">
                      {formatRupiah(menu.price)}
                      {menu.variants.length > 1 && (
                        <span className="ml-2 font-sans text-xs font-normal text-[#525B56]">
                          · {menu.variants.length} pilihan
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="pt-1 shrink-0">{renderQtyControl(menu)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Campus Stalls Directory */}
      <section
        id="stan"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 md:pt-14 md:pb-20 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141816]">
              Stan di Kantin Abil
            </h2>
            <p className="mt-1.5 text-sm text-[#525B56]">
              Setiap stan mengelola dapur masing-masing dengan standar kebersihan kampus.
            </p>
          </div>
          <p className="text-sm text-[#525B56] tabular-nums">Senin–Jumat · 07.00–17.00 WIB</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STALLS.map((stall) => {
            const count = menus.filter((m) => m.stallId === stall.id).length;
            return (
              <div
                key={stall.id}
                className="bg-white border border-[#E2E5E2] rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#525B56]">
                  <span className="font-mono">{stall.number}</span>
                  <span className="tabular-nums">{count} menu</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#141816] leading-snug">
                    {stall.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#14532D]">{stall.specialty}</p>
                </div>
                <p className="text-sm text-[#525B56] leading-relaxed">{stall.description}</p>
                <div className="mt-auto pt-3 border-t border-[#EFEFEE] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#525B56] tabular-nums">{stall.hours}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onCategoryChange('Semua');
                      onSearchChange('');
                      onStallChange(stall.id);
                      onScrollToMenu();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#141816] hover:text-[#14532D] whitespace-nowrap"
                  >
                    <span>Lihat menu</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
