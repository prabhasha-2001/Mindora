import type { MascotId, MascotMood } from '../data/gameMeta';

interface MascotProps {
  id: MascotId;
  mood?: MascotMood;
  size?: number;
  className?: string;
  label?: string;
}

const PALETTES: Record<
  MascotId,
  { fur: string; furDark: string; inner: string; muzzle: string; blush: string }
> = {
  fox: { fur: '#FFB37B', furDark: '#FF8A5B', inner: '#FFE0CC', muzzle: '#FFF5EB', blush: '#F472B6' },
  bunny: { fur: '#FBCFE8', furDark: '#F472B6', inner: '#FDF2F8', muzzle: '#FFFFFF', blush: '#FB7185' },
  owl: { fur: '#C4B5FD', furDark: '#8B5CF6', inner: '#EDE9FE', muzzle: '#FFFBEB', blush: '#F472B6' },
  panda: { fur: '#FFFFFF', furDark: '#E2E8F0', inner: '#475569', muzzle: '#FFFFFF', blush: '#F472B6' },
  squirrel: { fur: '#F59E0B', furDark: '#D97706', inner: '#FEF3C7', muzzle: '#FFFBEB', blush: '#FB7185' },
  cat: { fur: '#7DD3FC', furDark: '#38BDF8', inner: '#E0F2FE', muzzle: '#FFFFFF', blush: '#F472B6' },
};

