# Her Mark — starter pack

The Susannah Battles data story (*a work of creative nonfiction*), to rebuild in Svelte as your JavaScript final project, and then embed in Webflow.

**Start with `TUTORIAL.md`.** It takes you from this folder to the finished app in 30 steps. Open it in VS Code and press **Ctrl+Shift+V** (Mac: **Cmd+Shift+V**) to read it with its pictures.

## What's in here

| | |
|---|---|
| `TUTORIAL.md` | the step-by-step tutorial, with every piece of code |
| `tutorial-images/` | what the app should look like after each step |
| `src/` | **every code file, already made, with the code parts left empty.** Each spot says `✏️ STEP N · NAME · what goes here`, and why. You paste the tutorial's code between `⬇ paste here ⬇` and `✏️ end of NAME` |
| `src/app.css` | **the stylesheet**: colours, fonts and sizes are the first block (`--paper`, `--her`, `--loss`, `--love`…) |
| `public/data/` | the whole story as JSON (every sentence, quote, number and map point of the prototype) |
| `public/scans/`, `ink/`, `plates/`, `remake/`, `charts/` | the pension-file scans, the lines of handwriting, the found pictures (credited), your Figma charts and rings |
| `docs/her-mark-copy.txt` | every word of the Figma Make prototype, as text |
| `docs/prototype-notes.md` | the prototype's own notes (AGENTS.md) |
| `index.html`, `vite.config.js`, `svelte.config.js`, `jsconfig.json`, `package.json` | the project's settings (ready; step 29 adds the Webflow build to `vite.config.js`) |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000, reloads when you save
npm run check      # every problem in every file (aim for 0 errors, 0 warnings)
npm run build      # step 29: dist/her-mark.js + dist/her-mark.css for Webflow
npm run preview    # serves dist/ — open /embed-test.html
```

Step 20 also needs `npm install d3`.

## Notes

- Until you've done step 2, `npm run dev` shows an empty page: that's right.
- The storyboard zip that came with the prototype isn't included (13 MB, and nothing in the app uses it). Keep your own copy for your process documentation.
- The three soil/rock/height APIs (step 27) are public and need no keys. They were tested here against answers shaped exactly like theirs, but not live: check them on your machine (the tutorial says how).

## Credits

Scans: U.S. National Archives (public domain). OCR: Revolution Crossroads on Hugging Face. Pictures: credited one by one in the app (About → *Pictures and scenes to find*), and in `public/data/archive.json`. Fonts: Bodoni Moda, EB Garamond (SIL Open Font License). D3 (ISC). Soil: USDA NRCS Soil Data Access. Rock: Macrostrat (CC-BY 4.0). Elevation: Open-Meteo (CC-BY 4.0).
