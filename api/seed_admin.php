<?php
// api/seed_admin.php
// Run once to create a default admin and an attendant for testing.
require_once __DIR__ . '/config.php';
$pdo = db();

$pdo->exec("CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','attendant') NOT NULL DEFAULT 'attendant',
  created_at DATETIME NOT NULL
)");

function ensure_user($username, $password, $role){
  global $pdo;
  $stmt = $pdo->prepare("SELECT id FROM users WHERE username=? LIMIT 1");
  $stmt->execute([$username]);
  if ($stmt->fetch()) return;
  $hash = password_hash($password, PASSWORD_DEFAULT);
  $ins = $pdo->prepare("INSERT INTO users (username, password_hash, role, created_at) VALUES (?, ?, ?, NOW())");
  $ins->execute([$username, $hash, $role]);
}

ensure_user('admin', 'admin123', 'admin');
ensure_user('attendant1', 'attendant123', 'attendant');

echo json_encode(['success'=>true, 'message'=>'Seeded admin: admin/admin123 and attendant: attendant1/attendant123']);
?>
