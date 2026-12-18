<?php
declare(strict_types=1);

/**
 * Konfigurasi utama Kantin Abil (PHP).
 * Default menggunakan penyimpanan JSON agar langsung berjalan di XAMPP/Laragon
 * tanpa konfigurasi database. Ubah STORAGE_MODE ke 'mysql' jika ingin memakai MySQL.
 */

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

const STORAGE_MODE = 'json'; // 'json' atau 'mysql'
const DATA_DIR = __DIR__ . '/data';

// Pengaturan MySQL (dipakai bila STORAGE_MODE = 'mysql')
define('DB_HOST', getenv('KANTIN_DB_HOST') ?: '127.0.0.1');
define('DB_NAME', getenv('KANTIN_DB_NAME') ?: 'kantin_selasar');
define('DB_USER', getenv('KANTIN_DB_USER') ?: 'root');
define('DB_PASS', getenv('KANTIN_DB_PASS') ?: '');

const ALLOWED_CATEGORIES = ['Makanan Berat', 'Mie & Kuah', 'Minuman', 'Cemilan'];
const ALLOWED_STATUSES = ['menunggu', 'disiapkan', 'siap', 'selesai', 'dibatalkan'];

const STALLS = [
    ['id' => 'bu-sari', 'number' => 'Stan 01', 'name' => 'Warung Bu Sari', 'specialty' => 'Nasi & Lauk Rumahan', 'hours' => '07.00–16.30 WIB'],
    ['id' => 'pak-joko', 'number' => 'Stan 02', 'name' => 'Bakmi & Bakso Pak Joko', 'specialty' => 'Mie, Bakso & Soto', 'hours' => '08.00–17.00 WIB'],
    ['id' => 'kopi-selasar', 'number' => 'Stan 03', 'name' => 'Kopi & Teh Abil', 'specialty' => 'Kopi, Teh & Susu', 'hours' => '07.00–17.00 WIB'],
    ['id' => 'jajan-kampus', 'number' => 'Stan 04', 'name' => 'Kedai Jajan Kampus', 'specialty' => 'Gorengan & Cemilan', 'hours' => '07.30–16.00 WIB'],
];

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function formatRupiah(int $amount): string
{
    return 'Rp' . number_format($amount, 0, ',', '.');
}

function getStallName(string $stallId): string
{
    foreach (STALLS as $stall) {
        if ($stall['id'] === $stallId) {
            return $stall['name'];
        }
    }
    return 'Kantin Abil';
}

function isValidStallId(string $stallId): bool
{
    foreach (STALLS as $stall) {
        if ($stall['id'] === $stallId) {
            return true;
        }
    }
    return false;
}

