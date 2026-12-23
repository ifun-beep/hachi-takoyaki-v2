function makeList(storageKey) {
  let items = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) items = saved.filter((i) => i && i.key && i.name && i.qty > 0);
  } catch { /* storage blocked or corrupt: start empty */ }

  const listeners = new Set();
  const commit = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(items)); } catch { /* keep working in memory */ }
    listeners.forEach((fn) => fn(items));
  };

  return {
    get items() { return items; },
    get count() { return items.reduce((n, i) => n + i.qty, 0); },
    add({ key, name, detail = '', qty = 1 }) {
      const found = items.find((i) => i.key === key);
      if (found) found.qty += qty;
      else items.push({ key, name, detail, qty });
      commit();
    },
    step(key, by) {
      const item = items.find((i) => i.key === key);
      if (!item) return;
      item.qty += by;
      if (item.qty < 1) items = items.filter((i) => i !== item);
      commit();
    },
    remove(key) { items = items.filter((i) => i.key !== key); commit(); },
    clear() { items = []; commit(); },
    subscribe(fn) { listeners.add(fn); fn(items); },
  };
}

export const bag = makeList('hachi_bag_v1');
export const quote = makeList('hachi_quote_v1');
