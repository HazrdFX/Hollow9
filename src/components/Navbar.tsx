import React from 'react';
import { Shield, AlertOctagon, Cpu, Power, Volume2, VolumeX, Radio, CheckCircle, AlertTriangle, FolderOpen, Sparkles } from 'lucide-react';
import { AutonomyMode, SystemStatus } from '../types';
import { User } from 'firebase/auth';

interface NavbarProps {
  status: SystemStatus | null;
  onTriggerKillSwitch: () => void;
  onResetKillSwitch: () => void;
  onUpdateAutonomy: (mode: AutonomyMode) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  activeView: string;
  googleUser: User | null;
  onOpenGooglePickerModal: () => void;
  driveCount: number;
  avatarName?: string;
  avatarStatusText?: string;
  onOpenAvatarGallery?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  status,
  onTriggerKillSwitch,
  onResetKillSwitch,
  onUpdateAutonomy,
  voiceEnabled,
  onToggleVoice,
  googleUser,
  onOpenGooglePickerModal,
  driveCount,
  avatarName = 'PHANTUM',
  avatarStatusText = 'IDLE',
  onOpenAvatarGallery,
}) => {
  const isKillSwitchActive = status?.killSwitchActive;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#07090e]/95 backdrop-blur-md border-b border-cyan-950/60 px-4 lg:px-6 py-2.5 transition-colors">
      <div className="flex items-center justify-between gap-3">
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-950 to-[#0c121e] border border-cyan-500/40 shadow-sm shadow-cyan-500/20">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping opacity-75" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-wider text-slate-100 uppercase">
                HOLLOW<span className="text-cyan-400">9</span>
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                OS v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
              Human + AI + Tech = Amplified Capability
            </p>
          </div>
        </div>

        {/* Center Indicators */}
        <div className="hidden md:flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-slate-400">CORE:</span>
            <span className={isKillSwitchActive ? 'text-rose-400 font-bold' : 'text-emerald-300 font-semibold'}>
              {isKillSwitchActive ? 'HALTED' : 'ACTIVE'}
            </span>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">AUTONOMY:</span>
            <select
              value={status?.autonomyMode || 'SUPERVISED'}
              onChange={(e) => onUpdateAutonomy(e.target.value as AutonomyMode)}
              disabled={isKillSwitchActive}
              className="bg-transparent text-cyan-300 border-none outline-none cursor-pointer focus:ring-0 text-xs font-semibold py-0 pr-1"
            >
              <option value="MANUAL" className="bg-slate-900 text-slate-200">MANUAL (High-Gate)</option>
              <option value="SUPERVISED" className="bg-slate-900 text-slate-200">SUPERVISED (Standard)</option>
              <option value="SEMI_AUTONOMOUS" className="bg-slate-900 text-slate-200">SEMI-AUTO</option>
              <option value="AUTONOMOUS" className="bg-slate-900 text-slate-200">AUTONOMOUS</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>AGENTS: {status?.agentsOnline || 10}/10 ONLINE</span>
          </div>
        </div>

        {/* Right Actions & Kill Switch */}
        <div className="flex items-center gap-2.5">
          {/* Google Drive & Picker Quick Access Button */}
          <button
            id="btn-navbar-google-picker"
            onClick={onOpenGooglePickerModal}
            title={googleUser ? `Google Drive Connected: ${googleUser.email}` : 'Connect Google Drive & Picker'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all ${
              googleUser
                ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300 shadow-sm shadow-cyan-500/20'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <FolderOpen className={`w-3.5 h-3.5 ${googleUser ? 'text-cyan-400' : 'text-slate-400'}`} />
            <span className="hidden sm:inline font-semibold">Drive</span>
            {driveCount > 0 && (
              <span className="text-[10px] px-1 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300">
                {driveCount}
              </span>
            )}
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                googleUser ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-amber-400'
              }`}
            />
          </button>

          {/* Avatar Quick Pill */}
          {onOpenAvatarGallery && (
            <button
              id="btn-navbar-avatar"
              onClick={onOpenAvatarGallery}
              title={`Active Avatar: ${avatarName} (${avatarStatusText}) - Click to open Gallery`}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 text-xs font-mono transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold">{avatarName}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            </button>
          )}

          {/* Audio Interface Toggle */}
          <button
            id="btn-voice-toggle"
            onClick={onToggleVoice}
            title={voiceEnabled ? 'Voice output enabled' : 'Voice output muted'}
            className={`p-2 rounded-lg border transition-all ${
              voiceEnabled
                ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 shadow-sm shadow-cyan-500/20'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Emergency Kill Switch */}
          {isKillSwitchActive ? (
            <button
              id="btn-reset-killswitch"
              onClick={onResetKillSwitch}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500/60 text-emerald-300 text-xs font-mono font-bold tracking-wide hover:bg-emerald-900/80 transition-all shadow-sm shadow-emerald-500/20"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>DISENGAGE STOP</span>
            </button>
          ) : (
            <button
              id="btn-trigger-killswitch"
              onClick={onTriggerKillSwitch}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-950/80 border border-rose-600/70 text-rose-200 text-xs font-mono font-bold tracking-wide hover:bg-rose-900 transition-all shadow-sm shadow-rose-900/30 group"
            >
              <AlertOctagon className="w-4 h-4 text-rose-400 group-hover:rotate-12 transition-transform" />
              <span>KILL SWITCH</span>
            </button>
          )}
        </div>
      </div>

      {/* Emergency Alert Banner when Kill Switch is Active */}
      {isKillSwitchActive && (
        <div className="mt-2.5 p-2 rounded-md bg-rose-950/90 border border-rose-500/50 flex items-center justify-between gap-3 text-xs text-rose-200 font-mono">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>EMERGENCY STOP ACTIVE:</strong> All agent orchestration and automated tasks halted. User data preserved.
            </span>
          </div>
          <button
            onClick={onResetKillSwitch}
            className="px-2.5 py-0.5 rounded bg-rose-900 border border-rose-400 text-[11px] font-bold text-rose-100 hover:bg-rose-800"
          >
            Resume Operations
          </button>
        </div>
      )}
    </header>
  );
};
