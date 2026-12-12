import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home } from 'lucide-react';
import Page from '../components/Page';
export default function NotFound() {
  const { t } = useTranslation();
  return (
    <Page className="py-24 text-center">
      <h1 className="text-7xl text-gold glow-text">404</h1>
      <p className="my-6 text-mist">{t('common.notFound')}</p>
      <Link to="/" className="btn-gold"><Home size={22} />{t('common.home')}</Link>
    </Page>
  );
}
