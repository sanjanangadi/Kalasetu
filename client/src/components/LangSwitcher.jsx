import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
const L = [['en', 'English'], ['kn', 'ಕನ್ನಡ'], ['hi', 'हिन्दी']];
export default function LangSwitcher() {
  const { i18n } = useTranslation();
  return (
    <div className="flex items-center gap-1 rounded-full border border-gold p-1 shadow-glow" role="group" aria-label="Language">
      <Languages size={20} className="ml-2 hidden text-gold sm:block" />
      {L.map(([c, n]) => (
        <button key={c} onClick={() => i18n.changeLanguage(c)} aria-pressed={i18n.language === c}
          className={`min-h-[44px] rounded-full px-4 text-base font-extrabold transition ${i18n.language === c ? 'bg-gold text-royal' : 'text-gold hover:bg-gold/10'}`}>{n}</button>
      ))}
    </div>
  );
}
