// Slide Puzzle - sliding picture puzzle: put the picture pieces back in order
//
// The code has three parts:
//   game state - plain variables and arrays (tiles, moves, seconds, settings)
//   game logic - changes only the state (shuffling, moving, checking, scoring)
//   drawing    - copies the state to the page (piece positions, progress bar)
//
// Every size, timing, score factor and option is defined once, here.

let currentUser = requireLogin();

// ---------- constants (sizes, timing and scoring) ----------
const BOARD_MAX_WIDTH = 420;     // max width of board and progress bar (pixels)
const SHUFFLE_FACTOR = 20;       // random moves per cell when shuffling
const CLOCK_MS = 1000;           // clock ticks every second
const HINT_SECONDS = 2;          // full picture is shown for 2 seconds
const HINT_MS = HINT_SECONDS * 1000;
const SCORE_BASE_FACTOR = 40;    // base points: size^3 * 40
const MOVE_PENALTY = 2;          // points lost per move
const SECOND_PENALTY = 1;        // points lost per second
const HINT_PENALTY = 50;         // points lost per hint
const MIN_SCORE = 50;            // lowest possible score

// ---------- options for the settings window ----------
const LEVELS = {
  easy:   { name: "קל (3×3)",     size: 3 },
  medium: { name: "בינוני (4×4)", size: 4 },
  hard:   { name: "קשה (5×5)",    size: 5 }
};

const PICTURES = {
  sky:  { name: "שמיים",     emoji: "🌌", file: "puzzle-sky.svg",  description: "תמונת השמיים" },
  sea:  { name: "ים",        emoji: "🌊", file: "puzzle-sea.svg",  description: "תמונת הים" },
  city: { name: "עיר בלילה", emoji: "🌃", file: "puzzle-city.svg", description: "תמונת העיר בלילה" }
};

// The game as it was first built. A user's saved choices replace these.
const DEFAULT_SETTINGS = { level: "easy", picture: "sky", showNumbers: false };

// ---------- page elements ----------
let board = document.getElementById("board");
let levelNameText = document.getElementById("levelName");
let movesText = document.getElementById("moves");
let timeText = document.getElementById("time");
let bestText = document.getElementById("best");
let progressBar = document.getElementById("progressBar");
let message = document.getElementById("message");
let instructionsText = document.getElementById("instructions");
let startBtn = document.getElementById("startBtn");
let pauseBtn = document.getElementById("pauseBtn");
let pauseCover = document.getElementById("pauseCover");
let undoBtn = document.getElementById("undoBtn");
let hintBtn = document.getElementById("hintBtn");
let settingsBtn = document.getElementById("settingsBtn");
let settingsOverlay = document.getElementById("settingsOverlay");
let showNumbersInput = document.getElementById("showNumbersInput");

// ---------- game state ----------
let settings = loadSettings();
let draftSettings = null;        // choices in the open settings window
let settingsOpen = false;
let size = LEVELS[settings.level].size;
let tiles = [];                  // tiles[cell] = piece number on that cell, 0 = empty cell
let pieces = [];                 // pieces[number] = the element of that piece
let moveHistory = [];            // cells the moved pieces landed on, for undo
let moves = 0;
let seconds = 0;
let hints = 0;
let clockTimer = null;           // active interval while the clock is ticking
let clockStarted = false;        // becomes true on the first move of a game
let hintTimer = null;
let playing = false;
let isPaused = false;

setPageSizes();
buildSettingsChoices();
applySettings();
if (currentUser !== null) {
  bestText.textContent = currentUser.games.slidePuzzle.best;
}

// ---------- controls ----------
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
undoBtn.addEventListener("click", undoMove);
hintBtn.addEventListener("click", showHint);
document.addEventListener("keydown", moveByKey);

settingsBtn.addEventListener("click", openSettings);
showNumbersInput.addEventListener("change", function () {
  if (draftSettings !== null) {
    draftSettings.showNumbers = showNumbersInput.checked;
  }
});
document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);
document.getElementById("cancelSettingsBtn").addEventListener("click", function () {
  closeSettings(true);
});

