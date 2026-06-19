'use client';
import { useEffect } from 'react';
import { mergeLocalWishlist, type WishlistItem } from '@/lib/wishlist/actions';

const KEY = 'puerquito:wishlist';

export function WishlistSync() {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as WishlistItem[];
      const valid = parsed.filter((x) => x && x.product_id && x.title);
      if (valid.length === 0) { localStorage.removeItem(KEY); return; }
      mergeLocalWishlist(valid).then(() => localStorage.removeItem(KEY)).catch(() => {});
    } catch { /* ignore */ }
  }, []);
  return null;
}
