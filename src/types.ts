export type ConfidenceLevel = 'HIGH' | 'MODERATE' | 'LOW' | 'SPECULATIVE';

export type AutonomyMode = 'MANUAL' | 'SUPERVISED' | 'SEMI_AUTONOMOUS' | 'AUTONOMOUS';

export type AgentStatus = 'online' | 'busy' | 'standby' | 'disabled' | 'restricted' | 'halted';

export type MemoryTier = 'SHORT_TERM' | 'WORKING' | 'LONG_TERM' | 'SYSTEM' | 'EPISODIC' | 'KNOWLEDGE';

export interface AgentPermission {
  id: string;
  name: string;
  enabled: boolean;
  isSensitive: boolean;
}

export interface Agent {
  id: string;
  name: string;
  codeName: string;
  title: string;
  role: string;
  status: AgentStatus;
  specialization: string;
  confidence: ConfidenceLevel;
  currentTask?: string;
  tasksCompleted: number;
  permissions: Record<string, boolean>;
  autonomyLevel: AutonomyMode;
  errorCount: number;
  lastActive: string;
  color: string;
  avatarIcon: string;
}

export interface AgentMessage {
  id: string;
  taskId: string;
  agentId: string;
  agentName: string;
  objective: string;
  inputs: string;
  constraints: string;
  tools: string[];
  expectedOutput: string;
  confidence: ConfidenceLevel;
  evidence: Array<{
    claim: string;
    type: 'established_fact' | 'strong_evidence' | 'reasonable_inference' | 'hypothesis' | 'speculation' | 'unsupported_claim';
    source?: string;
  }>;
  status: 'pending' | 'executing' | 'completed' | 'failed' | 'gated';
  output: string;
  reasoning: string;
  errors?: string;
  timestamp: string;
}

export interface SystemTask {
  id: string;
  title: string;
  prompt: string;
  assignedAgents: string[];
  status: 'queued' | 'in_progress' | 'awaiting_confirmation' | 'completed' | 'halted' | 'failed';
  priority: 'critical' | 'high' | 'normal' | 'low';
  requiresConfirmation: boolean;
  confirmationDetails?: {
    actionName: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    parameters: string;
  };
  reasoningSummary: string;
  confidence: ConfidenceLevel;
  createdAt: string;
  completedAt?: string;
  messages: AgentMessage[];
  finalOutput?: string;
}

export interface MemoryRecord {
  id: string;
  tier: MemoryTier;
  title: string;
  content: string;
  tags: string[];
  confidence: ConfidenceLevel;
  source: string;
  createdAt: string;
  isSensitive: boolean;
  userApproved: boolean;
}

export interface AutomationWorkflow {
  id: string;
  title: string;
  trigger: {
    type: 'time' | 'event' | 'sensor' | 'schedule';
    description: string;
    scheduleDetail?: string;
  };
  action: {
    agentId: string;
    agentName: string;
    description: string;
    payload?: string;
  };
  permissionLevel: 'safe' | 'elevated' | 'restricted';
  status: 'active' | 'paused' | 'executing';
  lastRun?: string;
  nextRun?: string;
  failureHandling: 'retry' | 'notify' | 'halt';
}

export interface InvestigationEvidence {
  id: string;
  name: string;
  type: string;
  hash: string;
  collectedAt: string;
  chainOfCustody: string;
  confidence: ConfidenceLevel;
  notes: string;
}

export interface InvestigationEntity {
  id: string;
  name: string;
  type: 'person' | 'company' | 'domain' | 'ip' | 'crypto_wallet' | 'device';
  relations: string[];
}

export interface InvestigationTimelineItem {
  id: string;
  timestamp: string;
  event: string;
  source: string;
  confidence: ConfidenceLevel;
}

export interface InvestigationCase {
  id: string;
  title: string;
  target: string;
  status: 'active' | 'closed' | 'archived';
  openedAt: string;
  leadAgent: string;
  summary: string;
  evidence: InvestigationEvidence[];
  entities: InvestigationEntity[];
  timeline: InvestigationTimelineItem[];
}

export interface ResearchClaim {
  claim: string;
  classification: 'established_fact' | 'strong_evidence' | 'reasonable_inference' | 'hypothesis' | 'speculation' | 'unsupported_claim';
  confidence: ConfidenceLevel;
  sources: string[];
}

export interface ResearchItem {
  id: string;
  question: string;
  domain: string;
  leadAgent: string;
  hypotheses: string[];
  claims: ResearchClaim[];
  contradictions: string[];
  conclusion: string;
  citations: string[];
  createdAt: string;
  status: 'analyzing' | 'completed' | 'needs_more_sources';
}

export interface AnomalyRecord {
  id: string;
  observation: string;
  sensorData: string;
  detectedAnomaly: string;
  possibleExplanations: Array<{ explanation: string; probability: string }>;
  confidence: ConfidenceLevel;
  nextTest: string;
  leadAgent: 'ORBIT' | 'ATLAS';
  timestamp: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'alert' | 'security' | 'emergency';
  agentId: string;
  action: string;
  details: string;
  humanAuthorized: boolean;
  targetEntity?: string;
  category?: 'access_control' | 'threat_detection' | 'memory_enclave' | 'kill_switch' | 'network' | 'orchestration' | 'data_integrity' | 'system_audit';
  hashDigest?: string;
  sourceIp?: string;
  policyRule?: string;
  mitigation?: string;
  rawPayload?: Record<string, any>;
}

