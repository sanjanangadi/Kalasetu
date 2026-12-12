import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, UserCog, Package, Inbox, Plus, Pencil, Trash2, LocateFixed, Save, Clock, CheckCircle2, XCircle } from 'lucide-react';
import Page from '../components/Page';
import Counter from '../components/Counter';
import LocationMap from '../components/LocationMap';
import { StatusBadge, Field, Tabs } from '../components/ui';
import { CATS } from './Browse';
import { money } from '../components/ProductCard';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';

function Overview({ stats, status, reason }) {
  const { t } = useTranslation();
  const Icon = status === 'approved' ? CheckCircle2 : status === 'rejected' ? XCircle : Clock;
  return (
    <div className="space-y-8">
      <div className="card-gold flex flex-wrap items-center gap-4 p-6"><Icon size={40} className="text-gold" /><StatusBadge status={status} />
        {status === 'pending' && <p className="text-mist">{t('dash.pendingNote')}</p>}
        {status === 'rejected' && <p className="text-mist">{t('dash.reason')} {reason}</p>}</div>
      {stats && <div className="grid grid-cols-3 gap-4 text-center">
        {[['approved', 'statLive'], ['pending', 'statWaiting'], ['inquiries', 'statInq']].map(([k, l]) => (
          <div key={k} className="card-gold p-6"><b className="block font-display text-5xl text-gold glow-text"><Counter to={stats[k]} /></b><span className="text-mist">{t(`dash.${l}`)}</span></div>))}
      </div>}
    </div>
  );
}

function ProfileForm({ profile, onSaved }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [f, setF] = useState({ name: '', craft: '', experienceYears: 0, story: '', village: '', town: '', district: '', whatsapp: '', lat: '', lng: '', ...profile, ...(profile.location || {}) });
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  const pick = (lat, lng) => setF(s => ({ ...s, lat: lat.toFixed(5), lng: lng.toFixed(5) }));
  const geo = () => navigator.geolocation?.getCurrentPosition(p => pick(p.coords.latitude, p.coords.longitude), () => toast(t('common.error'), 'err'));
  const save = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      ['name', 'craft', 'experienceYears', 'story', 'village', 'town', 'district', 'whatsapp', 'lat', 'lng'].forEach(k => fd.append(k, f[k] ?? ''));
      if (photo) fd.append('photo', photo);
      const r = await api.put('/artisans/me/profile', fd);
      onSaved(r.data.profile); toast(t('dash.saved'));
    } catch (e) { toast(errMsg(e, t('common.error')), 'err'); } finally { setBusy(false); }
  };
  return (
    <div className="card-gold grid gap-5 p-6 md:grid-cols-2">
      <Field label={t('auth.name')}><input className="input" value={f.name} onChange={set('name')} maxLength={80} /></Field>
      <Field label={t('dash.craft')}><input className="input" value={f.craft} onChange={set('craft')} maxLength={80} /></Field>
      <Field label={t('dash.years')}><input className="input" type="number" min="0" max="80" value={f.experienceYears} onChange={set('experienceYears')} /></Field>
      <Field label={t('dash.whatsapp')}><input className="input" inputMode="tel" value={f.whatsapp || ''} onChange={set('whatsapp')} /></Field>
      <Field label={t('dash.village')}><input className="input" value={f.village} onChange={set('village')} /></Field>
      <Field label={t('dash.town')}><input className="input" value={f.town} onChange={set('town')} /></Field>
      <Field label={t('dash.district')}><input className="input" value={f.district} onChange={set('district')} /></Field>
      <Field label={t('dash.photo')}><input className="input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setPhoto(e.target.files[0])} /></Field>
      <div className="md:col-span-2"><Field label={t('dash.story')}><textarea className="input min-h-[140px]" maxLength={1500} value={f.story} onChange={set('story')} /></Field></div>
      <div className="space-y-3 md:col-span-2">
        <button className="btn-outline" onClick={geo}><LocateFixed size={22} />{t('dash.useLocation')}</button>
        <p className="text-mist">{t('dash.mapHint')}</p>
        <LocationMap lat={f.lat === '' ? null : Number(f.lat)} lng={f.lng === '' ? null : Number(f.lng)} onPick={pick} />
      </div>
      <button className="btn-gold md:col-span-2" disabled={busy} onClick={save}><Save size={22} />{t('dash.save')}</button>
    </div>
  );
}

