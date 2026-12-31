// "Göz Kararı" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './goz.js?v=5';

const CEVAP_BEKLE_MS = 9000;
const YEDEK_BEKLE_MS = 4000; // yöneten telefon geçiremezse bu kadar sonra herkes dener
const TEKRAR_MS = 6000;
const KOPMA_BEKLE_MS = 5000; // yeni kopan bu kadar beklenir, dönerse cevaplayabilir
const IZLEME_BOSLUGU_MS = 3000;
let sonBaglam = null;
let sonDurum = null;
let sonEkran = null;
let tetik = { anahtar: '', zaman: 0 }; // aynı geçişi sık sık denemeyelim
let cevapGoruldu = { anahtar: '', zaman: 0 };
let calinanSon = '';
let taslak = '';
let taslakSoru = '';

// Her sorunun başlangıç anı başkadır: aynı oyun yeniden başlasa da önceki oyunun sorusuyla karışmaz
const soruAnahtari = (s) => s.no + '-' + s.baslangic;

// Süre bitişini ve sonraki soruya geçişi tek bir telefon yazar: kurucu (bağlı değilse ilk bağlı oyuncu)
function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : (s.oyuncular || []).find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

// Kim ne zamandır kopuk? Her telefon kendi görür. Süre sorular arasında da işler:
// uzun süredir kopuk olan her soruda yeniden bekletmez.
const kopuslar = new Map(); // kimlik → kopuk görüldüğü an
let sonIzleme = 0;
function kopuslariIzle(c) {
  const simdi = Date.now();
  const bosluk = simdi - sonIzleme;
  sonIzleme = simdi;
  // Kendimiz listede yoksak liste eskidir; arada boşluk varsa bu telefon uyumuştur: baştan say
  const guvenilir = c.cevrimici.has(c.ben.id);
  if (!guvenilir || bosluk < 0 || bosluk > IZLEME_BOSLUGU_MS) kopuslar.clear();
  if (!guvenilir) return;
  for (const { id } of c.oyuncular) {
    if (c.cevrimici.has(id)) kopuslar.delete(id);
    else if (!kopuslar.has(id)) kopuslar.set(id, simdi);
  }
}

const yeniKoptu = (id) => !kopuslar.has(id) || Date.now() - kopuslar.get(id) < KOPMA_BEKLE_MS;

// Beklenecek kimlikler: odada olup bağlı olanlar ve yeni kopanlar. Bağlı listesi daha gelmediyse odadaki herkes.
function beklenenler(c, oyuncular = c.oyuncular) {
  const idler = oyuncular.map((o) => o.id);
  return c.cevrimici.has(c.ben.id) ? idler.filter((id) => c.cevrimici.has(id) || yeniKoptu(id)) : idler;
}

// Hamle yalnız ekranda görülen soruya işlesin (geç kalan istek sonraki soruya kaymasın)
const buSoruda = (s, fn) => (s2, d) => (soruAnahtari(s2) === soruAnahtari(s) ? fn(s2, d) : false);

