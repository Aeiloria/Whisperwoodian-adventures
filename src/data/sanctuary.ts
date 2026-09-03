import { GuideCreature, KeylonticCode, ConsentThreshold } from '../types';

export const CANONICAL_GUIDE_CREATURES: GuideCreature[] = [
  {
    id: 'lantern_moth',
    name: 'Lantern Moth',
    title: 'Harbinger of Safe Routes',
    icon: '🦋',
    visual: 'Translucent glowing amber-green wings, warm bioluminescent abdomen, delicate feathered antennae.',
    lore: 'Drawn to calm nervous systems and honest intentions. A Lantern Moth lights the perimeter when safety is increasing and a quiet, peaceful path is opened.',
    signal: '🟢 Non-verbal Green (Safe Passage)',
    color: '#10b981',
    resonanceBonus: {
      name: 'Safe Path Luminescence',
      description: '+35% Foraging Yield & highlights safe gathering nodes with glowing amber rings.',
      forageBonus: 35,
      piezoRegenRate: 15,
    },
  },
  {
    id: 'dream_stag',
    name: 'Dream Stag',
    title: 'Walker of Ancestral Paths',
    icon: '🦌',
    visual: 'Condensed starry midnight body, branching crystal antlers of silver constellation light, hoofs of stardust.',
    lore: 'Appears at the edge of the Memory Grove when a traveler is ready for deeper existential questions, guiding them safely through ancestral memory without overwhelm.',
    signal: '🟣 Curiosity / Ancestral Call',
    color: '#818cf8',
    resonanceBonus: {
      name: 'Ancestral Silver Resonance',
      description: '+30% EXP gain from mindful encounters & unlocks ancestral memory echoes in ancient stones.',
      expBonus: 30,
      piezoRegenRate: 20,
    },
  },
  {
    id: 'star_owl',
    name: 'Star Owl',
    title: 'Silent Masked Witness',
    icon: '🦉',
    visual: 'Nebula-swirled midnight eyes, smooth porcelain facial mask, quiet downy feathers that absorb all harsh noise.',
    lore: 'Perches high in the Midnight Archive. Speaks only when asked, holding patient, unforced witness to grief, transitional tears, and quiet truths.',
    signal: '🟡 Soft Caution / Deep Truth',
    color: '#38bdf8',
    resonanceBonus: {
      name: 'Unforced Witness',
      description: '+50% Pacification & dialogue success when calming agitated woodland spirits.',
      pacifyChanceBonus: 50,
      piezoRegenRate: 10,
    },
  },
  {
    id: 'whisper_fox',
    name: 'Whisper Fox',
    title: 'Messenger of Sideways Paths',
    icon: '🦊',
    visual: 'White-blue spectral fur, twin plumed tails tipped in starlight, silent velvet paws moving between roots.',
    lore: 'Discloses liminal thresholds, hidden root passages, and creative sideways solutions when direct pathways seem blocked.',
    signal: '✨ Liminal Curiosity',
    color: '#f97316',
    resonanceBonus: {
      name: 'Sideways Wayfinding',
      description: 'Reveals hidden root shortcuts on all maps & increases exploration movement speed by 25%.',
      piezoRegenRate: 25,
    },
  },
  {
    id: 'barnaby_peeps',
    name: 'Barnaby the Moss-Piglet & The Peeps',
    title: 'Microbial Kin of Slow Living',
    icon: '💧',
    visual: 'Plump water-drop tardigrade form with soft mossy fleece, tiny paddle feet, and friendly doe eyes.',
    lore: 'Resilient tardigrade-kin that remind all folk that rest is not wasted time. Loved by Zarea, Sage Willow, and all sanctuary stewards.',
    signal: '🌱 Pure Unconditional Presence',
    color: '#a3e635',
    resonanceBonus: {
      name: 'Slow Life Warmth',
      description: 'Doubles duration of all steeping tea buffs & restores 5% party HP/MP after every peaceful exploration step.',
      forageBonus: 20,
      piezoRegenRate: 30,
    },
  },
];

export interface ConsentThresholdDetail {
  threshold: ConsentThreshold;
  name: string;
  badge: string;
  colorHex: string;
  icon: string;
  subtext: string;
  description: string;
  etiquette: string;
}

