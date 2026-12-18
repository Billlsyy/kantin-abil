(function () {
  'use strict';

  const STORAGE_KEY = 'kantin_selasar_php_cart';
  const csrfToken = document.body.dataset.csrf || '';

  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const backdrop = document.getElementById('cart-backdrop');
  const cartCountEl = document.getElementById('cart-count');
  const cartItemsEl = document.getElementById('cart-items');
  const cartEmptyEl = document.getElementById('cart-empty');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutError = document.getElementById('checkout-error');
  const pickupSelect = document.getElementById('pickup-method');
  const tableField = document.getElementById('table-field');
  const receiptEl = document.getElementById('order-receipt');

  const searchInput = document.getElementById('search-input');
  const tabs = document.querySelectorAll('.tab');
  const menuRows = document.querySelectorAll('.menu-row');
  const emptyMenuMsg = document.getElementById('empty-menu-msg');

  const trackForm = document.getElementById('track-form');
  const trackCodeInput = document.getElementById('track-code');
  const trackResultEl = document.getElementById('track-result');

  let activeCategory = 'Semua';
  let cart = loadCart();

  function formatRupiah(amount) {
    return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
  }

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function addToCart(item) {
    const existing = cart.find((c) => c.menu_id === item.menu_id);
    if (existing) {
      existing.quantity = Math.min(30, existing.quantity + 1);
    } else {
      cart.push({ ...item, quantity: 1 });
    }
    saveCart();
    renderCart();
  }

  function updateQty(menuId, delta) {
    cart = cart
      .map((item) => (item.menu_id === menuId ? { ...item, quantity: item.quantity + delta } : item))
      .filter((item) => item.quantity > 0);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const count = cart.reduce((sum, i) => sum + i.quantity, 0);
    const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    cartCountEl.textContent = String(count);
    cartTotalEl.textContent = formatRupiah(total);

    clearChildren(cartItemsEl);

    if (cart.length === 0) {
      cartEmptyEl.classList.remove('hidden');
      checkoutForm.classList.add('hidden');
      return;
    }

    cartEmptyEl.classList.add('hidden');
    receiptEl.classList.add('hidden');
    checkoutForm.classList.remove('hidden');

    cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'cart-item';

      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = item.name;
      const sub = document.createElement('p');
      sub.className = 'meta';
      sub.textContent = formatRupiah(item.price * item.quantity);
      info.append(title, sub);

      const qtyGroup = document.createElement('div');
      qtyGroup.className = 'qty-group';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'btn btn-outline btn-sm';
      minusBtn.textContent = '−';
      minusBtn.addEventListener('click', () => updateQty(item.menu_id, -1));

      const qtyText = document.createElement('span');
      qtyText.className = 'mono';
      qtyText.textContent = String(item.quantity);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'btn btn-outline btn-sm';
      plusBtn.textContent = '+';
      plusBtn.addEventListener('click', () => updateQty(item.menu_id, 1));

      qtyGroup.append(minusBtn, qtyText, plusBtn);
      li.append(info, qtyGroup);
      cartItemsEl.appendChild(li);
    });
  }

  function applyFilters() {
    const query = (searchInput.value || '').trim().toLowerCase();
    let visible = 0;

    menuRows.forEach((row) => {
      const category = row.dataset.category || '';
      const haystack = `${row.dataset.name} ${row.dataset.stall} ${category}`.toLowerCase();
      const match = (activeCategory === 'Semua' || category === activeCategory) && haystack.includes(query);
      row.classList.toggle('hidden', !match);
      if (match) visible += 1;
    });

    emptyMenuMsg.classList.toggle('hidden', visible > 0);
  }

  function openDrawer() {
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    renderCart();
  }

  function closeDrawer() {
    backdrop.classList.add('hidden');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  openCartBtn.addEventListener('click', openDrawer);
  closeCartBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });

  document.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.menu-row');
      if (!row) return;
      addToCart({
        menu_id: row.dataset.id,
        name: row.dataset.name,
        price: Number(row.dataset.price || 0),
      });
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.category || 'Semua';
      applyFilters();
    });
  });

  searchInput.addEventListener('input', applyFilters);

  pickupSelect.addEventListener('change', () => {
    tableField.classList.toggle('hidden', pickupSelect.value !== 'meja');
  });

  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    checkoutError.classList.add('hidden');

    const formData = new FormData(checkoutForm);
    const payload = {
      csrf_token: csrfToken,
      customer_name: String(formData.get('customer_name') || ''),
      student_id: String(formData.get('student_id') || ''),
      pickup_method: String(formData.get('pickup_method') || 'ambil'),
      table_number: String(formData.get('table_number') || ''),
      payment_method: String(formData.get('payment_method') || 'qris'),
      note: String(formData.get('note') || ''),
      items: cart.map((i) => ({ menu_id: i.menu_id, quantity: i.quantity })),
    };

    try {
      const res = await fetch('api.php?action=create_order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        checkoutError.textContent = result.message || 'Gagal membuat pesanan.';
        checkoutError.classList.remove('hidden');
        return;
      }

      cart = [];
      saveCart();
      renderCart();
      checkoutForm.reset();
      tableField.classList.add('hidden');
      cartEmptyEl.classList.add('hidden');

      clearChildren(receiptEl);
      const heading = document.createElement('h3');
      heading.textContent = 'Pesanan Diterima';
      const codeEl = document.createElement('p');
      codeEl.className = 'mono';
      codeEl.textContent = `Kode: ${result.data.code} — Total: ${formatRupiah(result.data.total)}`;
      const hint = document.createElement('p');
      hint.className = 'muted small';
      hint.textContent = 'Simpan kode tersebut untuk melacak status pesanan Anda.';
      receiptEl.append(heading, codeEl, hint);
      receiptEl.classList.remove('hidden');
    } catch {
      checkoutError.textContent = 'Tidak dapat terhubung ke server PHP.';
      checkoutError.classList.remove('hidden');
    }
  });

  trackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = (trackCodeInput.value || '').trim();
    if (!code) return;

    trackResultEl.classList.remove('hidden');
    trackResultEl.textContent = 'Mencari pesanan...';

    try {
      const res = await fetch(`api.php?action=order&code=${encodeURIComponent(code)}`);
      const result = await res.json();
      clearChildren(trackResultEl);

      if (!res.ok || !result.ok) {
        const msg = document.createElement('p');
        msg.className = 'muted';
        msg.textContent = result.message || 'Pesanan tidak ditemukan.';
        trackResultEl.appendChild(msg);
        return;
      }

      const order = result.data;
      const line1 = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${order.code} — ${order.customer_name}`;
      line1.appendChild(strong);

      const line2 = document.createElement('p');
      line2.textContent = `Status: ${String(order.status).toUpperCase()} · Total: ${formatRupiah(order.total)}`;
      trackResultEl.append(line1, line2);
    } catch {
      trackResultEl.textContent = 'Gagal memuat status pesanan.';
    }
  });

  renderCart();
})();
