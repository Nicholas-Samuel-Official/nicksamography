import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showSubtext?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'h-8 md:h-9',
    md: 'h-10 md:h-12',
    lg: 'h-16 md:h-20',
    hero: 'h-24 md:h-32',
  };

  return (
    <div className={`inline-flex items-center select-none group cursor-pointer ${className}`}>
      <img
        src="/images/logo-original.png"
        alt="Nick Samography Photography"
        className={`${sizeClasses[size]} w-auto object-contain transition-transform duration-500 group-hover:scale-[1.02] filter brightness-110 contrast-125`}
        loading="eager"
      />
    </div>
  );
};
