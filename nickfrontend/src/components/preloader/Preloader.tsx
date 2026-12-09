import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setIsFinished(true);
            setTimeout(onComplete, 600);
          }, 200);
          return 100;
        }
        const diff = Math.floor(Math.random() * 12) + 5;
        return Math.min(prev + diff, 100);
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#050505] text-white select-none px-6"
        >
          <div className="flex flex-col items-center max-w-sm w-full">
            {/* Camera Logo Outline */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <img
                src="/images/logo-original.png"
                alt="Nick Samography"
                className="h-16 md:h-20 w-auto object-contain brightness-125"
              />
            </motion.div>

            {/* Thin Progress Bar Container */}
            <div className="w-48 md:w-56 h-[1px] bg-white/10 relative overflow-hidden my-4">
              <motion.div
                className="absolute left-0 top-0 bottom-0 bg-white"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'linear' }}
              />
            </div>

            {/* Counter */}
            <div className="flex justify-between w-48 md:w-56 text-[10px] tracking-[0.3em] font-mono text-neutral-500 uppercase mt-2">
              <span>LOADING ARCHIVE</span>
              <span className="text-white font-medium">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
