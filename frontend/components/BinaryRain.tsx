'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';

interface BinaryRainProps {
  className?: string;
  density?: number;
  speed?: number;
}

const BinaryRain: React.FC<BinaryRainProps> = ({
  className = '',
  speed = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const chars = '01010101010101010111001010100110101001010101ABCDEF#$@%&*<>{}[]~/\\|=+';
    const fontSize = 13;
    let columns = 0;
    let drops: number[] = [];

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width || canvas.parentElement?.clientWidth || 500;
      canvas.height = rect.height || canvas.parentElement?.clientHeight || 450;
      columns = Math.floor(canvas.width / fontSize);
      drops = [];
      for (let i = 0; i < columns; i++) {
        drops[i] = Math.floor(Math.random() * -50);
      }
      // Paint initial canvas background matching active theme
      ctx.fillStyle = themeRef.current === 'light' ? '#f8f9fa' : '#0b0f14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    init();

    let lastTime = 0;
    const interval = 35 / speed;

    const render = (time: number) => {
      animationId = requestAnimationFrame(render);
      if (time - lastTime < interval) return;
      lastTime = time;

      const light = themeRef.current === 'light';

      // Subtle fade out for trailing rain effect
      ctx.fillStyle = light ? 'rgba(248, 249, 250, 0.2)' : 'rgba(11, 15, 20, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars.charAt(Math.floor(Math.random() * chars.length));
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        if (light) {
          // Light mode: crisp green matrix rain on light background
          if (Math.random() > 0.88) {
            ctx.fillStyle = '#064e3b';
            ctx.shadowColor = 'rgba(5, 150, 105, 0.35)';
            ctx.shadowBlur = 4;
          } else if (i % 5 === 0) {
            ctx.fillStyle = '#047857';
            ctx.shadowColor = 'rgba(5, 150, 105, 0.2)';
            ctx.shadowBlur = 2;
          } else {
            ctx.fillStyle = 'rgba(5, 150, 105, 0.82)';
            ctx.shadowBlur = 0;
          }
        } else {
          // Dark mode: leading char bright white, stream rust neon orange / cyber green
          if (Math.random() > 0.88) {
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 8;
          } else if (i % 5 === 0) {
            ctx.fillStyle = '#34d399';
            ctx.shadowColor = '#34d399';
            ctx.shadowBlur = 4;
          } else {
            ctx.fillStyle = 'rgba(255, 140, 90, 0.85)';
            ctx.shadowColor = '#ff8c5a';
            ctx.shadowBlur = 4;
          }
        }

        ctx.fillText(text, x, y);
        ctx.shadowBlur = 0;

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    animationId = requestAnimationFrame(render);

    const handleResize = () => {
      init();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [speed, theme]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl glass-card ${className}`}
      style={{
        background: isLight ? '#f8f9fa' : undefined,
      }}
    >
      {/* Top telemetry bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b text-xs font-mono-code"
        style={{
          borderColor: 'var(--border-divider)',
          background: isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.4)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="flex items-center space-x-2">
          <span
            className="w-2.5 h-2.5 rounded-full animate-pulse inline-block"
            style={{ backgroundColor: 'var(--color-green)' }}
          />
          <span className="font-bold" style={{ color: 'var(--color-green)' }}>
            STREAM: LIVE
          </span>
          <span style={{ color: 'var(--border-strong)' }}>|</span>
          <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
            NODE: BIT-MESRA
          </span>
        </div>
        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span className="font-bold" style={{ color: isLight ? 'var(--color-green)' : 'var(--accent)' }}>
            256-BIT
          </span>{' '}
          ENCRYPTED
        </div>
      </div>

      <div
        className="relative w-full h-[320px] md:h-[400px]"
        style={{ backgroundColor: isLight ? '#f8f9fa' : '#0b0f14' }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Subtle grid and vignette overlay */}
        <div
          className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent pointer-events-none opacity-80 ${
            isLight ? 'from-[#f8f9fa]' : 'from-[#0b0f14]'
          }`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-r via-transparent pointer-events-none ${
            isLight ? 'from-[#f8f9fa]/60 to-[#f8f9fa]/60' : 'from-[#0b0f14]/60 to-[#0b0f14]/60'
          }`}
        />

        {/* Center overlay badge */}
        <div
          className="absolute bottom-5 left-5 right-5 flex items-center justify-between pointer-events-none backdrop-blur-md px-4 py-2.5 rounded-xl border"
          style={{
            background: isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.6)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center space-x-3">
            <div
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: isLight ? 'var(--color-green)' : 'var(--accent)' }}
            />
            <div className="text-xs font-mono-code" style={{ color: 'var(--text-secondary)' }}>
              CORE SYSTEM:{' '}
              <span
                className="font-bold"
                style={{ color: isLight ? 'var(--color-green)' : 'var(--accent)' }}
              >
                ONLINE
              </span>
            </div>
          </div>
          <div className="text-[11px] font-mono-code" style={{ color: 'var(--text-muted)' }}>
            RATE: 104.8 KB/S
          </div>
        </div>
      </div>
    </div>
  );
};

export default BinaryRain;
