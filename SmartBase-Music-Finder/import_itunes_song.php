<?php
require_once "db.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "POST request required."]);
    exit;
}

$itunesId = isset($_POST["itunes_id"]) ? trim($_POST["itunes_id"]) : "";

if (!ctype_digit($itunesId)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid iTunes song ID."]);
    exit;
}

try {
    // Check whether the song is already imported
    $check = $conn->prepare(
        "SELECT song_id FROM songs WHERE itunes_id = :itunes_id"
    );

    $check->execute([":itunes_id" => $itunesId]);

    if ($check->fetch()) {
        echo json_encode([
            "success" => true,
            "message" => "This song is already in SmartBase."
        ]);
        exit;
    }

    // Verify the song using Apple's API
    $url = "https://itunes.apple.com/lookup?" . http_build_query([
        "id" => $itunesId,
        "country" => "US"
    ]);

    $ch = curl_init($url);

    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);

    $response = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    curl_close($ch);

    if ($response === false || $status !== 200) {
        throw new Exception("Apple lookup failed.");
    }

    $data = json_decode($response, true);

    if (
        empty($data["results"]) ||
        ($data["results"][0]["kind"] ?? "") !== "song"
    ) {
        http_response_code(404);
        echo json_encode(["error" => "Song not found on Apple."]);
        exit;
    }

    $track = $data["results"][0];

    // Save the verified song in SmartBase
    $sql = "INSERT INTO songs (
                itunes_id,
                title,
                artist,
                album,
                duration_ms,
                itunes_url,
                artwork_url,
                source
            ) VALUES (
                :itunes_id,
                :title,
                :artist,
                :album,
                :duration_ms,
                :itunes_url,
                :artwork_url,
                'itunes'
            )";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":itunes_id" => $itunesId,
        ":title" => $track["trackName"] ?? "",
        ":artist" => $track["artistName"] ?? "",
        ":album" => $track["collectionName"] ?? null,
        ":duration_ms" => $track["trackTimeMillis"] ?? null,
        ":itunes_url" => $track["trackViewUrl"] ?? null,
        ":artwork_url" => $track["artworkUrl100"] ?? null
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Song successfully added to SmartBase!"
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "error" => "Something went wrong while importing the song."
    ]);
}
?>