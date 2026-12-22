# starPlay
A games website - Full-Stack Web Development, project 2 (JavaScript + DOM).

[עברית](README.he.md)

## Authors
- Akiva Kochav
- Ishay Shlomo Tiram

## How to run
Open `index.html` with Live Server in VS Code.

## Pages
- `index.html` - login
- `html/register.html` - registration
- `html/apps.html` - games list and user stats
- `html/game-motion.html` - motion game
- `html/game-logic.html` - logic game
- `html/account.html` - account details: edit or delete the user

## Data
- **localStorage** - key `users`: an object of all users, by username.
  Each user: fullName, username, email, password, failedLogins, blockedUntil,
  loginCount, lastLogin, bestMotion, bestLogic, playsMotion, playsLogic.
- **cookie** - `currentUser`: the logged-in username, with an expiry time.

## Structure
- `css/` - `main.css` (shared) + one file per page
- `js/common/` - shared code (storage, session, layout)
- `js/pages/` - page logic
- `js/games/` - game logic
- `media/` - images and sounds

No libraries - plain HTML, CSS and JavaScript only.

## Known issues and solutions
- **Back button after logout** - the browser can show a protected page from its cache.
  Solution: log out with `location.replace`, and check the login again on `pageshow`.
- **Storage access order** - some pages read users before cheap local checks.
  Solution: validate input first (format, length, match), then access storage.
- **Naming** - some names are too general (`game-motion`, `createItem`, `item`).
  Solution: descriptive names (`catch-stars`, `createFallingObject`).
- **User identity** - the username is the storage key, so it can't change safely.
  Solution: a permanent `id` for each user as the key; no rename or delete.
- **Game structure** - the motion game keeps its state in the DOM.
  Solution: keep the state in an array, and separate the game logic from drawing.
- **Storage helpers** - pages update user fields and save by themselves.
  Solution: helper functions in `storage.js` (`createUser`, `recordLogin`, `recordGameResult`).
