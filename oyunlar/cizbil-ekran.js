// "Çiz Bil" ekranları ve çizim tuvali.
// Tuval tek bir <canvas> öğesidir ve ekran yeniden çizilse de aynı öğe kullanılır (çizim kaybolmaz).
// İç çözünürlük 1000×1000; koordinatlar bu ölçekte saklanır, her ekran boyutunda aynı görünür.

import { h, avatar, dugme, onayla } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { suan } from '../saat.js?v=1';
import * as m from './cizbil.js?v=5';

const RENKLER = ['#1d1d1f', '#e63946', '#1d6fe0', '#2a9d4b', '#f4b400', '#8b5a2b', '#ff7eb6'];
const KALINLIK = [['İnce', 6], ['Orta', 14], ['Kalın', 30]];
const SILGI = '#ffffff';

let sonBaglam = null;
let sonDurum = null;
let aktifTur = null;
let canli = new Map();      // id -> çizgi (henüz odaya kaydı gelmemiş, canlı gelen ya da benim çizdiğim)
let cizerken = null;        // şu an çizdiğim çizgi
let yayinBas = 0;           // çizerken yayınlanmamış noktaların başlangıcı
let yayinZamanlayici = null;
let kalem = { r: RENKLER[0], k: 14, mod: 'kalem' }; // mod: kalem | silgi | kova
let benimCizgiler = [];
const geriAlinanlar = new Set(); // onay gelene kadar çizilmeyecek çizgiler      // geri al için bu turda çizdiğim çizgilerin id'leri
const galeri = new Map();   // turAnahtar -> { resim, kelime, cizen, zor } (bu telefonda tutulur)
let galeriOyunu = null;
let taslak = '';
let calinan = '';
const tetik = { anahtar: '', zaman: 0 }; // süre bitişini sık sık denemeyelim
const YEDEK_BEKLE_MS = 2500; // yazacak telefon yazamadıysa bu kadar sonra herkes dener
const TEKRAR_MS = 2000;
let ipucuAcildi = '';
let dinlemeKapat = null;

// ---------------------------------------------------------------- tuval
const tuval = document.createElement('canvas');
tuval.width = 1000;
tuval.height = 1000;
tuval.className = 'tuval';
const ctx = tuval.getContext('2d');

function renkRgb(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Dokunulan noktadaki renge benzeyen bölgeyi doldurur (satır satır tarama).
function doldur(x, y, renk) {
  if (x < 0 || y < 0 || x > 999 || y > 999) return;
  const resim = ctx.getImageData(0, 0, 1000, 1000);
  const d = resim.data;
  const [r, g, b] = renkRgb(renk);
  const i0 = (y * 1000 + x) * 4;
  const hr = d[i0], hg = d[i0 + 1], hb = d[i0 + 2];
  if (Math.abs(hr - r) + Math.abs(hg - g) + Math.abs(hb - b) < 12) return;
  const TOLERANS = 110; // kenarlardaki yumuşak pikseller de dolsun
  const goruldu = new Uint8Array(1000 * 1000);
  const uygun = (px, py) => {
    const k = py * 1000 + px;
    if (goruldu[k]) return false;
    const i = k * 4;
    return Math.abs(d[i] - hr) + Math.abs(d[i + 1] - hg) + Math.abs(d[i + 2] - hb) <= TOLERANS;
  };
  const yigin = [[x, y]];
  while (yigin.length) {
    const [sx, sy] = yigin.pop();
    if (!uygun(sx, sy)) continue;
    let sol = sx, sag = sx;
    while (sol > 0 && uygun(sol - 1, sy)) sol--;
    while (sag < 999 && uygun(sag + 1, sy)) sag++;
    for (let px = sol; px <= sag; px++) {
      const k = sy * 1000 + px;
      goruldu[k] = 1;
      d[k * 4] = r; d[k * 4 + 1] = g; d[k * 4 + 2] = b; d[k * 4 + 3] = 255;
    }
    for (const ny of [sy - 1, sy + 1]) {
      if (ny < 0 || ny > 999) continue;
      let iceride = false;
      for (let px = sol; px <= sag; px++) {
        if (uygun(px, ny)) { if (!iceride) { yigin.push([px, ny]); iceride = true; } } else iceride = false;
      }
    }
  }
  ctx.putImageData(resim, 0, 0);
}

function cizgiCiz(c, bas = 0) {
  if (c.t === 'f') { doldur(c.x, c.y, c.r); return; }
  const p = c.p;
  ctx.strokeStyle = c.r;
  ctx.lineWidth = c.k;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (p.length <= 2) {
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(p[0] + 0.1, p[1]);
  } else {
    const i0 = Math.max(0, bas - 2);
    ctx.moveTo(p[i0], p[i0 + 1]);
    for (let i = i0 + 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  }
  ctx.stroke();
}

function hepsiniCiz() {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1000, 1000);
  if (!sonDurum) return;
  const kayitli = new Set();
  for (const c of sonDurum.cizim || []) { if (geriAlinanlar.has(c.id)) continue; cizgiCiz(c); kayitli.add(c.id); }
  for (const [id, c] of canli) {
    if (kayitli.has(id) && c !== cizerken) canli.delete(id);
    else cizgiCiz(c);
  }
}

const benCizenim = () => sonDurum && sonBaglam && sonDurum.faz === 'ciz' && sonDurum.cizen === sonBaglam.ben.id;
const rid = () => Math.random().toString(36).slice(2, 10);

function konum(e) {
  const r = tuval.getBoundingClientRect();
  return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 1000)];
}

