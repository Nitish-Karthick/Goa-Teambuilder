import React, { useEffect, useRef } from 'react';
import { Shield, Sparkles, ArrowRight, Upload, Sliders, Cpu, Share2 } from 'lucide-react';
import gsap from 'gsap';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from('.stagger-item', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          delay: 0.1
        });
        
        gsap.from('.hero-card', {
          scale: 0.95,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.3
        });
      });
    }, containerRef);
    
    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-goa-green text-goa-cream flex flex-col justify-between paper-texture relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-goa-yellow/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-goa-pink/10 rounded-full blur-[150px] pointer-events-none" />
      
      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex justify-between items-center border-b border-goa-cream/10 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-goa-yellow text-goa-green flex items-center justify-center font-heading font-extrabold rounded-lg text-xl tracking-tighter">
            HH
          </div>
          <div>
            <span className="font-heading font-bold text-lg tracking-wider text-goa-cream">GOA 2026</span>
            <span className="block text-[10px] font-mono tracking-widest text-goa-yellow">BUILDER NETWORK</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-xs font-mono text-goa-cream/60">EDITION // 2026.01</span>
          <span className="px-3 py-1 bg-goa-green-light border border-goa-green-accent text-goa-yellow font-mono text-[10px] uppercase rounded-full">
            ● Staging Live
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center justify-between gap-12 z-10 my-auto">
        {/* Left Content */}
        <div className="max-w-2xl text-center lg:text-left flex flex-col justify-center">
          <div className="stagger-item inline-flex items-center gap-2 px-3 py-1.5 bg-goa-yellow/10 text-goa-yellow rounded-full text-xs font-mono mb-6 mx-auto lg:mx-0 w-fit border border-goa-yellow/20">
            <Sparkles size={14} className="animate-pulse" />
            <span>Official #FrameInGoa Generator</span>
          </div>
          
          <h1 className="stagger-item font-heading font-extrabold text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[0.95] mb-6 select-none">
            YOUR FACE.<br />
            YOUR BUILD.<br />
            <span className="text-goa-yellow">YOUR GOA.</span>
          </h1>

          <p className="stagger-item text-lg md:text-xl text-goa-cream-dark max-w-lg mb-8 leading-relaxed mx-auto lg:mx-0">
            Turn your photo into your official **HH Goa 2026 Builder ID** or join teammates in a shared **Team Frame**. Instant, browser-side generation.
          </p>

          <div className="stagger-item flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-goa-pink hover:bg-goa-pink-dark text-goa-cream font-heading font-bold text-lg rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-goa-pink/30 flex items-center justify-center gap-3 border border-goa-pink-dark"
            >
              Build My ID
              <ArrowRight size={20} />
            </button>
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-transparent hover:bg-goa-cream/5 border-2 border-goa-cream/20 hover:border-goa-cream text-goa-cream font-heading font-bold text-lg rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
            >
              Create Team Frame
            </button>
          </div>
        </div>

        {/* Right Preview Card Mockup */}
        <div className="relative w-full max-w-sm md:max-w-md mx-auto aspect-[4/5] flex items-center justify-center mt-10 lg:mt-0">
          {/* Animated Background Ring */}
          <div className="absolute inset-0 bg-gradient-to-tr from-goa-pink/20 to-goa-yellow/20 rounded-3xl blur-2xl animate-pulse" />
          
          {/* Mockup Card Container */}
          <div className="hero-card w-full bg-goa-green-dark border-2 border-goa-cream/20 p-6 rounded-2xl shadow-2xl relative rotate-[2deg] hover:rotate-0 transition-transform duration-500 cursor-pointer group">
            {/* Stamp Detail */}
            <div className="absolute -top-3 -right-3 w-16 h-16 bg-goa-orange text-goa-cream rounded-full border-2 border-dashed border-goa-cream flex items-center justify-center rotate-12 group-hover:scale-110 transition-transform font-mono text-[9px] font-bold text-center leading-none">
              VERIFIED<br />BUILDER
            </div>

            {/* Mock Header */}
            <div className="text-center mb-4">
              <span className="font-heading font-extrabold text-2xl tracking-tight text-goa-yellow">HH GOA 2026</span>
              <span className="block text-[8px] font-mono text-goa-cream-dark tracking-widest uppercase">Builder Identity Card</span>
            </div>

            {/* Mock Image Box */}
            <div className="aspect-[1/1] w-full bg-goa-green-medium rounded-lg border-2 border-dashed border-goa-cream/20 flex flex-col items-center justify-center gap-2 relative overflow-hidden group-hover:border-goa-yellow/50 transition-colors">
              {/* Fake ocean sunset pattern */}
              <div className="absolute bottom-0 w-full h-[30%] bg-gradient-to-t from-goa-pink/20 to-transparent" />
              <Shield size={48} className="text-goa-cream/30 group-hover:text-goa-yellow transition-colors" />
              <span className="text-xs font-mono text-goa-cream/40">PHOTO PLACEHOLDER</span>
            </div>

            {/* Mock Metadata */}
            <div className="mt-5 text-center">
              <h3 className="font-heading font-bold text-xl uppercase tracking-wide">BUILDER NAME</h3>
              <p className="text-sm text-goa-pink font-semibold">YOUR ROLE</p>
              <div className="mt-3 inline-block px-3 py-1 bg-goa-green border border-goa-yellow/30 text-goa-yellow rounded-md font-mono text-[10px]">
                CLASS: GENERATED CLASS
              </div>
            </div>

            {/* Bottom details */}
            <div className="mt-6 flex justify-between items-center text-[9px] font-mono text-goa-cream/40 border-t border-goa-cream/10 pt-4">
              <span>LOC: PAN-GOA</span>
              <span>#FRAMEINGOA</span>
            </div>
          </div>
        </div>
      </main>

      {/* Flow Section */}
      <footer className="bg-goa-green-dark border-t border-goa-cream/10 py-10 z-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {/* Step 1 */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-goa-green-light border border-goa-green-accent flex items-center justify-center text-goa-yellow">
                <Upload size={18} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-goa-yellow">1. Upload</span>
              <p className="text-xs text-goa-cream-dark hidden sm:block">Drag photo (JPG, PNG, HEIC)</p>
            </div>
            
            {/* Step 2 */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-goa-green-light border border-goa-green-accent flex items-center justify-center text-goa-pink">
                <Sliders size={18} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-goa-pink">2. Personalize</span>
              <p className="text-xs text-goa-cream-dark hidden sm:block">Fill name & stack role</p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-goa-green-light border border-goa-green-accent flex items-center justify-center text-goa-orange">
                <Cpu size={18} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-goa-orange">3. Build</span>
              <p className="text-xs text-goa-cream-dark hidden sm:block">Auto Builder Class assignment</p>
            </div>

            {/* Step 4 */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-goa-green-light border border-goa-green-accent flex items-center justify-center text-emerald-400">
                <Share2 size={18} />
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">4. Share</span>
              <p className="text-xs text-goa-cream-dark hidden sm:block">Download PNG & post to X</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
