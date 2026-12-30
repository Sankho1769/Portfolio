# Shubham Banerjee — Creative Web Developer Portfolio

A responsive, art-directed developer portfolio built with semantic HTML5, modular CSS, and Vanilla JavaScript — powered by a JSON-driven Selected Work showcase and a cinematic right-to-left **Paper Burn Reveal** opening.

## Run Locally
Because projects are loaded dynamically from `data/projects.json`, open the site through a local HTTP server (for example, the **Live Server** extension in VS Code or `python -m http.server`). Opening `index.html` directly over `file://` may block the `fetch()` request for `data/projects.json`.

## Project Structure
```text
shubham-portfolio/
├── index.html
├── data/
│   └── projects.json
├── css/
│   ├── style.css          # Design tokens, base layout & sections
│   ├── components.css     # Buttons, project showcase, accordion, timeline, cards
│   ├── animations.css     # Keyframes, scroll reveals & reduced-motion rules
│   └── responsive.css     # Distinct mobile, tablet & desktop/ultrawide layouts
├── js/
│   ├── animations.js      # Scroll reveals, timeline & cinematic paper-burn canvas engine
│   ├── navigation.js      # Sticky header, progress bar, active links & drawer
│   ├── interactions.js    # Custom cursor, tilt, magnetic CTAs, accordion & clock
│   ├── projects.js        # Dynamic JSON loader, validation, filters & fallbacks
│   └── main.js            # Bootstrap, loader coordination, portrait fallback & year
└── assets/
    ├── images/            # Optimized WebP project screenshots & your portrait
    ├── icons/             # Favicon SVG
    └── fonts/             # Optional self-hosted font folder
```

## Replace Your Portrait
1. Place your real photograph at:
   `assets/images/shubham-portrait.jpg`
2. Recommended framing: vertical **4:5 portrait** (minimum `900 × 1125 px`, JPG or WebP), centered head-and-shoulders so it adapts cleanly across mobile, tablet, and desktop crops.
3. The portrait stays clean and authentic (no distortion or overlays). If the file is missing, an editorial `SB.` placeholder displays gracefully.

## Add a New Project
Open `data/projects.json` and append an object to the `projects` array (keep valid JSON — double quotes, commas between entries, no trailing comma):

```json
{
  "id": "my-new-project",
  "name": "My New Project",
  "category": "Web Application",
  "categoryShort": "WEB APPLICATION",
  "description": "A short, factual description of what the project is and what it does.",
  "status": "Live project",
  "accent": "stone",
  "tags": ["HTML", "CSS", "JavaScript"],
  "url": "https://example.com/",
  "image": "assets/images/my-new-project.webp",
  "imageAlt": "Screenshot of My New Project website",
  "imageWidth": 1280,
  "imageHeight": 800,
  "featured": false
}
```

- `category` automatically creates a filter button with live count.
- `accent` accepts `"warm"`, `"steel"`, `"amber"`, or `"stone"` for subtle frame backdrop variety.
- `url` is validated to allow `https://` or `http://` links.
- Missing images automatically fall back to a clean branded preview card.
- Optimal screenshot format: `1280 × 800` WebP (16:10 aspect ratio).

## Personalize Contact Details
Before publishing, update the placeholder links in `index.html`:
1. Email (`hello@shubhambanerjee.com`) in the Contact section, Copy button (`data-email`), and Footer.
2. LinkedIn URL (`https://www.linkedin.com/`) in the Contact section and Footer.
3. GitHub URL (`https://github.com/`) in the Contact section and Footer.

## Current Verified Live Projects
- **Momo Mania** — Concept showcase (`https://sankha1769.github.io/MOMO-MANIA/`)
- **Infinity Gym** — Concept demo (`https://sankha1769.github.io/Infinity-GYM/`)
- **Ajay Da's Tea Shop** — Business website (`https://sankho1769.github.io/Ajay-Da-Tea-Shop/`)
- **Sayan Mondal Portfolio** — Portfolio website (`https://sankho1769.github.io/Sayan_Mondal_Portfolio/`)

All four preview screenshots (`assets/images/*.webp`) were captured directly from the live websites and optimized for fast delivery.

## Accessibility & Performance Notes
- Respects `prefers-reduced-motion: reduce` across CSS transitions, scroll reveals, cursor effects, and the fire-burn canvas.
- Paper-burn opening animation adapts sheet framing, DPR, and particle density separately for mobile, tablet, and desktop; runs once per session (with an optional `Replay intro` button and `Skip intro` / `Escape` control); pauses when the browser tab is hidden (`document.hidden`); and shuts down its `requestAnimationFrame` loop once finished.
- Semantic HTML5 landmarks, skip-to-content link, visible keyboard focus states, Escape-to-close mobile menu, and ARIA attributes on dynamic controls.
