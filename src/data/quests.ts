import { Quest, DialogueNode } from '../types';

export const ALL_QUESTS: Quest[] = [
  {
    id: 'main_q1',
    title: 'Chapter 1: The Morning Harvest & Sweet Willow Brew',
    category: 'main',
    recommendedLevel: 1,
    era: 'Alderheart & Meadowfen',
    summary: 'The morning sun has risen over Alderheart. Elder Corin has asked you to gather wild elderberries and sweet chamomile from Meadowfen to steep the ceremonial harvest tea.',
    steps: [
      {
        description: 'Speak with Elder Corin in Alderheart Perch Central Plaza.',
        isCompleted: false,
        targetZoneId: 'nucleus_city',
      },
      {
        description: 'Stroll into Meadowfen Brooks and forage Wild Alderheart Elderberries and Chamomile.',
        isCompleted: false,
        targetZoneId: 'cytosol_plains',
      },
      {
        description: 'Visit Hanna\'s Hearth Workshop in the Perch to steep your first batch of warm tea!',
        isCompleted: false,
        targetZoneId: 'nucleus_city',
      }
    ],
    rewards: {
      exp: 300,
      gold: 400,
      chronosOrganelles: 150,
    },
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'main_q2',
    title: 'Chapter 2: The Starlit Melody & The Ancient Roots',
    category: 'main',
    recommendedLevel: 3,
    era: 'Whispering Hollow & Starlit Canopy',
    summary: 'Travel down to the tranquil Whispering Hollow to gather willow bark for Rowan, then climb to the Starlit Observatory to play a songbird flute melody with Vesper.',
    steps: [
      {
        description: 'Explore the Whispering Hollow and gather Weeping Willow Bark from the mother roots.',
        isCompleted: false,
        targetZoneId: 'primordial_mire',
      },
      {
        description: 'Climb to the Starlit Canopy and share a cup of Celestial Dew with Vesper at the Observatory.',
        isCompleted: false,
        targetZoneId: 'cosmic_membrane',
      }
    ],
    rewards: {
      exp: 800,
      gold: 900,
      chronosOrganelles: 250,
    },
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'side_q1',
    title: 'Pip\'s Honey Acorn Pie Festival',
    category: 'side',
    recommendedLevel: 2,
    era: 'Alderheart Perch',
    summary: 'Pip needs fresh acorn flour and clover honey to bake a celebratory batch of warm Honey Acorn Pies for everyone in the Perch.',
    steps: [
      {
        description: 'Forage 3 Milled Acorn Flour and 2 Clover Honeycombs from Meadowfen.',
        isCompleted: false,
        targetZoneId: 'cytosol_plains',
      },
      {
        description: 'Bring the ingredients to Pip in Alderheart Perch Plaza.',
        isCompleted: false,
        targetZoneId: 'nucleus_city',
      }
    ],
    rewards: {
      exp: 250,
      gold: 350,
      chronosOrganelles: 100,
    },
    isCompleted: false,
    isActive: false,
  }
];

