"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { userApi } from "@/lib/api";
import { useDebounce } from "use-debounce";
import { cn } from "@/lib/utils";

interface AddressSelectProps {
  initialText?: string;
  onChange: (data: {
    provinceId: number | null;
    provinceName: string;
    districtId: number | null;
    districtName: string;
    wardCode: string;
    wardName: string;
  }) => void;
}

export function AddressSelect({ initialText = "", onChange }: AddressSelectProps) {
  const isEn = useLocale() === "en";
  const [searchQ, setSearchQ] = useState(initialText);
  const [debouncedSearch] = useDebounce(searchQ, 280);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (debouncedSearch && debouncedSearch.trim().length >= 2) {
      userApi
        .searchLocations(debouncedSearch.trim())
        .then((res) => {
          setSuggestions(res.data?.data || []);
          setShowSuggestions(true);
        })
        .catch(() => setSuggestions([]));
    } else {
      setSuggestions([]);
    }
  }, [debouncedSearch]);

  const handleSelect = (loc: any) => {
    setSearchQ(loc.fullAddress);
    setShowSuggestions(false);
    onChange({
      provinceId: loc.provinceId ?? null,
      provinceName: loc.provinceName ?? "",
      districtId: loc.districtId ?? null,
      districtName: loc.districtName ?? "",
      wardCode: loc.wardCode ?? "",
      wardName: loc.wardName ?? "",
    });
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder={
            isEn
              ? "Quick search Ward, District, Province..."
              : "Tìm nhanh Phường/Xã, Quận/Huyện, Tỉnh/TP..."
          }
          value={searchQ}
          onChange={(e) => {
            setSearchQ(e.target.value);
            if (!e.target.value) setShowSuggestions(false);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setShowSuggestions(true);
          }}
          className="input w-full pl-10"
        />
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="liquid-glass absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-[2px] p-1.5 shadow-elevated animate-slide-up">
          {suggestions.map((loc, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => handleSelect(loc)}
                className={cn(
                  "flex min-h-[44px] w-full items-center gap-2.5 rounded-[2px] px-3 py-2 text-left text-sm text-fg-secondary transition-colors",
                  "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-tint [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                )}
              >
                <MapPin className="h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <span className="truncate">{loc.fullAddress}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
