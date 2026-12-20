import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  ambientBackdrop?: boolean;
  surface?: 'dark' | 'light';
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle = 'Visual Asset',
  priority = false,
  fit = 'cover',
  ambientBackdrop = false,
  surface = 'dark',
}: MediaFrameProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [hasError, setHasError] = useState(!src);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(!src);
    const img = imgRef.current;
    if (src && img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const isContain = fit === 'contain';
  const isLightSurface = surface === 'light';

  return (
    <div
      className={`relative overflow-hidden ${
        isLightSurface ? 'bg-[#FFFFFF]' : isContain ? 'bg-[#141418]' : 'bg-[var(--tint)]'
      } ${className}`}
    >
      {!hasError ? (
        <>
          {!isLoaded && (
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isLightSurface ? 'bg-[#F4F4F6]' : 'bg-[var(--tint-strong)]'
              }`}
            />
          )}
          {isContain && ambientBackdrop && !isLightSurface && isLoaded && (
            <>
              <img
                src={src}
                alt=""
                aria-hidden="true"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 saturate-110 pointer-events-none select-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#141418]/65 pointer-events-none"
              />
            </>
          )}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            className={`relative z-[1] w-full h-full ${
              isContain ? 'object-contain' : 'object-cover'
            } transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center bg-[var(--paper)]">
          <ImageOff className="w-5 h-5 text-[var(--muted)]" strokeWidth={1.5} />
          <span className="text-sm font-medium text-[var(--navy)]">{fallbackTitle}</span>
          <span className="text-xs text-[var(--muted)]">Asset unavailable</span>
        </div>
      )}
    </div>
  );
}
