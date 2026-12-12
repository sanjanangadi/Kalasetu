import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Package, UserCheck, Check, X, Ban } from 'lucide-react';
import Page from '../components/Page';
import Counter from '../components/Counter';
import { StatusBadge, Tabs } from '../components/ui';
import { money } from '../components/ProductCard';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';

function Decision({ onDecide }) {
  const { t } = useTranslation();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  return rejecting ? (
    <div className="flex w-full flex-wrap gap-3">
      <input className="input flex-1" placeholder={t('adm.reason')} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} />
      <button className="btn-gold !px-5" onClick={() => onDecide('reject', reason)}><X size={20} />{t('adm.confirm')}</button>
      <button className="btn-outline !px-5" onClick={() => setRejecting(false)}>{t('dash.cancel')}</button>
    </div>
  ) : (
    <div className="flex gap-3">
      <button className="btn-gold !px-5" onClick={() => onDecide('approve')}><Check size={20} />{t('adm.approve')}</button>
      <button className="btn-outline !px-5" onClick={() => setRejecting(true)}><X size={20} />{t('adm.reject')}</button>
    </div>
  );
}

export default function Admin() {
  const { t } = useTranslation();
  const toast = useToast();
  const [tab, setTab] = useState('artisans');
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('pending');
  const [role, setRole] = useState('customer');
  const [rows, setRows] = useState(null);
  const loadStats = () => api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {});
  const load = useCallback(() => {
    setRows(null);
    const url = tab === 'artisans' ? `/admin/artisans?status=${status}` : tab === 'products' ? `/admin/products?status=${status}` : `/admin/users?role=${role}`;
    api.get(url).then(r => setRows(r.data.artisans || r.data.products || r.data.users)).catch(() => setRows([]));
  }, [tab, status, role]);
  useEffect(() => { loadStats(); }, []);
  useEffect(() => { load(); }, [load]);
  const act = async (fn, okMsg = t('adm.done')) => { try { await fn(); toast(okMsg); load(); loadStats(); } catch (e) { toast(errMsg(e, t('common.error')), 'err'); } };
  const decideA = (id) => (action, reason) => act(() => api.patch(`/admin/artisans/${id}`, { action, reason }));
  const decideP = (id) => (action, reason) => act(() => api.patch(`/admin/products/${id}`, { action, reason }));
  const block = (u, blocked) => act(() => api.patch(`/admin/users/${u._id}/block`, { blocked }));
  return (
    <Page className="py-10">
      <h1 className="mb-6 text-5xl text-gold glow-text">{t('adm.title')}</h1>
      {stats && <div className="mb-8 grid grid-cols-2 gap-4 text-center lg:grid-cols-4">
        {[['artisans', 'artisans'], ['customers', 'customers'], ['pendingApprovals', 'waiting'], ['products', 'products']].map(([k, l]) => (
          <div key={k} className="card-gold p-5"><b className="block font-display text-4xl text-gold"><Counter to={stats[k]} /></b><span className="text-mist">{t(`adm.${l}`)}</span></div>))}
      </div>}
      <Tabs value={tab} onChange={setTab} tabs={[['artisans', UserCheck, t('adm.tabArtisans')], ['products', Package, t('adm.tabProducts')], ['users', Users, t('adm.tabUsers')]]} />
      {tab !== 'users' ? (
        <select className="input mb-6 max-w-xs" value={status} onChange={e => setStatus(e.target.value)}>
          {(tab === 'artisans' ? ['pending', 'approved', 'rejected', 'blocked'] : ['pending', 'approved', 'rejected']).map(s => <option key={s} value={s}>{t(s === 'blocked' ? 'adm.blocked' : `dash.${s}`)}</option>)}
        </select>
      ) : (
        <select className="input mb-6 max-w-xs" value={role} onChange={e => setRole(e.target.value)}>
          <option value="customer">{t('adm.customers')}</option><option value="artisan">{t('adm.artisans')}</option>
        </select>
      )}
      {rows?.length === 0 && <p className="text-mist">{t('adm.empty')}</p>}
      <div className="space-y-4">
        {tab === 'artisans' && rows?.map(({ user, profile }) => (
          <div key={user._id} className="card-gold flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-[220px] flex-1"><b className="text-xl">{profile?.name || user.name}</b> <StatusBadge status={user.status} />
              <p className="text-mist">{user.email}</p><p className="text-gold">{profile?.craft} {profile?.district && `· ${profile.district}`}</p>
              {profile?.story && <p className="mt-1 line-clamp-2 text-mist">{profile.story}</p>}</div>
            <Decision onDecide={decideA(user._id)} />
          </div>))}
        {tab === 'products' && rows?.map(p => (
          <div key={p._id} className="card-gold flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex min-w-[220px] flex-1 items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-violet/40">{p.images[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}</div>
              <div><b className="text-xl">{p.title}</b> <StatusBadge status={p.status} /><p className="text-gold">{money(p)} · {t(`cat.${p.category}`, p.category)}</p>
                <p className="text-mist">{p.profile?.name} · {p.artisan?.email}</p></div></div>
            <Decision onDecide={decideP(p._id)} />
          </div>))}
        {tab === 'users' && rows?.map(u => (
          <div key={u._id} className="card-gold flex flex-wrap items-center justify-between gap-4 p-5">
            <div><b className="text-xl">{u.name || '—'}</b> <StatusBadge status={u.status} /><p className="text-mist">{u.email}</p></div>
            {u.status === 'blocked' ? <button className="btn-outline !px-5" onClick={() => block(u, false)}>{t('adm.unblock')}</button>
              : <button className="btn-outline !px-5" onClick={() => block(u, true)}><Ban size={20} />{t('adm.block')}</button>}
          </div>))}
      </div>
    </Page>
  );
}
