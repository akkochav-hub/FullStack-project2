// The logged-in user: a cookie with the user's id, for one hour.
// When the site is opened directly from a file (no server), the browser
// doesn't keep cookies - so the same login is kept in localStorage instead.

const LOGIN_COOKIE = "currentUserId";
const LOGIN_STORAGE_KEY = "currentUserSession";
const LOGIN_SECONDS = 3600;
const OPENED_AS_FILE = window.location.protocol === "file:";

// Create the login cookie
function setLoginCookie(id) {
  if (id !== GUEST_ID) {
    clearGuestUser();
  }
  if (OPENED_AS_FILE) {
    setLoginInStorage(id);
    return;
  }
  document.cookie = LOGIN_COOKIE + "=" + id + "; max-age=" + LOGIN_SECONDS + "; path=/";
}

// Delete the login cookie and any temporary guest data
function clearLoginCookie() {
  clearGuestUser();
  if (OPENED_AS_FILE) {
    localStorage.removeItem(LOGIN_STORAGE_KEY);
    return;
  }
  document.cookie = LOGIN_COOKIE + "=; max-age=0; path=/";
}

// Return the logged-in user's id from the cookie, or null
function getLoggedInId() {
  if (OPENED_AS_FILE) {
    return getLoginFromStorage();
  }
  let cookies = document.cookie.split("; ");
  for (let cookie of cookies) {
    if (cookie.startsWith(LOGIN_COOKIE + "=")) {
      return cookie.split("=")[1];
    }
  }
  return null;
}

// Without a server: save the id with the time the login ends
function setLoginInStorage(id) {
  let login = { id: id, expiresAt: Date.now() + LOGIN_SECONDS * 1000 };
  localStorage.setItem(LOGIN_STORAGE_KEY, JSON.stringify(login));
}

// Without a server: return the saved id, or null if there is none or the hour is over
function getLoginFromStorage() {
  let login = JSON.parse(localStorage.getItem(LOGIN_STORAGE_KEY));
  if (login === null || Date.now() >= login.expiresAt) {
    localStorage.removeItem(LOGIN_STORAGE_KEY);
    return null;
  }
  return login.id;
}

// Return the logged-in user, or null (also if the cookie points to no user)
function getLoggedInUser() {
  let id = getLoggedInId();
  if (id === null) {
    return null;
  }
  return getUserById(id);
}

// Protected pages (inside html/): go to the login page if nobody is logged in.
// "pageshow" also runs when the page comes back with the Back button,
// so a page from the browser's cache is checked again after logout.
// Returns the logged-in user (null while leaving the page).
function requireLogin() {
  let user = getLoggedInUser();
  if (user === null) {
    window.location.replace("../index.html");
  }
  window.addEventListener("pageshow", function (event) {
    if (event.persisted && getLoggedInUser() === null) {
      window.location.replace("../index.html");
    }
  });
  return user;
}