function yayinGonder() {
  if (!cizerken || !sonDurum) return;
  const p = cizerken.p;
  if (yayinBas >= p.length) return;
  sonBaglam.yayinla({ tur: sonDurum.turAnahtar, tip: 'n', id: cizerken.id, r: cizerken.r, k: cizerken.k, p: p.slice(yayinBas) });
  yayinBas = p.length;
}

tuval.addEventListener('pointerdown', (e) => {
  if (!benCizenim()) return;
  e.preventDefault();
  try { tuval.setPointerCapture(e.pointerId); } catch { /* yok say */ }
  const [x, y] = konum(e);
  if (kalem.mod === 'kova') {
    const dolgu = { id: rid(), t: 'f', r: kalem.r, x: Math.min(999, x), y: Math.min(999, y) };
    canli.set(dolgu.id, dolgu);
    benimCizgiler.push(dolgu.id);
    cizgiCiz(dolgu);
    sonBaglam.yayinla({ tur: sonDurum.turAnahtar, tip: 'f', id: dolgu.id, r: dolgu.r, x: dolgu.x, y: dolgu.y });
    sonBaglam.hamleSirali((s2) => m.cizgiEkle(s2, sonBaglam.ben.id, dolgu));
    return;
  }
  cizerken = { id: rid(), r: kalem.mod === 'silgi' ? SILGI : kalem.r, k: kalem.mod === 'silgi' ? 50 : kalem.k, p: [x, y] };
  benimCizgiler.push(cizerken.id);
  canli.set(cizerken.id, cizerken);
  cizgiCiz(cizerken);
  yayinBas = 0;
  clearInterval(yayinZamanlayici);
  yayinZamanlayici = setInterval(yayinGonder, 60);
});

tuval.addEventListener('pointermove', (e) => {
  if (!cizerken) return;
  e.preventDefault();
  let olaylar = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (!olaylar || !olaylar.length) olaylar = [e];
  for (const o of olaylar) {
    const [x, y] = konum(o);
    const p = cizerken.p;
    const dx = x - p[p.length - 2], dy = y - p[p.length - 1];
    if (dx * dx + dy * dy < 49) continue; // 7 birimden kısa hareketleri atla (veri küçük kalsın)
    const bas = p.length;
    p.push(x, y);
    cizgiCiz(cizerken, bas);
  }
});

function kalemKalkti() {
  if (!cizerken) return;
  clearInterval(yayinZamanlayici);
  yayinGonder();
  const c = cizerken;
  cizerken = null;
  if (sonBaglam) sonBaglam.hamleSirali((s2) => m.cizgiEkle(s2, sonBaglam.ben.id, c));
}
tuval.addEventListener('pointerup', kalemKalkti);
tuval.addEventListener('pointercancel', kalemKalkti);

