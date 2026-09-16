import React, { useState } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
  AvatarStyle,
  AvatarPersonality,
  AvatarSize,
} from '../../types';
import { AvatarVisual } from './AvatarVisual';
import {
  X,
  Sliders,
  Palette,
  Sparkles,
  Zap,
  Activity,
  Check,
  RotateCcw,
  Volume2,
  Eye,
  Shield,
  Bot,
} from 'lucide-react';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatar: AvatarConfig;
  onSaveAvatar: (updatedAvatar: AvatarConfig) => void;
  settings: AvatarSettings;
  onUpdateSettings: (updatedSettings: Partial<AvatarSettings>) => void;
  runtimeState: AvatarRuntimeState;
}

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  avatar,
  onSaveAvatar,
  settings,
  onUpdateSettings,
  runtimeState,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'color' | 'style' | 'animation' | 'personality'>('appearance');

  // Local draft avatar for editing
  const [draft, setDraft] = useState<AvatarConfig>({ ...avatar });

  if (!isOpen) return null;

  const colorPresets = [
    { name: 'Cyan', hex: '#00f0ff' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Violet', hex: '#8b5cf6' },
    { name: 'Magenta', hex: '#ec4899' },
    { name: 'Green', hex: '#10b981' },
    { name: 'Orange', hex: '#f97316' },
    { name: 'Red', hex: '#ef4444' },
    { name: 'White', hex: '#f8fafc' },
  ];

  const styles: AvatarStyle[] = [
    '8-bit',
    'pixel',
    'holographic',
    'cyberpunk',
    'minimalist',
    'crystalline',
    'anime-inspired',
    'robotic',
    'abstract',
  ];

  const personalities: AvatarPersonality[] = [
    'calm',
    'analytical',
    'energetic',
    'mysterious',
    'humorous',
    'professional',
    'friendly',
    'direct',
  ];

  const handleSave = () => {
    onSaveAvatar(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#070b14] border border-cyan-950/80 rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="p-4 sm:px-6 border-b border-cyan-950/60 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold font-mono text-slate-100 tracking-wider">
                CUSTOMIZE AVATAR: {draft.name}
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Modify visual presentation, shader parameters, color harmonics, and motion profiles.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Layout: Left Live Preview, Right Controls Tabs */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-cyan-950/40">
          {/* Left Live Preview Stage */}
          <div className="md:col-span-5 p-6 flex flex-col items-center justify-center bg-[#05070f] relative overflow-hidden">
            <div className="w-full max-w-[240px] aspect-square rounded-2xl bg-slate-950/80 border border-cyan-900/40 flex items-center justify-center relative p-4 shadow-inner">
              <AvatarVisual
                avatar={draft}
                runtimeState={runtimeState}
                settings={{
                  ...settings,
                  accentColor: draft.colors.primary,
                  reducedMotion: draft.animations.reducedMotion,
                  particles: draft.animations.particles,
                  holographicEffects: draft.animations.holographicEffects,
                }}
                size="large"
              />
            </div>

            <div className="mt-4 text-center font-mono space-y-1">
              <span className="text-sm font-bold text-slate-200 block">{draft.name}</span>
              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 uppercase">
                  {draft.style}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 capitalize">
                  {draft.personalityProfile}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="md:col-span-7 flex flex-col bg-[#070a14]">
            {/* Tabs */}
            <div className="flex items-center border-b border-cyan-950/40 px-4 pt-2 gap-1 overflow-x-auto text-xs font-mono bg-slate-950/40">
              {(['appearance', 'color', 'style', 'animation', 'personality'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 border-b-2 capitalize transition-colors whitespace-nowrap ${
                    activeTab === tab
                      ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 font-mono text-xs">
              {/* TAB 1: APPEARANCE */}
              {activeTab === 'appearance' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-300 text-[11px] font-bold mb-1.5">
                      AVATAR DISPLAY NAME
                    </label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 text-[11px] font-bold mb-1.5">
                      DESCRIPTION / MISSION PROFILE
                    </label>
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 text-[11px] font-bold mb-1.5">
                      SCALE / SIZE PROFILE
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(['small', 'medium', 'large', 'fullscreen'] as AvatarSize[]).map((sz) => (
                        <button
                          key={sz}
                          onClick={() => onUpdateSettings({ size: sz })}
                          className={`py-2 rounded-lg border uppercase text-[10px] font-bold transition-all ${
                            settings.size === sz
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 text-[11px] font-bold mb-1.5">
                      STAGE BACKGROUND FX
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['grid', 'particles', 'void'] as const).map((bg) => (
                        <button
                          key={bg}
                          onClick={() => onUpdateSettings({ backgroundStyle: bg })}
                          className={`py-1.5 rounded-lg border capitalize text-[11px] transition-all ${
                            settings.backgroundStyle === bg
                              ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                              : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: COLOR */}
              {activeTab === 'color' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-300 text-[11px] font-bold mb-2">
                      PRIMARY ACCENT COLOR PRESETS
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {colorPresets.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => {
                            setDraft({
                              ...draft,
                              colors: {
                                ...draft.colors,
                                primary: c.hex,
                                glow: c.hex,
                                eyes: c.hex,
                              },
                            });
                          }}
                          className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                            draft.colors.primary.toLowerCase() === c.hex.toLowerCase()
                              ? 'border-cyan-400 bg-slate-800/80 shadow-sm shadow-cyan-500/20'
                              : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/40 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="text-slate-200 text-[11px] font-bold">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Hex Selection */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <label className="block text-slate-300 text-[11px] font-bold mb-2">
                      CUSTOM HEX SELECTION
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={draft.colors.primary}
                        onChange={(e) => {
                          setDraft({
                            ...draft,
                            colors: {
                              ...draft.colors,
                              primary: e.target.value,
                              glow: e.target.value,
                              eyes: e.target.value,
                            },
                          });
                        }}
                        className="w-10 h-10 rounded-lg cursor-pointer bg-slate-900 border border-slate-700"
                      />
                      <input
                        type="text"
                        value={draft.colors.primary}
                        onChange={(e) => {
                          setDraft({
                            ...draft,
                            colors: { ...draft.colors, primary: e.target.value },
                          });
                        }}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 w-32 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80">
                    <label className="block text-slate-300 text-[11px] font-bold mb-2">
                      SECONDARY HIGHLIGHT COLOR
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={draft.colors.secondary}
                        onChange={(e) => {
                          setDraft({
                            ...draft,
                            colors: { ...draft.colors, secondary: e.target.value },
                          });
                        }}
                        className="w-10 h-10 rounded-lg cursor-pointer bg-slate-900 border border-slate-700"
                      />
                      <span className="text-slate-400 text-xs">{draft.colors.secondary}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: STYLE */}
              {activeTab === 'style' && (
                <div className="space-y-4">
                  <label className="block text-slate-300 text-[11px] font-bold mb-2">
                    SELECT RENDERING ARCHETYPE
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {styles.map((st) => (
                      <button
                        key={st}
                        onClick={() => setDraft({ ...draft, style: st })}
                        className={`p-3 rounded-xl border text-left capitalize transition-all ${
                          draft.style === st
                            ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 shadow-md'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="font-bold text-xs">{st}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {st === '8-bit' ? 'Stepped pixel geometry' : 'Adaptive shader pipeline'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: ANIMATION & ACCESSIBILITY */}
              {activeTab === 'animation' && (
                <div className="space-y-4">
                  {/* Reduced Motion Toggle (CRITICAL REQUIREMENT) */}
                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-amber-300 text-xs block">
                        REDUCED MOTION (ACCESSIBILITY)
                      </span>
                      <span className="text-[10px] text-slate-300">
                        Halts particle spinning, intense pulses, and camera floating.
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        const val = !draft.animations.reducedMotion;
                        setDraft({
                          ...draft,
                          animations: { ...draft.animations, reducedMotion: val },
                        });
                        onUpdateSettings({ reducedMotion: val });
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        draft.animations.reducedMotion
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {draft.animations.reducedMotion ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>

                  {/* Sliders */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                      <span>ANIMATION INTENSITY</span>
                      <span>{draft.animations.intensity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draft.animations.intensity}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          animations: { ...draft.animations, intensity: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                      <span>GLITCH AMOUNT</span>
                      <span>{draft.animations.glitchAmount}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draft.animations.glitchAmount}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          animations: { ...draft.animations, glitchAmount: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  {/* Toggles */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {[
                      { key: 'particles', label: 'Floating Glitch Particles' },
                      { key: 'holographicEffects', label: 'Holographic Rings' },
                      { key: 'audioReaction', label: 'Audio Reactive Waves' },
                      { key: 'speechAnimation', label: 'Speech Lip-Sync/Pulse' },
                    ].map((item) => {
                      const enabled = (draft.animations as any)[item.key];
                      return (
                        <button
                          key={item.key}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              animations: { ...draft.animations, [item.key]: !enabled },
                            })
                          }
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            enabled
                              ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300'
                              : 'bg-slate-900/60 border-slate-800 text-slate-400'
                          }`}
                        >
                          <div className="font-bold text-[11px]">{item.label}</div>
                          <div className="text-[10px] text-slate-300">
                            {enabled ? 'Active' : 'Off'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 5: PERSONALITY */}
              {activeTab === 'personality' && (
                <div className="space-y-4">
                  <label className="block text-slate-300 text-[11px] font-bold mb-2">
                    COMMUNICATION & PRESENTATION TONE
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {personalities.map((p) => (
                      <button
                        key={p}
                        onClick={() => setDraft({ ...draft, personalityProfile: p })}
                        className={`p-2.5 rounded-xl border text-center capitalize transition-all ${
                          draft.personalityProfile === p
                            ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                    <span className="font-bold text-cyan-300 block mb-1">Notice on Presentation Layer:</span>
                    Avatar personality influences visual expression cues and voice synthesis pitch/rate modulation. System permissions and security barriers are independently managed by the HOLLOW9 kernel.
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 sm:px-6 border-t border-cyan-950/40 bg-slate-950/80 flex items-center justify-between">
              <button
                onClick={() => setDraft({ ...avatar })}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-mono transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 text-xs font-mono transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs font-mono shadow-sm shadow-cyan-600/30 transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Configuration</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
