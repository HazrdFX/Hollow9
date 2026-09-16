import React, { useState } from 'react';
import {
  Users,
  Shield,
  Cpu,
  Atom,
  MessageSquare,
  Sparkles,
  ShieldAlert,
  Search,
  Compass,
  Zap,
  TrendingUp,
  Code,
  Check,
  Power,
  RotateCcw,
  Sliders,
  SlidersHorizontal,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Agent, AgentStatus, AutonomyMode } from '../types';

interface AgentCenterProps {
  agents: Agent[];
  onUpdateAgent: (agentId: string, updates: Partial<Agent>) => Promise<void>;
}

export const AgentCenter: React.FC<AgentCenterProps> = ({ agents, onUpdateAgent }) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id || 'NEXUS');

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || agents[0];

  const getAgentIcon = (id: string) => {
    switch (id) {
      case 'NEXUS':
        return Cpu;
      case 'ATLAS':
        return Atom;
      case 'ECHO':
        return MessageSquare;
      case 'CATALYST':
        return Sparkles;
      case 'SENTINEL':
        return ShieldAlert;
      case 'SPECTER':
        return Search;
      case 'ORBIT':
        return Compass;
      case 'VECTOR':
        return Zap;
      case 'LEDGER':
        return TrendingUp;
      case 'FORGE':
        return Code;
      default:
        return Users;
    }
  };

  const getStatusColor = (status: AgentStatus) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'busy':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'standby':
        return 'bg-slate-500/20 text-slate-300 border-slate-500/40';
      case 'disabled':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'restricted':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'halted':
        return 'bg-rose-950 text-rose-400 border-rose-600';
    }
  };

  const handleToggleStatus = (agent: Agent) => {
    const nextStatus: AgentStatus = agent.status === 'disabled' ? 'online' : 'disabled';
    onUpdateAgent(agent.id, { status: nextStatus });
  };

  const handleTogglePermission = (agent: Agent, permKey: string) => {
    const currentVal = agent.permissions[permKey] ?? true;
    onUpdateAgent(agent.id, {
      permissions: {
        ...agent.permissions,
        [permKey]: !currentVal,
      },
    });
  };

  const handleAutonomyChange = (agent: Agent, mode: AutonomyMode) => {
    onUpdateAgent(agent.id, { autonomyLevel: mode });
  };

  const handleResetAgent = (agent: Agent) => {
    onUpdateAgent(agent.id, {
      status: 'online',
      errorCount: 0,
      currentTask: undefined,
    });
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-tech-grid">
      {/* Agents Roster List */}
      <div className="w-full lg:w-80 border-r border-cyan-950/40 bg-[#070a10] p-4 overflow-y-auto space-y-2 shrink-0">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-mono">
          <span className="text-slate-400 font-bold uppercase tracking-wider">
            Agent Registry ({agents.length})
          </span>
          <span className="text-emerald-400 font-bold">100% Modularity</span>
        </div>

        <div className="space-y-1.5 pt-1">
          {agents.map((agent) => {
            const Icon = getAgentIcon(agent.id);
            const isSelected = selectedAgent?.id === agent.id;
            return (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`w-full p-3 rounded-lg border text-left transition-all flex items-start gap-3 ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200 shadow-sm shadow-cyan-950/30'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div
                  className="p-2 rounded-md shrink-0 mt-0.5 border"
                  style={{
                    backgroundColor: `${agent.color}15`,
                    borderColor: `${agent.color}40`,
                    color: agent.color,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold font-mono tracking-wide truncate">
                      {agent.name}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase ${getStatusColor(
                        agent.status
                      )}`}
                    >
                      {agent.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {agent.title}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>{agent.specialization}</span>
                    <span>{agent.tasksCompleted} Tasks</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Agent Detail & Configuration Enclave */}
      {selectedAgent && (
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
          {/* Agent Header Profile */}
          <div className="p-5 rounded-xl bg-slate-950/80 border border-cyan-950/80 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center border shadow-sm"
                style={{
                  backgroundColor: `${selectedAgent.color}15`,
                  borderColor: `${selectedAgent.color}60`,
                  color: selectedAgent.color,
                }}
              >
                {React.createElement(getAgentIcon(selectedAgent.id), { className: 'w-7 h-7' })}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-bold font-mono text-slate-100">
                    {selectedAgent.name}
                  </h2>
                  <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                    {selectedAgent.codeName}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase ${getStatusColor(
                      selectedAgent.status
                    )}`}
                  >
                    {selectedAgent.status}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-300">{selectedAgent.title}</p>
                <p className="text-xs text-slate-400 max-w-xl">{selectedAgent.role}</p>
              </div>
            </div>

            {/* Quick Agent Actions */}
            <div className="flex items-center gap-2 font-mono text-xs shrink-0">
              <button
                onClick={() => handleToggleStatus(selectedAgent)}
                className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 transition-colors ${
                  selectedAgent.status === 'disabled'
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300 hover:bg-emerald-900'
                    : 'bg-rose-950 border-rose-500 text-rose-300 hover:bg-rose-900'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {selectedAgent.status === 'disabled' ? 'Enable Agent' : 'Disable Agent'}
              </button>

              <button
                onClick={() => handleResetAgent(selectedAgent)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Autonomy & Safety Gate Control */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-slate-200 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  Agent Autonomy Level
                </span>
                <span className="text-[11px] text-cyan-400 font-bold">
                  {selectedAgent.autonomyLevel}
                </span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Defines human confirmation gate threshold for this specific agent's operations.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(['MANUAL', 'SUPERVISED', 'SEMI_AUTONOMOUS', 'AUTONOMOUS'] as AutonomyMode[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      onClick={() => handleAutonomyChange(selectedAgent, mode)}
                      className={`p-2 rounded border text-left transition-colors ${
                        selectedAgent.autonomyLevel === mode
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300'
                          : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-bold text-[10px]">{mode}</div>
                      <div className="text-[9px] text-slate-500">
                        {mode === 'MANUAL'
                          ? 'All calls require gate'
                          : mode === 'SUPERVISED'
                          ? 'Human gate for critical'
                          : mode === 'SEMI_AUTONOMOUS'
                          ? 'Safe calls auto-run'
                          : 'Full bounded execution'}
                      </div>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Granular Permission Scopes */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-slate-200 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Permission Scopes Matrix
                </span>
                <span className="text-[11px] text-slate-400">Human-Controlled</span>
              </div>
              <div className="space-y-2">
                {Object.entries(selectedAgent.permissions).map(([key, enabled]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-2 rounded bg-slate-900/50 border border-slate-800"
                  >
                    <div>
                      <span className="text-slate-200 font-bold capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <p className="text-[10px] text-slate-400">
                        Restricted to sandbox isolation boundary
                      </p>
                    </div>
                    <button
                      onClick={() => handleTogglePermission(selectedAgent, key)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${
                        enabled ? 'bg-emerald-600' : 'bg-slate-800'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Operational Metrics & Telemetry */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 font-mono text-xs space-y-3">
            <span className="font-bold text-slate-200 block pb-2 border-b border-slate-800">
              Agent Telemetry & Activity Record
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">TOTAL TASKS</span>
                <span className="text-slate-100 text-sm font-bold mt-0.5 block">
                  {selectedAgent.tasksCompleted}
                </span>
              </div>
              <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">ERROR COUNT</span>
                <span className="text-emerald-400 text-sm font-bold mt-0.5 block">
                  {selectedAgent.errorCount}
                </span>
              </div>
              <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">CONFIDENCE BASELINE</span>
                <span className="text-cyan-400 text-sm font-bold mt-0.5 block">
                  {selectedAgent.confidence}
                </span>
              </div>
              <div className="p-3 rounded bg-slate-900/40 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">LAST ACTIVE</span>
                <span className="text-slate-300 text-[11px] mt-0.5 block truncate">
                  {new Date(selectedAgent.lastActive).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