function yayinGeldi(v) {
  const s = sonDurum;
  if (!s || !v || v.tur !== s.turAnahtar || s.cizen === sonBaglam?.ben.id) return;
  if (v.tip === 'sil') { canli.clear(); hepsiniCiz(); return; }
  if (v.tip === 'geri') { canli.delete(v.id); geriAlinanlar.add(v.id); hepsiniCiz(); return; }
  if (v.tip === 'f') {
    if (canli.has(v.id) || (s.cizim || []).some((x) => x.id === v.id)) return;
    const dolgu = { id: v.id, t: 'f', r: v.r, x: v.x, y: v.y };
    canli.set(v.id, dolgu);
    cizgiCiz(dolgu);
    return;
  }
  if (v.tip !== 'n') return;
  let c = canli.get(v.id);
  if (!c) {
    if ((s.cizim || []).some((x) => x.id === v.id)) return;
    c = { id: v.id, r: v.r, k: v.k, p: [] };
    canli.set(v.id, c);
  }
  const bas = c.p.length;
  c.p.push(...v.p);
  cizgiCiz(c, bas);
}

// ---------------------------------------------------------------- galeri
// Her turun bitmiş çizimini küçük bir resim olarak bu telefonda saklar.
function galeriyeEkle(s) {
  if (galeri.has(s.turAnahtar) || !(s.cizim || []).length) return;
  const kucuk = document.createElement('canvas');
  kucuk.width = 320;
  kucuk.height = 320;
  kucuk.getContext('2d').drawImage(tuval, 0, 0, 320, 320);
  const g = s.gecmis[s.gecmis.length - 1] || {};
  galeri.set(s.turAnahtar, { resim: kucuk.toDataURL('image/jpeg', 0.8), kelime: g.kelime || s.kelime, cizen: s.cizen, zor: !!s.zor });
}

// ---------------------------------------------------------------- süre ve ipucu
function sureYazi(ms) { return String(Math.max(0, Math.ceil(ms / 1000))); }

setInterval(() => {
  const el = document.getElementById('cb-sure');
  if (!el || !sonBaglam || !sonDurum || sonDurum.faz !== 'ciz') return;
  const kalan = sonDurum.bitis - suan();
  el.textContent = sureYazi(kalan);
  el.classList.toggle('az', kalan < 15000);
  if (kalan < sonDurum.ayar.sure * 400 && ipucuAcildi !== sonDurum.turAnahtar) { ipucuAcildi = sonDurum.turAnahtar; sonBaglam.yenidenCiz(); }
  if (kalan <= 0) sureBitir(sonBaglam, sonDurum, -kalan);
}, 250);

// Süre dolunca turu öncelikle kurucu (çevrimdışıysa bağlı ilk oyuncu) bitirir. Yazılamazsa (ağ hatası)
// tur 'ciz' kalır ve aralıklarla yeniden denenir. Anahtar tura özel rastgele, oyunlar arasında çakışmaz.
function sureBitir(c, s, gecen) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : s.katilimcilar.find((id) => c.cevrimici.has(id));
  if (yoneten !== c.ben.id && gecen < YEDEK_BEKLE_MS) return;
  const simdi = Date.now();
  if (tetik.anahtar === s.turAnahtar && simdi - tetik.zaman < TEKRAR_MS) return;
  tetik.anahtar = s.turAnahtar; tetik.zaman = simdi;
  const tur = s.turAnahtar;
  c.hamleSirali((s2) => (s2.turAnahtar === tur ? m.sureDoldu(s2) : false));
}

function maske(kelime, harfAc) {
  return h('div', { class: 'maske' }, [...kelime].map((ch, i) =>
    ch === ' ' ? h('span', { class: 'bosluk' }) : h('span', { class: 'harf-kutu' }, harfAc && i === 0 ? ch : '')));
}

// ---------------------------------------------------------------- giriş noktası
export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (!dinlemeKapat) dinlemeKapat = c.dinle(yayinGeldi);
  if (s.turAnahtar !== aktifTur) { aktifTur = s.turAnahtar; canli.clear(); cizerken = null; taslak = ''; benimCizgiler = []; geriAlinanlar.clear(); }
  if (s.faz === 'ayar' || (s.tur === 0 && s.faz === 'sec' && galeriOyunu !== s.turAnahtar)) { galeri.clear(); galeriOyunu = s.turAnahtar; }
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  hepsiniCiz();
  if (s.faz === 'sonuc') galeriyeEkle(s);
  if (s.faz === 'sec') return secEkrani(c, s);
  if (s.faz === 'ciz') return cizEkrani(c, s);
  if (s.faz === 'sonuc') return sonucEkrani(c, s);
  return bitisEkrani(c, s);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);

function ust(s, ek) {
  return h('div', { class: 'ilerleme' }, h('span', {}, `🎨 Tur ${s.tur + 1} / ${s.sira.length}`), h('div', { class: 'esnek' }), ek);
}

