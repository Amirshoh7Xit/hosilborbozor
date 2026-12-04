import { useState } from 'react';
import { STEPS, money, phone } from '../data.js';
import { useApp } from '../store.jsx';
import { Rv } from '../components/ui.jsx';

function OrderCard({ r, i }) {
  const { me, user, act } = useApp();
  const [text, setText] = useState('');
  const farm = me.role === 'fermer';
  const o = user(farm ? r.buyer : r.farmer);
  const idx = STEPS.indexOf(r.status), ok = idx >= 0;
  const row = { justifyContent: 'flex-start' };

  const send = async e => { e.preventDefault(); if (await act('chat', { id: r.id, text })) setText(''); };

  return (
    <Rv className="card" i={i}>
      <div className="row"><h3>{r.title} · {r.kg} kg</h3><span className={'tag' + (r.status === 'Kutilmoqda' ? ' new' : '')}>{r.status}</span></div>
      <span className="price">{money(r.sum)}</span>
      <span className="mut">{farm ? 'Xaridor' : 'Fermer'}: {o.name} · {r.delivery}</span>
      {r.msg && <span>{r.msg}</span>}
      {ok && <><progress max="4" value={idx + 1} style={{ width: '100%' }} /><span>Telefon: <b>{phone(o.phone)}</b></span></>}

      {farm && r.status === 'Kutilmoqda' && (
        <div className="row" style={row}>
          <button className="btn" onClick={() => act('accept', { id: r.id }, 'Qabul qilindi')}>Qabul qilish</button>
          <button className="btn bad" onClick={() => act('reject', { id: r.id }, 'Rad etildi')}>Rad etish</button>
        </div>
      )}
      {farm && ok && idx < STEPS.length - 1 && (
        <div><button className="btn alt" onClick={() => act('step', { id: r.id }, 'Bosqich yangilandi')}>Keyingi bosqich: {STEPS[idx + 1]}</button></div>
      )}
      {!farm && r.status === 'Kutilmoqda' && (
        <div><button className="btn bad" onClick={() => act('cancel', { id: r.id }, 'Bekor qilindi')}>Buyurtmani bekor qilish</button></div>
      )}

      {r.chat.map((m, k) => <span key={k} className="mut"><b>{user(m.from).name}:</b> {m.text}</span>)}
      <form onSubmit={send} style={{ flexDirection: 'row', gap: 8 }}>
        <input maxLength="200" placeholder="Xabar yozing" aria-label="Xabar" value={text} onChange={e => setText(e.target.value)} required />
        <button className="btn alt">Yuborish</button>
      </form>

      {!farm && ok && !r.stars && (
        <div className="stars">Baho: {[1, 2, 3, 4, 5].map(n => (
          <button key={n} aria-label={`${n} yulduz`} onClick={() => act('star', { id: r.id, stars: n }, 'Baho uchun rahmat')}>★</button>
        ))}</div>
      )}
      {r.stars > 0 && <span>Baho: {'★'.repeat(r.stars)}</span>}
    </Rv>
  );
}

export default function Orders() {
  const { S } = useApp();
  return (
    <>
      <h2>Buyurtmalar</h2>
      {S.reqs.map((r, n) => <OrderCard key={r.id} r={r} i={n} />)}
      {!S.reqs.length && <p className="mut">Hali buyurtma yo'q.</p>}
    </>
  );
}
