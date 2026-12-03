<?php
header("Content-Type: application/json");

$query = isset($_GET["q"]) ? trim($_GET["q"]) : "";

if ($query === "") {
    echo json_encode([]);
    exit;
}

$url = "https://itunes.apple.com/search?" . http_build_query([
    "term" => $query,
    "media" => "music",
    "entity" => "song",
    "limit" => 15,
    "country" => "US"
]);

$ch = curl_init($url);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);

$response = curl_exec($ch);
$error = curl_error($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);

curl_close($ch);

if ($response === false || $status !== 200) {
    http_response_code(500);
    echo json_encode(["error" => "Could not search Apple Music."]);
    exit;
}

$data = json_decode($response, true);

$results = [];

foreach ($data["results"] ?? [] as $track) {
    $results[] = [
        "itunes_id" => $track["trackId"] ?? null,
        "title" => $track["trackName"] ?? "",
        "artist" => $track["artistName"] ?? "",
        "album" => $track["collectionName"] ?? "",
        "duration_ms" => $track["trackTimeMillis"] ?? null,
        "itunes_url" => $track["trackViewUrl"] ?? "",
        "artwork_url" => $track["artworkUrl100"] ?? ""
    ];
}

echo json_encode($results);
?>