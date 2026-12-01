// Fictional placeholders for the demo, not real songs or dataset records.
var songs = [
  { title: 'Sample Track 1', artist: 'Demo Artist A', bpm: 120, duration: '3:20', energy: 0.8, valence: 0.7 },
  { title: 'Sample Track 2', artist: 'Demo Artist B', bpm: 90, duration: '2:45', energy: 0.3, valence: 0.8 },
  { title: 'Sample Track 3', artist: 'Demo Artist C', bpm: 150, duration: '4:10', energy: 0.9, valence: 0.2 },
  { title: 'Sample Track 4', artist: 'Demo Artist D', bpm: 75, duration: '3:05', energy: 0.2, valence: 0.3 },
  { title: 'Sample Track 5', artist: 'Demo Artist E', bpm: 130, duration: '3:40', energy: 0.7, valence: 0.9 },
  { title: 'Sample Track 6', artist: 'Demo Artist F', bpm: 110, duration: '2:55', energy: 0.4, valence: 0.6 },
  { title: 'Sample Track 7', artist: 'Demo Artist G', bpm: 160, duration: '3:30', energy: 0.8, valence: 0.3 },
  { title: 'Sample Track 8', artist: 'Demo Artist H', bpm: 100, duration: '4:00', energy: 0.3, valence: 0.2 }
];

// Decide the mood using simple if statements.
function calculateMood(song) {
  if (song.valence >= 0.5 && song.energy >= 0.5) {
    return 'Energetic';
  } else if (song.valence >= 0.5 && song.energy < 0.5) {
    return 'Chill';
  } else if (song.valence < 0.5 && song.energy >= 0.5) {
    return 'Angry';
  } else {
    return 'Sad';
  }
}

// Show example results when Search Music is pressed.
// The form is a visual demo; it does not search or filter actual music.
function searchSongs() {
  document.getElementById('results').innerHTML = '';

  for (var i = 0; i < songs.length; i++) {
    displaySong(i);
  }

  document.getElementById('result-count').textContent = 'Demo results: ' + songs.length + ' placeholder tracks (not filtered)';
}

// Create a Bootstrap card. textContent safely displays song names as text.
function displaySong(index) {
  var song = songs[index];
  var column = document.createElement('div');
  column.className = 'col-sm-6 col-lg-4';
  column.innerHTML = `
    <div class="card song-card h-100">
      <div class="song-picture" aria-hidden="true">♫</div>
      <div class="card-body">
        <h3 class="card-title"></h3>
        <p class="artist"></p>
        <p class="mood"></p>
        <p class="tempo"></p>
        <p class="duration"></p>
        <button type="button" class="btn btn-primary" onclick="showDetails(${index})">View Details</button>
      </div>
    </div>`;
  column.querySelector('h3').textContent = song.title;
  column.querySelector('.artist').textContent = song.artist;
  column.querySelector('.mood').textContent = 'Mood: ' + calculateMood(song);
  column.querySelector('.tempo').textContent = 'BPM: ' + Math.round(song.bpm);
  column.querySelector('.duration').textContent = 'Duration: ' + song.duration;
  document.getElementById('results').appendChild(column);
}

function showDetails(index) {
  var song = songs[index];
  document.getElementById('detail-title').textContent = song.title;
  document.getElementById('detail-artist').textContent = song.artist;
  document.getElementById('detail-mood').textContent = calculateMood(song);
  document.getElementById('detail-bpm').textContent = song.bpm;
  document.getElementById('detail-duration').textContent = song.duration;
  document.getElementById('detail-energy').textContent = song.energy;
  document.getElementById('detail-valence').textContent = song.valence;

  var modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('track-modal'));
  modal.show();
}

function selectMood(mood) {
  document.getElementById('mood').value = mood;
}

function updateBpm() {
  document.getElementById('bpm-value').textContent = document.getElementById('bpm').value;
}

function toggleBpm() {
  document.getElementById('bpm').disabled = !document.getElementById('enable-bpm').checked;
}

function resetFilters() {
  document.getElementById('search').value = '';
  document.getElementById('mood').value = 'All';
  document.getElementById('enable-bpm').checked = false;
  document.getElementById('bpm').value = 120;
  updateBpm();
  toggleBpm();
  document.getElementById('results').innerHTML = '';
  document.getElementById('result-count').textContent = 'Press Search Music to see example song cards.';
}
