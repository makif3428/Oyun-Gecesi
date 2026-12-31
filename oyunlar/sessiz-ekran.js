// "Sessiz Sinema" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { suan } from '../saat.js?v=1';
import * as m from './sessiz.js?v=4';

const TAKIM_RENK = ['#ec5a45', '#5b9cf0'];
let sonBaglam = null;
let sonDurum = null;
let tetik = { anahtar: '', zaman: 0 }; // süre bitişi: hata olursa yeniden dene
const TEKRAR_MS = 6000;
let calinanSon = '';
let taslak = { ad: '', tur: null };

// ---------------------------------------------------------------- sayaç
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || s.faz !== 'anlatim') return;
  const gecen = (suan() - s.baslangic) / 1000;
  const kalan = Math.max(0, m.SURE - gecen);
  const el = document.getElementById('ss-sure');
  if (el) {
    el.querySelector('b').textContent = Math.ceil(kalan);
    el.querySelector('i').style.width = (kalan / m.SURE) * 100 + '%';
    const p = m.puanHesapla(Math.max(1, Math.ceil(gecen)));
    const puanEl = document.getElementById('ss-puan');
    if (puanEl) puanEl.textContent = p ? `Şimdi bilinirse +${p}` : 'Süre doldu';
    const dog = document.getElementById('ss-dogru');
    if (dog) dog.textContent = `✓ Bildiler (+${p || 0})`;
    el.dataset.dilim = p;
  }
  if (kalan <= 0) sureyiBitir(c, s, `${s.turNo}-${s.baslangic}`);
}, 250);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  if (s.faz === 'yaziliyor') return yaziEkrani(c, s);
  if (s.faz === 'hazir') return hazirEkrani(c, s);
  if (s.faz === 'anlatim') return anlatimEkrani(c, s);
  if (s.faz === 'turSonu') return turSonuEkrani(c, s);
  return bitisEkrani(c, s);
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;
const bagliOlanlar = (c, oyuncular = c.oyuncular) => oyuncular.filter((o) => c.cevrimici.has(o.id)).map((o) => o.id);

// Süre bitişini anlatıcının telefonu yazar; o bağlı değilse bağlı ilk oyuncu
function sureyiBitir(c, s, anahtar) {
  const bagli = bagliOlanlar(c);
  const anlatan = m.anlatici(s);
  if ((bagli.includes(anlatan) ? anlatan : bagli[0]) !== c.ben.id) return;
  const simdi = Date.now();
  if (tetik.anahtar !== anahtar) c.ses.bildirim();
  else if (simdi - tetik.zaman < TEKRAR_MS) return;
  tetik = { anahtar, zaman: simdi };
  c.hamleSirali((s2) => m.sureBitti(s2));
}

// .dugme tek satır; uzun uyarı yazıları dar ekranda taşmasın
const sarDugme = (el) => { el.style.whiteSpace = 'normal'; return el; };

function gecDugmesi(c, s) {
  const anlatan = m.anlatici(s);
  const bagli = bagliOlanlar(c);
  if (!bagli.includes(c.ben.id) || bagli.includes(anlatan)) return null;
  const beklenen = { turNo: s.turNo, takim: s.siraTakim, anlatan };
  return sarDugme(dugme(`${anlatan ? c.kisi(anlatan).ad : 'Anlatıcı'} bağlı değil, sıradakine geç`,
    () => c.hamle((s2, d) => m.anlaticiyiGec(s2, beklenen, bagliOlanlar(c, d.oyuncular))), 'birincil genis'));
}
const turYazi = (t) => `${m.TURLER[t].simge} ${m.TURLER[t].ad}`;

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + ((Array.isArray(aktif) ? aktif.includes(id) : aktif === id) ? ' aktif' : ''),
      disabled: kilitli && !(Array.isArray(aktif) ? aktif.includes(id) : aktif === id),
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

function skorSeridi(s) {
  return h('div', { class: 'tb-skor' }, [0, 1].map((t) => h('div', {
    class: 'tb-skor-takim' + (s.siraTakim === t && s.faz !== 'bitti' ? ' sira' : ''), style: { '--takim': TAKIM_RENK[t] },
  }, h('small', {}, `${m.TAKIM_ADLARI[t]} takım`), h('b', {}, s.puan[t]))));
}