export function Mascot({ id, mood = 'idle', size = 140, className = '', label }: MascotProps) {
  const p = PALETTES[id];
  const isSleeping = mood === 'sleep';
  const isHappy = mood === 'happy' || mood === 'celebrate';
  const isCurious = mood === 'curious';
  const isEncourage = mood === 'encourage';

  return (
    <div
      className={`mascot-wrap mascot-mood-${mood} ${className}`.trim()}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${id} mascot feeling ${mood}`}
    >
      <svg viewBox="0 0 120 120" className="mascot-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`fur-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.fur} />
            <stop offset="100%" stopColor={p.furDark} />
          </linearGradient>
          <radialGradient id={`halo-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EDE9FE" stopOpacity="0.15" />
          </radialGradient>
        </defs>

        {/* Soft glow ring */}
        <circle cx="60" cy="64" r="50" fill={`url(#halo-${id})`} />

        {/* Celebratory sparkles */}
        {mood === 'celebrate' && (
          <g className="mascot-sparkles">
            <path d="M18 28l2.5 5.5L26 36l-5.5 2.5L18 44l-2.5-5.5L10 36l5.5-2.5z" fill="#FBBF24" />
            <path d="M102 22l2 4.5L109 28.5l-4.5 2L102 35l-2-4.5L95 28.5l4.5-2z" fill="#F472B6" />
            <circle cx="94" cy="14" r="3" fill="#38BDF8" />
          </g>
        )}

        {/* Ears per species */}
        {id === 'bunny' ? (
          <g className="mascot-ears">
            <ellipse cx="42" cy="24" rx="11" ry="24" transform="rotate(-12 42 24)" fill={`url(#fur-${id})`} />
            <ellipse cx="42" cy="25" rx="6" ry="17" transform="rotate(-12 42 25)" fill={p.inner} />
            <ellipse cx="78" cy="24" rx="11" ry="24" transform="rotate(12 78 24)" fill={`url(#fur-${id})`} />
            <ellipse cx="78" cy="25" rx="6" ry="17" transform="rotate(12 78 25)" fill={p.inner} />
          </g>
        ) : id === 'panda' || id === 'squirrel' ? (
          <g className="mascot-ears">
            <circle cx="31" cy="36" r="14" fill={id === 'panda' ? '#334155' : `url(#fur-${id})`} />
            <circle cx="31" cy="36" r="8" fill={p.inner} />
            <circle cx="89" cy="36" r="14" fill={id === 'panda' ? '#334155' : `url(#fur-${id})`} />
            <circle cx="89" cy="36" r="8" fill={p.inner} />
          </g>
        ) : id === 'owl' ? (
          <g className="mascot-ears">
            <path d="M26 42 L22 18 L48 34 Z" fill={`url(#fur-${id})`} />
            <path d="M94 42 L98 18 L72 34 Z" fill={`url(#fur-${id})`} />
            <path d="M31 38 L29 25 L43 34 Z" fill={p.inner} />
            <path d="M89 38 L91 25 L77 34 Z" fill={p.inner} />
          </g>
        ) : (
          <g className="mascot-ears">
            <path d="M28 56 L22 20 L52 40 Z" fill={`url(#fur-${id})`} />
            <path d="M31 50 L28 29 L46 41 Z" fill={p.inner} />
            <path d="M92 56 L98 20 L68 40 Z" fill={`url(#fur-${id})`} />
            <path d="M89 50 L92 29 L74 41 Z" fill={p.inner} />
          </g>
        )}

        {/* Cute waving paw on happy/celebrate */}
        {(isHappy || isEncourage) && (
          <ellipse
            cx="96"
            cy="84"
            rx="10"
            ry="13"
            transform="rotate(-24 96 84)"
            fill={`url(#fur-${id})`}
            className="mascot-paw-wave"
          />
        )}

        {/* Body */}
        <ellipse cx="60" cy="96" rx="28" ry="18" fill={`url(#fur-${id})`} />
        <ellipse cx="60" cy="98" rx="16" ry="12" fill={p.muzzle} opacity="0.92" />

        {/* Head */}
        <ellipse cx="60" cy="63" rx="35" ry="29" fill={`url(#fur-${id})`} />

        {/* Panda eye patches */}
        {id === 'panda' && (
          <>
            <ellipse cx="44" cy="60" rx="11" ry="9" transform="rotate(-14 44 60)" fill="#334155" />
            <ellipse cx="76" cy="60" rx="11" ry="9" transform="rotate(14 76 60)" fill="#334155" />
          </>
        )}

        {/* Soft cheeks & muzzle */}
        <path
          d="M27 65 C30 85, 45 92, 60 92 C75 92, 90 85, 93 65 C84 62, 72 68, 60 66 C48 68, 36 62, 27 65 Z"
          fill={p.muzzle}
        />

        {/* Forehead star gem */}
        <path
          d="M60 36 L63.5 43 L70.5 46.5 L63.5 50 L60 57 L56.5 50 L49.5 46.5 L56.5 43 Z"
          fill="#FDE047"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Eyes */}
        {isSleeping ? (
          <g fill="none" stroke="#2D225A" strokeWidth="3.5" strokeLinecap="round">
            <path d="M38 62 Q45 67 52 62" />
            <path d="M68 62 Q75 67 82 62" />
          </g>
        ) : isHappy ? (
          <g fill="none" stroke="#2D225A" strokeWidth="3.8" strokeLinecap="round">
            <path d="M37 64 Q45 54 53 64" />
            <path d="M67 64 Q75 54 83 64" />
          </g>
        ) : (
          <g className="mascot-eyes">
            <circle cx="45" cy="61" r="7.5" fill="#2D225A" />
            <circle cx="75" cy="61" r="7.5" fill="#2D225A" />
            <circle cx="42.5" cy="58.2" r="2.7" fill="#FFFFFF" />
            <circle cx="72.5" cy="58.2" r="2.7" fill="#FFFFFF" />
            <circle cx="47.2" cy="63.5" r="1.2" fill="#FFFFFF" opacity="0.7" />
            <circle cx="77.2" cy="63.5" r="1.2" fill="#FFFFFF" opacity="0.7" />
          </g>
        )}

        {/* Curious eyebrow */}
        {isCurious && (
          <g fill="none" stroke="#2D225A" strokeWidth="2.8" strokeLinecap="round">
            <path d="M38 49 Q45 45 52 50" />
            <path d="M68 51 Q75 49 82 46" />
          </g>
        )}

        {/* Blush */}
        <ellipse cx="35" cy="72" rx="6" ry="3.5" fill={p.blush} opacity="0.48" />
        <ellipse cx="85" cy="72" rx="6" ry="3.5" fill={p.blush} opacity="0.48" />

        {/* Nose / Beak */}
        {id === 'owl' ? (
          <path d="M55 68 L65 68 L60 76 Z" fill="#F59E0B" />
        ) : (
          <ellipse cx="60" cy="70" rx="4.6" ry="3.4" fill="#2D225A" />
        )}

        {/* Mouth */}
        {mood === 'celebrate' ? (
          <path d="M50 76 Q60 89 70 76 Z" fill="#F43F5E" stroke="#2D225A" strokeWidth="2" />
        ) : isCurious ? (
          <circle cx="62" cy="79" r="3" fill="none" stroke="#2D225A" strokeWidth="2.5" />
        ) : isEncourage ? (
          <path d="M52 78 Q60 84 68 78" fill="none" stroke="#2D225A" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path d="M51 77 Q60 85 69 77" fill="none" stroke="#2D225A" strokeWidth="2.8" strokeLinecap="round" />
        )}

        {/* Sleeping Zzz */}
        {isSleeping && (
          <g className="mascot-zzz" fill="#7C5CFA" fontWeight="800" fontFamily="sans-serif">
            <text x="86" y="34" fontSize="14">Z</text>
            <text x="96" y="22" fontSize="11" opacity="0.75">z</text>
          </g>
        )}
      </svg>
    </div>
  );
}
