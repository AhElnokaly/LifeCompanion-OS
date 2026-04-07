// src/layers/sky/RainCanvas.tsx
// +++ أضيف بناءً على طلبك +++
import React, { useRef, useEffect } from 'react';

interface RainCanvasProps {
  intensity: number;
}

export const RainCanvas: React.FC<RainCanvasProps> = ({ intensity }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const drops: { x: number; y: number; speed: number; length: number }[] = [];

    const initDrops = () => {
      drops.length = 0;
      for (let i = 0; i < 100 * intensity; i++) {
        drops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: Math.random() * 12 + 8,
          length: Math.random() * 1.5 + 0.5,
        });
      }
    };

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      initDrops();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = `rgba(174, 194, 224, ${0.2 + intensity * 0.5})`;
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      drops.forEach((d) => {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        // Diagonal streaks, angle 15deg
        ctx.lineTo(d.x + d.length * 2, d.y + d.speed);
        ctx.stroke();

        d.y += d.speed;
        d.x += d.length * 2;

        if (d.y > canvas.height) {
          d.y = -20;
          d.x = Math.random() * canvas.width;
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
  }, [intensity]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};
