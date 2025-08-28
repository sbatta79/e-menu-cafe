<?php
// api/upsert_customer.php
require_once __DIR__ . '/config.php';
require_login();

$data = read_json();
$name = trim($data['name'] ?? '');
$phone = trim($data['phone'] ?? '');

if ($name === '' || $phone === '') {
  echo json_encode(['success'=>false, 'message'=>'Name and phone required']);
  exit;
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id FROM customers WHERE phone = ? LIMIT 1');
$stmt->execute([$phone]);
$row = $stmt->fetch();

if ($row) {
  echo json_encode(['success'=>true, 'customer_id'=>$row['id'], 'message'=>'Existing customer']);
  exit;
}

$stmt = $pdo->prepare('INSERT INTO customers (name, phone, created_at) VALUES (?, ?, NOW())');
$stmt->execute([$name, $phone]);
$cid = $pdo->lastInsertId();

echo json_encode(['success'=>true, 'customer_id'=>$cid, 'message'=>'Customer created']);
?>
