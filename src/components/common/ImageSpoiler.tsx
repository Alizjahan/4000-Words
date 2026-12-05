import React, { useEffect, useRef } from 'react';
import { EyeOff } from 'lucide-react';

interface Props {
  revealed: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
  accent: boolean;
}

export const ImageSpoiler: React.FC<Props> = ({ revealed }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    const getThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const textColor = styles.getPropertyValue('--text-main').trim() || '#ffffff';
      const accentColor = styles.getPropertyValue('--accent-text').trim() || '#34d399';
      return { textColor, accentColor };
    };

    const particles: Particle[] = [];

    const initParticles = (w: number, h: number) => {
      particles.length = 0;
      const count = Math.max(75, Math.min(140, Math.floor((w * h) / 420)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.4 + 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.045 + 0.02,
          accent: i % 4 === 0,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles(width, height);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    let { textColor, accentColor } = getThemeColors();
    let frame = 0;

    const render = () => {
      frame += 1;
      if (frame % 60 === 0) {
        ({ textColor, accentColor } = getThemeColors());
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.x < 0) p.x += width;
        else if (p.x > width) p.x -= width;
        if (p.y < 0) p.y += height;
        else if (p.y > height) p.y -= height;

        const alpha = 0.2 + ((Math.sin(p.phase) + 1) * 0.5) * 0.65;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.accent ? accentColor : textColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [revealed]);

  return (
    <div
      className={`absolute inset-0 z-10 flex items-center justify-center select-none ${
        revealed
          ? 'transition-all duration-500 opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
      aria-hidden={revealed}
    >
      <div className="absolute inset-0 bg-app-card/70 backdrop-blur-2xl" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div
        className="relative z-10 px-3 py-1.5 rounded-full bg-app-card/85 border border-app shadow-sm backdrop-blur-md flex items-center gap-1.5 font-persian"
        dir="rtl"
      >
        <EyeOff className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
        <span className="text-[11px] font-semibold text-app-main">
          پس از نمایش معنی باز می‌شود
        </span>
      </div>
    </div>
  );
};
