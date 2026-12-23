// Single list of all games on the site (used by storage.js and apps.js)
// page = null means "still in development" (disabled card, not in storage or high-score table yet)

const GAMES = [
  { key: "catchStars",  title: "תפוס כוכבים", icon: "⭐", info: "משחק תנועה - תפוס כוכבים והתחמק ממטאורים", page: "catch-stars.html" },
  { key: "slidePuzzle", title: "פאזל הזזה",   icon: "🧩", info: "משחק לוגיקה - הרכב מחדש את תמונת השמיים", page: "slide-puzzle.html" },
  { key: "minesweeper", title: "שולה מוקשים", icon: "💣", info: "גלה את כל המשבצות בלי לפגוע במוקש", page: "minesweeper.html" },
  { key: null,          title: "זיכרון קלפים", icon: "🃏", info: "מצא את כל הזוגות", page: null },
  { key: null,          title: "איקס עיגול",   icon: "❌", info: "שלושה בשורה נגד המחשב", page: null },
  { key: null,          title: "חידון כוכבים", icon: "🔭", info: "שאלות על החלל והכוכבים", page: null }
];

// Return playable games (those that have a page)
function getPlayableGames() {
  return GAMES.filter(function (game) {
    return game.page !== null;
  });
}
