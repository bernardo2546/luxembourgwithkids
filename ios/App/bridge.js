// Runs before the website's own code. Hands to iOS what a web view cannot do by itself:
// location, adding to the iPhone calendar, and a small tap when something is saved.
(() => {
  const send = (what, data) => window.webkit.messageHandlers.lwk.postMessage({ what, data });

  let next = 0;
  const waiting = {};
  const geolocation = {
    getCurrentPosition(ok, fail) { const id = ++next; waiting[id] = { ok, fail }; send('locate', id); },
    watchPosition() { return 0; },
    clearWatch() {}
  };
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: geolocation });
  Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true });
  window.lwkLocated = (id, lat, lon, accuracy) => {
    const w = waiting[id]; delete waiting[id]; if (!w) return;
    if (lat === null) { if (w.fail) w.fail({ code: 2, message: 'unavailable' }); }
    else w.ok({ coords: { latitude: lat, longitude: lon, accuracy }, timestamp: Date.now() });
  };

  document.addEventListener('click', e => {
    const cal = e.target.closest('a[href^="data:text/calendar"]');
    if (cal) { e.preventDefault(); send('calendar', decodeURIComponent(cal.href.slice(cal.href.indexOf(',') + 1))); return; }
    if (e.target.closest('.svk, .psv')) send('tap');
  }, true);

  // The opening picture stays until the first activities are drawn.
  const wait = setInterval(() => {
    if (!document.querySelector('#cards .card')) return;
    clearInterval(wait);
    // iOS can report the notch and home bar late, which changes the list's height: let the page place it again.
    new ResizeObserver(() => window.dispatchEvent(new Event('resize'))).observe(document.getElementById('res'));
    requestAnimationFrame(() => requestAnimationFrame(() => send('ready')));
  }, 100);

  // An app does not zoom its whole page; the map still zooms.
  document.addEventListener('DOMContentLoaded', () => {
    const v = document.querySelector('meta[name=viewport]');
    if (v) v.content += ', maximum-scale=1, user-scalable=no';
  });
})();
