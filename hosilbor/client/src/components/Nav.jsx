import { go } from '../router.js';
import { useApp } from '../store.jsx';

export default function Nav({ p }) {
  const { me, S, act } = useApp();
  const unread = S.notes.filter(n => !n.read).length;
  const link = (page, label) => (
    <button key={page} className={'btn quiet' + (p === page ? ' on' : '')} onClick={() => go(page)}>{label}</button>
  );
  const logout = async () => { if (await act('logout')) go('login'); };

  return (
    <nav className="wrap">
      <button className="logo" onClick={() => go('home')}>🌱 Hosilbor</button>
      {link('home', 'Bozor')}
      {me ? (
        <>
          {me.role === 'fermer' && link('new', '+ Hosil sotaman')}
          {me.role === 'fermer' && link('mine', "E'lonlarim")}
          {me.role === 'admin' ? link('admin', 'Admin panel') : link('reqs', 'Buyurtmalar')}
          <button className={'btn quiet' + (p === 'notes' ? ' on' : '')} onClick={() => go('notes')} aria-label="Bildirishnomalar">
            🔔{unread > 0 && <span className="count">{unread}</span>}
          </button>
          <button className="btn alt" onClick={logout}>Chiqish</button>
        </>
      ) : (
        <>
          <button className="btn" onClick={() => go('login')}>Kirish</button>
          <button className="btn alt" onClick={() => go('register')}>Ro'yxatdan o'tish</button>
        </>
      )}
    </nav>
  );
}
