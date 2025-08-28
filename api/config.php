<?php
// api/config.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }
session_start();

define('DB_HOST', '127.0.0.1');
define('DB_NAME', 'emenu');
define('DB_USER', 'root');
define('DB_PASS', '');

// PDO connection
function db() {
  static $pdo = null;
  if ($pdo === null) {
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    try {
      $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
      ]);
    } catch (Exception $e) {
      http_response_code(500);
      echo json_encode(['success'=>false, 'message'=>'DB connection failed: ' . $e->getMessage()]);
      exit;
    }
  }
  return $pdo;
}

function read_json() {
  $input = file_get_contents('php://input');
  $data = json_decode($input, true);
  if (!$data) $data = [];
  return $data;
}

function require_login() {
  if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success'=>false, 'message'=>'Not authenticated']);
    exit;
  }
}

header('Content-Type: application/json');
?>
