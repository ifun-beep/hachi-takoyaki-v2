// The fogged truck window. HACHI is finger-written into the condensation and the
// photo shows through it. Visitors can wipe the glass and the fog creeps back.
import { $, reduced, loopInView } from './ui.js';

const VERT = `attribute vec2 p; varying vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uPhoto, uBlur, uMask;
uniform vec2 uRes, uPic, uFocus;
uniform float uTime, uDpr;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
vec2 cover(vec2 uv){
  float a=uRes.x/uRes.y, b=uPic.x/uPic.y;
  vec2 s = a>b ? vec2(1., b/a) : vec2(a/b, 1.);
  return clamp(uv*s + (1.-s)*uFocus, 0., 1.);
}
vec3 bead(vec2 px, float size, float keep){
  vec2 g=px/size, c=floor(g), f=fract(g)-.5;
  float k=h(c);
  vec2 o=(vec2(h(c+3.1),h(c+8.7))-.5)*.5;
  float r=.05+.2*k*k;
  vec2 d=(f-o)*vec2(1.,.86);
  float m=smoothstep(r,r*.7,length(d))*step(keep,h(c+17.));
  return vec3(d/r*m, m);
}
void main(){
  vec2 px=v*uRes/uDpr;
  vec2 e=3.*uDpr/uRes;
  float m=texture2D(uMask,v).r;
  float gx=texture2D(uMask,v+vec2(e.x,0.)).r-texture2D(uMask,v-vec2(e.x,0.)).r;
  float gy=texture2D(uMask,v+vec2(0.,e.y)).r-texture2D(uMask,v-vec2(0.,e.y)).r;
  float c=smoothstep(.34,.6,m+(n(px*.22)-.5)*.16);

  vec3 sharp=texture2D(uPhoto,cover(v+vec2(gx,gy)*.022)).rgb;
  // Lift the shadows toward lamplight so every letter glows, even over dark iron.
  sharp=pow(sharp,vec3(.84))*1.08;
  float lum=dot(sharp,vec3(.3,.59,.11));
  sharp+=vec3(.26,.115,.025)*(1.-smoothstep(0.,.5,lum));
  float steam=fbm(vec2(v.x*4.,v.y*2.4-uTime*.11));
  sharp+=smoothstep(.52,.9,steam)*.2*v.y;

  vec3 soft=texture2D(uBlur,cover(v)).rgb;
  float mist=fbm(v*vec2(3.4,2.)+vec2(uTime*.018,-uTime*.03));
  vec3 frost=vec3(.80,.87,.905);
  vec3 fog=mix(soft*1.12,frost,clamp(.6+.24*v.y+.3*(mist-.5),0.,.93));
  vec3 b1=bead(px,24.,.5), b2=bead(px+90.,11.,.35);
  vec3 b=b1.z>b2.z?b1:b2;
  vec3 lens=texture2D(uBlur,cover(v-b.xy*.05)).rgb;
  fog=mix(fog, lens*.85+.18+.16*b.y, b.z*.55);
  fog+=(h(px)-.5)*.018;

  vec3 col=mix(fog,sharp,c);
  float rim=c*(1.-c)*4.;
  col+=rim*clamp(gy*1.4,-.3,.3)*.55;
  gl_FragColor=vec4(col,1.);
}`;

// Letters as finger strokes in a box one unit tall.
const arc = Array.from({ length: 19 }, (_, i) => {
  const a = (-48 - (i / 18) * 264) * (Math.PI / 180);
  return [0.37 + Math.cos(a) * 0.37, 0.5 + Math.sin(a) * 0.5];
});
const H = { w: 0.68, s: [[[0.05, 0.02], [0.02, 0.5], [0.04, 1]], [[0.62, 0], [0.65, 0.5], [0.63, 0.98]], [[0.04, 0.53], [0.34, 0.49], [0.64, 0.48]]] };
const A = { w: 0.76, s: [[[0.38, 0], [0.22, 0.46], [0, 1]], [[0.38, 0], [0.56, 0.48], [0.75, 0.99]], [[0.14, 0.68], [0.62, 0.65]]] };
const C = { w: 0.64, s: [arc] };
const I = { w: 0.08, s: [[[0.04, 0.01], [0.05, 0.5], [0.03, 1]]] };
const GAP = 0.27;

function layout(lines, w, h, top) {
  const widths = lines.map((l) => l.reduce((n, g) => n + g.w, 0) + GAP * (l.length - 1));
  const lineGap = 0.26;
  const rows = lines.length + lineGap * (lines.length - 1);
  const size = Math.min((w * 0.86) / Math.max(...widths), ((h - top) * 0.76) / rows);
  let y = top + (h - top - size * rows) / 2;
  const strokes = [];
  lines.forEach((line, i) => {
    let x = (w - widths[i] * size) / 2;
    line.forEach((g) => {
      g.s.forEach((s) => strokes.push(s.map(([a, b]) => [x + a * size, y + b * size])));
      x += (g.w + GAP) * size;
    });
    y += size * (1 + lineGap);
  });
  return { strokes, size };
}

const length = (s) => s.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0);

function softStroke(ctx, pts, width) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = i === 5 ? 1 : 0.26;
    ctx.lineWidth = width * (1.3 - i * 0.1);
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => ctx.lineTo(...p));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function partial(s, len) {
  const out = [s[0]];
  for (let i = 1; i < s.length && len > 0; i++) {
    const [ax, ay] = s[i - 1];
    const [bx, by] = s[i];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const t = Math.min(1, len / d);
    out.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    len -= d;
  }
  return out;
}

