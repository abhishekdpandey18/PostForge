<div align="center">

# PostForge

**A 100% client-side, zero-backend LinkedIn post writing, structuring, and formatting studio.**  
Pair a dark-terminal rules editor on the left with a 1:1 pixel-accurate LinkedIn feed replica on the right.
<p align="center">
  <img src="https://img.shields.io/static/v1?label=Backend&message=Zero&color=00ff88&style=flat-square&labelColor=0b0e12" alt="Zero Backend" />
  <img src="https://img.shields.io/static/v1?label=Stack&message=HTML5%20%2F%20CSS3%20%2F%20ES6%2B&color=0a66c2&style=flat-square&labelColor=0b0e12" alt="Vanilla JS" />
  <img src="https://img.shields.io/static/v1?label=Deploy&message=GitHub%20Pages&color=181717&style=flat-square&labelColor=0b0e12" alt="GitHub Pages" />
  <img src="https://img.shields.io/static/v1?label=Storage&message=LocalStorage%20Only&color=ffb020&style=flat-square&labelColor=0b0e12" alt="LocalStorage Only" />
</p>
<br />

<img src="screenshots/1.png" alt="PostForge Split-Screen Studio in LinkedIn Light Mode" width="100%" />

</div>

---

## Preview Gallery

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/2.png" alt="LinkedIn Dark Mode Desktop Preview" width="100%" />
      <br />
      <sub><strong>Desktop Feed (555px) • LinkedIn Dark Mode</strong></sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/3.png" alt="LinkedIn Mobile App Preview with Certificate Media" width="100%" />
      <br />
      <sub><strong>Mobile App (375px) • Edge-to-Edge Media &amp; Fold Check</strong></sub>
    </td>
  </tr>
</table>

---

## Why PostForge?

Most LinkedIn formatting tools either bloat posts with tacky Unicode fonts, ignore how the `...see more` fold truncates hooks on mobile, or require accounts and tracking scripts. **PostForge** runs entirely in your browser with zero API keys, zero telemetry, and instant GitHub Pages compatibility.

---

## Core Features

### Split-Screen Workspace
- **Resizable 50/50 Layout:** Drag the center divider to resize panes or switch between `50 / 50`, `Focus Editor`, and `Focus Feed Preview` presets.
- **Independent Themes:** Toggle the Studio between **Dark Terminal** (`#00FF88` accents) and **Light**, independently of **LinkedIn Light** (`#F4F2EE`) and **LinkedIn Dark** (`#000000`).
- **Responsive Mobile View:** Collapses into a clean **Write / Preview** tab switcher on viewports under `900px`.

### Pixel-Exact LinkedIn Feed Replica
- **Desktop (`555px`) & Mobile (`375px`) Viewports:** Test your hook against LinkedIn's exact `14px / 20px` typography, single-line headline truncation, and blank-line collapsing.
- **Interactive `...see more` Fold:** Preview the exact cutoff point before and after expanding, with automatic `#hashtag` and `@mention` highlighting.
- **Edge-to-Edge Media & Carousel Mode:** Upload local images or certificates (`1200×627`, `1:1`, `4:5`) or simulate multi-page **PDF Document Carousels** with slide counters and navigation arrows.
- **Custom Author Profile:** Edit your name, headline, connection badge, and upload a circular `48×48` avatar (with monogram fallback).

### Restrained Unicode Engine & Undo Stack
- **Clean Typography Only:** Supports Sans-Serif **Bold**, *Italic*, ***Bold Italic***, and `Monospace`—explicitly excluding unreadable script or gothic fonts.
- **Smart Toggle & Strip:** Re-clicking an active style reverts it to plain ASCII; **Clear Formatting** strips any selected Unicode characters back to ASCII.
- **Dedicated Undo/Redo Stack:** Cleanly undo/redo typing, Unicode conversions, paragraph splits, cliché removals, and blueprint insertions.

### 8 Post Blueprints & Real-Time Rules Linter
- **One-Click Skeletons:** *Project / Build*, *Cybersecurity / CTF*, *Cert / Internship*, *Achievement*, *Learning Experience*, *Career Update*, *Educational Post*, and *Personal Experience*.
- **AI Cliché & Engagement-Bait Detector:** Flags phrases like *"thrilled to announce"*, *"delve into"*, *"Agree?"*, and *"Thoughts?"* with one-click cleanup.
- **Mobile Rhythm & Restraint Guardrails:** Flags paragraphs longer than 3 sentences (with one-click **Split Paragraphs**), warns if Unicode styling exceeds `15%` or emojis exceed `3`, and tracks a `2–5` hashtag target.
- **Privacy & OPSEC Scanner:** Alerts you if private/internal IPs (`10.x.x.x`, `192.168.x.x`, `172.16–31.x.x`), unredacted emails, or API tokens/keys appear in your draft.

### Local Persistence & Portability
- Auto-saves drafts, author details, checklist state, and theme preferences to `localStorage`.
- Export and import `.txt` posts or full `.json` workspaces anytime.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / Cmd + B` | Toggle Sans-Serif **Bold** |
| `Ctrl / Cmd + I` | Toggle Sans-Serif *Italic* |
| `Ctrl / Cmd + Shift + M` | Toggle `Monospace` |
| `Ctrl / Cmd + \` | Clear Unicode formatting on selection |
| `Ctrl / Cmd + Z` | Undo |
| `Ctrl / Cmd + Y` / `Ctrl / Cmd + Shift + Z` | Redo |

---

## Project Structure

```text
postforge/
├── index.html
├── .nojekyll
├── README.md
├── screenshots/
│   ├── 1.png
│   ├── 2.png
│   └── 3.png
├── css/
│   └── styles.css
└── js/
    ├── blueprints.js
    ├── unicode-engine.js
    ├── linter.js
    └── app.js
```

---

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your PostForge studio will be live immediately—no build step required.
