import type { Recipe } from '../types';

export const recipes: Recipe[] = [
  {
    id: 'recipe-fiber-cloth',
    outputItemId: 'fiber_cloth',
    station: 'loom',
    outputQty: 2,
    craftMinutes: 8,
    ingredients: [{ itemId: 'fiber', quantity: 10 }]
  },
  {
    id: 'recipe-stone-brick',
    outputItemId: 'stone_brick',
    station: 'smelter',
    outputQty: 2,
    craftMinutes: 6,
    ingredients: [{ itemId: 'sapwood', quantity: 4 }]
  },
  {
    id: 'recipe-apple-jam',
    outputItemId: 'apple_jam',
    station: 'preserves-jar',
    outputQty: 1,
    craftMinutes: 12,
    ingredients: [{ itemId: 'apple', quantity: 3 }]
  },
  {
    id: 'recipe-vegetable-soup',
    outputItemId: 'vegetable_soup',
    station: 'stove',
    outputQty: 1,
    craftMinutes: 10,
    ingredients: [
      { itemId: 'mushroom', quantity: 2 },
      { itemId: 'sweet_leaf', quantity: 1 }
    ]
  },
  {
    id: 'recipe-silk-thread',
    outputItemId: 'silk_thread',
    station: 'loom',
    outputQty: 1,
    craftMinutes: 10,
    ingredients: [{ itemId: 'fiber_cloth', quantity: 2 }]
  }
];
