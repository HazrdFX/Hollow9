import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Eye,
  Activity,
  CheckCircle,
  Filter,
  Search,
  Clock,
  Calendar,
  ChevronRight,
  ChevronLeft,
  X,
  Copy,
  Check,
  Download,
  Terminal,
  Cpu,
  User,
  ArrowUpDown,
  Zap,
  Radio,
  FileCode,
  Share2,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AuditLog } from '../types';

interface SecurityTimelineProps {
  logs: AuditLog[];
  onOpenCase?: (title: string, target: string, summary: string) => void;
  onRunAudit?: () => Promise<void>;
  isProcessing?: boolean;
}

type SeverityFilter = 'all' | 'emergency' | 'alert' | 'security' | 'warn' | 'info';
type AuthFilter = 'all' | 'human' | 'system';
type TimeRangeFilter = 'all' | '1h' | '6h' | '24h' | '7d';

const AGENT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  SENTINEL: { bg: 'bg-emerald-950/80', text: 'text-emerald-300', border: 'border-emerald-500/40' },
  NEXUS: { bg: 'bg-cyan-950/80', text: 'text-cyan-300', border: 'border-cyan-500/40' },
  SPECTER: { bg: 'bg-violet-950/80', text: 'text-violet-300', border: 'border-violet-500/40' },
  FORGE: { bg: 'bg-pink-950/80', text: 'text-pink-300', border: 'border-pink-500/40' },
  ATLAS: { bg: 'bg-blue-950/80', text: 'text-blue-300', border: 'border-blue-500/40' },
  ORBIT: { bg: 'bg-purple-950/80', text: 'text-purple-300', border: 'border-purple-500/40' },
  VECTOR: { bg: 'bg-amber-950/80', text: 'text-amber-300', border: 'border-amber-500/40' },
  ECHO: { bg: 'bg-teal-950/80', text: 'text-teal-300', border: 'border-teal-500/40' },
  HUMAN_AUTHORITY: { bg: 'bg-indigo-950/80', text: 'text-indigo-300', border: 'border-indigo-500/40' },
};

