// "Göz Kararı" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { ikon } from '../ikon.js?v=8';
import * as m from './goz.js?v=1';

const CEVAP_BEKLE_MS = 9000;
let sonBaglam = null;
let sonDurum = null;
let gonderilen = '';
let cevapGoruldu = { no: -1, zaman: 0 };
let calinanSon = '';
let yenilenenSoru = -1;
let taslak = '';
let taslakSoru = -1;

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
    if (simdi >= s.baslangic && yenilenenSoru !== s.no) {
      yenilenenSoru = s.no;
      c.yenidenCiz();
      setTimeout(() => document.getElementById('gk-girdi')?.focus(), 50);
    }
    const geri = document.getElementById('gk-geri');
    if (geri) geri.textContent = Math.max(1, Math.ceil((s.baslangic - simdi) / 1000));
    const el = document.getElementById('gk-sure');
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
    const el = document.getElementById('gk-devam');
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
function ust(s) {
  const q = m.mevcutSoru(s);
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.no + 1}/${s.sorular.length}`), h('div', { class: 'esnek' }), h('span', {}, katYazi(q.kategori)));
}

function gonder(c, s) {
  const sayi = m.sayiOku(taslak);
  if (!Number.isFinite(sayi)) { c.toast('Bir sayı yaz (örn. 85,7 ya da 1.400).'); return; }
  c.ses.tik();
  c.hamleSirali((s2) => m.cevapla(s2, c.ben.id, sayi));
}

function soruEkrani(c, s) {
  const simdi = Date.now();
  const q = m.mevcutSoru(s);
  const oyuncu = s.oyuncular.includes(c.ben.id);
  const cevabim = s.cevaplar[c.ben.id];
  const verenler = s.oyuncular.filter((id) => s.cevaplar[id] !== undefined);
  if (taslakSoru !== s.no) { taslakSoru = s.no; taslak = ''; }

  if (simdi < s.baslangic) {
    return h('div', { class: 'sayfa bq-sayfa' }, ust(s),
      h('div', { class: 'bq-hazir' }, h('small', {}, katYazi(q.kategori)), h('b', { id: 'gk-geri' }, Math.ceil((s.baslangic - simdi) / 1000))));
  }
  const kalan = Math.max(0, s.bitis - simdi);
  const onizleme = m.sayiOku(taslak);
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
                const n = m.sayiOku(taslak);
                if (o) o.textContent = Number.isFinite(n) && q.tip !== 'yil' && n >= 1000 ? '= ' + m.sayiYaz(n) : '';
              },
            }),
            q.birim ? h('span', { class: 'gk-birim' }, q.birim) : null),
          h('small', { id: 'gk-onizleme', class: 'gk-onizleme' }, Number.isFinite(onizleme) && q.tip !== 'yil' && onizleme >= 1000 ? '= ' + m.sayiYaz(onizleme) : ''),
          h('button', { type: 'submit', class: 'dugme birincil genis' }, 'Tahminimi gönder')),
    h('div', { class: 'bekleme' }, s.oyuncular.map((id) =>
      h('div', { class: 'bekleyen' + (s.cevaplar[id] !== undefined ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), s.cevaplar[id] !== undefined ? '✓' : '…'))),
    h('p', { class: 'ipucu ortali' }, `${verenler.length}/${s.oyuncular.length} kişi tahmin etti`),
  );
}

// ---------------------------------------------------------------- cevap
// Tahminleri ve doğru cevabı bir çizgi üzerinde gösterir (yıl: doğrusal, diğerleri: logaritmik)
function cizgi(c, q, son, ids) {
  const vars = ids.filter((id) => son.cevaplar[id] !== undefined && (q.tip === 'yil' || son.cevaplar[id] > 0));
  if (!vars.length) return null;
  const f = q.tip === 'yil' ? (x) => x : (x) => Math.log(x);
  const degerler = [q.cevap, ...vars.map((id) => son.cevaplar[id])].map(f);
  let alt = Math.min(...degerler);
  let ust2 = Math.max(...degerler);
  const pay = Math.max((ust2 - alt) * 0.08, q.tip === 'yil' ? 3 : 0.05);
  alt -= pay; ust2 += pay;
  const yuzde = (x) => ((f(x) - alt) / (ust2 - alt)) * 100;
  const sirali = [...vars].sort((a, b) => son.cevaplar[a] - son.cevaplar[b]);
  return h('div', { class: 'gk-cizgi' },
    h('div', { class: 'gk-hat' }),
    sirali.map((id, i) => h('div', { class: 'gk-nokta' + (i % 2 ? ' alt' : ''), style: { left: yuzde(son.cevaplar[id]) + '%' } },
      avatar(c.kisi(id), { kucuk: true }))),
    h('div', { class: 'gk-dogru', style: { left: yuzde(q.cevap) + '%' } }, h('span', {}, '🎯')),
  );
}

function cevapEkrani(c, s) {
  const q = m.mevcutSoru(s);
  const son = s.gecmis[s.gecmis.length - 1];
  const kazandim = son.kazanc[c.ben.id] || 0;
  const anahtar = 'gk-' + s.no;
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; kazandim >= 600 ? c.ses.dogru() : kazandim ? c.ses.bildirim() : c.ses.yanlis(); }
  const yakinlik = [...s.oyuncular].sort((a, b) => (son.kazanc[b] || 0) - (son.kazanc[a] || 0));
  const sira = m.siralama(s);
  return h('div', { class: 'sayfa bq-sayfa giris-anim' },
    ust(s),
    h('div', { class: 'bq-soru kucuk' }, q.soru),
    h('div', { class: 'gk-cevap' }, h('small', {}, 'Doğru cevap'), h('b', {}, degerYaz(q, q.cevap))),
    cizgi(c, q, son, s.oyuncular),
    h('div', { class: 'kutu' }, h('h3', {}, 'Tahminler'),
      yakinlik.map((id) => {
        const t = son.cevaplar[id];
        const tam = son.kazanc[id] > m.TAM;
        return h('div', { class: 'cift' + (id === c.ben.id ? ' ben' : '') }, avatar(c.kisi(id), { kucuk: true }),
          h('span', { class: 'esnek' }, ad(c, id)),
          h('small', { class: 'soluk' }, t === undefined ? 'cevap yok' : degerYaz(q, t)),
          h('b', { class: tam ? 'gk-tam' : '' }, son.kazanc[id] ? `+${son.kazanc[id]}` : '0'));
      })),
    h('div', { class: 'puanlar' }, sira.slice(0, 8).map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, s.puan[id])))),
    h('p', { id: 'gk-devam', class: 'ipucu ortali' }, 'Sonraki soru birazdan…'),
    kurucuMu(c) ? dugme('Hemen geç ▶', () => c.hamle((s2) => m.devam(s2)), 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const ilk = sira[0];
  const anahtar = 'gk-bitti-' + s.sorulan.length;
  if (calinanSon !== anahtar && s.oyuncular.includes(c.ben.id)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, `🏆 ${ad(c, ilk)} kazandı!`),
    h('div', { class: 'puanlar' }, sira.map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      s.tamSayisi[id] ? h('small', { class: 'soluk' }, `${s.tamSayisi[id]} tam isabet`) : null,
      h('b', {}, s.puan[id])))),
    h('div', { class: 'kutu' }, h('h3', {}, 'Sorular'),
      s.gecmis.map((g, i) => {
        const q = m.mevcutSoru({ sorular: s.sorular, no: i });
        const enIyi = [...s.oyuncular].sort((a, b) => g.kazanc[b] - g.kazanc[a])[0];
        return h('div', { class: 'gk-ozet' }, h('span', {}, q.soru),
          h('small', { class: 'soluk' }, `Cevap: ${degerYaz(q, q.cevap)}`, g.kazanc[enIyi] ? ` · en yakın ${ad(c, enIyi)}` : ''));
      })),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}
