// Both search endpoints require a PHP server, such as XAMPP Apache.
async function fetchSearchResults(url) {
    if (window.location.protocol === 'file:' || window.location.port === '5500') {
        throw new Error('Search needs PHP. Start Apache and MySQL in XAMPP, place this project in htdocs, and open it at http://localhost/SmartBase-Music-Finder/ instead of Live Server.');
    }
    var response = await fetch(url);
    var data;
    try {
        data = await response.json();
    } catch (error) {
        throw new Error('The search endpoint did not return JSON. Open the project through XAMPP Apache and check the PHP error log.');
    }
    if (!response.ok || data.error) {
        throw new Error(data.error || 'Search failed (HTTP ' + response.status + ').');
    }
    if (!Array.isArray(data)) throw new Error('The search endpoint returned an unexpected response.');
    return data;
}

// Search songs stored in the SmartBase MySQL database.
async function searchSongs() {
    var search = document.getElementById('search').value;
    var bpmEnabled = document.getElementById('enable-bpm').checked;
    var bpm = document.getElementById('bpm').value;

    var results = document.getElementById('results');
    var resultCount = document.getElementById('result-count');

    results.innerHTML = '';
    resultCount.textContent = 'Searching...';

    var url = 'getsongs.php?q=' + encodeURIComponent(search)
        + '&bpm_enabled=' + (bpmEnabled ? '1' : '0')
        + '&bpm=' + bpm;

    try {
        var songs = await fetchSearchResults(url);

        if (songs.length === 0) {
            resultCount.textContent = 'No songs found. Try another search or import some songs.';
            return;
        }

        resultCount.textContent = 'Found ' + songs.length + ' song(s).';

        for (var i = 0; i < songs.length; i++) {
            displaySong(songs[i]);
        }

    } catch (error) {
        console.error(error);
        resultCount.textContent = error.message;
    }
}

// Search for songs in the Apple Music catalog.
async function searchItunesSongs() {
    var search = document.getElementById('search').value.trim();

    var results = document.getElementById('results');
    var resultCount = document.getElementById('result-count');

    if (search === '') {
        resultCount.textContent = 'Please enter a song or artist to search.';
        return;
    }

    results.innerHTML = '';
    resultCount.textContent = 'Searching Apple Music...';

    try {
        var songs = await fetchSearchResults(
            'itunes_search.php?q=' + encodeURIComponent(search)
        );

        if (songs.length === 0) {
            resultCount.textContent = 'No songs found on Apple Music.';
            return;
        }

        resultCount.textContent = 'Found ' + songs.length + ' song(s) on Apple Music.';

        for (var i = 0; i < songs.length; i++) {
            displayItunesSong(songs[i]);
        }

    } catch (error) {
        console.error(error);
        resultCount.textContent = error.message;
    }
}


// Display a song found through Apple Music.
function displayItunesSong(song) {
    var results = document.getElementById('results');

    var col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4';

    var card = document.createElement('div');
    card.className = 'card h-100 bg-dark text-light border-secondary';

    var body = document.createElement('div');
    body.className = 'card-body';

    var image = document.createElement('img');
    image.src = song.artwork_url.replace('100x100bb', '600x600bb');
    image.alt = 'Album artwork';
    image.className = 'img-fluid rounded mb-3';
    image.style.width = '100px';

    var title = document.createElement('h5');
    title.className = 'card-title';
    title.textContent = song.title;

    var artist = document.createElement('p');
    artist.className = 'card-text';
    artist.textContent = 'Artist: ' + song.artist;

    var album = document.createElement('p');
    album.className = 'card-text text-secondary';
    album.textContent = 'Album: ' + song.album;

    var addButton = document.createElement('button');
    addButton.className = 'btn btn-success btn-sm';
    addButton.textContent = 'Add to SmartBase';

    addButton.onclick = function () {
        importItunesSong(song.itunes_id, addButton);
    };

    body.appendChild(image);
    body.appendChild(title);
    body.appendChild(artist);
    body.appendChild(album);
    body.appendChild(addButton);

    card.appendChild(body);
    col.appendChild(card);
    results.appendChild(col);
}

