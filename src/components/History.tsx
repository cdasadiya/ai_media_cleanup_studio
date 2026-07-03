import { useState } from 'react';
import { User, Job } from '../types';
import { db } from '../db';
import { 
  Search, Filter, Trash2, Download, AlertCircle, 
  CheckCircle2, RefreshCw, Clock, Image, Film, FileText 
} from 'lucide-react';

interface HistoryProps {
  user: User;
  jobs: Job[];
  onJobDeleted: () => void;
}

type FilterType = 'all' | 'image' | 'video' | 'completed' | 'failed' | 'processing';

export default function History({ user, jobs, onJobDeleted }: HistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedJobMetadata, setSelectedJobMetadata] = useState<Job | null>(null);

  const handleDelete = (id: string) => {
    db.deleteJob(id);
    onJobDeleted();
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear your job history library? This cannot be undone.")) {
      db.clearJobs(user.id);
      onJobDeleted();
    }
  };

  const handleRetryJob = (job: Job) => {
    db.updateJob(job.id, {
      status: 'pending',
      progress: 0,
      errorMessage: undefined
    });
    
    // Simulate background worker picker
    setTimeout(() => {
      db.updateJob(job.id, { status: 'processing', progress: 20 });
      onJobDeleted();
      
      setTimeout(() => {
        db.updateJob(job.id, { 
          status: 'completed', 
          progress: 100, 
          processedUrl: job.originalUrl,
          completedAt: new Date().toISOString()
        });
        onJobDeleted();
      }, 2000);
    }, 800);
    
    onJobDeleted();
  };

  // filter files
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;
    if (filterType === 'all') return true;
    if (filterType === 'image') return job.fileType === 'image';
    if (filterType === 'video') return job.fileType === 'video';
    if (filterType === 'completed') return job.status === 'completed';
    if (filterType === 'failed') return job.status === 'failed';
    if (filterType === 'processing') return job.status === 'processing' || job.status === 'pending';
    return true;
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6">
      {/* Main library table */}
      <div className="flex-1 glass-panel rounded-2xl p-5 border border-dark-800/80 shadow-xl flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between pb-5 border-b border-dark-800 gap-4 mb-4 shrink-0">
          <div className="flex items-center space-x-3 flex-1 min-w-[240px]">
            {/* Search */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search processed assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-dark-900 border border-dark-700 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-slate-200"
              />
            </div>

            {/* Filters select */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Filter className="w-3.5 h-3.5" />
              </span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as FilterType)}
                className="bg-dark-900 border border-dark-700 rounded-xl pl-8 pr-8 py-2 text-xs font-semibold focus:outline-none focus:border-brand-500 appearance-none cursor-pointer transition-all text-slate-300"
              >
                <option value="all">All Media</option>
                <option value="image">Images Only</option>
                <option value="video">Videos Only</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="processing">In Progress</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleClearAll}
            disabled={jobs.length === 0}
            className="bg-dark-900/60 border border-dark-800 hover:border-red-500/30 hover:bg-red-500/5 disabled:opacity-40 disabled:hover:border-dark-800 text-slate-400 hover:text-red-400 px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Library</span>
          </button>
        </div>

        {/* History Grid */}
        <div className="flex-1 overflow-y-auto max-h-[500px] lg:max-h-none">
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map((job) => {
                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJobMetadata(job)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between h-40 ${
                      selectedJobMetadata?.id === job.id
                        ? 'bg-brand-500/5 border-brand-500/40 shadow-lg shadow-brand-500/5'
                        : 'bg-dark-900/40 border-dark-800 hover:border-dark-700'
                    }`}
                  >
                    <div>
                      {/* Title & Icon Header */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center space-x-2.5 overflow-hidden">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                            job.fileType === 'image' 
                              ? 'bg-brand-500/10 border-brand-500/20 text-brand-400' 
                              : 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                          }`}>
                            {job.fileType === 'image' ? <Image className="w-4 h-4" /> : <Film className="w-4 h-4" />}
                          </div>
                          <div className="overflow-hidden">
                            <span className="block text-xs font-bold text-slate-200 truncate">{job.fileName}</span>
                            <span className="block text-[10px] text-slate-500 font-medium">
                              {formatBytes(job.fileSize)} • {new Date(job.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Status Label */}
                        <div>
                          {job.status === 'completed' && (
                            <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              <span>COMPLETED</span>
                            </span>
                          )}

                          {job.status === 'failed' && (
                            <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              <AlertCircle className="w-3 h-3 shrink-0" />
                              <span>FAILED</span>
                            </span>
                          )}

                          {job.status === 'processing' && (
                            <span className="inline-flex items-center gap-1 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              <RefreshCw className="w-3 h-3 animate-spin shrink-0" />
                              <span>CLEANING ({job.progress}%)</span>
                            </span>
                          )}

                          {job.status === 'pending' && (
                            <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>QUEUED</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Error Msg display if failed */}
                      {job.status === 'failed' && job.errorMessage && (
                        <p className="text-[10px] text-red-400/90 leading-relaxed truncate mt-1">
                          Error: {job.errorMessage}
                        </p>
                      )}
                    </div>

                    {/* Bottom action row */}
                    <div className="flex items-center justify-between border-t border-dark-800/60 pt-3 mt-3 shrink-0">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                        Job ID: {job.id}
                      </span>
                      
                      <div className="flex items-center space-x-2">
                        {job.status === 'completed' && job.processedUrl && (
                          <a
                            href={job.processedUrl}
                            download={`cleaned_${job.fileName}`}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-dark-900 hover:bg-dark-800 text-slate-300 hover:text-white p-1.5 rounded-lg border border-dark-700 transition-all flex items-center justify-center"
                            title="Download cleaned asset"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {job.status === 'failed' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRetryJob(job);
                            }}
                            className="bg-dark-900 hover:bg-dark-800 text-brand-400 p-1.5 rounded-lg border border-dark-700 transition-all flex items-center justify-center"
                            title="Retry processing job"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(job.id);
                          }}
                          className="bg-dark-900 hover:bg-red-500/10 hover:border-red-500/20 text-slate-500 hover:text-red-400 p-1.5 rounded-lg border border-dark-700 transition-all flex items-center justify-center"
                          title="Delete job entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center">
              <span className="text-slate-600 block text-xs mb-1">No completed or queue assets found.</span>
              <span className="text-[10px] text-slate-500">Run an image or video cleanup task to populate this library.</span>
            </div>
          )}
        </div>
      </div>

      {/* Right side: Detailed inspect metadata panel */}
      {selectedJobMetadata && (
        <div className="w-full lg:w-80 shrink-0 glass-panel rounded-2xl p-5 border border-dark-800/80 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-dark-800 mb-4">
              <span className="text-xs font-bold text-slate-200">Asset Parameters</span>
              <button 
                onClick={() => setSelectedJobMetadata(null)}
                className="text-[10px] text-slate-500 hover:text-slate-300"
              >
                Close
              </button>
            </div>

            {/* Thumbnail preview */}
            <div className="aspect-video bg-dark-950 rounded-lg overflow-hidden border border-dark-800 mb-5 relative flex items-center justify-center">
              {selectedJobMetadata.fileType === 'image' ? (
                <img 
                  src={selectedJobMetadata.processedUrl || selectedJobMetadata.originalUrl} 
                  alt="Thumbnail" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <video 
                  src={selectedJobMetadata.originalUrl} 
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                />
              )}

              {/* Tag type */}
              <span className="absolute top-2 left-2 bg-dark-900/90 border border-dark-700 text-[8px] font-bold text-brand-400 px-2 py-0.5 rounded uppercase tracking-wider">
                {selectedJobMetadata.fileType}
              </span>
            </div>

            {/* Metadata spec */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-dark-800/40">
                <span className="text-slate-500 font-semibold">File Name:</span>
                <span className="text-slate-300 font-bold truncate max-w-[160px]" title={selectedJobMetadata.fileName}>
                  {selectedJobMetadata.fileName}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-dark-800/40">
                <span className="text-slate-500 font-semibold">Status:</span>
                <span className={`font-bold capitalize ${
                  selectedJobMetadata.status === 'completed' ? 'text-emerald-400' :
                  selectedJobMetadata.status === 'failed' ? 'text-red-400' : 'text-brand-400'
                }`}>
                  {selectedJobMetadata.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-dark-800/40">
                <span className="text-slate-500 font-semibold">File Size:</span>
                <span className="text-slate-300 font-medium">{formatBytes(selectedJobMetadata.fileSize)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-dark-800/40">
                <span className="text-slate-500 font-semibold">Uploaded on:</span>
                <span className="text-slate-300 font-medium">
                  {new Date(selectedJobMetadata.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {selectedJobMetadata.watermarkCount !== undefined && (
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-dark-800/40">
                  <span className="text-slate-500 font-semibold">Watermarks Removed:</span>
                  <span className="text-slate-300 font-bold">{selectedJobMetadata.watermarkCount} regions</span>
                </div>
              )}

              {/* Preserved camera metadata block */}
              {selectedJobMetadata.metadata && (
                <div className="mt-4 bg-dark-950/60 border border-dark-800 p-3 rounded-xl">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Preserved File Metadata</span>
                  </span>
                  
                  <div className="space-y-1.5 text-[10px]">
                    {selectedJobMetadata.metadata.width && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dimensions:</span>
                        <span className="text-slate-400 font-mono">{selectedJobMetadata.metadata.width} x {selectedJobMetadata.metadata.height} px</span>
                      </div>
                    )}
                    {selectedJobMetadata.metadata.duration && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Duration:</span>
                        <span className="text-slate-400 font-mono">{selectedJobMetadata.metadata.duration} seconds</span>
                      </div>
                    )}
                    {selectedJobMetadata.metadata.fps && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Framerate:</span>
                        <span className="text-slate-400 font-mono">{selectedJobMetadata.metadata.fps} fps</span>
                      </div>
                    )}
                    {selectedJobMetadata.metadata.codec && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Video Codec:</span>
                        <span className="text-slate-400 font-mono uppercase">{selectedJobMetadata.metadata.codec} / AAC Audio</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-dark-800 pt-4 flex gap-2">
            {selectedJobMetadata.status === 'completed' && selectedJobMetadata.processedUrl && (
              <a
                href={selectedJobMetadata.processedUrl}
                download={`cleaned_${selectedJobMetadata.fileName}`}
                className="flex-1 bg-brand-500 hover:bg-brand-600 text-white text-center text-xs font-semibold py-2 rounded-xl transition-all shadow shadow-brand-500/10 flex items-center justify-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Result</span>
              </a>
            )}
            
            <button
              onClick={() => handleDelete(selectedJobMetadata.id)}
              className="bg-dark-900 border border-dark-800 hover:border-red-500/20 hover:text-red-400 text-slate-500 p-2 rounded-xl transition-all"
              title="Delete Entry"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
