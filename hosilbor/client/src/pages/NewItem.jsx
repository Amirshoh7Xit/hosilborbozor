import { useState } from 'react';
import { go } from '../router.js';
import { CAT, NAMES, REG, money, shrink } from '../data.js';
import { useApp, useDetail } from '../store.jsx';

export default function NewItem() {
  const { me, act, toast } = useApp();
  const [f, setF] = useState({ title: '', cat: CAT[0], key: '', price: '', qty: '', min: '10', region: me.region || REG[0], desc: '' });
  const [file, setFile] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  useDetail(f.title ? `E'lon yozyapti: ${f.title}${f.qty ? ', ' + f.qty + ' kg' : ''}` : '');

  const p = Number(f.price), q = Number(f.qty);

  const submit = async e => {
    e.preventDefault();
    let photo = '';
    if (file) { try { photo = await shrink(file); } catch { return toast('Rasm ochilmadi'); } }
    if (!photo && !f.key) return toast('Tayyor rasmni tanlang yoki rasm yuklang');
    if (await act('add', { ...f, photo }, "E'lon joylandi")) go('mine');
  };

  return (
    <div className="narrow">
      <h2>Hosil sotish</h2>
      {!me.ok && <p className="tag new">Admin tasdiqlagach e'loningiz bozorda ko'rinadi</p>}
      <form onSubmit={submit}>
        <label>Mahsulot nomi<input maxLength="40" value={f.title} onChange={set('title')} required /></label>
        <label>Turi<select value={f.cat} onChange={set('cat')}>{CAT.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Tayyor rasm
          <select value={f.key} onChange={set('key')}>
            <option value="">Tanlang</option>
            {Object.keys(NAMES).map(k => <option key={k} value={k}>{NAMES[k]}</option>)}
          </select>
        </label>
        <label>1 kg narxi (so'm)<input type="number" min="100" value={f.price} onChange={set('price')} required /></label>
        <label>Bor miqdor (kg)<input type="number" min="1" value={f.qty} onChange={set('qty')} required /></label>
        <label>Eng kam buyurtma (kg)<input type="number" min="1" value={f.min} onChange={set('min')} required /></label>
        <label>Hudud<select value={f.region} onChange={set('region')}>{REG.map(r => <option key={r}>{r}</option>)}</select></label>
        <label>Tavsif<textarea rows="3" maxLength="300" value={f.desc} onChange={set('desc')} /></label>
        <label>Yoki o'z rasmingiz<input type="file" accept="image/*" onChange={e => setFile(e.target.files[0] || null)} /></label>
        <div className="bill">
          <span>Hammasi sotilsa</span>
          <b>{p && q ? `${q} kg × ${money(p)} = ${money(p * q)}` : 'Narx va miqdorni yozing'}</b>
        </div>
        <button className="btn">E'lonni joylash</button>
      </form>
    </div>
  );
}
