import { useEffect } from 'react';
import { useRoute, go } from './router.js';
import { AppProvider, useApp } from './store.jsx';
import { Bg, ErrorBoundary, Toast } from './components/ui.jsx';
import Nav from './components/Nav.jsx';
import Home from './pages/Home.jsx';
import ItemPage from './pages/ItemPage.jsx';
import { Login, Register } from './pages/Auth.jsx';
import NewItem from './pages/NewItem.jsx';
import Mine from './pages/Mine.jsx';
import Orders from './pages/Orders.jsx';
import Notes from './pages/Notes.jsx';
import Admin from './pages/Admin.jsx';

const PAGES = { home: Home, item: ItemPage, login: Login, register: Register, new: NewItem, mine: Mine, reqs: Orders, notes: Notes, admin: Admin };
const NAMES = { home: 'Bozor', item: 'Mahsulot', login: 'Kirish', register: "Ro'yxatdan o'tish", new: "Yangi e'lon", mine: "E'lonlarim", reqs: 'Buyurtmalar', notes: 'Bildirishnomalar', admin: 'Admin panel' };
// kim qaysi sahifaga kira oladi
const NEEDS = { new: 'fermer', mine: 'fermer', admin: 'admin', reqs: 'user', notes: 'any' };

function allowed(page, me) {
  const need = NEEDS[page];
  if (!need) return true;
  if (!me) return false;
  return need === 'any' || (need === 'user' ? me.role !== 'admin' : me.role === need);
}

function Shell() {
  const { me, ready, activity, item } = useApp();
  const route = useRoute();
  const known = !!PAGES[route.p];
  const ok = known && allowed(route.p, me);
  const p = ok ? route.p : 'home';
  const Page = PAGES[p];

  const title = p === 'item' ? 'Mahsulot: ' + (item(route.id)?.title || '') : NAMES[p];
  useEffect(() => { activity.current.page = title; });
  useEffect(() => { window.scrollTo(0, 0); }, [route.p, route.id]);
  // ruxsat yo'q sahifada turgan bo'lsa, bosh sahifaga o'tkazamiz
  useEffect(() => { if (ready && !ok) go('home'); }, [ready, ok]);

  return (
    <>
      <Bg />
      <header><Nav p={p} /></header>
      <main className="wrap">
        {ready ? <Page id={route.id} /> : <p className="mut">Yuklanmoqda…</p>}
      </main>
      <footer>
        <div className="wrap">
          Hosilbor. Saytdagi amallar (ochilgan sahifalar, buyurtmalar, e'lonlar, yozishmalar, qidiruv va to'ldirilayotgan miqdor) administratorga ko'rinadi.
          Rasmlar: <a href="https://github.com/fruits-360/fruits-360-original-size" style={{ color: 'inherit' }}>Fruits-360</a>, Mihai Oltean, CC BY-SA 4.0 (qayta ishlangan).
        </div>
      </footer>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ErrorBoundary>
  );
}
