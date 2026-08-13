import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Download, Plus, Trash2, Sliders,
  RefreshCw, Users, User, Image as ImageIcon, AlertCircle, 
  CheckCircle, ChevronDown, ChevronUp, Loader 
} from 'lucide-react';
import { BUILDER_CLASSES, getBuilderClassFromRole } from '../data/builderClasses';
import type { BuilderClass } from '../data/builderClasses';
import type { CardData } from '../canvas/generateBuilderCard';
import { convertHeicToJpeg, resizeImage } from '../utils/heic';
import { generateSoloCard, generateTeamCard } from '../canvas/generateBuilderCard';
import { downloadCanvasAsPng } from '../utils/download';
import { shareBuilderCard } from '../utils/share';

export const MainGenerator: React.FC = () => {
  // Mode selection: 'solo' | 'team'
  const [mode, setMode] = useState<'solo' | 'team'>('solo');

  // Solo state
  const [soloName, setSoloName] = useState('');
  const [soloRole, setSoloRole] = useState('');
  const [soloBuilding, setSoloBuilding] = useState('');
  const [soloClass, setSoloClass] = useState<BuilderClass>(BUILDER_CLASSES[0]);
  const [isSoloClassOverridden, setIsSoloClassOverridden] = useState(false);
  const [soloPhoto, setSoloPhoto] = useState<string | undefined>(undefined);
  const [soloUploadStatus, setSoloUploadStatus] = useState<'idle' | 'processing' | 'done' | 'error'>('idle');
  const [soloUploadError, setSoloUploadError] = useState<string | null>(null);

  // Team state
  const [teamProject, setTeamProject] = useState('');
  const [teamMembers, setTeamMembers] = useState<CardData[]>([
    {
      name: '',
      role: '',
      builderClass: BUILDER_CLASSES[0], // MACHINE MIND
    }
  ]);
  const [activeMemberIndex, setActiveMemberIndex] = useState<number>(0);
  const [teamUploadStatus, setTeamUploadStatus] = useState<{ [key: number]: 'idle' | 'processing' | 'done' | 'error' }>({});
  const [teamUploadError, setTeamUploadError] = useState<{ [key: number]: string | null }>({});

  // Global states
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Polish phase states
  const [variant, setVariant] = useState(0); // Remix variants (0 = Classic, 1 = Tropical, 2 = Cyber)
  const [buildStatus, setBuildStatus] = useState<'idle' | 'building' | 'success'>('idle');
  const [showUploadScan, setShowUploadScan] = useState(false);
  const [particles, setParticles] = useState<{ id: number; style: React.CSSProperties }[]>([]);
  const [displayedClass, setDisplayedClass] = useState('');

  // Refs
  const soloCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const teamCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const soloFileInputRef = useRef<HTMLInputElement | null>(null);

  // Form Validation Errors
  const [validationErrors, setValidationErrors] = useState<{ name?: string; role?: string }>({});

  // 1. Toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 2. Class classifier side-effect (Solo)
  useEffect(() => {
    if (!isSoloClassOverridden && mode === 'solo') {
      const matched = getBuilderClassFromRole(soloRole);
      setSoloClass(matched);
    }
  }, [soloRole, isSoloClassOverridden, mode]);

  // Typewriter text-reveal effect for Builder Class Name
  useEffect(() => {
    let active = true;
    const target = soloClass.name;
    let index = 0;
    setDisplayedClass('');
    
    const interval = setInterval(() => {
      if (!active) return;
      if (index < target.length) {
        setDisplayedClass(target.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 40);
    
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [soloClass]);

  // 3. Render Canvas Solo
  useEffect(() => {
    if (mode === 'solo' && soloCanvasRef.current) {
      setIsGenerating(true);
      generateSoloCard(soloCanvasRef.current, {
        name: soloName,
        role: soloRole,
        builderClass: soloClass,
        buildingField: soloBuilding,
        photoUrl: soloPhoto
      }, variant).then(() => {
        setIsGenerating(false);
      }).catch(err => {
        console.error(err);
        setIsGenerating(false);
      });
    }
  }, [mode, soloName, soloRole, soloClass, soloBuilding, soloPhoto, variant]);

  // 4. Render Canvas Team
  useEffect(() => {
    if (mode === 'team' && teamCanvasRef.current) {
      setIsGenerating(true);
      generateTeamCard(teamCanvasRef.current, {
        projectName: teamProject,
        members: teamMembers
      }).then(() => {
        setIsGenerating(false);
      }).catch(err => {
        console.error(err);
        setIsGenerating(false);
      });
    }
  }, [mode, teamProject, teamMembers]);

  // 5. Handle image upload (Solo)
  const handleSoloPhotoChange = async (file: File) => {
    setSoloUploadError(null);
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(file.type) && !['heic', 'heif'].includes(extension || '')) {
      setSoloUploadStatus('error');
      setSoloUploadError("That photo format isn't supported. Try JPG, PNG or HEIC.");
      return;
    }

    setSoloUploadStatus('processing');
    try {
      // 1. Convert HEIC to Jpeg if applicable
      const convertedBlob = await convertHeicToJpeg(file);
      
      // 2. Resize internally to avoid crash on large image files
      const optimizedDataUrl = await resizeImage(convertedBlob);
      
      setSoloPhoto(optimizedDataUrl);
      setSoloUploadStatus('done');
      setShowUploadScan(true);
      setTimeout(() => setShowUploadScan(false), 1200);
      showToast('Photo uploaded and optimized!', 'success');
    } catch (err) {
      console.error(err);
      setSoloUploadStatus('error');
      setSoloUploadError('Error processing your image. Please try another one.');
    }
  };

  // 6. Handle image upload (Team member)
  const handleTeamMemberPhotoChange = async (index: number, file: File) => {
    setTeamUploadError(prev => ({ ...prev, [index]: null }));
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif'];
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (!validTypes.includes(file.type) && !['heic', 'heif'].includes(extension || '')) {
      setTeamUploadStatus(prev => ({ ...prev, [index]: 'error' }));
      setTeamUploadError(prev => ({ ...prev, [index]: "That photo format isn't supported. Try JPG, PNG or HEIC." }));
      return;
    }

    setTeamUploadStatus(prev => ({ ...prev, [index]: 'processing' }));
    try {
      const convertedBlob = await convertHeicToJpeg(file);
      const optimizedDataUrl = await resizeImage(convertedBlob);

      setTeamMembers(prev => {
        const updated = [...prev];
        updated[index] = { ...updated[index], photoUrl: optimizedDataUrl };
        return updated;
      });
      setTeamUploadStatus(prev => ({ ...prev, [index]: 'done' }));
      showToast(`Photo added for teammate ${index + 1}!`, 'success');
    } catch (err) {
      console.error(err);
      setTeamUploadStatus(prev => ({ ...prev, [index]: 'error' }));
      setTeamUploadError(prev => ({ ...prev, [index]: 'Error processing your image. Please try another.' }));
    }
  };

  // 7. Add Team Member
  const addTeamMember = () => {
    if (teamMembers.length >= 3) {
      showToast('Maximum of 3 team members supported.', 'error');
      return;
    }

    const newIndex = teamMembers.length;
    const defaultClasses = [BUILDER_CLASSES[1], BUILDER_CLASSES[2], BUILDER_CLASSES[10]]; // PIXEL_BUILDER, API_ARCHITECT, BOLD_BUILDER
    const newMember: CardData = {
      name: `Teammate ${newIndex + 1}`,
      role: newIndex === 1 ? 'Frontend Engineer' : 'Backend Dev',
      builderClass: newIndex === 1 ? defaultClasses[0] : defaultClasses[1],
    };

    setTeamMembers([...teamMembers, newMember]);
    setActiveMemberIndex(newIndex);
    showToast(`Added Teammate ${newIndex + 1}!`, 'success');
  };

  // 8. Remove Team Member
  const removeTeamMember = (index: number) => {
    if (teamMembers.length <= 1) {
      showToast('At least one team member is required.', 'error');
      return;
    }

    const updated = teamMembers.filter((_, i) => i !== index);
    setTeamMembers(updated);
    
    // Adjust active index
    if (activeMemberIndex >= updated.length) {
      setActiveMemberIndex(updated.length - 1);
    }
    showToast(`Removed teammate ${index + 1}.`, 'info');
  };

  // 9. Update Teammate Info
  const updateTeamMember = (index: number, fields: Partial<CardData>, isClassOverride = false) => {
    setTeamMembers(prev => {
      const updated = [...prev];
      const member = updated[index];
      const newFields = { ...fields };

      // Auto class assignment based on role
      if (fields.role !== undefined && !isClassOverride) {
        newFields.builderClass = getBuilderClassFromRole(fields.role);
      }

      updated[index] = { ...member, ...newFields };
      return updated;
    });
  };

  // 10. Solo Validation
  const validateSolo = (): boolean => {
    const errors: { name?: string; role?: string } = {};
    if (!soloName.trim()) {
      errors.name = 'Add your name to continue.';
    }
    if (!soloRole.trim()) {
      errors.role = 'Add your builder role.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 11. Team Validation
  const validateTeam = (): boolean => {
    let isValid = true;
    for (let i = 0; i < teamMembers.length; i++) {
      if (!teamMembers[i].name.trim() || !teamMembers[i].role.trim()) {
        isValid = false;
        showToast(`Teammate ${i + 1} requires a name and role.`, 'error');
        break;
      }
    }
    return isValid;
  };

  // 12. Build & Download Card
  const spawnParticles = () => {
    const newParticles = Array.from({ length: 15 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 110;
      const startX = 0;
      const startY = 0;
      const endX = Math.cos(angle) * distance;
      const endY = Math.sin(angle) * distance;
      const duration = 0.6 + Math.random() * 0.4;
      const size = 14 + Math.random() * 16;
      
      const style: React.CSSProperties = {
        left: '50%',
        top: '50%',
        fontSize: `${size}px`,
        '--tx-start': `${startX}px`,
        '--ty-start': `${startY}px`,
        '--tx-end': `${endX}px`,
        '--ty-end': `${endY}px`,
        '--duration': `${duration}s`,
      } as React.CSSProperties;

      return { id: Math.random() + i, style };
    });

    setParticles(newParticles);
    setTimeout(() => setParticles([]), 1200);
  };

  const handleRemix = () => {
    setVariant((prev) => (prev + 1) % 3);
    spawnParticles();
    showToast('Remixed visual style!', 'info');
  };


  const handleBuildClick = async () => {
    if (mode === 'solo') {
      if (!validateSolo()) {
        showToast('Please fix the errors in your form.', 'error');
        return;
      }
      if (!soloCanvasRef.current) return;
      
      setBuildStatus('building');
      setTimeout(async () => {
        try {
          await downloadCanvasAsPng(soloCanvasRef.current!, soloName);
          setBuildStatus('success');
          spawnParticles();
          showToast('ID Generated & Downloaded!', 'success');
          setTimeout(() => {
            setBuildStatus('idle');
          }, 1200);
        } catch (err) {
          setBuildStatus('idle');
          showToast('Generation failed.', 'error');
        }
      }, 700);
    } else {
      if (!validateTeam()) return;
      if (!teamCanvasRef.current) return;

      setBuildStatus('building');
      setTimeout(async () => {
        try {
          await downloadCanvasAsPng(teamCanvasRef.current!, `${teamProject}-Team`);
          setBuildStatus('success');
          spawnParticles();
          showToast('Team Poster Generated & Downloaded!', 'success');
          setTimeout(() => {
            setBuildStatus('idle');
          }, 1200);
        } catch (err) {
          setBuildStatus('idle');
          showToast('Generation failed.', 'error');
        }
      }, 700);
    }
  };

  // 13. Share Card
  const handleShare = async () => {
    if (mode === 'solo') {
      if (!validateSolo()) {
        showToast('Please fix the errors in your form.', 'error');
        return;
      }
      if (!soloCanvasRef.current) return;

      try {
        const result = await shareBuilderCard({
          canvas: soloCanvasRef.current,
          name: soloName,
          isTeam: false
        });
        if (result.shared) {
          if (result.method === 'native') {
            showToast('Shared successfully!', 'success');
          } else {
            showToast('Downloaded! Redirecting to X...', 'success');
          }
        }
      } catch (err) {
        showToast('Sharing failed.', 'error');
      }
    } else {
      if (!validateTeam()) return;
      if (!teamCanvasRef.current) return;

      try {
        const result = await shareBuilderCard({
          canvas: teamCanvasRef.current,
          name: `${teamProject}-Team`,
          isTeam: true
        });
        if (result.shared) {
          if (result.method === 'native') {
            showToast('Shared successfully!', 'success');
          } else {
            showToast('Downloaded! Redirecting to X...', 'success');
          }
        }
      } catch (err) {
        showToast('Sharing failed.', 'error');
      }
    }
  };

  // 14. Drag and Drop event handlers
  const [isDragActive, setIsDragActive] = useState(false);
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (index !== undefined) {
        handleTeamMemberPhotoChange(index, file);
      } else {
        handleSoloPhotoChange(file);
      }
    }
  };

  return (
    <div 
      className="min-h-screen bg-goa-green text-goa-cream flex flex-col justify-between paper-texture relative py-8 px-4 md:px-6 overflow-hidden animate-grid-move bg-[size:60px_60px] z-10"
      style={{ backgroundImage: 'radial-gradient(circle, rgba(251,249,244,0.035) 1px, transparent 1px)' }}
    >
      
      {/* Background Swaying Palm Trees */}
      <svg className="absolute bottom-0 left-0 w-auto h-[55vh] text-goa-cream pointer-events-none opacity-[0.04] animate-palm-sway-left z-0 origin-bottom-left" viewBox="0 0 200 200" fill="currentColor">
        <path d="M10,200 Q20,150 15,100 Q12,50 5,0 Q18,50 25,100 Q30,150 25,200 Z" />
        <path d="M5,0 Q-30,-20 -60,-10 Q-30,-5 5,0 Z" />
        <path d="M5,0 Q-40,-50 -65,-55 Q-35,-25 5,0 Z" />
        <path d="M5,0 Q-10,-60 -20,-90 Q-10,-45 5,0 Z" />
        <path d="M5,0 Q25,-60 55,-85 Q25,-40 5,0 Z" />
        <path d="M5,0 Q50,-30 85,-40 Q40,-15 5,0 Z" />
        <path d="M5,0 Q60,10 90,30 Q45,15 5,0 Z" />
      </svg>
      <svg className="absolute bottom-0 right-0 w-auto h-[50vh] text-goa-cream pointer-events-none opacity-[0.04] animate-palm-sway-right z-0 origin-bottom-right scale-x-[-1]" viewBox="0 0 200 200" fill="currentColor">
        <path d="M10,200 Q20,150 15,100 Q12,50 5,0 Q18,50 25,100 Q30,150 25,200 Z" />
        <path d="M5,0 Q-30,-20 -60,-10 Q-30,-5 5,0 Z" />
        <path d="M5,0 Q-40,-50 -65,-55 Q-35,-25 5,0 Z" />
        <path d="M5,0 Q-10,-60 -20,-90 Q-10,-45 5,0 Z" />
        <path d="M5,0 Q25,-60 55,-85 Q25,-40 5,0 Z" />
        <path d="M5,0 Q50,-30 85,-40 Q40,-15 5,0 Z" />
        <path d="M5,0 Q60,10 90,30 Q45,15 5,0 Z" />
      </svg>
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' 
            ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300' 
            : toast.type === 'error'
            ? 'bg-rose-950/90 border-rose-500 text-rose-300'
            : 'bg-goa-green-medium/95 border-goa-yellow/50 text-goa-yellow'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-6xl mx-auto w-full flex-grow flex flex-col justify-center">
        
        {/* Navigation / Header */}
        <header className="flex justify-between items-center mb-8 border-b border-goa-cream/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-goa-yellow text-goa-green flex items-center justify-center font-heading font-extrabold rounded-lg text-lg tracking-tighter">
              HH
            </div>
            <div>
              <span className="font-heading font-bold text-base tracking-wider">HH GOA 2026</span>
              <span className="block text-[8px] font-mono tracking-widest text-goa-pink">GRAPHIC GEN</span>
            </div>
          </div>
          
          {/* Mode Toggler */}
          <div className="bg-goa-green-dark p-1 rounded-xl border border-goa-cream/10 flex">
            <button
              onClick={() => setMode('solo')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-heading font-bold transition-all duration-200 ${
                mode === 'solo' 
                  ? 'bg-goa-pink text-goa-cream shadow-md' 
                  : 'text-goa-cream/60 hover:text-goa-cream hover:bg-goa-cream/5'
              }`}
            >
              <User size={16} />
              Solo ID
            </button>
            <button
              onClick={() => setMode('team')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-heading font-bold transition-all duration-200 ${
                mode === 'team' 
                  ? 'bg-goa-pink text-goa-cream shadow-md' 
                  : 'text-goa-cream/60 hover:text-goa-cream hover:bg-goa-cream/5'
              }`}
            >
              <Users size={16} />
              Team Frame
            </button>
          </div>
        </header>

        {/* Form + Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: CONTROLS (cols 7) */}
          <div className="lg:col-span-6 bg-goa-green-dark border border-goa-cream/15 p-6 rounded-2xl shadow-xl flex flex-col gap-6">
            
            {/* Solo Form */}
            {mode === 'solo' && (
              <div className="flex flex-col gap-5">
                <div className="border-b border-goa-cream/10 pb-2">
                  <h2 className="font-heading font-extrabold text-2xl text-goa-yellow flex items-center gap-2">
                    <Sliders size={20} />
                    Personalize Your ID
                  </h2>
                  <p className="text-xs text-goa-cream-dark mt-1">Make your hacker identity represent your stack.</p>
                </div>

                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="solo-name" className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Name</label>
                  <input
                    id="solo-name"
                    type="text"
                    value={soloName}
                    onChange={(e) => {
                      setSoloName(e.target.value);
                      if (e.target.value.trim() && validationErrors.name) {
                        setValidationErrors(prev => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Enter your name"
                    className={`bg-goa-green-medium border ${
                      validationErrors.name ? 'border-rose-500 bg-rose-950/20' : 'border-goa-cream/15 focus:border-goa-yellow'
                    } rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors`}
                  />
                  {validationErrors.name && (
                    <span className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} /> {validationErrors.name}
                    </span>
                  )}
                </div>

                {/* Role */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="solo-role" className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Stack / Role</label>
                  <input
                    id="solo-role"
                    type="text"
                    value={soloRole}
                    onChange={(e) => {
                      setSoloRole(e.target.value);
                      if (e.target.value.trim() && validationErrors.role) {
                        setValidationErrors(prev => ({ ...prev, role: undefined }));
                      }
                    }}
                    placeholder="e.g. AI/ML Developer"
                    className={`bg-goa-green-medium border ${
                      validationErrors.role ? 'border-rose-500 bg-rose-950/20' : 'border-goa-cream/15 focus:border-goa-yellow'
                    } rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors`}
                  />
                  {validationErrors.role && (
                    <span className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} /> {validationErrors.role}
                    </span>
                  )}
                </div>

                {/* Builder Class Selector (Generated/Selectable) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label htmlFor="solo-class" className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">
                      Builder Class {displayedClass ? `[${displayedClass}]` : ''}
                    </label>
                    <button 
                      onClick={() => {
                        setIsSoloClassOverridden(false);
                        const matched = getBuilderClassFromRole(soloRole);
                        setSoloClass(matched);
                        showToast('Re-classified based on role!', 'info');
                      }}
                      className="text-[10px] font-mono text-goa-yellow flex items-center gap-1 hover:underline"
                    >
                      <RefreshCw size={10} />
                      Auto-Match
                    </button>
                  </div>
                  <div className="relative">
                    <select
                      id="solo-class"
                      value={soloClass.id}
                      onChange={(e) => {
                        const selected = BUILDER_CLASSES.find(c => c.id === e.target.value);
                        if (selected) {
                          setSoloClass(selected);
                          setIsSoloClassOverridden(true);
                        }
                      }}
                      className="w-full bg-goa-green-medium border border-goa-cream/15 rounded-xl px-4 py-3 pr-10 text-sm focus:outline-none focus:border-goa-yellow appearance-none cursor-pointer"
                    >
                      {BUILDER_CLASSES.map(cls => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3.5 top-3.5 text-goa-cream/40 pointer-events-none" />
                  </div>
                  <span className="text-[10px] font-mono text-goa-cream-dark leading-normal mt-1">
                    {soloClass.description}
                  </span>
                </div>

                {/* Building optional field */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="solo-building" className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Building (Optional)</label>
                  <input
                    id="solo-building"
                    type="text"
                    value={soloBuilding}
                    onChange={(e) => setSoloBuilding(e.target.value)}
                    placeholder="e.g. AI + Data Products"
                    className="bg-goa-green-medium border border-goa-cream/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-goa-yellow transition-colors"
                  />
                </div>

                {/* Photo Upload Zone */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Your Photo</span>
                  
                  {/* Upload box */}
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={(e) => handleDrop(e)}
                    onClick={() => soloFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-300 min-h-[140px] text-center relative overflow-hidden ${
                      isDragActive 
                        ? 'border-goa-yellow bg-goa-yellow/5' 
                        : soloPhoto 
                        ? 'border-goa-pink/40 bg-goa-pink/5 hover:border-goa-pink' 
                        : 'border-goa-cream/20 hover:border-goa-cream/40 bg-goa-green-medium'
                    }`}
                  >
                    {showUploadScan && <div className="animate-photo-scan" />}
                    <input 
                      ref={soloFileInputRef}
                      type="file" 
                      accept="image/jpeg,image/png,image/heic,image/heif"
                      className="hidden" 
                      onChange={(e) => e.target.files?.[0] && handleSoloPhotoChange(e.target.files[0])}
                    />

                    {soloUploadStatus === 'processing' ? (
                      <>
                        <Loader size={28} className="text-goa-yellow animate-spin" />
                        <span className="text-xs font-mono text-goa-yellow uppercase animate-pulse">Converting & Optimizing...</span>
                      </>
                    ) : soloPhoto ? (
                      <>
                        <div className="w-16 h-16 rounded-xl border border-goa-pink overflow-hidden relative group">
                          <img src={soloPhoto} alt="Upload preview" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-goa-pink flex items-center justify-center gap-1">
                            <CheckCircle size={12} /> Photo Loaded
                          </span>
                          <span className="text-[10px] text-goa-cream-dark">Click or Drag to replace</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-goa-green-light flex items-center justify-center text-goa-cream/60">
                          <Upload size={20} />
                        </div>
                        <div>
                          <span className="block text-sm font-bold">+ Add your photo</span>
                          <span className="block text-[10px] text-goa-cream-dark mt-1">Supports JPG, PNG or HEIC from camera/gallery</span>
                        </div>
                      </>
                    )}
                  </div>
                  {soloUploadError && (
                    <span className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} /> {soloUploadError}
                    </span>
                  )}
                  <span className="text-[9px] font-mono text-goa-cream-dark mt-1">
                    🔒 Privacy note: Your photo is processed entirely client-side. We do not upload or store it.
                  </span>
                </div>
              </div>
            )}

            {/* Team Form */}
            {mode === 'team' && (
              <div className="flex flex-col gap-5">
                <div className="border-b border-goa-cream/10 pb-2">
                  <h2 className="font-heading font-extrabold text-2xl text-goa-yellow flex items-center gap-2">
                    <Users size={22} />
                    Assemble Team Frame
                  </h2>
                  <p className="text-xs text-goa-cream-dark mt-1">Combine up to 3 teammates into one unified frame.</p>
                </div>

                {/* Project Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="team-project" className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Project Name (Optional)</label>
                  <input
                    id="team-project"
                    type="text"
                    value={teamProject}
                    onChange={(e) => setTeamProject(e.target.value)}
                    placeholder="e.g. SupaHacks"
                    className="bg-goa-green-medium border border-goa-cream/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-goa-yellow"
                  />
                </div>

                {/* Team Members List */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono tracking-wider text-goa-cream/70 uppercase">Team Members ({teamMembers.length}/3)</span>
                    {teamMembers.length < 3 && (
                      <button
                        onClick={addTeamMember}
                        className="px-2.5 py-1 bg-goa-pink/15 hover:bg-goa-pink border border-goa-pink text-goa-cream text-xs font-heading font-bold rounded-lg flex items-center gap-1 transition-all"
                      >
                        <Plus size={14} /> Add Teammate
                      </button>
                    )}
                  </div>

                  {/* Teammates List */}
                  <div className="flex flex-col gap-3">
                    {teamMembers.map((member, index) => {
                      const isActive = activeMemberIndex === index;
                      return (
                        <div 
                          key={index}
                          className={`border rounded-xl transition-all ${
                            isActive 
                              ? 'border-goa-pink bg-goa-green-medium/40 p-4' 
                              : 'border-goa-cream/10 bg-goa-green-medium/10 p-3 hover:bg-goa-green-medium/20'
                          }`}
                        >
                          {/* Header accordion toggler */}
                          <div 
                            className="flex justify-between items-center cursor-pointer"
                            onClick={() => setActiveMemberIndex(index)}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-goa-yellow text-goa-green flex items-center justify-center text-xs font-heading font-extrabold">
                                {index + 1}
                              </div>
                              <span className="text-sm font-bold">
                                {member.name || `Teammate ${index + 1}`}
                              </span>
                              <span className="text-xs text-goa-pink font-semibold">
                                {member.role ? `(${member.role})` : ''}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {teamMembers.length > 1 && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeTeamMember(index);
                                  }}
                                  className="text-goa-cream/40 hover:text-rose-400 p-1 rounded-md"
                                  title="Remove teammate"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                              {isActive ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </div>
                          </div>

                          {/* Member Inputs Body */}
                          {isActive && (
                            <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-goa-cream/10">
                              {/* Member Name */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono text-goa-cream-dark uppercase">Teammate Name</label>
                                <input
                                  type="text"
                                  value={member.name}
                                  onChange={(e) => updateTeamMember(index, { name: e.target.value })}
                                  placeholder="e.g. Nithya Sri"
                                  className="bg-goa-green-dark border border-goa-cream/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-goa-yellow"
                                />
                              </div>

                              {/* Member Role */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono text-goa-cream-dark uppercase">Teammate Role</label>
                                <input
                                  type="text"
                                  value={member.role}
                                  onChange={(e) => updateTeamMember(index, { role: e.target.value })}
                                  placeholder="e.g. AI/ML Developer"
                                  className="bg-goa-green-dark border border-goa-cream/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-goa-yellow"
                                />
                              </div>

                              {/* Member Class Dropdown */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono text-goa-cream-dark uppercase">Teammate Class</label>
                                <select
                                  value={member.builderClass.id}
                                  onChange={(e) => {
                                    const selected = BUILDER_CLASSES.find(c => c.id === e.target.value);
                                    if (selected) {
                                      updateTeamMember(index, { builderClass: selected }, true);
                                    }
                                  }}
                                  className="bg-goa-green-dark border border-goa-cream/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-goa-yellow appearance-none cursor-pointer"
                                >
                                  {BUILDER_CLASSES.map(cls => (
                                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Member Photo */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono text-goa-cream-dark uppercase">Teammate Photo</label>
                                <div 
                                  onDragEnter={handleDrag}
                                  onDragOver={handleDrag}
                                  onDragLeave={handleDrag}
                                  onDrop={(e) => handleDrop(e, index)}
                                  className="border border-dashed border-goa-cream/20 bg-goa-green-dark rounded-lg p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-goa-green-dark/60"
                                  onClick={() => {
                                    const input = document.createElement('input');
                                    input.type = 'file';
                                    input.accept = 'image/jpeg,image/png,image/heic,image/heif';
                                    input.onchange = (e) => {
                                      const file = (e.target as HTMLInputElement).files?.[0];
                                      if (file) handleTeamMemberPhotoChange(index, file);
                                    };
                                    input.click();
                                  }}
                                >
                                  {teamUploadStatus[index] === 'processing' ? (
                                    <div className="flex items-center gap-2 text-goa-yellow">
                                      <Loader size={14} className="animate-spin" />
                                      <span className="text-[10px] font-mono uppercase">Optimizing...</span>
                                    </div>
                                  ) : member.photoUrl ? (
                                    <div className="flex items-center gap-2">
                                      <div className="w-10 h-10 rounded border border-goa-pink overflow-hidden">
                                        <img src={member.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                                      </div>
                                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                                        <CheckCircle size={10} /> Photo Loaded
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-goa-cream/60">
                                      <ImageIcon size={16} />
                                      <span className="text-xs">Click / Drag photo</span>
                                    </div>
                                  )}
                                  <span className="text-[9px] font-mono text-goa-cream/40">JPG/PNG/HEIC</span>
                                </div>
                                {teamUploadError[index] && (
                                  <span className="text-[10px] text-rose-400 mt-1 flex items-center gap-1">
                                    <AlertCircle size={10} /> {teamUploadError[index]}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: LIVE PREVIEW (cols 5) */}
          <div className="lg:col-span-6 flex flex-col gap-6 items-center justify-center sticky top-8">
            <div className="w-full max-w-sm md:max-w-md bg-goa-green-dark border border-goa-cream/15 p-4 rounded-2xl shadow-xl flex flex-col items-center">
              
              {/* Preview Label */}
              <div className="flex justify-between items-center w-full mb-3 border-b border-goa-cream/10 pb-2">
                <span className="text-xs font-mono text-goa-cream/60 uppercase">Live Canvas Preview</span>
                {isGenerating ? (
                  <span className="text-[10px] font-mono text-goa-yellow flex items-center gap-1">
                    <Loader size={10} className="animate-spin" />
                    Building...
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-emerald-400">● Live</span>
                )}
              </div>

              {/* Canvas elements (responsive wrapper) */}
              <div 
                key={mode === 'solo' ? `${soloName}-${soloRole}-${soloPhoto ? 'y' : 'n'}-${variant}` : `team-${teamProject}-${teamMembers.length}`}
                className="relative w-full aspect-[4/5] bg-goa-green-medium border-2 border-goa-cream/10 rounded-xl overflow-hidden shadow-inner flex items-center justify-center animate-card-reveal"
              >
                {/* Success particles overlay */}
                {particles.map(p => (
                  <span key={p.id} className="animate-sparkle" style={p.style}>✦</span>
                ))}

                {/* Solo Canvas */}
                <canvas 
                  ref={soloCanvasRef} 
                  className={`w-full h-full object-contain max-h-[500px] ${mode === 'solo' ? 'block' : 'hidden'}`} 
                />

                {/* Team Canvas */}
                <canvas 
                  ref={teamCanvasRef} 
                  className={`w-full h-full object-contain max-h-[500px] ${mode === 'team' ? 'block' : 'hidden'}`} 
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-4">
                <button
                  onClick={handleBuildClick}
                  className="px-6 py-3.5 bg-goa-yellow hover:bg-goa-yellow-dark text-goa-green font-heading font-extrabold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-sm border border-goa-yellow-dark transform hover:-translate-y-0.5 active:scale-95 duration-200"
                >
                  {buildStatus === 'building' ? (
                    <>
                      <Loader size={18} className="animate-spin" />
                      BUILDING...
                    </>
                  ) : buildStatus === 'success' ? (
                    <>
                      <CheckCircle size={18} />
                      ✓ ID READY
                    </>
                  ) : (
                    <>
                      <Download size={18} />
                      BUILD MY ID →
                    </>
                  )}
                </button>
                <button
                  onClick={handleShare}
                  className="px-6 py-3.5 bg-transparent hover:bg-goa-cream/5 border border-goa-cream/20 text-goa-cream font-heading font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5 active:scale-95 duration-200"
                >
                  <svg className="w-[18px] h-[18px] fill-current text-goa-pink" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  𝕏 Share to X
                </button>

                {mode === 'solo' && (
                  <button
                    onClick={handleRemix}
                    className="sm:col-span-2 px-6 py-2.5 bg-goa-green-medium hover:bg-goa-green-light border border-goa-cream/10 text-goa-cream font-mono font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-xs transform hover:scale-[1.02] active:scale-98 duration-200"
                  >
                    ↻ REMIX MY ID
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
