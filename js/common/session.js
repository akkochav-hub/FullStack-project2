// Save and read the logged-in user (cookie)

// Create the login cookie with an expiry time
function setLoginCookie(username) {
  document.cookie = "currentUser=" + username + "; max-age=3600; path=/";
}

// Return the logged-in username, or null if none
function getLoginUser() {
  let cookies = document.cookie.split("; ");
  for (let c of cookies) {
    if (c.startsWith("currentUser=")) {
      return c.split("=")[1];
    }
  }
  return null;
}

// Delete the login cookie (logout)
function clearLoginCookie() {
  document.cookie = "currentUser=; max-age=0; path=/";
}

// Go to the login page if no user is logged in
function requireLogin() {
  if (getLoginUser() === null) {
    window.location.href = "../index.html";
  }
}
