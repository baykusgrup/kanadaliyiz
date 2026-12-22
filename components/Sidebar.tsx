import Link from 'next/link';
import { CATEGORIES, TAGS, popularPosts } from '@/lib/data';
import AdSlot from './AdSlot';

export default function Sidebar() {
  const popular = popularPosts(5);
  return (
    <aside className="sidebar">
      <AdSlot slot="sidebar" format="rectangle" />
      <div className="widget">
        <h3>Popüler</h3>
        <ol>
          {popular.map((p, i) => (
            <li key={p.id}>
              <span className="pop-num">{i + 1}.</span>
              <Link href={`/${p.slug}/`}>{p.title}</Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="widget">
        <h3>Kategoriler</h3>
        <ul className="cat-links">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={`/kategori/${c.slug}/`}>
                <span>{c.name}</span>
                <span className="cat-count">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="widget">
        <h3>Etiketler</h3>
        <div className="tag-cloud">
          {TAGS.map((t) => (
            <Link key={t.slug} href={`/etiket/${t.slug}/`}>{t.name}</Link>
          ))}
        </div>
      </div>
      <div className="widget">
        <h3>Arşiv</h3>
        <p style={{ margin: 0, fontSize: '.9rem', color: 'var(--ink-soft)' }}>
          Bu site 2019–2020 yılları arasında yayımlanan KANADALIYIZ içeriklerinin
          arşividir. Yazılar ve okuyucu yorumları olduğu gibi korunmuştur.
        </p>
      </div>
    </aside>
  );
}
