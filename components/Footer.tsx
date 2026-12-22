import Link from 'next/link';
import { CATEGORIES } from '@/lib/data';
import { SITE } from '@/lib/config';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3>{SITE.name}</h3>
          <p>
            Kanada&apos;ya yeni gelen ve gelmeyi planlayan Türk toplumu için
            hazırlanmış haber ve rehber içeriklerinin arşivi.
          </p>
          <p className="footer-contact">
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />
            {SITE.address}
          </p>
        </div>
        <div>
          <h3>Kategoriler</h3>
          <ul className="footer-cats">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/kategori/${c.slug}/`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Sayfalar</h3>
          <ul>
            <li><Link href="/hakkimizda/">Hakkımızda</Link></li>
            <li><Link href="/contact/">İletişim</Link></li>
            <li><Link href="/ara/">Arama</Link></li>
            <li><a href="/rss.xml">RSS Beslemesi</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          © {SITE.name} — Arşiv içeriği 2019–2020 dönemine aittir.
        </div>
      </div>
    </footer>
  );
}
