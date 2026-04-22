import type { Villager } from '../types';

export const villagers: Villager[] = [
  {
    id: 'kenli',
    slug: 'kenli',
    name: 'Kenli',
    homeZone: 'Kilima',
    routeTags: ['kilima-village', 'town-hall'],
    likedItemIds: ['fiber_cloth', 'apple'],
    lovedItemIds: ['apple_jam', 'oyster_akwinduu']
  },
  {
    id: 'jina',
    slug: 'jina',
    name: 'Jina',
    homeZone: 'Kilima',
    routeTags: ['kilima-village', 'library'],
    likedItemIds: ['fiber_cloth', 'ancient_book'],
    lovedItemIds: ['silk_thread', 'brightshroom']
  },
  {
    id: 'naio',
    slug: 'naio',
    name: "Nai'o",
    homeZone: 'Kilima',
    routeTags: ['kilima-fields'],
    likedItemIds: ['apple', 'vegetable_soup'],
    lovedItemIds: ['oyster_akwinduu', 'sweet_leaf']
  },
  {
    id: 'hodari',
    slug: 'hodari',
    name: 'Hodari',
    homeZone: 'Bahari Bay',
    routeTags: ['bahari-central'],
    likedItemIds: ['copper_ore', 'stone_brick'],
    lovedItemIds: ['gold_ore', 'heat_root']
  },
  {
    id: 'subira',
    slug: 'subira',
    name: 'Subira',
    homeZone: 'Kilima',
    routeTags: ['kilima-village', 'inn'],
    likedItemIds: ['silk_thread', 'apple_jam'],
    lovedItemIds: ['oyster_akwinduu', 'ancient_book']
  }
];
