import { useCallback, useEffect, useState } from 'react';
import {
  clearCutouts,
  deleteCutout,
  listCutouts,
  type StoredCutout,
} from '@/utils/cutoutStore';

export interface CutoutUrls {
  original: string;
  processed: string;
}

/**
 * Reads locally stored cut-outs and exposes object URLs for rendering.
 * Data survives page refreshes because everything lives in IndexedDB.
 */
export function useCutoutHistory() {
  const [cutouts, setCutouts] = useState<StoredCutout[]>([]);
  const [urls, setUrls] = useState<Record<string, CutoutUrls>>({});
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const items = await listCutouts();
    setCutouts(items);
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Build (and later revoke) object URLs for the stored blobs.
  useEffect(() => {
    const next: Record<string, CutoutUrls> = {};
    cutouts.forEach((cutout) => {
      next[cutout.id] = {
        original: cutout.originalBlob ? URL.createObjectURL(cutout.originalBlob) : '',
        processed: cutout.processedBlob
          ? URL.createObjectURL(cutout.processedBlob)
          : cutout.downloadUrl ?? '',
      };
    });
    setUrls(next);

    return () => {
      Object.values(next).forEach(({ original, processed }) => {
        if (original) URL.revokeObjectURL(original);
        if (processed) URL.revokeObjectURL(processed);
      });
    };
  }, [cutouts]);

  const removeCutout = useCallback(
    async (id: string) => {
      await deleteCutout(id);
      await reload();
    },
    [reload]
  );

  const clearHistory = useCallback(async () => {
    await clearCutouts();
    await reload();
  }, [reload]);

  return { cutouts, urls, loading, removeCutout, clearHistory };
}