// Geçiş yazılana kadar aralıklarla yeniden dener: tek bir ağ hatası oyunu kilitlemesin
function gecir(c, s, gecikme, fn) {
  if (!yonetenMiyim(c, s) && gecikme < YEDEK_BEKLE_MS) return;
  const anahtar = s.faz + '-' + soruAnahtari(s);
  if (tetik.anahtar === anahtar && Date.now() - tetik.zaman < TEKRAR_MS) return;
  tetik = { anahtar, zaman: Date.now() };
  c.hamleSirali(buSoruda(s, fn));
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !sonEkran?.isConnected) return; // lobiye dönüldü ya da odadan çıkıldı
  kopuslariIzle(c);
  if (s.faz === 'soru') {
    const simdi = suan();
    const geri = document.getElementById('gk-geri');
    if (geri && simdi >= s.baslangic) { // geri sayım bitti, soruyu aç
      c.yenidenCiz();
      setTimeout(() => document.getElementById('gk-girdi')?.focus(), 50);
    } else if (geri) geri.textContent = Math.max(1, Math.ceil((s.baslangic - simdi) / 1000));
    const el = document.getElementById('gk-sure');
    if (el) {
      const kalan = Math.max(0, s.bitis - simdi);
      el.querySelector('i').style.width = Math.min(100, (kalan / (s.ayar.sure * 1000)) * 100) + '%';
      el.querySelector('b').textContent = Math.ceil(kalan / 1000);
      el.classList.toggle('az', kalan < 5000);
    }
    if (simdi >= s.bitis || m.herkesBitti(s, beklenenler(c))) {
      gecir(c, s, simdi - s.bitis, (s2, d) => m.sureBitti(s2, beklenenler(c, d.oyuncular)));
    }
  } else if (s.faz === 'cevap') {
    const anahtar = soruAnahtari(s);
    if (cevapGoruldu.anahtar !== anahtar) cevapGoruldu = { anahtar, zaman: Date.now() };
    const kalan = CEVAP_BEKLE_MS - (Date.now() - cevapGoruldu.zaman);
    const el = document.getElementById('gk-devam');
    if (el) el.textContent = `Sonraki soru ${Math.max(1, Math.ceil(kalan / 1000))} sn içinde…`;
    if (kalan <= 0) gecir(c, s, -kalan, (s2) => m.devam(s2));
  }
}, 200);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  kopuslariIzle(c);
  sonEkran = s.faz === 'ayar' ? ayarEkrani(c, s)
    : s.faz === 'soru' ? soruEkrani(c, s)
      : s.faz === 'cevap' ? cevapEkrani(c, s)
        : bitisEkrani(c, s);
  return sonEkran;
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;
const katYazi = (k) => `${m.KATEGORILER[k].simge} ${m.KATEGORILER[k].ad}`;
const degerYaz = (q, n) => (q.tip === 'yil' ? String(n) : m.sayiYaz(n)) + (q.birim ? ' ' + q.birim : '');

