import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Cpu,
  Shield,
  Search,
  Sparkles,
  Zap,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Volume2,
  Mic,
  MicOff,
  Clock,
  ArrowRight,
  RefreshCw,
  Info,
  Check,
  X,
  FileText,
  FolderOpen
} from 'lucide-react';
import {
  SystemTask,
  Agent,
  ConfidenceLevel,
  SystemStatus,
  AvatarConfig,
  AvatarRuntimeState,
  AvatarSettings,
} from '../types';
import { AvatarStage } from './avatar/AvatarStage';
import { avatarEventBus } from '../lib/avatarEventBus';

interface CommandCenterProps {
  status: SystemStatus | null;
  tasks: SystemTask[];
  agents: Agent[];
  onExecuteCommand: (prompt: string, preferredAgent?: string) => Promise<void>;
  onConfirmTask: (taskId: string, approved: boolean) => Promise<void>;
  onQuickAction: (actionType: string) => void;
  voiceEnabled: boolean;
  onSpeakText: (text: string) => void;
  isProcessing: boolean;
  onOpenGooglePicker?: () => void;
  avatar?: AvatarConfig;
  runtimeState?: AvatarRuntimeState;
  avatarSettings?: AvatarSettings;
  onUpdateAvatarSettings?: (settings: Partial<AvatarSettings>) => void;
  onOpenGallery?: () => void;
  onOpenCustomizer?: (avatarId?: string) => void;
  onToggleFullscreen?: () => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  status,
  tasks,
  agents,
  onExecuteCommand,
  onConfirmTask,
  onQuickAction,
  voiceEnabled,
  onSpeakText,
  isProcessing,
  onOpenGooglePicker,
  avatar,
  runtimeState,
  avatarSettings,
  onUpdateAvatarSettings,
  onOpenGallery,
  onOpenCustomizer,
  onToggleFullscreen,
}) => {
  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<string>('NEXUS');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of tasks feed
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [tasks, isProcessing]);

  // Voice speech-to-text recognition handler
  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech Recognition is not natively supported in this browser environment. You can type commands directly.');
      return;
    }

    try {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        avatarEventBus.setListening(true);
      };
      recognition.onend = () => {
        setIsListening(false);
        avatarEventBus.setListening(false);
      };
      recognition.onerror = () => {
        setIsListening(false);
        avatarEventBus.setListening(false);
      };
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.start();
    } catch {
      setIsListening(false);
      avatarEventBus.setListening(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isProcessing) return;
    const promptToSend = inputPrompt.trim();
    setInputPrompt('');
    avatarEventBus.setState('thinking', 'PROCESSING INFERENCE');
    if (selectedAgent && selectedAgent !== 'NEXUS') {
      avatarEventBus.setAgent(selectedAgent, selectedAgent);
    }
    await onExecuteCommand(promptToSend, selectedAgent === 'NEXUS' ? undefined : selectedAgent);
  };

  const toggleTaskExpansion = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const getConfidenceBadge = (confidence: ConfidenceLevel) => {
    switch (confidence) {
      case 'HIGH':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/70 border border-emerald-500/50 text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            HIGH CONFIDENCE
          </span>
        );
      case 'MODERATE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950/70 border border-cyan-500/50 text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            MODERATE CONFIDENCE
          </span>
        );
      case 'LOW':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950/70 border border-amber-500/50 text-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            LOW CONFIDENCE
          </span>
        );
      case 'SPECULATIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/70 border border-rose-500/50 text-rose-300">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            SPECULATIVE / HYPOTHESIS
          </span>
        );
    }
  };

  const getEvidenceTypeLabel = (type: string) => {
    switch (type) {
      case 'established_fact':
        return <span className="text-emerald-400 font-semibold">[Fact]</span>;
      case 'strong_evidence':
        return <span className="text-cyan-400 font-semibold">[Strong Evidence]</span>;
      case 'reasonable_inference':
        return <span className="text-blue-400 font-semibold">[Inference]</span>;
      case 'hypothesis':
        return <span className="text-amber-400 font-semibold">[Hypothesis]</span>;
      case 'speculation':
        return <span className="text-orange-400 font-semibold">[Speculation]</span>;
      default:
        return <span className="text-slate-400">[Unsupported]</span>;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-tech-grid">
      {/* Top Status & Metrics Strip */}
      <div className="border-b border-cyan-950/40 bg-[#07090e]/90 p-3 lg:px-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs font-mono">
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">AI ENGINE</span>
            <span className="text-cyan-300 font-semibold flex items-center gap-1 mt-0.5">
              <Cpu className="w-3 h-3 text-cyan-400" />
              gemini-3.8-flash
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">ACTIVE AGENTS</span>
            <span className="text-emerald-300 font-semibold mt-0.5 block">
              {status?.agentsOnline || 10} / {status?.totalAgents || 10} Online
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">AUTONOMY LEVEL</span>
            <span className="text-cyan-400 font-semibold mt-0.5 block">
              {status?.autonomyMode || 'SUPERVISED'}
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">MEMORY TIERS</span>
            <span className="text-indigo-300 font-semibold mt-0.5 block">
              {status?.memoryRecordsCount || 3} Active Records
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">SECURITY ENCLAVE</span>
            <span className="text-emerald-400 font-semibold mt-0.5 block flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-400" />
              HARDENED
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900/50 border border-slate-800">
            <span className="text-slate-300 block text-[10px]">KILL SWITCH</span>
            <span className={status?.killSwitchActive ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
              {status?.killSwitchActive ? 'ENGAGED' : 'ARMED / READY'}
            </span>
          </div>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="flex items-center gap-2 mt-2.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-300 font-mono text-[11px] shrink-0">QUICK DIRECTIVES:</span>
          <button
            onClick={() => onQuickAction('research')}
            className="px-2.5 py-1 rounded bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-800/40 text-cyan-300 shrink-0 transition-colors"
          >
            Scientific Research
          </button>
          <button
            onClick={() => onQuickAction('investigation')}
            className="px-2.5 py-1 rounded bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/40 text-amber-300 shrink-0 transition-colors"
          >
            Digital Investigation
          </button>
          <button
            onClick={() => onQuickAction('security_check')}
            className="px-2.5 py-1 rounded bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/40 text-emerald-300 shrink-0 transition-colors"
          >
            Cybersecurity Threat Audit
          </button>
          <button
            onClick={() => onQuickAction('anomaly')}
            className="px-2.5 py-1 rounded bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-800/40 text-indigo-300 shrink-0 transition-colors"
          >
            Orbital & Telemetry Anomaly
          </button>
          <button
            onClick={() => onQuickAction('workflow')}
            className="px-2.5 py-1 rounded bg-teal-950/40 hover:bg-teal-900/50 border border-teal-800/40 text-teal-300 shrink-0 transition-colors"
          >
            Automation Workflow
          </button>
          <button
            onClick={() => onQuickAction('memory')}
            className="px-2.5 py-1 rounded bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/40 text-slate-300 shrink-0 transition-colors"
          >
            Inspect Memory
          </button>
        </div>
      </div>

      {/* Main Workspace Split: Desktop: AVATAR | CHAT, Mobile: AVATAR ↓ CHAT */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* HOLLOW9 Avatar Stage */}
        {avatar && runtimeState && avatarSettings && avatarSettings.enabled && (
          <AvatarStage
            avatar={avatar}
            runtimeState={runtimeState}
            settings={avatarSettings}
            onUpdateSettings={onUpdateAvatarSettings || (() => {})}
            onStartVoice={handleMicClick}
            onStopVoice={() => {
              setIsListening(false);
              avatarEventBus.setListening(false);
            }}
            onOpenGallery={onOpenGallery || (() => {})}
            onOpenCustomizer={onOpenCustomizer || (() => {})}
            onToggleFullscreen={onToggleFullscreen || (() => {})}
            onToggleCollapse={() => {
              if (onUpdateAvatarSettings) {
                onUpdateAvatarSettings({ collapsedInChat: !avatarSettings.collapsedInChat });
              }
            }}
            isCollapsed={Boolean(avatarSettings.collapsedInChat)}
          />
        )}

        {/* Chat / Tasks Feed & Input Dock */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Main Execution Log / Task Feed */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
        {tasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-slate-950/30">
            <Cpu className="w-12 h-12 text-cyan-500/50 mb-3 animate-pulse" />
            <h3 className="font-display text-lg font-bold text-slate-200 uppercase tracking-wider">
              HOLLOW9 Core Ready
            </h3>
            <p className="text-slate-400 text-xs font-mono max-w-md mt-1">
              Enter a command to route through the NEXUS coordination layer. Specializing agents will decompose requirements and provide structured findings.
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            const isExpanded = expandedTaskIds[task.id] !== false; // expanded by default
            return (
              <div
                key={task.id}
                className={`rounded-xl border transition-all ${
                  task.status === 'awaiting_confirmation'
                    ? 'bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-950/20'
                    : task.status === 'halted'
                    ? 'bg-rose-950/20 border-rose-500/40'
                    : 'bg-[#090d15]/90 border-cyan-950/60 shadow-sm'
                }`}
              >
                {/* Task Header */}
                <div className="p-3.5 border-b border-slate-800/80 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-cyan-400">
                        NEXUS DISPATCH #{task.id.slice(-6)}
                      </span>
                      {getConfidenceBadge(task.confidence)}
                      {task.status === 'awaiting_confirmation' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-900/60 text-amber-300 border border-amber-600/50 animate-pulse">
                          CONFIRMATION GATE REQUIRED
                        </span>
                      )}
                      {task.status === 'halted' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-900/60 text-rose-300 border border-rose-600/50">
                          HALTED BY KILL SWITCH
                        </span>
                      )}
                      {task.status === 'completed' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-100 font-mono tracking-wide">
                      "{task.prompt}"
                    </h4>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-300 pt-0.5">
                      <span className="text-slate-300">Agents:</span>
                      {task.assignedAgents.map((agentId) => (
                        <span
                          key={agentId}
                          className="px-1.5 py-0.2 rounded bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-[10px]"
                        >
                          {agentId}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {task.finalOutput && (
                      <button
                        onClick={() => onSpeakText(task.finalOutput || '')}
                        title="Speak response"
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => toggleTaskExpansion(task.id)}
                      className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirmation Gate Alert Box */}
                {task.status === 'awaiting_confirmation' && task.confirmationDetails && (
                  <div className="p-3 bg-amber-950/40 border-b border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-amber-300 font-bold">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span>{task.confirmationDetails.actionName}</span>
                        <span className="px-1.5 py-0.2 rounded bg-amber-900/80 text-amber-200 text-[10px]">
                          Risk: {task.confirmationDetails.riskLevel}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px]">{task.confirmationDetails.parameters}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onConfirmTask(task.id, false)}
                        className="flex items-center gap-1 px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-rose-400" />
                        Reject
                      </button>
                      <button
                        onClick={() => onConfirmTask(task.id, true)}
                        className="flex items-center gap-1 px-3 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 text-xs font-semibold transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Authorize Action
                      </button>
                    </div>
                  </div>
                )}

                {/* Expanded Details: NEXUS Reasoning + Agent Messages */}
                {isExpanded && (
                  <div className="p-4 space-y-3.5 bg-black/20">
                    {/* NEXUS Orchestration Summary */}
                    <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-900/40 font-mono text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px] uppercase tracking-wider">
                        <Cpu className="w-3.5 h-3.5" />
                        NEXUS Coordination Summary
                      </div>
                      <p className="text-slate-300 leading-relaxed">{task.reasoningSummary}</p>
                    </div>

                    {/* Agent Sub-Outputs */}
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-semibold">
                        Agent Outputs & Empirical Evidence Breakdown:
                      </div>

                      {task.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs font-mono"
                        >
                          <div className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-cyan-300">{msg.agentName}</span>
                              <span className="text-slate-300 text-[10px]">({msg.objective})</span>
                            </div>
                            {getConfidenceBadge(msg.confidence)}
                          </div>

                          {/* Output text */}
                          <div className="text-slate-200 leading-relaxed whitespace-pre-line">
                            {msg.output}
                          </div>

                          {/* Evidence Items (Distinguishing Fact vs Inference vs Speculation) */}
                          {msg.evidence && msg.evidence.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-900 space-y-1">
                              <span className="text-[10px] text-slate-300 uppercase tracking-wide block">
                                Verified Evidence & Sources:
                              </span>
                              {msg.evidence.map((ev, i) => (
                                <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                                  {getEvidenceTypeLabel(ev.type)}
                                  <span>{ev.claim}</span>
                                  {ev.source && (
                                    <span className="text-slate-300 text-[10px]">({ev.source})</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reasoning & Constraints */}
                          <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1">
                            <span>Constraints: {msg.constraints}</span>
                            <span>Tools: {msg.tools.join(', ')}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Final Integrated Briefing */}
                    {task.finalOutput && (
                      <div className="p-3.5 rounded-lg bg-gradient-to-br from-cyan-950/30 to-slate-900/50 border border-cyan-500/30 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-cyan-300 font-mono font-bold text-xs uppercase tracking-wider">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          HOLLOW9 Final Integrated Assessment
                        </div>
                        <div className="text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-line">
                          {task.finalOutput}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isProcessing && (
          <div className="p-4 rounded-xl border border-cyan-500/40 bg-cyan-950/20 flex items-center gap-3 text-xs font-mono text-cyan-300 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>NEXUS Layer decomposing intent and coordinating specialized agents...</span>
          </div>
        )}
      </div>

      {/* Interactive Command Input Box */}
      <div className="p-3 lg:p-4 border-t border-cyan-950/40 bg-[#07090e]/95 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <div className="flex items-center gap-2">
              <span>TARGET ORCHESTRATOR:</span>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-cyan-300 text-xs rounded px-2 py-0.5 focus:outline-none focus:border-cyan-500"
              >
                <option value="NEXUS">NEXUS (Autonomous Multi-Agent Routing)</option>
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.specialization})
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Human In The Loop Active
            </span>
          </div>

          <div className="relative flex items-center rounded-xl bg-slate-950/90 border border-cyan-900/60 focus-within:border-cyan-500/80 shadow-inner focus-within:shadow-cyan-950/50 transition-all">
            <textarea
              id="input-command-prompt"
              rows={2}
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={
                status?.killSwitchActive
                  ? 'EMERGENCY KILL SWITCH ACTIVE — All tasks are locked until disengaged'
                  : 'Enter command (e.g., "Research relativistic propulsion constraints", "Investigate IP address 198.51.100.23", "Audit threat model")'
              }
              disabled={Boolean(status?.killSwitchActive) || isProcessing}
              className="w-full bg-transparent p-3 pr-24 text-xs font-mono text-slate-100 placeholder-slate-400 focus:outline-none resize-none"
            />

            <div className="absolute right-2 flex items-center gap-1.5">
              {onOpenGooglePicker && (
                <button
                  type="button"
                  onClick={onOpenGooglePicker}
                  title="Pick Google Drive file as context"
                  className="p-2 rounded-lg border border-slate-800 bg-slate-900/80 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handleMicClick}
                title="Voice input"
                className={`p-2 rounded-lg border transition-colors ${
                  isListening
                    ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-cyan-300'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                id="btn-send-command"
                type="submit"
                disabled={!inputPrompt.trim() || Boolean(status?.killSwitchActive) || isProcessing}
                className="p-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:hover:bg-cyan-600 text-slate-950 font-bold transition-all shadow-sm shadow-cyan-600/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
  );
};
