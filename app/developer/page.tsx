'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { generateDeveloperProperty, DeveloperProjectResult } from '@/utils/mockAI';
import { Layers, Building, Home, Trees, Briefcase, Calculator, ShieldCheck, Download } from 'lucide-react';

export default function Developer() {
  const [activeType, setActiveType] = useState<'apartment' | 'villas' | 'township' | 'commercial'>('apartment');
  const [result, setResult] = useState<DeveloperProjectResult>(() => generateDeveloperProperty('apartment'));
  const [loading, setLoading] = useState(false);

  const handleGenerate = (type: 'apartment' | 'villas' | 'township' | 'commercial') => {
    setActiveType(type);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setResult(generateDeveloperProperty(type));
    }, 600);
  };

  const types = [
    { id: 'apartment', label: 'Urban Apartment Twin Towers', icon: Building, color: 'text-violet-400', desc: 'Stilt + 14 floor core shell layouts' },
    { id: 'villas', label: 'Premium Villa Gated Community', icon: Home, color: 'text-pink-400', desc: 'Luxury duplex / triplex custom plots' },
    { id: 'township', label: 'Integrated Masterplan Township', icon: Trees, color: 'text-emerald-400', desc: 'Mixed-use residential & retail masterplan' },
    { id: 'commercial', label: 'Corporate Office Tech Park', icon: Briefcase, color: 'text-amber-400', desc: 'Double-height commercial floors grid' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400 mb-4">
            <Layers className="h-3 w-3" />
            <span>Developer Mode Enabled (Pro / Corporate License)</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Commercial Property Masterplanning</h1>
          <p className="text-gray-400 mt-1">
            Generate structural layouts, cost reports, and efficiency matrices for real estate developments.
          </p>
        </div>

        {/* Development Category Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {types.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => handleGenerate(t.id as any)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  activeType === t.id
                    ? 'bg-amber-600/10 border-amber-500 text-white shadow'
                    : 'bg-white/5 border-white/5 hover:border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-white/5 ${t.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-bold text-sm text-white">{t.label.split(' ')[0]} {t.label.split(' ')[1] || ''}</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 leading-normal">{t.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Results Workspace */}
        {loading ? (
          <div className="h-[300px] rounded-2xl glass-panel border-white/5 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-400" />
            <span className="text-sm text-gray-400">Compiling structural coordinates and layouts...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overview */}
            <div className="rounded-2xl glass-panel p-6 border-white/5 bg-slate-950/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-1">Generated Masterplan Overview</span>
                  <h2 className="text-xl font-bold text-white">{result.title}</h2>
                  <p className="text-xs text-gray-400 mt-1">Scale: {result.scale}</p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-white/15 p-4 flex flex-col items-end">
                  <span className="text-[10px] text-gray-500 font-semibold uppercase">Total Construction Budget Range</span>
                  <span className="text-lg font-black text-amber-400 mt-1">{result.totalCostEstimate}</span>
                </div>
              </div>
            </div>

            {/* Layouts Grid Table */}
            <div className="rounded-2xl glass-panel border-white/5 p-6 overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Building className="h-4.5 w-4.5 text-amber-400" />
                  Sub-Structure Layout Units
                </h3>
                <span className="text-[10px] text-gray-500">Auto-configured CAD offsets</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400 uppercase tracking-wider font-semibold">
                      <th className="py-2.5">Unit Layout Name</th>
                      <th className="py-2.5">Super Built-Up Area</th>
                      <th className="py-2.5">BHK / Config Ratio</th>
                      <th className="py-2.5 text-right">Floor Plan Efficiency</th>
                      <th className="py-2.5 text-right">Total Units Planned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {result.layouts.map((layout, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 font-semibold text-white">{layout.name}</td>
                        <td className="py-4 text-gray-400">{layout.area}</td>
                        <td className="py-4 text-gray-400">{layout.bhkRatio}</td>
                        <td className="py-4 text-right text-emerald-400 font-bold">{layout.efficiencyRating}</td>
                        <td className="py-4 text-right font-bold text-white">{layout.unitsCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Trust and Download Row */}
            <div className="rounded-xl glass-panel p-4 border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <p className="text-xs text-gray-400 max-w-xl">
                  Layout calculations adhere to model building bylaws. Structural drawings can be downloaded directly in DWG, DXF, or PDF blueprints.
                </p>
              </div>
              <button
                onClick={() => alert("Blueprints downloaded successfully in CAD DXF formats!")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-950 font-bold hover:bg-gray-100 transition-colors text-xs cursor-pointer shadow"
              >
                <Download className="h-3.5 w-3.5" />
                Export blueprints (DWG / PDF)
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