// Warn before leaving or going Back while a game is in progress
window.addEventListener("beforeunload", function (event) {
  if (playing && clockStarted) {
    event.preventDefault();
    event.returnValue = "";
  }
});

startGame();

// ---------- game logic ----------

// Build a solved board of the chosen size, mix it and draw the pieces
function startGame() {
  if (settingsOpen) {
    closeSettings(false);
  }

  size = LEVELS[settings.level].size;

  tiles = [];
  for (let i = 1; i < size * size; i++) {
    tiles.push(i);
  }
  tiles.push(0);
  shuffle(size * size * SHUFFLE_FACTOR);
  createPieces();

  stopClock();
  clockStarted = false;
  endHint();
  isPaused = false;
  moveHistory = [];
  moves = 0;
  seconds = 0;
  hints = 0;
  movesText.textContent = moves;
  timeText.textContent = seconds;
  message.textContent = "";
  message.className = "";
  board.classList.remove("solved");
  playing = true;

  updateBoard();
  updateControls();
}

// True if the player can move pieces now
function canPlay() {
  return playing && !isPaused && !settingsOpen;
}

// Return the cells next to a cell: up, down, left, right
function neighbors(cell) {
  let row = Math.floor(cell / size);
  let col = cell % size;
  let result = [];
  if (row > 0) {
    result.push(cell - size);
  }
  if (row < size - 1) {
    result.push(cell + size);
  }
  if (col > 0) {
    result.push(cell - 1);
  }
  if (col < size - 1) {
    result.push(cell + 1);
  }
  return result;
}

// Mix with random legal moves, so the puzzle can always be solved
// (a fully random order is unsolvable half of the time)
function shuffle(steps) {
  let empty = tiles.indexOf(0);
  let lastEmpty = -1;
  for (let i = 0; i < steps; i++) {
    // don't undo the previous step
    let options = neighbors(empty).filter(function (cell) {
      return cell !== lastEmpty;
    });
    let next = options[Math.floor(Math.random() * options.length)];
    tiles[empty] = tiles[next];
    tiles[next] = 0;
    lastEmpty = empty;
    empty = next;
  }
  if (isSolved()) {
    shuffle(steps);
  }
}

// Move the piece on a cell into the empty cell, if they are next to each other
function moveTile(cell, piece) {
  if (!canPlay()) {
    return;
  }

  let empty = tiles.indexOf(0);
  if (!neighbors(empty).includes(cell)) {
    // not a legal move - shake the piece (duration is defined in CSS)
    piece.classList.remove("shake");
    void piece.offsetWidth;
    piece.classList.add("shake");
    return;
  }

  swapWithEmpty(cell);
  moveHistory.push(empty);
  countMove();
  updateBoard();
  updateControls();

  if (isSolved()) {
    endGame();
  }
}

// Swap the piece on a cell with the empty cell
function swapWithEmpty(cell) {
  let empty = tiles.indexOf(0);
  tiles[empty] = tiles[cell];
  tiles[cell] = 0;
}

// Add one move, and start the clock on the first move
function countMove() {
  moves++;
  movesText.textContent = moves;

  if (!clockStarted) {
    startClock();
  }
}

function startClock() {
  if (clockTimer !== null) {
    return;
  }
  clockStarted = true;
  clockTimer = setInterval(function () {
    seconds++;
    timeText.textContent = seconds;
  }, CLOCK_MS);
}

function stopClock() {
  clearInterval(clockTimer);
  clockTimer = null;
}

// Stop the clock and hide the pieces, or go back to the game
function togglePause() {
  isPaused = !isPaused;
  if (isPaused) {
    stopClock();
    endHint();
  } else {
    startClock();
  }
  updateControls();
}

// Move the last moved piece back (counts as a move)
function undoMove() {
  if (!canPlay() || moveHistory.length === 0) {
    return;
  }
  swapWithEmpty(moveHistory.pop());
  countMove();
  updateBoard();
  updateControls();
}

