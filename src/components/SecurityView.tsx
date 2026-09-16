import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Eye,
  Activity,
  CheckCircle,
  RefreshCw,
  Clock,
  ListFilter,
} from 'lucide-react';
import { AuditLog, SystemStatus } from '../types';
import { SecurityTimeline } from './SecurityTimeline';

interface SecurityViewProps {
  logs: AuditLog[];
  status: SystemStatus | null;
  onRunAudit: () => Promise<void>;
  isProcessing: boolean;
  onOpenCase?: (title: string, target: string, summary: string) => void;
}

export const SecurityView: React.FC<SecurityViewProps> = ({
  logs,
  status,
  onRunAudit,
  isProcessing,
  onOpenCase,
}) => {
  const [viewMode, setViewMode] = useState<'timeline' | 'compact'>('timeline');

  const getSeverityBadge = (level: AuditLog['level']) => {
    switch (level) {
      case 'info':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-700 text-slate-300">
            INFO
          </span>
        );
      case 'warn':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 border border-amber-500/50 text-amber-300">
            WARN
          </span>
        );
      case 'alert':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 border border-rose-500/50 text-rose-300">
            ALERT
          </span>
        );
      case 'security':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950/80 border border-cyan-500/50 text-cyan-300">
            SECURITY
          </span>
        );
      case 'emergency':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 border border-rose-600 text-rose-200 animate-pulse">
            EMERGENCY
          </span>
        );
    }
  };

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6 bg-tech-grid font-mono">
      {/* Header Posture Card */}
      <div className="p-5 rounded-xl bg-slate-950/80 border border-cyan-950/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-100">
              SENTINEL Security & Governance Enclave
            </h2>
            <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              STATUS: HARDENED
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl font-sans">
            Continuous posture monitoring. All agent operations are strictly ring-fenced within sandboxed execution enclaves. Zero credential leakage guarantee.
          </p>
        </div>

        <button
          onClick={onRunAudit}
          disabled={isProcessing}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shrink-0"
        >
          {isProcessing ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Activity className="w-4 h-4" />
          )}
          Run SENTINEL Audit
        </button>
      </div>

      {/* Security Principles & Hardening Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold text-[10px]">API SECRETS</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-slate-200 font-bold">Zero Client Exposure</div>
          <p className="text-slate-500 text-[11px] font-sans">
            All AI & third-party keys are confined strictly to backend environment layers.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold text-[10px]">CONFIRMATION GATES</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-slate-200 font-bold">Mandatory Gatekeeper</div>
          <p className="text-slate-500 text-[11px] font-sans">
            Destructive, code execution, or financial workflows require human approval.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold text-[10px]">KILL SWITCH SYSTEM</span>
            <span
              className={`text-[10px] font-bold ${
                status?.killSwitchActive ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {status?.killSwitchActive ? 'ENGAGED' : 'ARMED & READY'}
            </span>
          </div>
          <div className="text-slate-200 font-bold">Instant Core Shutdown</div>
          <p className="text-slate-500 text-[11px] font-sans">
            Single-click emergency cutoff stops all agent execution loops and triggers safe state.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold text-[10px]">MEMORY ENCLAVES</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-slate-200 font-bold">Isolated Tiering</div>
          <p className="text-slate-500 text-[11px] font-sans">
            Sensitive user credentials are protected by permission walls.
          </p>
        </div>
      </div>

      {/* Visual Timeline Section Header & View Mode Switcher */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-slate-200 text-sm tracking-wide uppercase">
            Audit Ledger & Telemetry Chronology
          </h3>
        </div>

        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'timeline'
                ? 'bg-cyan-950 border border-cyan-500/50 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Visual Timeline
          </button>
          <button
            onClick={() => setViewMode('compact')}
            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
              viewMode === 'compact'
                ? 'bg-cyan-950 border border-cyan-500/50 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            Stream View
          </button>
        </div>
      </div>

      {/* Primary Visual Timeline Component */}
      {viewMode === 'timeline' ? (
        <SecurityTimeline
          logs={logs}
          onOpenCase={onOpenCase}
          onRunAudit={onRunAudit}
          isProcessing={isProcessing}
        />
      ) : (
        /* Immutable Audit Log Stream View */
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              Raw Audit Telemetry Stream
            </span>
            <span className="text-slate-400 text-[11px]">
              Total Entries: {logs.length}
            </span>
          </div>

          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded bg-slate-900/50 border border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getSeverityBadge(log.level)}
                    <span className="text-slate-400 text-[10px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 font-bold text-[10px]">
                      {log.agentId || 'SYSTEM'}
                    </span>
                    <span className="font-bold text-slate-200">{log.action}</span>
                  </div>
                  <p className="text-slate-300 text-xs font-sans pl-1">{log.details}</p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-[10px] font-bold ${
                      log.humanAuthorized ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {log.humanAuthorized ? 'HUMAN AUTHORIZED' : 'INTERNAL CALL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
