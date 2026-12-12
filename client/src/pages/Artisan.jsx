import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserCircle, MapPin, Award } from 'lucide-react';
import Page from '../components/Page';
import ProductCard from '../components/ProductCard';
import LocationMap from '../components/LocationMap';
import { Skeleton } from '../components/Skeleton';
import api from '../api';
import NotFound from './NotFound';

export default function Artisan() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [d, setD] = useState(undefined);
  useEffect(() => { api.get(`/artisans/${id}`).then(r => setD(r.data)).catch(() => setD(null)); }, [id]);
  if (d === null) return <NotFound />;
  if (d === undefined) return <Page className="py-10"><Skeleton className="h-96" /></Page>;
  const a = d.profile;
  const place = [a.village, a.town, a.district].filter(Boolean).join(', ');
  return (
    <Page className="py-10">
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <div className="text-center">
          {a.photo?.url ? <img src={a.photo.url} alt={a.name} className="mx-auto h-56 w-56 rounded-full border-2 border-gold object-cover shadow-glowlg" /> : <UserCircle size={220} className="mx-auto text-gold" />}
        </div>
        <div className="space-y-3">
          <h1 className="text-5xl text-gold glow-text">{a.name}</h1>
          <p className="text-2xl">{a.craft}</p>
          <p className="flex items-center gap-2 text-mist"><Award size={20} className="text-gold" />{t('artisan.years', { n: a.experienceYears })}</p>
          {place && <p className="flex items-center gap-2 text-mist"><MapPin size={20} className="text-gold" />{place}</p>}
          {a.story && <><h2 className="pt-3 text-2xl text-gold">{t('artisan.story')}</h2><p className="whitespace-pre-line text-mist">{a.story}</p></>}
        </div>
      </div>
      {a.location?.lat != null && <section className="mt-10"><h2 className="mb-3 text-2xl text-gold">{t('artisan.where')}</h2><LocationMap lat={a.location.lat} lng={a.location.lng} /></section>}
      <section className="mt-12"><h2 className="mb-5 text-2xl text-gold">{t('artisan.crafts')}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{d.products.map(p => <ProductCard key={p._id} p={{ ...p, profile: a }} />)}</div></section>
    </Page>
  );
}
