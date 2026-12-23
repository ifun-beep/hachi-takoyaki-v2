import { SERVICES, ADDONS, PIECES_PER_GUEST, LINKS } from './data.js';
import { quote } from './store.js';
import { $, $$, esc, toast, copyText, smsLink, localISO, prettyDate, scrollToEl } from './ui.js';

const ENDPOINT = import.meta.env.VITE_CATERING_ENDPOINT;
const est = { guests: 60, service: 'truck', addons: [] };
const MAX = 250;

const guestsLabel = () => (est.guests >= MAX ? `${MAX}+` : String(est.guests));
const num = (n) => n.toLocaleString('en-CA');

function plan() {
  const pieces = est.guests * PIECES_PER_GUEST;
  const packs = Math.ceil(pieces / 32);
  const lines = [];
  if (est.service === 'packs') lines.push(`${packs} Party Packs of 32 (${num(packs * 32)} pieces)`);
  else lines.push(`Onsite truck, about ${num(pieces)} pieces cooked fresh`);
  if (est.service === 'truck-drinks') lines.push(`About ${est.guests} Cloud Drinks, one per guest`);
  est.addons.forEach((id) => {
    if (id === 'drinks' && est.service === 'truck-drinks') return;
    lines.push(ADDONS.find((a) => a.id === id).name);
  });
  return { pieces, packs, lines };
}

/* Every piece drawn, in trays of 32. */
function drawTrays({ pieces, packs }) {
  const canvas = $('#tray-canvas');
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const x = canvas.getContext('2d');
  x.scale(dpr, dpr);
  let best = { tw: 0, cols: 1 };
  for (let cols = 1; cols <= 12; cols++) {
    const rows = Math.ceil(packs / cols);
    const tw = Math.min((w - (cols - 1) * 8) / cols, ((h - (rows - 1) * 8) / rows) * 1.9, 250);
    if (tw > best.tw) best = { tw, cols };
  }
  const { tw, cols } = best;
  const th = tw / 1.9;
  let n = 0;
  for (let i = 0; i < packs; i++) {
    const ox = (i % cols) * (tw + 8);
    const oy = Math.floor(i / cols) * (th + 8);
    x.fillStyle = '#D9B27A';
    x.beginPath();
    x.roundRect(ox, oy, tw, th, tw * 0.05);
    x.fill();
    const step = (tw * 0.94) / 8;
    for (let k = 0; k < 32; k++) {
      const cx = ox + tw * 0.03 + step * ((k % 8) + 0.5);
      const cy = oy + th / 2 + step * (Math.floor(k / 8) - 1.5);
      x.globalAlpha = n++ < pieces ? 1 : 0.28;
      x.fillStyle = '#A9591C';
      x.beginPath();
      x.arc(cx, cy, step * 0.45, 0, 7);
      x.fill();
      x.fillStyle = '#3A160A';
      x.beginPath();
      x.arc(cx, cy - step * 0.05, step * 0.32, 0, 7);
      x.fill();
      if (step > 7) {
        x.strokeStyle = '#FFF0CB';
        x.lineWidth = step * 0.09;
        x.beginPath();
        x.moveTo(cx - step * 0.24, cy + step * 0.06);
        x.lineTo(cx - step * 0.08, cy - step * 0.2);
        x.lineTo(cx + step * 0.05, cy + step * 0.1);
        x.lineTo(cx + step * 0.2, cy - step * 0.16);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
  }
}

function renderEstimate() {
  const p = plan();
  const spare = p.packs * 32 - p.pieces;
  $('#guest-out').textContent = guestsLabel();
  $('#guests').setAttribute('aria-valuetext', `${guestsLabel()} guests`);
  $('#guests').style.setProperty('--p', `${((est.guests - 15) / (MAX - 15)) * 100}%`);
  $('#piece-out').textContent = `${num(p.pieces)} pieces, or ${p.packs} trays of 32${spare ? ` with ${spare} to spare` : ''}`;
  $('#plan-lines').innerHTML = p.lines.map((l) => `<li>${l}</li>`).join('')
    + (est.guests >= 150 ? '<li>Big crowd. Tell us your serving window so we can plan the line.</li>' : '');
  drawTrays(p);
}

function requestText(form) {
  const f = Object.fromEntries(new FormData(form));
  const row = (label, v) => v && v.trim() && `${label}: ${v.trim()}`;
  return [
    "Hi Hachi! I'd like a catering quote.",
    row('Name', f.name), row('Contact', f.contact), row('Date', prettyDate(f.date) && `${prettyDate(f.date)} (${f.date})`),
    row('Location', f.place), row('Guests', f.guests), row('Setup', f.setup),
    quote.items.length && `Menu items:\n${quote.items.map((i) => `- ${i.qty} x ${i.name}${i.detail ? ` (${i.detail})` : ''}`).join('\n')}`,
    row('Notes', f.notes),
    'Could you confirm availability and price? Thank you!',
  ].filter(Boolean).join('\n');
}

function showReady(message, text) {
  $('#quote-ready').hidden = false;
  $('#ready-title').textContent = message;
  $('#ready-text').value = text;
  updateSends();
  $('#quote-ready').scrollIntoView({ block: 'nearest' });
  $('#ready-title').focus({ preventScroll: true });
}
function updateSends() {
  const text = $('#ready-text').value;
  $('#ready-email').href = `mailto:${LINKS.email}?subject=${encodeURIComponent('Catering quote request')}&body=${encodeURIComponent(text)}`;
  $('#ready-sms').href = smsLink(text);
}

async function submit(e) {
  e.preventDefault();
  const form = e.currentTarget;
  if (!form.reportValidity()) return;
  const text = requestText(form);
  if (!ENDPOINT) return showReady('Your request is ready. Pick how to send it.', text);

  const button = $('#quote-submit');
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), items: quote.items, message: text }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    $('#quote-ready').hidden = true;
    $('#quote-sent').hidden = false;
    quote.clear();
  } catch (err) {
    console.warn('Catering request failed', err);
    showReady("That didn't go through. Send it one of these ways instead.", text);
  } finally {
    button.disabled = false;
    button.textContent = 'Send request';
  }
}

