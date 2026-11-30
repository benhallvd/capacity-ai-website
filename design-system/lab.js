// The light creator: the page around the engine. Every variable of the engine is a control here,
// the whole state lives in the address after #, and Shuffle draws a look nobody has seen before.
(() => {
'use strict';
const L = window.CapacityLight, $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, kids = []) => { const n = document.createElement(tag); for (const k in attrs) { if (k === 'text') n.textContent = attrs[k]; else if (k in n && k !== 'list') n[k] = attrs[k]; else n.setAttribute(k, attrs[k]); } kids.forEach(c => n.append(c)); return n; };
const canvas = $('#c'), frame = $('#frame'), well = $('#well');
let eng;
try { eng = new L.Engine(canvas); } catch (e) { frame.hidden = true; $('#fail').hidden = false; return; }
eng.quality = .55;

const FORMATS = { post: ['Post', 1080, 1350], square: ['Square', 1080, 1080], story: ['Story', 1080, 1920], wide: ['Wide', 1920, 1080], banner: ['Banner', 1584, 396], custom: ['Custom', 0, 0] };
const PHOTO = '../assets/photo/room-hands-up.jpg';
let state = (location.hash.length > 2 && L.decode(location.hash.slice(1))) || L.fill(L.LOOKS[0]);
let playing = true, phase = 0, last = 0, busy = false, photo = null, look = location.hash.length > 2 ? '' : L.LOOKS[0].name;
const past = [], rows = {}, markSvg = `<svg viewBox="287.74 487.51 1424.53 1024.99" aria-hidden="true"><path d="${L.MARK}"/></svg>`;

const loadImage = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
async function needPhoto() { if (state.light === 'image' && !photo) { photo = await loadImage(PHOTO); if (photo) eng.setImage(photo); } }

// the preview fills the space it has at the chosen shape, never drawn larger than it needs to be
function fit() {
  const r = well.getBoundingClientRect(), pad = getComputedStyle(well), aw = r.width - parseFloat(pad.paddingLeft) * 2, ah = r.height - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
  const a = state.w / state.h; let w = aw, h = aw / a; if (h > ah) { h = ah; w = ah * a; }
  frame.style.width = Math.round(w) + 'px'; frame.style.height = Math.round(h) + 'px';
  const k = Math.min(Math.min(window.devicePixelRatio || 1, 2), 1500 / Math.max(w, h));
  eng.resize(w * k, h * k);
}
function draw() { eng.setState(state); eng.render(phase); }
function tick(t) {
  if (!busy) { if (playing) { phase = (phase + Math.min(t - last, 100) / (state.loop * 1000)) % 1; draw(); const s = rows.phase; if (s) { s.input.value = phase; paint(s); } } }
  last = t; requestAnimationFrame(tick);
}

let hashTimer = 0;
function changed(keep) {
  if (!keep) { look = ''; markLook(); }
  if (!playing) draw();
  clearTimeout(hashTimer); hashTimer = setTimeout(() => history.replaceState(null, '', '#' + L.encode(state)), 250);
}
function remember() { past.push(JSON.stringify(state)); if (past.length > 60) past.shift(); $('#undo').disabled = false; }
async function apply(next, name) { state = next; look = name || ''; await needPhoto(); sync(); fit(); draw(); changed(true); markLook(); }

const fmt = (v, step) => step >= 1 ? String(Math.round(v)) : (+v).toFixed(step >= .1 ? 1 : step >= .01 ? 2 : 3);
function paint(r) { const i = r.input; i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); r.out.textContent = fmt(+i.value, +i.step); }

