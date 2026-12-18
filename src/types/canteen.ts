export type Category = 'Makanan Berat' | 'Mie & Kuah' | 'Minuman' | 'Cemilan';

export type ActivePage = 'menu' | 'pesanan' | 'kelola' | 'php';

export type OrderStatus = 'menunggu' | 'disiapkan' | 'siap' | 'selesai' | 'dibatalkan';

export type PickupMethod = 'ambil' | 'meja';

export type PaymentMethod = 'tunai' | 'qris';

export interface Stall {
  id: string;
  number: string;
  name: string;
  specialty: string;
  hours: string;
  description: string;
}

export interface MenuVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  name: string;
  stallId: string;
  category: Category;
  price: number;
  prepMinutes: number;
  description: string;
  image?: string;
  featured?: boolean;
  available: boolean;
  variantGroupLabel?: string;
  variants: MenuVariant[];
}

export interface CartItem {
  key: string;
  menuId: string;
  name: string;
  stallName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  note: string;
  image?: string;
}

export interface OrderItem {
  menuId: string;
  name: string;
  stallName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  note: string;
}

export interface Order {
  id: string;
  code: string;
  customerName: string;
  studentId: string;
  pickupMethod: PickupMethod;
  tableNumber: string;
  paymentMethod: PaymentMethod;
  note: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CheckoutPayload {
  customerName: string;
  studentId: string;
  pickupMethod: PickupMethod;
  tableNumber: string;
  paymentMethod: PaymentMethod;
  note: string;
}

export interface MenuFormValues {
  id?: string;
  name: string;
  stallId: string;
  category: Category;
  price: number;
  prepMinutes: number;
  description: string;
  available: boolean;
  variantGroupLabel: string;
  variants: MenuVariant[];
  image?: string;
  featured?: boolean;
}
