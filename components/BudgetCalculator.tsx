'use client';

import { useState } from 'react';
import { BudgetTier } from '@/utils/mockAI';
import { Calculator, Download, Receipt, Hammer, Landmark, ShieldCheck } from 'lucide-react';

interface BudgetCalculatorProps {
  budgetEstimate: {
    items: Array<{ category: string; description: string; quantity: number; unit: string; rate: number; total: number }>;
    totalEstimate: number;
  };
  contractorList: {
    materials: Array<{ name: string; category: string; quantity: number; unit: string; rate: number; total: number }>;
    totalMaterial: number;
    totalLabor: number;
  };
  activeTier: BudgetTier;
  onChangeTier: (tier: BudgetTier) => void;
}

export default function BudgetCalculator({ budgetEstimate, contractorList, activeTier, onChangeTier }: BudgetCalculatorProps) {
  const [downloading, setDownloading] = useState(false);

  const tiers = [
    { name: 'Economy', desc: 'Vinyl & modular panels' },
    { name: 'Mid-range', desc: 'Oak & laminates' },
    { name: 'Premium', desc: 'Engineered oak & smart' },
    { name: 'Luxury', desc: 'Marble & teak brass' }
  ] as const;

  const stats = [
    { label: 'Total Renovation', value: `₹${budgetEstimate.totalEstimate.toLocaleString('en-IN')}`, icon: Calculator, color: 'text-[#7c3aed]', bg: 'bg-[#ede9fe]' },
    { label: 'Material Cost', value: `₹${contractorList.totalMaterial.toLocaleString('en-IN')}`, icon: Landmark, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Labour Cost', value: `₹${contractorList.totalLabor.toLocaleString('en-IN')}`, icon: Hammer, color: 'text-[#059669]', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-5">
      {/* Tier switcher */}
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a]">Renovation Quality</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tiers.map(t => (
            <button
              key={t.name}
              onClick={() => onChangeTier(t.name)}
              className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                activeTier === t.name
                  ? 'bg-[#ede9fe] border-[#8b5cf6] text-[#1a1a1a]'
                  : 'bg-white border-black/[0.07] text-[#6b6b6b] hover:border-black/[0.14] hover:bg-[#f5f5f0]'
              }`}
            >
              <div className="text-xs font-semibold">{t.name}</div>
              <div className="text-[9px] text-[#9a9a9a] mt-0.5">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-[#f5f5f0] rounded-xl p-4 flex items-center gap-3 border border-black/[0.05]">
              <div className={`h-9 w-9 rounded-lg ${s.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-[10px] text-[#9a9a9a]">{s.label}</p>
                <p className="text-base font-bold text-[#1a1a1a]">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Estimate */}
        <div className="bg-white rounded-xl border border-black/[0.07] p-4">
          <h4 className="text-xs font-semibold text-[#1a1a1a] flex items-center gap-1.5 mb-3">
            <Receipt className="h-3.5 w-3.5 text-[#7c3aed]" /> Renovation Estimate
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] text-[#9a9a9a] font-semibold uppercase tracking-wider text-[9px]">
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {budgetEstimate.items.map((item, i) => (
                  <tr key={i} className="hover:bg-[#f5f5f0] transition-colors">
                    <td className="py-2.5 text-[#1a1a1a] font-medium">{item.category}</td>
                    <td className="py-2.5 text-right text-[#6b6b6b]">{item.quantity} {item.unit}</td>
                    <td className="py-2.5 text-right font-semibold text-[#1a1a1a]">₹{item.total.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contractor */}
        <div className="bg-white rounded-xl border border-black/[0.07] p-4">
          <h4 className="text-xs font-semibold text-[#1a1a1a] flex items-center gap-1.5 mb-3">
            <Hammer className="h-3.5 w-3.5 text-amber-600" /> Contractor Material Sheet
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] text-[#9a9a9a] font-semibold uppercase tracking-wider text-[9px]">
                  <th className="py-2">Material</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {contractorList.materials.map((mat, i) => (
                  <tr key={i} className="hover:bg-[#f5f5f0] transition-colors">
                    <td className="py-2.5 text-[#1a1a1a] font-medium">{mat.name}</td>
                    <td className="py-2.5 text-right text-[#6b6b6b]">{mat.quantity} {mat.unit}</td>
                    <td className="py-2.5 text-right font-semibold text-[#1a1a1a]">₹{mat.total.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-[#f5f5f0] rounded-xl border border-black/[0.05]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-[#059669] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[#6b6b6b] leading-relaxed">
            Estimates are based on local wholesale construction indices. Material sheet is structured for direct contractor handoff.
          </p>
        </div>
        <button
          onClick={() => { setDownloading(true); setTimeout(() => { setDownloading(false); alert('Downloaded DreamSpace_AI_Estimate.pdf!'); }, 1200); }}
          disabled={downloading}
          className="btn-primary text-xs whitespace-nowrap flex-shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          {downloading ? 'Compiling…' : 'Download Invoice PDF'}
        </button>
      </div>
    </div>
  );
}
