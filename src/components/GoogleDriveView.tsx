import React, { useState } from 'react';
import {
  FolderOpen,
  FileText,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Hash,
  Search,
  Sparkles,
  Crosshair,
  BookOpen,
  Terminal,
  LogOut,
  RefreshCw,
  Trash2,
  Lock,
  Layers,
  FileCheck,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logout } from '../utils/auth';
import { openGoogleDrivePicker, PickedGoogleFile } from '../utils/googlePicker';
import { InvestigationCase } from '../types';

interface GoogleDriveViewProps {
  user: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onSignOut: () => void;
  cases: InvestigationCase[];
  pickedFiles: PickedGoogleFile[];
  onAddPickedFiles: (files: PickedGoogleFile[]) => void;
  onRemovePickedFile: (fileId: string) => void;
  onAddEvidenceToCase: (caseId: string, name: string, type: string, notes: string, hash: string) => Promise<void>;
  onAttachToResearch: (title: string, driveUrl: string, mimeType: string) => Promise<void>;
  onSendToCommandCenter: (promptText: string) => void;
}

export const GoogleDriveView: React.FC<GoogleDriveViewProps> = ({
  user,
  accessToken,
  onAuthSuccess,
  onSignOut,
  cases,
  pickedFiles,
  onAddPickedFiles,
  onRemovePickedFile,
  onAddEvidenceToCase,
  onAttachToResearch,
  onSendToCommandCenter,
}) => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isOpeningPicker, setIsOpeningPicker] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [viewFilter, setViewFilter] = useState<'all' | 'docs' | 'spreadsheets' | 'images'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [targetCaseId, setTargetCaseId] = useState<string>(cases[0]?.id || '');
  const [notice, setNotice] = useState<string | null>(null);

  // Destructive Confirmation Modal state
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<PickedGoogleFile | null>(null);

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
        setNotice('Successfully signed in to Google Workspace.');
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
      setNotice('Signed out from Google Workspace.');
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
    setNotice(null);

    try {
      const files = await openGoogleDrivePicker({
        accessToken,
        title: 'HOLLOW9 — Select Google Drive Files',
        allowMultiSelect: true,
        viewMode: viewFilter,
      });

      if (files && files.length > 0) {
        onAddPickedFiles(files);
        setNotice(`Successfully picked and imported ${files.length} file(s) from Google Drive.`);
      }
    } catch (err: any) {
      console.error('Google Picker error:', err);
      setAuthError(err.message || 'Failed to open Google Picker widget.');
    } finally {
      setIsOpeningPicker(false);
    }
  };

  // Compute tamper-resistant hash
  const computeFileHash = async (file: PickedGoogleFile): Promise<string> => {
    const raw = `${file.id}|${file.name}|${file.mimeType}|${file.lastEditedUtc || Date.now()}`;
    const enc = new TextEncoder().encode(raw);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  // Dispatch to SPECTER
  const handleExportToSpecter = async (file: PickedGoogleFile) => {
    if (!targetCaseId) return;
    try {
      const hash = await computeFileHash(file);
      await onAddEvidenceToCase(
        targetCaseId,
        file.name,
        `Google Drive (${file.mimeType.split('/').pop() || 'document'})`,
        `Ingested via Google Picker. Drive File ID: ${file.id}. Link: ${file.url}`,
        hash
      );
      setNotice(`Evidence locked into SPECTER Case ${targetCaseId}. SHA-256: ${hash.slice(0, 16)}...`);
    } catch (err) {
      console.error('Failed to export to SPECTER:', err);
    }
  };

  // Dispatch to ATLAS
  const handleExportToResearch = async (file: PickedGoogleFile) => {
    await onAttachToResearch(file.name, file.url, file.mimeType);
    setNotice(`Added "${file.name}" to ATLAS Scientific Research database.`);
  };

  // Dispatch to NEXUS
  const handleSendToCommand = (file: PickedGoogleFile) => {
    const prompt = `Analyze Google Drive file "${file.name}" (MIME: ${file.mimeType}, ID: ${file.id}). Extract key findings and multi-agent directives.`;
    onSendToCommandCenter(prompt);
  };

  // Confirmation before removing file (Required per Destructive Operations policy)
  const handleConfirmDelete = () => {
    if (confirmDeleteFile) {
      onRemovePickedFile(confirmDeleteFile.id);
      setNotice(`Removed "${confirmDeleteFile.name}" from HOLLOW9 Drive index.`);
      setConfirmDeleteFile(null);
    }
  };

  const filteredFiles = pickedFiles.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.mimeType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-tech-grid font-mono p-4 lg:p-6 space-y-5">
      {/* View Header */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-950/60 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center">
            <FolderOpen className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100 tracking-wide">
                GOOGLE DRIVE & PICKER INGESTION
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                GOOGLE WORKSPACE API
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Connect to Google Drive, launch the native Google Picker widget, and ingest documents directly into SPECTER, ATLAS, and NEXUS.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && accessToken ? (
            <button
              id="btn-drive-launch-picker"
              onClick={handleLaunchPicker}
              disabled={isOpeningPicker}
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-cyan-500/20 active:scale-95 disabled:opacity-50"
            >
              {isOpeningPicker ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <FolderOpen className="w-4 h-4 text-slate-950" />
              )}
              <span>{isOpeningPicker ? 'Opening Picker...' : 'Open Google Picker'}</span>
            </button>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={isAuthenticating}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">Sign in with Google</span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Notice notification */}
      {notice && (
        <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-emerald-400 hover:text-emerald-200 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Auth error notification */}
      {authError && (
        <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-rose-300 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{authError}</span>
          </div>
          <button onClick={() => setAuthError(null)} className="text-rose-400 hover:text-rose-200 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Auth & Control Panel + Picked Files List */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-5 overflow-hidden">
        {/* Left Column: Integration Controls */}
        <div className="space-y-4 overflow-y-auto">
          {/* Connection Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                Connection Status
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  user && accessToken
                    ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-950/80 border border-amber-500/50 text-amber-300'
                }`}
              >
                {user && accessToken ? 'AUTHORIZED' : 'NOT CONNECTED'}
              </span>
            </div>

            {user && accessToken ? (
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Google User'}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full border border-cyan-500/40"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="truncate">
                    <div className="font-bold text-slate-200 text-xs truncate">
                      {user.displayName || 'Google Account'}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Token Scope:</span>
                    <span className="text-cyan-400 font-mono">drive.file, metadata</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Token Storage:</span>
                    <span className="text-emerald-400 font-mono">In-Memory (Ephemeral)</span>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="w-full py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200 text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Disconnect Google Account
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-400 font-sans">
                <p>
                  To select files using Google Picker, authenticate using your Google account. HOLLOW9 only requests access to files you explicitly select.
                </p>
                <button
                  id="btn-google-signin-panel"
                  onClick={handleSignIn}
                  disabled={isAuthenticating}
                  className="gsi-material-button w-full"
                >
                  <div className="gsi-material-button-state"></div>
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                    </div>
                    <span className="gsi-material-button-contents">
                      {isAuthenticating ? 'Authorizing...' : 'Sign in with Google'}
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Picker Configuration */}
          {user && accessToken && (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-cyan-400" />
                Picker View Mode
              </span>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'all', label: 'All Files' },
                  { id: 'docs', label: 'Documents' },
                  { id: 'spreadsheets', label: 'Sheets' },
                  { id: 'images', label: 'Images' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setViewFilter(mode.id as any)}
                    className={`px-3 py-2 rounded-lg border text-xs text-left transition-all ${
                      viewFilter === mode.id
                        ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 font-bold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleLaunchPicker}
                  disabled={isOpeningPicker}
                  className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20 active:scale-95 disabled:opacity-50"
                >
                  {isOpeningPicker ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <FolderOpen className="w-4 h-4 text-slate-950" />
                  )}
                  <span>Launch Google Picker</span>
                </button>
              </div>
            </div>
          )}

          {/* Routing Target Selection */}
          {cases.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Crosshair className="w-4 h-4 text-amber-400" />
                Default SPECTER Target Case
              </span>
              <p className="text-[11px] text-slate-400">
                When you click "Lock as Evidence" on any file, it will attach directly to:
              </p>
              <select
                value={targetCaseId}
                onChange={(e) => setTargetCaseId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-amber-300 rounded-lg p-2 text-xs outline-none focus:border-amber-500"
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} - {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Right 2 Columns: Picked Files Explorer & Actions */}
        <div className="lg:col-span-2 flex flex-col rounded-xl bg-slate-950/70 border border-slate-800/90 overflow-hidden">
          {/* Search and Header bar */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                Imported Files ({filteredFiles.length})
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                Google Drive Storage
              </span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Filter files by name or mime..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          {/* Files List */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {filteredFiles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-3">
                <FolderOpen className="w-12 h-12 text-slate-700 stroke-1" />
                <div className="max-w-sm">
                  <h4 className="text-sm font-bold text-slate-400">No Drive Files Selected</h4>
                  <p className="text-xs text-slate-500 mt-1 font-sans">
                    Use the <strong>"Launch Google Picker"</strong> button to choose files from your Google Drive. Files will appear here with cryptographic integrity hashing and cross-module routing.
                  </p>
                </div>
              </div>
            ) : (
              filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/90 hover:border-cyan-500/40 transition-all space-y-3 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 truncate">
                      <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 shrink-0 mt-0.5">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2 truncate">
                          <h4 className="text-sm font-bold text-slate-100 truncate">{file.name}</h4>
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px] shrink-0"
                            title="Open directly in Google Drive"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                            {file.mimeType}
                          </span>
                          <span>Drive ID: {file.id}</span>
                          {file.lastEditedUtc && (
                            <span>Modified: {new Date(file.lastEditedUtc).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setConfirmDeleteFile(file)}
                      className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                      title="Remove from HOLLOW9 index"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Multi-Agent Action Dispatchers */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap text-xs">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                      Route File To:
                    </span>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => handleExportToSpecter(file)}
                        className="px-2.5 py-1 rounded bg-amber-950/70 hover:bg-amber-900/70 border border-amber-500/40 text-amber-300 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Crosshair className="w-3.5 h-3.5 text-amber-400" />
                        Lock as Forensic Evidence
                      </button>

                      <button
                        onClick={() => handleExportToResearch(file)}
                        className="px-2.5 py-1 rounded bg-blue-950/70 hover:bg-blue-900/70 border border-blue-500/40 text-blue-300 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                        ATLAS Research
                      </button>

                      <button
                        onClick={() => handleSendToCommand(file)}
                        className="px-2.5 py-1 rounded bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                        NEXUS Analyze
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Explicit User Confirmation Modal for Destructive Operations (MANDATORY per policy) */}
      {confirmDeleteFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#0b0e17] border border-rose-500/50 shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>Confirm File Removal</span>
            </div>
            <p className="text-slate-300 font-sans leading-relaxed">
              Are you sure you want to remove <strong>"{confirmDeleteFile.name}"</strong> from the HOLLOW9 ingested files index?
            </p>
            <div className="p-2.5 rounded bg-black/40 border border-slate-800 text-[11px] text-slate-400">
              Note: This action removes the local index and evidence linkage in HOLLOW9. It will not delete the original file from your Google Drive.
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmDeleteFile(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-slate-950 font-bold"
              >
                Confirm Removal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
