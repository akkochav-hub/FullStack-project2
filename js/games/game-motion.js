// Motion game - catch stars, avoid meteors

requireLogin();
let user = getUser(getLoginUser());

let gameArea = document.getElementById("gameArea");
let basket = document.getElementById("basket");
let scoreText = document.getElementById("score");
let livesText = document.getElementById("lives");
let bestText = document.getElementById("best");
let message = document.getElementById("message");
let startBtn = document.getElementById("startBtn");
let levelSelect = document.getElementById("level");

bestText.textContent = user.bestMotion;

let score = 0;
let lives = 3;
let basketX = 260;      // basket position from the left (px)
let moveTimer = null;
let spawnTimer = null;
let speed = 3;            // pixels per step
let spawnEvery = 1000;    // ms between new items
let meteorChance = 0.2;   // share of meteors
let paused = false;
let pauseBtn = document.getElementById("pauseBtn");
let stopBtn = document.getElementById("stopBtn");

// Move the basket with the arrow keys
document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft" && basketX > 0) {
    basketX = basketX - 20;
  }
  if (event.key === "ArrowRight" && basketX < 520) {
    basketX = basketX + 20;
  }
  basket.style.left = basketX + "px";
});

// Start a new game with the chosen level
startBtn.addEventListener("click", function () {
  let level = levelSelect.value;

  speed = 3;
  spawnEvery = 1000;
  meteorChance = 0.2;
  if (level === "medium") {
    speed = 5;
    spawnEvery = 800;
    meteorChance = 0.3;
  }
  if (level === "hard") {
    speed = 7;
    spawnEvery = 600;
    meteorChance = 0.4;
  }

  score = 0;
  lives = 3;
  scoreText.textContent = score;
  livesText.textContent = lives;
  message.textContent = "";
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  stopBtn.disabled = false;
  paused = false;
  pauseBtn.textContent = "השהה";
  startTimers();
});

// Create a falling star or meteor at a random place
function createItem(meteorChance) {
  let item = document.createElement("div");
  if (Math.random() < meteorChance) {
    item.className = "meteor";
    item.textContent = "☄️";
  } else {
    item.className = "star";
    item.textContent = "⭐";
  }
  item.style.left = Math.floor(Math.random() * 570) + "px";
  item.style.top = "0px";
  gameArea.appendChild(item);
}

// Move all items down, check hits, remove items that left the area
function moveItems(speed) {
  let items = gameArea.querySelectorAll(".star, .meteor");
  for (let item of items) {
    let top = parseInt(item.style.top) + speed;
    item.style.top = top + "px";
    let left = parseInt(item.style.left);

    let hitBasket = top + 30 >= 420 && top <= 440 &&
                    left + 30 > basketX && left < basketX + 80;

    if (hitBasket) {
      if (item.className === "star") {
        score++;
        scoreText.textContent = score;
      } else {
        lives--;
        livesText.textContent = lives;
      }
      item.remove();
      if (lives <= 0) {
        endGame();
        return;
      }
    } else if (top > 450) {
      item.remove();
    }
  }
}

// Stop the game, save a new best score
function endGame() {
  clearInterval(moveTimer);
  clearInterval(spawnTimer);

  let items = gameArea.querySelectorAll(".star, .meteor");
  for (let item of items) {
    item.remove();
  }

  startBtn.disabled = false;
  pauseBtn.disabled = true;
  stopBtn.disabled = true;
  message.textContent = "המשחק נגמר! ניקוד: " + score;

  let freshUser = getUser(user.username);
  freshUser.playsMotion = (freshUser.playsMotion || 0) + 1;
  if (score > freshUser.bestMotion) {
    freshUser.bestMotion = score;
    bestText.textContent = score;
    message.textContent = "שיא חדש! ניקוד: " + score;
  }
  saveUser(freshUser);
}

// Start the timers that create and move the items
function startTimers() {
  spawnTimer = setInterval(function () {
    createItem(meteorChance);
  }, spawnEvery);
  moveTimer = setInterval(function () {
    moveItems(speed);
  }, 30);
}

// Pause or continue the game
pauseBtn.addEventListener("click", function () {
  if (paused === false) {
    clearInterval(spawnTimer);
    clearInterval(moveTimer);
    paused = true;
    pauseBtn.textContent = "המשך";
  } else {
    startTimers();
    paused = false;
    pauseBtn.textContent = "השהה";
  }
});

// Stop the game now (a new best score is still saved)
stopBtn.addEventListener("click", function () {
  endGame();
});
