import React, { useState, useEffect } from 'react';
import { GameSaveState, Hero, DialogueNode, EquipmentItem, MapZone, MapInteractableNode, ConsentThreshold, PlacedSticker } from './types';
import { loadGameState, saveGameState, createDefaultGameState } from './services/storageService';
import { soundService } from './services/audioService';
import { ALL_MAP_ZONES } from './data/maps';
import { ALL_DIALOGUES } from './data/quests';
import { getStickerForNodeId, getStickerForZoneId } from './data/stickers';
import { ExplorationView } from './components/ExplorationView';
import { BattleView } from './components/BattleView';
import { PartyView } from './components/PartyView';
import { AbilityBoardView } from './components/AbilityBoardView';
import { GalleryOfDreams } from './components/GalleryOfDreams';
import { CraftingView } from './components/CraftingView';
import { WorldMapView } from './components/WorldMapView';
import { CodexView } from './components/CodexView';
import { DialogueModal } from './components/DialogueModal';
import { SettingsModal } from './components/SettingsModal';
import { GuideCreaturesModal } from './components/GuideCreaturesModal';
import { ConsentCartographyModal } from './components/ConsentCartographyModal';
import { KeylonticDecoderModal } from './components/KeylonticDecoderModal';
import { 
  Users, 
  Sparkles, 
  Compass, 
  Hammer, 
  BookOpen, 
  Settings, 
  BedDouble, 
  Volume2, 
  VolumeX, 
  ShieldAlert,
  Flame,
  Radio
} from 'lucide-react';

