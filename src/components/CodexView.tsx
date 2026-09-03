import React, { useState } from 'react';
import { Quest, CompanionCat, FolkRace, PlacedSticker } from '../types';
import { ALL_TEA_RECIPES } from '../data/recipes';
import { StickerAlbumView } from './StickerAlbumView';
import { 
  BookOpen, 
  CheckCircle, 
  Heart, 
  X, 
  Sparkles, 
  Sun, 
  Compass, 
  Shield, 
  Feather, 
  Trees, 
  Flame, 
  Layers, 
  Info,
  Radio,
  Scroll,
  Flower2
} from 'lucide-react';

interface CodexViewProps {
  activeQuests: Quest[];
  completedQuestIds: string[];
  encounteredEnemyIds: string[];
  foundCats: CompanionCat[];
  unlockedStickerIds?: string[];
  placedStickers?: PlacedSticker[];
  onUnlockSticker?: (stickerId: string) => void;
  onUpdatePlacedStickers?: (stickers: PlacedSticker[]) => void;
  onClose: () => void;
}

interface CitizenPathLore {
  path: string;
  folk: string;
  themeColor: string;
  badgeBg: string;
  badgeBorder: string;
  textColor: string;
  colorName: string;
  virtue: string;
  role: string;
  traits: string;
  hero: string;
  heroTitle: string;
}

const CITIZEN_PATHS_V2: CitizenPathLore[] = [
  {
    path: 'Discovery',
    folk: 'Foxlings (Vulpin)',
    themeColor: '#ea580c',
    badgeBg: 'bg-amber-950/70',
    badgeBorder: 'border-amber-600',
    textColor: 'text-amber-300',
    colorName: 'Ember / Brown',
    virtue: 'Discovery & Field Perception',
    role: 'Path-openers, Field interpreters, Agility, Perception, Warmth',
    traits: 'Mapmakers to the liminal, traveling omission, lantern keepers of safe green routes.',
    hero: 'Kael Foxling',
    heroTitle: 'Scout of the Liminal & Path-Opener',
  },
  {
    path: 'Wisdom',
    folk: 'Deerkin (Cervan)',
    themeColor: '#94a3b8',
    badgeBg: 'bg-slate-900/80',
    badgeBorder: 'border-slate-500',
    textColor: 'text-slate-200',
    colorName: 'Silver / Ivory',
    virtue: 'Wisdom & Branching Thought',
    role: 'Memory stewards, Long view guides, Relational motion, Branching thought',
    traits: 'Tenders of the Memory Grove, power mediators, water resonators, holding tensions till they turn to music.',
    hero: 'Elowen Deerkin',
    heroTitle: 'Wisdom & Power Mediator',
  },
  {
    path: 'Craft',
    folk: 'Bearkin',
    themeColor: '#b45309',
    badgeBg: 'bg-amber-950/80',
    badgeBorder: 'border-yellow-700',
    textColor: 'text-amber-200',
    colorName: 'Copper / Chestnut',
    virtue: 'Craft & Embodied Skill',
    role: 'Practical makers, Respite repairers, Weighted embodied skill, Load-bearing competence',
    traits: 'Eco-forge masters, root and waterwheel smiths, stone-joiners, providers of unshakeable hearth stability.',
    hero: 'Bram Bearkin',
    heroTitle: 'Riverforge Master & Respite Repairer',
  },
  {
    path: 'Wonder',
    folk: 'Fae Courts',
    themeColor: '#c084fc',
    badgeBg: 'bg-purple-950/80',
    badgeBorder: 'border-purple-500',
    textColor: 'text-purple-300',
    colorName: 'Iridescent / Violet',
    virtue: 'Wonder & Sacred Play',
    role: 'Ethical destabilizers, Imagination catalysis, Stagnation breaker through sacred play',
    traits: 'Weavers of rainbow light ribbons, dream diplomats of the Silver Canopy, turning heavy thoughts into joy.',
    hero: 'Moonthistle & Mira Sweepswind',
    heroTitle: 'Spirit of Sacred Play & Storykeeper',
  },
];

interface GuideCreature {
  name: string;
  title: string;
  icon: string;
  visual: string;
  lore: string;
  signal: string;
  color: string;
}

