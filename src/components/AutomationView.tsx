import React, { useState } from 'react';
import { Zap, Play, Pause, Clock, AlertTriangle, Plus, CheckCircle, Shield } from 'lucide-react';
import { AutomationWorkflow } from '../types';

interface AutomationViewProps {
  workflows: AutomationWorkflow[];
  onRunWorkflow: (workflowId: string) => Promise<void>;
  onCreateWorkflow: (newWf: Partial<AutomationWorkflow>) => Promise<void>;
  isProcessing: boolean;
}

export const AutomationView: React.FC<AutomationViewProps> = ({
  workflows,
  onRunWorkflow,
  onCreateWorkflow,
  isProcessing,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [triggerDesc, setTriggerDesc] = useState('');
  const [triggerType, setTriggerType] = useState<'time' | 'event' | 'sensor' | 'schedule'>('time');
  const [agentId, setAgentId] = useState('VECTOR');
  const [actionDesc, setActionDesc] = useState('');
  const [permLevel, setPermLevel] = useState<'safe' | 'elevated' | 'restricted'>('safe');

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !actionDesc.trim()) return;

    await onCreateWorkflow({
      title: title.trim(),
      trigger: {
        type: triggerType,
        description: triggerDesc.trim() || 'Trigger criteria',
      },
      action: {
        agentId,
        agentName: agentId,
        description: actionDesc.trim(),
      },
      permissionLevel: permLevel,
      status: 'active',
      failureHandling: 'notify',
    });

    setTitle('');
    setTriggerDesc('');
    setActionDesc('');
    setShowCreateModal(false);
  };

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6 bg-tech-grid font-mono">
      {/* Top Banner */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-950/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-teal-400" />
            <h2 className="text-base font-bold text-slate-100">
              VECTOR Automation Engine
            </h2>
            <span className="px-2 py-0.5 rounded bg-teal-950/80 border border-teal-500/40 text-teal-300 text-xs">
              Autonomous Routines
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl font-sans">
            Configure WHEN / THEN event loops with strict permission scopes. External triggers require authorization gates before executing system actions.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Automation
        </button>
      </div>

      {/* Workflows Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workflows.map((wf) => (
          <div
            key={wf.id}
            className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px]">
                  {wf.trigger.type.toUpperCase()} TRIGGER
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    wf.permissionLevel === 'safe'
                      ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
                      : wf.permissionLevel === 'elevated'
                      ? 'bg-amber-950 border-amber-500/50 text-amber-300'
                      : 'bg-rose-950 border-rose-500/50 text-rose-300'
                  }`}
                >
                  {wf.permissionLevel}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-100">{wf.title}</h3>

              {/* WHEN Clause */}
              <div className="p-2.5 rounded bg-black/40 border border-slate-900 text-xs space-y-1">
                <span className="text-cyan-400 font-bold text-[10px] block">WHEN:</span>
                <p className="text-slate-300 text-[11px] font-sans">{wf.trigger.description}</p>
              </div>

              {/* THEN Clause */}
              <div className="p-2.5 rounded bg-black/40 border border-slate-900 text-xs space-y-1">
                <span className="text-teal-400 font-bold text-[10px] block">
                  THEN ({wf.action.agentName}):
                </span>
                <p className="text-slate-300 text-[11px] font-sans">{wf.action.description}</p>
              </div>
            </div>

            {/* Bottom Execution & Trigger Controls */}
            <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-xs">
              <div className="text-[10px] text-slate-500 space-y-0.5">
                <div>Last Run: {wf.lastRun ? new Date(wf.lastRun).toLocaleTimeString() : 'Never'}</div>
                <div>Handling: {wf.failureHandling}</div>
              </div>

              <button
                onClick={() => onRunWorkflow(wf.id)}
                disabled={isProcessing}
                className="px-3 py-1 rounded bg-teal-950 hover:bg-teal-900 border border-teal-500/40 text-teal-300 font-bold text-xs flex items-center gap-1 transition-colors"
              >
                <Play className="w-3 h-3 text-teal-400" />
                Run Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create Workflow */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-5 rounded-xl bg-slate-950 border border-teal-500/50 space-y-4">
            <h3 className="text-sm font-bold text-teal-300 uppercase tracking-wider">
              Define New Automation Workflow
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Workflow Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Daily Project Status Sync"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Trigger Type</label>
                  <select
                    value={triggerType}
                    onChange={(e: any) => setTriggerType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none"
                  >
                    <option value="time">Time-based</option>
                    <option value="schedule">Periodic Interval</option>
                    <option value="event">System Event</option>
                    <option value="sensor">Telemetry Sensor</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Permission Scope</label>
                  <select
                    value={permLevel}
                    onChange={(e: any) => setPermLevel(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none"
                  >
                    <option value="safe">Safe (Local only)</option>
                    <option value="elevated">Elevated (Data access)</option>
                    <option value="restricted">Restricted (Gate required)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">WHEN (Condition / Schedule)</label>
                <input
                  type="text"
                  required
                  value={triggerDesc}
                  onChange={(e) => setTriggerDesc(e.target.value)}
                  placeholder="e.g. Every day at 09:00 AM or Upon new research claim"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Target Agent</label>
                <select
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none"
                >
                  <option value="VECTOR">VECTOR (Automation)</option>
                  <option value="SENTINEL">SENTINEL (Security)</option>
                  <option value="ATLAS">ATLAS (Research)</option>
                  <option value="ORBIT">ORBIT (Astronomy)</option>
                  <option value="LEDGER">LEDGER (Finance)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">THEN (Automated Action)</label>
                <textarea
                  rows={2}
                  required
                  value={actionDesc}
                  onChange={(e) => setActionDesc(e.target.value)}
                  placeholder="Describe action executed by selected agent..."
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-900 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold"
                >
                  Save Automation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
