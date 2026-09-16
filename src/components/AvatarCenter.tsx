import React, { useState } from 'react';
import {
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
  AvatarVisualState,
  AvatarExpression,
  Agent,
  SystemStatus,
} from '../types';
import { AvatarVisual } from './avatar/AvatarVisual';
import { avatarEventBus } from '../lib/avatarEventBus';
import {
  Sparkles,
  Sliders,
  Grid,
  Activity,
  Bot,
  Volume2,
  Mic,
  MicOff,
  Maximize2,
  Check,
  Plus,
  RefreshCw,
  Zap,
  Shield,
  Eye,
  Settings,
  HelpCircle,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react';

interface AvatarCenterProps {
  avatars: AvatarConfig[];
  selectedAvatar: AvatarConfig;
  runtimeState: AvatarRuntimeState;
  settings: AvatarSettings;
  agents: Agent[];
  status: SystemStatus | null;
  onSelectAvatar: (avatarId: string) => void;
  onSaveAvatar: (updatedAvatar: AvatarConfig) => void;
  onUpdateSettings: (updates: Partial<AvatarSettings>) => void;
  onOpenCustomizer: (avatarId?: string) => void;
  onOpenFullscreen: () => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
}

export const AvatarCenter: React.FC<AvatarCenterProps> = ({
  avatars,
  selectedAvatar,
  runtimeState,
  settings,
  agents,
  status,
  onSelectAvatar,
  onSaveAvatar,
  onUpdateSettings,
  onOpenCustomizer,
  onOpenFullscreen,
  onStartVoice,
  onStopVoice,
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'agent_matrix' | 'event_bus' | 'synthesis' | 'settings'>('gallery');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);

  // Event bus simulation triggers
  const handleSimulateState = (st: AvatarVisualState) => {
    switch (st) {
      case 'idle':
        avatarEventBus.setState('idle', 'IDLE — READY FOR DIRECTIVE');
        break;
      case 'listening':
        avatarEventBus.setState('listening', 'LISTENING TO OPERATOR');
        break;
      case 'thinking':
        avatarEventBus.setState('thinking', 'PROCESSING INFERENCE GRAPH');
        break;
      case 'researching':
        avatarEventBus.setAgent('ATLAS', 'ATLAS');
        avatarEventBus.setState('researching', 'ATLAS Researching quantum propulsion...');
        break;
      case 'executing':
        avatarEventBus.setAgent('VECTOR', 'VECTOR');
        avatarEventBus.setState('executing');
        avatarEventBus.setProgress(72);
        break;
      case 'success':
        avatarEventBus.setState('success', 'TASK VERIFIED AND COMPLETE');
        break;
      case 'error':
        avatarEventBus.setState('error', 'EXECUTION ANOMALY DETECTED');
        break;
      case 'offline':
        avatarEventBus.setState('offline', 'OFFLINE MODE ENGAGED');
        break;
      case 'halted':
        avatarEventBus.setState('halted', 'SYSTEM HALTED BY KILL SWITCH');
        break;
    }
  };

  const handleSimulateVoice = () => {
    avatarEventBus.speak('HOLLOW9 neural avatar active. All agent telemetry channels synchronized and standing by.');
  };

  const handleSynthesizeAvatar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    setGenerationNotice('Processing neural synthesis schema...');

    setTimeout(() => {
      // Create new AI-synthesized avatar
      const newId = `synth-${Date.now().toString(36)}`;
      const synthesizedAvatar: AvatarConfig = {
        id: newId,
        name: aiPrompt.slice(0, 18).toUpperCase(),
        preset: 'custom',
        description: `AI-Synthesized entity based on directive: "${aiPrompt}"`,
        style: 'cyberpunk',
        colors: {
          primary: settings.accentColor || '#00f0ff',
          secondary: '#8b5cf6',
          accent: '#ec4899',
          glow: '#00f0ff',
          faceBg: '#05070d',
          eyes: settings.accentColor || '#00f0ff',
        },
        animations: {
          intensity: 80,
          idleMovement: true,
          glitchAmount: 35,
          particles: true,
          holographicEffects: true,
          eyeGlow: true,
          speechAnimation: true,
          audioReaction: true,
          reducedMotion: false,
        },
        expressions: ['neutral', 'curious', 'focused', 'confident', 'processing'],
        voiceProfile: {
          pitch: 1.0,
          rate: 1.0,
          accentTone: 'Neural Adaptive Synthesizer',
        },
        personalityProfile: 'curious',
        capabilities: ['Custom Neural Synthesis', 'Dynamic Shader Pipeline'],
        isCustom: true,
      };

      onSaveAvatar(synthesizedAvatar);
      onSelectAvatar(newId);
      setIsGenerating(false);
      setGenerationNotice(`Successfully generated & activated "${synthesizedAvatar.name}"!`);
      setAiPrompt('');
    }, 1200);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-tech-grid font-mono">
      {/* Top Banner */}
      <div className="border-b border-cyan-950/40 bg-[#07090e]/95 p-4 lg:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-wider">
              HOLLOW9 AI AVATAR SYSTEM
            </h1>
            <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs">
              ACTIVE: {selectedAvatar.name}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive visual embodiment and multi-agent presentation layer for HOLLOW9.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={runtimeState.isListening ? onStopVoice : onStartVoice}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
              runtimeState.isListening
                ? 'bg-rose-950 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-cyan-950/60 border-cyan-600/50 text-cyan-300 hover:bg-cyan-900/60'
            }`}
          >
            {runtimeState.isListening ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
            <span>{runtimeState.isListening ? 'Stop Mic' : 'Voice Direct'}</span>
          </button>

          <button
            onClick={() => onOpenCustomizer(selectedAvatar.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-bold transition-colors"
          >
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Customize</span>
          </button>

          <button
            onClick={onOpenFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors shadow-sm shadow-cyan-600/30"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Tabs Strip */}
      <div className="flex items-center border-b border-cyan-950/40 bg-[#060a12] px-4 lg:px-6 overflow-x-auto text-xs">
        {[
          { id: 'gallery', label: 'Avatar Gallery', icon: Grid },
          { id: 'agent_matrix', label: 'Agent Avatars', icon: Bot },
          { id: 'event_bus', label: 'Event Bus Diagnostics', icon: Activity },
          { id: 'synthesis', label: 'AI Synthesis (Future Gen)', icon: Sparkles },
          { id: 'settings', label: 'Avatar Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-950/30'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        {/* TAB 1: GALLERY */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            {/* Active Avatar Focus Card */}
            <div className="p-6 rounded-2xl bg-[#090e1c]/90 border border-cyan-950/80 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <div className="w-36 h-36 rounded-2xl bg-slate-950/90 border border-cyan-900/60 flex items-center justify-center p-2 shadow-inner">
                  <AvatarVisual
                    avatar={selectedAvatar}
                    runtimeState={runtimeState}
                    settings={settings}
                    size="large"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <span className="text-xl font-bold text-slate-100">{selectedAvatar.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                      PRIMARY SYSTEM AVATAR
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                    {selectedAvatar.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-400 justify-center sm:justify-start">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      Style: <strong className="text-slate-200 uppercase">{selectedAvatar.style}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      Personality: <strong className="text-slate-200 capitalize">{selectedAvatar.personalityProfile}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      Status: <strong className="text-cyan-300 uppercase">{runtimeState.statusText}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
                <button
                  onClick={handleSimulateVoice}
                  className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
                >
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                  <span>Test Voice Synthesis</span>
                </button>
                <button
                  onClick={() => onOpenCustomizer(selectedAvatar.id)}
                  className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold transition-colors shadow-sm shadow-cyan-600/30"
                >
                  <Sliders className="w-4 h-4" />
                  <span>Customize Selected</span>
                </button>
              </div>
            </div>

            {/* Presets Grid */}
            <div>
              <h2 className="text-sm font-bold text-slate-300 mb-3 tracking-wider flex items-center gap-2">
                <span>PRESET ENTITY GALLERY</span>
                <span className="text-xs text-slate-400 font-normal">({avatars.length} available)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {avatars.map((av) => {
                  const isSelected = av.id === selectedAvatar.id;
                  return (
                    <div
                      key={av.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between transition-all group ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-400/80 shadow-lg shadow-cyan-950/40 ring-1 ring-cyan-500/40'
                          : 'bg-[#090e1a]/80 border-slate-800/80 hover:border-cyan-800/60 hover:bg-[#0c1324]'
                      }`}
                    >
                      <div>
                        <div className="h-40 rounded-lg bg-slate-950/80 border border-slate-900 flex items-center justify-center relative mb-3 overflow-hidden">
                          <AvatarVisual
                            avatar={av}
                            runtimeState={runtimeState}
                            settings={settings}
                            size="medium"
                          />
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] uppercase bg-slate-900/80 border border-slate-800 text-slate-300">
                            {av.style}
                          </span>
                          {isSelected && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold bg-cyan-500 text-slate-950 flex items-center gap-1">
                              <Check className="w-3 h-3" /> ACTIVE
                            </span>
                          )}
                        </div>

                        <h3 className="text-xs font-bold text-slate-100 flex items-center justify-between">
                          <span>{av.name}</span>
                          <span className="text-[10px] text-slate-400 capitalize">{av.personalityProfile}</span>
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                          {av.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-2">
                        <button
                          onClick={() => onSelectAvatar(av.id)}
                          disabled={isSelected}
                          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-slate-900 text-cyan-400 border border-cyan-500/30'
                              : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950'
                          }`}
                        >
                          {isSelected ? 'ACTIVE' : 'SELECT'}
                        </button>
                        <button
                          onClick={() => onOpenCustomizer(av.id)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-300"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AGENT MATRIX */}
        {activeTab === 'agent_matrix' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-950/60 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Specialized Agent Visual Pairings</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  When an agent becomes active, its dedicated visual identity temporarily reflects on the avatar stage.
                </p>
              </div>

              <button
                onClick={() => onUpdateSettings({ autoSwitchOnAgentActivity: !settings.autoSwitchOnAgentActivity })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  settings.autoSwitchOnAgentActivity
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                Auto-Switch on Activity: {settings.autoSwitchOnAgentActivity ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agents.map((ag) => (
                <div key={ag.id} className="p-4 rounded-xl bg-[#080d1a] border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-cyan-400" />
                      <span className="font-bold text-xs text-slate-100">{ag.name}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      {ag.specialization}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">{ag.role}</p>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                    <span className="text-[10px] text-slate-300">Avatar Archetype:</span>
                    <span className="text-xs font-bold text-cyan-300">
                      {ag.id === 'ATLAS'
                        ? 'Crystalline Science'
                        : ag.id === 'ECHO'
                        ? 'Cyber Operator Human'
                        : ag.id === 'SENTINEL'
                        ? 'Fenrir Cyber-Wolf'
                        : ag.id === 'ORBIT'
                        ? 'Astronaut Space'
                        : ag.id === 'SPECTER'
                        ? 'Investigation Phantom'
                        : ag.id === 'VECTOR'
                        ? 'Automation Machine'
                        : ag.id === 'FORGE'
                        ? 'Cyber Dragon'
                        : 'NEXUS Core'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EVENT BUS DIAGNOSTICS */}
        {activeTab === 'event_bus' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-950/60">
              <h3 className="text-sm font-bold text-slate-100 mb-1">
                Avatar State Machine Diagnostic Console
              </h3>
              <p className="text-xs text-slate-400">
                Trigger and test event bus broadcasts (Architecture: HOLLOW9 CORE → NEXUS → AGENT EVENT BUS → AVATAR CONTROLLER → AVATAR UI).
              </p>
            </div>

            {/* State Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {[
                { st: 'idle', label: '1. IDLE', color: 'bg-slate-800 hover:bg-slate-700 text-slate-200' },
                { st: 'listening', label: '2. LISTENING', color: 'bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border-cyan-600/50' },
                { st: 'thinking', label: '3. THINKING', color: 'bg-purple-950 hover:bg-purple-900 text-purple-300 border-purple-600/50' },
                { st: 'researching', label: '4. RESEARCHING', color: 'bg-blue-950 hover:bg-blue-900 text-blue-300 border-blue-600/50' },
                { st: 'executing', label: '5. EXECUTING (72%)', color: 'bg-teal-950 hover:bg-teal-900 text-teal-300 border-teal-600/50' },
                { st: 'success', label: '6. SUCCESS (COMPLETE)', color: 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border-emerald-600/50' },
                { st: 'error', label: '7. ERROR (FAILED)', color: 'bg-rose-950 hover:bg-rose-900 text-rose-300 border-rose-600/50' },
                { st: 'offline', label: '8. OFFLINE MODE', color: 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700' },
                { st: 'halted', label: '9. SYSTEM HALTED', color: 'bg-rose-900 hover:bg-rose-800 text-rose-100 border-rose-500' },
              ].map((btn) => (
                <button
                  key={btn.st}
                  onClick={() => handleSimulateState(btn.st as AvatarVisualState)}
                  className={`p-3 rounded-xl border font-bold text-xs transition-all text-center ${btn.color} ${
                    runtimeState.state === btn.st ? 'ring-2 ring-cyan-400' : ''
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Current State Inspector */}
            <div className="p-4 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs space-y-2">
              <div className="text-cyan-400 font-bold">CURRENT RUNTIME EVENT BUS EMISSION:</div>
              <pre className="text-slate-300 overflow-x-auto p-2 bg-slate-950 rounded">
                {JSON.stringify(runtimeState, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 4: AI AVATAR SYNTHESIS */}
        {activeTab === 'synthesis' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40">
              <h3 className="text-sm font-bold text-cyan-300">
                Future AI-Generated Avatar Synthesis Architecture
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                As detailed in the HOLLOW9 specification (Page 15), provide a prompt, style directive, and personality to synthesize custom avatar entities that compile seamlessly into the configuration-driven rendering engine.
              </p>
            </div>

            {generationNotice && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs">
                {generationNotice}
              </div>
            )}

            <form onSubmit={handleSynthesizeAvatar} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-xs font-bold mb-1.5">
                  NATURAL LANGUAGE ENTITY SPECIFICATION
                </label>
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder='e.g., "Kitsune Cyber-Guardian with violet plasma eyes and high-frequency stealth cloak"'
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Outputs complete AvatarConfig JSON entity
                </span>
                <button
                  type="submit"
                  disabled={!aiPrompt.trim() || isGenerating}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-600/30"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGenerating ? 'Synthesizing...' : 'Synthesize Avatar'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-950/60">
              <h3 className="text-sm font-bold text-slate-100 mb-1">Global Avatar Settings & Persistence</h3>
              <p className="text-xs text-slate-400">
                All changes persist automatically in localStorage and coordinate with HOLLOW9 views.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Setting 1: Enable Avatar */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">Enable Avatar System</span>
                  <span className="text-[11px] text-slate-400">Render avatar in Command Center and overlays</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ enabled: !settings.enabled })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.enabled ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.enabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Setting 2: Floating Mode */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">Floating Corner Assistant</span>
                  <span className="text-[11px] text-slate-400">Compact floating overlay on non-command views</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ floatingMode: !settings.floatingMode })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.floatingMode ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.floatingMode ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Setting 3: Reduced Motion */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-amber-300 block">Reduced Motion Mode</span>
                  <span className="text-[11px] text-slate-400">Accessibility mode for sensitivity to animations</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.reducedMotion ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.reducedMotion ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Setting 4: Glitch Effects */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">Glitch & Cyber Distortion</span>
                  <span className="text-[11px] text-slate-400">Subtle 8-bit digital scanline distortion</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ glitchEffects: !settings.glitchEffects })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.glitchEffects ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.glitchEffects ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Setting 5: Audio Reactive */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">Audio-Reactive Animation</span>
                  <span className="text-[11px] text-slate-400">Pulse eyes and waveform with voice frequency</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ audioReactive: !settings.audioReactive })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.audioReactive ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.audioReactive ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Setting 6: Show Agent Identity */}
              <div className="p-4 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">Show Agent Identity</span>
                  <span className="text-[11px] text-slate-400">Display active specialist (e.g. ATLAS, VECTOR)</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ showAgentIdentity: !settings.showAgentIdentity })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    settings.showAgentIdentity ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {settings.showAgentIdentity ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
