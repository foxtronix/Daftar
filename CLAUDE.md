# Daftar (دفتر) — notes for Claude Code

Daftar is a free study planner for college students: weekly timetable, tasks and exams, grades, attendance, study plans, phone-calendar reminders. It is built by Fox and hosted on GitHub Pages for friends to test. Current version: **0.6.0** (see `APP_VERSION` in `index.html`).

Mascot: an orange mechanic cat with teal goggles inside a teal gear. Name: Daftar = "notebook" in Arabic.

## Rules from Fox (always follow)

- **Generic, not personal.** Any student at any college can use it. Never hard-code Fox's college, courses or teachers. Demo data stays generic (MATH 101, Dr. Sara…).
- **No accounts, no server, no AI service needed by users.** Everything runs in the browser. Data stays on the device (`localStorage`, key `daftar.v1`). Optional accounts only in the final stage.
- **Both languages, always.** Every new string goes in `T.en` AND `T.ar`. Arabic switches the page to right-to-left: use `margin-inline-*` / `inset-inline-*`, never left/right. Wrap numbers like `8 / 10` in `<bdi dir="ltr">`.
- **Dark mode first**; light mode must also work.
- **One main (teal) button per screen.** Red only for warnings, amber for "soon", teal for normal/action.
- Fox's English is intermediate: explain changes in short, plain sentences and lists. Ask before big changes; small fixes just do.
- Wording: say "task" (not event) and "subject" (not course) in the UI. No em dashes as connectors in UI text.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: CSS, English/Arabic text, logic and UI in one file |
| `sw.js` | Service worker: network-first for the page, cache-first for everything else |
| `manifest.webmanifest` | Install-as-app info |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons (logo on a square dark background) |
| `README.md` | Upload and release steps for humans |

## Releasing an update

1. Raise `APP_VERSION` near the top of the script. Open copies then show "A new version of Daftar is available → Refresh".
2. If the shell files in `sw.js` change, bump `CACHE` in `sw.js`. Only delete caches that start with `daftar-`: other apps share the same github.io address.
3. `FEEDBACK_URL` points to Fox's WhatsApp (wa.me link, message prefilled with the version). Do not change it unless Fox asks.

## How the code is organised (index.html)

- **Saved state `S`:** `settings` (lang, theme, weekStart, days[], h24, college, semester{name,start,end}, grid{start,end,len} in minutes, redHours, amberDays, passMark, target, absLimit, studyTime, notif{…}), `courses[]` (id, code, name, teacher, room, color, credits, absLimit, passMark, target, absences[], grading[]), `slots` {"day-minute": courseId} (day 0 = Sunday), `holidays[]`, `changes[]` (one-day changes: id, k 'cancel' or 'extra', date, courseId, start, end, note, room), `events[]` (id, type, title, courseId, date, time, notes, checklist[], done, parentId?, mins?), `tips[]`, `since`, `lastBackup`, `snooze`, `setupDone`, `demo`.
- `merge()` + `normCourse()` are the only gate for saved, restored and shared data. They fill missing fields and **drop every field they do not know**, so a new field must be added there or it disappears on reload.
- `classesOn(date)` is the one source for "which classes on this date" (timetable, minus holidays and dates outside the semester, plus one-day changes). `activeOn(date)` leaves out cancelled ones. Do not call `blocksForDay` for a real date.
- Anything that deletes or replaces data goes through `withUndo(message, fn)`. The task form is saved with `commitForm()`.
- Change the slot length only with `setSlotLen()`. The demo's data is cleared by `leaveDemo()` before any import.
- **UI state `ui`** (not saved): view, step, modal, editId, subjectId, subjTab, open{} (which folds are open), brush, weekOffset, ocr, outline, newVersion, installEvt.
- **Rendering:** `render()` rebuilds `#root` from string templates (`renderSetup`, `renderApp`, `view*()`, `renderModal`). Always escape user text with `esc()`.
- **Events:** one delegated click listener → `A[data-act](dataset)`. Inputs: `data-bind="settings.x"` (+`data-num`, `data-rr` to re-render), course fields `data-cid/data-cf`, grade rows `data-gid/data-gi/data-gf`, files `data-file="ocr|csv|hcsv|restore|outline"`.
- **Clean & clear helpers (v0.5):** `fold(key,title,body,defOpen)` folding sections that remember their state, `tipOnce(key,text)` one-time tips, `capList(key,items,n,render)` "See all" lists, subject page tabs (overview/tasks/grades/attendance).
- **Task types:** assignment, exam, quiz, presentation, project, study (study sessions have `parentId`, made by `planStudy`).
- **Warnings** (`allAlerts`, `courseAlerts`, `subjectAlerts`): overdue, due soon, exam close / no study plan, missed study, grade below pass, need >80% to pass, pass out of reach, absences near/over the limit. Red first. The Home cat's mood follows them.
- **Timetable reader** (`readGrid`): straighten photo → find table lines → read each cell with Tesseract.js → times from first column, days from header → merged cells → `parseCell` + code-fix voting. Course outline reader: `parseWeights` ("Quiz 10%").
- **Sharing:** `#tt=` is a timetable (`packTimetable`), `#in=` is anything else (`shareItems`) with a label `k`: tasks, cancel, extra or hol. `cleanIncoming` checks it strictly and `openIncoming` shows what is inside before adding. Notes are only included when the student ticks the box. To share a new kind (note, PDF…), add a new `k`.
- **Backup:** `shareBackup` uses the phone's share menu when it accepts files, else downloads. `backupTip` reminds after a week, then every two weeks.
- **Back button:** `render()` keeps one spare history step while away from Home; `popstate` goes to the parent screen.
- **What's new:** strings `n1`–`n5`. Rewrite them (both languages) for every release.
- **Reminders:** `buildReminderICS` (weekly repeating events with alarms, skips holidays).
- **Week view:** "Due" row shows every dated task on its day; hold-and-drag moves classes (`moveBlock`, with Undo).
- **Charts:** subject meters (`meterRows`), marks chart (`marksChart`), 14-day workload (`workloadChart`); one tooltip for all chart marks.
- **Semester report:** `viewReport`, saved as PDF through the browser's print window (dark or light).

