import { useState } from 'react';
import { go } from '../router.js';
import { money } from '../data.js';
import { useApp, useDetail } from '../store.jsx';
import { Back, Pic, Stock } from '../components/ui.jsx';

export default function ItemPage({ id }) {
  const { me, item, user, rating, act, toast } = useApp();
  const i = item(id);
  const least = i ? Math.min(i.min, i.qty) : 1;
  const [kg, setKg] = useState(() => (i ? String(Math.min(Math.max(100, least), i.qty)) : ''));
  const [dl, setDl] = useState('deliver');
  const [msg, setMsg] = useState('');

  const n = Number(kg);
  const ok = !!i && kg !== '' && Number.isInteger(n) && n >= least && n <= i.qty;
  useDetail(i && i.qty ? `${kg || 0} kg hisoblayapti = ${ok ? money(n * i.price) : '—'}` : '');

  if (!i) return <><p>Bu e'lon endi yo'q.</p><Back>Bozorga qaytish</Back></>;

  const quick = [50, 100, 200, i.qty].filter((x, k, l) => x >= least && x <= i.qty && l.indexOf(x) === k);

  const submit = async e => {
    e.preventDefault();
    if (!me) return go('login');
    if (!ok) return toast(`${least} dan ${i.qty} kg gacha butun son yozing`);
    if (await act('request', { id: i.id, kg: n, delivery: dl, msg }, 'Buyurtma fermerga yuborildi')) go('reqs');
  };

  return (
    <>
      <Back />
      <div className="two">
        <div className="card prod" style={{ cursor: 'auto' }}>
          <Pic i={i} />
          <div>
            <h2>{i.title}</h2>
            <span className="price">{money(i.price)} / kg</span>
            <p>{i.desc}</p>
            <Stock i={i} />
            <span className="mut">{i.region} · eng kami {least} kg</span>
            <span className="mut">Fermer: {user(i.owner).name} · {rating(i.owner)}</span>
          </div>
        </div>

        <div className="card">
          <h3>Qancha olasiz?</h3>
          {!i.qty ? <p>Bu mahsulot sotib bo'lindi.</p>
            : me && me.role !== 'xaridor' ? <p className="mut">Sotib olish uchun xaridor akkauntidan kiring.</p>
            : (
              <form onSubmit={submit}>
                <label>Miqdor (kg)
                  <input type="number" min={least} max={i.qty} step="1" value={kg} onChange={e => setKg(e.target.value)} required />
                </label>
                <input type="range" min={least} max={i.qty} value={ok ? n : least} onChange={e => setKg(e.target.value)} aria-label="Miqdorni surish" />
                <div className="row" style={{ justifyContent: 'flex-start' }}>
                  {quick.map(x => (
                    <button key={x} type="button" className="btn alt" onClick={() => setKg(String(x))}>
                      {x === i.qty ? `Hammasi (${x} kg)` : `${x} kg`}
                    </button>
                  ))}
                </div>
                <div className="bill">
                  <span>{n || 0} kg × {money(i.price)}</span>
                  <b>{ok ? money(n * i.price) : '—'}</b>
                  <span>{ok ? `Sizdan keyin ${i.qty - n} kg qoladi` : `${least} dan ${i.qty} kg gacha butun son yozing`}</span>
                </div>
                {me ? (
                  <>
                    <label>Qabul qilish
                      <select value={dl} onChange={e => setDl(e.target.value)}>
                        <option value="deliver">Yetkazib berish kerak</option>
                        <option value="pickup">O'zim olib ketaman</option>
                      </select>
                    </label>
                    <label>Manzil yoki izoh
                      <textarea rows="3" maxLength="300" value={msg} onChange={e => setMsg(e.target.value)} />
                    </label>
                    <span className="mut">To'lov saytda olinmaydi, fermer bilan kelishiladi. Yetkazish narxi jami summaga kirmagan.</span>
                    <button className="btn big">Sotib olish</button>
                  </>
                ) : <button type="button" className="btn big" onClick={() => go('login')}>Sotib olish uchun kiring</button>}
              </form>
            )}
        </div>
      </div>
    </>
  );
}
