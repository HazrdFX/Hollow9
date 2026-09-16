import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  UserPlus,
  RefreshCw,
  Database,
  Mail,
  Phone,
  Building,
  Shield,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Send,
  Crosshair,
  Sparkles,
} from 'lucide-react';
import { GoogleContactItem, CloudSqlDatabaseStats } from '../types';
import { googleSignIn } from '../utils/auth';
import { User } from 'firebase/auth';

interface ContactsViewProps {
  user: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onSendToInvestigation?: (contact: GoogleContactItem) => void;
  onSendToResearch?: (contact: GoogleContactItem) => void;
  onSendToCommandCenter?: (text: string) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  user,
  accessToken,
  onAuthSuccess,
  onSendToInvestigation,
  onSendToResearch,
  onSendToCommandCenter,
}) => {
  const [contactsList, setContactsList] = useState<GoogleContactItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncingSql, setIsSyncingSql] = useState(false);
  const [sqlStats, setSqlStats] = useState<CloudSqlDatabaseStats | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New Contact Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [givenName, setGivenName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Destructive Delete Confirmation Modal State (MANDATORY SAFEGUARD)
  const [contactToDelete, setContactToDelete] = useState<GoogleContactItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Cloud SQL stats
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

  // Fetch contacts from Google People API
  const fetchGoogleContacts = async () => {
    if (!accessToken) return;
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const url =
        'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,organizations,photos&pageSize=100';
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error(`Google People API responded with ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      const connections = data.connections || [];

      const parsed: GoogleContactItem[] = connections.map((c: any) => {
        const nameObj = c.names?.[0];
        const emailObj = c.emailAddresses?.[0];
        const phoneObj = c.phoneNumbers?.[0];
        const orgObj = c.organizations?.[0];
        const photoObj = c.photos?.[0];

        return {
          resourceName: c.resourceName,
          etag: c.etag,
          displayName: nameObj?.displayName || 'Unnamed Contact',
          email: emailObj?.value || undefined,
          phoneNumber: phoneObj?.value || undefined,
          organization: orgObj?.name || undefined,
          photoUrl: photoObj?.url || undefined,
          syncedToSql: false,
        };
      });

      setContactsList(parsed);
      setStatusMessage(`Successfully loaded ${parsed.length} contacts from Google Workspace.`);
    } catch (err: any) {
      console.error('Error fetching Google contacts:', err);
      setStatusMessage(`Error fetching contacts: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // On auth state change or login
  useEffect(() => {
    if (user && accessToken) {
      fetchGoogleContacts();
    }
  }, [user, accessToken]);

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

  // Sync contacts to Cloud SQL (PostgreSQL)
  const handleSyncToCloudSql = async () => {
    if (!user) {
      setStatusMessage('Please sign in to persist data in Cloud SQL.');
      return;
    }
    setIsSyncingSql(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/db/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ contacts: contactsList }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${res.status}`);
      }

      const result = await res.json();
      setContactsList((prev) => prev.map((c) => ({ ...c, syncedToSql: true })));
      setStatusMessage(`Successfully stored ${result.count || contactsList.length} contacts in Cloud SQL (us-west1).`);
      fetchSqlStats();
    } catch (err: any) {
      console.error('Failed to sync to Cloud SQL:', err);
      setStatusMessage(`Cloud SQL sync error: ${err.message}`);
    } finally {
      setIsSyncingSql(false);
    }
  };

  // Create new contact in Google Contacts
  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    if (!givenName.trim() && !newEmail.trim()) return;

    setIsSubmitting(true);
    try {
      const body: any = {
        names: [{ givenName, familyName }],
      };
      if (newEmail.trim()) {
        body.emailAddresses = [{ value: newEmail.trim() }];
      }
      if (newPhone.trim()) {
        body.phoneNumbers = [{ value: newPhone.trim() }];
      }
      if (newOrg.trim()) {
        body.organizations = [{ name: newOrg.trim() }];
      }

      const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error(`Create contact failed: ${res.statusText}`);
      }

      setIsCreateModalOpen(false);
      setGivenName('');
      setFamilyName('');
      setNewEmail('');
      setNewPhone('');
      setNewOrg('');
      setStatusMessage(`Contact created successfully.`);
      fetchGoogleContacts();
    } catch (err: any) {
      console.error('Error creating contact:', err);
      setStatusMessage(`Error creating contact: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Perform Destructive Deletion WITH confirmed authorization
  const handleConfirmDelete = async () => {
    if (!contactToDelete?.resourceName || !accessToken) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `https://people.googleapis.com/v1/${contactToDelete.resourceName}:deleteContact`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to delete contact: ${res.statusText}`);
      }

      setContactsList((prev) => prev.filter((c) => c.resourceName !== contactToDelete.resourceName));
      setStatusMessage(`Permanently deleted "${contactToDelete.displayName}" from Google Contacts.`);
      setContactToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete contact:', err);
      setStatusMessage(`Failed to delete: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredContacts = contactsList.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.displayName.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.organization && c.organization.toLowerCase().includes(q)) ||
      (c.phoneNumber && c.phoneNumber.includes(q))
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070a] text-slate-100 overflow-hidden">
      {/* Header Banner */}
      <div className="border-b border-cyan-950/50 bg-[#080d16] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-100 tracking-wide flex items-center gap-2">
              Google Contacts Intelligence
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                People API v1
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Browse, search, securely create, and sync Google Workspace directory contacts with Cloud SQL.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {user && accessToken ? (
            <>
              <button
                id="btn-sync-cloudsql"
                onClick={handleSyncToCloudSql}
                disabled={isSyncingSql || contactsList.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 transition-all disabled:opacity-50"
              >
                <Database className={`w-3.5 h-3.5 ${isSyncingSql ? 'animate-spin' : ''}`} />
                <span>{isSyncingSql ? 'Syncing...' : 'Sync to Cloud SQL'}</span>
              </button>

              <button
                id="btn-refresh-contacts"
                onClick={fetchGoogleContacts}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                id="btn-create-contact"
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-slate-950 transition-all shadow-sm"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>New Contact</span>
              </button>
            </>
          ) : (
            <button
              id="btn-google-signin-contacts"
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
          <span>Contacts in DB: <strong className="text-cyan-300">{sqlStats?.tables.contacts ?? 0}</strong></span>
          <span>Users: <strong className="text-cyan-300">{sqlStats?.tables.users ?? 0}</strong></span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden space-y-4">
        {/* Search Bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="input-search-contacts"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts by name, email, organization, or phone number..."
              className="w-full bg-[#080d16] border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div className="text-xs font-mono text-slate-400 whitespace-nowrap">
            {filteredContacts.length} {filteredContacts.length === 1 ? 'Contact' : 'Contacts'}
          </div>
        </div>

        {/* Contacts Grid */}
        <div className="flex-1 overflow-y-auto pr-1">
          {!user ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/50">
              <Users className="w-12 h-12 text-cyan-400 mb-3" />
              <h3 className="text-sm font-bold text-slate-200 mb-1">Google Workspace Authentication Required</h3>
              <p className="text-xs text-slate-400 max-w-md mb-4">
                Sign in with your Google account to read your Google Contacts, create new connections, and sync them directly into Cloud SQL.
              </p>
              <button
                onClick={handleLogin}
                className="gsi-material-button"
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
            </div>
          ) : isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="flex items-center gap-3 text-cyan-400 text-xs font-mono">
                <RefreshCw className="w-5 h-5 animate-spin" />
                Querying Google People API...
              </div>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl bg-[#080d16]/30">
              <Users className="w-8 h-8 text-slate-600 mb-2" />
              <div className="text-xs font-semibold text-slate-300">No contacts found</div>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                {searchQuery
                  ? 'No contacts match your filter criteria.'
                  : 'You do not have any contacts saved in this Google account, or click "New Contact" to create one.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredContacts.map((contact, idx) => (
                <div
                  key={contact.resourceName || idx}
                  className="bg-[#080d16] border border-slate-800/80 rounded-xl p-4 hover:border-cyan-500/30 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {contact.photoUrl ? (
                          <img
                            src={contact.photoUrl}
                            alt={contact.displayName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-slate-700"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-300 font-bold text-sm">
                            {contact.displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                            {contact.displayName}
                          </div>
                          {contact.organization && (
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Building className="w-3 h-3 text-slate-500" />
                              <span className="truncate max-w-[140px]">{contact.organization}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Delete Trigger (Safeguarded) */}
                      {contact.resourceName && (
                        <button
                          title="Delete Contact"
                          onClick={() => setContactToDelete(contact)}
                          className="text-slate-600 hover:text-red-400 p-1 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Details */}
                    <div className="space-y-1 text-[11px] text-slate-400 border-t border-slate-900 pt-2 font-mono">
                      {contact.email && (
                        <div className="flex items-center gap-2 truncate">
                          <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate text-slate-300">{contact.email}</span>
                        </div>
                      )}
                      {contact.phoneNumber && (
                        <div className="flex items-center gap-2 truncate">
                          <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="text-slate-300">{contact.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Multi-Agent Action Routing */}
                  <div className="mt-4 pt-2.5 border-t border-slate-900/80 flex items-center justify-between gap-1 text-[10px]">
                    <span className="text-slate-500 font-mono">Route to:</span>
                    <div className="flex items-center gap-1">
                      {onSendToInvestigation && (
                        <button
                          title="Send to SPECTER Forensic Case"
                          onClick={() => onSendToInvestigation(contact)}
                          className="px-2 py-0.5 rounded bg-amber-950/40 text-amber-300 border border-amber-800/40 hover:bg-amber-900/50 transition-colors flex items-center gap-1"
                        >
                          <Crosshair className="w-2.5 h-2.5" />
                          SPECTER
                        </button>
                      )}
                      {onSendToResearch && (
                        <button
                          title="Send to ATLAS Research Engine"
                          onClick={() => onSendToResearch(contact)}
                          className="px-2 py-0.5 rounded bg-blue-950/40 text-blue-300 border border-blue-800/40 hover:bg-blue-900/50 transition-colors flex items-center gap-1"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          ATLAS
                        </button>
                      )}
                      {onSendToCommandCenter && (
                        <button
                          title="Dispatch task in NEXUS"
                          onClick={() =>
                            onSendToCommandCenter(
                              `Initiate communication analysis and profile contact: ${contact.displayName} (${contact.email || 'No email'})`
                            )
                          }
                          className="px-2 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-800/40 hover:bg-cyan-900/50 transition-colors flex items-center gap-1"
                        >
                          <Send className="w-2.5 h-2.5" />
                          NEXUS
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Contact Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#080d16] border border-cyan-500/40 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-cyan-400" />
                Add New Contact to Google Workspace
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={givenName}
                    onChange={(e) => setGivenName(e.target.value)}
                    placeholder="Jane"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="Doe"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="jane.doe@company.com"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+1 (555) 019-2831"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Organization / Title</label>
                <input
                  type="text"
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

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
                  <span>Save Contact</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANDATORY DESTRUCTIVE CONFIRMATION DIALOG */}
      {contactToDelete && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b0f19] border border-red-500/50 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2 rounded-lg bg-red-950/80 border border-red-500/40">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Permanently Delete Contact?</h3>
                <p className="text-[11px] text-slate-400">Destructive Workspace Operation</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-red-300 font-semibold">{contactToDelete.displayName}</strong>
              {contactToDelete.email && ` (${contactToDelete.email})`} from your Google Contacts? This action
              cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-900">
              <button
                disabled={isDeleting}
                onClick={() => setContactToDelete(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-md shadow-red-950/50"
              >
                {isDeleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Deletion</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
