// Registration page - check the form and save a new user

let registerForm = document.getElementById("registerForm");
let registerMessage = document.getElementById("message");

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let fullName = document.getElementById("fullName").value;
  let username = document.getElementById("username").value;
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;
  let confirmPassword = document.getElementById("confirmPassword").value;

  // Local checks first - they need no storage
  if (!isValidUsername(username)) {
    showError("שם משתמש: לפחות 3 תווים, אותיות באנגלית וספרות, ומתחיל באות");
    return;
  }
  if (!isLongEnoughPassword(password)) {
    showError("הסיסמה צריכה להיות לפחות " + MIN_PASSWORD_LENGTH + " תווים");
    return;
  }
  if (password !== confirmPassword) {
    showError("הסיסמאות לא תואמות");
    return;
  }

  // Storage check last
  if (findUserByUsername(username) !== null) {
    showError("שם המשתמש כבר תפוס");
    return;
  }

  createUser(fullName, username, email, password);

  // If a guest opened registration directly, clear the guest session before going to login
  if (isGuest(getLoggedInUser())) {
    clearLoginCookie();
  }

  registerMessage.textContent = "נרשמת בהצלחה! מעביר לכניסה...";
  registerMessage.className = "message-success";
  setTimeout(function () {
    window.location.href = "../index.html";
  }, 2000);
});

function showError(text) {
  registerMessage.textContent = text;
  registerMessage.className = "message-error";
}

// Show or hide both passwords
let showPasswordSwitch = document.getElementById("showPassword");
showPasswordSwitch.addEventListener("change", function () {
  let type = showPasswordSwitch.checked ? "text" : "password";
  document.getElementById("password").type = type;
  document.getElementById("confirmPassword").type = type;
});