const GUIDE_CREATURES_BESTIARY: GuideCreature[] = [
  {
    name: 'Lantern Moth',
    title: 'Harbinger of Safe Routes',
    icon: '🦋',
    visual: 'Translucent glowing wings, warm amber-green abdomen, delicate antennae.',
    lore: 'Drawn to calm nervous systems and honest intentions. A Lantern Moth lights the perimeter when safety is increasing and a quiet route is offered.',
    signal: '🟢 Non-verbal Green (Safe Passage)',
    color: 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300',
  },
  {
    name: 'Dream Stag',
    title: 'Walker of Ancestral Paths',
    icon: '🦌',
    visual: 'Condensed starry midnight body, branching crystal antlers of silver constellation light.',
    lore: 'Appears at the edge of the Memory Grove when a traveler is ready for deeper existential questions, guiding them safely through ancestral memory.',
    signal: '🟣 Curiosity / Ancestral Call',
    color: 'border-indigo-500/60 bg-indigo-950/40 text-indigo-300',
  },
  {
    name: 'Star Owl',
    title: 'Silent Masked Witness',
    icon: '🦉',
    visual: 'Nebula-swirled midnight eyes, smooth porcelain facial mask, quiet downy feathers.',
    lore: 'Perches high in the Midnight Archive. Speaks only when asked, holding patient, unforced witness to grief, transitional tears, and quiet truths.',
    signal: '🟡 Soft Caution / Deep Truth',
    color: 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300',
  },
  {
    name: 'Whisper Fox',
    title: 'Messenger of Sideways Paths',
    icon: '🦊',
    visual: 'White-blue spectral fur, twin plumed tails tipped in starlight, silent paws.',
    lore: 'Discloses liminal thresholds, hidden root passages, and creative sideways solutions when direct pathways are blocked.',
    signal: '✨ Liminal Curiosity',
    color: 'border-sky-500/60 bg-sky-950/40 text-sky-300',
  },
  {
    name: 'Barnaby the Moss-Piglet & The Peeps',
    title: 'Microbial Kin of Slow Living',
    icon: '💧',
    visual: 'Plump water-drop form with soft mossy fleece, tiny paddle feet, and friendly doe eyes.',
    lore: 'Resilient tardigrade-kin that remind all folk that rest is not wasted time. Loved by Zarea and all residents of the Quiet Room.',
    signal: '🌱 Pure Unconditional Presence',
    color: 'border-lime-500/60 bg-lime-950/40 text-lime-300',
  },
];

