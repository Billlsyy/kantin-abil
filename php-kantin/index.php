<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$menus = getMenus();
$token = csrfToken();
$availableCount = count(array_filter($menus, static fn(array $m): bool => !empty($m['available'])));
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kantin Abil — Kantin Kampus Terpadu</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body data-csrf="<?= e($token) ?>">
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="index.php" class="brand">Kantin Abil</a>
      <nav class="nav-links" aria-label="Navigasi utama">
        <a href="#menu">Menu</a>
        <a href="#stan">Stan</a>
        <a href="#lacak">Lacak Pesanan</a>
        <a href="admin.php">Kelola</a>
      </nav>
      <button type="button" id="open-cart-btn" class="btn btn-primary">
        Keranjang (<span id="cart-count">0</span>)
      </button>
    </div>
  </header>

  <main>
    <section class="hero container">
      <p class="kicker">Kantin Kampus · Buka 07.00–17.00 WIB</p>
      <h1 class="hero-title">Makan siang hangat tanpa antre panjang.</h1>
      <p class="hero-subtitle">
        Pesan langsung dari empat stan favorit kampus, bayar tunai atau QRIS di kasir, lalu pantau status pesanan menggunakan kode antrean Anda.
      </p>
      <div class="hero-actions">
        <a href="#menu" class="btn btn-primary">Lihat Menu Hari Ini</a>
        <a href="#lacak" class="text-link">Lacak pesanan</a>
      </div>

      <div class="summary-strip">
        <div>
          <strong><?= count(STALLS) ?> Stan Aktif</strong>
          <span>Nasi rumahan, bakmi, kopi, dan cemilan</span>
        </div>
        <div>
          <strong><?= $availableCount ?> Menu Tersedia</strong>
          <span>Dimasak segar setiap hari</span>
        </div>
        <div>
          <strong>5–8 Menit</strong>
          <span>Rata-rata waktu penyajian</span>
        </div>
        <div>
          <strong>Tunai &amp; QRIS</strong>
          <span>Ambil di stan atau antar ke meja</span>
        </div>
      </div>
    </section>

    <section id="menu" class="section container">
      <div class="section-head">
        <div>
          <h2>Menu Hari Ini</h2>
          <p class="muted">Pilih hidangan lalu atur jumlah langsung di keranjang.</p>
        </div>
        <input type="search" id="search-input" class="input search-input" placeholder="Cari menu atau stan..." aria-label="Cari menu">
      </div>

      <div class="filter-bar" role="tablist" aria-label="Filter kategori">
        <button type="button" class="tab active" data-category="Semua">Semua</button>
        <?php foreach (ALLOWED_CATEGORIES as $cat): ?>
          <button type="button" class="tab" data-category="<?= e($cat) ?>"><?= e($cat) ?></button>
        <?php endforeach; ?>
      </div>

      <div id="menu-grid" class="menu-grid">
        <?php foreach ($menus as $menu): ?>
          <?php $stallName = getStallName((string) $menu['stall_id']); ?>
          <article
            class="menu-row<?= empty($menu['available']) ? ' is-unavailable' : '' ?>"
            data-id="<?= e((string) $menu['id']) ?>"
            data-name="<?= e((string) $menu['name']) ?>"
            data-stall="<?= e($stallName) ?>"
            data-category="<?= e((string) $menu['category']) ?>"
            data-price="<?= (int) $menu['price'] ?>"
            data-available="<?= !empty($menu['available']) ? '1' : '0' ?>"
          >
            <div class="menu-info">
              <p class="meta"><?= e($stallName) ?> · <?= e((string) $menu['category']) ?> · <?= (int) $menu['prep_minutes'] ?> mnt</p>
              <h3><?= e((string) $menu['name']) ?></h3>
              <p class="desc"><?= e((string) $menu['description']) ?></p>
              <p class="price"><?= e(formatRupiah((int) $menu['price'])) ?></p>
            </div>
            <div class="menu-action">
              <?php if (!empty($menu['available'])): ?>
                <button type="button" class="btn btn-outline add-to-cart-btn">+ Tambah</button>
              <?php else: ?>
                <span class="muted small">Stok habis</span>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
      <p id="empty-menu-msg" class="empty-note hidden">Menu tidak ditemukan. Coba kata kunci atau kategori lain.</p>
    </section>

    <section id="stan" class="section container">
      <div class="section-head">
        <div>
          <h2>Stan di Kantin Abil</h2>
          <p class="muted">Empat stan aktif di Kantin Kampus.</p>
        </div>
      </div>
      <div class="stall-grid">
        <?php foreach (STALLS as $stall): ?>
          <div class="card">
            <p class="meta mono"><?= e($stall['number']) ?></p>
            <h3><?= e($stall['name']) ?></h3>
            <p class="accent-text small"><?= e($stall['specialty']) ?></p>
            <p class="muted small"><?= e($stall['hours']) ?></p>
          </div>
        <?php endforeach; ?>
      </div>
    </section>

    <section id="lacak" class="section container">
      <div class="card track-box">
        <h2>Lacak Pesanan</h2>
        <p class="muted">Masukkan kode pesanan (contoh: KS-4821) untuk melihat status terbaru.</p>
        <form id="track-form" class="track-form">
          <input type="text" id="track-code" class="input" placeholder="Masukkan kode pesanan..." required>
          <button type="submit" class="btn btn-primary">Cek Status</button>
        </form>
        <div id="track-result" class="track-result hidden" aria-live="polite"></div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <p><strong>Kantin Abil</strong> · Kantin Kampus · Senin–Jumat 07.00–17.00 WIB</p>
      <a href="admin.php" class="text-link">Masuk Panel Kelola</a>
    </div>
  </footer>

  <!-- Panel Keranjang & Checkout -->
  <div id="cart-backdrop" class="drawer-backdrop hidden" aria-hidden="true">
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
      <div class="drawer-head">
        <h3>Keranjang Pesanan</h3>
        <button type="button" id="close-cart-btn" class="icon-btn" aria-label="Tutup">×</button>
      </div>
      <div class="drawer-body">
        <ul id="cart-items" class="cart-list"></ul>
        <p id="cart-empty" class="empty-note">Keranjang masih kosong.</p>

        <form id="checkout-form" class="checkout-form hidden">
          <hr class="divider">
          <p id="checkout-error" class="alert-error hidden" role="alert"></p>

          <label class="field">
            <span>Nama Pemesan</span>
            <input type="text" name="customer_name" class="input" required maxlength="80" placeholder="Contoh: Dinda Maharani">
          </label>
          <label class="field">
            <span>NIM / Program Studi (opsional)</span>
            <input type="text" name="student_id" class="input" maxlength="60" placeholder="Contoh: 23051204018">
          </label>
          <label class="field">
            <span>Cara Pengambilan</span>
            <select name="pickup_method" id="pickup-method" class="input">
              <option value="ambil">Ambil di Stan</option>
              <option value="meja">Antar ke Meja</option>
            </select>
          </label>
          <label class="field hidden" id="table-field">
            <span>Nomor Meja</span>
            <input type="text" name="table_number" class="input" maxlength="30" placeholder="Contoh: Meja 12">
          </label>
          <label class="field">
            <span>Metode Pembayaran</span>
            <select name="payment_method" class="input">
              <option value="qris">QRIS Kampus (di kasir)</option>
              <option value="tunai">Bayar Tunai</option>
            </select>
          </label>
          <label class="field">
            <span>Catatan (opsional)</span>
            <input type="text" name="note" class="input" maxlength="200" placeholder="Contoh: sambal dipisah">
          </label>

          <div class="total-row">
            <span>Total</span>
            <strong id="cart-total" class="mono">Rp0</strong>
          </div>
          <button type="submit" class="btn btn-primary full-width">Buat Pesanan</button>
        </form>

        <div id="order-receipt" class="receipt hidden"></div>
      </div>
    </aside>
  </div>

  <script src="script.js"></script>
</body>
</html>
