import { recipes } from '../game-data';
import type { CraftableRecipeResult, InventoryEntry } from '../types';
import { quantityFor } from './helpers';

export const findCraftingPrep = (
  inventory: InventoryEntry[],
  storage: InventoryEntry[]
): CraftableRecipeResult[] => {
  const owned = [...inventory, ...storage];

  const results: CraftableRecipeResult[] = [];

  for (const recipe of recipes) {
    const missingIngredients = recipe.ingredients
      .map((ingredient) => ({
        itemId: ingredient.itemId,
        quantity: Math.max(0, ingredient.quantity - quantityFor(owned, ingredient.itemId))
      }))
      .filter((ingredient) => ingredient.quantity > 0);

    if (missingIngredients.length === 0) {
      results.push({
        recipeId: recipe.id,
        outputItemId: recipe.outputItemId,
        status: 'ready',
        missingIngredients: []
      });
      continue;
    }

    const missingTotal = missingIngredients.reduce((sum, ingredient) => sum + ingredient.quantity, 0);
    if (missingTotal <= 2) {
      results.push({
        recipeId: recipe.id,
        outputItemId: recipe.outputItemId,
        status: 'near-miss',
        missingIngredients
      });
    }
  }

  return results;
};
