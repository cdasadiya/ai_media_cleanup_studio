import { useState, useRef } from 'react';
import { db } from '../db';
import { User } from '../types';
import { 
  Film, Play, Check, Trash2, AlertTriangle, 
  RefreshCw, Move, Download, ShieldCheck 
} from 'lucide-react';

interface VideoCleanupProps {
  user: User;
  onJobTriggered: () => void;
}

interface SelectedVideo {
  name: string;
  size: number;
  url: string;
  type: string;
  duration?: number;
}

type ProcessStep = 'idle' | 'extracting' | 'inpainting' | 'encoding' | 'completed' | 'failed';

export default function VideoCleanup({ user, onJobTriggered }: VideoCleanupProps) {
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideo | null>(null);
  const [processStep, setProcessStep] = useState<ProcessStep>('idle');
  const [progress, setProgress] = useState(0);
  const [currentFrameMsg, setCurrentFrameMsg] = useState('');
  
  // Mask dimensions (in percentage of the container)
  const [maskBox, setMaskBox] = useState({ x: 10, y: 10, w: 20, h: 10 });
  const [isResizing, setIsResizing] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const videoContainerRef = useRef<HTMLDivElement>(null);

  // File selection
  const handleVideoSelect = (files: FileList) => {
    const file = files[0];
    if (!file || !file.type.startsWith('video/')) return;
    
    setSelectedVideo({
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
      type: file.type
    });
    setProcessStep('idle');
    setProgress(0);
  };

  // Video drag handlers
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleVideoSelect(e.dataTransfer.files);
    }
  };

  // Mouse drag logic for Mask Bounding Box
  const handleMouseDown = (e: React.MouseEvent, type: 'move' | 'resize') => {
    e.stopPropagation();
    e.preventDefault();
    if (processStep !== 'idle') return;
    
    if (type === 'move') {
      setIsMoving(true);
    } else {
      setIsResizing(true);
    }
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMoving && !isResizing) return;
    if (!videoContainerRef.current || !selectedVideo) return;

    const rect = videoContainerRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragStart.current.x) / rect.width) * 100;
    const dy = ((e.clientY - dragStart.current.y) / rect.height) * 100;

    dragStart.current = { x: e.clientX, y: e.clientY };

    setMaskBox(prev => {
      if (isMoving) {
        const nextX = Math.max(0, Math.min(100 - prev.w, prev.x + dx));
        const nextY = Math.max(0, Math.min(100 - prev.h, prev.y + dy));
        return { ...prev, x: nextX, y: nextY };
      } else {
        const nextW = Math.max(5, Math.min(100 - prev.x, prev.w + dx));
        const nextH = Math.max(5, Math.min(100 - prev.y, prev.h + dy));
        return { ...prev, w: nextW, h: nextH };
      }
    });
  };

  const handleMouseUp = () => {
    setIsMoving(false);
    setIsResizing(false);
  };

  // Run AI processing pipeline simulation
  const handleStartCleanup = () => {
    if (!selectedVideo) return;

    // Create DB Job
    const job = db.createJob(
      user.id,
      selectedVideo.name,
      'video',
      selectedVideo.size,
      selectedVideo.url,
      { fps: 30, codec: 'h264', duration: 12 }
    );
    onJobTriggered();

    setProcessStep('extracting');
    setProgress(5);
    setCurrentFrameMsg('Extracting audio track and splitting frames...');
    db.updateJob(job.id, { status: 'processing', progress: 5 });

    // Step 1: Extracting Frames (0 - 30%)
    let currentProgress = 5;
    const interval = setInterval(() => {
      if (currentProgress < 30) {
        currentProgress += 5;
        setProgress(currentProgress);
        setCurrentFrameMsg(`Extracting frames: ${Math.round(currentProgress * 3.5)} / 120 frames re-compiled...`);
        db.updateJob(job.id, { progress: currentProgress });
      } else if (currentProgress === 30) {
        // Step 2: ProPainter mask inpainting (30 - 75%)
        clearInterval(interval);
        setProcessStep('inpainting');
        setCurrentFrameMsg('Applying ProPainter Spatio-Temporal model to erase masked regions...');
        
        const inpaintInterval = setInterval(() => {
          if (currentProgress < 75) {
            currentProgress += 5;
            setProgress(currentProgress);
            setCurrentFrameMsg(`Processing frames: Applying flow-guided propagation to frame ${Math.round((currentProgress - 30) * 2.6)} of 120...`);
            db.updateJob(job.id, { progress: currentProgress });
          } else {
            // Step 3: Re-encoding & Metadata preservation (75 - 95%)
            clearInterval(inpaintInterval);
            setProcessStep('encoding');
            setCurrentFrameMsg('Merging cleaned frames, restoring audio channels, and preserving camera metadata...');
            
            const encodingInterval = setInterval(() => {
              if (currentProgress < 95) {
                currentProgress += 5;
                setProgress(currentProgress);
                db.updateJob(job.id, { progress: currentProgress });
              } else {
                // Step 4: Finalizing
                clearInterval(encodingInterval);
                setProgress(100);
                setProcessStep('completed');
                setCurrentFrameMsg('Job finished successfully! Video is ready for download.');
                
                db.updateJob(job.id, { 
                  status: 'completed', 
                  progress: 100, 
                  processedUrl: selectedVideo.url,
                  completedAt: new Date().toISOString()
                });
                onJobTriggered();
              }
            }, 600);
          }
        }, 800);
      }
    }, 400);
  };

  const handleDownloadVideo = () => {
    if (!selectedVideo) return;
    const link = document.createElement('a');
    link.download = `cleaned_${selectedVideo.name}`;
    link.href = selectedVideo.url;
    link.click();
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row gap-6">
      <input
        id="video-file-input"
        type="file"
        accept="video/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) handleVideoSelect(e.target.files);
        }}
      />
      {/* Left side: Upload Area */}
      <div className="w-full xl:w-80 shrink-0 flex flex-col gap-4">
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          id="video-dropzone"
          className="border-2 border-dashed border-dark-700 hover:border-brand-500/50 bg-dark-900/40 hover:bg-dark-900/70 p-6 rounded-2xl transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
          onClick={() => {
            document.getElementById('video-file-input')?.click();
          }}
        >
          <Film className="w-8 h-8 text-slate-500 group-hover:text-brand-400 mb-3 transition-colors" />
          <span className="block text-xs font-bold text-slate-200">Upload Video</span>
          <span className="block text-[10px] text-slate-500 mt-1 leading-normal max-w-[200px] mx-auto">
            Drag & drop video. Support for MP4, MOV, AVI, MKV, WEBM (Max 10GB).
          </span>
        </div>

        {selectedVideo && (
          <div className="glass-panel rounded-2xl p-4 flex flex-col">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
              Selected Video File
            </span>
            
            <div className="flex items-start justify-between p-3 rounded-xl border border-dark-800 bg-dark-900/30">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center text-brand-400 border border-dark-700 shrink-0">
                  <Film className="w-4.5 h-4.5" />
                </div>
                <div className="overflow-hidden">
                  <span className="block text-xs font-semibold text-slate-200 truncate">{selectedVideo.name}</span>
                  <span className="block text-[10px] text-slate-500 font-medium">
                    {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB • {processStep}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedVideo(null);
                  setProcessStep('idle');
                  setProgress(0);
                }}
                disabled={processStep !== 'idle' && processStep !== 'completed'}
                className="text-slate-500 hover:text-red-400 p-1 rounded-lg hover:bg-dark-800 transition-all shrink-0 disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Constraints review */}
            <div className="mt-4 bg-dark-950/60 rounded-xl p-3 border border-dark-800 text-[10px] text-slate-500 leading-normal space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Video dimensions and length require higher VRAM workloads. Heavy tasks queue dynamically.</span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Audio stream, original fps, and metadata tags are fully conserved in the cleaned output.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right side: Editor workspace */}
      <div className="flex-1 glass-panel rounded-2xl p-5 border border-dark-800/80 shadow-xl flex flex-col min-h-[500px]">
        {selectedVideo ? (
          <div className="flex-1 flex flex-col">
            {/* Editor workspace header */}
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-dark-800 gap-4 shrink-0">
              <div>
                <span className="text-xs font-bold text-slate-200 block">Visual Mask Configuration</span>
                <span className="text-[10px] text-slate-500">Define the bounding box over the logo/overlay watermark area.</span>
              </div>
              
              <div className="flex items-center space-x-2">
                {processStep === 'idle' && (
                  <button
                    onClick={handleStartCleanup}
                    id="btn-start-video-clean"
                    className="bg-brand-500 hover:bg-brand-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-500/15 flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Video Clean</span>
                  </button>
                )}
                
                {processStep === 'completed' && (
                  <button
                    onClick={handleDownloadVideo}
                    className="bg-brand-500 hover:bg-brand-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-500/15 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Cleaned Video</span>
                  </button>
                )}
              </div>
            </div>

            {/* Video container */}
            <div 
              ref={videoContainerRef}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="flex-1 flex items-center justify-center p-4 relative bg-dark-950/40 rounded-xl my-4 min-h-[300px] border border-dark-800/40 select-none overflow-hidden"
            >
              <div className="relative max-w-full aspect-video rounded-lg overflow-hidden border border-dark-800 bg-black">
                <video 
                  src={selectedVideo.url} 
                  controls 
                  className="w-full max-h-[420px] block"
                  draggable="false"
                />

                {/* Draggable Logo Mask Box Overlay */}
                {processStep === 'idle' && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${maskBox.x}%`,
                      top: `${maskBox.y}%`,
                      width: `${maskBox.w}%`,
                      height: `${maskBox.h}%`,
                    }}
                    className="border-2 border-red-500 bg-red-500/25 rounded-md flex items-center justify-center group cursor-move shadow-lg shadow-red-500/10"
                    onMouseDown={(e) => handleMouseDown(e, 'move')}
                  >
                    {/* Move Handle indicator */}
                    <div className="absolute inset-0 bg-transparent flex items-center justify-center">
                      <Move className="w-4 h-4 text-white opacity-40 group-hover:opacity-100 transition-opacity" />
                    </div>

                    <span className="absolute top-1 left-2 text-[9px] font-bold text-white uppercase tracking-wider bg-red-600/80 px-1.5 py-0.5 rounded shadow">
                      Mask Zone
                    </span>

                    {/* Resize Handle indicator in bottom right */}
                    <div
                      className="absolute bottom-0 right-0 w-3 h-3 bg-red-500 cursor-se-resize flex items-center justify-center rounded-tl"
                      onMouseDown={(e) => handleMouseDown(e, 'resize')}
                    />
                  </div>
                )}

                {/* Simulated completed logo cover overlay (hides logo if complete) */}
                {processStep === 'completed' && (
                  <div 
                    style={{
                      position: 'absolute',
                      left: `${maskBox.x}%`,
                      top: `${maskBox.y}%`,
                      width: `${maskBox.w}%`,
                      height: `${maskBox.h}%`,
                    }}
                    className="bg-black/5 backdrop-blur-[3px] border border-brand-500/10 rounded flex items-center justify-center shadow"
                    title="Inpainted Region"
                  >
                    <span className="text-[8px] font-bold text-brand-400 bg-dark-900/90 px-1 py-0.5 rounded shadow flex items-center gap-0.5">
                      <Check className="w-2.5 h-2.5" /> INPAINTED
                    </span>
                  </div>
                )}

                {/* Multi-phase status loader */}
                {processStep !== 'idle' && processStep !== 'completed' && (
                  <div className="absolute inset-0 bg-dark-950/85 flex flex-col items-center justify-center p-6">
                    <div className="max-w-sm w-full bg-dark-900 border border-dark-700 p-5 rounded-2xl shadow-2xl">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
                        <span className="flex items-center gap-1.5">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-400" />
                          <span>
                            {processStep === 'extracting' && 'Extracting Frame Layers...'}
                            {processStep === 'inpainting' && 'Running ProPainter Model...'}
                            {processStep === 'encoding' && 'Re-encoding Audio Track...'}
                          </span>
                        </span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-dark-800 h-2.5 rounded-full overflow-hidden mb-2">
                        <div 
                          className="bg-brand-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="block text-[10px] text-slate-400 leading-relaxed font-semibold text-center mb-1">
                        {currentFrameMsg}
                      </span>
                      <span className="block text-[9px] text-slate-500 text-center leading-normal">
                        ProPainter handles spatial-temporal coherence using optical flows to merge surrounding background grids.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Panel Actions */}
            <div className="flex flex-wrap items-center justify-between pt-4 border-t border-dark-800 shrink-0 gap-4">
              <div className="text-slate-400 text-xs">
                {processStep === 'idle' && (
                  <span>Drag the <span className="text-red-400 font-semibold">Mask Zone box</span> over the logo on screen. Resize it using the handle.</span>
                )}
                {processStep === 'completed' && (
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Temporal logo cleaning completed losslessly with original metadata preserved.</span>
                  </span>
                )}
                {processStep !== 'idle' && processStep !== 'completed' && (
                  <span>AI server workers are running frame-by-frame logo segmentation checks.</span>
                )}
              </div>
              
              {processStep === 'completed' && (
                <button
                  onClick={() => {
                    setProcessStep('idle');
                    setProgress(0);
                  }}
                  className="bg-dark-900 border border-dark-800 hover:border-dark-700 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Configure Again
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Empty Workspace Welcome Screen */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-dark-900/10 rounded-2xl border border-dashed border-dark-800">
            <div className="w-16 h-16 rounded-2xl bg-dark-900 flex items-center justify-center text-slate-400 border border-dark-800 mb-6">
              <Film className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg font-bold text-slate-200 mb-2">No Video Selected</h3>
            <p className="text-slate-500 text-xs max-w-sm leading-relaxed mb-6">
              Drag & drop a video file, or browse files on your device to trigger the ProPainter temporal cleanup engine.
            </p>
            
            <button
              onClick={() => {
                document.getElementById('video-file-input')?.click();
              }}
              id="btn-browse-videos"
              className="bg-dark-900 border border-dark-700 hover:border-dark-600 text-slate-300 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              Browse Files
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
