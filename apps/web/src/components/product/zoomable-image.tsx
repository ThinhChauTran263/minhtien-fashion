"use client";

import { useState, type MouseEvent, memo } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { resolveProductImage } from "@/lib/catalog-media";

interface ZoomableImageProps {
  src: string;
  alt: string;
  priority?: boolean;
  slug?: string;
}

export const ZoomableImage = memo(function ZoomableImage({
  src,
  alt,
  priority = false,
  slug,
}: ZoomableImageProps) {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setPosition({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    window.setTimeout(() => setPosition({ x: 50, y: 50 }), 300);
  };

  return (
    <div
      className="relative aspect-[3/4] w-full cursor-crosshair overflow-hidden rounded-[2px] border border-line bg-elevated"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      <Image
        src={resolveProductImage(src, slug)}
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className={cn(
          "object-cover transition-transform duration-300 ease-out-ui",
          isHovered ? "scale-[2.2]" : "scale-100"
        )}
        style={{
          transformOrigin: `${position.x}% ${position.y}%`,
        }}
      />
    </div>
  );
});
