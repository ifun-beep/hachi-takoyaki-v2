import { FILLINGS, MAYOS, TOPPINGS, SIZES, DIPS, DRINKS, PRESETS } from './data.js';
import { $, $$, reduced, toast, scrollToEl } from './ui.js';
import { bag, quote } from './store.js';
import { openBag } from './bag.js';

const state = {
  filling: 'original', mayo: 'classic', toppings: ['bonito', 'aonori'], size: 6,
  qty: 1, dips: {}, drink: 'none', note: '',
};
let stage = null;
let cutaway = false;

const byId = (list, id) => list.find((x) => x.id === id);

function describe() {
  const filling = byId(FILLINGS, state.filling);
  const tops = state.toppings.map((t) => byId(TOPPINGS, t).name.replace('+ ', ''));
  const dips = DIPS.filter((d) => state.dips[d.id]).map((d) => `${state.dips[d.id]} ${d.name}`);
  const detail = [
    byId(MAYOS, state.mayo).name,
    tops.length ? tops.join(', ') : 'No extra toppings',
    dips.length && `Dipping cups: ${dips.join(', ')}`,
    state.drink !== 'none' && `Drink: ${byId(DRINKS, state.drink).name}`,
    state.note.trim() && `Note: ${state.note.trim()}`,
  ].filter(Boolean).join('. ');
  return { name: `${filling.name}, ${state.size} pcs`, detail, key: `box:${filling.id}:${state.size}:${detail}`, qty: state.qty };
}

const radio = (name, value, id, body, cls) => `
  <label class="${cls}" id="${id}-label"><input type="radio" name="${name}" value="${value}">${body}</label>`;

function template() {
  return `
  <fieldset><legend>Start from a favorite</legend>
    <div class="chips">${PRESETS.map((p) => `<button class="chip" type="button" id="preset-${p.id}" data-preset="${p.id}" aria-pressed="false">${p.name}</button>`).join('')}</div>
  </fieldset>
  <fieldset><legend>Filling</legend>
    <div class="fills">${FILLINGS.map((f) => radio('filling', f.id, `fill-${f.id}`, `<img src="${f.img}" alt="" width="64" height="64" loading="lazy"><span><b>${f.name}</b><small>${f.tag}</small></span>`, 'fill')).join('')}</div>
  </fieldset>
  <fieldset><legend>Mayo</legend>
    <div class="mayos">${MAYOS.map((m) => radio('mayo', m.id, `mayo-${m.id}`, `<i style="--c:${m.color}"></i><span>${m.short}</span>`, 'mayo')).join('')}</div>
    <p class="hint">Over our dark, sweet-savory Osaka glaze.</p>
  </fieldset>
  <fieldset><legend>On top</legend>
    <div class="chips">${TOPPINGS.map((t) => `<label class="chip" id="top-${t.id}-label"><input type="checkbox" name="topping" value="${t.id}">${t.name}</label>`).join('')}</div>
    <p class="hint" id="top-note" aria-live="polite"></p>
  </fieldset>
  <fieldset><legend>Box size</legend>
    <div class="sizes">${SIZES.map((s) => radio('size', s, `size-${s}`, `<b>${s}</b><span>${s === 32 ? 'Party Pack' : 'pcs'}</span>`, 'size')).join('')}</div>
  </fieldset>
  <fieldset><legend>Extra dipping cups</legend>
    <div class="dips">${DIPS.map((d) => `
      <div class="dip"><i style="--c:${d.color}"></i><span>${d.name}</span>
        <div class="step"><button type="button" data-dip="${d.id}" data-by="-1" aria-label="One less ${d.name} cup">−</button><output id="dip-${d.id}">0</output><button type="button" data-dip="${d.id}" data-by="1" aria-label="One more ${d.name} cup">+</button></div>
      </div>`).join('')}</div>
  </fieldset>
  <fieldset><legend>Add a drink</legend>
    <div class="chips">
      ${radio('drink', 'none', 'drink-none', 'No Drink', 'chip')}
      ${DRINKS.map((d) => radio('drink', d.id, `drink-${d.id}`, d.name, 'chip')).join('')}
    </div>
  </fieldset>
  <label class="field"><span>Half &amp; half, or a note for the kitchen</span>
    <input type="text" id="box-note" maxlength="140" placeholder="Half Original, half Chizuyaki"></label>
  <div class="deck">
    <div class="deck-sum"><p id="box-summary" aria-live="polite"></p>
      <div class="step"><button type="button" data-qty="-1" aria-label="One less box">−</button><output id="box-qty">1</output><button type="button" data-qty="1" aria-label="One more box">+</button></div>
    </div>
    <div class="deck-act">
      <button class="btn btn-main" type="submit" id="add-box">Add to order bag</button>
      <button class="btn btn-line" type="button" id="add-box-quote">Add to catering quote</button>
    </div>
  </div>`;
}

