'use client';

import { useState } from 'react';
import { FloorPlanRoom } from '@/utils/mockAI';
import { Plus, Trash2, Maximize, Move, Layers, Square } from 'lucide-react';

interface FloorPlanEditorProps {
  rooms: FloorPlanRoom[];
  onChangeRooms: (rooms: FloorPlanRoom[]) => void;
}

export default function FloorPlanEditor({ rooms, onChangeRooms }: FloorPlanEditorProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(rooms[0]?.id || null);
  const [selectedFurnitureIndex, setSelectedFurnitureIndex] = useState<number | null>(null);
  const [draggingItem, setDraggingItem] = useState<{ roomId: string, furnIdx: number } | null>(null);

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);

  // Handle room resizing
  const updateRoomDimension = (field: 'w' | 'h', val: number) => {
    if (!selectedRoomId) return;
    const nextRooms = rooms.map(room => {
      if (room.id === selectedRoomId) {
        return { ...room, [field]: Math.max(2, Math.min(15, val)) };
      }
      return room;
    });
    onChangeRooms(nextRooms);
  };

  // Handle dragging furniture positions in SVG 2D space
  const moveFurniture = (roomId: string, index: number, dx: number, dy: number) => {
    const nextRooms = rooms.map(room => {
      if (room.id === roomId) {
        const nextFurniture = [...room.furniture];
        const item = nextFurniture[index];
        // Keep within room borders
        const newX = Math.max(0.2, Math.min(room.w - 0.2, item.x + dx));
        const newY = Math.max(0.2, Math.min(room.h - 0.2, item.y + dy));
        nextFurniture[index] = { ...item, x: parseFloat(newX.toFixed(2)), y: parseFloat(newY.toFixed(2)) };
        return { ...room, furniture: nextFurniture };
      }
      return room;
    });
    onChangeRooms(nextRooms);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingItem) return;
    const svgEl = e.currentTarget;
    const scaleX = 12 / (svgEl.clientWidth || 600);
    const scaleY = 8 / (svgEl.clientHeight || 400);
    
    const dx = e.movementX * scaleX;
    const dy = e.movementY * scaleY;
    
    if (dx !== 0 || dy !== 0) {
      // Map SVG dx/dy to room local dx/dy (because room width renders at 0.9 scale)
      moveFurniture(draggingItem.roomId, draggingItem.furnIdx, dx / 0.9, dy / 0.9);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingItem) {
      setDraggingItem(null);
    }
  };

  // Add new custom furniture
  const addFurniture = (type: string, label: string) => {
    if (!selectedRoomId || !selectedRoom) return;
    const newItem = {
      type,
      x: selectedRoom.w / 2,
      y: selectedRoom.h / 2,
      label
    };
    const nextRooms = rooms.map(room => {
      if (room.id === selectedRoomId) {
        return { ...room, furniture: [...room.furniture, newItem] };
      }
      return room;
    });
    onChangeRooms(nextRooms);
  };

  // Delete furniture
  const removeFurniture = (roomId: string, index: number) => {
    const nextRooms = rooms.map(room => {
      if (room.id === roomId) {
        const nextFurniture = room.furniture.filter((_, idx) => idx !== index);
        return { ...room, furniture: nextFurniture };
      }
      return room;
    });
    onChangeRooms(nextRooms);
    if (selectedRoomId === roomId) {
      setSelectedFurnitureIndex(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 rounded-2xl bg-white p-5 border border-black/[0.07]">
      {/* 2D Interactive SVG Canvas */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold text-[#6b6b6b]">Interactive 2D Blueprint</span>
          <span className="text-[10px] text-[#7c3aed] flex items-center gap-1">
            <Move className="h-3 w-3" />
            Click to select, drag to reposition
          </span>
        </div>

        {/* The SVG Container */}
        <div className="aspect-square sm:aspect-video w-full bg-[#f5f5f0] border border-black/[0.07] rounded-xl relative overflow-hidden flex items-center justify-center p-4">
          <svg
            viewBox="-1 -1 12 8"
            className="w-full h-full text-white select-none max-h-[350px]"
            xmlns="http://www.w3.org/2000/svg"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {/* Draw grid lines */}
            {Array.from({ length: 15 }).map((_, i) => (
              <line
                key={`grid-v-${i}`}
                x1={i}
                y1={-1}
                x2={i}
                y2={9}
                stroke="rgba(0,0,0,0.04)"
                strokeWidth="0.03"
              />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <line
                key={`grid-h-${i}`}
                x1={-1}
                y1={i}
                x2={13}
                y2={i}
                stroke="rgba(0,0,0,0.04)"
                strokeWidth="0.03"
              />
            ))}

            {/* Draw Rooms */}
            {rooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              // Map room sizes to SVG coords (multiplier to spread nicely)
              // Center coordinates dynamically
              const rx = room.x;
              const ry = room.y;
              const rw = room.w * 0.9;
              const rh = room.h * 0.9;

              return (
                <g
                  key={room.id}
                  onClick={() => {
                    setSelectedRoomId(room.id);
                    setSelectedFurnitureIndex(null);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Room Box background */}
                  <rect
                    x={rx}
                    y={ry}
                    width={rw}
                    height={rh}
                    fill={isSelected ? 'rgba(139, 92, 246, 0.07)' : 'rgba(0,0,0,0.01)'}
                    stroke={isSelected ? '#8b5cf6' : '#c9c5be'}
                    strokeWidth={isSelected ? '0.06' : '0.03'}
                    strokeDasharray={isSelected ? '0' : '0.12 0.06'}
                    rx="0.1"
                  />

                  {/* Room Name label */}
                  <text
                    x={rx + rw / 2}
                    y={ry + 0.5}
                    textAnchor="middle"
                    fill={isSelected ? '#1a1a1a' : '#6b6b6b'}
                    fontSize="0.25"
                    fontWeight="bold"
                  >
                    {room.name}
                  </text>
                  <text
                    x={rx + rw / 2}
                    y={ry + 0.8}
                    textAnchor="middle"
                    fill="#9a9a9a"
                    fontSize="0.18"
                  >
                    {room.w}m x {room.h}m
                  </text>

                  {/* Furniture Placed inside Room */}
                  {room.furniture.map((f, fIdx) => {
                    // Map furniture positions relative to room box
                    // local coordinates inside room mapped to parent
                    const fx = rx + (f.x / room.w) * rw;
                    const fy = ry + (f.y / room.h) * rh;
                    const isFurnitureSelected = isSelected && selectedFurnitureIndex === fIdx;

                    return (
                      <g
                        key={`furn-${room.id}-${fIdx}`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          (e.target as Element).setPointerCapture(e.pointerId);
                          setSelectedRoomId(room.id);
                          setSelectedFurnitureIndex(fIdx);
                          setDraggingItem({ roomId: room.id, furnIdx: fIdx });
                        }}
                        onPointerUp={(e) => {
                          (e.target as Element).releasePointerCapture(e.pointerId);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removeFurniture(room.id, fIdx);
                        }}
                        className={isFurnitureSelected ? 'cursor-grabbing' : 'cursor-grab'}
                      >
                        {/* furniture block */}
                        <circle
                          cx={fx}
                          cy={fy}
                          r="0.22"
                          fill={isFurnitureSelected ? '#8b5cf6' : '#e8e4de'}
                          stroke={isFurnitureSelected ? '#7c3aed' : '#c9c5be'}
                          strokeWidth="0.03"
                        />
                        <text
                          x={fx}
                          y={fy + 0.06}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="0.14"
                          fontWeight="600"
                        >
                          {f.label.split(' ')[0]}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Control Panel Settings */}
      <div className="flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-black/[0.06] pt-6 lg:pt-0 lg:pl-6">
        <div>
          <h3 className="font-semibold text-[#1a1a1a] text-sm mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#7c3aed]" />
            Blueprint Elements
          </h3>

          {/* Active Room Select */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a] mb-1.5">
                Active Selected Room
              </label>
              <select
                value={selectedRoomId || ''}
                onChange={(e) => {
                  setSelectedRoomId(e.target.value);
                  setSelectedFurnitureIndex(null);
                }}
                className="input-field"
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            {selectedRoom && (
              <>
                {/* Dimensions Editor */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-[#9a9a9a] mb-1">Width (m)</label>
                    <input
                      type="number"
                      value={selectedRoom.w}
                      onChange={(e) => updateRoomDimension('w', parseInt(e.target.value) || 3)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#9a9a9a] mb-1">Depth (m)</label>
                    <input
                      type="number"
                      value={selectedRoom.h}
                      onChange={(e) => updateRoomDimension('h', parseInt(e.target.value) || 3)}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Add items to blueprint */}
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#9a9a9a] mb-2">
                    Place New Item
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addFurniture('bed', 'Queen Bed')}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-[#f5f5f0] border border-black/[0.08] text-xs font-medium text-[#6b6b6b] rounded-lg hover:border-[#8b5cf6]/40 hover:text-[#7c3aed] cursor-pointer transition-colors"
                    >
                      <Plus className="h-3 w-3" /> Bed
                    </button>
                    <button
                      onClick={() => addFurniture('sofa', '3-Seater Sofa')}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-[#f5f5f0] border border-black/[0.08] text-xs font-medium text-[#6b6b6b] rounded-lg hover:border-[#8b5cf6]/40 hover:text-[#7c3aed] cursor-pointer transition-colors"
                    >
                      <Plus className="h-3 w-3" /> Sofa
                    </button>
                    <button
                      onClick={() => addFurniture('table', 'Coffee Table')}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-[#f5f5f0] border border-black/[0.08] text-xs font-medium text-[#6b6b6b] rounded-lg hover:border-[#8b5cf6]/40 hover:text-[#7c3aed] cursor-pointer transition-colors"
                    >
                      <Plus className="h-3 w-3" /> Table
                    </button>
                    <button
                      onClick={() => addFurniture('wardrobe', 'Wardrobe')}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-[#f5f5f0] border border-black/[0.08] text-xs font-medium text-[#6b6b6b] rounded-lg hover:border-[#8b5cf6]/40 hover:text-[#7c3aed] cursor-pointer transition-colors"
                    >
                      <Plus className="h-3 w-3" /> Wardrobe
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Selected Furniture Actions */}
        {selectedRoom && selectedFurnitureIndex !== null && (
          <div className="mt-6 border-t border-black/[0.06] pt-4">
            <span className="text-[9px] font-semibold uppercase tracking-wider text-[#9a9a9a] block mb-2">
              Selected Item Controls
            </span>
            <div className="flex gap-2">
              <div className="flex-1 flex gap-1 items-center">
                <button
                  onClick={() => moveFurniture(selectedFurnitureIndex, -0.4, 0)}
                  className="p-2 bg-[#f5f5f0] rounded border border-black/[0.08] hover:bg-[#ede9e0] text-xs font-bold text-[#1a1a1a]"
                >
                  ←
                </button>
                <button
                  onClick={() => moveFurniture(selectedFurnitureIndex, 0, -0.4)}
                  className="p-2 bg-[#f5f5f0] rounded border border-black/[0.08] hover:bg-[#ede9e0] text-xs font-bold text-[#1a1a1a]"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveFurniture(selectedFurnitureIndex, 0, 0.4)}
                  className="p-2 bg-[#f5f5f0] rounded border border-black/[0.08] hover:bg-[#ede9e0] text-xs font-bold text-[#1a1a1a]"
                >
                  ↓
                </button>
                <button
                  onClick={() => moveFurniture(selectedFurnitureIndex, 0.4, 0)}
                  className="p-2 bg-[#f5f5f0] rounded border border-black/[0.08] hover:bg-[#ede9e0] text-xs font-bold text-[#1a1a1a]"
                >
                  →
                </button>
              </div>
              <button
                onClick={() => removeFurniture(selectedRoom.id, selectedFurnitureIndex)}
                className="p-2.5 bg-red-50 text-red-500 border border-red-100 rounded-lg hover:bg-red-100 cursor-pointer transition-colors"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </div>
            <span className="text-[9px] text-[#9a9a9a] block mt-2">
              Position Coordinates: X: {selectedRoom.furniture[selectedFurnitureIndex]?.x}m, Y: {selectedRoom.furniture[selectedFurnitureIndex]?.y}m
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
