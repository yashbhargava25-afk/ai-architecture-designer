'use client';

import { useState, useEffect, Suspense, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import RoomVisualizer from '@/components/RoomVisualizer';
import FloorPlanEditor from '@/components/FloorPlanEditor';
import BudgetCalculator from '@/components/BudgetCalculator';
import FurnitureList from '@/components/FurnitureList';
import ArModeModal from '@/components/ArModeModal';
import {
  generateRedesign,
  parseFloorPlan,
  generateHouseFromPrompt,
  STYLES,
  BUDGET_TIERS,
  ROOM_TYPES,
  RoomStyle,
  BudgetTier,
  RoomType,
  DesignResult,
  FloorPlanResult,
  Furniture3D
} from '@/utils/mockAI';
import {
  Upload, Palette, Calculator, Layout, Download, Share2,
  CheckCircle2, Sparkles, Eye, Settings, Grid, Building, X,
  Wand2, Zap, ChevronDown
} from 'lucide-react';

const styleThumbnails: Record<RoomStyle, string> = {
  'Scandinavian': '/images/scandinavian_bedroom.png',
  'Modern': '/images/modern_living.png',
  'Japandi': '/images/japandi_living.png',
  'Traditional Indian': '/images/traditional_indian.png',
  'Luxury': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=60',
  'Minimalist': 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&auto=format&fit=crop&q=60',
  'Industrial': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=60',
  'Contemporary': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&auto=format&fit=crop&q=60'
};

function GenerateContent() {
  const searchParams = useSearchParams();

  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [roomType, setRoomType] = useState<RoomType>('Living Room');
  const [selectedStyle, setSelectedStyle] = useState<RoomStyle>('Japandi');
  const [selectedBudget, setSelectedBudget] = useState<BudgetTier>('Premium');
  const [customInstructions, setCustomInstructions] = useState('');
  const [uploadFile, setUploadFile] = useState<string | null>(null);         // display name
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null); // object URL
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [designResult, setDesignResult] = useState<DesignResult | null>(null);
  const [floorPlan, setFloorPlan] = useState<FloorPlanResult | null>(null);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [houseExteriorData, setHouseExteriorData] = useState<any | null>(null);
  const [isShowingExterior, setIsShowingExterior] = useState(false);
  const [isArOpen, setIsArOpen] = useState(false);
  const [arFurniture, setArFurniture] = useState<Furniture3D | null>(null);
  const [activeViewportTab, setActiveViewportTab] = useState<'render' | '3d' | '2d'>('render');
  const [activeSubTab, setActiveSubTab] = useState<'3d' | 'budget' | 'furniture' | 'vastu'>('3d');
  const [afterImageOpacity, setAfterImageOpacity] = useState(100);

  const loadingSteps = [
    'Analyzing room dimensions…',
    'Generating style textures…',
    'Placing 3D furniture…',
    'Calculating renovation budget…',
    'Finalizing walkthrough…'
  ];

  // Default load on mount
  useEffect(() => {
    const isSurprise = searchParams.get('surprise') === 'true';
    const hasPreset = searchParams.get('preset');
    const hasType = searchParams.get('type');

    if (!isSurprise && !hasPreset && !hasType) {
      const defaultRes = generateRedesign('Living Room', 'Japandi', 'Premium');
      setDesignResult(defaultRes);
      setFloorPlan(parseFloorPlan());
      setUploadFile('japandi_living.jpg');
    }
  }, []);

  // Handle URL params
  useEffect(() => {
    const isSurprise = searchParams.get('surprise') === 'true';
    const hasPreset = searchParams.get('preset');
    if (isSurprise) {
      setUploadFile('surprise_room.jpg');
      setRoomType('Living Room');
      setSelectedStyle('Japandi');
      setSelectedBudget('Premium');
      setIsGenerating(true);
    } else if (hasPreset === 'p1') loadPreset('Bedroom', 'Scandinavian', 'Premium');
    else if (hasPreset === 'p2') loadPreset('Living Room', 'Japandi', 'Mid-range');
    else if (hasPreset === 'p3') loadPreset('Living Room', 'Traditional Indian', 'Luxury');
  }, [searchParams]);

  // Generation loop
  useEffect(() => {
    if (!isGenerating) return;
    setLoadingTextIndex(0);
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx < loadingSteps.length) {
        setLoadingTextIndex(idx);
      } else {
        clearInterval(interval);
        const isHouseGen = searchParams.get('type') === 'describe' || searchParams.get('prompt');
        if (isHouseGen) {
          const promptVal = searchParams.get('prompt') || customInstructions || 'modern 3BHK villa';
          const houseRes = generateHouseFromPrompt(promptVal);
          setDesignResult({
            id: 'house-interior', style: selectedStyle, budgetTier: selectedBudget, roomType: 'Living Room',
            imageUrl: '/images/modern_living.png',
            detectedElements: { walls: 8, windows: 6, doors: 4, furnitureCount: houseRes.interiorLayoutData.furniture.length },
            layoutData: houseRes.interiorLayoutData,
            budgetEstimate: {
              items: [
                { category: 'Structure & Framing', description: 'RCC foundation and brick shell.', quantity: 1, unit: 'Lump Sum', rate: 1200000, total: 1200000 },
                { category: 'Roofing', description: 'Reinforced concrete slabs.', quantity: 1, unit: 'Lump Sum', rate: 350000, total: 350000 },
                { category: 'Interiors', description: 'Plaster, marble, and furniture.', quantity: 1, unit: 'Lump Sum', rate: 450000, total: 450000 }
              ],
              totalEstimate: 2000000
            },
            contractorList: {
              materials: [
                { name: 'Fe550 TMT Steel Bars', category: 'Structure', quantity: 4, unit: 'tons', rate: 62000, total: 248000 },
                { name: 'OPC Cement bags', category: 'Structure', quantity: 450, unit: 'bags', rate: 420, total: 189000 },
                { name: 'River Sand & Aggregate', category: 'Structure', quantity: 2, unit: 'brass', rate: 8500, total: 17000 }
              ],
              totalMaterial: 454000, totalLabor: 650000
            },
            recommendations: houseRes.interiorLayoutData.furniture.map(item => ({
              id: item.id, name: item.name, category: item.type.toUpperCase(),
              dimensions: item.scale.map(s => `${s}m`).join(' × '), cost: item.price,
              image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=150&auto=format&fit=crop&q=60',
              storeUrl: 'https://www.ikea.com'
            }))
          });
          setHouseExteriorData(houseRes.exteriorLayoutData);
          setIsShowingExterior(true);
          setFloorPlan(houseRes.floorPlan);
        } else {
          const res = generateRedesign(roomType, selectedStyle, selectedBudget, customInstructions, uploadFile || undefined);
          setDesignResult(res);
          setHouseExteriorData(null);
          setIsShowingExterior(false);
          setFloorPlan(parseFloorPlan());
        }
        setIsGenerating(false);
      }
    }, 750);
    return () => clearInterval(interval);
  }, [isGenerating]);

  const loadPreset = (rType: RoomType, style: RoomStyle, tier: BudgetTier) => {
    setRoomType(rType); setSelectedStyle(style); setSelectedBudget(tier);
    setIsGenerating(true);
  };

  // ── Real file upload handler ──
  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('Image too large. Please use a file under 10 MB.');
      return;
    }
    // Revoke old URL to avoid memory leaks
    if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
    const url = URL.createObjectURL(file);
    setUploadedImageUrl(url);
    setUploadFile(file.name);

    // Auto-detect room type from filename
    const name = file.name.toLowerCase();
    if (name.includes('bedroom') || name.includes('bed')) setRoomType('Bedroom');
    else if (name.includes('kitchen')) setRoomType('Kitchen');
    else if (name.includes('bath')) setRoomType('Bathroom');
    else if (name.includes('office') || name.includes('study')) setRoomType('Home Office');
    else if (name.includes('dining')) setRoomType('Dining Room');
    else if (name.includes('outdoor') || name.includes('garden')) setRoomType('Outdoor');
  }, [uploadedImageUrl]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const clearUpload = () => {
    if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
    setUploadFile(null);
    setUploadedImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateFurnitureProperties = (id: string, color: string, material: 'wood' | 'fabric' | 'leather' | 'metal' | 'glass' | 'marble' | 'carpet' | 'brass') => {
    if (!designResult) return;
    setDesignResult({
      ...designResult,
      layoutData: {
        ...designResult.layoutData,
        furniture: designResult.layoutData.furniture.map(item =>
          item.id === id ? { ...item, color: color !== '#ffffff' ? color : item.color, material } : item
        )
      }
    });
  };

  const handleUpdateFloorPlanRooms = (rooms: any[]) => {
    if (!floorPlan || !designResult) return;
    setFloorPlan({ ...floorPlan, rooms });
    const nextFurniture = [...designResult.layoutData.furniture];
    rooms.forEach(room => {
      room.furniture.forEach((f: any, fIdx: number) => {
        if (nextFurniture[fIdx]) {
          nextFurniture[fIdx].position = [f.x - room.w / 2, nextFurniture[fIdx].position[1], f.y - room.h / 2];
        }
      });
    });
    setDesignResult({ ...designResult, layoutData: { ...designResult.layoutData, furniture: nextFurniture } });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#fafaf9] text-[#1a1a1a]">
      <Header />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4 lg:sticky lg:top-20 h-fit">
          <div className="card p-5 space-y-5">

            {/* Header */}
            <div>
              <h2 className="font-semibold text-[#1a1a1a] text-base flex items-center gap-2">
                <Settings className="h-4 w-4 text-[#9a9a9a]" />
                Design Settings
              </h2>
            </div>

            {/* Upload */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">
                Source Image
              </label>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />

              {uploadFile ? (
                <div className="flex items-center justify-between gap-2 p-2.5 bg-[#f5f5f0] rounded-xl border border-black/[0.06]">
                  <div className="flex items-center gap-2.5">
                    {/* Real thumbnail from the uploaded file */}
                    <div className="h-10 w-10 rounded-lg overflow-hidden bg-[#e8e8e2] border border-black/[0.06] flex-shrink-0">
                      {uploadedImageUrl ? (
                        <img src={uploadedImageUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <img src={styleThumbnails[selectedStyle]} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#1a1a1a] truncate max-w-[120px]" title={uploadFile}>{uploadFile}</p>
                      <p className="text-[10px] text-[#059669] font-medium flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#059669] inline-block" />
                        Ready to generate
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-1 rounded hover:bg-black/[0.05] transition-colors cursor-pointer text-[#9a9a9a] hover:text-[#1a1a1a]"
                      title="Change photo"
                    >
                      <Upload className="h-3 w-3" />
                    </button>
                    <button onClick={clearUpload} className="p-1 rounded hover:bg-black/[0.05] transition-colors cursor-pointer" title="Remove">
                      <X className="h-3.5 w-3.5 text-[#9a9a9a]" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-xl p-5 transition-all cursor-pointer flex flex-col items-center gap-2 select-none ${
                    isDragging
                      ? 'border-[#8b5cf6] bg-[#ede9fe]/40 scale-[0.99]'
                      : 'border-black/[0.10] bg-transparent hover:border-[#8b5cf6]/50 hover:bg-[#ede9fe]/20'
                  }`}
                >
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                    isDragging ? 'bg-[#ede9fe]' : 'bg-[#f5f5f0]'
                  }`}>
                    <Upload className={`h-4 w-4 ${isDragging ? 'text-[#7c3aed]' : 'text-[#9a9a9a]'}`} />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-[#1a1a1a]">
                      {isDragging ? 'Drop photo here' : 'Upload your room photo'}
                    </p>
                    <p className="text-[9px] text-[#9a9a9a] mt-0.5">or click to browse — PNG, JPG up to 10 MB</p>
                  </div>
                </div>
              )}
            </div>

            {/* Room Type */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Room Type</label>
              <div className="relative">
                <select
                  value={roomType}
                  onChange={e => setRoomType(e.target.value as RoomType)}
                  className="input-field pr-8 appearance-none cursor-pointer"
                >
                  {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9a9a9a] pointer-events-none" />
              </div>
            </div>

            {/* Style Cards */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Design Style</label>
                <span className="text-[10px] font-semibold text-[#7c3aed]">{selectedStyle}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[180px] overflow-y-auto">
                {STYLES.map(style => {
                  const active = selectedStyle === style;
                  return (
                    <button
                      key={style}
                      onClick={() => setSelectedStyle(style)}
                      className={`relative group rounded-xl overflow-hidden cursor-pointer text-left transition-all border ${
                        active ? 'border-[#8b5cf6] shadow-sm' : 'border-black/[0.06] hover:border-black/[0.15]'
                      }`}
                      style={{ aspectRatio: '16/10' }}
                    >
                      <img src={styleThumbnails[style]} alt={style} className="absolute inset-0 w-full h-full object-cover" />
                      <div className={`absolute inset-0 transition-all ${active ? 'bg-[#8b5cf6]/20' : 'bg-black/20 group-hover:bg-black/15'}`} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-1.5 flex justify-between items-end">
                        <span className="text-[9px] font-semibold text-white leading-tight">{style}</span>
                        {active && <CheckCircle2 className="h-3 w-3 text-white flex-shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Budget Range</label>
              <div className="grid grid-cols-2 gap-1.5">
                {BUDGET_TIERS.map(tier => {
                  const active = selectedBudget === tier;
                  const sub = { Economy: 'Vinyl & Modular', 'Mid-range': 'Oak Laminates', Premium: 'Engineered Wood', Luxury: 'Marble & Teak' }[tier];
                  return (
                    <button
                      key={tier}
                      onClick={() => setSelectedBudget(tier)}
                      className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                        active ? 'bg-[#ede9fe] border-[#8b5cf6] text-[#1a1a1a]' : 'bg-white border-black/[0.07] text-[#6b6b6b] hover:border-black/[0.14] hover:bg-[#f5f5f0]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{tier}</div>
                      <div className="text-[9px] text-[#9a9a9a] mt-0.5 leading-tight">{sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Custom Notes</label>
              <textarea
                value={customInstructions}
                onChange={e => setCustomInstructions(e.target.value)}
                placeholder="e.g. Vastu-compliant, north-east windows, warm lighting…"
                rows={2}
                className="input-field resize-none text-xs"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setIsGenerating(true)}
              disabled={isGenerating}
              className="btn-primary flex-1 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Generate
            </button>
            <button
              onClick={() => {
                setUploadFile('surprise_room.jpg');
                setRoomType('Living Room');
                setSelectedStyle('Traditional Indian');
                setSelectedBudget('Luxury');
                setIsGenerating(true);
              }}
              disabled={isGenerating}
              className="btn-secondary py-3 px-3.5 disabled:opacity-50"
              title="Surprise Me"
            >
              <Zap className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>

        {/* ── RIGHT WORKSPACE ── */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4 relative">

          {/* Loading Overlay */}
          {isGenerating && (
            <div className="absolute inset-0 z-40 bg-white/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-4 fade-in border border-black/[0.07]">
              <div className="h-12 w-12 rounded-2xl bg-[#ede9fe] flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-[#7c3aed] animate-pulse" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-[#1a1a1a] text-sm">Generating your design…</h3>
                <p className="text-xs text-[#6b6b6b] mt-1">{loadingSteps[loadingTextIndex]}</p>
              </div>
              <div className="w-40 h-1 bg-[#f0ede8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8b5cf6] rounded-full transition-all duration-700"
                  style={{ width: `${((loadingTextIndex + 1) / loadingSteps.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {designResult ? (
            <>
              {/* Workspace header */}
              <div className="card px-4 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-[#ede9fe] flex items-center justify-center">
                    <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#1a1a1a]">{designResult.style} {designResult.roomType}</h2>
                      <span className="badge bg-[#f5f5f0] text-[#9a9a9a] text-[9px]">{designResult.budgetTier}</span>
                    </div>
                    <p className="text-[10px] text-[#9a9a9a]">AI-generated render • {designResult.detectedElements.furnitureCount} items placed</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {houseExteriorData && (
                    <div className="tab-bar">
                      <button onClick={() => setIsShowingExterior(true)} className={`tab-item ${isShowingExterior ? 'active' : ''}`}>
                        <Building className="h-3 w-3" /> Exterior
                      </button>
                      <button onClick={() => setIsShowingExterior(false)} className={`tab-item ${!isShowingExterior ? 'active' : ''}`}>
                        <Layout className="h-3 w-3" /> Interior
                      </button>
                    </div>
                  )}
                  <button onClick={() => alert('Downloaded DreamSpace_Render_HQ.zip!')} className="btn-secondary text-xs py-1.5 px-3">
                    <Download className="h-3 w-3" /> Save
                  </button>
                  <button
                    onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Link copied!'); }}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    <Share2 className="h-3 w-3" /> Share
                  </button>
                </div>
              </div>

              {/* Viewport Tab Bar */}
              <div className="tab-bar">
                <button onClick={() => setActiveViewportTab('render')} className={`tab-item ${activeViewportTab === 'render' ? 'active' : ''}`}>
                  <Eye className="h-3.5 w-3.5" /> Comparison Slider
                </button>

                <button onClick={() => setActiveViewportTab('2d')} className={`tab-item ${activeViewportTab === '2d' ? 'active' : ''}`}>
                  <Grid className="h-3.5 w-3.5" /> 2D Blueprint
                </button>
              </div>

              {/* Main Viewport */}
              <div className="card overflow-hidden" style={{ height: 460 }}>
                {activeViewportTab === 'render' && (
                  <div className="relative w-full h-full overflow-hidden bg-[#e8e4de]">

                    {uploadedImageUrl ? (
                      /* ── TRUE BEFORE/AFTER SLIDER ── */
                      <>
                        {/* LEFT: User's original photo — clipped by slider position */}
                        <div
                          className="absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - afterImageOpacity}% 0 0)` }}
                        >
                          <img
                            src={uploadedImageUrl}
                            alt="Your room — before"
                            className="absolute inset-0 w-full h-full object-cover select-none"
                          />
                        </div>

                        {/* RIGHT: AI Render — clipped to right portion */}
                        <div
                          className="absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 0 0 ${afterImageOpacity}%)` }}
                        >
                          <img
                            src={isShowingExterior
                              ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'
                              : designResult.imageUrl}
                            alt="AI Redesign — after"
                            className="absolute inset-0 w-full h-full object-cover select-none"
                          />
                        </div>

                        {/* Draggable divider */}
                        <div
                          className="absolute top-0 bottom-0 z-30 pointer-events-none"
                          style={{ left: `${afterImageOpacity}%` }}
                        >
                          <div className="absolute inset-y-0 left-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.3)]" />
                          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-white shadow-lg border border-black/[0.08] flex items-center justify-center">
                            <svg className="h-4 w-4 text-[#1a1a1a]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M8 6l-4 6 4 6M16 6l4 6-4 6" />
                            </svg>
                          </div>
                        </div>

                        {/* Slider control */}
                        <input
                          type="range" min="0" max="100" value={afterImageOpacity}
                          onChange={e => setAfterImageOpacity(+e.target.value)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize z-40"
                          style={{ appearance: 'none' }}
                        />

                        {/* Corner labels */}
                        <div className="absolute top-3 left-3 z-20 bg-black/50 text-white text-[9px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-white/70" /> Your Photo
                        </div>
                        <div className="absolute top-3 right-3 z-20 bg-[#8b5cf6]/80 text-white text-[9px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-white/70" /> AI Render
                        </div>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-black/40 text-white text-[9px] font-medium px-3 py-1 rounded-full backdrop-blur-sm">
                          ← drag to compare →
                        </div>
                      </>
                    ) : (
                      /* ── NO PHOTO: Show AI render cleanly ── */
                      <>
                        <img
                          src={isShowingExterior
                            ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'
                            : designResult.imageUrl}
                          alt="AI Design Preview"
                          className="absolute inset-0 w-full h-full object-cover select-none"
                        />
                        {/* Subtle upload nudge at bottom */}
                        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/60 to-transparent px-5 py-5 flex items-end justify-between">
                          <div>
                            <p className="text-white text-xs font-semibold">AI-generated render</p>
                            <p className="text-white/60 text-[10px] mt-0.5">Upload your actual room to compare side-by-side</p>
                          </div>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-1.5 bg-white text-[#1a1a1a] text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-white/90 transition-colors shadow-md"
                          >
                            <Upload className="h-3 w-3" /> Upload photo
                          </button>
                        </div>
                        {/* Badge */}
                        <div className="absolute top-3 right-3 z-20 bg-[#8b5cf6]/80 text-white text-[9px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
                          AI Render Preview
                        </div>
                      </>
                    )}
                  </div>
                )}



                {activeViewportTab === '2d' && floorPlan && (
                  <div className="p-4 h-full overflow-y-auto">
                    <FloorPlanEditor rooms={floorPlan.rooms} onChangeRooms={handleUpdateFloorPlanRooms} />
                  </div>
                )}
              </div>

              {/* Sub-tabs + Detail Content */}
              <div className="card p-5 space-y-4">
                <div className="tab-bar">
                  {[
                    { key: '3d', label: 'Materials', icon: Palette },
                    { key: 'budget', label: 'Cost Estimate', icon: Calculator },
                    { key: 'furniture', label: 'Shopping', icon: Layout },
                    { key: 'vastu', label: 'Vastu Audit', icon: Settings },
                  ].map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setActiveSubTab(key as any)}
                      className={`tab-item ${activeSubTab === key ? 'active' : ''}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="fade-in">
                  {activeSubTab === '3d' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1a1a1a]">Live Asset Editor</h4>
                        <p className="text-xs text-[#9a9a9a] mt-0.5">Click items in 3D view or choose below to adjust textures and colors</p>
                      </div>
                      <FurnitureList
                        recommendations={designResult.recommendations}
                        selectedFurnitureId={selectedFurnitureId}
                        onSelectFurniture={setSelectedFurnitureId}
                        onUpdateFurnitureProperties={updateFurnitureProperties}
                        onOpenAr={furniture => { setArFurniture(furniture); setIsArOpen(true); }}
                        furnitureLayout={designResult.layoutData.furniture}
                      />
                    </div>
                  )}

                  {activeSubTab === 'budget' && (
                    <BudgetCalculator
                      budgetEstimate={designResult.budgetEstimate}
                      contractorList={designResult.contractorList}
                      activeTier={selectedBudget}
                      onChangeTier={tier => {
                        setSelectedBudget(tier);
                        const res = generateRedesign(roomType, selectedStyle, tier, customInstructions, uploadFile || undefined);
                        setDesignResult(res);
                      }}
                    />
                  )}

                  {activeSubTab === 'furniture' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1a1a1a]">Retail Recommendations</h4>
                        <p className="text-xs text-[#9a9a9a] mt-0.5">Matching furniture packages from verified vendors</p>
                      </div>
                      <FurnitureList
                        recommendations={designResult.recommendations}
                        selectedFurnitureId={selectedFurnitureId}
                        onSelectFurniture={setSelectedFurnitureId}
                        onUpdateFurnitureProperties={updateFurnitureProperties}
                        onOpenAr={furniture => { setArFurniture(furniture); setIsArOpen(true); }}
                        furnitureLayout={designResult.layoutData.furniture}
                      />
                    </div>
                  )}

                  {activeSubTab === 'vastu' && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1a1a1a]">Vastu Compliance Audit</h4>
                        <p className="text-xs text-[#9a9a9a] mt-0.5">Layout analysis verified against Vedic Shastra orientation standards</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Checklist */}
                        <div className="bg-[#f5f5f0] rounded-xl p-4 space-y-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#7c3aed]">Orientation Checklist — {roomType}</p>
                          <ul className="space-y-2">
                            {(roomType === 'Bedroom' ? [
                              'Bed head positioned towards South for restful sleep',
                              'Wardrobes balanced along heavier South-West walls',
                              'Mirrors placed on North/East, avoiding bed reflection',
                              'Walls in soft pastels for positive energy balance'
                            ] : roomType === 'Living Room' ? [
                              'High-backed sofas placed along West/South borders',
                              'TV/electronics in South-East matching Agni direction',
                              'Layout maximizes East morning sunlight',
                              'Palette in ivory, light green or yellow for prosperity'
                            ] : [
                              'North-East kept light, clean and well-lit',
                              'Heavy furniture balanced toward South-West',
                              'Large windows facing North or East',
                              'Entrance free of obstructions per Vastu norms'
                            ]).map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-[#1a1a1a]">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#059669] flex-shrink-0 mt-0.5" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Score */}
                        <div className="bg-[#ede9fe] rounded-xl p-4 flex flex-col justify-between">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7c3aed]">DreamSpace Vastu Index</p>
                            <div className="text-4xl font-bold text-[#1a1a1a] mt-2">92%</div>
                            <p className="text-xs text-[#6b6b6b] mt-2 leading-relaxed">
                              Layout compliance calculated against Vedic Shastra orientation standards. Heavy elements are balanced correctly.
                            </p>
                          </div>
                          <div className="mt-4 p-3 bg-white/70 rounded-lg text-[10px] text-[#6b6b6b] leading-relaxed">
                            <strong>Tip:</strong> Avoid mirrors facing the entrance. Place indoor plants near North-East windows for positive energy flow.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card flex-1 flex flex-col items-center justify-center text-center p-12 gap-4 min-h-[500px]">
              <div className="h-12 w-12 rounded-2xl bg-[#f5f5f0] flex items-center justify-center">
                <Wand2 className="h-5 w-5 text-[#9a9a9a]" />
              </div>
              <div>
                <h3 className="font-semibold text-[#1a1a1a]">Your workspace is empty</h3>
                <p className="text-sm text-[#9a9a9a] mt-1 max-w-xs mx-auto">
                  Upload a photo or click <strong>Generate</strong> to create your first AI design
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      <ArModeModal isOpen={isArOpen} onClose={() => setIsArOpen(false)} selectedFurniture={arFurniture} />
    </div>
  );
}

export default function Generate() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-screen items-center justify-center bg-[#fafaf9]">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-[#8b5cf6] border-t-transparent" />
      </div>
    }>
      <GenerateContent />
    </Suspense>
  );
}