// Import an Apple Music song into the SmartBase database.
async function importItunesSong(itunesId, button) {
    button.disabled = true;
    button.textContent = 'Adding...';

    var formData = new FormData();
    formData.append('itunes_id', itunesId);

    try {
        var response = await fetch('import_itunes_song.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Could not import song.');
        }

        button.textContent = data.message === 'This song is already in SmartBase.'
            ? 'Already in SmartBase'
            : 'Added to SmartBase!';

        button.classList.remove('btn-success');
        button.classList.add('btn-secondary');

    } catch (error) {
        console.error(error);
        button.disabled = false;
        button.textContent = 'Try Again';
        alert(error.message);
    }
}

// Display one song returned by the database.
function displaySong(song) {
    var column = document.createElement('div');
    column.className = 'col-sm-6 col-lg-4';

    var card = document.createElement('div');
    card.className = 'card song-card h-100';

    if (song.artwork_url) {
        var image = document.createElement('img');
        image.src = song.artwork_url;
        image.alt = song.title + ' album artwork';
        image.style.width = '100px';
        image.style.height = '100px';
        image.style.objectFit = 'cover';
        image.className = 'rounded mb-3';
        card.appendChild(image);
    } else {
        var picture = document.createElement('div');
        picture.className = 'song-picture';
        picture.textContent = '♫';
        card.appendChild(picture);
    }

    var body = document.createElement('div');
    body.className = 'card-body';

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = song.title;

    var artist = document.createElement('p');
    artist.className = 'artist';
    artist.textContent = song.artist;

    var album = document.createElement('p');
    album.textContent = 'Album: ' + (song.album || 'Unknown');

    var tempo = document.createElement('p');
    tempo.textContent = song.tempo_bpm
        ? 'BPM: ' + Math.round(song.tempo_bpm)
        : 'BPM: Not available';

    var duration = document.createElement('p');
    var totalSeconds = Math.floor(song.duration_ms / 1000);
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    duration.textContent = 'Duration: ' + minutes + ':' + String(seconds).padStart(2, '0');

    body.appendChild(title);
    body.appendChild(artist);
    body.appendChild(album);
    body.appendChild(tempo);
    body.appendChild(duration);

    if (song.spotify_url) {
        var link = document.createElement('a');
        link.href = song.spotify_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'btn btn-success me-2 mb-2';
        link.textContent = 'Open in Spotify';
        body.appendChild(link);
    }

    if (song.itunes_url) {
    var itunesButton = document.createElement('a');
    itunesButton.href = song.itunes_url;
    itunesButton.target = '_blank';
    itunesButton.rel = 'noopener noreferrer';
    itunesButton.className = 'btn btn-danger btn-sm ms-2';
    itunesButton.textContent = 'Open in Apple Music';
    body.appendChild(itunesButton);
    }
     
    
    var saveButton = document.createElement('button');
    saveButton.className = 'btn btn-primary mb-2';
    saveButton.textContent = 'Save to Playlist';

    saveButton.onclick = function() {
        addSongToPlaylist(song);
    };

    body.appendChild(saveButton);

    card.appendChild(body);
    column.appendChild(card);

    document.getElementById('results').appendChild(column);
}

// Update the displayed BPM value.
function updateBpm() {
    document.getElementById('bpm-value').textContent =
        document.getElementById('bpm').value;
}

// Enable or disable the BPM slider.
function toggleBpm() {
    document.getElementById('bpm').disabled =
        !document.getElementById('enable-bpm').checked;
}

// Reset the search filters.
function resetFilters() {
    document.getElementById('search').value = '';
    document.getElementById('enable-bpm').checked = false;
    document.getElementById('bpm').value = 120;

    updateBpm();
    toggleBpm();

    searchSongs();
}

