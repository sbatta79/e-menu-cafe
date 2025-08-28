<?php
// api/list_customers.php
require_once __DIR__ . '/config.php';
require_login();
$pdo = db();
$rows = $pdo->query("SELECT id, name, phone, created_at FROM customers ORDER BY created_at DESC LIMIT 500")->fetchAll();
echo json_encode(['success'=>true, 'customers'=>$rows]);
?>
