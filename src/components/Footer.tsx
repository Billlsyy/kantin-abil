import type { ActivePage } from '../types/canteen';

interface FooterProps {
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E2E5E2] bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="space-y-2 max-w-sm">
            <p className="font-display text-lg font-bold text-[#141816]">Kantin Abil</p>
            <p className="text-sm text-[#525B56] leading-relaxed">
              Kantin Kampus. Melayani mahasiswa, dosen, dan staf setiap Senin hingga Jumat pukul 07.00–17.00 WIB.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <button
              type="button"
              onClick={() => onNavigate('menu', 'menu')}
              className="text-[#525B56] hover:text-[#141816] transition-colors"
            >
              Menu Hari Ini
            </button>
            <button
              type="button"
              onClick={() => onNavigate('menu', 'stan')}
              className="text-[#525B56] hover:text-[#141816] transition-colors"
            >
              Daftar Stan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pesanan')}
              className="text-[#525B56] hover:text-[#141816] transition-colors"
            >
              Lacak Pesanan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kelola')}
              className="text-[#525B56] hover:text-[#141816] transition-colors"
            >
              Kelola Kantin
            </button>
            <button
              type="button"
              onClick={() => onNavigate('php')}
              className="text-[#14532D] font-medium hover:underline underline-offset-4"
            >
              Unduh Kode PHP
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#EFEFEE] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#525B56]">
          <p>© {new Date().getFullYear()} Kantin Abil. Seluruh hak cipta dilindungi.</p>
          <p>Data menu dan pesanan pada pratinjau ini tersimpan di penyimpanan lokal browser Anda.</p>
        </div>
      </div>
    </footer>
  );
}