// Show the first 36 saved songs when the page opens.
document.addEventListener('DOMContentLoaded', function () {
    searchSongs();
});
// Check whether a user is logged in and update the navigation bar.
async function checkLoginStatus() {
    try {
        var response = await fetch('auth.php?action=status');
        var data = await response.json();

        var authArea = document.getElementById('auth-area');
        authArea.innerHTML = '';

        if (data.loggedIn) {
            var welcome = document.createElement('span');
            welcome.className = 'text-light';
            welcome.textContent = 'Welcome, ' + data.username + '!';

            var logoutButton = document.createElement('button');
            logoutButton.className = 'btn btn-outline-light btn-sm';
            logoutButton.textContent = 'Logout';
            logoutButton.onclick = logout;

            authArea.appendChild(welcome);
            authArea.appendChild(logoutButton);

        } else {
            authArea.innerHTML =
                '<button class="btn btn-outline-light btn-sm" ' +
                'data-bs-toggle="modal" data-bs-target="#login-modal">Login</button>' +
                '<button class="btn btn-primary btn-sm" ' +
                'data-bs-toggle="modal" data-bs-target="#register-modal">Register</button>';
        }

    } catch (error) {
        console.error('Could not check login status:', error);
    }
}

// Register a new account.
document.getElementById('register-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    var formData = new FormData();
    formData.append('action', 'register');
    formData.append('username', document.getElementById('register-username').value);
    formData.append('email', document.getElementById('register-email').value);
    formData.append('password', document.getElementById('register-password').value);

    var message = document.getElementById('register-message');

    try {
        var response = await fetch('auth.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();
        message.textContent = data.message;
        message.className = data.success
            ? 'mt-3 text-success'
            : 'mt-3 text-danger';

        if (data.success) {
            document.getElementById('register-form').reset();

            setTimeout(function() {
                bootstrap.Modal.getOrCreateInstance(
                    document.getElementById('register-modal')
                ).hide();

                bootstrap.Modal.getOrCreateInstance(
                    document.getElementById('login-modal')
                ).show();
            }, 1000);
        }

    } catch (error) {
        message.textContent = 'Registration failed. Please try again.';
        message.className = 'mt-3 text-danger';
    }
});

// Log in to an account.
document.getElementById('login-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    var formData = new FormData();
    formData.append('action', 'login');
    formData.append('login', document.getElementById('login-username').value);
    formData.append('password', document.getElementById('login-password').value);

    var message = document.getElementById('login-message');

    try {
        var response = await fetch('auth.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        message.textContent = data.message;
        message.className = data.success
            ? 'mt-3 text-success'
            : 'mt-3 text-danger';

        if (data.success) {
            document.getElementById('login-form').reset();

            setTimeout(function() {
                bootstrap.Modal.getOrCreateInstance(
                    document.getElementById('login-modal')
                ).hide();

                checkLoginStatus();
            }, 700);
        }

    } catch (error) {
        message.textContent = 'Login failed. Please try again.';
        message.className = 'mt-3 text-danger';
    }
});

// Log out of the current account.
async function logout() {
    var formData = new FormData();
    formData.append('action', 'logout');

    try {
        var response = await fetch('auth.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        if (data.success) {
            checkLoginStatus();
        }

    } catch (error) {
        console.error('Logout failed:', error);
    }
}

// Check login status when the page loads.
document.addEventListener('DOMContentLoaded', checkLoginStatus);


async function loadPlaylists() {
    var section = document.getElementById('playlist-section');
    var list = document.getElementById('playlist-list');

    try {
        var response = await fetch('playlists.php?action=list');

        if (!response.ok) {
            section.style.display = 'none';
            return;
        }

        var data = await response.json();

        section.style.display = 'block';
        list.innerHTML = '';

        if (!data.playlists || data.playlists.length === 0) {
            list.textContent = 'You have not created any playlists yet.';
            return;
        }

        for (var i = 0; i < data.playlists.length; i++) {
            var playlist = data.playlists[i];

            var column = document.createElement('div');
            column.className = 'col-md-4';

            var card = document.createElement('div');
            card.className =
                'card p-3 h-100 bg-dark text-light border-secondary';
            card.style.cursor = 'pointer';

            var name = document.createElement('h5');
            name.textContent = playlist.playlist_name;

            var date = document.createElement('small');
            date.className = 'text-secondary';
            date.textContent = 'Created: ' + playlist.created_at;

            var hint = document.createElement('small');
            hint.className = 'text-primary mt-2';
            hint.textContent = 'Click to view songs →';

            card.appendChild(name);
            card.appendChild(date);
            card.appendChild(hint);

            card.addEventListener('click', function(id, playlistName) {
                return function() {
                    openPlaylist(id, playlistName);
                };
            }(playlist.playlist_id, playlist.playlist_name));

            column.appendChild(card);
            list.appendChild(column);
        }

    } catch (error) {
        console.error('Could not load playlists:', error);
    }
}

