// Games page - user stats, game cards and high-score table
// Built from the single GAMES list in games-list.js

let currentUser = requireLogin();
let playableGames = getPlayableGames();

// Medals for the first three places in the table
const MEDALS = ["🥇", "🥈", "🥉"];

let sortBySelect = document.getElementById("sortBy");

if (currentUser !== null) {
  showUserStats();
  showGames();
  buildScoresControls();
  buildScoresHeader();
  showScores(playableGames[0].key);
}

// Sort the table again when the user picks another field
sortBySelect.addEventListener("change", function (event) {
  showScores(event.target.value);
});

// Build one grouped card in the personal stats section
function createStatCard(title, items) {
  let card = document.createElement("div");
  card.className = "stat";

  let heading = document.createElement("h3");
  heading.className = "stat-title";
  heading.textContent = title;
  card.appendChild(heading);

  let row = document.createElement("div");
  row.className = "stat-items";

  items.forEach(function (item) {
    let cell = document.createElement("div");
    cell.className = "stat-item";

    let value = document.createElement("b");
    if (item.small) {
      value.className = "stat-small";
    }
    if (item.ltr) {
      value.dir = "ltr";
    }
    value.textContent = item.value;

    let label = document.createElement("span");
    label.textContent = item.label;

    cell.appendChild(value);
    cell.appendChild(label);
    row.appendChild(cell);
  });

  card.appendChild(row);
  return card;
}

// Show the logged-in user's activity and per-game stats
function showUserStats() {
  let box = document.getElementById("userStats");

  if (isGuest(currentUser)) {
    box.appendChild(createStatCard("👤 אורח", [
      { label: "השיאים זמניים עד היציאה", value: "מצב אורח", small: true }
    ]));
  } else {
    box.appendChild(createStatCard("👤 פעילות", [
      { label: "כניסות", value: currentUser.loginCount },
      { label: "כניסה אחרונה", value: currentUser.lastLogin || "-", small: true, ltr: true }
    ]));
  }

  playableGames.forEach(function (game) {
    let stats = currentUser.games[game.key];
    box.appendChild(createStatCard(game.icon + " " + game.title, [
      { label: "שיא", value: stats.best },
      { label: "משחקים", value: stats.plays }
    ]));
  });
}

// Build a card for every game: a link if it works, disabled if not
function showGames() {
  let list = document.getElementById("gamesList");

  GAMES.forEach(function (game) {
    let card;
    if (game.page !== null) {
      card = document.createElement("a");
      card.href = game.page;
      card.className = "game-card";
    } else {
      card = document.createElement("div");
      card.className = "game-card disabled";
    }

    let icon = document.createElement("div");
    icon.className = "game-icon";
    icon.textContent = game.icon;

    let heading = document.createElement("h3");
    heading.textContent = game.title;

    let info = document.createElement("p");
    info.textContent = game.info;

    card.appendChild(icon);
    card.appendChild(heading);
    card.appendChild(info);

    if (game.page === null) {
      let badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "עדיין בפיתוח";
      card.appendChild(badge);
    }

    list.appendChild(card);
  });
}

// Fill the sort selector from playableGames + login count
function buildScoresControls() {
  playableGames.forEach(function (game) {
    let option = document.createElement("option");
    option.value = game.key;
    option.textContent = game.title;
    sortBySelect.appendChild(option);
  });

  let loginOption = document.createElement("option");
  loginOption.value = "loginCount";
  loginOption.textContent = "מספר כניסות";
  sortBySelect.appendChild(loginOption);
}

// Build the table header row from playableGames
function buildScoresHeader() {
  let headers = ["#", "שחקן"];
  playableGames.forEach(function (game) {
    headers.push(game.title);
  });
  headers.push("משחקים", "כניסות", "כניסה אחרונה");

  let row = document.createElement("tr");
  headers.forEach(function (text) {
    let cell = document.createElement("th");
    cell.textContent = text;
    row.appendChild(cell);
  });
  document.getElementById("scoresHead").appendChild(row);
}

// The number a player is sorted by: a game's best score, or the login count
function sortValue(player, sortKey) {
  if (sortKey === "loginCount") {
    return player.loginCount;
  }
  return player.games[sortKey].best;
}

// Fill the table with all users, sorted from high to low
function showScores(sortKey) {
  let players = getUsersList();
  players.sort(function (a, b) {
    return sortValue(b, sortKey) - sortValue(a, sortKey);
  });

  let tableBody = document.getElementById("scoresBody");
  tableBody.innerHTML = "";

  players.forEach(function (player, index) {
    let row = document.createElement("tr");
    if (player.id === currentUser.id) {
      row.className = "me";
    }

    let place = index < MEDALS.length ? MEDALS[index] : index + 1;
    let totalPlays = 0;
    let cells = [place, player.fullName];

    playableGames.forEach(function (game) {
      let stats = player.games[game.key];
      cells.push(stats.best);
      totalPlays += stats.plays;
    });

    cells.push(totalPlays, player.loginCount, player.lastLogin || "-");

    cells.forEach(function (text) {
      let cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });

    tableBody.appendChild(row);
  });
}
