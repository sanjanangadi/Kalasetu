import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ShoppingBag, Hammer, UserPlus, BadgeCheck, MessageCircle, Mail, ArrowRight } from 'lucide-react';
import Page, { Reveal } from '../components/Page';
import Counter from '../components/Counter';
import ProductCard from '../components/ProductCard';
import { Skeleton } from '../components/Skeleton';
import api from '../api';

function Mandala() {
  const ring = (n, r, len, w, fill, cls) => (
    <g className={`origin-center ${cls}`} style={{ transformOrigin: '200px 200px' }}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} transform={`rotate(${(i * 360) / n} 200 200)`} fill={fill} stroke="#D4AF37" strokeWidth="1.5"
          d={`M200 ${200 - r}q${w} -${len / 2} 0 -${len}q-${w} ${len / 2} 0 ${len}z`} />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-md drop-shadow-[0_0_28px_rgba(212,175,55,.4)]" aria-hidden="true">
      <circle cx="200" cy="200" r="190" fill="rgba(212,175,55,.07)" stroke="#D4AF37" strokeWidth="1.5" />
      {ring(24, 172, 26, 9, '#D4AF37', 'animate-spin-slow')}
      {ring(16, 130, 56, 26, '#4B1B8C', 'animate-spin-rev')}
      {ring(12, 92, 50, 22, '#7B3FC4', 'animate-spin-slow')}
      {ring(8, 56, 40, 16, '#D4AF37', 'animate-spin-rev')}
      <circle cx="200" cy="200" r="26" fill="#D4AF37" /><circle cx="200" cy="200" r="11" fill="#1E0538" />
    </svg>
  );
}

export default function Landing() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get('/products', { params: { sort: 'new' } }).then(r => setItems(r.data.products.slice(0, 4))).catch(() => setItems([]));
  }, []);
  const steps = [[UserPlus, 's1'], [BadgeCheck, 's2'], [MessageCircle, 's3']];
  return (
    <Page className="pb-4">
      <section className="grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
        <div>
          <h1 className="text-5xl leading-tight text-ivory glow-text md:text-6xl">
            {t('hero.title').split(' ').map((w, i) => (
              <motion.span key={i} className="mr-3 inline-block" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .09, duration: .7 }}>{w}</motion.span>
            ))}
          </h1>
          <p className="my-6 max-w-md text-xl text-mist">{t('hero.sub')}</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/browse" className="btn-gold"><ShoppingBag size={24} />{t('hero.browse')}</Link>
            <Link to="/login?role=artisan" className="btn-outline"><Hammer size={24} />{t('hero.artisan')}</Link>
          </div>
        </div>
        <div className="relative">
          <Mandala />
          <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }} className="absolute left-0 top-4 rounded-full border border-gold bg-plum px-4 py-1 font-bold text-gold shadow-glow">{t('hero.b1')}</motion.span>
          <motion.span animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 4.5 }} className="absolute bottom-4 right-0 rounded-full border border-gold bg-plum px-4 py-1 font-bold text-gold shadow-glow">{t('hero.b2')}</motion.span>
        </div>
      </section>

      <section className="py-14" id="how">
        <Reveal><h2 className="text-4xl text-gold glow-text">{t('how.title')}</h2><p className="mb-10 mt-2 text-mist">{t('how.sub')}</p></Reveal>
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map(([Icon, k], i) => (
            <Reveal key={k} delay={i * .12}>
              <div className="card-gold relative h-full p-7 pt-10">
                <span className="absolute -top-5 left-6 grid h-11 w-11 place-items-center rounded-full bg-gold font-display text-2xl text-royal shadow-glow">{i + 1}</span>
                <Icon size={52} className="mb-3 text-gold" /><h3 className="mb-2 text-2xl">{t(`how.${k}t`)}</h3><p className="text-mist">{t(`how.${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="my-10 grid grid-cols-3 gap-4 rounded-3xl border-y border-gold/50 bg-black/25 py-10 text-center">
          {[[3, '', 'languages'], [100, '%', 'percent'], [0, '', 'middlemen']].map(([n, s, k]) => (
            <div key={k}><b className="block font-display text-5xl text-gold glow-text md:text-6xl"><Counter to={n} suffix={s} /></b><span className="text-mist">{t(`stats.${k}`)}</span></div>
          ))}
        </section>
      </Reveal>

      <section className="py-14">
        <Reveal><h2 className="text-4xl text-gold glow-text">{t('featured.title')}</h2><p className="mb-8 mt-2 text-mist">{t('featured.sub')}</p></Reveal>
        {items === null ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-72" />)}</div>
          : items.length === 0 ? <p className="text-mist">{t('featured.empty')}</p>
          : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map((p, i) => <Reveal key={p._id} delay={i * .08}><ProductCard p={p} /></Reveal>)}</div>}
        <Link to="/browse" className="btn-outline mt-8">{t('featured.all')}<ArrowRight size={22} /></Link>
      </section>

      <section className="py-14">
        <Reveal><h2 className="text-4xl text-gold glow-text">{t('stories.title')}</h2><p className="mb-8 mt-2 text-mist">{t('stories.sub')}</p></Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map(n => (
            <Reveal key={n} delay={n * .1}>
              <figure className="card-gold h-full border-l-4 !border-l-gold p-7">
                <blockquote className="mb-4 text-xl">“{t(`stories.q${n}`)}”</blockquote>
                <figcaption className="font-extrabold text-gold">{t(`stories.w${n}`)}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="card-gold my-10 bg-gradient-to-b from-violet/70 to-plum p-10 text-center shadow-glowlg">
          <h2 className="mb-3 text-4xl text-ivory glow-text">{t('cta.title')}</h2>
          <p className="mx-auto mb-7 max-w-md text-mist">{t('cta.sub')}</p>
          <Link to="/login" className="btn-gold"><Mail size={24} />{t('cta.btn')}</Link>
        </section>
      </Reveal>
    </Page>
  );
}
