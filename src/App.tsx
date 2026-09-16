import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CommandCenter } from './components/CommandCenter';
import { AgentCenter } from './components/AgentCenter';
import { ResearchView } from './components/ResearchView';
import { InvestigationView } from './components/InvestigationView';
import { AnomalyView } from './components/AnomalyView';
import { AutomationView } from './components/AutomationView';
import { MemoryView } from './components/MemoryView';
import { SecurityView } from './components/SecurityView';
import { EcosystemView } from './components/EcosystemView';
import { KillSwitchModal } from './components/KillSwitchModal';
import { GooglePickerModal } from './components/GooglePickerModal';
import { GoogleDriveView } from './components/GoogleDriveView';
import { ContactsView } from './components/ContactsView';
import { FormsView } from './components/FormsView';
import { GmailView } from './components/GmailView';
import { AvatarCenter } from './components/AvatarCenter';
import { AvatarGalleryModal } from './components/avatar/AvatarGalleryModal';
import { AvatarCustomizerModal } from './components/avatar/AvatarCustomizerModal';
import { AvatarFullscreenModal } from './components/avatar/AvatarFullscreenModal';
import { FloatingAvatar } from './components/avatar/FloatingAvatar';
import { DEFAULT_AVATARS, DEFAULT_AVATAR_SETTINGS } from './lib/avatarPresets';
import { avatarEventBus } from './lib/avatarEventBus';
import { PickedGoogleFile } from './utils/googlePicker';
import { initAuth, googleSignIn, logout, getCachedAccessToken } from './utils/auth';
import { User } from 'firebase/auth';
import {
  SystemStatus,
  SystemTask,
  Agent,
  MemoryRecord,
  AutomationWorkflow,
  InvestigationCase,
  ResearchItem,
  AnomalyRecord,
  AuditLog,
  AutonomyMode,
  GoogleContactItem,
  GmailMessageItem,
  AvatarConfig,
  AvatarSettings,
  AvatarRuntimeState,
} from './types';

