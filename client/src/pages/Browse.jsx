import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, MapPin, Gem, Users, X, UserCircle } from 'lucide-react';
import Page from '../components/Page';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '../components/Skeleton';
import { Tabs } from '../components/ui';
import api from '../api';

export const CATS = ['Pottery', 'Textiles', 'Sarees', 'Toys', 'Metalwork', 'Woodwork', 'Jewellery', 'Other'];
const EMPTY = { q: '', category: '', district: '', minPrice: '', maxPrice: '', sort: 'new' };

export default function Browse() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('crafts');
  const [f, setF] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const set = k => e => { setF(s => ({ ...s, [k]: e.target.value })); setPage(1); };
  useEffect(() => {
    setData(null);
    const id = setTimeout(() => {
      const params = { ...f, page };
      Object.keys(params).forEach(k => params[k] === '' && delete params[k]);
      api.get(tab === 'crafts' ? '/products' : '/artisans', { params }).then(r => setData(r.data)).catch(() => setData({ products: [], artisans: [], pages: 1 }));
    }, 300);
    return () => clearTimeout(id);
  }, [f, page, tab]);
  const list = data && (tab === 'crafts' ? data.products : data.artisans);
  return (
    <Page className="py-10">
      <h1 className="mb-6 text-5xl text-gold glow-text">{t('browse.title')}</h1>
      <Tabs value={tab} onChange={v => { setTab(v); setPage(1); }} tabs={[['crafts', Gem, t('browse.crafts')], ['artisans', Users, t('browse.artisans')]]} />
      <div className="card-gold mb-8 grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative"><Search size={20} className="absolute left-4 top-4 text-gold" /><input className="input !pl-12" placeholder={t('browse.search')} value={f.q} onChange={set('q')} /></div>
        <div className="relative"><MapPin size={20} className="absolute left-4 top-4 text-gold" /><input className="input !pl-12" placeholder={t('browse.district')} value={f.district} onChange={set('district')} /></div>
        {tab === 'crafts' && <>
          <select className="input" value={f.category} onChange={set('category')}>
            <option value="">{t('browse.category')}</option>{CATS.map(c => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
          </select>
          <select className="input" value={f.sort} onChange={set('sort')}>
            <option value="new">{t('browse.new')}</option><option value="priceAsc">{t('browse.low')}</option><option value="priceDesc">{t('browse.high')}</option>
          </select>
          <input className="input" type="number" min="0" placeholder={t('browse.min')} value={f.minPrice} onChange={set('minPrice')} />
          <input className="input" type="number" min="0" placeholder={t('browse.max')} value={f.maxPrice} onChange={set('maxPrice')} />
        </>}
        <button className="btn-outline !min-h-[56px]" onClick={() => { setF(EMPTY); setPage(1); }}><X size={20} />{t('browse.clear')}</button>
      </div>
      {list === null ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <Skeleton key={i} className="h-72" />)}</div>
        : list.length === 0 ? <p className="py-16 text-center text-mist">{t('browse.none')}</p>
        : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tab === 'crafts' ? list.map(p => <ProductCard key={p._id} p={p} />) : list.map(a => (
              <Link key={a._id} to={`/artisan/${a._id}`} className="card-gold flex flex-col items-center p-6 text-center transition hover:-translate-y-2 hover:shadow-glowlg">
                {a.photo?.url ? <img src={a.photo.url} alt={a.name} className="mb-3 h-28 w-28 rounded-full border-2 border-gold object-cover" /> : <UserCircle size={112} className="mb-3 text-gold" />}
                <h3 className="text-xl">{a.name}</h3><p className="text-gold">{a.craft}</p><p className="text-mist">{a.district}</p>
              </Link>))}
          </div>}
      {data?.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button className="btn-outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>{t('browse.prev')}</button>
          <span className="text-mist">{page} / {data.pages}</span>
          <button className="btn-outline" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>{t('browse.next')}</button>
        </div>)}
    </Page>
  );
}
