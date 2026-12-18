'use client';

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from '@/lib/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sparkles, ArrowUpRight, Sun, Moon, Command } from 'lucide-react';
import { api } from '@/lib/api';
import { useTheme } from '@/context/ThemeContext';
import {
  BUTTON_TAP,
  DURATION,
  EASE_EXIT,
  EASE_OUT,
  ICON_MORPH_VARIANTS,
  NO_BOUNCE_SPRING,
} from '@/lib/motion';
import { openCommandMenu } from './CommandMenu';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);
  const [hasActiveEvents, setHasActiveEvents] = useState(false);
  const [noEventsToast, setNoEventsToast] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  if (location.pathname === '/exam') return null;

  useEffect(() => {
    api
      .getAllEvents()
      .then((events) => {
        const featured = events.filter((e) => e.type === 'mega' && e.isFeatured);
        setFeaturedEvents(featured);
        const active = events.some(
          (e) => e.isActive !== false && e.registrationsOpen !== false && e.status !== 'ended'
        );
        setHasActiveEvents(active);
      })
      .catch(() => {});
  }, []);

  const handleRegisterClick = () => {
    setIsOpen(false);
    if (hasActiveEvents) {
      navigate('/events');
    } else {
      setNoEventsToast(true);
      setTimeout(() => setNoEventsToast(false), 3000);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Body scroll lock when mobile drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  const customRoutes: Record<string, string> = {
    inginiux: '/inginiux',
  };

  const getEventPath = (eventName: string) => {
    const lowerName = eventName.toLowerCase();
    for (const key in customRoutes) {
      if (lowerName.includes(key)) {
        return customRoutes[key];
      }
    }
    return `/${lowerName.replace(/\s+/g, '-')}`;
  };

  const navLinks: { label: string; path: string; featured?: boolean }[] = [
    { label: 'Home', path: '/' },
    { label: 'Team', path: '/team' },
    { label: 'Alumni', path: '/alumni' },
    { label: 'Events', path: '/events' },
    { label: 'Gallery', path: '/gallery' },
    { label: 'Recruit', path: '/recruit' },
    ...featuredEvents.map((e) => ({
      label: e.name,
      path: getEventPath(e.name),
      featured: true,
    })),
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-4 transition-all duration-200">
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: DURATION.enter, ease: EASE_OUT }}
          className={`pointer-events-auto transition-all duration-200 w-[94%] max-w-6xl glass-island-nav rounded-full px-4 md:px-5 flex items-center justify-between ${
            scrolled ? 'py-1.5 shadow-2xl' : 'py-2.5'
          }`}
        >
          {/* Left: Brand Logo & Title */}
          <Link to="/" className="flex items-center space-x-2.5 group pr-2">
            <motion.div
              className="relative w-8 h-8 md:w-9 md:h-9 flex items-center justify-center"
              whileHover={{ scale: 1.08 }}
              whileTap={BUTTON_TAP}
            >
              <img
                src="/image.png"
                alt="IGNITE"
                className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(255,140,90,0.65)] group-hover:drop-shadow-[0_0_20px_rgba(255,140,90,0.9)] transition-all duration-200"
              />
            </motion.div>
            <div className="flex flex-col">
              <span
                className="text-lg md:text-xl font-display font-extrabold tracking-tight group-hover:text-primary transition-colors flex items-center gap-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                IGNITE
              </span>
            </div>
          </Link>

          {/* Center: Gliding Navigation Pill */}
          <nav className="hidden lg:flex items-center space-x-0.5" aria-label="Main navigation">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onMouseEnter={() => setHoveredPath(item.path)}
                  onMouseLeave={() => setHoveredPath(null)}
                  className="relative px-3.5 py-1.5 text-xs md:text-sm font-medium transition-colors duration-150 rounded-full z-10"
                  style={{
                    color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: isActive ? 600 : 500,
                  }}
                >
                  <span className="relative z-10 flex items-center gap-1">
                    {item.label}
                    {item.featured && (
                      <Sparkles className="w-3 h-3 text-primary animate-pulse" aria-hidden="true" />
                    )}
                  </span>

                  {/* Active Link Gliding Pill */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 rounded-full -z-10"
                      style={{
                        background: 'var(--accent-dim)',
                        border: '1px solid var(--border-strong)',
                      }}
                      transition={NO_BOUNCE_SPRING}
                    />
                  )}

                  {/* Hover Pill */}
                  {!isActive && hoveredPath === item.path && (
                    <motion.div
                      layoutId="hoverNavPill"
                      className="absolute inset-0 rounded-full -z-10"
                      style={{ background: 'var(--tag-bg)' }}
                      transition={NO_BOUNCE_SPRING}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Cmd+K + Theme Toggle + Register CTA + Login + Mobile Trigger */}
          <div className="flex items-center space-x-1.5 md:space-x-2.5">
            {/* Command Menu Trigger */}
            <motion.button
              type="button"
              whileTap={BUTTON_TAP}
              onClick={openCommandMenu}
              aria-label="Open command menu"
              title="Command menu (Ctrl+K / Cmd+K)"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono-code transition-colors"
              style={{
                background: 'var(--tag-bg)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Command className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">K</span>
            </motion.button>

            {/* Theme Toggle Pill with stretchable knob micro-animation */}
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileTap={{ scale: 0.94 }}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="relative flex items-center w-14 h-8 rounded-full p-1 transition-colors"
              style={{
                background: 'var(--tag-bg)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <motion.span
                layout
                transition={NO_BOUNCE_SPRING}
                className="flex items-center justify-center w-6 h-6 rounded-full shadow-sm"
                style={{
                  marginLeft: theme === 'light' ? 'auto' : '0px',
                  background: 'var(--accent)',
                  color: theme === 'light' ? '#ffffff' : '#0b0f14',
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {theme === 'dark' ? (
                    <motion.span
                      key="moon"
                      variants={ICON_MORPH_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="flex items-center justify-center"
                    >
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="sun"
                      variants={ICON_MORPH_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="flex items-center justify-center"
                    >
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            </motion.button>

            {/* Primary Action Button (Cyber Violet Pill) */}
            <motion.button
              type="button"
              whileTap={BUTTON_TAP}
              onClick={handleRegisterClick}
              className="btn-cyber-violet hidden sm:flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs md:text-sm font-medium tracking-wide shadow-md"
            >
              <span>Register</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            </motion.button>

            <Link
              to="/login"
              className="hidden md:inline-flex text-xs font-mono-code transition-colors px-2 py-1"
              style={{ color: 'var(--text-muted)' }}
            >
              Login
            </Link>

            {/* Mobile Hamburger Trigger (44px touch hit slop) */}
            <button
              type="button"
              className="lg:hidden relative p-2.5 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </motion.div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: DURATION.enter, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              y: -10,
              transition: { duration: DURATION.exit, ease: EASE_EXIT },
            }}
            className="lg:hidden fixed inset-0 z-40 backdrop-blur-2xl flex flex-col justify-between pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] px-6 overflow-y-auto"
            style={{ background: 'var(--nav-bg)' }}
          >
            <div className="flex flex-col space-y-3">
              <span className="text-xs font-mono-code text-primary uppercase tracking-widest pl-2">
                // NAVIGATION PROTOCOL
              </span>

              {navLinks.map((item, idx) => {
                const isActive = location.pathname === item.path;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.025, duration: DURATION.enter, ease: EASE_OUT }}
                  >
                    <Link
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className="block py-2.5 px-4 rounded-xl text-xl font-display font-bold transition-all"
                      style={{
                        background: isActive ? 'var(--accent-dim)' : 'transparent',
                        color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                        border: isActive ? '1px solid var(--border-strong)' : '1px solid transparent',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span>{item.label}</span>
                        {item.featured && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono-code">
                            FEATURED
                          </span>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile bottom actions */}
            <div
              className="pt-6 border-t space-y-3"
              style={{ borderColor: 'var(--border-divider)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  openCommandMenu();
                }}
                className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-mono-code"
                style={{
                  background: 'var(--tag-bg)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Command className="w-4 h-4" aria-hidden="true" />
                <span>Command Menu</span>
              </button>
              <button
                type="button"
                onClick={handleRegisterClick}
                className="w-full btn-cyber-violet py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-center"
              >
                Register for Events
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="w-full block py-2.5 rounded-xl text-center text-sm font-mono-code"
                style={{
                  background: 'var(--tag-bg)',
                  color: 'var(--text-muted)',
                }}
              >
                Login
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No Active Events Toast */}
      <AnimatePresence>
        {noEventsToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: DURATION.dropdownEnter, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.95,
              transition: { duration: DURATION.dropdownExit, ease: EASE_EXIT },
            }}
            role="status"
            className="fixed bottom-6 right-6 z-50 hs-glass-card px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-mono-code"
            style={{
              background: 'var(--bg-card-solid)',
              color: 'var(--text-primary)',
              borderColor: 'var(--accent)',
            }}
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
            <span>No active events right now.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
