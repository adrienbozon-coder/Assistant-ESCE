import { LiveConnectionState } from '../hooks/useMehelLive';

interface AcousticOrbProps {
  connectionState: LiveConnectionState;
  isModelSpeaking: boolean;
  micLevel: number;
  speakerLevel: number;
  isMuted: boolean;
}

export function AcousticOrb({
  connectionState,
  isModelSpeaking,
  micLevel,
  speakerLevel,
  isMuted,
}: AcousticOrbProps) {
  const isConnected = connectionState === 'connected';
  const activeLevel = isModelSpeaking ? speakerLevel : isMuted ? 0 : micLevel;
  const clamped = Math.min(1, Math.max(0, activeLevel));

  // Compositor-only transform scale driven by real audio RMS
  const outerScale = isConnected ? 1 + clamped * 0.22 : 1;
  const innerScale = isConnected ? 1 + clamped * 0.12 : 1;

  // 24 radial bars computed deterministically for a sober, architectural voice ring
  const bars = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx / 24) * Math.PI * 2;
    const harmonic = 0.65 + 0.35 * Math.sin(idx * 1.3);
    const barLength = isConnected ? 6 + clamped * 16 * harmonic : 4;
    const r1 = 36;
    const r2 = r1 + barLength;
    const x1 = 64 + Math.cos(angle) * r1;
    const y1 = 64 + Math.sin(angle) * r1;
    const x2 = 64 + Math.cos(angle) * r2;
    const y2 = 64 + Math.sin(angle) * r2;
    const stroke = isModelSpeaking
      ? '#5B3E8E'
      : isConnected
        ? '#1B5E4A'
        : '#CBD3CD';

    return { idx, x1, y1, x2, y2, stroke };
  });

  return (
    <div className="relative flex items-center justify-center w-32 h-32 select-none" aria-hidden="true">
      <div
        className="absolute inset-2 rounded-full transition-transform duration-100 ease-out"
        style={{
          transform: `scale(${outerScale})`,
          background: isModelSpeaking
            ? 'radial-gradient(circle, rgba(91,62,142,0.14) 0%, rgba(91,62,142,0) 70%)'
            : isConnected
              ? 'radial-gradient(circle, rgba(27,94,74,0.14) 0%, rgba(27,94,74,0) 70%)'
              : 'transparent',
        }}
      />

      <svg viewBox="0 0 128 128" className="w-32 h-32">
        <circle
          cx="64"
          cy="64"
          r="56"
          fill="none"
          stroke="#E2E6E0"
          strokeWidth="1"
        />
        {bars.map((bar) => (
          <line
            key={bar.idx}
            x1={bar.x1}
            y1={bar.y1}
            x2={bar.x2}
            y2={bar.y2}
            stroke={bar.stroke}
            strokeWidth="2"
            strokeLinecap="round"
            className="transition-colors duration-150"
          />
        ))}
        <circle
          cx="64"
          cy="64"
          r="28"
          fill={isModelSpeaking ? '#F3EFFA' : isConnected ? '#ECF4F0' : '#F2F4F1'}
          stroke={isModelSpeaking ? '#5B3E8E' : isConnected ? '#1B5E4A' : '#D5DBD6'}
          strokeWidth="1.5"
          style={{
            transformOrigin: '64px 64px',
            transform: `scale(${innerScale})`,
            transition: 'transform 100ms ease-out, fill 150ms ease, stroke 150ms ease',
          }}
        />
        <text
          x="64"
          y="68"
          textAnchor="middle"
          className="fill-[#141715] text-[13px] font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          M
        </text>
      </svg>
    </div>
  );
}
