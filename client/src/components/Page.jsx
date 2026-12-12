import { motion } from 'framer-motion';
export default function Page({ children, className = '' }) {
  return (
    <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
      transition={{ duration: .45, ease: 'easeOut' }} className={`mx-auto max-w-6xl px-5 ${className}`}>{children}</motion.main>
  );
}
export const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: .7, delay }} className={className}>{children}</motion.div>
);
