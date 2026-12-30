# Shubham Banerjee — built with sankho.

A light, editorial personal freelancing portfolio built with semantic HTML5, modular CSS3, Vanilla JavaScript, and JSON data configuration.

- **Developer:** Shubham Banerjee
- **Creative signature:** `built with sankho.`
- **Role:** Independent Web Developer
- **Location:** Kolkata, India
- **Email:** [sankho920@gmail.com](mailto:sankho920@gmail.com)
- **LinkedIn:** https://www.linkedin.com/in/shubham-banerjee-878a67317/
- **GitHub:** https://github.com/Sankho1769/
- **Live site:** https://sankho1769.github.io/Portfolio/
- **Optional public phone / WhatsApp:** Currently disabled in `data/site-config.json` (set `phone`, `phoneHref`, and `whatsapp` only when explicitly approved for public display).

## Page Order
1. **The Daily Sankho Newspaper Opening** (1940s–1950s vintage broadsheet unfolding and corner fire-burn reveal; plays once per session with `Skip intro` and `Replay intro`)
2. **Chapter 01 — Hero** (`#top`) — `Shubham Banerjee.` + `built with sankho.`, real 4:5 portrait, core proposition, and CTAs
3. **Chapter 02 — The Challenge** (`#challenge`) — Common gaps that quietly cost attention, trust, and inquiries
4. **Chapter 03 — The Possibilities** (`#possibilities`) — Real-world outcomes paired with a 4-site visual mosaic
5. **Chapter 04 — What I Can Build** (`#services`) — Six expandable deliverable-focused service rows (*including Website Maintenance*)
6. **Chapter 05 — The Work Speaks** (`#work`) — 8 JSON-driven projects on an animated 35mm film reel with Screening Spotlight (*Objective + What Was Built + Live Link*)
7. **Chapter 06 — Why Work with Sankho?** (`#why`) — Six working principles and direct-collaboration brand statement
8. **Chapter 07 — How an Idea Becomes Real** (`#process`) — Five-stage interactive timeline (*Discover → Plan → Build → Refine → Launch & Support*)
9. **FAQ** (`#faq`) — Four plain-language client Q&As (clears active nav state while reading)
10. **Chapter 08 — The Next Chapter** (`#contact`) — Email, Copy Email, LinkedIn, GitHub, and an email-draft brief composer
11. **Footer** — Minimal dark colophon with navigation, verified links, copyright year, and back-to-top button

## Official Light Colour System
| Role | Hex | Usage |
| :--- | :---: | :--- |
| Warm Ivory | `#F5F0E7` | Primary canvas (Hero, About, Process, Contact) |
| Soft Parchment | `#E8DFD0` | Secondary surface bands (Selected Work, Services, portrait matte) |
| Ink Black | `#191714` | Primary typography, rules, selective dark opening room & Footer |
| Burnt Orange | `#C85B32` | Display accents, active underlines, status dots *(UI/button AA shade: `#A84520`)* |
| Muted Copper | `#B68A58` | Fine accents & borders *(small text AA shade: `#876138`)* |
| Warm Grey | `#A69B8D` | Secondary text on dark footer surfaces |

### Dark Mode Toggle
The header includes a persistent Light / Dark toggle (`#theme-toggle`) stored in `localStorage` under `sb_theme` and applied before first paint via `data-theme="dark"`. Dark mode switches to Deep Charcoal (`#12110F`), Warm Surface (`#1D1915`), Parchment (`#F1E7D6`), Ember Orange (`#F07845`), and Burnished Gold (`#DFA968`).

## Project Structure
```text
shubham-portfolio/
├── index.html                 # Main portfolio homepage
├── projects.html              # Dedicated animated 35mm film-reel Projects page
├── data/
│   ├── site-config.json       # Brand name, tagline, portrait path & verified contacts
│   └── projects.json          # Selected Work & film-reel records (no hardcoded cards)
├── css/
│   ├── style.css              # Design tokens, header, hero, section bands & footer
│   ├── components.css         # Buttons, filters, 4 project layouts, accordion, timeline, paper burn
│   ├── projects-page.css      # 35mm film reel, spotlight screening stage & contact sheet grid
│   ├── animations.css         # Keyframes, subtle reveals & prefers-reduced-motion rules
│   └── responsive.css         # Mobile (320–599), Tablet (600–1024) & Desktop (1280–2560+)
├── js/
│   ├── animations.js          # Scroll reveals, timeline progress & right-to-left paper-burn engine
│   ├── navigation.js          # Sticky header, scroll progress, active nav & mobile drawer
│   ├── interactions.js        # Custom pointer, tilt, magnetic buttons, accordion, process steps, copy toast, theme & clock
│   ├── projects-fallback.js   # Offline file:// snapshot mirror of data/projects.json
│   ├── projects.js            # Subpath-safe JSON loader for homepage Selected Work
│   ├── projects-reel.js       # Animated 35mm film reel, drag scrubbing, spotlight & contact sheet
│   └── main.js                # Site config loader, portrait fallback, year & bootstrap
└── assets/
    ├── images/
    │   ├── shubham-portrait.webp        # 900x1125 (4:5) active hero portrait
    │   ├── shubham-portrait.jpg         # 900x1125 (4:5) source copy
    │   ├── momo-mania.webp              # 1280x800 live screenshot
    │   ├── infinity-gym.webp            # 1280x800 live screenshot
    │   ├── ajay-da-tea-shop.webp        # 1280x800 live screenshot
    │   └── sayan-mondal-portfolio.webp  # 1280x800 live screenshot
    ├── icons/favicon.svg
    ├── fonts/
    └── textures/parchment-grain.webp
```

