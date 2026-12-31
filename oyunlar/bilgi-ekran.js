// "Bilgi Yarışması" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './bilgi.js?v=7';

const HARFLER = ['A', 'B', 'C', 'D'];
const CEVAP_BEKLE_MS = 6000;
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
    const geri = document.getElementById('bq-geri');
    if (geri && simdi >= s.baslangic) { // geri sayım bitti, soruyu aç
      c.yenidenCiz();
    } else if (geri) geri.textContent = Math.max(1, Math.ceil((s.baslangic - simdi) / 1000));
    const el = document.getElementById('bq-sure');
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
    const el = document.getElementById('bq-devam');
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
  const havuz = m.havuzSayisi(s.ayar);
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Herkesin ekranına aynı soru ve 4 şık gelir.'),
        h('li', {}, 'Doğru cevap ', h('b', {}, '500 puan'), ', üstüne hız bonusu: ne kadar çabuk o kadar çok, en fazla ', h('b', {}, '+500'), '.'),
        h('li', {}, 'Yanlış ya da boş cevap 0 puan. İlk dokunduğun şık geçerli, değiştiremezsin!'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kategoriler'),
      cipler(Object.keys(m.KATEGORILER).map((k) => [k, katYazi(k)]), s.ayar.kategoriler, (k) => c.hamle((s2) => m.kategoriDegistir(s2, k)), kilit),
      h('h3', {}, 'Zorluk'),
      cipler(Object.keys(m.ZORLUKLAR).map((z) => [z, `${m.ZORLUKLAR[z].simge} ${m.ZORLUKLAR[z].ad}`]), s.ayar.zorluklar || Object.keys(m.ZORLUKLAR), (z) => c.hamle((s2) => m.zorlukDegistir(s2, z)), kilit),
      h('p', { class: 'ipucu' }, kurucu ? 'Kategori ve zorlukta birden fazla seçebilirsin, sorular karışık gelir. ' : '',
        `Bu seçimde ${havuz} soru var.`, havuz < s.ayar.soruSayisi ? ` Oyun ${havuz} soru sürecek.` : ''),
      h('h3', {}, 'Kaç soru?'),
      cipler(m.SORU_SAYILARI.map((n) => [n, `${n} soru`]), s.ayar.soruSayisi, (v) => ayarla({ soruSayisi: v }), kilit),
      h('h3', {}, 'Soru başına süre'),
      cipler(m.SURELER.map((n) => [n, `${n} sn`]), s.ayar.sure, (v) => ayarla({ sure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🧠', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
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
    h('span', {}, `Soru ${s.no + 1}/${s.sorular.length}`), h('div', { class: 'esnek' }),
    h('span', {}, `${katYazi(q.kategori)} · ${m.ZORLUKLAR[q.zorluk].simge}`));
}

function soruEkrani(c, s) {
  const simdi = suan();
  const q = m.mevcutSoru(s);
  const oyuncu = s.oyuncular.includes(c.ben.id);
  const cevabim = s.cevaplar[c.ben.id];
  const verenler = s.oyuncular.filter((id) => s.cevaplar[id]).length;

  if (simdi < s.baslangic) {
    return h('div', { class: 'sayfa bq-sayfa' }, ust(s),
      h('div', { class: 'bq-hazir' }, h('small', {}, katYazi(q.kategori)), h('b', { id: 'bq-geri' }, Math.ceil((s.baslangic - simdi) / 1000))));
  }
  const kalan = Math.max(0, s.bitis - simdi);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s),
    h('div', { id: 'bq-sure', class: 'tb-sure' },
      h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: (kalan / (s.ayar.sure * 1000)) * 100 + '%' } })),
      h('b', {}, Math.ceil(kalan / 1000))),
    h('div', { class: 'bq-soru' }, q.soru),
    h('div', { class: 'bq-siklar' }, q.siklar.map((sik, i) => h('button', {
      type: 'button',
      class: `bq-sik bq-${i}` + (cevabim ? (cevabim.sik === i ? ' secili' : ' soluk') : ''),
      disabled: !oyuncu || !!cevabim,
      onclick: () => { c.ses.tik(); c.hamleSirali(buSoruda(s, (s2, d) => m.cevapla(s2, c.ben.id, i, beklenenler(c, d.oyuncular)))); },
    }, h('span', { class: 'bq-harf' }, HARFLER[i]), h('span', { class: 'esnek' }, sik)))),
    h('p', { class: 'ipucu ortali' },
      !oyuncu ? 'Bu oyuna sonradan geldin, izliyorsun.' : cevabim ? 'Cevabın alındı! ' : '',
      `${verenler}/${sayilanlar(c, s).length} kişi cevapladı`),
  );
}

// ---------------------------------------------------------------- cevap
function cevapEkrani(c, s) {
  const q = m.mevcutSoru(s);
  const son = s.gecmis[s.gecmis.length - 1];
  const benim = son.cevaplar[c.ben.id];
  const kazandim = son.kazanc[c.ben.id] || 0;
  const anahtar = 'bq-' + soruAnahtari(s);
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; kazandim ? c.ses.dogru() : c.ses.yanlis(); }
  const kimler = (i) => s.oyuncular.filter((id) => son.cevaplar[id]?.sik === i);
  const sira = m.siralama(s);
  return h('div', { class: 'sayfa bq-sayfa giris-anim' },
    ust(s),
    h('div', { class: 'bq-soru kucuk' }, q.soru),
    h('div', { class: 'bq-siklar' }, q.siklar.map((sik, i) => h('div', {
      class: `bq-sik bq-${i}` + (i === son.dogruSik ? ' dogru' : (benim?.sik === i ? ' yanlis' : ' soluk')),
    }, h('span', { class: 'bq-harf' }, i === son.dogruSik ? '✓' : HARFLER[i]), h('span', { class: 'esnek' }, sik),
    h('span', { class: 'bq-kimler' }, kimler(i).map((id) => avatar(c.kisi(id), { kucuk: true }))))),
    ),
    s.oyuncular.includes(c.ben.id)
      ? h('div', { class: 'bq-sonuc' + (kazandim ? ' iyi' : '') }, kazandim ? `Doğru! +${kazandim}` : benim ? 'Yanlış 😕' : 'Süre doldu ⏰')
      : null,
    h('div', { class: 'puanlar' }, sira.slice(0, 8).map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      son.kazanc[id] ? h('small', { class: 'bq-artis' }, `+${son.kazanc[id]}`) : null,
      h('b', {}, s.puan[id])))),
    h('p', { id: 'bq-devam', class: 'ipucu ortali' }, 'Sonraki soru birazdan…'),
    kurucuMu(c) ? dugme('Hemen geç ▶', () => c.hamle(buSoruda(s, (s2) => m.devam(s2))), 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const ilk = sira[0];
  const anahtar = 'bq-bitti-' + soruAnahtari(s);
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  const birinciler = sira.filter((id) => s.puan[id] === s.puan[ilk]);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map((id) => ad(c, id)).join(' & ')}` : ilk === c.ben.id ? '🏆 Sen kazandın!' : `🏆 ${ad(c, ilk)} kazandı!`),
    kazananlar(c, birinciler),
    h('div', { class: 'puanlar' }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1] || `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      h('small', { class: 'soluk' }, `${s.dogruSayisi[id]}/${s.sorular.length} doğru`),
      h('b', {}, s.puan[id])))),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
