import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container notfound">
      <h1>404 — Sayfa bulunamadı</h1>
      <p>Aradığınız sayfa taşınmış veya kaldırılmış olabilir.</p>
      <p><Link href="/" style={{ color: 'var(--accent)' }}>← Ana Sayfa</Link></p>
    </div>
  );
}