function presetMatches({ set }) {
  return set.filling === state.filling && set.mayo === state.mayo && set.size === state.size
    && set.toppings.length === state.toppings.length && set.toppings.every((t) => state.toppings.includes(t));
}

function sync() {
  const panel = $('#panel');
  const check = (name, value) => { $$(`input[name="${name}"]`, panel).forEach((i) => { i.checked = i.value === String(value); }); };
  check('filling', state.filling);
  check('mayo', state.mayo);
  check('size', state.size);
  check('drink', state.drink);
  $$('input[name="topping"]', panel).forEach((i) => { i.checked = state.toppings.includes(i.value); });
  DIPS.forEach((d) => { $(`#dip-${d.id}`).textContent = state.dips[d.id] || 0; });
  $('#box-qty').textContent = state.qty;
  PRESETS.forEach((p) => $(`#preset-${p.id}`).setAttribute('aria-pressed', presetMatches(p)));

  const filling = byId(FILLINGS, state.filling);
  const bonito = state.toppings.includes('bonito');
  $('#top-note').textContent = state.filling === 'veggieyaki'
    ? `${bonito ? 'Bonito is fish, so take it off for vegetarian. ' : ''}Strictly vegetarian? Confirm the dashi batter and glaze with the kitchen.`
    : !filling.seafood && bonito ? 'Bonito is fish. Take it off if you want no seafood.' : '';
  $('#stage-hint')?.toggleAttribute('hidden', cutaway);
  $('#inside-note').textContent = cutaway ? `Inside: ${filling.inside.charAt(0).toLowerCase()}${filling.inside.slice(1)}.` : '';

  const box = describe();
  $('#box-summary').innerHTML = `<b></b><span></span>`;
  $('#box-summary b').textContent = box.name;
  $('#box-summary span').textContent = box.detail;
  $('#stage-canvas').setAttribute('aria-label', `3D preview: ${box.name}. ${box.detail}`);
  stage?.set(state);
}

export function customize(filling) {
  state.filling = filling;
  sync();
  scrollToEl($('#builder'));
}

export function initBuilder() {
  const panel = $('#panel');
  panel.innerHTML = template();

  panel.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'topping') state.toppings = $$('input[name="topping"]:checked', panel).map((i) => i.value);
    else if (name === 'size') state.size = Number(value);
    else if (['filling', 'mayo', 'drink'].includes(name)) state[name] = value;
    else return;
    sync();
  });
  $('#box-note').addEventListener('input', (e) => { state.note = e.target.value; sync(); });

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.preset) Object.assign(state, structuredClone(byId(PRESETS, b.dataset.preset).set));
    else if (b.dataset.dip) state.dips[b.dataset.dip] = Math.min(12, Math.max(0, (state.dips[b.dataset.dip] || 0) + Number(b.dataset.by)));
    else if (b.dataset.qty) state.qty = Math.min(20, Math.max(1, state.qty + Number(b.dataset.qty)));
    else return;
    sync();
  });

  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    bag.add(describe());
    openBag();
    toast(state.qty > 1 ? `${state.qty} boxes added to your bag` : 'Box added to your bag');
  });
  $('#add-box-quote').addEventListener('click', () => {
    quote.add(describe());
    toast('Box added to your catering quote');
  });
  $('#cutaway').addEventListener('click', (e) => {
    cutaway = !cutaway;
    e.currentTarget.setAttribute('aria-pressed', cutaway);
    e.currentTarget.textContent = cutaway ? 'Close it up' : 'Look inside';
    stage?.setCut(cutaway);
    sync();
  });
  sync();

  const io = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    try {
      const { createStage } = await import('./stage.js');
      stage = createStage($('#stage-canvas'), {
        reduced, state, onInteract: () => $('#stage-hint').classList.add('is-gone'),
      });
      stage.setCut(cutaway);
    } catch (err) {
      console.warn('3D preview unavailable, showing a photo instead.', err);
      const img = new Image();
      img.src = './assets/images/photos-v3/takoyaki-boat-clean.jpg';
      img.alt = 'A paper boat of takoyaki, half classic mayo and half spicy mayo';
      img.className = 'stage-fallback';
      $('#stage-canvas').replaceWith(img);
      $('#cutaway').hidden = true;
      $('#stage-hint').remove();
      // sync() still labels the canvas, so leave an inert stand-in
      const stub = document.createElement('span');
      stub.id = 'stage-canvas';
      stub.hidden = true;
      $('#stage').append(stub);
    }
  }, { rootMargin: '900px' });
  io.observe($('#stage'));
}
