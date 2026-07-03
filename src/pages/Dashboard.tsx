import { useState, useEffect } from 'react';
import { User, Job } from '../types';
import { db } from '../db';
import { 
  Sparkles, Image as ImageIcon, Video, History as HistoryIcon, 
  Code, ShieldAlert, LogOut, Home, UserCheck, HardDrive, Cpu 
} from 'lucide-react';
import ImageCleanup from '../components/ImageCleanup';
import VideoCleanup from '../components/VideoCleanup';
import History from '../components/History';
import ApiDocs from '../components/ApiDocs';
import AdminPanel from '../components/AdminPanel';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  onNavigateHome: () => void;
}

type Tab = 'image' | 'video' | 'history' | 'api' | 'admin';

export default function Dashboard({ user, onLogout, onNavigateHome }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalStorage, setTotalStorage] = useState(0);

  const fetchJobs = () => {
    const fetched = db.getJobs(user.id);
    setJobs(fetched);
    // calculate total storage of finished/uploaded files
    const size = fetched.reduce((sum, j) => sum + j.fileSize, 0);
    setTotalStorage(size);
  };

  useEffect(() => {
    fetchJobs();
    
    // Set interval to poll/mimic real-time updates for processing files
    const interval = setInterval(() => {
      fetchJobs();
    }, 3000);

    return () => clearInterval(interval);
  }, [user.id]);

  // format bytes helper
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStorageLimit = () => {
    if (user.role === 'admin') return 100 * 1024 * 1024 * 1024; // 100GB
    if (user.role === 'publisher') return 50 * 1024 * 1024 * 1024; // 50GB
    return 10 * 1024 * 1024 * 1024; // 10GB for creators/guests
  };

  const storagePercentage = Math.min(100, (totalStorage / getStorageLimit()) * 100);

  const sidebarItems = [
    { id: 'image', name: 'Image Cleanup', icon: ImageIcon },
    { id: 'video', name: 'Video Cleanup', icon: Video },
    { id: 'history', name: 'Job Library', icon: HistoryIcon },
    { id: 'api', name: 'Developer API', icon: Code },
  ];

  if (user.role === 'admin') {
    sidebarItems.push({ id: 'admin', name: 'Admin Console', icon: ShieldAlert });
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-dark-950 overflow-hidden h-[100vh]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-dark-900 border-b md:border-b-0 md:border-r border-dark-800 flex flex-col justify-between shrink-0">
        <div className="p-5 flex flex-col h-full justify-between">
          <div>
            {/* Logo */}
            <div 
              onClick={onNavigateHome}
              className="flex items-center space-x-3 cursor-pointer mb-8"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-extrabold text-sm tracking-tight text-white">
                Cleanup <span className="text-brand-500">Studio</span>
              </span>
            </div>

            {/* Nav Menu */}
            <nav className="space-y-1.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-${item.id}`}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                      isActive 
                        ? 'bg-brand-500 text-white shadow-md shadow-brand-500/15' 
                        : 'text-slate-400 hover:bg-dark-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Details */}
          <div className="mt-8 space-y-6">
            {/* Storage indicator */}
            <div className="bg-dark-800/60 rounded-xl p-3.5 border border-dark-700/50">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-2 text-slate-400">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-slate-500" />
                  <span>Cloud Storage</span>
                </div>
                <span>{storagePercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-dark-700 h-1.5 rounded-full overflow-hidden mb-1.5">
                <div 
                  className="bg-brand-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${storagePercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                <span>{formatBytes(totalStorage)}</span>
                <span>{formatBytes(getStorageLimit())} limit</span>
              </div>
            </div>

            {/* Profile info */}
            <div className="flex items-center justify-between border-t border-dark-800 pt-4">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-brand-400 border border-dark-700 select-none">
                  {user.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <span className="block text-xs font-bold text-slate-200 truncate">{user.name}</span>
                  <span className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <UserCheck className="w-3 h-3 text-slate-600" />
                    <span>{user.role}</span>
                  </span>
                </div>
              </div>
              
              <button 
                onClick={onLogout}
                className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-dark-800 transition-all"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col overflow-y-auto h-full relative">
        <header className="sticky top-0 z-30 bg-dark-950/80 backdrop-blur-md border-b border-dark-800/50 py-3.5 px-6 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white capitalize">
              {activeTab === 'image' && 'Image Cleanup'}
              {activeTab === 'video' && 'Video Cleanup'}
              {activeTab === 'history' && 'Job Library'}
              {activeTab === 'api' && 'Developer API & Integration'}
              {activeTab === 'admin' && 'Admin Console'}
            </h2>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
              {activeTab === 'image' && 'Lossless image watermark and branding eraser'}
              {activeTab === 'video' && 'Frame-by-frame spatial-temporal overlay fill'}
              {activeTab === 'history' && 'Track processing status, download cleaned files, and logs'}
              {activeTab === 'api' && 'Generate security credentials and review OpenAPI parameters'}
              {activeTab === 'admin' && 'Inspect server loads, user activities, and adjust AI models'}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Status Indicator */}
            <div className="flex items-center space-x-2 bg-dark-900 border border-dark-800 px-3 py-1.5 rounded-lg text-xs font-semibold">
              <Cpu className="w-3.5 h-3.5 text-brand-400" />
              <span className="text-[10px] text-slate-400">Node Status:</span>
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-emerald-400 uppercase tracking-wide">Ready</span>
              </span>
            </div>
            
            <button 
              onClick={onNavigateHome}
              className="bg-dark-900 border border-dark-800 hover:border-dark-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Landing Page</span>
            </button>
          </div>
        </header>

        {/* Content routing */}
        <div className="p-6 flex-1 flex flex-col">
          {activeTab === 'image' && (
            <ImageCleanup user={user} onJobTriggered={fetchJobs} />
          )}

          {activeTab === 'video' && (
            <VideoCleanup user={user} onJobTriggered={fetchJobs} />
          )}

          {activeTab === 'history' && (
            <History user={user} jobs={jobs} onJobDeleted={fetchJobs} />
          )}

          {activeTab === 'api' && (
            <ApiDocs user={user} />
          )}

          {activeTab === 'admin' && user.role === 'admin' && (
            <AdminPanel user={user} />
          )}
        </div>
      </main>
    </div>
  );
}
