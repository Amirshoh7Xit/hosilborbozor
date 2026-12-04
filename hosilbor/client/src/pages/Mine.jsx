import { useState } from 'react';
import { STEPS, money, sum } from '../data.js';
import { useApp } from '../store.jsx';
import { Pic, Rv, Stat, Stock } from '../components/ui.jsx';

// Yozayotgan qiymat saqlanmaguncha qoladi; aks holda serverdagi joriy qoldiq ko'rinadi
function EditForm({ i }) {
  const { act } = useApp();
  const [e, setE] = useState({});
  const price = e.price ?? i.price, qty = e.qty ?? i.qty;
  const save = async ev => { ev.preventDefault(); if (await act('update', { id: i.id, price, qty }, 'Saqlandi')) setE({}); };
  return (
    <form onSubmit={save}>
      <label>Narx (so'm/kg)<input type="number" min="100" value={price} onChange={ev => setE({ ...e, price: ev.target.value })} /></label>
      <label>Qoldiq (kg)<input type="number" min="0" value={qty} onChange={ev => setE({ ...e, qty: ev.target.value })} /></label>
      <button className="btn">Saqlash</button>
    </form>
  );
}

export default function Mine() {
  const { S, me, user, rating, act } = useApp();
  const items = S.items.filter(i => i.owner === me.id);
  const reqs = S.reqs.filter(r => r.farmer === me.id);
  return (
    <>
      <h2>E'lonlarim</h2>
      <div className="grid">
        <Stat label="Kutayotgan buyurtma" value={reqs.filter(x => x.status === 'Kutilmoqda').length} />
        <Stat label="Qabul qilingan savdo" value={money(sum(reqs.filter(x => STEPS.includes(x.status)), x => x.sum))} />
        <Stat label="Reyting" value={rating(me.id)} />
      </div>
      <div className="grid">
        {items.map((i, n) => (
          <Rv key={i.id} i={n} className="card prod" style={{ cursor: 'auto' }}>
            <Pic i={i} />
            <div>
              <h3>{i.title}</h3>
              <Stock i={i} />
              <span className="mut">Buyurtma qilingan: {i.sold} kg</span>
              {S.reqs.filter(r => r.item === i.id && !['Rad etildi', 'Bekor qilindi'].includes(r.status)).map(r => (
                <span key={r.id}>{user(r.buyer).name}: <b>{r.kg} kg</b>, {money(r.sum)}</span>
              ))}
              <EditForm i={i} />
              <button className="btn bad" onClick={() => act('del', { id: i.id }, "E'lon o'chirildi")}>O'chirish</button>
            </div>
          </Rv>
        ))}
        {!items.length && <p className="mut">Hali e'lon yo'q.</p>}
      </div>
    </>
  );
}
