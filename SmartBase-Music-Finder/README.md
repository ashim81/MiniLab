# SmartBase Music Finder Demo

A simple university lab frontend using HTML, CSS, Bootstrap 5, and basic JavaScript.

## Run

Open `index.html` with VS Code Live Server. Bootstrap needs an internet connection. No installation commands, backend, database, or JSON file are required.

## Demo behavior

- Initially, the results area asks you to press **Search Music**.
- Search Music displays eight fictional placeholder song cards. It always shows the same cards, regardless of the search text or filters.
- The mood buttons select a mood in the form. The BPM slider updates its displayed value, and its checkbox enables it. These controls demonstrate the planned interface only.
- View Details opens a Bootstrap modal with fictional example values.
- Reset Filters restores the inputs and clears the cards.

No real songs or dataset records are included. Track names, artist names, BPM, duration, energy, and valence are all made-up demonstration values. Actual search and filtering can be added later.

## Files

- `index.html`: page, example search controls, and modal.
- `style.css`: simple dark theme.
- `script.js`: placeholder array, a loop to display cards, and basic button functions.

`calculateMood()` uses simple if statements to give the example tracks moods based on their fictional energy and valence values. `searchSongs()` only displays the placeholder cards; it does not perform a search.
