import Image from "next/image";
import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  hover = true,
  glass = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-card",
        glass
          ? "liquid-glass-card"
          : "border border-line bg-surface shadow-card",
        hover &&
          "transition-[transform,border-color,box-shadow] duration-250 ease-out-ui [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardImage({
  src,
  alt,
  aspectRatio = "square",
}: {
  src: string;
  alt: string;
  aspectRatio?: "square" | "portrait" | "landscape";
}) {
  const ratios = {
    square: "aspect-square",
    portrait: "aspect-[3/4]",
    landscape: "aspect-[4/3]",
  };
  return (
    <div className={cn("relative overflow-hidden bg-elevated", ratios[aspectRatio])}>
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover transition-transform duration-500 ease-editorial [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04]"
        sizes="(max-width: 768px) 50vw, 25vw"
      />
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("p-card-p-sm md:p-card-p", className)}>{children}</div>;
}
