// Login page - check user and password, block after failed tries

let form = document.getElementById("loginForm");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  let username = document.getElementById("username").value;
  let password = document.getElementById("password").value;
  let message = document.getElementById("message");

  let user = getUser(username);
  if (user === null) {
    message.textContent = "שם משתמש או סיסמה שגויים";
    message.className = "message-error";
    return;
  }

  if (user.blockedUntil > Date.now()) {
    let minutesLeft = Math.ceil((user.blockedUntil - Date.now()) / 60000);
    message.textContent = "המשתמש חסום. נסה שוב בעוד " + minutesLeft + " דקות";
    message.className = "message-error";
    return;
  }

  if (user.password !== password) {
    user.failedLogins++;
    if (user.failedLogins >= 3) {
      user.blockedUntil = Date.now() + 5 * 60000;
      user.failedLogins = 0;
    }
    saveUser(user);
    message.textContent = "שם משתמש או סיסמה שגויים";
    message.className = "message-error";
    return;
  }

  user.failedLogins = 0;
  user.loginCount++;
  user.lastLogin = new Date().toLocaleString("he-IL");
  saveUser(user);

  setLoginCookie(user.username);
  window.location.href = "html/apps.html";
});

// Show or hide the password
let showPassword = document.getElementById("showPassword");
showPassword.addEventListener("change", function () {
  let passwordInput = document.getElementById("password");
  if (showPassword.checked) {
    passwordInput.type = "text";
  } else {
    passwordInput.type = "password";
  }
});
