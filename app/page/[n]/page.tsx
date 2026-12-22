import { notFound } from 'next/navigation';
import { POSTS } from '@/lib/data';
import { POSTS_PER_PAGE } from '@/lib/config';
import HomeListing from '@/components/HomeListing';

// /page/2/ ... (ilk haber hero'da olduğu için listeden çıkarılmıştır)
const TOTAL_PAGES = Math.max(1, Math.ceil((POSTS.length - 1) / POSTS_PER_PAGE));

export function generateStaticParams() {
  return Array.from({ length: TOTAL_PAGES - 1 }, (_, i) => ({ n: String(i + 2) }));
}

export default function PaginatedHomePage({ params }: { params: { n: string } }) {
  const page = parseInt(params.n, 10);
  if (!Number.isFinite(page) || page < 2 || page > TOTAL_PAGES) notFound();
  return <HomeListing page={page} />;
}
