import { useCallback, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { cn } from '@/utils/format';

interface TiltProps {
  children: ReactNode;
  className?: string;
  /** Max rotation in degrees (default 10) */
  max?: number;
  /** Scale applied while hovering (default 1.02) */
  scale?: number;
  /** Enable glare highlight (default true) */
  glare?: boolean;
  /** Skip the transform entirely for nested cards inside tables */
  disabled?: boolean;
  style?: CSSProperties;
}

export function Tilt({
  children,
  className,
  max = 9,
  scale = 1.02,
  glare = true,
  disabled = false,
  style,
}: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<string>('');
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });
  const [hovering, setHovering] = useState(false);

  const handleMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const node = ref.current;
      if (!node || disabled) return;
      const rect = node.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * max * 2;
      const ry = (px - 0.5) * max * 2;
      setTransform(`perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`);
      setGlarePos({ x: px * 100, y: py * 100, opacity: 1 });
    },
    [disabled, max, scale],
  );

  const reset = useCallback(() => {
    setTransform('');
    setGlarePos((previous) => ({ ...previous, opacity: 0 }));
    setHovering(false);
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={reset}
      className={cn('card-tilt will-change-transform', className)}
      style={{ transform, transition: 'transform 0.18s ease-out', ...style }}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: hovering ? glarePos.opacity * 0.35 : 0,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgb(255 255 255 / 0.55), transparent 55%)`,
          }}
        />
      )}
    </div>
  );
}