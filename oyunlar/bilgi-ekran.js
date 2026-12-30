// "Bilgi Yarışması" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=8';
import * as m from './bilgi.js?v=5';

const HARFLER = ['A', 'B', 'C', 'D'];
const CEVAP_BEKLE_MS = 6000;
let sonBaglam = null;
let sonDurum = null;
let gonderilen = '';
let cevapGoruldu = { no: -1, zaman: 0 };
let calinanSon = '';
let yenilenenSoru = -1;

// Süre bitişini ve sonraki soruya geçişi tek bir telefon yazar: kurucu (bağlı değilse ilk bağlı oyuncu)
function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : (s.oyuncular || []).find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s) return;
  const simdi = Date.now();
  if (s.faz === 'soru') {
    if (simdi >= s.baslangic && yenilenenSoru !== s.no) { yenilenenSoru = s.no; c.yenidenCiz(); }
    const geri = document.getElementById('bq-geri');
    if (geri) geri.textContent = Math.max(1, Math.ceil((s.baslangic - simdi) / 1000));
    const el = document.getElementById('bq-sure');
    if (el) {
      const kalan = Math.max(0, s.bitis - simdi);
      el.querySelector('i').style.width = Math.min(100, (kalan / (s.ayar.sure * 1000)) * 100) + '%';
      el.querySelector('b').textContent = Math.ceil(kalan / 1000);
      el.classList.toggle('az', kalan < 5000);
    }
    const anahtar = 'sure-' + s.no;
    if (simdi >= s.bitis && gonderilen !== anahtar && yonetenMiyim(c, s)) {
      gonderilen = anahtar;
      c.hamleSirali((s2) => m.sureBitti(s2));
    }
  } else if (s.faz === 'cevap') {
    if (cevapGoruldu.no !== s.no) cevapGoruldu = { no: s.no, zaman: simdi };
    const kalan = CEVAP_BEKLE_MS - (simdi - cevapGoruldu.zaman);
    const el = document.getElementById('bq-devam');
    if (el) el.textContent = `Sonraki soru ${Math.max(1, Math.ceil(kalan / 1000))} sn içinde…`;
    const anahtar = 'devam-' + s.no;
    if (kalan <= 0 && gonderilen !== anahtar && yonetenMiyim(c, s)) {
      gonderilen = anahtar;
      c.hamleSirali((s2) => m.devam(s2));
    }
  }
}, 200);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'soru') return soruEkrani(c, s);
  if (s.faz === 'cevap') return cevapEkrani(c, s);
  return bitisEkrani(c, s);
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
function ust(s) {
  const q = m.mevcutSoru(s);
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.no + 1}/${s.sorular.length}`), h('div', { class: 'esnek' }),
    h('span', {}, `${katYazi(q.kategori)} · ${m.ZORLUKLAR[q.zorluk].simge}`));
}

function soruEkrani(c, s) {
  const simdi = Date.now();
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
      onclick: () => { c.ses.tik(); c.hamleSirali((s2) => m.cevapla(s2, c.ben.id, i)); },
    }, h('span', { class: 'bq-harf' }, HARFLER[i]), h('span', { class: 'esnek' }, sik)))),
    h('p', { class: 'ipucu ortali' },
      !oyuncu ? 'Bu oyuna sonradan geldin, izliyorsun.' : cevabim ? 'Cevabın alındı! ' : '',
      `${verenler}/${s.oyuncular.length} kişi cevapladı`),
  );
}

// ---------------------------------------------------------------- cevap
function cevapEkrani(c, s) {
  const q = m.mevcutSoru(s);
  const son = s.gecmis[s.gecmis.length - 1];
  const benim = son.cevaplar[c.ben.id];
  const kazandim = son.kazanc[c.ben.id] || 0;
  const anahtar = 'bq-' + s.no;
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
    h('div', { class: 'puanlar' }, sira.slice(0, 8).map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      son.kazanc[id] ? h('small', { class: 'bq-artis' }, `+${son.kazanc[id]}`) : null,
      h('b', {}, s.puan[id])))),
    h('p', { id: 'bq-devam', class: 'ipucu ortali' }, 'Sonraki soru birazdan…'),
    kurucuMu(c) ? dugme('Hemen geç ▶', () => c.hamle((s2) => m.devam(s2)), 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const ilk = sira[0];
  const anahtar = 'bq-bitti-' + s.sorulan.length;
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  const birinciler = sira.filter((id) => s.puan[id] === s.puan[ilk]);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map((id) => ad(c, id)).join(' & ')}` : `🏆 ${ad(c, ilk)} kazandı!`),
    kazananlar(c, birinciler),
    h('div', { class: 'puanlar' }, sira.map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      h('small', { class: 'soluk' }, `${s.dogruSayisi[id]}/${s.sorular.length} doğru`),
      h('b', {}, s.puan[id])))),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
