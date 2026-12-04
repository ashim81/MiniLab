# SmartBase Music Finder

PHP/MySQL music search, Apple Music discovery and import, accounts, and personal playlists.

## Run with XAMPP

1. Start **Apache** and **MySQL** in XAMPP.
2. Copy the entire `SmartBase-Music-Finder` folder into XAMPP's `htdocs` directory. On macOS this is usually `/Applications/XAMPP/xamppfiles/htdocs`; on Windows it is usually `C:\xampp\htdocs`.
3. For a fresh database, open `http://localhost/phpmyadmin`, select **Import**, and choose **`SQL/smartbase.sql`** from the repository. This creates the `smartbase` database with `songs`, `users`, `playlists`, and `playlist_songs`. If `smartbase` already exists, check its tables first; do not reimport the dump over existing data.
4. Check `db.php`: the current site uses database `smartbase`, user `root`, and an empty password by default. Update these for your local MySQL configuration.
5. Open **http://localhost/SmartBase-Music-Finder/**. If Apache uses a different port, include it in the URL.

**Do not use VS Code Live Server (`127.0.0.1:5500`) or open the HTML file directly.** Those methods cannot execute the PHP search, login, or playlist endpoints. After changing source files, update the copy in `htdocs` and refresh the browser.

The older `database/schema.sql` and `api/` implementation use a different database named `music_finder`. They are not the backend used by the current frontend. Importing only that older schema does not create the songs table needed for search.

## Search

- **Search Music** searches songs already saved in `smartbase.songs` by title or artist. A blank query lists saved songs.
- **Filter by BPM** limits saved songs to ±10 BPM. Imported songs without tempo values are excluded when this filter is enabled.
- **Search Apple Music** searches the external catalog. Enter a title or artist, then use **Add to SmartBase** to import a result. This needs internet access and PHP's cURL extension.
- Register and log in to create playlists and save songs from the database results.

Bootstrap also requires internet access.

## Troubleshooting

Open `http://localhost/SmartBase-Music-Finder/getsongs.php?q=Testify` to check the database search directly. A working endpoint returns a JSON array. If the browser shows PHP source or downloads the PHP file, use Apache rather than a static server. For database errors, check MySQL is running, verify `db.php`, and inspect the `smartbase.songs` table in phpMyAdmin.
