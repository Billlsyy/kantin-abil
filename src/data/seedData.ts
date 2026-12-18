import type { Category, MenuItem, Order, OrderStatus, Stall } from '../types/canteen';

export const HERO_IMAGE = new URL('../assets/images/hero_kantin_selasar_1797572545459.jpg', import.meta.url).href;

export const CATEGORIES: Category[] = [
  'Makanan Berat',
  'Mie & Kuah',
  'Minuman',
  'Cemilan',
];

export const STALLS: Stall[] = [
  {
    id: 'bu-sari',
    number: 'Stan 01',
    name: 'Warung Bu Sari',
    specialty: 'Nasi & Lauk Rumahan',
    hours: '07.00–16.30 WIB',
    description: 'Ayam geprek sambal ulek segar, nasi goreng rumahan, dan lauk hangat dimasak tiap pagi.',
  },
  {
    id: 'pak-joko',
    number: 'Stan 02',
    name: 'Bakmi & Bakso Pak Joko',
    specialty: 'Mie, Bakso & Soto',
    hours: '08.00–17.00 WIB',
    description: 'Kaldu sapi rebusan lama dengan mie ayam homemade, bakso urat kenyal, dan soto koya.',
  },
  {
    id: 'kopi-selasar',
    number: 'Stan 03',
    name: 'Kopi & Teh Abil',
    specialty: 'Kopi, Teh & Susu',
    hours: '07.00–17.00 WIB',
    description: 'Kopi susu gula aren, teh racikan daun melati, hingga matcha susu untuk teman kuliah.',
  },
  {
    id: 'jajan-kampus',
    number: 'Stan 04',
    name: 'Kedai Jajan Kampus',
    specialty: 'Gorengan & Cemilan',
    hours: '07.30–16.00 WIB',
    description: 'Risol mayo isi melimpah, tahu crispy renyah, dan pisang goreng keju hangat di sela kelas.',
  },
];

