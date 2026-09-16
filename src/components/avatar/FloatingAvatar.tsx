import React, { useState } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
} from '../../types';
import { AvatarVisual } from './AvatarVisual';
import {
  Mic,
  MicOff,
  Maximize2,
  X,
  Volume2,
  Terminal,
  Activity,
  Layers,
} from 'lucide-react';

interface FloatingAvatarProps {
  avatar: AvatarConfig;
  runtimeState: AvatarRuntimeState;
  settings: AvatarSettings;
  onOpenCommandCenter: () => void;
  onOpenFullscreen: () => void;
  onCloseFloating: () => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
}

export const FloatingAvatar: React.FC<FloatingAvatarProps> = ({
  avatar,
  runtimeState,
  settings,
  onOpenCommandCenter,
  onOpenFullscreen,
  onCloseFloating,
  onStartVoice,
  onStopVoice,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { state, statusText, speechBubbleText, isListening, activeAgentName } = runtimeState;

  if (!settings.floatingMode) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end select-none animate-slideUp">
      {/* Speech bubble or status tooltip */}
      {speechBubbleText && (
        <div className="mb-2 max-w-xs p-3 rounded-xl bg-[#090e1c]/95 border border-cyan-500/50 shadow-2xl backdrop-blur-md text-xs font-mono text-cyan-200 animate-fadeIn">
          <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-bold mb-1">
            <Volume2 className="w-3 h-3 animate-pulse" />
            <span>{avatar.name}:</span>
          </div>
          <p className="line-clamp-3">"{speechBubbleText}"</p>
        </div>
      )}

      {/* Expanded Quick Floating Menu */}
      {isExpanded && (
        <div className="mb-2 w-64 p-3 rounded-2xl bg-[#070b16]/95 border border-cyan-900/80 shadow-2xl backdrop-blur-md font-mono text-xs text-slate-200 animate-fadeIn space-y-2.5">
          <div className="flex items-center justify-between border-b border-cyan-950/60 pb-2">
            <div className="flex items-center gap-1.5 font-bold text-cyan-300">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>{avatar.name}</span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 text-slate-400 hover:text-slate-200 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-[11px] text-slate-300">
            Status: <span className="text-cyan-400 font-semibold">{statusText}</span>
          </div>

          {activeAgentName && (
            <div className="text-[11px] text-slate-300">
              Active Agent: <span className="text-indigo-400 font-semibold">{activeAgentName}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={onOpenCommandCenter}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/40 text-cyan-300 text-[11px]"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Command</span>
            </button>
            <button
              onClick={onOpenFullscreen}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/40 text-purple-300 text-[11px]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>

          <div className="pt-1 flex items-center justify-between text-[10px] text-slate-300 border-t border-slate-800/60">
            <button
              onClick={isListening ? onStopVoice : onStartVoice}
              className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-bold"
            >
              {isListening ? <MicOff className="w-3 h-3 text-rose-400" /> : <Mic className="w-3 h-3" />}
              <span>{isListening ? 'Stop Mic' : 'Voice Direct'}</span>
            </button>
            <button
              onClick={onCloseFloating}
              className="hover:text-slate-200 underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Floating Pill with Mini Avatar */}
      <div className="relative group">
        <button
          id="btn-floating-avatar"
          onClick={() => setIsExpanded(!isExpanded)}
          title={`${avatar.name} (${statusText}) - Click to toggle quick controls`}
          className="relative flex items-center gap-2.5 p-2 pr-3 rounded-full bg-slate-950/90 hover:bg-slate-900 border border-cyan-500/60 shadow-xl shadow-cyan-950/50 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
        >
          <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-[#05070d] border border-cyan-950">
            <AvatarVisual
              avatar={avatar}
              runtimeState={runtimeState}
              settings={settings}
              size="small"
              className="w-10 h-10 pointer-events-none"
            />
          </div>

          <div className="text-left font-mono pr-1">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span>{avatar.name}</span>
              <span className={`w-2 h-2 rounded-full ${state === 'halted' ? 'bg-rose-500' : state === 'listening' ? 'bg-cyan-400 animate-ping' : 'bg-emerald-400'}`} />
            </div>
            <div className="text-[10px] text-cyan-400/90 capitalize leading-none">
              {state}
            </div>
          </div>
        </button>

        {/* Quick voice mic orb right next to pill */}
        <button
          onClick={isListening ? onStopVoice : onStartVoice}
          title={isListening ? 'Mute Mic' : 'Start Voice Input'}
          className={`absolute -top-1 -left-1 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
            isListening
              ? 'bg-rose-600 border-rose-400 text-slate-950 animate-pulse'
              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-cyan-300'
          }`}
        >
          {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
};
