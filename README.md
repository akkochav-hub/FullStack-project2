# starPlay
A games website - Full-Stack Web Development, project 2 (JavaScript + DOM).

[עברית](README.he.md) | [Notes and ideas (Hebrew)](IDEAS.he.md)

## Authors
- Akiva Kochav
- Ishay Shlomo Tiram

## How to run
Open `index.html` with Live Server in VS Code, or double-click it (Chrome / Edge, no server needed).
Each way keeps its own users and scores.

## Pages
- `index.html` - login (and guest mode)
- `html/register.html` - registration
- `html/apps.html` - games list and user stats
- `html/catch-stars.html` - Catch Stars (motion game, with a settings window: level, objects and board background)
- `html/slide-puzzle.html` - Slide Puzzle (logic game, with a settings window: level, picture and numbers)
- `html/minesweeper.html` - Minesweeper (logic game, with a settings window: level, mine, flag and board color)
- `html/account.html` - account details: name, email and password

## Data
- **localStorage** - key `users`: an object of all users, by a permanent `id`.
  Each user: id, username, fullName, email, password, failedLogins, blockedUntil,
  loginCount, lastLogin, games: { catchStars: { best, plays }, slidePuzzle: { best, plays }, minesweeper: { best, plays } }.
  settings: { catchStars: { level, good, bad, background }, slidePuzzle: { level, picture, showNumbers }, minesweeper: { level, mine, flag, background } } - saved from each game's settings window.
  Key `nextUserId`: the id for the next new user.
  Key `guestUser`: temporary user object for guest mode (id `"guest"`, deleted on logout or regular login).
  All access goes through the helper functions in `js/common/storage.js`.
- **cookie** - `currentUserId`: the logged-in user's id, for one hour.
  Opened directly from a file: key `currentUserSession` in localStorage instead (id and end time).

## Structure
- `css/` - `main.css` (shared) + one file per page
- `js/common/` - shared code (storage, session, layout, game-settings, games-list)
- `js/pages/` - page logic
- `js/games/` - game logic
- `media/` - images and sounds
- `starPlay-offline/` - builds `starPlay.zip`, a copy to send that runs without a server (double-click `CLICK-ME.bat`, Windows)

No libraries - plain HTML, CSS and JavaScript only.

## Known issues and solutions
All fixed (22.12.2026), after the project review.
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
