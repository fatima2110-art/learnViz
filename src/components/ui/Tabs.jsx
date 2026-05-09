import { useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/cn';

/**
 * Accessible tabs with a layoutId-animated underline.
 * tabs: [{ id, label, content }]
 *
 * Keyboard:
 *  - ArrowRight / ArrowLeft : move focus and switch tab
 *  - Home / End             : first / last tab
 */
export function Tabs({ tabs, defaultTab, className }) {
  const initial = defaultTab ?? tabs[0]?.id;
  const [active, setActive] = useState(initial);
  const baseId = useId();
  const triggerRefs = useRef({});

  if (!tabs || tabs.length === 0) return null;
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === active),
  );

  function focusTab(index) {
    const id = tabs[index]?.id;
    if (!id) return;
    setActive(id);
    triggerRefs.current[id]?.focus();
  }

  function onKey(e) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusTab((activeIndex + 1) % tabs.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusTab((activeIndex - 1 + tabs.length) % tabs.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusTab(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusTab(tabs.length - 1);
    }
  }

  const activeTab = tabs.find((t) => t.id === active);

  return (
    <div className={className}>
      <div role="tablist" aria-orientation="horizontal" className="flex border-b border-border">
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                triggerRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={onKey}
              className={cn(
                'relative inline-flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors duration-200',
                'focus-visible:outline-none focus-visible:bg-canvas',
                selected ? 'text-accent' : 'text-ink-muted hover:text-ink',
              )}
            >
              {tab.label}
              {selected && (
                <motion.span
                  layoutId={`tabs-underline-${baseId}`}
                  aria-hidden="true"
                  className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            role="tabpanel"
            id={`${baseId}-panel-${active}`}
            aria-labelledby={`${baseId}-tab-${active}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab?.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Tabs;
