import React, { useState, useEffect, useRef } from 'react';
import { MapZone, MapInteractableNode, Hero, CompanionCat, ConsentThreshold } from '../types';
import { CANONICAL_GUIDE_CREATURES, CONSENT_THRESHOLDS_INFO } from '../data/sanctuary';
import { HeroAvatar } from './HeroAvatar';
import { soundService } from '../services/audioService';
import { 
  Compass, 
  Sparkles, 
  Package, 
  MessageSquare, 
  Skull, 
  ArrowRightCircle, 
  ArrowLeftCircle, 
  Shield, 
  Volume2, 
  VolumeX, 
  Menu, 
  MapPin, 
  Award, 
  Users, 
  Dna,
  Heart,
  ChevronRight,
  Crosshair,
  Feather,
  Radio,
  Layers
} from 'lucide-react';

interface ExplorationViewProps {
  zone: MapZone;
  playerX: number;
  onUpdatePlayerX: (x: number) => void;
  party: Hero[];
  gold: number;
  chronosOrganelles: number;
  activeCat?: CompanionCat;
  activeGuideCreatureId?: string;
  currentConsentThreshold?: ConsentThreshold;
  piezoResonanceLevel?: number;
  collectedNodeIds: string[];
  onTriggerNode: (node: MapInteractableNode) => void;
  onStartEncounter: (enemyIds: string[], isHorror?: boolean, horrorId?: string) => void;
  onOpenParty: () => void;
  onOpenMenu: () => void;
  onOpenWorldMap: () => void;
  onOpenGacha: () => void;
  onOpenAbilityBoard: () => void;
  onOpenGuideCreatures: () => void;
  onOpenConsentModal: () => void;
  onOpenKeylonticModal: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const ExplorationView: React.FC<ExplorationViewProps> = ({
  zone,
  playerX,
  onUpdatePlayerX,
  party = [],
  gold = 0,
  chronosOrganelles = 0,
  activeCat,
  activeGuideCreatureId = 'barnaby_peeps',
  currentConsentThreshold = 'green',
  piezoResonanceLevel = 80,
  collectedNodeIds = [],
  onTriggerNode,
  onStartEncounter,
  onOpenParty,
  onOpenMenu,
  onOpenWorldMap,
  onOpenGacha,
  onOpenAbilityBoard,
  onOpenGuideCreatures,
  onOpenConsentModal,
  onOpenKeylonticModal,
  isMuted,
  onToggleMute,
}) => {
  const [targetX, setTargetX] = useState<number>(playerX);
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [facingRight, setFacingRight] = useState<boolean>(true);
  const [dangerGauge, setDangerGauge] = useState<number>(0); // 0 to 100
  const [nearbyNode, setNearbyNode] = useState<MapInteractableNode | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const activeGuide = CANONICAL_GUIDE_CREATURES.find(c => c.id === activeGuideCreatureId) || CANONICAL_GUIDE_CREATURES[0];
  const activeThreshold = CONSENT_THRESHOLDS_INFO[currentConsentThreshold] || CONSENT_THRESHOLDS_INFO.green;

  // Play zone background music
  useEffect(() => {
    soundService.playBgm(zone.themeTrack === 'town' ? 'town' : zone.themeTrack === 'rift' ? 'rift' : 'field');
  }, [zone.id, zone.themeTrack]);

  // Keyboard navigation (A/D or Arrows)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        setTargetX(prev => Math.max(2, prev - 4));
        setFacingRight(false);
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        setTargetX(prev => Math.min(98, prev + 4));
        setFacingRight(true);
      } else if (['Space', 'KeyE', 'Enter'].includes(e.code)) {
        if (nearbyNode) {
          onTriggerNode(nearbyNode);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nearbyNode, onTriggerNode]);

