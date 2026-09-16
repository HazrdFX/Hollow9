import React, { useMemo } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
} from '../../types';
import {
  AlertTriangle,
  Lock,
  WifiOff,
  CheckCircle,
  FileText,
  Search,
  Activity,
  Cpu,
} from 'lucide-react';

interface AvatarVisualProps {
  avatar: AvatarConfig;
  runtimeState: AvatarRuntimeState;
  settings: AvatarSettings;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
  className?: string;
  onClick?: () => void;
}

export const AvatarVisual: React.FC<AvatarVisualProps> = ({
  avatar,
  runtimeState,
  settings,
  size = settings.size,
  className = '',
  onClick,
}) => {
  const { state, expression, audioAmplitude, isSpeaking, isListening, progressPercent } = runtimeState;
  const isReducedMotion = settings.reducedMotion;
  const primaryColor = settings.accentColor || avatar.colors.primary;
  const secondaryColor = avatar.colors.secondary;
  const accentColor = avatar.colors.accent;
  const glowColor = avatar.colors.glow;

  // Size configurations
  const dimensions = useMemo(() => {
    switch (size) {
      case 'small':
        return { width: 96, height: 96, boxSize: 'w-24 h-24', scale: 0.5 };
      case 'medium':
        return { width: 180, height: 180, boxSize: 'w-44 h-44 sm:w-48 sm:h-48', scale: 0.9 };
      case 'large':
        return { width: 260, height: 260, boxSize: 'w-64 h-64 sm:w-72 sm:h-72', scale: 1.3 };
      case 'fullscreen':
        return { width: 340, height: 340, boxSize: 'w-72 h-72 sm:w-96 sm:h-96', scale: 1.7 };
    }
  }, [size]);

  // Dynamic eye shapes and colors based on expression and state
  const eyeProps = useMemo(() => {
    let scaleY = 1;
    let scaleX = 1;
    let color = primaryColor;
    let glow = glowColor;

    if (state === 'halted') {
      return { height: 2, rx: 1, color: '#f43f5e', glow: '#ef4444', opacity: 0.4 };
    }
    if (state === 'error') {
      return { height: 4, rx: 1, color: '#f97316', glow: '#ea580c', opacity: 0.8 };
    }
    if (state === 'listening') {
      scaleY = 1.35;
      color = '#38bdf8';
      glow = '#0284c7';
    } else if (state === 'thinking') {
      scaleY = 0.7;
      color = '#c084fc';
      glow = '#a855f7';
    } else if (state === 'success') {
      scaleY = 0.8;
      color = '#34d399';
      glow = '#10b981';
    }

    switch (expression) {
      case 'happy':
        scaleY = 0.7;
        scaleX = 1.1;
        break;
      case 'curious':
        scaleY = 1.25;
        break;
      case 'focused':
        scaleY = 0.6;
        scaleX = 1.2;
        break;
      case 'surprised':
        scaleY = 1.4;
        scaleX = 1.2;
        break;
      case 'concerned':
        scaleY = 0.8;
        break;
      case 'confident':
        scaleY = 0.9;
        scaleX = 1.1;
        break;
      default:
        break;
    }

    const eyeHeight = Math.max(2, Math.round(6 * scaleY));
    const eyeWidth = Math.max(3, Math.round(8 * scaleX));

    return {
      height: eyeHeight,
      width: eyeWidth,
      rx: 1.5,
      color,
      glow,
      opacity: 1,
    };
  }, [expression, state, primaryColor, glowColor]);

  // Audio bounce calculation for mouth/core
  const audioBounce = isSpeaking || isListening ? Math.min(18, (audioAmplitude / 100) * 16) : 0;

  // Background aura style
  const auraGlow = state === 'halted'
    ? 'rgba(239, 68, 68, 0.15)'
    : state === 'error'
    ? 'rgba(249, 115, 22, 0.2)'
    : state === 'listening'
    ? 'rgba(56, 189, 248, 0.35)'
    : state === 'thinking'
    ? 'rgba(168, 85, 247, 0.3)'
    : state === 'success'
    ? 'rgba(16, 185, 129, 0.35)'
    : 'rgba(0, 240, 255, 0.2)';

  return (
    <div
      onClick={onClick}
      id={`avatar-visual-${avatar.id}`}
      className={`relative flex items-center justify-center select-none group transition-all duration-300 ${dimensions.boxSize} ${className}`}
      style={{
        filter: `drop-shadow(0 0 20px ${auraGlow})`,
      }}
    >
      {/* Background Matrix / Hologram FX (disabled in reduced motion) */}
      {!isReducedMotion && settings.holographicEffects && (
        <div className="absolute inset-0 rounded-full opacity-20 pointer-events-none overflow-hidden">
          <div
            className="w-full h-full animate-spin"
            style={{
              animationDuration: '24s',
              background: `radial-gradient(circle, ${auraGlow} 0%, transparent 70%)`,
            }}
          />
        </div>
      )}

      {/* Orbiting Research Elements when in RESEARCHING state */}
      {state === 'researching' && !isReducedMotion && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div
            className="w-full h-full border border-dashed border-cyan-500/40 rounded-full animate-spin"
            style={{ animationDuration: '8s' }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 bg-cyan-950 border border-cyan-400 p-1 rounded">
              <Search className="w-2.5 h-2.5 text-cyan-300" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-cyan-950 border border-cyan-400 p-1 rounded">
              <FileText className="w-2.5 h-2.5 text-cyan-300" />
            </div>
          </div>
        </div>
      )}

      {/* Progress ring when in EXECUTING state */}
      {state === 'executing' && (
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="46"
            stroke="rgba(6, 182, 212, 0.15)"
            strokeWidth="3"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r="46"
            stroke="#00f0ff"
            strokeWidth="3"
            strokeDasharray={289}
            strokeDashoffset={289 - (289 * (progressPercent || 65)) / 100}
            strokeLinecap="round"
            fill="none"
            className="transition-all duration-300"
          />
        </svg>
      )}

      {/* Audio Reactive Waveform Rings when listening */}
      {state === 'listening' && !isReducedMotion && settings.audioReactive && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div
            className="rounded-full border border-cyan-400/50 animate-ping"
            style={{
              width: `${75 + audioBounce * 1.5}%`,
              height: `${75 + audioBounce * 1.5}%`,
              animationDuration: '1.8s',
            }}
          />
        </div>
      )}

      {/* MAIN AVATAR SVG CANVAS */}
      <svg
        viewBox="0 0 120 120"
        className={`w-full h-full relative z-10 transition-transform duration-300 ${
          isReducedMotion
            ? ''
            : state === 'listening'
            ? 'scale-105'
            : state === 'thinking'
            ? 'scale-95'
            : isSpeaking
            ? 'scale-102'
            : ''
        }`}
        style={{
          transform: !isReducedMotion && settings.idleMovement && state === 'idle'
            ? 'translateY(1.5px)'
            : undefined,
          shapeRendering: avatar.style === '8-bit' || avatar.style === 'pixel' ? 'crispEdges' : 'geometricPrecision',
        }}
      >
        <defs>
          <filter id={`glow-${avatar.id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="pixelate">
            <feMorphology operator="dilate" radius="0.5" />
          </filter>
          <linearGradient id={`grad-hood-${avatar.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081020" />
            <stop offset="100%" stopColor="#03060a" />
          </linearGradient>
          <linearGradient id={`grad-crystal-${avatar.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* RENDER BY PRESET ARCHETYPE */}
        {renderAvatarGraphic(
          avatar.preset,
          primaryColor,
          secondaryColor,
          accentColor,
          glowColor,
          eyeProps,
          audioBounce,
          state,
          isReducedMotion
        )}

        {/* Glitch Particles overlay */}
        {!isReducedMotion && settings.particles && state !== 'halted' && (
          <g opacity="0.7">
            <rect x="22" y="28" width="2" height="2" fill={primaryColor} className="animate-pulse" />
            <rect x="94" y="34" width="2" height="2" fill={accentColor} className="animate-ping" />
            <rect x="18" y="80" width="3" height="1.5" fill={secondaryColor} />
            <rect x="98" y="76" width="2" height="2" fill={primaryColor} />
          </g>
        )}
      </svg>

      {/* SYSTEM STATE OVERLAY BADGES */}
      {state === 'halted' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-rose-950/40 backdrop-blur-[2px] rounded-xl border border-rose-600/60 p-2 text-center animate-pulse">
          <Lock className="w-6 h-6 text-rose-400 mb-1" />
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-rose-200">
            SYSTEM HALTED
          </span>
          <span className="text-[8px] font-mono text-rose-300/80">KILL SWITCH ACTIVE</span>
        </div>
      )}

      {state === 'offline' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-[1px] rounded-xl border border-slate-700 p-2 text-center">
          <WifiOff className="w-5 h-5 text-amber-400 mb-1" />
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-200">
            OFFLINE MODE
          </span>
        </div>
      )}

      {state === 'error' && (
        <div className="absolute -top-1 -right-1 z-20 bg-rose-600 text-slate-950 p-1 rounded-full shadow-lg animate-bounce">
          <AlertTriangle className="w-3.5 h-3.5 text-slate-950" />
        </div>
      )}

      {state === 'success' && (
        <div className="absolute -top-1 -right-1 z-20 bg-emerald-500 text-slate-950 p-1 rounded-full shadow-lg">
          <CheckCircle className="w-3.5 h-3.5 text-slate-950" />
        </div>
      )}
    </div>
  );
};

// Sub-renderer for each avatar preset graphic
function renderAvatarGraphic(
  preset: string,
  primary: string,
  secondary: string,
  accent: string,
  glow: string,
  eye: { height: number; width: number; rx: number; color: string; glow: string; opacity: number },
  audioBounce: number,
  state: string,
  reducedMotion: boolean
) {
  switch (preset) {
    case 'phantum':
    default:
      // PHANTUM: 8-Bit Cyber Hooded Phantom
      return (
        <g>
          {/* Subtle Outer Cloak Aura */}
          <path
            d="M 60 12 C 40 12 28 26 26 50 C 24 74 34 94 40 106 C 48 102 54 105 60 101 C 66 105 72 102 80 106 C 86 94 96 74 94 50 C 92 26 80 12 60 12 Z"
            fill="none"
            stroke={primary}
            strokeWidth="1.2"
            strokeDasharray={state === 'thinking' ? '4 2' : 'none'}
            opacity="0.6"
          />

          {/* Hood Shape (8-bit stepped pixel geometry) */}
          <path
            d="M 60 14 
               L 72 16 L 80 22 L 86 32 L 88 44 L 90 60 L 92 78 L 86 94 L 80 102 
               L 74 98 L 68 102 L 60 98 L 52 102 L 46 98 L 40 102 L 34 94 
               L 28 78 L 30 60 L 32 44 L 34 32 L 40 22 L 48 16 Z"
            fill="#050a14"
            stroke={secondary}
            strokeWidth="1.5"
          />

          {/* Hood Rim Highlight / Neon Trim */}
          <path
            d="M 40 22 L 48 16 L 60 14 L 72 16 L 80 22 L 86 32 L 88 48 L 78 40 L 60 38 L 42 40 L 32 48 L 34 32 Z"
            fill="none"
            stroke={primary}
            strokeWidth="1.5"
            opacity="0.8"
          />

          {/* Shadowed Face Recess (Dark Void) */}
          <polygon
            points="38,44 82,44 86,64 74,80 60,84 46,80 34,64"
            fill="#020408"
            stroke="#0f172a"
            strokeWidth="1"
          />

          {/* Pixelated Shoulder folds */}
          <line x1="34" y1="78" x2="48" y2="92" stroke={accent} strokeWidth="1.5" opacity="0.7" />
          <line x1="86" y1="78" x2="72" y2="92" stroke={accent} strokeWidth="1.5" opacity="0.7" />

          {/* Glowing 8-bit Eyes */}
          <g opacity={eye.opacity}>
            {/* Left Eye */}
            <rect
              x={48 - Math.round(eye.width / 2)}
              y={58 - Math.round(eye.height / 2)}
              width={eye.width}
              height={eye.height}
              rx={eye.rx}
              fill={eye.color}
              style={{ filter: `drop-shadow(0 0 3px ${eye.glow})` }}
            />
            {/* Right Eye */}
            <rect
              x={72 - Math.round(eye.width / 2)}
              y={58 - Math.round(eye.height / 2)}
              width={eye.width}
              height={eye.height}
              rx={eye.rx}
              fill={eye.color}
              style={{ filter: `drop-shadow(0 0 3px ${eye.glow})` }}
            />

            {/* Inner pupil reflection */}
            <rect
              x={48 - Math.round(eye.width / 2) + 1}
              y={58 - Math.round(eye.height / 2) + 1}
              width="2"
              height="2"
              fill="#ffffff"
              opacity="0.9"
            />
            <rect
              x={72 - Math.round(eye.width / 2) + 1}
              y={58 - Math.round(eye.height / 2) + 1}
              width="2"
              height="2"
              fill="#ffffff"
              opacity="0.9"
            />
          </g>

          {/* Voice Speech Audio Reactive Pulse under chin */}
          {audioBounce > 0 && (
            <line
              x1={60 - audioBounce * 0.8}
              y1="72"
              x2={60 + audioBounce * 0.8}
              y2="72"
              stroke={primary}
              strokeWidth="2"
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 4px ${primary})` }}
            />
          )}

          {/* Floating Pixel Blocks on Cloak Hem */}
          <rect x="42" y="99" width="4" height="4" fill={primary} opacity="0.8" />
          <rect x="58" y="97" width="4" height="4" fill={secondary} opacity="0.8" />
          <rect x="74" y="99" width="4" height="4" fill={accent} opacity="0.8" />
        </g>
      );

    case 'nexus':
      // NEXUS: Crystalline Geometric Intelligence
      return (
        <g>
          {/* Outer Ring Telemetry */}
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke={primary}
            strokeWidth="1"
            strokeDasharray="6 3"
            opacity="0.4"
          />
          <circle
            cx="60"
            cy="60"
            r="36"
            fill="none"
            stroke={secondary}
            strokeWidth="0.8"
            opacity="0.5"
          />

          {/* Faceted Crystal Core Polygon */}
          <polygon
            points="60,20 88,40 88,80 60,100 32,80 32,40"
            fill="#0d081f"
            stroke={primary}
            strokeWidth="1.5"
          />
          {/* Inner Facet Lines */}
          <line x1="60" y1="20" x2="60" y2="100" stroke={secondary} strokeWidth="1" opacity="0.6" />
          <line x1="88" y1="40" x2="32" y2="80" stroke={secondary} strokeWidth="1" opacity="0.6" />
          <line x1="32" y1="40" x2="88" y2="80" stroke={secondary} strokeWidth="1" opacity="0.6" />

          {/* Central Prismatic Node */}
          <circle
            cx="60"
            cy="60"
            r={10 + audioBounce * 0.4}
            fill={primary}
            opacity="0.85"
            style={{ filter: `drop-shadow(0 0 6px ${glow})` }}
          />

          {/* Crystalline Optical Aperture Eyes */}
          <circle cx="52" cy="56" r={eye.height * 0.6} fill="#ffffff" />
          <circle cx="68" cy="56" r={eye.height * 0.6} fill="#ffffff" />
        </g>
      );

    case 'owl':
      // OWL: Cybernetic Neon Owl
      return (
        <g>
          {/* Mechanical Ears */}
          <polygon points="36,44 26,18 46,30" fill="#04120e" stroke={primary} strokeWidth="1.5" />
          <polygon points="84,44 94,18 74,30" fill="#04120e" stroke={primary} strokeWidth="1.5" />

          {/* Head Chassis */}
          <rect x="32" y="28" width="56" height="56" rx="8" fill="#061814" stroke={secondary} strokeWidth="1.5" />

          {/* Large Optical Visor Sensor Rings */}
          <circle cx="46" cy="54" r="14" fill="#020a08" stroke={primary} strokeWidth="2" />
          <circle cx="74" cy="54" r="14" fill="#020a08" stroke={primary} strokeWidth="2" />

          {/* Glowing Optical Reticle Iris */}
          <circle
            cx="46"
            cy="54"
            r={Math.max(3, eye.height)}
            fill={eye.color}
            style={{ filter: `drop-shadow(0 0 4px ${primary})` }}
          />
          <circle
            cx="74"
            cy="54"
            r={Math.max(3, eye.height)}
            fill={eye.color}
            style={{ filter: `drop-shadow(0 0 4px ${primary})` }}
          />

          {/* Beak / Data Node */}
          <polygon points="60,62 55,72 65,72" fill={accent} />
          {audioBounce > 0 && <line x1="56" y1="76" x2="64" y2="76" stroke={primary} strokeWidth="2" />}
        </g>
      );

    case 'android':
      // ANDROID: Futuristic Machine Companion
      return (
        <g>
          {/* Antenna */}
          <line x1="60" y1="16" x2="60" y2="28" stroke={primary} strokeWidth="2" />
          <circle cx="60" cy="14" r="4" fill={accent} className="animate-pulse" />

          {/* Head Capsule */}
          <rect x="30" y="28" width="60" height="50" rx="14" fill="#0b172a" stroke={primary} strokeWidth="2" />

          {/* Face Visor Display */}
          <rect x="36" y="36" width="48" height="34" rx="8" fill="#030814" stroke={secondary} strokeWidth="1" />

          {/* LED Eyes */}
          <circle cx="48" cy="48" r={eye.height * 0.7} fill={eye.color} />
          <circle cx="72" cy="48" r={eye.height * 0.7} fill={eye.color} />

          {/* LED Smile or Speech Bar */}
          <path
            d={audioBounce > 2 ? `M 50 60 Q 60 ${60 + audioBounce * 0.6} 70 60` : 'M 52 60 Q 60 64 68 60'}
            fill="none"
            stroke={eye.color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );

    case 'wolf':
      // WOLF: Cyber-Wolf
      return (
        <g>
          {/* Wolf Ears */}
          <polygon points="34,44 24,14 44,28" fill="#070e24" stroke={primary} strokeWidth="1.5" />
          <polygon points="86,44 96,14 76,28" fill="#070e24" stroke={primary} strokeWidth="1.5" />

          {/* Angular Snout / Jaws */}
          <polygon points="40,32 80,32 76,64 60,86 44,64" fill="#040817" stroke={secondary} strokeWidth="1.5" />

          {/* Glowing Slit Eyes */}
          <polygon points="44,48 54,46 52,52 42,54" fill={eye.color} />
          <polygon points="76,48 66,46 68,52 78,54" fill={eye.color} />

          {/* Muzzle Core */}
          <polygon points="56,76 64,76 60,82" fill={accent} />
          {audioBounce > 0 && <line x1="54" y1="84" x2="66" y2="84" stroke={primary} strokeWidth="2" />}
        </g>
      );

    case 'orbit':
      // ORBIT: Astronaut Helmet
      return (
        <g>
          {/* Helmet Outline */}
          <circle cx="60" cy="58" r="38" fill="#040c17" stroke={secondary} strokeWidth="2" />
          {/* Visor Bubble */}
          <ellipse cx="60" cy="58" rx="28" ry="22" fill="#021526" stroke={primary} strokeWidth="2" />

          {/* Telemetry Reticle in Visor */}
          <line x1="36" y1="58" x2="42" y2="58" stroke={accent} strokeWidth="1" />
          <line x1="78" y1="58" x2="84" y2="58" stroke={accent} strokeWidth="1" />

          {/* Ocular Visor HUD Glow */}
          <ellipse
            cx="60"
            cy="58"
            rx="18"
            ry="10"
            fill="none"
            stroke={eye.color}
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 4px ${primary})` }}
          />

          {/* Orbital Orbit Ring */}
          <ellipse
            cx="60"
            cy="58"
            rx="46"
            ry="14"
            fill="none"
            stroke={primary}
            strokeWidth="1"
            strokeDasharray="4 4"
            transform="rotate(-25 60 58)"
            opacity="0.7"
          />
        </g>
      );

    case 'tree':
      // TREE: Bio-Synapse
      return (
        <g>
          {/* Synapse Trunk */}
          <line x1="60" y1="94" x2="60" y2="56" stroke={secondary} strokeWidth="4" strokeLinecap="round" />
          {/* Synaptic Branches */}
          <line x1="60" y1="64" x2="36" y2="40" stroke={primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="64" x2="84" y2="40" stroke={primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="52" x2="60" y2="28" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="40" x2="24" y2="26" stroke={primary} strokeWidth="1.5" />
          <line x1="84" y1="40" x2="96" y2="26" stroke={primary} strokeWidth="1.5" />

          {/* Synapsing Energy Nodes */}
          <circle cx="24" cy="26" r="4" fill={accent} className="animate-pulse" />
          <circle cx="60" cy="28" r="5" fill={primary} className="animate-pulse" />
          <circle cx="96" cy="26" r="4" fill={accent} className="animate-pulse" />
          <circle cx="60" cy="60" r={6 + audioBounce * 0.4} fill={eye.color} />
        </g>
      );

    case 'human':
      // HUMAN: Cyber-Operator
      return (
        <g>
          {/* Head & Jaw Silhouette */}
          <path
            d="M 40 36 C 40 22 80 22 80 36 L 78 62 L 68 84 L 52 84 L 42 62 Z"
            fill="#0f0714"
            stroke={secondary}
            strokeWidth="1.5"
          />
          {/* Cybernetic Ocular Eyepiece on Right */}
          <circle cx="68" cy="48" r="8" fill="#1e0b24" stroke={primary} strokeWidth="1.5" />
          <circle cx="68" cy="48" r="3" fill={accent} />
          {/* Left Human/Augmented Eye */}
          <ellipse cx="50" cy="48" rx="4" ry={eye.height * 0.6} fill={eye.color} />

          {/* Neural Collar / Cyberware Neck Jack */}
          <path d="M 48 84 L 44 98 L 76 98 L 72 84" fill="#08020b" stroke={primary} strokeWidth="1" />
          {audioBounce > 0 && <line x1="54" y1="68" x2="66" y2="68" stroke={primary} strokeWidth="2" />}
        </g>
      );

    case 'dragon':
      // DRAGON: Cyber-Dragon
      return (
        <g>
          {/* Cyber Horns */}
          <polygon points="40,36 18,16 38,24" fill="#1c0a04" stroke={accent} strokeWidth="1.5" />
          <polygon points="80,36 102,16 82,24" fill="#1c0a04" stroke={accent} strokeWidth="1.5" />

          {/* Snout & Crest */}
          <polygon points="44,28 76,28 84,60 60,94 36,60" fill="#140602" stroke={primary} strokeWidth="2" />

          {/* Sharp Slit Eyes */}
          <polygon points="46,46 56,44 54,50 44,52" fill={eye.color} />
          <polygon points="74,46 64,44 66,50 76,52" fill={eye.color} />

          {/* Plasma Fire Core in Jaw */}
          <polygon
            points="54,76 66,76 60,86"
            fill={primary}
            style={{ filter: `drop-shadow(0 0 6px ${accent})` }}
          />
        </g>
      );
  }
}
