<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string) ($_GET['action'] ?? '');

try {
    if ($method === 'GET' && $action === 'menus') {
        $menus = array_map(static function (array $m): array {
            $m['stall_name'] = getStallName((string) $m['stall_id']);
            return $m;
        }, getMenus());
        jsonResponse(['ok' => true, 'data' => $menus]);
    }

    if ($method === 'GET' && $action === 'order') {
        $code = strtoupper(trim((string) ($_GET['code'] ?? '')));
        if ($code === '') {
            jsonResponse(['ok' => false, 'message' => 'Masukkan kode pesanan.'], 400);
        }
        foreach (getOrders() as $order) {
            if (strtoupper((string) $order['code']) === $code) {
                jsonResponse(['ok' => true, 'data' => $order]);
            }
        }
        jsonResponse(['ok' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
    }

    if ($method === 'POST' && $action === 'create_order') {
        $raw = file_get_contents('php://input');
        $body = is_string($raw) ? json_decode($raw, true) : null;
        if (!is_array($body)) {
            jsonResponse(['ok' => false, 'message' => 'Format data tidak valid.'], 400);
        }
        if (!verifyCsrf(isset($body['csrf_token']) ? (string) $body['csrf_token'] : null)) {
            jsonResponse(['ok' => false, 'message' => 'Sesi tidak valid. Muat ulang halaman.'], 403);
        }

        $customerName = mb_substr(trim((string) ($body['customer_name'] ?? '')), 0, 80);
        $studentId = mb_substr(trim((string) ($body['student_id'] ?? '')), 0, 60);
        $pickupMethod = ($body['pickup_method'] ?? 'ambil') === 'meja' ? 'meja' : 'ambil';
        $tableNumber = $pickupMethod === 'meja'
            ? mb_substr(trim((string) ($body['table_number'] ?? '')), 0, 30)
            : '';
        $paymentMethod = ($body['payment_method'] ?? 'qris') === 'tunai' ? 'tunai' : 'qris';
        $note = mb_substr(trim((string) ($body['note'] ?? '')), 0, 200);
        $rawItems = $body['items'] ?? [];

        if ($customerName === '') {
            jsonResponse(['ok' => false, 'message' => 'Nama pemesan wajib diisi.'], 422);
        }
        if ($pickupMethod === 'meja' && $tableNumber === '') {
            jsonResponse(['ok' => false, 'message' => 'Nomor meja wajib diisi.'], 422);
        }
        if (!is_array($rawItems) || count($rawItems) === 0 || count($rawItems) > 30) {
            jsonResponse(['ok' => false, 'message' => 'Keranjang tidak boleh kosong.'], 422);
        }

        // Hitung total ulang di sisi server agar harga tidak dapat dimanipulasi klien
        $catalog = [];
        foreach (getMenus() as $menu) {
            $catalog[$menu['id']] = $menu;
        }

        $orderItems = [];
        $total = 0;
        foreach ($rawItems as $entry) {
            if (!is_array($entry)) {
                continue;
            }
            $menuId = (string) ($entry['menu_id'] ?? '');
            $qty = (int) ($entry['quantity'] ?? 0);
            if (!isset($catalog[$menuId]) || $qty < 1 || $qty > 30) {
                jsonResponse(['ok' => false, 'message' => 'Item pesanan tidak valid.'], 422);
            }
            $menu = $catalog[$menuId];
            if (empty($menu['available'])) {
                jsonResponse(['ok' => false, 'message' => $menu['name'] . ' sedang habis.'], 422);
            }
            $unitPrice = (int) $menu['price'];
            $total += $unitPrice * $qty;
            $orderItems[] = [
                'menu_id' => $menu['id'],
                'menu_name' => $menu['name'],
                'unit_price' => $unitPrice,
                'quantity' => $qty,
            ];
        }

        $code = 'KS-' . random_int(1000, 9999);
        $order = [
            'id' => 'ord-' . bin2hex(random_bytes(8)),
            'code' => $code,
            'customer_name' => $customerName,
            'student_id' => $studentId,
            'pickup_method' => $pickupMethod,
            'table_number' => $tableNumber,
            'payment_method' => $paymentMethod,
            'note' => $note,
            'items' => $orderItems,
            'total' => $total,
            'status' => 'menunggu',
            'created_at' => date('Y-m-d H:i:s'),
        ];

        insertOrderRecord($order);
        jsonResponse(['ok' => true, 'data' => $order], 201);
    }

    jsonResponse(['ok' => false, 'message' => 'Endpoint tidak ditemukan.'], 404);
} catch (Throwable $e) {
    jsonResponse(['ok' => false, 'message' => 'Terjadi kesalahan pada server.'], 500);
}
