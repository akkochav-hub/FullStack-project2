// Minesweeper display - draws the board, clock, pause, settings and score saving.
// All game rules and state transitions live in minesweeper-logic.js.

let currentUser = requireLogin();

// ---------- display constants & options ----------
const CLOCK_MS = 1000;

// Max board width per level (pixels); CSS keeps it responsive with 90vw
const BOARD_WIDTHS = {
  easy: 460,
  medium: 540,
  hard: 620
};

// Smallest cell (pixels) that a finger can hit; a larger board scrolls
const MIN_CELL = { easy: 0, medium: 30, hard: 30 };

const MINES = {
  bomb:   { name: "מוקש",  emoji: "💣" },
  meteor: { name: "מטאור", emoji: "☄️" },
  virus:  { name: "חיידק", emoji: "🦠" }
};

const FLAGS = {
  flag:    { name: "דגל",   emoji: "🚩" },
  star:    { name: "כוכב",  emoji: "⭐" },
  diamond: { name: "יהלום", emoji: "💎" }
};

const BACKGROUNDS = {
  space:  { name: "כחול כהה", swatch: "#2E3B6B", frame: "#1B1F3B", cell: "#2E3B6B", border: "#4A5D9E", hover: "#3C4E8A" },
  sea:    { name: "תכלת-ים",  swatch: "#166088", frame: "#0A3D5C", cell: "#166088", border: "#2B84B5", hover: "#1D76A6" },
  forest: { name: "ירוק כהה", swatch: "#2D6247", frame: "#1B3B2B", cell: "#2D6247", border: "#468B67", hover: "#387857" }
};

const DEFAULT_SETTINGS = { level: "easy", mine: "bomb", flag: "flag", background: "space" };

// ---------- page elements ----------
let board = document.getElementById("board");
let levelNameText = document.getElementById("levelName");
let minesLeftText = document.getElementById("minesLeft");
let timeText = document.getElementById("time");
let bestText = document.getElementById("best");
let messageText = document.getElementById("message");
let instructionsText = document.getElementById("instructions");
let startBtn = document.getElementById("startBtn");
let pauseBtn = document.getElementById("pauseBtn");
let pauseCover = document.getElementById("pauseCover");
let flagModeBtn = document.getElementById("flagModeBtn");
let settingsBtn = document.getElementById("settingsBtn");
let settingsOverlay = document.getElementById("settingsOverlay");

// ---------- view state ----------
let settings = loadSettings();
let draftSettings = null;
let settingsOpen = false;
let isPaused = false;
let game = null;
let flagMode = false;
let seconds = 0;
let clockTimer = null;
let resultRecorded = false;
let lastScore = 0;
let lastWasNewBest = false;
let cellButtons = [];

buildSettingsChoices();
if (currentUser !== null) {
  bestText.textContent = currentUser.games.minesweeper.best;
}
applySettings();
startGame();

// ---------- controls ----------
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
flagModeBtn.addEventListener("click", toggleFlagMode);
settingsBtn.addEventListener("click", openSettings);
document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);
document.getElementById("cancelSettingsBtn").addEventListener("click", function () {
  closeSettings(true);
});

board.addEventListener("click", function (event) {
  let button = event.target.closest(".cell");
  if (button === null || !canPlay()) {
    return;
  }
  handleCellClick(Number(button.dataset.index));
});

// Right click flags a cell; block the browser menu only on the board
board.addEventListener("contextmenu", function (event) {
  event.preventDefault();
  let button = event.target.closest(".cell");
  if (button === null || !canPlay()) {
    return;
  }
  if (toggleFlag(game, Number(button.dataset.index))) {
    drawBoard();
  }
});

// Warn before leaving or going Back while a game is in progress
window.addEventListener("beforeunload", function (event) {
  if (game !== null && game.status === "playing") {
    event.preventDefault();
    event.returnValue = "";
  }
});

// ---------- game flow ----------

function startGame() {
  if (settingsOpen) {
    closeSettings(false);
  }

  stopClock();
  game = createMinesweeper(settings.level);
  isPaused = false;
  flagMode = false;
  seconds = 0;
  resultRecorded = false;
  lastScore = 0;
  lastWasNewBest = false;

  timeText.textContent = seconds;
  levelNameText.textContent = LEVELS[game.levelKey].name;
  messageText.textContent = "";
  messageText.className = "";

  setBoardLayout();
  buildBoardCells();
  drawBoard();
  updateControls();
}

