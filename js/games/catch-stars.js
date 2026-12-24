// Catch Stars - catch the good falling objects with the basket, avoid the bad ones
//
// The code has three parts:
//   game state - plain variables and objects, no page elements
//   game logic - changes only the state (moving, catching, scoring)
//   drawing    - copies the state to the page, decides nothing
//
// Every size and every option is defined once, here.

let currentUser = requireLogin();

// ---------- sizes (pixels) - the page takes them from here ----------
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
const ARROW_HOLD_MS = 300;       // hold an arrow button this long to keep moving
const ARROW_REPEAT_MS = 33;      // then one step every 33 ms, like a keyboard

// ---------- options for the settings window ----------
const LEVELS = {
  easy:   { name: "קל",     fallSpeed: 3, newObjectEveryMs: 1000, badChance: 0.2 },
  medium: { name: "בינוני", fallSpeed: 5, newObjectEveryMs: 800,  badChance: 0.3 },
  hard:   { name: "קשה",    fallSpeed: 7, newObjectEveryMs: 600,  badChance: 0.4 }
};

const GOOD_OBJECTS = {
  star:    { name: "כוכב",  emoji: "⭐" },
  apple:   { name: "תפוח",  emoji: "🍎" },
  diamond: { name: "יהלום", emoji: "💎" }
};

const BAD_OBJECTS = {
  meteor:  { name: "מטאור", emoji: "☄️" },
  bomb:    { name: "פצצה",  emoji: "💣" },
  virus:   { name: "חיידק", emoji: "🦠" }
};

const BACKGROUNDS = {
  night:  { name: "כחול כהה", swatch: "#1B1F3B", css: "#1B1F3B" },
  sea:    { name: "תכלת-ים",  swatch: "#166088", css: "linear-gradient(180deg, #0A3D5C, #1A6B8A)" },
  forest: { name: "ירוק כהה", swatch: "#2D6247", css: "linear-gradient(180deg, #163325, #285940)" },
  purple: { name: "סגול כהה", swatch: "#4B2666", css: "linear-gradient(180deg, #2A1947, #522B6B)" }
};

// How to move the basket on a touch screen (the keyboard always works)
const CONTROLS = {
  both:   { name: "גם וגם",       arrows: true,  drag: true },
  arrows: { name: "כפתורי חצים",  arrows: true,  drag: false },
  drag:   { name: "גרירה באצבע", arrows: false, drag: true }
};

// The game as it was first built. A user's saved choices replace these.
const DEFAULT_SETTINGS = { level: "easy", good: "star", bad: "meteor", background: "night", control: "both" };

// ---------- page elements ----------
let gameFrame = document.getElementById("gameFrame");
let gameArea = document.getElementById("gameArea");
let basketElement = document.getElementById("basket");
let scoreText = document.getElementById("score");
let livesText = document.getElementById("lives");
let bestText = document.getElementById("best");
let messageText = document.getElementById("message");
let startButton = document.getElementById("startBtn");
let pauseButton = document.getElementById("pauseBtn");
let stopButton = document.getElementById("stopBtn");
let settingsButton = document.getElementById("settingsBtn");
let settingsOverlay = document.getElementById("settingsOverlay");
let levelNameText = document.getElementById("levelName");
let instructionsText = document.getElementById("instructions");
let touchArrows = document.getElementById("touchArrows");

// ---------- game state ----------
let settings = loadSettings();
let draftSettings = null;        // choices in the open settings window
let level = LEVELS[settings.level];
let score = 0;
let lives = START_LIVES;
let basketX = (AREA_WIDTH - BASKET_WIDTH) / 2;
let fallingObjects = [];         // each: { type: "good" / "bad", x, y, element }
let isRunning = false;
let isPaused = false;
let frameTimer = null;
let newObjectTimer = null;
let boardScale = 1;              // 1 = full size, less on a narrow screen
let dragX = null;                // last place of the dragging finger
let dragPointerId = null;        // which finger drags; other fingers are ignored
let arrowTimer = null;           // active while an arrow button is held

setPageSizes();
fitToScreen();
buildSettingsChoices();
applySettings();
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

// Drag anywhere on the game area: the basket moves as much as the finger does
gameArea.addEventListener("pointerdown", function (event) {
  if (event.pointerType === "mouse" || !canMove() || !CONTROLS[settings.control].drag) {
    return;
  }
  if (dragPointerId !== null) {
    return;
  }
  dragPointerId = event.pointerId;
  dragX = event.clientX;
  gameArea.setPointerCapture(event.pointerId);
});

