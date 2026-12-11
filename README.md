# Daftar | دفتر

A study planner for students: weekly timetable, assignments, exams, grades, attendance and study plans.
Everything is saved in each person's own browser. Nothing is sent to a server.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (design, text in English/Arabic, and code) |
| `sw.js` | Lets the app install to the home screen and work offline |
| `manifest.webmanifest` | App name, colours and icons for installing |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons |

## Put it on GitHub Pages

1. Create a **public** repository on github.com (for example `daftar`).
2. Upload **all the files** in this folder (Add file → Upload files → Commit changes).
3. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. After about a minute the app is live at `https://YOUR-NAME.github.io/daftar/`.

## Publish a new version

1. In `index.html`, change `APP_VERSION` (near the top of the code), for example `'0.3.0'` → `'0.3.1'`.
2. Upload the new `index.html` to GitHub.
3. People who have the app open will see **"A new version of Daftar is available — Refresh"**.

## Feedback link

In Settings → About there is a **Report a problem** button.
- On GitHub Pages it opens a new issue in your repository automatically (testers need a GitHub account).
- To use a Google Form, WhatsApp or email instead, put the link in `FEEDBACK_URL` near the top of the code in `index.html`,
  for example `const FEEDBACK_URL = 'https://wa.me/968XXXXXXXX';`

## Notes

- The timetable reader and QR codes download their tools from the internet the first time; after that they are saved for offline use.
- Sharing a timetable works only from the website link, not from a downloaded file.
