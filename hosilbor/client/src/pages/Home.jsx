import { useMemo } from 'react';
import { go } from '../router.js';
import { CAT, NAMES, REG } from '../data.js';
import { useApp, useDetail } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Rv } from '../components/ui.jsx';

export default function Home() {
  const { me, S, user, filters: f, setFilters } = useApp();
  const set = patch => setFilters(x => ({ ...x, ...patch }));
  useDetail(f.q ? 'Qidiryapti: ' + f.q : '');

  const list = useMemo(() => {
    const l = S.items.filter(i => {
      const o = user(i.owner);
      return o.ok && !o.blocked && (!f.cat || i.cat === f.cat) && (!f.reg || i.region === f.reg)
        && (!f.fav || S.favs.includes(i.id)) && i.title.toLowerCase().includes(f.q.toLowerCase());
    });
    if (f.sort) l.sort((a, b) => (f.sort === 'up' ? a.price - b.price : b.price - a.price));
    return l.sort((a, b) => !a.qty - !b.qty); // tugaganlari oxirida
  }, [S.items, S.users, S.favs, f]); // eslint-disable-line

  const pick = k => {
    set({ q: NAMES[k], cat: '', reg: '', fav: false });
    document.getElementById('market')?.scrollIntoView();
  };

  return (
    <>
      <section className="hero">
        <h1>Dalada pishdi. Xaridor shu yerda.</h1>
        <p>Fermer hosilini e'lon qiladi, restoran, do'kon yoki oila to'g'ridan-to'g'ri buyurtma beradi.</p>
        <div className="route"><span>🧑‍🌾 Fermer</span><i /><span>🚚 Yetkazish</span><i /><span>🛒 Xaridor</span></div>
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          {!me && <>
            <button className="btn" onClick={() => go('register')}>Ro'yxatdan o'tish</button>
            <button className="btn alt" onClick={() => go('login')}>Kirish</button>
          </>}
          {me?.role === 'fermer' && <button className="btn" onClick={() => go('new')}>+ Hosil sotaman</button>}
        </div>
      </section>

      <Rv as="section">
        <h2>Meva va sabzavotlar</h2>
        <div className="strip">
          {Object.keys(NAMES).map(k => (
            <button key={k} className="chip" onClick={() => pick(k)}>
              <img src={`/images/${k}.jpg`} alt="" />{NAMES[k]}
            </button>
          ))}
        </div>
      </Rv>

      <h2 id="market">Bozordagi hosil</h2>
      <div className="filters">
        <input placeholder="Qidirish" aria-label="Qidirish" value={f.q} onChange={e => set({ q: e.target.value })} />
        <select aria-label="Hudud" value={f.reg} onChange={e => set({ reg: e.target.value })}>
          <option value="">Barcha hududlar</option>
          {REG.map(r => <option key={r}>{r}</option>)}
        </select>
        <select aria-label="Saralash" value={f.sort} onChange={e => set({ sort: e.target.value })}>
          <option value="">Saralash</option>
          <option value="up">Avval arzoni</option>
          <option value="down">Avval qimmati</option>
        </select>
      </div>
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        {['', ...CAT].map(c => (
          <button key={c} className={'btn' + (f.cat === c ? '' : ' alt')} onClick={() => set({ cat: c })}>{c || 'Hammasi'}</button>
        ))}
        {me?.role === 'xaridor' && (
          <button className="btn alt" onClick={() => set({ fav: !f.fav })}>{f.fav ? "Hammasini ko'rsatish" : '♥ Sevimlilar'}</button>
        )}
      </div>
      <div className="grid">
        {list.map((i, n) => <ProductCard key={i.id} i={i} idx={n} />)}
        {!list.length && <p className="mut">Mahsulot topilmadi.</p>}
      </div>
    </>
  );
}
