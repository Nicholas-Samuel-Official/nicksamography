import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import { useCursor } from '../../context/CursorContext';

export const CustomCursor: React.FC = () => {
  const { cursorVariant, cursorText } = useCursor();
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(true);

  const mouseX = useSpring(-100, { damping: 25, stiffness: 350 });
  const mouseY = useSpring(-100, { damping: 25, stiffness: 350 });

  useEffect(() => {
    // Check if touch device or mobile screen
    const checkTouch = () => {
      const isTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024;
      setIsTouchDevice(isTouch);
      if (!isTouch) {
        document.body.classList.add('has-custom-cursor');
      } else {
        document.body.classList.remove('has-custom-cursor');
      }
    };

    checkTouch();
    window.addEventListener('resize', checkTouch);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.body.classList.remove('has-custom-cursor');
    };
  }, [isVisible, mouseX, mouseY]);

  if (isTouchDevice || !isVisible || cursorVariant === 'hidden') {
    return null;
  }

  const isExpanded = cursorVariant === 'view' || cursorVariant === 'explore' || cursorVariant === 'drag';
  const isLink = cursorVariant === 'link';

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Primary Follower Dot / Capsule */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
        }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform pointer-events-none"
      >
        <motion.div
          animate={{
            scale: isExpanded ? 1 : isLink ? 1.8 : 1,
            width: isExpanded ? (cursorVariant === 'explore' ? 100 : 80) : isLink ? 28 : 8,
            height: isExpanded ? (cursorVariant === 'explore' ? 100 : 80) : isLink ? 28 : 8,
            borderRadius: '9999px',
            backgroundColor: isExpanded
              ? 'rgba(10, 10, 10, 0.85)'
              : isLink
              ? 'rgba(255, 255, 255, 0.15)'
              : 'rgba(255, 255, 255, 0.95)',
            borderColor: isExpanded ? 'rgba(255, 255, 255, 0.35)' : isLink ? 'rgba(255, 255, 255, 0.6)' : 'transparent',
            backdropFilter: isExpanded ? 'blur(10px)' : 'none',
          }}
          transition={{
            type: 'spring',
            damping: 24,
            stiffness: 280,
            mass: 0.2,
          }}
          className="flex items-center justify-center border text-center shadow-2xl"
        >
          {isExpanded && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-[10px] font-semibold tracking-[0.25em] text-white uppercase select-none font-sans"
            >
              {cursorText || (cursorVariant === 'view' ? 'VIEW' : 'EXPLORE')}
            </motion.span>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};
