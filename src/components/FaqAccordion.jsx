import React, { useState } from 'react';
import { ChevronDownIcon } from './Icons';

export function FaqAccordion({ items }) {
  const [openId, setOpenId] = useState(items[0]?.id || null);

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-btn-${item.id}`;

        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl border transition ${
              isOpen
                ? 'border-emmf-magenta/40 bg-white shadow-card'
                : 'border-slate-200/90 bg-white/90 hover:border-emmf-purple/30'
            }`}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span className="font-display text-base font-bold text-emmf-plum sm:text-lg">
                  {item.question}
                </span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${
                    isOpen
                      ? 'rotate-180 bg-emmf-magenta text-white'
                      : 'bg-emmf-lavender text-emmf-indigo'
                  }`}
                >
                  <ChevronDownIcon className="h-4 w-4" />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="border-t border-slate-100 px-5 pb-5 pt-4 text-sm leading-relaxed text-slate-700 sm:px-6 sm:text-base"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
