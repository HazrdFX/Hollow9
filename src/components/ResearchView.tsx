import React, { useState } from 'react';
import { BookOpen, Atom, CheckCircle, AlertTriangle, HelpCircle, FileText, Plus, Search, ExternalLink, FolderOpen } from 'lucide-react';
import { ResearchItem, ResearchClaim, ConfidenceLevel } from '../types';

interface ResearchViewProps {
  researchItems: ResearchItem[];
  onNewResearch: (question: string, domain: string) => Promise<void>;
  isProcessing: boolean;
  onOpenGooglePicker?: () => void;
}

export const ResearchView: React.FC<ResearchViewProps> = ({
  researchItems,
  onNewResearch,
  isProcessing,
  onOpenGooglePicker,
}) => {
  const [selectedId, setSelectedId] = useState<string>(researchItems[0]?.id || '');
  const [questionInput, setQuestionInput] = useState('');
  const [domainInput, setDomainInput] = useState('Physics & Astrophysics');

  const activeItem = researchItems.find((r) => r.id === selectedId) || researchItems[0];

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim() || isProcessing) return;
    await onNewResearch(questionInput.trim(), domainInput);
    setQuestionInput('');
  };

  const getClaimBadge = (classification: ResearchClaim['classification']) => {
    switch (classification) {
      case 'established_fact':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/70 border border-emerald-500/50 text-emerald-300">
            ESTABLISHED FACT
          </span>
        );
      case 'strong_evidence':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950/70 border border-cyan-500/50 text-cyan-300">
            STRONG EVIDENCE
          </span>
        );
      case 'reasonable_inference':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-950/70 border border-blue-500/50 text-blue-300">
            REASONABLE INFERENCE
          </span>
        );
      case 'hypothesis':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950/70 border border-amber-500/50 text-amber-300">
            HYPOTHESIS
          </span>
        );
      case 'speculation':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/70 border border-rose-500/50 text-rose-300">
            SPECULATION
          </span>
        );
      case 'unsupported_claim':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-slate-400">
            UNSUPPORTED CLAIM
          </span>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-tech-grid font-mono">
      {/* Research Case Dossier List */}
      <div className="w-full lg:w-80 border-r border-cyan-950/40 bg-[#070a10] p-4 overflow-y-auto space-y-3 shrink-0">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Atom className="w-4 h-4 text-cyan-400" />
            ATLAS Research Engine
          </span>
          <span className="text-[10px] text-cyan-400 font-bold">Empirical Tiering</span>
        </div>

        {/* New Research Form */}
        <form onSubmit={handleStartResearch} className="space-y-2 p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
          <span className="text-[11px] font-bold text-slate-300 block">Initiate Research Query</span>
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Define research question..."
            disabled={isProcessing}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <select
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-cyan-300 focus:outline-none"
          >
            <option value="Physics & Astrophysics">Physics & Astrophysics</option>
            <option value="Cybersecurity & Cryptography">Cybersecurity & Cryptography</option>
            <option value="AI Systems Architecture">AI Systems Architecture</option>
            <option value="Bio-engineering & Longevity">Bio-engineering & Longevity</option>
          </select>
          <button
            type="submit"
            disabled={!questionInput.trim() || isProcessing}
            className="w-full py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Launch ATLAS Inquiry
          </button>

          {onOpenGooglePicker && (
            <button
              type="button"
              onClick={onOpenGooglePicker}
              className="w-full py-1.5 rounded bg-slate-900 hover:bg-slate-850 border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
              Select Drive Paper via Picker
            </button>
          )}
        </form>

        {/* List of research queries */}
        <div className="space-y-1.5 pt-1">
          {researchItems.map((item) => {
            const isSelected = activeItem?.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`w-full p-3 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:bg-slate-900/60'
                }`}
              >
                <div className="text-[10px] text-cyan-400 font-bold uppercase">{item.domain}</div>
                <div className="text-xs font-semibold text-slate-200 truncate mt-0.5">{item.question}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                  <span>Lead: {item.leadAgent}</span>
                  <span className="text-emerald-400 font-bold uppercase">{item.status}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Research Analysis Workspace */}
      {activeItem ? (
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
          {/* Header Info */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-950/80 space-y-2">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800/40 text-cyan-300 font-bold">
                {activeItem.domain}
              </span>
              <span className="text-slate-400">Lead Investigator: ATLAS</span>
              <span className="text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                STATUS: {activeItem.status.toUpperCase()}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-100">
              {activeItem.question}
            </h2>
          </div>

          {/* Hypotheses Tested */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
            <span className="font-bold text-slate-200 uppercase tracking-wider block pb-1 border-b border-slate-800">
              Working Hypotheses
            </span>
            <ul className="space-y-1.5 pt-1">
              {activeItem.hypotheses.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-300">
                  <span className="text-cyan-400 font-bold">H{i + 1}:</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Empirical Claims & Evidence Tiering */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-200 uppercase tracking-wider">
                Extracted Claims & Rigorous Evidence Classification
              </span>
              <span className="text-[10px] text-slate-400">Never Present Speculation as Fact</span>
            </div>

            <div className="space-y-2.5">
              {activeItem.claims.map((c, idx) => (
                <div key={idx} className="p-3 rounded bg-slate-900/60 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {getClaimBadge(c.classification)}
                    <span className="text-[10px] text-slate-400">Confidence: {c.confidence}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed font-sans text-xs sm:text-sm">
                    {c.claim}
                  </p>
                  <div className="pt-1 text-[11px] text-slate-400">
                    <span className="text-slate-500">Sources: </span>
                    {c.sources.join('; ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contradictions & Counter-Evidence */}
          {activeItem.contradictions.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-300 font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Identified Contradictions & Divergent Findings
              </div>
              <ul className="space-y-1 pt-1">
                {activeItem.contradictions.map((c, i) => (
                  <li key={i} className="text-slate-300 pl-4 border-l border-amber-500/40">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Synthesized Conclusion */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-950/30 to-slate-900/60 border border-cyan-500/30 space-y-2 text-xs">
            <span className="font-bold text-cyan-300 uppercase tracking-wider block">
              ATLAS Synthesized Conclusion
            </span>
            <p className="text-slate-200 leading-relaxed font-sans text-sm">
              {activeItem.conclusion}
            </p>
          </div>

          {/* Citations & References */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
            <span className="font-bold text-slate-300 uppercase tracking-wider block pb-1 border-b border-slate-800">
              Verified Academic & Technical Citations
            </span>
            <div className="space-y-1 pt-1 text-slate-400">
              {activeItem.citations.map((cite, i) => (
                <div key={i} className="flex items-center gap-2">
                  <ExternalLink className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>{cite}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8 text-slate-500 text-xs">
          Select or launch a research inquiry to inspect empirical claims and hypotheses.
        </div>
      )}
    </div>
  );
};
