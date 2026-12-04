import { go } from '../router.js';
import { money } from '../data.js';
import { useApp } from '../store.jsx';
import { Pic, Rv, Stock } from './ui.jsx';

export default function ProductCard({ i, idx }) {
  const { me, S, user, rating, act } = useApp();
  return (
    <Rv className="box" i={idx}>
      <button className="card prod" onClick={() => go('item', i.id)}>
        <Pic i={i} />
        <div>
          <h3>{i.title}</h3>
          <span className="price">{money(i.price)} / kg</span>
          <span className="mut">{i.region}</span>
          <Stock i={i} />
          <span className="mut">{user(i.owner).name} · {rating(i.owner)}</span>
          <span className="buy">{i.qty ? 'Sotib olish' : 'Tugagan'}</span>
        </div>
      </button>
      {me?.role === 'xaridor' && (
        <button className="fav" onClick={() => act('fav', { id: i.id })} aria-label="Sevimli">
          {S.favs.includes(i.id) ? '♥' : '♡'}
        </button>
      )}
    </Rv>
  );
}
