# CLAUDE.md — Rules for this project

This is a Chrome extension (Manifest V3) that replaces the new tab page with a
looping local nature video that matches the time of day. Videos are stored in
`videos/` on the user's machine and are not in git.

## Rules

1. **Plain JavaScript only.** No TypeScript, no frameworks (React, Vue, etc.),
   no bundlers, no npm packages in the extension itself. Files load as plain
   `<script>` tags in order. No build step.
2. **Explain changes before making them.** Before editing any file, say what
   will change and why. After editing, say what changed.
3. **Never commit keys or videos.** No API keys or secrets in source files.
   `videos/` is in `.gitignore`; do not commit clip files.
4. **Keep it small.** Prefer a few readable files over abstractions.
5. **Keep the CSP happy.** Manifest V3 forbids inline scripts. Put all JS in
   `.js` files and attach handlers with `addEventListener`.

## Time of day

| Hour (local) | Period | Key used in videos.json |
|---|---|---|
| 5:00–8:59 | dawn | `dawn` |
| 9:00–16:59 | day | `day` |
| 17:00–19:59 | dusk | `dusk` |
| 20:00–4:59 | night | `night` |

## Layout

- `manifest.json` — extension manifest; overrides the new tab page. No permissions.
- `newtab.html` / `newtab.css` — the page and its styles.
- `videos.json` — the clip list: file, place, time of day.
- `videos/` — the MP4 clips (local only, gitignored).
- `js/config.js` — user name and the videos.json path.
- `js/timeofday.js` — maps the clock to dawn / day / dusk / night, and builds the greeting.
- `js/clips.js` — loads videos.json and picks a clip for the current period.
- `js/app.js` — page controller: clock, video, place name, N key, gradient fallback.
- `test/run-tests.js` — Node checks for the pure logic and videos.json.
- `README.md` — setup for a new user.
- `RUNBOOK.md` — operating notes and troubleshooting.

## Adding a clip

1. Copy the MP4 into `videos/`.
2. Add an entry to `videos.json` with `file`, `place` and `timeOfDay`.
   Leave `place` or `timeOfDay` as `null` until both are known; such entries are skipped.
3. Run `node test/run-tests.js`.

## Testing

Pure logic (`timeofday.js`, `clips.js`) must stay free of DOM and `chrome.*`
calls so it can be checked with `node`.
