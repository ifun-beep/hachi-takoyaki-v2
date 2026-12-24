import { BAG_ITEMS, QUICK_ADDS, LINKS } from './data.js';
import { bag } from './store.js';
import { $, esc, toast, copyText, smsLink, localISO, prettyDate, prettyTime } from './ui.js';

const form = { name: '', day: '', time: '', notes: '' };
let edited = false;

function compose() {
  const lines = bag.items.map((i) => `${i.qty} x ${i.name}${i.detail ? ` (${i.detail})` : ''}`);
  const pickup = [prettyDate(form.day), prettyTime(form.time)].filter(Boolean).join(', ');
  const details = [
    form.name.trim() && `Name: ${form.name.trim()}`,
    pickup && `Pickup: ${pickup}`,
    form.notes.trim() && `Notes: ${form.notes.trim()}`,
  ].filter(Boolean);
  return [
    "Hi Hachi! I'd like to order:",
    lines.join('\n'),
    details.join('\n'),
    'Could you confirm the price and pickup spot? Thank you!',
  ].filter(Boolean).join('\n\n');
}

const message = () => $('#bag-message').value;
const refreshSms = () => { $('#send-sms').href = smsLink(message()); };

function refreshMessage() {
  if (!edited) $('#bag-message').value = compose();
  $('#bag-edited').hidden = !edited;
  refreshSms();
}

function renderItems(items) {
  $('#bag-body').classList.toggle('is-empty', !items.length);
  $('#bag-list').innerHTML = items.map((i) => `
    <li><div><b>${esc(i.name)}</b><small>${esc(i.detail)}</small>
      <button class="link" type="button" data-remove="${esc(i.key)}" aria-label="Remove ${esc(i.name)}">Remove</button></div>
      <div class="step"><button type="button" data-key="${esc(i.key)}" data-by="-1" aria-label="One less ${esc(i.name)}">−</button><output>${i.qty}</output><button type="button" data-key="${esc(i.key)}" data-by="1" aria-label="One more ${esc(i.name)}">+</button></div>
    </li>`).join('');

  const n = bag.count;
  $('#bag-badge').hidden = !n;
  $('#bag-badge').textContent = n;
  $('#bag-open').setAttribute('aria-label', n ? `Order, ${n} in bag` : 'Order');
  $('#pill-count').textContent = n;
  $('#bag-pill').hidden = !n;
  refreshMessage();
}

export function openBag() {
  const d = $('#bag');
  if (!d.open) d.showModal();
}

async function copyOrder() {
  const ok = await copyText(message(), $('#bag-message'));
  toast(ok ? 'Order copied. Paste it into your message.' : "Couldn't copy. Select the message and copy it by hand.");
}

export function initBag() {
  const d = $('#bag');
  d.innerHTML = `
  <div class="bag-in">
    <header><h2 id="bag-h">Your order</h2><button class="link bag-has" type="button" id="bag-clear">Clear bag</button><button class="x" type="button" id="bag-close" aria-label="Close order bag">×</button></header>
    <div class="bag-body" id="bag-body">
      <div class="bag-none"><p>Nothing in here yet.</p><p>Build a box, or start with one of these.</p>
        <button class="btn btn-dark" type="button" id="bag-build">Build a box</button></div>
      <ul class="bag-list" id="bag-list"></ul>
      <div class="quick" id="quick-adds">${QUICK_ADDS.map((q) => `<button class="chip" type="button" data-quick="${q.id}">${q.label}</button>`).join('')}</div>
      <div class="bag-form bag-has">
        <div class="who">
          <label class="field"><span>Name</span><input type="text" name="name" autocomplete="name"></label>
          <label class="field"><span>Pickup day</span><input type="date" name="day" min="${localISO()}"></label>
          <label class="field"><span>Pickup time</span><input type="time" name="time"></label>
        </div>
        <label class="field"><span>Special notes</span><input type="text" name="notes" placeholder="Allergies, no bonito, extra ginger"></label>
        <label class="field"><span>Your message. Edit it however you like.</span><textarea id="bag-message" rows="6"></textarea></label>
        <p class="hint" id="bag-edited" hidden>You've edited this, so bag changes won't update it. <button class="link" type="button" id="bag-rebuild">Rebuild from bag</button></p>
      </div>
    </div>
    <footer class="bag-has">
      <button class="btn btn-main" type="button" id="copy-order">Copy Order for DM / Text</button>
      <div class="send">
        <a class="btn btn-ghost" id="send-ig" href="${LINKS.instagram}" target="_blank" rel="noopener">Instagram DM</a>
        <a class="btn btn-ghost" id="send-fb" href="${LINKS.facebook}" target="_blank" rel="noopener">Facebook</a>
        <a class="btn btn-ghost" id="send-sms" href="sms:${LINKS.sms}">Text 587-990-1391</a>
      </div>
      <p>Instagram and Facebook copy your order first, so just paste it in. Hachi replies with the price and pickup spot.</p>
    </footer>
  </div>`;

  $('#bag-open').addEventListener('click', openBag);
  $('#bag-pill').addEventListener('click', openBag);
  $('#bag-close').addEventListener('click', () => d.close());
  $('#bag-build').addEventListener('click', () => { d.close(); $('#builder').scrollIntoView(); });
  d.addEventListener('click', (e) => {
    if (e.target === d) return d.close();
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.quick) { bag.add(BAG_ITEMS[b.dataset.quick]); toast(`${BAG_ITEMS[b.dataset.quick].name} added`); }
    if (b.dataset.remove) bag.remove(b.dataset.remove);
    if (b.dataset.key) bag.step(b.dataset.key, Number(b.dataset.by));
  });
  $('#bag-clear').addEventListener('click', () => { edited = false; bag.clear(); toast('Bag cleared'); });
  $('#bag-rebuild').addEventListener('click', () => { edited = false; refreshMessage(); });
  d.addEventListener('input', (e) => {
    if (e.target.id === 'bag-message') { edited = true; $('#bag-edited').hidden = false; refreshSms(); return; }
    if (e.target.name in form) { form[e.target.name] = e.target.value; refreshMessage(); }
  });
  $('#copy-order').addEventListener('click', copyOrder);
  $('#send-ig').addEventListener('click', copyOrder);
  $('#send-fb').addEventListener('click', copyOrder);

  bag.subscribe(renderItems);

  // The pill steps aside wherever a section has its own primary actions at the bottom.
  const busy = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? busy.add(e.target) : busy.delete(e.target)));
    $('#bag-pill').classList.toggle('is-away', busy.size > 0);
  });
  [$('.hero'), $('.birria-text'), $('.builder-grid'), $('#catering'), $('#footer')].forEach((el) => io.observe(el));
}
