import { GameSaveState, Hero, EquipmentItem, Quest, CompanionCat } from '../types';
import { INITIAL_HEROES } from '../data/heroes';
import { ALL_QUESTS } from '../data/quests';
import { ALL_EQUIPMENT } from '../data/equipment';
import { INITIAL_UNLOCKED_STICKER_IDS } from '../data/stickers';

const SAVE_KEY_PREFIX = 'PARAMECIA_JRPG_SAVE_SLOT_';
const AUTO_SAVE_KEY = 'PARAMECIA_JRPG_AUTOSAVE';

export function createInitialSaveState(): GameSaveState {
  const heroes: Hero[] = JSON.parse(JSON.stringify(INITIAL_HEROES));
  
  // Equip starter weapons
  heroes[0].equippedWeapon = ALL_EQUIPMENT.starter_cilia_blade;
  heroes[1].equippedWeapon = ALL_EQUIPMENT.osmotic_staff;

  const initialQuests: Quest[] = JSON.parse(JSON.stringify(ALL_QUESTS));
  const starterItems: { item: EquipmentItem; quantity: number }[] = [
    { item: ALL_EQUIPMENT.starter_cilia_blade, quantity: 1 },
    { item: ALL_EQUIPMENT.osmotic_staff, quantity: 1 },
    { item: ALL_EQUIPMENT.pyrenoid_crystal, quantity: 4 },
    { item: ALL_EQUIPMENT.membrane_scale, quantity: 5 },
  ];

  const initialCat: CompanionCat = {
    id: 'pico',
    name: 'Pico',
    breed: 'Moss Piglet Tardigrade',
    bonusEffect: '+5% EXP from all battles',
    foundLocation: 'Nucleus Metropolis Central Plaza',
    icon: 'Cat',
  };

  return {
    version: 1,
    saveTimestamp: Date.now(),
    playtimeSeconds: 0,
    roster: heroes,
    frontlineHeroIds: ['kaelen', 'lysa', 'vortimer', 'nyx'],
    reserveHeroIds: ['morpha', 'balthazar'],
    currentZoneId: 'nucleus_city',
    playerX: 30,
    playerPos: { x: 30 },
    gold: 500,
    chronosOrganelles: 1200, // Enough for an exciting first 10-pull!
    stardust: 50,
    inventory: starterItems,
    activeQuests: initialQuests,
    completedQuestIds: [],
    collectedResourceNodeIds: [],
    collectedNodeIds: [],
    encounteredEnemyIds: ['cytosol_spore', 'phage_drone'],
    encounteredEnemies: ['cytosol_spore', 'phage_drone'],
    foundCatIds: ['pico'],
    foundCats: [initialCat],
    equippedCatId: 'pico',
    unlockedStickerIds: [...INITIAL_UNLOCKED_STICKER_IDS],
    placedStickers: [
      { instanceId: 'init_pico', stickerId: 'sticker_barnaby_tardigrade', x: 22, y: 35, rotation: -6, scale: 1 },
      { instanceId: 'init_berry', stickerId: 'sticker_alderheart_elderberry', x: 68, y: 40, rotation: 8, scale: 1 }
    ],
  };
}

export const createDefaultGameState = createInitialSaveState;

export function loadGameState(): GameSaveState {
  return loadGameStateFromSlot(0) || createInitialSaveState();
}

export function saveGameState(state: GameSaveState): boolean {
  return saveGameStateToSlot(0, state);
}

export function saveGameStateToSlot(slot: number, state: GameSaveState): boolean {
  try {
    const key = slot === 0 ? AUTO_SAVE_KEY : `${SAVE_KEY_PREFIX}${slot}`;
    const data = { ...state, saveTimestamp: Date.now() };
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Failed to save game state:', err);
    return false;
  }
}

export function loadGameStateFromSlot(slot: number): GameSaveState | null {
  try {
    const key = slot === 0 ? AUTO_SAVE_KEY : `${SAVE_KEY_PREFIX}${slot}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    const defaultState = createInitialSaveState();
    
    // Merge any newly introduced heroes into saved roster
    let mergedRoster: Hero[] = parsed.roster && parsed.roster.length > 0 ? [...parsed.roster] : defaultState.roster;
    const existingHeroIds = new Set(mergedRoster.map(h => h.id));
    for (const hero of INITIAL_HEROES) {
      if (!existingHeroIds.has(hero.id)) {
        mergedRoster.push(JSON.parse(JSON.stringify(hero)));
      }
    }

    return {
      ...defaultState,
      ...parsed,
      gold: typeof parsed.gold === 'number' ? parsed.gold : defaultState.gold,
      chronosOrganelles: typeof parsed.chronosOrganelles === 'number' ? parsed.chronosOrganelles : defaultState.chronosOrganelles,
      stardust: typeof parsed.stardust === 'number' ? parsed.stardust : defaultState.stardust,
      roster: mergedRoster,
      frontlineHeroIds: parsed.frontlineHeroIds || defaultState.frontlineHeroIds,
      reserveHeroIds: parsed.reserveHeroIds || defaultState.reserveHeroIds,
      inventory: parsed.inventory || defaultState.inventory,
      activeQuests: parsed.activeQuests || defaultState.activeQuests,
      completedQuestIds: parsed.completedQuestIds || defaultState.completedQuestIds,
      collectedResourceNodeIds: parsed.collectedResourceNodeIds || parsed.collectedNodeIds || [],
      encounteredEnemyIds: parsed.encounteredEnemyIds || parsed.encounteredEnemies || defaultState.encounteredEnemyIds,
      foundCatIds: parsed.foundCatIds || defaultState.foundCatIds,
      foundCats: parsed.foundCats || defaultState.foundCats,
      currentZoneId: parsed.currentZoneId || defaultState.currentZoneId,
      playerX: typeof parsed.playerX === 'number' ? parsed.playerX : defaultState.playerX,
      unlockedStickerIds: parsed.unlockedStickerIds && parsed.unlockedStickerIds.length > 0 ? parsed.unlockedStickerIds : defaultState.unlockedStickerIds,
      placedStickers: parsed.placedStickers !== undefined ? parsed.placedStickers : defaultState.placedStickers,
    };
  } catch (err) {
    console.error('Failed to load save state:', err);
    return null;
  }
}

export function getSaveSlotMetadata(): { slot: number; label: string; timestamp?: number; zoneName?: string }[] {
  const slots = [0, 1, 2, 3];
  return slots.map(slot => {
    const state = loadGameStateFromSlot(slot);
    return {
      slot,
      label: slot === 0 ? 'Auto-Save' : `Save Slot ${slot}`,
      timestamp: state?.saveTimestamp,
      zoneName: state?.currentZoneId,
    };
  });
}

export function exportSaveFile(state: GameSaveState): void {
  const jsonStr = JSON.stringify(state, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Paramecia_Save_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importSaveFile(jsonString: string): GameSaveState | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.roster && parsed.currentZoneId) {
      return parsed as GameSaveState;
    }
    return null;
  } catch {
    return null;
  }
}
