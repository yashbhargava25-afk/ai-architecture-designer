'use client';

import Header from '@/components/Header';
import Link from 'next/link';
import { Sparkles, Calculator, Layers, Plus, Calendar, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const projects = [
    { id: 'p1', name: 'Cozy Scandinavian Bedroom', type: 'Room Redesign', style: 'Scandinavian', budget: 'Premium', date: '2 hours ago', image: '/images/scandinavian_bedroom.png', cost: '₹1,85,000' },
    { id: 'p2', name: 'Japandi Modern Living Room', type: 'Room Redesign', style: 'Japandi', budget: 'Mid-range', date: '1 day ago', image: '/images/japandi_living.png', cost: '₹1,20,000' },
    { id: 'p3', name: 'Luxury Indian Penthouse Lounge', type: 'Developer Plan', style: 'Traditional Indian', budget: 'Luxury', date: '3 days ago', image: '/images/traditional_indian.png', cost: '₹4,50,000' },
  ];

  const stats = [
    { label: 'Active Projects', value: '3', icon: Layers, color: 'text-[#7c3aed]', bg: 'bg-[#ede9fe]' },
    { label: 'Renders Generated', value: '24', icon: Sparkles, color: 'text-[#d97706]', bg: 'bg-amber-50' },
    { label: 'Total Estimates', value: '₹7.55L', icon: Calculator, color: 'text-[#059669]', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#fafaf9] text-[#1a1a1a]">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1a1a1a]">My Projects</h1>
            <p className="text-sm text-[#6b6b6b] mt-0.5">Manage and create designs for your spaces</p>
          </div>
          <Link href="/generate" className="btn-primary text-sm px-4 py-2.5 w-fit">
            <Plus className="h-4 w-4" />
            New Design
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="card p-5 flex items-center gap-4">
                <div className={`h-10 w-10 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#1a1a1a]">{stat.value}</div>
                  <div className="text-xs text-[#9a9a9a]">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Projects Grid */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#1a1a1a] mb-4">Recent Redesigns</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => (
              <div key={project.id} className="card overflow-hidden group hover:shadow-md transition-shadow">
                <div className="relative aspect-video bg-[#f5f5f0] overflow-hidden">
                  <img src={project.image} alt={project.name} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />
                  <span className="absolute top-2.5 right-2.5 text-[9px] font-semibold text-white bg-black/40 backdrop-blur px-2 py-0.5 rounded-full">
                    {project.style}
                  </span>
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#9a9a9a]">{project.type}</span>
                    <h3 className="font-semibold text-[#1a1a1a] text-sm mt-0.5 group-hover:text-[#7c3aed] transition-colors">{project.name}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#6b6b6b]">
                    <span className="flex items-center gap-1"><Calculator className="h-3 w-3 text-[#9a9a9a]" />{project.cost}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3 text-[#9a9a9a]" />{project.date}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-black/[0.06]">
                    <span className="text-[9px] font-medium text-[#9a9a9a] bg-[#f5f5f0] px-2 py-0.5 rounded-full">{project.budget}</span>
                    <Link href={`/generate?preset=${project.id}`} className="flex items-center gap-1 text-xs font-semibold text-[#7c3aed] hover:text-[#6d28d9] transition-colors">
                      Open Room <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-5 flex gap-4 items-start group hover:shadow-md transition-shadow">
            <div className="h-10 w-10 rounded-xl bg-[#ede9fe] flex items-center justify-center flex-shrink-0">
              <Sparkles className="h-5 w-5 text-[#7c3aed]" />
            </div>
            <div>
              <h3 className="font-semibold text-[#1a1a1a]">Architecture AI Chat</h3>
              <p className="text-xs text-[#6b6b6b] mt-1 mb-3 leading-relaxed">Ask Vastu compliance questions, plan wall placements, and get structural lighting advice via chat.</p>
              <Link href="/assistant" className="flex items-center gap-1 text-xs font-semibold text-[#7c3aed] hover:text-[#6d28d9] transition-colors">
                Start chatting <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
          <div className="card p-5 flex gap-4 items-start group hover:shadow-md transition-shadow">
            <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
              <Layers className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-[#1a1a1a]">Property Developer Mode</h3>
              <p className="text-xs text-[#6b6b6b] mt-1 mb-3 leading-relaxed">Generate full multi-apartment towers, residential enclaves, and commercial office grid layouts.</p>
              <Link href="/developer" className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                Design townships <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
