import { cn } from '@/utils/format';

interface AuroraBackgroundProps {
  className?: string;
  dense?: boolean;
}

/**
 * Deep-space animated background with slow-drift aurora orbs, a perspective
 * mesh grid and floating rings. Rendered fixed so it stays behind content.
 */
export function AuroraBackground({ className, dense = true }: AuroraBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('aurora-scene fixed inset-0 z-0', className)}
    >
      {/* aurora orbs */}
      <div className="aurora-orb left-[-10%] top-[-12%] h-[42rem] w-[42rem] bg-brand-600/40 animate-aurora-1" />
      <div className="aurora-orb bottom-[-18%] right-[-8%] h-[38rem] w-[38rem] bg-violet-600/30 animate-aurora-2" />
      <div className="aurora-orb left-[35%] top-[45%] h-[30rem] w-[30rem] bg-cyan-500/20 animate-aurora-3" />

      {/* perspective mesh grid */}
      <div
        className="absolute inset-0"
        style={{
          perspective: '600px',
          transform: 'rotateX(58deg) scale(1.35)',
          transformOrigin: '50% 0%',
          opacity: 0.45,
          backgroundImage:
            'linear-gradient(rgb(139 92 246 / 0.14) 1px, transparent 1px), linear-gradient(90deg, rgb(139 92 246 / 0.14) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          maskImage: 'radial-gradient(ellipse 90% 65% at 50% -5%, black 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 65% at 50% -5%, black 35%, transparent 100%)',
        }}
      />

      {/* floating rings for 3D depth */}
      {dense && (
        <>
          <div className="float-ring left-[8%] top-[18%] h-72 w-72 animate-float-slow" style={{ ['--float-rotate' as string]: '18deg' }} />
          <div
            className="float-ring bottom-[14%] right-[6%] h-96 w-96 animate-float-slow"
            style={{ ['--float-rotate' as string]: '-12deg', animationDelay: '-3s', borderColor: 'rgb(34 211 238 / 0.16)' }}
          />
          <div
            className="float-ring left-[42%] top-[62%] h-40 w-40 animate-float-slow"
            style={{ ['--float-rotate' as string]: '6deg', animationDelay: '-6s', borderColor: 'rgb(255 255 255 / 0.08)' }}
          />
        </>
      )}

      {/* vignette + noise-ish radial top light */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(700px 360px at 50% -5%, rgb(63 110 240 / 0.12), transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, transparent, rgb(5 6 15 / 0.55))' }}
      />
    </div>
  );
}

export default AuroraBackground;