// src/layers/sky/MoonComponent.tsx
// +++ أضيف بناءً على طلبك +++
import React from 'react';
import { IMoonPhase } from '../../utils/moonPhase';

interface MoonComponentProps {
  phase: IMoonPhase;
  position: number; // 0-100 (left to right)
  altitude: number; // 0-100 (bottom to top)
  opacity: number;
}

export const MoonComponent: React.FC<MoonComponentProps> = ({ phase, position, altitude, opacity }) => {
  return (
    <div 
      className="absolute transition-all duration-[3000ms] ease-linear pointer-events-none"
      style={{
        left: 'var(--moon-pos)',
        top: 'var(--moon-alt)',
        transform: 'translate(-50%, -50%)',
        opacity: opacity,
      }}
    >
      <div className="relative w-14 h-14 rounded-full bg-[#E8EEF8] shadow-[0_0_30px_rgba(255,255,255,0.3)] overflow-hidden">
        {/* Crescent shadow */}
        <div 
          className="absolute inset-0 bg-[#0A0015]/80 transition-all duration-[3000ms]"
          style={{
            left: `${phase.illumination * 100}%`,
            width: '100%',
            height: '100%',
            borderRadius: '50%',
          }}
        />
      </div>
    </div>
  );
};
