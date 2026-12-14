// Logic game - sliding picture puzzle: put the pieces of the sky back in order

requireLogin();
let player = getUser(getLoginUser());

let board = document.getElementById("board");
let movesText = document.getElementById("moves");
let timeText = document.getElementById("time");
let bestText = document.getElementById("best");
let progressBar = document.getElementById("progressBar");
let message = document.getElementById("message");
let startBtn = document.getElementById("startBtn");
let levelSelect = document.getElementById("level");
let undoBtn = document.getElementById("undoBtn");
let hintBtn = document.getElementById("hintBtn");
let numbersBox = document.getElementById("showNumbers");

let size = 3;           // pieces in a row (3, 4 or 5)
let tiles = [];         // tiles[cell] = piece number on that cell, 0 = empty cell
let pieces = [];        // pieces[number] = the element of that piece
let moveHistory = [];       // cells the moved pieces landed on, for undo
let moves = 0;
let seconds = 0;
let hints = 0;
let clockTimer = null;  // starts on the first move
let playing = false;

if (player !== null) {
  bestText.textContent = player.bestLogic;
}

startBtn.addEventListener("click", startGame);
undoBtn.addEventListener("click", undoMove);
hintBtn.addEventListener("click", showHint);
document.addEventListener("keydown", moveByKey);

// Show or hide the number on every piece
numbersBox.addEventListener("change", function () {
  board.classList.toggle("show-numbers", numbersBox.checked);
});

startGame();

// Build a solved board of the chosen size, mix it and draw the pieces
function startGame() {
  size = parseInt(levelSelect.value);

  tiles = [];
  for (let i = 1; i < size * size; i++) {
    tiles.push(i);
  }
  tiles.push(0);
  shuffle(size * size * 20);
  createPieces();

  clearInterval(clockTimer);
  clockTimer = null;
  moveHistory = [];
  moves = 0;
  seconds = 0;
  hints = 0;
  movesText.textContent = moves;
  timeText.textContent = seconds;
  message.textContent = "";
  message.className = "";
  board.classList.remove("solved");
  undoBtn.disabled = true;
  hintBtn.disabled = false;
  playing = true;

  updateBoard();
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

// Move the piece on a cell into the empty cell, if they are next to each other
function moveTile(cell, piece) {
  if (!playing) {
    return;
  }

  let empty = tiles.indexOf(0);
  if (!neighbors(empty).includes(cell)) {
    // not a legal move - shake the piece
    piece.classList.add("shake");
    setTimeout(function () {
      piece.classList.remove("shake");
    }, 300);
    return;
  }

  swapWithEmpty(cell);
  moveHistory.push(empty);
  undoBtn.disabled = false;
  countMove();
  updateBoard();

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

  if (clockTimer === null) {
    clockTimer = setInterval(function () {
      seconds++;
      timeText.textContent = seconds;
    }, 1000);
  }
}

// Move the last moved piece back (counts as a move)
function undoMove() {
  if (!playing || moveHistory.length === 0) {
    return;
  }
  swapWithEmpty(moveHistory.pop());
  countMove();
  undoBtn.disabled = moveHistory.length === 0;
  updateBoard();
}

// Arrow keys slide the piece next to the empty cell into it
function moveByKey(event) {
  if (!playing) {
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

// Show the full picture for 2 seconds; every hint costs points
function showHint() {
  if (!playing) {
    return;
  }
  hints++;
  board.classList.add("peek");
  hintBtn.disabled = true;

  setTimeout(function () {
    board.classList.remove("peek");
    hintBtn.disabled = !playing;
  }, 2000);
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
  let points = size * size * size * 40 - moves * 2 - seconds - hints * 50;
  return Math.max(points, 50);
}

// Stop the game, complete the picture, save a new best score
function endGame() {
  playing = false;
  clearInterval(clockTimer);
  board.classList.add("solved");
  undoBtn.disabled = true;
  hintBtn.disabled = true;

  let score = calcScore();
  message.textContent = "כל הכבוד! הרכבת את התמונה ב-" + moves + " צעדים ו-" +
                        seconds + " שניות. ניקוד: " + score;
  message.className = "message-success";

  let freshUser = getUser(player.username);
  freshUser.playsLogic = (freshUser.playsLogic || 0) + 1;
  if (score > freshUser.bestLogic) {
    freshUser.bestLogic = score;
    bestText.textContent = score;
    message.textContent = "שיא חדש! " + message.textContent;
  }
  saveUser(freshUser);
}
