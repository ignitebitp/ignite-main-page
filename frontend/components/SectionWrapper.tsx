import React from 'react';
import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '@/lib/motion';

interface Props {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const SectionWrapper: React.FC<Props> = ({ children, className = '', delay = 0 }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: DURATION.sectionEnter, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

export default SectionWrapper;
