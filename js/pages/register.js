// Registration page - check the form and save a new user

let form = document.getElementById("registerForm");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  let fullName = document.getElementById("fullName").value;
  let username = document.getElementById("username").value;
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;
  let confirmPassword = document.getElementById("confirmPassword").value;

  let message = document.getElementById("message");

  if (!/^[a-zA-Z][a-zA-Z0-9]{2,}$/.test(username)) {
    message.textContent = "שם משתמש: לפחות 3 תווים, אותיות באנגלית וספרות, ומתחיל באות";
    message.className = "message-error";
    return;
  }

  if (userExists(username)) {
    message.textContent = "שם המשתמש כבר תפוס";
    message.className = "message-error";
    return;
  }

  if (password.length < 6) {
    message.textContent = "הסיסמה צריכה להיות לפחות 6 תווים";
    message.className = "message-error";
    return;
  }

  if (password !== confirmPassword) {
    message.textContent = "הסיסמאות לא תואמות";
    message.className = "message-error";
    return;
  }

  let user = {
    fullName: fullName,
    username: username,
    email: email,
    password: password,
    failedLogins: 0,
    blockedUntil: 0,
    loginCount: 0,
    lastLogin: "",
    bestMotion: 0,
    bestLogic: 0
  };
  saveUser(user);

  message.textContent = "נרשמת בהצלחה! מעביר לכניסה...";
  message.className = "message-success";

  setTimeout(function () {
    window.location.href = "../index.html";
  }, 2718);
});
