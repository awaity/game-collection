// Playwright init script. Keep genuine button events and WebGL rendering, but
// advance battle ticks explicitly so a slow software GPU cannot finish a run.
export function controlVolleyClock() {
  if (!location.pathname.endsWith('/games/volley-run/') ||
      new URLSearchParams(location.search).get('qa') !== '1') return;
  function ready() {
    if (!window.__VOLLEY__?.ready) return requestAnimationFrame(ready);
    __VOLLEY__.manual(true);
    __VOLLEY__.render();
    // Start, career maps and next wave all reset manual mode in their handlers.
    window.addEventListener('click', () => __VOLLEY__.manual(true));
  }
  requestAnimationFrame(ready);
}
