import type { LayoutProfile } from '../types';

const buildGrid = (rows: number, cols: number, slotSize: number, gap: number, startX: number, startY: number) => {
  const slots = [];
  let index = 0;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      slots.push({
        index,
        x: startX + col * (slotSize + gap),
        y: startY + row * (slotSize + gap),
        width: slotSize,
        height: slotSize
      });
      index += 1;
    }
  }

  return slots;
};

export const layoutProfiles: LayoutProfile[] = [
  {
    id: 'inventory-standard',
    name: 'Inventory Standard (6x5)',
    containerKind: 'inventory',
    width: 680,
    height: 620,
    rows: 5,
    cols: 6,
    slots: buildGrid(5, 6, 88, 8, 56, 94)
  },
  {
    id: 'storage-standard',
    name: 'Storage Standard (8x5)',
    containerKind: 'storage',
    width: 930,
    height: 640,
    rows: 5,
    cols: 8,
    slots: buildGrid(5, 8, 88, 8, 52, 88)
  }
];
