import { useTranslation } from 'react-i18next';
export default function Footer() {
  const { t } = useTranslation();
  return <footer className="mt-20 border-t border-gold/30 py-10 text-center text-mist">{t('common.footer')}</footer>;
}
