import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, RefreshCw, Pencil } from 'lucide-react';

// Second step of every login: type the 6-digit code from the email.
export default function CodeStep({ email, busy, onVerify, onResend, onChange }) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(60);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  const resend = async () => { if (await onResend()) setWait(60); };
  return (
    <div className="space-y-5">
      <p className="text-mist">{t('auth.sent')} <b className="text-gold">{email}</b></p>
      <input className="input text-center font-display text-3xl tracking-[.5em]" inputMode="numeric" autoComplete="one-time-code"
        maxLength={6} placeholder="••••••" aria-label={t('auth.code')} value={code}
        onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      <button className="btn-gold w-full" disabled={busy || code.length !== 6} onClick={() => onVerify(code)}>
        <KeyRound size={24} />{t('auth.verify')}
      </button>
      <button className="btn-outline w-full" disabled={wait > 0 || busy} onClick={resend}>
        <RefreshCw size={22} />{wait > 0 ? t('auth.resendIn', { s: wait }) : t('auth.resend')}
      </button>
      <button className="mx-auto flex items-center gap-2 text-mist underline" onClick={onChange}><Pencil size={18} />{t('auth.change')}</button>
    </div>
  );
}