function blurred(img) {
  let src = img;
  for (const s of [256, 96, 36, 72, 144, 288]) {
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, s, s);
    src = c;
  }
  return src;
}

export async function initFog() {
  const pane = $('#pane');
  const canvas = $('#fog');
  const photo = $('.pane-photo');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return canvas.remove();
  try { await photo.decode(); } catch { return canvas.remove(); }

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Fog shader unavailable, showing the photo instead.');
    return canvas.remove();
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (name) => gl.getUniformLocation(program, name);
  const uTime = U('uTime');
  const uRes = U('uRes');
  const uDpr = U('uDpr');

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const texture = (unit, source) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  };
  const uPic = U('uPic');
  const uFocus = U('uFocus');
  function usePhoto() {
    texture(0, photo);
    texture(1, blurred(photo));
    gl.uniform2f(uPic, photo.naturalWidth, photo.naturalHeight);
    // The landscape photo is a full pan: aim low, where the takoyaki run edge to edge.
    gl.uniform2f(uFocus, 0.5, photo.currentSrc.includes('craft-3') ? 0.155 : 0.52);
  }
  usePhoto();
  photo.addEventListener('load', usePhoto); // <picture> swaps source on rotate or resize
  texture(2);
  gl.uniform1i(U('uPhoto'), 0);
  gl.uniform1i(U('uBlur'), 1);
  gl.uniform1i(U('uMask'), 2);

  const K = 0.5; // mask resolution relative to CSS pixels
  const layer = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
  const [ink, inkCtx] = layer();
  const [wipe, wipeCtx] = layer();
  const [mask, maskCtx] = layer();
  let W = 0;
  let Ht = 0;
  let strokes = [];
  let size = 1;
  let total = 1;
  let written = reduced ? 1 : 0;
  let inkDone = false;
  let drips = [];
  let sinceDrip = 0;
  let frames = 0;

  function resize() {
    const w = pane.clientWidth;
    const hgt = pane.clientHeight;
    if (!w || !hgt || (w === W && hgt === Ht)) return;
    W = w;
    Ht = hgt;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(Ht * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uDpr, dpr);
    for (const c of [ink, wipe, mask]) { c.width = Math.ceil(W * K); c.height = Math.ceil(Ht * K); }
    wipeCtx.fillStyle = '#000';
    wipeCtx.fillRect(0, 0, wipe.width, wipe.height);
    const lines = W / Ht < 1.05 ? [[H, A], [C, H, I]] : [[H, A, C, H, I]];
    ({ strokes, size } = layout(lines, W * K, Ht * K, $('#bar').offsetHeight * K));
    total = strokes.reduce((s, x) => s + length(x), 0);
    drips = [];
    inkDone = false;
  }

  function drawInk() {
    inkCtx.clearRect(0, 0, ink.width, ink.height);
    let left = total * written;
    for (const s of strokes) {
      if (left <= 0) break;
      softStroke(inkCtx, partial(s, left), size * 0.19);
      left -= length(s);
    }
    inkDone = written >= 1;
  }

  function stepDrips(dt) {
    sinceDrip += dt;
    if (sinceDrip > 1.3 && drips.length < 6) {
      sinceDrip = 0;
      const s = strokes[Math.floor(Math.random() * strokes.length)];
      const [x, y] = s.reduce((a, b) => (b[1] > a[1] ? b : a));
      drips.push({ x: x + (Math.random() - 0.5) * size * 0.12, y: y + size * 0.08, r: 1.4 + Math.random() * 1.6, end: y + size * (0.25 + Math.random() * 0.6), p: Math.random() * 6 });
    }
    wipeCtx.fillStyle = '#fff';
    drips = drips.filter((d) => {
      d.p += dt * 2.4;
      d.y += dt * (6 + 26 * Math.max(0, Math.sin(d.p)));
      wipeCtx.beginPath();
      wipeCtx.arc(d.x, d.y, d.r, 0, 7);
      wipeCtx.fill();
      return d.y < d.end && d.y < wipe.height;
    });
  }

  let last = null;
  pane.addEventListener('pointermove', (e) => {
    const box = pane.getBoundingClientRect();
    const p = [(e.clientX - box.left) * K, (e.clientY - box.top) * K];
    if (last) softStroke(wipeCtx, [last, p], Math.min(W, Ht) * K * 0.11);
    last = p;
  });
  pane.addEventListener('pointerleave', () => { last = null; });
  pane.addEventListener('pointercancel', () => { last = null; });
  pane.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') last = null; });

  new ResizeObserver(resize).observe(pane);
  resize();
  canvas.classList.add('is-on');

  loopInView(pane, (dt, time) => {
    if (written < 1) { written = Math.min(1, written + dt / 2.6); inkDone = false; }
    if (!inkDone) drawInk();
    if (written >= 1 && !reduced) stepDrips(dt);
    // Fade in visible steps: tiny alphas never reach zero on an 8-bit canvas.
    if (++frames % 9 === 0) {
      wipeCtx.fillStyle = 'rgba(0,0,0,.045)';
      wipeCtx.fillRect(0, 0, wipe.width, wipe.height);
    }
    maskCtx.globalCompositeOperation = 'source-over';
    maskCtx.drawImage(wipe, 0, 0);
    maskCtx.globalCompositeOperation = 'lighten';
    maskCtx.drawImage(ink, 0, 0);
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
    gl.uniform1f(uTime, reduced ? 4 : time % 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
}
