import { Transaction, TransactionPhoto } from '../types/finance';

export const MAX_EXPENSE_PHOTOS = 10;

export function normalizeTransactionPhotos(
  tx: Pick<
    Transaction,
    'photos' | 'photoUri' | 'photoWidth' | 'photoHeight' | 'photoCreatedAt'
  >
): TransactionPhoto[] {
  if (Array.isArray(tx.photos) && tx.photos.length > 0) {
    const seen = new Set<string>();
    return tx.photos.filter((p) => {
      if (!p?.uri || seen.has(p.uri)) return false;
      seen.add(p.uri);
      return true;
    });
  }
  if (tx.photoUri) {
    return [
      {
        id: 'legacy-photo',
        uri: tx.photoUri,
        width: tx.photoWidth,
        height: tx.photoHeight,
        createdAt: tx.photoCreatedAt,
      },
    ];
  }
  return [];
}

export function mergePhotosWithLimit(
  existing: TransactionPhoto[],
  incoming: TransactionPhoto[],
  maxCount: number = MAX_EXPENSE_PHOTOS
): {
  photos: TransactionPhoto[];
  addedCount: number;
  truncatedCount: number;
} {
  const seenUris = new Set(existing.map((p) => p.uri));
  const result = [...existing];
  let addedCount = 0;
  let truncatedCount = 0;

  for (const item of incoming) {
    if (!item?.uri || seenUris.has(item.uri)) continue;
    if (result.length >= maxCount) {
      truncatedCount += 1;
      continue;
    }
    seenUris.add(item.uri);
    result.push(item);
    addedCount += 1;
  }

  return { photos: result, addedCount, truncatedCount };
}

export function replacePhotoAtIndex(
  existing: TransactionPhoto[],
  index: number,
  replacement: TransactionPhoto
): TransactionPhoto[] {
  if (index < 0 || index >= existing.length || !replacement?.uri) return existing;
  const duplicateElsewhere = existing.some(
    (p, idx) => idx !== index && p.uri === replacement.uri
  );
  if (duplicateElsewhere) return existing;
  return existing.map((p, idx) => (idx === index ? replacement : p));
}

export function removePhotoAtIndex(
  existing: TransactionPhoto[],
  index: number
): TransactionPhoto[] {
  if (index < 0 || index >= existing.length) return existing;
  return existing.filter((_, idx) => idx !== index);
}

export function movePhoto(
  existing: TransactionPhoto[],
  fromIndex: number,
  toIndex: number
): TransactionPhoto[] {
  if (
    fromIndex < 0 ||
    fromIndex >= existing.length ||
    toIndex < 0 ||
    toIndex >= existing.length ||
    fromIndex === toIndex
  ) {
    return existing;
  }
  const copy = [...existing];
  const [item] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, item);
  return copy;
}