// Arrow keys slide the piece next to the empty cell into it
function moveByKey(event) {
  if (!canPlay()) {
    return;
  }

  let empty = tiles.indexOf(0);
  let row = Math.floor(empty / size);
  let col = empty % size;
  let cell = -1;

  if (event.key === "ArrowUp" && row < size - 1) {
    cell = empty + size;
  }
  if (event.key === "ArrowDown" && row > 0) {
    cell = empty - size;
  }
  if (event.key === "ArrowLeft" && col < size - 1) {
    cell = empty + 1;
  }
  if (event.key === "ArrowRight" && col > 0) {
    cell = empty - 1;
  }

  if (cell !== -1) {
    event.preventDefault();   // don't scroll the page
    moveTile(cell, pieces[tiles[cell]]);
  }
}

// Show the full picture briefly; every hint costs points
function showHint() {
  if (!canPlay()) {
    return;
  }
  hints++;
  board.classList.add("peek");
  hintTimer = setTimeout(function () {
    endHint();
    updateControls();
  }, HINT_MS);
  updateControls();
}

function endHint() {
  clearTimeout(hintTimer);
  hintTimer = null;
  board.classList.remove("peek");
}

// True if every piece is on its home cell and the empty cell is last
function isSolved() {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i + 1) {
      return false;
    }
  }
  return true;
}

// Score: bigger board = more points; moves, seconds and hints cost points
function calcScore() {
  let points = size * size * size * SCORE_BASE_FACTOR -
               moves * MOVE_PENALTY -
               seconds * SECOND_PENALTY -
               hints * HINT_PENALTY;
  return Math.max(points, MIN_SCORE);
}

// Stop the game, complete the picture, save a new best score
function endGame() {
  playing = false;
  stopClock();
  endHint();
  board.classList.add("solved");
  updateControls();

  let score = calcScore();
  message.textContent = "כל הכבוד! הרכבת את התמונה ב-" + moves + " צעדים ו-" +
                        seconds + " שניות. ניקוד: " + score;
  message.className = "message-success";

  if (currentUser !== null) {
    let isNewBest = recordGameResult(currentUser.id, "slidePuzzle", score);
    if (isNewBest) {
      bestText.textContent = score;
      message.textContent = "שיא חדש! " + message.textContent;
    }
  }
}

// ---------- drawing ----------

// Create one element per piece. Each piece shows the part of the
// picture that belongs to its home cell, and keeps it all game.
function createPieces() {
  board.innerHTML = "";
  pieces = [];

  for (let number = 1; number <= size * size; number++) {
    let piece = document.createElement("div");
    piece.className = "tile";
    piece.style.width = 100 / size + "%";
    piece.style.height = 100 / size + "%";

    let homeRow = Math.floor((number - 1) / size);
    let homeCol = (number - 1) % size;
    piece.style.backgroundSize = size * 100 + "%";
    piece.style.backgroundPosition = homeCol * 100 / (size - 1) + "% " +
                                     homeRow * 100 / (size - 1) + "%";

    piece.addEventListener("animationend", function () {
      piece.classList.remove("shake");
    });

    let label = document.createElement("span");
    label.className = "tile-number";
    label.textContent = number;
    piece.appendChild(label);

    if (number === size * size) {
      // the last piece is hidden, it marks the empty cell until the end
      piece.classList.add("last");
    } else {
      piece.addEventListener("click", function () {
        moveTile(tiles.indexOf(number), piece);
      });
    }

    pieces[number] = piece;
    board.appendChild(piece);
  }
}

