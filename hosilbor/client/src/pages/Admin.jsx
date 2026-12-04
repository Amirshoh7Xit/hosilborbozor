import { useState } from 'react';
import { good, money, phone, sum, when } from '../data.js';
import { useApp } from '../store.jsx';
import { Stat, Table } from '../components/ui.jsx';

const TABS = { live: 'Jonli', logs: 'Amallar', orders: 'Buyurtmalar', items: "E'lonlar", users: 'Foydalanuvchilar' };

function Live() {
  const { S } = useApp();
  const on = S.online.filter(o => o.role !== 'admin');
  return (
    <>
      <div className="grid">
        {on.map((o, k) => (
          <div className="card" key={k}>
            <b><span className="dot" />{o.name}</b>
            <span className="mut">{o.role} · {o.device} · {when(o.since).slice(6)} dan beri</span>
            <span>Sahifa: <b>{o.page}</b></span>
            {o.detail && <span className="tag new">{o.detail}</span>}
            {o.last && <span className="mut">Oxirgi amal: {o.last}</span>}
          </div>
        ))}
        {!on.length && <p className="mut">Hozir sizdan boshqa hech kim yo'q.</p>}
      </div>
      <h3>So'nggi amallar</h3>
      <Table head={['Vaqt', 'Kim', 'Nima qildi']} rows={S.logs.slice(0, 15).map(l => [when(l.at), l.name, l.text])} />
    </>
  );
}

function Logs({ who, setWho }) {
  const { S } = useApp();
  const [q, setQ] = useState('');
  const key = l => String(l.uid || l.vid.slice(0, 4));
  const people = new Map(); S.logs.forEach(l => people.set(key(l), l.name));
  const rows = S.logs.filter(l => (!who || key(l) === who) && (l.name + ' ' + l.text).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="filters">
        <select aria-label="Kim" value={who} onChange={e => setWho(e.target.value)}>
          <option value="">Hamma</option>
          {[...people].map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
        <input placeholder="Qidirish" aria-label="Qidirish" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <Table head={['Vaqt', 'Kim', 'Nima qildi']}
        rows={rows.slice(0, 200).map(l => [when(l.at), <>{l.name}<br /><span className="mut">{l.role}</span></>, l.text])} />
    </>
  );
}

function Orders() {
  const { S, user } = useApp();
  return (
    <Table head={['Vaqt', 'Xaridor → Fermer', 'Mahsulot', 'Summa', 'Holat', 'Izoh va yozishma']}
      rows={S.reqs.map(r => [
        when(r.at),
        <>{user(r.buyer).name}<br />→ {user(r.farmer).name}</>,
        <>{r.title}<br /><b>{r.kg} kg</b></>,
        money(r.sum),
        <>{r.status}{r.stars > 0 && <><br />{'★'.repeat(r.stars)}</>}</>,
        <>{r.delivery}{r.msg && <><br />{r.msg}</>}{r.chat.map((m, k) => <span key={k}><br /><b>{user(m.from).name}:</b> {m.text}</span>)}</>,
      ])} />
  );
}

function Items() {
  const { S, user, act } = useApp();
  return (
    <Table head={['Mahsulot', 'Fermer', 'Narx', 'Qoldiq', 'Buyurtma', '']}
      rows={S.items.map(i => [i.title, user(i.owner).name, money(i.price), i.qty + ' kg', i.sold + ' kg',
        <button className="btn bad" onClick={() => act('remove', { id: i.id }, "E'lon o'chirildi")}>O'chirish</button>])} />
  );
}

function Users({ openLogs }) {
  const { S, act } = useApp();
  const others = S.users.filter(u => u.role !== 'admin');
  const wait = others.filter(u => u.role === 'fermer' && !u.ok);
  return (
    <>
      <div className="card"><div className="row">
        <span>Yangi fermerni qo'lda tasdiqlash: <b>{S.settings.approval ? 'yoqilgan' : "o'chirilgan"}</b></span>
        <button className="btn alt" onClick={() => act('setting', {}, 'Saqlandi')}>{S.settings.approval ? "O'chirish" : 'Yoqish'}</button>
      </div></div>
      {wait.map(u => (
        <div className="card" key={u.id}><div className="row">
          <b>{u.name} tasdiq kutyapti</b>
          <div className="row">
            <button className="btn" onClick={() => act('approve', { id: u.id }, 'Tasdiqlandi')}>Tasdiqlash</button>
            <button className="btn bad" onClick={() => act('deny', { id: u.id }, 'Ariza rad etildi')}>Rad etish</button>
          </div>
        </div></div>
      ))}
      <Table head={['Ism', 'Telefon', 'Rol va hudud', 'Faoliyat', '']}
        rows={others.map(u => {
          const o = S.reqs.filter(r => good(r) && (r.buyer === u.id || r.farmer === u.id));
          return [
            <>{u.name}{u.blocked && <> <span className="tag no">blok</span></>}</>,
            phone(u.phone),
            <>{u.role}<br />{u.region}</>,
            <>{o.length} buyurtma<br />{money(sum(o, r => r.sum))}</>,
            <>
              <button className="btn alt" onClick={() => openLogs(String(u.id))}>Amallari</button>{' '}
              <button className="btn bad" onClick={() => act('block', { id: u.id }, 'Saqlandi')}>{u.blocked ? 'Ochish' : 'Bloklash'}</button>
            </>,
          ];
        })} />
    </>
  );
}

export default function Admin() {
  const { S } = useApp();
  const [tab, setTab] = useState('live');
  const [who, setWho] = useState('');
  const ok = S.reqs.filter(good);
  return (
    <>
      <h2>Admin panel</h2>
      <div className="grid">
        <Stat label="Hozir saytda" value={S.online.filter(o => o.role !== 'admin').length} />
        <Stat label="Foydalanuvchi" value={S.users.filter(u => u.role !== 'admin').length} />
        <Stat label="E'lon" value={S.items.length} />
        <Stat label="Buyurtma" value={S.reqs.length} />
        <Stat label="Buyurtma qilingan" value={sum(ok, r => r.kg) + ' kg'} />
        <Stat label="Buyurtma summasi" value={money(sum(ok, r => r.sum))} />
      </div>
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        {Object.entries(TABS).map(([k, l]) => <button key={k} className={'btn' + (tab === k ? '' : ' alt')} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {tab === 'live' && <Live />}
        {tab === 'logs' && <Logs who={who} setWho={setWho} />}
        {tab === 'orders' && <Orders />}
        {tab === 'items' && <Items />}
        {tab === 'users' && <Users openLogs={id => { setWho(id); setTab('logs'); }} />}
      </div>
    </>
  );
}
