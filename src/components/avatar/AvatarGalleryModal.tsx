import React, { useState } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
} from '../../types';
import { AvatarVisual } from './AvatarVisual';
import {
  Check,
  Sparkles,
  Sliders,
  X,
  Volume2,
  Users,
  Shield,
  Bot,
  Plus,
  ArrowRight,
} from 'lucide-react';

interface AvatarGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatars: AvatarConfig[];
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  onOpenCustomizer: (avatarId?: string) => void;
  settings: AvatarSettings;
  runtimeState: AvatarRuntimeState;
}

export const AvatarGalleryModal: React.FC<AvatarGalleryModalProps> = ({
  isOpen,
  onClose,
  avatars,
  selectedAvatarId,
  onSelectAvatar,
  onOpenCustomizer,
  settings,
  runtimeState,
}) => {
  const [filterStyle, setFilterStyle] = useState<string>('all');

  if (!isOpen) return null;

  const styles = ['all', '8-bit', 'pixel', 'crystalline', 'cyberpunk', 'holographic', 'robotic', 'abstract'];

  const filteredAvatars = avatars.filter((av) => {
    if (filterStyle === 'all') return true;
    return av.style === filterStyle;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#070b14] border border-cyan-950/80 rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-cyan-950/60 flex items-center justify-between bg-slate-950/50">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base sm:text-lg font-bold font-mono text-slate-100 tracking-wider">
                HOLLOW9 AVATAR GALLERY
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Select or customize the visual representation for the HOLLOW9 intelligence layer.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Badges Strip */}
        <div className="p-3 sm:px-6 border-b border-cyan-950/30 flex items-center justify-between gap-3 overflow-x-auto bg-[#050810]">
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-300 text-[11px] mr-1">STYLE:</span>
            {styles.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStyle(s)}
                className={`px-2.5 py-1 rounded-full capitalize transition-colors text-[11px] ${
                  filterStyle === s
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenCustomizer();
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-900/60 text-xs font-mono shrink-0 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Customize Active</span>
          </button>
        </div>

        {/* Gallery Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAvatars.map((avatar) => {
            const isSelected = avatar.id === selectedAvatarId;

            return (
              <div
                key={avatar.id}
                className={`rounded-xl border p-4 flex flex-col justify-between transition-all group ${
                  isSelected
                    ? 'bg-cyan-950/30 border-cyan-400/80 shadow-lg shadow-cyan-950/40 ring-1 ring-cyan-500/40'
                    : 'bg-[#0a0f1d]/80 border-slate-800/80 hover:border-cyan-800/60 hover:bg-[#0c1326]'
                }`}
              >
                {/* Card Top / Avatar Visual Canvas */}
                <div>
                  <div className="relative h-44 rounded-lg bg-slate-950/80 border border-slate-900 flex items-center justify-center overflow-hidden mb-3">
                    <AvatarVisual
                      avatar={avatar}
                      runtimeState={runtimeState}
                      settings={settings}
                      size="medium"
                    />

                    {/* Style Badge */}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900/80 border border-slate-800 text-slate-300">
                      {avatar.style}
                    </span>

                    {/* Agent association badge if present */}
                    {avatar.agentAssociation && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 flex items-center gap-1">
                        <Bot className="w-3 h-3" />
                        {avatar.agentAssociation}
                      </span>
                    )}

                    {/* Selected Badge */}
                    {isSelected && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500 text-slate-950 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        ACTIVE
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <h3 className="text-sm font-bold font-mono text-slate-100 flex items-center justify-between">
                    <span>{avatar.name}</span>
                    <span className="text-[11px] font-normal text-slate-400 capitalize">
                      {avatar.personalityProfile}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {avatar.description}
                  </p>

                  {/* Capabilities & Voice strip */}
                  <div className="mt-3 pt-2 border-t border-slate-800/60 space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="truncate">Voice: {avatar.voiceProfile.accentTone || 'Standard Neural'}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {avatar.expressions.slice(0, 4).map((exp) => (
                        <span
                          key={exp}
                          className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 text-[9px]"
                        >
                          {exp}
                        </span>
                      ))}
                      {avatar.expressions.length > 4 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-[9px]">
                          +{avatar.expressions.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-2">
                  <button
                    onClick={() => onSelectAvatar(avatar.id)}
                    disabled={isSelected}
                    className={`flex-1 py-2 px-3 rounded-lg font-mono text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-cyan-400 border border-cyan-500/30 cursor-default'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-600/30'
                    }`}
                  >
                    {isSelected ? 'ACTIVE AVATAR' : 'SELECT AVATAR'}
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenCustomizer(avatar.id);
                    }}
                    title="Customize this preset"
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                  >
                    <Sliders className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-6 border-t border-cyan-950/40 bg-slate-950/60 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>{avatars.length} Visual Presets Loaded • Modular Configuration Engine</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Close Gallery
          </button>
        </div>
      </div>
    </div>
  );
};