function cip(aktif, yazi, onclick) {
  return h('button', { type: 'button', class: 'cip' + (aktif ? ' aktif' : ''), onclick }, yazi);
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Sırası gelen 3 kelimeden birini seçip telefonunda çizer.'),
        h('li', {}, 'Diğerleri çizimi canlı izler ve tahminini yazar.'),
        h('li', {}, 'İlk bilen 3, ikinci 2, sonrakiler 1 puan. Çizen de her bilen için +1 alır.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Çizim süresi'),
      h('div', { class: 'cipler' }, m.SURELER.map((n) => cip(s.ayar.sure === n, `${n} sn`, () => c.hamle((s2) => m.ayarla(s2, { sure: n }))))),
      h('h3', {}, 'Kelimeler'),
      h('div', { class: 'cipler' }, m.ZORLUKLAR.map(([id, yazi]) => cip((s.ayar.zorluk || 'karisik') === id, yazi, () => c.hamle((s2) => m.ayarla(s2, { zorluk: id }))))),
      h('p', { class: 'ipucu' }, '🔥 Zor kelimeyi bilen ve çizen 1 puan fazla alır.'),
      h('h3', {}, 'Herkes kaç kez çizsin?'),
      h('div', { class: 'cipler' }, m.TURLAR.map((n) => cip(s.ayar.tur === n, `${n} kez`, () => c.hamle((s2) => m.ayarla(s2, { tur: n }))))),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    c.donusDugmesi(),
  );
}

// ---------------------------------------------------------------- kelime seçimi
function secEkrani(c, s) {
  const benim = s.cizen === c.ben.id;
  // Kelimeyi yalnız çizen seçebilir: odadan çıktıysa ya da telefonu kapalıysa herkes turu atlayabilir.
  const cizenBurada = c.oyuncular.some((o) => o.id === s.cizen) && c.cevrimici.has(s.cizen);
  const atla = () => c.hamle((s2) => (s2.faz === 'sec' && s2.turAnahtar === s.turAnahtar ? m.turBitir(s2) : false));
  return h('div', { class: 'sayfa' },
    ust(s, null),
    benim
      ? [h('div', { class: 'sonuc-baslik giris-anim' }, 'Sıra sende! Ne çizmek istersin? ✏️'),
        h('div', { class: 'secenekler' }, m.secenekler(s).map((o) => h('button', {
          type: 'button', class: 'secenek buyuk-secenek' + (o.z ? ' zor' : ''),
          onclick: () => { c.ses.tik(); c.hamle((s2) => m.kelimeSec(s2, c.ben.id, o.k)); },
        }, o.k, o.z ? h('span', { class: 'zor-etiket' }, '🔥 Zor · +1') : null)))]
      : h('div', { class: 'ortali' },
        avatar(c.kisi(s.cizen)),
        h('div', { class: 'sonuc-baslik' }, `${c.kisi(s.cizen).ad} kelime seçiyor…`),
        h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
        !cizenBurada ? dugme('Bu turu atla', atla, 'hayalet') : null),
  );
}

