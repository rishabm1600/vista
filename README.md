# Nature New Tab

A Chrome extension that replaces your new tab page with a looping nature video
from your own computer. The video matches the time of day:

| Time            | Period | What plays                          |
|-----------------|--------|-------------------------------------|
| 5:00–8:59 am    | Dawn   | Clips tagged `dawn` in `videos.json` |
| 9:00 am–4:59 pm | Day    | Clips tagged `day`                  |
| 5:00–7:59 pm    | Dusk   | Clips tagged `dusk`                 |
| 8:00 pm–4:59 am | Night  | Clips tagged `night`                |

The page shows a large clock, a greeting, and the place name. Press **N** for a
different clip for the same time of day. If no clip matches, you see a sunset
gradient.

No account or API key is needed. Clips are read from the `videos/` folder.

## Setup

1. Download or clone this folder to your computer.
2. Put your MP4 clips in the `videos/` folder.
3. Edit `videos.json` so each clip has a `file`, a `place` and a `timeOfDay`
   (`dawn`, `day`, `dusk` or `night`). Clips with a `null` place or time are skipped.
4. Open Chrome and go to `chrome://extensions`.
5. Turn on **Developer mode** (top right).
6. Click **Load unpacked** and select this folder (the one that contains `manifest.json`).
7. Open a new tab.

### Updating after a change

Go to `chrome://extensions` and click the reload icon on the extension card.
Then open a new tab.

### Adding clips

Copy the MP4 into `videos/`, add an entry to `videos.json`, then reload the
extension. Check your edits with `node test/run-tests.js`.

## Privacy

- Nothing is sent over the network. The clips and the list stay on your computer.
- The `videos/` folder is listed in `.gitignore`, so clips are not committed to git.

## Project layout

See `CLAUDE.md` for the file-by-file layout and the project rules.
For operating and troubleshooting notes, see `RUNBOOK.md`.

## License

MIT. See `LICENSE`. The clips are your own; check their license before sharing them.
