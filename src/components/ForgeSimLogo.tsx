import React from 'react';

interface ForgeSimLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function ForgeSimLogo({ size = 'md', className = '' }: ForgeSimLogoProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl'
  };

  return (
    <div className={`flex items-center font-bold ${sizeClasses[size]} ${className}`}>
      <span className="text-white">Forge</span>
      <div className="w-px h-6 bg-white mx-2"></div>
      <span className="text-forgesim-teal">Sim</span>
      <span className="text-white text-xs ml-1">™</span>
    </div>
  );
} 