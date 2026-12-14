# starPlay
A games website - Full-Stack Web Development, project 2 (JavaScript + DOM).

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
