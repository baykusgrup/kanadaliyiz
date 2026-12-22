import Link from 'next/link';
import type { Item } from '@/lib/data';
import { formatDate } from '@/lib/format';

export function PostThumb({ item, className = '' }: { item: Item; className?: string }) {
  if (item.image) {
    // next/image yerine düz <img>: dış URL'ler ve eski arşiv görselleri için sade çözüm
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`thumb ${className}`} src={item.image} alt={item.title} loading="lazy" />;
  }
  return (
    <div className={`thumb thumb-placeholder ${className}`} aria-hidden="true">
      <span>K</span>
    </div>
  );
}

export default function PostCard({ item }: { item: Item }) {
  return (
    <article className="post-card">
      <Link href={`/${item.slug}/`} className="post-card-link">
        <PostThumb item={item} />
        <div className="post-card-body">
          {item.categories[0] && (
            <span className="cat-chip">{item.categories[0].name}</span>
          )}
          <h3>{item.title}</h3>
          <p className="post-card-excerpt">{item.excerpt}</p>
          <div className="post-meta">
            <time dateTime={item.date}>{formatDate(item.date)}</time>
            {item.commentCount > 0 && <span> · {item.commentCount} yorum</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}
