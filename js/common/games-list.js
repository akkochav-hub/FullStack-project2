// Single list of all games on the site (used by storage.js and apps.js)
// page = null means "still in development" (disabled card, not in storage or high-score table yet)
// iconImage (optional) = a picture from media/images/, shown on the card instead of the icon

const GAMES = [
  { key: "catchStars",  title: "תפוס כוכבים", icon: "⭐", info: "משחק תנועה - תפוס כוכבים והתחמק ממטאורים", page: "catch-stars.html" },
  { key: "slidePuzzle", title: "פאזל הזזה",   icon: "🧩", info: "משחק לוגיקה - הרכב מחדש את תמונת השמיים", page: "slide-puzzle.html" },
  { key: "minesweeper", title: "שולה מוקשים", icon: "💣", info: "גלה את כל המשבצות בלי לפגוע במוקש", page: "minesweeper.html" },
  { key: null,          title: "זיכרון קלפים", icon: "🃏", info: "מצא את כל הזוגות", page: null },
  { key: null,          title: "איקס עיגול",   icon: "❌", info: "שלושה בשורה נגד המחשב", page: null },
  { key: null,          title: "חידון כוכבים", icon: "🔭", info: "טריוויה על החלל והכוכבים", page: null },
  { key: null,          title: "נחש",          icon: "🐍", info: "אכול, גדל ואל תיתקע בקיר או בעצמך", page: null },
  { key: null,          title: "תפוס את החייזר", icon: "👽", info: "חייזרים קופצים מהחורים - לחץ עליהם מהר", page: null },
  { key: null,          title: "סיימון",       icon: "🎵", info: "חזור על רצף צבעים וצלילים שמתארך", page: null },
  { key: null,          title: "2048",         icon: "🔢", iconImage: "icon-2048.svg", info: "החלק מספרים וחבר זהים", page: null },
  { key: null,          title: "שובר לבנים",   icon: "🧱", info: "שבור את כל הלבנים", page: null },
  { key: null,          title: "ניחוש מילה",   icon: "✏️", iconImage: "icon-letters.svg", info: "נחש מילה בעברית לפי רמזי צבע", page: null },
  { key: null,          title: "ארבע בשורה",   icon: "🔴", info: "נגד המחשב או נגד חבר באותו מכשיר", page: null },
  { key: null,          title: "חללית ואסטרואידים", icon: "🚀", info: "התחמק מאסטרואידים ופוצץ אותם", page: null }
];

// Return playable games (those that have a page)
function getPlayableGames() {
  return GAMES.filter(function (game) {
    return game.page !== null;
  });
}
