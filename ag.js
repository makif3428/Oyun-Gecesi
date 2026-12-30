// Ağ katmanı: oda kurma, katılma, anlık güncellemeler ve güvenli durum değiştirme.
//
// Her odanın tüm durumu Supabase'deki "odalar" tablosunda tek bir JSON olarak durur.
// Değişiklikler "surum" numarasıyla yapılır: iki telefon aynı anda yazarsa biri
// geri çevrilir, güncel durumu çekip hamlesini yeniden dener. Böylece hiçbir hamle kaybolmaz.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { suan, farkAyarla } from './saat.js?v=1';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: olcerekGetir },
});

// ------------------------------------------------------------------ ortak saat
// Sunucunun her yanıtında "Date" başlığı var ve tarayıcıya açık, ama saniyeye yuvarlı.
// Her yanıt farkın bulunabileceği bir aralık verir; aralıklar kesiştikçe ölçüm keskinleşir.
let aralik = null;     // [en az, en çok] ms: sunucu saati - telefon saati
let uygulanan = 0;

async function olcerekGetir(adres, secenek) {
  const once = Date.now();
  const yanit = await fetch(adres, secenek);
  olcumEkle(Date.parse(yanit.headers.get('date')), once, Date.now());
  return yanit;
}

function olcumEkle(sunucu, once, sonra) {
  if (!Number.isFinite(sunucu) || sonra < once || sonra - once > 3000) return; // okunamadı ya da çok yavaş
  const yeni = [sunucu - sonra, sunucu + 1000 - once];
  const kesisim = aralik && [Math.max(aralik[0], yeni[0]), Math.min(aralik[1], yeni[1])];
  aralik = kesisim && kesisim[0] <= kesisim[1] ? kesisim : yeni; // kesişmiyorsa telefonun saati değişmiştir
  saatiUygula();
}

// Fark ancak kesin olarak eşikten büyükse düzeltilir; oyun sürerken yalnız büyük kaymada.
function saatiUygula() {
  if (!aralik) return;
  const s = oda?.durum?.oyunDurumu;
  const esik = s && s.faz !== 'ayar' && s.faz !== 'bitti' ? 2000 : 300;
  if (uygulanan >= aralik[0] - esik && uygulanan <= aralik[1] + esik) return;
  uygulanan = Math.round((aralik[0] + aralik[1]) / 2);
  farkAyarla(uygulanan);
}

// Odaya girince birkaç küçük okuma: her biri tahmini saniye dönümüne denk getirilir, aralığı yarılar.
async function saatiKeskinlestir(kod) {
  for (let i = 0; i < 4 && aralik; i++) {
    const tahmin = Date.now() + (aralik[0] + aralik[1]) / 2;
    await new Promise((r) => setTimeout(r, 1000 - (tahmin % 1000)));
    if (oda?.kod !== kod) return;
    await sb.from('odalar').select('kod').eq('kod', kod).maybeSingle();
  }
}

// Karışmasın diye I, O, Q, W, X yok.
const HARFLER = 'ABCDEFGHJKLMNPRSTUVYZ';

// Veritabanı bu yaştan eski odaya yazdırmaz (odalar_guncelleme kuralı).
const ODA_OMRU = 2 * 24 * 60 * 60 * 1000;

// kod: 'yok' | 'dolu' | 'sure'. Kodu olmayan hatalar bağlantı kaynaklıdır, yeniden denenebilir.
export function hata(mesaj, kod) {
  return Object.assign(new Error(mesaj), { kod });
}

let oda = null;        // { kod, durum, surum }
let kanal = null;
let dinleyiciler = { degisim: () => {}, cevrimici: () => {}, baglanti: () => {} };

export function kodUret() {
  let k = '';
  for (let i = 0; i < 4; i++) k += HARFLER[Math.floor(Math.random() * HARFLER.length)];
  return k;
}

export function kodGecerliMi(kod) {
  return /^[A-Z]{4}$/.test(kod);
}

export async function odaKur(durum) {
  for (let deneme = 0; deneme < 6; deneme++) {
    const kod = kodUret();
    const { error } = await sb.from('odalar').insert({ kod, durum, surum: 0 });
    if (!error) return kod;
    if (error.code !== '23505') throw new Error('Oda kurulamadı: ' + error.message);
  }
  throw new Error('Oda kurulamadı, tekrar dene.');
}

async function odaGetir(kod) {
  const { data, error } = await sb.from('odalar').select('kod,durum,surum,olusturuldu').eq('kod', kod).maybeSingle();
  if (error) throw new Error('Sunucuya ulaşılamadı.');
  return data;
}

