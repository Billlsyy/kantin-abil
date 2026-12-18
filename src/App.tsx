import { useCallback, useState } from 'react';
import { AdminView } from './components/AdminView';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { MenuDetailModal } from './components/MenuDetailModal';
import { OrdersView } from './components/OrdersView';
import { PhpExportView } from './components/PhpExportView';
import { Toast } from './components/Toast';
import { ORDER_STATUS_META } from './data/seedData';
import { useCanteenStore } from './hooks/useCanteenStore';
import type {
  ActivePage,
  Category,
  MenuFormValues,
  MenuItem,
  MenuVariant,
  Order,
  OrderStatus,
} from './types/canteen';

export default function App() {
  const store = useCanteenStore();

  const [activePage, setActivePage] = useState<ActivePage>('menu');
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<MenuItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Catalog filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Semua'>('Semua');
  const [selectedStall, setSelectedStall] = useState('semua');
  const [availableOnly, setAvailableOnly] = useState(false);

  // Pre-filled query when jumping from receipt to tracker
  const [trackedCode, setTrackedCode] = useState('');
  const [trackerKey, setTrackerKey] = useState(0);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (page: ActivePage, sectionId?: string) => {
      if (page === 'pesanan') {
        setTrackedCode('');
        setTrackerKey((k) => k + 1);
      }
      setActivePage(page);
      if (page === 'menu' && sectionId) {
        window.setTimeout(() => scrollToSection(sectionId), 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToSection]
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedStall('semua');
    setAvailableOnly(false);
  }, []);

  const handleQuickAdd = useCallback(
    (menu: MenuItem) => {
      store.addToCart(menu);
      notify(`${menu.name} ditambahkan ke keranjang.`);
    },
    [store, notify]
  );

  const handleAddFromModal = useCallback(
    (menu: MenuItem, variant: MenuVariant, quantity: number, note: string) => {
      store.addToCart(menu, variant, quantity, note);
      notify(`${quantity}× ${menu.name} ditambahkan ke keranjang.`);
    },
    [store, notify]
  );

  const handleTrackOrder = useCallback((code: string) => {
    setTrackedCode(code);
    setTrackerKey((k) => k + 1);
    setActivePage('pesanan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReorder = useCallback(
    (order: Order) => {
      const { added, skipped } = store.reorderItems(order);
      if (added === 0) {
        notify('Menu pada pesanan tersebut saat ini sedang habis.');
        return;
      }
      if (skipped > 0) {
        notify(`${added} item dimasukkan ke keranjang (${skipped} menu sedang habis).`);
      } else {
        notify(`${added} item dari ${order.code} dimasukkan ke keranjang.`);
      }
      setCartOpen(true);
    },
    [store, notify]
  );

  const handleUpdateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      store.updateOrderStatus(orderId, status);
      notify(`Status pesanan diubah menjadi ${ORDER_STATUS_META[status].label}.`);
    },
    [store, notify]
  );

  const handleSaveMenu = useCallback(
    (values: MenuFormValues) => {
      store.saveMenu(values);
      notify(values.id ? 'Perubahan menu berhasil disimpan.' : 'Menu baru berhasil ditambahkan.');
    },
    [store, notify]
  );

  const handleDeleteMenu = useCallback(
    (menuId: string) => {
      store.deleteMenu(menuId);
      notify('Menu telah dihapus dari daftar.');
    },
    [store, notify]
  );

  const handleResetDefaults = useCallback(() => {
    store.resetToDefaults();
    notify('Data menu dan pesanan dikembalikan ke data awal.');
  }, [store, notify]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F7] text-[#141816]">
      <Header
        activePage={activePage}
        cartCount={store.cartCount}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'menu' && (
          <HomeView
            menus={store.menus}
            cart={store.cart}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedStall={selectedStall}
            availableOnly={availableOnly}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onStallChange={setSelectedStall}
            onAvailableOnlyChange={setAvailableOnly}
            onResetFilters={handleResetFilters}
            onSelectMenu={setSelectedMenu}
            onQuickAdd={handleQuickAdd}
            onQuickDecrement={store.decrementMenuDefault}
            onOpenOrders={() => handleNavigate('pesanan')}
            onScrollToMenu={() => scrollToSection('menu')}
          />
        )}

        {activePage === 'pesanan' && (
          <OrdersView
            key={trackerKey}
            orders={store.orders}
            initialQuery={trackedCode}
            onReorder={handleReorder}
            onCancelOrder={(id) => handleUpdateOrderStatus(id, 'dibatalkan')}
            onBrowseMenu={() => handleNavigate('menu', 'menu')}
          />
        )}

        {activePage === 'kelola' && (
          <AdminView
            menus={store.menus}
            orders={store.orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSaveMenu={handleSaveMenu}
            onDeleteMenu={handleDeleteMenu}
            onToggleAvailability={store.toggleMenuAvailability}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activePage === 'php' && <PhpExportView onNotify={notify} />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <MenuDetailModal
        menu={selectedMenu}
        onClose={() => setSelectedMenu(null)}
        onAddToCart={handleAddFromModal}
      />

      <CartDrawer
        open={cartOpen}
        cart={store.cart}
        cartTotal={store.cartTotal}
        onClose={() => setCartOpen(false)}
        onUpdateQty={store.updateCartQty}
        onRemoveItem={store.removeFromCart}
        onPlaceOrder={store.placeOrder}
        onTrackOrder={handleTrackOrder}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
