// Build the shared header and footer on every page

// "../" for pages inside html/, "" for index.html
let prefix = "";
if (window.location.pathname.includes("html/")) {
  prefix = "../";
}

// Header: logo and site name (link to the games page)
let header = document.getElementById("site-header");

let brand = document.createElement("a");
brand.className = "brand";
brand.href = prefix + "html/apps.html";

let logo = document.createElement("img");
logo.src = prefix + "media/images/logo.png";
logo.alt = "starPlay logo";

let title = document.createElement("h1");
title.textContent = "starPlay";

brand.appendChild(logo);
brand.appendChild(title);
header.appendChild(brand);

// Header: greeting and logout button (only when logged in)
let username = getLoginUser();
if (username !== null) {
  let userBox = document.createElement("div");
  userBox.className = "user-box";

  let name = document.createElement("span");
  name.textContent = "שלום, " + getUser(username).fullName + "!";
  userBox.appendChild(name);

  // Header: links next to the logout button
  let links = [
    { text: "משחקים", page: "html/apps.html" },
    { text: "פרטי משתמש", page: "html/account.html" }
  ];
  for (let item of links) {
    let link = document.createElement("a");
    link.textContent = item.text;
    link.href = prefix + item.page;
    userBox.appendChild(link);
  }

  let logoutBtn = document.createElement("button");
  logoutBtn.textContent = "יציאה";
  logoutBtn.addEventListener("click", function () {
    clearLoginCookie();
    window.location.href = prefix + "index.html";
  });

  userBox.appendChild(logoutBtn);
  header.appendChild(userBox);
}

// Footer
let footer = document.getElementById("site-footer");

let copy = document.createElement("p");
copy.textContent = "© 2026 starPlay - עקיבא כוכב וישי שלמה תירם";

footer.appendChild(copy);
