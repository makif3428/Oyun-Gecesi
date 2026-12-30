// "Bomba" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { bulunma } from '../yardim.js';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=8';
import * as m from './bomba.js?v=4';
import { KATEGORILER } from './bomba-kategoriler.js?v=2';

let sonBaglam = null;
let sonDurum = null;
let patlatilan = -1;
let sonTik = 0;
let calinanSon = '';
let sonElde = null;
let katSecici = false; // kurucunun kategori değiştirme listesi açık mı

// ---------------------------------------------------------------- tik tak ve patlama
// Tik takın hızı sadece geçen süreye bağlı; ne zaman patlayacağını ele vermez.
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  // Lobiye ya da başka oyuna geçildiyse bu ekran artık çizilmiyor: ses, titreşim ve hamle yok.
  if (!c || !s || s.faz !== 'tur' || !document.querySelector('.bm-sayfa')) return;
  const simdi = suan();
  const geri = document.getElementById('bomba-geri');
  if (geri) {
    const kalan = s.baslangic - simdi;
    if (kalan > 0) geri.textContent = Math.ceil(kalan / 1000);
    else c.yenidenCiz();
  }
  if (simdi < s.baslangic) return;
  const gecen = simdi - s.baslangic;
  const aralik = Math.max(170, 950 - gecen / 1000 * 9);
  if (simdi - sonTik >= aralik) {
    sonTik = simdi;
    c.ses.tik();
    const bomba = document.querySelector('.bm-bomba');
    if (bomba) { bomba.classList.remove('tik'); void bomba.offsetWidth; bomba.classList.add('tik'); }
  }
  if (simdi >= s.patlama && patlatilan !== s.patlama) patlat(c, s.patlama);
}, 60);

// Patlama hamlesi ağ hatasına takılırsa 1,5 sn sonra yeniden denenir (hamleSirali hatada undefined döner).
function patlat(c, an) {
  patlatilan = an;
  c.hamleSirali((s2) => m.patla(s2)).then((sonuc) => {
    if (sonuc === undefined) setTimeout(() => { if (patlatilan === an) patlatilan = -1; }, 1500);
  });
}

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'tur') return turEkrani(c, s);
  if (s.faz === 'patladi') return patladiEkrani(c, s);
  return bitisEkrani(c, s);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

