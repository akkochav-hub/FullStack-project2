// Minesweeper logic - pure game state and rules, no DOM or timers.
// The display file (minesweeper.js) calls these functions and draws the board.

const SCORE_PER_MINE = 50;
const MIN_SCORE_PER_MINE = 10;

const LEVELS = {
  easy:   { name: "קל (9×9)",     size: 9,  mines: 10 },
  medium: { name: "בינוני (12×12)", size: 12, mines: 25 },
  hard:   { name: "קשה (16×16)",  size: 16, mines: 40 }
};

// Create a fresh game state object (mines are placed only on the first open)
function createMinesweeper(levelKey) {
  let key = LEVELS[levelKey] ? levelKey : "easy";
  let level = LEVELS[key];
  let cells = [];

  for (let i = 0; i < level.size * level.size; i++) {
    cells.push({
      mine: false,
      open: false,
      flagged: false,
      adjacent: 0,
      exploded: false
    });
  }

  return {
    levelKey: key,
    size: level.size,
    mines: level.mines,
    cells: cells,
    status: "ready",      // "ready" | "playing" | "won" | "lost"
    openedSafe: 0,
    flaggedCount: 0
  };
}

// Return all valid neighbor indices around index (up to 8)
function getNeighbors(size, index) {
  let row = Math.floor(index / size);
  let col = index % size;
  let result = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) {
        continue;
      }
      let nr = row + dr;
      let nc = col + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        result.push(nr * size + nc);
      }
    }
  }
  return result;
}

// Place mines randomly, keeping safeIndex and its 8 neighbors mine-free
function placeMines(game, safeIndex) {
  let forbidden = new Set(getNeighbors(game.size, safeIndex));
  forbidden.add(safeIndex);

  let candidates = [];
  for (let i = 0; i < game.cells.length; i++) {
    if (!forbidden.has(i)) {
      candidates.push(i);
    }
  }

  // Fisher-Yates partial shuffle for uniform mine placement
  for (let i = 0; i < game.mines && i < candidates.length; i++) {
    let pick = i + Math.floor(Math.random() * (candidates.length - i));
    let temp = candidates[i];
    candidates[i] = candidates[pick];
    candidates[pick] = temp;
    game.cells[candidates[i]].mine = true;
  }

  // Precompute adjacent mine count for every cell
  for (let i = 0; i < game.cells.length; i++) {
    let count = 0;
    for (let neighbor of getNeighbors(game.size, i)) {
      if (game.cells[neighbor].mine) {
        count++;
      }
    }
    game.cells[i].adjacent = count;
  }
}

// Open one cell (first click places mines safely; empty cells expand recursively).
// Returns true if the board state changed.
function openCell(game, index) {
  if (game.status === "won" || game.status === "lost") {
    return false;
  }
  if (index < 0 || index >= game.cells.length) {
    return false;
  }

  let cell = game.cells[index];
  if (cell.open || cell.flagged) {
    return false;
  }

  if (game.status === "ready") {
    placeMines(game, index);
    game.status = "playing";
  }

  if (cell.mine) {
    cell.open = true;
    cell.exploded = true;
    game.status = "lost";
    for (let item of game.cells) {
      if (item.mine && !item.flagged) {
        item.open = true;
      }
    }
    return true;
  }

  revealSafeCell(game, index);
  checkWin(game);
  return true;
}

// Recursive flood fill: mark open BEFORE recursing into neighbors
function revealSafeCell(game, index) {
  if (index < 0 || index >= game.cells.length) {
    return;
  }
  let cell = game.cells[index];
  if (cell.open || cell.flagged || cell.mine) {
    return;
  }

  cell.open = true;
  game.openedSafe++;

  if (cell.adjacent === 0) {
    for (let neighbor of getNeighbors(game.size, index)) {
      revealSafeCell(game, neighbor);
    }
  }
}

// Quick open (chord): clicking an open number whose flagged neighbors match it
// opens all remaining unflagged neighbors. Returns true if anything changed.
function chordCell(game, index) {
  if (game.status !== "playing") {
    return false;
  }
  if (index < 0 || index >= game.cells.length) {
    return false;
  }

  let cell = game.cells[index];
  if (!cell.open || cell.adjacent === 0) {
    return false;
  }

  let neighbors = getNeighbors(game.size, index);
  let flaggedAround = 0;
  for (let neighbor of neighbors) {
    if (game.cells[neighbor].flagged) {
      flaggedAround++;
    }
  }
  if (flaggedAround !== cell.adjacent) {
    return false;
  }

  let changed = false;
  for (let neighbor of neighbors) {
    if (!game.cells[neighbor].open && !game.cells[neighbor].flagged) {
      if (openCell(game, neighbor)) {
        changed = true;
      }
      if (game.status === "lost" || game.status === "won") {
        break;
      }
    }
  }
  return changed;
}

// Place or remove a flag on a closed cell. Returns true if changed.
function toggleFlag(game, index) {
  if (game.status === "won" || game.status === "lost") {
    return false;
  }
  if (index < 0 || index >= game.cells.length) {
    return false;
  }

  let cell = game.cells[index];
  if (cell.open) {
    return false;
  }

  cell.flagged = !cell.flagged;
  game.flaggedCount += cell.flagged ? 1 : -1;
  return true;
}

// Win when every non-mine cell is open; auto-flag any remaining mines
function checkWin(game) {
  if (game.openedSafe !== game.cells.length - game.mines) {
    return;
  }
  game.status = "won";
  for (let cell of game.cells) {
    if (cell.mine && !cell.flagged) {
      cell.flagged = true;
      game.flaggedCount++;
    }
  }
}

// Mines remaining according to the player's flags (can go negative if over-flagged)
function getMinesLeft(game) {
  return game.mines - game.flaggedCount;
}

// Score on win: mines * 50 - seconds, with a floor of mines * 10 (0 if not won)
function calcMinesweeperScore(game, seconds) {
  if (game.status !== "won") {
    return 0;
  }
  let base = game.mines * SCORE_PER_MINE;
  let floor = game.mines * MIN_SCORE_PER_MINE;
  return Math.max(base - seconds, floor);
}

// Allow running unit tests directly in Node without affecting browser loading
if (typeof module !== "undefined") {
  module.exports = {
    SCORE_PER_MINE,
    MIN_SCORE_PER_MINE,
    LEVELS,
    createMinesweeper,
    getNeighbors,
    placeMines,
    openCell,
    chordCell,
    toggleFlag,
    getMinesLeft,
    calcMinesweeperScore
  };
}
