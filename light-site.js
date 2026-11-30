// The brand's light on the site. Needs design-system/lab-engine.js loaded first.
//   <canvas data-look="Fan" data-arm="sales" data-change='{"expo":0.8}' data-photo="assets/people/x.jpg"></canvas>
// data-look: a look from the creator. data-arm: turns the light to that arm's colour. data-change: any values to change.
// data-themed: follow the site's light or dark mode. data-photo: a photo for the "Behind glass" look. The canvas fills its parent, starts when it nears the screen,
// pauses when it leaves, and shows one still frame if the visitor prefers reduced motion.
(() => {
  const L = window.CapacityLight; if (!L) return;
  const HOME = ['#03040c', '#081648', '#0512e8', '#1b63f8', '#6f52f0', '#aad7ff', '#ffffff'], HUE = { sales: -28, marketing: 0, data: 24, design: 48, ops: 78, capital: 108 };
  const turn = (hex, d) => { const a = d * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), k = .57735, v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), dot = k * (v[0] + v[1] + v[2]), cr = [k * (v[2] - v[1]), k * (v[0] - v[2]), k * (v[1] - v[0])]; return '#' + v.map((x, i) => Math.round(255 * Math.min(1, Math.max(0, x * c + cr[i] * n + k * dot * (1 - c)))).toString(16).padStart(2, '0')).join(''); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('canvas[data-look]').forEach(c => {
    const d = c.dataset, look = L.LOOKS.find(l => l.name === d.look); if (!look) return;
    let change = {}; try { change = JSON.parse(d.change || '{}'); } catch (e) {}
    // data-themed: on a surface that follows the visitor's light or dark setting, the light is drawn on paper in light mode
    const root = document.documentElement, hue = HUE[d.arm] || 0;
    const dark = { ...look, ...(d.arm ? { palette: HOME.map(h => turn(h, hue)) } : {}), ...change };
    const paper = { ...dark, palette: ['#f6f6f6', '#eef3ff', turn('#a9c4ff', hue), turn('#1b63f8', hue), turn('#0512e8', hue)], lgain: 0, bloom: .08, vig: 0, grain: .035, contrast: .1, expo: 1, pgamma: (change.pgamma || 1.5) * .8 };
    const pick = () => ('themed' in d && root.getAttribute('data-nx-theme') !== 'dark' && !(root.getAttribute('data-nx-theme') == null && matchMedia('(prefers-color-scheme: dark)').matches)) ? paper : dark;
    let state = L.fill(pick());
    let eng = null, on = false, raf = 0, t0 = 0, ready = false;
    const fit = () => { if (!eng) return; const b = c.parentElement.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.25, 1400 / Math.max(b.width, b.height, 1)); eng.resize(b.width * k, b.height * k); if (ready) eng.render(still ? .3 : ((performance.now() - t0) / (state.loop * 1000)) % 1); };
    const tick = t => { raf = 0; if (!on || !ready) return; eng.render(((t - t0) / (state.loop * 1000)) % 1); if (!still) raf = requestAnimationFrame(tick); };
    const start = async () => {
      if (!eng) { try { eng = new L.Engine(c); } catch (e) { return; } eng.quality = .5; t0 = performance.now();
        if (state.light === 'image' && d.photo) { const im = new Image(); im.src = d.photo; try { await im.decode(); eng.setImage(im); const b = c.parentElement.getBoundingClientRect(); state.lsize = Math.max(1, (b.width / b.height) / (im.naturalWidth / im.naturalHeight)) * 1.04; } catch (e) { return; } }
        eng.setState(state); ready = true; fit(); c.classList.add('is-lit'); new ResizeObserver(fit).observe(c.parentElement);
        if ('themed' in d) new MutationObserver(() => { const keep = state.lsize; state = L.fill(pick()); if (state.light === 'image') state.lsize = keep; eng.setState(state); fit(); }).observe(root, { attributes: true, attributeFilter: ['data-nx-theme'] }); }
      if (!raf && !still) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) start(); }, { rootMargin: '300px' }).observe(c);
  });
})();
