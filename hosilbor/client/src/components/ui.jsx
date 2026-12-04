import { Component, useEffect, useRef } from 'react';
import { go } from '../router.js';
import { imgSrc } from '../data.js';
import { useApp } from '../store.jsx';

/* ---- skroll bilan paydo bo'ladigan blok ---- */
const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const io = typeof IntersectionObserver !== 'undefined' && !still
  ? new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); }
    }))
  : null;

export function Rv({ as: T = 'div', className = '', i = 0, children, ...rest }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (io && el.getBoundingClientRect().top > innerHeight) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      el.classList.add('wait'); io.observe(el);
    }
    return () => io && io.unobserve(el);
  }, []); // eslint-disable-line
  return <T ref={ref} className={('rv ' + className).trim()} {...rest}>{children}</T>;
}

/* ---- orqa fon, skroll qilganda sekin siljiydi ---- */
export function Bg() {
  const ref = useRef();
  useEffect(() => {
    if (still) return;
    const f = () => { ref.current.style.transform = `translateY(${-(scrollY * 0.05) % 60}px)`; };
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return <div className="bg" ref={ref} aria-hidden="true" />;
}

export function Toast() {
  const { msg } = useApp();
  return msg ? <div id="toast" role="status">{msg}</div> : null;
}

export const Pic = ({ i }) => <div className="pic"><img src={imgSrc(i)} alt={i.title} /></div>;

export const Stock = ({ i }) => {
  const all = i.qty + i.sold;
  return (
    <>
      <progress max={all || 1} value={i.qty} aria-label="Qolgan miqdor" style={{ width: '100%' }} />
      <span className="mut">{i.qty ? <><b>{i.qty} kg qoldi</b> ({all} kg dan)</> : <b>Sotib bo'lindi</b>}</span>
    </>
  );
};

export const Back = ({ to = 'home', children = '← Bozorga qaytish' }) =>
  <div><button className="btn quiet" onClick={() => go(to)}>{children}</button></div>;

export const Stat = ({ value, label }) =>
  <div className="card"><span className="price">{value}</span><span className="mut">{label}</span></div>;

export function Table({ head, rows }) {
  if (!rows.length) return <p className="mut">Hozircha bo'sh.</p>;
  return (
    <div className="log">
      <table>
        <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export class ErrorBoundary extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    return this.state.err
      ? <div style={{ padding: 24 }}><h2>Xatolik yuz berdi</h2><p>{String(this.state.err.message)}</p><button className="btn" onClick={() => location.reload()}>Sahifani yangilash</button></div>
      : this.props.children;
  }
}
