export type ElementType = 
  | 'pyrenoid'   // Ember / Fire / Warmth
  | 'osmotic'    // Springwater / Dew / Fluid
  | 'aerotaxis'  // Canopy Breeze / Wind
  | 'geotaxis'   // Earth / Root / Flora
  | 'astral'     // Starlight / Luminescence
  | 'void'       // Dusk / Shadow
  | 'neutral';

export type WeaponType = 
  | 'cilia_blade'    // Whittled Blade / Wood Sword
  | 'flagella_spear' // Walking Staff / Spear
  | 'cytosol_hammer' // Mallet / Wood Hammer
  | 'ribosome_dagger'// Foraging Knife / Dagger
  | 'centriole_bow'  // Feathered Bow / Sling
  | 'organelle_staff';// Herbalist Crook / Staff

export type FolkRace = 
  | 'Foxxkin'    // Possibility / Instinct / Curiosity
  | 'Deerkin'    // Wisdom / Pattern / Roots / Memory
  | 'Ravenkin'   // Significance / Watchers / Storytellers
  | 'Bearkin'    // Craft / Hearth / Stoneheart
  | 'Owlkin'     // Reflection / Midnight Archive
  | 'Nestkin'    // Belonging / Home
  | 'Rabbitfolk' // Vigilance / Quick Care / Burrowrunners
  | 'Hedgekin'   // Regulation / Balance / Boundaries
  | 'Ratfolk'    // Utility / Ingenuity / Essentials
  | 'Beaverkin'  // Flow / Builders of Good Water
  | 'Fae'        // Wonder / Joy / Play
  | 'Corvum'     // Raven / Crow Birdfolk
  | 'Gallus'     // Fowl / Songbird Birdfolk
  | 'Luma'       // Dove / Pigeon / Star Birdfolk
  | 'Raptor'     // Hawk / Falcon Birdfolk
  | 'Strig'      // Owl Birdfolk
  | 'Cervan'     // Deer Humblefolk
  | 'Hhedge'     // Hedgehog Humblefolk
  | 'Jerbeen'    // Mouse / Jerboa Humblefolk
  | 'Mapach'     // Raccoon Humblefolk
  | 'Vulpin'     // Fox Humblefolk
  | 'Woodlander'; // Other gentle woodland resident

export interface TeaRecipe {
  id: string;
  name: string;
  category: 'tea' | 'pastry' | 'craft' | 'remedy';
  description: string;
  aroma: string;
  prepTimeSec: number;
  ingredients: { itemId: string; name: string; count: number; icon: string }[];
  cozyBuff: {
    name: string;
    description: string;
    expBonusPercent?: number;
    forageBonusPercent?: number;
    pacifyChanceBonus?: number;
    friendshipBoost?: number;
    icon: string;
  };
  favoriteHeroIds: string[];
  rewardExperience: number;
  icon: string;
}

export type TargetType = 
  | 'single_enemy'
  | 'all_enemies'
  | 'single_ally'
  | 'all_allies'
  | 'self';

export interface StatModifiers {
  strBuff?: number; // %
  intBuff?: number; // %
  spdBuff?: number; // %
  endBuff?: number; // %
  sprBuff?: number; // %
  typeResistBuff?: number; // %
  physResistBuff?: number; // %
  critRateBuff?: number; // %
  regenHp?: number; // flat or %
  poisonDamage?: number;
  stunDuration?: number;
}

export interface SkillEffect {
  statModifiers?: StatModifiers;
  healPercent?: number;
  healFlat?: number;
  cureStatus?: boolean;
  statusInflict?: 'poison' | 'stun' | 'sleep' | 'freeze' | 'burn';
  statusChance?: number;
  duration?: number; // turns
}

export interface BattleSkill {
  id: string;
  name: string;
  jpName?: string;
  description: string;
  mpCost: number;
  element: ElementType;
  weaponType?: WeaponType;
  powerMultiplier: number; // e.g. 1.2 = 120%
  hitCount: number;
  targetType: TargetType;
  isMagic?: boolean;
  effect?: SkillEffect;
  iconName: string;
  animationStyle: 'slash' | 'thrust' | 'blast' | 'heal' | 'cosmic' | 'osmosis' | 'flame' | 'void';
}

export interface ValorChant {
  name: string;
  level: number;
  description: string;
  dialogueQuote: string;
  effect: {
    allyBuffs?: StatModifiers;
    enemyDebuffs?: StatModifiers;
    duration: number;
  };
}

export interface AbilityBoardNode {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  costAP: number;
  statBonus?: {
    hp?: number;
    mp?: number;
    str?: number;
    int?: number;
    spd?: number;
    end?: number;
    spr?: number;
  };
  unlockSkillId?: string;
  upgradeValorChant?: boolean;
  unlocked: boolean;
  requiredNodeIds: string[];
}

