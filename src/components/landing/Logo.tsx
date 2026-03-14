import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-10 h-8" }) => {
  return (
    <div className={`${className} flex items-center justify-center overflow-hidden`}>
      <img 
        src="/unnamed-removebg-preview.png" 
        alt="CyberShield Logo" 
        className="w-full h-full object-contain"
      />
    </div>
  );
};
