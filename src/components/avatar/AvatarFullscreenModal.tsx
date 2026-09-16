import React, { useState } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
  SystemStatus,
} from '../../types';
import { AvatarVisual } from './AvatarVisual';
import {
  X,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  Shield,
  Bot,
  Activity,
  Cpu,
  Minimize2,
} from 'lucide-react';

interface AvatarFullscreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatar: AvatarConfig;
  runtimeState: AvatarRuntimeState;
  settings: AvatarSettings;
  status: SystemStatus | null;
  onExecuteCommand: (prompt: string, preferredAgent?: string) => Promise<void>;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onQuickAction: (actionType: string) => void;
}

export const AvatarFullscreenModal: React.FC<AvatarFullscreenModalProps> = ({
  isOpen,
  onClose,
  avatar,
  runtimeState,
  settings,
  status,
  onExecuteCommand,
  onStartVoice,
  onStopVoice,
  onQuickAction,
}) => {
  const [inputText, setInputText] = useState('');
  const { state, isListening, speechBubbleText, statusText } = runtimeState;

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || status?.killSwitchActive) return;
    const p = inputText.trim();
    setInputText('');
    await onExecuteCommand(p);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between p-6 sm:p-10 bg-[#03060c]/95 backdrop-blur-2xl animate-fadeIn select-none">
      {/* Background Matrix Rings */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,240,255,0.08)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f0ff05_1px,transparent_1px),linear-gradient(to_bottom,#00f0ff05_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Top Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <div>
            <h1 className="font-mono text-sm sm:text-base font-bold text-slate-100 tracking-widest">
              HOLLOW9 IMMERSIVE ENVIRONMENT
            </h1>
            <span className="text-[11px] font-mono text-cyan-400">
              {avatar.name} • {statusText}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>ENCLAVE ARMED</span>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Minimize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Avatar & Conversational Focus */}
      <div className="w-full max-w-2xl flex flex-col items-center justify-center text-center my-auto z-10 space-y-4">
        <div className="relative">
          <AvatarVisual
            avatar={avatar}
            runtimeState={runtimeState}
            settings={settings}
            size="fullscreen"
          />
        </div>

        {/* Name & Prompt Heading */}
        <div className="space-y-1">
          <h2 className="font-mono text-xl sm:text-2xl font-bold tracking-wider text-slate-100 uppercase">
            {avatar.name}
          </h2>
          <p className="text-cyan-400 font-mono text-sm sm:text-base">
            "How can I help you navigate the system?"
          </p>
        </div>

        {/* Live Speech Bubble / AI Output */}
        {speechBubbleText && (
          <div className="max-w-xl p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 backdrop-blur-md text-xs sm:text-sm font-mono text-cyan-200 leading-relaxed shadow-xl animate-fadeIn">
            <div className="flex items-center justify-center gap-1.5 text-xs text-cyan-400 font-bold mb-1">
              <Volume2 className="w-4 h-4 animate-pulse" />
              <span>{avatar.name} VOCAL SYNTHESIS</span>
            </div>
            <p>"{speechBubbleText}"</p>
          </div>
        )}

        {/* Quick Commands Strip */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-mono">
          <button
            onClick={() => onQuickAction('research')}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500 text-slate-300 hover:text-cyan-300 transition-colors"
          >
            Initiate Research
          </button>
          <button
            onClick={() => onQuickAction('investigation')}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500 text-slate-300 hover:text-amber-300 transition-colors"
          >
            Launch Cyber Investigation
          </button>
          <button
            onClick={() => onQuickAction('security_check')}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-emerald-300 transition-colors"
          >
            Threat Audit
          </button>
          <button
            onClick={() => onQuickAction('workflow')}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-teal-500 text-slate-300 hover:text-teal-300 transition-colors"
          >
            Automation Flow
          </button>
        </div>
      </div>

      {/* Bottom Conversational Control Bar */}
      <div className="w-full max-w-3xl z-10">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={Boolean(status?.killSwitchActive)}
            placeholder={
              status?.killSwitchActive
                ? 'EMERGENCY KILL SWITCH ACTIVE'
                : `Command ${avatar.name} (or speak via microphone)...`
            }
            className="w-full bg-slate-950/90 border border-cyan-900/60 rounded-2xl py-4 pl-5 pr-28 text-sm font-mono text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 shadow-2xl"
          />

          <div className="absolute right-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={isListening ? onStopVoice : onStartVoice}
              disabled={Boolean(status?.killSwitchActive)}
              className={`p-2.5 rounded-xl border transition-all ${
                isListening
                  ? 'bg-rose-950/90 border-rose-500 text-rose-300 animate-pulse'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-300 hover:bg-slate-800'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              type="submit"
              disabled={!inputText.trim() || Boolean(status?.killSwitchActive)}
              className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-lg shadow-cyan-600/30"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
