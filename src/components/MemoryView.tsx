import React, { useState } from 'react';
import { Database, Download, Trash2, Plus, Shield, Search, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react';
import { MemoryRecord, MemoryTier } from '../types';

interface MemoryViewProps {
  records: MemoryRecord[];
  memoryEnabled: boolean;
  onToggleMemory: () => Promise<void>;
  onAddMemory: (record: Partial<MemoryRecord>) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onClearMemory: (tier?: MemoryTier) => Promise<void>;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  records,
  memoryEnabled,
  onToggleMemory,
  onAddMemory,
  onDeleteMemory,
  onClearMemory,
}) => {
  const [selectedTier, setSelectedTier] = useState<MemoryTier | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [tierInput, setTierInput] = useState<MemoryTier>('WORKING');
  const [titleInput, setTitleInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);

  const tiers: { id: MemoryTier; label: string; desc: string }[] = [
    { id: 'SHORT_TERM', label: 'Short-Term', desc: 'Active conversation session context' },
    { id: 'WORKING', label: 'Working', desc: 'Current ongoing projects & objectives' },
    { id: 'LONG_TERM', label: 'Long-Term', desc: 'Persistent user-approved context' },
    { id: 'SYSTEM', label: 'System', desc: 'HOLLOW9 core configs & architecture specs' },
    { id: 'EPISODIC', label: 'Episodic', desc: 'Past tasks, decisions, and outcomes' },
    { id: 'KNOWLEDGE', label: 'Knowledge', desc: 'Empirical research & verified facts' },
  ];

  const filteredRecords = records.filter((rec) => {
    const matchesTier = selectedTier === 'ALL' || rec.tier === selectedTier;
    const matchesSearch =
      searchQuery === '' ||
      rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTier && matchesSearch;
  });

  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(records, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `hollow9_memory_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !contentInput.trim()) return;

    await onAddMemory({
      tier: tierInput,
      title: titleInput.trim(),
      content: contentInput.trim(),
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      confidence: 'HIGH',
      source: 'Human Operator Direct Memory Entry',
      isSensitive,
    });

    setTitleInput('');
    setContentInput('');
    setTagsInput('');
    setIsSensitive(false);
    setShowAddModal(false);
  };

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6 bg-tech-grid font-mono">
      {/* Top Banner & Memory Privacy Controls */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-950/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">
              Layered Memory Architecture
            </h2>
            <span
              className={`px-2 py-0.5 rounded text-xs font-bold ${
                memoryEnabled
                  ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/80 border border-rose-500/40 text-rose-300'
              }`}
            >
              {memoryEnabled ? 'RECORDING ACTIVE' : 'RECORDING DISABLED'}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl font-sans">
            User-controlled 6-tier memory enclave. You retain total authority to inspect, edit, delete, export, or disable memory persistence.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleMemory}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
              memoryEnabled
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                : 'bg-emerald-950 border-emerald-500 text-emerald-300'
            }`}
          >
            {memoryEnabled ? <ToggleRight className="w-4 h-4 text-emerald-400" /> : <ToggleLeft className="w-4 h-4 text-slate-500" />}
            {memoryEnabled ? 'Disable Memory' : 'Enable Memory'}
          </button>

          <button
            onClick={handleExport}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Record
          </button>
        </div>
      </div>

      {/* Tier Filter Pills & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedTier('ALL')}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-bold transition-colors ${
              selectedTier === 'ALL'
                ? 'bg-indigo-950 border-indigo-500 text-indigo-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            ALL TIERS ({records.length})
          </button>
          {tiers.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTier(t.id)}
              className={`px-2.5 py-1 rounded-md border text-[11px] font-bold shrink-0 transition-colors ${
                selectedTier === t.id
                  ? 'bg-indigo-950 border-indigo-500 text-indigo-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label} ({records.filter((r) => r.tier === t.id).length})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Memory Records List */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl bg-slate-950/40 text-slate-500 text-xs">
            No memory records found in this tier.
          </div>
        ) : (
          filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap pb-1.5 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 font-bold text-[10px]">
                    {rec.tier}
                  </span>
                  <span className="font-bold text-slate-100 text-sm">{rec.title}</span>
                  {rec.isSensitive && (
                    <span className="px-1.5 py-0.2 rounded bg-rose-950 border border-rose-500/50 text-rose-300 text-[10px]">
                      SENSITIVE
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">
                    Source: {rec.source}
                  </span>
                  <button
                    onClick={() => onDeleteMemory(rec.id)}
                    title="Delete record"
                    className="p-1 rounded hover:bg-slate-900 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-slate-300 leading-relaxed font-sans text-xs sm:text-sm">
                {rec.content}
              </p>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {rec.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <span>Created: {new Date(rec.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal: Add Memory */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-5 rounded-xl bg-slate-950 border border-indigo-500/50 space-y-4">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider">
              Store Human-Approved Memory
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Memory Tier</label>
                <select
                  value={tierInput}
                  onChange={(e: any) => setTierInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none"
                >
                  <option value="SHORT_TERM">Short-Term (Session)</option>
                  <option value="WORKING">Working (Active Projects)</option>
                  <option value="LONG_TERM">Long-Term (Persistent)</option>
                  <option value="SYSTEM">System (Architecture)</option>
                  <option value="EPISODIC">Episodic (Past Events)</option>
                  <option value="KNOWLEDGE">Knowledge (Empirical Facts)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. Orbital Constellation Specs"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Memory Content</label>
                <textarea
                  rows={3}
                  required
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Enter verified facts, configuration parameters, or notes..."
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. orbit, telemetry, ground_station"
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="sens-check"
                  checked={isSensitive}
                  onChange={(e) => setIsSensitive(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="sens-check" className="text-slate-300">
                  Mark as Sensitive (Requires Elevated Gate for Read)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-900 text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold"
                >
                  Store Memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
