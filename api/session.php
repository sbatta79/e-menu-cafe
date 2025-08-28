<?php
// api/session.php
require_once __DIR__ . '/config.php';
if (isset($_SESSION['user_id'])) {
  echo json_encode([
    'authenticated'=>true,
    'username'=>$_SESSION['username'],
    'role'=>$_SESSION['role']
  ]);
} else {
  echo json_encode(['authenticated'=>false]);
}
?>