// Create a playlist.
document.getElementById('playlist-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    var formData = new FormData();
    formData.append('action', 'create');
    formData.append('playlist_name',
        document.getElementById('playlist-name').value);

    var message = document.getElementById('playlist-message');

    try {
        var response = await fetch('playlists.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        message.textContent = data.message;
        message.className = data.success ? 'text-success' : 'text-danger';

        if (data.success) {
            document.getElementById('playlist-form').reset();
            loadPlaylists();
        }

    } catch (error) {
        message.textContent = 'Could not create playlist.';
        message.className = 'text-danger';
    }
});


var songToSave = null;

// Open the styled playlist selection modal.
async function addSongToPlaylist(song) {
    songToSave = song;

    var modalElement = document.getElementById('save-playlist-modal');
    var modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    var select = document.getElementById('save-playlist-select');
    var message = document.getElementById('save-playlist-message');

    var confirmButton = document.getElementById('confirm-save-song');
    confirmButton.disabled = false;
    confirmButton.textContent = 'Add Song';

    document.getElementById('save-song-title').textContent = song.title;
    document.getElementById('save-song-artist').textContent = song.artist;

    select.innerHTML = '<option value="">Loading playlists...</option>';
    message.textContent = '';
    message.className = 'mt-3 mb-0';

    modal.show();

    try {
        var response = await fetch('playlists.php?action=list');
        var data = await response.json();

        if (!response.ok || !data.success) {
            select.innerHTML = '<option value="">Unable to load playlists</option>';
            message.textContent = 'Please log in to save songs.';
            message.className = 'mt-3 mb-0 text-danger';
            return;
        }

        select.innerHTML = '';

        if (data.playlists.length === 0) {
            select.innerHTML = '<option value="">No playlists available</option>';
            message.textContent = 'Create a playlist before saving songs.';
            message.className = 'mt-3 mb-0 text-warning';
            return;
        }

        var placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Select a playlist';
        select.appendChild(placeholder);

        for (var i = 0; i < data.playlists.length; i++) {
            var option = document.createElement('option');
            option.value = data.playlists[i].playlist_id;
            option.textContent = data.playlists[i].playlist_name;
            select.appendChild(option);
        }

    } catch (error) {
        console.error(error);
        select.innerHTML = '<option value="">Unable to load playlists</option>';
        message.textContent = 'Something went wrong. Please try again.';
        message.className = 'mt-3 mb-0 text-danger';
    }
}

