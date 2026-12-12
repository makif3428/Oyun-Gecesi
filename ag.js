// Ağ katmanı: oda kurma, katılma, anlık güncellemeler ve güvenli durum değiştirme.
//
// Her odanın tüm durumu Supabase'deki "odalar" tablosunda tek bir JSON olarak durur.
// Değişiklikler "surum" numarasıyla yapılır: iki telefon aynı anda yazarsa biri
// geri çevrilir, güncel durumu çekip hamlesini yeniden dener. Böylece hiçbir hamle kaybolmaz.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Karışmasın diye I, O, Q, W, X yok.
const HARFLER = 'ABCDEFGHJKLMNPRSTUVYZ';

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
  const { data, error } = await sb.from('odalar').select('kod,durum,surum').eq('kod', kod).maybeSingle();
  if (error) throw new Error('Sunucuya ulaşılamadı.');
  return data;
}

function yeniDurum(veri) {
  if (!veri || !oda || veri.kod !== oda.kod) return;
  if (veri.surum <= oda.surum) return;
  oda = { kod: veri.kod, durum: veri.durum, surum: veri.surum };
  dinleyiciler.degisim(oda);
}

export async function tazele() {
  if (!oda) return;
  try { yeniDurum(await odaGetir(oda.kod)); } catch { /* bağlantı yoksa sonra tekrar */ }
}

export async function baglan(kod, ben, { degisim, cevrimici, baglanti }) {
  await ayril();
  const ilk = await odaGetir(kod);
  if (!ilk) throw new Error(`${kod} kodlu oda bulunamadı.`);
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

  dinleyiciler.degisim(oda);
  return oda;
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
    if (!guncel) throw new Error('Oda artık yok.');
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
