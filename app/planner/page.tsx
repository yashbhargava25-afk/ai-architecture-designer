'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import FloorPlanEditor from '@/components/FloorPlanEditor';
import { generateCustomHousePlan, FloorPlanResult } from '@/utils/mockAI';
import { Layout, Grid, Settings, Wand2, Download, Share2 } from 'lucide-react';

export default function PlannerPage() {
  const [width, setWidth] = useState(40);
  const [length, setLength] = useState(60);
  const [floors, setFloors] = useState(1);
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [livingRooms, setLivingRooms] = useState(1);
  const [kitchens, setKitchens] = useState(1);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [floorPlan, setFloorPlan] = useState<FloorPlanResult | null>(null);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const plan = generateCustomHousePlan(width, length, floors, {
        bedrooms,
        bathrooms,
        living: livingRooms,
        kitchen: kitchens
      });
      setFloorPlan(plan);
      setIsGenerating(false);
    }, 800);
  };

  const handleUpdateFloorPlanRooms = (rooms: any[]) => {
    if (!floorPlan) return;
    setFloorPlan({ ...floorPlan, rooms });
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
                House Specifications
              </h2>
            </div>

            {/* Plot Dimensions */}
            <div className="space-y-3">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Plot Dimensions (ft)</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Width</label>
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="input-field text-sm"
                    min={10}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Length</label>
                  <input
                    type="number"
                    value={length}
                    onChange={(e) => setLength(Number(e.target.value))}
                    className="input-field text-sm"
                    min={10}
                  />
                </div>
              </div>
            </div>

            {/* Floors */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Total Floors</label>
              <input
                type="number"
                value={floors}
                onChange={(e) => setFloors(Number(e.target.value))}
                className="input-field text-sm"
                min={1}
                max={5}
              />
            </div>

            {/* Rooms */}
            <div className="space-y-3">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Room Requirements</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Bedrooms</label>
                  <input
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="input-field text-sm"
                    min={0}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Bathrooms</label>
                  <input
                    type="number"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="input-field text-sm"
                    min={0}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Living Rooms</label>
                  <input
                    type="number"
                    value={livingRooms}
                    onChange={(e) => setLivingRooms(Number(e.target.value))}
                    className="input-field text-sm"
                    min={0}
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6b6b6b] mb-1 block">Kitchens</label>
                  <input
                    type="number"
                    value={kitchens}
                    onChange={(e) => setKitchens(Number(e.target.value))}
                    className="input-field text-sm"
                    min={0}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-primary flex-1 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Wand2 className="h-3.5 w-3.5" />
              {isGenerating ? 'Generating...' : 'Generate Layout'}
            </button>
          </div>
        </aside>

        {/* ── RIGHT WORKSPACE ── */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-[#1a1a1a]">Architecture Planner</h1>
              <p className="text-sm text-[#6b6b6b]">Generated {floorPlan ? `${bedrooms}BHK` : 'Blueprint'} Layout</p>
            </div>
            {floorPlan && (
              <div className="flex gap-2">
                <button className="btn-secondary text-xs py-1.5 px-3">
                  <Download className="h-3 w-3" /> Save PDF
                </button>
                <button className="btn-secondary text-xs py-1.5 px-3">
                  <Share2 className="h-3 w-3" /> Share
                </button>
              </div>
            )}
          </div>

          <div className="tab-bar">
            <button className="tab-item active">
              <Grid className="h-3.5 w-3.5" /> 2D Blueprint
            </button>
            <button className="tab-item text-[#9a9a9a] cursor-not-allowed" title="Coming soon">
              <Layout className="h-3.5 w-3.5" /> 3D Exterior (Soon)
            </button>
          </div>

          <div className="card overflow-hidden bg-[#f5f5f0]" style={{ height: 600 }}>
            {isGenerating ? (
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <div className="relative h-16 w-16">
                  <div className="absolute inset-0 rounded-full border-2 border-black/[0.05]" />
                  <div className="absolute inset-0 rounded-full border-2 border-[#8b5cf6] border-t-transparent animate-spin" />
                </div>
                <p className="text-sm font-semibold text-[#1a1a1a]">Calculating architectural constraints...</p>
                <p className="text-xs text-[#9a9a9a]">Optimizing room placements for {width}x{length} grid</p>
              </div>
            ) : floorPlan ? (
              <div className="h-full w-full p-4 overflow-auto">
                <FloorPlanEditor rooms={floorPlan.rooms} onChangeRooms={handleUpdateFloorPlanRooms} />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
                <div className="h-12 w-12 rounded-2xl bg-white border border-black/[0.07] flex items-center justify-center shadow-sm">
                  <Grid className="h-5 w-5 text-[#9a9a9a]" />
                </div>
                <p className="text-sm font-semibold text-[#1a1a1a]">Ready to design</p>
                <p className="text-xs text-[#9a9a9a] max-w-xs">
                  Enter your plot measurements and room requirements on the left, then click Generate to create an AI floor plan.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
