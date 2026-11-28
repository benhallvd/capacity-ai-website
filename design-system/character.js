(() => {
  const MARK = 'M287.74,1196.66h470.67l-212.19,315.84h313.72l140.15-208.88,140.33,208.88h313.72l-212.19-315.84h470.32l-171.07-254h-298.7l149.08-222.18-157.13-232.97-234.35,348.92-234.35-348.92-157.13,232.97,149.26,222.18h-298.89l-171.25,254Z';

  const PARTS = {
    earL: { pts: '765.75,487.51 1156.9,1070 843.4,1070 608.62,720.48', axis: 'x', at: 942.66 },
    earR: { pts: '1234.45,487.51 843.3,1070 1156.8,1070 1391.58,720.48', axis: 'x', at: 942.66 },
    armL: { pts: '287.74,1196.66 458.99,942.66 880,942.66 880,1196.66', axis: 'y', at: 758 },
    armR: { pts: '1120,942.66 1541.2,942.66 1712.27,1196.66 1120,1196.66', axis: 'y', at: 1242 },
    legL: { pts: '843.3,1070 1156.8,1070 859.94,1512.5 546.22,1512.5', axis: 'x', at: 1196.66 },
    legR: { pts: '843.4,1070 1156.9,1070 1454.14,1512.5 1140.42,1512.5', axis: 'x', at: 1196.66 },
  };
  const VB = [150, 280, 1700, 1330];
  const FEET = [1000, 1512];
  const EYE_Y = 1052;
  const SPIN_C = [1000, 1070];
  const INK = '#0a0a0a', BLUE = '#1b63f8', WHITE = '#ffffff';
  const BEAT = 60 / 124;
  const D2R = Math.PI / 180;

  const settings = { fill: 'blue', corners: 'soft' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -1e4, y: -1e4, t: -1e9 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now() / 1000; }, { passive: true });

  let uid = 0;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const env = (c, a, b, r = 0.25) => clamp(Math.min((c - a) / r, (b - c) / r), 0, 1);
  const sm = (x) => x * x * (3 - 2 * x);

  const LIGHT = [
    { at: [104, 82], size: [44, 52], c: '#1fc3f5', stop: 72 },
    { at: [22, 104], size: [60, 56], c: '#0512e8', stop: 74 },
    { at: [4, 60], size: [44, 48], c: '#6f52f0', stop: 76 },
    { at: [20, 4], size: [46, 52], c: '#cfeaff', stop: 78 },
  ];

  const QR = (() => {
    let s = '';
    const bits = '1110111100010110101111101000111011110110010111001101101110100';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      const finder = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      if (finder || bits[r * 7 + c] === '1') s += `<rect x="${-46 + c * 13.2}" y="${-200 + r * 13.2}" width="12" height="12"/>`;
    }
    return s;
  })();

  const TINT = '#cfe0ff', METAL = '#c8ced9', SHADE = '#e7ebf2';
  const propsFor = (id) => ({
    shaker: `<g data-shakefx fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"><path d="M-96 -150Q-118 -60 -96 30"/><path d="M96 -150Q118 -60 96 30"/></g>
      <path fill="${METAL}" d="M-58 -120H58L44 70Q0 84 -44 70Z"/><path fill="${WHITE}" d="M-34 -110H-14L-20 62H-32Z"/>
      <rect fill="${BLUE}" x="-62" y="-136" width="124" height="22" rx="8"/><path fill="${INK}" d="M-50 -136H50L32 -204H-32Z"/><rect fill="${INK}" x="-18" y="-244" width="36" height="46" rx="12"/>`,
    phone: `<rect fill="${INK}" x="-80" y="-262" width="160" height="312" rx="30"/><rect fill="${WHITE}" x="-64" y="-244" width="128" height="258" rx="16"/>
      <g data-qr fill="${INK}">${QR}</g><rect data-scan fill="${BLUE}" x="-58" y="-200" width="116" height="9" rx="4"/>
      <path data-tick fill="none" stroke="${BLUE}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" d="M-38 -140L-10 -112L42 -170"/>`,
    tube: `<clipPath id="tc-${id}"><rect x="-30" y="-228" width="60" height="252" rx="30"/></clipPath>
      <rect x="-38" y="-236" width="76" height="268" rx="38" fill="${WHITE}" stroke="${INK}" stroke-width="12"/>
      <g clip-path="url(#tc-${id})"><path data-liquid fill="${BLUE}"/></g>
      <path d="M-14 -196V-70" stroke="${WHITE}" stroke-width="10" stroke-linecap="round" opacity=".85"/>
      <rect x="-54" y="-254" width="108" height="30" rx="13" fill="${INK}"/><g data-bubbles fill="${BLUE}"><circle/><circle/><circle/><circle/><circle/></g>`,
    magnifier: `<path d="M0 0L30 -112" stroke="${INK}" stroke-width="32" stroke-linecap="round"/><path d="M22 -84L32 -120" stroke="${BLUE}" stroke-width="44" stroke-linecap="round"/>
      <circle cx="58" cy="-210" r="86" fill="${TINT}" fill-opacity=".55"/><g data-mglint><path d="M-2 -228A62 62 0 0 1 36 -268" stroke="${WHITE}" stroke-width="15" fill="none" stroke-linecap="round"/></g>
      <circle cx="58" cy="-210" r="88" fill="none" stroke="${INK}" stroke-width="24"/>`,
    envelope: `<g data-trail fill="${BLUE}">${'<circle/>'.repeat(6)}</g><g data-env><g data-envflip>
      <rect x="-112" y="-202" width="224" height="154" rx="18" fill="${WHITE}" stroke="${INK}" stroke-width="12"/>
      <path d="M-102 -190L0 -116L102 -190" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="52" y="-180" width="34" height="34" rx="7" fill="${BLUE}"/></g></g>`,
    chart: `<path d="M8 -4L28 -92" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><rect x="-42" y="-346" width="334" height="270" rx="26" fill="${INK}"/><rect x="-26" y="-330" width="302" height="238" rx="14" fill="${WHITE}"/>
      <rect x="-6" y="-126" width="262" height="8" rx="4" fill="${SHADE}"/><g data-bars fill="${BLUE}"><rect/><rect/><rect/></g>
      <path data-trend d="M8 -168L96 -212L168 -196L252 -290" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
      <path data-trendhead d="M222 -292L254 -292L254 -260" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,

    megaphone: `<g transform="scale(8.5) translate(-13 -38)"><path fill="${INK}" fill-rule="evenodd" d="M5 18H17L35 6V42L17 30H5Z M9 33H18V44H16.33Z"/><path fill="${BLUE}" d="M38 13H43V35H38Z"/>
      <g data-waves fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round"><path/><path/><path/></g></g>`,
  });
  const EDGE = 1300;
  const PROP_SCALE = { shaker: 1.55, phone: 1.55, tube: 1.3, magnifier: 1.25, envelope: 1.2, chart: 1.3 };
  const CONF = 22;
  const fract = (x) => x - Math.floor(x);

  function svgFor(id, plush) {
    const polys = Object.entries(PARTS).map(([k, p]) => `<polygon data-part="${k}" points="${p.pts}"/>`).join('');
    const grads = LIGHT.map((g, i) => `
      <radialGradient id="lg${i}-${id}" gradientUnits="objectBoundingBox" cx="0" cy="0" r="1"
        gradientTransform="translate(${g.at[0] / 100} ${g.at[1] / 100}) scale(${g.size[0] / 100} ${g.size[1] / 100})">
        <stop offset="0" stop-color="${g.c}"/><stop offset="${g.stop / 100}" stop-color="${g.c}" stop-opacity="0"/>
      </radialGradient>`).join('');
    const box = 'x="240" y="440" width="1520" height="1120"';
    const big = 'x="0" y="0" width="2000" height="2000"';
    const eye = (i) => `<g data-eye="${i}"><rect data-pill fill="${WHITE}"/><path data-lid fill="${WHITE}"/><path data-arc fill="none" stroke="${WHITE}" stroke-linecap="round"/></g>`;
    const plushFilter = plush ? `
        <filter id="pl-${id}" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="46" result="b"/>
          <feDiffuseLighting in="b" surfaceScale="30" diffuseConstant="1.32" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
          <feComposite in="d" in2="SourceAlpha" operator="in" result="dm"/>
          <feBlend in="SourceGraphic" in2="dm" mode="multiply" result="sh"/>
          <feSpecularLighting in="b" surfaceScale="30" specularConstant=".5" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="55"/></feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="sm"/>
          <feComposite in="sh" in2="sm" operator="arithmetic" k2="1" k3=".55" result="lit"/>
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="n"/>
          <feColorMatrix in="n" type="saturate" values="0" result="g"/>
          <feComposite in="g" in2="SourceAlpha" operator="in" result="gm"/>
          <feBlend in="lit" in2="gm" mode="soft-light"/>
        </filter>
        <filter id="ps-${id}" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="30"/></filter>` : '';
    return `<svg viewBox="${VB.join(' ')}" role="img" aria-label="Capacity character">
      <defs>
        <g id="parts-${id}">${polys}</g>
        <mask id="m-${id}" maskUnits="userSpaceOnUse" ${big}>
          <g data-spin><use href="#parts-${id}" data-maskuse fill="#fff" stroke="#fff" stroke-linejoin="round"/></g>
        </mask>
        ${grads}
        <filter id="gr-${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
          <feColorMatrix in="n" type="saturate" values="0" result="g"/>
          <feBlend in="SourceGraphic" in2="g" mode="soft-light"/>
        </filter>
        ${plushFilter}
      </defs>
      ${plush ? `<ellipse cx="1000" cy="1560" rx="640" ry="46" fill="#000" opacity=".26" filter="url(#ps-${id})"/>` : ''}
      <g data-fx="speed">${`<path stroke="${BLUE}" stroke-width="24" stroke-linecap="round" fill="none"/>`.repeat(6)}</g>
      <clipPath id="cp-${id}"><rect data-cliprect x="-1000" y="-1000" width="4000" height="4000"/></clipPath>
      <g clip-path="url(#cp-${id})">
      <g data-rig>
        <g data-outline style="display:none"><use href="#parts-${id}" fill="${INK}" stroke="${INK}" stroke-linejoin="round" stroke-width="74"/></g>
        <g ${plush ? `filter="url(#pl-${id})"` : ''}>
          <g mask="url(#m-${id})">
            <rect data-fill="flat" ${big}/>
            <g data-fill="light" filter="url(#gr-${id})">
              <rect ${big} fill="#2563ff"/>
              ${LIGHT.map((_, i) => `<rect ${box} fill="url(#lg${i}-${id})"/>`).join('')}
            </g>
          </g>
        </g>
        ${plush ? `<path d="${MARK}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="6" stroke-dasharray="20 14" stroke-linejoin="round"/>` : ''}
        <g data-eyes>${eye(0)}${eye(1)}</g>
        <g data-scroll style="display:none">
          <g data-sheet>
            <clipPath id="sc-${id}"><rect data-sclip x="700" y="1150" width="600" height="10"/></clipPath>
            <rect data-paper x="700" y="1150" width="600" height="10" fill="${WHITE}" stroke="${INK}" stroke-width="10"/>
            <g clip-path="url(#sc-${id})"><g data-lines fill="#c9ced8">${Array.from({ length: 22 }, (_, i) => `<rect x="760" y="${1214 + i * 44}" width="${[460, 380, 430, 300, 400][i % 5]}" height="16" rx="8"/>`).join('')}</g></g>
            <g data-rollb><rect x="680" y="-24" width="640" height="48" rx="24" fill="${INK}"/></g>
          </g>
          <rect x="666" y="1124" width="668" height="54" rx="27" fill="${INK}"/>
        </g>
        <g data-monocle style="display:none"><path data-mchain fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-dasharray="0 24"/>
          <circle data-mlens r="92" fill="${TINT}" fill-opacity=".5"/><path data-mglint fill="none" stroke="${WHITE}" stroke-width="13" stroke-linecap="round"/>
          <circle data-mring r="100" fill="none" stroke="${INK}" stroke-width="18"/></g>
        <g data-bulb style="display:none">
          <g data-rays stroke="${BLUE}" stroke-width="22" stroke-linecap="round">${'<path/>'.repeat(5)}</g>
          <path data-glass d="M1000 430C1056 430 1096 470 1096 524C1096 562 1074 588 1060 608C1052 620 1050 632 1050 644H950C950 632 948 620 940 608C926 588 904 562 904 524C904 470 944 430 1000 430Z"/>
          <rect x="950" y="654" width="100" height="22" rx="11" fill="${INK}"/><rect x="966" y="684" width="68" height="20" rx="10" fill="${INK}"/>
          <path data-glint d="M942 522Q946 480 982 466" stroke="${WHITE}" stroke-width="16" fill="none" stroke-linecap="round"/>
        </g>
        <g data-prop="phones" style="display:none">
          <path data-band fill="none" stroke="${INK}" stroke-width="54" stroke-linecap="round"/>
          <rect data-cup="L" fill="${INK}" x="-180" y="-84" width="360" height="168" rx="72"/>
          <rect data-cup="R" fill="${INK}" x="-180" y="-84" width="360" height="168" rx="72"/>
          <rect data-cupdot="L" fill="${BLUE}" x="-60" y="-14" width="120" height="28" rx="14"/>
          <rect data-cupdot="R" fill="${BLUE}" x="-60" y="-14" width="120" height="28" rx="14"/>
        </g>
        ${Object.entries(propsFor(id)).map(([k, v]) => `<g data-prop="${k}" style="display:none">${v}</g>`).join('')}
      </g>
      </g>
      <g data-decks style="display:none">
        <path fill="${INK}" d="M340 1236H1660L1700 1492H300Z"/>
        <ellipse cx="1330" cy="1302" rx="270" ry="80" fill="${BLUE}"/>
        <ellipse cx="1330" cy="1300" rx="242" ry="70" fill="#1c1c1c"/>
        <ellipse cx="1330" cy="1300" rx="170" ry="49" fill="none" stroke="#3a3a3a" stroke-width="6"/>
        <ellipse cx="1330" cy="1300" rx="72" ry="21" fill="${BLUE}"/>
        <circle data-marker r="13" fill="${WHITE}"/>
        <path d="M1640 1248L1520 1290" stroke="${WHITE}" stroke-width="10" stroke-linecap="round"/>
        <rect x="430" y="1262" width="16" height="70" rx="8" fill="#3a3a3a"/><rect x="520" y="1262" width="16" height="70" rx="8" fill="#3a3a3a"/>
        <rect data-fader="0" x="414" width="48" height="22" rx="6" fill="${WHITE}"/><rect data-fader="1" x="504" width="48" height="22" rx="6" fill="${WHITE}"/>
        <circle cx="640" cy="1272" r="16" fill="${BLUE}"/><circle cx="700" cy="1272" r="16" fill="#3a3a3a"/><circle cx="640" cy="1322" r="16" fill="#3a3a3a"/><circle cx="700" cy="1322" r="16" fill="#3a3a3a"/>
      </g>
      <rect data-ledge x="160" y="${EDGE}" width="1680" height="14" rx="7" fill="#e4e4e4" style="display:none"/>
      <g data-fx="confetti">${Array.from({ length: CONF }, (_, i) => `<polygon points="-42,-15 18,-15 42,15 -18,15" fill="${[BLUE, INK, '#9dbcfd'][i % 3]}" style="display:none"/>`).join('')}</g>
    </svg>`;
  }

  class Spring {
    constructor(v = 0, k = 120, z = 0.8) { this.x = v; this.v = 0; this.t = v; this.k = k; this.c = 2 * Math.sqrt(k) * z; }
    step(dt) {
      const n = 2, h = dt / n;
      for (let i = 0; i < n; i++) { const a = this.k * (this.t - this.x) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
      return this.x;
    }
  }

  function hopCurve(p) {
    if (p < 0.18) { const q = sm(p / 0.18); return { ty: 0, sx: 1 + 0.025 * q, sy: 1 - 0.045 * q }; }
    if (p < 0.7) { const q = (p - 0.18) / 0.52; const s = Math.abs(Math.cos(q * Math.PI)); return { ty: -185 * Math.sin(q * Math.PI), sx: 1 - 0.012 * s, sy: 1 + 0.025 * s }; }
    const q = Math.sin(((p - 0.7) / 0.3) * Math.PI); return { ty: 0, sx: 1 + 0.02 * q, sy: 1 - 0.035 * q };
  }

  const PIV = {
    earL: { o: [914.65, 942.66], a: [-0.5574, -0.8303], L: 408 },
    earR: { o: [1085.35, 942.66], a: [0.5574, -0.8303], L: 408 },
    armL: { o: [758, 1069.66], a: [-1, 0], L: 385 },
    armR: { o: [1242, 1069.66], a: [1, 0], L: 385 },
    legL: { o: [915.05, 1196.66], a: [-0.5571, 0.8304], L: 380 },
    legR: { o: [1084.95, 1196.66], a: [0.5571, 0.8304], L: 380 },
  };

  class Critter {
    constructor(el) {
      this.el = el; this.id = ++uid; this.state = el.dataset.state || 'idle';
      this.plush = el.hasAttribute('data-plush');
      this.roam = el.hasAttribute('data-roam') && !reduce;
      el.innerHTML = svgFor(this.id, this.plush);
      const q = (s) => el.querySelector(s);
      this.svg = q('svg'); this.rig = q('[data-rig]'); this.maskUse = q('[data-maskuse]'); this.spinG = q('[data-spin]');
      this.flat = q('[data-fill="flat"]'); this.light = q('[data-fill="light"]');
      this.parts = {}; el.querySelectorAll('[data-part]').forEach((p) => { this.parts[p.dataset.part] = p; });
      this.props = {}; el.querySelectorAll('[data-prop]').forEach((p) => { this.props[p.dataset.prop] = p; });
      this.eyes = [...el.querySelectorAll('[data-eye]')].map((g) => ({ pill: g.querySelector('[data-pill]'), lid: g.querySelector('[data-lid]'), arc: g.querySelector('[data-arc]') }));
      this.band = q('[data-band]'); this.cups = [q('[data-cup="L"]'), q('[data-cup="R"]')]; this.cupDots = [q('[data-cupdot="L"]'), q('[data-cupdot="R"]')];
      this.scan = q('[data-scan]'); this.tick = q('[data-tick]'); this.qr = q('[data-qr]');
      this.speed = [...el.querySelectorAll('[data-fx="speed"] path')];
      this.conf = [...el.querySelectorAll('[data-fx="confetti"] polygon')];
      this.waves = [...el.querySelectorAll('[data-waves] path')];
      this.clipRect = q('[data-cliprect]'); this.ledge = q('[data-ledge]');
      this.decks = q('[data-decks]'); this.marker = q('[data-marker]'); this.faders = [q('[data-fader="0"]'), q('[data-fader="1"]')];
      this.confT0 = -1e9; this.flyK = 0;
      this.outline = q('[data-outline]');
      this.scrollG = q('[data-scroll]'); this.sclip = q('[data-sclip]'); this.paper = q('[data-paper]'); this.slines = q('[data-lines]');
      this.sheet = q('[data-sheet]'); this.rollBG = q('[data-rollb]');
      this.mlens = q('[data-mlens]'); this.mglint = q('[data-mglint]');
      this.liquid = q('[data-liquid]'); this.mgl = q('[data-mglint]'); this.lensGlint = q('[data-prop="magnifier"] [data-mglint]');
      this.shakefx = q('[data-shakefx]'); this.envflip = q('[data-envflip]'); this.trail = [...el.querySelectorAll('[data-trail] circle')];
      this.trend = q('[data-trend]'); this.trendHead = q('[data-trendhead]');
      this.mono = q('[data-monocle]'); this.mring = q('[data-mring]'); this.mchain = q('[data-mchain]');
      this.bulb = q('[data-bulb]'); this.glass = q('[data-glass]'); this.glint = q('[data-glint]'); this.rays = [...el.querySelectorAll('[data-rays] path')];
      this.bubbles = [...el.querySelectorAll('[data-bubbles] circle')]; this.env = q('[data-env]'); this.barsEl = [...el.querySelectorAll('[data-bars] rect')];

      const sp = (k, z, v = 0) => new Spring(v, k, z);
      this.s = {

        earL: sp(55, 0.42), earR: sp(55, 0.42), armL: sp(75, 0.6), armR: sp(75, 0.6),
        legL: sp(110, 0.75), legR: sp(110, 0.75), lean: sp(50, 0.62),
        lx: sp(240, 0.92), ly: sp(240, 0.92), eyeScale: sp(160, 0.9, 1), sink: sp(40, 0.95, 1),
        spin: sp(30, 0.5), morph: sp(70, 0.95), prop: sp(80, 0.55),
        rot: sp(45, 0.62), ty: sp(45, 0.72),

        bulbPop: sp(240, 0.28, 1), chain: sp(28, 0.14), sway: sp(36, 0.22), slosh: sp(90, 0.18), envPop: sp(260, 0.3, 1),
      };
      this.blinkAt = rand(0.6, 3); this.blinkStart = -1; this.twitchAt = rand(2, 5);
      this.wanderAt = 0; this.wander = [0, 0]; this.hopStart = -1; this.happyUntil = -1; this.wakeUntil = -1;
      this.cycle0 = rand(0, 2); this.lastCycle = -1; this.visible = true; this.seed = Math.random() * 10;
      this.x = 0; this.vx = 0; this.tx = 0; this.phase = 0; this.dir = 1; this.roamAt = 2.5;
      this.sit = el.hasAttribute('data-sit');

      this.base = {}; this.even = {}; this.lastMorph = 0;
      const ANG = { earL: -120, earR: -60, armL: 180, armR: 0, legL: 120, legR: 60 }, W = 258, L = 610, BACK = 80;
      for (const k in PARTS) {
        const pts = PARTS[k].pts.split(' ').map((q) => q.split(',').map(Number));
        const d = [Math.cos(ANG[k] * D2R), Math.sin(ANG[k] * D2R)], n = [-d[1], d[0]];
        this.base[k] = pts;
        this.even[k] = pts.map(([x, y]) => {
          const v = [x - SPIN_C[0], y - SPIN_C[1]];
          const tip = v[0] * d[0] + v[1] * d[1] > 300, side = Math.sign(v[0] * n[0] + v[1] * n[1]);
          const r = tip ? L : -BACK;
          return [SPIN_C[0] + d[0] * r + n[0] * side * W / 2, SPIN_C[1] + d[1] * r + n[1] * side * W / 2];
        });
      }
      this.applyLook();
      el.addEventListener('click', (e) => { e.stopPropagation(); this.poke(); });
    }
    setState(s) {

      if (s !== this.state) { this.s.sink.v -= 0.5; this.blinkAt = (this.t || 0) + 0.04; }
      this.state = s; this.cycle0 = this.t || 0; this.lastCycle = -1; this.hopStart = -1; this.happyUntil = -1; this.roamAt = (this.t || 0) + 0.3;
      this.s.spin.t = Math.round(this.s.spin.x / 360) * 360;
    }
    poke() {
      const t = this.t || 0;
      if (this.state === 'sleep') { this.wakeUntil = t + 2.6; this.blinkStart = t + 0.3; if (this.plush) this.hopStart = t; return; }
      this.hopStart = t; this.happyUntil = t + 0.95;
    }
    walkTo(px) { this.tx = clamp(px, -this.range(), this.range()); }
    range() { const c = this.el.parentElement.clientWidth, w = this.el.clientWidth; return Math.max(0, (c - w) / 2 - 24); }
    applyLook() {
      this.maskUse.setAttribute('stroke-width', this.plush ? 120 : settings.corners === 'soft' ? 46 : 0);
      const fill = this.el.dataset.fill || settings.fill, light = fill === 'light';
      this.light.style.display = light ? '' : 'none';
      this.flat.style.display = light ? 'none' : '';
      this.flat.setAttribute('fill', fill === 'black' ? INK : fill === 'white' ? WHITE : BLUE);

      const ol = this.el.dataset.outline, u = this.outline.firstElementChild;
      u.setAttribute('fill', ol === 'white' ? WHITE : INK); u.setAttribute('stroke', ol === 'white' ? WHITE : INK);
      u.setAttribute('stroke-width', ol === 'white' ? 170 : 74);
    }
    pointerLook() {
      const r = this.svg.getBoundingClientRect();
      const ex = r.left + ((1000 - VB[0]) / VB[2]) * r.width;
      const ey = r.top + ((EYE_Y - VB[1]) / VB[3]) * r.height;
      return [Math.tanh((pointer.x - ex) / 320), Math.tanh((pointer.y - ey) / 260)];
    }

    bendTables() {
      const B = this.bendNow; B.tab = {};
      for (const k in PIV) {
        const b = PIV[k], n = 28, U = b.L * 1.3, du = U / n, ph = [], cx = [0], cy = [0];
        const th = B.ang[k] * D2R, lg = B.lag[k] * D2R;
        for (let i = 0; i <= n; i++) { const s = (i * du) / b.L; ph.push(th * sm(clamp(s / 0.22, 0, 1)) + lg * s * s); }
        for (let i = 1; i <= n; i++) {
          const a0 = ph[i - 1], a1 = ph[i];
          cx.push(cx[i - 1] + du * 0.5 * (Math.cos(a0) + Math.cos(a1)));
          cy.push(cy[i - 1] + du * 0.5 * (Math.sin(a0) + Math.sin(a1)));
        }
        B.tab[k] = { du, n, ph, cx, cy };
      }
    }
    bendPt(k, x, y) {
      const b = PIV[k], B = this.bendNow;
      const rx = x - b.o[0], ry = y - b.o[1], u = rx * b.a[0] + ry * b.a[1];
      if (!B || !B.tab || u <= 0) return [x, y, 0];
      const v = rx * b.a[1] - ry * b.a[0];
      const T = B.tab[k], f = Math.min(u / T.du, T.n - 1e-6), i = Math.floor(f), w = f - i;
      const lu = T.cx[i] + (T.cx[i + 1] - T.cx[i]) * w, lv = T.cy[i] + (T.cy[i + 1] - T.cy[i]) * w;
      const ph = T.ph[i] + (T.ph[i + 1] - T.ph[i]) * w, extra = Math.max(0, u - T.du * T.n);

      const pu = lu + extra * Math.cos(ph) - v * Math.sin(ph), pv = lv + extra * Math.sin(ph) + v * Math.cos(ph);

      const ax = b.a[0], ay = b.a[1];
      const lx = pu * ax + pv * ay, ly = pu * ay - pv * ax;
      const ra = sm(clamp(u / b.L / 0.22, 0, 1));
      return [b.o[0] + lx, b.o[1] + ly - (B.lift[k] || 0) * ra, -ph / D2R];
    }
    bendPoly(k, corners) {
      const out = [], n = corners.length, N = 8;
      for (let i = 0; i < n; i++) {
        const [x0, y0] = corners[i], [x1, y1] = corners[(i + 1) % n];
        for (let j = 0; j < N; j++) { const f = j / N, [x, y] = this.bendPt(k, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); out.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
      }
      return out.join(' ');
    }

    waveArm(c, a, b, tg, off, ph) {
      const k = sm(env(c, a, b, 0.4)), dip = c > a - 0.15 && c < a + 0.12 ? -6 : 0, w = ph ?? c;
      tg.armR = 36 * k + dip; off.armR = 9 * k * Math.sin(w * 8.5);
      tg.armL = 6 * k; tg.lean = -2.5 * k; tg.earL = -4 * k; tg.earR = -2 * k;
      off.earR = 3 * k * Math.sin(w * 8.5 - 0.9);
      return k;
    }
    cycle(ct, len) { const k = Math.floor(ct / len); const fresh = k !== this.lastCycle; this.lastCycle = k; return { k, c: ct - k * len, fresh }; }
    spinTo(k, c) { this.s.spin.t = c < 0.3 ? k * 360 - 20 : (k + 1) * 360; this.s.morph.t = env(c, 0, 1.35, 0.22); }

    update(t, dt) {
      this.t = t;
      const S = this.s, st = this.state, ct = t - this.cycle0;
      const asleep = st === 'sleep' && t > this.wakeUntil;
      let expr = 'open';

      const tg = { lx: 0, ly: 0, earL: 0, earR: 0, armL: 0, armR: 0, legL: 0, legR: 0, lean: 0, eyeScale: 1, sink: 1, prop: 0, morph: 0, rot: 0, ty: 0 };
      const off = { armL: 0, armR: 0, earL: 0, earR: 0, lean: 0, ty: 0, sx: 1, sy: 1, rot: 0, legL: 0, legR: 0 };
      let prop = null, roamMode = null;
      this.flyK = 0; this.onDecks = false;
      let monocle = false, bulb = false;
      this.scrollLen = -1;
      this.squint = 0; this.glow = 0; this.clipY = null; this.ledgeOn = false; this.envFly = -1; this.envPop = 1; this.bars = null;

      const recent = t - pointer.t < 3;
      let look;
      if (recent) look = this.pointerLook();
      else {
        if (t > this.wanderAt) { this.wander = [rand(-0.7, 0.7), rand(-0.45, 0.35)]; this.wanderAt = t + rand(1.4, 3.4); }
        look = this.wander;
      }

      if (!asleep && !reduce) {
        tg.lean = 0.7 * Math.sin(t * 0.7 + this.seed);
        tg.earL = 1 * Math.sin(t * 1.1 + this.seed); tg.earR = 1 * Math.sin(t * 0.95 + this.seed * 2);
      }
      let breathRate = 3.6, breathAmt = 0.012, blinkGap = [2, 5.5];

      switch (st) {
        case 'idle': {
          [tg.lx, tg.ly] = look; roamMode = 'wander';
          if (t > this.twitchAt) { S[Math.random() < 0.5 ? 'earL' : 'earR'].v += rand(45, 70); this.twitchAt = t + rand(3, 7); }

          if (!this.fidgetAt) this.fidgetAt = t + rand(2, 4);
          if (t > this.fidgetAt && !this.roamWalking) {
            this.fidget = { kind: ['bounce', 'stretch', 'look', 'wiggle'][Math.floor(Math.random() * 4)], t0: t };
            this.fidgetAt = t + rand(5, 8);
            if (this.fidget.kind === 'bounce') { this.hopStart = t; this.happyUntil = t + 0.8; }
          }
          const f = this.fidget, fc = f ? t - f.t0 : 99;
          if (f && f.kind === 'stretch' && fc < 2.6) {
            const k = sm(env(fc, 0, 2.6, 0.7));
            tg.armL = tg.armR = 30 * k; tg.earL = tg.earR = -9 * k; tg.sink = 1 + 0.03 * k; tg.ly = -0.5 * k;
            if (k > 0.7) expr = 'happy';
          }
          if (f && f.kind === 'look' && fc < 2.4) {
            tg.lx = fc < 1.1 ? -0.9 : 0.9; tg.ly = -0.1; tg.lean = tg.lx * 2.5;
          }
          if (f && f.kind === 'wiggle' && fc < 1.3) {
            const k = sm(env(fc, 0, 1.3, 0.25));
            off.earL = 9 * k * Math.sin(fc * 15); off.earR = 9 * k * Math.sin(fc * 15 + Math.PI); expr = 'happy';
          }
          break;
        }
        case 'walk':
          [tg.lx, tg.ly] = look; roamMode = 'pace';
          break;
        case 'listening':
          [tg.lx, tg.ly] = recent ? look : [0, -0.1];
          tg.earL = tg.earR = -7; tg.eyeScale = 1.08; tg.lean = tg.lx * 3; breathRate = 2.6;
          break;
        case 'thinking': {
          const ph = (ct * 0.8) % 1;
          tg.lx = ph < 0.8 ? -0.75 + 1.5 * ease(ph / 0.8) : 0.75 - 1.5 * ease((ph - 0.8) / 0.2);
          tg.ly = 0.2 + 0.18 * (Math.floor(ct * 0.8) % 3);
          tg.earL = -3; tg.earR = 9; tg.lean = -2; tg.eyeScale = 0.94; blinkGap = [3, 6];
          break;
        }
        case 'answer': {
          tg.lx = look[0] * 0.3; tg.ly = look[1] * 0.3;
          const { fresh } = this.cycle(ct, 3);
          if (fresh) { this.hopStart = t; this.happyUntil = t + 1.1; }
          break;
        }
        case 'wave': {
          [tg.lx, tg.ly] = look;
          this.waveArm(ct % 3.6, 0.2, 2.3, tg, off);
          if (env(ct % 3.6, 0.2, 2.3, 0.35) > 0.4) expr = 'happy';
          break;
        }
        case 'spin': {
          const { k, c } = this.cycle(ct, 3);
          this.spinTo(k, c);
          tg.armL = tg.armR = 12 * env(c, 0.2, 1.6, 0.3);
          tg.lx = clamp(S.spin.v / 700, -1, 1) * 0.8;
          if (c > 1.5 && c < 2.4) expr = 'happy';
          break;
        }
        case 'sad': {

          const c = ct % 4.6, sigh = sm(env(c, 0.6, 2, 0.6));
          tg.earL = tg.earR = 15 - 6 * sigh; tg.armL = tg.armR = -10 + 3 * sigh; tg.sink = 0.95 + 0.035 * sigh;
          tg.lx = look[0] * 0.2; tg.ly = 0.6 - 0.25 * sigh; tg.eyeScale = 0.98; tg.lean = 0;
          breathRate = 4.6; breathAmt = 0.008; blinkGap = [2.5, 5];
          expr = 'sad';
          break;
        }
        case 'sleep':
          if (asleep) {
            expr = 'sleep'; tg.earL = tg.earR = 9; tg.armL = tg.armR = -7; tg.sink = 0.955;
            breathRate = 5; breathAmt = 0.026; tg.ly = 0.3;
            if (this.plush) { tg.earL = tg.earR = tg.armL = tg.armR = 0; tg.sink = 1; breathAmt = 0.014; }
          } else { [tg.lx, tg.ly] = look; tg.eyeScale = 0.92; }
          break;

        case 'shake': {
          prop = 'shaker';
          const c = ct % 3, k = sm(env(c, 0, 1.8, 0.3)), w = ct * 24;
          tg.armR = 22; off.armR = k * 6 * Math.sin(w); off.lean = k * 1.4 * Math.sin(w + 0.5);
          off.sy = 1 - k * 0.012 * Math.sin(w * 2);
          tg.prop = 0; this.propJig = k * 15 * Math.sin(w - 0.7);
          if (k > 0.2) { tg.lx = 0.65; tg.ly = -0.15; } else { [tg.lx, tg.ly] = look; }
          if (c > 1.9 && c < 2.7) expr = 'happy';
          if (k > 0.5 && Math.random() < 0.3) { S.earL.v += rand(-40, 40); S.earR.v += rand(-40, 40); }
          break;
        }
        case 'dj': {
          prop = 'phones';
          const bp = (ct / BEAT) % 1, pulse = Math.pow(0.5 + 0.5 * Math.cos(bp * Math.PI * 2), 2);
          const bar = Math.floor(ct / (BEAT * 4));
          off.sy = 1 - 0.022 * pulse; off.sx = 1 + 0.01 * pulse;
          tg.ly = 0.1 + 0.3 * pulse; tg.lx = 0.15 * Math.sin((ct / (BEAT * 8)) * Math.PI * 2);
          tg.lean = 2.2 * Math.sin((ct / (BEAT * 2)) * Math.PI * 2);
          tg.armR = bar % 2 === 0 ? 28 : 4; off.armR = bar % 2 === 0 ? 4 * pulse : 0;
          tg.earL = tg.earR = -3 + 3 * pulse;
          expr = 'happy';
          break;
        }
        case 'decks': {

          prop = 'phones'; this.onDecks = true;
          const bp = (ct / BEAT) % 1, pulse = Math.pow(0.5 + 0.5 * Math.cos(bp * Math.PI * 2), 2);
          const beatN = Math.floor(ct / BEAT), bar = Math.floor(beatN / 4), inBar = beatN % 4;
          off.sy = 1 - 0.02 * pulse; off.sx = 1 + 0.01 * pulse;
          tg.lean = 1.6 * Math.sin((ct / (BEAT * 2)) * Math.PI * 2);
          const pump = bar % 2 === 1;
          tg.armL = pump ? 28 : -24; off.armL = pump ? 4 * pulse : 0;
          const scratch = !pump && inBar >= 2;
          tg.armR = -26; off.armR = scratch ? 2 * Math.sin(ct * 22) : 0;
          this.scratch = scratch ? 0.9 * Math.sin(ct * 22) : 0;
          tg.earL = tg.earR = -2 + 3 * pulse;
          tg.lx = pump ? 0 : 0.3; tg.ly = pump ? -0.1 : 0.55;
          if (pump) expr = 'happy';
          break;
        }
        case 'door': {
          prop = 'phone';
          const c = ct % 3.4, scanning = c < 1.7;
          tg.armR = 20;
          this.scanY = -206 + 160 * (0.5 - 0.5 * Math.cos((c / 0.85) * Math.PI));
          this.scanOn = scanning; this.tickOn = c >= 1.7 && c < 3.1;
          if (scanning) { tg.lx = 0.8; tg.ly = -0.05; tg.lean = 1.5; }
          else { tg.lx = look[0] * 0.4; tg.ly = c < 2.05 ? 0.55 : look[1] * 0.4; }
          if (c > 1.85 && c < 2.7) expr = 'happy';
          break;
        }

        case 'launch': {

          if (ct < 0.7) {
            const k = sm(clamp(ct / 0.5, 0, 1));
            tg.sink = 1 - 0.09 * k; tg.armL = tg.armR = -12 * k; tg.earL = tg.earR = 8 * k;
            tg.lx = 0.3; tg.ly = -0.35; tg.eyeScale = 0.92;
          } else {
            const w = (ct / 0.3) * Math.PI * 2;
            this.flyK = sm(clamp((ct - 0.7) / 0.45, 0, 1));
            tg.rot = 7; tg.ty = -130;
            tg.armL = tg.armR = -34; off.armL = 2.5 * Math.sin(w); off.armR = 2.5 * Math.sin(w + 1.3);
            tg.legL = 13; tg.legR = -13; off.legL = 1.5 * Math.sin(w + 0.6); off.legR = 1.5 * Math.sin(w + 1.9);
            tg.earL = tg.earR = 8; off.earL = 1.5 * Math.sin(w + 0.3); off.earR = 1.5 * Math.sin(w + 1.6);
            off.ty = 16 * Math.sin((ct / 2.4) * Math.PI * 2); off.rot = 1.4 * Math.sin((ct / 1.2) * Math.PI * 2);
            tg.lx = 0.25; tg.ly = -0.7; tg.lean = 0;
            breathAmt = 0; blinkGap = [3, 6];
          }
          break;
        }
        case 'celebrate': {
          const { c, fresh } = this.cycle(ct, 3.4);
          if (fresh) { this.hopStart = t; this.happyUntil = t + 1.7; this.confT0 = t + 0.12; }
          const k = sm(env(c, 0, 1.9, 0.3));
          tg.armL = tg.armR = 24 * k; off.armL = 2.5 * k * Math.sin(c * 10); off.armR = 2.5 * k * Math.sin(c * 10 + 1.5);
          tg.earL = tg.earR = -5 * k; tg.lx = look[0] * 0.3; tg.ly = -0.3 * k;
          break;
        }
        case 'announce': {
          prop = 'megaphone';
          const c = ct % 2.4, k = sm(env(c, 0.15, 1.45, 0.15));
          tg.armR = 12; tg.prop = -14; tg.lean = -2.5 * k; tg.earL = tg.earR = 9 * k;
          off.sy = 1 + 0.012 * k * Math.sin(c * 40);
          tg.lx = 0.55; tg.ly = -0.2;
          if (k > 0.3) expr = 'happy';
          this.waveC = c;
          break;
        }
        case 'shrug': {
          const c = ct % 3.2, k = sm(env(c, 0.3, 2, 0.35));
          tg.armL = tg.armR = 18 * k; tg.sink = 1 + 0.035 * k;
          tg.earL = 13 * k; tg.earR = -2 * k; tg.eyeScale = 1 + 0.05 * k; tg.lean = 0;
          tg.lx = 0.6 * k + look[0] * (1 - k) * 0.4; tg.ly = -0.45 * k;
          break;
        }
        case 'follow':
          [tg.lx, tg.ly] = look; roamMode = 'follow';
          break;
        case 'peek': {

          const c = ct % 5.5, up = c > 0.5 && c < 4.3;
          tg.ty = up ? 120 : 900;
          tg.armL = tg.armR = up ? -16 : 0; tg.earL = tg.earR = up ? -6 : 8;
          if (c < 1.7) { tg.lx = -0.8; tg.ly = -0.1; }
          else if (c < 2.8) { tg.lx = 0.8; tg.ly = -0.1; }
          else { tg.lx = 0; tg.ly = 0; }
          if (c > 3 && c < 3.8) expr = 'happy';
          this.clipY = EDGE; this.ledgeOn = true;
          break;
        }
        case 'popup': {

          const c = ct % 6.5, up = c > 0.4 && c < 5.9;
          tg.ty = up ? 0 : 900; this.clipY = 1548;
          const k = this.waveArm(c, 1, 2.8, tg, off);
          if (k > 0.3) expr = 'happy'; else [tg.lx, tg.ly] = look;
          tg.earL = tg.earR = up ? -4 : 8;
          break;
        }
        case 'widget': {

          const hov = this.el.dataset.hover === '1', c = ct % 8, duck = !hov && c > 6.4 && c < 7.1;
          tg.ty = duck ? 900 : hov ? -40 : 60;
          [tg.lx, tg.ly] = look; tg.ly = Math.min(tg.ly, 0.1);
          if (hov) { this.waveArm(1, 0, 2, tg, off, ct); expr = 'happy'; }
          break;
        }
        case 'ponder': {

          monocle = true;
          const k = sm(env(ct % 4.4, 0.2, 3.7, 0.5));
          tg.lx = -0.3 + 0.12 * Math.sin(ct * 0.8); tg.ly = -0.45 * k;
          tg.armL = 10 * k; tg.earL = -4; tg.earR = 7; tg.lean = -1.2 * k;
          this.squint = 0.45 * k; blinkGap = [3, 6];
          break;
        }
        case 'scroll': {

          monocle = true;
          const c = ct % 8;
          const open = sm(clamp((c - 0.5) / 1.1, 0, 1)) * (1 - sm(clamp((c - 6.4) / 0.9, 0, 1)));
          const shown = c > 0.15 && c < 7.6;
          this.scrollLen = shown ? 40 + 980 * open : -1;
          this.scrollPop = sm(clamp((c - 0.15) / 0.3, 0, 1)) * (1 - sm(clamp((c - 7.3) / 0.3, 0, 1)));
          this.scrollRead = clamp((c - 1.6) / 4.8, 0, 1);
          tg.armL = tg.armR = -12;
          const reading = c > 1.6 && c < 6.4, ph = fract(ct * 0.9);
          tg.lx = reading ? (ph < 0.8 ? -0.6 + 1.2 * ease(ph / 0.8) : 0.6 - 1.2 * ease((ph - 0.8) / 0.2)) : 0.1;
          tg.ly = reading ? 0.55 : 0.3; tg.earL = -2; tg.earR = 6;
          this.squint = reading ? 0.35 : 0; blinkGap = [3, 6];
          break;
        }
        case 'lab': {

          prop = 'tube';
          const { k: n, c } = this.cycle(ct, 3.6), sw = sm(env(c, 0.2, 1.9, 0.35));
          tg.armR = 16 + 5 * sw; tg.prop = 9 * Math.sin(ct * 3) * sw;
          tg.lx = 0.7; tg.ly = -0.3;
          if (this.popCycle !== n && c > 2) { this.popCycle = n; this.hopStart = t; this.happyUntil = t + 0.9; }
          break;
        }
        case 'idea': {

          bulb = true;
          const { k: n, c } = this.cycle(ct, 3.8);
          const lit = c > 1 && c < 3.4;
          this.glow = sm(clamp((c - 1) / 0.2, 0, 1)) * (1 - sm(clamp((c - 3.1) / 0.3, 0, 1)));
          if (this.popCycle !== n && c > 1.05) { this.popCycle = n; this.hopStart = t; }
          tg.lx = lit ? 0 : 0.35 * Math.sin(ct * 1.1); tg.ly = lit ? -0.65 : -0.2;
          tg.eyeScale = lit && c < 1.7 ? 1.14 : 1; tg.earL = tg.earR = lit ? -7 : 2;
          if (c > 1.7 && c < 2.6) expr = 'happy';
          break;
        }
        case 'search': {

          prop = 'magnifier';
          const sw = Math.sin(ct * 1.3);
          tg.armR = 16 + 8 * sw; tg.prop = -5 * sw;
          tg.lx = 0.8; tg.ly = -0.3 - 0.25 * sw; tg.lean = 1.2; tg.eyeScale = 1.05;
          break;
        }
        case 'deliver': {

          prop = 'envelope';
          const c = ct % 3.2, wind = sm(env(c, 0.2, 0.95, 0.25));
          tg.armR = c < 0.95 ? 10 - 10 * wind : c < 1.5 ? 36 : 8;
          this.envFly = c >= 0.95 && c < 2.6 ? c - 0.95 : -1;
          this.envPop = c >= 2.6 ? sm(clamp((c - 2.6) / 0.3, 0, 1)) : 1;
          const watching = c > 1 && c < 2.4;
          tg.lx = watching ? 0.9 : 0.3; tg.ly = watching ? -0.7 : -0.1;
          if (c > 1.3 && c < 2.4) expr = 'happy';
          break;
        }
        case 'report': {

          prop = 'chart';
          const c = ct % 3.6, out = c < 3.2 ? 1 : 1 - sm((c - 3.2) / 0.35);
          this.bars = [0, 1, 2].map((i) => sm(clamp((c - 0.3 - i * 0.3) / 0.6, 0, 1)) * out);
          tg.armR = 12; tg.prop = -4;
          tg.lx = c < 1.7 ? 0.8 : 0; tg.ly = c < 1.7 ? -0.55 : 0;
          if (c > 1.8 && c < 2.8) expr = 'happy';
          break;
        }
      }

      let walk = 0, legOffL = 0, legOffR = 0, liftL = 0, liftR = 0, walkSy = 1;
      if (this.roam && roamMode) {
        const R = this.range();
        if (roamMode === 'pace' && Math.abs(this.tx - this.x) < 6 && t > this.roamAt) { this.tx = this.x > 0 ? -R : R; this.roamAt = t + 0.9; }
        if (roamMode === 'wander' && t > this.roamAt) { this.tx = rand(-R, R); this.roamAt = t + rand(4, 8); }
        if (roamMode === 'follow') {
          const pr = this.el.parentElement.getBoundingClientRect();
          const inside = pointer.x > pr.left && pointer.x < pr.right && pointer.y > pr.top - 200 && pointer.y < pr.bottom + 200;
          if (recent && inside) {
            const cx = pr.left + pr.width / 2;

            if (Math.abs(pointer.x - cx - this.x) > this.el.clientWidth * 0.18) this.tx = clamp(pointer.x - cx, -R, R);
            else this.tx = this.x;
            const er = this.el.getBoundingClientRect();
            if (pointer.x > er.left && pointer.x < er.right && pointer.y > er.top && pointer.y < er.bottom) expr = 'happy';
          } else if (t > this.roamAt) { this.tx = rand(-R, R) * 0.5; this.roamAt = t + rand(4, 8); }
        }
        const w = this.el.clientWidth, k = w / VB[2], A = 85, top = w * (roamMode === 'follow' ? 0.55 : 0.4);
        const want = clamp((this.tx - this.x) * 1.8, -top, top);
        this.vx += (want - this.vx) * (1 - Math.exp(-dt * 2.4));
        this.x += this.vx * dt;
        if (Math.abs(this.vx) > 2) this.dir = Math.sign(this.vx);
        walk = sm(clamp(Math.abs(this.vx) / (top * 0.45), 0, 1));
        this.phase += (Math.abs(this.vx) * dt) / (4 * A * k);
        const p = this.phase % 1, dir = this.dir;
        const foot = (q) => (q < 0.5 ? [1 - 4 * q, 0] : [-1 + 2 * sm((q - 0.5) * 2), Math.sin(Math.PI * (q - 0.5) * 2)]);
        const [oL, lL] = foot(p), [oR, lR] = foot((p + 0.5) % 1);
        const toDeg = (u) => Math.asin(clamp(u / 315, -1, 1)) / D2R;
        legOffL = toDeg(dir * A * oL * walk); legOffR = toDeg(dir * A * oR * walk);
        liftL = 32 * walk * lL; liftR = 32 * walk * lR;
        walkSy = 1 - 0.02 * walk * Math.cos(p * Math.PI * 4);
        this.roamWalking = walk > 0.2;
        tg.armL += 9 * walk * Math.sin(p * Math.PI * 2); tg.armR -= 9 * walk * Math.sin(p * Math.PI * 2);
        tg.earL += 2.5 * walk * Math.cos(p * Math.PI * 4 - 1); tg.earR += 2.5 * walk * Math.cos(p * Math.PI * 4 - 1);
        off.ty -= 14 * walk * (0.5 - 0.5 * Math.cos(p * Math.PI * 4));
        tg.lean += 2.5 * walk * dir;
        if (walk > 0.1 && roamMode !== 'follow') { tg.lx = tg.lx * (1 - walk) + dir * 0.85 * walk; tg.ly *= 1 - walk; }
        this.el.style.transform = `translateX(${this.x.toFixed(2)}px)`;
      }

      if (this.sit) {
        tg.legL += -15 + 2.5 * Math.sin(t * 1.6); tg.legR += 15 + 2.5 * Math.sin(t * 1.6 + 2.2);
        tg.sink *= 0.96;
      }

      let hop = { ty: 0, sx: 1, sy: 1 };
      if (this.hopStart >= 0) {
        const p = (t - this.hopStart) / 0.66;
        if (p >= 0 && p < 1) {
          hop = hopCurve(p);
          if (this.plush) hop.ty = 0;
          else { tg.armL += 22; tg.armR += 22; }
          tg.earL -= 6; tg.earR -= 6;
        }
      }
      if (t < this.happyUntil) expr = 'happy';
      if (reduce) { tg.lx *= 0.4; tg.ly *= 0.4; hop = { ty: 0, sx: 1, sy: 1 }; }

      const yb = hop.ty + off.ty + S.ty.x, vb = (yb - (this.yb ?? yb)) / Math.max(dt, 1e-3);
      const ab = clamp((vb - (this.vb ?? vb)) / Math.max(dt, 1e-3), -40000, 40000);
      this.yb = yb; this.vb = vb;
      if (!reduce && Math.abs(ab) > 1) {
        S.earL.v += ab * 0.0016 * dt * 60; S.earR.v += ab * 0.0016 * dt * 60;
        S.armL.v += ab * 0.0012 * dt * 60; S.armR.v += ab * 0.0012 * dt * 60;
      }
      for (const k in tg) S[k].t = tg[k];
      for (const k in S) S[k].step(dt);

      if (!asleep && t > this.blinkAt && this.blinkStart < t - 0.2) {
        this.blinkStart = t; this.blinkAt = t + rand(...blinkGap);
        if (Math.random() < 0.18) this.blinkAt = t + 0.3;
      }
      const bp = (t - this.blinkStart) / 0.16;
      const blink = bp >= 0 && bp < 1 ? Math.sin(bp * Math.PI) : 0;

      if (!this.visible) return;

      const breath = reduce ? 0 : Math.sin((t / breathRate) * Math.PI * 2) * breathAmt;
      const sx = hop.sx * off.sx * (1 - breath * 0.4);
      const sy = hop.sy * off.sy * (1 + breath) * S.sink.x * walkSy;
      const spinning = Math.abs(S.spin.v) > 1 || Math.abs(S.spin.x - S.spin.t) > 0.5;
      const lift = spinning ? -60 * clamp(Math.abs(S.spin.v) / 500, 0, 1) : 0;
      this.rig.setAttribute('transform',
        `translate(0 ${(hop.ty + off.ty + lift + S.ty.x).toFixed(2)}) rotate(${(S.rot.x + off.rot).toFixed(3)} 1000 1070) translate(${FEET[0]} ${FEET[1]}) skewX(${(-(S.lean.x + off.lean)).toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-FEET[0]} ${-FEET[1]})`);
      this.spinG.setAttribute('transform', `rotate(${(S.spin.x % 360).toFixed(2)} ${SPIN_C[0]} ${SPIN_C[1]})`);

      const P = this.parts, m = clamp(S.morph.x, 0, 1), keep = 1 - m;
      const ang = {
        earL: S.earL.x + off.earL, earR: -(S.earR.x + off.earR), armL: -(S.armL.x + off.armL), armR: S.armR.x + off.armR,
        legL: S.legL.x + legOffL + off.legL, legR: S.legR.x + legOffR + off.legR,
      };
      if (!this.prevAng) { this.prevAng = { ...ang }; this.lag = { earL: 0, earR: 0, armL: 0, armR: 0, legL: 0, legR: 0 }; }
      for (const k in ang) {
        const vel = (ang[k] - this.prevAng[k]) / Math.max(dt, 1e-3);
        const want = clamp(-vel * (k.startsWith('ear') ? 0.035 : 0.025), -7, 7);
        this.lag[k] += (want - this.lag[k]) * (1 - Math.exp(-dt * 12));
        ang[k] *= keep;
      }
      this.prevAng = { ...ang };
      this.bendNow = { ang, lag: this.lag, lift: { legL: liftL * keep, legR: liftR * keep } };
      this.bendTables();
      for (const k in P) {
        const corners = this.base[k].map(([x, y], i) => { const [ex, ey] = this.even[k][i]; return [x + (ex - x) * m, y + (ey - y) * m]; });
        P[k].setAttribute('points', this.bendPoly(k, corners));
      }
      this.outline.style.display = this.el.dataset.outline ? '' : 'none';

      const fly = this.flyK, th = (S.rot.x + off.rot) * D2R, fd = [Math.sin(th), -Math.cos(th)], fn = [Math.cos(th), Math.sin(th)];
      const bx = 1000, by = 1070 + S.ty.x + off.ty;
      this.speed.forEach((l, i) => {
        if (fly < 0.01) { l.style.display = 'none'; return; }
        l.style.display = '';
        const lane = [-270, -150, -40, 70, 180, 300][i], ph = fract(ct / 0.6 + i * 0.37);
        const s0 = 420 + ph * 900, len = (190 + (i % 3) * 100) * fly;
        const x0 = bx + fn[0] * lane - fd[0] * s0, y0 = by + fn[1] * lane - fd[1] * s0;
        l.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)}L${(x0 - fd[0] * len).toFixed(1)} ${(y0 - fd[1] * len).toFixed(1)}`);
        l.setAttribute('stroke-opacity', (0.5 * (1 - ph * ph) * fly).toFixed(3));
      });

      const tau = t - this.confT0;
      this.conf.forEach((p, i) => {
        if (tau < 0 || tau > 2.6) { p.style.display = 'none'; return; }
        const h = (k) => fract(Math.sin((i + 1) * 12.9898 + k * 78.233 + this.seed) * 43758.5453);
        const x = 1000 + (h(1) - 0.5) * 1900 * tau, y = 860 - (1500 + h(2) * 900) * tau + 1400 * tau * tau;
        p.style.display = '';
        p.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(h(3) * 360 + tau * (h(4) - 0.5) * 900).toFixed(1)}) scale(${(1.2 + h(5) * 0.8).toFixed(2)})`);
      });

      this.decks.style.display = this.onDecks ? '' : 'none';
      if (this.onDecks) {
        const a = (ct / (BEAT * 8)) * Math.PI * 4 + (this.scratch || 0);
        this.marker.setAttribute('cx', (1330 + 150 * Math.cos(a)).toFixed(1));
        this.marker.setAttribute('cy', (1300 + 43 * Math.sin(a)).toFixed(1));
        const bp = (ct / BEAT) % 1;
        this.faders[0].setAttribute('y', (1272 + 26 * (0.5 + 0.5 * Math.sin(ct * 1.3))).toFixed(1));
        this.faders[1].setAttribute('y', (1272 + 40 * Math.pow(Math.max(0, Math.cos(bp * Math.PI * 2)), 6)).toFixed(1));
      }

      if (this.sit && !this.clipY) this.clipY = 1548;
      this.clipRect.setAttribute('height', this.clipY ? this.clipY + 1000 : 4000);
      this.ledge.style.display = this.ledgeOn && !this.el.hasAttribute('data-noledge') ? '' : 'none';

      const open = 1 - blink, es = S.eyeScale.x;
      const dx = S.lx.x * 50, dy = S.ly.x * 34;
      this.eyes.forEach((e, i) => {
        const cx = 1000 + (i ? 100 : -100) + dx, cy = EYE_Y + dy;
        const arc = expr === 'happy' || expr === 'sleep';
        const sad = expr === 'sad';
        e.arc.style.display = arc ? '' : 'none';
        e.pill.style.display = arc || sad ? 'none' : '';
        e.lid.style.display = sad ? '' : 'none';
        if (sad) {

          const w = 74 * es, r = w / 2, h = Math.max(r * 2 + 4, 140 * es * open), side = i ? 1 : -1;
          const xo = cx + side * r, xi = cx - side * r, bot = cy + h / 2 - r;
          const yi = cy - h / 2, yo = yi + Math.min(58, h - r * 2);
          e.lid.setAttribute('d', `M${xi} ${yi}L${xo} ${yo}L${xo} ${bot}A${r} ${r} 0 0 ${i ? 1 : 0} ${xi} ${bot}Z`);
          return;
        }
        if (arc) {
          const w = 44;
          e.arc.setAttribute('d', expr === 'happy'
            ? `M${cx - w} ${cy + 18} Q${cx} ${cy - 58} ${cx + w} ${cy + 18}`
            : `M${cx - w} ${cy + 4} Q${cx} ${cy + 40} ${cx + w} ${cy + 4}`);
          e.arc.setAttribute('stroke-width', 26);
        } else {
          const w = 74 * es, h = Math.max(16, 164 * es * open * (i === 0 ? 1 - this.squint : 1));
          e.pill.setAttribute('x', cx - w / 2); e.pill.setAttribute('y', cy - h / 2);
          e.pill.setAttribute('width', w); e.pill.setAttribute('height', h);
          e.pill.setAttribute('rx', Math.min(w, h) / 2);
        }
      });

      this.scrollG.style.display = this.scrollLen > 0 ? '' : 'none';
      if (this.scrollLen > 0) {
        const L = this.scrollLen, k = this.scrollPop;
        S.sway.v -= (S.lean.v * 3 + (L - (this.prevL || L)) / Math.max(dt, 1e-3) * 0.004) * dt * 60;
        this.prevL = L;
        this.scrollG.setAttribute('transform', `translate(1000 1150) scale(${k.toFixed(3)}) translate(-1000 -1150)`);
        this.sheet.setAttribute('transform', `rotate(${(S.sway.x + 0.6 * Math.sin(t * 1.4)).toFixed(2)} 1000 1150)`);
        for (const n of [this.sclip, this.paper]) n.setAttribute('height', L.toFixed(1));
        this.rollBG.setAttribute('transform', `translate(0 ${(1150 + L).toFixed(1)})`);
        this.slines.setAttribute('transform', `translate(0 ${(-this.scrollRead * 360).toFixed(1)})`);
      }

      this.mono.style.display = monocle ? '' : 'none';
      if (monocle) {
        const mx = 1100 + dx, my = EYE_Y + dy;
        S.chain.v -= (S.lx.v * 90 + S.ly.v * 30 + S.lean.v * 8) * dt;
        const sw = S.chain.x + 10 * Math.sin(t * 1.5);
        for (const n of [this.mring, this.mlens]) { n.setAttribute('cx', mx.toFixed(1)); n.setAttribute('cy', my.toFixed(1)); }
        this.mglint.setAttribute('d', `M${mx - 62} ${my - 6}A64 64 0 0 1 ${mx - 26} ${my - 58}`);
        this.mchain.setAttribute('d', `M${mx + 72} ${my + 70}Q${mx + 160 + sw} ${my + 250} ${mx + 70 + sw * 1.7} ${my + 340}`);
      }

      if (bulb && this.bulb.style.display === 'none') S.bulbPop.x = 0.3;
      this.bulb.style.display = bulb ? '' : 'none';
      if (bulb) {
        const g = this.glow, lit = g > 0.5;
        if (lit && !this.wasLit) S.bulbPop.v += 7;
        this.wasLit = lit;
        const p = S.bulbPop.x, bx = 1.3 * (1 + (p - 1) * 0.6), by = 1.3 * (1 + (p - 1) * 1.2);
        this.bulb.setAttribute('transform', `translate(1000 720) scale(${bx.toFixed(3)} ${by.toFixed(3)}) translate(-1000 -720)`);
        this.glass.setAttribute('fill', lit ? BLUE : INK);
        this.rays.forEach((r, i) => {
          const a = (-150 + i * 30) * D2R, r1 = 130, r2 = r1 + 64 * sm(clamp(g * 1.3 - i * 0.04, 0, 1));
          r.style.display = g > 0.02 ? '' : 'none';
          r.setAttribute('d', `M${(1000 + r1 * Math.cos(a)).toFixed(1)} ${(530 + r1 * Math.sin(a)).toFixed(1)}L${(1000 + r2 * Math.cos(a)).toFixed(1)} ${(530 + r2 * Math.sin(a)).toFixed(1)}`);
        });
      } else this.wasLit = false;

      for (const k in this.props) this.props[k].style.display = k === prop ? '' : 'none';

      const [hx, hy, hrot] = this.bendPt('armR', 1612, 1069.66);
      const hand = `translate(${hx.toFixed(1)} ${hy.toFixed(1)})`;
      if (prop in PROP_SCALE) {
        const rot = S.prop.x + (prop === 'shaker' ? this.propJig || 0 : 0);
        this.props[prop].setAttribute('transform', `${hand} rotate(${(rot + hrot * 0.3).toFixed(2)}) scale(${PROP_SCALE[prop]})`);
      }
      if (prop === 'shaker') {
        const k = Math.abs(this.propJig || 0) / 15;
        this.shakefx.setAttribute('opacity', (k * 0.9).toFixed(2));
        this.shakefx.setAttribute('transform', `scale(${(1 + 0.08 * Math.sin(ct * 24)).toFixed(3)} 1)`);
      }
      if (prop === 'tube') {

        S.slosh.v -= S.prop.v * 0.5 * dt * 60;
        const a = clamp(S.slosh.x, -40, 40), lev = -96;
        this.liquid.setAttribute('d', `M-40 ${(lev + a).toFixed(1)}Q0 ${(lev - a * 0.2 + 10 * Math.sin(t * 5)).toFixed(1)} 40 ${(lev - a).toFixed(1)}V40H-40Z`);
        this.bubbles.forEach((b, i) => {
          const f = fract(ct * 0.6 + i * 0.2), up = -60 - f * 300;
          b.setAttribute('cx', (14 * Math.sin(f * 9 + i * 2)).toFixed(1)); b.setAttribute('cy', up.toFixed(1));
          b.setAttribute('r', (f > 0.92 ? 0 : 6 + 10 * Math.sin(f * Math.PI)).toFixed(1));
        });
      }
      if (prop === 'magnifier') this.lensGlint.setAttribute('transform', `rotate(${(30 * Math.sin(ct * 1.3)).toFixed(1)} 58 -210)`);
      if (prop === 'envelope') {

        const f = this.envFly, path = (u) => [1100 * u, -900 * u + 350 * u * u];
        if (this.envPop < 1 && !this.envWas) { S.envPop.x = 0; S.envPop.v = 0; }
        this.envWas = this.envPop < 1;
        if (f >= 0) {
          const [x, y] = path(f);
          this.env.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(60 * f).toFixed(1)} 0 -125)`);
          this.envflip.setAttribute('transform', `translate(0 -125) scale(${Math.cos(f * 9).toFixed(3)} 1) translate(0 125)`);
        } else {
          const p = Math.max(0, S.envPop.x);
          this.env.setAttribute('transform', `translate(0 -125) scale(${p.toFixed(3)}) translate(0 125)`);
          this.envflip.removeAttribute('transform');
        }
        this.trail.forEach((d, i) => {
          const u = f - (i + 1) * 0.07;
          if (f < 0 || u < 0) { d.style.display = 'none'; return; }
          const [x, y] = path(u);
          d.style.display = ''; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', (y - 125).toFixed(1));
          d.setAttribute('r', (14 - i * 1.8).toFixed(1)); d.setAttribute('opacity', (0.8 - i * 0.12).toFixed(2));
        });
      }
      if (prop === 'chart' && this.bars) {

        const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2));
        this.barsEl.forEach((b, i) => {
          const h = [70, 112, 160][i] * back(this.bars[i]);
          b.setAttribute('x', 14 + i * 84); b.setAttribute('width', 60); b.setAttribute('rx', 10);
          b.setAttribute('y', (-126 - h).toFixed(1)); b.setAttribute('height', Math.max(0, h).toFixed(1));
        });
        const tr = clamp((this.bars[2] - 0.7) / 0.3, 0, 1);
        this.trend.setAttribute('stroke-dasharray', `${tr.toFixed(3)} 1`);
        this.trendHead.style.display = tr > 0.97 ? '' : 'none';
      }
      if (prop === 'megaphone') {
        this.props.megaphone.setAttribute('transform', `${hand} rotate(${(S.prop.x + hrot * 0.3).toFixed(2)})`);
        const c = this.waveC || 0;
        this.waves.forEach((w, i) => {
          const f = fract((c - 0.15) * 1.6 + i / 3), on = c > 0.15 && c < 1.6;
          const r = 7 + f * 18, a = 0.8;
          w.setAttribute('d', `M${43 + r * Math.cos(-a)} ${24 + r * Math.sin(-a)}A${r} ${r} 0 0 1 ${43 + r * Math.cos(a)} ${24 + r * Math.sin(a)}`);
          w.style.display = on ? '' : 'none'; w.setAttribute('stroke-opacity', (1 - f).toFixed(3));
        });
      }
      if (prop === 'phone') {
        this.scan.style.display = this.scanOn ? '' : 'none'; this.scan.setAttribute('y', this.scanY.toFixed(1));
        this.qr.style.display = this.tickOn ? 'none' : ''; this.tick.style.display = this.tickOn ? '' : 'none';
      }
      if (prop === 'phones') {
        const [lx, ly, la] = this.bendPt('earL', 760, 690.66), [rx, ry, rr] = this.bendPt('earR', 1240, 690.66);
        this.cups[0].setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${(-33.7 + la).toFixed(2)})`);
        this.cups[1].setAttribute('transform', `translate(${rx.toFixed(1)} ${ry.toFixed(1)}) rotate(${(33.7 + rr).toFixed(2)})`);
        this.cupDots[0].setAttribute('transform', this.cups[0].getAttribute('transform') + ' translate(-40 0)');
        this.cupDots[1].setAttribute('transform', this.cups[1].getAttribute('transform') + ' translate(40 0)');
        this.band.setAttribute('d', `M${(lx + 30).toFixed(1)} ${ly - 40} Q1000 160 ${(rx - 30).toFixed(1)} ${ry - 40}`);
      }
    }

  }

  const critters = [...document.querySelectorAll('[data-critter]')].map((el) => new Critter(el));

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const c = critters.find((c) => c.el === e.target); if (c) c.visible = e.isIntersecting;
  }), { rootMargin: '80px' });
  critters.forEach((c) => io.observe(c.el));

  let last = performance.now() / 1000;
  function frame(ms) {
    const t = ms / 1000; const dt = Math.min(1 / 30, Math.max(0.001, t - last)); last = t;
    for (const c of critters) c.update(t, dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function army(box) {
    const svg = box.querySelector('svg.field'), NS = 'http://www.w3.org/2000/svg';
    const W = 1600, H = 900, HOR = 170, F = 900, CAMH = 2.2, NEAR = 2.2, GAP = 1.2, ROWS = 30, SPAN = GAP * ROWS, SPEED = 0.5;
    const R = (a, b) => a + Math.random() * (b - a);
    const piece = (k, rot = 0) => {
      const pv = { earL: [914.65, 942.66], earR: [1085.35, 942.66], armL: [758, 1069.66], armR: [1242, 1069.66] }[k];
      return `<polygon points="${PARTS[k].pts}"${rot && pv ? ` transform="rotate(${rot} ${pv[0]} ${pv[1]})"` : ''}/>`;
    };

    const body = (r = {}) => {
      const ps = Object.keys(PARTS).map((k) => piece(k, r[k])).join('');
      return `<g fill="var(--sep)" stroke="var(--sep)" stroke-width="130" stroke-linejoin="round">${ps}</g><g fill="currentColor" stroke="currentColor" stroke-width="46" stroke-linejoin="round">${ps}</g>`;
    };
    const pill = (x, dx = 0, dy = 0, h = 164) => `<rect x="${x - 37 + dx}" y="${1052 - h / 2 + dy}" width="74" height="${h}" rx="${Math.min(37, h / 2)}" style="fill:var(--eye,#fff)"/>`;
    const arc = (x) => `<path d="M${x - 44} 1070Q${x} 994 ${x + 44} 1070" fill="none" stroke-width="26" stroke-linecap="round" style="stroke:var(--eye,#fff)"/>`;
    const eyes = { c: pill(900) + pill(1100), l: pill(900, -40) + pill(1100, -40), r: pill(900, 40) + pill(1100, 40), u: pill(900, 10, -28, 150) + pill(1100, 10, -28, 150), b: pill(900, 0, 0, 22) + pill(1100, 0, 0, 22), h: arc(900) + arc(1100) };
    const V = {
      c: body() + eyes.c, l: body({ earL: -4, earR: -2 }) + eyes.l, r: body({ earL: 2, earR: 4 }) + eyes.r,
      u: body({ earL: -7, earR: 7 }) + eyes.u, b: body() + eyes.b, h: body({ earL: -5, earR: 5 }) + eyes.h,
      w1: body({ armR: -34, earR: 4 }) + eyes.h, w2: body({ armR: -18, earR: 2 }) + eyes.h,
      up: body({ armL: 26, armR: -26, earL: -8, earR: 8 }) + eyes.h,
    };
    svg.innerHTML = `
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset="1" stop-color="#dbe6fd"/></linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6e2fd"/><stop offset=".35" stop-color="#e6edfd"/><stop offset="1" stop-color="#f4f7fe"/></linearGradient>
        <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        ${Object.entries(V).map(([k, v]) => `<g id="ag-${k}"><g transform="translate(-1000 -1535)">${v}</g></g>`).join('')}
      </defs>
      <rect width="${W}" height="${HOR}" fill="url(#sky)"/><rect y="${HOR}" width="${W}" height="${H - HOR}" fill="url(#ground)"/>
      <ellipse cx="${W / 2}" cy="${HOR}" rx="700" ry="90" fill="url(#glow)"/>
      <g id="rows"></g>`;
    const rowsG = svg.querySelector('#rows');
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
    const FOG = '#dbe6fd', rows = [], front = !!box.querySelector('.critter');
    for (let r = 0; r < ROWS; r++) {
      const z0 = NEAR + r * GAP, g = document.createElementNS(NS, 'g');
      const half = Math.ceil(((W / 2) / F) * (NEAR + SPAN) * 1.05 / 1.3), agents = [];
      for (let i = -half; i <= half; i++) {
        if (Math.random() < 0.08) continue;
        const a = {
          x: i * 1.3 + (r % 2 ? 0.65 : 0) + R(-0.4, 0.4), dz: R(-0.4, 0.4), size: R(0.92, 1.08),
          ink: Math.random() < 0.07, seed: Math.random(), v: 'c', nextLook: R(0, 4), blinkAt: R(0, 5), waveUntil: -1, cur: '',
          u: document.createElementNS(NS, 'use'),
        };
        agents.push(a);
      }
      agents.sort((p, q) => q.dz - p.dz).forEach((a) => g.appendChild(a.u));
      rowsG.appendChild(g); rows.push({ z0, g, agents, lastZ: 1e9 });
    }
    let t0 = null;
    function draw(ms) {
      if (t0 === null) t0 = ms;
      const t = (ms - t0) / 1000, travel = t * SPEED;
      let wrapped = false;
      for (const row of rows) {
        const z = NEAR + ((((row.z0 - NEAR - travel) % SPAN) + SPAN) % SPAN);
        if (z > row.lastZ + 1) wrapped = true;
        row.lastZ = z; row.z = z;
        const fog = Math.pow(Math.min(1, Math.max(0, (z - 3) / (SPAN - 3))), 0.75) * 0.94;
        const blue = mix('#1b63f8', FOG, fog), ink = mix('#0a0a0a', FOG, fog);
        row.g.style.color = blue;
        row.g.style.setProperty('--eye', mix('#ffffff', FOG, fog));
        row.g.style.setProperty('--sep', mix('#f1f5fe', FOG, Math.min(1, fog * 1.2)));
        row.g.style.opacity = Math.min(1, Math.max(0, (z - NEAR) / 0.3)).toFixed(3);
        const wz = row.z0 + Math.floor((travel - (row.z0 - NEAR)) / SPAN + 1) * SPAN;
        for (const a of row.agents) {
          const az = z + a.dz;
          const sx = W / 2 + (F * a.x) / az;
          const fy = HOR + (F * CAMH) / az;

          if (sx < -220 || sx > W + 220 || az < 1.2 || (front && Math.abs(sx - W / 2) < 260 && fy > H * 0.74)) { a.u.style.display = 'none'; continue; }
          a.u.style.display = '';
          if (a.ink) a.u.style.color = ink;

          if (t > a.nextLook) { a.v = ['c', 'c', 'l', 'r', 'u'][Math.floor(Math.random() * 5)]; a.nextLook = t + R(1.2, 4.5); if (Math.random() < 0.06) a.waveUntil = t + R(1.2, 2); }
          if (t > a.blinkAt) a.blinkAt = t + R(2, 6);
          const ph = t * 2.2 - Math.abs(a.x) * 0.3 - (wz + a.dz) * 0.2 + a.seed * 0.6;
          const hop = Math.pow(Math.max(0, Math.sin(ph)), 4);
          let v = a.v;
          if (t > a.blinkAt - 0.12) v = 'b';
          if (t < a.waveUntil) v = Math.sin(t * 12 + a.seed * 9) > 0 ? 'w1' : 'w2';
          if (hop > 0.4) v = 'up'; else if (hop > 0.15) v = 'h';
          if (v !== a.cur) { a.u.setAttribute('href', '#ag-' + v); a.cur = v; }
          const s = (F / az / 1500) * a.size, footY = HOR + (F * CAMH) / az;
          const bob = Math.abs(Math.sin(t * 4.2 + a.seed * 6)) * 0.03;
          const lift = (hop * 0.34 + bob) * (F / az);
          const sq = 1 + hop * 0.04 - (hop < 0.05 ? 0.02 * Math.sin(t * 8.4 + a.seed * 6) : 0);
          a.u.setAttribute('transform', `translate(${sx.toFixed(1)} ${(footY - lift).toFixed(1)}) scale(${(s / Math.sqrt(sq)).toFixed(5)} ${(s * sq * 0.94).toFixed(5)})`);
        }
      }
      if (wrapped) rows.slice().sort((p, q) => q.z - p.z).forEach((r) => rowsG.appendChild(r.g));
      requestAnimationFrame(draw);
    }
    rows.slice().sort((p, q) => q.z0 - p.z0).forEach((r) => rowsG.appendChild(r.g));
    requestAnimationFrame(draw);
  }

  window.CC = {
    critters, settings, pointer,
    get: (el) => critters.find((c) => c.el === el),
    add(el) { const c = new Critter(el); critters.push(c); io.observe(c.el); return c; },
    applyLook() { critters.forEach((c) => c.applyLook()); },
    army,
  };
})();
