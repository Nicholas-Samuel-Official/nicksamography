import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Discreet photographic film-inspired scroll progress bar along the top edge.
 */
export const FilmScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-[#141414] pointer-events-none"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-[#EAE8E3]"
      />
    </div>
  );
};
