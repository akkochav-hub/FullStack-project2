// Account page - edit username, name, email and password

let currentUser = requireLogin();
if (isGuest(currentUser)) {
  window.location.replace("apps.html");
  currentUser = null;
}

let accountForm = document.getElementById("accountForm");
let accountMessage = document.getElementById("message");

if (currentUser !== null) {
  document.getElementById("username").value = currentUser.username;
  document.getElementById("fullName").value = currentUser.fullName;
  document.getElementById("email").value = currentUser.email;
}

accountForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let username = document.getElementById("username").value;
  let fullName = document.getElementById("fullName").value;
  let email = document.getElementById("email").value;
  let newPassword = document.getElementById("newPassword").value;
  let confirmPassword = document.getElementById("confirmPassword").value;
  let currentPassword = document.getElementById("currentPassword").value;

  if (currentPassword !== currentUser.password) {
    showMessage("הסיסמה הנוכחית שגויה", false);
    return;
  }

  // A new password is optional - check it only if one was typed
  if (newPassword !== "") {
    if (!isLongEnoughPassword(newPassword)) {
      showMessage("הסיסמה צריכה להיות לפחות " + MIN_PASSWORD_LENGTH + " תווים", false);
      return;
    }
    if (newPassword !== confirmPassword) {
      showMessage("הסיסמאות לא תואמות", false);
      return;
    }
  }

  // A new username must be valid and free (storage check last)
  if (username !== currentUser.username) {
    if (!isValidUsername(username)) {
      showMessage("שם משתמש: לפחות 3 תווים, אותיות באנגלית וספרות, ומתחיל באות", false);
      return;
    }
    if (findUserByUsername(username) !== null) {
      showMessage("שם המשתמש כבר תפוס", false);
      return;
    }
  }

  currentUser = updateDetails(currentUser.id, username, fullName, email, newPassword);
  showMessage("הפרטים נשמרו", true);
});

function showMessage(text, isSuccess) {
  accountMessage.textContent = text;
  accountMessage.className = isSuccess ? "message-success" : "message-error";
}

// Show or hide each password field independently
for (let toggle of document.querySelectorAll(".password-toggle")) {
  toggle.addEventListener("change", function () {
    let input = document.getElementById(toggle.dataset.target);
    input.type = toggle.checked ? "text" : "password";
  });
}
