'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import RoomVisualizer from '@/components/RoomVisualizer';
import { generate3DLayout, handleChatAssistant, DesignResult } from '@/utils/mockAI';
import { MessageSquare, Send, Sparkles, Compass, Lightbulb, Hammer } from 'lucide-react';

export default function Assistant() {
  const [layout, setLayout] = useState<DesignResult['layoutData']>(() => generate3DLayout('Modern', 'Bedroom'));
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string }>>([{
    sender: 'assistant',
    text: "Hello! I'm your AI Architecture Assistant. I can help refine this layout in real-time.\n\nTry asking me to:\n• 'Add a plant to the corner'\n• 'Change the floor to dark wood'\n• 'Paint walls meadow green'\n• 'Is this room Vastu-friendly?'"
  }]);
  const [inputValue, setInputValue] = useState('');

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInputValue('');
    setTimeout(() => {
      const response = handleChatAssistant(text, layout);
      setMessages(prev => [...prev, { sender: 'assistant', text: response.message }]);
      if (response.commands?.length) {
        let nextLayout = { ...layout, furniture: [...layout.furniture] };
        response.commands.forEach(cmd => {
          if (cmd.action === 'add' && cmd.item) {
            nextLayout.furniture = [...nextLayout.furniture, cmd.item];
          } else if (cmd.action === 'remove' && cmd.targetId) {
            nextLayout.furniture = nextLayout.furniture.filter(f => f.id !== cmd.targetId);
          } else if (cmd.action === 'update_color' && cmd.value) {
            if (cmd.targetId === 'wall') nextLayout = { ...nextLayout, wallColor: cmd.value };
            else if (cmd.targetId === 'floor') nextLayout = { ...nextLayout, floorColor: cmd.value };
          } else if (cmd.action === 'update_floor' && cmd.value) {
            nextLayout = { ...nextLayout, floorType: cmd.value as 'wood' | 'tile' | 'carpet' };
          }
        });
        setLayout(nextLayout);
      }
    }, 700);
  };

  const chips = [
    { label: 'Is this Vastu-friendly?', icon: Compass },
    { label: 'Paint walls meadow green', icon: Lightbulb },
    { label: 'Add a decorative plant', icon: Sparkles },
    { label: 'Change flooring to marble', icon: Hammer },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#fafaf9] text-[#1a1a1a]">
      <Header />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 h-[calc(100vh-3.5rem)] overflow-hidden">

        {/* Chat Panel */}
        <div className="lg:col-span-5 border-r border-black/[0.06] flex flex-col bg-white">

          <div className="px-5 py-4 border-b border-black/[0.06] flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-[#ede9fe] flex items-center justify-center flex-shrink-0">
              <MessageSquare className="h-4 w-4 text-[#7c3aed]" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1a1a1a]">AI Architect Assistant</h2>
              <span className="text-[10px] text-[#059669] flex items-center gap-1 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" /> Vastu & Structural Model Online
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                <div className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-[#1a1a1a] text-white rounded-tr-sm'
                    : 'bg-[#f5f5f0] text-[#1a1a1a] rounded-tl-sm border border-black/[0.06]'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 pb-2 pt-3 border-t border-black/[0.06]">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[#9a9a9a] mb-2">Quick suggestions</p>
            <div className="flex flex-wrap gap-1.5">
              {chips.map((chip, i) => {
                const Icon = chip.icon;
                return (
                  <button key={i} onClick={() => handleSend(chip.label)}
                    className="flex items-center gap-1 py-1 px-2 rounded-full bg-[#f5f5f0] border border-black/[0.07] hover:border-[#8b5cf6]/40 hover:bg-[#ede9fe]/50 text-[10px] font-medium text-[#6b6b6b] hover:text-[#7c3aed] transition-all cursor-pointer"
                  >
                    <Icon className="h-2.5 w-2.5" /> {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={e => { e.preventDefault(); handleSend(inputValue); }} className="p-4 border-t border-black/[0.06] flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Ask to add furniture, change paint, check Vastu…"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary px-3.5 py-2">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* 3D Viewer */}
        <div className="lg:col-span-7 bg-[#f5f5f0] flex flex-col relative">
          <div className="absolute top-3 right-3 z-30 bg-white/90 backdrop-blur border border-black/[0.07] rounded-full px-3 py-1 text-[10px] font-medium text-[#6b6b6b] flex items-center gap-1.5 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7c3aed] animate-pulse" />
            3D canvas updates dynamically
          </div>
          <div className="flex-1 p-4">
            <RoomVisualizer layoutData={layout} selectedFurnitureId={selectedFurnitureId} onSelectFurniture={setSelectedFurnitureId} />
          </div>
        </div>

      </main>
    </div>
  );
}