export const CONSENT_THRESHOLDS_INFO: Record<ConsentThreshold, ConsentThresholdDetail> = {
  green: {
    threshold: 'green',
    name: 'Green Sovereign Threshold',
    badge: 'Open Invitation & Warm Hearth',
    colorHex: '#10b981',
    icon: '🌱',
    subtext: 'Safe, welcoming, participatory space',
    description: 'A sovereign welcome to share tea, step into root parlors, exchange stories, and forage together without hindrance.',
    etiquette: 'Approach with open palms, introduce your intention gently, and leave the gate open behind you.',
  },
  yellow: {
    threshold: 'yellow',
    name: 'Yellow Sovereign Threshold',
    badge: 'Mindful Pause & Check-In',
    colorHex: '#eab308',
    icon: '🟡',
    subtext: 'Pacing check, boundary confirmation',
    description: 'A tender slowing of tempo. Requires checking in before continuing: verifying emotional comfort, sensory load, and energy reserves.',
    etiquette: 'Pause at the doorway. Ask: "Is now a good time to continue?" Respect any hesitation without question.',
  },
  purple: {
    threshold: 'purple',
    name: 'Purple Sovereign Threshold',
    badge: 'Fae Curiosity & Sacred Boundary Play',
    colorHex: '#c084fc',
    icon: '🟣',
    subtext: 'Experimental exploration, liminal wonder',
    description: 'Where the Fae courts and Dream Stags roam. A space of poetic curiosity, philosophical questioning, and shifting perspectives.',
    etiquette: 'Bring an offering of song or curiosity. Do not assume literal answers; honor the metaphor and mystery.',
  },
  red: {
    threshold: 'red',
    name: 'Red Sovereign Threshold',
    badge: 'Sacred Sanctuary Wall & Deep Rest',
    colorHex: '#f43f5e',
    icon: '🛑',
    subtext: 'Absolute boundary, non-negotiable refuge',
    description: 'The sanctuary threshold of total privacy, aftercare, and solitude. Nobody may cross without explicit, uncoerced invitation.',
    etiquette: 'Do not knock or press. Place a warm mug of tea on the threshold stone, step back into the grove, and let them rest.',
  },
};

export const KEYLONTIC_CODES_CATALOG: KeylonticCode[] = [
  {
    id: 'key_luminae_01',
    glyph: '𐡁',
    name: 'Aura-Soma Genesis (Veyr-01)',
    dialect: 'Luminae',
    frequencyHz: '528 Hz',
    translation: '“Rooted in Empathy; All burdens lighten when shared.”',
    esotericMeaning: 'The fundamental frequency of Point 0 - Veyr. Calibrates neural peace and heart-rhythm harmony.',
    harmonicEffect: 'Restores +100 Acorns & provides permanent +5% Healing Power to Sage Willow and Deerkin allies.',
    foundZone: 'nucleus_city',
  },
  {
    id: 'key_gnomish_02',
    glyph: '𐡂',
    name: 'Kintsugi Weft-Anchor (Bram-02)',
    dialect: 'High-Gnomish',
    frequencyHz: '432 Hz',
    translation: '“Gold fills the fracture; the repaired vessel is more resilient than the unmarred.”',
    esotericMeaning: 'The architectural cornerstone of Bram\'s Riverforge and Cedar Finch\'s workshop.',
    harmonicEffect: 'Grants +50 Crafting Stardust & reduces all anvil crafting material costs by 15%.',
    foundZone: 'nucleus_city',
  },
  {
    id: 'key_sentisounds_03',
    glyph: '𐡃',
    name: 'Liminal Whispers (Kael-03)',
    dialect: 'Sentisounds',
    frequencyHz: '639 Hz',
    translation: '“When the main path closes, look sideways among the roots; the hidden door is always open.”',
    esotericMeaning: 'The acoustic navigation key used by Foxling scouts in the Canopy Brambles.',
    harmonicEffect: 'Unlocks the secret shortcut trail in Cytosol Plains and grants +15% Speed in all zones.',
    foundZone: 'cytosol_plains',
  },
  {
    id: 'key_sylvan_04',
    glyph: '𐡄',
    name: 'Elowen Branching Thought (Grove-04)',
    dialect: 'High-Sylvan',
    frequencyHz: '741 Hz',
    translation: '“Memory is not a museum of the past, but living soil nourishing tomorrow\'s boughs.”',
    esotericMeaning: 'Chanted during the Cervan Water Resonance Ceremony in the Memory Grove.',
    harmonicEffect: 'Enables deep memory communion with the Dream Stag & grants +20 MP to all party members.',
    foundZone: 'mitochondria_spires',
  },
  {
    id: 'key_weft_05',
    glyph: '𐡅',
    name: 'Myco-Sentinel Piezo Pulse (Sentinel-05)',
    dialect: 'Weft-Kind',
    frequencyHz: '852 Hz',
    translation: '“Quartz spires sing through mycelium; the sanctuary listens, protects, and breathes.”',
    esotericMeaning: 'The master harmonics governing the Piezo-Neural Quartz spires around Whisperwood.',
    harmonicEffect: 'Maximizes Piezo-Resonance recharge rate & unlocks the Sentinel Harmony Aura skill.',
    foundZone: 'membrane_rift',
  },
  {
    id: 'key_triquel_06',
    glyph: '𐡆',
    name: 'The Triquel Accord (Kin-06)',
    dialect: 'Luminae',
    frequencyHz: '963 Hz',
    translation: '“Different paths. Same stars. Always together. Nothing flourishes alone.”',
    esotericMeaning: 'The sovereign covenant uniting Deerkin, Bearkin, Foxlings, Fae, and all woodland folk.',
    harmonicEffect: 'Grants +300 Chronos Acorns & unlocks the full Triquel Chronicle Master Lore Archives.',
    foundZone: 'cosmic_nucleus',
  },
];
