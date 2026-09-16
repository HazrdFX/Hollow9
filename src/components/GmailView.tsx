import React, { useState, useEffect } from 'react';
import {
  Mail,
  Search,
  Send,
  Trash2,
  RefreshCw,
  Database,
  ShieldAlert,
  Inbox,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Tag,
  Crosshair,
  Sparkles,
  User as UserIcon,
  Clock,
  Paperclip,
} from 'lucide-react';
import { GmailMessageItem, CloudSqlDatabaseStats } from '../types';
import { googleSignIn } from '../utils/auth';
import { User } from 'firebase/auth';

interface GmailViewProps {
  user: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onSendToSecurity?: (emailText: string) => void;
  onSendToInvestigation?: (email: GmailMessageItem) => void;
  onSendToCommandCenter?: (text: string) => void;
}

export const GmailView: React.FC<GmailViewProps> = ({
  user,
  accessToken,
  onAuthSuccess,
  onSendToSecurity,
  onSendToInvestigation,
  onSendToCommandCenter,
}) => {
  const [messages, setMessages] = useState<GmailMessageItem[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncingSql, setIsSyncingSql] = useState(false);
  const [sqlStats, setSqlStats] = useState<CloudSqlDatabaseStats | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Compose Email State
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  // Send Confirmation Modal State (MANDATORY SAFEGUARD)
  const [showSendConfirmation, setShowSendConfirmation] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Trash Confirmation Modal State (MANDATORY SAFEGUARD)
  const [messageToTrash, setMessageToTrash] = useState<GmailMessageItem | null>(null);
  const [isTrashing, setIsTrashing] = useState(false);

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

  // Helper to decode Base64Url
  const decodeBase64Url = (str: string) => {
    try {
      const clean = str.replace(/-/g, '+').replace(/_/g, '/');
      return decodeURIComponent(
        atob(clean)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
    } catch {
      try {
        return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
      } catch {
        return str;
      }
    }
  };

  // Extract body content from Gmail message payload
  const extractMessageBody = (payload: any): { text?: string; html?: string } => {
    let text = '';
    let html = '';

    if (payload?.body?.data) {
      if (payload.mimeType === 'text/html') {
        html = decodeBase64Url(payload.body.data);
      } else {
        text = decodeBase64Url(payload.body.data);
      }
    }

    if (payload?.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === 'text/plain' && part.body?.data) {
          text += decodeBase64Url(part.body.data);
        } else if (part.mimeType === 'text/html' && part.body?.data) {
          html += decodeBase64Url(part.body.data);
        } else if (part.parts) {
          const nested = extractMessageBody(part);
          if (nested.text) text += nested.text;
          if (nested.html) html += nested.html;
        }
      }
    }

    return { text: text || undefined, html: html || undefined };
  };

  // Fetch messages from Gmail API
  const fetchGmailMessages = async (query = '') => {
    if (!accessToken) return;
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const qParam = query.trim() ? `&q=${encodeURIComponent(query.trim())}` : '';
      const listRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=25${qParam}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
          },
        }
      );

      if (!listRes.ok) {
        throw new Error(`Gmail API error: ${listRes.status} ${listRes.statusText}`);
      }

      const listData = await listRes.json();
      const messageRefs: Array<{ id: string; threadId: string }> = listData.messages || [];

      if (messageRefs.length === 0) {
        setMessages([]);
        setStatusMessage('No messages found matching search.');
        return;
      }

      // Fetch details for first batch of messages in parallel
      const detailedMessages = await Promise.all(
        messageRefs.slice(0, 20).map(async (m) => {
          try {
            const itemRes = await fetch(
              `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );
            if (!itemRes.ok) return null;
            const full = await itemRes.json();
            const headers = full.payload?.headers || [];

            const getHeader = (name: string) =>
              headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value;

            const from = getHeader('from');
            const to = getHeader('to');
            const subject = getHeader('subject') || '(No Subject)';
            const date = getHeader('date');

            const { text, html } = extractMessageBody(full.payload);
            const isRead = !full.labelIds?.includes('UNREAD');

            const item: GmailMessageItem = {
              messageId: full.id,
              threadId: full.threadId,
              sender: from,
              recipient: to,
              subject,
              snippet: full.snippet,
              date,
              isRead,
              labelIds: full.labelIds || [],
              bodyText: text,
              bodyHtml: html,
              syncedToSql: false,
            };
            return item;
          } catch {
            return null;
          }
        })
      );

      const cleanList = detailedMessages.filter(Boolean) as GmailMessageItem[];
      setMessages(cleanList);
      if (cleanList.length > 0 && !selectedMessage) {
        setSelectedMessage(cleanList[0]);
      }
      setStatusMessage(`Retrieved ${cleanList.length} emails from Gmail.`);
    } catch (err: any) {
      console.error('Error fetching Gmail messages:', err);
      setStatusMessage(`Gmail fetch error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch when authenticated
  useEffect(() => {
    if (user && accessToken) {
      fetchGmailMessages();
    }
  }, [user, accessToken]);

  // Google Sign-In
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

  // Sync emails into Cloud SQL (PostgreSQL)
  const handleSyncToCloudSql = async () => {
    if (!user) {
      setStatusMessage('Sign in with Google to sync emails into Cloud SQL.');
      return;
    }
    setIsSyncingSql(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/db/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ emails: messages }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${res.status}`);
      }

      const result = await res.json();
      setMessages((prev) => prev.map((m) => ({ ...m, syncedToSql: true })));
      setStatusMessage(`Successfully stored ${result.count || messages.length} messages in Cloud SQL (us-west1).`);
      fetchSqlStats();
    } catch (err: any) {
      console.error('Cloud SQL email sync error:', err);
      setStatusMessage(`Cloud SQL sync failed: ${err.message}`);
    } finally {
      setIsSyncingSql(false);
    }
  };

  // Execute Sending Email (POST-CONFIRMATION)
  const handleSendEmail = async () => {
    if (!accessToken || !composeTo.trim() || !composeSubject.trim()) return;
    setIsSending(true);
    try {
      // Build RFC 2822 formatted email
      const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(composeSubject)))}?=`;
      const emailLines = [
        `To: ${composeTo.trim()}`,
        `Subject: ${utf8Subject}`,
        'Content-Type: text/plain; charset=utf-8',
        'MIME-Version: 1.0',
        '',
        composeBody,
      ];
      const emailRaw = emailLines.join('\r\n');
      const base64Safe = btoa(unescape(encodeURIComponent(emailRaw)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: base64Safe }),
      });

      if (!res.ok) {
        throw new Error(`Gmail API error: ${res.status} ${res.statusText}`);
      }

      setShowSendConfirmation(false);
      setIsComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setStatusMessage('Email sent successfully via Gmail API.');
      fetchGmailMessages(searchQuery);
    } catch (err: any) {
      console.error('Failed to send email:', err);
      setStatusMessage(`Error sending email: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  // Execute Trashing Email (POST-CONFIRMATION)
  const handleTrashEmail = async () => {
    if (!messageToTrash?.messageId || !accessToken) return;
    setIsTrashing(true);
    try {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageToTrash.messageId}/trash`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to trash message: ${res.statusText}`);
      }

      setMessages((prev) => prev.filter((m) => m.messageId !== messageToTrash.messageId));
      if (selectedMessage?.messageId === messageToTrash.messageId) {
        setSelectedMessage(null);
      }
      setStatusMessage(`Moved email "${messageToTrash.subject}" to Trash.`);
      setMessageToTrash(null);
    } catch (err: any) {
      console.error('Error trashing email:', err);
      setStatusMessage(`Failed to trash email: ${err.message}`);
    } finally {
      setIsTrashing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070a] text-slate-100 overflow-hidden">
      {/* Header Banner */}
      <div className="border-b border-cyan-950/50 bg-[#080d16] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
              <Mail className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-100 tracking-wide flex items-center gap-2">
              Gmail Communications Intelligence
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                Gmail API v1
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Search threads, inspect email headers, compose human-confirmed dispatches, and persist communications in Cloud SQL.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {user && accessToken ? (
            <>
              <button
                id="btn-sync-emails-sql"
                onClick={handleSyncToCloudSql}
                disabled={isSyncingSql || messages.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 transition-all disabled:opacity-50"
              >
                <Database className={`w-3.5 h-3.5 ${isSyncingSql ? 'animate-spin' : ''}`} />
                <span>{isSyncingSql ? 'Syncing...' : 'Sync to Cloud SQL'}</span>
              </button>

              <button
                id="btn-refresh-gmail"
                onClick={() => fetchGmailMessages(searchQuery)}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                id="btn-compose-email"
                onClick={() => setIsComposeOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-all shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Compose Email</span>
              </button>
            </>
          ) : (
            <button onClick={handleLogin} disabled={isLoading} className="gsi-material-button text-xs">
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
          <span>Emails in DB: <strong className="text-cyan-300">{sqlStats?.tables.emails ?? 0}</strong></span>
          <span>Security Protocol: <strong className="text-emerald-400">HUMAN_GATED</strong></span>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Message List */}
        <div className="w-96 shrink-0 border-r border-slate-900 bg-[#070b12] flex flex-col overflow-hidden">
          {/* Search Bar */}
          <div className="p-3 border-b border-slate-900">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchGmailMessages(searchQuery);
              }}
              className="relative"
            >
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="input-search-gmail"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Gmail (e.g., is:unread, from:)..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </form>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {!user ? (
              <div className="p-6 text-center text-xs text-slate-500 font-mono">
                Sign in with Google to view Gmail messages.
              </div>
            ) : isLoading ? (
              <div className="p-8 text-center text-xs text-cyan-400 font-mono flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Querying Gmail inbox...
              </div>
            ) : messages.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-mono">
                No messages found.
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMessage?.messageId === msg.messageId;
                return (
                  <button
                    key={msg.messageId}
                    onClick={() => setSelectedMessage(msg)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-300'
                        : msg.isRead
                        ? 'bg-[#080d16]/60 border-slate-900/80 text-slate-400 hover:bg-slate-900/60'
                        : 'bg-[#0c1322] border-slate-800 text-slate-200 font-semibold hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-xs truncate text-slate-200">{msg.sender || 'Unknown Sender'}</span>
                      {msg.syncedToSql && (
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40 shrink-0">
                          SQL
                        </span>
                      )}
                    </div>
                    <div className="text-xs truncate font-medium text-slate-300 mb-1">{msg.subject}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {msg.snippet}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Message Viewer */}
        <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-6">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/40">
              <Mail className="w-12 h-12 text-cyan-400 mb-3" />
              <h3 className="text-sm font-bold text-slate-200 mb-1">Sign In to Access Gmail</h3>
              <p className="text-xs text-slate-400 max-w-md mb-4">
                View your Gmail inbox, examine email security headers, compose messages, and route communications through autonomous agent workflows.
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
          ) : !selectedMessage ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/30">
              <Inbox className="w-10 h-10 text-slate-600 mb-2" />
              <div className="text-sm font-semibold text-slate-300">No Email Selected</div>
              <p className="text-xs text-slate-500 mt-1">Select an email from the left to read its contents and route actions.</p>
            </div>
          ) : (
            <>
              {/* Message Header */}
              <div className="bg-[#080d16] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-100">{selectedMessage.subject}</h2>
                    <div className="text-xs text-slate-300 flex items-center gap-2">
                      <span className="font-mono text-slate-400">From:</span>
                      <span className="text-cyan-300 font-semibold">{selectedMessage.sender}</span>
                    </div>
                    {selectedMessage.recipient && (
                      <div className="text-xs text-slate-400 flex items-center gap-2">
                        <span className="font-mono text-slate-500">To:</span>
                        <span>{selectedMessage.recipient}</span>
                      </div>
                    )}
                    {selectedMessage.date && (
                      <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 pt-1">
                        <Clock className="w-3 h-3" />
                        <span>{selectedMessage.date}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions: Trash (Safeguarded) */}
                  <div className="flex items-center gap-2">
                    <button
                      id="btn-trash-email"
                      onClick={() => setMessageToTrash(selectedMessage)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-950/40 border border-red-800/40 text-red-300 hover:bg-red-900/50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Move to Trash</span>
                    </button>
                  </div>
                </div>

                {/* Multi-Agent Action Wiring */}
                <div className="pt-3 border-t border-slate-900 flex items-center justify-between gap-2 flex-wrap text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">Agent Intelligence:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {onSendToSecurity && (
                      <button
                        onClick={() =>
                          onSendToSecurity(
                            `SENTINEL Phishing & Threat Audit for email:\nFrom: ${selectedMessage.sender}\nSubject: ${selectedMessage.subject}\nBody:\n${
                              selectedMessage.bodyText || selectedMessage.snippet
                            }`
                          )
                        }
                        className="px-2.5 py-1 rounded-md bg-red-950/60 border border-red-800/40 text-red-300 text-xs flex items-center gap-1.5 hover:bg-red-900/60"
                      >
                        <ShieldAlert className="w-3 h-3" />
                        Audit with SENTINEL
                      </button>
                    )}
                    {onSendToInvestigation && (
                      <button
                        onClick={() => onSendToInvestigation(selectedMessage)}
                        className="px-2.5 py-1 rounded-md bg-amber-950/60 border border-amber-800/40 text-amber-300 text-xs flex items-center gap-1.5 hover:bg-amber-900/60"
                      >
                        <Crosshair className="w-3 h-3" />
                        Investigate with SPECTER
                      </button>
                    )}
                    {onSendToCommandCenter && (
                      <button
                        onClick={() =>
                          onSendToCommandCenter(
                            `Prepare human-gated response draft to: ${selectedMessage.sender} regarding "${selectedMessage.subject}"`
                          )
                        }
                        className="px-2.5 py-1 rounded-md bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-xs flex items-center gap-1.5 hover:bg-cyan-900/60"
                      >
                        <Send className="w-3 h-3" />
                        Draft Reply via NEXUS
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Message Body Content */}
              <div className="bg-[#080d16] border border-slate-800 rounded-xl p-6 leading-relaxed">
                {selectedMessage.bodyHtml ? (
                  <div
                    className="prose prose-invert max-w-none text-xs text-slate-300 overflow-x-auto"
                    dangerouslySetInnerHTML={{ __html: selectedMessage.bodyHtml }}
                  />
                ) : (
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300">
                    {selectedMessage.bodyText || selectedMessage.snippet || '(Empty Body)'}
                  </pre>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compose Email Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#080d16] border border-cyan-500/40 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                Compose New Email
              </h3>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-lg"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">To (Recipient Email) *</label>
                <input
                  type="email"
                  required
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="recipient@example.com"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Subject of the email"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Message Body</label>
                <textarea
                  rows={6}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Enter message text..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Discard
                </button>
                <button
                  type="button"
                  disabled={!composeTo.trim() || !composeSubject.trim()}
                  onClick={() => setShowSendConfirmation(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Review & Send</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MANDATORY SEND CONFIRMATION DIALOG */}
      {showSendConfirmation && (
        <div className="fixed inset-0 z-55 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b0f19] border border-cyan-500/50 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-cyan-400">
              <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Authorize Outgoing Email Dispatch?</h3>
                <p className="text-[11px] text-slate-400">Workspace Communication Authorization</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-900 space-y-1.5 text-xs">
              <div className="text-slate-400">
                <strong className="text-slate-300">Recipient:</strong> {composeTo}
              </div>
              <div className="text-slate-400">
                <strong className="text-slate-300">Subject:</strong> {composeSubject}
              </div>
              <div className="text-slate-500 text-[11px] line-clamp-3 pt-1 border-t border-slate-900">
                {composeBody || '(No message content)'}
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              This action will transmit an actual email from your connected Google Account via the Gmail API.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-900">
              <button
                disabled={isSending}
                onClick={() => setShowSendConfirmation(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Back to Edit
              </button>
              <button
                disabled={isSending}
                onClick={handleSendEmail}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 flex items-center gap-1.5 shadow-md"
              >
                {isSending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Authorize & Send Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANDATORY TRASH / DESTRUCTIVE CONFIRMATION DIALOG */}
      {messageToTrash && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b0f19] border border-red-500/50 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2 rounded-lg bg-red-950/80 border border-red-500/40">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Move Email to Trash?</h3>
                <p className="text-[11px] text-slate-400">Destructive Workspace Operation</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to move the email{' '}
              <strong className="text-red-300 font-semibold">"{messageToTrash.subject}"</strong> from{' '}
              <strong className="text-slate-200">{messageToTrash.sender}</strong> to your Gmail Trash?
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-900">
              <button
                disabled={isTrashing}
                onClick={() => setMessageToTrash(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                disabled={isTrashing}
                onClick={handleTrashEmail}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-md shadow-red-950/50"
              >
                {isTrashing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Trash</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
