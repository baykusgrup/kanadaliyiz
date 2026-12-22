import Link from 'next/link';

export default function Pagination({ current, totalPages, basePath }: {
  current: number;
  totalPages: number;
  basePath: string; // ör: '' veya '/kategori/ekonomi'
}) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n <= 1 ? `${basePath}/` : `${basePath}/page/${n}/`);
  return (
    <nav className="pagination" aria-label="Sayfalar">
      {current > 1 && <Link href={href(current - 1)}>‹ Önceki</Link>}
      <span className="page-info">Sayfa {current} / {totalPages}</span>
      {current < totalPages && <Link href={href(current + 1)}>Sonraki ›</Link>}
    </nav>
  );
}
