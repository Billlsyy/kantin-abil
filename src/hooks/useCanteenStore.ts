import { useCallback, useEffect, useState } from 'react';
import { createInitialOrders, getStallName, INITIAL_MENUS } from '../data/seedData';
import type {
  CartItem,
  CheckoutPayload,
  MenuFormValues,
  MenuItem,
  MenuVariant,
  Order,
  OrderStatus,
} from '../types/canteen';

const MENUS_KEY = 'kantin_selasar_menus_v1';
const CART_KEY = 'kantin_selasar_cart_v1';
const ORDERS_KEY = 'kantin_selasar_orders_v1';

function readStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors silently.
  }
}

function generateOrderCode(existingOrders: Order[]): string {
  const used = new Set(existingOrders.map((o) => o.code));
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const num = Math.floor(1050 + Math.random() * 8900);
    const code = `KS-${num}`;
    if (!used.has(code)) return code;
  }
  return `KS-${Date.now().toString().slice(-4)}`;
}

export function buildCartKey(menuId: string, variantLabel: string, note: string): string {
  return `${menuId}::${variantLabel.trim().toLowerCase()}::${note.trim().toLowerCase()}`;
}

export function useCanteenStore() {
  const [menus, setMenus] = useState<MenuItem[]>(() => readStorage(MENUS_KEY, () => INITIAL_MENUS));
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(CART_KEY, () => []));
  const [orders, setOrders] = useState<Order[]>(() => readStorage(ORDERS_KEY, createInitialOrders));

  useEffect(() => {
    writeStorage(MENUS_KEY, menus);
  }, [menus]);

  useEffect(() => {
    writeStorage(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(ORDERS_KEY, orders);
  }, [orders]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === MENUS_KEY && event.newValue) {
        try {
          setMenus(JSON.parse(event.newValue) as MenuItem[]);
        } catch {
          // ignore malformed sync
        }
      } else if (event.key === ORDERS_KEY && event.newValue) {
        try {
          setOrders(JSON.parse(event.newValue) as Order[]);
        } catch {
          // ignore malformed sync
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addToCart = useCallback(
    (menu: MenuItem, variant?: MenuVariant, quantity = 1, note = '') => {
      if (!menu.available) return;
      const chosenVariant = variant ?? menu.variants[0] ?? { id: 'standar', label: 'Standar', priceDelta: 0 };
      const unitPrice = Math.max(1000, menu.price + chosenVariant.priceDelta);
      const cleanNote = note.trim().slice(0, 120);
      const key = buildCartKey(menu.id, chosenVariant.label, cleanNote);

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex ? { ...item, quantity: Math.min(30, item.quantity + quantity) } : item
          );
        }
        return [
          ...prev,
          {
            key,
            menuId: menu.id,
            name: menu.name,
            stallName: getStallName(menu.stallId),
            variantLabel: chosenVariant.label,
            unitPrice,
            quantity: Math.min(30, Math.max(1, quantity)),
            note: cleanNote,
            image: menu.image,
          },
        ];
      });
    },
    []
  );

  const updateCartQty = useCallback((key: string, nextQty: number) => {
    setCart((prev) => {
      if (nextQty <= 0) return prev.filter((item) => item.key !== key);
      return prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(30, nextQty) } : item));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const decrementMenuDefault = useCallback((menuId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.menuId === menuId);
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) return prev.filter((_, i) => i !== idx);
      return prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity - 1 } : item));
    });
  }, []);

  const placeOrder = useCallback(
    (payload: CheckoutPayload): Order | null => {
      if (cart.length === 0) return null;
      const total = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const newOrder: Order = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code: generateOrderCode(orders),
        customerName: payload.customerName.trim(),
        studentId: payload.studentId.trim(),
        pickupMethod: payload.pickupMethod,
        tableNumber: payload.pickupMethod === 'meja' ? payload.tableNumber.trim() : '',
        paymentMethod: payload.paymentMethod,
        note: payload.note.trim(),
        items: cart.map((item) => ({
          menuId: item.menuId,
          name: item.name,
          stallName: item.stallName,
          variantLabel: item.variantLabel,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          note: item.note,
        })),
        total,
        status: 'menunggu',
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    [cart, orders]
  );

  const reorderItems = useCallback(
    (order: Order): { added: number; skipped: number } => {
      let added = 0;
      let skipped = 0;
      order.items.forEach((orderItem) => {
        const menu = menus.find((m) => m.id === orderItem.menuId);
        if (!menu || !menu.available) {
          skipped += 1;
          return;
        }
        const matchedVariant =
          menu.variants.find((v) => v.label.toLowerCase() === orderItem.variantLabel.toLowerCase()) ??
          menu.variants[0];
        addToCart(menu, matchedVariant, orderItem.quantity, orderItem.note);
        added += orderItem.quantity;
      });
      return { added, skipped };
    },
    [menus, addToCart]
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  }, []);

  const saveMenu = useCallback((values: MenuFormValues): MenuItem => {
    const cleanVariants =
      values.variants.length > 0
        ? values.variants
        : [{ id: 'standar', label: 'Standar', priceDelta: 0 }];

    if (values.id) {
      let updated: MenuItem | null = null;
      setMenus((prev) =>
        prev.map((item) => {
          if (item.id !== values.id) return item;
          updated = {
            ...item,
            name: values.name.trim(),
            stallId: values.stallId,
            category: values.category,
            price: Math.max(1000, Math.round(values.price)),
            prepMinutes: Math.max(1, Math.round(values.prepMinutes)),
            description: values.description.trim(),
            available: values.available,
            variantGroupLabel: values.variantGroupLabel.trim() || 'Pilihan',
            variants: cleanVariants,
          };
          return updated;
        })
      );
      if (updated) return updated;
    }

    const created: MenuItem = {
      id: `menu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: values.name.trim(),
      stallId: values.stallId,
      category: values.category,
      price: Math.max(1000, Math.round(values.price)),
      prepMinutes: Math.max(1, Math.round(values.prepMinutes)),
      description: values.description.trim(),
      available: values.available,
      variantGroupLabel: values.variantGroupLabel.trim() || 'Pilihan',
      variants: cleanVariants,
      featured: false,
    };
    setMenus((prev) => [created, ...prev]);
    return created;
  }, []);

  const deleteMenu = useCallback((menuId: string) => {
    setMenus((prev) => prev.filter((item) => item.id !== menuId));
    setCart((prev) => prev.filter((item) => item.menuId !== menuId));
  }, []);

  const toggleMenuAvailability = useCallback((menuId: string) => {
    setMenus((prev) =>
      prev.map((item) => (item.id === menuId ? { ...item, available: !item.available } : item))
    );
  }, []);

  const resetToDefaults = useCallback(() => {
    setMenus(INITIAL_MENUS);
    setOrders(createInitialOrders());
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return {
    menus,
    cart,
    orders,
    cartCount,
    cartTotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    decrementMenuDefault,
    placeOrder,
    reorderItems,
    updateOrderStatus,
    saveMenu,
    deleteMenu,
    toggleMenuAvailability,
    resetToDefaults,
  };
}
