import { useEffect } from 'react';
import { useApp } from '../store.jsx';

export default function Notes() {
  const { S, act } = useApp();
  const unread = S.notes.filter(n => !n.read).length;
  // sahifa ochilganda xabarlar o'qilgan deb belgilanadi
  useEffect(() => { if (unread) act('read'); }, [unread]); // eslint-disable-line
  return (
    <>
      <h2>Bildirishnomalar</h2>
      {S.notes.map((n, k) => <div key={k} className="card"><span>{n.text}</span></div>)}
      {!S.notes.length && <p className="mut">Xabar yo'q.</p>}
    </>
  );
}