export const CodexView: React.FC<CodexViewProps> = ({
  activeQuests,
  completedQuestIds,
  encounteredEnemyIds,
  foundCats,
  unlockedStickerIds = [],
  placedStickers = [],
  onUnlockSticker = () => {},
  onUpdatePlacedStickers = () => {},
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<
    'chronicles_v2' | 'bestiary' | 'stickers' | 'master_design' | 'weft_kind' | 'keylontic' | 'recipes' | 'quests'
  >('chronicles_v2');

  return (
    <div className="fixed inset-0 z-50 bg-[#131b0c]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-5xl h-full max-h-[90vh] bg-[#1a2410] text-[#fefae0] rounded-3xl border-2 border-[#606c38] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header with Parchment & Filigree Styling */}
        <header className="px-6 py-4 bg-[#283618] border-b border-[#606c38]/60 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#131b0c] border border-[#dda15e] flex items-center justify-center text-xl shadow-inner">
              📜
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif-jrpg font-bold text-[#fefae0]">Whisperwood Sanctuary Chronicles</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#dda15e] text-[#131b0c] font-black uppercase">
                  Version 2.0 Lore Master
                </span>
              </div>
              <p className="text-xs text-[#dda15e]/80 italic">
                “A living haven where kin, fae, and nature flourish together. Nothing flourishes alone.”
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 rounded-xl bg-[#1a2410] hover:bg-[#34451f] text-[#dda15e] hover:text-[#fefae0] border border-[#606c38]/40 transition shadow"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Tab Navigation */}
        <div className="px-6 py-2.5 bg-[#131b0c]/80 border-b border-[#606c38]/50 flex flex-wrap items-center gap-2 overflow-x-auto">
          {[
            { id: 'chronicles_v2', label: 'Four Paths & Kin', icon: '🌲' },
            { id: 'bestiary', label: 'Guide Bestiary', icon: '🦋' },
            { id: 'stickers', label: 'Canopy Stickers', icon: '🌸' },
            { id: 'master_design', label: 'House Design & Consent', icon: '🏛️' },
            { id: 'weft_kind', label: 'The Weft-Kind', icon: '🧵' },
            { id: 'keylontic', label: 'Keylontic & Languages', icon: '💎' },
            { id: 'recipes', label: 'Tea & Hearthcraft', icon: '🍵' },
            { id: 'quests', label: 'Field Quests', icon: '📜' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                activeTab === tab.id
                  ? 'bg-[#dda15e] text-[#131b0c] shadow-md shadow-[#dda15e]/25 font-black scale-105'
                  : 'bg-[#283618]/90 text-[#fefae0]/80 hover:text-[#fefae0] hover:bg-[#34451f]'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#131b0c]/50 space-y-6">
          
          {/* TAB 1: FOUR PATHS & CITIZENS */}
          {activeTab === 'chronicles_v2' && (
            <div className="space-y-5">
              {/* Philosophy Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#283618] via-[#1a2410] to-[#283618] border border-[#dda15e]/50 shadow-lg flex items-center justify-between">
                <div>
                  <h3 className="font-serif-jrpg font-bold text-sm text-[#dda15e] flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>The Midnight & Harmony Accord — The Five Kin Virtues</span>
                  </h3>
                  <p className="text-xs text-[#fefae0]/80 mt-1">
                    “Different paths. Same stars. Always together. Care without consent becomes control; boundaries protect belonging.”
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold bg-[#131b0c] px-3 py-1.5 rounded-xl border border-[#606c38]">
                  <span>🦊 Discovery</span>
                  <span className="text-[#606c38]">•</span>
                  <span>🦌 Wisdom</span>
                  <span className="text-[#606c38]">•</span>
                  <span>🐻 Craft</span>
                  <span className="text-[#606c38]">•</span>
                  <span>🦋 Wonder</span>
                </div>
              </div>

              {/* Four Paths Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CITIZEN_PATHS_V2.map(item => (
                  <div 
                    key={item.path} 
                    className="p-4 rounded-2xl bg-[#283618] border-2 border-[#606c38]/80 hover:border-[#dda15e] transition shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="text-[11px] uppercase tracking-wider font-mono text-[#dda15e] font-bold">Path of {item.path}</span>
                          <h4 className="font-serif-jrpg font-bold text-base text-[#fefae0]">{item.folk}</h4>
                        </div>
                        <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${item.badgeBg} ${item.badgeBorder} ${item.textColor} font-bold`}>
                          {item.colorName}
                        </span>
                      </div>

                      <div className="text-xs text-[#fefae0]/90 space-y-2 mb-3">
                        <p><strong className="text-[#dda15e]">Role & Gifts:</strong> {item.role}</p>
                        <p><strong className="text-[#dda15e]">Wisdom:</strong> {item.traits}</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#131b0c] border border-[#606c38]/60 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-[#dda15e]/70 uppercase block">Canonical Representative</span>
                        <span className="text-xs font-serif-jrpg font-bold text-[#dda15e]">{item.hero}</span>
                      </div>
                      <span className="text-[10px] text-[#fefae0]/70 font-mono italic">{item.heroTitle}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Living Eco-Infrastructure Section */}
              <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/70 shadow-md">
                <h4 className="font-serif-jrpg font-bold text-sm text-[#dda15e] mb-3 flex items-center gap-2">
                  <Trees className="w-4 h-4 text-emerald-400" />
                  <span>Living Eco-Infrastructure of Whisperwood</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#1a2410] border border-[#606c38]/50">
                    <span className="text-xs font-bold text-[#dda15e] block">🏡 Whisperwood Village</span>
                    <p className="text-[11px] text-[#fefae0]/80 mt-1">Symmetrical permaculture, terraced living green roofs, tended and shared.</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#1a2410] border border-[#606c38]/50">
                    <span className="text-xs font-bold text-emerald-300 block">🌳 Memory Grove</span>
                    <p className="text-[11px] text-[#fefae0]/80 mt-1">Forest cathedral with glowing root networks; where oral folklore roots and blooms.</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#1a2410] border border-[#606c38]/50">
                    <span className="text-xs font-bold text-amber-300 block">⚙️ Riverforge Eco-Forge</span>
                    <p className="text-[11px] text-[#fefae0]/80 mt-1">Root & waterwheel sustainable mending, cleans, repairs, and warms timber frames.</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#1a2410] border border-[#606c38]/50">
                    <span className="text-xs font-bold text-indigo-300 block">🌌 Silver Canopy Dream City</span>
                    <p className="text-[11px] text-[#fefae0]/80 mt-1">Floating marble, pale arched bridges, dream diplomacy, and skyward wonder.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BESTIARY / GUIDE CREATURES */}
          {activeTab === 'bestiary' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#283618] border border-[#dda15e]/50 shadow">
                <h3 className="font-serif-jrpg font-bold text-sm text-[#dda15e] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>The Bestiary of Non-Verbal Guide Creatures</span>
                </h3>
                <p className="text-xs text-[#fefae0]/80 mt-1">
                  In Whisperwood, creatures do not force or demand. They offer quiet non-verbal cues, luminous signal paths, and respectful ancestral witness.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GUIDE_CREATURES_BESTIARY.map(creature => (
                  <div 
                    key={creature.name} 
                    className={`p-4 rounded-2xl border-2 ${creature.color} shadow-md flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{creature.icon}</span>
                          <div>
                            <h4 className="font-serif-jrpg font-bold text-base text-[#fefae0]">{creature.name}</h4>
                            <span className="text-[11px] text-[#dda15e] italic">{creature.title}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-[#fefae0]/90 space-y-2 mb-3">
                        <p><strong className="text-[#dda15e]">Appearance:</strong> {creature.visual}</p>
                        <p><strong className="text-[#dda15e]">Sacred Lore:</strong> {creature.lore}</p>
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-[#131b0c]/80 border border-[#606c38]/60 flex items-center justify-between">
                      <span className="text-[10px] text-[#dda15e] font-bold uppercase">Field Signal:</span>
                      <span className="text-xs font-mono font-bold text-[#fefae0]">{creature.signal}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CANOPY STICKER COLLECTION ALBUM */}
          {activeTab === 'stickers' && (
            <div className="h-[620px]">
              <StickerAlbumView
                unlockedStickerIds={unlockedStickerIds}
                placedStickers={placedStickers}
                onUnlockSticker={onUnlockSticker}
                onUpdatePlacedStickers={onUpdatePlacedStickers}
              />
            </div>
          )}

          {/* TAB 3: MASTER DESIGN & CONSENT CARTOGRAPHY */}
          {activeTab === 'master_design' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38] shadow space-y-2">
                <h3 className="font-serif-jrpg font-bold text-base text-[#dda15e] flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  <span>Master Design Board: Mature Triquel ‘House-Settlement’</span>
                </h3>
                <p className="text-xs text-[#fefae0]/90 leading-relaxed">
                  A relationally sentient and grown House-Settlement woven from ancient Ironwood and Sentinel Oak trees. 
                  Every threshold is negotiated through sound, bioluminescent signals, and mutual consent rather than locks.
                </p>
              </div>

              {/* The 4 Consent Levels & Lights */}
              <div className="p-4 rounded-2xl bg-[#1a2410] border-2 border-[#dda15e]/50 shadow-md">
                <h4 className="font-serif-jrpg font-bold text-sm text-[#dda15e] mb-3 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-amber-400" />
                  <span>The Four Sovereign Consent Lights & Thresholds</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/70">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse shadow-md shadow-emerald-400/50" />
                      <span className="text-xs font-bold text-emerald-300">Continuous Flow</span>
                    </div>
                    <p className="text-[11px] text-emerald-100/80">Enthusiastic open consent; unhindered sharing and mutual resonance.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-yellow-950/60 border border-yellow-500/70">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-3 h-3 rounded-full bg-yellow-400 shadow-md shadow-yellow-400/50" />
                      <span className="text-xs font-bold text-yellow-300">Soft Caution</span>
                    </div>
                    <p className="text-[11px] text-yellow-100/80">Needs clarification; slow down, pause, and check warm intentions.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-500/70">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-3 h-3 rounded-full bg-purple-400 shadow-md shadow-purple-400/50" />
                      <span className="text-xs font-bold text-purple-300">Curiosity</span>
                    </div>
                    <p className="text-[11px] text-purple-100/80">Ask first before stepping inside; honor sovereign space.</p>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/70">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-3 h-3 rounded-full bg-rose-500 shadow-md shadow-rose-500/50" />
                      <span className="text-xs font-bold text-rose-300">Active Stop</span>
                    </div>
                    <p className="text-[11px] text-rose-100/80">Boundary breach protection; immediate acoustic dampening & refuge.</p>
                  </div>
                </div>
              </div>

              {/* Settlement Zones */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/70">
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#dda15e] mb-2">🌿 The Distributed Cognition Common</h4>
                  <p className="text-xs text-[#fefae0]/80 leading-relaxed mb-3">
                    A circular shared amphitheater surrounded by ancient ironwood roots where decisions are deliberated by consensus, tea is brewed in great bronze cauldrons, and stories are exchanged.
                  </p>
                  <div className="text-[11px] text-emerald-300 font-mono bg-[#1a2410] p-2.5 rounded-xl border border-[#606c38]">
                    Axiom: “Nothing flourishes alone. Care without consent becomes control.”
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/70">
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#dda15e] mb-2">🌙 The Quiet Room & Midnight Archive</h4>
                  <p className="text-xs text-[#fefae0]/80 leading-relaxed mb-3">
                    Basalt-lined acoustic sanctuary dampening ambient chatter, designed by Sage Willow and Ash Mercer for aftercare, processing grief, and preserving the last songs of departed elders.
                  </p>
                  <div className="text-[11px] text-cyan-300 font-mono bg-[#1a2410] p-2.5 rounded-xl border border-[#606c38]">
                    Feature: Acoustic-Neuromuscular Sovereign Consent Filtering
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: THE WEFT-KIND */}
          {activeTab === 'weft_kind' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38] shadow space-y-1">
                <h3 className="font-serif-jrpg font-bold text-base text-[#dda15e] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-400" />
                  <span>The Weft-Kind: Living Stitches of Whisperwood</span>
                </h3>
                <p className="text-xs text-[#fefae0]/90">
                  Architectural symbiote kin born from mixed-media paper-plaster, ceramic skin, and soft fiber flexibility.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#1a2410] border border-amber-600/60 shadow">
                  <span className="text-[10px] uppercase font-mono text-amber-400 font-bold">#CrochetLogic</span>
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0] mt-1 mb-2">Anchor-Weft (The Stabilizers)</h4>
                  <p className="text-xs text-[#fefae0]/80 leading-relaxed">
                    Solidified into earthy and stone hues; unravelling into dense, physical bridges of pure essence to stabilize crumbling structures.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a2410] border border-cyan-600/60 shadow">
                  <span className="text-[10px] uppercase font-mono text-cyan-400 font-bold">#KnitLogic</span>
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0] mt-1 mb-2">Sensor-Weft (The Harmonizers)</h4>
                  <p className="text-xs text-[#fefae0]/80 leading-relaxed">
                    Distributed biome resonance antennas that dissolve at the threshold to achieve total ecological convergence.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#1a2410] border border-purple-600/60 shadow">
                  <span className="text-[10px] uppercase font-mono text-purple-400 font-bold">#OrigamiLogic</span>
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0] mt-1 mb-2">Rift-Weft (The Explorers)</h4>
                  <p className="text-xs text-[#fefae0]/80 leading-relaxed">
                    Paper-composite origami folds that slip forms through dimensional gaps to explore liminal zones.
                  </p>
                </div>
              </div>

              {/* Resonance Scar & Gold Sealant */}
              <div className="p-4 rounded-2xl bg-[#283618] border border-amber-500/60 flex items-center justify-between">
                <div>
                  <h4 className="font-serif-jrpg font-bold text-sm text-[#dda15e] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Resonance Scars & Kintsugi Gold Sealant</span>
                  </h4>
                  <p className="text-xs text-[#fefae0]/80 mt-1">
                    When tears in reality or emotional ruptures occur, Weft-Kind flow liquid gold into the seams, turning visible mending into structural strength.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: KEYLONTIC & LANGUAGES */}
          {activeTab === 'keylontic' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#283618] border border-[#606c38] shadow space-y-1">
                <h3 className="font-serif-jrpg font-bold text-base text-[#dda15e] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  <span>Keylontic Framework & Triquel Island Languages</span>
                </h3>
                <p className="text-xs text-[#fefae0]/90">
                  The harmonic bio-energetic code and multilingual traditions that connect all living beings on the island.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-emerald-600/60">
                  <span className="text-xs font-bold text-emerald-300">🌱 Luminae</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Lyrical melodies paired with gentle nature gestures, spoken by Luminae Elves and treefolk.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-amber-600/60">
                  <span className="text-xs font-bold text-amber-300">⚙️ Gnomish</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Technical geometric diagrams, physical blueprints, and mechanical gestures.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-cyan-600/60">
                  <span className="text-xs font-bold text-cyan-300">🌊 Sentisounds</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Emotional frequencies and water acoustic rhythms shared by crystalline jellies.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-purple-600/60">
                  <span className="text-xs font-bold text-purple-300">✨ Edenshire (Hybrid)</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Merged cultures & symbols used across mixed borough markets and tea gardens.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-indigo-600/60">
                  <span className="text-xs font-bold text-indigo-300">📜 Triskalese</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Common script and trade lingua franca used in field journals and peace pacts.</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#1a2410] border border-pink-600/60">
                  <span className="text-xs font-bold text-pink-300">💎 Keylontic Light Code</span>
                  <p className="text-[11px] text-[#fefae0]/80 mt-1">Bio-energetic light symbols pulsing through silica nodes and root mycelium.</p>
                </div>
              </div>

              {/* Mega-Hugelkultur Reserve */}
              <div className="p-4 rounded-2xl bg-[#1a2410] border border-emerald-500/60">
                <h4 className="font-serif-jrpg font-bold text-sm text-emerald-300 mb-2">🌾 Mega-Hugelkultur Reserve & Permaculture Engine</h4>
                <p className="text-xs text-[#fefae0]/80 leading-relaxed">
                  Based on non-human permaculture principles: Valhalla soil blends (40% wood compost, 25% river grit, 20% fibrous organic, 10% seaweed silt), 4-zone herb gradient, reverse thermal spiral, and wetland sponge clay vaults.
                </p>
              </div>
            </div>
          )}

          {/* TAB 6: TEA & HEARTH RECIPES */}
          {activeTab === 'recipes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ALL_TEA_RECIPES.map(recipe => (
                <div key={recipe.id} className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60 shadow-md">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {recipe.category === 'tea' ? '🍵' : recipe.category === 'pastry' ? '🥧' : '🪵'}
                      </span>
                      <h4 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">{recipe.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono text-[#dda15e]">{recipe.aroma}</span>
                  </div>
                  <p className="text-xs text-[#fefae0]/80 mb-2">{recipe.description}</p>
                  <div className="text-[11px] text-[#dda15e] font-medium bg-[#17220e] p-2 rounded-lg border border-[#dda15e]/30 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#dda15e]" />
                    <span>{recipe.cozyBuff.name}: {recipe.cozyBuff.description}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 7: QUEST CHRONICLES */}
          {activeTab === 'quests' && (
            <div className="flex flex-col gap-3">
              {activeQuests.map(quest => (
                <div key={quest.id} className="p-4 rounded-2xl bg-[#283618] border border-[#606c38]/60 shadow-md">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-serif-jrpg font-bold text-sm text-[#fefae0]">{quest.title}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#131b0c] border border-[#dda15e] text-[#dda15e]">
                      {quest.era}
                    </span>
                  </div>
                  <p className="text-xs text-[#fefae0]/80 mb-3 leading-relaxed">{quest.summary}</p>

                  <div className="flex flex-col gap-1.5 bg-[#1a2410] p-3 rounded-xl border border-[#606c38]/50">
                    <span className="text-[10px] font-bold text-[#dda15e] uppercase">Journal Objectives:</span>
                    {quest.steps.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`w-3.5 h-3.5 ${s.isCompleted ? 'text-[#dda15e]' : 'text-[#606c38]'}`} />
                        <span className={s.isCompleted ? 'line-through text-[#fefae0]/40' : 'text-[#fefae0]'}>
                          {s.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