// ---------------------------------------------------------------- çizim
function araclar(c) {
  const modSec = (mod) => { kalem.mod = mod; c.yenidenCiz(); };
  return h('div', { class: 'araclar' },
    h('div', { class: 'renkler' },
      RENKLER.map((r) => h('button', {
        type: 'button', class: 'renk' + (kalem.r === r && kalem.mod !== 'silgi' ? ' secili' : ''), style: { background: r }, title: 'Renk',
        onclick: () => { kalem.r = r; if (kalem.mod === 'silgi') kalem.mod = 'kalem'; c.yenidenCiz(); },
      })),
    ),
    h('div', { class: 'arac-satir' },
      h('button', { type: 'button', class: 'arac' + (kalem.mod === 'kalem' ? ' secili' : ''), onclick: () => modSec('kalem') }, '✏️', h('small', {}, 'Kalem')),
      h('button', { type: 'button', class: 'arac' + (kalem.mod === 'kova' ? ' secili' : ''), onclick: () => modSec('kova') }, '🪣', h('small', {}, 'Boya')),
      h('button', { type: 'button', class: 'arac' + (kalem.mod === 'silgi' ? ' secili' : ''), onclick: () => modSec('silgi') }, '🧽', h('small', {}, 'Silgi')),
      h('button', {
        type: 'button', class: 'arac', disabled: !benimCizgiler.length,
        onclick: () => {
          const id = benimCizgiler.pop();
          if (!id) return;
          canli.delete(id);
          geriAlinanlar.add(id);
          c.yayinla({ tur: sonDurum.turAnahtar, tip: 'geri', id });
          c.hamleSirali((s2) => m.geriAl(s2, c.ben.id, id));
          c.yenidenCiz();
        },
      }, '↩️', h('small', {}, 'Geri al')),
      h('button', {
        type: 'button', class: 'arac', onclick: async () => {
          if (!(await onayla('Tüm çizim silinsin mi?', { evet: 'Temizle' }))) return;
          canli.clear();
          benimCizgiler = [];
          c.yayinla({ tur: sonDurum.turAnahtar, tip: 'sil' });
          hepsiniCiz();
          c.hamleSirali((s2) => m.temizle(s2, c.ben.id));
        },
      }, '🗑️', h('small', {}, 'Temizle')),
    ),
    kalem.mod === 'kalem'
      ? h('div', { class: 'cipler' }, KALINLIK.map(([yazi, k]) => cip(kalem.k === k, yazi, () => { kalem.k = k; c.yenidenCiz(); })))
      : h('p', { class: 'ipucu ortali sifir' }, kalem.mod === 'kova' ? 'Boyamak istediğin alana dokun.' : 'Silmek istediğin yerin üstünden geç.'),
  );
}

function akis(c, s) {
  return h('div', { class: 'akis' }, s.mesajlar.slice(-6).map((msg) => msg.dogru
    ? h('div', { class: 'akis-satir dogru' }, avatar(c.kisi(msg.id), { kucuk: true }), msg.id === c.ben.id ? 'Bildin! ✅' : `${ad(c, msg.id)} bildi! ✅`)
    : h('div', { class: 'akis-satir' }, avatar(c.kisi(msg.id), { kucuk: true }), h('b', {}, ad(c, msg.id) + ':'), ' ', msg.m)));
}

