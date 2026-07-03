'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { parsePinterestMoodboard, PinterestMoodboardResult } from '@/utils/mockAI';
import { Upload, Compass, Palette, CheckCircle, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Inspiration() {
  const router = useRouter();
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PinterestMoodboardResult | null>(null);

  const handleUploadClick = () => {
    setUploadedFiles(['inspiration_1.jpg', 'inspiration_2.jpg']);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setResult(parsePinterestMoodboard(2));
    }, 1500);
  };

  const handleApplyPalette = () => {
    if (!result) return;
    // Go to generate with Japandi prefilled from inspiration moodboard
    router.push(`/generate?type=room&surprise=true&style=${result.parsedStyle}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col items-center justify-center">
        {/* Header */}
        <div className="text-center max-w-xl mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 px-3 py-1 text-xs font-semibold text-pink-400 mb-4">
            <Compass className="h-3 w-3 animate-spin" />
            <span>Pinterest Inspiration Match</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Pinterest Inspiration Matching</h1>
          <p className="text-gray-400 text-sm">
            Upload moodboard photos or layout screenshots. Our AI extracts color schemes, styles, and furniture designs to build matching rooms.
          </p>
        </div>

        {/* Upload Container */}
        {!result && !loading ? (
          <div
            onClick={handleUploadClick}
            className="w-full max-w-xl border-2 border-dashed border-white/10 rounded-2xl p-12 hover:border-pink-500/50 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-4 bg-slate-900/30 glow-glow"
          >
            <div className="p-4 rounded-full bg-white/5 text-gray-400">
              <Upload className="h-8 w-8 text-pink-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-base">Drag & drop your inspiration images</h3>
              <p className="text-xs text-gray-400 mt-1">Supports screenshots, moodboards, or camera snapshots</p>
            </div>
            <button className="px-4 py-2 bg-pink-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-pink-400 transition-all cursor-pointer">
              Choose Inspiration Files
            </button>
          </div>
        ) : loading ? (
          <div className="w-full max-w-md rounded-2xl glass-panel p-8 border-white/5 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-pink-500 mx-auto" />
            <h3 className="font-bold text-white text-base">Analyzing inspiration aesthetics...</h3>
            <p className="text-xs text-gray-500">Extracting color palettes, material types, and furniture curves</p>
          </div>
        ) : (
          result && (
            <div className="w-full max-w-2xl rounded-2xl glass-panel p-6 sm:p-8 border-white/10 space-y-6 glow-glow">
              {/* Output Style */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-pink-500/20 bg-pink-500/5">
                <div>
                  <span className="text-[10px] text-pink-400 font-bold uppercase tracking-widest block">Matched Aesthetic Style</span>
                  <h3 className="text-xl font-bold text-white mt-1">{result.parsedStyle} Design</h3>
                </div>
                <button
                  onClick={handleApplyPalette}
                  className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg bg-white text-slate-950 font-bold hover:bg-gray-100 transition-colors text-xs cursor-pointer shadow"
                >
                  Generate Matching Rooms
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Color Palette Extraction */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Palette className="h-4 w-4 text-pink-400" />
                  Extracted Color Palette
                </h4>
                <div className="flex items-center gap-2">
                  {result.primaryColors.map((color, i) => (
                    <div key={`p-${i}`} className="flex-1 text-center">
                      <div className="h-10 rounded-lg border border-white/10 mb-1" style={{ backgroundColor: color }} />
                      <span className="font-mono text-[9px] text-gray-500">{color}</span>
                    </div>
                  ))}
                  {result.secondaryColors.map((color, i) => (
                    <div key={`s-${i}`} className="flex-1 text-center">
                      <div className="h-10 rounded-lg border border-white/10 mb-1" style={{ backgroundColor: color }} />
                      <span className="font-mono text-[9px] text-gray-500">{color}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Furniture curve elements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30">
                  <h4 className="text-xs font-bold text-white mb-3">Extracted Design Features</h4>
                  <ul className="space-y-2 text-xs text-gray-400">
                    {result.furniturePreferences.map((pref, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                        {pref}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30">
                  <h4 className="text-xs font-bold text-white mb-3">Style Affinity Tags</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {result.extractedTags.map((tag, i) => (
                      <span key={i} className="text-[10px] font-semibold text-gray-300 bg-white/5 border border-white/5 px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center pt-4 border-t border-white/5">
                <button
                  onClick={() => {
                    setResult(null);
                    setUploadedFiles([]);
                  }}
                  className="text-xs font-bold text-gray-400 hover:text-white transition-colors"
                >
                  Upload different inspirations
                </button>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