## The cat

- `catFace(mood)` parts: `.head` > ears (`.earL`, `.earR`), face, `.look > .eyes`, mouth, goggles. Moods: happy, worried, alarm, focus, sleep, logo.
- `SCENES` per page: home, write (Add/Edit/timetable editor), gears (Settings), calendar (Week), books (Subjects), sleep (Holidays). Use `pageHead(title, pose)`.
- `catTick` blinks and makes random gestures; tap = hop + heart. Off with reduce-motion, paused in background.

## Design

CSS variables in `:root` and `[data-theme=light]`: --bg #0F1318, --card #181E26, --text #EEF1F4, --teal #2BB3A3, --amber #F2A93B, --red #E5484D. Font: Readex Pro (English + Arabic). Touch targets ≥ 44 px.

**Class-name clashes break layouts** (a drag class named `.ghost` once broke `.btn.ghost`). Search the file before adding a new class name.

External libraries load lazily with `loadScript`, only from cdn.jsdelivr.net / cdnjs.cloudflare.com: tesseract.js@5, pdf.js 3.11.174, qrcode-generator 1.4.4.

## Testing before every change is shipped

1. Syntax-check the script.
2. In a mobile-size browser (390×844): setup → CSV import → add tasks → Week view → Arabic → light mode; reset; drag a class (mouse and touch); demo mode; grades + outline reading on a subject; report PDF; share link round-trip on a local web server.
3. Look at screenshots; say plainly what could not be tested on a real iPhone.

## Roadmap (build only when Fox asks, in this order)

1. ~~Clean & clear (v0.5)~~ done
2. ~~Cancelled and make-up classes, sharing tasks/holidays by link and QR, Share backup, What's new (v0.6)~~ done
3. Exam timetable reader (photo of the final exam schedule → exams added)
4. Notes per subject with "Ask AI" buttons (open the student's own ChatGPT / Claude / Gemini with the note prefilled, no API keys) + subject files (photos from camera or gallery, photos → one PDF)
5. To-do list (Today / Later / Done), study timer, weekly review card
6. Achievements (real progress, no guilt), local profile (name, cat colour), GPA calculator, group project board, free-time finder
7. Also saved: Ramadan timetable, text size setting, semester switch (no WhatsApp login)
8. Final stage: TypeScript split into small files, Hetzner hosting (Nginx/Caddy + Docker), optional accounts with sync, real push notifications, Android/iPhone apps with Capacitor