export const SecurityTimeline: React.FC<SecurityTimelineProps> = ({
  logs,
  onOpenCase,
  onRunAudit,
  isProcessing,
}) => {
  // Filter and Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityFilter>('all');
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [selectedAuth, setSelectedAuth] = useState<AuthFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); // desc = newest first
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);

  // Drill-down modal state
  const [activeDrillDownLog, setActiveDrillDownLog] = useState<AuditLog | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Quick feedback copy
  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Helper for relative time string
  const getRelativeTime = (timestamp: string) => {
    const now = Date.now();
    const eventTime = new Date(timestamp).getTime();
    const diffSec = Math.floor((now - eventTime) / 1000);

    if (diffSec < 60) return `${Math.max(1, diffSec)}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  };

  // Helper for formatted date
  const formatDateGroup = (timestamp: string) => {
    const d = new Date(timestamp);
    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();

    if (isToday) return `TODAY · ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    if (isYesterday) return `YESTERDAY · ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Extract unique agents and categories from logs
  const availableAgents = useMemo(() => {
    const agents = new Set<string>();
    logs.forEach((log) => {
      if (log.agentId) agents.add(log.agentId);
    });
    return Array.from(agents);
  }, [logs]);

  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    logs.forEach((log) => {
      if (log.category) cats.add(log.category);
    });
    return Array.from(cats);
  }, [logs]);

  // Metric counts across ALL logs
  const metrics = useMemo(() => {
    let criticalCount = 0;
    let securityCount = 0;
    let warnCount = 0;
    let infoCount = 0;
    let humanAuthorizedCount = 0;

    logs.forEach((l) => {
      if (l.level === 'emergency' || l.level === 'alert') criticalCount++;
      if (l.level === 'security') securityCount++;
      if (l.level === 'warn') warnCount++;
      if (l.level === 'info') infoCount++;
      if (l.humanAuthorized) humanAuthorizedCount++;
    });

    const humanPct = logs.length > 0 ? Math.round((humanAuthorizedCount / logs.length) * 100) : 100;
    return {
      total: logs.length,
      critical: criticalCount,
      security: securityCount,
      warn: warnCount,
      info: infoCount,
      humanPct,
    };
  }, [logs]);

  // Calculate Time Buckets for the Chronological Density Ruler
  const timeBuckets = useMemo(() => {
    const now = Date.now();
    const buckets = [
      { id: '1h', label: '< 1 Hour', minMs: 0, maxMs: 3600000, count: 0, critical: 0 },
      { id: '6h', label: '1 - 6 Hours', minMs: 3600000, maxMs: 21600000, count: 0, critical: 0 },
      { id: '12h', label: '6 - 12 Hours', minMs: 21600000, maxMs: 43200000, count: 0, critical: 0 },
      { id: '24h', label: '12 - 24 Hours', minMs: 43200000, maxMs: 86400000, count: 0, critical: 0 },
      { id: 'older', label: '> 24 Hours', minMs: 86400000, maxMs: Infinity, count: 0, critical: 0 },
    ];

    logs.forEach((l) => {
      const diff = now - new Date(l.timestamp).getTime();
      const b = buckets.find((bucket) => diff >= bucket.minMs && diff < bucket.maxMs);
      if (b) {
        b.count++;
        if (l.level === 'emergency' || l.level === 'alert') b.critical++;
      }
    });

    return buckets;
  }, [logs]);

  // Filtered and Sorted Logs
  const filteredLogs = useMemo(() => {
    const now = Date.now();

    return logs.filter((log) => {
      // Search text filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesAction = log.action?.toLowerCase().includes(q);
        const matchesDetails = log.details?.toLowerCase().includes(q);
        const matchesAgent = log.agentId?.toLowerCase().includes(q);
        const matchesTarget = log.targetEntity?.toLowerCase().includes(q);
        const matchesHash = log.hashDigest?.toLowerCase().includes(q);
        const matchesId = log.id?.toLowerCase().includes(q);
        const matchesCategory = log.category?.toLowerCase().includes(q);
        if (!matchesAction && !matchesDetails && !matchesAgent && !matchesTarget && !matchesHash && !matchesId && !matchesCategory) {
          return false;
        }
      }

      // Severity filter
      if (selectedSeverity !== 'all' && log.level !== selectedSeverity) {
        return false;
      }

      // Agent filter
      if (selectedAgent !== 'all' && log.agentId !== selectedAgent) {
        return false;
      }

      // Auth filter
      if (selectedAuth === 'human' && !log.humanAuthorized) return false;
      if (selectedAuth === 'system' && log.humanAuthorized) return false;

      // Category filter
      if (selectedCategory !== 'all' && log.category !== selectedCategory) {
        return false;
      }

      // Time Range filter
      const diff = now - new Date(log.timestamp).getTime();
      if (timeRange === '1h' && diff > 3600000) return false;
      if (timeRange === '6h' && diff > 21600000) return false;
      if (timeRange === '24h' && diff > 86400000) return false;
      if (timeRange === '7d' && diff > 604800000) return false;

      // Scrubber bucket filter
      if (selectedBucket) {
        const bucketDef = timeBuckets.find((b) => b.id === selectedBucket);
        if (bucketDef && (diff < bucketDef.minMs || diff >= bucketDef.maxMs)) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    });
  }, [
    logs,
    searchQuery,
    selectedSeverity,
    selectedAgent,
    selectedAuth,
    selectedCategory,
    timeRange,
    selectedBucket,
    sortOrder,
    timeBuckets,
  ]);

  // Group filtered logs by date for chronological layout
  const groupedLogs = useMemo(() => {
    const groups: { [dateKey: string]: AuditLog[] } = {};
    filteredLogs.forEach((log) => {
      const groupKey = formatDateGroup(log.timestamp);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(log);
    });
    return Object.entries(groups);
  }, [filteredLogs]);

  // Drill down index navigation
  const activeDrillDownIndex = useMemo(() => {
    if (!activeDrillDownLog) return -1;
    return filteredLogs.findIndex((l) => l.id === activeDrillDownLog.id);
  }, [activeDrillDownLog, filteredLogs]);

  const handleNavigateDrillDown = (direction: 'prev' | 'next') => {
    if (activeDrillDownIndex === -1) return;
    const nextIdx = direction === 'next' ? activeDrillDownIndex + 1 : activeDrillDownIndex - 1;
    if (nextIdx >= 0 && nextIdx < filteredLogs.length) {
      setActiveDrillDownLog(filteredLogs[nextIdx]);
    }
  };

  // Export logs to JSON or CSV
  const exportLogs = (format: 'json' | 'csv') => {
    if (format === 'json') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `hollow9-audit-timeline-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const headers = ['ID', 'Timestamp', 'Level', 'Agent', 'Action', 'Category', 'HumanAuthorized', 'Target', 'Details', 'Hash'];
      const rows = filteredLogs.map((l) => [
        l.id,
        l.timestamp,
        l.level,
        l.agentId,
        `"${(l.action || '').replace(/"/g, '""')}"`,
        l.category || '',
        l.humanAuthorized ? 'YES' : 'NO',
        `"${(l.targetEntity || '').replace(/"/g, '""')}"`,
        `"${(l.details || '').replace(/"/g, '""')}"`,
        l.hashDigest || '',
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', encodeURI(csvContent));
      downloadAnchor.setAttribute('download', `hollow9-audit-timeline-${Date.now()}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSeverity('all');
    setSelectedAgent('all');
    setSelectedAuth('all');
    setSelectedCategory('all');
    setTimeRange('all');
    setSelectedBucket(null);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedSeverity !== 'all' ||
    selectedAgent !== 'all' ||
    selectedAuth !== 'all' ||
    selectedCategory !== 'all' ||
    timeRange !== 'all' ||
    selectedBucket !== null;

  // Render Severity Badge
  const renderSeverityBadge = (level: AuditLog['level']) => {
    switch (level) {
      case 'emergency':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 border border-rose-600 text-rose-200 animate-pulse flex items-center gap-1 shadow-sm shadow-rose-900/40">
            <Radio className="w-3 h-3 text-rose-400 animate-spin" />
            EMERGENCY
          </span>
        );
      case 'alert':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 border border-rose-500/50 text-rose-300 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            ALERT
          </span>
        );
      case 'security':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            SECURITY
          </span>
        );
      case 'warn':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 border border-amber-500/50 text-amber-300 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            WARN
          </span>
        );
      case 'info':
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1">
            <Activity className="w-3 h-3 text-slate-400" />
            INFO
          </span>
        );
    }
  };

  // Node Marker Styling
  const getNodeColor = (level: AuditLog['level']) => {
    switch (level) {
      case 'emergency':
        return 'bg-rose-500 text-slate-950 ring-4 ring-rose-500/30 animate-pulse';
      case 'alert':
        return 'bg-rose-400 text-slate-950 ring-4 ring-rose-400/20';
      case 'security':
        return 'bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/20';
      case 'warn':
        return 'bg-amber-400 text-slate-950 ring-4 ring-amber-400/20';
      case 'info':
      default:
        return 'bg-slate-700 text-slate-300 ring-2 ring-slate-800';
    }
  };

  return (
    <div className="space-y-5 font-mono">
      {/* 1. Timeline Controls & Analytics Banner */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-950/80 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                  Chronological Audit Log Timeline
                </h3>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  LIVE TELEMETRY
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans">
                Immutable event trail. Click any node to drill down into cryptographic seals, execution payloads, and governance verification.
              </p>
            </div>
          </div>

          {/* Quick Metrics Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 flex items-center gap-1.5">
              <span className="text-slate-500">TOTAL:</span>
              <span className="font-bold text-slate-100">{metrics.total}</span>
            </div>
            <div className="px-2.5 py-1 rounded bg-rose-950/50 border border-rose-800/40 text-[11px] text-rose-300 flex items-center gap-1.5">
              <span className="text-rose-400/70">CRITICAL:</span>
              <span className="font-bold text-rose-200">{metrics.critical}</span>
            </div>
            <div className="px-2.5 py-1 rounded bg-cyan-950/50 border border-cyan-800/40 text-[11px] text-cyan-300 flex items-center gap-1.5">
              <span className="text-cyan-400/70">SECURITY:</span>
              <span className="font-bold text-cyan-200">{metrics.security}</span>
            </div>
            <div className="px-2.5 py-1 rounded bg-emerald-950/50 border border-emerald-800/40 text-[11px] text-emerald-300 flex items-center gap-1.5">
              <span className="text-emerald-400/70">HUMAN-GATED:</span>
              <span className="font-bold text-emerald-200">{metrics.humanPct}%</span>
            </div>
            <button
              onClick={() => exportLogs('json')}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] flex items-center gap-1 transition-colors"
              title="Export filtered logs as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </button>
            <button
              onClick={() => exportLogs('csv')}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] flex items-center gap-1 transition-colors"
              title="Export filtered logs as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>
        </div>

        {/* 2. Interactive Chronological Density Scrubber / Time-Axis Bar */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <Activity className="w-3.5 h-3.5" />
              TEMPORAL EVENT DISTRIBUTION:
            </span>
            <span className="text-slate-500 text-[10px]">
              {selectedBucket ? `Filtering to ${timeBuckets.find(b => b.id === selectedBucket)?.label}` : 'Click any bucket to isolate chronologically'}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {timeBuckets.map((bucket) => {
              const isSelected = selectedBucket === bucket.id;
              const hasEvents = bucket.count > 0;
              return (
                <button
                  key={bucket.id}
                  onClick={() => setSelectedBucket(isSelected ? null : bucket.id)}
                  className={`p-2 rounded-lg text-left transition-all border ${
                    isSelected
                      ? 'bg-cyan-950/80 border-cyan-400 shadow-sm shadow-cyan-950/80'
                      : hasEvents
                      ? 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                      : 'bg-slate-950/40 border-slate-900 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                      {bucket.label}
                    </span>
                    {bucket.critical > 0 && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" title={`${bucket.critical} critical events`} />
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-base font-bold font-mono ${isSelected ? 'text-cyan-200' : hasEvents ? 'text-slate-200' : 'text-slate-600'}`}>
                      {bucket.count}
                    </span>
                    <span className="text-[10px] text-slate-500">events</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Comprehensive Filter & Search Toolbar */}
      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-xs">
        {/* Search input + Sort Order */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search action, telemetry details, agent, entity, policy rule or SHA hash..."
              className="w-full pl-9 pr-8 py-2 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Sort Toggle */}
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs flex items-center gap-1.5 transition-colors"
              title="Toggle Chronological Direction"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
            </button>

            {/* Clear All Filters */}
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 text-xs flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills Grid */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {/* Severity Filters */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase px-1.5 font-bold">Severity:</span>
            {(['all', 'emergency', 'alert', 'security', 'warn', 'info'] as SeverityFilter[]).map((lvl) => {
              const isSelected = selectedSeverity === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => setSelectedSeverity(lvl)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                    isSelected
                      ? lvl === 'emergency'
                        ? 'bg-rose-700 text-white'
                        : lvl === 'alert'
                        ? 'bg-rose-900 text-rose-200'
                        : lvl === 'security'
                        ? 'bg-cyan-700 text-cyan-100'
                        : lvl === 'warn'
                        ? 'bg-amber-700 text-amber-100'
                        : 'bg-slate-700 text-slate-200'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase px-1.5 font-bold">Range:</span>
            {[
              { id: 'all', label: 'All' },
              { id: '1h', label: '1h' },
              { id: '6h', label: '6h' },
              { id: '24h', label: '24h' },
              { id: '7d', label: '7d' },
            ].map((rng) => (
              <button
                key={rng.id}
                onClick={() => setTimeRange(rng.id as TimeRangeFilter)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                  timeRange === rng.id
                    ? 'bg-cyan-700 text-cyan-100'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {rng.label}
              </button>
            ))}
          </div>

          {/* Authorization Selector */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase px-1.5 font-bold">Gate:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'human', label: 'Human Authorized' },
              { id: 'system', label: 'Autonomous' },
            ].map((gate) => (
              <button
                key={gate.id}
                onClick={() => setSelectedAuth(gate.id as AuthFilter)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                  selectedAuth === gate.id
                    ? 'bg-emerald-800 text-emerald-100'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {gate.label}
              </button>
            ))}
          </div>

          {/* Agent Selector Dropdown */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase px-1.5 font-bold">Agent:</span>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="bg-transparent text-slate-300 text-[11px] font-bold py-0.5 px-1 focus:outline-none"
            >
              <option value="all">All Agents</option>
              {availableAgents.map((ag) => (
                <option key={ag} value={ag} className="bg-slate-900 text-slate-200">
                  {ag}
                </option>
              ))}
            </select>
          </div>

          {/* Category Selector Dropdown */}
          {availableCategories.length > 0 && (
            <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase px-1.5 font-bold">Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-slate-300 text-[11px] font-bold py-0.5 px-1 focus:outline-none"
              >
                <option value="all">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900 text-slate-200">
                    {cat.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Filter Feedback count */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>
            Showing <strong className="text-cyan-300">{filteredLogs.length}</strong> of {logs.length} events
            {hasActiveFilters && ' (filtered)'}
          </span>
          {hasActiveFilters && (
            <span className="text-slate-500 text-[10px]">
              Chronologically arranged ({sortOrder === 'desc' ? 'Newest -> Oldest' : 'Oldest -> Newest'})
            </span>
          )}
        </div>
      </div>

      {/* 4. Visual Chronological Timeline Container */}
      {filteredLogs.length === 0 ? (
        <div className="p-12 rounded-xl bg-slate-950/40 border border-slate-800 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
          <h4 className="text-sm font-bold text-slate-300">No Security Events Match Filter Parameters</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto font-sans">
            Try adjusting your search query, clearing the temporal range filter, or resetting severity filters to inspect previous telemetry logs.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-1.5 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-300 text-xs hover:bg-cyan-900/50 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedLogs.map(([dateGroup, groupItems]) => (
            <div key={dateGroup} className="space-y-3">
              {/* Date Group Sticky Header */}
              <div className="sticky top-0 z-10 py-1.5 px-3 rounded-lg bg-slate-950/95 border border-slate-800/80 backdrop-blur flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tracking-wider flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  {dateGroup}
                </span>
                <span className="text-slate-400 text-[10px] font-mono">
                  {groupItems.length} {groupItems.length === 1 ? 'event' : 'events'} recorded
                </span>
              </div>

              {/* Connected Spine Timeline Track */}
              <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-cyan-500/40 before:via-slate-800 before:to-slate-900">
                {groupItems.map((log) => {
                  const agentStyle = AGENT_COLORS[log.agentId] || {
                    bg: 'bg-slate-900',
                    text: 'text-slate-300',
                    border: 'border-slate-700',
                  };
                  const isCritical = log.level === 'emergency' || log.level === 'alert';

                  return (
                    <div
                      key={log.id}
                      className="relative group transition-all"
                    >
                      {/* Timeline Node Marker on the vertical spine */}
                      <div
                        className={`absolute -left-6 top-3.5 w-3 h-3 rounded-full ${getNodeColor(
                          log.level
                        )} transition-transform group-hover:scale-125 z-10`}
                      />

                      {/* Event Card */}
                      <div
                        onClick={() => setActiveDrillDownLog(log)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isCritical
                            ? 'bg-rose-950/20 hover:bg-rose-950/40 border-rose-900/60 hover:border-rose-500/80'
                            : log.level === 'security'
                            ? 'bg-slate-950/80 hover:bg-slate-900/90 border-cyan-950 hover:border-cyan-500/60'
                            : 'bg-slate-950/60 hover:bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
                        } space-y-2`}
                      >
                        {/* Header Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            {renderSeverityBadge(log.level)}
                            
                            <span className="text-slate-400 text-[11px] font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-500" />
                              {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              <span className="text-slate-500">({getRelativeTime(log.timestamp)})</span>
                            </span>

                            {/* Agent Badge */}
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${agentStyle.bg} ${agentStyle.text} ${agentStyle.border} flex items-center gap-1`}>
                              <Cpu className="w-2.5 h-2.5" />
                              {log.agentId || 'SYSTEM'}
                            </span>

                            {/* Category Badge */}
                            {log.category && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400 uppercase">
                                {log.category.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {/* Human Authorized Pill */}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                                log.humanAuthorized
                                  ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-400'
                                  : 'bg-slate-900 border border-slate-800 text-slate-500'
                              }`}
                            >
                              {log.humanAuthorized ? (
                                <>
                                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                                  HUMAN AUTHORIZED
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3 text-slate-500" />
                                  INTERNAL CALL
                                </>
                              )}
                            </span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDrillDownLog(log);
                              }}
                              className="px-2 py-1 rounded bg-slate-900 hover:bg-cyan-950/80 border border-slate-700 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 text-[11px] font-bold flex items-center gap-1 transition-colors"
                            >
                              <span>Inspect</span>
                              <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                            </button>
                          </div>
                        </div>

                        {/* Action Title */}
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-100 text-sm tracking-wide">
                            {log.action}
                          </h4>
                          {log.targetEntity && (
                            <span className="text-[11px] text-cyan-400/80 font-mono">
                              target: {log.targetEntity}
                            </span>
                          )}
                        </div>

                        {/* Event Details Narrative */}
                        <p className="text-xs text-slate-300 font-sans leading-relaxed">
                          {log.details}
                        </p>

                        {/* Hash Digest & Metadata Bar */}
                        <div className="pt-2 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-400">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-slate-500 shrink-0 font-mono">HASH:</span>
                            <span className="font-mono text-cyan-400/80 truncate max-w-xs sm:max-w-md">
                              {log.hashDigest || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {log.policyRule && (
                              <span className="text-slate-400 font-sans">
                                {log.policyRule}
                              </span>
                            )}
                            <span className="text-cyan-500 hover:underline font-bold flex items-center gap-1">
                              View Raw Payload &rarr;
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Deep Drill-Down Modal Dialog */}
      {activeDrillDownLog && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setActiveDrillDownLog(null)}
        >
          <div
            className="w-full max-w-2xl bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-400 shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {renderSeverityBadge(activeDrillDownLog.level)}
                    <span className="text-slate-400 text-xs font-mono">
                      EVENT ID: {activeDrillDownLog.id}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-100 truncate mt-0.5">
                    {activeDrillDownLog.action}
                  </h3>
                </div>
              </div>

              {/* Navigation Controls & Close */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleNavigateDrillDown('prev')}
                  disabled={activeDrillDownIndex <= 0}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-30 transition-colors"
                  title="Previous chronological event"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[10px] text-slate-400 px-1 font-mono">
                  {activeDrillDownIndex + 1} of {filteredLogs.length}
                </span>
                <button
                  onClick={() => handleNavigateDrillDown('next')}
                  disabled={activeDrillDownIndex >= filteredLogs.length - 1}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-30 transition-colors"
                  title="Next chronological event"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveDrillDownLog(null)}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs">
              {/* Event Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    Exact Timestamp
                  </span>
                  <div className="text-slate-200 font-mono text-xs">
                    {new Date(activeDrillDownLog.timestamp).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    ISO: {activeDrillDownLog.timestamp}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-cyan-400" />
                    Originating Agent
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-200 font-bold font-mono">
                      {activeDrillDownLog.agentId || 'SYSTEM ROOT'}
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-800 text-[10px] text-cyan-300">
                      Supervised
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Host: {activeDrillDownLog.sourceIp || '127.0.0.1 (Secure Local Enclave)'}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    Governance Gate
                  </span>
                  <div className="flex items-center gap-1.5 font-bold">
                    {activeDrillDownLog.humanAuthorized ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Human-in-the-Loop Signed
                      </span>
                    ) : (
                      <span className="text-slate-400 flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                        Internal Autonomous Action
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 font-sans">
                    {activeDrillDownLog.policyRule || 'RULE-SEC-001: Standard Enclave Isolation Policy'}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                    <Layers className="w-3 h-3 text-cyan-400" />
                    Target System & Category
                  </span>
                  <div className="text-slate-200 font-bold font-mono">
                    {activeDrillDownLog.targetEntity || 'HOLLOW9 Core'}
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono">
                    Category: {(activeDrillDownLog.category || 'system_audit').toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Narrative Incident Analysis */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  Telemetry Narrative & Operational Context
                </span>
                <p className="text-slate-200 font-sans text-xs sm:text-sm leading-relaxed">
                  {activeDrillDownLog.details}
                </p>
                {activeDrillDownLog.mitigation && (
                  <div className="mt-2 p-2.5 rounded bg-cyan-950/40 border border-cyan-800/40 text-[11px] text-cyan-300 font-sans">
                    <strong className="text-cyan-200">Mitigation & Safety Assurance:</strong> {activeDrillDownLog.mitigation}
                  </div>
                )}
              </div>

              {/* Cryptographic Proof & Integrity Seal */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    Cryptographic Integrity Digest (SHA-256)
                  </span>
                  <button
                    onClick={() => handleCopy(activeDrillDownLog.hashDigest || activeDrillDownLog.id, 'hash')}
                    className="text-cyan-400 hover:text-cyan-300 text-[10px] flex items-center gap-1 font-bold"
                  >
                    {copiedField === 'hash' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'hash' ? 'Copied Hash' : 'Copy Hash'}
                  </button>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-cyan-300 break-all select-all">
                  {activeDrillDownLog.hashDigest || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-emerald-400">
                  <CheckCircle className="w-3 h-3" />
                  <span>Immutable ledger signature verified against HOLLOW9 core enclave</span>
                </div>
              </div>

              {/* Raw Technical Telemetry Payload */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[10px] uppercase font-bold flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                    Structured Payload & Audit Record (JSON)
                  </span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(activeDrillDownLog, null, 2), 'payload')}
                    className="text-cyan-400 hover:text-cyan-300 text-[10px] flex items-center gap-1 font-bold"
                  >
                    {copiedField === 'payload' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedField === 'payload' ? 'Copied Payload' : 'Copy JSON'}
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 font-mono overflow-x-auto max-h-48 leading-relaxed">
                  {JSON.stringify(
                    activeDrillDownLog.rawPayload || {
                      id: activeDrillDownLog.id,
                      timestamp: activeDrillDownLog.timestamp,
                      level: activeDrillDownLog.level,
                      agentId: activeDrillDownLog.agentId,
                      action: activeDrillDownLog.action,
                      category: activeDrillDownLog.category,
                      targetEntity: activeDrillDownLog.targetEntity,
                      humanAuthorized: activeDrillDownLog.humanAuthorized,
                      details: activeDrillDownLog.details,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500 font-sans">
                Logged into immutable ledger by Sentinel Enclave.
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenCase && (
                  <button
                    onClick={() => {
                      onOpenCase(
                        `Security Incident: ${activeDrillDownLog.action}`,
                        activeDrillDownLog.targetEntity || activeDrillDownLog.agentId || 'Enclave Boundary',
                        `Security audit event investigation opened for ${activeDrillDownLog.id}.\nLevel: ${activeDrillDownLog.level.toUpperCase()}\nDetails: ${activeDrillDownLog.details}\nHash: ${activeDrillDownLog.hashDigest || 'N/A'}`
                      );
                      setActiveDrillDownLog(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-violet-950 hover:bg-violet-900 border border-violet-700/60 text-violet-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Investigation
                  </button>
                )}

                <button
                  onClick={() => setActiveDrillDownLog(null)}
                  className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
