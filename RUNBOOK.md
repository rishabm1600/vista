# RUNBOOK — Nature New Tab

Notes for running, checking and fixing the extension.

## Daily use

- **Change the scene:** press `N` on the new tab page.
- **Reload after editing files:** `chrome://extensions` → reload icon on
  "Nature New Tab". Then open a new tab.
- **Add or change a clip:** see "Adding clips" below.

## Health checks

1. **Clock and greeting show** → the page loads and the JavaScript runs.
2. **Video plays and the place name shows** → a clip matched the current time of day.
3. **Gradient only, no place name** → no clip matches this period, or the clip
   failed to play. Check the console (see below).

## Opening the console

1. On the new tab page, right-click and choose **Inspect**.
2. Open the **Console** tab. Warnings from `app.js` and `clips.js` appear here.

## Common problems

| Symptom | Likely cause | Fix |
|---|---|---|
| Gradient only, console: "Could not read videos.json" | `videos.json` is missing or not valid JSON | Check the file with `node test/run-tests.js` and fix the error it reports |
| Gradient only, no warnings | No entry in `videos.json` matches this period, or every match has a `null` place or time | Fill in the `place` and `timeOfDay`, or add a clip for this period |
| Gradient, console: "Could not play" | The file is missing or the format is not supported by Chrome | Check the path in `videos.json` matches a file in `videos/`. Use MP4 (H.264) |
| Video never starts | Browser blocked autoplay | Click on the page once, or press `N` |
| Same clip keeps showing | Only one clip exists for this period | Add another clip for this period |
| Old clip after the time of day changed | The page was left open | Reload the tab. It also re-checks every minute |

## Adding clips

1. Copy the MP4 into `videos/`.
2. Add an entry to `videos.json`:

```json
{ "file": "videos/your-clip.mp4", "place": "Place name", "timeOfDay": "dusk" }
```

3. Run `node test/run-tests.js`. It checks the JSON and that each file exists.
4. Reload the extension and open a new tab.

## Checks to run

- Syntax check: `node --check js/app.js js/clips.js js/timeofday.js js/config.js`
- Unit checks and `videos.json` check: `node test/run-tests.js`

If a change breaks the page, revert the file you edited, reload the extension,
and check the console.

## Limits to remember

- Videos are muted on purpose. Browsers do not allow autoplay with sound.
- Large clips take time to load on the first tab. Keep clips short and at 720p–1080p
  to keep the page quick.
- `videos/` is not in git. Back up the folder separately if you want to keep it.
