import React, { useState } from 'react';
import { Compass, AlertCircle, RefreshCw, BarChart2, Radio, CheckCircle, HelpCircle } from 'lucide-react';
import { AnomalyRecord, ConfidenceLevel } from '../types';

interface AnomalyViewProps {
  anomalies: AnomalyRecord[];
  onAnalyzeAnomaly: (observation: string, sensorData: string) => Promise<void>;
  isProcessing: boolean;
}

export const AnomalyView: React.FC<AnomalyViewProps> = ({
  anomalies,
  onAnalyzeAnomaly,
  isProcessing,
}) => {
  const [selectedId, setSelectedId] = useState<string>(anomalies[0]?.id || '');
  const [obsInput, setObsInput] = useState('');
  const [dataInput, setDataInput] = useState('');

  const activeAnomaly = anomalies.find((a) => a.id === selectedId) || anomalies[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsInput.trim() || isProcessing) return;
    await onAnalyzeAnomaly(obsInput.trim(), dataInput.trim());
    setObsInput('');
    setDataInput('');
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-tech-grid font-mono">
      {/* Anomaly Records List */}
      <div className="w-full lg:w-80 border-r border-cyan-950/40 bg-[#070a10] p-4 overflow-y-auto space-y-3 shrink-0">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-indigo-400" />
            ORBIT Space Anomalies
          </span>
          <span className="text-[10px] text-indigo-400 font-bold">Empirical Observation</span>
        </div>

        {/* Ingest Anomaly Form */}
        <form onSubmit={handleSubmit} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
          <span className="text-[11px] font-bold text-slate-300 block">Ingest Telemetry Observation</span>
          <textarea
            rows={2}
            value={obsInput}
            onChange={(e) => setObsInput(e.target.value)}
            placeholder="Observed phenomenon or sky event..."
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
          <input
            type="text"
            value={dataInput}
            onChange={(e) => setDataInput(e.target.value)}
            placeholder="Sensors / coordinates / frequency / telemetry metrics..."
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={!obsInput.trim() || isProcessing}
            className="w-full py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Radio className="w-3.5 h-3.5" />
            Ingest & Run Model
          </button>
        </form>

        {/* Anomaly List */}
        <div className="space-y-1.5 pt-1">
          {anomalies.map((anom) => {
            const isSelected = activeAnomaly?.id === anom.id;
            return (
              <button
                key={anom.id}
                onClick={() => setSelectedId(anom.id)}
                className={`w-full p-3 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-950/30 border-indigo-500/50 text-indigo-200'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-indigo-400 font-bold">ORBIT-ANOM #{anom.id.slice(-4)}</span>
                  <span className="text-cyan-400">{anom.confidence}</span>
                </div>
                <div className="text-xs font-semibold text-slate-200 truncate mt-1">
                  {anom.observation}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 truncate">
                  {anom.detectedAnomaly}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Anomaly Detail: OBSERVATION, DATA, ANOMALY, POSSIBLE EXPLANATIONS, CONFIDENCE, NEXT TEST */}
      {activeAnomaly ? (
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-5">
          {/* Header Warning */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-indigo-900/50 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-indigo-300">
              <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                <strong>CORE SCIENTIFIC DIRECTIVE:</strong> Never label an anomaly as proof of an extraordinary explanation without rigorous empirical falsification.
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/40 text-indigo-300 font-bold text-[10px]">
              CONFIDENCE: {activeAnomaly.confidence}
            </span>
          </div>

          {/* 1. OBSERVATION */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5 text-xs">
            <span className="font-bold text-cyan-400 uppercase tracking-wider block">
              1. Empirical Observation
            </span>
            <p className="text-slate-200 leading-relaxed font-sans text-sm">
              {activeAnomaly.observation}
            </p>
          </div>

          {/* 2. SENSOR DATA */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5 text-xs">
            <span className="font-bold text-emerald-400 uppercase tracking-wider block">
              2. Sensor & Telemetry Data
            </span>
            <div className="p-3 rounded bg-black/40 border border-slate-800 font-mono text-xs text-emerald-300 break-all">
              {activeAnomaly.sensorData}
            </div>
          </div>

          {/* 3. ANOMALY SPECIFICATION */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5 text-xs">
            <span className="font-bold text-amber-400 uppercase tracking-wider block">
              3. Detected Anomaly
            </span>
            <p className="text-slate-200 leading-relaxed font-sans text-sm">
              {activeAnomaly.detectedAnomaly}
            </p>
          </div>

          {/* 4. POSSIBLE EXPLANATIONS & PROBABILITIES */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
            <span className="font-bold text-slate-200 uppercase tracking-wider block pb-1 border-b border-slate-800">
              4. Candidate Explanations (Evaluated by ORBIT & ATLAS)
            </span>
            <div className="space-y-2 pt-1">
              {activeAnomaly.possibleExplanations.map((exp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <span className="text-slate-200 font-sans text-xs sm:text-sm">{exp.explanation}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-slate-400 uppercase">Estimated Likelihood:</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 font-bold text-xs">
                      {exp.probability}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. CONFIDENCE & 6. NEXT TEST */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs">
              <span className="font-bold text-slate-200 uppercase tracking-wider block">
                5. System Confidence Rating
              </span>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-400" />
                <span className="text-sm font-bold text-cyan-300">{activeAnomaly.confidence}</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Reasonable inference derived from preliminary telemetry; requires secondary confirmation before scientific elevation.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-cyan-950/80 space-y-2 text-xs">
              <span className="font-bold text-cyan-400 uppercase tracking-wider block">
                6. Recommended Next Test
              </span>
              <p className="text-slate-200 font-sans text-xs leading-relaxed">
                {activeAnomaly.nextTest}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8 text-slate-500 text-xs">
          Select or ingest an anomaly record to inspect empirical telemetry.
        </div>
      )}
    </div>
  );
};
