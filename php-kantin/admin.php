<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$error = '';
$notice = '';
$adminConfig = getAdminConfig();
$needsSetup = $adminConfig === null;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrf(isset($_POST['csrf_token']) ? (string) $_POST['csrf_token'] : null)) {
        $error = 'Token keamanan tidak valid. Silakan muat ulang halaman.';
    } else {
        $action = (string) ($_POST['action'] ?? '');

        if ($action === 'setup' && $needsSetup) {
            $user = trim((string) ($_POST['username'] ?? 'admin'));
            $pass = (string) ($_POST['password'] ?? '');
            if (strlen($user) < 3 || strlen($pass) < 6) {
                $error = 'Username minimal 3 karakter dan kata sandi minimal 6 karakter.';
            } else {
                saveAdminConfig($user, $pass);
                session_regenerate_id(true);
                $_SESSION['admin_logged_in'] = true;
                $_SESSION['admin_user'] = $user;
                header('Location: admin.php');
                exit;
            }
        } elseif ($action === 'login' && !$needsSetup && $adminConfig !== null) {
            $user = trim((string) ($_POST['username'] ?? ''));
            $pass = (string) ($_POST['password'] ?? '');
            if ($user === $adminConfig['username'] && password_verify($pass, $adminConfig['password_hash'])) {
                session_regenerate_id(true);
                $_SESSION['admin_logged_in'] = true;
                $_SESSION['admin_user'] = $user;
                header('Location: admin.php');
                exit;
            }
            $error = 'Username atau kata sandi salah.';
        } elseif ($action === 'logout') {
            $_SESSION = [];
            session_destroy();
            header('Location: admin.php');
            exit;
        } elseif (isAdminLoggedIn()) {
            if ($action === 'update_status') {
                $orderId = (string) ($_POST['order_id'] ?? '');
                $status = (string) ($_POST['status'] ?? '');
                if (updateOrderStatusRecord($orderId, $status)) {
                    $notice = 'Status pesanan berhasil diperbarui.';
                }
            } elseif ($action === 'save_menu') {
                $id = trim((string) ($_POST['id'] ?? ''));
                $name = mb_substr(trim((string) ($_POST['name'] ?? '')), 0, 120);
                $stallId = (string) ($_POST['stall_id'] ?? '');
                $category = (string) ($_POST['category'] ?? '');
                $price = (int) ($_POST['price'] ?? 0);
                $prep = max(1, min(60, (int) ($_POST['prep_minutes'] ?? 5)));
                $desc = mb_substr(trim((string) ($_POST['description'] ?? '')), 0, 255);
                $available = !empty($_POST['available']);

                if ($name === '' || $price < 1000 || !isValidStallId($stallId) || !in_array($category, ALLOWED_CATEGORIES, true)) {
                    $error = 'Periksa kembali data menu. Nama wajib diisi dan harga minimal Rp1.000.';
                } else {
                    $isUpdate = $id !== '';
                    saveMenuRecord([
                        'id' => $isUpdate ? $id : 'menu-' . bin2hex(random_bytes(5)),
                        'name' => $name,
                        'stall_id' => $stallId,
                        'category' => $category,
                        'price' => $price,
                        'prep_minutes' => $prep,
                        'description' => $desc !== '' ? $desc : 'Disajikan hangat setiap hari.',
                        'available' => $available,
                    ], $isUpdate);
                    $notice = $isUpdate ? 'Menu berhasil diperbarui.' : 'Menu baru berhasil ditambahkan.';
                }
            } elseif ($action === 'delete_menu') {
                $id = trim((string) ($_POST['id'] ?? ''));
                if ($id !== '') {
                    deleteMenuRecord($id);
                    $notice = 'Menu berhasil dihapus.';
                }
            }
        }
    }
}

