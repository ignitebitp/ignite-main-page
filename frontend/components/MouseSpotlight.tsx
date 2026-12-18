'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

/**
 * Cursor Spotlight active only on fine-pointer devices ((hover: hover) and (pointer: fine)).
 * Renders a 560px soft coral radial glow tracking the pointer via Framer Motion useSpring.
 */
const MouseSpotlight: React.FC = () => {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);

  const mouseX = useMotionValue(-9999);
  const mouseY = useMotionValue(-9999);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28 });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    updateEnabled();
    pointerQuery.addEventListener('change', updateEnabled);
    motionQuery.addEventListener('change', updateEnabled);

    return () => {
      pointerQuery.removeEventListener('change', updateEnabled);
      motionQuery.removeEventListener('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      mouseX.set(e.clientX - 280);
      mouseY.set(e.clientY - 280);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const glowColor =
    theme === 'light'
      ? 'radial-gradient(circle, rgba(216, 104, 62, 0.12) 0%, rgba(216, 104, 62, 0.04) 40%, transparent 70%)'
      : 'radial-gradient(circle, rgba(255, 140, 90, 0.13) 0%, rgba(255, 140, 90, 0.04) 40%, transparent 70%)';

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 w-[560px] h-[560px] rounded-full pointer-events-none z-[1]"
      style={{
        x: smoothX,
        y: smoothY,
        background: glowColor,
      }}
    />
  );
};

export default MouseSpotlight;
