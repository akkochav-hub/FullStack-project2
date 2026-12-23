// Users in localStorage - every read and write of user data goes through here
//
// key "users":      an object of all users, by id: { "1": {...}, "2": {...} }
// key "nextUserId": the id the next new user will get
// key "guestUser":  temporary user object for guest mode (id "guest", same shape, deleted on logout or regular login)
//
// Each user:
//   id (permanent), username (unique, can change), fullName, email, password,
//   failedLogins, blockedUntil, loginCount, lastLogin,
//   games: { <gameKey>: { best, plays }, ... } - built from playable games in games-list.js,
//   settings: { catchStars: { level, good, bad, background, control }, slidePuzzle: { level, picture, showNumbers }, minesweeper: { level, mine, flag, background } } - only after the user saves game settings

const MIN_PASSWORD_LENGTH = 6;
const MAX_FAILED_LOGINS = 3;
const BLOCK_MINUTES = 5;
const GUEST_ID = "guest";
const GUEST_STORAGE_KEY = "guestUser";

function isGuest(user) {
  return user !== null && user.id === GUEST_ID;
}

// Build an empty stats object ({ best: 0, plays: 0 }) for every playable game
function emptyGames() {
  let games = {};
  for (let game of getPlayableGames()) {
    games[game.key] = { best: 0, plays: 0 };
  }
  return games;
}

// ---------- low level: the whole users object ----------

// Return the object of all users, by id (empty if none)
function loadUsers() {
  let saved = localStorage.getItem("users");
  if (saved === null) {
    return {};
  }
  return ensureUserGames(upgradeOldData(JSON.parse(saved)));
}

// Save the object of all users
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Data from the first version was keyed by username, with fields like
// bestMotion. Move it once to the new form, keeping all scores.
function upgradeOldData(users) {
  let list = Object.values(users);
  let isOld = list.length > 0 && list[0].id === undefined;
  if (!isOld) {
    return users;
  }

  let upgraded = {};
  for (let old of list) {
    let id = takeNextUserId();
    upgraded[id] = {
      id: id,
      username: old.username,
      fullName: old.fullName,
      email: old.email,
      password: old.password,
      failedLogins: old.failedLogins || 0,
      blockedUntil: old.blockedUntil || 0,
      loginCount: old.loginCount || 0,
      lastLogin: old.lastLogin || "",
      games: {
        catchStars: { best: old.bestMotion || 0, plays: old.playsMotion || 0 },
        slidePuzzle: { best: old.bestLogic || 0, plays: old.playsLogic || 0 }
      }
    };
  }
  saveUsers(upgraded);
  return upgraded;
}

// Add missing playable games ({ best: 0, plays: 0 }) to existing users without touching saved data
function ensureUserGames(users) {
  let playableGames = getPlayableGames();
  let changed = false;

  for (let user of Object.values(users)) {
    if (user.games === undefined) {
      user.games = {};
      changed = true;
    }
    for (let game of playableGames) {
      if (user.games[game.key] === undefined) {
        user.games[game.key] = { best: 0, plays: 0 };
        changed = true;
      }
    }
  }

  if (changed) {
    saveUsers(users);
  }
  return users;
}

// Return a new id and move the counter forward
function takeNextUserId() {
  let next = Number(localStorage.getItem("nextUserId")) || 1;
  localStorage.setItem("nextUserId", next + 1);
  return String(next);
}

// ---------- guest user (separate key, never stored inside users) ----------

// Create and save a fresh temporary guest user, resetting any previous guest data
function createGuestUser() {
  let guest = {
    id: GUEST_ID,
    username: GUEST_ID,
    fullName: "אורח",
    email: "",
    password: "",
    failedLogins: 0,
    blockedUntil: 0,
    loginCount: 0,
    lastLogin: "",
    games: emptyGames()
  };
  localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
  return guest;
}

