import React from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
} from '../../types';
import { AvatarVisual } from './AvatarVisual';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Maximize2,
  Settings,
  Grid,
  ChevronLeft,
  ChevronRight,
  Eye,
  Radio,
  Zap,
  Activity,
  Layers,
  Minimize2,
} from 'lucide-react';

interface AvatarStageProps {
  avatar: AvatarConfig;
  runtimeState: AvatarRuntimeState;
  settings: AvatarSettings;
  onUpdateSettings: (settings: Partial<AvatarSettings>) => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onOpenGallery: () => void;
  onOpenCustomizer: () => void;
  onToggleFullscreen: () => void;
  onToggleCollapse?: () => void;
  isCollapsed?: boolean;
  onSelectAgent?: (agentId: string) => void;
  showQuickSwitch?: boolean;
}

export const AvatarStage: React.FC<AvatarStageProps> = ({
  avatar,
  runtimeState,
  settings,
  onUpdateSettings,
  onStartVoice,
  onStopVoice,
  onOpenGallery,
  onOpenCustomizer,
  onToggleFullscreen,
  onToggleCollapse,
  isCollapsed = false,
}) => {
  const { state, expression, activeAgentName, statusText, speechBubbleText, isSpeaking, isListening, progressPercent } = runtimeState;

  // Visual status badge color & label
  const statusBadge = (() => {
    switch (state) {
      case 'listening':
        return {
          bg: 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300',
          indicator: 'bg-cyan-400 animate-ping',
          label: 'LISTENING',
        };
      case 'thinking':
        return {
          bg: 'bg-purple-950/80 border-purple-500/60 text-purple-300',
          indicator: 'bg-purple-400 animate-pulse',
          label: 'THINKING',
        };
      case 'researching':
        return {
          bg: 'bg-blue-950/80 border-blue-500/60 text-blue-300',
          indicator: 'bg-blue-400 animate-bounce',
          label: activeAgentName ? `${activeAgentName.toUpperCase()} RESEARCHING...` : 'RESEARCHING',
        };
      case 'executing':
        return {
          bg: 'bg-teal-950/80 border-teal-500/60 text-teal-300',
          indicator: 'bg-teal-400 animate-pulse',
          label: progressPercent !== undefined ? `EXECUTING (${progressPercent}%)` : 'EXECUTING',
        };
      case 'success':
        return {
          bg: 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300',
          indicator: 'bg-emerald-400',
          label: 'COMPLETE',
        };
      case 'error':
        return {
          bg: 'bg-rose-950/80 border-rose-500/60 text-rose-300',
          indicator: 'bg-rose-500 animate-ping',
          label: 'ACTION FAILED',
        };
      case 'halted':
        return {
          bg: 'bg-rose-950/90 border-rose-600 text-rose-200',
          indicator: 'bg-rose-500',
          label: 'SYSTEM HALTED',
        };
      case 'offline':
        return {
          bg: 'bg-slate-900/80 border-slate-700 text-slate-400',
          indicator: 'bg-slate-500',
          label: 'OFFLINE MODE',
        };
      case 'idle':
      default:
        return {
          bg: 'bg-slate-900/60 border-slate-800 text-slate-300',
          indicator: 'bg-cyan-500',
          label: 'IDLE',
        };
    }
  })();

  if (isCollapsed) {
    return (
      <div className="bg-[#080d1a] border-b lg:border-b-0 lg:border-r border-cyan-950/40 p-2 flex items-center justify-between lg:flex-col lg:justify-start gap-2 shrink-0">
        <button
          onClick={onToggleCollapse}
          title="Expand HOLLOW9 Avatar"
          className="flex items-center gap-2 p-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/40 hover:bg-cyan-900/50 text-cyan-300 transition-colors"
        >
          <AvatarVisual
            avatar={avatar}
            runtimeState={runtimeState}
            settings={settings}
            size="small"
            className="w-8 h-8 pointer-events-none"
          />
          <span className="text-xs font-mono font-bold">{avatar.name}</span>
          <ChevronRight className="w-4 h-4 ml-1 hidden lg:block" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={isListening ? onStopVoice : onStartVoice}
            title={isListening ? 'Mute Mic' : 'Voice Command'}
            className={`p-2 rounded-lg border transition-colors ${
              isListening
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-300'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleFullscreen}
            title="Fullscreen Immersive Mode"
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-cyan-300"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-80 shrink-0 bg-gradient-to-b from-[#060a14] to-[#04060c] border-b lg:border-b-0 lg:border-r border-cyan-950/40 flex flex-col p-3.5 select-none relative overflow-hidden">
      {/* Background cyber grid effect */}
      {settings.backgroundStyle === 'grid' && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f0ff08_1px,transparent_1px),linear-gradient(to_bottom,#00f0ff08_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
      )}

      {/* Top Header: Avatar Name, Presets button, and Collapse */}
      <div className="flex items-center justify-between z-10 pb-2 border-b border-cyan-950/40 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-mono text-xs font-bold tracking-wider text-cyan-300">
            {avatar.name}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 text-slate-400">
            {avatar.style}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onOpenGallery}
            title="Open Avatar Gallery"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenCustomizer}
            title="Customize Avatar"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onToggleFullscreen}
            title="Immersive Fullscreen"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              title="Collapse Avatar Panel"
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Center Avatar Canvas Display */}
      <div className="relative flex-1 min-h-[190px] flex flex-col items-center justify-center py-2 z-10">
        <AvatarVisual
          avatar={avatar}
          runtimeState={runtimeState}
          settings={settings}
          size="medium"
          onClick={onOpenGallery}
        />

        {/* Speech Bubble / Thought Context when speaking or referencing memory */}
        {speechBubbleText && (
          <div className="mt-2 w-full p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 backdrop-blur-sm text-xs font-mono text-cyan-200 shadow-lg animate-fadeIn max-h-24 overflow-y-auto">
            <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-bold mb-1">
              <Volume2 className="w-3 h-3 animate-pulse" />
              <span>{avatar.name} SYNTHESIS:</span>
            </div>
            <p className="line-clamp-3 leading-relaxed">"{speechBubbleText}"</p>
          </div>
        )}
      </div>

      {/* Live Visual State and Expression Indicators */}
      <div className="z-10 space-y-2 mt-2 pt-2 border-t border-cyan-950/40">
        {/* State Banner */}
        <div className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border font-mono text-xs ${statusBadge.bg}`}>
          <div className="flex items-center gap-2 truncate">
            <span className={`w-2 h-2 rounded-full ${statusBadge.indicator}`} />
            <span className="font-bold tracking-wider truncate">{statusBadge.label}</span>
          </div>
          {progressPercent !== undefined && state === 'executing' && (
            <span className="text-[11px] font-bold shrink-0">{progressPercent}%</span>
          )}
        </div>

        {/* Status Details / Active Agent */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 px-1">
          <span className="flex items-center gap-1 truncate">
            <Radio className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">{statusText}</span>
          </span>
          <span className="shrink-0 text-slate-300 capitalize">
            [{expression}]
          </span>
        </div>

        {/* Primary Microphone Command Strip (Page 13) */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={isListening ? onStopVoice : onStartVoice}
            disabled={state === 'halted'}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-mono text-xs font-bold transition-all ${
              state === 'halted'
                ? 'opacity-40 cursor-not-allowed bg-slate-900 border border-slate-800 text-slate-500'
                : isListening
                ? 'bg-rose-950/80 border border-rose-500 text-rose-300 shadow-md shadow-rose-950/50 animate-pulse'
                : 'bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-700/50 text-cyan-300'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 text-rose-400" />
                <span>STOP LISTENING</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-cyan-400" />
                <span>VOICE DIRECTIVE</span>
              </>
            )}
          </button>

          {/* Quick Floating Mode Toggle */}
          <button
            onClick={() => onUpdateSettings({ floatingMode: !settings.floatingMode })}
            title={settings.floatingMode ? 'Disable Floating Overlay' : 'Enable Floating Avatar Mode'}
            className={`p-2 rounded-lg border text-xs font-mono transition-colors ${
              settings.floatingMode
                ? 'bg-cyan-900/50 border-cyan-500 text-cyan-300'
                : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