function bombaCizimi(elimde) {
  const s = document.createElement('div');
  s.className = 'bm-bomba' + (elimde ? ' elimde' : '');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 120 120">
    <path d="M78 30 C 86 18, 98 18, 104 10" fill="none" stroke="#c4b391" stroke-width="5" stroke-linecap="round"/>
    <circle class="bm-kivilcim" cx="104" cy="10" r="7" fill="#f3b53a"/>
    <rect x="66" y="26" width="20" height="16" rx="3" transform="rotate(40 76 34)" fill="#3a3f3b"/>
    <circle cx="56" cy="68" r="40" fill="#1c211e"/>
    <circle cx="42" cy="54" r="10" fill="#f4ecdb" opacity=".18"/>
  </svg>`;
  return s;
}

function durumSatiri(c, s) {
  return h('div', { class: 'bm-oyuncular' }, s.sira.map((id) => {
    const icinde = m.oyunda(s, id);
    const can = h('span', { class: 'bm-can' }, '♥'.repeat(s.can[id]) + '♡'.repeat(Math.max(0, s.ayar.can - s.can[id])));
    return h('div', { class: 'bm-oyuncu' + (s.faz === 'tur' && s.elde === id ? ' elde' : '') + (icinde ? '' : ' elendi') },
      avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)), can);
  }));
}

// Sadece kurucu görür: "kategori bitti" denirse yenisini seçer (bomba yeniden kurulur, kimse can kaybetmez)
function kategoriDegistirici(c, s) {
  if (!kurucuMu(c)) return null;
  const degistir = (secim) => {
    katSecici = false;
    c.hamle((s2, d) => m.kategoriDegistir(s2, c.ben.id, d.kurucu, secim));
  };
  if (!katSecici) {
    return h('div', { class: 'alt-not' }, h('button', { type: 'button', class: 'bag', onclick: () => { katSecici = true; c.yenidenCiz(); } }, 'Kategori bitti mi? Değiştir'));
  }
  return h('div', { class: 'kutu' },
    h('div', { class: 'satir ortala-sol' }, h('h3', { class: 'esnek sifir' }, 'Yeni kategori'),
      h('button', { type: 'button', class: 'bag', onclick: () => { katSecici = false; c.yenidenCiz(); } }, 'Vazgeç')),
    h('p', { class: 'ipucu' }, 'Bomba yeniden kurulur, kimse can kaybetmez.'),
    h('div', { class: 'cipler' },
      h('button', { type: 'button', class: 'cip', onclick: () => degistir(m.RASTGELE) }, '🎲 Rastgele'),
      KATEGORILER.map((k, i) => (i === s.kategori ? null : h('button', { type: 'button', class: 'cip', onclick: () => degistir(i) }, k)))),
  );
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg));
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Oyun başında bir kategori seçilir, mesela ', h('b', {}, 'Meyve'), '. Oyun boyunca aynı kalır.'),
        h('li', {}, 'Bomba elindeyken kategoriye uyan bir şeyi ', h('b', {}, 'yüksek sesle söyle'), ' ve "Söyledim" düğmesine bas. Bomba sıradakine geçer.'),
        h('li', {}, 'Söylenmiş bir şeyi tekrarlamak yok, iş giderek zorlaşır! Bomba 10 ile 120 saniye arası ', h('b', {}, 'rastgele'), ' bir anda patlar.'),
        h('li', {}, 'Elinde patlayan bir can kaybeder. Canı biten elenir, ', h('b', {}, 'son kalan kazanır'), '.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kaç can?'),
      cipler(m.CANLAR.map((n) => [n, `${n} can`]), s.ayar.can, (v) => ayarla({ can: v }), !kurucu),
      h('h3', {}, 'Kategori'),
      cipler([[m.RASTGELE, '🎲 Rastgele'], ...KATEGORILER.map((k, i) => [i, k])], s.ayar.kategori, (v) => ayarla({ kategori: v }), !kurucu),
      !kurucu ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 💣', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- tur
function turEkrani(c, s) {
  const simdi = suan();
  const hazirlik = simdi < s.baslangic;
  const elimde = s.elde === c.ben.id;
  const oyuncuyum = m.oyunda(s, c.ben.id);
  if (sonElde !== s.elde) {
    if (elimde && sonElde !== null && !hazirlik) c.ses.bildirim();
    sonElde = s.elde;
  }
  const ust = h('div', { class: 'ilerleme' },
    h('span', {}, `💣 ${m.kalanlar(s).length} kişi kaldı`), h('div', { class: 'esnek' }),
    h('span', {}, `${s.atis} atış`));
  const kategori = [h('div', { class: 'bm-kategori' }, h('small', {}, 'Kategori'), h('b', {}, KATEGORILER[s.kategori])), kategoriDegistirici(c, s)];

  if (hazirlik) {
    return h('div', { class: 'sayfa bm-sayfa' }, ust, kategori,
      h('div', { class: 'bm-hazirlik' }, h('small', {}, s.elde === c.ben.id ? 'İlk sen başlıyorsun, cevabını hazırla!' : `İlk ${c.kisi(s.elde).ad} başlıyor`), h('b', { id: 'bomba-geri' }, Math.ceil((s.baslangic - simdi) / 1000))),
      durumSatiri(c, s));
  }

  return h('div', { class: 'sayfa bm-sayfa' + (elimde ? ' elimde' : '') },
    ust,
    kategori,
    elimde
      ? h('button', {
        type: 'button', class: 'bm-at',
        onclick: () => c.hamleSirali((s2) => m.at(s2, c.ben.id)),
      }, bombaCizimi(true), h('b', {}, 'Söyledim, at!'), h('small', {}, 'Önce yüksek sesle söyle'))
      : h('div', { class: 'bm-bekle' }, bombaCizimi(false),
        h('div', { class: 'satir ortala' }, avatar(c.kisi(s.elde)), h('b', {}, `Bomba ${bulunma(c.kisi(s.elde).ad)}`)),
        h('small', {}, oyuncuyum ? 'Sıradaki sen olabilirsin, cevabını hazırla!' : 'İzliyorsun.')),
    durumSatiri(c, s),
  );
}

// ---------------------------------------------------------------- patladı
function patladiEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const benim = son.patlayan === c.ben.id;
  const anahtar = 'bm-' + s.patlamaNo;
  if (calinanSon !== anahtar) { calinanSon = anahtar; benim ? c.ses.yanlis() : c.ses.bildirim(); if (benim && navigator.vibrate) { try { navigator.vibrate([200, 80, 300]); } catch { /* yok say */ } } }
  const elendi = !m.oyunda(s, son.patlayan);
  return h('div', { class: 'sayfa giris-anim bm-patladi' },
    h('div', { class: 'bm-bum' }, 'BUM!'),
    h('div', { class: 'satir ortala' }, avatar(c.kisi(son.patlayan)),
      h('h2', { class: 'sifir' }, benim ? 'Bomba senin elinde patladı!' : `${c.kisi(son.patlayan).ad} patladı!`)),
    h('p', { class: 'ortali ipucu' }, `${son.atis} atış · ${son.sure} saniye sürdü`),
    elendi ? h('p', { class: 'ortali vurgu-yazi' }, `${benim ? 'Canın bitti, elendin' : `${c.kisi(son.patlayan).ad} elendi`} 💀`) : null,
    durumSatiri(c, s),
    h('div', { class: 'bm-kategori kucuk' }, h('small', {}, 'Kategori aynı'), h('b', {}, KATEGORILER[s.kategori])),
    dugme('Devam 💣', () => c.hamle((s2) => m.devam(s2)), 'birincil genis'),
    kategoriDegistirici(c, s),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const k = s.kazananlar || [];
  const kazandim = k.includes(c.ben.id);
  const anahtar = 'bm-bitti-' + s.patlamaNo;
  if (calinanSon !== anahtar) { calinanSon = anahtar; if (s.sira.includes(c.ben.id)) (kazandim ? c.ses.kazandi() : c.ses.yanlis()); }
  const sirali = [...s.sira].sort((a, b) => s.can[b] - s.can[a]);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, k.length === 1 ? `🏆 ${ad(c, k[0])} ${k[0] === c.ben.id ? 'kazandın' : 'kazandı'}!` : `🏆 Kazananlar: ${k.map((id) => ad(c, id)).join(', ')}`),
    kazananlar(c, k),
    h('div', { class: 'puanlar' }, sirali.map((id, i) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, `${s.can[id]} can`)))),
    h('div', { class: 'kutu' }, h('h3', {}, 'Patlamalar'),
      s.gecmis.map((t) => h('div', { class: 'cift' },
        h('span', { class: 'esnek' }, `${t.no}. ${KATEGORILER[t.kategori]}`),
        h('small', { class: 'soluk' }, `${t.sure} sn`),
        h('b', {}, `💥 ${ad(c, t.patlayan)}`)))),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