// Return the temporary guest user, or null if none
function loadGuestUser() {
  let saved = localStorage.getItem(GUEST_STORAGE_KEY);
  if (saved === null) {
    return null;
  }
  let guest = JSON.parse(saved);
  let changed = false;
  if (guest.games === undefined) {
    guest.games = {};
    changed = true;
  }
  for (let game of getPlayableGames()) {
    if (guest.games[game.key] === undefined) {
      guest.games[game.key] = { best: 0, plays: 0 };
      changed = true;
    }
  }
  if (changed) {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
  }
  return guest;
}

// Delete the temporary guest data
function clearGuestUser() {
  localStorage.removeItem(GUEST_STORAGE_KEY);
}

// ---------- reading ----------

// Return one user by id, or null
function getUserById(id) {
  if (id === GUEST_ID) {
    return loadGuestUser();
  }
  let user = loadUsers()[id];
  if (user === undefined) {
    return null;
  }
  return user;
}

// Return one user by username, or null
function findUserByUsername(username) {
  let list = Object.values(loadUsers());
  let found = list.find(function (user) {
    return user.username === username;
  });
  if (found === undefined) {
    return null;
  }
  return found;
}

// Return all users as an array (for the high-score table)
function getUsersList() {
  return Object.values(loadUsers());
}

// ---------- rules that need no storage ----------

// Starts with a letter, at least 3 characters, English letters and digits only
function isValidUsername(username) {
  return /^[a-zA-Z][a-zA-Z0-9]{2,}$/.test(username);
}

function isLongEnoughPassword(password) {
  return password.length >= MIN_PASSWORD_LENGTH;
}

// Minutes until the block ends (0 = not blocked)
function blockedMinutesLeft(user) {
  let msLeft = user.blockedUntil - Date.now();
  if (msLeft <= 0) {
    return 0;
  }
  return Math.ceil(msLeft / 60000);
}

// ---------- actions: each one loads, changes one user and saves ----------

// Load the users, let change(user) update one user, save. Returns the user.
function updateUser(id, change) {
  if (id === GUEST_ID) {
    let guest = loadGuestUser();
    if (guest === null) {
      return null;
    }
    change(guest);
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
    return guest;
  }
  let users = loadUsers();
  let user = users[id];
  change(user);
  saveUsers(users);
  return user;
}

// Create and save a new user. Returns the new user.
function createUser(fullName, username, email, password) {
  let users = loadUsers();
  let id = takeNextUserId();
  users[id] = {
    id: id,
    username: username,
    fullName: fullName,
    email: email,
    password: password,
    failedLogins: 0,
    blockedUntil: 0,
    loginCount: 0,
    lastLogin: "",
    games: emptyGames()
  };
  saveUsers(users);
  return users[id];
}

// A successful login: reset failures, count it, keep the time
function recordLogin(id) {
  return updateUser(id, function (user) {
    user.failedLogins = 0;
    user.loginCount++;
    user.lastLogin = new Date().toLocaleString("he-IL");
  });
}

// A wrong password: count it, and block after too many in a row
function recordFailedLogin(id) {
  return updateUser(id, function (user) {
    user.failedLogins++;
    if (user.failedLogins >= MAX_FAILED_LOGINS) {
      user.blockedUntil = Date.now() + BLOCK_MINUTES * 60000;
      user.failedLogins = 0;
    }
  });
}

// End of a game: count it, keep a new best. Returns true for a new best.
function recordGameResult(id, gameKey, score) {
  let isNewBest = false;
  updateUser(id, function (user) {
    let game = user.games[gameKey];
    game.plays++;
    if (score > game.best) {
      game.best = score;
      isNewBest = true;
    }
  });
  return isNewBest;
}

// Change username, name, email and (if given) password. The id never changes,
// so scores and settings stay with the user.
function updateDetails(id, username, fullName, email, newPassword) {
  return updateUser(id, function (user) {
    user.username = username;
    user.fullName = fullName;
    user.email = email;
    if (newPassword !== "") {
      user.password = newPassword;
    }
  });
}

// Keep a user's settings for one game (the game decides what is inside)
function saveGameSettings(id, gameKey, gameSettings) {
  return updateUser(id, function (user) {
    if (user.settings === undefined) {
      user.settings = {};
    }
    user.settings[gameKey] = gameSettings;
  });
}
