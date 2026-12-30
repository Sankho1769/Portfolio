# Shubham Banerjee — Creative Web Developer (`built with sankho.`)

A cinematic, editorial freelancing portfolio built with semantic HTML5, modular CSS3, Vanilla JavaScript, and JSON configuration.

- **Developer:** Shubham Banerjee
- **Creative signature:** `built with sankho.`
- **Visual identity:** Deep Charcoal (`#12110F`) · Warm Surface (`#211C18`) · Parchment (`#F1E7D6`) · Ember Orange (`#F07845`) · Burnished Gold (`#DFA968`) · Warm Grey (`#A69B8D`)

## Run Locally
Because `data/site-config.json` and `data/projects.json` are loaded dynamically via `fetch()`, serve the folder through a local HTTP server (for example, VS Code Live Server or `python -m http.server`).

## File Structure
```text
shubham-portfolio/
├── index.html
├── data/
│   ├── site-config.json   # Brand identity, portrait path & contact links
│   └── projects.json      # Dynamic Selected Work records
├── css/
│   ├── style.css          # Ember/Charcoal/Parchment tokens & base layout
│   ├── components.css     # Showcase, accordion, timeline, paper-burn UI
│   ├── animations.css     # Keyframes, scroll reveals & reduced motion
│   └── responsive.css     # Distinct mobile, tablet & desktop/ultrawide layouts
├── js/
│   ├── animations.js      # Reveals, timeline & right-to-left parchment burn engine
│   ├── navigation.js      # Sticky header, scroll progress, active links & drawer
│   ├── interactions.js    # Cursor, portrait tilt, magnetic CTAs, accordion & clock
│   ├── projects.js        # Dynamic JSON loader, URL validation & category filters
│   └── main.js            # Site config loader, portrait, verified contact & bootstrap
└── assets/
    ├── images/            # Optimized 1280x800 WebP live screenshots (+ portrait slot)
    ├── icons/             # Favicon SVG
    ├── fonts/             # Optional self-hosted font folder
    └── textures/          # Tiled parchment-grain.webp texture for the paper-burn opening
```

## Owner Personalization Checklist (`data/site-config.json`)
No HTML or JavaScript changes are needed for ordinary updates:

1. **Add your real portrait:**
   - Place a vertical **4:5** photograph (minimum `900 × 1125 px`, JPG or WebP) at `assets/images/shubham-portrait.jpg`.
   - Set `"portrait": "assets/images/shubham-portrait.jpg"` inside `data/site-config.json`.
   - Until configured, a clean editorial `SB. / built with sankho.` emblem displays with zero broken image requests.
2. **Add your real email:** Set `"email": "you@domain.com"` inside `data/site-config.json`. The email card, one-click Copy button, mailto inquiry CTA, and footer link appear automatically.
3. **Add your LinkedIn profile:** Set `"linkedin": "https://www.linkedin.com/in/your-handle/"` inside `data/site-config.json`. Unavailable social links remain hidden automatically.
4. **GitHub profile:** Pre-configured with your verified repository owner profile (`https://github.com/Sankho1769`).

## Add a New Project (`data/projects.json`)
Append a new object to the `projects` array (valid JSON — double quotes, commas between entries, no trailing comma):

```json
{
  "id": "my-new-project",
  "name": "My New Project",
  "category": "Business Websites",
  "categoryShort": "BUSINESS WEBSITES",
  "description": "Concise, factual description of what the website presents and does.",
  "status": "Live project",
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

- Categories generate filter buttons with live counts automatically.
- `accent` accepts `"warm"`, `"charcoal"`, `"amber"`, or `"parchment"`.
- Optimal screenshot format: `1280 × 800` WebP (16:10).
- Missing images gracefully fall back to a branded card without broken image icons.

## Current Verified Live Projects
- **Momo Mania** — Concept showcase (`https://sankha1769.github.io/MOMO-MANIA/`)
- **Infinity Gym** — Concept demo (`https://sankha1769.github.io/Infinity-GYM/`)
- **Ajay Da's Tea Shop** — Business website (`https://sankho1769.github.io/Ajay-Da-Tea-Shop/`)
- **Sayan Mondal Portfolio** — Portfolio website (`https://sankho1769.github.io/Sayan_Mondal_Portfolio/`)
