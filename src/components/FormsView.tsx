import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  RefreshCw,
  Database,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BarChart2,
  Sparkles,
  Send,
  Zap,
  ListFilter,
  Copy,
  Check,
} from 'lucide-react';
import { GoogleFormItem, GoogleFormResponse, CloudSqlDatabaseStats } from '../types';
import { googleSignIn } from '../utils/auth';
import { User } from 'firebase/auth';

interface FormsViewProps {
  user: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onSendToResearch?: (text: string) => void;
  onSendToAutomation?: (formTitle: string) => void;
  onSendToCommandCenter?: (text: string) => void;
}

export const FormsView: React.FC<FormsViewProps> = ({
  user,
  accessToken,
  onAuthSuccess,
  onSendToResearch,
  onSendToAutomation,
  onSendToCommandCenter,
}) => {
  const [formsList, setFormsList] = useState<GoogleFormItem[]>([]);
  const [selectedForm, setSelectedForm] = useState<GoogleFormItem | null>(null);
  const [formResponses, setFormResponses] = useState<GoogleFormResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingResponses, setIsLoadingResponses] = useState(false);
  const [isSyncingSql, setIsSyncingSql] = useState(false);
  const [sqlStats, setSqlStats] = useState<CloudSqlDatabaseStats | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New Form Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Form by ID or URL State
  const [inputFormId, setInputFormId] = useState('');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Fetch Cloud SQL stats
  const fetchSqlStats = async () => {
    try {
      const res = await fetch('/api/db/stats');
      if (res.ok) {
        const data = await res.json();
        setSqlStats(data);
      }
    } catch (e) {
      console.warn('Could not fetch Cloud SQL stats:', e);
    }
  };

  useEffect(() => {
    fetchSqlStats();
  }, []);

  // Fetch forms from Cloud SQL for current user
  const fetchFormsFromSql = async () => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/db/forms', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.ok) {
        const dbForms = await res.json();
        if (dbForms && dbForms.length > 0) {
          const parsed: GoogleFormItem[] = dbForms.map((f: any) => ({
            id: f.id,
            formId: f.formId,
            title: f.title,
            description: f.description || undefined,
            responderUri: f.responderUri || undefined,
            responsesCount: f.responsesCount || 0,
            syncedToSql: true,
          }));
          setFormsList(parsed);
          if (!selectedForm && parsed.length > 0) {
            setSelectedForm(parsed[0]);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching forms from Cloud SQL:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFormsFromSql();
    }
  }, [user]);

  // Handle Google Login
  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
      }
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setStatusMessage(`Sign in failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch single form details from Google Forms API
  const fetchFormDetails = async (formId: string) => {
    if (!accessToken) return null;
    try {
      const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        throw new Error(`Google Forms API: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('Error fetching form details:', err);
      throw err;
    }
  };

  // Fetch responses from Google Forms API
  const fetchResponses = async (formId: string) => {
    if (!accessToken) return;
    setIsLoadingResponses(true);
    try {
      const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch responses: ${res.statusText}`);
      }
      const data = await res.json();
      const responses: GoogleFormResponse[] = data.responses || [];
      setFormResponses(responses);

      // Update count in selected form
      setSelectedForm((prev) => (prev ? { ...prev, responsesCount: responses.length } : null));
      setFormsList((prev) =>
        prev.map((f) => (f.formId === formId ? { ...f, responsesCount: responses.length } : f))
      );
    } catch (err: any) {
      console.error('Error fetching responses:', err);
      setStatusMessage(`Could not load responses: ${err.message}`);
    } finally {
      setIsLoadingResponses(false);
    }
  };

  // Whenever a form is selected, load its responses
  useEffect(() => {
    if (selectedForm?.formId && accessToken) {
      fetchResponses(selectedForm.formId);
    }
  }, [selectedForm?.formId, accessToken]);

  // Load a form by ID or URL
  const handleLoadFormById = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputFormId.trim() || !accessToken) return;

    setIsLoading(true);
    setStatusMessage(null);
    try {
      // Extract formId if full URL was pasted
      let extractedId = inputFormId.trim();
      const match = extractedId.match(/\/forms\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        extractedId = match[1];
      }

      const data = await fetchFormDetails(extractedId);
      const newForm: GoogleFormItem = {
        formId: data.formId,
        title: data.info?.title || 'Untitled Form',
        description: data.info?.description,
        responderUri: data.responderUri,
        items: data.items || [],
        responsesCount: 0,
        syncedToSql: false,
      };

      setFormsList((prev) => {
        const filtered = prev.filter((f) => f.formId !== newForm.formId);
        return [newForm, ...filtered];
      });
      setSelectedForm(newForm);
      setInputFormId('');
      setStatusMessage(`Loaded form: "${newForm.title}"`);
    } catch (err: any) {
      setStatusMessage(`Error loading form: ${err.message}. Ensure form ID is correct and scopes are authorized.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new Google Form via Forms API
  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !accessToken) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('https://forms.googleapis.com/v1/forms', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          info: {
            title: newTitle.trim(),
            documentTitle: newTitle.trim(),
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Forms API failed with ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      const created: GoogleFormItem = {
        formId: data.formId,
        title: data.info?.title || newTitle.trim(),
        description: data.info?.description,
        responderUri: data.responderUri,
        responsesCount: 0,
        syncedToSql: false,
      };

      setFormsList((prev) => [created, ...prev]);
      setSelectedForm(created);
      setIsCreateModalOpen(false);
      setNewTitle('');
      setStatusMessage(`Created Google Form "${created.title}" successfully.`);
    } catch (err: any) {
      console.error('Error creating form:', err);
      setStatusMessage(`Failed to create form: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sync forms list to Cloud SQL (PostgreSQL)
  const handleSyncToCloudSql = async () => {
    if (!user) {
      setStatusMessage('Sign in with Google to sync with Cloud SQL.');
      return;
    }
    setIsSyncingSql(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/db/forms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ forms: formsList }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${res.status}`);
      }

      const result = await res.json();
      setFormsList((prev) => prev.map((f) => ({ ...f, syncedToSql: true })));
      setStatusMessage(`Successfully persisted ${result.count || formsList.length} forms in Cloud SQL (us-west1).`);
      fetchSqlStats();
    } catch (err: any) {
      console.error('Failed to sync forms to Cloud SQL:', err);
      setStatusMessage(`Cloud SQL sync error: ${err.message}`);
    } finally {
      setIsSyncingSql(false);
    }
  };

  // Copy Responder Link
  const handleCopyLink = (uri: string) => {
    navigator.clipboard.writeText(uri);
    setCopiedLink(uri);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070a] text-slate-100 overflow-hidden">
      {/* Header Banner */}
      <div className="border-b border-cyan-950/50 bg-[#080d16] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-100 tracking-wide flex items-center gap-2">
              Google Forms & Response Intelligence
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                Forms API v1
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Create surveys, inspect question schemas, ingest real-time respondent submissions, and persist records in Cloud SQL.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {user && accessToken ? (
            <>
              <button
                id="btn-sync-forms-sql"
                onClick={handleSyncToCloudSql}
                disabled={isSyncingSql || formsList.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 transition-all disabled:opacity-50"
              >
                <Database className={`w-3.5 h-3.5 ${isSyncingSql ? 'animate-spin' : ''}`} />
                <span>{isSyncingSql ? 'Syncing...' : 'Sync to Cloud SQL'}</span>
              </button>

              <button
                id="btn-create-form"
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Google Form</span>
              </button>
            </>
          ) : (
            <button
              id="btn-google-signin-forms"
              onClick={handleLogin}
              disabled={isLoading}
              className="gsi-material-button text-xs"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg viewBox="0 0 48 48" className="w-4 h-4">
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

      {/* Status Bar */}
      {statusMessage && (
        <div className="bg-cyan-950/40 border-b border-cyan-800/30 px-6 py-2 text-xs text-cyan-300 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            {statusMessage}
          </span>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-slate-200">
            &times;
          </button>
        </div>
      )}

      {/* Cloud SQL Info Pill */}
      <div className="bg-[#070b12] border-b border-slate-900 px-6 py-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Cloud SQL (PostgreSQL):
          </span>
          <span className="text-slate-300">instance: ai-studio-94a0df8f (us-west1)</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Forms in DB: <strong className="text-cyan-300">{sqlStats?.tables.forms ?? 0}</strong></span>
          <span>Active Ingestion: <strong className="text-emerald-400">NOMINAL</strong></span>
        </div>
      </div>

      {/* Main Workspace: Left sidebar list & Right details view */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Forms List */}
        <div className="w-80 shrink-0 border-r border-slate-900 bg-[#070b12] flex flex-col overflow-hidden">
          {/* Form ID Loader Input */}
          <div className="p-3 border-b border-slate-900">
            <form onSubmit={handleLoadFormById} className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                Open Existing Form (ID or URL)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={inputFormId}
                  onChange={(e) => setInputFormId(e.target.value)}
                  placeholder="Paste Google Form ID or URL"
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputFormId.trim()}
                  className="px-2.5 py-1.5 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50"
                >
                  Load
                </button>
              </div>
            </form>
          </div>

          {/* Forms List Items */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Tracked Forms ({formsList.length})
            </div>
            {formsList.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 font-mono">
                No forms loaded yet. Create a new form or paste an ID above.
              </div>
            ) : (
              formsList.map((form) => {
                const isSelected = selectedForm?.formId === form.formId;
                return (
                  <button
                    key={form.formId}
                    onClick={() => setSelectedForm(form)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-300'
                        : 'bg-[#090e18]/60 border-slate-900 text-slate-300 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="text-xs font-semibold truncate">{form.title}</div>
                      {form.syncedToSql && (
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                          SQL
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center justify-between">
                      <span>ID: {form.formId.slice(0, 8)}...</span>
                      <span>{form.responsesCount ?? 0} responses</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail Pane */}
        <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-6">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/40">
              <FileText className="w-12 h-12 text-cyan-400 mb-3" />
              <h3 className="text-sm font-bold text-slate-200 mb-1">Sign In to Access Google Forms</h3>
              <p className="text-xs text-slate-400 max-w-md mb-4">
                Access your organization's Google Forms, inspect question layouts, and monitor respondent submission feeds in real time.
              </p>
              <button onClick={handleLogin} className="gsi-material-button">
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg viewBox="0 0 48 48" className="w-4 h-4">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Sign in with Google</span>
                </div>
              </button>
            </div>
          ) : !selectedForm ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/30">
              <FileText className="w-10 h-10 text-slate-600 mb-2" />
              <div className="text-sm font-semibold text-slate-300">Select a Form to Inspect</div>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Choose a form from the left sidebar or create a new survey to inspect questions and live response streams.
              </p>
            </div>
          ) : (
            <>
              {/* Form Info Card */}
              <div className="bg-[#080d16] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-100">{selectedForm.title}</h2>
                    {selectedForm.description && (
                      <p className="text-xs text-slate-400 mt-1">{selectedForm.description}</p>
                    )}
                    <div className="text-[11px] font-mono text-slate-500 mt-2 flex items-center gap-3">
                      <span>Form ID: {selectedForm.formId}</span>
                      <span>Total Submissions: {selectedForm.responsesCount ?? formResponses.length}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedForm.responderUri && (
                      <>
                        <button
                          onClick={() => handleCopyLink(selectedForm.responderUri!)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        >
                          {copiedLink === selectedForm.responderUri ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>

                        <a
                          href={selectedForm.responderUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-600/30"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Fill Out Form</span>
                        </a>
                      </>
                    )}

                    <button
                      onClick={() => fetchResponses(selectedForm.formId)}
                      disabled={isLoadingResponses}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Refresh Responses"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingResponses ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Agent Action Cross-Wiring */}
                <div className="pt-3 border-t border-slate-900 flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] text-slate-400 font-mono">Agent Intelligence:</span>
                  <div className="flex items-center gap-2">
                    {onSendToResearch && (
                      <button
                        onClick={() =>
                          onSendToResearch(
                            `Analyze survey sentiment and response distribution for form: "${selectedForm.title}" (${formResponses.length} responses recorded)`
                          )
                        }
                        className="px-2.5 py-1 rounded-md bg-blue-950/60 border border-blue-800/40 text-blue-300 text-xs flex items-center gap-1.5 hover:bg-blue-900/60"
                      >
                        <Sparkles className="w-3 h-3" />
                        Analyze with ATLAS
                      </button>
                    )}
                    {onSendToAutomation && (
                      <button
                        onClick={() => onSendToAutomation(selectedForm.title)}
                        className="px-2.5 py-1 rounded-md bg-amber-950/60 border border-amber-800/40 text-amber-300 text-xs flex items-center gap-1.5 hover:bg-amber-900/60"
                      >
                        <Zap className="w-3 h-3" />
                        Create VECTOR Workflow
                      </button>
                    )}
                    {onSendToCommandCenter && (
                      <button
                        onClick={() =>
                          onSendToCommandCenter(
                            `Synthesize insights from form submissions: "${selectedForm.title}" (ID: ${selectedForm.formId})`
                          )
                        }
                        className="px-2.5 py-1 rounded-md bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-xs flex items-center gap-1.5 hover:bg-cyan-900/60"
                      >
                        <Send className="w-3 h-3" />
                        Dispatch to NEXUS
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Responses Feed */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-cyan-400" />
                    Live Submissions Feed ({formResponses.length})
                  </h3>
                </div>

                {isLoadingResponses ? (
                  <div className="p-8 text-center text-xs font-mono text-cyan-400 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Querying respondent submissions...
                  </div>
                ) : formResponses.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 font-mono border border-dashed border-slate-900 rounded-xl">
                    No submissions recorded yet for this form. Use "Fill Out Form" to submit a test entry.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {formResponses.map((resp, i) => (
                      <div
                        key={resp.responseId || i}
                        className="bg-[#080d16] border border-slate-800/80 rounded-xl p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-900 pb-2">
                          <span className="text-cyan-400 font-semibold">Response #{i + 1}</span>
                          <span>
                            {resp.lastSubmittedTime
                              ? new Date(resp.lastSubmittedTime).toLocaleString()
                              : 'Recent'}
                          </span>
                        </div>

                        {resp.answers && Object.keys(resp.answers).length > 0 ? (
                          <div className="space-y-1.5 pt-1">
                            {Object.entries(resp.answers).map(([key, answer]: [string, any]) => (
                              <div key={key} className="flex flex-col sm:flex-row sm:items-baseline gap-1 text-[11px]">
                                <span className="text-slate-400 font-mono shrink-0">Field:</span>
                                <span className="text-slate-200">
                                  {answer?.textAnswers?.answers?.map((a: any) => a.value).join(', ') || 'Submitted answer'}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500 font-mono">Submission recorded.</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Form Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#080d16] border border-cyan-500/40 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                Create New Google Form
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateForm} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Form Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Threat Incident Intake or Customer Feedback Survey"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <p className="text-[11px] text-slate-500">
                Creates a new live Google Form on your connected Google Workspace account via the Forms API.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 flex items-center gap-1.5"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Form</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
