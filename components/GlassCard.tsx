import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '' }) => {
  return (
    <div 
      className={`
        bg-[#16213e]/95 backdrop-blur-xl
        border border-white/10
        shadow-xl shadow-slate-900/10
        rounded-2xl 
        text-slate-100
        ${className}
      `}
    >
      {children}
    </div>
  );
};
