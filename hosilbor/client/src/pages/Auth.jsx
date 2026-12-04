import { useState } from 'react';
import { go } from '../router.js';
import { REG } from '../data.js';
import { useApp } from '../store.jsx';

export function Login() {
  const { act } = useApp();
  const [ph, setPh] = useState(''), [pw, setPw] = useState('');
  const enter = async (phone, pass) => {
    const d = await act('login', { phone, pass });
    if (d) go(d.users.find(u => u.id === d.me)?.role === 'admin' ? 'admin' : 'home');
  };
  return (
    <div className="narrow">
      <h2>Kirish</h2>
      <p className="mut">Sinov uchun demo akkauntlar:</p>
      <div className="row" style={{ justifyContent: 'flex-start', marginBlock: 10 }}>
        <button className="btn alt" onClick={() => enter('901111111', 'demo12345')}>🧑‍🌾 Fermer</button>
        <button className="btn alt" onClick={() => enter('905555555', 'demo12345')}>🛒 Xaridor</button>
      </div>
      <form onSubmit={e => { e.preventDefault(); enter(ph, pw); }}>
        <label>Telefon<input value={ph} onChange={e => setPh(e.target.value)} autoComplete="username" required /></label>
        <label>Parol<input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" required /></label>
        <button className="btn">Kirish</button>
      </form>
      <p><button className="btn quiet" onClick={() => go('register')}>Ro'yxatdan o'tish</button></p>
    </div>
  );
}

export function Register() {
  const { act } = useApp();
  const [f, setF] = useState({ name: '', phone: '', pass: '', role: 'xaridor', region: REG[0] });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    if (await act('register', f, 'Akkaunt ochildi')) go('home');
  };
  return (
    <div className="narrow">
      <h2>Ro'yxatdan o'tish</h2>
      <form onSubmit={submit}>
        <label>Ism<input maxLength="50" value={f.name} onChange={set('name')} required /></label>
        <label>Telefon (9 ta raqam)<input inputMode="tel" value={f.phone} onChange={set('phone')} required /></label>
        <label>Parol (kamida 8 belgi)<input type="password" minLength="8" value={f.pass} onChange={set('pass')} autoComplete="new-password" required /></label>
        <label>Kimsiz?
          <select value={f.role} onChange={set('role')}><option value="xaridor">Xaridor</option><option value="fermer">Fermer</option></select>
        </label>
        <label>Hudud
          <select value={f.region} onChange={set('region')}>{REG.map(r => <option key={r}>{r}</option>)}</select>
        </label>
        <button className="btn">Akkaunt ochish</button>
      </form>
    </div>
  );
}
