# Shubham Banerjee — built with sankho.

An editorial freelancing portfolio built with semantic HTML5, modular CSS3, Vanilla JavaScript, and JSON configuration.

- **Developer:** Shubham Banerjee
- **Creative signature:** `built with sankho.`
- **Location:** Kolkata, India
- **Email:** `sankho920@gmail.com`
- **LinkedIn:** https://www.linkedin.com/in/shubham-banerjee-878a67317/
- **GitHub:** https://github.com/Sankho1769/
- **Live site:** https://sankho1769.github.io/Portfolio/

## Visual System
- **Deep Charcoal:** `#12110F` (primary canvas)
- **Warm Surface:** `#211C18` (subtle section shifts & framing)
- **Parchment:** `#F1E7D6` (primary light typography & editorial About inlay)
- **Ember Orange:** `#F07845` (controlled primary accent)
- **Burnished Gold:** `#DFA968` (sparing secondary accent)
- **Warm Grey:** `#A69B8D` (secondary typography)

## Remaining Asset Before Public Launch
- **Portrait photograph:** Place your vertical **4:5** photograph (minimum `900 × 1125 px`, JPG or WebP) at `assets/images/shubham-portrait.jpg`, then set `"portrait": "assets/images/shubham-portrait.jpg"` inside `data/site-config.json`. Until added, a refined `SB. / built with sankho.` editorial monogram displays with zero broken requests.

## Adding Future Projects (`data/projects.json`)
Append an object inside the `projects` array (valid JSON, no trailing comma):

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

- `layout` supports `"panoramic"`, `"split-right"`, `"offset-left"`, or `"gallery"` (cycles automatically if omitted).
- `category` creates filter buttons dynamically with live counts.
- Optimal screenshot format: `1280 × 800` WebP (16:10).

## Run Locally
Serve the directory via HTTP (e.g., VS Code Live Server or `python -m http.server`) so `data/site-config.json` and `data/projects.json` load via `fetch()`.
