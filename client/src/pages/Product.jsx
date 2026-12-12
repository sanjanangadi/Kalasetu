import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, MessageCircle, Mail, Send, UserCircle } from 'lucide-react';
import Page from '../components/Page';
import { Skeleton } from '../components/Skeleton';
import { money } from '../components/ProductCard';
import LocationMap from '../components/LocationMap';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import NotFound from './NotFound';

export default function Product() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const toast = useToast();
  const [p, setP] = useState(undefined);
  const [i, setI] = useState(0);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const customer = user?.role === 'customer';
  useEffect(() => { api.get(`/products/${id}`).then(r => setP(r.data.product)).catch(() => setP(null)); }, [id]);
  useEffect(() => {
    if (customer) api.get('/products/favourites/mine').then(r => setSaved(r.data.products.some(x => x._id === id))).catch(() => {});
  }, [customer, id]);
  if (p === null) return <NotFound />;
  if (p === undefined) return <Page className="py-10"><Skeleton className="h-96" /></Page>;
  const a = p.profile || {};
  const wa = a.whatsapp && `https://wa.me/${a.whatsapp}?text=${encodeURIComponent(t('product.waMsg', { name: a.name, title: p.title }))}`;
  const toggle = async () => { try { const r = await api.post(`/products/${id}/favourite`); setSaved(r.data.saved); } catch (e) { toast(errMsg(e, t('common.error')), 'err'); } };
  const send = async () => {
    setBusy(true);
    try { const r = await api.post('/inquiries', { productId: id, message: msg }); setMsg(''); toast(r.data.emailed ? t('product.sent') : t('product.notEmailed')); }
    catch (e) { toast(errMsg(e, t('common.error')), 'err'); } finally { setBusy(false); }
  };
  return (
    <Page className="grid gap-10 py-10 lg:grid-cols-2">
      <div>
        <div className="card-gold flex h-96 items-center justify-center overflow-hidden">
          {p.images[i] ? <img src={p.images[i].url} alt={p.title} className="h-full w-full object-cover" /> : <UserCircle size={80} className="text-gold" />}
        </div>
        <div className="mt-3 flex gap-3">{p.images.map((im, k) => (
          <button key={k} onClick={() => setI(k)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${k === i ? 'border-gold shadow-glow' : 'border-gold/30'}`}><img src={im.url} alt="" className="h-full w-full object-cover" /></button>))}</div>
      </div>
      <div className="space-y-5">
        <h1 className="text-4xl text-ivory glow-text">{p.title}</h1>
        <p className="text-3xl font-extrabold text-gold">{money(p)}</p>
        <p className="whitespace-pre-line text-mist">{p.description}</p>
        <Link to={`/artisan/${a._id}`} className="card-gold flex items-center gap-4 p-4 hover:shadow-glowlg">
          {a.photo?.url ? <img src={a.photo.url} alt="" className="h-16 w-16 rounded-full border border-gold object-cover" /> : <UserCircle size={64} className="text-gold" />}
          <div><b className="text-xl">{a.name}</b><p className="text-mist">{a.craft}{a.district ? `, ${a.district}` : ''}</p><p className="text-gold underline">{t('product.view')}</p></div>
        </Link>
        {customer && <button className="btn-outline" onClick={toggle}><Heart size={22} fill={saved ? '#D4AF37' : 'none'} />{t(saved ? 'product.unsave' : 'product.save')}</button>}
        <div className="card-gold space-y-4 p-6">
          <h2 className="text-2xl text-gold">{t('product.contact')}</h2>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-gold w-full"><MessageCircle size={24} />{t('product.whatsapp')}</a>}
          {customer ? <>
            <textarea className="input min-h-[120px]" maxLength={1000} placeholder={t('product.message')} value={msg} onChange={e => setMsg(e.target.value)} />
            <button className="btn-outline w-full" disabled={busy || msg.trim().length < 3} onClick={send}><Send size={22} />{t('product.send')}</button>
          </> : <Link to="/login" state={{ from: `/product/${id}` }} className="btn-outline w-full"><Mail size={22} />{t('product.loginFirst')}</Link>}
        </div>
        {a.location?.lat != null && <LocationMap lat={a.location.lat} lng={a.location.lng} height={240} />}
      </div>
    </Page>
  );
}
