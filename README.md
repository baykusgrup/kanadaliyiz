# KANADALIYIZ — Kanada'daki Adresiniz

[kanadaliyiz.com](https://kanadaliyiz.com) WordPress sitesinin (2019–2020 arşivi)
**Next.js** ile yeniden yazılmış, tamamen statik sürümü. Tüm yazılar, sayfalar,
kategoriler, etiketler, görseller ve okuyucu yorumları WordPress veritabanı
dökümünden (Plesk yedeği) birebir taşınmıştır.

## Durum

| İçerik | Sayı |
|---|---|
| Yazı | 133 |
| Sayfa (Hakkımızda, İletişim) | 2 |
| Kategori | 11 |
| Etiket | 23 |
| Onaylı okuyucu yorumu | 2 |
| Taşınan medya dosyası | 1.740 |

## Teknoloji

- **Next.js 14** (App Router, `output: 'export'`) — derleme sonucu tamamen
  statik HTML olduğundan Vercel'de (veya her statik hostta) sıfır sunucu
  maliyetiyle çalışır.
- İçerik, WordPress MySQL dökümünden `scripts/` altındaki Python betikleriyle
  çıkarılıp `src/data/*.json` dosyalarına yazılır ve repoya derlenmiş hâlde
  girer. Veritabanı gerekmez.

## Klasör yapısı

```
app/            Next.js App Router sayfaları
  [slug]/       yazı ve sayfa detayları (WordPress /%postname%/ düzeni korundu)
  kategori/     /kategori/<slug>/
  etiket/       /etiket/<slug>/
  page/[n]/     ana sayfa listeleme sayfalama (/page/2/ ...)
  ara/          istemci tarafı tam metin arama
components/     Header, Footer, kartlar, reklamlar, yorumlar, arama
lib/            veri erişimi, biçimlendirme, AYARLAR (config.ts)
src/data/       WordPress'ten üretilmiş JSON içerik (derlenmiş, repoda)
public/wp-content/uploads/   WordPress'ten taşınan görseller
scripts/        veri çıkarma + RSS/sitemap üretimi (bkz. aşağısı)
```

## Reklam (Google AdSense)

`lib/config.ts` dosyasını düzenleyin:

```ts
export const ADSENSE = {
  client: 'ca-pub-XXXXXXXXXXXXXXXX', // AdSense yayıncı kimliğiniz
  slots: {
    header: '1111111111',    // üst leaderboard
    inArticle: '2222222222', // yazı içi (reklam birimi oluşturunca çıkan slot no)
    sidebar: '3333333333',   // kenar çubuğu 300x250/300x600
    footer: '4444444444',    // alt leaderboard
  },
};
```

- `client` boşsa hiçbir reklam kodu basılmaz (güvenli varsayılan).
- Alternatif: `NEXT_PUBLIC_ADSENSE_CLIENT` ortam değişkeni (Vercel proje
  ayarlarından da verilebilir).
- Slot boş bırakılırsa o konumdaki reklam gizlenir.

## Geliştirme

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # out/ dizinine statik site + sitemap.xml + rss.xml üretir
```

## Yeni içerik eklemek

İçerik `src/data/items.json` içinde. Yeni yazı eklemek için: yazı nesnesini
(`id, slug, title, date, author, excerpt, image, categories, tags, content,
views, commentCount`) dizinin **başına** ekleyin (tarih sıralı liste), gerekirse
`categories.json` / `tags.json` sayaçlarını güncelleyin. `npm run build`
sitemap ve RSS'i otomatik yeniden üretir.

## WordPress verisinin yeniden üretilmesi

`scripts/parse_sql.py` + `scripts/generate_content.py` + `scripts/copy_uploads.py`
Plesk yedeğindeki SQL dökümünden JSON verisini ve görselleri yeniden üretir.
Ham yedek (kullanıcı şifre/e-posta içerdiği için) repoya **dahil değildir**.

## Yorumlar

Onaylı 2 okuyucu yorumu salt-okunur olarak taşındı. Site statik olduğu için
yorum gönderimi kapalıdır; istenirse Giscus/Disqus gibi bir yorum sağlayıcısı
`components/Comments.tsx`'e eklenebilir.

## Yayın (Vercel)

```bash
vercel --prod
```

Repo bir Next.js deposu olarak otomatik algılanır; build komutu
`npm run build`, çıktı `next build` + `scripts/gen-feeds.js` (sitemap/RSS).

## RSS & SEO

- `https://<alan-adı>/rss.xml` ve `https://<alan-adı>/sitemap.xml` build sırasında üretilir.
- `/news/` adresi (eski anasayfa) ana sayfaya yönlendirilir.
- Tüm eski `/yazi-adi/` bağlantıları aynı adreste çalışır.