function csrfToken(): string
{
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrf(?string $token): bool
{
    if (!is_string($token) || empty($_SESSION['csrf_token'])) {
        return false;
    }
    return hash_equals((string) $_SESSION['csrf_token'], $token);
}

function isAdminLoggedIn(): bool
{
    return !empty($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

function jsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function ensureDataDir(): void
{
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0755, true);
    }
    $htaccess = DATA_DIR . '/.htaccess';
    if (!file_exists($htaccess)) {
        file_put_contents($htaccess, "Require all denied\n");
    }
}

function getPdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_NAME);
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function defaultMenus(): array
{
    return [
        ['id' => 'ayam-geprek', 'name' => 'Nasi Ayam Geprek Sambal Bawang', 'stall_id' => 'bu-sari', 'category' => 'Makanan Berat', 'price' => 15000, 'prep_minutes' => 7, 'description' => 'Ayam goreng tepung renyah digeprek dengan sambal bawang segar, nasi pulen, tempe goreng, dan lalapan.', 'available' => true],
        ['id' => 'nasi-goreng', 'name' => 'Nasi Goreng Kampus Spesial', 'stall_id' => 'bu-sari', 'category' => 'Makanan Berat', 'price' => 16000, 'prep_minutes' => 8, 'description' => 'Nasi goreng bumbu kecap manis dengan ayam suwir, telur mata sapi, acar, dan kerupuk.', 'available' => true],
        ['id' => 'mie-ayam-bakso', 'name' => 'Mie Ayam Bakso Komplit', 'stall_id' => 'pak-joko', 'category' => 'Mie & Kuah', 'price' => 17000, 'prep_minutes' => 6, 'description' => 'Mie telur kenyal dengan topping ayam kecap gurih, sawi hijau, pangsit renyah, dan dua bakso sapi.', 'available' => true],
        ['id' => 'es-kopi-susu', 'name' => 'Es Kopi Susu Gula Aren', 'stall_id' => 'kopi-selasar', 'category' => 'Minuman', 'price' => 12000, 'prep_minutes' => 4, 'description' => 'Paduan espresso, susu segar dingin, dan sirup gula aren organik.', 'available' => true],
        ['id' => 'risol-mayo', 'name' => 'Paket Risol Mayo & Tahu Crispy', 'stall_id' => 'jajan-kampus', 'category' => 'Cemilan', 'price' => 10000, 'prep_minutes' => 5, 'description' => 'Dua potong risol mayo isi daging asap dan telur rebus disertai tahu crispy dan cabai rawit.', 'available' => true],
        ['id' => 'nasi-telur-crispy', 'name' => 'Nasi Telur Dadar Crispy Pontianak', 'stall_id' => 'bu-sari', 'category' => 'Makanan Berat', 'price' => 11000, 'prep_minutes' => 5, 'description' => 'Telur dadar garing disiram kecap bawang putih gurih di atas nasi putih hangat.', 'available' => true],
        ['id' => 'soto-ayam', 'name' => 'Soto Ayam Lamongan Koya', 'stall_id' => 'pak-joko', 'category' => 'Mie & Kuah', 'price' => 15000, 'prep_minutes' => 6, 'description' => 'Kuah kuning rempah hangat berisi suwiran ayam, soun, telur rebus, jeruk nipis, dan koya.', 'available' => true],
        ['id' => 'es-teh-melati', 'name' => 'Es Teh Melati Jumbo', 'stall_id' => 'kopi-selasar', 'category' => 'Minuman', 'price' => 5000, 'prep_minutes' => 2, 'description' => 'Seduhan teh melati wangi dengan gula pasir murni dalam gelas besar.', 'available' => true],
        ['id' => 'pisang-goreng', 'name' => 'Pisang Goreng Keju Cokelat', 'stall_id' => 'jajan-kampus', 'category' => 'Cemilan', 'price' => 11000, 'prep_minutes' => 6, 'description' => 'Pisang kepok goreng renyah dengan taburan keju parut, meses cokelat, dan susu kental manis.', 'available' => true],
    ];
}

function readJsonFile(string $filename, array $fallback = []): array
{
    ensureDataDir();
    $path = DATA_DIR . '/' . $filename;
    if (!file_exists($path)) {
        writeJsonFile($filename, $fallback);
        return $fallback;
    }
    $raw = file_get_contents($path);
    $decoded = $raw !== false ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : $fallback;
}

