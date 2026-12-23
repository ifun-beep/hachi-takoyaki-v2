export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENT[c]);

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  // Re-opening the popover moves it to the top layer, above any open dialog.
  if (el.showPopover) {
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover();
  } else {
    ($('dialog[open]') || document.body).append(el);
    el.classList.add('is-on');
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (el.hidePopover) { if (el.matches(':popover-open')) el.hidePopover(); }
    else el.classList.remove('is-on');
  }, 2800);
}

/** Copies text. `field` is a visible textarea used when the clipboard API is blocked. */
export async function copyText(text, field) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!field) return false;
    field.focus();
    field.select();
    try { return document.execCommand('copy'); } catch { return false; }
  }
}

export const smsLink = (body) => `sms:+15879901391?&body=${encodeURIComponent(body)}`;

export function scrollToEl(el) {
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

/** Runs `frame(dt, time)` only while `el` is near the viewport. */
export function loopInView(el, frame) {
  let id = 0;
  let last = 0;
  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame(dt, now / 1000);
    id = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !id) { last = performance.now(); id = requestAnimationFrame(tick); }
    else if (!entry.isIntersecting && id) { cancelAnimationFrame(id); id = 0; }
  }).observe(el);
}

export const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function prettyDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function prettyTime(hhmm) {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
