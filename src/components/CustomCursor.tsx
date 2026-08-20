import React, { useEffect, useState } from 'react';

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trailingPos, setTrailingPos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only show custom cursor on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const onMouseMove = (e: MouseEvent) => {
      setIsVisible(true);
      setPosition({ x: e.clientX, y: e.clientY });
    };

    const onMouseDown = () => setIsClicked(true);
    const onMouseUp = () => setIsClicked(false);

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    const checkHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      const clickable = target.closest('button, a, input, textarea, select, [role="button"], .cursor-pointer, summary');
      setIsHovered(!!clickable);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousemove', checkHover);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    let animFrame: number;
    const smoothFollow = () => {
      setTrailingPos(prev => {
        const dx = position.x - prev.x;
        const dy = position.y - prev.y;
        return {
          x: prev.x + dx * 0.25,
          y: prev.y + dy * 0.25,
        };
      });
      animFrame = requestAnimationFrame(smoothFollow);
    };

    animFrame = requestAnimationFrame(smoothFollow);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousemove', checkHover);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      cancelAnimationFrame(animFrame);
    };
  }, [position.x, position.y]);

  if (!isVisible) return null;

  return (
    <>
      {/* Outer subtle glow ring */}
      <div
        className="pointer-events-none fixed z-[9999] transition-transform duration-100 ease-out hidden md:block"
        style={{
          left: `${trailingPos.x}px`,
          top: `${trailingPos.y}px`,
          transform: `translate(-50%, -50%) scale(${isClicked ? 0.7 : isHovered ? 1.6 : 1})`,
        }}
      >
        <div
          className={`rounded-full border transition-all duration-200 ${
            isHovered
              ? 'h-9 w-9 border-emerald-400/80 bg-emerald-400/10 shadow-[0_0_15px_rgba(16,185,129,0.35)]'
              : 'h-7 w-7 border-emerald-500/40 bg-emerald-500/5'
          }`}
        />
      </div>

      {/* Center precise vibrant dot */}
      <div
        className="pointer-events-none fixed z-[10000] hidden md:block"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: `translate(-50%, -50%) scale(${isClicked ? 0.6 : isHovered ? 1.3 : 1})`,
          transition: 'transform 0.08s ease-out',
        }}
      >
        <div
          className={`h-2 w-2 rounded-full transition-colors duration-150 ${
            isHovered
              ? 'bg-emerald-300 shadow-[0_0_8px_#34d399]'
              : 'bg-emerald-400 shadow-[0_0_6px_#10b981]'
          }`}
        />
      </div>
    </>
  );
}
