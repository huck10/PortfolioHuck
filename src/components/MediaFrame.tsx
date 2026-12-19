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
        isLightSurface ? 'bg-[#F5F7FA]' : isContain ? 'bg-[#0B0B0E]' : 'bg-[#141417]'
      } ${className}`}
    >
      {!hasError ? (
        <>
          {!isLoaded && (
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isLightSurface
                  ? 'bg-[#EEF1F5]'
                  : 'bg-gradient-to-br from-[#18181C] via-[#121215] to-[#0E0E10]'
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
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 saturate-125 pointer-events-none select-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#0B0B0E]/65 pointer-events-none"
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
              isContain
                ? isLightSurface
                  ? 'object-contain'
                  : 'object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.6)]'
                : 'object-cover'
            } transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#18181C] via-[#121215] to-[#0A0A0B] border border-white/[0.06]">
          <ImageOff className="w-6 h-6 text-[#A8A49C]" strokeWidth={1.5} />
          <span className="font-sans text-sm font-medium text-[#F3F1ED]">{fallbackTitle}</span>
          <span className="text-xs text-[#8A8680]">Asset unavailable</span>
        </div>
      )}
    </div>
  );
}