function writeJsonFile(string $filename, array $data): void
{
    ensureDataDir();
    $path = DATA_DIR . '/' . $filename;
    $handle = fopen($path, 'c+');
    if ($handle === false) {
        throw new RuntimeException('Gagal membuka berkas penyimpanan.');
    }
    try {
        flock($handle, LOCK_EX);
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        fflush($handle);
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

function getMenus(): array
{
    if (STORAGE_MODE === 'mysql') {
        $stmt = getPdo()->query('SELECT id, name, stall_id, category, price, prep_minutes, description, available FROM menus ORDER BY created_at DESC');
        $rows = $stmt->fetchAll();
        return array_map(static function (array $row): array {
            $row['price'] = (int) $row['price'];
            $row['prep_minutes'] = (int) $row['prep_minutes'];
            $row['available'] = (bool) $row['available'];
            return $row;
        }, $rows);
    }
    return readJsonFile('menus.json', defaultMenus());
}

function saveMenuRecord(array $record, bool $isUpdate): void
{
    if (STORAGE_MODE === 'mysql') {
        $pdo = getPdo();
        if ($isUpdate) {
            $stmt = $pdo->prepare('UPDATE menus SET name = :name, stall_id = :stall_id, category = :category, price = :price, prep_minutes = :prep_minutes, description = :description, available = :available WHERE id = :id');
        } else {
            $stmt = $pdo->prepare('INSERT INTO menus (id, name, stall_id, category, price, prep_minutes, description, available) VALUES (:id, :name, :stall_id, :category, :price, :prep_minutes, :description, :available)');
        }
        $stmt->execute([
            ':id' => $record['id'],
            ':name' => $record['name'],
            ':stall_id' => $record['stall_id'],
            ':category' => $record['category'],
            ':price' => $record['price'],
            ':prep_minutes' => $record['prep_minutes'],
            ':description' => $record['description'],
            ':available' => $record['available'] ? 1 : 0,
        ]);
        return;
    }

    $menus = getMenus();
    if ($isUpdate) {
        $menus = array_map(static fn(array $m): array => $m['id'] === $record['id'] ? $record : $m, $menus);
    } else {
        array_unshift($menus, $record);
    }
    writeJsonFile('menus.json', $menus);
}

function deleteMenuRecord(string $id): void
{
    if (STORAGE_MODE === 'mysql') {
        $stmt = getPdo()->prepare('DELETE FROM menus WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return;
    }
    $menus = array_values(array_filter(getMenus(), static fn(array $m): bool => $m['id'] !== $id));
    writeJsonFile('menus.json', $menus);
}

function getOrders(): array
{
    if (STORAGE_MODE === 'mysql') {
        $pdo = getPdo();
        $orders = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100')->fetchAll();
        $itemStmt = $pdo->prepare('SELECT menu_id, menu_name, unit_price, quantity FROM order_items WHERE order_id = :order_id');
        foreach ($orders as &$order) {
            $order['total'] = (int) $order['total'];
            $itemStmt->execute([':order_id' => $order['id']]);
            $order['items'] = $itemStmt->fetchAll();
        }
        unset($order);
        return $orders;
    }
    return readJsonFile('orders.json', []);
}

function insertOrderRecord(array $order): void
{
    if (STORAGE_MODE === 'mysql') {
        $pdo = getPdo();
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('INSERT INTO orders (id, code, customer_name, student_id, pickup_method, table_number, payment_method, note, total, status, created_at) VALUES (:id, :code, :customer_name, :student_id, :pickup_method, :table_number, :payment_method, :note, :total, :status, :created_at)');
            $stmt->execute([
                ':id' => $order['id'],
                ':code' => $order['code'],
                ':customer_name' => $order['customer_name'],
                ':student_id' => $order['student_id'],
                ':pickup_method' => $order['pickup_method'],
                ':table_number' => $order['table_number'],
                ':payment_method' => $order['payment_method'],
                ':note' => $order['note'],
                ':total' => $order['total'],
                ':status' => $order['status'],
                ':created_at' => $order['created_at'],
            ]);
            $itemStmt = $pdo->prepare('INSERT INTO order_items (order_id, menu_id, menu_name, unit_price, quantity) VALUES (:order_id, :menu_id, :menu_name, :unit_price, :quantity)');
            foreach ($order['items'] as $item) {
                $itemStmt->execute([
                    ':order_id' => $order['id'],
                    ':menu_id' => $item['menu_id'],
                    ':menu_name' => $item['menu_name'],
                    ':unit_price' => $item['unit_price'],
                    ':quantity' => $item['quantity'],
                ]);
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        return;
    }

    $orders = getOrders();
    array_unshift($orders, $order);
    writeJsonFile('orders.json', array_slice($orders, 0, 200));
}

function updateOrderStatusRecord(string $orderId, string $status): bool
{
    if (!in_array($status, ALLOWED_STATUSES, true)) {
        return false;
    }
    if (STORAGE_MODE === 'mysql') {
        $stmt = getPdo()->prepare('UPDATE orders SET status = :status WHERE id = :id');
        $stmt->execute([':status' => $status, ':id' => $orderId]);
        return $stmt->rowCount() > 0;
    }
    $found = false;
    $orders = array_map(static function (array $o) use ($orderId, $status, &$found): array {
        if ($o['id'] === $orderId) {
            $o['status'] = $status;
            $found = true;
        }
        return $o;
    }, getOrders());
    if ($found) {
        writeJsonFile('orders.json', $orders);
    }
    return $found;
}

function getAdminConfig(): ?array
{
    $envUser = getenv('KANTIN_ADMIN_USER');
    $envHash = getenv('KANTIN_ADMIN_HASH');
    if (is_string($envUser) && $envUser !== '' && is_string($envHash) && $envHash !== '') {
        return ['username' => $envUser, 'password_hash' => $envHash];
    }
    ensureDataDir();
    $path = DATA_DIR . '/admin.json';
    if (!file_exists($path)) {
        return null;
    }
    $decoded = json_decode((string) file_get_contents($path), true);
    if (!is_array($decoded) || empty($decoded['username']) || empty($decoded['password_hash'])) {
        return null;
    }
    return $decoded;
}

function saveAdminConfig(string $username, string $plainPassword): void
{
    writeJsonFile('admin.json', [
        'username' => trim($username),
        'password_hash' => password_hash($plainPassword, PASSWORD_DEFAULT),
    ]);
}
