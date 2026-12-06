"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  q: string;
  a: string;
  category: string;
}

export function FaqAccordion({
  items,
  categories,
  allLabel,
}: {
  items: FaqItem[];
  categories: string[];
  allLabel: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [openIndex, setOpenIndex] = useState<number>(0);

  const visible =
    activeCategory === "ALL"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "ALL"}
            onClick={() => {
              setActiveCategory("ALL");
              setOpenIndex(0);
            }}
            className={cn(
              "min-h-[44px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
              activeCategory === "ALL"
                ? "border-cta bg-cta font-semibold text-cta-fg"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
            )}
          >
            {allLabel}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setActiveCategory(cat);
                setOpenIndex(0);
              }}
              className={cn(
                "min-h-[44px] rounded-[2px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                activeCategory === cat
                  ? "border-cta bg-cta font-semibold text-cta-fg"
                  : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {visible.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const btnId = `faq-btn-${idx}`;

          return (
            <div
              key={item.q}
              className={cn(
                "overflow-hidden rounded-[2px] border transition-colors duration-200",
                isOpen
                  ? "border-line-strong bg-surface"
                  : "border-line bg-canvas hover:border-line-strong"
              )}
            >
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-fg sm:px-6 sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-bronze transition-transform duration-300 ease-editorial",
                      isOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-editorial",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <p className="border-t border-line px-5 py-4 text-sm leading-7 text-fg-secondary sm:px-6">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