// Put every piece in its cell (CSS slides it there) and update the progress bar
function updateBoard() {
  let inPlace = 0;

  tiles.forEach(function (number, cell) {
    let piece = pieces[number];
    if (number === 0) {
      piece = pieces[size * size];
    }

    piece.style.left = (cell % size) * 100 / size + "%";
    piece.style.top = Math.floor(cell / size) * 100 / size + "%";

    if (number !== 0) {
      let correct = number === cell + 1;
      piece.classList.toggle("correct", correct);
      if (correct) {
        inPlace++;
      }
    }
  });

  let percent = Math.round(inPlace / (size * size - 1) * 100);
  progressBar.style.width = percent + "%";
  progressBar.textContent = percent + "%";
}

// Buttons and the pause cover, by the state of the game
function updateControls() {
  undoBtn.disabled = !canPlay() || moveHistory.length === 0;
  hintBtn.disabled = !canPlay() || hintTimer !== null;
  pauseBtn.disabled = !playing || !clockStarted || settingsOpen;
  pauseBtn.textContent = isPaused ? "המשך" : "השהה";
  pauseCover.classList.toggle("hidden", !isPaused);
}

// Max board width from the single constant above (CSS keeps it responsive)
function setPageSizes() {
  document.documentElement.style.setProperty("--board-max-width", BOARD_MAX_WIDTH + "px");
}

// ---------- settings ----------

// The user's saved choices, filled up with the defaults
function loadSettings() {
  let saved = {};
  if (currentUser !== null && currentUser.settings && currentUser.settings.slidePuzzle) {
    saved = currentUser.settings.slidePuzzle;
  }
  let merged = Object.assign({}, DEFAULT_SETTINGS, saved);
  if (!LEVELS[merged.level]) {
    merged.level = DEFAULT_SETTINGS.level;
  }
  if (!PICTURES[merged.picture]) {
    merged.picture = DEFAULT_SETTINGS.picture;
  }
  merged.showNumbers = Boolean(merged.showNumbers);
  return merged;
}

// Use the current settings: picture, numbers, level name and instructions
function applySettings() {
  let level = LEVELS[settings.level];
  let picture = PICTURES[settings.picture];
  let imageUrl = new URL("../media/images/" + picture.file, location.href).href;

  board.style.setProperty("--puzzle-image", 'url("' + imageUrl + '")');
  board.classList.toggle("show-numbers", settings.showNumbers);
  levelNameText.textContent = level.name;

  instructionsText.textContent = "";
  instructionsText.append(
    "הרכב מחדש את " + picture.description + ". לחץ על חלק שצמוד למשבצת הריקה" + (IS_TOUCH ? "." : ", או השתמש בחצים."),
    document.createElement("br"),
    "רמז מציג את התמונה המלאה ל-" + HINT_SECONDS + " שניות ועולה " + HINT_PENALTY + " נקודות."
  );
}

// One button for every option - the lists above are the only source
function buildSettingsChoices() {
  buildChoices("levelChoices", LEVELS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.level = key;
  });
  buildChoices("pictureChoices", PICTURES, function (option) {
    return option.emoji + " " + option.name;
  }, function (key) {
    draftSettings.picture = key;
  });
}

function openSettings() {
  if (settingsOpen) {
    return;
  }
  settingsOpen = true;
  stopClock();
  endHint();

  draftSettings = Object.assign({}, settings);
  markSelected(document.getElementById("levelChoices"), draftSettings.level);
  markSelected(document.getElementById("pictureChoices"), draftSettings.picture);
  showNumbersInput.checked = draftSettings.showNumbers;
  settingsOverlay.classList.remove("hidden");
  updateControls();
}

function saveSettings() {
  let levelChanged = draftSettings.level !== settings.level;
  settings = draftSettings;
  if (currentUser !== null) {
    saveGameSettings(currentUser.id, "slidePuzzle", settings);
  }
  applySettings();

  if (levelChanged) {
    closeSettings(false);
    startGame();
  } else {
    closeSettings(true);
  }
}

// Close the window; resume the clock only if a game is running, started and not paused
function closeSettings(resumeClock) {
  settingsOpen = false;
  draftSettings = null;
  settingsOverlay.classList.add("hidden");
  if (resumeClock && playing && clockStarted && !isPaused) {
    startClock();
  }
  updateControls();
}
