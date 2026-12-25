import { useEffect, useState } from 'react';

/**
 * React host for the original Paani Alert experience.
 * The original experience is isolated in a same-origin iframe so its canvas,
 * Web Audio API, animations and existing interactions continue to work while
 * the project is bootstrapped and served by React + Vite.
 */
export default function App() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.title = 'PAANI ALERT — Karachi Smart Water Ecosystem';
  }, []);

  return (
    <main className="app-shell">
      {!loaded && (
        <div className="loading-screen" role="status">
          <div className="drop">💧</div>
          <strong>PAANI ALERT</strong>
          <span>Initializing water intelligence system…</span>
        </div>
      )}
      <iframe
        className="experience-frame"
        src="/paani-alert.html"
        title="Paani Alert water management platform"
        onLoad={() => setLoaded(true)}
        allow="autoplay"
      />
    </main>
  );
}
