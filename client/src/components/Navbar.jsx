import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn, LogOut, ShoppingBag, LayoutDashboard, ShieldCheck, Heart } from 'lucide-react';
import LangSwitcher from './LangSwitcher';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const home = user?.role === 'admin' ? '/admin' : user?.role === 'artisan' ? '/dashboard' : null;
  return (
    <header className="sticky top-0 z-40 border-b border-gold/30 bg-royal/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-3xl text-gold glow-text">🪔 KalaSetu</Link>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/browse" className="flex items-center gap-2 font-bold text-ivory hover:text-gold"><ShoppingBag size={22} />{t('nav.browse')}</Link>
          {user?.role === 'customer' && <Link to="/saved" className="flex items-center gap-2 font-bold text-ivory hover:text-gold"><Heart size={22} />{t('nav.saved')}</Link>}
          {home && <Link to={home} className="flex items-center gap-2 font-bold text-ivory hover:text-gold">
            {user.role === 'admin' ? <ShieldCheck size={22} /> : <LayoutDashboard size={22} />}{t(user.role === 'admin' ? 'nav.admin' : 'nav.dashboard')}</Link>}
          <LangSwitcher />
          {user
            ? <button className="btn-outline !min-h-[48px] !py-2" onClick={async () => { await logout(); nav('/'); }}><LogOut size={20} />{t('nav.logout')}</button>
            : <Link className="btn-gold !min-h-[48px] !py-2" to="/login"><LogIn size={20} />{t('nav.login')}</Link>}
        </div>
      </div>
    </header>
  );
}
