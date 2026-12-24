/* Starts the game on an ordinary website: progress is kept in this browser, and the game stops while its tab is hidden. */
const PG = (() => {
  const listeners = [], mine = {};
  const store = {
    getItem(k) { try { return localStorage.getItem(k); } catch (e) { return mine[k] ?? null; } },
    setItem(k, v) { mine[k] = String(v); try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
  document.addEventListener('visibilitychange', () => listeners.forEach(f => f(document.hidden)));
  async function start() {
    await script('three.min.js');
    await Promise.all(['400 20px "Lilita One"', '600 16px Nunito', '800 16px Nunito'].map(f => document.fonts.load(f))).catch(() => {});
    document.documentElement.classList.toggle('desktop', matchMedia('(hover:hover) and (pointer:fine)').matches);
    await script('game.js');
  }
  return { store, start, send() {}, breakAd: () => Promise.resolve(), get paused() { return document.hidden; }, audio: true, onchange: f => listeners.push(f) };
})();
PG.start();
