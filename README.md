# PostForge

A 100% client-side, zero-backend LinkedIn post writing, structuring, and formatting studio. Pairs a terminal-inspired text & rules editor on the left with a 1:1 pixel-accurate replica of the LinkedIn feed on the right.

## Features

- **Split-Screen Workspace:** Resizable 50/50 split with `50 / 50`, `Focus Editor`, and `Focus Feed Preview` presets, independent Studio Dark/Light and LinkedIn Light/Dark themes, and mobile `< 900px` Write/Preview tabs.
- **Pixel-Exact LinkedIn Card:** Authentic `555px` Desktop & `375px` Mobile viewports, LinkedIn typography (`14px` / `20px`), blank-line collapsing, interactive `...see more` / `see less` fold, `#hashtag` & `@mention` highlighting, edge-to-edge media framing (`1200×627`, `1:1`, `4:5`), and PDF Document Carousel simulation.
- **Restrained Unicode Engine:** Sans-Serif Bold (`Ctrl/Cmd + B`), Italic (`Ctrl/Cmd + I`), Bold Italic, Monospace (`Ctrl/Cmd + Shift + M`), smart style toggle, and Clear Formatting (`Ctrl/Cmd + \`).
- **Custom Undo/Redo Stack:** Full `Ctrl/Cmd + Z` and `Ctrl/Cmd + Y` history across typing, Unicode conversions, paragraph splits, and blueprint insertions.
- **8 Post Blueprints & Real-Time Linter:** Fold marker, AI cliché detector with one-click removal, mobile rhythm paragraph splitter, Unicode/emoji/ALL CAPS restraint checks, hashtag target (`2–5`), engagement-bait detection, and OPSEC/privacy scanner (private IPs, emails, API tokens).
- **Local Persistence & Portability:** Auto-saves to `localStorage` with `.txt` and `.json` export/import.

## Project Structure

```text
postforge/
├── index.html
├── .nojekyll
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── blueprints.js
    ├── unicode-engine.js
    ├── linter.js
    └── app.js
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your PostForge studio will be live with zero build steps or backend dependencies.
