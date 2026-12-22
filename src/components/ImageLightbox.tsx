import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ProjectMediaItem } from '../data/portfolio';

interface ImageLightboxProps {
  items: ProjectMediaItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
  projectTitle: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export function ImageLightbox({
  items,
  index,
  onClose,
  onChangeIndex,
  projectTitle,
}: ImageLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const shouldReduceMotion = useReducedMotion();

  const isOpen = index !== null && items.length > 0;
  const current = isOpen ? items[index] ?? items[0] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [index, isOpen]);

  useEffect(() => {
    if (!isOpen || index === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        e.stopPropagation();
        onChangeIndex((index - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.stopPropagation();
        onChangeIndex((index + 1) % items.length);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.5).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(MIN_ZOOM, Number((z - 0.5).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, index, items.length, hasMultiple, onClose, onChangeIndex]);

  const handleStepZoom = (delta: number) => {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((z + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    handleStepZoom(e.deltaY < 0 ? 0.25 : -0.25);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active || zoom <= 1) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.active = false;
    if (zoom <= 1 && hasMultiple && index !== null && Math.abs(dx) > 60) {
      if (dx < 0) {
        onChangeIndex((index + 1) % items.length);
      } else {
        onChangeIndex((index - 1 + items.length) % items.length);
      }
    }
  };

  const isLight = current?.src.includes('Q__2__154402b1') ?? false;

  return (
    <AnimatePresence>
      {isOpen && current && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen image viewer for ${projectTitle}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="fixed inset-0 z-[80] bg-black/92 flex flex-col justify-between p-3 sm:p-5 select-none"
        >
          {/* Top toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 px-2 py-1 text-white"
          >
            <div className="min-w-0">
              <p className="text-xs font-mono uppercase tracking-wider text-white/65 truncate">
                {projectTitle} · {index + 1} / {items.length}
              </p>
              <p className="text-sm font-semibold truncate">{current.caption}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleStepZoom(-0.5)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="w-9 h-9 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs tabular-nums min-w-[46px] text-center text-white/85">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleStepZoom(0.5)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="w-9 h-9 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                aria-label="Reset zoom"
                className="w-9 h-9 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close fullscreen preview"
                className="ml-1 w-9 h-9 rounded-full grid place-items-center bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main zoomable stage */}
          <div
            className="relative flex-1 flex items-center justify-center overflow-hidden my-2"
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((index - 1 + items.length) % items.length);
                }}
                aria-label="Previous screenshot"
                className="hidden sm:grid absolute left-2 z-10 w-11 h-11 rounded-full place-items-center bg-white/12 hover:bg-white/24 text-white border border-white/15 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.img
              key={current.id}
              src={current.src}
              alt={current.alt}
              draggable={false}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (zoom > 1) {
                  handleReset();
                } else {
                  setZoom(2);
                }
              }}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                cursor: zoom > 1 ? 'grab' : 'zoom-in',
              }}
              className={`max-w-full max-h-full object-contain rounded-[12px] shadow-[0_24px_80px_rgba(0,0,0,0.65)] transition-transform duration-75 ${
                isLight ? 'bg-white p-6' : ''
              }`}
            />

            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((index + 1) % items.length);
                }}
                aria-label="Next screenshot"
                className="hidden sm:grid absolute right-2 z-10 w-11 h-11 rounded-full place-items-center bg-white/12 hover:bg-white/24 text-white border border-white/15 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Bottom hint & thumbnail strip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-2 text-white/65"
          >
            <p className="text-[11px] font-mono">
              Scroll or double-click to zoom · Drag when zoomed · ←/→ to browse · Esc to close
            </p>
            {hasMultiple && (
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeIndex(idx)}
                    aria-label={`View image ${idx + 1}: ${item.caption}`}
                    className={`w-11 h-7 rounded-[6px] overflow-hidden border transition-all cursor-pointer shrink-0 ${
                      idx === index
                        ? 'border-[var(--accent)] ring-1 ring-[var(--accent)] opacity-100'
                        : 'border-white/20 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={item.src}
                      alt=""
                      className={`w-full h-full object-cover ${
                        item.src.includes('Q__2__154402b1') ? 'bg-white object-contain p-0.5' : ''
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
