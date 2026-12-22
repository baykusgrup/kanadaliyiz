'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import searchData from '../src/data/search.json';

interface Row {
  id: number; slug: string; type: 'post' | 'page'; title: string;
  date: string; image: string | null; categories: string[]; text: string;
}

const ROWS = searchData as Row[];

function normalize(s: string) {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/İ/g, 'i')
    .replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
}

export default function SearchClient() {
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(20);

  const results = useMemo(() => {
    const terms = normalize(q).split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];
    return ROWS.map((r) => {
      const title = normalize(r.title);
      const text = normalize(r.text);
      let score = 0;
      for (const t of terms) {
        if (title.includes(t)) score += 10;
        if (text.includes(t)) score += 1;
      }
      return { r, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.r.date.localeCompare(a.r.date))
      .slice(0, 200)
      .map((x) => x.r);
  }, [q]);

  return (
    <>
      <form
        className="search-form"
        onSubmit={(e) => { e.preventDefault(); }}
        role="search"
      >
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setLimit(20); }}
          placeholder="Haberlerde ara… (ör: vize, Trudeau, iş imkânları)"
          autoFocus
          aria-label="Arama kutusu"
        />
      </form>

      {q.trim() && (
        <p className="search-count">
          “{q.trim()}” için {results.length} sonuç bulundu.
        </p>
      )}

      <ul className="search-results">
        {results.slice(0, limit).map((r) => (
          <li key={r.id}>
            <Link href={`/${r.slug}/`}>{r.title}</Link>
            <span className="search-meta">
              {r.type === 'page' ? 'Sayfa' : r.categories.join(', ')} · {r.date.slice(0, 10)}
            </span>
          </li>
        ))}
      </ul>

      {results.length > limit && (
        <button className="more-btn" onClick={() => setLimit((n) => n + 40)}>
          Daha fazla göster ({results.length - limit})
        </button>
      )}
    </>
  );
}
