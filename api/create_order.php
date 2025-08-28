<?php
// api/create_order.php
require_once __DIR__ . '/config.php';
require_login();

$data = read_json();

$table_name = trim($data['table_name'] ?? '');
$attendant_name = trim($data['attendant_name'] ?? '');
$customer_id = intval($data['customer_id'] ?? 0);
$currency = trim($data['currency'] ?? 'USD');
$rate = floatval($data['rate'] ?? 1);
$items = $data['items'] ?? [];
$grand_total_usd = floatval($data['grand_total_usd'] ?? 0);

if ($table_name === '' || $attendant_name === '' || $customer_id <= 0 || empty($items)) {
  echo json_encode(['success'=>false, 'message'=>'Missing required fields']);
  exit;
}

$pdo = db();
$pdo->beginTransaction();

try {
  // Ensure table exists or insert
  $stmt = $pdo->prepare('SELECT id FROM tables WHERE name = ? LIMIT 1');
  $stmt->execute([$table_name]);
  $trow = $stmt->fetch();
  if ($trow) $table_id = $trow['id'];
  else {
    $pdo->prepare('INSERT INTO tables (name) VALUES (?)')->execute([$table_name]);
    $table_id = $pdo->lastInsertId();
  }

  // Insert order
  $stmt = $pdo->prepare('INSERT INTO orders (table_id, attendant_name, customer_id, currency, rate, grand_total_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())');
  $stmt->execute([$table_id, $attendant_name, $customer_id, $currency, $rate, $grand_total_usd]);
  $order_id = $pdo->lastInsertId();

  // Items
  $ins = $pdo->prepare('INSERT INTO order_items (order_id, item_name, qty, unit_price_usd, line_total_usd, type, category) VALUES (?, ?, ?, ?, ?, ?, ?)');
  foreach ($items as $it) {
    $name = $it['name'] ?? '';
    $qty = intval($it['qty'] ?? 0);
    $unit = floatval($it['unit_price_usd'] ?? 0);
    $type = $it['type'] ?? '';
    $cat = ''; // optional
    $line = $qty * $unit;
    if ($name !== '' && $qty > 0) {
      $ins->execute([$order_id, $name, $qty, $unit, $line, $type, $cat]);
    }
  }

  $pdo->commit();
  echo json_encode(['success'=>true, 'order_id'=>$order_id]);
} catch (Exception $e) {
  $pdo->rollBack();
  http_response_code(500);
  echo json_encode(['success'=>false, 'message'=>$e->getMessage()]);
}
?>
