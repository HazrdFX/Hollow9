import React from 'react';
import {
  Terminal,
  Users,
  Zap,
  BookOpen,
  Crosshair,
  Compass,
  Database,
  ShieldCheck,
  Layers,
  Activity,
  FolderOpen,
  Mail,
  FileText,
  UserCheck,
  Sparkles,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  activeTasksCount: number;
  memoryCount: number;
  driveCount?: number;
  contactsCount?: number;
  formsCount?: number;
  emailsCount?: number;
  avatarName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  activeTasksCount,
  memoryCount,
  driveCount = 0,
  contactsCount,
  formsCount,
  emailsCount,
  avatarName = 'PHANTUM',
}) => {
  const navItems: NavItem[] = [
    {
      id: 'command',
      label: 'Command Center',
      description: 'NEXUS Orchestration & AI Chat',
      icon: Terminal,
      badge: activeTasksCount > 0 ? activeTasksCount : undefined,
    },
    {
      id: 'avatar',
      label: 'Avatar System',
      description: 'AI Embodiment & Visual Customizer',
      icon: Sparkles,
      badge: avatarName,
    },
    {
      id: 'agents',
      label: 'Agent Center',
      description: '10 Specialized Autonomous Agents',
      icon: Users,
      badge: '10 Online',
    },
    {
      id: 'contacts',
      label: 'Contacts',
      description: 'Google People Directory & SQL',
      icon: UserCheck,
      badge: contactsCount !== undefined && contactsCount > 0 ? contactsCount : undefined,
    },
    {
      id: 'forms',
      label: 'Google Forms',
      description: 'Surveys, Schemas & Responses',
      icon: FileText,
      badge: formsCount !== undefined && formsCount > 0 ? formsCount : undefined,
    },
    {
      id: 'gmail',
      label: 'Gmail Hub',
      description: 'Communications & Dispatches',
      icon: Mail,
      badge: emailsCount !== undefined && emailsCount > 0 ? emailsCount : undefined,
    },
    {
      id: 'drive',
      label: 'Drive & Picker',
      description: 'Google Drive File Ingestion',
      icon: FolderOpen,
      badge: driveCount > 0 ? driveCount : undefined,
    },
    {
      id: 'research',
      label: 'Research Engine',
      description: 'ATLAS Evidence & Hypotheses',
      icon: BookOpen,
    },
    {
      id: 'investigation',
      label: 'Cyber Investigation',
      description: 'SPECTER Forensic & OSINT Cases',
      icon: Crosshair,
    },
    {
      id: 'anomalies',
      label: 'Science & Anomaly',
      description: 'ORBIT Space & Telemetry Analysis',
      icon: Compass,
    },
    {
      id: 'automation',
      label: 'Automation Engine',
      description: 'VECTOR Triggers & Routines',
      icon: Zap,
    },
    {
      id: 'memory',
      label: 'Layered Memory',
      description: '6-Tiered Persistent Storage',
      icon: Database,
      badge: memoryCount,
    },
    {
      id: 'security',
      label: 'Security & Audit Logs',
      description: 'SENTINEL Hardening & Governance',
      icon: ShieldCheck,
    },
    {
      id: 'ecosystem',
      label: 'Product Ecosystem',
      description: 'HOLLOW9 Modules & Equity',
      icon: Layers,
    },
  ];

  return (
    <aside className="w-64 shrink-0 bg-[#070a10] border-r border-cyan-950/40 flex flex-col justify-between p-3 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-slate-300">
          Core Workspaces
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all group ${
                  isActive
                    ? 'bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-950/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-400'
                    }`}
                  />
                  <div className="truncate">
                    <div className="text-xs font-semibold tracking-wide truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-300 truncate hidden xl:block">
                      {item.description}
                    </div>
                  </div>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Cloud SQL Connection Status */}
      <div className="mt-3 pt-2.5 border-t border-slate-900/80 px-2 space-y-1">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Database className="w-3.5 h-3.5" />
            CLOUD SQL:
          </span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            us-west1
          </span>
        </div>
        <div className="text-[10px] text-slate-500 font-mono truncate">
          ai-studio-94a0df8f (PostgreSQL)
        </div>
      </div>

      {/* Human Authority Status Footer */}
      <div className="pt-2 px-2 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            HUMAN AUTHORITY:
          </span>
          <span className="text-emerald-400 font-bold">SOVEREIGN</span>
        </div>
        <div className="p-2 rounded bg-slate-950/60 border border-slate-900 text-[10px] text-slate-300 font-mono leading-relaxed">
          The human operator retains ultimate authority. Any destructive or financial action requires confirmation gate clearance.
        </div>
      </div>
    </aside>
  );
};
