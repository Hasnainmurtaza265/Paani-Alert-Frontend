# Paani Alert (frontend demo)

## Run locally
Needs Node 20.19+ or 22.12+.

    npm install
    npm run dev        # http://localhost:5173

Production check:

    npm run build
    npm run preview    # http://localhost:4173

## Demo data
There is no backend. Reports, votes, check-ins, tanker requests and status changes are kept
in memory (`src/context/DemoData.jsx`) and reset on page reload. The only thing saved in the
browser is whether the sidebar is collapsed. The AI photo assistant is simulated.

The map uses public OpenStreetMap tiles and needs internet access. Check their usage policy,
or switch tile provider, before a public launch.

## What was wrong
1. `styles.css` did not match the components: 158 class names used in JSX had no rules
   (sidebar, topbar, map, forms, modals and most cards).
2. A stray `'''` at the end of `styles.css` broke the build.
3. Report page crashed (`ShieldCheck` not imported); Stress Radar crashed (`Droplet` not imported).
4. `react-leaflet@4` needs React 18, but `react` was set to `latest`.
5. Many buttons had no handler (map layers, map filters, locate, timeline, check supply,
   settings, location picker, profile menu, "..." menus).
6. Two map markers had no incident behind them; filters did not affect markers.
7. The logo used classes that were never styled.
8. The dashboard date was hard-coded with the wrong weekday.

## What changed
- Styles split into `src/styles/` (base, landing, shell, components, pages). Landing rules are unchanged.
- Collapsible desktop sidebar (remembered), mobile drawer with overlay, Escape and link-click close.
- Working search, notifications, area picker, profile menu and settings.
- Map: filters drive list, markers and details; layers, priority filter, locate, recenter, timeline, deep links.
- Report: validation, image checks and preview, geolocation; new reports appear on the map and admin.
- Tankers: validated request form, cancel. Witness: check-in, vote and undo.
- Passport and Radar: selections and filters change the data shown.
- Admin: status, priority and text filters, status changes, timeline, CSV export.
- Admin table becomes cards on small screens.
- Removed the "..." buttons, which had no actions.
- App pages use Inter + Manrope with larger small text; the landing page keeps its fonts.
- New sample data: two incidents (for the two orphan markers), per-area passport figures, radar values.
- Pages are lazy-loaded, so map and chart code only downloads when needed.

## Note
`npm run build` may print "module level directive" warnings from `react-router`. They are harmless.
