// Craft steps, truck schedule, pop-ups, reviews and the snowfall behind them.
import { STEPS, SCHEDULE, POPUPS, REVIEWS } from './data.js';
import { $, $$, reduced, loopInView, localISO, prettyDate, prettyTime, esc } from './ui.js';

export function initCraft() {
  const section = $('#craft');
  $('#craft-photo').innerHTML = STEPS.map((s, i) => `<img src="${s.img}" alt="${s.alt}" width="1080" height="1080" ${i ? 'loading="lazy"' : ''}>`).join('');
  $('#steps').innerHTML = STEPS.map((s, i) => `
    <li><button type="button" id="craft-step-${i + 1}" data-i="${i}"><i>0${i + 1}</i><span>${s.title}</span></button>
      <div class="step-more"><p>${s.text}</p></div></li>`).join('');
  const photos = $$('#craft-photo img');
  const rows = $$('#steps li');
  let active = -1;

  function show(i) {
    if (i === active) return;
    active = i;
    photos.forEach((p, k) => { p.classList.toggle('is-on', k === i); p.setAttribute('aria-hidden', k !== i); });
    rows.forEach((r, k) => {
      r.classList.toggle('is-on', k === i);
      $('button', r).setAttribute('aria-current', k === i ? 'step' : 'false');
    });
  }
  const range = () => section.offsetHeight - innerHeight;
  function update() {
    const p = -section.getBoundingClientRect().top / range();
    show(Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length))));
  }
  $('#steps').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const top = section.getBoundingClientRect().top + scrollY + ((Number(b.dataset.i) + 0.5) / STEPS.length) * range();
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  return update;
}

function snow() {
  const canvas = $('#snow');
  const section = $('#truck');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, flakes = [];
  new ResizeObserver(() => {
    w = canvas.width = section.clientWidth;
    h = canvas.height = section.clientHeight;
    flakes = Array.from({ length: Math.min(260, Math.round((w * h) / 9000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() ** 3 * 3, p: Math.random() * 7,
    }));
    if (reduced) draw(0, 0);
  }).observe(section);
  function draw(dt, t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFF4D2';
    for (const f of flakes) {
      f.y += dt * (14 + f.r * 16);
      f.x += dt * (Math.sin(t * 0.5 + f.p) * 9 - 6);
      if (f.y > h) f.y = -4;
      if (f.x < -4) f.x = w + 4;
      ctx.globalAlpha = 0.18 + f.r * 0.12;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 7);
      ctx.fill();
    }
  }
  if (!reduced) loopInView(section, draw);
}

export function initTruck() {
  const today = localISO();
  const stops = SCHEDULE.stops.filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  $('#schedule').innerHTML = `
    ${stops.length ? `<ul class="stops">${stops.map((s) => `
      <li><time datetime="${esc(s.date)}">${prettyDate(s.date)}</time>
        <div><b>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.place)}</a>` : esc(s.place)}</b>
        <span>${[s.area && esc(s.area), s.start && `${prettyTime(s.start)}${s.end ? ` to ${prettyTime(s.end)}` : ''}`].filter(Boolean).join(', ')}</span></div></li>`).join('')}</ul>` : ''}
    <ul class="live" data-todo="schedule: add dates to SCHEDULE.stops in src/data.js">${SCHEDULE.live.map((l) => `
      <li><a href="${l.href}" ${l.href[0] === '#' ? '' : 'target="_blank" rel="noopener"'}><b>${l.title}</b><span>${l.text}</span><i aria-hidden="true">${l.href[0] === '#' ? '↓' : '↗'}</i></a></li>`).join('')}</ul>`;

  $('#popup-row').innerHTML = POPUPS.map((p) => `
    <figure><div class="ph"><img class="${p.tight ? 'tight' : ''}" src="${p.img}" alt="${p.alt}" loading="lazy" width="1080" height="900"></div>
      <figcaption><b>${p.title}</b><span>${p.text}</span></figcaption></figure>`).join('');
  $('#review-row').innerHTML = REVIEWS.map((r) => `<blockquote><p>“${r.quote}”</p><footer>${r.by}</footer></blockquote>`).join('');
  snow();
}
