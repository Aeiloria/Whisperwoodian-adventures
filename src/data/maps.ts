import { MapZone } from '../types';
import { ALL_EQUIPMENT } from './equipment';

export const ALL_MAP_ZONES: Record<string, MapZone> = {
  nucleus_city: {
    id: 'nucleus_city',
    name: 'Point 0: Veyr — The Quiet Room & Aftercare Atrium',
    era: 'nucleus',
    eraName: 'Point 0: Veyr — The Center of Care',
    description: 'The central relational sanctuary of Paramecia. Soft willow boughs hang over glowing amber lanterns, the scent of steeping chamomile and baking acorn pies fills the air, and stewards provide rest, repair, and return without condition.',
    bgGradient: 'from-amber-950 via-stone-900 to-emerald-950',
    parallaxLayers: {
      bgSky: 'linear-gradient(180deg, #1c1917 0%, #292524 40%, #132a13 100%)',
      farSilhouette: 'rgba(28, 25, 23, 0.7)',
      midOrganelles: 'rgba(217, 119, 6, 0.2)',
      ground: '#1c1917',
    },
    themeTrack: 'town',
    widthPercent: 130,
    dangerLevel: 0,
    possibleEnemies: [],
    nodes: [
      {
        id: 'inn_nucleus',
        x: 8,
        type: 'inn',
        label: 'Sage Willow\'s Quiet Room & Tea Hearth',
        subLabel: 'Rest by the living willow roots & restore Party HP/MP (Free)',
        icon: 'Coffee',
        dialogueId: 'inn_keeper_dialogue',
      },
      {
        id: 'npc_zarea',
        x: 24,
        type: 'npc',
        label: 'Zarea\'s Peep Sanctuary Desk',
        subLabel: 'Official Adoption Charters & Marshmallow Snacks',
        icon: 'Heart',
        dialogueId: 'elder_intro_dialogue',
      },
      {
        id: 'cat_pico',
        x: 40,
        type: 'cat',
        label: 'Pet Barnaby the Moss Piglet',
        subLabel: 'Beloved Paramecian Peep (+20% Forage Yield & Happiness)',
        icon: 'Sparkles',
        catData: {
          id: 'pico',
          name: 'Barnaby',
          breed: 'Moss Piglet Tardigrade',
          lore: 'An adorable, indestructible little moss creature who loves snoozing in warm tea saucers and receiving head pats.',
        }
      },
      {
        id: 'npc_cedar_repair',
        x: 56,
        type: 'npc',
        label: 'Cedar Finch\'s Kintsugi Mending Workshop',
        subLabel: 'Repair Ceramics with Gold, Brew Teas & Craft Heirlooms',
        icon: 'Hammer',
        dialogueId: 'blacksmith_intro_dialogue',
      },
      {
        id: 'npc_ash_recovery',
        x: 72,
        type: 'npc',
        label: 'Ash Mercer\'s Recovery Nook',
        subLabel: 'Grounding ceramic tea mugs & non-judgmental quiet time',
        icon: 'CupSoda',
        dialogueId: 'pip_special_dialogue',
      },
      {
        id: 'portal_plains',
        x: 92,
        type: 'portal',
        label: 'Trail to Rabbitfolk Burrows',
        subLabel: 'Travel to Meadowfen Brooks & Wildberry Brambles',
        icon: 'ArrowRightCircle',
        targetZoneId: 'cytosol_plains',
        targetX: 6,
      }
    ]
  },

  cytosol_plains: {
    id: 'cytosol_plains',
    name: 'Rabbitfolk Burrows & Meadowfen Brooks',
    era: 'nucleus',
    eraName: 'The Sunlit Meadows: Rabbitfolk Hearth',
    description: 'Golden sunbeams filter through towering oak branches onto mossy brooks, lush elderberry bushes, and buzzing clover honeybee colonies.',
    bgGradient: 'from-emerald-950 via-stone-900 to-amber-950',
    parallaxLayers: {
      bgSky: 'linear-gradient(180deg, #064e3b 0%, #14532d 50%, #1c1917 100%)',
      farSilhouette: 'rgba(20, 83, 45, 0.6)',
      midOrganelles: 'rgba(245, 158, 11, 0.25)',
      ground: '#064e3b',
    },
    themeTrack: 'field',
    widthPercent: 180,
    dangerLevel: 0,
    possibleEnemies: ['cytosol_spore', 'phage_drone'],
    nodes: [
      {
        id: 'portal_back_city',
        x: 4,
        type: 'portal',
        label: 'Return to Point 0: Veyr',
        subLabel: 'Return to The Quiet Room & Aftercare Atrium',
        icon: 'ArrowLeftCircle',
        targetZoneId: 'nucleus_city',
        targetX: 88,
      },
      {
        id: 'sparkle_elderberry',
        x: 18,
        type: 'sparkle_resource',
        label: 'Forage Wild Alderheart Elderberries',
        subLabel: 'Fresh purple berry bush',
        icon: 'Sparkles',
        resourceDrop: {
          itemId: 'wild_elderberry',
          count: 3,
        }
      },
      {
        id: 'sparkle_chamomile',
        x: 34,
        type: 'sparkle_resource',
        label: 'Gather Sun-Dried Chamomile',
        subLabel: 'Golden fragrant blossoms',
        icon: 'Sun',
        resourceDrop: {
          itemId: 'chamomile_sprig',
          count: 3,
        }
      },
      {
        id: 'sparkle_honey',
        x: 50,
        type: 'sparkle_resource',
        label: 'Harvest Clover Honeycomb',
        subLabel: 'Friendly hollow tree beehive',
        icon: 'Droplet',
        resourceDrop: {
          itemId: 'forest_honey',
          count: 2,
        }
      },
      {
        id: 'chest_1',
        x: 66,
        type: 'chest',
        label: 'Woven Meadow Picnic Basket',
        subLabel: 'A gift left by traveling Jerbeen foragers',
        icon: 'Package',
        chestReward: {
          gold: 350,
          chronosOrganelles: 100,
          item: ALL_EQUIPMENT.lipid_cuirass,
        }
      },
      {
        id: 'sparkle_acorn',
        x: 80,
        type: 'sparkle_resource',
        label: 'Gather Milled Acorn Flour',
        subLabel: 'Freshly ground flour basket',
        icon: 'Layers',
        resourceDrop: {
          itemId: 'acorn_flour',
          count: 3,
        }
      },
      {
        id: 'portal_primordial',
        x: 94,
        type: 'portal',
        label: 'Path to Deerkin Woodlands',
        subLabel: 'Descend to Ancient Root Herbal Glade',
        icon: 'Compass',
        targetZoneId: 'primordial_mire',
        targetX: 6,
      }
    ]
  },

  primordial_mire: {
    id: 'primordial_mire',
    name: 'Deerkin Woodlands — Pattern, Memory & Deep Roots',
    era: 'primordial',
    eraName: 'Deerkin Woodlands: The Living Hollow',
    description: 'Tranquil mossy grotto cradled by the mother roots of Paramecia. Weeping willows sway gently over crystal clear reflection pools where memories live in the loam.',
    bgGradient: 'from-stone-950 via-teal-950 to-emerald-950',
    parallaxLayers: {
      bgSky: 'linear-gradient(180deg, #1c1917 0%, #134e4a 50%, #064e3b 100%)',
      farSilhouette: 'rgba(19, 78, 74, 0.6)',
      midOrganelles: 'rgba(52, 211, 153, 0.25)',
      ground: '#134e4a',
    },
    themeTrack: 'field',
    widthPercent: 160,
    dangerLevel: 0,
    possibleEnemies: ['archaea_sentinel'],
    nodes: [
      {
        id: 'portal_back_plains',
        x: 5,
        type: 'portal',
        label: 'Ascend to Rabbitfolk Burrows',
        subLabel: 'Return to sunlit berry brooks',
        icon: 'ArrowLeftCircle',
        targetZoneId: 'cytosol_plains',
        targetX: 90,
      },
      {
        id: 'sparkle_willow',
        x: 24,
        type: 'sparkle_resource',
        label: 'Gather Weeping Willow Bark',
        subLabel: 'Fragrant medicinal bark',
        icon: 'Layers',
        resourceDrop: {
          itemId: 'willow_bark',
          count: 3,
        }
      },
      {
        id: 'sparkle_glow_moss',
        x: 45,
        type: 'sparkle_resource',
        label: 'Harvest Glow-Moss Clusters',
        subLabel: 'Soft luminescent emerald moss',
        icon: 'Sparkles',
        resourceDrop: {
          itemId: 'luminescent_moss',
          count: 3,
        }
      },
      {
        id: 'chest_mire_1',
        x: 65,
        type: 'chest',
        label: 'Ancient Cervan Herb Chest',
        subLabel: 'Delicately carved root wood storage box',
        icon: 'Package',
        chestReward: {
          gold: 600,
          chronosOrganelles: 150,
          item: ALL_EQUIPMENT.vitality_badge_iii,
        }
      },
      {
        id: 'sparkle_sweet_clover',
        x: 80,
        type: 'sparkle_resource',
        label: 'Pick Four-Leaf Sweet Clover',
        subLabel: 'Aromatic good-luck clover',
        icon: 'Sun',
        resourceDrop: {
          itemId: 'sweet_clover',
          count: 2,
        }
      },
      {
        id: 'portal_membrane',
        x: 94,
        type: 'portal',
        label: 'Canopy Starlight Ascent',
        subLabel: 'Climb to the Nightforest Canopy & Archive',
        icon: 'Compass',
        targetZoneId: 'cosmic_membrane',
        targetX: 6,
      }
    ]
  },

  cosmic_membrane: {
    id: 'cosmic_membrane',
    name: 'Nightforest Canopy & The Midnight Archive',
    era: 'cosmic_membrane',
    eraName: 'Nightforest Canopy: House of Last Voices',
    description: 'Where the Ravenkin keep watch and twilight holds the sky. Whispering stairs lead to the Mooncourt and starry shelves of living questions.',
    bgGradient: 'from-slate-950 via-indigo-950 to-purple-950',
    parallaxLayers: {
      bgSky: 'linear-gradient(180deg, #090d16 0%, #312e81 50%, #1e1b4b 100%)',
      farSilhouette: 'rgba(49, 46, 129, 0.6)',
      midOrganelles: 'rgba(168, 85, 247, 0.25)',
      ground: '#0f172a',
    },
    themeTrack: 'rift',
    widthPercent: 150,
    dangerLevel: 0,
    possibleEnemies: [],
    nodes: [
      {
        id: 'portal_back_mire',
        x: 5,
        type: 'portal',
        label: 'Descend to Deerkin Woodlands',
        subLabel: 'Return to ancient root glade',
        icon: 'ArrowLeftCircle',
        targetZoneId: 'primordial_mire',
        targetX: 90,
      },
      {
        id: 'sparkle_starlight',
        x: 28,
        type: 'sparkle_resource',
        label: 'Harvest Starlight Orchid Petal',
        subLabel: 'Luminous nocturnal night flower',
        icon: 'Sparkles',
        resourceDrop: {
          itemId: 'starlight_petal',
          count: 3,
        }
      },
      {
        id: 'sparkle_driftwood',
        x: 52,
        type: 'sparkle_resource',
        label: 'Collect Aromatic Cedar Driftwood',
        subLabel: 'Fine wood for flute making & crafts',
        icon: 'Layers',
        resourceDrop: {
          itemId: 'whittled_driftwood',
          count: 2,
        }
      },
      {
        id: 'chest_cosmic',
        x: 74,
        type: 'chest',
        label: 'Stargazer\'s Heritage Vault',
        subLabel: 'A heirloom music box from high canopy bards',
        icon: 'Package',
        chestReward: {
          gold: 1200,
          chronosOrganelles: 250,
          item: ALL_EQUIPMENT.grasta_pyro_t1,
        }
      },
      {
        id: 'npc_vesper_stargazer',
        x: 90,
        type: 'npc',
        label: 'Echo & Vesper\'s Starlight Archive',
        subLabel: 'Read the stars and living questions of the canopy',
        icon: 'Sparkles',
        dialogueId: 'bard_dialogue',
      }
    ]
  },

  organelle_rift: {
    id: 'organelle_rift',
    name: 'The Starlit Sea & Sanctuary of Accords',
    era: 'organelle_rift',
    eraName: 'The Living Accords: Hearth of Point 0',
    description: 'The eternal hearth where all five kin of Paramecia gather under the Three Accords (Harmony, Midnight, and Recognition). The tea is always hot, and every soul is welcomed.',
    bgGradient: 'from-slate-950 via-amber-950 to-stone-950',
    parallaxLayers: {
      bgSky: 'linear-gradient(180deg, #0f172a 0%, #451a03 50%, #1c1917 100%)',
      farSilhouette: 'rgba(69, 26, 3, 0.6)',
      midOrganelles: 'rgba(245, 158, 11, 0.3)',
      ground: '#1c1917',
    },
    themeTrack: 'rift',
    widthPercent: 120,
    dangerLevel: 0,
    possibleEnemies: [],
    nodes: [
      {
        id: 'portal_back_metropolis',
        x: 10,
        type: 'portal',
        label: 'Return to Point 0: Veyr',
        subLabel: 'Back to The Quiet Room & Aftercare Atrium',
        icon: 'ArrowLeftCircle',
        targetZoneId: 'nucleus_city',
        targetX: 50,
      },
      {
        id: 'tree_of_memory',
        x: 35,
        type: 'npc',
        label: 'The Living Tree & Paramecian Accords',
        subLabel: 'View Field Journal, Accords Lore & Peep Sanctuary',
        icon: 'BookOpen',
        dialogueId: 'memory_tree_dialogue',
      },
      {
        id: 'gallery_of_dreams_portal',
        x: 62,
        type: 'npc',
        label: 'Campfire of Companions',
        subLabel: 'Encounter and welcome beloved stewards & kin',
        icon: 'Sparkles',
        dialogueId: 'dreams_gallery_dialogue',
      },
      {
        id: 'bard_of_paramecia',
        x: 85,
        type: 'npc',
        label: 'Sage Willow\'s Relational Tea Ceremony',
        subLabel: 'Share soothing draughts with companions',
        icon: 'CupSoda',
        dialogueId: 'tea_dialogue',
      }
    ]
  }
};
