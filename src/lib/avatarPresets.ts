import { AvatarConfig, AvatarSettings } from '../types';

export const DEFAULT_AVATAR_PRESETS: AvatarConfig[] = [
  {
    id: 'phantum',
    name: 'PHANTUM',
    preset: 'phantum',
    description: 'Futuristic neon pixelated 8-bit digital phantom — default HOLLOW9 interface.',
    style: '8-bit',
    colors: {
      primary: '#00f0ff', // Neon cyan
      secondary: '#3b82f6', // Electric blue
      accent: '#ec4899', // Magenta highlights
      glow: '#8b5cf6', // Violet aura
      faceBg: '#05070d',
      eyes: '#00f0ff',
    },
    animations: {
      intensity: 75,
      idleMovement: true,
      glitchAmount: 35,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'curious', 'focused', 'happy', 'concerned', 'surprised', 'confident', 'processing'],
    voiceProfile: {
      pitch: 0.95,
      rate: 1.05,
      accentTone: 'Atmospheric Synthesized',
    },
    personalityProfile: 'calm',
    capabilities: [
      'Voice Synthesis',
      'Real-time Audio Reactive',
      'Glitch & Pixel Dynamics',
      'Subtle Cloak Distortion',
      'Context Memory Reflection',
    ],
  },
  {
    id: 'nexus',
    name: 'NEXUS Core',
    preset: 'nexus',
    description: 'Crystalline geometric intelligence and central orchestration matrix.',
    style: 'crystalline',
    colors: {
      primary: '#a855f7', // Violet crystal
      secondary: '#06b6d4', // Cyan refraction
      accent: '#f43f5e', // Rose focal point
      glow: '#7c3aed',
      faceBg: '#090514',
      eyes: '#e879f9',
    },
    animations: {
      intensity: 80,
      idleMovement: true,
      glitchAmount: 20,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'focused', 'confident', 'processing'],
    voiceProfile: {
      pitch: 1.0,
      rate: 1.0,
      accentTone: 'Harmonic Crystal',
    },
    personalityProfile: 'analytical',
    capabilities: ['Multi-Agent Telemetry', 'Tesseract Rotation', 'Prismatic Refraction'],
    agentAssociation: 'NEXUS',
  },
  {
    id: 'owl',
    name: 'CYBER-OWL',
    preset: 'owl',
    description: 'Cybernetic neon owl with high-precision optical scanning telemetry.',
    style: 'cyberpunk',
    colors: {
      primary: '#10b981', // Emerald
      secondary: '#06b6d4', // Cyan
      accent: '#fbbf24', // Amber ocular
      glow: '#059669',
      faceBg: '#04100c',
      eyes: '#34d399',
    },
    animations: {
      intensity: 65,
      idleMovement: true,
      glitchAmount: 15,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'curious', 'focused', 'surprised', 'processing'],
    voiceProfile: {
      pitch: 1.1,
      rate: 1.1,
      accentTone: 'Crisp Analytical',
    },
    personalityProfile: 'analytical',
    capabilities: ['Perimeter Scanning', 'Optical Zoom Glitch', 'Adaptive Iris'],
  },
  {
    id: 'android',
    name: 'UNIT-9 ANDROID',
    preset: 'android',
    description: 'Friendly futuristic Android-inspired machine intelligence.',
    style: 'robotic',
    colors: {
      primary: '#38bdf8', // Light blue
      secondary: '#a7f3d0', // Mint
      accent: '#f59e0b', // Amber status light
      glow: '#0284c7',
      faceBg: '#081424',
      eyes: '#38bdf8',
    },
    animations: {
      intensity: 70,
      idleMovement: true,
      glitchAmount: 10,
      particles: true,
      holographicEffects: false,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'happy', 'curious', 'confident', 'surprised'],
    voiceProfile: {
      pitch: 1.15,
      rate: 1.05,
      accentTone: 'Warm Robotic',
    },
    personalityProfile: 'friendly',
    capabilities: ['Facial Display Array', 'Antenna Pulse', 'Friendly Demeanor'],
  },
  {
    id: 'wolf',
    name: 'FENRIR CYBER-WOLF',
    preset: 'wolf',
    description: 'Neon cyber-wolf built for aggressive threat hunting and perimeter defense.',
    style: 'cyberpunk',
    colors: {
      primary: '#3b82f6', // Electric blue
      secondary: '#818cf8', // Indigo
      accent: '#ef4444', // Red combat alert
      glow: '#1d4ed8',
      faceBg: '#050a18',
      eyes: '#60a5fa',
    },
    animations: {
      intensity: 85,
      idleMovement: true,
      glitchAmount: 40,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'focused', 'confident', 'concerned'],
    voiceProfile: {
      pitch: 0.85,
      rate: 1.1,
      accentTone: 'Deep Resonant',
    },
    personalityProfile: 'direct',
    capabilities: ['Threat Prowl Animation', 'Combat Alert Shader', 'Pack Protocol'],
    agentAssociation: 'SENTINEL',
  },
  {
    id: 'orbit',
    name: 'ORBIT ASTRONAUT',
    preset: 'orbit',
    description: 'Astronaut and orbital intelligence with curved helmet telemetry HUD.',
    style: 'holographic',
    colors: {
      primary: '#06b6d4', // Cyan visor
      secondary: '#6366f1', // Deep space indigo
      accent: '#f97316', // Telemetry orange
      glow: '#0891b2',
      faceBg: '#020b14',
      eyes: '#22d3ee',
    },
    animations: {
      intensity: 60,
      idleMovement: true,
      glitchAmount: 25,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'curious', 'focused', 'processing'],
    voiceProfile: {
      pitch: 0.95,
      rate: 1.0,
      accentTone: 'Spacecraft Comms Filter',
    },
    personalityProfile: 'mysterious',
    capabilities: ['Orbital Trajectory Rings', 'Zero-G Drift', 'Telemetry HUD'],
    agentAssociation: 'ORBIT',
  },
  {
    id: 'tree',
    name: 'YGGDRASIL BIO-SYNAPSE',
    preset: 'tree',
    description: 'Biological and environmental cyber-synaptic tree network.',
    style: 'abstract',
    colors: {
      primary: '#10b981', // Neon green
      secondary: '#14b8a6', // Teal
      accent: '#a3e635', // Lime bloom
      glow: '#047857',
      faceBg: '#02130e',
      eyes: '#6ee7b7',
    },
    animations: {
      intensity: 50,
      idleMovement: true,
      glitchAmount: 10,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'calm', 'happy', 'concerned'],
    voiceProfile: {
      pitch: 0.9,
      rate: 0.95,
      accentTone: 'Organic Choral',
    },
    personalityProfile: 'calm',
    capabilities: ['Dendrite Synapse Pulses', 'Photosynthetic Shimmer', 'Branching Growth'],
  },
  {
    id: 'human',
    name: 'CYBER-OPERATOR',
    preset: 'human',
    description: 'Futuristic human cyberware interface specialist with neural ocular jack.',
    style: 'cyberpunk',
    colors: {
      primary: '#f43f5e', // Rose
      secondary: '#38bdf8', // Cyber blue
      accent: '#eab308', // Amber warning
      glow: '#be123c',
      faceBg: '#14050a',
      eyes: '#fb7185',
    },
    animations: {
      intensity: 70,
      idleMovement: true,
      glitchAmount: 30,
      particles: false,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'confident', 'curious', 'focused', 'happy'],
    voiceProfile: {
      pitch: 1.0,
      rate: 1.05,
      accentTone: 'Natural Humanoid',
    },
    personalityProfile: 'energetic',
    capabilities: ['Retinal Projection', 'Neural Sync Interface', 'Bionic Blink'],
    agentAssociation: 'ECHO',
  },
  {
    id: 'dragon',
    name: 'WYRM CYBER-DRAGON',
    preset: 'dragon',
    description: 'Digital cyber-dragon with plasma crest and high-velocity vector coils.',
    style: 'pixel',
    colors: {
      primary: '#f97316', // Plasma flame
      secondary: '#ef4444', // Crimson
      accent: '#fbbf24', // Gold crest
      glow: '#ea580c',
      faceBg: '#160803',
      eyes: '#fdba74',
    },
    animations: {
      intensity: 90,
      idleMovement: true,
      glitchAmount: 45,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'confident', 'focused', 'surprised'],
    voiceProfile: {
      pitch: 0.8,
      rate: 1.0,
      accentTone: 'Sub-bass Synthesizer',
    },
    personalityProfile: 'direct',
    capabilities: ['Plasma Breath Spark', 'Geometric Horns', 'Tail Vector Sweep'],
    agentAssociation: 'FORGE',
  },
  {
    id: 'custom',
    name: 'CUSTOM SYNTHESIS',
    preset: 'custom',
    description: 'User-configured custom neural entity tailored to specific mission profiles.',
    style: '8-bit',
    colors: {
      primary: '#00f0ff',
      secondary: '#a855f7',
      accent: '#f43f5e',
      glow: '#00f0ff',
      faceBg: '#05070d',
      eyes: '#00f0ff',
    },
    animations: {
      intensity: 75,
      idleMovement: true,
      glitchAmount: 30,
      particles: true,
      holographicEffects: true,
      eyeGlow: true,
      speechAnimation: true,
      audioReaction: true,
      reducedMotion: false,
    },
    expressions: ['neutral', 'curious', 'focused', 'happy', 'concerned', 'surprised', 'confident', 'processing'],
    voiceProfile: {
      pitch: 1.0,
      rate: 1.0,
      accentTone: 'Custom Adaptive',
    },
    personalityProfile: 'curious',
    capabilities: ['Fully User Configurable', 'Adaptive Shader Pipeline', 'Mission-Custom Palettes'],
    isCustom: true,
  },
];

export const DEFAULT_AVATARS = DEFAULT_AVATAR_PRESETS;

export const DEFAULT_AVATAR_SETTINGS: AvatarSettings = {
  enabled: true,
  currentAvatarId: 'phantum',
  size: 'medium',
  floatingMode: false,
  position: 'bottom-right',
  collapsedInChat: false,
  animationIntensity: 75,
  glitchEffects: true,
  particles: true,
  holographicEffects: true,
  audioReactive: true,
  reducedMotion: false,
  showAgentIdentity: true,
  showProcessingStatus: true,
  showSystemStatus: true,
  autoSwitchOnAgentActivity: false,
  accentColor: '#00f0ff',
  backgroundStyle: 'grid',
  personality: 'calm',
};