export interface HeroStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  str: number; // Physical attack
  int: number; // Magic attack & healing
  spd: number; // Turn order & AF recharge rate
  end: number; // Physical defense
  spr: number; // Magic defense
  lck: number; // Critical hit chance
}

export interface Hero {
  id: string;
  name: string;
  title: string;
  eraOrigin: string;
  folkRace?: FolkRace;
  stars: number; // 3, 4, or 5
  element: ElementType;
  weaponType: WeaponType;
  level: number;
  exp: number;
  maxExp: number;
  ap: number; // Ability Points for sphere grid
  friendshipHearts?: number; // 0 to 5 hearts
  favoriteTea?: string;
  cozyHobby?: string;
  baseStats: HeroStats;
  currentStats: HeroStats;
  allSkills: BattleSkill[];
  equippedSkillIds: string[]; // Up to 3 active skills + normal attack
  valorChant: ValorChant;
  boardNodes: AbilityBoardNode[];
  lore: string;
  quote: string;
  colorTheme: {
    primary: string;
    accent: string;
    glow: string;
    bgGradient: string;
  };
  equippedWeapon?: EquipmentItem;
  equippedArmor?: EquipmentItem;
  equippedBadge?: EquipmentItem;
  equippedGrasta?: EquipmentItem;
}

export type ItemType = 'weapon' | 'armor' | 'badge' | 'grasta' | 'consumable' | 'material' | 'key_item';

export interface EquipmentItem {
  id: string;
  name: string;
  type: ItemType;
  weaponType?: WeaponType;
  rarity: 1 | 2 | 3 | 4 | 5;
  description: string;
  stats: Partial<HeroStats>;
  elementBonus?: {
    element: ElementType;
    bonusPercent: number;
  };
  specialEffect?: string;
  icon: string;
  sellPrice: number;
  craftCost?: {
    materials: { itemId: string; count: number }[];
    gold: number;
  };
}

export interface EnemyIntent {
  skill: BattleSkill;
  targetHeroIndex?: number;
  telegraphMessage?: string;
}

export interface Enemy {
  id: string;
  name: string;
  title?: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  str: number;
  int: number;
  spd: number;
  end: number;
  spr: number;
  element: ElementType;
  weaknesses: ElementType[];
  resistances: ElementType[];
  absorbs?: ElementType[];
  weaponWeaknesses?: WeaponType[];
  skills: BattleSkill[];
  nextIntents: EnemyIntent[];
  expReward: number;
  goldReward: number;
  drops: { item: EquipmentItem; rate: number }[];
  isBoss?: boolean;
  isHorror?: boolean; // FOE visible roaming field monster
  spriteColor: string;
  spriteShape: 'phage' | 'amoeba' | 'mitochondrion' | 'spore' | 'archaea_golem' | 'void_colossus';
  buffsDebuffs: ActiveStatusEffect[];
}

export interface ActiveStatusEffect {
  id: string;
  name: string;
  icon: string;
  type: 'buff' | 'debuff' | 'status';
  modifiers: StatModifiers;
  turnsRemaining: number;
  sourceHeroName?: string;
}

export interface SelectedTurnAction {
  type: 'attack' | 'skill' | 'switch' | 'guard';
  skillId?: string;
  switchTargetIndex?: number; // Frontline swap with reserve index
  targetEnemyIndex?: number;
}

export interface DamageFloater {
  id: string;
  targetId: string; // 'enemy-0' or 'hero-0'
  targetType: 'enemy' | 'hero';
  value: number | string;
  isCrit?: boolean;
  isWeak?: boolean;
  isResist?: boolean;
  isHeal?: boolean;
  element?: ElementType;
  x: number;
  y: number;
}

export interface BattleTurnLog {
  id: string;
  message: string;
  type: 'damage' | 'heal' | 'buff' | 'vc' | 'af' | 'info';
}

export interface MapInteractableNode {
  id: string;
  x: number; // 0 - 100% position on zone track
  type: 'chest' | 'sparkle_resource' | 'npc' | 'portal' | 'horror' | 'inn' | 'cat';
  label: string;
  subLabel?: string;
  icon: string;
  dialogueId?: string;
  targetZoneId?: string;
  targetX?: number;
  chestReward?: {
    gold?: number;
    chronosOrganelles?: number;
    item?: EquipmentItem;
  };
  resourceDrop?: {
    itemId: string;
    count: number;
  };
  horrorEnemyId?: string;
  isCollected?: boolean;
  catData?: {
    id: string;
    name: string;
    breed: string;
    lore: string;
  };
}