// True when the player can click or flag cells right now
function canPlay() {
  return game !== null &&
         (game.status === "ready" || game.status === "playing") &&
         !isPaused &&
         !settingsOpen;
}

function toggleFlagMode() {
  if (!canPlay()) {
    return;
  }
  flagMode = !flagMode;
  updateControls();
}

function togglePause() {
  if (game === null || game.status !== "playing" || settingsOpen) {
    return;
  }
  isPaused = !isPaused;
  if (isPaused) {
    stopClock();
  } else {
    startClock();
  }
  updateControls();
}

function handleCellClick(index) {
  let prevStatus = game.status;
  let cell = game.cells[index];
  let changed = false;

  if (cell.open) {
    if (!flagMode) {
      changed = chordCell(game, index);
    }
  } else if (flagMode) {
    changed = toggleFlag(game, index);
  } else {
    changed = openCell(game, index);
  }

  if (!changed) {
    return;
  }

  // Start clock on the first opened cell
  if (prevStatus === "ready" && game.status === "playing") {
    startClock();
  }

  // Record win or loss exactly once per game
  if ((game.status === "won" || game.status === "lost") && !resultRecorded) {
    recordFinishedGame();
  }

  drawBoard();
  updateControls();
}

function recordFinishedGame() {
  resultRecorded = true;
  stopClock();
  lastScore = calcMinesweeperScore(game, seconds);
  lastWasNewBest = false;

  if (currentUser !== null) {
    lastWasNewBest = recordGameResult(currentUser.id, "minesweeper", lastScore);
    if (lastWasNewBest) {
      bestText.textContent = lastScore;
    }
  }
}

function startClock() {
  if (clockTimer !== null) {
    return;
  }
  clockTimer = setInterval(function () {
    seconds++;
    timeText.textContent = seconds;
  }, CLOCK_MS);
}

function stopClock() {
  clearInterval(clockTimer);
  clockTimer = null;
}

// ---------- drawing ----------

function setBoardLayout() {
  let maxWidth = BOARD_WIDTHS[game.levelKey] || BOARD_WIDTHS.easy;
  document.documentElement.style.setProperty("--board-max-width", maxWidth + "px");
  board.style.setProperty("--board-size", game.size);
  board.style.setProperty("--min-cell", MIN_CELL[game.levelKey] + "px");
}

function buildBoardCells() {
  board.innerHTML = "";
  cellButtons = [];

  for (let i = 0; i < game.cells.length; i++) {
    let button = document.createElement("button");
    button.type = "button";
    button.className = "cell";
    button.dataset.index = i;
    cellButtons.push(button);
    board.appendChild(button);
  }
}

function drawBoard() {
  let mineIcon = MINES[settings.mine].emoji;
  let flagIcon = FLAGS[settings.flag].emoji;
  let lost = game.status === "lost";

  for (let i = 0; i < game.cells.length; i++) {
    let cell = game.cells[i];
    let button = cellButtons[i];

    button.className = "cell";
    button.textContent = "";

    if (cell.open) {
      button.classList.add("open");
      if (cell.mine) {
        button.classList.add(cell.exploded ? "exploded" : "mine");
        button.textContent = mineIcon;
      } else if (cell.adjacent > 0) {
        button.classList.add("has-number", "n" + cell.adjacent);
        button.textContent = cell.adjacent;
      }
    } else if (cell.flagged) {
      if (lost && !cell.mine) {
        button.classList.add("wrong-flag");
        button.textContent = flagIcon;
      } else {
        button.classList.add("flagged");
        button.textContent = flagIcon;
      }
    }
  }

  minesLeftText.textContent = getMinesLeft(game);
  updateStatusMessage();
}

function updateControls() {
  let flagIcon = FLAGS[settings.flag].emoji;
  let playing = game !== null && game.status === "playing";

  pauseBtn.disabled = !playing || settingsOpen;
  pauseBtn.textContent = isPaused ? "המשך" : "השהה";
  pauseCover.classList.toggle("hidden", !isPaused);

  flagModeBtn.disabled = !canPlay();
  flagModeBtn.classList.toggle("active", flagMode);
  flagModeBtn.setAttribute("aria-pressed", String(flagMode));
  flagModeBtn.textContent = flagIcon + " מצב דגל: " + (flagMode ? "פעיל" : "כבוי");
}

