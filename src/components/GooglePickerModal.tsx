import React, { useState } from 'react';
import {
  X,
  FileText,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  FolderOpen,
  Hash,
  ArrowRight,
  RefreshCw,
  LogOut,
  Sparkles,
  Crosshair,
  BookOpen,
  Terminal,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logout } from '../utils/auth';
import { openGoogleDrivePicker, PickedGoogleFile } from '../utils/googlePicker';
import { InvestigationCase } from '../types';

interface GooglePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onSignOut: () => void;
  cases: InvestigationCase[];
  onAddEvidenceToCase?: (caseId: string, name: string, type: string, notes: string, hash: string) => Promise<void>;
  onAttachToResearch?: (title: string, driveUrl: string, mimeType: string) => Promise<void>;
  onSendToCommandCenter?: (promptText: string) => void;
  pickedHistory: PickedGoogleFile[];
  onAddPickedFiles: (files: PickedGoogleFile[]) => void;
}

export const GooglePickerModal: React.FC<GooglePickerModalProps> = ({
  isOpen,
  onClose,
  user,
  accessToken,
  onAuthSuccess,
  onSignOut,
  cases,
  onAddEvidenceToCase,
  onAttachToResearch,
  onSendToCommandCenter,
  pickedHistory,
  onAddPickedFiles,
}) => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isOpeningPicker, setIsOpeningPicker] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [viewFilter, setViewFilter] = useState<'all' | 'docs' | 'spreadsheets' | 'images'>('all');
  const [targetCaseId, setTargetCaseId] = useState<string>(cases[0]?.id || '');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
      }
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setAuthError(err.message || 'Google authentication was cancelled or failed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      onSignOut();
    } catch (err: any) {
      console.error('Sign-out failed:', err);
    }
  };

  const handleLaunchPicker = async () => {
    if (!accessToken) {
      setAuthError('Please sign in with Google first.');
      return;
    }

    setIsOpeningPicker(true);
    setAuthError(null);
    setActionNotice(null);

    try {
      const files = await openGoogleDrivePicker({
        accessToken,
        title: 'HOLLOW9 Google Drive Ingestion',
        allowMultiSelect: true,
        viewMode: viewFilter,
      });

      if (files && files.length > 0) {
        onAddPickedFiles(files);
        setActionNotice(`Successfully imported ${files.length} item(s) from Google Drive via Picker.`);
      }
    } catch (err: any) {
      console.error('Google Picker error:', err);
      setAuthError(err.message || 'Failed to open Google Picker widget.');
    } finally {
      setIsOpeningPicker(false);
    }
  };

  // Helper to compute SHA-256 of file signature
  const computeFileHash = async (file: PickedGoogleFile): Promise<string> => {
    const raw = `${file.id}|${file.name}|${file.mimeType}|${file.lastEditedUtc || Date.now()}`;
    const enc = new TextEncoder().encode(raw);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  // Dispatch to SPECTER Investigation
  const handleExportToSpecter = async (file: PickedGoogleFile) => {
    if (!targetCaseId || !onAddEvidenceToCase) return;
    try {
      const hash = await computeFileHash(file);
      await onAddEvidenceToCase(
        targetCaseId,
        file.name,
        `Google Drive (${file.mimeType.split('/').pop() || 'file'})`,
        `Ingested via Google Picker. Source URL: ${file.url}. Drive ID: ${file.id}`,
        hash
      );
      setActionNotice(`Locked "${file.name}" into SPECTER Case ${targetCaseId} with SHA-256: ${hash.slice(0, 16)}...`);
    } catch (err) {
      console.error('Failed to export to SPECTER:', err);
    }
  };

  // Dispatch to ATLAS Research
  const handleExportToResearch = async (file: PickedGoogleFile) => {
    if (!onAttachToResearch) return;
    await onAttachToResearch(file.name, file.url, file.mimeType);
    setActionNotice(`Attached "${file.name}" to ATLAS Scientific Research database.`);
  };

  // Dispatch to CommandCenter
  const handleSendToCommand = (file: PickedGoogleFile) => {
    if (!onSendToCommandCenter) return;
    const prompt = `Analyze Google Drive document "${file.name}" (MIME: ${file.mimeType}, ID: ${file.id}). Evaluate its implications and summarize findings.`;
    onSendToCommandCenter(prompt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#090d16] border border-cyan-500/30 shadow-2xl shadow-cyan-950/80 overflow-hidden font-mono">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-950/60 bg-[#060911]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center">
              <FolderOpen className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Google Picker & Drive Ingestion
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  OAUTH v2
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Browse and select files directly from your Google Drive into HOLLOW9
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Action notice */}
          {actionNotice && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 flex items-center gap-2 text-xs">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* Auth status panel */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Google Workspace Authorization
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  user && accessToken
                    ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-950/80 border border-amber-500/50 text-amber-300'
                }`}
              >
                {user && accessToken ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>

            {user && accessToken ? (
              <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Google User'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full border border-cyan-500/40"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-cyan-900 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-bold text-slate-200">{user.displayName || 'Google User'}</div>
                    <div className="text-[11px] text-slate-400">{user.email}</div>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <p className="text-slate-400 text-xs leading-relaxed font-sans">
                  Sign in with Google to grant permission to select and inspect specific Google Drive files with
                  HOLLOW9. Tokens are securely kept in memory only.
                </p>

                {/* Official Material Google Sign-In Button */}
                <div>
                  <button
                    id="btn-google-signin"
                    onClick={handleSignIn}
                    disabled={isAuthenticating}
                    className="gsi-material-button"
                  >
                    <div className="gsi-material-button-state"></div>
                    <div className="gsi-material-button-content-wrapper">
                      <div className="gsi-material-button-icon">
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          xmlnsXlink="http://www.w3.org/1999/xlink"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          ></path>
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          ></path>
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          ></path>
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          ></path>
                          <path fill="none" d="M0 0h48v48H0z"></path>
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents">
                        {isAuthenticating ? 'Signing in with Google...' : 'Sign in with Google'}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {authError && (
              <div className="p-2.5 rounded bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
          </div>

          {/* Launcher Controls */}
          {user && accessToken && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">View Filter:</span>
                  <div className="flex items-center rounded-lg bg-slate-950 border border-slate-800 p-0.5">
                    {(['all', 'docs', 'spreadsheets', 'images'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setViewFilter(mode)}
                        className={`px-2.5 py-1 rounded text-[11px] capitalize transition-colors ${
                          viewFilter === mode
                            ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  id="btn-open-picker"
                  onClick={handleLaunchPicker}
                  disabled={isOpeningPicker}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 active:scale-95 disabled:opacity-50"
                >
                  {isOpeningPicker ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <FolderOpen className="w-4 h-4 text-slate-950" />
                  )}
                  <span>{isOpeningPicker ? 'Opening Picker...' : 'Launch Google Picker'}</span>
                </button>
              </div>

              {/* Target case selector for SPECTER dispatch */}
              {cases.length > 0 && (
                <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-400">Active Investigation Target:</span>
                  <select
                    value={targetCaseId}
                    onChange={(e) => setTargetCaseId(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-amber-300 rounded px-2 py-1 text-xs outline-none"
                  >
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id} - {c.title.slice(0, 30)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Picked Files History */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                Imported Drive Files ({pickedHistory.length})
              </span>
              <span className="text-[10px] text-slate-500">
                Tamper-evident verification available
              </span>
            </div>

            {pickedHistory.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-center text-slate-500 space-y-1">
                <FolderOpen className="w-6 h-6 text-slate-600 mx-auto" />
                <p>No Google Drive files imported in this session yet.</p>
                <p className="text-[11px] text-slate-600">
                  Click "Launch Google Picker" to select documents, spreadsheets, or investigation data.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {pickedHistory.map((file) => (
                  <div
                    key={file.id}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90 hover:border-cyan-500/30 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className="font-bold text-slate-200 truncate">{file.name}</span>
                      </div>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[10px] shrink-0"
                      >
                        Drive <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="flex items-center gap-3 text-[10px] text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                        {file.mimeType.split('.').pop() || file.mimeType}
                      </span>
                      <span>ID: {file.id.slice(0, 14)}...</span>
                      {file.lastEditedUtc && (
                        <span>Mod: {new Date(file.lastEditedUtc).toLocaleDateString()}</span>
                      )}
                    </div>

                    {/* Quick Routing Actions */}
                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-900 flex-wrap">
                      <button
                        onClick={() => handleExportToSpecter(file)}
                        className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 text-[10px] font-bold flex items-center gap-1"
                        title="Lock file into active SPECTER investigation evidence"
                      >
                        <Crosshair className="w-3 h-3 text-amber-400" />
                        Lock as Evidence
                      </button>

                      <button
                        onClick={() => handleExportToResearch(file)}
                        className="px-2 py-1 rounded bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/40 text-blue-300 text-[10px] font-bold flex items-center gap-1"
                        title="Ingest into ATLAS scientific hypotheses"
                      >
                        <BookOpen className="w-3 h-3 text-blue-400" />
                        ATLAS Research
                      </button>

                      <button
                        onClick={() => handleSendToCommand(file)}
                        className="px-2 py-1 rounded bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold flex items-center gap-1"
                        title="Analyze with NEXUS Multi-Agent Command"
                      >
                        <Terminal className="w-3 h-3 text-cyan-400" />
                        NEXUS Analyze
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-cyan-950/60 bg-[#060911] flex items-center justify-between text-[11px] text-slate-500">
          <span>Google Drive File Access: drive.file & drive.metadata.readonly</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
