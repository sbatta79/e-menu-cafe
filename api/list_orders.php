<?php
// api/list_orders.php
require_once __DIR__ . '/config.php';
require_login();
$pdo = db();

$from = $_GET['from'] ?? null;
$to = $_GET['to'] ?? null;
$attendant = $_GET['attendant'] ?? null;

$sql = "SELECT o.*, t.name as table_name, c.name as customer_name, c.phone as customer_phone
        FROM orders o
        JOIN tables t ON t.id = o.table_id
        JOIN customers c ON c.id = o.customer_id
        WHERE 1=1";
$params = [];

if ($from) { $sql .= " AND DATE(o.created_at) >= ?"; $params[] = $from; }
if ($to)   { $sql .= " AND DATE(o.created_at) <= ?"; $params[] = $to; }

// Role-based filter
if ($_SESSION['role'] === 'attendant') {
  $sql .= " AND o.attendant_name = ?";
  $params[] = $_SESSION['username'];
} elseif ($attendant) {
  $sql .= " AND o.attendant_name = ?";
  $params[] = $attendant;
}

$sql .= " ORDER BY o.created_at DESC LIMIT 500";

$rowsStmt = $pdo->prepare($sql);
$rowsStmt->execute($params);
$orders = $rowsStmt->fetchAll();

// items
$ids = array_map(fn($r)=>$r['id'], $orders);
$itemsByOrder = [];
if (count($ids) > 0) {
  $in = implode(',', array_fill(0, count($ids), '?'));
  $its = $pdo->prepare("SELECT * FROM order_items WHERE order_id IN ($in)");
  $its->execute($ids);
  foreach ($its as $it) {
    $itemsByOrder[$it['order_id']][] = $it;
  }
}

// attach
foreach ($orders as &$o) {
  $o['items'] = $itemsByOrder[$o['id']] ?? [];
}

echo json_encode(['success'=>true, 'orders'=>$orders]);
?>