function takimListesi(c, s, { tasinabilir = false } = {}) {
  return h('div', { class: 'tb-takimlar' }, [0, 1].map((t) => h('div', { class: 'tb-takim', style: { '--takim': TAKIM_RENK[t] } },
    h('h3', {}, `${m.TAKIM_ADLARI[t]} takım`),
    s.takimlar[t].length ? s.takimlar[t].map((id) => h(tasinabilir ? 'button' : 'div', {
      type: tasinabilir ? 'button' : null, class: 'tb-uye',
      onclick: tasinabilir ? () => { c.ses.tik(); c.hamle((s2) => m.takimDegistir(s2, id)); } : null,
    }, avatar(c.kisi(id), { kucuk: true, cevrimici: c.cevrimici.has(id) }), h('span', { class: 'esnek' }, ad(c, id)),
    tasinabilir ? h('span', { class: 'tb-ok' }, t === 0 ? '→' : '←') : null)) : h('p', { class: 'ipucu' }, 'Henüz kimse yok'),
  )));
}

// Takımsız/çıkmış oyuncuları kurucunun telefonu düzenler (ayar ekranında)
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || s.faz !== 'ayar' || c.kurucu !== c.ben.id) return;
  const idler = c.oyuncular.map((o) => o.id);
  const hepsi = [...s.takimlar[0], ...s.takimlar[1]];
  if (idler.some((id) => !hepsi.includes(id)) || hepsi.some((id) => !idler.includes(id))) {
    c.hamleSirali((s2, d) => m.takimlariDuzenle(s2, d.oyuncular));
  }
}, 700);

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const kilit = !kurucu;
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg));
  const az = s.takimlar[0].length < 2 || s.takimlar[1].length < 2;
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Anlatıcı ekrandaki eseri ', h('b', {}, 'hiç konuşmadan'), ', sadece hareketlerle anlatır.'),
        h('li', {}, 'Kendi takımı tahmin eder. Süre en fazla ', h('b', {}, '60 saniye'), '.'),
        h('li', {}, 'Ne kadar çabuk bilinirse o kadar puan: ilk 20 sn ', h('b', {}, '3'), ', 20–40 sn ', h('b', {}, '2'), ', 40–60 sn ', h('b', {}, '1'), '.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('div', { class: 'satir ortala-sol' }, h('h3', { class: 'esnek sifir' }, 'Takımlar'),
        kurucu ? dugme('🔀 Karıştır', () => c.hamle((s2, d) => m.karistirTakimlar(s2, d.oyuncular)), 'kucuk') : null),
      takimListesi(c, s, { tasinabilir: kurucu }),
      h('p', { class: 'ipucu' }, kurucu ? 'Bir oyuncuya dokunursan diğer takıma geçer.' : 'Takımları oda kurucusu düzenliyor.'),
      az ? h('p', { class: 'ipucu uyari' }, 'Her takımda en az 2 kişi olmalı.') : null,
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Anlatılacak eseri kim belirlesin?'),
      cipler([['kart', 'Uygulama versin'], ['yazili', 'Karşı takım yazsın']], s.ayar.kaynak, (v) => ayarla({ kaynak: v }), kilit),
      s.ayar.kaynak === 'yazili' ? h('p', { class: 'ipucu' }, 'Her tur karşı takım eseri telefondan yazar, sadece anlatıcı ve kendileri görür.') : [
        h('h3', {}, 'Türler'),
        cipler(Object.keys(m.TURLER).map((t) => [t, turYazi(t)]), s.ayar.turler, (t) => c.hamle((s2) => m.turDegistir(s2, t)), kilit),
      ],
      h('h3', {}, 'Oyun nasıl bitsin?'),
      cipler([['tur', 'Tur sayısı'], ['puan', 'Hedef puan']], s.ayar.bitis, (v) => ayarla({ bitis: v }), kilit),
      s.ayar.bitis === 'puan'
        ? cipler(m.HEDEFLER.map((n) => [n, `${n} puan`]), s.ayar.hedef, (v) => ayarla({ hedef: v }), kilit)
        : cipler(m.TUR_SAYILARI.map((n) => [n, `Her takım ${n} kez`]), s.ayar.turSayisi, (v) => ayarla({ turSayisi: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🎬', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- karşı takım eseri yazar
function yaziEkrani(c, s) {
  const t = s.siraTakim;
  const yazan = m.takimim(s, c.ben.id) === 1 - t;
  const anlatan = m.anlatici(s);
  if (!yazan) {
    return h('div', { class: 'sayfa giris-anim' }, skorSeridi(s),
      h('div', { class: 'tb-hazir', style: { '--takim': TAKIM_RENK[1 - t] } },
        h('small', {}, `${m.TAKIM_ADLARI[1 - t]} takım seçiyor`),
        h('h2', { class: 'sifir' }, 'Karşı takım ne anlatılacağını yazıyor…'),
        h('p', { class: 'ipucu' }, anlatan === c.ben.id ? 'Sonra sen anlatacaksın.' : `Sonra ${c.kisi(anlatan).ad} anlatacak.`)),
      h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
      gecDugmesi(c, s),
      bagliOlanlar(c).some((id) => m.takimim(s, id) === 1 - t) ? null
        : sarDugme(dugme('Karşı takım bağlı değil, eseri uygulama versin', () => c.hamle((s2, d) => m.eseriUygulamaVersin(s2, bagliOlanlar(c, d.oyuncular))), 'genis')));
  }
  const gonder = () => {
    if (!taslak.tur) { c.toast('Türünü seç.'); return; }
    const deger = document.getElementById('ss-girdi')?.value || taslak.ad;
    c.hamle((s2) => m.eserYaz(s2, c.ben.id, deger, taslak.tur));
    taslak = { ad: '', tur: null };
  };
  return h('div', { class: 'sayfa giris-anim' }, skorSeridi(s),
    h('div', { class: 'kutu' },
      h('h2', {}, `${ad(c, anlatan)} ne anlatsın?`),
      h('p', { class: 'ipucu' }, 'Sadece senin takımın ve anlatıcı görür. Takımınızdan biri yazsın yeter.'),
      h('input', {
        id: 'ss-girdi', class: 'girdi', type: 'text', maxlength: '80', placeholder: 'Örn. Hababam Sınıfı', value: taslak.ad,
        autocomplete: 'off', oninput: (e) => { taslak.ad = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') gonder(); },
      }),
      h('h3', {}, 'Türü'),
      cipler(Object.keys(m.TURLER).map((tt) => [tt, turYazi(tt)]), taslak.tur, (tt) => { taslak.tur = tt; c.yenidenCiz(); }),
    ),
    dugme('Gönder ✓', gonder, 'birincil genis'),
    gecDugmesi(c, s),
  );
}

// ---------------------------------------------------------------- hazır
function hazirEkrani(c, s) {
  const anlatan = m.anlatici(s);
  const benim = anlatan === c.ben.id;
  const takimim = m.takimim(s, c.ben.id);
  const t = s.siraTakim;
  return h('div', { class: 'sayfa giris-anim' },
    skorSeridi(s),
    h('div', { class: 'tb-hazir', style: { '--takim': TAKIM_RENK[t] } },
      h('small', {}, `Sıra ${m.TAKIM_ADLARI[t]} takımda`),
      avatar(c.kisi(anlatan)),
      h('h2', { class: 'sifir' }, benim ? 'Anlatma sırası sende!' : `${ad(c, anlatan)} anlatacak`),
      h('p', { class: 'ipucu' }, benim
        ? 'Başlatınca eser ekranına gelir, 60 saniye başlar. Konuşmak yok!'
        : takimim === t ? 'Sen tahmin edeceksin. Gözler anlatıcıda!' : takimim === 1 - t ? 'Eseri sen de göreceksin. Konuşursa yakala!' : 'Bu turu izliyorsun.'),
    ),
    benim
      ? dugme('▶ Başlat (60 sn)', () => { c.ses.tik(); c.hamle((s2) => m.turuBaslat(s2, c.ben.id)); }, 'birincil genis')
      : h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
    gecDugmesi(c, s),
  );
}

// ---------------------------------------------------------------- anlatım
function anlatimEkrani(c, s) {
  const anlatan = m.anlatici(s);
  const benim = anlatan === c.ben.id;
  const takimim = m.takimim(s, c.ben.id);
  const t = s.siraTakim;
  const gecen = (suan() - s.baslangic) / 1000;
  const kalan = Math.max(0, m.SURE - gecen);
  const p = m.puanHesapla(Math.max(1, Math.ceil(gecen)));
  const sure = h('div', { id: 'ss-sure', class: 'tb-sure ss-sure', 'data-dilim': p },
    h('div', { class: 'tb-sure-cubuk ss-cubuk' }, h('i', { style: { width: (kalan / m.SURE) * 100 + '%' } }),
      h('span', { class: 'ss-dilim' }), h('span', { class: 'ss-dilim' })),
    h('b', {}, Math.ceil(kalan)));
  const eserKarti = () => h('div', { class: 'tb-kart yeni' },
    h('div', { class: 'ss-tur' }, turYazi(s.eser.tur)),
    h('div', { class: 'tb-kelime' }, s.eser.ad),
    s.eser.yazan ? h('p', { class: 'ss-yazan' }, s.eser.yazan === c.ben.id ? 'Sen yazdın' : `${c.kisi(s.eser.yazan).ad} yazdı`) : null);

  let govde;
  if (benim) {
    govde = [eserKarti(),
      h('p', { class: 'ipucu ortali' }, 'Konuşmak, ses çıkarmak, dudak hareketi yok!'),
      h('div', { class: 'satir' },
        dugme('Pes', () => c.hamle((s2) => m.bilemediler(s2, c.ben.id)), 'esnek'),
        h('button', { id: 'ss-dogru', type: 'button', class: 'dugme birincil esnek tb-dogru', onclick: () => { c.ses.dogru(); c.hamle((s2) => m.bildiler(s2, c.ben.id)); } }, `✓ Bildiler (+${p})`))];
  } else if (takimim === 1 - t) {
    govde = [eserKarti(), h('p', { class: 'ipucu ortali' }, 'Karşı takım bilene kadar sus! Anlatıcı konuşursa söyleyin.')];
  } else {
    govde = [h('div', { class: 'tb-tahmin', style: { '--takim': TAKIM_RENK[t] } },
      h('small', {}, `${ad(c, anlatan)} anlatıyor`),
      h('b', {}, takimim === t ? 'Tahmin et!' : 'İzliyorsun'),
      h('span', {}, 'Bilince anlatıcı "Bildiler"e basar'))];
  }

  return h('div', { class: 'sayfa tb-sayfa' },
    skorSeridi(s),
    sure,
    h('div', { id: 'ss-puan', class: 'ss-puan' }, p ? `Şimdi bilinirse +${p}` : 'Süre doldu'),
    govde,
  );
}

// ---------------------------------------------------------------- tur sonu
function turSonuEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const sonraki = 1 - s.siraTakim;
  const sonrakiAnlatan = s.takimlar[sonraki][s.anlaticiNo[sonraki] % Math.max(1, s.takimlar[sonraki].length)];
  const anahtar = 'ss-' + s.gecmis.length;
  if (calinanSon !== anahtar) { calinanSon = anahtar; son.bildi ? c.ses.kazandi() : c.ses.yanlis(); }
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik' + (son.bildi ? ' iyi' : '') }, son.bildi ? `${son.saniye} saniyede bildiler!` : 'Bilemediler 😕'),
    h('div', { class: 'tb-kart' },
      h('div', { class: 'ss-tur' }, turYazi(son.eser.tur)),
      h('div', { class: 'tb-kelime' }, son.eser.ad)),
    h('p', { class: 'ortali' }, `${m.TAKIM_ADLARI[son.takim]} takım `, h('b', { class: 'vurgu-yazi' }, `+${son.puan}`), son.anlatici === c.ben.id ? ' aldı (sen anlattın).' : ` aldı (${c.kisi(son.anlatici).ad} anlattı).`),
    skorSeridi(s),
    h('p', { class: 'ipucu ortali' }, `Sırada ${m.TAKIM_ADLARI[sonraki]} takım: ${sonrakiAnlatan === c.ben.id ? 'sen anlatacaksın' : `${sonrakiAnlatan ? ad(c, sonrakiAnlatan) : '?'} anlatacak`}.`),
    dugme('Sıradaki tur ▶', () => c.hamle((s2, d) => m.sonrakiTur(s2, d.oyuncular)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const k = m.kazanan(s);
  const takimim = m.takimim(s, c.ben.id);
  const anahtar = 'ss-bitti-' + s.gecmis.length;
  if (calinanSon !== anahtar) { calinanSon = anahtar; if (takimim >= 0) (k === takimim ? c.ses.kazandi() : c.ses.yanlis()); }
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, k < 0 ? 'Berabere!' : `🏆 ${m.TAKIM_ADLARI[k]} takım kazandı!`),
    kazananlar(c, k < 0 ? s.takimlar.flat() : s.takimlar[k]),
    skorSeridi(s),
    h('div', { class: 'kutu' }, h('h3', {}, 'Turlar'),
      s.gecmis.map((x, i) => h('div', { class: 'tb-gecmis ' + (x.bildi ? 'dogru' : 'pas'), style: { '--takim': TAKIM_RENK[x.takim] } },
        h('span', { class: 'ss-nokta' }),
        h('span', { class: 'esnek' }, `${i + 1}. ${x.eser.ad}`, h('small', {}, ` · ${ad(c, x.anlatici)}`)),
        h('b', {}, x.bildi ? `${x.saniye} sn · +${x.puan}` : '✗')))),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ), { satirlar: '.tb-skor-takim' });
}
