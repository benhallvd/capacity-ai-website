// Capacity light engine. One idea: a light, read through a glass, then finished like film.
//   const eng = new CapacityLight.Engine(canvas); eng.setState(state); eng.resize(w, h); eng.render(phase)
// Three passes: SOURCE draws the light into a soft HDR buffer, GLASS reads that buffer through a medium
// (reeds, a fan, rings, a grid, liquid, a prism), FINISH adds bloom, tone, lens colour, vignette and grain.
// Everything loops on phase 0..1, so any state is a seamless loop and a still at any moment.
(() => {
'use strict';

const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
const float TAU = 6.28318530718;
uniform float P; uniform float PT; uniform float SEED; uniform float MORPH;
float hash1(float n){ return fract(sin(n * 127.1 + 3.7) * 43758.5453123); }
vec2 hash22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec4 mod289(vec4 x){ return x - floor(x * (1. / 289.)) * 289.; }
float mod289(float x){ return x - floor(x * (1. / 289.)) * 289.; }
vec4 permute(vec4 x){ return mod289(((x * 34.) + 1.) * x); }
float permute(float x){ return mod289(((x * 34.) + 1.) * x); }
vec4 tis(vec4 r){ return 1.79284291400159 - .85373472095314 * r; }
float tis(float r){ return 1.79284291400159 - .85373472095314 * r; }
vec4 grad4(float j, vec4 ip){
  vec4 p, s; p.xyz = floor(fract(vec3(j) * ip.xyz) * 7.) * ip.z - 1.;
  p.w = 1.5 - dot(abs(p.xyz), vec3(1.)); s = vec4(lessThan(p, vec4(0.)));
  p.xyz = p.xyz + (s.xyz * 2. - 1.) * s.www; return p;
}
float snoise(vec4 v){
  const vec4 C = vec4(.138196601125011, .276393202250021, .414589803375032, -.447213595499958);
  vec4 i = floor(v + dot(v, vec4(.309016994374947451)));
  vec4 x0 = v - i + dot(i, C.xxxx);
  vec4 i0; vec3 isX = step(x0.yzw, x0.xxx); vec3 isYZ = step(x0.zww, x0.yyz);
  i0.x = isX.x + isX.y + isX.z; i0.yzw = 1. - isX;
  i0.y += isYZ.x + isYZ.y; i0.zw += 1. - isYZ.xy; i0.z += isYZ.z; i0.w += 1. - isYZ.z;
  vec4 i3 = clamp(i0, 0., 1.), i2 = clamp(i0 - 1., 0., 1.), i1 = clamp(i0 - 2., 0., 1.);
  vec4 x1 = x0 - i1 + C.xxxx, x2 = x0 - i2 + C.yyyy, x3 = x0 - i3 + C.zzzz, x4 = x0 + C.wwww;
  i = mod289(i);
  float j0 = permute(permute(permute(permute(i.w) + i.z) + i.y) + i.x);
  vec4 j1 = permute(permute(permute(permute(i.w + vec4(i1.w, i2.w, i3.w, 1.)) + i.z + vec4(i1.z, i2.z, i3.z, 1.)) + i.y + vec4(i1.y, i2.y, i3.y, 1.)) + i.x + vec4(i1.x, i2.x, i3.x, 1.));
  vec4 ip = vec4(1. / 294., 1. / 49., 1. / 7., 0.);
  vec4 p0 = grad4(j0, ip), p1 = grad4(j1.x, ip), p2 = grad4(j1.y, ip), p3 = grad4(j1.z, ip), p4 = grad4(j1.w, ip);
  vec4 nm = tis(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= nm.x; p1 *= nm.y; p2 *= nm.z; p3 *= nm.w; p4 *= tis(dot(p4, p4));
  vec3 m0 = max(.6 - vec3(dot(x0, x0), dot(x1, x1), dot(x2, x2)), 0.);
  vec2 m1 = max(.6 - vec2(dot(x3, x3), dot(x4, x4)), 0.);
  m0 = m0 * m0; m1 = m1 * m1;
  return 49. * (dot(m0 * m0, vec3(dot(p0, x0), dot(p1, x1), dot(p2, x2))) + dot(m1 * m1, vec2(dot(p3, x3), dot(p4, x4))));
}
// smooth noise that returns to where it started once per loop
float nz(vec2 p, float k){ return snoise(vec4(p, MORPH * cos(TAU * P) + k * 7.31, MORPH * sin(TAU * P) + SEED * 3.17 + k * 1.93)); }
`;

const SOURCE = HEAD + `
uniform vec2 R; uniform float ASP;
uniform int LT; uniform vec2 LPOS;
uniform float LSIZE, LDETAIL, LSHARP, LSOFT, LANG, LWARP, LWSCALE, LBASE, LSPOT, LGAIN, LCYC, SWAY, KEEP, LSTRETCH, LSKEW, LPINCH, LSPREAD, LMIRROR;
uniform sampler2D TEX; uniform sampler2D DIST; uniform float TEXASP; uniform float LECHO;
uniform sampler2D RAMP; uniform float PSHIFT, PGAMMA, PCYCLE, PBANDS, PBEVEL;
out vec4 o;
float flowv(vec2 q, float sc, float fold){
  vec2 a = vec2(nz(q * sc, 1.), nz(q * sc + 5.2, 2.));
  vec2 b = vec2(nz(q * sc + fold * a + 1.7, 3.), nz(q * sc + fold * a + 9.2, 4.));
  float f = nz(q * sc + fold * 1.15 * b, 5.) * .72 + nz(q * sc * 1.9 + fold * b + 3., 6.) * .12 * min(fold, 1.5);
  return .5 + .62 * f;
}
// one cycle of light: an even swell, or a ramp with one hard edge like a fold of paper
float wave(float s, float sharp, float skew){
  float f = fract(s);
  float sym = pow(.5 + .5 * cos(TAU * f), sharp);
  float saw = pow(1. - f, sharp) * smoothstep(0., .035, f);
  return mix(sym, saw, skew);
}
vec3 ramp(float t){ return pow(texture(RAMP, vec2(clamp(t, .002, .998), .5)).rgb, vec3(2.2)); }
void main(){
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = (uv - .5) * vec2(ASP, 1.);
  vec2 q = p;
  if (LWARP > 0. && !(LT >= 7 && LT <= 8)) q += LWARP * .32 * vec2(nz(p * LWSCALE + 11., 7.), nz(p * LWSCALE + 23., 8.));
  vec2 c = LPOS + (LT >= 7 && LT <= 8 ? 0. : SWAY) * .1 * vec2(sin(TAU * P + SEED), sin(TAU * P * 2. + 1.3 + SEED));
  vec2 d = rot(-LANG) * (q - c);
  d.x /= LSTRETCH;
  if (LMIRROR > .5) d.x = abs(d.x);
  if (LMIRROR > 1.5) d.y = abs(d.y);
  if (LPINCH != 0.) d *= pow(max(length(d) / (LSIZE * .5), 1e-3), -LPINCH);
  float v = 0.; vec3 keep = vec3(0.);
  if (LT == 0) {
    v = flowv(q - c, 1.1 / LSIZE, LDETAIL * .3);
    v = smoothstep(.5 - .5 / LSHARP, .5 + .5 / LSHARP, v);
  } else if (LT == 1) {
    float n = floor(LDETAIL + .5);
    for (int i = 0; i < 12; i++) {
      float fi = float(i); if (fi >= n) break;
      vec2 oc = i == 0 ? vec2(0.) : (hash22(vec2(fi, SEED + 1.)) - .5) * vec2(1.7, 1.25) * (.45 + LSIZE);
      oc += SWAY * .22 * vec2(sin(TAU * (P + hash1(fi + SEED))), cos(TAU * (P + hash1(fi * 3.1 + SEED))));
      float s = LSIZE * (i == 0 ? 1. : mix(.3, .85, hash1(fi * 7.7 + SEED)));
      float r = length(d - oc) / s;
      v += exp(-pow(r, 2. * LSHARP) * 1.6) * (i == 0 ? 1. : mix(.45, .95, hash1(fi * 1.3 + SEED)));
    }
    v = 1.08 * (1. - exp(-v * 1.5));
  } else if (LT == 2) {
    float r = length(d) / LSIZE;
    v = wave(r * LDETAIL * .5 - PT * LCYC, LSHARP, LSKEW) * exp(-r * r * .9);
  } else if (LT == 3) {
    float n = floor(LDETAIL + .5);
    for (int i = 0; i < 12; i++) {
      float fi = float(i); if (fi >= n) break;
      float a = (fi - (n - 1.) * .5) * LSPREAD + SWAY * .22 * sin(TAU * P + fi * 2.1 + SEED);
      vec2 dir = vec2(sin(a), cos(a));
      float al = abs(dot(d, dir)), pe = abs(dot(d, vec2(-dir.y, dir.x)));
      float wd = LSIZE * (.04 + al * .5);
      v += exp(-pow(pe / wd, 2. * LSHARP)) / (1. + al * .9 / LSIZE);
    }
    v = 1.25 * (1. - exp(-v * 1.2));
  } else if (LT == 4) {
    float s = d.y / LSIZE * LDETAIL * .5 + PT * LCYC;
    v = wave(s, LSHARP, LSKEW);
  } else if (LT == 5) {
    float x = d.x / LSIZE;
    for (int j = 0; j < 2; j++) {
      float fj = float(j), ph = fj * 2.4 + SEED;
      float yc = .3 * sin(x * (1.7 - fj * .5) + TAU * PT * LCYC + ph) + .15 * sin(x * 3.9 - TAU * PT * LCYC * 2. + 1.3 + ph);
      float th = .1 + .24 * (.5 + .5 * sin(x * (2.3 + fj) + TAU * P + .7 + ph));
      float e = (d.y / LSIZE - yc) / th;
      v += exp(-pow(abs(e), 2. * LSHARP)) * (.5 + .5 * cos(e * 3.14159 * LDETAIL + x * 2. + fj)) * (j == 0 ? 1. : .55);
    }
    v = 1.2 * (1. - exp(-v * 1.4));
  } else if (LT == 6) {
    // petals: circles that all touch at one point, nested and evenly spaced, with a faint twin behind
    float r0 = LSIZE * .5;
    float w2 = pow(abs(d.y), 1.7) * pow(r0, .3);
    for (int j = 0; j < 2; j++) {
      float u = j == 0 ? -d.x : d.x;
      float sz = (u * u + w2) / (max(u, 1e-4) * r0);
      float env = smoothstep(0., .04, u / r0) * smoothstep(0., .25, sz) * exp(-pow(sz / 3.2, 2.));
      v += wave(sz * LDETAIL * .5 - PT * LCYC + (j == 0 ? 0. : .37), LSHARP, LSKEW) * env * (j == 0 ? 1. : .16);
    }
  } else {
    vec2 t = vec2(d.x / (LSIZE * TEXASP), d.y / LSIZE) + .5;
    float lod = LSOFT * 8.;
    vec4 tx = textureLod(TEX, t, lod), gl = textureLod(TEX, t, lod + 3.2);
    vec2 e = smoothstep(vec2(0.), vec2(.02 + LSOFT * .2), t) * smoothstep(vec2(0.), vec2(.02 + LSOFT * .2), 1. - t);
    float ins = e.x * e.y;
    float m = LT == 9 ? dot(tx.rgb, vec3(.299, .587, .114)) : tx.g;
    v = (pow(m, 1. / max(LSHARP, .05)) + .4 * dot(gl.rgb, vec3(.333))) * ins;
    if (LECHO > 0.) {
      float dd = texture(DIST, clamp(t, 0., 1.)).r + length(max(abs(t - .5) - .5, 0.) * vec2(TEXASP, 1.));
      v = max(v, pow(1. - clamp(dd / LECHO, 0., 1.), LSHARP));
    }
    if (LT != 9) v *= 1. - smoothstep(.15, .6, tx.r - tx.g);
    keep = tx.rgb * ins;
  }
  if (LBASE > 0.) { float f = flowv(p * .9 + 3.3, .8, .9); v += LBASE * f * (1. - .6 * clamp(v, 0., 1.)); }
  if (LSPOT > 0.) v *= mix(1., exp(-pow(length(p - c) / mix(2.4, .42, LSPOT), 2.)), smoothstep(0., .06, LSPOT));
  float t = pow(clamp(v, 0., 1.), PGAMMA);
  if (PBANDS >= 1.) {
    float n = floor(PBANDS + .5), k = t * n, fl = min(floor(k), n - 1.);
    t = (fl + .5 + PBEVEL * (k - fl - .5)) / n;
  }
  t = t * PCYCLE + PSHIFT;
  t = PCYCLE > 1.001 ? abs(fract(t * .5) * 2. - 1.) : clamp(t, 0., 1.);
  vec3 col = ramp(t);
  if (KEEP > 0.) col = mix(col, pow(keep, vec3(2.2)), KEEP);
  col *= 1. + LGAIN * pow(clamp(v, 0., 1.4), 3.);
  o = vec4(col, 1.);
}`;

const GLASS = HEAD + `
uniform vec2 R; uniform float ASP;
uniform sampler2D S;
uniform int GT; uniform vec2 GPOS;
uniform float GCOUNT, GANG, GLENS, GCURVE, GJIT, GSHIFT, GBEND, GBENDF, GDISP, GFROST, GEDGE, GSPEC, GVOL, GDRIFT, GGAP, GROUND, GTONE, GCOVER, GCANG, GCSOFT;
out vec4 o;
struct G { vec2 ps; float edge; float spec; float vol; float mask; };
vec2 toUV(vec2 p){ return p / vec2(ASP, 1.) + .5; }
float vn(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hash1(i + SEED), hash1(i + 1. + SEED), f); }
float prof1(float u){ return sign(u) * pow(abs(u), GCURVE); }
G glass(vec2 p, float w, vec2 liq){
  G g; g.ps = p; g.edge = 0.; g.spec = 0.; g.vol = 0.; g.mask = 1.;
  float lens = GLENS + (w - .5) * GDISP;
  float fr = (w - .5) * GFROST;
  if (GT == 1) {
    vec2 q = rot(-GANG) * (p - GPOS);
    q.x += GBEND * sin(q.y * GBENDF * TAU + TAU * P + SEED);
    float t = q.x * GCOUNT + GDRIFT * PT;
    t += GJIT * 1.1 * (vn(t * .41) - .5);
    float i = floor(t), f = fract(t), u = f * 2. - 1.;
    float xs = q.x + ((.5 - f) + prof1(u) * .5 * lens + fr) / GCOUNT;
    float ys = q.y + GSHIFT * (hash1(i * 1.7 + SEED) - .5);
    g.ps = GPOS + rot(GANG) * vec2(xs - GBEND * sin(ys * GBENDF * TAU + TAU * P + SEED), ys);
    g.edge = smoothstep(.78, 1., abs(u)); g.spec = exp(-pow((u + .55) / .14, 2.)); g.vol = u;
  } else if (GT == 2) {
    vec2 q = p - GPOS; float r = length(q), a = atan(q.y, q.x) - GANG;
    float n = floor(GCOUNT + .5);
    a += GBEND * 2. * sin(r * GBENDF * TAU + TAU * P + SEED);
    float t = a / TAU * n + GDRIFT * PT;
    float i = floor(t), f = fract(t), u = f * 2. - 1.;
    float as = a + ((.5 - f) + prof1(u) * .5 * lens + fr) / n * TAU;
    float rs = max(r + GSHIFT * (hash1(mod(i, n) * 1.7 + SEED) - .5), 0.);
    as -= GBEND * 2. * sin(rs * GBENDF * TAU + TAU * P + SEED);
    g.ps = GPOS + rs * vec2(cos(as + GANG), sin(as + GANG));
    g.edge = smoothstep(.78, 1., abs(u)); g.spec = exp(-pow((u + .55) / .14, 2.)); g.vol = u;
  } else if (GT == 3) {
    vec2 q = p - GPOS; float r = length(q), a = atan(q.y, q.x);
    float t = r * GCOUNT - GDRIFT * PT;
    t += GJIT * 1.1 * (vn(t * .41) - .5);
    float i = floor(t), f = fract(t), u = f * 2. - 1.;
    float rs = max(r + ((.5 - f) + prof1(u) * .5 * lens + fr) / GCOUNT, 0.);
    float as = a + GSHIFT * 1.4 * (hash1(i * 1.7 + SEED) - .5);
    g.ps = GPOS + rs * vec2(cos(as), sin(as));
    g.edge = smoothstep(.78, 1., abs(u)); g.spec = exp(-pow((u + .55) / .14, 2.)); g.vol = u;
  } else if (GT == 4) {
    vec2 q = rot(-GANG) * (p - GPOS) * GCOUNT; q.x += GDRIFT * PT;
    vec2 cell = floor(q), f = fract(q), u = f * 2. - 1.;
    vec2 pr = sign(u) * pow(abs(u), vec2(GCURVE));
    vec2 sh = GSHIFT * (hash22(cell + SEED) - .5) * GCOUNT;
    vec2 qs = q + (.5 - f) + pr * .5 * lens + fr + sh; qs.x -= GDRIFT * PT;
    g.ps = GPOS + rot(GANG) * (qs / GCOUNT);
    float m = max(abs(u.x), abs(u.y));
    g.edge = smoothstep(.8, 1., m); g.spec = exp(-pow((u.x + .5) / .2, 2.) - pow((u.y - .5) / .2, 2.)); g.vol = (u.x - u.y) * .5;
    if (GGAP > 0. || GTONE > 0.) {
      float hs = 1. - GGAP;
      if (GTONE > 0.) { vec3 cc = texture(S, toUV(GPOS + rot(GANG) * ((cell + .5 - vec2(GDRIFT * PT, 0.)) / GCOUNT))).rgb; hs *= mix(1., sqrt(clamp(dot(cc, vec3(.3, .5, .2)) * 1.4, 0., 1.)), GTONE); }
      vec2 a2 = abs(u); float rr = hs * GROUND;
      float sd = length(max(a2 - (hs - rr), 0.)) - rr;
      float aa = 2.5 * GCOUNT / R.y;
      g.mask = 1. - smoothstep(-aa, aa, sd);
    }
  } else if (GT == 5) {
    g.ps = p + liq * .016 * lens + liq * fr * .01;
    g.vol = clamp(liq.x * .12, -1., 1.);
  } else if (GT == 6) {
    vec2 q = p - GPOS; float r = length(q), a = atan(q.y, q.x) - GANG;
    float n = max(floor(GCOUNT + .5), 2.), seg = TAU / n;
    float u = mod(a, seg) / seg * 2. - 1.;
    float af = abs(u) * seg * .5 * (1. + GSHIFT) + fr * .04;
    float rs = r * (1. + (lens - 1.) * .1);
    g.ps = GPOS + rs * vec2(cos(af + GANG), sin(af + GANG));
    g.edge = smoothstep(.93, 1., abs(u)); g.vol = u;
  }
  return g;
}
void main(){
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = (uv - .5) * vec2(ASP, 1.);
  vec3 bare = texture(S, uv).rgb;
  if (GT == 0) { o = vec4(bare, 1.); return; }
  vec2 liq = vec2(0.); float caust = 1.;
  if (GT == 5) {
    float sc = GCOUNT * .14, e = .012;
    vec2 pp = rot(-GANG) * (p - GPOS);
    float h0 = nz(pp * sc, 9.), hx = nz((pp + vec2(e, 0.)) * sc, 9.), hy = nz((pp + vec2(0., e)) * sc, 9.);
    liq = rot(GANG) * (vec2(hx - h0, hy - h0) / e);
    caust = 1. - GSPEC * .012 * (dFdx(liq.x) + dFdy(liq.y)) * R.y;
  }
  float px = 1. / R.y;
  vec3 acc = vec3(0.), ws = vec3(0.); float mk = 0.;
  const int T = 10;
  for (int j = 0; j < T; j++) {
    float fj = float(j), w = (fj + .5) / float(T);
    vec2 jit = (vec2(fract(fj * .7548776662 + .5), fract(fj * .5698402909 + .5)) - .5) * px;
    G g = glass(p + jit, w, liq);
    vec3 c = texture(S, toUV(g.ps)).rgb;
    float lum = dot(c, vec3(.3, .5, .2));
    c *= 1. - GEDGE * g.edge * .85;
    c *= 1. + GVOL * g.vol * .55;
    c += GSPEC * g.spec * (.03 + lum * .9) * mix(vec3(1.), c / max(lum, .001), .5) * (GT == 5 ? 0. : 1.);
    c *= g.mask;
    vec3 sw = GDISP > 0. ? clamp(1.6 - abs(4. * w - vec3(1., 2., 3.)) * 1.2, 0., 1.) : vec3(1.);
    acc += c * sw; ws += sw; mk += g.mask;
  }
  vec3 col = acc / ws * clamp(caust, .4, 2.2);
  float m = 1.;
  if (GCOVER < .999) {
    vec2 dir = vec2(cos(GCANG), sin(GCANG));
    float s = dot(p, dir) / (abs(dir.x) * ASP * .5 + abs(dir.y) * .5);
    float thr = 1. - 2. * GCOVER;
    m = smoothstep(thr - GCSOFT - .0005, thr + GCSOFT + .0005, s);
  }
  o = vec4(mix(bare, col, m), 1.);
}`;

const DOWN = `#version 300 es
precision highp float; uniform sampler2D T; uniform vec2 RD; uniform vec2 TX; out vec4 o;
vec3 t(float x, float y, vec2 uv){ return texture(T, uv + vec2(x, y) * TX).rgb; }
void main(){ vec2 uv = gl_FragCoord.xy / RD;
  vec3 e = t(0., 0., uv);
  vec3 c = e * .125 + (t(-2., 2., uv) + t(2., 2., uv) + t(-2., -2., uv) + t(2., -2., uv)) * .03125
    + (t(0., 2., uv) + t(-2., 0., uv) + t(2., 0., uv) + t(0., -2., uv)) * .0625
    + (t(-1., 1., uv) + t(1., 1., uv) + t(-1., -1., uv) + t(1., -1., uv)) * .125;
  o = vec4(c, 1.); }`;

const UP = `#version 300 es
precision highp float; uniform sampler2D T; uniform sampler2D D; uniform vec2 RD; uniform vec2 TX; uniform float SPREAD; out vec4 o;
vec3 t(float x, float y, vec2 uv){ return texture(T, uv + vec2(x, y) * TX).rgb; }
void main(){ vec2 uv = gl_FragCoord.xy / RD;
  vec3 u = ((t(-1., 1., uv) + t(1., 1., uv) + t(-1., -1., uv) + t(1., -1., uv)) + (t(0., 1., uv) + t(0., -1., uv) + t(1., 0., uv) + t(-1., 0., uv)) * 2. + t(0., 0., uv) * 4.) / 16.;
  o = vec4(mix(texture(D, uv).rgb, u, SPREAD), 1.); }`;

const FINISH = `#version 300 es
precision highp float;
uniform sampler2D G; uniform sampler2D B; uniform vec2 R; uniform float FRAME;
uniform float EXPO, CONTRAST, SAT, BLOOM, HAL, SOFT, CA, VIG, GRAIN, GSIZE, FLIP;
uniform vec3 HTINT;
out vec4 o;
float h2(vec2 p){ uvec2 q = uvec2(ivec2(floor(p))) * uvec2(1597334673u, 3812015801u); uint n = (q.x ^ q.y) * 1597334673u; n ^= n >> 15; return float(n) * (1. / 4294967295.); }
float gr(vec2 p){ vec2 i = floor(p), f = fract(p); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y) * 2. - 1.; }
void main(){
  vec2 uv = gl_FragCoord.xy / R; if (FLIP > .5) uv.y = 1. - uv.y;
  vec2 d = uv - .5;
  vec3 c = vec3(texture(G, uv + d * CA).r, texture(G, uv).g, texture(G, uv - d * CA).b);
  vec3 b = texture(B, uv).rgb;
  c = mix(c, b, SOFT);
  vec3 glow = b * smoothstep(.03, .9, dot(b, vec3(.3, .5, .2))) * mix(vec3(1.), HTINT, HAL);
  c += glow * BLOOM;
  c *= EXPO;
  c = mix(c, .78 + .22 * tanh((c - .78) / .22), step(vec3(.78), c));
  c = mix(c, c * c * (3. - 2. * c), CONTRAST);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, SAT);
  c *= 1. - VIG * smoothstep(.25, .95, length(d * vec2(1., R.y / R.x) * 1.35) + .12 * length(d));
  c = pow(max(c, 0.), vec3(1. / 2.2));
  float n = gr(gl_FragCoord.xy / GSIZE + FRAME * 17.13) * .85 + gr(gl_FragCoord.xy / (GSIZE * 2.3) + 31.7 + FRAME * 5.71) * .22;
  float lw = dot(c, vec3(.333));
  c += n * GRAIN * (.12 + .88 * smoothstep(0., .3, lw)) * mix(1., .6, smoothstep(.7, 1., lw));
  c += (h2(gl_FragCoord.xy + 3.3) - .5) / 255.;
  o = vec4(clamp(c, 0., 1.), 1.);
}`;

const LIGHTS = ['flow', 'orbs', 'rings', 'beams', 'bands', 'ribbon', 'petals', 'mark', 'type', 'image'];
const GLASSES = ['none', 'reeds', 'fan', 'rings', 'grid', 'liquid', 'prism'];
const MARK = 'M287.74,1196.66h470.67l-212.19,315.84h313.72l140.15-208.88,140.33,208.88h313.72l-212.19-315.84h470.32l-171.07-254h-298.7l149.08-222.18-157.13-232.97-234.35,348.92-234.35-348.92-157.13,232.97,149.26,222.18h-298.89l-171.25,254Z';

class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available');
    this.float = !!gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('OES_texture_float_linear');
    const buf = this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.prog = { source: this._prog(SOURCE), glass: this._prog(GLASS), down: this._prog(DOWN), up: this._prog(UP), finish: this._prog(FINISH) };
    this.ramp = this._tex(); this.tex = this._tex(); this.dist = this._tex();
    gl.bindTexture(gl.TEXTURE_2D, this.dist); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array([1]));
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    this.texAsp = 1; this.texKey = ''; this.rampKey = ''; this.fb = {}; this.w = 0; this.h = 0; this.quality = .6; this.frame = 0; this.image = null;
  }
  _prog(fs) {
    const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = { loc: gl.getUniformLocation(p, info.name), type: info.type }; }
    return { p, u };
  }
  _tex() { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  _target(w, h, mirror) {
    const gl = this.gl, t = this._tex();
    if (mirror) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); }
    if (this.float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { f, t, w, h };
  }
  resize(w, h) {
    w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h));
    if (w === this.w && h === this.h && this.fb.s) return;
    const gl = this.gl; this.canvas.width = this.w = w; this.canvas.height = this.h = h;
    const kill = t => { if (t) { gl.deleteFramebuffer(t.f); gl.deleteTexture(t.t); } };
    kill(this.fb.s); kill(this.fb.g); (this.fb.d || []).forEach(kill); (this.fb.u || []).forEach(kill);
    const q = this.quality;
    this.fb.s = this._target(Math.max(8, Math.round(w * q)), Math.max(8, Math.round(h * q)), true);
    this.fb.g = this._target(w, h);
    this.fb.d = []; this.fb.u = [];
    let dw = w, dh = h;
    for (let i = 0; i < 7; i++) { dw = Math.max(2, dw >> 1); dh = Math.max(2, dh >> 1); this.fb.d.push(this._target(dw, dh)); this.fb.u.push(this._target(dw, dh)); if (Math.min(dw, dh) <= 6) break; }
  }
  setImage(img) { this.image = img; this.texKey = ''; }
  setState(s) {
    this.s = s;
    const key = s.palette.join(',');
    if (key !== this.rampKey) {
      this.rampKey = key; const gl = this.gl, c = document.createElement('canvas'); c.width = 512; c.height = 1;
      const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 512, 0);
      s.palette.forEach((col, i) => g.addColorStop(s.palette.length === 1 ? 0 : i / (s.palette.length - 1), col));
      x.fillStyle = g; x.fillRect(0, 0, 512, 1);
      gl.bindTexture(gl.TEXTURE_2D, this.ramp); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    }
    const tk = s.light === 'mark' ? 'mark:' + (s.eyes || 'none') : s.light === 'type' ? 'type:' + s.text : s.light === 'image' ? 'image:' + (this.image ? this.image.src.slice(-80) + this.image.naturalWidth : '') : '';
    if (tk && tk !== this.texKey) { this.texKey = tk; this._source(s); }
  }
  _source(s) {
    const gl = this.gl, c = document.createElement('canvas'), x = c.getContext('2d');
    if (s.light === 'image' && this.image && this.image.naturalWidth) {
      const k = Math.min(1, 2048 / Math.max(this.image.naturalWidth, this.image.naturalHeight));
      c.width = Math.round(this.image.naturalWidth * k); c.height = Math.round(this.image.naturalHeight * k);
      x.drawImage(this.image, 0, 0, c.width, c.height);
    } else if (s.light === 'type') {
      const lines = String(s.text || ' ').toUpperCase().split('\n').slice(0, 5), fs = 400, lh = fs * .96;
      x.font = `700 expanded ${fs}px "Mona Sans", "Rethink Sans", sans-serif`;
      const wmax = Math.max(...lines.map(l => x.measureText(l).width), 10), pad = fs * .45;
      const sc = Math.min(1, 2048 / (wmax + pad * 2));
      c.width = Math.round((wmax + pad * 2) * sc); c.height = Math.round((lines.length * lh + pad * 2) * sc);
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
      x.scale(sc, sc); x.font = `700 expanded ${fs}px "Mona Sans", "Rethink Sans", sans-serif`; x.letterSpacing = '-5px';
      x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
      lines.forEach((l, i) => x.fillText(l, (wmax + pad * 2) / 2, pad + fs * .78 + i * lh));
    } else {
      c.width = 2048; c.height = 1638;
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
      const k = 1.0; x.translate(1024, 819); x.scale(k, k); x.translate(-1000, -1000);
      x.fillStyle = '#fff'; x.fill(new Path2D(MARK));
      // the Intelligence character: the mark with two eyes, open, closed or glancing
      if (s.eyes && s.eyes !== 'none') { x.fillStyle = '#f00'; x.strokeStyle = '#f00'; x.lineWidth = 30; x.lineCap = 'round';
        x.lineWidth = 40;
        [880, 1120].forEach(ex => { if (s.eyes === 'closed') { x.beginPath(); x.arc(ex, 1030, 58, .12 * Math.PI, .88 * Math.PI); x.stroke(); }
          else { const dx = s.eyes === 'glance' ? 30 : 0, dy = s.eyes === 'glance' ? -22 : 0, h = s.eyes === 'glance' ? 200 : 236; x.beginPath(); x.roundRect(ex - 54 + dx, 1052 - h / 2 + dy, 108, h, 54); x.fill(); } }); }
    }
    this.texAsp = c.width / c.height;
    if (s.light !== 'image') this._distance(c);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  // distance from every point to the shape, so the shape can echo outwards in even steps
  _distance(src) {
    const gl = this.gl, k = Math.min(1, 720 / Math.max(src.width, src.height)), w = Math.round(src.width * k), h = Math.round(src.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, w, h);
    const px = x.getImageData(0, 0, w, h).data, INF = 1e12, g = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = px[i * 4] > 127 ? 0 : INF;
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    const edt = len => { let q = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let i = 1; i < len; i++) { let sx; do { const r = v[q]; sx = (f[i] + i * i - f[r] - r * r) / (2 * i - 2 * r); } while (sx <= z[q] && --q > -1); q++; v[q] = i; z[q] = sx; z[q + 1] = INF; }
      q = 0; for (let i = 0; i < len; i++) { while (z[q + 1] < i) q++; const r = v[q]; d[i] = (i - r) * (i - r) + f[r]; } };
    for (let xx = 0; xx < w; xx++) { for (let y = 0; y < h; y++) f[y] = g[y * w + xx]; edt(h); for (let y = 0; y < h; y++) g[y * w + xx] = d[y]; }
    for (let y = 0; y < h; y++) { for (let xx = 0; xx < w; xx++) f[xx] = g[y * w + xx]; edt(w); for (let xx = 0; xx < w; xx++) g[y * w + xx] = d[xx]; }
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) out[(h - 1 - y) * w + xx] = Math.sqrt(g[y * w + xx]) / h;
    gl.bindTexture(gl.TEXTURE_2D, this.dist); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, out); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }
  _use(name, target, vals, tex) {
    const gl = this.gl, pr = this.prog[name]; gl.useProgram(pr.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null);
    const w = target ? target.w : this.w, h = target ? target.h : this.h; gl.viewport(0, 0, w, h);
    let unit = 0;
    for (const k in tex) { if (!pr.u[k]) continue; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.uniform1i(pr.u[k].loc, unit); unit++; }
    for (const k in vals) { const u = pr.u[k]; if (!u) continue; const v = vals[k];
      if (u.type === gl.INT) gl.uniform1i(u.loc, v); else if (Array.isArray(v)) { if (v.length === 2) gl.uniform2f(u.loc, v[0], v[1]); else gl.uniform3f(u.loc, v[0], v[1], v[2]); } else gl.uniform1f(u.loc, v); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  render(phase) {
    const s = this.s, fb = this.fb, rad = Math.PI / 180, asp = this.w / this.h;
    const P = ((phase % 1) + 1) % 1;
    const common = { P, PT: P + s.breath * .14 * Math.sin(2 * Math.PI * P), SEED: s.seed % 1000 * .137, MORPH: s.morph, ASP: asp };
    this._use('source', fb.s, Object.assign({
      R: [fb.s.w, fb.s.h], LT: LIGHTS.indexOf(s.light), LPOS: [s.lx * asp * .5, s.ly * .5], LSIZE: (s.light === 'type' || s.light === 'mark') ? s.lsize * Math.min(1, asp * .96 / this.texAsp) : s.lsize, LDETAIL: s.ldetail, LSHARP: s.lsharp, LSOFT: s.lsoft, LANG: s.lang * rad,
      LWARP: s.lwarp, LWSCALE: s.lwscale, LBASE: s.lbase, LSPOT: s.lspot, LGAIN: s.lgain, LCYC: Math.round(s.travel), SWAY: s.sway, KEEP: s.light === 'image' ? s.keep : 0, LSTRETCH: s.lstretch, LSKEW: s.lskew, LPINCH: s.lpinch, LSPREAD: s.lspread * rad, LMIRROR: s.lmirror,
      TEXASP: this.texAsp, LECHO: (s.light === 'mark' || s.light === 'type') ? s.lecho : 0, PSHIFT: s.pshift, PGAMMA: s.pgamma, PCYCLE: s.pcycle, PBANDS: s.pbands, PBEVEL: s.pbevel,
    }, common), { TEX: this.tex, RAMP: this.ramp, DIST: this.dist });
    this._use('glass', fb.g, Object.assign({
      R: [this.w, this.h], GT: GLASSES.indexOf(s.glass), GPOS: [s.gx * asp * .5, s.gy * .5], GCOUNT: s.gcount, GANG: s.gang * rad, GLENS: s.glens, GCURVE: s.gcurve, GJIT: s.gjit, GSHIFT: s.gshift,
      GBEND: s.gbend, GBENDF: s.gbendf, GDISP: s.gdisp, GFROST: s.gfrost, GEDGE: s.gedge, GSPEC: s.gspec, GVOL: s.gvol, GDRIFT: Math.round(s.gdrift), GGAP: s.ggap, GROUND: s.ground, GTONE: s.gtone,
      GCOVER: s.gcover, GCANG: s.gcang * rad, GCSOFT: s.gcsoft,
    }, common), { S: fb.s.t });
    let src = fb.g;
    for (const d of fb.d) { this._use('down', d, { RD: [d.w, d.h], TX: [1 / src.w, 1 / src.h] }, { T: src.t }); src = d; }
    const n = fb.d.length; let up = fb.d[n - 1];
    const spread = .35 + .55 * s.bradius;
    for (let i = n - 2; i >= 0; i--) { const u = fb.u[i]; this._use('up', u, { RD: [u.w, u.h], TX: [1 / up.w, 1 / up.h], SPREAD: spread }, { T: up.t, D: fb.d[i].t }); up = u; }
    const hx = s.palette[Math.max(0, s.palette.length - 2)] || '#ffffff', hn = parseInt(hx.slice(1), 16);
    this._use('finish', null, {
      R: [this.w, this.h], FRAME: s.grainmove ? Math.floor(P * 240) : 0, EXPO: s.expo, CONTRAST: s.contrast, SAT: s.sat, BLOOM: s.bloom, HAL: s.halation, SOFT: s.soft, CA: s.ca, VIG: s.vig,
      GRAIN: s.grain, GSIZE: Math.max(1, s.gsize * this.h / 1350), FLIP: 0, HTINT: [(hn >> 16 & 255) / 255 * 1.2 + .15, (hn >> 8 & 255) / 255 * 1.2 + .15, (hn & 255) / 255 * 1.2 + .15],
    }, { G: fb.g.t, B: up.t });
  }
}

// every variable: [group, key, label, min, max, step, default, random low, random high, only-for]
const F = [
  ['light', 'lsize', 'Size', .08, 2.5, .01, .7, .35, 1.2],
  ['light', 'lx', 'Across', -1.2, 1.2, .01, 0, -.5, .5],
  ['light', 'ly', 'Up', -1.2, 1.2, .01, 0, -.5, .5],
  ['light', 'ldetail', 'Detail', 0, 12, .1, 3, 1, 6, l => l !== 'mark' && l !== 'type' && l !== 'image'],
  ['light', 'lsharp', 'Edge', .3, 6, .01, 1.4, .7, 3],
  ['light', 'lskew', 'Fold', 0, 1, .01, 0, 0, 0, l => l === 'bands' || l === 'rings' || l === 'petals'],
  ['light', 'lspread', 'Spread', 2, 180, 1, 60, 20, 90, l => l === 'beams'],
  ['light', 'lstretch', 'Stretch', .2, 5, .01, 1, .6, 2.2],
  ['light', 'lpinch', 'Bulge', -.9, .9, .01, 0, 0, 0],
  ['light', 'lmirror', 'Mirror', 0, 2, 1, 0, 0, 0],
  ['light', 'lang', 'Turn', 0, 360, 1, 0, 0, 360],
  ['light', 'lsoft', 'Blur', 0, 1, .01, .12, 0, .5, l => l === 'mark' || l === 'type' || l === 'image'],
  ['light', 'lecho', 'Echo', 0, 1.5, .005, 0, 0, 0, l => l === 'mark' || l === 'type'],
  ['light', 'keep', 'Photo colour', 0, 1, .01, 0, 0, 0, l => l === 'image'],
  ['light', 'lwarp', 'Melt', 0, 2, .01, .3, 0, .9],
  ['light', 'lwscale', 'Melt scale', .2, 5, .01, 1, .5, 2.4],
  ['light', 'lbase', 'Haze', 0, 1, .01, .1, 0, .35],
  ['light', 'lspot', 'Fall to dark', 0, 1, .01, .25, 0, .7],
  ['light', 'lgain', 'Glow', 0, 4, .01, .6, .1, .8],
  ['glass', 'gcount', 'Density', 1, 140, .5, 22, 6, 60],
  ['glass', 'gang', 'Turn', 0, 360, 1, 0, 0, 0],
  ['glass', 'gx', 'Across', -2, 2, .01, 0, -1.2, 1.2, g => g === 'fan' || g === 'rings' || g === 'reeds' || g === 'grid'],
  ['glass', 'gy', 'Up', -2, 2, .01, 0, -1.2, 1.2, g => g === 'fan' || g === 'rings' || g === 'grid'],
  ['glass', 'glens', 'Lens', -6, 10, .01, 3, -3, 7],
  ['glass', 'gcurve', 'Curve', .35, 3, .01, 1, .6, 2, g => g !== 'liquid' && g !== 'prism'],
  ['glass', 'gjit', 'Uneven', 0, 1, .01, .15, 0, .6, g => g === 'reeds' || g === 'rings'],
  ['glass', 'gshift', 'Slip', 0, 1.5, .01, .05, 0, .5, g => g !== 'liquid'],
  ['glass', 'gbend', 'Bend', 0, .4, .001, 0, 0, .08, g => g === 'reeds' || g === 'fan'],
  ['glass', 'gbendf', 'Bend rate', .1, 5, .01, 1, .3, 2, g => g === 'reeds' || g === 'fan'],
  ['glass', 'gdisp', 'Split colour', 0, 3, .01, .1, 0, .35],
  ['glass', 'gfrost', 'Frost', 0, 2, .01, .1, 0, .7],
  ['glass', 'gedge', 'Seams', 0, 1, .01, .3, 0, .7, g => g !== 'liquid'],
  ['glass', 'gspec', 'Shine', 0, 1.5, .01, .25, 0, .7],
  ['glass', 'gvol', 'Depth', 0, 1.5, .01, .3, 0, .9],
  ['glass', 'ggap', 'Gap', 0, .7, .01, 0, 0, 0, g => g === 'grid'],
  ['glass', 'ground', 'Round', 0, 1, .01, 0, 0, 0, g => g === 'grid'],
  ['glass', 'gtone', 'Halftone', 0, 1, .01, 0, 0, 0, g => g === 'grid'],
  ['glass', 'gcover', 'Cover', 0, 1, .01, 1, 1, 1],
  ['glass', 'gcang', 'Cover turn', 0, 360, 1, 0, 0, 360],
  ['glass', 'gcsoft', 'Cover edge', 0, .6, .005, .02, 0, .3],
  ['colour', 'pshift', 'Shift', -.6, .6, .005, 0, -.08, .08],
  ['colour', 'pgamma', 'Weight', .3, 4, .01, 1.5, 1.35, 2.4],
  ['colour', 'pcycle', 'Repeat', 1, 5, .01, 1, 1, 1],
  ['colour', 'pbands', 'Bands', 0, 18, 1, 0, 0, 0],
  ['colour', 'pbevel', 'Band slope', 0, 1, .01, .35, 0, 1],
  ['finish', 'expo', 'Exposure', .3, 3, .01, 1, .85, 1.3],
  ['finish', 'contrast', 'Contrast', 0, 1, .01, .25, .1, .5],
  ['finish', 'sat', 'Colour', 0, 2, .01, 1.05, .9, 1.2],
  ['finish', 'bloom', 'Bloom', 0, 2, .01, .35, .15, .7],
  ['finish', 'bradius', 'Bloom reach', 0, 1, .01, .6, .3, .9],
  ['finish', 'halation', 'Tint', 0, 1, .01, .3, 0, .6],
  ['finish', 'soft', 'Soft focus', 0, 1, .01, 0, 0, .2],
  ['finish', 'ca', 'Lens fringe', 0, .02, .0002, .0015, 0, .004],
  ['finish', 'vig', 'Vignette', 0, 1, .01, .25, .1, .5],
  ['finish', 'grain', 'Grain', 0, .5, .005, .065, .04, .1],
  ['finish', 'gsize', 'Grain size', 1, 4, .05, 1.4, 1, 2],
  ['motion', 'loop', 'Loop seconds', 3, 40, .5, 12, 9, 18],
  ['motion', 'morph', 'Change', 0, 1.6, .01, .35, .15, .7],
  ['motion', 'travel', 'Travel', -4, 4, 1, 1, -1, 2],
  ['motion', 'sway', 'Sway', 0, 1.5, .01, .4, .1, .9],
  ['motion', 'breath', 'Ease', 0, 1, .01, .6, .3, .9],
  ['motion', 'gdrift', 'Glass slide', -6, 6, 1, 0, 0, 0],
];

const PALETTES = {
  Capacity: ['#03040c', '#081648', '#0512e8', '#1b63f8', '#6f52f0', '#aad7ff', '#ffffff'],
  Night: ['#000000', '#040a2e', '#0512e8', '#3b79f9', '#e8f1ff'],
  Ice: ['#00020a', '#06308a', '#1b63f8', '#7cc4ff', '#ffffff'],
  Paper: ['#f6f6f6', '#eaf1ff', '#9dbcff', '#1b63f8', '#0512e8', '#03040c'],
  Sales: ['#01070c', '#003a52', '#00a2d6', '#7fe0ff', '#ffffff'],
  Data: ['#04030f', '#1a0f7a', '#4631fe', '#9c8dff', '#ffffff'],
  Violet: ['#05030f', '#2a0a6e', '#7b0dee', '#c58bff', '#fff4ff'],
  Ember: ['#0a0201', '#4a0a02', '#c8250a', '#ff6a1a', '#ffc46b', '#fff6e0'],
  Signal: ['#0b0100', '#5a0800', '#ff2a12', '#ff8a5c', '#fff0ea'],
  Acid: ['#020a02', '#0c3d0a', '#3fae1c', '#e6f21a', '#fbffd6'],
  Dusk: ['#03040c', '#1b1a6b', '#8a2bd6', '#ff5c8a', '#ffe0d2'],
  Rose: ['#0c0208', '#5a0a3c', '#ed0b7e', '#ff8cc0', '#fff0f7'],
  Mono: ['#000000', '#1c1c1c', '#7a7a7a', '#e9e9e9', '#ffffff'],
};

const DEFAULTS = { light: 'flow', glass: 'reeds', text: 'REACH', palette: PALETTES.Capacity.slice(), seed: 7, grainmove: 1, eyes: 'none', mark: 'none', format: 'post', w: 1080, h: 1350 };
F.forEach(f => { DEFAULTS[f[1]] = f[6]; });

const EMBER = ['#0a0201', '#3a0802', '#c8250a', '#ff6a1a', '#ffc46b', '#fff6e0'], DEEP = ['#000000', '#03082a', '#0512e8', '#4a6bff', '#eef3ff'], INTEL = ['#000000', '#02061f', '#0512e8', '#3f63ff', '#dfe8ff'];
// Each look is one light through one glass. They are starting points: every value can be changed in the creator.
const LOOKS = [
  { name: 'Petals', light: 'petals', glass: 'none', palette: DEEP, lsize: .62, ldetail: 2.5, lsharp: .75, lx: .8, lstretch: 1.2, lwarp: .14, lbase: 0, lspot: 0, lgain: 1.2, bloom: .5, soft: .12, pgamma: 1.25, travel: 1, seed: 3 },
  { name: 'Reed', light: 'orbs', glass: 'reeds', ldetail: 4, lsize: .5, lsharp: 1.2, lx: .1, ly: -.1, gcount: 14, glens: 3.2, gcurve: 1.2, gjit: .12, gshift: .25, gdisp: .1, gfrost: .12, gedge: .3, gspec: .35, gvol: .45, lwarp: .5, lbase: .05, lspot: 0, lgain: .5, pgamma: 2, seed: 12 },
  { name: 'Hourglass', light: 'beams', glass: 'reeds', palette: EMBER, ldetail: 2, lspread: 34, lsize: .7, lsharp: 1, gcount: 20, glens: 0, gjit: .5, gshift: .04, gdisp: 0, gfrost: 0, gedge: .12, gspec: 0, gvol: .25, lwarp: 0, lbase: .04, lspot: 0, lgain: .4, pgamma: 2.2, bloom: .35, sway: 1, seed: 21 },
  { name: 'Fan', light: 'bands', glass: 'fan', palette: PALETTES.Ice, ldetail: 2.2, lsize: 1.1, lsharp: 1.3, lang: 28, gx: -1.25, gy: -1.2, gcount: 72, glens: 5.5, gcurve: 1.3, gshift: .12, gdisp: .1, gfrost: .5, gedge: .2, gspec: .2, gvol: .55, lwarp: .7, lwscale: .8, lbase: .04, lspot: 0, lgain: .2, pgamma: 2.4, expo: .92, soft: .06, travel: 1, seed: 5 },
  { name: 'Terraces', light: 'bands', glass: 'reeds', palette: ['#12052e', '#4a1aa6', '#9a5cf5', '#e3c9ff', '#ffffff'], ldetail: 3, lsize: 1, lsharp: .7, lskew: 1, lang: 97, gang: 90, gcount: 11, glens: 0, gjit: .35, gshift: 0, gdisp: 0, gfrost: 0, gedge: 0, gspec: 0, gvol: 0, lwarp: 1.3, lwscale: .5, lbase: 0, lspot: 0, lgain: .2, pgamma: .85, bloom: .2, vig: .1, travel: 1, seed: 31 },
  { name: 'Columns', light: 'bands', glass: 'reeds', palette: ['#04030c', '#0d2a66', '#2a8fe0', '#b9a8ff', '#f6f0ff'], ldetail: 2.2, lsize: 1, lsharp: 1, lskew: 1, lang: 180, gcount: 15, glens: 0, gjit: .6, gshift: .9, gdisp: 0, gfrost: 0, gedge: .1, gspec: 0, gvol: .25, lwarp: .6, lwscale: .5, lbase: 0, lspot: 0, lgain: .3, pgamma: 1.1, bloom: .25, travel: 1, seed: 7 },
  { name: 'Liquid', light: 'orbs', glass: 'none', palette: ['#02030a', '#07114f', '#1638f0', '#4f86ff', '#f4f6ff', '#ffffff'], ldetail: 1, lsize: .7, lsharp: 2.4, lx: -.5, ly: .55, lwarp: 1.5, lwscale: .5, lbase: .12, lspot: 0, lgain: .1, bloom: .12, contrast: .15, vig: .1, grain: .06, pgamma: 1, morph: .5, sway: 1, seed: 44 },
  { name: 'Curtain', light: 'orbs', glass: 'reeds', palette: ['#00020a', '#031a66', '#0a4dff', '#39b8ff', '#eafcff'], ldetail: 1, lsize: .75, lsharp: .9, lstretch: .7, gcount: 100, glens: 0, gjit: .8, gshift: .35, gdisp: 0, gfrost: 0, gedge: .35, gspec: .1, gvol: .5, lwarp: .4, lbase: .12, lspot: 0, lgain: .8, pgamma: 1.3, bloom: .4, sway: 1.2, seed: 9 },
  { name: 'Ribbon', light: 'ribbon', glass: 'none', palette: ['#000000', '#051a52', '#2f7dff', '#cfe6ff', '#ffffff'], lsize: .8, ldetail: 2, lsharp: 1.1, lang: 12, lwarp: .9, lwscale: 1.2, lbase: 0, lspot: 0, lgain: 1, bloom: .5, soft: .06, pgamma: 1.3, travel: 1, seed: 8 },
  { name: 'Echo', light: 'mark', glass: 'none', palette: EMBER, lsize: .62, lsoft: .02, lsharp: 1, lecho: .6, pbands: 10, pbevel: .22, pgamma: 1, lwarp: 0, lbase: 0, lspot: 0, lgain: 0, bloom: .22, sway: 0, seed: 1 },
  { name: 'Mosaic', light: 'petals', glass: 'grid', palette: DEEP, lsize: .7, ldetail: 2.4, lsharp: .8, lx: .85, lstretch: 1.2, gcount: 14, glens: 0, gshift: 0, gdisp: 0, gfrost: 0, gedge: 0, gspec: 0, gvol: 0, gcover: .5, gcang: 180, gcsoft: .12, lwarp: .14, lspot: 0, lbase: 0, lgain: .8, bloom: .4, pgamma: 1.2, travel: 1, seed: 9 },
  { name: 'Halftone', light: 'rings', glass: 'grid', palette: ['#020814', '#06245e', '#1b63f8', '#bfe6ff', '#ffffff'], ldetail: 1.7, lsize: .95, lsharp: 2.2, ly: .2, gcount: 46, glens: 0, ggap: .06, ground: 1, gtone: 1, gedge: 0, gspec: 0, gvol: 0, gdisp: 0, gfrost: 0, gshift: 0, lbase: .18, lspot: 0, lgain: .4, bloom: .35, pgamma: 1.2, travel: 1, seed: 2 },
  { name: 'Wall', light: 'type', text: '52%', glass: 'grid', palette: ['#000208', '#03103e', '#0512e8', '#35d6ff', '#eaffff'], lsize: 1, lsoft: .1, lsharp: 1.2, gcount: 58, glens: 0, ggap: .16, ground: .3, gtone: .15, sway: .15, gedge: 0, gspec: 0, gvol: 0, gdisp: 0, gfrost: 0, gshift: 0, lwarp: .15, lbase: .1, lspot: .2, lgain: 1.2, bloom: .6, bradius: .45, pgamma: 1.2, seed: 6 },
  { name: 'Brick', light: 'orbs', glass: 'grid', palette: PALETTES.Violet, ldetail: 6, lsize: .5, lsharp: 1.3, gcount: 6, glens: -3, gcurve: 1.5, gshift: .02, gdisp: .15, gfrost: .5, gedge: .5, gspec: .4, gvol: .3, lbase: .1, lspot: .1, lgain: .4, bloom: .35, pgamma: 1.8, sway: 1.2, seed: 17 },
  { name: 'Behind glass', light: 'image', glass: 'reeds', palette: PALETTES.Violet, lsize: 1.25, lsoft: .3, lsharp: .45, gcount: 30, glens: 2.2, gjit: .1, gshift: .01, gdisp: .1, gfrost: .8, gedge: .3, gspec: .2, gvol: .2, lwarp: .05, lbase: .06, lspot: 0, lgain: 0, bloom: .22, soft: .1, pgamma: 1.6, expo: .9, sway: .5, seed: 4 },
  { name: 'Word', light: 'type', text: 'REACH', glass: 'reeds', palette: PALETTES.Mono, lsize: 1, lsoft: .03, lsharp: 1, gcount: 40, glens: 1.9, gcurve: 1.7, gjit: 0, gshift: 0, gdisp: 0, gfrost: .5, gedge: 0, gspec: 0, gvol: 0, lwarp: 0, lbase: 0, lspot: 0, lgain: .3, bloom: .25, pgamma: 1, gdrift: 2, seed: 10 },
  { name: 'Prism', light: 'beams', glass: 'prism', palette: PALETTES.Capacity, ldetail: 1, lsize: .62, lsharp: .9, lx: .2, ly: .2, lang: 32, gcount: 3, gang: 90, glens: 1, gshift: 0, gdisp: .1, gfrost: .4, gedge: 0, gspec: 0, gvol: .1, lwarp: .35, lbase: .04, lspot: .2, lgain: .7, bloom: .5, soft: .08, pgamma: 1.7, sway: 1.3, seed: 14 },
  { name: 'Flare', light: 'orbs', glass: 'reeds', palette: EMBER, ldetail: 3, lsize: .5, lsharp: 1, ly: -.25, gcount: 70, glens: 0, gjit: .85, gshift: 1.1, gdisp: 0, gfrost: 0, gedge: .2, gspec: 0, gvol: .5, lwarp: .6, lbase: .1, lspot: 0, lgain: .4, pgamma: 2.6, bloom: .4, sway: 1.2, seed: 27 },
  { name: 'Asleep', light: 'mark', eyes: 'closed', glass: 'reeds', palette: INTEL, lsize: .62, lsoft: .03, lecho: .35, lsharp: 2.6, gcount: 46, glens: 1, gfrost: 1.6, gedge: .2, gspec: 0, gvol: .12, gdisp: 0, gjit: 0, gshift: 0, lbase: 0, lspot: 0, lgain: 0, bloom: .25, soft: .1, pgamma: 1.5, expo: .55, vig: .4, seed: 2 },
  { name: 'Learning', light: 'mark', eyes: 'glance', glass: 'grid', palette: INTEL, lsize: .62, lsoft: .02, lecho: .9, lsharp: 1.3, pbands: 9, pbevel: .3, gcount: 16, glens: 0, gshift: 0, gdisp: 0, gfrost: 0, gedge: 0, gspec: 0, gvol: 0, gcover: .5, gcang: 180, gcsoft: .1, lbase: 0, lspot: 0, lgain: 0, bloom: .3, pgamma: 1.3, seed: 2 },
  { name: 'Ready', light: 'mark', eyes: 'open', glass: 'none', palette: INTEL, lsize: .62, lsoft: .01, lecho: .75, lsharp: 2.2, lbase: 0, lspot: 0, lgain: .5, bloom: .55, soft: .04, pgamma: 1.15, seed: 2 },
  { name: 'Sea', light: 'bands', glass: 'liquid', palette: PALETTES.Capacity, ldetail: 2.6, lsize: 1.2, lsharp: .9, lskew: .7, lang: 6, gcount: 7, glens: 4, gdisp: .1, gfrost: .5, gspec: .4, gvol: .2, lwarp: .9, lwscale: .5, lbase: .05, lspot: 0, lgain: .3, bloom: .35, pgamma: 1.9, travel: 1, morph: .5, seed: 19 },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function fill(partial) { const s = JSON.parse(JSON.stringify(DEFAULTS)); Object.assign(s, JSON.parse(JSON.stringify(partial || {}))); delete s.name; return s; }
function encode(s) { const d = {}; for (const k in s) { if (k === 'name') continue; if (JSON.stringify(s[k]) !== JSON.stringify(DEFAULTS[k])) d[k] = typeof s[k] === 'number' ? +s[k].toFixed(4) : s[k]; } return btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function decode(str) { try { return fill(JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/')))))); } catch (e) { return null; } }
function rng(seed) { let a = (Math.imul((seed ^ 0x9E3779B9) >>> 0, 0x85EBCA6B) >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// a new look nobody has seen: a light, a glass and a palette drawn at random, each variable inside its good range
function shuffle(prev, seed) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], s = fill({});
  s.format = prev.format; s.w = prev.w; s.h = prev.h; s.mark = prev.mark; s.text = prev.text; s.loop = prev.loop;
  s.light = pick(['flow', 'orbs', 'orbs', 'rings', 'beams', 'beams', 'bands', 'bands', 'bands', 'ribbon', 'petals', 'petals', 'mark']);
  s.glass = pick(['reeds', 'reeds', 'reeds', 'reeds', 'fan', 'rings', 'grid', 'grid', 'liquid', 'prism', 'none', 'none']);
  F.forEach(f => { const lo = f[7], hi = f[8]; let v = lo + (hi - lo) * r(); v = Math.round(v / f[5]) * f[5]; s[f[1]] = clamp(+v.toFixed(4), f[3], f[4]); });
  const names = Object.keys(PALETTES).filter(n => n !== 'Paper'); s.palette = PALETTES[r() < .45 ? pick(['Capacity', 'Night', 'Ice']) : pick(names)].slice();
  s.seed = Math.floor(r() * 999) + 1;
  s.lang = pick([0, 0, 0, 20, 45, 90, 135, 160]) + Math.round((r() - .5) * 16);
  if (s.glass === 'reeds') { s.gang = pick([0, 0, 0, 0, 90, 14, -14, 32]); s.glens = pick([0, 0, 2.4, 3.6, 5, 7, -2.5]); if (s.glens === 0) { s.gvol = .5 + r() * .7; s.gshift = r() * 1; s.gjit = .3 + r() * .6; } }
  if (s.glass === 'fan') { s.gcount = 40 + Math.round(r() * 90); s.gx = pick([-1.3, 1.3, 0, -1, 1]); s.gy = pick([-1.3, 1.3, -1.6]); s.glens = pick([0, 3, 5, 7]); }
  if (s.glass === 'rings') { s.gcount = 5 + Math.round(r() * 22); }
  if (s.glass === 'grid') { s.gcount = pick([6, 9, 14, 22, 36, 60]); s.gang = pick([0, 0, 0, 45]); const k = pick(['mosaic', 'brick', 'led', 'half']);
    if (k === 'mosaic') { s.glens = 0; s.gedge = 0; s.gspec = 0; s.gvol = r() * .3; s.gdisp = 0; s.gfrost = 0; s.gshift = 0; }
    if (k === 'brick') { s.glens = pick([-3, -2, 3, 4.5]); s.gcount = Math.min(s.gcount, 14); }
    if (k === 'led') { s.glens = 0; s.ggap = .15 + r() * .2; s.ground = r(); s.gcount = Math.max(s.gcount, 30); s.gedge = 0; s.gspec = 0; s.gvol = 0; s.gdisp = 0; s.gfrost = 0; s.gshift = 0; s.lgain = 2; s.bloom = .8; }
    if (k === 'half') { s.glens = 0; s.ggap = .05; s.ground = 1; s.gtone = 1; s.gcount = Math.max(s.gcount, 40); s.gedge = 0; s.gspec = 0; s.gvol = 0; s.gdisp = 0; s.gfrost = 0; s.gshift = 0; s.lbase = .3; } }
  if (s.glass === 'prism') { s.gcount = pick([3, 3, 4, 6, 6, 8, 12]); s.glens = 1; s.gshift = 0; s.gedge = r() * .2; s.gspec = 0; s.gx = 0; s.gy = pick([0, 0, -.6, .6]); s.gang = pick([0, 30, 90]); }
  if (s.glass === 'liquid') { s.gcount = 8 + Math.round(r() * 20); s.glens = 2 + r() * 6; }
  if (s.light === 'mark' || s.light === 'type') { s.lsize = s.light === 'mark' ? .55 + r() * .35 : .8 + r() * .2; s.lx = 0; s.ly = 0; s.lang = 0; s.lstretch = 1; s.lwarp = 0; s.lpinch = 0; s.lsharp = 1; s.lsoft = r() * .2; s.lspot = 0; if (r() < .45) { s.lecho = .3 + r() * .5; s.pbands = 6 + Math.round(r() * 8); s.pbevel = r() * .5; s.lsoft = .02; s.lgain = 0; } }
  if (s.light === 'orbs') { s.ldetail = pick([1, 1, 2, 3, 4]); s.lsize = .3 + r() * .35; s.lsharp = .9 + r() * 1.4; }
  if (s.light === 'flow') s.lsharp = 1 + r() * .9;
  if (s.light === 'rings') { s.lsize = .3 + r() * .5; s.lsharp = 1.5 + r() * 2.5; }
  if (s.light === 'beams') { s.ldetail = pick([1, 2, 2, 3, 3]); s.lang = pick([0, 0, 90, 28]); s.lstretch = 1; }
  if (s.light === 'bands' || s.light === 'rings' || s.light === 'petals') s.lskew = pick([0, 0, 0, .6, 1, 1]);
  if (s.light === 'petals') { s.lsize = .4 + r() * .35; s.ldetail = 2 + r() * 2.5; s.lsharp = .7 + r() * .8; s.lstretch = 1 + r() * .5; const side = pick([0, 90, 180, 270]); s.lang = side; s.lx = side === 0 ? .8 : side === 180 ? -.8 : 0; s.ly = side === 90 ? .85 : side === 270 ? -.85 : 0; s.lspot = 0; s.lwarp = r() * .3; }
  if (r() < .1 && s.light !== 'petals' && s.light !== 'mark' && s.light !== 'type') s.lmirror = pick([1, 1, 2]);
  if (s.light === 'flow') { s.ldetail = .8 + r() * 2.2; s.lsize = .8 + r() * .9; }
  if (s.glass === 'reeds' || s.glass === 'fan') { if (r() < .62) s.gbend = 0; }
  if (s.glass === 'grid' && s.glens === 0) s.gang = 0;
  // a shape that has to be read (the mark, words, a ribbon) only meets gentle glass
  if (s.light === 'mark' || s.light === 'type' || s.light === 'ribbon') {
    if (s.glass === 'reeds' || s.glass === 'fan' || s.glass === 'rings') { s.glens = pick([1.4, 1.8, 2.2]); s.gshift = 0; s.gjit = 0; s.gbend = 0; s.gfrost = .3 + r() * .5; s.gcount = Math.max(s.gcount, s.glass === 'rings' ? 14 : 26); if (s.glass === 'fan') s.gcount = Math.max(s.gcount, 90); }
    if (s.glass === 'prism') s.glass = 'none';
    if (s.glass === 'liquid') s.glens = 1 + r() * 2;
  }
  s.lspot = Math.min(s.lspot, .45); s.lbase = Math.max(s.lbase, .04);
  if (r() < .22) { s.gcover = .4 + r() * .3; s.gcsoft = r() * .25; }
  if (r() < .12 && (s.light === 'rings' || s.light === 'petals')) { s.pbands = 4 + Math.round(r() * 8); }
  s.travel = pick([1, 1, 1, 2, -1]);
  return s;
}

window.CapacityLight = { Engine, F, PALETTES, DEFAULTS, LOOKS, LIGHTS, GLASSES, MARK, fill, encode, decode, shuffle };
})();
