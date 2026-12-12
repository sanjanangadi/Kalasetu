import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const money = p => `₹${Number(p.price).toLocaleString('en-IN')}${p.priceMax ? ` – ₹${Number(p.priceMax).toLocaleString('en-IN')}` : ''}`;
export default function ProductCard({ p }) {
  const { t } = useTranslation();
  const img = p.images?.[0]?.url;
  return (
    <motion.div whileHover={{ y: -8 }} className="card-gold overflow-hidden transition hover:shadow-glowlg">
      <Link to={`/product/${p._id}`} className="block">
        <div className="flex h-48 items-center justify-center bg-gradient-to-br from-violet/60 to-plum">
          {img ? <img src={img} alt={p.title} loading="lazy" className="h-full w-full object-cover" /> : <Sparkles size={54} className="text-gold" />}
        </div>
        <div className="p-5">
          <h3 className="text-xl text-ivory">{p.title}</h3>
          {p.profile?.name && <p className="text-base text-mist">{t('common.by')} {p.profile.name}{p.profile.district ? `, ${p.profile.district}` : ''}</p>}
          <p className="mt-2 text-lg font-extrabold text-gold">{money(p)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
