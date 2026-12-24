// The birria feature. The photo is split into two layers (the plate, and the hand holding
// the taco) so the taco can really go into the consommé: press to dip, move to stir.
import { BAG_ITEMS } from './data.js';
import { bag, quote } from './store.js';
import { $, reduced, loopInView, toast } from './ui.js';
import { openBag } from './bag.js';

const VERT = `attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

// Everything is measured in the photo's own 1080 pixel space, y down.
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uPlate, uTaco;
uniform vec4 uDrops[8]; // x, y, age, strength
uniform vec2 uMove;
uniform float uTime, uSoak, uHeat;
const vec2 BOWL = vec2(542., 714.);
const vec2 RIM = vec2(320., 124.);
const float SURFACE = 738.;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
float wave(vec2 q){
  float w = (n(q*vec2(.016,.04)+vec2(uTime*.35,-uTime*.2))-.5)*.5;
  for (int i=0;i<8;i++){
    vec4 d = uDrops[i];
    float r = length((q-d.xy)*vec2(1.,2.58));
    float front = d.z*170.;
    w += d.w*sin((r-front)*.105)*exp(-abs(r-front)/52.)*exp(-d.z*1.25);
  }
  return w;
}
void main(){
  vec2 q = v*1080.;
  float e = length((q-BOWL)/RIM);
  float soup = 1.-smoothstep(.9,.985,e);

  vec2 off = vec2(0.);
  float w = 0.;
  if (soup>0.) {
    w = wave(q);
    off = vec2(wave(q+vec2(3.,0.))-w, wave(q+vec2(0.,2.))-w)*soup;
  }
  vec3 col = texture2D(uPlate,(q+off*vec2(26.,15.))/1080.).rgb;
  // Harmonize cool dark-blue plate background into warm cast-iron charcoal (#1E1718)
  float coolBg = clamp((col.b - max(col.r, col.g * 0.94)) * 7.5, 0., 1.) * (1. - soup);
  float bgLum = dot(col, vec3(.3, .59, .11));
  vec3 ironTone = vec3(30./255., 23./255., 24./255.) * mix(.92, 1.35, clamp(bgLum * 4.5, 0., 1.));
  col = mix(col, ironTone, coolBg);
  col *= 1.+clamp(off.y*1.1-off.x*.5,-.3,.5);
  col += vec3(1.,.62,.3)*pow(clamp(off.y*1.5-off.x*.9,0.,1.),2.)*.75;

  // Shade under the taco as it comes down to the broth.
  float down = uMove.y/125.;
  float near = length((q-vec2(600.,728.))/vec2(150.,46.));
  col *= 1.-soup*.55*clamp(down,0.,1.)*(1.-smoothstep(.2,1.,near));

  vec2 tq = q-uMove;
  vec4 t = vec4(0.);
  if (tq.x>0. && tq.y>0. && tq.x<1080.) t = texture2D(uTaco,tq/1080.);
  float edge = SURFACE+w*3.;
  float dry = 1.-smoothstep(edge-3.,edge+2.,q.y);
  // Soaked up to the dip line, uneven the way a tortilla takes it up.
  float line = 592.+(n(tq*.045)-.5)*34.;
  float wet = uSoak*smoothstep(line-10.,line+16.,tq.y);
  t.rgb *= mix(vec3(1.),vec3(1.02,.66,.46),wet);
  t.rgb += t.a*wet*vec3(1.,.55,.25)*smoothstep(.66,.86,n(tq*vec2(.09,.05)))*.22;
  float lip = smoothstep(edge-9.,edge-2.,q.y);
  t.rgb = mix(t.rgb, t.a*vec3(.62,.22,.06), lip*.6*clamp(down,0.,1.));
  t *= dry;
  col = col*(1.-t.a)+t.rgb;

  // Steam leaves the bowl, drifts and thins out.
  float up = clamp((720.-q.y)/600.,0.,1.);
  float sway = (n(vec2(q.y*.006+uTime*.22,3.))-.5)*150.*up;
  float body = 1.-smoothstep(.15,1.,abs(q.x-560.-sway)/(270.+up*90.));
  float st = fbm(vec2((q.x-sway)*.0085, q.y*.0052+uTime*.3));
  st = smoothstep(.44,.86,st)*body*smoothstep(0.,.14,up)*(1.-smoothstep(.45,1.,up));
  col += vec3(.95,.86,.78)*st*(.24+.2*uHeat);
  gl_FragColor = vec4(col,1.);
}`;

const REST = [545, 738]; // where the drip meets the broth
const TRAVEL = [-14, 125];
const TOUCH = 0.78; // share of the travel at which the tip reaches the broth

