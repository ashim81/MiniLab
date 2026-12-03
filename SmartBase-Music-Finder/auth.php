<?php
session_start();

require_once "db.php";

header("Content-Type: application/json");

$action = $_POST["action"] ?? $_GET["action"] ?? "";

try {

    // Register a new account.
    if ($action === "register") {

        $username = trim($_POST["username"] ?? "");
        $email = trim($_POST["email"] ?? "");
        $password = $_POST["password"] ?? "";

        if ($username === "" || $email === "" || $password === "") {
            echo json_encode(["success" => false, "message" => "Please fill in every field."]);
            exit;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(["success" => false, "message" => "Please enter a valid email."]);
            exit;
        }

        if (strlen($password) < 8) {
            echo json_encode(["success" => false, "message" => "Password must be at least 8 characters."]);
            exit;
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);

        $sql = "INSERT INTO users (username, email, password_hash)
                VALUES (?, ?, ?)";

        $stmt = $conn->prepare($sql);
        $stmt->execute([$username, $email, $passwordHash]);

        echo json_encode([
            "success" => true,
            "message" => "Account created successfully. You can now log in."
        ]);
        exit;
    }

    // Log in to an existing account.
    if ($action === "login") {

        $login = trim($_POST["login"] ?? "");
        $password = $_POST["password"] ?? "";

        $sql = "SELECT user_id, username, email, password_hash
                FROM users
                WHERE username = ? OR email = ?
                LIMIT 1";

        $stmt = $conn->prepare($sql);
        $stmt->execute([$login, $login]);

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user["password_hash"])) {
            echo json_encode([
                "success" => false,
                "message" => "Incorrect username/email or password."
            ]);
            exit;
        }

        session_regenerate_id(true);

        $_SESSION["user_id"] = $user["user_id"];
        $_SESSION["username"] = $user["username"];

        echo json_encode([
            "success" => true,
            "message" => "Login successful.",
            "username" => $user["username"]
        ]);
        exit;
    }

    // Log out.
    if ($action === "logout") {

        $_SESSION = [];
        session_destroy();

        echo json_encode([
            "success" => true,
            "message" => "Logged out successfully."
        ]);
        exit;
    }

    // Check whether someone is currently logged in.
    if ($action === "status") {

        if (isset($_SESSION["user_id"])) {
            echo json_encode([
                "loggedIn" => true,
                "username" => $_SESSION["username"]
            ]);
        } else {
            echo json_encode(["loggedIn" => false]);
        }

        exit;
    }

    echo json_encode([
        "success" => false,
        "message" => "Invalid action."
    ]);

} catch (PDOException $e) {

    if ($e->getCode() == 23000) {
        echo json_encode([
            "success" => false,
            "message" => "That username or email is already registered."
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "A database error occurred."
        ]);
    }
}
?>