function yeniDurum(veri) {
  if (!veri || !oda || veri.kod !== oda.kod) return;
  if (veri.surum <= oda.surum) return;
  oda = { kod: veri.kod, durum: veri.durum, surum: veri.surum };
  saatiUygula();
  dinleyiciler.degisim(oda);
}

export async function tazele() {
  if (!oda) return;
  try { yeniDurum(await odaGetir(oda.kod)); } catch { /* bağlantı yoksa sonra tekrar */ }
}

export async function baglan(kod, ben, { degisim, cevrimici, baglanti }) {
  await ayril();
  const ilk = await odaGetir(kod);
  if (!ilk) throw hata(`${kod} kodlu oda bulunamadı.`, 'yok');
  oda = { kod: ilk.kod, durum: ilk.durum, surum: ilk.surum };
  dinleyiciler = { degisim, cevrimici, baglanti };

  kanal = sb.channel('oda:' + kod, { config: { presence: { key: ben.id } } })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'odalar', filter: 'kod=eq.' + kod },
      (p) => yeniDurum(p.new))
    .on('broadcast', { event: 'oyun' }, ({ payload }) => {
      for (const fn of yayinDinleyicileri) { try { fn(payload); } catch (e) { console.error(e); } }
    })
    .on('presence', { event: 'sync' }, () => {
      if (kanal) dinleyiciler.cevrimici(Object.keys(kanal.presenceState()));
    })
    .subscribe(async (durum) => {
      dinleyiciler.baglanti(durum);
      if (durum === 'SUBSCRIBED') {
        try { await kanal.track({ ad: ben.ad }); } catch { /* yok say */ }
        tazele(); // bağlantı koptuğu sırada kaçan değişiklikleri yakala
      }
    });

  saatiKeskinlestir(kod).catch(() => { /* bağlantı yoksa eldeki ölçüm kalsın */ });
  dinleyiciler.degisim(oda);
  return oda;
}

// Anlık bağlantı gerçekten çalışıyor mu? Uykudan uyanan telefonda ölü bağlantı bir süre
// açık görünür ve çevrimiçi listesi eskir; sunucudan yanıt gelmesi listenin güncel olduğunu gösterir.
export async function baglantiCanliMi(ben) {
  return !!kanal && (await kanal.track({ ad: ben.ad })) === 'ok';
}

// Veritabanına yazmadan anlık mesaj (ör. çizim çizgileri). Sadece o an odada olanlara gider.
const yayinDinleyicileri = new Set();
export function yayinla(veri) {
  if (kanal) kanal.send({ type: 'broadcast', event: 'oyun', payload: veri });
}
export function dinle(fn) {
  yayinDinleyicileri.add(fn);
  return () => yayinDinleyicileri.delete(fn);
}

export async function ayril() {
  const k = kanal;
  kanal = null;
  oda = null;
  if (k) { try { await sb.removeChannel(k); } catch { /* yok say */ } }
}

// fn: durumun bir kopyasını alır ve üzerinde değişiklik yapar.
//     false döndürürse hiçbir şey yazılmaz. Hata fırlatırsa hamle reddedilir.
export async function guncelle(fn) {
  if (!oda) throw new Error('Bir odada değilsin.');
  for (let deneme = 0; deneme < 8; deneme++) {
    const taslak = structuredClone(oda.durum);
    if (fn(taslak) === false) return false;
    const { data, error } = await sb.from('odalar')
      .update({ durum: taslak, surum: oda.surum + 1 })
      .eq('kod', oda.kod).eq('surum', oda.surum)
      .select('kod,durum,surum').maybeSingle();
    if (error) throw new Error('Kaydedilemedi, bağlantını kontrol et.');
    if (data) { yeniDurum(data); return true; }
    // Başka biri bizden önce yazdı: güncel durumu al, tekrar dene.
    const guncel = await odaGetir(oda.kod);
    if (!guncel) throw hata('Oda artık yok.', 'yok');
    if (guncel.surum === oda.surum && suan() - Date.parse(guncel.olusturuldu) > ODA_OMRU - 60000) {
      throw hata('Bu odanın süresi doldu, yeni oda kurun.', 'sure');
    }
    yeniDurum(guncel);
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  throw new Error('Çok yoğun, tekrar dene.');
}

// Lobideki "+" kartından yeni oyun fikri gönder. Ziyaretçiler sadece ekleyebilir, okuyamaz.
export async function fikirGonder(ad, fikir) {
  const { error } = await sb.from('oyun_fikirleri').insert({ ad: (ad || '').slice(0, 14) || null, fikir: fikir.slice(0, 500) });
  if (error) throw new Error('Fikir gönderilemedi, bağlantını kontrol et.');
}

// Telefon uykudan uyanınca ya da internet geri gelince durumu yenile.
document.addEventListener('visibilitychange', () => { if (!document.hidden) tazele(); });
window.addEventListener('online', tazele);
