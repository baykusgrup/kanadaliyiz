'use client';

import { useEffect, useRef } from 'react';
import { ADSENSE } from '@/lib/config';

// Google AdSense reklam birimi. ADSENSE.client tanımlı değilse hiçbir şey
// render etmez (bkz. lib/config.ts).
declare global {
  interface Window { adsbygoogle?: unknown[] }
}

export default function AdSlot({ slot, format = 'fluid', label = true }: {
  slot: keyof typeof ADSENSE.slots;
  format?: string;
  label?: boolean;
}) {
  const ref = useRef<HTMLModElement>(null);
  const adSlot = ADSENSE.slots[slot];
  const enabled = Boolean(ADSENSE.client && adSlot);

  useEffect(() => {
    if (!enabled) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // çift push vb. durumlarda sessizce yut
    }
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className={`ad-slot ad-slot-${slot}`}>
      {label && <span className="ad-label">Reklam</span>}
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE.client}
        data-ad-slot={adSlot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
