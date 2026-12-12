import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import kn from './kn.json';
import hi from './hi.json';

let saved = 'en';
try { saved = localStorage.getItem('ks-lang') || 'en'; } catch {}
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, kn: { translation: kn }, hi: { translation: hi } },
  lng: ['en', 'kn', 'hi'].includes(saved) ? saved : 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});
i18n.on('languageChanged', l => {
  document.documentElement.lang = l;
  try { localStorage.setItem('ks-lang', l); } catch {}
});
document.documentElement.lang = i18n.language;
export default i18n;
