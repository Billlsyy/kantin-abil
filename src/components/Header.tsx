import { useState } from 'react';
import { Menu as MenuIcon, ShoppingBag, X } from 'lucide-react';
import type { ActivePage } from '../types/canteen';

interface HeaderProps {
  activePage: ActivePage;
  cartCount: number;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ label: string; page: ActivePage; sectionId?: string }> = [
  { label: 'Menu', page: 'menu', sectionId: 'menu' },
  { label: 'Stan', page: 'menu', sectionId: 'stan' },
  { label: 'Lacak Pesanan', page: 'pesanan' },
  { label: 'Kelola', page: 'kelola' },
  { label: 'Kode PHP', page: 'php' },
];

export function Header({ activePage, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: ActivePage, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F7]/95 backdrop-blur-sm border-b border-[#E2E5E2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNavClick('menu')}
          className="font-display text-lg md:text-xl font-bold tracking-tight text-[#141816] whitespace-nowrap shrink-0"
        >
          Kantin Abil
        </button>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.sectionId === undefined && activePage === item.page;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.page, item.sectionId)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  isActive
                    ? 'text-[#141816] border-[#14532D]'
                    : 'text-[#525B56] border-transparent hover:text-[#141816] hover:border-[#E2E5E2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-10 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Keranjang (${cartCount})` : 'Keranjang'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E5E2] bg-white text-[#141816]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#E2E5E2] bg-white px-4 py-3"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.sectionId === undefined && activePage === item.page;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.page, item.sectionId)}
                  className={`text-left py-3 px-2 text-sm font-medium border-b border-[#EFEFEE] last:border-b-0 ${
                    isActive ? 'text-[#14532D]' : 'text-[#141816]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