export const INITIAL_MENUS: MenuItem[] = [
  {
    id: 'ayam-geprek',
    name: 'Nasi Ayam Geprek Sambal Bawang',
    stallId: 'bu-sari',
    category: 'Makanan Berat',
    price: 15000,
    prepMinutes: 7,
    description: 'Ayam goreng tepung renyah digeprek dengan sambal bawang segar, nasi pulen, tempe goreng, dan lalapan.',
    image: new URL('../assets/images/menu_ayam_geprek_1797572546844.jpg', import.meta.url).href,
    featured: true,
    available: true,
    variantGroupLabel: 'Tingkat Pedas',
    variants: [
      { id: 'tidak-pedas', label: 'Tidak Pedas', priceDelta: 0 },
      { id: 'sedang', label: 'Pedas Sedang', priceDelta: 0 },
      { id: 'ekstra', label: 'Ekstra Pedas', priceDelta: 1000 },
    ],
  },
  {
    id: 'nasi-goreng',
    name: 'Nasi Goreng Kampus Spesial',
    stallId: 'bu-sari',
    category: 'Makanan Berat',
    price: 16000,
    prepMinutes: 8,
    description: 'Nasi goreng bumbu kecap manis beraroma smoky dengan ayam suwir, telur mata sapi, acar, dan kerupuk.',
    image: new URL('../assets/images/menu_nasi_goreng_1797572546411.jpg', import.meta.url).href,
    featured: true,
    available: true,
    variantGroupLabel: 'Porsi',
    variants: [
      { id: 'reguler', label: 'Reguler', priceDelta: 0 },
      { id: 'jumbo', label: 'Jumbo', priceDelta: 3000 },
    ],
  },
  {
    id: 'mie-ayam-bakso',
    name: 'Mie Ayam Bakso Komplit',
    stallId: 'pak-joko',
    category: 'Mie & Kuah',
    price: 17000,
    prepMinutes: 6,
    description: 'Mie telur kenyal dengan topping ayam kecap gurih, sawi hijau segar, pangsit renyah, dan dua butir bakso sapi.',
    image: new URL('../assets/images/menu_mie_ayam_bakso_1797572547389.jpg', import.meta.url).href,
    featured: true,
    available: true,
    variantGroupLabel: 'Penyajian Kuah',
    variants: [
      { id: 'kuah-campur', label: 'Kuah Campur', priceDelta: 0 },
      { id: 'kuah-pisah', label: 'Kuah Pisah', priceDelta: 0 },
      { id: 'yamin-manis', label: 'Yamin Manis', priceDelta: 1000 },
    ],
  },
  {
    id: 'es-kopi-susu',
    name: 'Es Kopi Susu Gula Aren',
    stallId: 'kopi-selasar',
    category: 'Minuman',
    price: 12000,
    prepMinutes: 4,
    description: 'Paduan espresso arabika-robusta, susu segar dingin, dan sirup gula aren organik yang lembut.',
    image: new URL('../assets/images/menu_es_kopi_susu_1797572548183.jpg', import.meta.url).href,
    featured: true,
    available: true,
    variantGroupLabel: 'Takaran Gula',
    variants: [
      { id: 'normal', label: 'Manis Normal', priceDelta: 0 },
      { id: 'less', label: 'Kurang Manis', priceDelta: 0 },
      { id: 'oat', label: 'Ganti Susu Oat', priceDelta: 4000 },
    ],
  },
  {
    id: 'risol-mayo',
    name: 'Paket Risol Mayo & Tahu Crispy',
    stallId: 'jajan-kampus',
    category: 'Cemilan',
    price: 10000,
    prepMinutes: 5,
    description: 'Dua potong risol mayo isi daging asap dan telur rebus disertai tahu crispy gurih dan cabai rawit hijau.',
    image: new URL('../assets/images/menu_risol_cemilan_1797572546634.jpg', import.meta.url).href,
    featured: true,
    available: true,
    variantGroupLabel: 'Isi Paket',
    variants: [
      { id: 'campur', label: 'Campur (Risol + Tahu)', priceDelta: 0 },
      { id: 'risol-saja', label: '3 Risol Mayo', priceDelta: 2000 },
      { id: 'tahu-saja', label: 'Tahu Crispy Jumbo', priceDelta: 0 },
    ],
  },
  {
    id: 'nasi-telur-crispy',
    name: 'Nasi Telur Dadar Crispy Pontianak',
    stallId: 'bu-sari',
    category: 'Makanan Berat',
    price: 11000,
    prepMinutes: 5,
    description: 'Telur dadar garing tipis disiram kecap bawang putih gurih, disajikan hangat di atas nasi putih.',
    available: true,
    variantGroupLabel: 'Pilihan Sambal',
    variants: [
      { id: 'kecap', label: 'Sambal Kecap', priceDelta: 0 },
      { id: 'bawang', label: 'Sambal Bawang', priceDelta: 0 },
    ],
  },
  {
    id: 'nasi-rendang-telur',
    name: 'Nasi Rendang Ayam & Daun Singkong',
    stallId: 'bu-sari',
    category: 'Makanan Berat',
    price: 18000,
    prepMinutes: 4,
    description: 'Potongan ayam masak bumbu rendang pekat dengan sayur daun singkong rebus dan sambal ijo.',
    available: true,
    variantGroupLabel: 'Porsi',
    variants: [
      { id: 'reguler', label: 'Reguler', priceDelta: 0 },
      { id: 'tambah-telur', label: 'Tambah Telur Balado', priceDelta: 4000 },
    ],
  },
  {
    id: 'soto-ayam',
    name: 'Soto Ayam Lamongan Koya',
    stallId: 'pak-joko',
    category: 'Mie & Kuah',
    price: 15000,
    prepMinutes: 6,
    description: 'Kuah kuning rempah hangat berisi suwiran ayam, soun, kol, telur rebus, jeruk nipis, dan taburan koya.',
    available: true,
    variantGroupLabel: 'Pendamping',
    variants: [
      { id: 'dengan-nasi', label: 'Termasuk Nasi', priceDelta: 0 },
      { id: 'tanpa-nasi', label: 'Tanpa Nasi', priceDelta: -2000 },
    ],
  },
  {
    id: 'bakso-urat',
    name: 'Bakso Urat Kuah Sapi',
    stallId: 'pak-joko',
    category: 'Mie & Kuah',
    price: 16000,
    prepMinutes: 5,
    description: 'Satu bakso urat besar dan tiga bakso halus dengan bihun, mie kuning, tahu pong, dan bawang goreng.',
    available: true,
    variantGroupLabel: 'Isian Mie',
    variants: [
      { id: 'campur', label: 'Mie & Bihun', priceDelta: 0 },
      { id: 'bihun', label: 'Bihun Saja', priceDelta: 0 },
      { id: 'tanpa-mie', label: 'Sayur Saja', priceDelta: 0 },
    ],
  },
  {
    id: 'es-teh-melati',
    name: 'Es Teh Melati Jumbo',
    stallId: 'kopi-selasar',
    category: 'Minuman',
    price: 5000,
    prepMinutes: 2,
    description: 'Seduhan teh melati wangi khas Jawa dengan gula pasir murni dalam gelas ukuran besar.',
    available: true,
    variantGroupLabel: 'Suhu & Rasa',
    variants: [
      { id: 'es-manis', label: 'Dingin Manis', priceDelta: 0 },
      { id: 'es-tawar', label: 'Dingin Tawar', priceDelta: -1000 },
      { id: 'hangat', label: 'Hangat Manis', priceDelta: 0 },
    ],
  },
  {
    id: 'matcha-latte',
    name: 'Iced Matcha Milk',
    stallId: 'kopi-selasar',
    category: 'Minuman',
    price: 14000,
    prepMinutes: 4,
    description: 'Bubuk teh hijau lembut dikocok segar bersama susu creamy dan es batu.',
    available: true,
    variantGroupLabel: 'Suhu',
    variants: [
      { id: 'dingin', label: 'Dingin', priceDelta: 0 },
      { id: 'hangat', label: 'Hangat', priceDelta: 0 },
    ],
  },
  {
    id: 'pisang-goreng',
    name: 'Pisang Goreng Keju Cokelat',
    stallId: 'jajan-kampus',
    category: 'Cemilan',
    price: 11000,
    prepMinutes: 6,
    description: 'Pisang kepok matang digoreng renyah, diberi taburan keju parut, meses cokelat, dan susu kental manis.',
    available: true,
    variantGroupLabel: 'Topping',
    variants: [
      { id: 'keju-cokelat', label: 'Keju Cokelat', priceDelta: 0 },
      { id: 'keju-saja', label: 'Keju Parut', priceDelta: 0 },
      { id: 'gula-aren', label: 'Gula Aren', priceDelta: -1000 },
    ],
  },
];