function cipler(liste, aktif, sec, kilitli) {
  const secili = (id) => (Array.isArray(aktif) ? aktif.includes(id) : aktif === id);
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (secili(id) ? ' aktif' : ''), disabled: kilitli && !secili(id),
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const kilit = !kurucu;
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg));
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Herkese aynı soru gelir, cevabı bir sayı: bonservis, yıl, metre, kilo…'),
        h('li', {}, 'Bilmiyorsan göz kararı yaz! Doğruya ne kadar yakınsan o kadar puan, en fazla ', h('b', {}, '1000'), '.'),
        h('li', {}, 'Tam bilene ', h('b', {}, '+200 bonus'), '. Yıl sorularında 40 yıl ve üstü şaşırırsan 0 puan.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kategoriler'),
      cipler(Object.keys(m.KATEGORILER).map((k) => [k, katYazi(k)]), s.ayar.kategoriler, (k) => c.hamle((s2) => m.kategoriDegistir(s2, k)), kilit),
      kurucu ? h('p', { class: 'ipucu' }, 'Birden fazla seçebilirsin, sorular karışık gelir.') : null,
      h('h3', {}, 'Kaç soru?'),
      cipler(m.SORU_SAYILARI.map((n) => [n, `${n} soru`]), s.ayar.soruSayisi, (v) => ayarla({ soruSayisi: v }), kilit),
      h('h3', {}, 'Soru başına süre'),
      cipler(m.SURELER.map((n) => [n, `${n} sn`]), s.ayar.sure, (v) => ayarla({ sure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🎯', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- soru
// Beklenmeyenler (çıkan, bir süredir kopuk olan) sayıda görünmesin; cevap verdiyse kalsın
function sayilanlar(c, s) {
  const beklenen = beklenenler(c);
  return s.oyuncular.filter((id) => beklenen.includes(id) || s.cevaplar[id] !== undefined);
}

function ust(s) {
  const q = m.mevcutSoru(s);
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.no + 1}/${s.sorular.length}`), h('div', { class: 'esnek' }), h('span', {}, katYazi(q.kategori)));
}

function gonder(c, s) {
  const sayi = m.sayiOku(taslak, m.ondalikliMi(m.mevcutSoru(s)));
  if (!Number.isFinite(sayi)) { c.toast('Bir sayı yaz (örn. 85,7 ya da 1.400).'); return; }
  c.ses.tik();
  c.hamleSirali(buSoruda(s, (s2, d) => m.cevapla(s2, c.ben.id, sayi, beklenenler(c, d.oyuncular))));
}

// Yazılan sayının nasıl anlaşıldığı: "= 42 bin 195" ya da "= 42,195"
function onizlemeYaz(q) {
  const n = m.sayiOku(taslak, m.ondalikliMi(q));
  return Number.isFinite(n) && q.tip !== 'yil' && (n >= 1000 || /[.,]/.test(taslak)) ? '= ' + m.sayiAcik(n) : '';
}

function soruEkrani(c, s) {
  const simdi = suan();
  const q = m.mevcutSoru(s);
  const oyuncu = s.oyuncular.includes(c.ben.id);
  const cevabim = s.cevaplar[c.ben.id];
  const verenler = s.oyuncular.filter((id) => s.cevaplar[id] !== undefined);
  if (taslakSoru !== soruAnahtari(s)) { taslakSoru = soruAnahtari(s); taslak = ''; }

  if (simdi < s.baslangic) {
    return h('div', { class: 'sayfa bq-sayfa' }, ust(s),
      h('div', { class: 'bq-hazir' }, h('small', {}, katYazi(q.kategori)), h('b', { id: 'gk-geri' }, Math.ceil((s.baslangic - simdi) / 1000))));
  }
  const kalan = Math.max(0, s.bitis - simdi);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s),
    h('div', { id: 'gk-sure', class: 'tb-sure' },
      h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: (kalan / (s.ayar.sure * 1000)) * 100 + '%' } })),
      h('b', {}, Math.ceil(kalan / 1000))),
    h('div', { class: 'bq-soru' }, q.soru),
    !oyuncu ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : cevabim !== undefined
        ? h('div', { class: 'gk-verdim' }, h('small', {}, 'Tahminin'), h('b', {}, degerYaz(q, cevabim)))
        : h('form', { class: 'gk-form', onsubmit: (e) => { e.preventDefault(); gonder(c, s); } },
          h('div', { class: 'gk-girdi-kutu' },
            h('input', {
              id: 'gk-girdi', class: 'gk-girdi', type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '16',
              placeholder: q.tip === 'yil' ? 'Yıl' : 'Tahminin', value: taslak,
              oninput: (e) => {
                taslak = e.target.value;
                const o = document.getElementById('gk-onizleme');
                if (o) o.textContent = onizlemeYaz(q);
              },
            }),
            q.birim ? h('span', { class: 'gk-birim' }, q.birim) : null),
          h('small', { id: 'gk-onizleme', class: 'gk-onizleme' }, onizlemeYaz(q)),
          h('button', { type: 'submit', class: 'dugme birincil genis' }, 'Tahminimi gönder')),
    h('div', { class: 'bekleme' }, sayilanlar(c, s).map((id) =>
      h('div', { class: 'bekleyen' + (s.cevaplar[id] !== undefined ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), s.cevaplar[id] !== undefined ? '✓' : '…'))),
    h('p', { class: 'ipucu ortali' }, `${verenler.length}/${sayilanlar(c, s).length} kişi tahmin etti`),
  );
}

// ---------------------------------------------------------------- cevap
// Tahmin çizgisi. Uzaklık motorun puanıyla aynı ölçüyle alınır (yıl: fark, diğerleri: kat oranı), bu yüzden
// işarete yakın olan hep daha yüksek puanlıdır. Puan sınırının ötesi kenara sıkıştırılır: uçuk tahmin ötekileri ezmez.
const AVATAR_ARALIK = 8.8; // yüzde; bundan yakın tahminler üst üste dizilir
const SIRA_YUKSEKLIK = 26;

function cizgiYeri(q, t) {
  const fark = q.tip === 'yil' ? (t - q.cevap) / 40 : t > 0 ? Math.log(t / q.cevap) / Math.log(3) : -Infinity;
  const u = Math.abs(fark);
  return Math.sign(fark) * (u <= 1 ? Math.sqrt(u) : 1 + 0.2 * (1 - 1 / u));
}

// Animasyon her cevapta bir kez oynar. Ekran arada yeniden çizilirse gecikmeler geçen süre kadar geri alınır,
// böylece baştan başlamaz, kaldığı yerden sürer.
let cevapAnim = { anahtar: '', zaman: 0 };

function animSaati(s, kisiSayisi) {
  const anahtar = s.no + '-' + s.bitis;
  if (cevapAnim.anahtar !== anahtar) cevapAnim = { anahtar, zaman: Date.now() };
  const gecen = Date.now() - cevapAnim.zaman;
  const aralik = Math.min(150, 800 / Math.max(1, kisiSayisi - 1));
  const isaret = 100 + Math.max(0, kisiSayisi - 1) * aralik + (kisiSayisi ? 220 : 0);
  const oynat = (sinif, gecikme, sure) => (gecen < gecikme + sure
    ? { class: sinif + ' gk-oynat', gecikme: Math.round(gecikme - gecen) + 'ms' }
    : { class: sinif });
  return { gecen, aralik, isaret, oynat };
}

function cizgi(c, q, son, ids, saat) {
  const verenler = ids.filter((id) => son.cevaplar[id] !== undefined);
  const yok = ids.filter((id) => son.cevaplar[id] === undefined);
  const yerler = verenler.map((id) => cizgiYeri(q, son.cevaplar[id]));
  // Tek tahminde bile uzaklık anlamlı görünsün diye işaretin iki yanında en az biraz boşluk kalır
  const alt = Math.min(-0.35, ...yerler);
  const ustSinir = Math.max(0.35, ...yerler);
  const yuzde = (v) => ((v - alt) / (ustSinir - alt)) * 100;

  const sonX = [];
  const noktalar = verenler.map((id, i) => ({ id, i, x: yuzde(yerler[i]) }));
  [...noktalar].sort((a, b) => a.x - b.x).forEach((n) => {
    let sira = sonX.findIndex((x) => n.x - x >= AVATAR_ARALIK);
    if (sira < 0) sira = sonX.length;
    sonX[sira] = n.x;
    n.sira = sira;
  });
  const siraSayisi = Math.max(1, sonX.length);
  const hatY = siraSayisi * SIRA_YUKSEKLIK + 18;

  const parca = (sinif, gecikme, sure, stil, ...cocuklar) => {
    const a = saat.oynat(sinif, gecikme, sure);
    return h('div', { class: a.class, style: { ...stil, ...(a.gecikme ? { animationDelay: a.gecikme } : {}) } }, ...cocuklar);
  };

  return h('div', {},
    h('div', { class: 'gk-cizgi', style: { height: hatY + 20 + 'px' } },
      h('div', { class: 'gk-hat', style: { top: hatY - 2 + 'px' } }),
      noktalar.map((n) => parca('gk-iz', 100 + n.i * saat.aralik, 250,
        { left: n.x + '%', top: hatY - 7 + 'px', background: c.kisi(n.id).renk })),
      noktalar.map((n) => parca('gk-tahmin', 100 + n.i * saat.aralik, 250,
        { left: n.x + '%', top: (siraSayisi - 1 - n.sira) * SIRA_YUKSEKLIK + 2 + 'px', zIndex: String(siraSayisi - n.sira) },
        avatar(c.kisi(n.id), { kucuk: true }))),
      parca('gk-dogru', saat.isaret, 300, { left: yuzde(0) + '%', top: hatY - 14 + 'px' }, h('span', {}, '🎯'))),
    yok.length
      ? h('div', { class: 'gk-yok' }, h('small', { class: 'soluk' }, 'Tahmin yok:'), yok.map((id) => avatar(c.kisi(id), { kucuk: true })))
      : null,
  );
}

function cevapEkrani(c, s) {
  const q = m.mevcutSoru(s);
  const son = s.gecmis[s.gecmis.length - 1];
  const kazandim = son.kazanc[c.ben.id] || 0;
  const anahtar = 'gk-' + soruAnahtari(s);
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; kazandim >= 600 ? c.ses.dogru() : kazandim ? c.ses.bildirim() : c.ses.yanlis(); }
  const yakinlik = [...s.oyuncular].sort((a, b) => (son.kazanc[b] || 0) - (son.kazanc[a] || 0));
  const sira = m.siralama(s);
  const saat = animSaati(s, s.oyuncular.filter((id) => son.cevaplar[id] !== undefined).length);
  // Yazıdaki doğru cevap, çizgideki işaretle aynı anda belirir
  const cevapAn = saat.oynat('gk-cevap', saat.isaret, 300);
  const giris = saat.gecen < 350;
  return h('div', { class: 'sayfa bq-sayfa' + (giris ? ' giris-anim' : ''), style: giris ? { animationDelay: -saat.gecen + 'ms' } : null },
    ust(s),
    h('div', { class: 'bq-soru kucuk' }, q.soru),
    h('div', { class: cevapAn.class, style: cevapAn.gecikme ? { animationDelay: cevapAn.gecikme } : null },
      h('small', {}, 'Doğru cevap'), h('b', {}, degerYaz(q, q.cevap))),
    cizgi(c, q, son, s.oyuncular, saat),
    h('div', { class: 'kutu' }, h('h3', {}, 'Tahminler'),
      yakinlik.map((id) => {
        const t = son.cevaplar[id];
        const tam = son.kazanc[id] > m.TAM;
        return h('div', { class: 'cift' + (id === c.ben.id ? ' ben' : '') }, avatar(c.kisi(id), { kucuk: true }),
          h('span', { class: 'esnek' }, ad(c, id)),
          h('small', { class: 'soluk' }, t === undefined ? 'cevap yok' : degerYaz(q, t)),
          h('b', { class: tam ? 'gk-tam' : '' }, son.kazanc[id] ? `+${son.kazanc[id]}` : '0'));
      })),
    h('div', { class: 'puanlar' }, sira.slice(0, 8).map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, s.puan[id])))),
    h('p', { id: 'gk-devam', class: 'ipucu ortali' }, 'Sonraki soru birazdan…'),
    kurucuMu(c) ? dugme('Hemen geç ▶', () => c.hamle(buSoruda(s, (s2) => m.devam(s2))), 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const ilk = sira[0];
  const birinciler = sira.filter((id) => s.puan[id] === s.puan[ilk]);
  const anahtar = 'gk-bitti-' + soruAnahtari(s);
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map((id) => ad(c, id)).join(' & ')}` : ilk === c.ben.id ? '🏆 Sen kazandın!' : `🏆 ${ad(c, ilk)} kazandı!`),
    kazananlar(c, birinciler),
    h('div', { class: 'puanlar' }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1] || `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      s.tamSayisi[id] ? h('small', { class: 'soluk' }, `${s.tamSayisi[id]} tam isabet`) : null,
      h('b', {}, s.puan[id])))),
    h('div', { class: 'kutu' }, h('h3', {}, 'Sorular'),
      s.gecmis.map((g, i) => {
        const q = m.mevcutSoru({ sorular: s.sorular, no: i });
        const enCok = Math.max(...s.oyuncular.map((id) => g.kazanc[id]));
        const enYakin = s.oyuncular.filter((id) => g.kazanc[id] === enCok).map((id) => (id === c.ben.id ? 'sen' : ad(c, id)));
        return h('div', { class: 'gk-ozet' }, h('span', {}, q.soru),
          h('small', { class: 'soluk' }, `Cevap: ${degerYaz(q, q.cevap)}`, enCok ? ` · en yakın: ${enYakin.join(', ')}` : ''));
      })),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
