import { useState, useRef, useEffect } from 'react';
import { Sparkles, Image, Video, ShieldCheck, Zap, Code, ShieldAlert, ArrowRight, Play, Check } from 'lucide-react';

interface LandingPageProps {
  onNavigateAuth: () => void;
  onNavigateDashboard: () => void;
  isLoggedIn: boolean;
}

export default function LandingPage({ onNavigateAuth, onNavigateDashboard, isLoggedIn }: LandingPageProps) {
  // Before/After comparison slider state
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging.current) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  // FAQs State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "How does the AI watermark removal work?",
      a: "Our platform uses state-of-the-art YOLO (You Only Look Once) models for automatic detection, combined with LaMa (Fourier-based Image Inpainting) and SAM 2 (Segment Anything) to segment and erase visual overlays cleanly. It preserves the underlying texture, sharpness, and original file metadata."
    },
    {
      q: "Can I clean videos with moving watermarks?",
      a: "Yes! The Video Cleanup Module uses ProPainter, a state-of-the-art video inpainting algorithm, to track moving objects and temporal overlays. It extracts frames, erases the logo across the timeline, and reconstructs the audio, fps, and codecs losslessly."
    },
    {
      q: "What file formats do you support?",
      a: "For images, we support JPG, JPEG, PNG, WEBP, TIFF, BMP, HEIC, and AVIF. For videos, we support MP4, MOV, AVI, MKV, WEBM, MPEG, and M4V."
    },
    {
      q: "Are my uploaded assets secure?",
      a: "Absolutely. All uploads are isolated using PostgreSQL Row Level Security (RLS) in dedicated Supabase buckets. URLs are signed with brief expiry times. We run virus and malware checks on all inputs and never use your private data to train public models."
    }
  ];

  return (
    <div className="flex-1 bg-dark-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background glow graphics */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-brand-600/10 blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-dark-700/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              AI Media Cleanup <span className="text-brand-500">Studio</span>
            </span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#demo" className="hover:text-white transition-colors">Interactive Demo</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div>
            {isLoggedIn ? (
              <button 
                onClick={onNavigateDashboard}
                className="bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-all shadow-md shadow-brand-500/15 hover:shadow-brand-500/30 flex items-center space-x-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                onClick={onNavigateAuth}
                className="bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-all shadow-md shadow-brand-500/15 hover:shadow-brand-500/30"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 max-w-7xl mx-auto text-center z-10">
        <div className="inline-flex items-center space-x-2 bg-brand-500/10 text-brand-400 border border-brand-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation AI Media Editing Suite</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.15] mb-6">
          Remove Watermarks, Logos & Overlays
          <span className="block mt-2 bg-gradient-to-r from-brand-400 via-brand-500 to-indigo-400 bg-clip-text text-transparent glow-text-blue">
            With Lossless AI Precision
          </span>
        </h1>
        
        <p className="text-slate-400 md:text-xl max-w-2xl mx-auto font-normal leading-relaxed mb-10">
          Clean visual artifacts, branding, and timestamps from images & videos. 
          Keep 100% original resolution, quality, and camera metadata untouched.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={isLoggedIn ? onNavigateDashboard : onNavigateAuth}
            className="w-full sm:w-auto bg-brand-500 hover:bg-brand-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-brand-500/20 hover:shadow-brand-500/35 hover:-translate-y-0.5 flex items-center justify-center space-x-2 text-base"
          >
            <span>Start Cleaning Now</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <a
            href="#demo"
            className="w-full sm:w-auto bg-dark-800 hover:bg-dark-700 text-slate-200 border border-dark-600 font-semibold px-8 py-3.5 rounded-xl transition-all flex items-center justify-center space-x-2 text-base"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Watch Demo</span>
          </a>
        </div>

        {/* Floating elements summary */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-brand-500" /> Lossless Image Inpainting</span>
          <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-brand-500" /> Spatio-Temporal Video Fill</span>
          <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-brand-500" /> Metadata Retention</span>
          <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-brand-500" /> Enterprise Logs & RLS</span>
        </div>
      </section>

      {/* Interactive Slider Section */}
      <section id="demo" className="py-12 px-6 max-w-5xl mx-auto z-10">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-4xl font-bold mb-3">See it in action</h2>
          <p className="text-slate-400 text-sm md:text-base">Drag the slider horizontally to compare the watermarked original with our AI cleaned result.</p>
        </div>

        {/* Compare Slider Container */}
        <div 
          ref={containerRef}
          onMouseDown={() => { isDragging.current = true; }}
          onTouchStart={() => { isDragging.current = true; }}
          className="compare-container relative w-full aspect-[16/9] rounded-2xl border border-dark-700 overflow-hidden cursor-ew-resize select-none shadow-2xl canvas-checkered"
        >
          {/* Base: Clean Image */}
          <div className="absolute inset-0 w-full h-full">
            <img 
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&auto=format&fit=crop&q=80" 
              alt="Cleaned product" 
              className="w-full h-full object-cover"
              draggable="false"
            />
            {/* Label Clean */}
            <span className="absolute bottom-4 right-4 bg-brand-500/80 backdrop-blur-sm text-xs font-bold text-white px-2.5 py-1 rounded-md shadow-md z-20">
              AI CLEANED RESULT
            </span>
          </div>

          {/* Overlay: Watermarked Image */}
          <div 
            className="compare-overlay"
            style={{ width: `${sliderPosition}%` }}
          >
            <div className="absolute inset-0 w-full h-full" style={{ width: containerRef.current?.getBoundingClientRect().width || 800 }}>
              <img 
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&auto=format&fit=crop&q=80" 
                alt="Watermarked product" 
                className="w-full h-full object-cover filter brightness-[0.85]"
                draggable="false"
              />
              {/* Simulated Watermark Overlay */}
              <div className="absolute inset-0 flex flex-col justify-between p-8 select-none pointer-events-none opacity-60">
                <div className="flex justify-between">
                  <span className="text-white/40 font-mono tracking-widest text-xs border border-white/20 p-1">SHUTTERSTOCK PREVIEW</span>
                  <span className="text-white/40 font-mono tracking-widest text-xs border border-white/20 p-1">SHUTTERSTOCK PREVIEW</span>
                </div>
                <div className="self-center transform rotate-[-30deg] text-white/20 text-4xl md:text-7xl font-bold tracking-widest border-y border-white/10 py-4 px-12">
                  WATERMARK OVERLAY
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40 font-mono tracking-widest text-xs border border-white/20 p-1">COPYRIGHT DEEMED</span>
                  <span className="text-white/40 font-mono tracking-widest text-xs border border-white/20 p-1">COPYRIGHT DEEMED</span>
                </div>
              </div>
              
              {/* Label Watermarked */}
              <span className="absolute bottom-4 left-4 bg-red-600/80 backdrop-blur-sm text-xs font-bold text-white px-2.5 py-1 rounded-md shadow-md z-20">
                WATERMARKED ORIGINAL
              </span>
            </div>
          </div>

          {/* Slider Handle */}
          <div 
            className="compare-slider-handle"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center border border-slate-200">
              <div className="flex space-x-1">
                <div className="w-0.5 h-3 bg-slate-500" />
                <div className="w-0.5 h-3 bg-slate-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-dark-800 z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Lossless Cleanup Powered by AI</h2>
          <p className="text-slate-400">Everything digital creators, photographers, and publishers need to restore and clean up media assets.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <Image className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Image Cleanup Module</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Support for JPG, PNG, WEBP, HEIC, and more. Erase multiple watermarks or custom overlays simultaneously with manual paint brushes or automatic boundary detections.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Video Inpainting Engine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Remove logos, tickers, timestamps, and artifacts from videos up to 10GB. Employs temporal frame coherence to clean elements seamlessly while keeping audio & codecs.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Enterprise Grade Security</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Complete data isolation with PostgreSQL Row-Level Security (RLS). File transfers use encrypted, short-lived signed URLs. Audit logs track every upload, download, and login.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Real-Time Job Queue</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Monitor process status live via Supabase Realtime subscriptions. Progress tracks down to the single frame or pixel block with support for pausing, canceling, and retrying.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <Code className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Developer API</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Connect our backend algorithms directly to your pipeline. Full OpenAPI spec allows trigger uploads, inpainting parameters, and download callbacks via secure live API keys.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass-panel p-8 rounded-2xl hover:border-brand-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Legal Ownership Checks</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              We value intellectual property. Features include built-in malware analysis, explicit owner authorization consent, and admin tools to configure and swap underlying engines.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto border-t border-dark-800 z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Flexible Plans for Every Creator</h2>
          <p className="text-slate-400">Choose the speed and capacity that aligns with your digital publishing scale.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Free Plan */}
          <div className="glass-panel p-6 rounded-2xl border border-dark-700 flex flex-col justify-between">
            <div>
              <h4 className="text-slate-400 text-sm font-medium mb-2">Free Starter</h4>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-3xl font-extrabold">$0</span>
                <span className="text-slate-500 text-xs">/month</span>
              </div>
              <p className="text-xs text-slate-400 mb-6">Perfect for evaluating cleanup quality.</p>
              <hr className="border-dark-700 mb-6" />
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>5 image uploads / month</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Max 10MB per image</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Manual brushing only</span></li>
                <li className="flex items-center space-x-2 text-slate-500"><Check className="w-4 h-4 text-slate-700 shrink-0" /><span>No video support</span></li>
                <li className="flex items-center space-x-2 text-slate-500"><Check className="w-4 h-4 text-slate-700 shrink-0" /><span>No API/Dev features</span></li>
              </ul>
            </div>
            <button 
              onClick={isLoggedIn ? onNavigateDashboard : onNavigateAuth} 
              className="mt-8 w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-200 text-xs font-semibold py-2.5 rounded-lg transition-all"
            >
              Get Started
            </button>
          </div>

          {/* Creator Plan */}
          <div className="glass-panel-glow p-6 rounded-2xl border border-brand-500/30 flex flex-col justify-between relative">
            <div className="absolute top-0 right-6 transform -translate-y-1/2 bg-brand-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Popular
            </div>
            <div>
              <h4 className="text-slate-300 text-sm font-semibold mb-2">Digital Creator</h4>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-3xl font-extrabold text-brand-400">$19</span>
                <span className="text-slate-500 text-xs">/month</span>
              </div>
              <p className="text-xs text-slate-400 mb-6">Designed for solo creators & photographers.</p>
              <hr className="border-dark-700 mb-6" />
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Unlimited images / month</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>10 video uploads / month</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Max 100MB image, 2GB video</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>YOLO auto-detect algorithms</span></li>
                <li className="flex items-center space-x-2 text-slate-500"><Check className="w-4 h-4 text-slate-700 shrink-0" /><span>No API integration keys</span></li>
              </ul>
            </div>
            <button 
              onClick={isLoggedIn ? onNavigateDashboard : onNavigateAuth} 
              className="mt-8 w-full bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold py-2.5 rounded-lg transition-all shadow-md shadow-brand-500/25"
            >
              Subscribe Creator
            </button>
          </div>

          {/* Publisher Plan */}
          <div className="glass-panel p-6 rounded-2xl border border-dark-700 flex flex-col justify-between">
            <div>
              <h4 className="text-slate-400 text-sm font-medium mb-2">Media Publisher</h4>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-3xl font-extrabold">$49</span>
                <span className="text-slate-500 text-xs">/month</span>
              </div>
              <p className="text-xs text-slate-400 mb-6">Built for editorial newsrooms & teams.</p>
              <hr className="border-dark-700 mb-6" />
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Unlimited images & videos</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Max 500MB image, 10GB video</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>SAM 2 + ProPainter algorithms</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Team member subaccounts (3)</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>System audit log exports</span></li>
              </ul>
            </div>
            <button 
              onClick={isLoggedIn ? onNavigateDashboard : onNavigateAuth} 
              className="mt-8 w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-200 text-xs font-semibold py-2.5 rounded-lg transition-all"
            >
              Subscribe Publisher
            </button>
          </div>

          {/* Enterprise Plan */}
          <div className="glass-panel p-6 rounded-2xl border border-dark-700 flex flex-col justify-between">
            <div>
              <h4 className="text-slate-400 text-sm font-medium mb-2">Enterprise</h4>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-3xl font-extrabold">Custom</span>
              </div>
              <p className="text-xs text-slate-400 mb-6">Designed for high-volume content operations.</p>
              <hr className="border-dark-700 mb-6" />
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Unlimited files & custom sizes</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Dedicated background worker nodes</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Developer API + OpenAPI keys</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>99.9% processing time SLA</span></li>
                <li className="flex items-center space-x-2"><Check className="w-4 h-4 text-brand-500 shrink-0" /><span>Dedicated technical support</span></li>
              </ul>
            </div>
            <button 
              onClick={isLoggedIn ? onNavigateDashboard : onNavigateAuth} 
              className="mt-8 w-full bg-dark-800 hover:bg-dark-700 border border-dark-600 text-slate-200 text-xs font-semibold py-2.5 rounded-lg transition-all"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 px-6 max-w-4xl mx-auto border-t border-dark-800 z-10">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div 
                key={index}
                className="glass-panel rounded-xl overflow-hidden transition-all duration-300 border border-dark-700"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left font-semibold text-slate-200 hover:text-white"
                >
                  <span>{faq.q}</span>
                  <span className="ml-4 text-brand-400 text-xl font-bold">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                
                <div 
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-48 border-t border-dark-700/50 p-6' : 'max-h-0 overflow-hidden py-0 px-6'
                  }`}
                >
                  <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-dark-900 border-t border-dark-800/80 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-300">AI Media Cleanup Studio</span>
          </div>
          
          <div className="flex space-x-6">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-300 transition-colors">GDPR & RLS Compliance</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Support Desk</a>
          </div>

          <div>
            &copy; {new Date().getFullYear()} AI Media Cleanup Studio. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
