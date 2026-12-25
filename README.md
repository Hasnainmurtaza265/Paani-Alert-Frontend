# Paani Alert — React + Vite

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Structure

- `src/main.jsx` — React entry point.
- `src/App.jsx` — React application shell.
- `src/styles.css` — React shell styles.
- `public/paani-alert.html` — original Paani Alert experience, retained intact so its canvas animations, Web Audio API effects, and current interactions continue to work.

### Migration note
This is a React/Vite project wrapper around the original standalone HTML experience. The original interface currently runs in a same-origin iframe; its inner screens have not yet been refactored into individual React components or React state. This staged approach preserves the existing experience while providing a working React project structure for a later component-by-component migration.
