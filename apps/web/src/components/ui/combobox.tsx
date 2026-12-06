"use client";

import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  id: string | number;
  label: string;
  subLabel?: string;
  [key: string]: any;
}

interface ComboboxProps {
  placeholder: string;
  items: ComboboxOption[];
  value: string | number | undefined;
  onChange: (item: any) => void;
  disabled?: boolean;
}

export function Combobox({
  placeholder,
  items,
  value,
  onChange,
  disabled,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedItem = items.find((i) => i.id === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredItems =
    query === ""
      ? items
      : items.filter((item) =>
          item.label
            .toLowerCase()
            .replace(/\s+/g, "")
            .includes(query.toLowerCase().replace(/\s+/g, ""))
        );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filteredItems.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && filteredItems[activeIndex]) {
      e.preventDefault();
      onChange(filteredItems[activeIndex]);
      setQuery("");
      setOpen(false);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!open && !disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "input flex min-h-[44px] items-center justify-between gap-2 cursor-text",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={() => !disabled && setOpen(true)}
      >
        {!open ? (
          <span className={cn("truncate", selectedItem ? "text-fg" : "text-fg-muted")}>
            {selectedItem ? selectedItem.label : placeholder}
          </span>
        ) : (
          <input
            autoFocus
            type="text"
            className="h-full w-full border-none bg-transparent p-0 text-fg outline-none ring-0 placeholder:text-fg-muted"
            placeholder="Gõ để tìm kiếm..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-fg-muted transition-transform duration-150",
            open && "rotate-180 text-bronze"
          )}
        />
      </div>

      {open && (
        <ul
          role="listbox"
          className="liquid-glass absolute z-50 mt-1.5 max-h-64 w-full overflow-auto rounded-[2px] p-1 text-sm shadow-elevated animate-slideUp"
        >
          {filteredItems.length === 0 ? (
            <li className="select-none px-3 py-2.5 text-fg-muted">
              Không tìm thấy kết quả.
            </li>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = item.id === value;
              const isHighlighted = idx === activeIndex;
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  className={cn(
                    "flex min-h-[44px] cursor-pointer select-none items-center justify-between gap-2 rounded-[2px] px-3 py-2 transition-colors duration-100",
                    isSelected
                      ? "bg-tint font-medium text-fg"
                      : isHighlighted
                        ? "bg-tint text-fg"
                        : "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                  )}
                  onClick={() => {
                    onChange(item);
                    setQuery("");
                    setOpen(false);
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {item.subLabel && (
                      <span className="mt-0.5 block truncate text-xs text-fg-muted">
                        {item.subLabel}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-bronze" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
