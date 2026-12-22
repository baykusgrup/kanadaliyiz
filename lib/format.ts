const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Tarihler "YYYY-MM-DDTHH:mm:ss+00:00" biçiminde ve kaynağın yerel saati;
// saat dilimine göre kayma yapmamak için Date yerine elle parse ediyoruz.
export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  const [, y, mo, d] = m;
  return `${parseInt(d, 10)} ${AYLAR[parseInt(mo, 10) - 1]} ${y}`;
}

export function formatDateTime(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return formatDate(iso);
  const [, y, mo, d, hh, mi] = m;
  return `${parseInt(d, 10)} ${AYLAR[parseInt(mo, 10) - 1]} ${y}, ${hh}:${mi}`;
}

export function formatViews(n: number): string {
  return n.toLocaleString('tr-TR');
}
