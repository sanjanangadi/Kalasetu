import { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShoppingBag, Hammer, Mail, User, Send } from 'lucide-react';
import Page from '../components/Page';
import CodeStep from '../components/CodeStep';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'artisan' ? 'artisan' : 'customer');
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const { setUser } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();

  const send = async () => {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@gmail\.com$/.test(e)) { toast(t('auth.badGmail'), 'err'); return false; }
    setBusy(true);
    try { await api.post('/auth/request-otp', { email: e, role }); setEmail(e); setStep(2); return true; }
    catch (x) { toast(errMsg(x, t('common.error')), 'err'); return false; }
    finally { setBusy(false); }
  };
  const verify = async code => {
    setBusy(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email, role, code, name: name.trim() });
      setUser(data.user); toast(t('auth.welcome'));
      nav(data.user.role === 'artisan' ? '/dashboard' : (loc.state?.from || '/browse'), { replace: true });
    } catch (x) { toast(errMsg(x, t('common.error')), 'err'); }
    finally { setBusy(false); }
  };
  const Role = ({ id, Icon, label, desc }) => (
    <button onClick={() => setRole(id)} aria-pressed={role === id}
      className={`flex flex-1 flex-col items-center gap-2 rounded-3xl border p-5 text-center transition ${role === id ? 'border-gold bg-gold/15 shadow-glow' : 'border-gold/30 hover:border-gold'}`}>
      <Icon size={40} className="text-gold" /><b className="font-display text-2xl">{label}</b><span className="text-base text-mist">{desc}</span>
    </button>
  );
  return (
    <Page className="py-12">
      <div className="card-gold mx-auto max-w-xl p-7 sm:p-10">
        <h1 className="mb-6 text-center text-4xl text-gold glow-text">{t('auth.title')}</h1>
        {step === 1 ? (
          <div className="space-y-5">
            <div className="flex gap-4">
              <Role id="customer" Icon={ShoppingBag} label={t('auth.customer')} desc={t('auth.customerDesc')} />
              <Role id="artisan" Icon={Hammer} label={t('auth.artisan')} desc={t('auth.artisanDesc')} />
            </div>
            {role === 'artisan' && <p className="rounded-2xl border border-gold/30 bg-royal/60 p-4 text-base text-mist">{t('auth.pendingNote')}</p>}
            <label className="block"><span className="mb-1 flex items-center gap-2 font-bold"><User size={20} className="text-gold" />{t('auth.name')}</span>
              <input className="input" value={name} maxLength={80} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
            <label className="block"><span className="mb-1 flex items-center gap-2 font-bold"><Mail size={20} className="text-gold" />{t('auth.email')}</span>
              <input className="input" type="email" inputMode="email" placeholder="name@gmail.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"
                onKeyDown={e => e.key === 'Enter' && send()} /></label>
            <button className="btn-gold w-full" disabled={busy} onClick={send}><Send size={22} />{t('auth.sendCode')}</button>
          </div>
        ) : <CodeStep email={email} busy={busy} onVerify={verify} onResend={send} onChange={() => setStep(1)} />}
      </div>
    </Page>
  );
}
