import { useEffect, useRef, useState } from 'react';
import { useInView, animate } from 'framer-motion';
export default function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const c = animate(0, to, { duration: 1.6, onUpdate: v => setN(Math.round(v)) });
    return () => c.stop();
  }, [seen, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}
