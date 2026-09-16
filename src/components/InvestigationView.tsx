import React, { useState } from 'react';
import { Crosshair, Shield, Plus, Lock, Clock, Link, Hash, FileCheck, AlertCircle, FolderOpen } from 'lucide-react';
import { InvestigationCase, InvestigationEvidence, InvestigationEntity, ConfidenceLevel } from '../types';

interface InvestigationViewProps {
  cases: InvestigationCase[];
  onCreateCase: (title: string, target: string, summary: string) => Promise<void>;
  onAddEvidence: (caseId: string, name: string, type: string, notes: string) => Promise<void>;
  isProcessing: boolean;
  onOpenGooglePicker?: (caseId: string) => void;
}

export const InvestigationView: React.FC<InvestigationViewProps> = ({
  cases,
  onCreateCase,
  onAddEvidence,
  isProcessing,
  onOpenGooglePicker,
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id || '');
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showNewEvidenceModal, setShowNewEvidenceModal] = useState(false);

  // New Case Form state
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newSummary, setNewSummary] = useState('');

  // New Evidence Form state
  const [evName, setEvName] = useState('');
  const [evType, setEvType] = useState('Log / Telemetry');
  const [evNotes, setEvNotes] = useState('');

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const handleCreateCaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || isProcessing) return;
    await onCreateCase(newTitle.trim(), newTarget.trim(), newSummary.trim());
    setNewTitle('');
    setNewTarget('');
    setNewSummary('');
    setShowNewCaseModal(false);
  };

  const handleAddEvidenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evName.trim() || !activeCase || isProcessing) return;
    await onAddEvidence(activeCase.id, evName.trim(), evType, evNotes.trim());
    setEvName('');
    setEvNotes('');
    setShowNewEvidenceModal(false);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-tech-grid font-mono">
      {/* Investigation Cases Sidebar */}
      <div className="w-full lg:w-80 border-r border-cyan-950/40 bg-[#070a10] p-4 overflow-y-auto space-y-3 shrink-0">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-amber-400" />
            SPECTER Forensic Cases
          </span>
          <button
            onClick={() => setShowNewCaseModal(true)}
            className="p-1 rounded bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300"
            title="Open new case"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-1.5">
          {cases.map((c) => {
            const isSelected = activeCase?.id === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full p-3 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-amber-950/30 border-amber-500/50 text-amber-200'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-amber-400 font-bold">{c.id}</span>
                  <span className="text-emerald-400 uppercase font-bold">{c.status}</span>
                </div>
                <div className="text-xs font-semibold text-slate-200 truncate mt-0.5">{c.title}</div>
                <div className="text-[10px] text-slate-500 mt-1 truncate">Target: {c.target}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                  <span>{c.evidence.length} Evidence locked</span>
                  <span>{c.timeline.length} Events</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Case Details & Forensic Locker */}
      {activeCase ? (
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
          {/* Header */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-950/60 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold">
                  CASE: {activeCase.id}
                </span>
                <span className="text-slate-400">Target: {activeCase.target}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {onOpenGooglePicker && (
                  <button
                    onClick={() => onOpenGooglePicker(activeCase.id)}
                    className="px-2.5 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900/80 border border-cyan-500/50 text-cyan-300 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                    title="Ingest evidence files directly from Google Drive via Google Picker"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
                    Import Drive via Picker
                  </button>
                )}
                <button
                  onClick={() => setShowNewEvidenceModal(true)}
                  className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add & Hash Evidence
                </button>
              </div>
            </div>
            <h2 className="text-base font-bold text-slate-100">{activeCase.title}</h2>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">{activeCase.summary}</p>
          </div>

          {/* Evidence Locker & Chain of Custody */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                Evidence Locker & Immutable SHA-256 Chain of Custody
              </span>
              <span className="text-[10px] text-slate-400">Tamper-Evident Hashing</span>
            </div>

            <div className="space-y-2.5">
              {activeCase.evidence.length === 0 ? (
                <div className="text-slate-500 text-xs py-4 text-center">
                  No evidence locked into custody yet. Click "Add & Hash Evidence".
                </div>
              ) : (
                activeCase.evidence.map((ev) => (
                  <div key={ev.id} className="p-3 rounded bg-slate-900/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-emerald-400" />
                        <span className="font-bold text-slate-200">{ev.name}</span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 text-[10px]">
                          {ev.type}
                        </span>
                      </div>
                      <span className="text-emerald-400 text-[10px] font-bold">
                        CONFIDENCE: {ev.confidence}
                      </span>
                    </div>

                    <div className="p-2 rounded bg-black/40 border border-slate-800 font-mono text-[10px] text-cyan-300 break-all flex items-center gap-2">
                      <Hash className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                      <span>SHA-256: {ev.hash}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                      <div>
                        <span className="text-slate-500">Chain of Custody: </span>
                        <span className="text-slate-300">{ev.chainOfCustody}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Recorded: </span>
                        <span>{new Date(ev.collectedAt).toLocaleString()}</span>
                      </div>
                    </div>
                    {ev.notes && (
                      <p className="text-[11px] text-slate-300 font-sans">{ev.notes}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Timeline of Verified Events */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
            <span className="font-bold text-slate-200 uppercase tracking-wider block pb-2 border-b border-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Reconstructed Forensic Timeline
            </span>

            <div className="space-y-2">
              {activeCase.timeline.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-2.5 rounded bg-slate-900/40 border border-slate-800/60">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">{item.timestamp}</span>
                      <span className="text-slate-500 text-[10px]">Source: {item.source}</span>
                    </div>
                    <p className="text-slate-300 text-xs font-sans">{item.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Entities & Graph Nodes */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
            <span className="font-bold text-slate-200 uppercase tracking-wider block pb-2 border-b border-slate-800 flex items-center gap-2">
              <Link className="w-4 h-4 text-indigo-400" />
              Identified Entity Relationships
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {activeCase.entities.map((ent) => (
                <div key={ent.id} className="p-2.5 rounded bg-slate-900/50 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-cyan-300">{ent.name}</span>
                    <span className="text-[10px] text-slate-500 uppercase">{ent.type}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Linked to: {ent.relations.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8 text-slate-500 text-xs">
          Select or open an investigation case.
        </div>
      )}

      {/* Modal: Open Case */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-5 rounded-xl bg-slate-950 border border-amber-500/50 space-y-4">
            <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
              Open Lawful Investigation Case
            </h3>
            <form onSubmit={handleCreateCaseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Case Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unauthorized Credential Probe Detection"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Target Entity / Domain</label>
                <input
                  type="text"
                  required
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder="e.g. External IP 198.51.100.23 or Company Domain"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Summary / Objective</label>
                <textarea
                  rows={3}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Objective of investigation within legal and ethical bounds..."
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-900 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold"
                >
                  Open Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Evidence */}
      {showNewEvidenceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-5 rounded-xl bg-slate-950 border border-cyan-500/50 space-y-4">
            <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
              Lock Evidence into Custody
            </h3>
            <form onSubmit={handleAddEvidenceSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Evidence Name / Source</label>
                <input
                  type="text"
                  required
                  value={evName}
                  onChange={(e) => setEvName(e.target.value)}
                  placeholder="e.g. Apache Access Log Export or Whois Snapshot"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Evidence Type</label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none"
                >
                  <option value="Log / Telemetry">Log / Telemetry</option>
                  <option value="Network Packet Dump">Network Packet Dump</option>
                  <option value="OSINT Public Record">OSINT Public Record</option>
                  <option value="Cryptographic Signature">Cryptographic Signature</option>
                  <option value="Screenshot / Artifact">Screenshot / Artifact</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Investigative Notes</label>
                <textarea
                  rows={3}
                  value={evNotes}
                  onChange={(e) => setEvNotes(e.target.value)}
                  placeholder="Observation context, method of lawful acquisition..."
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewEvidenceModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-900 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold"
                >
                  Lock & Hash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