function ProductForm({ initial, onDone, onCancel }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [f, setF] = useState({ title: '', description: '', category: 'Pottery', price: '', priceMax: '', ...initial });
  const [files, setFiles] = useState([]);
  const [remove, setRemove] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  const keep = (initial?.images || []).filter(i => !remove.includes(i.publicId));
  const submit = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      ['title', 'description', 'category', 'price', 'priceMax'].forEach(k => fd.append(k, f[k] ?? ''));
      remove.forEach(r => fd.append('removeImages', r));
      files.forEach(x => fd.append('images', x));
      if (initial?._id) await api.put(`/products/${initial._id}`, fd); else await api.post('/products', fd);
      onDone();
    } catch (e) { toast(errMsg(e, t('common.error')), 'err'); } finally { setBusy(false); }
  };
  return (
    <div className="card-gold grid gap-5 p-6 md:grid-cols-2">
      <Field label={t('dash.pTitle')}><input className="input" maxLength={120} value={f.title} onChange={set('title')} /></Field>
      <Field label={t('dash.pCategory')}><select className="input" value={f.category} onChange={set('category')}>{CATS.map(c => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}</select></Field>
      <Field label={t('dash.pPrice')}><input className="input" type="number" min="0" value={f.price} onChange={set('price')} /></Field>
      <Field label={t('dash.pPriceMax')}><input className="input" type="number" min="0" value={f.priceMax || ''} onChange={set('priceMax')} /></Field>
      <div className="md:col-span-2"><Field label={t('dash.pDesc')}><textarea className="input min-h-[120px]" maxLength={2000} value={f.description} onChange={set('description')} /></Field></div>
      {initial?.images?.length > 0 && <div className="md:col-span-2"><p className="mb-2 text-mist">{t('dash.keepPhotos')}</p><div className="flex flex-wrap gap-3">
        {initial.images.map(im => <button key={im.publicId} onClick={() => setRemove(r => r.includes(im.publicId) ? r.filter(x => x !== im.publicId) : [...r, im.publicId])}
          className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${remove.includes(im.publicId) ? 'border-red-400 opacity-30' : 'border-gold'}`}><img src={im.url} alt="" className="h-full w-full object-cover" /></button>)}</div></div>}
      <div className="md:col-span-2"><Field label={`${t('dash.pPhotos')} (${keep.length}/5)`}>
        <input className="input" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => setFiles([...e.target.files].slice(0, 5 - keep.length))} /></Field></div>
      <p className="text-mist md:col-span-2">{t('dash.reviewNote')}</p>
      <button className="btn-gold" disabled={busy || !f.title || f.price === ''} onClick={submit}><Save size={22} />{t('dash.submit')}</button>
      <button className="btn-outline" onClick={onCancel}>{t('dash.cancel')}</button>
    </div>
  );
}

function Products({ approved }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const load = () => api.get('/products/mine').then(r => setItems(r.data.products)).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const remove = async id => { try { await api.delete(`/products/${id}`); setDel(null); load(); } catch (e) { toast(errMsg(e, t('common.error')), 'err'); } };
  if (editing) return <ProductForm initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onDone={() => { setEditing(null); load(); }} />;
  return (
    <div className="space-y-4">
      {approved ? <button className="btn-gold" onClick={() => setEditing('new')}><Plus size={24} />{t('dash.add')}</button> : <p className="card-gold p-4 text-mist">{t('dash.pendingNote')}</p>}
      {items?.length === 0 && <p className="text-mist">{t('dash.noProducts')}</p>}
      {items?.map(p => (
        <div key={p._id} className="card-gold flex flex-wrap items-center gap-4 p-4">
          <div className="h-20 w-20 overflow-hidden rounded-xl bg-violet/40">{p.images[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}</div>
          <div className="min-w-[180px] flex-1"><b className="text-xl">{p.title}</b><p className="text-gold">{money(p)}</p><StatusBadge status={p.status} />{p.status === 'rejected' && <p className="text-sm text-mist">{t('dash.reason')} {p.rejectionReason}</p>}</div>
          {approved && <button className="btn-outline !px-4" onClick={() => setEditing(p)}><Pencil size={20} />{t('dash.edit')}</button>}
          {del === p._id ? <><button className="btn-gold !px-4" onClick={() => remove(p._id)}>{t('dash.yes')}</button><button className="btn-outline !px-4" onClick={() => setDel(null)}>{t('dash.cancel')}</button></>
            : <button className="btn-outline !px-4" aria-label={t('dash.delete')} onClick={() => setDel(p._id)}><Trash2 size={20} />{t('dash.delete')}</button>}
        </div>))}
    </div>
  );
}

function Inquiries() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  useEffect(() => { api.get('/inquiries/received').then(r => setItems(r.data.inquiries)).catch(() => setItems([])); }, []);
  if (items?.length === 0) return <p className="text-mist">{t('dash.noInquiries')}</p>;
  return <div className="space-y-4">{items?.map(i => (
    <div key={i._id} className="card-gold p-5">
      <p className="text-gold">{i.product?.title}</p>
      <p className="my-2 whitespace-pre-line">{i.message}</p>
      <p className="text-mist">{i.name} · <a className="underline" href={`mailto:${i.email}`}>{i.email}</a> · {new Date(i.createdAt).toLocaleDateString()}</p>
    </div>))}</div>;
}

export default function Dashboard() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [me, setMe] = useState(null);
  useEffect(() => {
    api.get('/artisans/me/stats').then(r => setStats(r.data.stats)).catch(() => {});
    api.get('/artisans/me/profile').then(r => setMe(r.data)).catch(() => {});
  }, [tab]);
  return (
    <Page className="py-10">
      <h1 className="mb-6 text-5xl text-gold glow-text">{t('dash.title')}</h1>
      <Tabs value={tab} onChange={setTab} tabs={[['overview', LayoutDashboard, t('dash.overview')], ['profile', UserCog, t('dash.profile')], ['products', Package, t('dash.products')], ['inquiries', Inbox, t('dash.inquiries')]]} />
      {me && tab === 'overview' && <Overview stats={stats} status={me.status} reason={me.rejectionReason} />}
      {me && tab === 'profile' && <ProfileForm profile={me.profile} onSaved={p => setMe(m => ({ ...m, profile: p }))} />}
      {me && tab === 'products' && <Products approved={me.status === 'approved'} />}
      {tab === 'inquiries' && <Inquiries />}
    </Page>
  );
}