## Project JSON Schema & Adding Future Projects
Edit `data/projects.json` and append an object to the `projects` array (valid JSON, no trailing comma):

```json
{
  "id": "my-new-project",
  "name": "My New Project",
  "category": "Business Websites",
  "categoryShort": "BUSINESS WEBSITES",
  "description": "Concise, factual description of what the project builds and presents.",
  "status": "Live project",
  "layout": "panoramic",
  "accent": "warm",
  "tags": ["HTML", "CSS", "JavaScript"],
  "url": "https://example.com/",
  "image": "assets/images/my-new-project.webp",
  "imageAlt": "Screenshot of My New Project live website",
  "imageWidth": 1280,
  "imageHeight": 800,
  "featured": false
}
```

- `layout`: `"panoramic"`, `"split-right"`, `"offset-left"`, or `"gallery"` (cycles automatically if omitted).
- `category`: Automatically generates filter tabs with live counts.
- `image`: Repository-relative path (`assets/images/<project-slug>.webp`), recommended **`1280 × 800 px`** (16:10 WebP).
- Every project added to `data/projects.json` automatically appears on **both** the homepage Selected Work section (`index.html`) **and** the animated 35mm film reel (`projects.html`).
- When adding or editing projects, also mirror the update inside `js/projects-fallback.js` if you want double-click `file://` previews to stay in sync.

## Current Projects in `data/projects.json`
| Project | Category | Status | Live URL |
| :--- | :--- | :--- | :--- |
| Momo Mania | Food & Hospitality | Concept showcase | https://sankha1769.github.io/MOMO-MANIA/ |
| Infinity Gym | Fitness & Wellness | Concept demo | https://sankha1769.github.io/Infinity-GYM/ |
| Ajay Da's Tea Shop | Business Websites | Business website | https://sankho1769.github.io/Ajay-Da-Tea-Shop/ |
| Sayan Mondal Portfolio | Personal Portfolio | Portfolio project | https://sankho1769.github.io/Sayan_Mondal_Portfolio/ |
| Aishwarya Banerjee Classes | Education | Teacher website | https://sankho1769.github.io/English_Tution/ |
| The Spice Route | Food & Hospitality | Concept showcase | https://sankho1769.github.io/Resturent/ |
| Gopal Saha Commerce Classes | Education | Coaching website | https://sankho1769.github.io/Gopal-Sir/ |
| Sainik Bhaumick Portfolio | Personal Portfolio | Portfolio project | https://sainik-bhaumik.github.io/Sainik-Portfolo/ |

## Contact & Site Configuration
Update `data/site-config.json` to change the brand name, location, availability label, portrait path, email, LinkedIn, or GitHub URLs without modifying rendering logic. Public `phone`, `phoneHref`, and `whatsapp` are intentionally left blank until explicitly approved for public display — populating them automatically re-enables phone and WhatsApp links via `js/main.js`.

## Owner-Supplied Assets Note
- Current portrait (`assets/images/shubham-portrait.webp`) is authentic and unedited. For an even stronger editorial presentation, supply a natural-light smart-casual shoulder-up or waist-up portrait without a lanyard on a clean simple background.

## Paper-Burn Animation Configuration
Configured inside `js/animations.js`:
- Runs automatically on the first visit per browser session (`sessionStorage` key `sb_newspaper_burn_v1`).
- Device-tiered rendering budgets (`mobile`, `tablet`, `desktop`) control DPR, duration, flame spacing, smoke, ash, and ember particle counts.
- Supports `Skip intro` (button & `Escape` key), `Replay intro` (under the hero portrait), `visibilitychange` tab pause, clean `requestAnimationFrame` shutdown, and `prefers-reduced-motion: reduce`.

## Local Development
Serve the directory over HTTP so `fetch()` can load `data/projects.json` and `data/site-config.json`:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser (or use the **Live Server** extension in VS Code).

## GitHub Pages Deployment
- Repository: `https://github.com/Sankho1769/Portfolio.git`
- Branch / Folder: `main` / `/ (root)`
- Published URL: `https://sankho1769.github.io/Portfolio/`
- All internal asset and JSON requests use subpath-safe repository-relative paths so everything resolves cleanly under `/Portfolio/`.
