import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TAGS, postsByTag } from '@/lib/data';
import { SITE } from '@/lib/config';
import PostCard from '@/components/PostCard';
import Sidebar from '@/components/Sidebar';
import AdSlot from '@/components/AdSlot';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return TAGS.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const tag = TAGS.find((t) => t.slug === params.slug);
  if (!tag) return {};
  return {
    title: `${tag.name} Etiketli Yazılar`,
    description: `KANADALIYIZ arşivinde "${tag.name}" etiketli yazılar.`,
    alternates: { canonical: `${SITE.url}/etiket/${tag.slug}/` },
  };
}

export default function TagPage({ params }: Props) {
  const tag = TAGS.find((t) => t.slug === params.slug);
  if (!tag) notFound();
  const posts = postsByTag(tag.slug);

  return (
    <>
      <div className="container list-head">
        <div className="breadcrumb"><Link href="/">Ana Sayfa</Link> › Etiket: {tag.name}</div>
        <h1>#{tag.name}</h1>
        <p className="list-count">{posts.length} yazı</p>
      </div>
      <div className="container layout">
        <div>
          <AdSlot slot="header" format="horizontal" />
          <div className="post-grid">
            {posts.map((p) => <PostCard key={p.id} item={p} />)}
          </div>
        </div>
        <Sidebar />
      </div>
    </>
  );
}
