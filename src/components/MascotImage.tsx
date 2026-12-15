import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { loadCleanMascot } from '../utils/mascotLoader';

interface MascotImageProps {
  className?: string;
  alt?: string;
}

export function MascotImage({
  className = 'w-40 h-auto',
  alt = 'قط رائد الفضاء البنفسجي — تميمة Joy Craft',
}: MascotImageProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadCleanMascot()
      .then((res) => {
        if (active) setSrc(res.dataUrl);
      })
      .catch(() => {
        // Fallback silently if asset fails
      });
    return () => {
      active = false;
    };
  }, []);

  if (!src) {
    return <div className={`${className} aspect-square`} aria-hidden="true" />;
  }

  return (
    <motion.div
      animate={{ y: [0, -8, 0], rotate: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      className="relative inline-flex items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(167,139,250,0.65) 0%, rgba(251,191,36,0.2) 55%, transparent 72%)',
        }}
      />
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`relative z-10 select-none pointer-events-none drop-shadow-[0_12px_24px_rgba(109,40,217,0.45)] ${className}`}
      />
    </motion.div>
  );
}
