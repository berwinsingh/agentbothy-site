# AgentBothy — marketing site

Static marketing site for **AgentBothy**, the private AI workstation you buy once.
Served with GitHub Pages from the `main` branch — no build step, no dependencies to install.

| File | Purpose |
| --- | --- |
| `index.html` | All page content and copy |
| `styles.css` | Design system and layout |
| `main.js` | Three.js hero scene + GSAP scroll animations (loaded from CDN) |

## Editing

- **Prices / pricing copy:** search `index.html` for `$199`, `~20%`, and the pricing cards.
- **Contact email:** search `index.html` for `mailto:` (used by every CTA) and the footer.
- **Local preview:** `python3 -m http.server` in this folder, then open `http://localhost:8000`.

Changes pushed to `main` deploy automatically to GitHub Pages.