gameArea.addEventListener("pointermove", function (event) {
  if (event.pointerId !== dragPointerId || !canMove()) {
    return;
  }
  moveBasket((event.clientX - dragX) / boardScale);
  dragX = event.clientX;
  drawGame();
});

gameArea.addEventListener("pointerup", endDrag);
gameArea.addEventListener("pointercancel", endDrag);

addArrowButton("leftArrowBtn", -BASKET_STEP);
addArrowButton("rightArrowBtn", BASKET_STEP);

window.addEventListener("resize", fitToScreen);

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

settingsButton.addEventListener("click", openSettings);
document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);
document.getElementById("cancelSettingsBtn").addEventListener("click", closeSettings);

// Warn before leaving or going Back while a game is in progress
window.addEventListener("beforeunload", function (event) {
  if (isRunning) {
    event.preventDefault();
    event.returnValue = "";
  }
});

// ---------- game logic (state only) ----------

function startGame() {
  score = 0;
  lives = START_LIVES;
  basketX = (AREA_WIDTH - BASKET_WIDTH) / 2;
  removeAllObjects();
  isRunning = true;
  isPaused = false;
  messageText.textContent = "";
  startTimers();
  drawGame();
  if (IS_TOUCH) {
    gameFrame.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// True while the basket may move
function canMove() {
  return isRunning && !isPaused;
}

function moveBasket(step) {
  let maxX = AREA_WIDTH - BASKET_WIDTH;
  basketX = Math.min(Math.max(basketX + step, 0), maxX);
}

function stopDrag() {
  dragX = null;
  dragPointerId = null;
}

// A finger left the board: stop only if it is the dragging one
function endDrag(event) {
  if (event.pointerId === dragPointerId) {
    stopDrag();
  }
}

// A short press moves one step; holding the button keeps moving
function addArrowButton(buttonId, step) {
  let button = document.getElementById(buttonId);

  function moveStep() {
    if (canMove()) {
      moveBasket(step);
      drawGame();
    }
  }

  function repeat() {
    moveStep();
    arrowTimer = setTimeout(repeat, ARROW_REPEAT_MS);
  }

  button.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    if (!canMove()) {
      return;
    }
    stopArrow();
    moveStep();
    arrowTimer = setTimeout(repeat, ARROW_HOLD_MS);
  });
  button.addEventListener("pointerup", stopArrow);
  button.addEventListener("pointercancel", stopArrow);
  button.addEventListener("pointerleave", stopArrow);
  // A long press must not open the browser menu
  button.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  });
}

function stopArrow() {
  clearTimeout(arrowTimer);
  arrowTimer = null;
}

// A new star or meteor at a random place at the top
function addFallingObject() {
  let type = Math.random() < level.badChance ? "bad" : "good";
  let x = Math.floor(Math.random() * (AREA_WIDTH - OBJECT_SIZE));
  fallingObjects.push({ type: type, x: x, y: 0, element: null });
}

