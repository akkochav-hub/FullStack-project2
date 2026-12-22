// Catch Stars - catch falling stars with the basket, avoid the meteors
//
// The code has three parts:
//   game state - plain variables and objects, no page elements
//   game logic - changes only the state (moving, catching, scoring)
//   drawing    - copies the state to the page, decides nothing

let currentUser = requireLogin();

// ---------- sizes (pixels) - must match catch-stars.css ----------
const AREA_WIDTH = 600;
const AREA_HEIGHT = 450;
const BASKET_WIDTH = 80;
const BASKET_HEIGHT = 20;
const BASKET_BOTTOM_GAP = 10;
const BASKET_TOP = AREA_HEIGHT - BASKET_BOTTOM_GAP - BASKET_HEIGHT;    // 420
const OBJECT_SIZE = 30;
const BASKET_STEP = 20;          // pixels per arrow key press
const FRAME_MS = 30;             // the game moves every 30 ms
const START_LIVES = 3;

const LEVELS = {
  easy:   { fallSpeed: 3, newObjectEveryMs: 1000, meteorChance: 0.2 },
  medium: { fallSpeed: 5, newObjectEveryMs: 800,  meteorChance: 0.3 },
  hard:   { fallSpeed: 7, newObjectEveryMs: 600,  meteorChance: 0.4 }
};

// ---------- page elements ----------
let gameArea = document.getElementById("gameArea");
let basketElement = document.getElementById("basket");
let scoreText = document.getElementById("score");
let livesText = document.getElementById("lives");
let bestText = document.getElementById("best");
let messageText = document.getElementById("message");
let levelSelect = document.getElementById("level");
let startButton = document.getElementById("startBtn");
let pauseButton = document.getElementById("pauseBtn");
let stopButton = document.getElementById("stopBtn");

// ---------- game state ----------
let level = LEVELS.easy;
let score = 0;
let lives = START_LIVES;
let basketX = (AREA_WIDTH - BASKET_WIDTH) / 2;
let fallingObjects = [];         // each: { type: "star" / "meteor", x, y, element }
let isRunning = false;
let isPaused = false;
let frameTimer = null;
let newObjectTimer = null;

if (currentUser !== null) {
  bestText.textContent = currentUser.games.catchStars.best;
}
drawGame();

// ---------- controls ----------

document.addEventListener("keydown", function (event) {
  if (!isRunning || isPaused) {
    return;
  }
  if (event.key === "ArrowLeft") {
    moveBasket(-BASKET_STEP);
  } else if (event.key === "ArrowRight") {
    moveBasket(BASKET_STEP);
  } else {
    return;
  }
  event.preventDefault();
  drawGame();
});

startButton.addEventListener("click", startGame);

pauseButton.addEventListener("click", function () {
  if (isPaused) {
    startTimers();
  } else {
    stopTimers();
  }
  isPaused = !isPaused;
  drawGame();
});

stopButton.addEventListener("click", endGame);

// ---------- game logic (state only) ----------

function startGame() {
  level = LEVELS[levelSelect.value];
  score = 0;
  lives = START_LIVES;
  basketX = (AREA_WIDTH - BASKET_WIDTH) / 2;
  removeAllObjects();
  isRunning = true;
  isPaused = false;
  messageText.textContent = "";
  startTimers();
  drawGame();
}

function moveBasket(step) {
  let maxX = AREA_WIDTH - BASKET_WIDTH;
  basketX = Math.min(Math.max(basketX + step, 0), maxX);
}

// A new star or meteor at a random place at the top
function addFallingObject() {
  let type = Math.random() < level.meteorChance ? "meteor" : "star";
  let x = Math.floor(Math.random() * (AREA_WIDTH - OBJECT_SIZE));
  fallingObjects.push({ type: type, x: x, y: 0, element: null });
}

// One step of the game: move everything down, handle catches and misses
function updateGame() {
  let stillFalling = [];

  for (let object of fallingObjects) {
    object.y += level.fallSpeed;

    if (isCaught(object)) {
      if (object.type === "star") {
        score++;
      } else {
        lives = Math.max(lives - 1, 0);
      }
    } else if (object.y <= AREA_HEIGHT) {
      stillFalling.push(object);        // not caught and not past the bottom
    }
  }


  fallingObjects = stillFalling;
  drawGame();

  if (lives <= 0) {
    endGame();
  }
}

// True if the object's square overlaps the basket's square
function isCaught(object) {
  let overlapsHeight = object.y + OBJECT_SIZE >= BASKET_TOP &&
                       object.y <= BASKET_TOP + BASKET_HEIGHT;
  let overlapsWidth = object.x + OBJECT_SIZE > basketX &&
                      object.x < basketX + BASKET_WIDTH;
  return overlapsHeight && overlapsWidth;
}

function endGame() {
  if (!isRunning) {
    return;
  }
  isRunning = false;
  isPaused = false;
  stopTimers();
  removeAllObjects();

  let isNewBest = recordGameResult(currentUser.id, "catchStars", score);
  if (isNewBest) {
    bestText.textContent = score;
    messageText.textContent = "שיא חדש! ניקוד: " + score;
  } else {
    messageText.textContent = "המשחק נגמר! ניקוד: " + score;
  }
  drawGame();
}

// Two timers, because the two things happen at different speeds:
// new objects about once a second, movement every 30 ms (smooth)
function startTimers() {
  newObjectTimer = setInterval(addFallingObject, level.newObjectEveryMs);
  frameTimer = setInterval(updateGame, FRAME_MS);
}

function stopTimers() {
  clearInterval(newObjectTimer);
  clearInterval(frameTimer);
}

function removeAllObjects() {
  fallingObjects = [];
}

// ---------- drawing (copies the state to the page) ----------

function drawGame() {
  basketElement.style.left = basketX + "px";

  // Remove elements of objects that are no longer in the state
  let shownElements = fallingObjects.map(function (object) {
    return object.element;
  });
  for (let element of gameArea.querySelectorAll(".star, .meteor")) {
    if (!shownElements.includes(element)) {
      element.remove();
    }
  }

  for (let object of fallingObjects) {
    if (object.element === null) {
      object.element = createObjectElement(object.type);
      gameArea.appendChild(object.element);
    }
    object.element.style.left = object.x + "px";
    object.element.style.top = object.y + "px";
  }

  scoreText.textContent = score;
  livesText.textContent = lives;

  startButton.disabled = isRunning;
  pauseButton.disabled = !isRunning;
  stopButton.disabled = !isRunning;
  pauseButton.textContent = isPaused ? "המשך" : "השהה";
}

function createObjectElement(type) {
  let element = document.createElement("div");
  element.className = type;
  element.textContent = type === "star" ? "⭐" : "☄️";
  return element;
}
