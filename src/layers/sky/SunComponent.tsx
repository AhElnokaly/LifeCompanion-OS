// src/layers/sky/SunComponent.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';

interface SunComponentProps {
  position: number; // 0-100 (left to right)
  altitude: number; // 0-100 (bottom to top)
  color: string;
}

export const SunComponent: React.FC<SunComponentProps> = ({ position, altitude, color }) => {
  return (
    <div 
      className="absolute transition-all duration-[3000ms] ease-linear pointer-events-none"
      style={{
        left: `${position}%`,
        top: `${100 - altitude}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div 
        className="w-16 h-16 rounded-full shadow-[0_0_40px_rgba(255,255,255,0.5)]"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 60px ${color}`,
        }}
      />
    </div>
  );
};
