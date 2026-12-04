<?php
require_once "db.php";

header("Content-Type: application/json");

try {
    $search = isset($_GET["q"]) ? trim($_GET["q"]) : "";
    $bpmEnabled = isset($_GET["bpm_enabled"]) && $_GET["bpm_enabled"] === "1";
    $bpm = isset($_GET["bpm"]) ? (int)$_GET["bpm"] : 120;

    $sql = "SELECT song_id, spotify_id, itunes_id, title, artist, album,
                duration_ms, spotify_url, itunes_url, artwork_url,
                tempo_bpm, source
            FROM songs
            WHERE (title LIKE :title_search OR artist LIKE :artist_search)";

    if ($bpmEnabled) {
        $sql .= " AND tempo_bpm BETWEEN :min_bpm AND :max_bpm";
    }

    $sql .= " ORDER BY title ASC, song_id ASC";
    // Keep the initial browse view small; searches still use the full catalog.
    if ($search === '' && !$bpmEnabled) {
        $sql .= " LIMIT 36";
    }

    $stmt = $conn->prepare($sql);

    $stmt->bindValue(":title_search", "%" . $search . "%");
    $stmt->bindValue(":artist_search", "%" . $search . "%");

    if ($bpmEnabled) {
        $stmt->bindValue(":min_bpm", $bpm - 10, PDO::PARAM_INT);
        $stmt->bindValue(":max_bpm", $bpm + 10, PDO::PARAM_INT);
    }

    $stmt->execute();

    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

} catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Could not retrieve songs. Check that smartbase contains the songs table from SQL/smartbase.sql and check the PHP error log."]);
}
?>
