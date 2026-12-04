import { useSyncExternalStore } from 'react';

// Oddiy hash-router: #/item/5, #/admin ... Brauzerning "orqaga" tugmasi ishlaydi.
const subscribe = cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb); };
const snapshot = () => location.hash;

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const [p, id] = hash.replace(/^#\/?/, '').split('/');
  return { p: p || 'home', id: id ? Number(id) : undefined };
}

export function go(p, id) {
  const h = '#/' + p + (id != null ? '/' + id : '');
  if (location.hash === h) scrollTo(0, 0); else location.hash = h;
}
