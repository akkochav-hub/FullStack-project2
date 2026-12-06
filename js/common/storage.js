// Save and load users in localStorage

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
