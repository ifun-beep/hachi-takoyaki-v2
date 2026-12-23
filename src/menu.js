import { FILTERS, DISHES, BAG_ITEMS, VAULT } from './data.js';
import { bag, quote } from './store.js';
import { $, $$, toast } from './ui.js';
import { openBag } from './bag.js';
import { customize } from './builder.js';

const dishCard = (d) => `
  <article class="dish ${d.span ? `dish-${d.span}` : ''}" id="dish-${d.id}">
    <div class="ph"><img class="${d.tight ? 'tight' : ''}" src="${d.img}" alt="${d.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="dish-text">
      <h3>${d.name}</h3>
      <p>${d.desc}</p>
      <p class="meta">${d.meta}</p>
      ${d.filling
        ? `<button class="btn btn-dark btn-sm" type="button" data-customize="${d.filling}" aria-label="Customize ${d.name} in Builder">Customize in Builder</button>`
        : `<button class="btn btn-dark btn-sm" type="button" data-bag="${d.bag}" aria-label="Add ${d.name} to bag">Add to bag</button>`}
    </div>
  </article>`;

// No photo of the tiramisu yet, so it is drawn as a cross-section.
function tiramisuArt() {
  let dust = '';
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 230; i++) {
    const y = 6 + r() ** 1.7 * 92;
    dust += `<circle cx="${(r() * 400).toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + r() * 2.4).toFixed(1)}"/>`;
  }
  let holes = '';
  for (let i = 0; i < 60; i++) {
    const band = i % 2 ? 268 : 462;
    holes += `<ellipse cx="${(r() * 400).toFixed(1)}" cy="${(band + r() * 62).toFixed(1)}" rx="${(2 + r() * 7).toFixed(1)}" ry="${(1 + r() * 3).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 400 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="620" fill="#F3E7D0"/>
    <path d="M0 0H400V74C350 92 318 66 262 82S150 96 96 78 30 84 0 72Z" fill="#4A2413"/>
    <g fill="#4A2413">${dust}</g>
    <path d="M0 262C70 250 120 268 190 258S330 250 400 264V336C330 346 270 330 200 340S70 346 0 334Z" fill="#8B4F26"/>
    <path d="M0 316C80 326 150 312 220 322S340 326 400 316V336C330 346 270 330 200 340S70 346 0 334Z" fill="#5C2E14"/>
    <path d="M0 456C80 446 140 462 220 452S350 448 400 458V530C330 540 260 524 190 534S60 538 0 528Z" fill="#8B4F26"/>
    <path d="M0 510C80 520 150 506 220 516S340 520 400 510V530C330 540 260 524 190 534S60 538 0 528Z" fill="#5C2E14"/>
    <g fill="#5C2E14" opacity=".4">${holes}</g>
  </svg>`;
}

const vaultCard = (v) => (v.id === 'tiramisu'
  ? `<article class="vcard vcard-tira" id="vault-tiramisu" data-todo="photo: house-tiramisu">
      ${tiramisuArt()}
      <h3 aria-label="House Tiramisu"><span>House</span><span>Tira</span><span>misu</span></h3>
      <div class="vcard-text"><p>${v.desc}</p><button class="btn btn-dark btn-sm" type="button" data-vault="${v.id}" aria-label="Add House Tiramisu to quote">Add to quote</button></div>
    </article>`
  : `<article class="vcard" id="vault-${v.id}">
      <div class="ph"><img class="${v.tight ? 'tight' : ''}" src="${v.img}" alt="${v.alt}" loading="lazy" width="1080" height="1080"></div>
      <div class="vcard-text"><h3>${v.name}</h3><p>${v.desc}</p>
      <button class="btn btn-dark btn-sm" type="button" data-vault="${v.id}" aria-label="Add ${v.name} to quote">Add to quote</button></div>
    </article>`);

function applyFilter(id) {
  let shown = 0;
  DISHES.forEach((d) => {
    const on = id === 'all' || d.diet.includes(id);
    $(`#dish-${d.id}`).hidden = !on;
    if (on) shown++;
  });
  $('#dishes').classList.toggle('is-filtered', id !== 'all');
  $$('#filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === id));
  $('#dish-count').textContent = id === 'all' ? `All ${shown} dishes` : `${shown} of ${DISHES.length} dishes`;
  $('#diet-note').textContent = {
    halalgf: 'Our Halal and gluten-free dish is the quesabirria. Takoyaki batter contains wheat.',
    veg: 'Order Veggieyaki with no bonito. The batter and glaze may contain dashi, so confirm with the kitchen if you are strictly vegetarian.',
    noseafood: 'These have no seafood filling. Skip the bonito, and ask us about dashi and shared pans if you have an allergy.',
  }[id] || 'Allergies or a strict diet? Tell us when you order. Takoyaki is cooked on shared cast-iron pans.';
}

export function initMenu() {
  $('#filters').innerHTML = FILTERS.map((f) => `<button class="chip" type="button" id="filter-${f.id}" data-filter="${f.id}">${f.name}</button>`).join('');
  $('#dishes').innerHTML = DISHES.map(dishCard).join('');
  $('#vault-grid').innerHTML = VAULT.map(vaultCard).join('');
  applyFilter('all');

  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) applyFilter(b.dataset.filter);
  });
  $('#dishes').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.customize) return customize(b.dataset.customize);
    const item = BAG_ITEMS[b.dataset.bag];
    bag.add(item);
    openBag();
    toast(`${item.name} added to your bag`);
  });
  $('#vault-grid').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = VAULT.find((x) => x.id === b.dataset.vault);
    quote.add({ key: `vault:${v.id}`, name: v.name });
    toast(`${v.name} added to your catering quote`);
  });
  quote.subscribe((items) => {
    $$('[data-vault]').forEach((b) => {
      const n = items.find((i) => i.key === `vault:${b.dataset.vault}`)?.qty;
      b.textContent = n ? `On your quote (${n})` : 'Add to quote';
    });
  });
}