$token = csrfToken();
$menus = isAdminLoggedIn() ? getMenus() : [];
$orders = isAdminLoggedIn() ? getOrders() : [];
$revenue = array_reduce($orders, static fn(int $acc, array $o): int => $o['status'] === 'dibatalkan' ? $acc : $acc + (int) $o['total'], 0);
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kelola Kantin — Kantin Abil</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="index.php" class="brand">Kantin Abil</a>
      <nav class="nav-links">
        <a href="index.php">Kembali ke Halaman Utama</a>
      </nav>
      <?php if (isAdminLoggedIn()): ?>
        <form method="post">
          <input type="hidden" name="csrf_token" value="<?= e($token) ?>">
          <input type="hidden" name="action" value="logout">
          <button type="submit" class="btn btn-outline">Keluar</button>
        </form>
      <?php endif; ?>
    </div>
  </header>

  <main class="container section">
    <?php if (!isAdminLoggedIn()): ?>
      <div class="card auth-card">
        <h1><?= $needsSetup ? 'Buat Akun Admin Pertama' : 'Masuk Panel Pengelola' ?></h1>
        <p class="muted small">
          <?= $needsSetup
              ? 'Atur username dan kata sandi pengelola untuk mulai mengelola pesanan dan menu.'
              : 'Masuk untuk memperbarui antrean pesanan dan daftar menu kantin.' ?>
        </p>
        <?php if ($error !== ''): ?>
          <p class="alert-error" role="alert"><?= e($error) ?></p>
        <?php endif; ?>
        <form method="post" class="checkout-form">
          <input type="hidden" name="csrf_token" value="<?= e($token) ?>">
          <input type="hidden" name="action" value="<?= $needsSetup ? 'setup' : 'login' ?>">
          <label class="field">
            <span>Username</span>
            <input type="text" name="username" class="input" required value="admin" autocomplete="username">
          </label>
          <label class="field">
            <span>Kata Sandi</span>
            <input type="password" name="password" class="input" required minlength="6" autocomplete="<?= $needsSetup ? 'new-password' : 'current-password' ?>">
          </label>
          <button type="submit" class="btn btn-primary full-width">
            <?= $needsSetup ? 'Simpan & Masuk' : 'Masuk' ?>
          </button>
        </form>
      </div>
    <?php else: ?>
      <h1>Kelola Kantin</h1>
      <p class="muted">Mode penyimpanan aktif: <strong><?= e(strtoupper(STORAGE_MODE)) ?></strong></p>

      <?php if ($error !== ''): ?>
        <p class="alert-error" role="alert"><?= e($error) ?></p>
      <?php endif; ?>
      <?php if ($notice !== ''): ?>
        <p class="alert-ok" role="status"><?= e($notice) ?></p>
      <?php endif; ?>

      <div class="summary-strip" style="margin-bottom:2rem;">
        <div><strong><?= count($orders) ?> Pesanan</strong><span>Tercatat di sistem</span></div>
        <div><strong><?= e(formatRupiah($revenue)) ?></strong><span>Estimasi pendapatan</span></div>
        <div><strong><?= count($menus) ?> Menu</strong><span>Total menu terdaftar</span></div>
        <div><strong><?= count(STALLS) ?> Stan</strong><span>Aktif beroperasi</span></div>
      </div>

      <h2>Antrean Pesanan</h2>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Pemesan</th>
              <th>Pengambilan</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <?php if (count($orders) === 0): ?>
              <tr><td colspan="5" class="muted">Belum ada pesanan masuk.</td></tr>
            <?php else: ?>
              <?php foreach ($orders as $order): ?>
                <tr>
                  <td class="mono"><?= e((string) $order['code']) ?></td>
                  <td><?= e((string) $order['customer_name']) ?></td>
                  <td><?= $order['pickup_method'] === 'meja' ? e('Meja ' . $order['table_number']) : 'Ambil di stan' ?></td>
                  <td class="mono"><?= e(formatRupiah((int) $order['total'])) ?></td>
                  <td>
                    <form method="post" class="inline-form">
                      <input type="hidden" name="csrf_token" value="<?= e($token) ?>">
                      <input type="hidden" name="action" value="update_status">
                      <input type="hidden" name="order_id" value="<?= e((string) $order['id']) ?>">
                      <select name="status" class="input input-sm">
                        <?php foreach (ALLOWED_STATUSES as $st): ?>
                          <option value="<?= e($st) ?>"<?= $order['status'] === $st ? ' selected' : '' ?>><?= e(ucfirst($st)) ?></option>
                        <?php endforeach; ?>
                      </select>
                      <button type="submit" class="btn btn-outline btn-sm">Simpan</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php endif; ?>
          </tbody>
        </table>
      </div>

      <h2 style="margin-top:2.5rem;">Tambah Menu Baru</h2>
      <form method="post" class="card admin-menu-form">
        <input type="hidden" name="csrf_token" value="<?= e($token) ?>">
        <input type="hidden" name="action" value="save_menu">
        <div class="form-grid">
          <label class="field">
            <span>Nama Menu</span>
            <input type="text" name="name" class="input" required maxlength="120" placeholder="Contoh: Nasi Pecel Madiun">
          </label>
          <label class="field">
            <span>Stan</span>
            <select name="stall_id" class="input">
              <?php foreach (STALLS as $stall): ?>
                <option value="<?= e($stall['id']) ?>"><?= e($stall['name']) ?></option>
              <?php endforeach; ?>
            </select>
          </label>
          <label class="field">
            <span>Kategori</span>
            <select name="category" class="input">
              <?php foreach (ALLOWED_CATEGORIES as $cat): ?>
                <option value="<?= e($cat) ?>"><?= e($cat) ?></option>
              <?php endforeach; ?>
            </select>
          </label>
          <label class="field">
            <span>Harga (Rp)</span>
            <input type="number" name="price" class="input" required min="1000" step="500" value="12000">
          </label>
          <label class="field">
            <span>Estimasi (menit)</span>
            <input type="number" name="prep_minutes" class="input" required min="1" max="60" value="5">
          </label>
          <label class="field">
            <span>Deskripsi</span>
            <input type="text" name="description" class="input" required maxlength="255" placeholder="Penjelasan singkat hidangan">
          </label>
        </div>
        <label class="checkbox-field">
          <input type="checkbox" name="available" value="1" checked>
          <span>Tersedia untuk dipesan</span>
        </label>
        <button type="submit" class="btn btn-primary">Tambah Menu</button>
      </form>

      <h2 style="margin-top:2rem;">Daftar Menu</h2>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Menu</th>
              <th>Stan</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($menus as $menu): ?>
              <tr>
                <td><?= e((string) $menu['name']) ?></td>
                <td><?= e(getStallName((string) $menu['stall_id'])) ?></td>
                <td><?= e((string) $menu['category']) ?></td>
                <td class="mono"><?= e(formatRupiah((int) $menu['price'])) ?></td>
                <td><?= !empty($menu['available']) ? 'Tersedia' : 'Habis' ?></td>
                <td>
                  <form method="post" class="inline-form">
                    <input type="hidden" name="csrf_token" value="<?= e($token) ?>">
                    <input type="hidden" name="action" value="delete_menu">
                    <input type="hidden" name="id" value="<?= e((string) $menu['id']) ?>">
                    <button type="submit" class="btn btn-outline btn-sm">Hapus</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    <?php endif; ?>
  </main>
</body>
</html>
