import type { Transition, Variants } from 'framer-motion';

// Curves
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.4, 0, 0.2, 1] as const;
export const EASE_EXIT = [0.4, 0, 1, 1] as const;

// Doherty Threshold durations (all everyday UI transitions < 400ms, asymmetric exits ~20% shorter)
export const DURATION = {
  micro: 0.14,
  dropdownEnter: 0.19,
  dropdownExit: 0.15,
  enter: 0.24,
  exit: 0.19,
  sectionEnter: 0.36,
  sectionExit: 0.28,
} as const;

// Zero-bounce everyday springs
export const NO_BOUNCE_SPRING: Transition = {
  type: 'spring',
  stiffness: 500,
  damping: 42,
  mass: 0.8,
};

// Drag / gesture physics spring
export const HANDHELD_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 34,
};

// Tactile feedback
export const BUTTON_TAP = { scale: 0.97 };

// Icon morph cross-fade with scale + blur
export const ICON_MORPH_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    scale: 0.72,
    filter: 'blur(4px)',
  },
  animate: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: DURATION.micro,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.72,
    filter: 'blur(4px)',
    transition: {
      duration: DURATION.micro * 0.8,
      ease: EASE_EXIT,
    },
  },
};
