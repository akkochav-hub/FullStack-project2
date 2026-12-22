// Games page - user stats, game cards and high-score table

let currentUser = requireLogin();

// All games on the site. page = null means "still in development"
let games = [
  { title: "תפוס כוכבים", icon: "⭐", info: "משחק תנועה - תפוס כוכבים והתחמק ממטאורים", page: "catch-stars.html" },
  { title: "פאזל הזזה", icon: "🧩", info: "משחק לוגיקה - הרכב מחדש את תמונת השמיים", page: "slide-puzzle.html" },
  { title: "זיכרון קלפים", icon: "🃏", info: "מצא את כל הזוגות", page: null },
  { title: "שולה מוקשים", icon: "💣", info: "גלה את כל המשבצות בלי לפגוע במוקש", page: null },
  { title: "איקס עיגול", icon: "❌", info: "שלושה בשורה נגד המחשב", page: null },
  { title: "חידון כוכבים", icon: "🔭", info: "שאלות על החלל והכוכבים", page: null }
];

// Medals for the first three places in the table
let medals = ["🥇", "🥈", "🥉"];

if (currentUser !== null) {
  showUserStats();
  showGames();
  showScores("catchStars");
}

// Sort the table again when the user picks another field
document.getElementById("sortBy").addEventListener("change", function (event) {
  showScores(event.target.value);
});

// Show the logged-in user's activity and best scores
function showUserStats() {
  let box = document.getElementById("userStats");
  let stats = [
    { label: "כניסות לאתר", value: currentUser.loginCount },
    { label: "כניסה אחרונה", value: currentUser.lastLogin },
    { label: "שיא בתפוס כוכבים", value: currentUser.games.catchStars.best },
    { label: "שיא בפאזל הזזה", value: currentUser.games.slidePuzzle.best },
    { label: "משחקים בתפוס כוכבים", value: currentUser.games.catchStars.plays },
    { label: "משחקים בפאזל הזזה", value: currentUser.games.slidePuzzle.plays }
  ];

  stats.forEach(function (stat) {
    let card = document.createElement("div");
    card.className = "stat";

    let value = document.createElement("b");
    value.textContent = stat.value;

    let label = document.createElement("span");
    label.textContent = stat.label;

    card.appendChild(value);
    card.appendChild(label);
    box.appendChild(card);
  });
}

// Build a card for every game: a link if it works, disabled if not
function showGames() {
  let list = document.getElementById("gamesList");

  games.forEach(function (game) {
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

    let place = index + 1;
    if (index < medals.length) {
      place = medals[index];
    }

    let cells = [
      place,
      player.fullName,
      player.games.catchStars.best,
      player.games.slidePuzzle.best,
      player.games.catchStars.plays + player.games.slidePuzzle.plays,
      player.loginCount,
      player.lastLogin || "-"
    ];

    cells.forEach(function (text) {
      let cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });

    tableBody.appendChild(row);
  });
}