// One step of the game: move everything down, handle catches and misses
function updateGame() {
  let stillFalling = [];

  for (let object of fallingObjects) {
    object.y += level.fallSpeed;

    if (isCaught(object)) {
      if (object.type === "good") {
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

// Pause or end: stop the game timers, and also a drag or a held arrow button
function stopTimers() {
  clearInterval(newObjectTimer);
  clearInterval(frameTimer);
  stopDrag();
  stopArrow();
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
  for (let element of gameArea.querySelectorAll(".falling-object")) {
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
  settingsButton.disabled = isRunning;
  pauseButton.disabled = !isRunning;
  stopButton.disabled = !isRunning;
  pauseButton.textContent = isPaused ? "המשך" : "השהה";
  gameArea.classList.toggle("drag-on", canMove() && CONTROLS[settings.control].drag);
}

function createObjectElement(type) {
  let element = document.createElement("div");
  element.className = "falling-object";
  element.style.width = OBJECT_SIZE + "px";
  element.style.height = OBJECT_SIZE + "px";
  element.style.fontSize = Math.round(OBJECT_SIZE * 0.9) + "px";
  element.style.lineHeight = OBJECT_SIZE + "px";
  element.textContent = emojiFor(type);
  return element;
}

function emojiFor(type) {
  if (type === "good") {
    return GOOD_OBJECTS[settings.good].emoji;
  }
  return BAD_OBJECTS[settings.bad].emoji;
}

// Sizes of the game area and the basket, from the constants above
function setPageSizes() {
  gameArea.style.width = AREA_WIDTH + "px";
  gameArea.style.height = AREA_HEIGHT + "px";
  basketElement.style.width = BASKET_WIDTH + "px";
  basketElement.style.height = BASKET_HEIGHT + "px";
  basketElement.style.bottom = BASKET_BOTTOM_GAP + "px";
}

// Draw the whole area smaller when the screen is too small for it, never larger.
// Only the drawing changes: the game itself always runs on 600x450.
function fitToScreen() {
  gameFrame.style.width = "100%";
  boardScale = Math.min(1, gameFrame.clientWidth / AREA_WIDTH);
  if (IS_TOUCH) {
    boardScale = Math.min(boardScale, window.innerHeight * 0.95 / AREA_HEIGHT);
  }
  gameFrame.style.width = AREA_WIDTH * boardScale + "px";
  gameFrame.style.height = AREA_HEIGHT * boardScale + "px";
  gameArea.style.transform = boardScale === 1 ? "" : "scale(" + boardScale + ")";
}

// ---------- settings ----------

// The user's saved choices, filled up with the defaults
function loadSettings() {
  let saved = {};
  if (currentUser !== null && currentUser.settings && currentUser.settings.catchStars) {
    saved = currentUser.settings.catchStars;
  }
  let merged = Object.assign({}, DEFAULT_SETTINGS, saved);
  if (!LEVELS[merged.level]) {
    merged.level = DEFAULT_SETTINGS.level;
  }
  if (!GOOD_OBJECTS[merged.good]) {
    merged.good = DEFAULT_SETTINGS.good;
  }
  if (!BAD_OBJECTS[merged.bad]) {
    merged.bad = DEFAULT_SETTINGS.bad;
  }
  if (!BACKGROUNDS[merged.background]) {
    merged.background = DEFAULT_SETTINGS.background;
  }
  if (!CONTROLS[merged.control]) {
    merged.control = DEFAULT_SETTINGS.control;
  }
  return merged;
}

// Use the current settings: level, background, texts and the look of the objects
function applySettings() {
  level = LEVELS[settings.level];
  gameArea.style.background = BACKGROUNDS[settings.background].css;
  levelNameText.textContent = level.name;
  touchArrows.classList.toggle("hidden", !IS_TOUCH || !CONTROLS[settings.control].arrows);
  instructionsText.textContent = moveInstructions() + " תפוס " +
    GOOD_OBJECTS[settings.good].emoji + " והתחמק מ-" + BAD_OBJECTS[settings.bad].emoji;
}

function moveInstructions() {
  if (!IS_TOUCH) {
    return "חצים ימינה ושמאלה להזזת הסל.";
  }
  let control = CONTROLS[settings.control];
  if (control.arrows && control.drag) {
    return "הזז את הסל בכפתורי החצים, או גרור את האצבע על הלוח.";
  }
  if (control.arrows) {
    return "הזז את הסל בכפתורי החצים.";
  }
  return "גרור את האצבע על הלוח כדי להזיז את הסל.";
}

// One button for every option - the lists above are the only source
function buildSettingsChoices() {
  buildChoices("levelChoices", LEVELS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.level = key;
  });
  buildChoices("goodChoices", GOOD_OBJECTS, function (option) {
    return option.emoji + " " + option.name;
  }, function (key) {
    draftSettings.good = key;
  });
  buildChoices("badChoices", BAD_OBJECTS, function (option) {
    return option.emoji + " " + option.name;
  }, function (key) {
    draftSettings.bad = key;
  });
  buildChoices("backgroundChoices", BACKGROUNDS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.background = key;
  });
  buildChoices("controlChoices", CONTROLS, function (option) {
    return option.name;
  }, function (key) {
    draftSettings.control = key;
  });
  document.getElementById("controlSection").classList.toggle("hidden", !IS_TOUCH);
}

function openSettings() {
  draftSettings = Object.assign({}, settings);
  markSelected(document.getElementById("levelChoices"), draftSettings.level);
  markSelected(document.getElementById("goodChoices"), draftSettings.good);
  markSelected(document.getElementById("badChoices"), draftSettings.bad);
  markSelected(document.getElementById("backgroundChoices"), draftSettings.background);
  markSelected(document.getElementById("controlChoices"), draftSettings.control);
  settingsOverlay.classList.remove("hidden");
}

function saveSettings() {
  if (draftSettings === null) {
    return;
  }
  settings = draftSettings;
  saveGameSettings(currentUser.id, "catchStars", settings);
  applySettings();
  closeSettings();
}

// Cancel: the choices in the window are dropped
function closeSettings() {
  draftSettings = null;
  settingsOverlay.classList.add("hidden");
}
