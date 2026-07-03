'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, LayoutDashboard, Wand2, MessageSquare, ImageIcon, Building2 } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'Projects', icon: LayoutDashboard },
    { href: '/generate', label: 'Design Studio', icon: Wand2 },
    { href: '/planner', label: 'Architecture', icon: Building2 },
    { href: '/assistant', label: 'AI Chat', icon: MessageSquare },
    { href: '/inspiration', label: 'Inspiration', icon: ImageIcon },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/[0.06] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1a1a1a]">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-semibold text-[#1a1a1a] text-sm tracking-tight">
            DreamSpace<span className="text-[#8b5cf6]">AI</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-0.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#f5f5f0] text-[#1a1a1a] font-semibold'
                    : 'text-[#6b6b6b] hover:text-[#1a1a1a] hover:bg-[#f5f5f0]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#8b5cf6]' : 'text-[#9a9a9a]'}`} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 bg-[#ede9fe] text-[#7c3aed] text-xs font-semibold px-2.5 py-1 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7c3aed]" />
            Pro
          </div>
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
            YB
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex items-center justify-around border-t border-black/[0.06] py-1.5 bg-white">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded text-[10px] transition-colors ${
                isActive ? 'text-[#7c3aed] font-semibold' : 'text-[#9a9a9a] hover:text-[#1a1a1a]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{link.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
