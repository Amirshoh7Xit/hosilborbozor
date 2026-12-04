import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { post } from './api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const EMPTY = { me: null, users: [], items: [], reqs: [], notes: [], favs: [], ratings: {}, logs: [], online: [], settings: {} };

/* Hamma ma'lumot serverda. Bu yerda faqat oxirgi holat (S) va yordamchilar turadi.
   Har 3 soniyada server bilan sinxronlanadi, shu orqali admin "jonli" ko'radi. */
export function AppProvider({ children }) {
  const [S, setS] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [filters, setFilters] = useState({ q: '', cat: '', reg: '', sort: '', fav: false });
  const last = useRef(''), busy = useRef(false), seq = useRef(0), offline = useRef(false), tt = useRef();
  const since = useRef(Date.now()), poll = useRef(3000);
  const activity = useRef({ page: 'Bozor', detail: '' }); // adminga ko'rinadigan "hozir nima qilyapti"

  const toast = useCallback(m => {
    setMsg(m); clearTimeout(tt.current); tt.current = setTimeout(() => setMsg(''), 2800);
  }, []);

  const apply = useCallback(data => {
    const j = JSON.stringify(data);
    if (j !== last.current) { last.current = j; setS({ ...EMPTY, ...data }); }
  }, []);

  // Amal yuborish. Muvaffaqiyatli bo'lsa yangi holatni, aks holda null qaytaradi.
  const act = useCallback(async (name, body, done) => {
    if (busy.current) return null;
    busy.current = true; seq.current++;
    try {
      const d = await post(name, body);
      apply(d); if (done) toast(done);
      return d;
    } catch (e) {
      toast(e.message === 'Failed to fetch' ? "Server bilan aloqa yo'q" : e.message);
      return null;
    } finally { busy.current = false; }
  }, [apply, toast]);

  const ping = useCallback(async () => {
    if (busy.current) return;
    const n = seq.current;
    try {
      const d = await post('ping', { ...activity.current, since: since.current });
      if (n !== seq.current) return; // so'rov yo'lda bo'lganda amal bajarilgan, eski javobni tashlaymiz
      offline.current = false; if (d.poll) poll.current = d.poll; apply(d);
    } catch {
      if (!offline.current) { offline.current = true; toast("Server bilan aloqa yo'q. Internetni tekshiring"); }
    }
    setReady(true);
  }, [apply, toast]);

  useEffect(() => {
    let stop = false, t;
    const loop = async () => {
      if (!document.hidden) await ping();
      if (!stop) t = setTimeout(loop, poll.current);
    };
    loop();
    return () => { stop = true; clearTimeout(t); };
  }, [ping]);

  const value = useMemo(() => {
    const byId = (list, id) => list.find(x => x.id === id);
    return {
      S, ready, msg, filters, setFilters, act, toast, ping, activity,
      me: byId(S.users, S.me),
      user: id => byId(S.users, id) || { name: '—', phone: '' },
      item: id => byId(S.items, id),
      rating: id => {
        const r = S.ratings[id];
        return r ? '★ ' + (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1) + ' (' + r.length + ')' : "Hali baho yo'q";
      },
    };
  }, [S, ready, msg, filters, act, toast, ping]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Sahifa adminga "hozir nima qilyapti" ma'lumotini beradi
export function useDetail(text) {
  const { activity } = useApp();
  useEffect(() => { activity.current.detail = text; });
  useEffect(() => () => { activity.current.detail = ''; }, [activity]);
}
