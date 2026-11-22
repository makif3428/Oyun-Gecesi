// DOM'a dokunmayan küçük yardımcılar (oyun motorları da kullanır).

export function karistir(dizi) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// localStorage bazı tarayıcılarda (gizli sekme vb.) hata verebilir.
export const depo = {
  al(k, varsayilan = null) {
    try { const v = localStorage.getItem(k); return v === null ? varsayilan : v; } catch { return varsayilan; }
  },
  koy(k, v) { try { localStorage.setItem(k, v); } catch { /* yok say */ } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yok say */ } },
};

// Türkçe ek yardımcıları: bulunma("Ali") -> "Ali'de", bulunma("Mehmet") -> "Mehmet'te",
// belirtme("Ayşe") -> "Ayşe'yi", belirtme("Akif") -> "Akif'i"
const UNLULER = 'aeıioöuüAEIİOÖUÜ';
const KALIN = 'aıouAIOU';
const SERT = 'çfhkpsştÇFHKPSŞT';
function sonUnlu(ad) {
  for (let i = ad.length - 1; i >= 0; i--) if (UNLULER.includes(ad[i])) return ad[i];
  return 'e';
}
export function bulunma(ad) {
  const son = ad.slice(-1);
  const kalin = KALIN.includes(sonUnlu(ad));
  return `${ad}'${SERT.includes(son) ? 't' : 'd'}${kalin ? 'a' : 'e'}`;
}
export function belirtme(ad) {
  const son = ad.slice(-1);
  const u = sonUnlu(ad).toLocaleLowerCase('tr-TR');
  const ek = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[u] || 'i';
  return `${ad}'${UNLULER.includes(son) ? 'y' : ''}${ek}`;
}
