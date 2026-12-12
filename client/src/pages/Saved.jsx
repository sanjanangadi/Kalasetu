import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Page from '../components/Page';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '../components/Skeleton';
import api from '../api';

export default function Saved() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  useEffect(() => { api.get('/products/favourites/mine').then(r => setItems(r.data.products)).catch(() => setItems([])); }, []);
  return (
    <Page className="py-10">
      <h1 className="mb-8 text-5xl text-gold glow-text">{t('browse.savedTitle')}</h1>
      {items === null ? <Skeleton className="h-72" /> : items.length === 0 ? <p className="text-mist">{t('browse.noSaved')}</p>
        : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map(p => <ProductCard key={p._id} p={p} />)}</div>}
    </Page>
  );
}
