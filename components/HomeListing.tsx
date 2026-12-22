import Link from 'next/link';
import { POSTS } from '@/lib/data';
import { POSTS_PER_PAGE } from '@/lib/config';
import PostCard, { PostThumb } from './PostCard';
import Sidebar from './Sidebar';
import Pagination from './Pagination';
import AdSlot from './AdSlot';
import { formatDate } from '@/lib/format';

export default function HomeListing({ page }: { page: number }) {
  const hero = POSTS[0];
  const list = POSTS.slice(1);
  const start = (page - 1) * POSTS_PER_PAGE;
  const slice = list.slice(start, start + POSTS_PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(list.length / POSTS_PER_PAGE));

  return (
    <div className="container layout">
      <div>
        {page === 1 && (
          <>
            <Link href={`/${hero.slug}/`} className="hero">
              <PostThumb item={hero} />
              <div className="hero-caption">
                <h2>{hero.title}</h2>
                <div className="post-meta">
                  {formatDate(hero.date)} · {hero.author}
                </div>
              </div>
            </Link>
            <AdSlot slot="header" format="horizontal" />
            <h2 className="section-title">Son Haberler</h2>
          </>
        )}
        <div className="post-grid">
          {slice.map((p) => <PostCard key={p.id} item={p} />)}
        </div>
        <Pagination current={page} totalPages={totalPages} basePath="" />
      </div>
      <Sidebar />
    </div>
  );
}
