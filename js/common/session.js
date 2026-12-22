// The logged-in user: a cookie with the user's id, for one hour

const LOGIN_COOKIE = "currentUserId";
const LOGIN_SECONDS = 3600;

// Create the login cookie
function setLoginCookie(id) {
  document.cookie = LOGIN_COOKIE + "=" + id + "; max-age=" + LOGIN_SECONDS + "; path=/";
}

// Delete the login cookie
function clearLoginCookie() {
  document.cookie = LOGIN_COOKIE + "=; max-age=0; path=/";
}

// Return the logged-in user's id from the cookie, or null
function getLoggedInId() {
  let cookies = document.cookie.split("; ");
  for (let cookie of cookies) {
    if (cookie.startsWith(LOGIN_COOKIE + "=")) {
      return cookie.split("=")[1];
    }
  }
  return null;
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
