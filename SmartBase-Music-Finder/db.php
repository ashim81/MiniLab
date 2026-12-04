<?php
$host = "localhost";
$dbname = "smartbase";
$username = "root";
$password = "";

try {
    $conn = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password
    );
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'Cannot connect to the smartbase database. Start MySQL in XAMPP, import SQL/smartbase.sql if needed, and check db.php.',
        'message' => 'Database unavailable. Check XAMPP MySQL and db.php.'
    ]);
    exit;
}
?>