async function initScene(scene) {
  const canvas = $('#birria-canvas');
  const layers = [$('#birria-plate'), $('#birria-taco')];
  const button = $('#dip');
  const giveUp = () => { canvas.remove(); button.remove(); };
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return giveUp();
  layers.forEach((img) => { img.loading = 'eager'; });
  try { await Promise.all(layers.map((img) => img.decode())); } catch { return giveUp(); }

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Birria shader unavailable, showing the photo instead.');
    return giveUp();
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uPlate', 'uTaco', 'uDrops', 'uMove', 'uTime', 'uSoak', 'uHeat'].map((k) => [k, gl.getUniformLocation(program, k)]));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  layers.forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  });
  gl.uniform1i(U.uPlate, 0);
  gl.uniform1i(U.uTaco, 1);

  const resize = () => {
    // The photo is 1080 square, so there is nothing to gain far beyond that.
    const s = Math.min(1300, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    if (!s || s === canvas.width) return;
    canvas.width = canvas.height = s;
    gl.viewport(0, 0, s, s);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const drops = new Float32Array(32).fill(0);
  for (let i = 0; i < 8; i++) drops[i * 4 + 2] = 99;
  let next = 0;
  const ripple = (x, y, strength) => { drops.set([x, y, 0, strength], next * 4); next = (next + 1) % 8; };

  let pos = 0, speed = 0, soak = 0, heat = 0;
  let held = false, until = 0, clock = 0, sinceDrip = 0;
  const dunk = (seconds) => { until = Math.max(until, clock + seconds); };

  const inPhoto = (e) => {
    const b = canvas.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * 1080, ((e.clientY - b.top) / b.height) * 1080];
  };
  let last = null;
  scene.addEventListener('pointermove', (e) => {
    const [x, y] = inPhoto(e);
    if (Math.hypot((x - 542) / 310, (y - 714) / 118) > 1) { last = null; return; }
    if (last && Math.hypot(x - last[0], y - last[1]) < 34) return;
    last = [x, y];
    ripple(x, y, 0.55);
  });
  scene.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button')) return;
    held = true;
    dunk(0.75);
  });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { held = false; });
  button.addEventListener('click', () => { dunk(1.1); button.textContent = 'Dip it again'; });

  if (reduced) {
    button.remove();
  } else {
    // It dips once by itself on arrival, so people see that it can.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      setTimeout(() => dunk(1), 500);
    }, { threshold: 0.6 });
    io.observe(scene);
  }

  const draw = (dt, time) => {
    clock += dt;
    const before = pos;
    const target = !reduced && (held || clock < until) ? 1 : 0;
    speed += ((target - pos) * 62 - speed * 11.5) * dt;
    pos += speed * dt;
    if (before < TOUCH && pos >= TOUCH) ripple(570, 728, 2.1);
    if (before >= TOUCH && pos < TOUCH) { ripple(555, 734, 1.5); sinceDrip = 1.6; }
    if (pos > TOUCH) soak = Math.min(1, soak + dt * 3);
    else soak = Math.max(0, soak - dt / 14);
    heat += ((pos > 0.5 ? 1 : 0) - heat) * dt * 1.4;
    sinceDrip += dt * (soak > 0.6 ? 1.8 : 1);
    if (sinceDrip > 2.4 && pos < 0.5 && !reduced) { sinceDrip = 0; ripple(REST[0], REST[1], 0.8); }
    for (let i = 0; i < 8; i++) drops[i * 4 + 2] += dt;
    const bob = reduced ? 0 : Math.sin(time * 1.1) * 2.5 * (1 - Math.min(1, Math.max(0, pos)));
    gl.uniform4fv(U.uDrops, drops);
    gl.uniform2f(U.uMove, TRAVEL[0] * pos, TRAVEL[1] * pos + bob);
    gl.uniform1f(U.uTime, reduced ? 4 : time % 1000);
    gl.uniform1f(U.uSoak, soak);
    gl.uniform1f(U.uHeat, heat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  draw(0, 4);
  canvas.classList.add('is-on');
  loopInView(scene, draw);
}

export function initBirria() {
  const item = BAG_ITEMS.birria;
  $('#birria-bag').addEventListener('click', () => {
    bag.add(item);
    openBag();
    toast(`${item.name} added to your bag`);
  });
  const toQuote = $('#birria-quote');
  toQuote.addEventListener('click', () => {
    quote.add(item);
    toast(`${item.name} added to your catering quote`);
  });
  quote.subscribe((items) => {
    const n = items.find((i) => i.key === item.key)?.qty;
    toQuote.textContent = n ? `On your quote (${n})` : 'Add to catering quote';
  });

  const scene = $('#birria-scene');
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    initScene(scene);
  }, { rootMargin: '700px' });
  io.observe(scene);
}
