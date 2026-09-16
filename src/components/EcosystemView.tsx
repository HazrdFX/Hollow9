import React from 'react';
import { Layers, Shield, Cpu, Atom, Crosshair, Compass, Zap, Code, TrendingUp, HeartHandshake, CheckCircle } from 'lucide-react';

export const EcosystemView: React.FC = () => {
  const products = [
    {
      name: 'HOLLOW CORE',
      status: 'PRODUCTION READY',
      category: 'Foundation',
      icon: Cpu,
      color: '#00F0FF',
      description: 'The central orchestration spine, permission engine, and high-frequency communication bus of HOLLOW9.',
    },
    {
      name: 'NEXUS',
      status: 'ACTIVE ORCHESTRATION',
      category: 'Intelligence',
      icon: Cpu,
      color: '#00F0FF',
      description: 'Autonomous multi-agent coordinator that parses human intents, decomposes complexity, and dispatches specialized agents.',
    },
    {
      name: 'SENTINEL',
      status: 'DEPLOYED',
      category: 'Security',
      icon: Shield,
      color: '#10B981',
      description: 'Defensive cybersecurity engine with memory enclave isolation, automated threat auditing, and confirmation gate enforcement.',
    },
    {
      name: 'SPECTER',
      status: 'DEPLOYED',
      category: 'Investigation',
      icon: Crosshair,
      color: '#F59E0B',
      description: 'Forensic digital investigation suite with immutable SHA-256 evidence hashing and relationship graph mapping.',
    },
    {
      name: 'ATLAS',
      status: 'DEPLOYED',
      category: 'Science',
      icon: Atom,
      color: '#00F0FF',
      description: 'Empirical research engine enforcing strict separation between facts, strong evidence, hypotheses, and speculation.',
    },
    {
      name: 'ORBIT',
      status: 'DEPLOYED',
      category: 'Astronomy',
      icon: Compass,
      color: '#6366F1',
      description: 'Astrophysics and satellite telemetry analysis center for structured anomaly ingestion and multi-hypothesis falsification.',
    },
    {
      name: 'VECTOR',
      status: 'DEPLOYED',
      category: 'Automation',
      icon: Zap,
      color: '#14B8A6',
      description: 'Autonomous event-action engine coordinating WHEN/THEN routines with permission bounds.',
    },
    {
      name: 'FORGE',
      status: 'DEPLOYED',
      category: 'Engineering',
      icon: Code,
      color: '#8B5CF6',
      description: 'High-precision systems development, algorithmic synthesis, and rapid prototyping enclave.',
    },
    {
      name: 'LEDGER',
      status: 'DEPLOYED',
      category: 'Economics',
      icon: TrendingUp,
      color: '#EC4899',
      description: 'Financial analysis, cost tracking, and macro-economic metric evaluation engine.',
    },
  ];

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6 bg-tech-grid font-mono">
      {/* Ecosystem Header */}
      <div className="p-5 rounded-xl bg-slate-950/80 border border-cyan-950/80 space-y-2">
        <div className="flex items-center gap-2">
          <Layers className="w-6 h-6 text-cyan-400" />
          <h2 className="text-lg font-bold text-slate-100">
            HOLLOW9 Product Ecosystem
          </h2>
          <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
            MASTER SUITE v1.0
          </span>
        </div>
        <p className="text-xs text-slate-300 max-w-2xl font-sans leading-relaxed">
          HOLLOW9 is an integrated human-AI technology ecosystem designed around practical usefulness, human control, transparency, privacy, security, and responsible experimentation.
        </p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.name}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div
                    className="p-2 rounded-lg border"
                    style={{
                      backgroundColor: `${p.color}15`,
                      borderColor: `${p.color}40`,
                      color: p.color,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                    {p.status}
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-400 uppercase">{p.category}</div>
                <h3 className="text-base font-bold text-slate-100">{p.name}</h3>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {p.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-900 flex items-center gap-1.5 text-[10px] text-cyan-400 font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                <span>INTEGRATED INTO NEXUS BUS</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* HOLLOW9 EQUITY (Humanitarian Initiative) */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-950/40 to-slate-950/90 border border-emerald-500/40 space-y-3">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-6 h-6 text-emerald-400" />
          <h3 className="text-base font-bold text-emerald-200 uppercase tracking-wider">
            HOLLOW9 EQUITY — Humanitarian Technology Initiative
          </h3>
        </div>
        <p className="text-xs text-slate-200 font-sans leading-relaxed">
          Technology should amplify human dignity, not diminish it. HOLLOW9 EQUITY is dedicated to ethical AI principles, digital literacy, accessibility, open educational science, and community empowerment.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="p-3 rounded-lg bg-black/40 border border-emerald-500/20 space-y-1">
            <span className="font-bold text-emerald-300 block">Digital Inclusion</span>
            <p className="text-[11px] text-slate-400 font-sans">
              Ensuring advanced autonomous tooling remains accessible across global communities regardless of socioeconomic barriers.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-black/40 border border-emerald-500/20 space-y-1">
            <span className="font-bold text-emerald-300 block">Transparent Research</span>
            <p className="text-[11px] text-slate-400 font-sans">
              ATLAS empirical evaluations and scientific claims are published openly with reproducible citations.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-black/40 border border-emerald-500/20 space-y-1">
            <span className="font-bold text-emerald-300 block">Human Sovereignty</span>
            <p className="text-[11px] text-slate-400 font-sans">
              Preserving the absolute primacy of human judgment and agency over autonomous automated decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
