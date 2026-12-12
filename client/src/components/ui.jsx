import { useTranslation } from 'react-i18next';
const tone = { pending: 'border-amber-300 text-amber-200', approved: 'border-emerald-300 text-emerald-200', rejected: 'border-red-300 text-red-200', blocked: 'border-red-300 text-red-200' };
export function StatusBadge({ status }) {
  const { t } = useTranslation();
  return <span className={`inline-block rounded-full border px-3 py-0.5 text-sm font-bold ${tone[status] || ''}`}>{t(status === 'blocked' ? 'adm.blocked' : `dash.${status}`)}</span>;
}
export const Field = ({ icon: Icon, label, children }) => (
  <label className="block"><span className="mb-1 flex items-center gap-2 font-bold">{Icon && <Icon size={20} className="text-gold" />}{label}</span>{children}</label>
);
export const Tabs = ({ tabs, value, onChange }) => (
  <div className="mb-8 flex flex-wrap gap-3">
    {tabs.map(([id, Icon, label]) => (
      <button key={id} onClick={() => onChange(id)} aria-pressed={value === id}
        className={`flex min-h-[52px] items-center gap-2 rounded-full border px-5 font-extrabold transition ${value === id ? 'border-gold bg-gold text-royal shadow-glow' : 'border-gold/40 text-gold hover:bg-gold/10'}`}>
        <Icon size={22} />{label}</button>
    ))}
  </div>
);
