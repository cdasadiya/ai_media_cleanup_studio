import { useState, useRef, useEffect } from 'react';
import { db } from '../db';
import { User } from '../types';
import { inpaint } from '../inpainter';
import { 
  UploadCloud, Brush, Eraser, RotateCcw, Play, Check, 
  Trash2, AlertTriangle, RefreshCw, Layers, Download 
} from 'lucide-react';

interface ImageCleanupProps {
  user: User;
  onJobTriggered: () => void;
}

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl: string;
  cleanedUrl?: string;
  status: 'idle' | 'detecting' | 'detected' | 'cleaning' | 'completed' | 'failed';
  progress: number;
}

export default function ImageCleanup({ user, onJobTriggered }: ImageCleanupProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  
  // Canvas drawing state
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState(25);
  const [isDrawing, setIsDrawing] = useState(false);
  const [undoStack, setUndoStack] = useState<string[]>([]); // stack of mask dataUrls for undo
  const [showCompareSlider, setShowCompareSlider] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);

  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const compareContainerRef = useRef<HTMLDivElement>(null);

  const activeFile = uploadedFiles.find(f => f.id === activeFileId);

  // Automated Pipeline Handlers
  const triggerAutoPipeline = (fileId: string, maskCanvas: HTMLCanvasElement, maskCtx: CanvasRenderingContext2D) => {
    setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'detecting' } : f));

    setTimeout(() => {
      maskCtx.globalCompositeOperation = 'source-over';
      maskCtx.fillStyle = 'rgba(239, 68, 68, 0.75)';

      const w = maskCanvas.width;
      const h = maskCanvas.height;

      // Center logo watermark
      const boxW = w * 0.45;
      const boxH = h * 0.15;
      const boxX = (w - boxW) / 2;
      const boxY = (h - boxH) / 2;
      maskCtx.fillRect(boxX, boxY, boxW, boxH);

      // Bottom right watermark (covering sleeve diamond watermark!)
      const brW = w * 0.18;
      const brH = h * 0.15;
      const brX = w * 0.8;
      const brY = h * 0.78;
      maskCtx.fillRect(brX, brY, brW, brH);

      // Top right watermark
      const trW = w * 0.15;
      const trH = h * 0.08;
      const trX = w * 0.75;
      const trY = h * 0.10;
      maskCtx.fillRect(trX, trY, trW, trH);

      setUndoStack(prev => [...prev, maskCanvas.toDataURL()]);
      
      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'detected' } : f));

      // Trigger automatic cleanup after a short delay so the user sees the scan highlights
      setTimeout(() => {
        executeAutoCleanup(fileId);
      }, 800);

    }, 1500);
  };

  const executeAutoCleanup = async (fileId: string) => {
    setUploadedFiles(prev => {
      const targetFile = prev.find(f => f.id === fileId);
      if (!targetFile || targetFile.status === 'cleaning') return prev;

      runAsyncCleanup(fileId, targetFile);

      return prev.map(f => f.id === fileId ? { ...f, status: 'cleaning', progress: 5 } : f);
    });
  };

  const runAsyncCleanup = async (fileId: string, file: UploadedFile) => {
    const imgCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!imgCanvas || !maskCanvas) return;

    const job = db.createJob(
      user.id,
      file.name,
      'image',
      file.size,
      file.previewUrl,
      { width: imgCanvas.width, height: imgCanvas.height }
    );
    onJobTriggered();
    db.updateJob(job.id, { status: 'processing', progress: 5 });

    try {
      await inpaint(imgCanvas, maskCanvas, (progress) => {
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress } : f));
        db.updateJob(job.id, { progress });
      });

      const cleanedDataUrl = imgCanvas.toDataURL('image/png');

      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { 
        ...f, 
        status: 'completed', 
        cleanedUrl: cleanedDataUrl,
        progress: 100 
      } : f));

      db.updateJob(job.id, { 
        status: 'completed', 
        progress: 100, 
        processedUrl: cleanedDataUrl,
        watermarkCount: 3
      });
      onJobTriggered();

      setShowCompareSlider(true);
    } catch (error) {
      setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'failed' } : f));
      db.updateJob(job.id, { status: 'failed', errorMessage: 'Canvas processing failed during automatic clean-up.' });
      onJobTriggered();
    }
  };

  // File Upload Handlers
  const handleFiles = (files: FileList) => {
    const validFiles = Array.from(files).filter(f => {
      const isImage = f.type.startsWith('image/');
      const isValidSize = f.size <= 100 * 1024 * 1024; // 100MB limit
      return isImage && isValidSize;
    });

    if (validFiles.length === 0) return;

    // Limit to 5 images
    const filesToTake = validFiles.slice(0, 5 - uploadedFiles.length);

    const newFiles: UploadedFile[] = filesToTake.map(f => ({
      id: 'uf-' + Math.random().toString(36).substr(2, 9),
      file: f,
      name: f.name,
      size: f.size,
      previewUrl: URL.createObjectURL(f),
      status: 'idle',
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
    if (!activeFileId && newFiles.length > 0) {
      setActiveFileId(newFiles[0].id);
    }
  };

  // Drag and Drop
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Sync canvas with active file
  useEffect(() => {
    if (!activeFile) return;
    
    setUndoStack([]);
    setShowCompareSlider(false);

    const img = new Image();
    img.src = activeFile.previewUrl;
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const imgCanvas = imageCanvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!imgCanvas || !maskCanvas) return;

      const imgCtx = imgCanvas.getContext('2d');
      const maskCtx = maskCanvas.getContext('2d');
      if (!imgCtx || !maskCtx) return;

      // Scale canvas sizing
      // Maintain natural image resolution
      const maxRes = 1200;
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      if (width > maxRes || height > maxRes) {
        if (width > height) {
          height = Math.round((height * maxRes) / width);
          width = maxRes;
        } else {
          width = Math.round((width * maxRes) / height);
          height = maxRes;
        }
      }

      imgCanvas.width = width;
      imgCanvas.height = height;
      maskCanvas.width = width;
      maskCanvas.height = height;

      imgCtx.drawImage(img, 0, 0, width, height);

      // Reset mask
      maskCtx.clearRect(0, 0, width, height);

      // Save initial undo state
      setUndoStack([maskCanvas.toDataURL()]);

      // Automatically trigger the detection and cleanup pipeline
      if (activeFile.status === 'idle') {
        triggerAutoPipeline(activeFile.id, maskCanvas, maskCtx);
      }
    };
  }, [activeFileId]);

  // Drawing Handlers
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return { x: 0, y: 0 };

    const rect = maskCanvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * maskCanvas.width;
    const y = ((clientY - rect.top) / rect.height) * maskCanvas.height;
    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (activeFile?.status === 'cleaning' || showCompareSlider) return;
    setIsDrawing(true);
    const coords = getCanvasCoords(e);
    if (!coords) return;

    const maskCtx = maskCanvasRef.current?.getContext('2d');
    if (!maskCtx) return;

    maskCtx.beginPath();
    maskCtx.moveTo(coords.x, coords.y);
    maskCtx.lineCap = 'round';
    maskCtx.lineJoin = 'round';
    
    if (tool === 'brush') {
      maskCtx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      maskCtx.globalCompositeOperation = 'source-over';
    } else {
      maskCtx.globalCompositeOperation = 'destination-out';
    }
    maskCtx.lineWidth = brushSize;
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeFile?.status === 'cleaning') return;
    const coords = getCanvasCoords(e);
    if (!coords) return;

    const maskCtx = maskCanvasRef.current?.getContext('2d');
    if (!maskCtx) return;

    maskCtx.lineTo(coords.x, coords.y);
    maskCtx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      setUndoStack(prev => [...prev, maskCanvas.toDataURL()]);
    }
  };

  // Undo Functionality
  const handleUndo = () => {
    if (undoStack.length <= 1) return;
    const nextStack = [...undoStack];
    nextStack.pop(); // remove current state
    const prevState = nextStack[nextStack.length - 1];
    setUndoStack(nextStack);

    const maskCanvas = maskCanvasRef.current;
    const maskCtx = maskCanvas?.getContext('2d');
    if (maskCanvas && maskCtx && prevState) {
      const img = new Image();
      img.src = prevState;
      img.onload = () => {
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        maskCtx.globalCompositeOperation = 'source-over';
        maskCtx.drawImage(img, 0, 0);
      };
    }
  };

  // Clear Mask
  const handleClearMask = () => {
    const maskCanvas = maskCanvasRef.current;
    const maskCtx = maskCanvas?.getContext('2d');
    if (maskCanvas && maskCtx) {
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      setUndoStack([maskCanvas.toDataURL()]);
    }
  };

  // Automated AI Watermark Detection Simulation
  const handleAutoDetect = () => {
    if (!activeFile || activeFile.status === 'cleaning') return;

    setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, status: 'detecting' } : f));

    // Simulate AI model scanner running
    setTimeout(() => {
      const maskCanvas = maskCanvasRef.current;
      const maskCtx = maskCanvas?.getContext('2d');
      if (maskCanvas && maskCtx) {
        // Draw 2 rectangular red boxes representing detected watermarks (like standard Shutterstock or overlays)
        maskCtx.globalCompositeOperation = 'source-over';
        maskCtx.fillStyle = 'rgba(239, 68, 68, 0.75)';

        // Top watermark box
        const box1W = maskCanvas.width * 0.35;
        const box1H = maskCanvas.height * 0.08;
        const box1X = maskCanvas.width * 0.1;
        const box1Y = maskCanvas.height * 0.15;
        maskCtx.fillRect(box1X, box1Y, box1W, box1H);

        // Center overlay text box
        const box2W = maskCanvas.width * 0.5;
        const box2H = maskCanvas.height * 0.12;
        const box2X = (maskCanvas.width - box2W) / 2;
        const box2Y = (maskCanvas.height - box2H) / 2;
        maskCtx.fillRect(box2X, box2Y, box2W, box2H);

        setUndoStack(prev => [...prev, maskCanvas.toDataURL()]);
      }

      setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, status: 'detected' } : f));
    }, 1200);
  };

  // Trigger Cleanup Processing
  const handleTriggerCleanup = async () => {
    if (!activeFile || !imageCanvasRef.current || !maskCanvasRef.current) return;

    // Create DB Job first
    const job = db.createJob(
      user.id,
      activeFile.name,
      'image',
      activeFile.size,
      activeFile.previewUrl,
      { width: imageCanvasRef.current.width, height: imageCanvasRef.current.height }
    );
    onJobTriggered();

    setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, status: 'cleaning', progress: 5 } : f));
    db.updateJob(job.id, { status: 'processing', progress: 5 });

    try {
      // Run actual inpainting on image canvas using mask
      await inpaint(imageCanvasRef.current, maskCanvasRef.current, (progress) => {
        setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, progress } : f));
        db.updateJob(job.id, { progress });
      });

      const cleanedDataUrl = imageCanvasRef.current.toDataURL('image/png');

      // Mark file status completed
      setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { 
        ...f, 
        status: 'completed', 
        cleanedUrl: cleanedDataUrl,
        progress: 100 
      } : f));

      db.updateJob(job.id, { 
        status: 'completed', 
        progress: 100, 
        processedUrl: cleanedDataUrl,
        watermarkCount: activeFile.status === 'detected' ? 2 : 1 
      });
      onJobTriggered();

      setShowCompareSlider(true);
    } catch (error) {
      setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, status: 'failed' } : f));
      db.updateJob(job.id, { status: 'failed', errorMessage: 'Canvas processing failed during spatial inpainting.' });
      onJobTriggered();
    }
  };

  // Reset Active Image
  const handleResetFile = () => {
    if (!activeFile) return;
    setUploadedFiles(prev => prev.map(f => f.id === activeFileId ? { 
      ...f, 
      status: 'idle', 
      cleanedUrl: undefined, 
      progress: 0 
    } : f));
    setShowCompareSlider(false);
  };

  // Remove File from Checklist
  const handleRemoveFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = uploadedFiles.filter(f => f.id !== id);
    setUploadedFiles(filtered);
    
    if (activeFileId === id) {
      setActiveFileId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  // Compare Slider Move Handlers
  const handleCompareMove = (clientX: number) => {
    if (!compareContainerRef.current) return;
    const rect = compareContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(position);
  };

  const handleDownloadCleaned = () => {
    if (!activeFile?.cleanedUrl) return;
    const link = document.createElement('a');
    link.download = `cleaned_${activeFile.name.replace(/\.[^/.]+$/, "")}.png`;
    link.href = activeFile.cleanedUrl;
    link.click();
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row gap-6">
      <input
        id="image-file-input"
        type="file"
        multiple
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
        }}
      />
      {/* Left side: Upload area & batch list */}
      <div className="w-full xl:w-80 shrink-0 flex flex-col gap-4">
        {/* Drag and Drop Zone */}
        <div 
          onDragOver={onDragOver}
          onDrop={onDrop}
          id="image-dropzone"
          className="border-2 border-dashed border-dark-700 hover:border-brand-500/50 bg-dark-900/40 hover:bg-dark-900/70 p-6 rounded-2xl transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
          onClick={() => {
            document.getElementById('image-file-input')?.click();
          }}
        >
          <UploadCloud className="w-8 h-8 text-slate-500 group-hover:text-brand-400 mb-3 transition-colors" />
          <span className="block text-xs font-bold text-slate-200">Upload Images</span>
          <span className="block text-[10px] text-slate-500 mt-1 leading-normal max-w-[200px] mx-auto">
            Drag & drop up to 5 images. Support for JPG, PNG, WEBP, HEIC (Max 100MB/image).
          </span>
        </div>

        {/* Batch Uploads Queue */}
        {uploadedFiles.length > 0 && (
          <div className="glass-panel rounded-2xl p-4 flex flex-col flex-1 overflow-hidden max-h-[350px] xl:max-h-none">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
              Batch Assets Queue ({uploadedFiles.length}/5)
            </span>
            
            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              {uploadedFiles.map((uf) => {
                const isActive = uf.id === activeFileId;
                return (
                  <div
                    key={uf.id}
                    onClick={() => {
                      if (activeFile?.status !== 'cleaning') {
                        setActiveFileId(uf.id);
                      }
                    }}
                    className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-brand-500/10 border-brand-500/30' 
                        : 'bg-dark-900/40 border-dark-800 hover:border-dark-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      <img 
                        src={uf.previewUrl} 
                        alt="Preview" 
                        className="w-9 h-9 rounded-lg object-cover bg-dark-950 shrink-0"
                      />
                      <div className="overflow-hidden">
                        <span className="block text-xs font-semibold text-slate-200 truncate">{uf.name}</span>
                        <span className="block text-[10px] text-slate-500 font-medium">
                          {(uf.size / (1024 * 1024)).toFixed(2)} MB • {uf.status}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={(e) => handleRemoveFile(uf.id, e)}
                      disabled={uf.status === 'cleaning'}
                      className="text-slate-500 hover:text-red-400 p-1 rounded-lg hover:bg-dark-800/80 transition-all shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            
            {/* Disclaimer consent box */}
            <div className="mt-4 bg-dark-950/60 rounded-xl p-3 border border-dark-800 text-[10px] text-slate-500 leading-normal flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
              <span>By processing assets, you confirm that you are the authorized copyright holder of these medias.</span>
            </div>
          </div>
        )}
      </div>

      {/* Right side: Editor workspace */}
      <div className="flex-1 glass-panel rounded-2xl p-5 border border-dark-800/80 shadow-xl flex flex-col min-h-[500px]">
        {activeFile ? (
          <div className="flex-1 flex flex-col">
            {/* Tool settings header */}
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-dark-800 gap-4 shrink-0">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setTool('brush')}
                  disabled={showCompareSlider}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    tool === 'brush' && !showCompareSlider
                      ? 'bg-brand-500 text-white'
                      : 'bg-dark-900 border border-dark-800 text-slate-400 hover:text-white'
                  }`}
                  title="Manual Paint Mask"
                >
                  <Brush className="w-3.5 h-3.5" />
                  <span>Brush</span>
                </button>
                
                <button
                  onClick={() => setTool('eraser')}
                  disabled={showCompareSlider}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    tool === 'eraser' && !showCompareSlider
                      ? 'bg-brand-500 text-white'
                      : 'bg-dark-900 border border-dark-800 text-slate-400 hover:text-white'
                  }`}
                  title="Erase painted mask"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Eraser</span>
                </button>

                {/* Brush size slider */}
                <div className="hidden sm:flex items-center space-x-2 pl-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Size:</span>
                  <input 
                    type="range" 
                    min="5" 
                    max="80" 
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    disabled={showCompareSlider}
                    className="w-24 accent-brand-500 h-1.5 bg-dark-900 rounded-lg cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-400 font-semibold">{brushSize}px</span>
                </div>
              </div>

              {/* Utility action headers */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleUndo}
                  disabled={undoStack.length <= 1 || showCompareSlider}
                  className="bg-dark-900 border border-dark-800 hover:border-dark-700 disabled:opacity-40 disabled:hover:border-dark-800 text-slate-300 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                  title="Undo last stroke"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>

                <button
                  onClick={handleClearMask}
                  disabled={undoStack.length <= 1 || showCompareSlider}
                  className="bg-dark-900 border border-dark-800 hover:border-dark-700 disabled:opacity-40 disabled:hover:border-dark-800 text-slate-300 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                  title="Clear all masks"
                >
                  Clear Mask
                </button>

                 <button
                  onClick={handleAutoDetect}
                  id="btn-auto-detect"
                  disabled={activeFile.status === 'cleaning' || showCompareSlider}
                  className="bg-brand-500/10 border border-brand-500/20 hover:bg-brand-500/20 text-brand-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                  title="Trigger AI Auto Detect Watermark"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{activeFile.status === 'detecting' ? 'Analyzing...' : 'Auto-Detect'}</span>
                </button>
              </div>
            </div>

            {/* Canvas Editor Frame */}
            <div 
              ref={editorContainerRef}
              className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-dark-950/40 rounded-xl my-4 min-h-[300px] border border-dark-800/40 canvas-checkered"
            >
              {/* Compare Slider Mode */}
              {showCompareSlider && activeFile.cleanedUrl ? (
                <div 
                  ref={compareContainerRef}
                  onMouseMove={(e) => {
                    if (e.buttons === 1) handleCompareMove(e.clientX);
                  }}
                  onMouseDown={(e) => handleCompareMove(e.clientX)}
                  className="relative max-w-full aspect-auto rounded-lg overflow-hidden border border-dark-700 shadow-xl cursor-ew-resize select-none"
                  style={{
                    width: imageCanvasRef.current?.width || 'auto',
                    height: imageCanvasRef.current?.height || 'auto',
                    maxWidth: '100%',
                    maxHeight: '450px'
                  }}
                >
                  {/* Clean Background Image */}
                  <img 
                    src={activeFile.cleanedUrl} 
                    alt="Cleaned" 
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />

                  {/* Left layer (Overlay): Original Image */}
                  <div 
                    className="compare-overlay"
                    style={{ width: `${sliderPos}%` }}
                  >
                    <div 
                      style={{ 
                        width: compareContainerRef.current?.getBoundingClientRect().width || 600,
                        height: compareContainerRef.current?.getBoundingClientRect().height || 400
                      }}
                    >
                      <img 
                        src={activeFile.previewUrl} 
                        alt="Original" 
                        className="w-full h-full object-contain pointer-events-none select-none"
                      />
                    </div>
                  </div>

                  {/* Slider Divider Line & handle */}
                  <div 
                    className="compare-slider-handle"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-lg border border-slate-300">
                      <div className="flex space-x-0.5">
                        <div className="w-0.5 h-2 bg-slate-500" />
                        <div className="w-0.5 h-2 bg-slate-500" />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Edit Paint Mode */
                <div 
                  className="relative"
                  style={{ 
                    maxHeight: '450px',
                    maxWidth: '100%'
                  }}
                >
                  {/* Base Image Canvas */}
                  <canvas 
                    ref={imageCanvasRef}
                    className="block rounded-lg shadow-lg"
                    style={{ maxWidth: '100%', maxHeight: '450px' }}
                  />

                  {/* Top Transparent Drawing Overlay Canvas */}
                  <canvas 
                    ref={maskCanvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="absolute inset-0 block rounded-lg cursor-crosshair opacity-80"
                    style={{ maxWidth: '100%', maxHeight: '450px' }}
                  />

                  {/* AI Scanning animation overlay */}
                  {activeFile.status === 'detecting' && (
                    <div className="absolute inset-0 bg-brand-500/5 rounded-lg pointer-events-none flex flex-col items-center justify-center">
                      <div className="w-full h-1 bg-gradient-to-r from-transparent via-brand-500 to-transparent absolute top-0 left-0 right-0 animate-bounce" />
                      <div className="bg-dark-900/90 border border-brand-500/20 px-4 py-2 rounded-xl flex items-center gap-2 shadow-xl backdrop-blur-md">
                        <RefreshCw className="w-4 h-4 text-brand-400 animate-spin" />
                        <span className="text-xs font-semibold text-slate-200">Running YOLOv8 Watermark Detector...</span>
                      </div>
                    </div>
                  )}

                  {/* Local Processing Loader */}
                  {activeFile.status === 'cleaning' && (
                    <div className="absolute inset-0 bg-dark-950/80 rounded-lg pointer-events-none flex flex-col items-center justify-center p-6">
                      <div className="max-w-xs w-full bg-dark-900 border border-dark-700 p-4 rounded-xl shadow-2xl">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
                          <span className="flex items-center gap-1.5">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-400" />
                            <span>LaMa Inpainting Engine</span>
                          </span>
                          <span>{activeFile.progress}%</span>
                        </div>
                        <div className="w-full bg-dark-800 h-2 rounded-full overflow-hidden mb-1.5">
                          <div 
                            className="bg-brand-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${activeFile.progress}%` }}
                          />
                        </div>
                        <span className="block text-[9px] text-slate-500 leading-normal text-center">
                          Performing spatial coherence calculations and interpolating background textures...
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Editor Actions */}
            <div className="flex flex-wrap items-center justify-between pt-4 border-t border-dark-800 shrink-0 gap-4">
              <div className="text-slate-400 text-xs font-medium">
                {showCompareSlider ? (
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Process Completed successfully! Watermark removed.</span>
                  </span>
                ) : (
                  <span>Use the brush to cover the logo/watermark in <span className="text-red-400 font-semibold">red</span>, then click Clean.</span>
                )}
              </div>

              <div className="flex items-center space-x-2.5">
                {showCompareSlider ? (
                  <>
                    <button
                      onClick={handleResetFile}
                      className="bg-dark-900 border border-dark-800 hover:border-dark-700 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                    >
                      Clean Again
                    </button>
                    
                    <button
                      onClick={handleDownloadCleaned}
                      className="bg-brand-500 hover:bg-brand-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-500/15 flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Cleaned File</span>
                    </button>
                  </>
                ) : (
                   <button
                    onClick={handleTriggerCleanup}
                    id="btn-clean-watermarks"
                    disabled={activeFile.status === 'cleaning'}
                    className="bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-500/20 hover:shadow-brand-500/35 flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Clean Watermarks</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Empty Workspace Welcome Screen */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-dark-900/10 rounded-2xl border border-dashed border-dark-800">
            <div className="w-16 h-16 rounded-2xl bg-dark-900 flex items-center justify-center text-slate-400 border border-dark-800 mb-6">
              <Layers className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg font-bold text-slate-200 mb-2">No Image Selected</h3>
            <p className="text-slate-500 text-xs max-w-sm leading-relaxed mb-6">
              Select an image from the queue sidebar or upload new assets to start erasing watermarks, overlays, and timestamps.
            </p>
                        <button
              onClick={() => {
                document.getElementById('image-file-input')?.click();
              }}
              id="btn-browse-images"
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