export function createInitialOrders(): Order[] {
  const now = Date.now();
  return [
    {
      id: 'ord-seed-1',
      code: 'KS-1042',
      customerName: 'Raka Pratama',
      studentId: '23041110042 · Informatika',
      pickupMethod: 'ambil',
      tableNumber: '',
      paymentMethod: 'qris',
      note: 'Sambal dipisah ya Bu.',
      items: [
        {
          menuId: 'ayam-geprek',
          name: 'Nasi Ayam Geprek Sambal Bawang',
          stallName: 'Warung Bu Sari',
          variantLabel: 'Pedas Sedang',
          unitPrice: 15000,
          quantity: 1,
          note: '',
        },
        {
          menuId: 'es-teh-melati',
          name: 'Es Teh Melati Jumbo',
          stallName: 'Kopi & Teh Abil',
          variantLabel: 'Dingin Manis',
          unitPrice: 5000,
          quantity: 1,
          note: '',
        },
      ],
      total: 20000,
      status: 'siap',
      createdAt: new Date(now - 14 * 60 * 1000).toISOString(),
    },
    {
      id: 'ord-seed-2',
      code: 'KS-1043',
      customerName: 'Nadia Kusuma',
      studentId: '24021030019 · Manajemen',
      pickupMethod: 'meja',
      tableNumber: 'Meja 08',
      paymentMethod: 'tunai',
      note: '',
      items: [
        {
          menuId: 'mie-ayam-bakso',
          name: 'Mie Ayam Bakso Komplit',
          stallName: 'Bakmi & Bakso Pak Joko',
          variantLabel: 'Kuah Pisah',
          unitPrice: 17000,
          quantity: 1,
          note: 'Tanpa daun bawang',
        },
        {
          menuId: 'es-kopi-susu',
          name: 'Es Kopi Susu Gula Aren',
          stallName: 'Kopi & Teh Abil',
          variantLabel: 'Kurang Manis',
          unitPrice: 12000,
          quantity: 1,
          note: '',
        },
      ],
      total: 29000,
      status: 'disiapkan',
      createdAt: new Date(now - 6 * 60 * 1000).toISOString(),
    },
  ];
}

export function getStallName(stallId: string): string {
  return STALLS.find((s) => s.id === stallId)?.name ?? 'Kantin Abil';
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00A0/g, '');
}

export function formatOrderTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; textClass: string; stepIndex: number }
> = {
  menunggu: {
    label: 'Menunggu Konfirmasi',
    description: 'Pesanan masuk ke antrean stan.',
    textClass: 'text-amber-800',
    stepIndex: 0,
  },
  disiapkan: {
    label: 'Sedang Disiapkan',
    description: 'Stan sedang memasak pesanan Anda.',
    textClass: 'text-blue-800',
    stepIndex: 1,
  },
  siap: {
    label: 'Siap Diambil',
    description: 'Silakan ambil di stan atau tunggu pengantaran meja.',
    textClass: 'text-[#14532D]',
    stepIndex: 2,
  },
  selesai: {
    label: 'Selesai',
    description: 'Pesanan telah diterima pelanggan.',
    textClass: 'text-[#525B56]',
    stepIndex: 3,
  },
  dibatalkan: {
    label: 'Dibatalkan',
    description: 'Pesanan dibatalkan sebelum diproses.',
    textClass: 'text-red-800',
    stepIndex: -1,
  },
};
