// src/layers/sky/StarsCanvas.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useRef, useEffect } from 'react';

interface StarsCanvasProps {
  opacity: number;
  count?: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  twinkle: number;
  speed: number;
  color: string;
}

export const StarsCanvas: React.FC<StarsCanvasProps> = ({ opacity, count = 120 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const stars: Star[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      initStars();
    };

    const initStars = () => {
      stars.length = 0;
      for (let i = 0; i < count; i++) {
        const isBlue = Math.random() < 0.2;
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.5 + 0.3,
          twinkle: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.05 + 0.01,
          color: isBlue ? '#B0C4DE' : '#FFE4B5',
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      stars.forEach((s) => {
        s.twinkle += s.speed;
        const alpha = (Math.sin(s.twinkle) * 0.4 + 0.6) * opacity;
        
        ctx.beginPath();
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Glow halo for larger stars
        if (s.r > 1.2) {
          ctx.beginPath();
          ctx.globalAlpha = alpha * 0.3;
          ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [opacity, count]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};
