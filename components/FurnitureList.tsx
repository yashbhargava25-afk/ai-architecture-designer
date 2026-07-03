'use client';

import { useState } from 'react';
import { ShoppingBag, ArrowUpRight, Palette, Layers, Smartphone, Tag, TrendingDown } from 'lucide-react';
import { Furniture3D } from '@/utils/mockAI';

interface StoreLink {
  store: string;
  url: string;
  price: number;
  logo: string;
}

interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  dimensions: string;
  cost: number;
  image: string;
  storeUrl: string;
  storeLinks?: StoreLink[];
}

interface FurnitureListProps {
  recommendations: FurnitureItem[];
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  onUpdateFurnitureProperties: (id: string, color: string, material: 'wood' | 'fabric' | 'leather' | 'metal' | 'glass' | 'marble' | 'carpet' | 'brass') => void;
  onOpenAr: (furniture: Furniture3D) => void;
  furnitureLayout: Furniture3D[];
}

export default function FurnitureList({ recommendations, selectedFurnitureId, onSelectFurniture, onUpdateFurnitureProperties, onOpenAr, furnitureLayout }: FurnitureListProps) {
  const colorOptions = [
    { name: 'Charcoal', hex: '#374151' },
    { name: 'Sage Green', hex: '#4d7c5e' },
    { name: 'Teak Brown', hex: '#b45309' },
    { name: 'Off-white', hex: '#f5f0e8' },
    { name: 'Deep Blue', hex: '#1e3a8a' },
    { name: 'Crimson', hex: '#b91c1c' },
  ];

  const materialOptions: Array<{ name: string; value: 'wood' | 'fabric' | 'leather' | 'metal' | 'glass' | 'marble' | 'carpet' | 'brass' }> = [
    { name: 'Fabric', value: 'fabric' },
    { name: 'Leather', value: 'leather' },
    { name: 'Oak', value: 'wood' },
    { name: 'Brass', value: 'brass' },
    { name: 'Steel', value: 'metal' },
    { name: 'Marble', value: 'marble' },
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {recommendations.map(item => {
          const isSelected = selectedFurnitureId === item.id;
          const storeLinks = item.storeLinks || [];
          const cheapestStore = storeLinks.length > 0
            ? storeLinks.reduce((a, b) => a.price < b.price ? a : b)
            : null;

          return (
            <div
              key={item.id}
              onClick={() => onSelectFurniture(isSelected ? null : item.id)}
              className={`rounded-xl border cursor-pointer transition-all overflow-hidden ${
                isSelected
                  ? 'border-[#8b5cf6] bg-[#faf8ff] shadow-sm'
                  : 'border-black/[0.07] bg-white hover:border-black/[0.15] hover:shadow-sm'
              }`}
            >
              <div className="p-3 flex gap-3">
                <div className="h-14 w-14 rounded-lg bg-[#f5f5f0] overflow-hidden flex-shrink-0 border border-black/[0.06]">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] text-[#7c3aed] font-bold uppercase tracking-wider">{item.category}</span>
                  <h4 className="text-xs font-semibold text-[#1a1a1a] truncate mt-0.5">{item.name}</h4>
                  <p className="text-[10px] text-[#9a9a9a] mt-0.5">{item.dimensions}</p>
                </div>
              </div>

              <div className="px-3 pb-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5">
                <div>
                  <span className="text-sm font-bold text-[#1a1a1a]">₹{item.cost.toLocaleString('en-IN')}</span>
                  {cheapestStore && cheapestStore.price < item.cost && (
                    <span className="ml-1.5 text-[9px] font-semibold text-[#059669] bg-[#d1fae5] px-1.5 py-0.5 rounded-full">
                      Best: ₹{cheapestStore.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#9a9a9a]">
                  {storeLinks.length > 0 ? `${storeLinks.length} stores` : ''} ↓
                </span>
              </div>

              {isSelected && (
                <div className="border-t border-[#8b5cf6]/20 bg-[#faf8ff]" onClick={e => e.stopPropagation()}>

                  {/* AR Button */}
                  <div className="p-3 pb-0">
                    <button
                      onClick={() => { const match = furnitureLayout.find(f => f.id === item.id); if (match) onOpenAr(match); }}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#1a1a1a] text-white text-[10px] font-semibold hover:bg-[#333] transition-colors cursor-pointer"
                    >
                      <Smartphone className="h-3 w-3" /> Place in Room (AR)
                    </button>
                  </div>

                  {/* Multi-Store Price Comparison */}
                  {storeLinks.length > 0 && (
                    <div className="p-3 pt-3">
                      <p className="text-[9px] font-semibold text-[#9a9a9a] uppercase tracking-wider mb-2 flex items-center gap-1">
                        <Tag className="h-2.5 w-2.5" /> Buy at Best Price
                      </p>
                      <div className="space-y-1.5">
                        {storeLinks
                          .slice()
                          .sort((a, b) => a.price - b.price)
                          .map((link, idx) => (
                          <a
                            key={link.store}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                            className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-[10px] font-medium transition-all hover:shadow-sm group ${
                              idx === 0
                                ? 'border-[#059669]/30 bg-[#f0fdf4] text-[#065f46] hover:border-[#059669]'
                                : 'border-black/[0.08] bg-white text-[#4b5563] hover:border-[#8b5cf6]/40 hover:text-[#7c3aed]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base leading-none">{link.logo}</span>
                              <span className="font-semibold">{link.store}</span>
                              {idx === 0 && (
                                <span className="text-[8px] font-bold text-[#059669] bg-[#bbf7d0] px-1 py-0.5 rounded-full flex items-center gap-0.5">
                                  <TrendingDown className="h-2 w-2" /> BEST
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <span className={`font-bold ${idx === 0 ? 'text-[#059669]' : 'text-[#1a1a1a]'}`}>
                                ₹{link.price.toLocaleString('en-IN')}
                              </span>
                              <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Color & Material Controls */}
                  <div className="p-3 space-y-3 border-t border-[#8b5cf6]/10">
                    <div>
                      <p className="text-[9px] font-semibold text-[#9a9a9a] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Palette className="h-2.5 w-2.5" /> Color
                      </p>
                      <div className="flex gap-1.5 flex-wrap">
                        {colorOptions.map(c => (
                          <button key={c.hex} onClick={() => onUpdateFurnitureProperties(item.id, c.hex, 'fabric')}
                            className="h-5 w-5 rounded-full border border-black/[0.12] hover:scale-110 transition-transform cursor-pointer shadow-sm"
                            style={{ backgroundColor: c.hex }} title={c.name} />
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold text-[#9a9a9a] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Layers className="h-2.5 w-2.5" /> Material
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {materialOptions.map(m => (
                          <button key={m.value} onClick={() => onUpdateFurnitureProperties(item.id, '#ffffff', m.value)}
                            className="text-[9px] bg-white border border-black/[0.08] hover:border-[#8b5cf6]/50 hover:text-[#7c3aed] text-[#6b6b6b] font-medium py-0.5 px-2 rounded-full cursor-pointer transition-colors">
                            {m.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
