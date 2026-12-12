import { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const Ctx = createContext(null);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((text, type = 'ok') => {
    const id = Date.now() + Math.random();
    setItems(s => [...s, { id, text, type }]);
    setTimeout(() => setItems(s => s.filter(i => i.id !== id)), 3500);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map(i => (
            <motion.div key={i.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, scale: .9 }}
              className={`flex items-center gap-3 rounded-2xl border px-5 py-3 font-bold shadow-glow ${i.type === 'ok' ? 'border-gold bg-gold text-royal' : 'border-red-300 bg-red-950 text-red-100'}`}>
              {i.type === 'ok' ? <CheckCircle2 size={22} /> : <AlertTriangle size={22} />}{i.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
