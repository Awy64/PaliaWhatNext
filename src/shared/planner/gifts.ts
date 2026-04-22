import { items, villagers } from '../game-data';
import type { GiftRecommendation, InventoryEntry } from '../types';
import { quantityFor } from './helpers';

export const recommendGifts = (
  inventory: InventoryEntry[],
  storage: InventoryEntry[],
  onlyVillagers: string[] = []
): GiftRecommendation[] => {
  const pool = onlyVillagers.length
    ? villagers.filter((villager) => onlyVillagers.includes(villager.id))
    : villagers;

  const allOwned = [...inventory, ...storage];

  return pool
    .flatMap((villager) => {
      const candidates = [...villager.lovedItemIds, ...villager.likedItemIds];

      return candidates
        .map((itemId) => {
          const quantityOwned = quantityFor(allOwned, itemId);
          if (!quantityOwned) return null;

          const item = items.find((entry) => entry.id === itemId);
          const loved = villager.lovedItemIds.includes(itemId);

          return {
            villagerId: villager.id,
            villagerName: villager.name,
            itemId,
            itemName: item?.name ?? itemId,
            quantityOwned,
            score: (loved ? 18 : 12) + Math.min(quantityOwned, 5)
          } satisfies GiftRecommendation;
        })
        .filter((entry): entry is GiftRecommendation => Boolean(entry));
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 5);
};
