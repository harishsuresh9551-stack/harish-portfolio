import { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  disabled: boolean;
}

export function CustomCursor({ disabled }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      document.body.classList.remove('custom-cursor-active');
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    document.body.classList.add('custom-cursor-active');
    let rafId = 0;
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      setActive(true);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button',
      );
      if (target) {
        const custom = target.getAttribute('data-cursor');
        setLabel(custom ?? '');
      } else {
        setLabel(null);
      }
    };

    const onLeave = () => setActive(false);

    const tick = () => {
      pos.x += (pos.tx - pos.x) * 0.22;
      pos.y += (pos.ty - pos.y) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.tx}px, ${pos.ty}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [disabled]);

  if (disabled) return null;

  const isHovering = label !== null;
  const hasText = Boolean(label && label.length > 0);

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[70] hidden md:block">
      <div
        ref={ringRef}
        className={`fixed -top-4 -left-4 flex items-center justify-center rounded-full border transition-[width,height,opacity,background-color,border-color] duration-200 ${
          !active ? 'opacity-0' : 'opacity-100'
        } ${
          hasText
            ? '-top-6 -left-6 h-14 w-14 border-white bg-white text-black'
            : isHovering
              ? '-top-5 -left-5 h-10 w-10 border-white/80 bg-white/10'
              : 'h-8 w-8 border-white/35 bg-transparent'
        }`}
      >
        {hasText && (
          <span className="font-mono text-[9px] font-semibold tracking-wider text-black uppercase">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className={`fixed -top-1 -left-1 h-2 w-2 rounded-full bg-white transition-opacity duration-150 ${
          !active || hasText ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
