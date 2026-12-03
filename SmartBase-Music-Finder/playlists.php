
<?php
session_start();

require_once "db.php";

header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in first."
    ]);
    exit;
}

$userId = $_SESSION["user_id"];
$action = $_POST["action"] ?? $_GET["action"] ?? "";

try {

    // Get this user's playlists.
    if ($action === "list") {

        $stmt = $conn->prepare(
            "SELECT playlist_id, playlist_name, created_at
             FROM playlists
             WHERE user_id = ?
             ORDER BY created_at DESC"
        );

        $stmt->execute([$userId]);

        echo json_encode([
            "success" => true,
            "playlists" => $stmt->fetchAll(PDO::FETCH_ASSOC)
        ]);
        exit;
    }

    // Create a new playlist.
    if ($action === "create") {

        $name = trim($_POST["playlist_name"] ?? "");

        if ($name === "") {
            echo json_encode([
                "success" => false,
                "message" => "Please enter a playlist name."
            ]);
            exit;
        }

        $stmt = $conn->prepare(
            "INSERT INTO playlists (user_id, playlist_name)
             VALUES (?, ?)"
        );

        $stmt->execute([$userId, $name]);

        echo json_encode([
            "success" => true,
            "message" => "Playlist created successfully."
        ]);
        exit;
    }

    // Add a song to one of this user's playlists.
    if ($action === "add_song") {

        $playlistId = (int)($_POST["playlist_id"] ?? 0);
        $songId = (int)($_POST["song_id"] ?? 0);

        $stmt = $conn->prepare(
            "INSERT INTO playlist_songs (playlist_id, song_id)
             SELECT p.playlist_id, s.song_id
             FROM playlists p
             JOIN songs s ON s.song_id = ?
             WHERE p.playlist_id = ? AND p.user_id = ?"
        );

        $stmt->execute([$songId, $playlistId, $userId]);

        if ($stmt->rowCount() === 0) {
            echo json_encode([
                "success" => false,
                "message" => "Could not add this song. Check the playlist and song."
            ]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Song added to playlist!"
        ]);
        exit;
    }


    // View songs in one of this user's playlists.
    if ($action === "view") {

        $playlistId = (int)($_GET["playlist_id"] ?? 0);

        $stmt = $conn->prepare(
            "SELECT s.song_id, s.title, s.artist, s.album,
                s.duration_ms, s.tempo_bpm, s.spotify_url,
                s.itunes_url
             FROM playlist_songs ps
             JOIN songs s ON ps.song_id = s.song_id
             JOIN playlists p ON ps.playlist_id = p.playlist_id
             WHERE p.playlist_id = ? AND p.user_id = ?
             ORDER BY ps.added_at DESC"
        );

        $stmt->execute([$playlistId, $userId]);

        echo json_encode([
            "success" => true,
            "songs" => $stmt->fetchAll(PDO::FETCH_ASSOC)
        ]);
        exit;
    }

    // Remove a song from one of this user's playlists.
    if ($action === "remove_song") {

        $playlistId = (int)($_POST["playlist_id"] ?? 0);
        $songId = (int)($_POST["song_id"] ?? 0);

        $stmt = $conn->prepare(
            "DELETE ps FROM playlist_songs ps
             JOIN playlists p ON ps.playlist_id = p.playlist_id
             WHERE ps.playlist_id = ?
             AND ps.song_id = ?
             AND p.user_id = ?"
        );

        $stmt->execute([$playlistId, $songId, $userId]);

        echo json_encode([
            "success" => $stmt->rowCount() > 0,
            "message" => $stmt->rowCount() > 0
                ? "Song removed from playlist."
                : "Could not remove the song."
        ]);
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
            "message" => "This song is already in that playlist."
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