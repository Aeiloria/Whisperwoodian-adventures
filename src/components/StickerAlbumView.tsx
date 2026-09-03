import React, { useState } from 'react';
import { CanopySticker, PlacedSticker, StickerCategory, StickerRarity } from '../types';
import { CANOPY_STICKERS, RARITY_INFO } from '../data/stickers';
import { soundService } from '../services/audioService';
import {
  Sparkles,
  BookOpen,
  Filter,
  Layers,
  RotateCcw,
  RotateCw,
  Trash2,
  CheckCircle,
  HelpCircle,
  Eye,
  Plus,
  Compass,
  Award,
  Feather,
  Info,
  X,
  Search,
  Sparkle
} from 'lucide-react';

interface StickerAlbumViewProps {
  unlockedStickerIds: string[];
  placedStickers: PlacedSticker[];
  onUnlockSticker: (stickerId: string) => void;
  onUpdatePlacedStickers: (stickers: PlacedSticker[]) => void;
  onClose?: () => void;
}

export const StickerAlbumView: React.FC<StickerAlbumViewProps> = ({
  unlockedStickerIds,
  placedStickers,
  onUnlockSticker,
  onUpdatePlacedStickers,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'scrapbook' | 'catalog' | 'perks'>('scrapbook');
  const [categoryFilter, setCategoryFilter] = useState<'all' | StickerCategory | 'unlocked' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSticker, setSelectedSticker] = useState<CanopySticker | null>(null);
  const [activePlacedId, setActivePlacedId] = useState<string | null>(null);
  const [stickerToPlace, setStickerToPlace] = useState<CanopySticker | null>(null);
  const [recentDiscovery, setRecentDiscovery] = useState<CanopySticker | null>(null);

  // Filter stickers
  const filteredStickers = CANOPY_STICKERS.filter(s => {
    const isUnlocked = unlockedStickerIds.includes(s.id);
    if (categoryFilter === 'unlocked' && !isUnlocked) return false;
    if (categoryFilter === 'locked' && isUnlocked) return false;
    if (categoryFilter === 'flora' && s.category !== 'flora') return false;
    if (categoryFilter === 'fauna' && s.category !== 'fauna') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.lore.toLowerCase().includes(q) ||
        s.discoverySource.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const unlockedCount = CANOPY_STICKERS.filter(s => unlockedStickerIds.includes(s.id)).length;
  const totalCount = CANOPY_STICKERS.length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);

  // Handle clicking on the scrapbook parchment to place selected sticker
  const handleParchmentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stickerToPlace) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(8, Math.min(92, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    const randomRotation = Math.floor(Math.random() * 20) - 10;
    const newPlaced: PlacedSticker = {
      instanceId: `sticker_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      stickerId: stickerToPlace.id,
      x,
      y,
      rotation: randomRotation,
      scale: 1,
    };

    onUpdatePlacedStickers([...placedStickers, newPlaced]);
    soundService.playSfx('sticker_stick');
    setStickerToPlace(null);
  };

  // Remove a placed sticker
  const handlePeelSticker = (instanceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundService.playSfx('sticker_peel');
    onUpdatePlacedStickers(placedStickers.filter(p => p.instanceId !== instanceId));
    if (activePlacedId === instanceId) {
      setActivePlacedId(null);
    }
  };

  // Rotate a placed sticker
  const handleRotateSticker = (instanceId: string, deltaDegrees: number, e: React.MouseEvent) => {
    e.stopPropagation();
    soundService.playSfx('click');
    onUpdatePlacedStickers(
      placedStickers.map(p => {
        if (p.instanceId !== instanceId) return p;
        let newRot = p.rotation + deltaDegrees;
        if (newRot > 45) newRot = -45;
        if (newRot < -45) newRot = 45;
        return { ...p, rotation: newRot };
      })
    );
  };

  // Auto-arrange all unlocked stickers neatly on the page
  const handleAutoArrange = () => {
    soundService.playSfx('sparkle');
    const unlockedStickers = CANOPY_STICKERS.filter(s => unlockedStickerIds.includes(s.id));
    
    // Grid positions on the double page (2 columns x 4 rows per page)
    const positions = [
      { x: 18, y: 22, r: -4 },
      { x: 38, y: 24, r: 6 },
      { x: 62, y: 20, r: -5 },
      { x: 82, y: 23, r: 4 },
      { x: 16, y: 50, r: 5 },
      { x: 37, y: 48, r: -6 },
      { x: 63, y: 52, r: 4 },
      { x: 84, y: 49, r: -3 },
      { x: 20, y: 78, r: -5 },
      { x: 40, y: 76, r: 4 },
      { x: 61, y: 80, r: -4 },
      { x: 81, y: 77, r: 7 },
    ];

    const newPlaced: PlacedSticker[] = unlockedStickers.slice(0, positions.length).map((s, idx) => ({
      instanceId: `auto_${s.id}_${idx}`,
      stickerId: s.id,
      x: positions[idx].x,
      y: positions[idx].y,
      rotation: positions[idx].r,
      scale: 1,
    }));

    onUpdatePlacedStickers(newPlaced);
  };

  // Clear all placed stickers
  const handleClearScrapbook = () => {
    soundService.playSfx('sticker_peel');
    onUpdatePlacedStickers([]);
    setActivePlacedId(null);
  };

  // Discover / unlock a sticker manually if testing or studying
  const handleDiscoverSticker = (sticker: CanopySticker, e: React.MouseEvent) => {
    e.stopPropagation();
    if (unlockedStickerIds.includes(sticker.id)) return;
    onUnlockSticker(sticker.id);
    soundService.playSfx('sparkle');
    setRecentDiscovery(sticker);
  };

  return (
    <div className="flex flex-col h-full bg-[#131b0c] text-[#fefae0] rounded-2xl overflow-hidden select-none">
      
      {/* Top Banner: Collection Progress & Tabs */}
      <div className="px-5 py-3.5 bg-[#283618] border-b border-[#606c38]/60 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#131b0c] border border-[#dda15e] flex items-center justify-center text-lg shadow-inner">
            🌸
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">Canopy Sticker Album</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#dda15e] text-[#131b0c] font-black uppercase">
                Field Journal Lore
              </span>
            </div>
            <p className="text-[11px] text-[#dda15e]/90 italic">
              Decorative botanical & zoological specimens discovered across the Whisperwood canopy.
            </p>
          </div>
        </div>

        {/* Collection Stats Bar */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-[#131b0c]/80 px-3 py-1.5 rounded-xl border border-[#606c38]/60">
            <Award className="w-4 h-4 text-amber-400" />
            <div className="flex flex-col">
              <span className="text-[10px] text-[#dda15e] font-bold uppercase tracking-wider">Discovered</span>
              <span className="text-xs font-mono font-bold text-[#fefae0]">
                {unlockedCount} / {totalCount} ({completionPercent}%)
              </span>
            </div>
            <div className="w-16 h-2 bg-[#1a2410] rounded-full overflow-hidden border border-[#606c38]/80 ml-1">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-400 transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          {/* Sub-view switcher */}
          <div className="flex items-center gap-1 bg-[#131b0c] p-1 rounded-xl border border-[#606c38]/60">
            <button
              onClick={() => {
                soundService.playSfx('click');
                setActiveTab('scrapbook');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'scrapbook'
                  ? 'bg-[#dda15e] text-[#131b0c] shadow-sm font-black'
                  : 'text-[#fefae0]/70 hover:text-[#fefae0]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Scrapbook Page</span>
            </button>

            <button
              onClick={() => {
                soundService.playSfx('click');
                setActiveTab('catalog');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-[#dda15e] text-[#131b0c] shadow-sm font-black'
                  : 'text-[#fefae0]/70 hover:text-[#fefae0]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Specimen Index</span>
            </button>

            <button
              onClick={() => {
                soundService.playSfx('click');
                setActiveTab('perks');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'perks'
                  ? 'bg-[#dda15e] text-[#131b0c] shadow-sm font-black'
                  : 'text-[#fefae0]/70 hover:text-[#fefae0]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Canopy Perks</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
        
        {/* SUBVIEW 1: SCRAPBOOK DOUBLE-PAGE CANVAS */}
        {activeTab === 'scrapbook' && (
          <div className="flex flex-col gap-4 flex-1">
            
            {/* Scrapbook Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#283618]/70 rounded-xl border border-[#606c38]/40 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#dda15e] flex items-center gap-1">
                  <Feather className="w-3.5 h-3.5" />
                  <span>Interactive Journal Leaf:</span>
                </span>
                <span className="text-[#fefae0]/80">
                  {stickerToPlace
                    ? `Click anywhere on the parchment to place "${stickerToPlace.name}"!`
                    : 'Tap an earned sticker below, then click on the page to attach it.'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {stickerToPlace && (
                  <button
                    onClick={() => setStickerToPlace(null)}
                    className="px-2.5 py-1 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-600/40 text-[11px] font-bold"
                  >
                    Cancel Placement
                  </button>
                )}
                <button
                  onClick={handleAutoArrange}
                  className="px-2.5 py-1 rounded-lg bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] border border-[#606c38] text-[11px] font-bold transition"
                  title="Auto arrange stickers on the journal page"
                >
                  Auto-Arrange
                </button>
                <button
                  onClick={handleClearScrapbook}
                  className="px-2.5 py-1 rounded-lg bg-[#1a2410] hover:bg-rose-950 text-rose-300 border border-rose-800/40 text-[11px] font-bold transition flex items-center gap-1"
                  title="Clear all stickers from the page"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear Page</span>
                </button>
              </div>
            </div>

            {/* Vintage Journal Double-Page Parchment Canvas */}
            <div
              onClick={handleParchmentClick}
              className={`relative w-full h-[420px] rounded-2xl border-4 border-[#3d2b1f] shadow-2xl overflow-hidden transition-all select-none cursor-${
                stickerToPlace ? 'crosshair ring-4 ring-[#dda15e]/60' : 'default'
              }`}
              style={{
                backgroundColor: '#f5ecd7',
                backgroundImage: `
                  radial-gradient(#c7b299 1px, transparent 1px),
                  linear-gradient(to right, rgba(139, 90, 43, 0.08) 1px, transparent 1px)
                `,
                backgroundSize: '24px 24px, 100% 32px',
                boxShadow: 'inset 0 0 40px rgba(78, 52, 28, 0.4), 0 10px 25px rgba(0,0,0,0.6)',
              }}
            >
              {/* Journal Spine / Crease in the Center */}
              <div className="absolute top-0 bottom-0 left-1/2 -ml-3 w-6 bg-gradient-to-r from-black/15 via-black/25 to-black/10 pointer-events-none z-10" />
              
              {/* Left Page Washi Tape Decor */}
              <div className="absolute -top-1 left-8 w-16 h-5 bg-amber-200/80 rotate-2 border border-amber-400/40 shadow-sm pointer-events-none z-10" />
              <div className="absolute -top-1 right-8 w-16 h-5 bg-emerald-200/80 -rotate-2 border border-emerald-400/40 shadow-sm pointer-events-none z-10" />
              
              {/* Vintage Corner Stamp */}
              <div className="absolute top-3 left-4 text-[10px] font-serif tracking-widest text-[#785c40]/70 uppercase pointer-events-none">
                ✦ Folio VII — Upper Canopy Flora & Fauna Specimen Plate
              </div>
              <div className="absolute top-3 right-4 text-[10px] font-serif tracking-widest text-[#785c40]/70 uppercase pointer-events-none">
                Whisperwood Sanctuary Field Journal ✦
              </div>

              {/* Watermark in Left & Right Centers */}
              <div className="absolute left-[20%] top-[40%] text-6xl opacity-10 pointer-events-none select-none">
                🌿
              </div>
              <div className="absolute right-[20%] top-[40%] text-6xl opacity-10 pointer-events-none select-none">
                🦋
              </div>

              {/* Empty state prompt if no stickers placed */}
              {placedStickers.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-6">
                  <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#8c6b4d] flex items-center justify-center text-2xl text-[#8c6b4d] mb-2">
                    ✨
                  </div>
                  <h4 className="font-serif-jrpg font-bold text-base text-[#4a3525]">Your Canopy Scrapbook is Fresh & Ready</h4>
                  <p className="text-xs text-[#785c40] max-w-md mt-1">
                    Select any discovered sticker from your collection ribbon below and stamp it onto this field parchment to build your canopy journal!
                  </p>
                </div>
              )}

              {/* Placed Stickers on Canvas */}
              {placedStickers.map(placed => {
                const sticker = CANOPY_STICKERS.find(s => s.id === placed.stickerId);
                if (!sticker) return null;
                const isSelected = activePlacedId === placed.instanceId;

                return (
                  <div
                    key={placed.instanceId}
                    onClick={e => {
                      e.stopPropagation();
                      soundService.playSfx('click');
                      setActivePlacedId(isSelected ? null : placed.instanceId);
                    }}
                    className="absolute cursor-pointer group z-20"
                    style={{
                      left: `${placed.x}%`,
                      top: `${placed.y}%`,
                      transform: `translate(-50%, -50%) rotate(${placed.rotation}deg) scale(${placed.scale})`,
                      transition: 'transform 0.15s ease',
                    }}
                  >
                    {/* Die-Cut Sticker Graphic */}
                    <div
                      className={`relative flex items-center justify-center p-2 rounded-2xl transition-transform group-hover:scale-105 ${
                        isSelected ? 'ring-2 ring-amber-600 ring-offset-2 ring-offset-[#f5ecd7]' : ''
                      }`}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '2.5px solid #ffffff',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.22), 0 1px 3px rgba(0,0,0,0.12)',
                      }}
                    >
                      {/* Inner colorful badge */}
                      <div
                        className="w-14 h-14 rounded-xl flex flex-col items-center justify-center p-1 relative overflow-hidden"
                        style={{
                          backgroundColor: `${sticker.accentColor}18`,
                          border: `1.5px solid ${sticker.accentColor}80`,
                        }}
                      >
                        {/* Shimmer glaze overlay */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent pointer-events-none" />
                        <span className="text-2xl drop-shadow">{sticker.icon}</span>
                        <span
                          className="text-[8px] font-black font-mono tracking-tight uppercase truncate max-w-[52px] mt-0.5"
                          style={{ color: sticker.accentColor }}
                        >
                          {sticker.name.split(' ')[0]}
                        </span>
                      </div>
                    </div>

                    {/* Floating Controls when Sticker is Tapped/Selected */}
                    {isSelected && (
                      <div
                        onClick={e => e.stopPropagation()}
                        className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#131b0c] text-[#fefae0] px-2 py-1 rounded-xl shadow-xl border border-[#dda15e] flex items-center gap-1.5 z-30 whitespace-nowrap"
                      >
                        <button
                          onClick={e => handleRotateSticker(placed.instanceId, -15, e)}
                          title="Rotate Left (-15°)"
                          className="p-1 hover:bg-[#283618] rounded text-[#dda15e]"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        <button
                          onClick={e => handleRotateSticker(placed.instanceId, 15, e)}
                          title="Rotate Right (+15°)"
                          className="p-1 hover:bg-[#283618] rounded text-[#dda15e]"
                        >
                          <RotateCw className="w-3 h-3" />
                        </button>
                        <span className="w-px h-3 bg-[#606c38]" />
                        <button
                          onClick={() => setSelectedSticker(sticker)}
                          title="Inspect Lore"
                          className="p-1 hover:bg-[#283618] rounded text-sky-300"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                        <button
                          onClick={e => handlePeelSticker(placed.instanceId, e)}
                          title="Peel Off to Tray"
                          className="p-1 hover:bg-rose-950 rounded text-rose-300"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Drawer: Earned Stickers Ribbon to Drag/Place */}
            <div className="bg-[#1a2410] p-3.5 rounded-2xl border border-[#606c38]/60 shadow-md">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <h4 className="font-serif-jrpg font-bold text-xs text-[#dda15e] uppercase tracking-wider">
                    My Discovered Canopy Stickers ({unlockedCount})
                  </h4>
                </div>
                <span className="text-[11px] text-[#fefae0]/70 italic">
                  Tap any sticker to arm your stamp, then click anywhere on the page above.
                </span>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin">
                {CANOPY_STICKERS.filter(s => unlockedStickerIds.includes(s.id)).map(sticker => {
                  const isArmed = stickerToPlace?.id === sticker.id;

                  return (
                    <button
                      key={sticker.id}
                      onClick={() => {
                        soundService.playSfx('click');
                        setStickerToPlace(isArmed ? null : sticker);
                      }}
                      className={`flex flex-col items-center gap-1 p-2 rounded-2xl shrink-0 transition-all border ${
                        isArmed
                          ? 'bg-[#dda15e] text-[#131b0c] border-[#fefae0] scale-105 shadow-lg shadow-[#dda15e]/30 font-bold'
                          : 'bg-[#131b0c] hover:bg-[#283618] text-[#fefae0] border-[#606c38]/60'
                      }`}
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm border"
                        style={{
                          backgroundColor: `${sticker.accentColor}25`,
                          borderColor: `${sticker.accentColor}70`,
                        }}
                      >
                        {sticker.icon}
                      </div>
                      <span className="text-[10px] font-bold truncate max-w-[70px]">
                        {sticker.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* SUBVIEW 2: SPECIMEN INDEX & DISCOVERY CATALOG */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#283618] p-3 rounded-2xl border border-[#606c38]/50">
              
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: `All (${CANOPY_STICKERS.length})`, icon: '✨' },
                  { id: 'flora', label: '🌿 Canopy Flora (8)', icon: '🌿' },
                  { id: 'fauna', label: '🦋 Canopy Fauna (8)', icon: '🦋' },
                  { id: 'unlocked', label: `⭐ Discovered (${unlockedCount})`, icon: '⭐' },
                  { id: 'locked', label: `🔒 Undiscovered (${totalCount - unlockedCount})`, icon: '🔒' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      soundService.playSfx('click');
                      setCategoryFilter(tab.id as any);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                      categoryFilter === tab.id
                        ? 'bg-[#dda15e] text-[#131b0c] shadow-sm font-black'
                        : 'bg-[#131b0c]/80 text-[#fefae0]/80 hover:text-[#fefae0] hover:bg-[#1a2410]'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#dda15e]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search flora & fauna..."
                  className="pl-8 pr-3 py-1 bg-[#131b0c] border border-[#606c38] rounded-xl text-xs text-[#fefae0] placeholder-[#fefae0]/40 focus:outline-none focus:border-[#dda15e] w-44 sm:w-56"
                />
              </div>
            </div>

            {/* Sticker Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredStickers.map(sticker => {
                const isUnlocked = unlockedStickerIds.includes(sticker.id);
                const rarity = RARITY_INFO[sticker.rarity] || RARITY_INFO.common;

                return (
                  <div
                    key={sticker.id}
                    onClick={() => {
                      soundService.playSfx('click');
                      setSelectedSticker(sticker);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                      isUnlocked
                        ? 'bg-[#1a2410] hover:bg-[#283618] border-[#606c38] hover:border-[#dda15e] shadow-md hover:scale-[1.02]'
                        : 'bg-[#131b0c]/60 border-dashed border-[#606c38]/40 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {/* Top Row: Rarity Tag & Category */}
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${rarity.bg} ${rarity.border} ${rarity.color}`}>
                        {sticker.rarity.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-bold text-[#dda15e] uppercase flex items-center gap-1">
                        {sticker.category === 'flora' ? '🌿 Flora' : '🦋 Fauna'}
                      </span>
                    </div>

                    {/* Sticker Die-Cut Art Preview */}
                    <div className="flex items-center justify-center my-2 py-3">
                      {isUnlocked ? (
                        <div
                          className="relative p-2.5 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                          style={{
                            backgroundColor: '#ffffff',
                            border: '3px solid #ffffff',
                            boxShadow: `0 6px 16px ${sticker.accentColor}40`,
                          }}
                        >
                          <div
                            className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl relative overflow-hidden"
                            style={{
                              backgroundColor: `${sticker.accentColor}20`,
                              border: `1.5px solid ${sticker.accentColor}80`,
                            }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent pointer-events-none" />
                            <span className="drop-shadow-sm">{sticker.icon}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[#131b0c] border-2 border-dashed border-[#606c38]/60 flex flex-col items-center justify-center text-center p-2">
                          <HelpCircle className="w-6 h-6 text-[#606c38]" />
                          <span className="text-[8px] text-[#dda15e]/70 font-mono mt-1">Undiscovered</span>
                        </div>
                      )}
                    </div>

                    {/* Name & Discovery Source */}
                    <div className="mt-1">
                      <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0] truncate">
                        {isUnlocked ? sticker.name : '??? Hidden Specimen'}
                      </h4>
                      <p className="text-[11px] text-[#dda15e]/90 mt-0.5 line-clamp-2">
                        {isUnlocked ? sticker.flavorText : `Hint: ${sticker.hint}`}
                      </p>
                    </div>

                    {/* Footer: Action button or Passive perk */}
                    <div className="mt-3 pt-2.5 border-t border-[#606c38]/40 flex items-center justify-between text-xs">
                      {isUnlocked ? (
                        <div className="flex items-center gap-1 text-[11px] text-emerald-300 font-medium">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span className="truncate">{sticker.passiveBonus.title}</span>
                        </div>
                      ) : (
                        <button
                          onClick={e => handleDiscoverSticker(sticker, e)}
                          className="w-full py-1.5 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#dda15e] border border-[#dda15e]/40 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>Study Clue & Uncover</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* SUBVIEW 3: ACTIVE CANOPY PASSIVE PERKS */}
        {activeTab === 'perks' && (
          <div className="space-y-4">
            
            {/* Header info */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#283618] via-[#1a2410] to-[#283618] border border-[#dda15e]/60 shadow-lg">
              <h3 className="font-serif-jrpg font-bold text-base text-[#dda15e] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Cumulative Canopy Resonance Bonuses</span>
              </h3>
              <p className="text-xs text-[#fefae0]/85 mt-1 leading-relaxed">
                Every rare canopy flora and fauna sticker you collect bestows permanent passive enhancements to your team’s foraging yields, tranquility, speed, and recovery.
              </p>
            </div>

            {/* List of active perks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CANOPY_STICKERS.map(sticker => {
                const isUnlocked = unlockedStickerIds.includes(sticker.id);

                return (
                  <div
                    key={sticker.id}
                    className={`p-3.5 rounded-2xl border flex items-center gap-3.5 transition ${
                      isUnlocked
                        ? 'bg-[#1a2410] border-emerald-500/50 shadow-sm'
                        : 'bg-[#131b0c]/50 border-dashed border-[#606c38]/40 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border ${
                        isUnlocked
                          ? 'bg-[#283618] border-[#dda15e]/60'
                          : 'bg-[#131b0c] border-[#606c38]/40'
                      }`}
                    >
                      {isUnlocked ? sticker.icon : '🔒'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif-jrpg font-bold text-xs text-[#fefae0] truncate">
                          {sticker.passiveBonus.title}
                        </h4>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                          isUnlocked ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50' : 'bg-[#131b0c] text-[#606c38]'
                        }`}>
                          {isUnlocked ? 'Active' : 'Locked'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#dda15e]/90 mt-0.5">
                        {sticker.passiveBonus.description}
                      </p>
                      <span className="text-[10px] text-[#fefae0]/50 italic block mt-0.5 truncate">
                        Source: {sticker.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

      </div>

      {/* --- STICKER DETAIL INSPECTION MODAL --- */}
      {selectedSticker && (
        <div className="fixed inset-0 z-50 bg-[#131b0c]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#1a2410] border-2 border-[#dda15e] rounded-3xl p-6 shadow-2xl space-y-4 text-[#fefae0]">
            
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-16 h-16 rounded-2xl bg-white border-2 border-white flex items-center justify-center text-3xl shadow-lg"
                  style={{
                    boxShadow: `0 0 20px ${selectedSticker.accentColor}50`,
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${selectedSticker.accentColor}25` }}
                  >
                    {selectedSticker.icon}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif-jrpg font-bold text-base text-[#fefae0]">{selectedSticker.name}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase bg-[#dda15e] text-[#131b0c]">
                      {selectedSticker.category}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold" style={{ color: selectedSticker.accentColor }}>
                    {selectedSticker.rarity.toUpperCase()} CANOPY SPECIMEN
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedSticker(null)}
                className="p-1.5 rounded-xl bg-[#131b0c] hover:bg-[#283618] text-[#dda15e] border border-[#606c38]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Lore and Botanical Quotes */}
            <div className="bg-[#131b0c] p-3.5 rounded-2xl border border-[#606c38]/60 space-y-2">
              <p className="text-xs font-serif italic text-[#dda15e]">
                {selectedSticker.flavorText}
              </p>
              <p className="text-xs text-[#fefae0]/85 leading-relaxed">
                {selectedSticker.lore}
              </p>
            </div>

            {/* Discovery Notes & Passive Bonus */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#283618] border border-[#606c38]/60">
                <span className="text-[#dda15e] font-bold">Discovery Habitat:</span>
                <span className="text-[#fefae0] text-right font-medium max-w-[260px] truncate">
                  {selectedSticker.discoverySource}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-300 block text-xs">
                    {selectedSticker.passiveBonus.title}
                  </span>
                  <span className="text-[11px] text-[#fefae0]/85">
                    {selectedSticker.passiveBonus.description}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              {unlockedStickerIds.includes(selectedSticker.id) ? (
                <button
                  onClick={() => {
                    soundService.playSfx('sticker_stick');
                    setStickerToPlace(selectedSticker);
                    setActiveTab('scrapbook');
                    setSelectedSticker(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#dda15e] hover:bg-[#c68e4c] text-[#131b0c] font-black text-xs transition flex items-center gap-1.5 shadow-md"
                >
                  <Sparkle className="w-4 h-4" />
                  <span>Stick to Scrapbook Page</span>
                </button>
              ) : (
                <button
                  onClick={e => {
                    handleDiscoverSticker(selectedSticker, e);
                    setSelectedSticker(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#dda15e] border border-[#dda15e] font-bold text-xs transition flex items-center gap-1.5 shadow-md"
                >
                  <Compass className="w-4 h-4" />
                  <span>Uncover & Discover</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Celebratory Discovery Toast */}
      {recentDiscovery && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1a2410] border-2 border-amber-400 p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <div className="text-3xl p-2 bg-white rounded-xl shadow">
            {recentDiscovery.icon}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-amber-300 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Canopy Sticker Discovered!</span>
            </div>
            <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">{recentDiscovery.name}</h4>
            <span className="text-[10px] text-[#dda15e]">Added to Field Journal Album</span>
          </div>
          <button
            onClick={() => setRecentDiscovery(null)}
            className="p-1 hover:bg-[#283618] rounded text-[#dda15e] ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};
