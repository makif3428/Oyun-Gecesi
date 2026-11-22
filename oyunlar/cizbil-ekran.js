// "Çiz Bil" ekranları ve çizim tuvali.
// Tuval tek bir <canvas> öğesidir ve ekran yeniden çizilse de aynı öğe kullanılır (çizim kaybolmaz).
// İç çözünürlük 1000×1000; koordinatlar bu ölçekte saklanır, her ekran boyutunda aynı görünür.

import { h, avatar, dugme, onayla } from '../ui.js?v=2';
import * as m from './cizbil.js';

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
let kalem = { r: RENKLER[0], k: 14 };
let taslak = '';
let calinan = '';
let otoBitir = '';
let ipucuAcildi = '';
let dinlemeKapat = null;

// ---------------------------------------------------------------- tuval
const tuval = document.createElement('canvas');
tuval.width = 1000;
tuval.height = 1000;
tuval.className = 'tuval';
const ctx = tuval.getContext('2d');

function cizgiCiz(c, bas = 0) {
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
  for (const c of sonDurum.cizim || []) { cizgiCiz(c); kayitli.add(c.id); }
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
  cizerken = { id: rid(), r: kalem.r, k: kalem.k, p: [x, y] };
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

// ---------------------------------------------------------------- süre ve ipucu
function sureYazi(ms) { return String(Math.max(0, Math.ceil(ms / 1000))); }

setInterval(() => {
  const el = document.getElementById('cb-sure');
  if (!el || !sonBaglam || !sonDurum || sonDurum.faz !== 'ciz') return;
  const kalan = sonDurum.bitis - Date.now();
  el.textContent = sureYazi(kalan);
  el.classList.toggle('az', kalan < 15000);
  if (kalan < sonDurum.ayar.sure * 400 && ipucuAcildi !== sonDurum.turAnahtar) { ipucuAcildi = sonDurum.turAnahtar; sonBaglam.yenidenCiz(); }
  if (kalan <= 0 && otoBitir !== sonDurum.turAnahtar) {
    otoBitir = sonDurum.turAnahtar;
    sonBaglam.hamleSirali((s2) => m.sureDoldu(s2, Date.now()));
  }
}, 250);

function maske(kelime, harfAc) {
  return h('div', { class: 'maske' }, [...kelime].map((ch, i) =>
    ch === ' ' ? h('span', { class: 'bosluk' }) : h('span', { class: 'harf-kutu' }, harfAc && i === 0 ? ch : '')));
}

// ---------------------------------------------------------------- giriş noktası
export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (!dinlemeKapat) dinlemeKapat = c.dinle(yayinGeldi);
  if (s.turAnahtar !== aktifTur) { aktifTur = s.turAnahtar; canli.clear(); cizerken = null; taslak = ''; }
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  hepsiniCiz();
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
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, m.BILGI.simge), h('h1', {}, m.BILGI.ad)),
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
      h('h3', {}, 'Herkes kaç kez çizsin?'),
      h('div', { class: 'cipler' }, m.TURLAR.map((n) => cip(s.ayar.tur === n, `${n} kez`, () => c.hamle((s2) => m.ayarla(s2, { tur: n }))))),
    ),
    dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- kelime seçimi
function secEkrani(c, s) {
  const benim = s.cizen === c.ben.id;
  const cizenOdada = c.oyuncular.some((o) => o.id === s.cizen);
  return h('div', { class: 'sayfa' },
    ust(s, null),
    benim
      ? [h('div', { class: 'sonuc-baslik giris-anim' }, 'Sıra sende! Ne çizmek istersin? ✏️'),
        h('div', { class: 'secenekler' }, s.secenekler.map((k) => h('button', {
          type: 'button', class: 'secenek buyuk-secenek',
          onclick: () => { c.ses.tik(); c.hamle((s2) => m.kelimeSec(s2, c.ben.id, k, Date.now())); },
        }, k)))]
      : h('div', { class: 'ortali' },
        avatar(c.kisi(s.cizen)),
        h('div', { class: 'sonuc-baslik' }, `${c.kisi(s.cizen).ad} kelime seçiyor…`),
        h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
        !cizenOdada ? dugme('Bu turu geç', () => c.hamle((s2) => m.turBitir(s2)), 'hayalet') : null),
  );
}

// ---------------------------------------------------------------- çizim
function araclar(c) {
  return h('div', { class: 'araclar' },
    h('div', { class: 'renkler' },
      RENKLER.map((r) => h('button', {
        type: 'button', class: 'renk' + (kalem.r === r ? ' secili' : ''), style: { background: r }, title: 'Renk',
        onclick: () => { kalem.r = r; if (kalem.k > 40) kalem.k = 14; c.yenidenCiz(); },
      })),
      h('button', {
        type: 'button', class: 'renk silgi' + (kalem.r === SILGI ? ' secili' : ''), title: 'Silgi',
        onclick: () => { kalem.r = SILGI; kalem.k = 50; c.yenidenCiz(); },
      }, '🧽'),
    ),
    h('div', { class: 'satir' },
      kalem.r !== SILGI
        ? KALINLIK.map(([yazi, k]) => cip(kalem.k === k, yazi, () => { kalem.k = k; c.yenidenCiz(); }))
        : h('span', { class: 'ipucu' }, 'Silgi seçili'),
      h('div', { class: 'esnek' }),
      h('button', {
        type: 'button', class: 'cip', onclick: async () => {
          if (!(await onayla('Tüm çizim silinsin mi?', { evet: 'Temizle' }))) return;
          canli.clear();
          c.yayinla({ tur: sonDurum.turAnahtar, tip: 'sil' });
          hepsiniCiz();
          c.hamleSirali((s2) => m.temizle(s2, c.ben.id));
        },
      }, '🗑️ Temizle'),
    ),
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
  const harfAc = s.bitis - Date.now() < s.ayar.sure * 400;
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
  if (benim) ustBilgi = h('div', { class: 'cizen-serit' }, 'Çiz: ', h('b', {}, s.kelime));
  else if (bildim) ustBilgi = h('div', { class: 'cizen-serit iyi' }, 'Bildin! Kelime: ', h('b', {}, s.kelime));
  else ustBilgi = h('div', { class: 'cizen-serit' }, avatar(c.kisi(s.cizen), { kucuk: true }), ` ${c.kisi(s.cizen).ad} çiziyor`, maske(s.kelime, harfAc));

  return h('div', { class: 'sayfa cizim-sayfa' },
    ust(s, h('span', { id: 'cb-sure', class: 'sayac' }, sureYazi(s.bitis - Date.now()))),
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
    h('div', { class: 'sonuc-baslik' }, g.kelime ? `Kelime: ${g.kelime}` : 'Tur geçildi'),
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
  const kazananlar = s.katilimcilar.filter((id) => s.puan[id] === en);
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'ortali' }, h('div', { class: 'kupa' }, '🏆'), h('p', { class: 'ipucu' }, 'Çiz Bil şampiyonu'),
      h('h1', {}, kazananlar.map((id) => ad(c, id)).join(', '))),
    puanlar(c, s),
    h('div', { class: 'kutu' }, h('h3', {}, 'Çizilenler'),
      s.gecmis.map((g) => h('div', { class: 'cift' }, avatar(c.kisi(g.cizen), { kucuk: true }),
        h('span', { class: 'esnek' }, g.kelime || '(geçildi)'), h('b', {}, `${g.bilenler.length} bilen`)))),
    dugme('Tekrar oyna 🔁', () => c.hamle((s2, d) => { d.oyunDurumu = m.yeniOyun(s2.ayar); }), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}
