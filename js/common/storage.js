// Save and load users in localStorage

// Return all users as one object (empty if none)
function getAllUsers() {
  let saved = localStorage.getItem("users");
  if (saved === null) {
    return {};
  }
  return JSON.parse(saved);
}

// Return one user by username, or null if not found
function getUser(username) {
  let users = getAllUsers();
  let user = users[username];
  if (user === undefined) {
    return null;
  }
  return user;
}

// Return true if this username exists, false if not
function userExists(username) {
  return getUser(username) !== null;
}

// Save a user (new or updated)
function saveUser(user) {
  let users = getAllUsers();
  users[user.username] = user;
  localStorage.setItem("users", JSON.stringify(users));
}

// Delete a user by username
function deleteUser(username) {
  let users = getAllUsers();
  delete users[username];
  localStorage.setItem("users", JSON.stringify(users));
}
