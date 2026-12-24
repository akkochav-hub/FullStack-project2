<div dir="rtl">

# starPlay
אתר משחקים ‏- פיתוח Full-Stack, פרויקט ב (JavaScript ו-DOM).

**לכניסה לאתר: [starPlay](https://akkochav-hub.github.io/FullStack-project2/)**

[English](README.md) | [הערות ורעיונות לפיתוח](IDEAS.he.md)

## מחברים
- ‏עקיבא כוכב
- ‏ישי שלמה תירם

## הרצה
לפתוח את `index.html` עם Live Server ב-VS Code, או בלחיצה כפולה על הקובץ (בכרום או באדג', בלי שרת).
אפשר גם לשחק באינטרנט, בקישור שלמעלה, גם בטלפון. לכל דרך יש משתמשים ושיאים נפרדים.

## האתר באינטרנט (GitHub Pages)
האתר מתפרסם מהענף `main`: כל push מעדכן אותו תוך כמה דקות.
פתיחה וסגירה עושה בעל המאגר, ב[עמוד ההגדרות של האתר](https://github.com/akkochav-hub/FullStack-project2/settings/pages):
- ‏**סגירה:** ליד "Your site is live at" לוחצים על שלוש הנקודות, ובוחרים **Unpublish site**.
- ‏**פתיחה:** תחת **Branch** בוחרים `main` ו-`/ (root)`, ולוחצים **Save**.
  אם האתר נסגר בעבר, הוא חוזר אחרי ה-push הבא.

סגירת האתר לא משנה את המאגר. המשתמשים והשיאים של כל מבקר נשארים בדפדפן שלו.

## עמודים
- ‏`index.html` ‏- כניסה (כולל כניסה כאורח)
- ‏`html/register.html` ‏- הרשמה
- ‏`html/apps.html` ‏- רשימת המשחקים ונתוני המשתמש
- ‏`html/catch-stars.html` ‏- תפוס כוכבים (משחק תנועה, עם חלון הגדרות: רמה, פריטים, צבע רקע, ובמסך מגע גם שליטה בסל)
- ‏`html/slide-puzzle.html` ‏- פאזל הזזה (משחק לוגיקה, עם חלון הגדרות: רמה, תמונה ומספרים)
- ‏`html/minesweeper.html` ‏- שולה מוקשים (משחק לוגיקה, עם חלון הגדרות: רמה, מוקש, דגל וצבע לוח)
- ‏`html/account.html` ‏- פרטי משתמש: שם משתמש, שם מלא, מייל וסיסמה

## נתונים
- ‏**localStorage** ‏- המפתח `users`: אובייקט של כל המשתמשים, לפי `id` קבוע.
  לכל משתמש: id, username, fullName, email, password, failedLogins, blockedUntil,
  loginCount, lastLogin, games: { catchStars: { best, plays }, slidePuzzle: { best, plays }, minesweeper: { best, plays } }.
  settings: { catchStars: { level, good, bad, background, control }, slidePuzzle: { level, picture, showNumbers }, minesweeper: { level, mine, flag, background } } - נשמר מחלון ההגדרות של כל משחק.
  ה-`id` לא מוצג למשתמשים. הוא לא משתנה ולא ניתן שוב למישהו אחר, כך שכל משתמש
  מזוהה לתמיד, גם אחרי שינוי שם המשתמש.
  המפתח `nextUserId`: ה-id של המשתמש החדש הבא.
  המפתח `guestUser`: משתמש זמני למצב אורח (id `"guest"`, נמחק ביציאה או בכניסת משתמש רגיל).
  כל הגישה לנתונים עוברת דרך פונקציות העזר ב-`js/common/storage.js`.
- ‏**עוגייה** ‏- `currentUserId`: ה-id של המשתמש המחובר, לשעה.
  בפתיחה ישירה מקובץ: במקום זה, המפתח `currentUserSession` ב-localStorage (id ושעת הסיום).

## למפתחים: ייצוא רשימת המשתמשים
פותחים את האתר, לוחצים `F12`, ומדביקים את זה בלשונית **Console**. יורד קובץ JSON עם כל המשתמשים:

```js
let users = JSON.parse(localStorage.getItem("users"));
let link = document.createElement("a");
link.href = URL.createObjectURL(new Blob([JSON.stringify(users, null, 2)]));
link.download = "starPlay-users.json";
link.click();
```

- ‏ל-Live Server ולפתיחה מקובץ יש רשימות נפרדות. מריצים במקום שרוצים לייצא ממנו.
- ‏הקובץ כולל את הסיסמאות ללא הצפנה: לא לשתף אותו, ולא לשמור אותו בתיקיית הפרויקט.

## מבנה
- ‏`css/` ‏- `main.css` (משותף) וקובץ לכל עמוד
- ‏`js/common/` ‏- קוד משותף (אחסון, חיבור, כותרת ותחתית, הגדרות משחק, רשימת משחקים)
- ‏`js/pages/` ‏- הלוגיקה של העמודים
- ‏`js/games/` ‏- הלוגיקה של המשחקים
- ‏`media/` ‏- תמונות וצלילים
- ‏`manifest.json` ‏- שם, צבעים וסמלים להתקנת האתר באינטרנט כאפליקציה (דורש אינטרנט)
- ‏`starPlay-offline/` ‏- בניית `starPlay.zip`, עותק לשליחה שעובד בלי שרת (לחיצה כפולה על `CLICK-ME.bat`, בווינדוס)

בלי ספריות ‏- HTML, CSS ו-JavaScript בלבד.

## בעיות ידועות ופתרונות מתאימים
כולן תוקנו (22.12.2026), בעקבות ההגנה על הפרויקט.
- ‏**כפתור "אחורה" אחרי יציאה** ‏- הדפדפן יכול להציג עמוד מוגן מהזיכרון שלו.
  פתרון: יציאה עם `location.replace`, ובדיקת חיבור חוזרת באירוע `pageshow`.
- ‏**סדר הגישה לאחסון** ‏- חלק מהעמודים קוראים משתמשים לפני בדיקות מקומיות פשוטות.
  פתרון: קודם לבדוק את הקלט (פורמט, אורך, התאמה), ורק אחר כך לפנות לאחסון.
- ‏**שמות** ‏- חלק מהשמות כלליים מדי (`game-motion`, `createItem`, `item`).
  פתרון: שמות שמתארים את התוכן (`catch-stars`, `createFallingObject`).
- ‏**זהות המשתמש** ‏- שם המשתמש הוא המפתח באחסון, ולכן אי אפשר לשנות אותו בבטחה.
  פתרון: `id` קבוע לכל משתמש כמפתח, ולכן אפשר לשנות את שם המשתמש (בעמוד פרטי משתמש).
- ‏**מבנה המשחק** ‏- משחק התנועה שומר את המצב שלו ב-DOM.
  פתרון: לשמור את המצב במערך, ולהפריד בין הלוגיקה של המשחק לבין הציור.
- ‏**פונקציות עזר לאחסון** ‏- העמודים מעדכנים שדות ושומרים בעצמם.
  פתרון: פונקציות עזר ב-`storage.js` (`createUser`, `recordLogin`, `recordGameResult`).

</div>