export function initCatering() {
  const estimator = $('#estimator');
  estimator.innerHTML = `
    <label class="guests"><span>Guests</span><output id="guest-out" for="guests"></output>
      <input type="range" id="guests" min="15" max="${MAX}" step="5" value="${est.guests}"></label>
    <p class="pieces" id="piece-out" aria-live="polite"></p>
    <canvas id="tray-canvas" aria-hidden="true"></canvas>
    <fieldset><legend>Service</legend><div class="chips">${SERVICES.map((s) => `
      <label class="chip" id="service-${s.id}-label"><input type="radio" name="service" value="${s.id}" ${s.id === est.service ? 'checked' : ''}>${s.name}</label>`).join('')}</div></fieldset>
    <fieldset><legend>Add-ons, if you want them</legend><div class="chips">${ADDONS.map((a) => `
      <label class="chip" id="addon-${a.id}-label"><input type="checkbox" name="addon" value="${a.id}">${a.name}</label>`).join('')}</div></fieldset>
    <div class="plan"><h3>We'd suggest</h3><ul id="plan-lines"></ul>
      <button class="btn btn-dark" type="button" id="use-plan">Use this setup</button></div>`;

  const form = $('#quote-form');
  form.innerHTML = `
    <h3>Ask for a quote</h3>
    <div class="two">
      <label class="field"><span>Name</span><input name="name" type="text" autocomplete="name" required></label>
      <label class="field"><span>Phone or email</span><input name="contact" type="text" required></label>
      <label class="field"><span>Event date</span><input name="date" type="date" min="${localISO()}" required></label>
      <label class="field"><span>City or venue</span><input name="place" type="text" placeholder="St. Albert" required></label>
    </div>
    <label class="field"><span>Guests</span><input name="guests" id="q-guests" type="text" inputmode="numeric"></label>
    <label class="field"><span>Setup</span><textarea name="setup" id="q-setup" rows="3" placeholder="Use the planner, or describe what you have in mind"></textarea></label>
    <div class="q-items"><h4>Menu items</h4><ul id="q-list"></ul></div>
    <label class="field"><span>Anything else</span><textarea name="notes" rows="2" placeholder="Serving time, allergies, power on site"></textarea></label>
    <button class="btn btn-main" type="submit" id="quote-submit">${ENDPOINT ? 'Send request' : 'Prepare my request'}</button>
    <div class="ready" id="quote-ready" hidden>
      <h4 id="ready-title" tabindex="-1"></h4>
      <label class="field"><span class="vh">Your request</span><textarea id="ready-text" rows="8"></textarea></label>
      <div class="send">
        <a class="btn btn-dark" id="ready-email" href="mailto:${LINKS.email}">Send by email</a>
        <a class="btn btn-dark" id="ready-sms" href="sms:${LINKS.sms}">Send by text</a>
        <button class="btn btn-dark" type="button" id="ready-copy">Copy request</button>
      </div>
      <p class="hint">Nothing is sent until you do one of these.</p>
    </div>
    <p class="ready" id="quote-sent" role="status" hidden>Request sent. Hachi will reply to the contact you gave.</p>`;

  estimator.addEventListener('submit', (e) => e.preventDefault());
  estimator.addEventListener('input', (e) => {
    if (e.target.id === 'guests') est.guests = Number(e.target.value);
    if (e.target.name === 'service') est.service = e.target.value;
    if (e.target.name === 'addon') est.addons = $$('input[name="addon"]:checked', estimator).map((i) => i.value);
    renderEstimate();
  });
  $('#use-plan').addEventListener('click', () => {
    $('#q-guests').value = guestsLabel();
    $('#q-setup').value = plan().lines.join('\n');
    toast('Setup copied into your quote');
    if (matchMedia('(max-width: 960px)').matches) scrollToEl(form);
  });

  $('#q-list').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.by) quote.step(b.dataset.key, Number(b.dataset.by));
    else quote.remove(b.dataset.key);
  });
  quote.subscribe((items) => {
    $('#q-list').innerHTML = items.length ? items.map((i) => `
      <li><div><b>${esc(i.name)}</b>${i.detail ? `<small>${esc(i.detail)}</small>` : ''}
        <button class="link" type="button" data-key="${esc(i.key)}" aria-label="Remove ${esc(i.name)} from quote">Remove</button></div>
        <div class="step"><button type="button" data-key="${esc(i.key)}" data-by="-1" aria-label="One less ${esc(i.name)}">−</button><output>${i.qty}</output><button type="button" data-key="${esc(i.key)}" data-by="1" aria-label="One more ${esc(i.name)}">+</button></div></li>`).join('')
      : '<li class="q-none">None yet. Add boxes from the builder or dishes from the <a href="#vault">catering vault</a>.</li>';
  });

  form.addEventListener('submit', submit);
  $('#ready-text').addEventListener('input', updateSends);
  $('#ready-copy').addEventListener('click', async () => {
    const field = $('#ready-text');
    toast((await copyText(field.value, field)) ? 'Request copied' : "Couldn't copy. Select the text and copy it by hand.");
  });

  new ResizeObserver(renderEstimate).observe($('#tray-canvas'));
  renderEstimate();
}
