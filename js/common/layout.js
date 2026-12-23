// Build the shared header and footer on every page

// "../" for pages inside html/, "" for index.html
const PATH_PREFIX = /\/html\/[^/]+$/i.test(window.location.pathname) ? "../" : "";

buildHeader();
buildFooter();

// Logo and site name; for a logged-in user also a greeting and buttons
function buildHeader() {
  let header = document.getElementById("site-header");

  let brand = document.createElement("a");
  brand.className = "brand";
  brand.href = PATH_PREFIX + "html/apps.html";

  let logo = document.createElement("img");
  logo.src = PATH_PREFIX + "media/images/logo.png";
  logo.alt = "starPlay logo";

  let siteName = document.createElement("h1");
  siteName.textContent = "starPlay";

  brand.appendChild(logo);
  brand.appendChild(siteName);
  header.appendChild(brand);

  let user = getLoggedInUser();
  if (user === null || window.location.search === "?logout") {
    return;
  }

  let userBox = document.createElement("div");
  userBox.className = "user-box";

  let greeting = document.createElement("span");
  greeting.textContent = "שלום, " + user.fullName + "!";
  userBox.appendChild(greeting);

  let headerLinks = [
    { text: "משחקים", page: "html/apps.html" }
  ];
  if (!isGuest(user)) {
    headerLinks.push({ text: "פרטי משתמש", page: "html/account.html" });
  }
  for (let headerLink of headerLinks) {
    let link = document.createElement("a");
    link.textContent = headerLink.text;
    link.href = PATH_PREFIX + headerLink.page;
    userBox.appendChild(link);
  }

  let logoutButton = document.createElement("button");
  logoutButton.textContent = "יציאה";
  logoutButton.addEventListener("click", logout);
  userBox.appendChild(logoutButton);

  header.appendChild(userBox);
}

// replace() instead of href: the page we leave is not kept in the history,
// so the Back button can't return to it.
// The login page ends the login ("?logout"), so a user who chooses to stay
// in the middle of a game stays logged in.
function logout() {
  window.location.replace(PATH_PREFIX + "index.html?logout");
}

function buildFooter() {
  let footer = document.getElementById("site-footer");
  let copyright = document.createElement("p");
  copyright.textContent = "© 2026 starPlay - עקיבא כוכב וישי שלמה תירם";
  footer.appendChild(copyright);
}