export default function App() {
  const [activeView, setActiveView] = useState<string>('command');
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [tasks, setTasks] = useState<SystemTask[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [cases, setCases] = useState<InvestigationCase[]>([]);
  const [researchItems, setResearchItems] = useState<ResearchItem[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // HOLLOW9 AI Avatar System State
  const [avatars, setAvatars] = useState<AvatarConfig[]>(() => {
    try {
      const saved = localStorage.getItem('hollow9_avatars');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_AVATARS;
  });

  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(() => {
    try {
      return localStorage.getItem('hollow9_selected_avatar_id') || 'phantum';
    } catch {
      return 'phantum';
    }
  });

  const [avatarSettings, setAvatarSettings] = useState<AvatarSettings>(() => {
    try {
      const saved = localStorage.getItem('hollow9_avatar_settings');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_AVATAR_SETTINGS;
  });

  const [runtimeAvatarState, setRuntimeAvatarState] = useState<AvatarRuntimeState>(() =>
    avatarEventBus.getState()
  );
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [customizingAvatarId, setCustomizingAvatarId] = useState<string | undefined>();
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  // Subscribe to AvatarEventBus
  useEffect(() => {
    const unsub = avatarEventBus.subscribe((newSt) => {
      setRuntimeAvatarState(newSt);
    });
    return unsub;
  }, []);

  // Save avatars, settings, and selected avatar to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hollow9_avatars', JSON.stringify(avatars));
    } catch {}
  }, [avatars]);

  useEffect(() => {
    try {
      localStorage.setItem('hollow9_avatar_settings', JSON.stringify(avatarSettings));
    } catch {}
  }, [avatarSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('hollow9_selected_avatar_id', selectedAvatarId);
    } catch {}
  }, [selectedAvatarId]);

  const selectedAvatar =
    avatars.find((a) => a.id === selectedAvatarId) || avatars[0] || DEFAULT_AVATARS[0];

  const handleSelectAvatar = (id: string) => {
    setSelectedAvatarId(id);
    const target = avatars.find((a) => a.id === id);
    if (target) {
      avatarEventBus.speak(`Avatar profile switched to ${target.name}.`);
    }
  };

  const handleSaveAvatar = (updated: AvatarConfig) => {
    setAvatars((prev) => {
      const idx = prev.findIndex((a) => a.id === updated.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [updated, ...prev];
    });
  };

  const handleUpdateAvatarSettings = (updates: Partial<AvatarSettings>) => {
    setAvatarSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleOpenCustomizer = (avatarId?: string) => {
    setCustomizingAvatarId(avatarId || selectedAvatarId);
    setIsCustomizerOpen(true);
  };

  // Google Drive & Picker Integration State
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [isPickerModalOpen, setIsPickerModalOpen] = useState(false);
  const [pickedDriveFiles, setPickedDriveFiles] = useState<PickedGoogleFile[]>([]);

  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showKillModal, setShowKillModal] = useState(false);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth((user) => {
      setGoogleUser(user);
      if (user) {
        const cached = getCachedAccessToken();
        if (cached) setGoogleAccessToken(cached);
      } else {
        setGoogleAccessToken(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Helper to safely extract JSON without throwing on HTML/text fallbacks
  const safeFetchJson = async <T,>(res: Response, fallback: T): Promise<T> => {
    try {
      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`JSON parse error on ${res.url}:`, e);
    }
    return fallback;
  };

  // Poll / Fetch core state from Express backend
  const fetchAllState = useCallback(async () => {
    try {
      const [
        statusRes,
        tasksRes,
        agentsRes,
        memRes,
        wfRes,
        casesRes,
        resRes,
        anomRes,
        logsRes,
      ] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/tasks'),
        fetch('/api/agents'),
        fetch('/api/memory'),
        fetch('/api/workflows'),
        fetch('/api/investigations'),
        fetch('/api/research'),
        fetch('/api/anomalies'),
        fetch('/api/audit-logs'),
      ]);

      const [
        statusData,
        tasksData,
        agentsData,
        memData,
        wfData,
        casesData,
        resData,
        anomData,
        logsData,
      ] = await Promise.all([
        safeFetchJson<SystemStatus | null>(statusRes, null),
        safeFetchJson<SystemTask[] | null>(tasksRes, null),
        safeFetchJson<Agent[] | null>(agentsRes, null),
        safeFetchJson<any>(memRes, null),
        safeFetchJson<AutomationWorkflow[] | null>(wfRes, null),
        safeFetchJson<InvestigationCase[] | null>(casesRes, null),
        safeFetchJson<ResearchItem[] | null>(resRes, null),
        safeFetchJson<AnomalyRecord[] | null>(anomRes, null),
        safeFetchJson<AuditLog[] | null>(logsRes, null),
      ]);

      if (statusData) setStatus(statusData);
      if (tasksData) setTasks(tasksData);
      if (agentsData) setAgents(agentsData);
      if (memData) {
        setMemories(Array.isArray(memData) ? memData : memData.records || []);
      }
      if (wfData) setWorkflows(wfData);
      if (casesData) setCases(casesData);
      if (resData) setResearchItems(resData);
      if (anomData) setAnomalies(anomData);
      if (logsData) setAuditLogs(logsData);
    } catch (err) {
      console.error('Failed to sync HOLLOW9 state:', err);
    }
  }, []);

  useEffect(() => {
    fetchAllState();
    const interval = setInterval(fetchAllState, 5000);
    return () => clearInterval(interval);
  }, [fetchAllState]);

  // Voice Text-to-Speech synthesizer
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, '').slice(0, 300);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
    }
  };

  // Trigger Kill Switch
  const handleTriggerKillSwitch = async () => {
    setShowKillModal(false);
    avatarEventBus.setState('halted', 'KILL SWITCH ENGAGED — SYSTEM HALTED');
    avatarEventBus.speak('Emergency stop engaged. All agent orchestration halted.');
    try {
      const res = await fetch('/api/kill-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: true, reason: 'Manual operator emergency stop engaged' }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error triggering kill switch:', err);
    }
  };

  // Reset Kill Switch
  const handleResetKillSwitch = async () => {
    avatarEventBus.setState('idle', 'STANDBY — ENCLAVE READY');
    avatarEventBus.speak('Emergency stop disengaged. System nominal.');
    try {
      const res = await fetch('/api/kill-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: false, reason: 'Manual operator disengage. System cleared for nominal activity.' }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error resetting kill switch:', err);
    }
  };

  // Update System Autonomy Mode
  const handleUpdateAutonomy = async (mode: AutonomyMode) => {
    try {
      const res = await fetch('/api/autonomy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error updating autonomy:', err);
    }
  };

  // Execute Command via NEXUS Orchestrator
  const handleExecuteCommand = async (prompt: string, preferredAgent?: string) => {
    setIsProcessing(true);
    avatarEventBus.setState('thinking', 'PROCESSING INFERENCE');
    if (preferredAgent) {
      avatarEventBus.setAgent(preferredAgent, preferredAgent);
    }
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, preferredAgent }),
      });
      const data = await res.json();
      await fetchAllState();

      if (data?.finalOutput) {
        avatarEventBus.setState('success', 'TASK COMPLETE');
        if (voiceEnabled || avatarSettings.voiceSync) {
          avatarEventBus.speak(data.finalOutput);
        }
      } else {
        avatarEventBus.setState('idle', 'IDLE — READY');
      }
    } catch (err) {
      console.error('Error orchestrating task:', err);
      avatarEventBus.setState('error', 'ORCHESTRATION FAILED');
    } finally {
      setIsProcessing(false);
    }
  };

  // Human Confirmation Gate Handler
  const handleConfirmTask = async (taskId: string, approved: boolean) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved, reason: approved ? 'Operator manual sign-off' : 'Operator rejected action' }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error confirming task:', err);
    }
  };

  // Update Agent Parameters
  const handleUpdateAgent = async (agentId: string, updates: Partial<Agent>) => {
    try {
      const res = await fetch(`/api/agents/${agentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error updating agent:', err);
    }
  };

  // Memory operations
  const handleToggleMemory = async () => {
    try {
      const nextState = !status?.memoryRecordingEnabled;
      const res = await fetch('/api/memory/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextState }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error toggling memory:', err);
    }
  };

  const handleAddMemory = async (record: Partial<MemoryRecord>) => {
    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error adding memory:', err);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const res = await fetch(`/api/memory/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error deleting memory:', err);
    }
  };

  // Workflows
  const handleRunWorkflow = async (workflowId: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/workflows/${workflowId}/run`, { method: 'POST' });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error executing workflow:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateWorkflow = async (newWf: Partial<AutomationWorkflow>) => {
    try {
      const res = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWf),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error creating workflow:', err);
    }
  };

  // Investigation cases & evidence
  const handleCreateCase = async (title: string, target: string, summary: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/investigations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, target, summary }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error creating case:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddEvidence = async (caseId: string, name: string, type: string, notes: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/investigations/${caseId}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, notes }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error adding evidence:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Research Inquiry Launch
  const handleNewResearch = async (question: string, domain: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, domain }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error initiating research:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Anomaly Telemetry Ingestion
  const handleAnalyzeAnomaly = async (observation: string, sensorData: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/anomalies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ observation, sensorData }),
      });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error ingesting anomaly:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Security Posture Audit
  const handleRunSecurityAudit = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/audit', { method: 'POST' });
      if (res.ok) {
        fetchAllState();
      }
    } catch (err) {
      console.error('Error running audit:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Google Drive & Picker Ingestion Handlers
  const handleAddPickedFiles = (files: PickedGoogleFile[]) => {
    setPickedDriveFiles((prev) => {
      const existingIds = new Set(prev.map((f) => f.id));
      const newUnique = files.filter((f) => !existingIds.has(f.id));
      return [...prev, ...newUnique];
    });
  };

  const handleRemovePickedFile = (fileId: string) => {
    setPickedDriveFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleAddDriveEvidenceToCase = async (
    caseId: string,
    name: string,
    type: string,
    notes: string,
    hash: string
  ) => {
    await handleAddEvidence(caseId, name, type, `${notes}\nSHA-256 Digest: ${hash}`);
  };

  const handleAttachDriveToResearch = async (
    title: string,
    driveUrl: string,
    mimeType: string
  ) => {
    await handleNewResearch(
      `Analyze Google Drive document: ${title} (${mimeType}) - ${driveUrl}`,
      'Physics & Astrophysics'
    );
  };

  const handleSendDriveToCommand = (promptText: string) => {
    setActiveView('command');
    handleExecuteCommand(promptText);
  };

  // Contacts Cross-Agent Handlers
  const handleContactToInvestigation = (contact: GoogleContactItem) => {
    handleCreateCase(
      `Entity Profile: ${contact.displayName}`,
      contact.displayName,
      `OSINT and background evaluation for contact. Email: ${contact.email || 'N/A'}, Phone: ${contact.phoneNumber || 'N/A'}, Organization: ${contact.organization || 'N/A'}.`
    );
    setActiveView('investigation');
  };

  const handleContactToResearch = (contact: GoogleContactItem) => {
    handleNewResearch(
      `Assess ecosystem footprint and organizational connections for ${contact.displayName} (${contact.organization || 'Independent'})`,
      'Human Intelligence & Network Mapping'
    );
    setActiveView('research');
  };

  // Forms Cross-Agent Handlers
  const handleFormToAutomation = (formTitle: string) => {
    handleCreateWorkflow({
      title: `Automate Ingestion: ${formTitle}`,
      trigger: {
        type: 'event',
        description: `Google Form submission webhook for "${formTitle}"`,
      },
      action: {
        agentId: 'VECTOR',
        agentName: 'VECTOR',
        description: `Process incoming survey responses for "${formTitle}"`,
      },
      permissionLevel: 'safe',
      status: 'active',
      failureHandling: 'notify',
    });
    setActiveView('automation');
  };

  // Gmail Cross-Agent Handlers
  const handleEmailToInvestigation = (email: GmailMessageItem) => {
    handleCreateCase(
      `Email Artifact Inquiry: ${email.subject || 'Suspicious Email'}`,
      email.sender || 'Unknown Sender',
      `Investigate message origin and indicators of compromise. Sender: ${email.sender}, MessageId: ${email.messageId}.\nSnippet: ${email.snippet}`
    );
    setActiveView('investigation');
  };

  const handleEmailToSecurity = (text: string) => {
    handleExecuteCommand(text, 'SENTINEL');
    setActiveView('command');
  };

  // Quick Action Switcher
  const handleQuickAction = (actionType: string) => {
    switch (actionType) {
      case 'research':
        setActiveView('research');
        break;
      case 'investigation':
        setActiveView('investigation');
        break;
      case 'drive':
        setActiveView('drive');
        break;
      case 'security_check':
        setActiveView('security');
        handleRunSecurityAudit();
        break;
      case 'anomaly':
        setActiveView('anomalies');
        break;
      case 'workflow':
        setActiveView('automation');
        break;
      case 'memory':
        setActiveView('memory');
        break;
      default:
        setActiveView('command');
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#05070a] text-slate-100 overflow-hidden select-none">
      {/* Top Navbar */}
      <Navbar
        status={status}
        onTriggerKillSwitch={() => setShowKillModal(true)}
        onResetKillSwitch={handleResetKillSwitch}
        onUpdateAutonomy={handleUpdateAutonomy}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        activeView={activeView}
        googleUser={googleUser}
        onOpenGooglePickerModal={() => setIsPickerModalOpen(true)}
        driveCount={pickedDriveFiles.length}
        avatarName={selectedAvatar.name}
        avatarStatusText={runtimeAvatarState.statusText}
        onOpenAvatarGallery={() => setIsGalleryOpen(true)}
      />

      {/* Main App Workspace */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeView={activeView}
          onSelectView={setActiveView}
          activeTasksCount={tasks.filter((t) => t.status === 'in_progress' || t.status === 'awaiting_confirmation').length}
          memoryCount={memories.length}
          driveCount={pickedDriveFiles.length}
          avatarName={selectedAvatar.name}
        />

        <main className="flex-1 flex flex-col h-full overflow-hidden">
          {activeView === 'command' && (
            <CommandCenter
              status={status}
              tasks={tasks}
              agents={agents}
              onExecuteCommand={handleExecuteCommand}
              onConfirmTask={handleConfirmTask}
              onQuickAction={handleQuickAction}
              voiceEnabled={voiceEnabled}
              onSpeakText={speakText}
              isProcessing={isProcessing}
              onOpenGooglePicker={() => setIsPickerModalOpen(true)}
              avatar={selectedAvatar}
              runtimeState={runtimeAvatarState}
              avatarSettings={avatarSettings}
              onUpdateAvatarSettings={handleUpdateAvatarSettings}
              onOpenGallery={() => setIsGalleryOpen(true)}
              onOpenCustomizer={(id) => handleOpenCustomizer(id)}
              onToggleFullscreen={() => setIsFullscreenOpen(true)}
            />
          )}

          {activeView === 'avatar' && (
            <AvatarCenter
              avatars={avatars}
              selectedAvatar={selectedAvatar}
              runtimeState={runtimeAvatarState}
              settings={avatarSettings}
              agents={agents}
              status={status}
              onSelectAvatar={handleSelectAvatar}
              onSaveAvatar={handleSaveAvatar}
              onUpdateSettings={handleUpdateAvatarSettings}
              onOpenCustomizer={(id) => handleOpenCustomizer(id)}
              onOpenFullscreen={() => setIsFullscreenOpen(true)}
              onStartVoice={() => avatarEventBus.setListening(true)}
              onStopVoice={() => avatarEventBus.setListening(false)}
            />
          )}

          {activeView === 'agents' && (
            <AgentCenter agents={agents} onUpdateAgent={handleUpdateAgent} />
          )}

          {activeView === 'contacts' && (
            <ContactsView
              user={googleUser}
              accessToken={googleAccessToken}
              onAuthSuccess={(user, token) => {
                setGoogleUser(user);
                setGoogleAccessToken(token);
              }}
              onSendToInvestigation={handleContactToInvestigation}
              onSendToResearch={handleContactToResearch}
              onSendToCommandCenter={(txt) => {
                setActiveView('command');
                handleExecuteCommand(txt);
              }}
            />
          )}

          {activeView === 'forms' && (
            <FormsView
              user={googleUser}
              accessToken={googleAccessToken}
              onAuthSuccess={(user, token) => {
                setGoogleUser(user);
                setGoogleAccessToken(token);
              }}
              onSendToResearch={(txt) => {
                handleNewResearch(txt, 'Survey & Public Sentiment');
                setActiveView('research');
              }}
              onSendToAutomation={handleFormToAutomation}
              onSendToCommandCenter={(txt) => {
                setActiveView('command');
                handleExecuteCommand(txt);
              }}
            />
          )}

          {activeView === 'gmail' && (
            <GmailView
              user={googleUser}
              accessToken={googleAccessToken}
              onAuthSuccess={(user, token) => {
                setGoogleUser(user);
                setGoogleAccessToken(token);
              }}
              onSendToSecurity={handleEmailToSecurity}
              onSendToInvestigation={handleEmailToInvestigation}
              onSendToCommandCenter={(txt) => {
                setActiveView('command');
                handleExecuteCommand(txt);
              }}
            />
          )}

          {activeView === 'drive' && (
            <GoogleDriveView
              user={googleUser}
              accessToken={googleAccessToken}
              onAuthSuccess={(user, token) => {
                setGoogleUser(user);
                setGoogleAccessToken(token);
              }}
              onSignOut={() => {
                setGoogleUser(null);
                setGoogleAccessToken(null);
              }}
              cases={cases}
              pickedFiles={pickedDriveFiles}
              onAddPickedFiles={handleAddPickedFiles}
              onRemovePickedFile={handleRemovePickedFile}
              onAddEvidenceToCase={handleAddDriveEvidenceToCase}
              onAttachToResearch={handleAttachDriveToResearch}
              onSendToCommandCenter={handleSendDriveToCommand}
            />
          )}

          {activeView === 'research' && (
            <ResearchView
              researchItems={researchItems}
              onNewResearch={handleNewResearch}
              isProcessing={isProcessing}
              onOpenGooglePicker={() => setIsPickerModalOpen(true)}
            />
          )}

          {activeView === 'investigation' && (
            <InvestigationView
              cases={cases}
              onCreateCase={handleCreateCase}
              onAddEvidence={handleAddEvidence}
              isProcessing={isProcessing}
              onOpenGooglePicker={() => setIsPickerModalOpen(true)}
            />
          )}

          {activeView === 'anomalies' && (
            <AnomalyView
              anomalies={anomalies}
              onAnalyzeAnomaly={handleAnalyzeAnomaly}
              isProcessing={isProcessing}
            />
          )}

          {activeView === 'automation' && (
            <AutomationView
              workflows={workflows}
              onRunWorkflow={handleRunWorkflow}
              onCreateWorkflow={handleCreateWorkflow}
              isProcessing={isProcessing}
            />
          )}

          {activeView === 'memory' && (
            <MemoryView
              records={memories}
              memoryEnabled={Boolean(status?.memoryRecordingEnabled)}
              onToggleMemory={handleToggleMemory}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
              onClearMemory={async () => {}}
            />
          )}

          {activeView === 'security' && (
            <SecurityView
              logs={auditLogs}
              status={status}
              onRunAudit={handleRunSecurityAudit}
              isProcessing={isProcessing}
              onOpenCase={(title, target, summary) => {
                handleCreateCase(title, target, summary);
                setActiveView('investigation');
              }}
            />
          )}

          {activeView === 'ecosystem' && <EcosystemView />}
        </main>
      </div>

      {/* Google Picker Modal */}
      <GooglePickerModal
        isOpen={isPickerModalOpen}
        onClose={() => setIsPickerModalOpen(false)}
        user={googleUser}
        accessToken={googleAccessToken}
        onAuthSuccess={(user, token) => {
          setGoogleUser(user);
          setGoogleAccessToken(token);
        }}
        cases={cases}
        onAddEvidenceToCase={handleAddDriveEvidenceToCase}
        onAttachToResearch={handleAttachDriveToResearch}
        onSendToCommandCenter={handleSendDriveToCommand}
        onFilesPicked={handleAddPickedFiles}
      />

      {/* Emergency Kill Switch Modal */}
      <KillSwitchModal
        isOpen={showKillModal}
        onClose={() => setShowKillModal(false)}
        onConfirmKillSwitch={handleTriggerKillSwitch}
      />

      {/* Floating Avatar Corner Pill for Non-Command Views */}
      {activeView !== 'command' && avatarSettings.floatingMode && avatarSettings.enabled && (
        <FloatingAvatar
          avatar={selectedAvatar}
          runtimeState={runtimeAvatarState}
          settings={avatarSettings}
          onOpenCommandCenter={() => setActiveView('command')}
          onOpenFullscreen={() => setIsFullscreenOpen(true)}
          onCloseFloating={() => handleUpdateAvatarSettings({ floatingMode: false })}
          onStartVoice={() => avatarEventBus.setListening(true)}
          onStopVoice={() => avatarEventBus.setListening(false)}
        />
      )}

      {/* Avatar Gallery Modal */}
      <AvatarGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        avatars={avatars}
        selectedAvatarId={selectedAvatarId}
        onSelectAvatar={handleSelectAvatar}
        onOpenCustomizer={(id) => handleOpenCustomizer(id)}
        settings={avatarSettings}
        runtimeState={runtimeAvatarState}
      />

      {/* Avatar Customizer Modal */}
      <AvatarCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        avatar={avatars.find((a) => a.id === customizingAvatarId) || selectedAvatar}
        onSaveAvatar={handleSaveAvatar}
        settings={avatarSettings}
        onUpdateSettings={handleUpdateAvatarSettings}
        runtimeState={runtimeAvatarState}
      />

      {/* Immersive Fullscreen Avatar Modal */}
      <AvatarFullscreenModal
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
        avatar={selectedAvatar}
        runtimeState={runtimeAvatarState}
        settings={avatarSettings}
        status={status}
        onExecuteCommand={handleExecuteCommand}
        onStartVoice={() => avatarEventBus.setListening(true)}
        onStopVoice={() => avatarEventBus.setListening(false)}
        onQuickAction={handleQuickAction}
      />
    </div>
  );
}
