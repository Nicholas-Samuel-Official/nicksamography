import React, { useRef, useState } from 'react';
import { motion, type Transition } from 'framer-motion';

interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  activeTransition?: Transition;
  inactiveTransition?: Transition;
  wrapperClassName?: string;
  innerClassName?: string;
  onClick?: () => void;
}

export const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 60,
  disabled = false,
  magnetStrength = 0.35,
  activeTransition = { type: 'spring', damping: 15, stiffness: 200, mass: 0.1 },
  inactiveTransition = { type: 'spring', damping: 12, stiffness: 120, mass: 0.1 },
  wrapperClassName = '',
  innerClassName = '',
  onClick,
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;

    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;

    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;

    if (
      Math.abs(distanceX) < width / 2 + padding &&
      Math.abs(distanceY) < height / 2 + padding
    ) {
      setPosition({ x: distanceX * magnetStrength, y: distanceY * magnetStrength });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`inline-block ${wrapperClassName}`}
    >
      <motion.div
        animate={{ x: position.x, y: position.y }}
        transition={position.x !== 0 ? activeTransition : inactiveTransition}
        className={innerClassName}
      >
        {children}
      </motion.div>
    </div>
  );
};
