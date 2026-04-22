import type { Task } from '../types';

export const tasks: Task[] = [
  {
    id: 'prep-fiber-cloth',
    title: 'Craft fiber cloth before leaving home',
    type: 'craft',
    zone: 'Home Plot',
    estimatedMinutes: 8,
    repeatable: true,
    tags: ['crafting', 'gifting', 'home'],
    prereq: { tools: ['loom'], items: [{ itemId: 'fiber', quantity: 10 }] },
    rewards: { crafting: 6, gifting: 4, friendship: 2 },
    routeGroup: 'home-prep',
    produces: [{ itemId: 'fiber_cloth', quantity: 2 }],
    consumes: [{ itemId: 'fiber', quantity: 10 }]
  },
  {
    id: 'prep-apple-jam',
    title: 'Start a preserve batch for premium gifting',
    type: 'craft',
    zone: 'Home Plot',
    estimatedMinutes: 12,
    repeatable: true,
    tags: ['crafting', 'gifting', 'home'],
    prereq: { tools: ['preserves-jar'], items: [{ itemId: 'apple', quantity: 3 }] },
    rewards: { crafting: 5, gifting: 5, money: 2 },
    routeGroup: 'home-prep',
    produces: [{ itemId: 'apple_jam', quantity: 1 }],
    consumes: [{ itemId: 'apple', quantity: 3 }]
  },
  {
    id: 'gift-jina',
    title: 'Visit Jina with a smart gift',
    type: 'gift',
    zone: 'Kilima',
    estimatedMinutes: 10,
    repeatable: false,
    tags: ['friendship', 'gifting', 'social'],
    prereq: { zones: ['Kilima'] },
    rewards: { friendship: 9, gifting: 5, collections: 1 },
    routeGroup: 'kilima-village',
    villagers: ['jina']
  },
  {
    id: 'gift-kenli',
    title: 'Drop by Town Hall for Kenli gifting',
    type: 'gift',
    zone: 'Kilima',
    estimatedMinutes: 10,
    repeatable: false,
    tags: ['friendship', 'gifting', 'social'],
    prereq: { zones: ['Kilima'] },
    rewards: { friendship: 8, gifting: 5 },
    routeGroup: 'kilima-village',
    villagers: ['kenli']
  },
  {
    id: 'gift-subira',
    title: 'Make an inn stop for Subira',
    type: 'gift',
    zone: 'Kilima',
    estimatedMinutes: 12,
    repeatable: false,
    tags: ['friendship', 'gifting', 'social'],
    prereq: { zones: ['Kilima'] },
    rewards: { friendship: 8, gifting: 6 },
    routeGroup: 'kilima-village',
    villagers: ['subira']
  },
  {
    id: 'kilima-forage-loop',
    title: 'Run a compact Kilima forage loop',
    type: 'gather',
    zone: 'Kilima',
    estimatedMinutes: 14,
    repeatable: true,
    tags: ['gathering', 'money'],
    prereq: { zones: ['Kilima'] },
    rewards: { gathering: 7, money: 4, collections: 2 },
    routeGroup: 'kilima-village',
    produces: [
      { itemId: 'mushroom', quantity: 2 },
      { itemId: 'sweet_leaf', quantity: 1 }
    ]
  },
  {
    id: 'kilima-bug-detour',
    title: 'Catch a few bugs on the way',
    type: 'collection',
    zone: 'Kilima',
    estimatedMinutes: 10,
    repeatable: true,
    tags: ['bug-catching', 'collections'],
    prereq: { zones: ['Kilima'] },
    rewards: { collections: 6, money: 2, gathering: 1 },
    routeGroup: 'kilima-village'
  },
  {
    id: 'bahari-copper-loop',
    title: 'Run a short Bahari ore loop',
    type: 'gather',
    zone: 'Bahari Bay',
    estimatedMinutes: 18,
    repeatable: true,
    tags: ['gathering', 'money'],
    prereq: { tools: ['pickaxe'], zones: ['Bahari Bay'] },
    rewards: { gathering: 7, money: 7, crafting: 1 },
    routeGroup: 'bahari-mines',
    produces: [
      { itemId: 'copper_ore', quantity: 4 },
      { itemId: 'iron_ore', quantity: 2 }
    ]
  },
  {
    id: 'bahari-rare-forage',
    title: 'Sweep cliffs for heat root and brightshroom',
    type: 'gather',
    zone: 'Bahari Bay',
    estimatedMinutes: 20,
    repeatable: true,
    tags: ['gathering', 'collections', 'long-travel'],
    prereq: { zones: ['Bahari Bay'] },
    rewards: { gathering: 6, collections: 5, money: 4 },
    routeGroup: 'bahari-cliffs',
    produces: [
      { itemId: 'heat_root', quantity: 1 },
      { itemId: 'brightshroom', quantity: 1 }
    ]
  },
  {
    id: 'hodari-stop',
    title: 'Gift Hodari while already in Bahari',
    type: 'gift',
    zone: 'Bahari Bay',
    estimatedMinutes: 10,
    repeatable: false,
    tags: ['friendship', 'gifting', 'social'],
    prereq: { zones: ['Bahari Bay'] },
    rewards: { friendship: 8, gifting: 4 },
    routeGroup: 'bahari-mines',
    villagers: ['hodari']
  },
  {
    id: 'cook-vegetable-soup',
    title: 'Cook soup if a near-complete recipe is worth it',
    type: 'craft',
    zone: 'Home Plot',
    estimatedMinutes: 10,
    repeatable: true,
    tags: ['crafting', 'cooking', 'gifting', 'home'],
    prereq: {
      tools: ['stove'],
      items: [
        { itemId: 'mushroom', quantity: 2 },
        { itemId: 'sweet_leaf', quantity: 1 }
      ]
    },
    rewards: { crafting: 4, gifting: 4, money: 2 },
    routeGroup: 'home-prep',
    produces: [{ itemId: 'vegetable_soup', quantity: 1 }],
    consumes: [
      { itemId: 'mushroom', quantity: 2 },
      { itemId: 'sweet_leaf', quantity: 1 }
    ]
  },
  {
    id: 'sell-surplus',
    title: 'Sell surplus materials after the run',
    type: 'sell',
    zone: 'Home Plot',
    estimatedMinutes: 5,
    repeatable: true,
    tags: ['money', 'home'],
    prereq: {},
    rewards: { money: 5 },
    routeGroup: 'home-wrap'
  },
  {
    id: 'museum-dropoff',
    title: 'Turn in a collection item if already nearby',
    type: 'collection',
    zone: 'Kilima',
    estimatedMinutes: 8,
    repeatable: true,
    tags: ['collections', 'social'],
    prereq: { zones: ['Kilima'] },
    rewards: { collections: 7, friendship: 1 },
    routeGroup: 'kilima-village'
  }
];
