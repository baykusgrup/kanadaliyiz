// Site-wide configuration.
//
// ─── REKLAM (Google AdSense) ────────────────────────────────────────────
// Yayına almadan önce burayı doldurun:
//   1. https://adsense.google.com adresinden sitenizi kaydedin.
//   2. Aşağıdaki `client` alanına "ca-pub-XXXXXXXXXXXXXXXX" değerini yazın.
//   3. AdSense panelinden "reklam birimi" oluşturup slot ID'lerini girin.
// `client` boş bırakılırsa hiçbir reklam kodu sayfaya eklenmez (güvenli).
// Alternatif olarak NEXT_PUBLIC_ADSENSE_CLIENT ortam değişkeni de kullanılabilir.

export const ADSENSE = {
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '', // ör: 'ca-pub-1234567890123456'
  slots: {
    // Reklam birimi oluşturulunca çıkan "data-ad-slot" değerleri:
    header: '',      // üst leaderboard (728x90 / responsive)
    inArticle: '',   // yazı içi reklam (responsive)
    sidebar: '',     // kenar çubuğu (300x250 / 300x600)
    footer: '',      // alt leaderboard
  },
};

export const SITE = {
  name: 'KANADALIYIZ',
  tagline: "KANADA'DAKİ ADRESİNİZ",
  url: 'https://kanadaliyiz.com',
  email: 'info@kanadaliyiz.com',
  address: '308-31 Four winds Dr. North York, ON M3J 1K9',
};

// Listedenecek maksimum sayfa boyutu (liste başlıklarında)
export const POSTS_PER_PAGE = 12;
