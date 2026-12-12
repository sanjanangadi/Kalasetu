import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Send } from 'lucide-react';
import Page from '../components/Page';
import CodeStep from '../components/CodeStep';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Hidden page: /admin-login is not linked anywhere. Needs email + PIN + emailed code.
export default function AdminLogin() {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const { setUser } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const send = async () => {
    setBusy(true);
    try { await api.post('/auth/admin/request-otp', { email: email.trim().toLowerCase(), pin }); setStep(2); return true; }
    catch (x) { toast(errMsg(x, t('common.error')), 'err'); return false; }
    finally { setBusy(false); }
  };
  const verify = async code => {
    setBusy(true);
    try {
      const { data } = await api.post('/auth/admin/verify-otp', { email: email.trim().toLowerCase(), pin, code });
      setUser(data.user); nav('/admin', { replace: true });
    } catch (x) { toast(errMsg(x, t('common.error')), 'err'); }
    finally { setBusy(false); }
  };
  return (
    <Page className="py-12">
      <div className="card-gold mx-auto max-w-md p-7 sm:p-10">
        <h1 className="mb-6 text-center text-4xl text-gold glow-text">{t('admin.title')}</h1>
        {step === 1 ? (
          <div className="space-y-5">
            <label className="block"><span className="mb-1 flex items-center gap-2 font-bold"><Mail size={20} className="text-gold" />{t('admin.email')}</span>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
            <label className="block"><span className="mb-1 flex items-center gap-2 font-bold"><Lock size={20} className="text-gold" />{t('admin.pin')}</span>
              <input className="input" type="password" value={pin} onChange={e => setPin(e.target.value)} autoComplete="off" /></label>
            <button className="btn-gold w-full" disabled={busy || !email || pin.length < 4} onClick={send}><Send size={22} />{t('admin.sendCode')}</button>
          </div>
        ) : <CodeStep email={email} busy={busy} onVerify={verify} onResend={send} onChange={() => setStep(1)} />}
      </div>
    </Page>
  );
}