function slider(key, label, min, max, step, def, on) {
  const input = el('input', { type: 'range', min, max, step, value: state[key] ?? def, 'aria-label': label }), out = el('output');
  const row = el('label', { className: 'row' }, [el('span', { text: label }), input, out]), r = { row, input, out, key, def };
  input.addEventListener('pointerdown', remember);
  input.addEventListener('input', () => { paint(r); on(+input.value); });
  row.addEventListener('dblclick', () => { remember(); input.value = def; paint(r); on(+def); });
  rows[key] = r; paint(r); return row;
}
function chips(list, get, set, labels) {
  const box = el('div', { className: 'chips' });
  list.forEach(v => box.append(el('button', { type: 'button', className: 'chip', text: labels ? labels[v] : v, 'aria-pressed': String(get() === v), onclick: () => { remember(); set(v); [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', String(list[i] === v))); } })));
  box.refresh = () => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', String(list[i] === get())));
  return box;
}
function group(id, title, open, build) {
  const body = el('div', { className: 'body', hidden: !open }), btn = el('button', { type: 'button', text: title, 'aria-expanded': String(open), onclick: () => { const o = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(o)); body.hidden = !o; } });
  build(body); $('#groups').append(el('section', { className: 'group', id: 'g-' + id }, [el('h2', {}, [btn]), body])); return body;
}

let lightChips, glassChips, eyeChips, textField, photoBtn, palBox, stopBox, fmtChips, markChips, sizeW, sizeH, playBtn;
function build() {
  const set = key => v => { state[key] = v; changed(); };
  const addRows = (body, g) => L.F.filter(f => f[0] === g).forEach(f => body.append(slider(f[1], f[2], f[3], f[4], f[5], f[6], set(f[1]))));
  group('light', 'Light', true, body => {
    lightChips = chips(L.LIGHTS, () => state.light, async v => { state.light = v; await needPhoto(); show(); draw(); changed(); });
    textField = el('textarea', { className: 'field', rows: 2, placeholder: 'Words to light', 'aria-label': 'Words', value: state.text });
    textField.addEventListener('focus', remember); textField.addEventListener('input', () => { state.text = textField.value; changed(); });
    photoBtn = el('button', { type: 'button', className: 'btn', text: 'Choose photo', style: 'margin-bottom:10px', onclick: () => pick.click() });
    eyeChips = chips(['none', 'open', 'glance', 'closed'], () => state.eyes, v => { state.eyes = v; changed(); }, { none: 'No eyes', open: 'Eyes open', glance: 'Glancing', closed: 'Asleep' });
    body.append(lightChips, textField, photoBtn, eyeChips); addRows(body, 'light');
  });
  group('glass', 'Glass', true, body => { glassChips = chips(L.GLASSES, () => state.glass, v => { state.glass = v; show(); changed(); }); body.append(glassChips); addRows(body, 'glass'); });
  group('colour', 'Colour', true, body => {
    palBox = el('div', { className: 'pals' });
    Object.keys(L.PALETTES).forEach(n => palBox.append(el('button', { type: 'button', title: n, 'aria-label': n + ' palette', style: `background:linear-gradient(90deg,${L.PALETTES[n].join(',')})`, onclick: () => { remember(); state.palette = L.PALETTES[n].slice(); stops(); changed(); } })));
    stopBox = el('div', { className: 'stops' });
    body.append(palBox, stopBox); addRows(body, 'colour');
  });
  group('finish', 'Finish', false, body => addRows(body, 'finish'));
  group('motion', 'Motion', false, body => {
    playBtn = el('button', { type: 'button', className: 'btn', text: 'Pause', style: 'margin-bottom:8px', onclick: () => { playing = !playing; playBtn.textContent = playing ? 'Pause' : 'Play'; } });
    body.append(playBtn, slider('phase', 'Moment', 0, 1, .001, 0, v => { phase = v; if (playing) { playing = false; playBtn.textContent = 'Play'; } draw(); }));
    addRows(body, 'motion');
  });
  group('frame', 'Frame', false, body => {
    fmtChips = chips(Object.keys(FORMATS), () => state.format, v => { state.format = v; if (v !== 'custom') { state.w = FORMATS[v][1]; state.h = FORMATS[v][2]; } sizes(); fit(); draw(); changed(true); }, Object.fromEntries(Object.entries(FORMATS).map(([k, v]) => [k, v[0]])));
    sizeW = el('input', { type: 'number', min: 64, max: 4096, 'aria-label': 'Width' }); sizeH = el('input', { type: 'number', min: 64, max: 4096, 'aria-label': 'Height' });
    const onSize = () => { state.w = Math.min(4096, Math.max(64, +sizeW.value || 1080)); state.h = Math.min(4096, Math.max(64, +sizeH.value || 1350)); state.format = 'custom'; fmtChips.refresh(); fit(); draw(); changed(true); };
    sizeW.addEventListener('change', onSize); sizeH.addEventListener('change', onSize);
    markChips = chips(['none', 'centre', 'corner'], () => state.mark, v => { state.mark = v; mark(); changed(true); }, { none: 'No mark', centre: 'Mark centre', corner: 'Mark corner' });
    body.append(fmtChips, el('div', { className: 'size' }, [sizeW, el('span', { text: 'by' }), sizeH]), markChips, slider('seed', 'Seed', 1, 999, 1, 7, set('seed')));
  });
}
function stops() {
  stopBox.textContent = '';
  state.palette.forEach((c, i) => { const inp = el('input', { type: 'color', value: c, 'aria-label': 'Colour ' + (i + 1) }); inp.addEventListener('pointerdown', remember); inp.addEventListener('input', () => { state.palette[i] = inp.value; state.palette = state.palette.slice(); changed(); }); stopBox.append(inp); });
  if (state.palette.length < 7) stopBox.append(el('button', { type: 'button', className: 'mini', text: '+', 'aria-label': 'Add a colour', onclick: () => { remember(); state.palette = state.palette.concat(state.palette[state.palette.length - 1]); stops(); changed(); } }));
  if (state.palette.length > 2) stopBox.append(el('button', { type: 'button', className: 'mini', text: '−', 'aria-label': 'Remove a colour', onclick: () => { remember(); state.palette = state.palette.slice(0, -1); stops(); changed(); } }));
  stopBox.append(el('button', { type: 'button', className: 'mini mini--w', text: 'Flip', onclick: () => { remember(); state.palette = state.palette.slice().reverse(); stops(); changed(); } }));
  const key = state.palette.join(','); [...palBox.children].forEach((b, i) => b.setAttribute('aria-pressed', String(Object.values(L.PALETTES)[i].join(',') === key)));
}
function show() {
  L.F.forEach(f => { const r = rows[f[1]]; if (!r || !f[9]) return; r.row.hidden = !f[9](f[0] === 'light' ? state.light : state.glass); });
  L.F.filter(f => f[0] === 'glass').forEach(f => { rows[f[1]].row.hidden = state.glass === 'none' || (f[9] ? !f[9](state.glass) : false); });
  textField.hidden = state.light !== 'type'; photoBtn.hidden = state.light !== 'image'; eyeChips.hidden = state.light !== 'mark';
}
function sizes() { sizeW.value = state.w; sizeH.value = state.h; }
function mark() { const old = $('svg', frame); if (old) old.remove(); if (state.mark !== 'none') { frame.insertAdjacentHTML('beforeend', markSvg); $('svg', frame).dataset.at = state.mark; } }
function sync() {
  L.F.forEach(f => { const r = rows[f[1]]; r.input.value = state[f[1]]; paint(r); });
  rows.seed.input.value = state.seed; paint(rows.seed);
  lightChips.refresh(); glassChips.refresh(); eyeChips.refresh(); fmtChips.refresh(); markChips.refresh(); textField.value = state.text; stops(); sizes(); show(); mark();
}

// looks: small live pictures of each starting point
const lookBtns = [];
function markLook() { lookBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.name === look))); }
async function thumbs() {
  const keep = { w: eng.w, h: eng.h, q: eng.quality }, snap = state; busy = true;
  for (const lk of L.LOOKS) {
    const s = L.fill(lk);
    if (s.light === 'image') { if (!photo) photo = await loadImage(PHOTO); if (photo) eng.setImage(photo); }
    eng.setState(s); eng.resize(104, 130); eng.render(.2);
    const c = el('canvas', { width: 104, height: 130 }); c.getContext('2d').drawImage(canvas, 0, 0);
    const b = el('button', { type: 'button', title: lk.name, 'aria-label': lk.name, 'aria-pressed': 'false', onclick: () => { remember(); const n = L.fill(lk); n.format = state.format; n.w = state.w; n.h = state.h; n.mark = state.mark; apply(n, lk.name); } }, [c]);
    b.dataset.name = lk.name; lookBtns.push(b); $('#looks').append(b);
  }
  state = snap; eng.setState(state); eng.w = 0; fit(); busy = false; draw(); markLook();
}

function download(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function flash(btn, text) { const t = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = t; }, 1400); }
function composed() {
  if (state.mark === 'none') return canvas;
  const c = el('canvas', { width: eng.w, height: eng.h }), x = c.getContext('2d'); x.drawImage(canvas, 0, 0);
  const m = Math.min(eng.w, eng.h), w = state.mark === 'centre' ? m * .3 : Math.max(20, m * .1), k = w / 1424.53;
  x.translate(state.mark === 'centre' ? (eng.w - w) / 2 : m * .06, state.mark === 'centre' ? (eng.h - 1024.99 * k) / 2 : m * .06); x.scale(k, k); x.translate(-287.74, -487.51);
  x.fillStyle = '#fff'; x.fill(new Path2D(L.MARK)); return c;
}
function save() {
  busy = true; eng.quality = .7; eng.w = 0; eng.resize(state.w, state.h); eng.setState(state); eng.render(phase);
  composed().toBlob(b => { download(b, `capacity-light-${state.light}-${state.glass}-${state.seed}.png`); eng.quality = .55; eng.w = 0; fit(); busy = false; draw(); flash($('#save'), 'Saved'); }, 'image/png');
}
function record() {
  const btn = $('#rec'); if (btn.disabled) return;
  const type = ['video/mp4;codecs=avc1.640028', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!type) { flash(btn, 'Not supported'); return; }
  const k = Math.min(1, 1080 / Math.min(state.w, state.h), 1920 / Math.max(state.w, state.h)), w = Math.round(state.w * k / 2) * 2, h = Math.round(state.h * k / 2) * 2;
  busy = true; btn.disabled = true; eng.quality = .6; eng.w = 0; eng.resize(w, h); eng.setState(state);
  const out = state.mark === 'none' ? canvas : el('canvas', { width: w, height: h }), ox = out === canvas ? null : out.getContext('2d');
  const rec = new MediaRecorder(out.captureStream(60), { mimeType: type, videoBitsPerSecond: 18e6 }), parts = [], total = state.loop * 1000; let t0 = 0;
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  rec.onstop = () => { download(new Blob(parts, { type }), `capacity-light-${state.light}-${state.glass}-${state.seed}.${type.includes('mp4') ? 'mp4' : 'webm'}`); eng.quality = .55; eng.w = 0; fit(); busy = false; btn.disabled = false; btn.textContent = 'Record loop'; };
  const step = t => { if (!t0) { t0 = t; rec.start(); } const e = t - t0; eng.render((e / total) % 1); if (ox) ox.drawImage(composed(), 0, 0); btn.textContent = Math.min(99, Math.round(e / total * 100)) + '%'; if (e < total) requestAnimationFrame(step); else rec.stop(); };
  requestAnimationFrame(step);
}

const pick = el('input', { type: 'file', accept: 'image/*', hidden: true });
document.body.append(pick);
async function usePhoto(file) { if (!file || !file.type.startsWith('image/')) return; const im = await loadImage(URL.createObjectURL(file)); if (!im) return; remember(); photo = im; eng.setImage(im); state.light = 'image'; state.lsize = Math.max(1, (state.w / state.h) / (im.naturalWidth / im.naturalHeight)) * 1.02; sync(); draw(); changed(); }
pick.addEventListener('change', () => usePhoto(pick.files[0]));
frame.addEventListener('dragover', e => { e.preventDefault(); frame.classList.add('is-drop'); });
frame.addEventListener('dragleave', () => frame.classList.remove('is-drop'));
frame.addEventListener('drop', e => { e.preventDefault(); frame.classList.remove('is-drop'); usePhoto(e.dataTransfer.files[0]); });

$('#shuffle').addEventListener('click', () => { remember(); apply(L.shuffle(state, Math.floor(Math.random() * 2 ** 31))); });
$('#save').addEventListener('click', save);
$('#rec').addEventListener('click', record);
$('#link').addEventListener('click', async () => { history.replaceState(null, '', '#' + L.encode(state)); try { await navigator.clipboard.writeText(location.href); flash($('#link'), 'Copied'); } catch (e) { flash($('#link'), 'Copy the address'); } });
$('#undo').addEventListener('click', () => { const s = past.pop(); if (s) apply(JSON.parse(s)); $('#undo').disabled = !past.length; });
window.addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.code === 'Space') { e.preventDefault(); playBtn.click(); } if (e.key === 'r' && !e.metaKey && !e.ctrlKey) $('#shuffle').click(); if (e.key === 'z' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $('#undo').click(); } });
window.addEventListener('hashchange', () => { const s = L.decode(location.hash.slice(1)); if (s && L.encode(s) !== L.encode(state)) apply(s); });
new ResizeObserver(() => { if (!busy) { fit(); draw(); } }).observe(well);

window.lab = { get state() { return state; }, set: s => apply(L.fill(s)), seek: p => { playing = false; phase = p; draw(); } };
build();
document.fonts.load('700 expanded 100px "Mona Sans"').then(async () => { await needPhoto(); sync(); fit(); draw(); requestAnimationFrame(tick); setTimeout(thumbs, 60); });
})();
