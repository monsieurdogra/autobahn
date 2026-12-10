import { type Car, photo } from "@/lib/cars";

/** Responsive car photo: 480w + 800w webp, lazy by default. */
export function CarImage({
  car, i = 0, className = "", sizes = "(min-width: 1024px) 33vw, 100vw", eager, style, alt,
}: { car: Car; i?: number; className?: string; sizes?: string; eager?: boolean; style?: React.CSSProperties; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo(car, i)}
      srcSet={`${photo(car, i, "sm")} 480w, ${photo(car, i)} 800w`}
      sizes={sizes}
      alt={alt ?? (i === 0 ? `${car.year} ${car.name} ${car.variant}` : "")}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`object-cover ${className}`}
      style={style}
    />
  );
}
