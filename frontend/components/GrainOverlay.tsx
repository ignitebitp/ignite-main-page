'use client';

import React from 'react';

/**
 * Ambient Gradient Orbs layer drifting behind the application.
 * Decorative only (aria-hidden) with CSS containment and mobile GPU guardrails.
 */
const GrainOverlay: React.FC = () => {
  return (
    <div className="hs-grain-overlay" aria-hidden="true">
      <div className="hs-orb hs-orb-1" />
      <div className="hs-orb hs-orb-2" />
      <div className="hs-orb hs-orb-3" />
      <div className="hs-orb hs-orb-4" />
    </div>
  );
};

export default GrainOverlay;