// Add the selected song to the chosen playlist.
document.getElementById('confirm-save-song').addEventListener('click', async function() {
    if (!songToSave) return;

    var playlistId = document.getElementById('save-playlist-select').value;
    var message = document.getElementById('save-playlist-message');

    if (!playlistId) {
        message.textContent = 'Please select a playlist first.';
        message.className = 'mt-3 mb-0 text-warning';
        return;
    }

    var button = document.getElementById('confirm-save-song');
    button.disabled = true;
    button.textContent = 'Adding...';

    var formData = new FormData();
    formData.append('action', 'add_song');
    formData.append('playlist_id', playlistId);
    formData.append('song_id', songToSave.song_id);

    try {
        var response = await fetch('playlists.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        message.textContent = data.message;
        message.className = data.success
            ? 'mt-3 mb-0 text-success'
            : 'mt-3 mb-0 text-danger';

        if (data.success) {
            button.textContent = 'Added!';
            setTimeout(function() {
                bootstrap.Modal.getOrCreateInstance(
                    document.getElementById('save-playlist-modal')
                ).hide();
            }, 900);
        }

    } catch (error) {
        message.textContent = 'Could not save this song. Please try again.';
        message.className = 'mt-3 mb-0 text-danger';
    } finally {
        if (button.textContent !== 'Added!') {
            button.disabled = false;
            button.textContent = 'Add Song';
        }
    }
});

// Show the playlist area when the user is logged in.
document.addEventListener('DOMContentLoaded', async function() {
    try {
        var response = await fetch('auth.php?action=status');
        var data = await response.json();

        if (data.loggedIn) {
            loadPlaylists();
        }
    } catch (error) {
        console.error(error);
    }
});

// Open a playlist and display its saved songs.
async function openPlaylist(playlistId, playlistName) {
    var modalElement = document.getElementById('playlist-details-modal');
    var modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    var list = document.getElementById('playlist-songs-list');
    var message = document.getElementById('playlist-details-message');

    document.getElementById('details-playlist-name').textContent =
        playlistName;

    list.textContent = 'Loading songs...';
    message.textContent = '';

    modal.show();

    try {
        var response = await fetch(
            'playlists.php?action=view&playlist_id=' + playlistId
        );

        var data = await response.json();

        if (!response.ok || !data.success) {
            list.textContent = 'Could not load this playlist.';
            return;
        }

        list.innerHTML = '';

        if (data.songs.length === 0) {
            list.textContent = 'This playlist is currently empty.';
            return;
        }

        for (var i = 0; i < data.songs.length; i++) {
            var song = data.songs[i];

            var item = document.createElement('div');
            item.className =
                'd-flex justify-content-between align-items-center gap-3 border-bottom border-secondary py-3';

            var info = document.createElement('div');
            info.className = 'flex-grow-1';

            var title = document.createElement('h6');
            title.className = 'mb-1';
            title.textContent = song.title;

            var artist = document.createElement('small');
            artist.className = 'text-secondary';
            artist.textContent = song.artist;

            var details = document.createElement('small');
            details.className = 'd-block text-secondary';

            var seconds = Math.floor(song.duration_ms / 1000);
            var duration = Math.floor(seconds / 60) + ':' +
                String(seconds % 60).padStart(2, '0');

            details.textContent =
                'BPM: ' + (song.tempo_bpm
                    ? Math.round(song.tempo_bpm)
                    : 'N/A') +
                ' · Duration: ' + duration;

            info.appendChild(title);
            info.appendChild(artist);
            info.appendChild(details);

            var actions = document.createElement('div');
            actions.className = 'd-flex gap-2 flex-wrap';

            if (song.spotify_url) {
                var spotifyLink = document.createElement('a');
                spotifyLink.href = song.spotify_url;
                spotifyLink.target = '_blank';
                spotifyLink.rel = 'noopener noreferrer';
                spotifyLink.className = 'btn btn-success btn-sm';
                spotifyLink.textContent = 'Spotify';
                actions.appendChild(spotifyLink);
            }

            if (song.itunes_url) {
                var itunesLink = document.createElement('a');
                itunesLink.href = song.itunes_url;
                itunesLink.target = '_blank';
                itunesLink.rel = 'noopener noreferrer';
                itunesLink.className = 'btn btn-danger btn-sm ms-2';
                itunesLink.textContent = 'Open in Apple Music';

                actions.appendChild(itunesLink);
            }

            var removeButton = document.createElement('button');
            removeButton.className = 'btn btn-outline-danger btn-sm';
            removeButton.textContent = 'Remove';

            removeButton.addEventListener('click', function(id, songId) {
                return function() {
                    removeSongFromPlaylist(id, songId, playlistName);
                };
            }(playlistId, song.song_id));

            actions.appendChild(removeButton);

            item.appendChild(info);
            item.appendChild(actions);
            list.appendChild(item);
        }

    } catch (error) {
        console.error(error);
        list.textContent = 'Something went wrong loading this playlist.';
    }
}

// Remove a song and refresh the open playlist.
async function removeSongFromPlaylist(playlistId, songId, playlistName) {
    var formData = new FormData();
    formData.append('action', 'remove_song');
    formData.append('playlist_id', playlistId);
    formData.append('song_id', songId);

    try {
        var response = await fetch('playlists.php', {
            method: 'POST',
            body: formData
        });

        var data = await response.json();

        var message = document.getElementById('playlist-details-message');

        message.textContent = data.message;
        message.className = data.success
            ? 'mt-3 mb-0 text-success'
            : 'mt-3 mb-0 text-danger';

        if (data.success) {
            openPlaylist(playlistId, playlistName);
        }

    } catch (error) {
        console.error(error);
        document.getElementById('playlist-details-message').textContent =
            'Could not remove the song.';
    }
}