export function App() {
  const [gameState, setGameState] = useState<GameSaveState>(() => loadGameState());
  const [currentScene, setCurrentScene] = useState<'explore' | 'battle'>('explore');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Active battle params
  const [battleEnemies, setBattleEnemies] = useState<string[]>([]);
  const [battleIsHorror, setBattleIsHorror] = useState<boolean>(false);

  // Modals state
  const [showPartyModal, setShowPartyModal] = useState<boolean>(false);
  const [abilityBoardHero, setAbilityBoardHero] = useState<Hero | null>(null);
  const [showDreamsModal, setShowDreamsModal] = useState<boolean>(false);
  const [showCraftingModal, setShowCraftingModal] = useState<boolean>(false);
  const [showWorldMapModal, setShowWorldMapModal] = useState<boolean>(false);
  const [showCodexModal, setShowCodexModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showGuideCreaturesModal, setShowGuideCreaturesModal] = useState<boolean>(false);
  const [showConsentModal, setShowConsentModal] = useState<boolean>(false);
  const [showKeylonticModal, setShowKeylonticModal] = useState<boolean>(false);
  const [activeDialogue, setActiveDialogue] = useState<DialogueNode | null>(null);

  // Auto-save on state change
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  // Audio mute sync
  const handleToggleMute = () => {
    const nextMute = soundService.toggleMute();
    setIsMuted(nextMute);
  };

  // --- MAP & ZONE NAVIGATION ---
  const currentZone: MapZone = ALL_MAP_ZONES[gameState.currentZoneId] || ALL_MAP_ZONES.nucleus_city;

  const handleZoneTravel = (zoneId: string) => {
    soundService.playSfx('click');
    const zoneSticker = getStickerForZoneId(zoneId);
    setGameState(prev => {
      const nextUnlocked = [...(prev.unlockedStickerIds || [])];
      if (zoneSticker && !nextUnlocked.includes(zoneSticker.id)) {
        nextUnlocked.push(zoneSticker.id);
      }
      return {
        ...prev,
        currentZoneId: zoneId,
        playerX: 20,
        unlockedStickerIds: nextUnlocked,
      };
    });
  };

  const handlePlayerMove = (x: number) => {
    setGameState(prev => ({
      ...prev,
      playerX: x,
    }));
  };

  // --- BATTLE TRIGGERS ---
  const handleStartBattle = (enemyIds: string[], isHorror = false) => {
    soundService.playSfx('encounter');
    setBattleEnemies(enemyIds);
    setBattleIsHorror(isHorror);
    setCurrentScene('battle');
  };

  const handleBattleVictory = (expGained: number, goldGained: number, updatedFrontline: Hero[], drops: any[]) => {
    soundService.playSfx('victory');

    // Update roster with new stats and level ups
    setGameState(prev => {
      const nextRoster = prev.roster.map(hero => {
        const battleHero = updatedFrontline.find(h => h.id === hero.id);
        return battleHero || hero;
      });

      return {
        ...prev,
        roster: nextRoster,
        gold: prev.gold + goldGained,
        chronosOrganelles: prev.chronosOrganelles + 10, // Small organelle bonus
        encounteredEnemyIds: Array.from(new Set([...prev.encounteredEnemyIds, ...battleEnemies])),
      };
    });

    setCurrentScene('explore');
  };

  const handleBattleDefeat = () => {
    // Return to Nucleus Inn and fully heal party
    handleInnRest();
    setGameState(prev => ({
      ...prev,
      currentZoneId: 'nucleus_city',
      playerX: 15,
    }));
    setCurrentScene('explore');
  };

  // --- REST AT INN ---
  const handleInnRest = () => {
    soundService.playSfx('heal');
    setGameState(prev => ({
      ...prev,
      roster: prev.roster.map(h => ({
        ...h,
        currentStats: {
          ...h.currentStats,
          hp: h.currentStats.maxHp,
          mp: h.currentStats.maxMp,
        }
      }))
    }));
  };

  // --- COLLECT RESOURCE NODE ---
  const handleCollectResource = (nodeId: string, itemId: string) => {
    soundService.playSfx('sparkle');
    setGameState(prev => {
      const existingInv = prev.inventory.find(i => i.item.id === itemId);
      let nextInv = [...prev.inventory];

      if (existingInv) {
        nextInv = nextInv.map(i => i.item.id === itemId ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
        const itemData: EquipmentItem = {
          id: itemId,
          name: itemId.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          description: 'A valuable biological synthesis catalyst.',
          type: 'material',
          rarity: 3,
          stats: {},
          icon: 'Sparkles',
          sellPrice: 50,
        };
        nextInv.push({ item: itemData, quantity: 1 });
      }

      // Check for associated canopy sticker unlock
      const sticker = getStickerForNodeId(nodeId);
      const nextUnlocked = [...(prev.unlockedStickerIds || [])];
      if (sticker && !nextUnlocked.includes(sticker.id)) {
        nextUnlocked.push(sticker.id);
      }

      return {
        ...prev,
        inventory: nextInv,
        collectedResourceNodeIds: [...prev.collectedResourceNodeIds, nodeId],
        unlockedStickerIds: nextUnlocked,
      };
    });
  };

  // --- COLLECT CAT ---
  const handleCollectCat = (catId: string) => {
    soundService.playSfx('cat_meow');
    setGameState(prev => {
      if (prev.foundCatIds.includes(catId)) return prev;
      return {
        ...prev,
        foundCatIds: [...prev.foundCatIds, catId],
      };
    });
  };

  // --- NODE INTERACTION TRIGGER ---
  const handleTriggerNode = (node: MapInteractableNode) => {
    if (node.type === 'chest') {
      soundService.playSfx('sparkle');
      const rewardGold = node.chestReward?.gold || 150;
      const rewardShards = node.chestReward?.chronosOrganelles || 20;
      setGameState(prev => ({
        ...prev,
        gold: (prev.gold ?? 0) + rewardGold,
        chronosOrganelles: (prev.chronosOrganelles ?? 0) + rewardShards,
        collectedResourceNodeIds: [...prev.collectedResourceNodeIds, node.id],
      }));
    } else if (node.type === 'sparkle_resource') {
      const itemId = node.resourceDrop?.itemId || 'pyrenoid_crystal';
      handleCollectResource(node.id, itemId);
    } else if (node.type === 'npc' && node.dialogueId) {
      handleTriggerDialogue(node.dialogueId);
    } else if (node.type === 'horror') {
      const enemyId = node.horrorEnemyId || 'cytosol_colossus';
      handleStartBattle([enemyId], true);
    } else if (node.type === 'portal' && node.targetZoneId) {
      handleZoneTravel(node.targetZoneId);
    } else if (node.type === 'inn') {
      handleInnRest();
    } else if (node.type === 'cat') {
      const catId = node.catData?.id || 'pico';
      handleCollectCat(catId);
    }
  };

  // --- DIALOGUE TRIGGER ---
  const handleTriggerDialogue = (dialogueId: string) => {
    const node = ALL_DIALOGUES[dialogueId];
    if (node) {
      soundService.playSfx('click');
      setActiveDialogue(node);
    }
  };

  const handleDialogueChoice = (nextDialogueId?: string, action?: string) => {
    if (action === 'start_boss') {
      setActiveDialogue(null);
      handleStartBattle(['bacteriophage_prime'], true);
      return;
    }

    if (nextDialogueId && ALL_DIALOGUES[nextDialogueId]) {
      setActiveDialogue(ALL_DIALOGUES[nextDialogueId]);
    } else {
      setActiveDialogue(null);
    }
  };

  // --- SANCTUARY HANDLERS ---
  const handleSelectGuideCreature = (creatureId: string) => {
    setGameState(prev => ({
      ...prev,
      activeGuideCreatureId: creatureId,
    }));
  };

  const handleSelectConsentThreshold = (threshold: ConsentThreshold) => {
    setGameState(prev => ({
      ...prev,
      currentConsentThreshold: threshold,
    }));
  };

  const handleDecodeKeylontic = (codeId: string, acornReward: number, stardustReward: number) => {
    setGameState(prev => {
      const alreadyDecoded = prev.decodedKeylonticIds?.includes(codeId);
      if (alreadyDecoded) return prev;

      return {
        ...prev,
        decodedKeylonticIds: [...(prev.decodedKeylonticIds || []), codeId],
        chronosOrganelles: (prev.chronosOrganelles ?? 0) + acornReward,
        stardust: (prev.stardust ?? 0) + stardustReward,
      };
    });
  };

  // --- CANOPY STICKER COLLECTION HANDLERS ---
  const handleUnlockSticker = (stickerId: string) => {
    setGameState(prev => {
      const current = prev.unlockedStickerIds || [];
      if (current.includes(stickerId)) return prev;
      return {
        ...prev,
        unlockedStickerIds: [...current, stickerId],
      };
    });
  };

  const handleUpdatePlacedStickers = (placed: PlacedSticker[]) => {
    setGameState(prev => ({
      ...prev,
      placedStickers: placed,
    }));
  };

  // --- FORMATION & EQUIPMENT UPDATES ---
  const handleUpdateFormation = (front: (string | null)[], reserve: (string | null)[]) => {
    setGameState(prev => ({
      ...prev,
      frontlineHeroIds: front,
      reserveHeroIds: reserve,
    }));
  };

  const handleUpdateEquipment = (heroId: string, slot: 'weapon' | 'armor' | 'badge' | 'grasta', item?: EquipmentItem) => {
    soundService.playSfx('click');
    setGameState(prev => ({
      ...prev,
      roster: prev.roster.map(h => {
        if (h.id !== heroId) return h;
        const updated = { ...h };
        if (slot === 'weapon') updated.equippedWeapon = item;
        if (slot === 'armor') updated.equippedArmor = item;
        if (slot === 'badge') updated.equippedBadge = item;
        if (slot === 'grasta') updated.equippedGrasta = item;
        return updated;
      })
    }));
  };

  const handleUpdateEquippedSkills = (heroId: string, skillIds: string[]) => {
    setGameState(prev => ({
      ...prev,
      roster: prev.roster.map(h => h.id === heroId ? { ...h, equippedSkillIds: skillIds } : h)
    }));
  };

  // --- ABILITY BOARD NODE UNLOCK ---
  const handleUnlockAbilityNode = (heroId: string, nodeId: string) => {
    setGameState(prev => ({
      ...prev,
      roster: prev.roster.map(h => {
        if (h.id !== heroId) return h;
        const node = h.boardNodes.find(n => n.id === nodeId);
        if (!node) return h;

        const nextStats = { ...h.currentStats };
        if (node.statBonus) {
          if (node.statBonus.hp) { nextStats.maxHp += node.statBonus.hp; nextStats.hp += node.statBonus.hp; }
          if (node.statBonus.mp) { nextStats.maxMp += node.statBonus.mp; nextStats.mp += node.statBonus.mp; }
          if (node.statBonus.str) nextStats.str += node.statBonus.str;
          if (node.statBonus.int) nextStats.int += node.statBonus.int;
          if (node.statBonus.spd) nextStats.spd += node.statBonus.spd;
          if (node.statBonus.end) nextStats.end += node.statBonus.end;
          if (node.statBonus.spr) nextStats.spr += node.statBonus.spr;
        }

        const updatedNodes = h.boardNodes.map(n => n.id === nodeId ? { ...n, unlocked: true } : n);

        return {
          ...h,
          ap: Math.max(0, h.ap - node.costAP),
          currentStats: nextStats,
          boardNodes: updatedNodes,
        };
      })
    }));

    // Update active modal hero
    setAbilityBoardHero(prev => {
      if (!prev || prev.id !== heroId) return prev;
      const target = gameState.roster.find(h => h.id === heroId);
      return target || prev;
    });
  };

  // --- GACHA SUMMON SUCCESS ---
  const handleSummonSuccess = (newHeroes: Hero[], spentOrganelles: number, stardustGained: number) => {
    setGameState(prev => {
      const mergedRoster = [...prev.roster];
      newHeroes.forEach(hero => {
        if (!mergedRoster.some(h => h.id === hero.id)) {
          mergedRoster.push(hero);
        }
      });

      return {
        ...prev,
        roster: mergedRoster,
        chronosOrganelles: Math.max(0, prev.chronosOrganelles - spentOrganelles),
        stardust: prev.stardust + stardustGained,
      };
    });
  };

  // --- CRAFTING SUCCESS ---
  const handleCraftSuccess = (craftedItem: EquipmentItem, costGold: number, consumedMats: { itemId: string; count: number }[]) => {
    setGameState(prev => {
      let nextInv = [...prev.inventory];

      // Deduct materials
      consumedMats.forEach(mat => {
        nextInv = nextInv.map(inv => {
          if (inv.item.id === mat.itemId) {
            return { ...inv, quantity: Math.max(0, inv.quantity - mat.count) };
          }
          return inv;
        }).filter(inv => inv.quantity > 0);
      });

      // Add crafted item
      const existingCrafted = nextInv.find(inv => inv.item.id === craftedItem.id);
      if (existingCrafted) {
        nextInv = nextInv.map(inv => inv.item.id === craftedItem.id ? { ...inv, quantity: inv.quantity + 1 } : inv);
      } else {
        nextInv.push({ item: craftedItem, quantity: 1 });
      }

      return {
        ...prev,
        gold: Math.max(0, prev.gold - costGold),
        inventory: nextInv,
      };
    });
  };

  const activeFrontlineHeroes = gameState.frontlineHeroIds
    .map(id => gameState.roster.find(h => h.id === id))
    .filter(Boolean) as Hero[];

  const activeReserveHeroes = gameState.reserveHeroIds
    .map(id => gameState.roster.find(h => h.id === id))
    .filter(Boolean) as Hero[];

  return (
    <div className="relative w-screen h-screen bg-[#131b0c] text-[#fefae0] flex flex-col select-none overflow-hidden font-sans">
      {/* --- TOP GLOBAL NAVIGATION HUD --- */}
      <header className="relative z-30 h-14 bg-[#1a2410]/95 backdrop-blur-md border-b border-[#606c38]/40 px-4 flex items-center justify-between shadow-xl">
        {/* Left: App Title & Current Zone */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌿</span>
            <div>
              <h1 className="text-sm font-serif-jrpg font-black text-[#fefae0] tracking-wider">WOODLAND TALES</h1>
              <div className="text-[10px] text-[#dda15e] font-mono">Humblewood & Woodlander Chronicles</div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#fefae0] text-[#283618] rounded-full border border-[#dda15e]/60 text-xs font-bold tracking-wider uppercase shadow-md">
            <Compass className="w-3.5 h-3.5 text-[#bc6c25]" />
            <span>{currentZone.name}</span>
          </div>
        </div>

        {/* Center: Currency HUD (Chronos Organelles, Gold) */}
        <div className="flex items-center gap-3">
          {/* Chronos Organelles (Gacha Currency) */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#283618]/90 border border-[#dda15e]/60 text-xs font-mono font-bold text-[#dda15e] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#dda15e]" />
            <span>{(gameState.chronosOrganelles ?? 0).toLocaleString()} Shards</span>
          </div>

          {/* Gold */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#283618]/90 border border-[#bc6c25]/60 text-xs font-mono font-bold text-[#fefae0] shadow-sm">
            <span className="text-[#dda15e]">🪙</span>
            <span>{(gameState.gold ?? 0).toLocaleString()} G</span>
          </div>
        </div>

        {/* Right: Quick Action Modals Menu */}
        <div className="flex items-center gap-1.5">
          {/* Party Formation */}
          <button
            onClick={() => setShowPartyModal(true)}
            title="Party & Formation"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <Users className="w-4 h-4 text-[#dda15e]" />
            <span className="hidden md:inline">Party</span>
          </button>

          {/* Dreams Gacha */}
          <button
            onClick={() => setShowDreamsModal(true)}
            title="Campfire of Dreams (Encounter Companions)"
            className="p-2 rounded-xl bg-gradient-to-r from-[#bc6c25] to-[#606c38] hover:from-[#a55a1a] hover:to-[#505a2e] text-[#fefae0] text-xs font-bold transition flex items-center gap-1 border border-[#dda15e]/70 shadow-md"
          >
            <Sparkles className="w-4 h-4 text-[#fefae0] animate-spin" style={{ animationDuration: '8s' }} />
            <span className="hidden md:inline">Campfire</span>
          </button>

          {/* World Map */}
          <button
            onClick={() => setShowWorldMapModal(true)}
            title="World Map (Canopy Pathways)"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <Compass className="w-4 h-4 text-[#dda15e]" />
            <span className="hidden md:inline">Map</span>
          </button>

          {/* Crafting / Tea House */}
          <button
            onClick={() => setShowCraftingModal(true)}
            title="Hearth & Tea Workshop (Brewing & Baking)"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <Hammer className="w-4 h-4 text-[#bc6c25]" />
            <span className="hidden md:inline">Tea & Hearth</span>
          </button>

          {/* Codex & Field Journal */}
          <button
            onClick={() => setShowCodexModal(true)}
            title="Botanical Field Journal & Canopy Stickers"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <BookOpen className="w-4 h-4 text-[#dda15e]" />
            <span className="hidden md:inline">Journal & Stickers</span>
            {gameState.unlockedStickerIds && gameState.unlockedStickerIds.length > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[#dda15e] text-[#131b0c] font-black leading-none">
                {gameState.unlockedStickerIds.length}
              </span>
            )}
          </button>

          {/* Guide Creatures */}
          <button
            onClick={() => setShowGuideCreaturesModal(true)}
            title="Sanctuary Guide Creatures & Attunement"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <span className="text-sm">🦋</span>
            <span className="hidden lg:inline">Guides</span>
          </button>

          {/* Consent Cartography */}
          <button
            onClick={() => setShowConsentModal(true)}
            title="Consent Cartography (Sovereign Thresholds)"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <span className="text-sm">🧭</span>
            <span className="hidden lg:inline">Thresholds</span>
          </button>

          {/* Keylontic Codes */}
          <button
            onClick={() => setShowKeylonticModal(true)}
            title="Keylontic Morphocrystal Codes & Frequencies"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-indigo-300 border border-indigo-500/40 text-xs font-bold transition flex items-center gap-1 shadow-sm"
          >
            <span className="text-sm">💎</span>
            <span className="hidden lg:inline">Keylontic</span>
          </button>

          {/* Settings */}
          <button
            onClick={() => setShowSettingsModal(true)}
            title="Settings & Saves"
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#dda15e] border border-[#606c38]/60 transition"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Audio Mute */}
          <button
            onClick={handleToggleMute}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="p-2 rounded-xl bg-[#283618] hover:bg-[#34451f] text-[#fefae0] border border-[#606c38]/60 transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#bc6c25]" /> : <Volume2 className="w-4 h-4 text-[#dda15e]" />}
          </button>
        </div>
      </header>

      {/* --- MAIN GAMEPLAY VIEWPORT --- */}
      <main className="relative flex-1 overflow-hidden">
        {currentScene === 'explore' ? (
          <ExplorationView
            zone={currentZone}
            playerX={gameState.playerX ?? 20}
            onUpdatePlayerX={handlePlayerMove}
            party={activeFrontlineHeroes}
            gold={gameState.gold ?? 0}
            chronosOrganelles={gameState.chronosOrganelles ?? 0}
            activeCat={gameState.foundCats?.find(c => c.id === gameState.equippedCatId) || (gameState.foundCatIds?.length > 0 ? { id: 'pico', name: 'Pico', breed: 'Moss Piglet Tardigrade', bonusEffect: '+5% EXP from all battles', foundLocation: 'Nucleus Metropolis', icon: 'Cat' } : undefined)}
            activeGuideCreatureId={gameState.activeGuideCreatureId || 'barnaby_peeps'}
            currentConsentThreshold={gameState.currentConsentThreshold || 'green'}
            piezoResonanceLevel={gameState.piezoResonanceLevel ?? 85}
            collectedNodeIds={gameState.collectedResourceNodeIds || []}
            onTriggerNode={handleTriggerNode}
            onStartEncounter={(enemyIds, isHorror) => handleStartBattle(enemyIds, isHorror)}
            onOpenParty={() => setShowPartyModal(true)}
            onOpenMenu={() => setShowSettingsModal(true)}
            onOpenWorldMap={() => setShowWorldMapModal(true)}
            onOpenGacha={() => setShowDreamsModal(true)}
            onOpenAbilityBoard={() => {
              if (activeFrontlineHeroes[0]) {
                setAbilityBoardHero(activeFrontlineHeroes[0]);
              }
            }}
            onOpenGuideCreatures={() => setShowGuideCreaturesModal(true)}
            onOpenConsentModal={() => setShowConsentModal(true)}
            onOpenKeylonticModal={() => setShowKeylonticModal(true)}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <BattleView
            initialFrontline={activeFrontlineHeroes}
            initialReserve={activeReserveHeroes}
            enemyIds={battleEnemies}
            isHorror={battleIsHorror}
            onBattleVictory={handleBattleVictory}
            onBattleDefeat={handleBattleDefeat}
          />
        )}
      </main>

      {/* --- MODALS & OVERLAYS --- */}
      {/* Sanctuary Guide Creatures Attunement */}
      {showGuideCreaturesModal && (
        <GuideCreaturesModal
          activeCreatureId={gameState.activeGuideCreatureId || 'barnaby_peeps'}
          onSelectCreature={handleSelectGuideCreature}
          onClose={() => setShowGuideCreaturesModal(false)}
        />
      )}

      {/* Consent Cartography Sovereign Thresholds */}
      {showConsentModal && (
        <ConsentCartographyModal
          currentThreshold={gameState.currentConsentThreshold || 'green'}
          onSelectThreshold={handleSelectConsentThreshold}
          onClose={() => setShowConsentModal(false)}
        />
      )}

      {/* Keylontic Frequency Code Decoder */}
      {showKeylonticModal && (
        <KeylonticDecoderModal
          decodedCodeIds={gameState.decodedKeylonticIds || []}
          onDecodeCode={handleDecodeKeylontic}
          onClose={() => setShowKeylonticModal(false)}
        />
      )}

      {/* Party & Formation */}
      {showPartyModal && (
        <PartyView
          roster={gameState.roster}
          frontlineHeroIds={gameState.frontlineHeroIds}
          reserveHeroIds={gameState.reserveHeroIds}
          inventory={gameState.inventory}
          onUpdateFormation={handleUpdateFormation}
          onUpdateHeroEquipment={handleUpdateEquipment}
          onUpdateHeroEquippedSkills={handleUpdateEquippedSkills}
          onOpenAbilityBoard={(hero) => {
            setShowPartyModal(false);
            setAbilityBoardHero(hero);
          }}
          onClose={() => setShowPartyModal(false)}
        />
      )}

      {/* Ability Board Sphere Grid */}
      {abilityBoardHero && (
        <AbilityBoardView
          hero={gameState.roster.find(h => h.id === abilityBoardHero.id) || abilityBoardHero}
          onUnlockNode={handleUnlockAbilityNode}
          onClose={() => setAbilityBoardHero(null)}
        />
      )}

      {/* Gallery of Dreams (Gacha Altar) */}
      {showDreamsModal && (
        <GalleryOfDreams
          chronosOrganelles={gameState.chronosOrganelles}
          stardust={gameState.stardust}
          roster={gameState.roster}
          onSummonSuccess={handleSummonSuccess}
          onClose={() => setShowDreamsModal(false)}
        />
      )}

      {/* Ribosome Gene Forge (Crafting) */}
      {showCraftingModal && (
        <CraftingView
          gold={gameState.gold}
          inventory={gameState.inventory}
          onCraftSuccess={handleCraftSuccess}
          onClose={() => setShowCraftingModal(false)}
        />
      )}

      {/* World Map Fast Travel */}
      {showWorldMapModal && (
        <WorldMapView
          currentZoneId={gameState.currentZoneId}
          onSelectZone={handleZoneTravel}
          onClose={() => setShowWorldMapModal(false)}
        />
      )}

      {/* Codex & Bestiary */}
      {showCodexModal && (
        <CodexView
          activeQuests={gameState.activeQuests}
          completedQuestIds={gameState.completedQuestIds}
          encounteredEnemyIds={gameState.encounteredEnemyIds}
          foundCats={[]}
          unlockedStickerIds={gameState.unlockedStickerIds || []}
          placedStickers={gameState.placedStickers || []}
          onUnlockSticker={handleUnlockSticker}
          onUpdatePlacedStickers={handleUpdatePlacedStickers}
          onClose={() => setShowCodexModal(false)}
        />
      )}

      {/* Settings & Save Management */}
      {showSettingsModal && (
        <SettingsModal
          gameState={gameState}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onLoadSaveState={(loaded) => {
            setGameState(loaded);
            setShowSettingsModal(false);
          }}
          onResetGame={() => {
            const fresh = createDefaultGameState();
            setGameState(fresh);
            setShowSettingsModal(false);
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Visual Novel Story Dialogue Modal */}
      {activeDialogue && (
        <DialogueModal
          dialogue={activeDialogue}
          onChoiceSelect={handleDialogueChoice}
          onClose={() => setActiveDialogue(null)}
        />
      )}
    </div>
  );
}
export default App;