export const ALL_DIALOGUES: Record<string, DialogueNode> = {
  elder_intro_dialogue: {
    speaker: 'Elder Corin',
    speakerTitle: 'Corvum Archivist & Village Elder',
    avatarColor: '#6366f1',
    text: 'Welcome, dear traveler, to Alderheart Perch. Listen to the gentle rustle of leaves... the morning breeze carries the scent of blossoming elderberries. Have you had your morning tea yet?',
    choices: [
      {
        label: 'Not yet! What tea do you recommend today?',
        nextDialogueId: 'elder_tea_recommendation',
      },
      {
        label: 'How can I help the woodland community today?',
        nextDialogueId: 'elder_commence_quest',
      }
    ]
  },

  elder_tea_recommendation: {
    speaker: 'Elder Corin',
    speakerTitle: 'Corvum Archivist & Village Elder',
    avatarColor: '#6366f1',
    text: 'The Alderheart Elderberry Brew is magnificent for travelers—steeped with tart berries and sweet clover. Pip has also been baking warm acorn honey pies that melt right on your tongue!',
    choices: [
      {
        label: 'I will gather some fresh berries in Meadowfen right away!',
        nextDialogueId: 'elder_commence_quest',
      }
    ]
  },

  elder_commence_quest: {
    speaker: 'Elder Corin',
    speakerTitle: 'Corvum Archivist & Village Elder',
    avatarColor: '#6366f1',
    text: 'Head east along the wooden suspension bridge down to Meadowfen Brooks. Take your time, enjoy the songbirds, and forage sweet elderberries and chamomile. Return to Hanna\'s workshop whenever you wish to brew!',
    nextDialogueId: undefined,
  },

  pip_special_dialogue: {
    speaker: 'Pip the Baker',
    speakerTitle: 'Jerbeen Sweet Treats Specialist',
    avatarColor: '#f59e0b',
    text: 'Squeak! Hello! Pip is baking warm Honey Acorn Pies this morning! If you ever find wild elderberries or clover honey in the meadows, bring them to Hanna\'s kitchen and we can bake together!',
    choices: [
      {
        label: 'Open the Tea & Hearth Bakery Menu',
        onSelectAction: 'OPEN_CRAFTING',
      },
      {
        label: 'Pet Pip gently on the ears',
        nextDialogueId: 'pip_pet_dialogue',
      },
      {
        label: 'See you around, Pip!',
        nextDialogueId: undefined,
      }
    ]
  },

  pip_pet_dialogue: {
    speaker: 'Pip the Baker',
    speakerTitle: 'Jerbeen Sweet Treats Specialist',
    avatarColor: '#f59e0b',
    text: 'Aww, Pip loves ear scratches! Here, take a warm little berry crumb muffin for the road! (+10 Friendship ❤️)',
    nextDialogueId: undefined,
  },

  blacksmith_intro_dialogue: {
    speaker: 'Hanna the Weaver',
    speakerTitle: 'Hhedge Artisan & Workshop Host',
    avatarColor: '#06b6d4',
    text: 'Welcome to my hearth workshop! The kettle is always bubbling gently on the stove. Whether you want to steep fragrant herbal teas, bake delicious pies, or whittle wooden flutes, you are always welcome here.',
    choices: [
      {
        label: 'Open the Tea Brewing, Bakery & Woodcraft Workshop',
        onSelectAction: 'OPEN_CRAFTING',
      },
      {
        label: 'Just stopping by to warm up by the stove.',
        nextDialogueId: undefined,
      }
    ]
  },

  inn_keeper_dialogue: {
    speaker: 'Sweet Willow Tea Host',
    speakerTitle: 'Hearth & Tea Room Keeper',
    avatarColor: '#10b981',
    text: 'Welcome to the Sweet Willow! Pull up a soft mossy cushion by the crackling hearth fire. Rest your wings and paws—all fatigue and cares fade away in our warm tea room.',
    choices: [
      {
        label: 'Rest by the hearth and fully replenish Party (Free)',
        onSelectAction: 'REST_INN',
      },
      {
        label: 'Just enjoying the cozy atmosphere, thank you!',
        nextDialogueId: undefined,
      }
    ]
  },

  memory_tree_dialogue: {
    speaker: 'Tree of Eternal Memory',
    speakerTitle: 'Woodland Lore & Field Journal',
    avatarColor: '#8b5cf6',
    text: 'The ancient bark hums with peaceful memories. In this tranquil sanctuary, you can review your botanical foraging journal, herbal tea recipes, and companion friendship chronicles.',
    choices: [
      {
        label: 'Open the Field Journal & Flora Codex',
        onSelectAction: 'OPEN_CODEX',
      },
      {
        label: 'Bask in the peaceful silence.',
        nextDialogueId: undefined,
      }
    ]
  },

  dreams_gallery_dialogue: {
    speaker: 'Campfire of Encounters',
    speakerTitle: 'Gathering of Woodland Companions',
    avatarColor: '#f97316',
    text: 'Travelers from all corners of Humblewood gather around this cozy campfire to share warm tea and join your slow-life adventures.',
    choices: [
      {
        label: 'Welcome new Birdfolk & Humblefolk Companions',
        onSelectAction: 'OPEN_GACHA',
      },
      {
        label: 'Sit by the warm fire.',
        nextDialogueId: undefined,
      }
    ]
  },

  tea_dialogue: {
    speaker: 'Rowan the Herbalist',
    speakerTitle: 'Cervan Grove Tender',
    avatarColor: '#10b981',
    text: 'The water from the spring has reached the perfect temperature. When we steep dried herbs with love and patience, every sip connects us to the heartbeat of the forest.',
    choices: [
      {
        label: 'Steep a fresh pot of herbal tea',
        onSelectAction: 'OPEN_CRAFTING',
      },
      {
        label: 'Enjoy the calming aroma.',
        nextDialogueId: undefined,
      }
    ]
  },

  bard_dialogue: {
    speaker: 'Vesper the Minstrel',
    speakerTitle: 'Luma Stargazer',
    avatarColor: '#ec4899',
    text: 'The night breeze here in the high branches plays through the cedar flutes like a gentle lullaby. Would you like to sit beneath the constellations and listen to a tranquil melody?',
    choices: [
      {
        label: 'Listen to the Song of the Starlit Canopy',
        nextDialogueId: 'vesper_song_played',
      },
      {
        label: 'Gaze peacefully at the stars.',
        nextDialogueId: undefined,
      }
    ]
  },

  vesper_song_played: {
    speaker: 'Vesper the Minstrel',
    speakerTitle: 'Luma Stargazer',
    avatarColor: '#ec4899',
    text: '♪ ♫ (A delicate, airy flute melody echoes softly across the leaves, soothing your mind and blessing your party with peaceful dreams.) ♫ ♪',
    nextDialogueId: undefined,
  }
};
