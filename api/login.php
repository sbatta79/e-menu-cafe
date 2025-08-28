<?php
// api/login.php
require_once __DIR__ . '/config.php';

$data = read_json();
$username = trim($data['username'] ?? '');
$password = $data['password'] ?? '';

if ($username === '' || $password === '') {
  echo json_encode(['success'=>false, 'message'=>'Username and password required']);
  exit;
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, username, password_hash, role FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
  echo json_encode(['success'=>false, 'message'=>'Invalid credentials']);
  exit;
}

$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['role'] = $user['role'];

echo json_encode(['success'=>true, 'username'=>$user['username'], 'role'=>$user['role']]);
?>
