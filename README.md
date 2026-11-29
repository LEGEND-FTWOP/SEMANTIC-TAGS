# Alex Rivera — Web Engineering & Digital Storefront

A modular, production-optimized Single-Page Application (SPA) combining a digital product catalog with shopping cart, real-time weather forecast, workspace task manager, and portfolio showcase.

---

## Architecture & Project Structure

```text
├── src/
│   ├── main.js               # Application bootstrapper
│   └── modules/
│       ├── theme.js          # Light/dark theme switcher with localStorage persistence
│       ├── router.js         # Client-side hash router (#/, #/catalog, #/weather, #/tasks, #/about, #/contact)
│       ├── catalog.js        # E-commerce product catalog, search, filtering, sorting & shopping cart
│       ├── weather.js        # Async Fetch API & Open-Meteo integration with structured error handling
│       ├── todo.js           # Task manager CRUD with inline editing & localStorage
│       └── contact.js        # Client-side form validation & submission feedback
├── scripts/
│   ├── build.mjs             # Bundles modules, minifies JS/CSS/HTML, optimizes SVGs -> dist/
│   └── verify.mjs            # Automated unit, minification, and DOM integrity tests
├── dist/                     # Optimized production build output (ready for static deployment)
├── assets/images/            # SVG graphics and product artwork
├── index.html                # Application shell
├── style.css                 # Responsive design system (CSS Grid, Flexbox, CSS variables)
├── script.js                 # Generated non-minified bundle for zero-setup local preview
├── package.json              # Build & verification scripts
├── vercel.json               # Vercel deployment & caching configuration
├── netlify.toml              # Netlify build, headers & SPA rewrite configuration
└── render.yaml               # Render static site deployment blueprint
```

---

## Build, Verify & Deploy

### Build Optimized Assets
```bash
npm run build
```
Generates `dist/index.html`, `dist/style.min.css`, `dist/app.min.js`, optimized SVGs in `dist/assets/images/`, and `script.js`.

### Run Verification Suite
```bash
npm test
```

### Deploy Live
- **Netlify**: Drag and drop the `dist/` folder in Netlify Drop, or connect the repository (uses `netlify.toml`, `npm run build`, publish `dist`).
- **Vercel**: Run `npx vercel --prod` or import the repository (uses `vercel.json`, output `dist`).
- **Render**: Create a Static Site pointing to the repository (uses `render.yaml`, publish `./dist`).
