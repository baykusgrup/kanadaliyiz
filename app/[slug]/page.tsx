import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getItem, commentsFor, relatedPosts, PAGES, POSTS } from '@/lib/data';
import { SITE } from '@/lib/config';
import { formatDate, formatViews } from '@/lib/format';
import Comments from '@/components/Comments';
import Sidebar from '@/components/Sidebar';
import AdSlot from '@/components/AdSlot';
import { PostThumb, default as PostCard } from '@/components/PostCard';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return [...PAGES, ...POSTS].map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const item = getItem(params.slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.excerpt.slice(0, 160),
    alternates: { canonical: `${SITE.url}/${item.slug}/` },
    openGraph: {
      title: item.title,
      description: item.excerpt.slice(0, 160),
      type: 'article',
      images: item.image ? [{ url: item.image }] : undefined,
    },
  };
}

// Yazı içeriğinin ~üçte birine reklam yerleştirmek için HTML'i böl.
function splitContent(html: string): [string, string] {
  const matches = [...html.matchAll(/<\/p>/g)];
  if (matches.length < 6) return [html, ''];
  const idx = matches[Math.floor(matches.length / 3)].index! + 4;
  return [html.slice(0, idx), html.slice(idx)];
}

export default function ArticlePage({ params }: Props) {
  const item = getItem(params.slug);
  if (!item) notFound();
  const comments = commentsFor(item.id);
  const related = item.type === 'post' ? relatedPosts(item) : [];
  const [firstHalf, secondHalf] = splitContent(item.content);

  return (
    <div className="container layout">
      <article className="article">
        <nav className="breadcrumb">
          <Link href="/">Ana Sayfa</Link>
          {item.categories[0] && (
            <>
              {' › '}
              <Link href={`/kategori/${item.categories[0].slug}/`}>{item.categories[0].name}</Link>
            </>
          )}
          {' › '}
          <span>{item.title}</span>
        </nav>

        <h1>{item.title}</h1>

        <div className="article-meta">
          <span>{formatDate(item.date)}</span>
          <span>{item.author}</span>
          {item.views > 0 && <span>{formatViews(item.views)} görüntülenme</span>}
          {comments.length > 0 && (
            <a href="#yorumlar">{comments.length} yorum</a>
          )}
        </div>

        {item.image && (
          <div className="article-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt={item.title} />
          </div>
        )}

        <AdSlot slot="header" format="horizontal" />

        <div className="article-body">
          <div dangerouslySetInnerHTML={{ __html: firstHalf }} />
          <AdSlot slot="inArticle" format="fluid" />
          <div dangerouslySetInnerHTML={{ __html: secondHalf }} />
        </div>

        {item.tags.length > 0 && (
          <div className="article-tags">
            {item.tags.map((t) => (
              <Link key={t.slug} href={`/etiket/${t.slug}/`}>#{t.name}</Link>
            ))}
          </div>
        )}

        {comments.length > 0 && <Comments comments={comments} />}

        {related.length > 0 && (
          <section className="related">
            <h2 className="section-title">İlgili Yazılar</h2>
            <div className="post-grid">
              {related.map((r) => <PostCard key={r.id} item={r} />)}
            </div>
          </section>
        )}
      </article>
      <Sidebar />
    </div>
  );
}
