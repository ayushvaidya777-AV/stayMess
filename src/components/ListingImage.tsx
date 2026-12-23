import { useEffect, useState } from 'react';
import { Home, UtensilsCrossed } from 'lucide-react';
import type { ListingType } from '../data';

interface ListingImageProps {
  src?: string;
  alt: string;
  type: ListingType;
  className?: string;
}

/**
 * Resilient image slot with a styled dark fallback if a photo is missing or fails to load.
 */
export function ListingImage({ src, alt, type, className = '' }: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    const isRoom = type === 'room';
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#232B3A] to-[#161B25] text-[#F5A623] ${className}`}
        role="img"
        aria-label={alt}
      >
        {isRoom ? (
          <Home className="h-9 w-9 opacity-85" aria-hidden="true" />
        ) : (
          <UtensilsCrossed className="h-9 w-9 opacity-85" aria-hidden="true" />
        )}
        <span className="text-xs font-medium text-[#9BA6B6]">
          {hasError ? 'Image could not load' : `No ${type} photo`}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