export interface SystemStatus {
  systemState: 'NOMINAL' | 'DEGRADED' | 'HALTED_KILLSWITCH' | 'INVESTIGATION_LOCK';
  killSwitchActive: boolean;
  killSwitchReason?: string;
  killSwitchTimestamp?: string;
  aiConnected: boolean;
  model: string;
  agentsOnline: number;
  totalAgents: number;
  activeTasks: number;
  totalTasksCompleted: number;
  autonomyMode: AutonomyMode;
  memoryRecordsCount: number;
  memoryEnabled: boolean;
  securityStatus: 'SECURED' | 'ELEVATED_RISK' | 'PERMISSIONS_AUDITED';
  deviceStatus: {
    network: 'ONLINE' | 'OFFLINE' | 'LOCAL_MESH';
    micAuthorized: boolean;
    sensorLayer: 'CONNECTED' | 'SIMULATED';
    batteryLevel: number;
  };
}

export interface GoogleContactItem {
  id?: number;
  resourceName?: string;
  etag?: string;
  displayName: string;
  email?: string;
  phoneNumber?: string;
  organization?: string;
  photoUrl?: string;
  syncedToSql?: boolean;
}

export interface GoogleFormItem {
  id?: number;
  formId: string;
  title: string;
  description?: string;
  responderUri?: string;
  responsesCount?: number;
  items?: Array<{
    itemId: string;
    title: string;
    description?: string;
    questionItem?: {
      question: {
        questionId: string;
        required?: boolean;
      };
    };
  }>;
  syncedToSql?: boolean;
}

export interface GoogleFormResponse {
  responseId: string;
  createTime: string;
  lastSubmittedTime: string;
  answers?: Record<string, {
    questionId: string;
    textAnswers?: {
      answers: Array<{ value: string }>;
    };
  }>;
}

export interface GmailMessageItem {
  id?: number;
  messageId: string;
  threadId?: string;
  sender?: string;
  recipient?: string;
  subject?: string;
  snippet?: string;
  date?: string;
  isRead?: boolean;
  labelIds?: string[];
  bodyHtml?: string;
  bodyText?: string;
  syncedToSql?: boolean;
}

export interface CloudSqlDatabaseStats {
  connected: boolean;
  region: string;
  instance: string;
  tables: {
    users: number;
    contacts: number;
    forms: number;
    emails: number;
    };
}

// ==========================================
// HOLLOW9 AI AVATAR SYSTEM TYPES
// ==========================================

export type AvatarVisualState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'researching'
  | 'executing'
  | 'success'
  | 'error'
  | 'offline'
  | 'halted';

export type AvatarExpression =
  | 'neutral'
  | 'curious'
  | 'focused'
  | 'happy'
  | 'concerned'
  | 'surprised'
  | 'confident'
  | 'processing'
  | 'calm';

export type AvatarPresetId =
  | 'phantum'
  | 'nexus'
  | 'owl'
  | 'android'
  | 'wolf'
  | 'orbit'
  | 'tree'
  | 'human'
  | 'dragon'
  | 'custom';

export type AvatarSize = 'small' | 'medium' | 'large' | 'fullscreen';

export type AvatarStyle =
  | '8-bit'
  | 'pixel'
  | 'holographic'
  | 'cyberpunk'
  | 'minimalist'
  | 'crystalline'
  | 'anime-inspired'
  | 'robotic'
  | 'abstract';

export type AvatarPersonality =
  | 'calm'
  | 'analytical'
  | 'energetic'
  | 'mysterious'
  | 'humorous'
  | 'professional'
  | 'friendly'
  | 'direct'
  | 'curious';

export type AvatarPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'center';

export interface AvatarColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  faceBg?: string;
  eyes?: string;
}

export interface AvatarAnimationsConfig {
  intensity: number; // 0 - 100
  idleMovement: boolean;
  glitchAmount: number; // 0 - 100
  particles: boolean;
  holographicEffects: boolean;
  eyeGlow: boolean;
  speechAnimation: boolean;
  audioReaction: boolean;
  reducedMotion: boolean;
}

export interface AvatarConfig {
  id: string;
  name: string;
  preset: AvatarPresetId;
  description: string;
  visualAsset?: string;
  style: AvatarStyle;
  colors: AvatarColorPalette;
  animations: AvatarAnimationsConfig;
  expressions: AvatarExpression[];
  voiceProfile: {
    pitch: number;
    rate: number;
    voiceName?: string;
    accentTone?: string;
  };
  personalityProfile: AvatarPersonality;
  capabilities: string[];
  agentAssociation?: string; // e.g. 'ATLAS' | 'ECHO' | 'SENTINEL'
  isCustom?: boolean;
}

export interface AvatarSettings {
  enabled: boolean;
  currentAvatarId: string;
  size: AvatarSize;
  floatingMode: boolean;
  position: AvatarPosition;
  collapsedInChat: boolean;
  animationIntensity: number;
  glitchEffects: boolean;
  particles: boolean;
  holographicEffects: boolean;
  audioReactive: boolean;
  reducedMotion: boolean;
  showAgentIdentity: boolean;
  showProcessingStatus: boolean;
  showSystemStatus: boolean;
  autoSwitchOnAgentActivity: boolean;
  accentColor: string;
  backgroundStyle: 'grid' | 'particles' | 'void' | 'matrix' | 'hologram';
  personality: AvatarPersonality;
}

export interface AvatarRuntimeState {
  state: AvatarVisualState;
  expression: AvatarExpression;
  activeAgentId?: string;
  activeAgentName?: string;
  statusText: string;
  progressPercent?: number;
  errorMessage?: string;
  isSpeaking: boolean;
  isListening: boolean;
  speechBubbleText?: string;
  audioAmplitude: number; // 0 - 100
}


