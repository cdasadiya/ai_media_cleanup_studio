import { useState, useEffect } from 'react';
import { db } from '../db';
import { User, AiProviderConfig, AuditLog } from '../types';
import { 
  Server, Cpu, Database, Activity, ToggleLeft, ToggleRight, 
  Sliders, ShieldCheck, ListCollapse, Search, HelpCircle, RefreshCw, Clock 
} from 'lucide-react';

interface AdminPanelProps {
  user: User;
}

type AdminTab = 'monitor' | 'providers' | 'audit';

export default function AdminPanel({ user: _user }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('monitor');
  const [aiConfigs, setAiConfigs] = useState<AiProviderConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditSearch, setAuditSearch] = useState('');
  
  // Simulated System Load
  const [systemLoad, setSystemLoad] = useState({
    cpu: 34,
    vram: 68,
    activeTasks: 2,
    latency: 2.1
  });

  const loadData = () => {
    setAiConfigs(db.getAiConfigs());
    setAuditLogs(db.getAuditLogs());
  };

  useEffect(() => {
    loadData();
    
    // Simulate real-time stats fluctuations
    const interval = setInterval(() => {
      setSystemLoad(prev => {
        const deltaCpu = Math.floor(Math.random() * 11) - 5; // -5 to +5
        const deltaVram = Math.floor(Math.random() * 9) - 4; // -4 to +4
        return {
          cpu: Math.max(10, Math.min(95, prev.cpu + deltaCpu)),
          vram: Math.max(20, Math.min(98, prev.vram + deltaVram)),
          activeTasks: Math.max(0, Math.min(8, prev.activeTasks + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
          latency: parseFloat(Math.max(0.5, Math.min(8.0, prev.latency + (Math.random() * 0.4 - 0.2))).toFixed(1))
        };
      });
      setAuditLogs(db.getAuditLogs());
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleProvider = (providerName: string, enabled: boolean) => {
    db.updateAiConfig(providerName, { enabled });
    loadData();
  };

  const handleParamChange = (providerName: string, param: keyof AiProviderConfig, value: any) => {
    db.updateAiConfig(providerName, { [param]: value });
    loadData();
  };

  // Filter logs
  const filteredLogs = auditLogs.filter(log => {
    const term = auditSearch.toLowerCase();
    return (
      log.action.toLowerCase().includes(term) ||
      (log.userEmail && log.userEmail.toLowerCase().includes(term)) ||
      log.details.toLowerCase().includes(term) ||
      log.ip.includes(term)
    );
  });

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Sub tabs header */}
      <div className="flex border-b border-dark-800 shrink-0">
        <button
          onClick={() => setActiveTab('monitor')}
          className={`px-5 py-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === 'monitor'
              ? 'border-brand-500 text-white bg-brand-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5" />
            <span>Infrastructure Health</span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab('providers')}
          className={`px-5 py-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === 'providers'
              ? 'border-brand-500 text-white bg-brand-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>AI Provider Engines</span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-5 py-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === 'audit'
              ? 'border-brand-500 text-white bg-brand-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <ListCollapse className="w-3.5 h-3.5" />
            <span>Compliance Audit Log</span>
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 flex flex-col">
        {/* TAB 1: System Monitor */}
        {activeTab === 'monitor' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-5 rounded-2xl border border-dark-800">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span>Server CPU Node</span>
                  <Cpu className="w-4 h-4 text-brand-400" />
                </span>
                <span className="block text-2xl font-extrabold text-white mb-2">{systemLoad.cpu}%</span>
                <div className="w-full bg-dark-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      systemLoad.cpu > 80 ? 'bg-red-500' : systemLoad.cpu > 60 ? 'bg-amber-500' : 'bg-brand-500'
                    }`}
                    style={{ width: `${systemLoad.cpu}%` }}
                  />
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-800">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span>GPU VRAM Allocation</span>
                  <Activity className="w-4 h-4 text-purple-400" />
                </span>
                <span className="block text-2xl font-extrabold text-white mb-2">{systemLoad.vram}%</span>
                <div className="w-full bg-dark-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      systemLoad.vram > 85 ? 'bg-red-500' : systemLoad.vram > 70 ? 'bg-amber-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${systemLoad.vram}%` }}
                  />
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-800">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span>Active Queue Workers</span>
                  <RefreshCw className="w-4 h-4 text-emerald-400" />
                </span>
                <span className="block text-2xl font-extrabold text-white mb-2">{systemLoad.activeTasks} threads</span>
                <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  Out of 8 max concurrency
                </span>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-dark-800">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span>Queue Latency SLA</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </span>
                <span className="block text-2xl font-extrabold text-white mb-2">{systemLoad.latency}s delay</span>
                <span className="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Within SLA Limits</span>
                </span>
              </div>
            </div>

            {/* Docker node / edge worker details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-panel p-5 rounded-2xl border border-dark-800 lg:col-span-2">
                <h4 className="text-xs font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <Database className="w-4 h-4 text-slate-400" />
                  <span>Stateless Cloud Worker Nodes</span>
                </h4>
                
                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-dark-900/60 border border-dark-800">
                    <div className="flex items-center space-x-2.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <div>
                        <span className="block font-bold text-slate-200">edge-worker-eu-west-1</span>
                        <span className="block text-[10px] text-slate-500">IP: 18.204.1.4 • Docker v24.0.7</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-dark-950 px-2.5 py-1 rounded border border-dark-800">
                      0.4s ping latency
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-dark-900/60 border border-dark-800">
                    <div className="flex items-center space-x-2.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <div>
                        <span className="block font-bold text-slate-200">edge-worker-us-east-2</span>
                        <span className="block text-[10px] text-slate-500">IP: 52.42.112.5 • Docker v24.0.7</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-dark-950 px-2.5 py-1 rounded border border-dark-800">
                      1.1s ping latency
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-dark-900/60 border border-dark-800 opacity-60">
                    <div className="flex items-center space-x-2.5">
                      <span className="w-2.5 h-2.5 bg-slate-600 rounded-full" />
                      <div>
                        <span className="block font-bold text-slate-400">edge-worker-backup-hot</span>
                        <span className="block text-[10px] text-slate-600">IP: 104.20.15.2 • Standby Node</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-dark-950 px-2.5 py-1 rounded border border-dark-800">
                      OFFLINE
                    </span>
                  </div>
                </div>
              </div>

              {/* Legal usage check info */}
              <div className="glass-panel p-5 rounded-2xl border border-dark-800 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 mb-3 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-slate-400" />
                    <span>Malware & Abuse Hooks</span>
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">
                    Edge node upload checks run MD5 hashes against Trojan databases and scan for executable injections before passing assets to the OpenCV/LaMa workers.
                  </p>
                  <hr className="border-dark-800 my-4" />
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Virus Database:</span>
                    <span className="text-slate-300 font-bold uppercase">ClamAV v1.2 (Active)</span>
                  </div>
                </div>
                
                <div className="mt-4 bg-dark-950/60 p-2.5 rounded-xl border border-dark-800 flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-semibold">Consent Prompts:</span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    ENFORCED
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI Provider Settings */}
        {activeTab === 'providers' && (
          <div className="space-y-4">
            {aiConfigs.map((config) => {
              return (
                <div 
                  key={config.provider}
                  className="glass-panel p-5 rounded-2xl border border-dark-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition-all hover:border-dark-700"
                >
                  <div className="flex items-center space-x-3.5">
                    <button
                      onClick={() => handleToggleProvider(config.provider, !config.enabled)}
                      className="text-slate-400 hover:text-white transition-all shrink-0"
                    >
                      {config.enabled ? (
                        <ToggleRight className="w-10 h-10 text-brand-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-600" />
                      )}
                    </button>
                    <div>
                      <span className="block text-sm font-bold text-slate-200">{config.name}</span>
                      <span className="block text-[10px] text-slate-500 font-medium">
                        Provider ID: <span className="font-mono text-slate-400">{config.provider}</span> • Variant: {config.modelVariant}
                      </span>
                    </div>
                  </div>

                  {config.enabled && (
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      {/* Model variant select */}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Model Variant</span>
                        <input
                          type="text"
                          value={config.modelVariant}
                          onChange={(e) => handleParamChange(config.provider, 'modelVariant', e.target.value)}
                          className="bg-dark-900 border border-dark-700 rounded-lg px-2.5 py-1 text-xs text-slate-300 font-bold focus:outline-none focus:border-brand-500"
                        />
                      </div>

                      {/* Threshold slider */}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Confidence Limit</span>
                        <div className="flex items-center space-x-2">
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={config.threshold * 100}
                            onChange={(e) => handleParamChange(config.provider, 'threshold', parseFloat(e.target.value) / 100)}
                            className="w-20 accent-brand-500 h-1 bg-dark-900 rounded"
                          />
                          <span className="font-mono text-slate-400 font-bold">{(config.threshold * 100).toFixed(0)}%</span>
                        </div>
                      </div>

                      {/* Concurrency Limit */}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Max Workers</span>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={config.concurrencyLimit}
                          onChange={(e) => handleParamChange(config.provider, 'concurrencyLimit', parseInt(e.target.value))}
                          className="bg-dark-900 border border-dark-700 rounded-lg px-2.5 py-1 text-xs text-slate-300 font-bold w-16 focus:outline-none focus:border-brand-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: Audit Compliance Log */}
        {activeTab === 'audit' && (
          <div className="glass-panel rounded-2xl border border-dark-800 flex-1 flex flex-col overflow-hidden max-h-[450px]">
            {/* Log Toolbar */}
            <div className="p-4 border-b border-dark-800 flex items-center justify-between gap-4 shrink-0 bg-dark-900/20">
              <div className="relative max-w-xs w-full">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Filter logs by action, IP, email..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl pl-9 pr-4 py-1.5 text-xs font-semibold placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-slate-200"
                />
              </div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Showing {filteredLogs.length} events
              </span>
            </div>

            {/* Logs Table */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-dark-800 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-dark-900/10">
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Action</th>
                    <th className="p-4">Authorized User</th>
                    <th className="p-4">Log Details</th>
                    <th className="p-4 text-right">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800/40 text-xs font-medium text-slate-300">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-dark-900/30">
                      <td className="p-4 text-slate-500 font-mono text-[10px]">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          log.action.includes('LOGIN') ? 'bg-brand-500/10 border-brand-500/20 text-brand-400' :
                          log.action.includes('COMPLETED') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                          log.action.includes('FAILED') ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                          'bg-dark-800 border-dark-700 text-slate-400'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 text-slate-200">{log.userEmail || 'system'}</td>
                      <td className="p-4 text-slate-400 max-w-xs truncate" title={log.details}>
                        {log.details}
                      </td>
                      <td className="p-4 text-right text-slate-500 font-mono text-[10px]">{log.ip}</td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 text-xs">
                        No matching audit events found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