function updateStatusMessage() {
  if (game.status === "won") {
    let prefix = lastWasNewBest ? "שיא חדש! " : "";
    messageText.textContent = prefix + "כל הכבוד! מצאת את כל המוקשים ב-" +
                              seconds + " שניות. ניקוד: " + lastScore;
    messageText.className = "message-success";
  } else if (game.status === "lost") {
    messageText.textContent = "בום! פגעת במוקש. נסה שוב.";
    messageText.className = "message-error";
  } else {
    messageText.textContent = "";
    messageText.className = "";
  }
}

// ---------- settings ----------

function loadSettings() {
  let saved = {};
  if (currentUser !== null && currentUser.settings && currentUser.settings.minesweeper) {
    saved = currentUser.settings.minesweeper;
  }
  let merged = Object.assign({}, DEFAULT_SETTINGS, saved);
  if (!LEVELS[merged.level]) {
    merged.level = DEFAULT_SETTINGS.level;
  }
  if (!MINES[merged.mine]) {
    merged.mine = DEFAULT_SETTINGS.mine;
  }
  if (!FLAGS[merged.flag]) {
    merged.flag = DEFAULT_SETTINGS.flag;
  }
  if (!BACKGROUNDS[merged.background]) {
    merged.background = DEFAULT_SETTINGS.background;
  }
  return merged;
}

// Apply background colors, level label, instructions and symbols
function applySettings() {
  let bg = BACKGROUNDS[settings.background];
  let flagIcon = FLAGS[settings.flag].emoji;

  board.style.setProperty("--board-frame", bg.frame);
  board.style.setProperty("--cell-bg", bg.cell);
  board.style.setProperty("--cell-border", bg.border);
  board.style.setProperty("--cell-hover", bg.hover);

  levelNameText.textContent = LEVELS[settings.level].name;

  instructionsText.textContent = "";
  instructionsText.append(
    "לחץ כדי לפתוח משבצת, " + (IS_TOUCH ? "ובמצב דגל" : "קליק ימני (או מצב דגל)") + " לסימון " + flagIcon + ".",
    document.createElement("br"),
    "לחיצה על מספר שכל הדגלים סביבו מסומנים פותחת את שאר המשבצות סביבו."
  );

  if (game !== null) {
    drawBoard();
    updateControls();
  }
}

function buildSettingsChoices() {
  buildChoices("levelChoices", LEVELS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.level = key;
  });
  buildChoices("mineChoices", MINES, function (option) {
    return option.emoji + " " + option.name;
  }, function (key) {
    draftSettings.mine = key;
  });
  buildChoices("flagChoices", FLAGS, function (option) {
    return option.emoji + " " + option.name;
  }, function (key) {
    draftSettings.flag = key;
  });
  buildChoices("backgroundChoices", BACKGROUNDS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.background = key;
  });
}

function openSettings() {
  if (settingsOpen) {
    return;
  }
  settingsOpen = true;
  stopClock();

  draftSettings = Object.assign({}, settings);
  markSelected(document.getElementById("levelChoices"), draftSettings.level);
  markSelected(document.getElementById("mineChoices"), draftSettings.mine);
  markSelected(document.getElementById("flagChoices"), draftSettings.flag);
  markSelected(document.getElementById("backgroundChoices"), draftSettings.background);
  settingsOverlay.classList.remove("hidden");
  updateControls();
}

function saveSettings() {
  let levelChanged = draftSettings.level !== settings.level;
  settings = draftSettings;
  if (currentUser !== null) {
    saveGameSettings(currentUser.id, "minesweeper", settings);
  }
  applySettings();

  if (levelChanged) {
    closeSettings(false);
    startGame();
  } else {
    closeSettings(true);
  }
}

// Resume clock only if a game is actively playing and not paused
function closeSettings(resumeClock) {
  settingsOpen = false;
  draftSettings = null;
  settingsOverlay.classList.add("hidden");
  if (resumeClock && game !== null && game.status === "playing" && !isPaused) {
    startClock();
  }
  updateControls();
}