function cizEkrani(c, s) {
  const benim = s.cizen === c.ben.id;
  const izleyici = !s.katilimcilar.includes(c.ben.id);
  const bildim = s.bilenler.includes(c.ben.id);
  const harfAc = s.bitis - suan() < s.ayar.sure * 400;
  const cizenOdada = c.oyuncular.some((o) => o.id === s.cizen);
  const mevcutlar = c.oyuncular.map((o) => o.id);

  const gonder = () => {
    const metin = taslak.trim();
    if (!metin) return;
    if (m.yakinMi(metin, s.kelime)) { c.toast('Çok yakın! 🔥'); return; }
    taslak = '';
    if (m.sade(metin) === m.sade(s.kelime)) c.ses.dogru();
    c.hamleSirali((s2) => m.tahmin(s2, c.ben.id, metin, mevcutlar));
    c.yenidenCiz();
  };

  let ustBilgi;
  if (benim) ustBilgi = h('div', { class: 'cizen-serit' }, 'Çiz: ', h('b', {}, s.kelime), s.zor ? h('span', { class: 'zor-etiket' }, '🔥 Zor') : null);
  else if (bildim) ustBilgi = h('div', { class: 'cizen-serit iyi' }, 'Bildin! Kelime: ', h('b', {}, s.kelime));
  else ustBilgi = h('div', { class: 'cizen-serit' }, avatar(c.kisi(s.cizen), { kucuk: true }), ` ${c.kisi(s.cizen).ad} çiziyor`, maske(s.kelime, harfAc), s.zor ? h('span', { class: 'zor-etiket' }, '🔥') : null);

  return h('div', { class: 'sayfa cizim-sayfa' },
    ust(s, h('span', { id: 'cb-sure', class: 'sayac' }, sureYazi(s.bitis - suan()))),
    ustBilgi,
    h('div', { class: 'tuval-cerceve' + (benim ? ' aktif' : '') }, tuval),
    benim ? araclar(c) : null,
    !benim && !izleyici && !bildim
      ? h('form', { class: 'satir', onsubmit: (e) => { e.preventDefault(); gonder(); } },
        h('input', {
          id: 'cb-girdi', class: 'girdi', type: 'text', maxlength: '30', autocomplete: 'off', placeholder: 'Tahminini yaz…',
          value: taslak, oninput: (e) => { taslak = e.target.value; },
        }),
        h('button', { type: 'submit', class: 'dugme birincil' }, 'Gönder'))
      : null,
    akis(c, s),
    h('div', { class: 'bekleme' }, s.katilimcilar.filter((id) => id !== s.cizen).map((id) =>
      h('div', { class: 'bekleyen' + (s.bilenler.includes(id) ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), s.bilenler.includes(id) ? '✓' : '…'))),
    !cizenOdada
      ? h('div', { class: 'alt-not' }, 'Çizen odadan çıktı. ', h('button', { type: 'button', class: 'bag', onclick: () => c.hamle((s2) => m.turBitir(s2)) }, 'Turu geç'))
      : null,
  );
}

// ---------------------------------------------------------------- tur sonu
function puanlar(c, s) {
  return h('div', { class: 'puanlar' }, [...s.katilimcilar].sort((a, b) => s.puan[b] - s.puan[a]).map((id) =>
    h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') }, avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)), h('b', {}, s.puan[id]))));
}

function bilenYazisi(c, bilenler) {
  if (!bilenler.length) return 'Kimse bilemedi 😅';
  const digerleri = bilenler.filter((id) => id !== c.ben.id).map((id) => c.kisi(id).ad);
  if (!bilenler.includes(c.ben.id)) return `${digerleri.join(', ')} bildi! 🎉`;
  return digerleri.length ? `${digerleri.join(', ')} ve sen bildiniz! 🎉` : 'Sen bildin! 🎉';
}

function sonucEkrani(c, s) {
  const g = s.gecmis[s.gecmis.length - 1];
  const anahtar = 'cb-' + s.turAnahtar;
  if (calinan !== anahtar) { calinan = anahtar; c.ses.bildirim(); }
  const sonMu = s.tur + 1 >= s.sira.length;
  return h('div', { class: 'sayfa giris-anim' },
    ust(s, null),
    h('div', { class: 'sonuc-baslik' }, g.kelime ? `Kelime: ${g.kelime}${g.zor ? ' 🔥' : ''}` : 'Tur geçildi'),
    h('div', { class: 'tuval-cerceve kucuk' }, tuval),
    h('p', { class: 'ortali' }, bilenYazisi(c, g.bilenler)),
    puanlar(c, s),
    dugme(sonMu ? 'Sonuçları gör 🏁' : 'Sonraki tur →', () => c.hamle((s2) => m.sonraki(s2)), 'birincil genis'),
  );
}

function bitisEkrani(c, s) {
  const anahtar = 'cb-bitti-' + s.gecmis.length + s.katilimcilar.join();
  if (calinan !== anahtar) { calinan = anahtar; c.ses.kazandi(); }
  const en = Math.max(...s.katilimcilar.map((id) => s.puan[id]));
  const enIyiler = s.katilimcilar.filter((id) => s.puan[id] === en);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'ortali' }, h('div', { class: 'kupa' }, '🏆'), h('p', { class: 'ipucu' }, 'Çiz Bil şampiyonu'),
      kazananlar(c, enIyiler),
      h('h1', {}, enIyiler.map((id) => ad(c, id)).join(', '))),
    puanlar(c, s),
    galeri.size
      ? h('div', { class: 'kutu' }, h('h3', {}, '🖼️ Çizim galerisi'),
        h('div', { class: 'galeri' }, [...galeri.values()].map((g) => h('figure', { class: 'galeri-oge' },
          h('img', { src: g.resim, alt: g.kelime }),
          h('figcaption', {}, avatar(c.kisi(g.cizen), { kucuk: true }), h('span', {}, g.kelime), g.zor ? ' 🔥' : '')))),
        h('p', { class: 'ipucu ortali' }, 'Resmi kaydetmek için üstüne basılı tut.'))
      : null,
    h('div', { class: 'kutu' }, h('h3', {}, 'Çizilenler'),
      s.gecmis.map((g) => h('div', { class: 'cift' }, avatar(c.kisi(g.cizen), { kucuk: true }),
        h('span', { class: 'esnek' }, g.kelime || '(geçildi)', g.zor ? ' 🔥' : ''), h('b', {}, `${g.bilenler.length} bilen`)))),
    c.kurucu === c.ben.id
      ? dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => {
        if (d.kurucu !== c.ben.id) return false;
        d.oyunDurumu = m.yeniOyun(s2.ayar);
      }), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    c.donusDugmesi(),
  ));
}