export interface MapZone {
  id: string;
  name: string;
  era: 'primordial' | 'nucleus' | 'cosmic_membrane' | 'organelle_rift';
  eraName: string;
  description: string;
  bgGradient: string;
  parallaxLayers: {
    bgSky: string;
    farSilhouette: string;
    midOrganelles: string;
    ground: string;
    foregroundVignette?: string;
  };
  themeTrack: 'town' | 'field' | 'rift' | 'dungeon';
  nodes: MapInteractableNode[];
  dangerLevel: number;
  possibleEnemies: string[]; // enemy IDs
  bossId?: string;
  widthPercent: number; // e.g. 100 to 200% scrollable
}

export interface DialogueNode {
  speaker: string;
  speakerTitle?: string;
  avatarHeroId?: string;
  avatarColor?: string;
  text: string;
  choices?: {
    label: string;
    nextDialogueId?: string;
    onSelectAction?: string;
  }[];
  nextDialogueId?: string;
  givesQuestId?: string;
  completesQuestId?: string;
}

export interface Quest {
  id: string;
  title: string;
  category: 'main' | 'side' | 'character';
  recommendedLevel: number;
  era: string;
  summary: string;
  steps: {
    description: string;
    isCompleted: boolean;
    targetZoneId?: string;
  }[];
  rewards: {
    exp: number;
    gold: number;
    chronosOrganelles: number;
    items?: EquipmentItem[];
  };
  isCompleted: boolean;
  isActive: boolean;
}

export type ConsentThreshold = 'green' | 'yellow' | 'purple' | 'red';

export interface GuideCreature {
  id: string;
  name: string;
  title: string;
  icon: string;
  visual: string;
  lore: string;
  signal: string;
  color: string;
  resonanceBonus: {
    name: string;
    description: string;
    expBonus?: number;
    forageBonus?: number;
    pacifyChanceBonus?: number;
    piezoRegenRate?: number;
  };
}

export interface KeylonticCode {
  id: string;
  glyph: string;
  name: string;
  dialect: 'Luminae' | 'High-Gnomish' | 'Sentisounds' | 'High-Sylvan' | 'Weft-Kind';
  frequencyHz: string;
  translation: string;
  esotericMeaning: string;
  harmonicEffect: string;
  foundZone: string;
}

export interface CompanionCat {
  id: string;
  name: string;
  breed: string;
  bonusEffect: string;
  foundLocation: string;
  icon: string;
}

export interface GameSaveState {
  version: number;
  saveTimestamp: number;
  playtimeSeconds: number;
  roster: Hero[];
  frontlineHeroIds: (string | null)[]; // Max 4
  reserveHeroIds: (string | null)[];   // Max 2
  currentZoneId: string;
  playerX: number;
  playerPos?: { x: number };
  gold: number;
  chronosOrganelles: number; // Premium summon crystals / acorns
  stardust: number;          // Pity / Shop currency
  inventory: { item: EquipmentItem; quantity: number }[];
  activeQuests: Quest[];
  completedQuestIds: string[];
  collectedResourceNodeIds: string[];
  collectedNodeIds?: string[];
  encounteredEnemyIds: string[];
  encounteredEnemies?: string[];
  foundCatIds: string[];
  foundCats?: CompanionCat[];
  equippedCatId?: string;
  lastInnRestTimestamp?: number;
  brewedRecipeIds?: string[];
  activeCozyBuff?: {
    name: string;
    description: string;
    icon: string;
    expiresTimestamp?: number;
  };
  // Canonical Whisperwood & Triquel Features
  activeGuideCreatureId?: string;
  currentConsentThreshold?: ConsentThreshold;
  decodedKeylonticIds?: string[];
  piezoResonanceLevel?: number; // 0 to 100%
  // Canopy Sticker Collection System
  unlockedStickerIds?: string[];
  placedStickers?: PlacedSticker[];
}

export type StickerRarity = 'common' | 'rare' | 'legendary' | 'celestial';
export type StickerCategory = 'flora' | 'fauna';

export interface CanopySticker {
  id: string;
  name: string;
  category: StickerCategory;
  rarity: StickerRarity;
  icon: string;
  accentColor: string; // Hex color for glow / border
  badgeBg: string;
  badgeBorder: string;
  textColor: string;
  flavorText: string;
  lore: string;
  discoverySource: string; // e.g. "Harvested from Starlight Orchid in Nightforest Canopy"
  hint: string;
  associatedNodeId?: string; // Node ID that triggers unlocking when foraged
  associatedZoneId?: string; // Zone ID
  passiveBonus: {
    title: string;
    description: string;
  };
}

export interface PlacedSticker {
  instanceId: string;
  stickerId: string;
  x: number; // percentage (5-85) on parchment page
  y: number; // percentage (5-85) on parchment page
  rotation: number; // degrees e.g. -15 to +15
  scale: number; // e.g. 1.0
}
