import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CATEGORIES, postsByCategory } from '@/lib/data';
import { SITE } from '@/lib/config';
import PostCard from '@/components/PostCard';
import Sidebar from '@/components/Sidebar';
import AdSlot from '@/components/AdSlot';

interface Props { params: { slug: string } }

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const cat = CATEGORIES.find((c) => c.slug === params.slug);
  if (!cat) return {};
  return {
    title: `${cat.name} Haberleri`,
    description: `KANADALIYIZ arşivinde ${cat.name} kategorisindeki ${cat.count} haber.`,
    alternates: { canonical: `${SITE.url}/kategori/${cat.slug}/` },
  };
}

export default function CategoryPage({ params }: Props) {
  const cat = CATEGORIES.find((c) => c.slug === params.slug);
  if (!cat) notFound();
  const posts = postsByCategory(cat.slug);

  return (
    <>
      <div className="container list-head">
        <div className="breadcrumb"><Link href="/">Ana Sayfa</Link> › {cat.name}</div>
        <h1>{cat.name}</h1>
        <p className="list-count">{posts.length} haber</p>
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
