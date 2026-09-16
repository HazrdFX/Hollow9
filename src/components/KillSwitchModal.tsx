import React from 'react';
import { AlertOctagon, ShieldAlert, CheckCircle, X } from 'lucide-react';

interface KillSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmKillSwitch: () => void;
}

export const KillSwitchModal: React.FC<KillSwitchModalProps> = ({
  isOpen,
  onClose,
  onConfirmKillSwitch,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg p-6 rounded-2xl bg-[#0d070a] border-2 border-rose-600/90 shadow-2xl shadow-rose-950/80 space-y-4 font-mono">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-400">
              <AlertOctagon className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-rose-200 tracking-wider">
                EMERGENCY KILL SWITCH CONFIRMATION
              </h3>
              <p className="text-xs text-rose-400">HOLLOW CORE IMMEDIATE HALT PROTOCOL</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-900/60 space-y-2 text-xs text-slate-300">
          <p className="font-semibold text-rose-300">
            Triggering the emergency kill switch will immediately:
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-300 font-sans text-xs">
            <li>Halt all 10 autonomous agents and freeze active execution loops.</li>
            <li>Abort any currently pending NEXUS task dispatches.</li>
            <li>Block external workflow triggers and automated VECTOR routines.</li>
            <li>Protect all user memory records and forensic case files in an immutable state.</li>
          </ul>
        </div>

        <p className="text-[11px] text-slate-400">
          This action does NOT delete data. Operations can be resumed immediately by clicking "Disengage Stop" in the status bar.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold transition-colors"
          >
            Cancel / Abort
          </button>

          <button
            onClick={() => {
              onConfirmKillSwitch();
              onClose();
            }}
            className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-rose-600/40"
          >
            <AlertOctagon className="w-4 h-4" />
            CONFIRM EMERGENCY HALT
          </button>
        </div>
      </div>
    </div>
  );
};
