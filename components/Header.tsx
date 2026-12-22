import Link from 'next/link';
import Image from 'next/image';
import { CATEGORIES } from '@/lib/data';
import { SITE } from '@/lib/config';

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={SITE.name}>
          <Image src="/logo.png" alt={`${SITE.name} logosu`} width={56} height={56} priority />
          <span className="brand-text">
            <span className="brand-name">{SITE.name}</span>
            <span className="brand-tagline">{SITE.tagline}</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Ana menü">
          <Link href="/">Ana Sayfa</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/kategori/${c.slug}/`}>{c.name}</Link>
          ))}
          <Link href="/hakkimizda/">Hakkımızda</Link>
          <Link href="/contact/">İletişim</Link>
          <Link href="/ara/" className="nav-search" aria-label="Ara">🔍 Ara</Link>
        </nav>
      </div>
    </header>
  );
}
