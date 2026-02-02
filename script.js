const form = document.getElementById('scoreForm');
const tableBody = document.querySelector('#scoreTable tbody');
const errorDiv = document.getElementById('error');
const sortSelect = document.getElementById('sortSelect');

let scores = [];

// Fetch all scores from backend
async function fetchScores() {
  try {
    const res = await fetch('http://localhost:3001/scores');
    scores = await res.json();
    renderTable();
  } catch (err) {
    console.error('Error fetching scores:', err);
    errorDiv.textContent = "Error fetching scores from server.";
  }
}

// Render table with sorting & highlight
function renderTable() {
  tableBody.innerHTML = '';
  if (scores.length === 0) return;

  // Find highest score
  let topScore = scores[0].score;
  scores.forEach(s => {
    if (s.score > topScore) topScore = s.score;
  });

  // Sort based on dropdown
  const sortBy = sortSelect.value;
  let sortedScores = [...scores];

  if (sortBy === 'game') {
    sortedScores = manualSort(sortedScores, 'game');
  } else if (sortBy === 'player') {
    sortedScores = manualSort(sortedScores, 'player');
  } else if (sortBy === 'score') {
    sortedScores = manualSort(sortedScores, 'score', true); // descending
  }

  // Populate table
  sortedScores.forEach(score => {
    const row = document.createElement('tr');
    if (score.score === topScore) row.classList.add('highest');
    row.innerHTML = `
      <td>${score.id}</td>
      <td>${score.game}</td>
      <td>${score.player}</td>
      <td>${score.score}</td>
    `;
    tableBody.appendChild(row);
  });
}

// Manual sorting function (no Array.sort)
function manualSort(arr, key, desc=false) {
  const result = [...arr];
  for (let i = 0; i < result.length-1; i++) {
    for (let j = i+1; j < result.length; j++) {
      if (desc) {
        if (result[i][key] < result[j][key]) {
          [result[i], result[j]] = [result[j], result[i]];
        }
      } else {
        if (String(result[i][key]).toLowerCase() > String(result[j][key]).toLowerCase()) {
          [result[i], result[j]] = [result[j], result[i]];
        }
      }
    }
  }
  return result;
}

// Add new score
form.addEventListener('submit', async e => {
  e.preventDefault();
  const game = document.getElementById('game').value.trim();
  const player = document.getElementById('player').value.trim();
  const score = parseInt(document.getElementById('score').value);

  if (!game || !player || isNaN(score)) {
    errorDiv.textContent = "All fields are required and score must be a number.";
    return;
  }

  errorDiv.textContent = "";

  try {
    const res = await fetch('http://localhost:3001/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, player, score })
    });
    if (res.ok) {
      form.reset();
      fetchScores(); // Immediate table update
    } else {
      const err = await res.json();
      errorDiv.textContent = err.error;
    }
  } catch (err) {
    console.error(err);
    errorDiv.textContent = "Error adding score.";
  }
});

// Update table when sorting changes
sortSelect.addEventListener('change', renderTable);

// Initial fetch
fetchScores();

// Auto-refresh table every 10 seconds
setInterval(fetchScores, 10000);
