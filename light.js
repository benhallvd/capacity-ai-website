// Capacity light, as a looping background for a page section. No dependencies.
//   <canvas data-light="fan" data-loop="8" data-cap="0.72" data-hue="0"></canvas>
//   <script src="embed.js" defer></script>
// data-light: fan | bars. data-loop: seconds per loop. data-cap: brightest tone allowed (lower it behind white type).
// It fills its parent, pauses when off screen, and shows one still frame if the visitor prefers reduced motion.
(() => {
  const FS = `
precision highp float;
uniform vec2 R; uniform float P; uniform int M; uniform float SEED; uniform float HUE; uniform float CAP; uniform float PX;
const float TAU = 6.28318530718;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 hex(float r, float g, float b){ return vec3(r, g, b) / 255.; }
vec3 pal(float v){
  v = clamp(v, 0., 1.) * CAP;
  vec3 c0 = hex(3., 4., 12.), c1 = hex(8., 22., 72.), c2 = hex(5., 18., 232.), c3 = hex(27., 99., 248.), c4 = hex(111., 82., 240.), c5 = hex(170., 215., 255.), c6 = vec3(1.);
  vec3 c = mix(c0, c1, smoothstep(0., .2, v));
  c = mix(c, c2, smoothstep(.18, .4, v)); c = mix(c, c3, smoothstep(.38, .56, v));
  c = mix(c, mix(c4, c3, .45), smoothstep(.54, .66, v) * (1. - smoothstep(.66, .78, v)) * .8);
  c = mix(c, c5, smoothstep(.64, .84, v)); c = mix(c, c6, smoothstep(.84, 1., v));
  return c;
}
vec3 fanCol(float i, float fx, float r){
  float ph = i * .115 + (hash(vec2(i, SEED)) - .5) * .05;
  float t = P + .11 * sin(TAU * P);
  float k = fract(r * .62 - ph - t - .05 * sin(TAU * (P + i * .07)));
  float v = pow(.5 + .5 * cos((k - .5) * TAU), 1.6);
  return pal(mix(.04, 1., v) * (1. - .16 * fx));
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y); vec2 uv = px / R.y; vec3 col;
  if (M == 0) {
    vec2 o = vec2(-.1, 1.12); vec2 p = uv - o; float r = length(p); float ang = atan(-p.y, p.x);
    float n = 13.; float a = ang / 1.5708 * n; float i = floor(a), fx = fract(a);
    float da = n / 1.5708 / max(r * R.y, 1.);
    vec3 c0 = fanCol(i, fx, r), cm = fanCol(i - 1., 1., r), cp = fanCol(i + 1., 0., r);
    col = mix(cm, c0, clamp(fx / da + .5, 0., 1.)); col = mix(cp, col, clamp((1. - fx) / da + .5, 0., 1.));
  } else {
    float n = floor(R.x / R.y * 9. + .5); float sw = (R.x / R.y) / n; float i = floor(uv.x / sw); float cx = (i + .5) / n - .5;
    float off = abs(cx) * 1.5 + (hash(vec2(i, SEED)) - .5) * .22;
    float fr = fract(uv.y * .78 - off + P);
    col = pal(mix(.99, .03, pow(fr, .85)) * (1. - .1 * fract(uv.x / sw)));
  }
  if (HUE != 0.) { float an = HUE * 0.01745329; float cs = cos(an), sn = sin(an); vec3 k = vec3(.57735);
    col = clamp(col * cs + cross(k, col) * sn + k * dot(k, col) * (1. - cs), 0., 1.); }
  col += (hash(floor(px / PX) + fract(P * 97.) * 113.) - .5) * .06;
  gl_FragColor = vec4(col, 1.);
}`;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('canvas[data-light]').forEach(c => {
    const gl = c.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), d = c.dataset, loop = +(d.loop || 8) * 1000;
    gl.uniform1i(U('M'), d.light === 'bars' ? 1 : 0); gl.uniform1f(U('SEED'), +(d.seed || 3)); gl.uniform1f(U('HUE'), +(d.hue || 0)); gl.uniform1f(U('CAP'), +(d.cap || 0.72));
    let ratio = 1, on = true, raf = 0;
    const fit = () => { ratio = Math.min(devicePixelRatio || 1, 1.5); const b = c.parentElement.getBoundingClientRect(); c.width = Math.max(2, Math.round(b.width * ratio)); c.height = Math.max(2, Math.round(b.height * ratio)); gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U('R'), c.width, c.height); gl.uniform1f(U('PX'), ratio); draw(performance.now()); };
    const draw = t => { gl.uniform1f(U('P'), still ? .2 : (t % loop) / loop); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const tick = t => { draw(t); raf = on && !still ? requestAnimationFrame(tick) : 0; };
    c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%;display:block';
    new ResizeObserver(fit).observe(c.parentElement);
    new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf && !still) raf = requestAnimationFrame(tick); }).observe(c);
    fit(); if (!still) raf = requestAnimationFrame(tick);
  });
})();
