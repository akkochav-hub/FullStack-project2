// Login page - check user and password, block after failed tries

// Arrived from the logout button: end the login, and clean the address
// so that Back to this page doesn't log out again
if (window.location.search === "?logout") {
  clearLoginCookie();
  window.history.replaceState(null, "", window.location.pathname);
}

// Already logged in - go straight to the games
if (getLoggedInUser() !== null) {
  window.location.replace("html/apps.html");
}

const WRONG_LOGIN_MESSAGE = "שם משתמש או סיסמה שגויים";

let loginForm = document.getElementById("loginForm");
let loginMessage = document.getElementById("message");

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let username = document.getElementById("username").value;
  let password = document.getElementById("password").value;

  // Local check first: an invalid username can't exist, no need to search
  if (!isValidUsername(username)) {
    showError(WRONG_LOGIN_MESSAGE);
    return;
  }

  let user = findUserByUsername(username);
  if (user === null) {
    showError(WRONG_LOGIN_MESSAGE);    // same text: don't reveal which usernames exist
    return;
  }

  let minutesLeft = blockedMinutesLeft(user);
  if (minutesLeft > 0) {
    showError("המשתמש חסום. נסה שוב בעוד " + minutesLeft + " דקות");
    return;
  }

  if (user.password !== password) {
    recordFailedLogin(user.id);
    showError(WRONG_LOGIN_MESSAGE);
    return;
  }

  recordLogin(user.id);
  setLoginCookie(user.id);
  window.location.href = "html/apps.html";
});

function showError(text) {
  loginMessage.textContent = text;
  loginMessage.className = "message-error";
}

// Guest login: create a fresh temporary guest user and enter the games page
document.getElementById("guestBtn").addEventListener("click", function () {
  createGuestUser();
  setLoginCookie(GUEST_ID);
  window.location.href = "html/apps.html";
});

// Show or hide the password
let showPasswordSwitch = document.getElementById("showPassword");
showPasswordSwitch.addEventListener("change", function () {
  let passwordInput = document.getElementById("password");
  passwordInput.type = showPasswordSwitch.checked ? "text" : "password";
});