  // Smooth movement loop & Random encounter gauge
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.abs(targetX - playerX) > 0.4) {
        setIsMoving(true);
        const step = (targetX - playerX) * 0.25;
        const newX = playerX + step;
        onUpdatePlayerX(newX);
        if (step > 0) setFacingRight(true);
        if (step < 0) setFacingRight(false);

        // Increase danger gauge if in monster field
        if (zone.dangerLevel > 0 && zone.possibleEnemies.length > 0) {
          setDangerGauge(prev => {
            const nextVal = prev + 0.35 * zone.dangerLevel;
            if (nextVal >= 100) {
              // Trigger random battle encounter!
              soundService.playSfx('af_activate');
              onStartEncounter(zone.possibleEnemies);
              return 0;
            }
            return nextVal;
          });
        }
      } else {
        setIsMoving(false);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [playerX, targetX, zone, onUpdatePlayerX, onStartEncounter]);

  // Detect nearest interactive node
  useEffect(() => {
    const found = zone.nodes.find(n => {
      const isCollected = collectedNodeIds.includes(n.id);
      if (isCollected && (n.type === 'chest' || n.type === 'sparkle_resource')) return false;
      return Math.abs(n.x - playerX) < 4;
    });
    setNearbyNode(found || null);
  }, [playerX, zone.nodes, collectedNodeIds]);

  // Click / Touch to move to coordinates
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickXPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const clampedX = Math.max(2, Math.min(98, clickXPercent));
    setTargetX(clampedX);
    soundService.playSfx('click');
  };

  const dangerColor = 
    dangerGauge > 75 ? 'bg-[#bc6c25] shadow-[#bc6c25]/50' :
    dangerGauge > 40 ? 'bg-[#dda15e] shadow-[#dda15e]/50' :
    'bg-[#606c38] shadow-[#606c38]/50';

  return (
    <div className="relative w-full h-full min-h-[600px] flex flex-col bg-[#131b0c] select-none overflow-hidden font-sans">
      {/* --- TOP HUD BAR --- */}
      <header className="relative z-30 flex items-center justify-between px-4 py-2.5 bg-[#1a2410]/95 backdrop-blur-md border-b border-[#606c38]/40 shadow-md">
        {/* Left: Era & Zone Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenWorldMap}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#283618] hover:bg-[#384c22] border border-[#dda15e]/50 text-[#fefae0] transition text-xs font-semibold shadow-sm"
          >
            <Compass className="w-4 h-4 text-[#dda15e] animate-spin" style={{ animationDuration: '15s' }} />
            <span>Spacetime Compass</span>
          </button>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#606c38] border border-[#dda15e]/40 text-[#fefae0] font-mono">
                {zone.eraName}
              </span>
              <span className="font-serif-jrpg font-bold text-sm text-[#fefae0] tracking-wide">
                {zone.name}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Sanctuary Indicators (Guide Creature, Consent Stance, Danger/Sanctuary Radar) */}
        <div className="hidden lg:flex items-center gap-2.5">
          {/* Guide Creature Pill */}
          <button
            onClick={onOpenGuideCreatures}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#131b0c] hover:bg-[#283618] rounded-full border border-[#dda15e]/50 text-xs text-[#fefae0] transition shadow-sm"
            title="Attune Sanctuary Guide Creature"
          >
            <span className="text-sm">{activeGuide.icon}</span>
            <span className="font-serif-jrpg font-bold text-[#dda15e]">{activeGuide.name}</span>
          </button>

          {/* Consent Cartography Stance Pill */}
          <button
            onClick={onOpenConsentModal}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold transition shadow-sm border"
            style={{
              borderColor: activeThreshold.colorHex,
              backgroundColor: `${activeThreshold.colorHex}20`,
              color: activeThreshold.colorHex,
            }}
            title="Sovereign Threshold Stance"
          >
            <span>{activeThreshold.icon}</span>
            <span className="uppercase">{currentConsentThreshold} Threshold</span>
          </button>

          {/* Keylontic Harmonics */}
          <button
            onClick={onOpenKeylonticModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-[#131b0c] hover:bg-[#283618] rounded-full border border-indigo-500/50 text-xs text-indigo-300 transition"
            title="Keylontic Codes & Harmonics"
          >
            <span>💎</span>
            <span className="font-mono text-[11px]">Keylontic</span>
          </button>
        </div>

        {/* Danger Gauge or Sanctuary Cloak */}
        {currentConsentThreshold === 'red' ? (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-rose-950/70 rounded-full border border-rose-500/50 text-rose-300 text-xs font-mono font-bold">
            <Shield className="w-3.5 h-3.5" />
            <span>Sanctuary Cloak (Quiet Room Safe)</span>
          </div>
        ) : zone.dangerLevel > 0 && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#131b0c]/80 rounded-full border border-[#606c38]/40">
            <span className="text-[11px] text-[#dda15e] uppercase tracking-wider font-semibold">Encounter Radar</span>
            <div className="w-24 h-2 bg-[#131b0c] rounded-full overflow-hidden p-0.5 border border-[#606c38]/60">
              <div
                className={`h-full rounded-full transition-all duration-300 ${dangerColor}`}
                style={{ width: `${dangerGauge}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-[#fefae0] font-bold">{Math.round(dangerGauge)}%</span>
          </div>
        )}

        {/* Right: Currencies & Quick Actions */}
        <div className="flex items-center gap-3">
          {/* Gold */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#283618]/90 border border-[#bc6c25]/60 text-[#fefae0] text-xs font-mono font-bold">
            <span className="text-[#dda15e]">🪙</span>
            <span>{(gold ?? 0).toLocaleString()} G</span>
          </div>

          {/* Chronos Organelles (Summon Crystals) */}
          <button
            onClick={onOpenGacha}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#bc6c25] to-[#606c38] hover:from-[#a55a1a] hover:to-[#505a2e] border border-[#dda15e]/60 text-[#fefae0] text-xs font-mono font-bold transition shadow-sm hover:scale-105"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#fefae0] animate-pulse" />
            <span>{(chronosOrganelles ?? 0).toLocaleString()} Shards</span>
          </button>

          {/* Audio toggle */}
          <button
            onClick={onToggleMute}
            className="p-1.5 rounded-lg bg-[#283618] hover:bg-[#384c22] text-[#fefae0] border border-[#606c38]/50 transition"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#bc6c25]" /> : <Volume2 className="w-4 h-4 text-[#dda15e]" />}
          </button>

          {/* Main Menu Button */}
          <button
            onClick={onOpenMenu}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#283618] hover:bg-[#384c22] text-[#fefae0] border border-[#606c38]/50 text-xs font-bold transition"
          >
            <Menu className="w-4 h-4 text-[#dda15e]" />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* --- 2.5D SIDE-SCROLLING FIELD EXPLORATION VIEWPORT --- */}
      <div 
        ref={trackRef}
        onClick={handleTrackClick}
        className="relative flex-1 w-full overflow-hidden cursor-crosshair"
      >
        {/* Layer 1: Distant Sky & Atmosphere */}
        <div 
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            background: zone.parallaxLayers.bgSky,
            transform: `translateX(${-playerX * 0.08}%)`,
          }}
        />

        {/* Ambient floating cellular spores / stars */}
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-scanlines" />

        {/* Layer 2: Far Silhouettes (Cellular micro-mountains & chromatin spires) */}
        <div 
          className="absolute bottom-16 left-0 right-0 h-80 opacity-60 pointer-events-none transition-transform duration-300"
          style={{
            transform: `translateX(${-playerX * 0.2}%) scale(1.1)`,
          }}
        >
          <svg className="w-[200%] h-full" viewBox="0 0 1000 300" fill="none" preserveAspectRatio="none">
            <path
              d="M0 300 L0 180 Q150 120 300 200 T600 150 T900 220 T1200 140 L1200 300 Z"
              fill={zone.parallaxLayers.farSilhouette}
            />
            {/* Chromatin spire pillars */}
            <circle cx="200" cy="120" r="40" fill={zone.parallaxLayers.farSilhouette} opacity="0.5" />
            <circle cx="550" cy="90" r="55" fill={zone.parallaxLayers.farSilhouette} opacity="0.5" />
            <circle cx="850" cy="110" r="45" fill={zone.parallaxLayers.farSilhouette} opacity="0.5" />
          </svg>
        </div>

        {/* Layer 3: Midground Bioluminescent Organelles (Chloroplasts, mitochondria lattices) */}
        <div 
          className="absolute bottom-10 left-0 right-0 h-64 pointer-events-none transition-transform duration-200"
          style={{
            transform: `translateX(${-playerX * 0.45}%) scale(1.15)`,
          }}
        >
          <svg className="w-[220%] h-full" viewBox="0 0 1200 250" fill="none" preserveAspectRatio="none">
            {/* Glowing organic structures */}
            <ellipse cx="180" cy="180" rx="90" ry="50" fill={zone.parallaxLayers.midOrganelles} />
            <ellipse cx="450" cy="190" rx="120" ry="60" fill={zone.parallaxLayers.midOrganelles} />
            <ellipse cx="780" cy="175" rx="100" ry="55" fill={zone.parallaxLayers.midOrganelles} />
            <ellipse cx="1050" cy="185" rx="110" ry="50" fill={zone.parallaxLayers.midOrganelles} />
          </svg>
        </div>

        {/* Layer 4: Interactive Nodes on Track */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {zone.nodes.map(node => {
            const isCollected = collectedNodeIds.includes(node.id);
            if (isCollected && (node.type === 'chest' || node.type === 'sparkle_resource')) {
              return null;
            }

            const isNearby = Math.abs(node.x - playerX) < 4;

            return (
              <div
                key={node.id}
                className="absolute bottom-12 flex flex-col items-center pointer-events-auto transition-transform"
                style={{
                  left: `${node.x}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                {/* Node Callout Bubble */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerNode(node);
                  }}
                  className={`group flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-xl backdrop-blur-md transition-all duration-200 hover:scale-110 mb-2 ${
                    isNearby 
                      ? 'bg-[#dda15e] text-[#131b0c] ring-4 ring-[#dda15e]/50 animate-bounce' 
                      : 'bg-[#fefae0]/95 text-[#283618] border-b-2 border-[#bc6c25] hover:bg-[#fefae0]'
                  }`}
                >
                  {node.type === 'chest' && <Package className="w-3.5 h-3.5 text-[#bc6c25]" />}
                  {node.type === 'sparkle_resource' && <Sparkles className="w-3.5 h-3.5 text-[#606c38]" />}
                  {node.type === 'npc' && <MessageSquare className="w-3.5 h-3.5 text-[#283618]" />}
                  {node.type === 'horror' && <Skull className="w-3.5 h-3.5 text-[#bc6c25] animate-pulse" />}
                  {node.type === 'portal' && <Compass className="w-3.5 h-3.5 text-[#606c38]" />}
                  {node.type === 'inn' && <Heart className="w-3.5 h-3.5 text-[#bc6c25]" />}
                  {node.type === 'cat' && <span className="text-xs">🐾</span>}
                  <span>{node.label}</span>
                </button>

                {/* Node Physical Anchor / Sprite */}
                <div className="relative flex items-center justify-center">
                  {node.type === 'chest' && (
                    <div className="w-8 h-8 rounded-lg bg-[#bc6c25] border-2 border-[#dda15e] flex items-center justify-center shadow-lg shadow-[#bc6c25]/30">
                      <Package className="w-5 h-5 text-[#fefae0]" />
                    </div>
                  )}

                  {node.type === 'sparkle_resource' && (
                    <div className="w-6 h-6 rounded-full bg-[#606c38] animate-pulse border-2 border-[#fefae0] flex items-center justify-center shadow-lg shadow-[#606c38]/50">
                      <Sparkles className="w-4 h-4 text-[#fefae0]" />
                    </div>
                  )}

                  {node.type === 'npc' && (
                    <div className="w-10 h-16 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-[#283618] border-2 border-[#dda15e] flex items-center justify-center text-xs font-bold text-[#fefae0] shadow-md">
                        💬
                      </div>
                      <div className="w-6 h-8 bg-[#131b0c] rounded-b-md" />
                    </div>
                  )}

                  {node.type === 'horror' && (
                    <div className="w-14 h-20 flex flex-col items-center animate-bounce" style={{ animationDuration: '2s' }}>
                      <div className="w-12 h-12 rounded-2xl bg-[#1a0f06] border-2 border-[#bc6c25] flex items-center justify-center shadow-xl shadow-[#bc6c25]/50">
                        <Skull className="w-8 h-8 text-[#bc6c25]" />
                      </div>
                      <span className="text-[10px] font-black text-[#bc6c25] uppercase tracking-widest mt-1 bg-black/80 px-1 rounded">FEAR</span>
                    </div>
                  )}

                  {node.type === 'portal' && (
                    <div className="w-10 h-14 rounded-t-full bg-[#606c38]/60 border-2 border-[#dda15e] flex items-center justify-center shadow-lg shadow-[#606c38]/40 animate-pulse">
                      <Compass className="w-6 h-6 text-[#fefae0] animate-spin" style={{ animationDuration: '8s' }} />
                    </div>
                  )}

                  {node.type === 'inn' && (
                    <div className="w-10 h-12 rounded-lg bg-[#283618] border-2 border-[#dda15e] flex items-center justify-center shadow-lg shadow-[#bc6c25]/40">
                      <Heart className="w-6 h-6 text-[#dda15e] animate-pulse" />
                    </div>
                  )}

                  {node.type === 'cat' && (
                    <div className="w-8 h-6 rounded-full bg-[#dda15e] border border-[#283618] flex items-center justify-center text-xs font-bold animate-bounce shadow-md">
                      🐱
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Layer 5: Ground Platform Walkway */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-14 z-10 border-t-2 border-[#606c38]/60"
          style={{
            background: `linear-gradient(180deg, ${zone.parallaxLayers.ground} 0%, #131b0c 100%)`,
          }}
        >
          {/* Subtle bio-luminescent ground grid lines */}
          <div className="w-full h-full opacity-30 bg-scanlines" />
        </div>

        {/* Layer 6: Player Party Train (Another Eden style party follower chain) */}
        <div
          className="absolute bottom-10 z-20 flex items-center gap-2 pointer-events-none transition-all duration-75"
          style={{
            left: `${playerX}%`,
            transform: `translateX(-50%) ${facingRight ? 'scaleX(1)' : 'scaleX(-1)'}`,
          }}
        >
          {/* Attuned Sanctuary Guide Creature (Floating Spirit Kin) */}
          {activeGuide && (
            <div 
              className={`flex flex-col items-center -mr-1 z-30 transition-transform ${isMoving ? 'animate-bounce' : 'animate-pulse'}`}
              style={{ animationDuration: '1.8s' }}
            >
              <div 
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-base shadow-lg"
                style={{
                  borderColor: activeGuide.color,
                  backgroundColor: `${activeGuide.color}25`,
                  boxShadow: `0 0 12px ${activeGuide.color}60`,
                }}
              >
                {activeGuide.icon}
              </div>
              <span 
                className="text-[8px] font-mono px-1 rounded mt-0.5 font-black uppercase tracking-wider bg-[#131b0c]/90 border"
                style={{ color: activeGuide.color, borderColor: `${activeGuide.color}60` }}
              >
                {activeGuide.name.split(' ')[0]}
              </span>
            </div>
          )}

          {/* Main Leader Hero */}
          {party[0] && (
            <div className={`relative flex flex-col items-center ${isMoving ? 'animate-bounce' : ''}`} style={{ animationDuration: '0.4s' }}>
              <HeroAvatar hero={party[0]} size="lg" isAnimated={false} />
              <div className="mt-1 px-2 py-0.5 rounded bg-[#131b0c]/90 text-[10px] font-bold text-[#dda15e] border border-[#dda15e]/50 tracking-wide font-serif-jrpg shadow">
                {party[0].name}
              </div>
            </div>
          )}

          {/* Companion Cat running behind */}
          {activeCat && (
            <div className={`flex flex-col items-center opacity-90 ${isMoving ? 'animate-bounce' : ''}`} style={{ animationDuration: '0.3s' }}>
              <div className="w-7 h-7 rounded-full bg-[#dda15e] border border-[#283618] flex items-center justify-center text-xs shadow-md">
                🐾
              </div>
              <span className="text-[8px] text-[#fefae0] bg-[#131b0c]/90 px-1 rounded">{activeCat.name}</span>
            </div>
          )}

          {/* Sub Followers (Trailing Party members) */}
          {party.slice(1, 3).map((hero, idx) => (
            <div
              key={hero.id}
              className={`opacity-75 transform scale-90 ${isMoving ? 'animate-bounce' : ''}`}
              style={{ animationDuration: `${0.45 + idx * 0.05}s` }}
            >
              <HeroAvatar hero={hero} size="md" showBadge={false} />
            </div>
          ))}
        </div>

        {/* Piezo-Neural Quartz Resonance Indicator */}
        <div className="absolute top-3 left-4 z-20 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#131b0c]/85 border border-[#dda15e]/40 backdrop-blur-sm shadow-lg pointer-events-none">
          <div className="flex items-center gap-1.5 text-xs text-[#dda15e] font-serif-jrpg font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Myco-Aura Sentinel:</span>
          </div>
          <div className="w-20 h-2 bg-[#1a2410] rounded-full border border-[#606c38] overflow-hidden p-0.5">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-400 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(10, piezoResonanceLevel))}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-[#fefae0] font-bold">{piezoResonanceLevel}%</span>
        </div>

        {/* Tap-to-move pointer indicator */}
        <div
          className="absolute bottom-12 w-6 h-6 -ml-3 rounded-full border-2 border-[#dda15e] bg-[#dda15e]/20 pointer-events-none transition-all duration-300 animate-ping opacity-60"
          style={{
            left: `${targetX}%`,
            display: Math.abs(targetX - playerX) > 1 ? 'block' : 'none',
          }}
        />
      </div>

      {/* --- BOTTOM QUICK NAVIGATION & ACTION BAR --- */}
      <footer className="relative z-30 px-4 py-2 bg-[#1a2410]/95 border-t border-[#606c38]/40 flex items-center justify-between gap-2 shadow-2xl">
        {/* Left: Nearby interaction prompt */}
        <div className="flex items-center gap-2 min-w-[200px]">
          {nearbyNode ? (
            <button
              onClick={() => onTriggerNode(nearbyNode)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#bc6c25] hover:bg-[#a25819] text-[#fefae0] font-bold text-xs shadow-lg shadow-[#bc6c25]/30 transition transform active:scale-95 animate-pulse"
            >
              <ChevronRight className="w-4 h-4" />
              <span>Interact: {nearbyNode.label}</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 bg-black/30 rounded text-[10px] text-[#fefae0] font-mono">
                [Space]
              </kbd>
            </button>
          ) : (
            <div className="text-xs text-[#dda15e]/80 italic">
              Tap or use [A]/[D] or Arrow keys to explore
            </div>
          )}
        </div>

        {/* Center: Mini Radar Map */}
        <div className="hidden md:flex items-center gap-2 bg-[#131b0c] px-3 py-1.5 rounded-lg border border-[#606c38]/50 w-64">
          <MapPin className="w-3.5 h-3.5 text-[#dda15e] shrink-0" />
          <div className="relative w-full h-2 bg-[#1e2a14] rounded-full overflow-hidden">
            {/* Player marker */}
            <div 
              className="absolute top-0 bottom-0 w-2.5 bg-[#dda15e] rounded-full shadow-sm shadow-[#dda15e]/50"
              style={{ left: `${playerX}%` }}
            />
            {/* Objective / Node pins */}
            {zone.nodes.map(n => (
              <div 
                key={n.id}
                className={`absolute top-0 bottom-0 w-1 ${n.type === 'horror' ? 'bg-[#bc6c25]' : 'bg-[#606c38]'}`}
                style={{ left: `${n.x}%` }}
              />
            ))}
          </div>
          <span className="text-[10px] font-mono text-[#dda15e] shrink-0">{Math.round(playerX)}%</span>
        </div>

        {/* Right: Quick Menu Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenParty}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-semibold transition"
          >
            <Users className="w-3.5 h-3.5 text-[#dda15e]" />
            <span>Party ({party.length})</span>
          </button>

          <button
            onClick={onOpenAbilityBoard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-semibold transition"
          >
            <Dna className="w-3.5 h-3.5 text-[#606c38]" />
            <span>Ability Grid</span>
          </button>

          <button
            onClick={onOpenGacha}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#bc6c25] to-[#606c38] hover:from-[#a55a1a] hover:to-[#505a2e] text-[#fefae0] border border-[#dda15e]/70 text-xs font-bold transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#fefae0] animate-spin" style={{ animationDuration: '6s' }} />
            <span>Dreams Summon</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
