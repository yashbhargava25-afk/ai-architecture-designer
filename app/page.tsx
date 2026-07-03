'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { ArrowRight, Sparkles, X, Globe, Smartphone } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loggingIn, setLoggingIn] = useState<string | null>(null);

  const stats = [
    { label: 'Designs Created', value: '200M+' },
    { label: 'Designers', value: '15M+' },
    { label: 'User Rating', value: '4.9★' }
  ];

  const handleLoginClick = (provider: string) => {
    setLoggingIn(provider);
    setTimeout(() => {
      setLoggingIn(null);
      setShowLoginModal(false);
      router.push('/generate');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] text-[#1a1a1a] flex flex-col font-sans">
      <Header />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 relative">
        {/* Left: Content */}
        <div className="flex flex-col justify-center px-8 sm:px-14 lg:px-20 py-20 lg:py-0 max-w-2xl">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-1.5 bg-[#ede9fe] text-[#7c3aed] text-xs font-semibold px-3 py-1.5 rounded-full">
              <Sparkles className="h-3 w-3" />
              AI-Powered Interior Design
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-[#1a1a1a] leading-[1.06]">
                Design your dream<br />
                <span className="text-[#8b5cf6]">space</span> in seconds.
              </h1>
              <p className="text-[#6b6b6b] text-lg leading-relaxed max-w-md">
                Upload a photo, choose a style, and watch AI transform your room into a stunning photorealistic render.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowLoginModal(true)}
                className="btn-primary text-sm px-6 py-3.5 group"
              >
                Start designing free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => router.push('/generate?surprise=true')}
                className="btn-secondary text-sm px-5 py-3.5"
              >
                See a demo
              </button>
            </div>

            <div className="flex items-center gap-8 pt-4 border-t border-black/[0.06]">
              {stats.map((stat, i) => (
                <div key={i}>
                  <div className="text-2xl font-bold text-[#1a1a1a]">{stat.value}</div>
                  <div className="text-xs text-[#9a9a9a] mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Image */}
        <div className="hidden lg:block relative bg-[#f0ede8] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#fafaf9]/20 z-10 pointer-events-none" />
          <img
            src="/images/dusk_sunset_room.png"
            alt="DreamSpace AI — Example Interior Render"
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
          {/* Floating badge */}
          <div className="absolute bottom-8 left-8 z-20 bg-white/90 backdrop-blur border border-black/[0.06] rounded-xl px-4 py-3 shadow-md">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#059669] animate-pulse" />
              <span className="text-xs font-semibold text-[#1a1a1a]">AI rendering in real-time</span>
            </div>
            <p className="text-[10px] text-[#9a9a9a] mt-0.5">Trusted by 15M+ design professionals</p>
          </div>
        </div>
      </main>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm fade-in">
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-black/[0.07] shadow-2xl p-8 space-y-6">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#9a9a9a] hover:text-[#1a1a1a] hover:bg-[#f5f5f0] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <p className="text-xs text-[#8b5cf6] font-semibold uppercase tracking-wider">Welcome</p>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mt-1">Sign in to continue</h3>
              <p className="text-sm text-[#6b6b6b] mt-1">Access your DreamSpace AI workspace</p>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => handleLoginClick('Google')}
                disabled={loggingIn !== null}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[#f5f5f0] border border-black/[0.07] hover:bg-[#ede9e0] transition-colors text-sm font-semibold text-[#1a1a1a] cursor-pointer disabled:opacity-60"
              >
                <Globe className="h-4 w-4 text-[#9a9a9a]" />
                {loggingIn === 'Google' ? 'Signing in…' : 'Continue with Google'}
              </button>
              <button
                onClick={() => handleLoginClick('Apple')}
                disabled={loggingIn !== null}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[#f5f5f0] border border-black/[0.07] hover:bg-[#ede9e0] transition-colors text-sm font-semibold text-[#1a1a1a] cursor-pointer disabled:opacity-60"
              >
                <Smartphone className="h-4 w-4 text-[#9a9a9a]" />
                {loggingIn === 'Apple' ? 'Signing in…' : 'Continue with Apple'}
              </button>
              <div className="relative flex items-center justify-center py-1">
                <div className="w-full border-t border-black/[0.07]" />
                <span className="absolute bg-white px-3 text-[10px] text-[#9a9a9a] uppercase tracking-widest">or</span>
              </div>
              <button
                onClick={() => handleLoginClick('Email')}
                disabled={loggingIn !== null}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1a1a1a] text-white hover:bg-[#333] transition-colors text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {loggingIn === 'Email' ? 'Signing in…' : 'Continue with Email'}
              </button>
            </div>

            <p className="text-center text-[10px] text-[#9a9a9a] leading-relaxed">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
