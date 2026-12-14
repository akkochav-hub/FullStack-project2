// Account page - edit the user's details, or delete the user

requireLogin();
let user = getUser(getLoginUser());

// Fill the edit form with the current details
document.getElementById("username").value = user.username;
document.getElementById("fullName").value = user.fullName;
document.getElementById("email").value = user.email;

let editForm = document.getElementById("editForm");

editForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let fullName = document.getElementById("fullName").value;
  let email = document.getElementById("email").value;
  let newPassword = document.getElementById("newPassword").value;
  let confirmPassword = document.getElementById("confirmPassword").value;
  let currentPassword = document.getElementById("currentPassword").value;
  let message = document.getElementById("editMessage");

  if (currentPassword !== user.password) {
    message.textContent = "הסיסמה הנוכחית שגויה";
    message.className = "message-error";
    return;
  }

  // Username changed - check it like in registration
  let newUsername = document.getElementById("username").value;
  if (newUsername !== user.username) {
    if (!/^[a-zA-Z][a-zA-Z0-9]{2,}$/.test(newUsername)) {
      message.textContent = "שם משתמש: לפחות 3 תווים, אותיות באנגלית וספרות, ומתחיל באות";
      message.className = "message-error";
      return;
    }
    if (userExists(newUsername)) {
      message.textContent = "שם המשתמש כבר תפוס";
      message.className = "message-error";
      return;
    }
  }

  // New password is optional - check it only if one was typed
  if (newPassword !== "") {
    if (newPassword.length < 6) {
      message.textContent = "הסיסמה צריכה להיות לפחות 6 תווים";
      message.className = "message-error";
      return;
    }
    if (newPassword !== confirmPassword) {
      message.textContent = "הסיסמאות לא תואמות";
      message.className = "message-error";
      return;
    }
    user.password = newPassword;
  }

  user.fullName = fullName;
  user.email = email;

  // Move the user to the new username, and update the login cookie
  if (newUsername !== user.username) {
    deleteUser(user.username);
    user.username = newUsername;
    setLoginCookie(user.username);
  }
  saveUser(user);

  message.textContent = "הפרטים נשמרו";
  message.className = "message-success";
});

let deleteForm = document.getElementById("deleteForm");

deleteForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let password = document.getElementById("deletePassword").value;
  let message = document.getElementById("deleteMessage");

  if (password !== user.password) {
    message.textContent = "הסיסמה שגויה";
    message.className = "message-error";
    return;
  }

  deleteUser(user.username);
  clearLoginCookie();

  message.textContent = "החשבון נמחק. מעביר לכניסה...";
  message.className = "message-success";

  setTimeout(function () {
    window.location.href = "../index.html";
  }, 2000);
});
