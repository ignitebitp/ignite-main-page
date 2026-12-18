'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Command,
  Compass,
  Home,
  Image as ImageIcon,
  LogIn,
  Mail,
  Moon,
  Search,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  Award,
} from 'lucide-react';
import { useNavigate } from '@/lib/navigation';
import { useTheme } from '@/context/ThemeContext';
import { DURATION, EASE_EXIT, EASE_OUT } from '@/lib/motion';

interface CommandItem {
  id: string;
  label: string;
  group: 'Navigate' | 'Actions' | 'Resources';
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

export const OPEN_COMMAND_MENU_EVENT = 'ignite:open-command-menu';

export function openCommandMenu() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_MENU_EVENT));
  }
}

const CommandMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: 'nav-home',
        label: 'Home',
        group: 'Navigate',
        keywords: 'landing index main',
        icon: <Home className="w-4 h-4" />,
        run: () => navigate('/'),
      },
      {
        id: 'nav-team',
        label: 'Team',
        group: 'Navigate',
        keywords: 'members leadership core',
        icon: <Users className="w-4 h-4" />,
        run: () => navigate('/team'),
      },
      {
        id: 'nav-alumni',
        label: 'Alumni',
        group: 'Navigate',
        keywords: 'graduates network past',
        icon: <Award className="w-4 h-4" />,
        run: () => navigate('/alumni'),
      },
      {
        id: 'nav-events',
        label: 'Events & Hackathons',
        group: 'Navigate',
        keywords: 'workshops competitions register',
        icon: <Calendar className="w-4 h-4" />,
        run: () => navigate('/events'),
      },
      {
        id: 'nav-gallery',
        label: 'Gallery',
        group: 'Navigate',
        keywords: 'photos moments',
        icon: <ImageIcon className="w-4 h-4" />,
        run: () => navigate('/gallery'),
      },
      {
        id: 'nav-recruit',
        label: 'Recruit / Join Community',
        group: 'Navigate',
        keywords: 'apply membership inductions',
        icon: <UserPlus className="w-4 h-4" />,
        run: () => navigate('/recruit'),
      },
      {
        id: 'nav-contact',
        label: 'Contact',
        group: 'Navigate',
        keywords: 'reach email message',
        icon: <Mail className="w-4 h-4" />,
        run: () => navigate('/contact'),
      },
      {
        id: 'nav-login',
        label: 'Member Login',
        group: 'Navigate',
        keywords: 'auth signin account',
        icon: <LogIn className="w-4 h-4" />,
        run: () => navigate('/login'),
      },
      {
        id: 'action-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Actions',
        keywords: 'theme dark light appearance toggle',
        icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        run: () => toggleTheme(),
      },
      {
        id: 'action-register',
        label: 'Register for Active Events',
        group: 'Actions',
        keywords: 'signup participate ctf hackathon',
        icon: <Compass className="w-4 h-4" />,
        run: () => navigate('/events'),
      },
      {
        id: 'res-inginiux',
        label: 'Inginiux Flagship',
        group: 'Resources',
        keywords: 'flagship archive event',
        icon: <Sparkles className="w-4 h-4" />,
        run: () => navigate('/inginiux'),
      },
    ],
    [navigate, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  const groups = useMemo(() => {
    const order: CommandItem['group'][] = ['Navigate', 'Actions', 'Resources'];
    return order
      .map((group) => ({
        group,
        items: filtered.filter((item) => item.group === group),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };

    const handleCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener(OPEN_COMMAND_MENU_EVENT, handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(OPEN_COMMAND_MENU_EVENT, handleCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        setOpen(false);
        target.run();
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: DURATION.dropdownEnter, ease: EASE_OUT } }}
          exit={{ opacity: 0, transition: { duration: DURATION.dropdownExit, ease: EASE_EXIT } }}
          className="fixed inset-0 z-[9990] flex items-start justify-center pt-[14vh] px-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: DURATION.dropdownEnter, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              y: -8,
              scale: 0.97,
              transition: { duration: DURATION.dropdownExit, ease: EASE_EXIT },
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl hs-glass-card overflow-hidden shadow-2xl"
            style={{
              background: 'var(--bg-card-solid)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {/* Search input */}
            <div
              className="flex items-center gap-3 px-4 py-3.5 border-b"
              style={{ borderColor: 'var(--border-divider)' }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Type a command or search..."
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
              <kbd
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono-code"
                style={{
                  background: 'var(--tag-bg)',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-3">
              {groups.length === 0 ? (
                <div className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No matching commands found.
                </div>
              ) : (
                groups.map((g) => (
                  <div key={g.group}>
                    <div
                      className="px-3 py-1 text-[11px] font-mono-code uppercase tracking-widest"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {g.group}
                    </div>
                    <div className="space-y-0.5">
                      {g.items.map((item) => {
                        const globalIdx = filtered.indexOf(item);
                        const isSelected = globalIdx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(globalIdx)}
                            onClick={() => {
                              setOpen(false);
                              item.run();
                            }}
                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm transition-colors"
                            style={{
                              background: isSelected ? 'var(--accent-dim)' : 'transparent',
                              color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                            }}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className="flex items-center justify-center w-7 h-7 rounded-lg"
                                style={{
                                  background: 'var(--tag-bg)',
                                  color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
                                }}
                                aria-hidden="true"
                              >
                                {item.icon}
                              </span>
                              <span className="font-medium">{item.label}</span>
                            </span>
                            {isSelected && <ArrowRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div
              className="flex items-center justify-between px-4 py-2.5 text-[11px] font-mono-code border-t"
              style={{
                borderColor: 'var(--border-divider)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-1.5">
                <Command className="w-3 h-3" aria-hidden="true" />
                <span>Quick Switcher</span>
              </span>
              <span>↑↓ navigate · ↵ select · esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandMenu;
