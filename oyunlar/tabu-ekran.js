// "Tabu" ekranları.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { ikon } from '../ikon.js?v=11';
import { suan } from '../saat.js?v=1';
import * as m from './tabu.js?v=5';
import { KARTLAR } from './tabu-kartlar.js?v=4';

const TAKIM_RENK = ['#ec5a45', '#5b9cf0'];
let sonBaglam = null;
let sonDurum = null;
let tetik = { anahtar: '', zaman: 0 }; // süre bitişi: hata olursa yeniden dene
const TEKRAR_MS = 6000;
let calinanSon = '';

// ---------------------------------------------------------------- sayaç ve arka plan işleri
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s) return;

  // Takımsız/çıkmış oyuncuları kurucunun telefonu düzenler
  if (s.faz === 'ayar' && c.kurucu === c.ben.id) {
    const idler = c.oyuncular.map((o) => o.id);
    const hepsi = [...s.takimlar[0], ...s.takimlar[1]];
    if (idler.some((id) => !hepsi.includes(id)) || hepsi.some((id) => !idler.includes(id))) {
      c.hamleSirali((s2, d) => m.takimlariDuzenle(s2, d.oyuncular));
    }
  }

  const el = document.getElementById('tabu-sure');
  if (!el || s.faz !== 'anlatim') return;
  const toplam = s.ayar.sure * 1000;
  const kalan = s.duraklat ? s.duraklat.kalan : s.bitis - suan();
  const sn = Math.max(0, Math.ceil(kalan / 1000));
  el.querySelector('b').textContent = s.duraklat ? `⏸ ${sn}` : sn;
  el.querySelector('i').style.width = Math.max(0, Math.min(100, (kalan / toplam) * 100)) + '%';
  el.classList.toggle('az', !s.duraklat && kalan < 10000);
  if (!s.duraklat && kalan <= 0) sureyiBitir(c, s, `${s.turNo}-${s.bitis}`);
}, 250);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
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

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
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
      type: tasinabilir ? 'button' : null,
      class: 'tb-uye',
      title: tasinabilir ? 'Diğer takıma geçir' : null,
      onclick: tasinabilir ? () => { c.ses.tik(); c.hamle((s2) => m.takimDegistir(s2, id)); } : null,
    }, avatar(c.kisi(id), { kucuk: true, cevrimici: c.cevrimici.has(id) }), h('span', { class: 'esnek' }, ad(c, id)),
    tasinabilir ? h('span', { class: 'tb-ok' }, t === 0 ? '→' : '←') : null)) : h('p', { class: 'ipucu' }, 'Henüz kimse yok'),
  )));
}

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
        h('li', {}, 'Anlatıcı karttaki kelimeyi, altındaki ', h('b', {}, 'yasaklı kelimeleri'), ' kullanmadan anlatır.'),
        h('li', {}, 'Kendi takımı tahmin eder. Bilinen her kart ', h('b', {}, '+1'), '.'),
        h('li', {}, 'Karşı takım kartı görür; yasaklı kelime söylenirse ', h('b', {}, 'Tabu!'), ' der: ', h('b', {}, '−1'), ' (puan sıfırın altına düşmez). Onay sorulurken süre durur.'),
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
      h('h3', {}, 'Tur süresi'),
      cipler(m.SURELER.map((n) => [n, `${n} sn`]), s.ayar.sure, (v) => ayarla({ sure: v }), kilit),
      h('h3', {}, 'Pas hakkı'),
      cipler(m.PASLAR.map((n) => [n, n < 0 ? 'Sınırsız' : `${n} pas`]), s.ayar.pas, (v) => ayarla({ pas: v }), kilit),
      h('h3', {}, 'Oyun nasıl bitsin?'),
      cipler([['puan', 'Hedef puan'], ['tur', 'Tur sayısı']], s.ayar.bitis, (v) => ayarla({ bitis: v }), kilit),
      s.ayar.bitis === 'puan'
        ? cipler(m.HEDEFLER.map((n) => [n, `${n} puan`]), s.ayar.hedef, (v) => ayarla({ hedef: v }), kilit)
        : cipler(m.TUR_SAYILARI.map((n) => [n, `Her takım ${n} kez`]), s.ayar.turSayisi, (v) => ayarla({ turSayisi: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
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
        ? 'Telefonunu takımına gösterme. Hazır olunca başlat.'
        : takimim === t ? 'Sen tahmin edeceksin. Kulaklar anlatıcıda!' : takimim === 1 - t ? 'Sen kartı göreceksin. Yasaklı kelimeyi yakala!' : 'Bu turu izliyorsun.'),
    ),
    benim
      ? dugme(`▶ Başlat (${s.ayar.sure} sn)`, () => { c.ses.tik(); c.hamle((s2) => m.turuBaslat(s2, c.ben.id)); }, 'birincil genis')
      : h('div', { class: 'nokta-yukleme' }, h('i'), h('i'), h('i')),
    gecDugmesi(c, s),
    takimListesi(c, s),
  );
}

// ---------------------------------------------------------------- anlatım
function sureCubugu(s) {
  const kalan = s.duraklat ? s.duraklat.kalan : s.bitis - suan();
  const sn = Math.max(0, Math.ceil(kalan / 1000));
  return h('div', { id: 'tabu-sure', class: 'tb-sure' + (s.duraklat ? ' durdu' : '') },
    h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: Math.max(0, Math.min(100, (kalan / (s.ayar.sure * 1000)) * 100)) + '%' } })),
    h('b', {}, s.duraklat ? `⏸ ${sn}` : sn),
  );
}

let gosterilenKart = null;
function kartCiz(i, { soluk = false } = {}) {
  const k = KARTLAR[i];
  // Sadece kart değişince giriş animasyonu oynasın (her ekran yenilemesinde titremesin)
  const yeni = gosterilenKart !== i;
  gosterilenKart = i;
  return h('div', { class: 'tb-kart' + (soluk ? ' soluk' : '') + (yeni ? ' yeni' : '') },
    h('div', { class: 'tb-kelime' }, k.kelime),
    h('ul', { class: 'tb-yasaklar' }, k.yasak.map((y) => h('li', {}, y))),
  );
}

function anlatimEkrani(c, s) {
  const anlatan = m.anlatici(s);
  const benim = anlatan === c.ben.id;
  const takimim = m.takimim(s, c.ben.id);
  const t = s.siraTakim;
  const gozcu = takimim === 1 - t;
  const dogrular = s.turKartlari.filter((x) => x.sonuc === 'dogru').length;

  const d = s.duraklat;
  let govde;
  if (d) {
    const ben = d.kim === c.ben.id;
    govde = [
      benim || gozcu ? kartCiz(d.kart) : null,
      ben
        ? h('div', { class: 'tb-onay' },
          h('b', {}, 'Tabu mu? Süre durdu.'),
          h('p', { class: 'ipucu' }, 'Yanlışlıkla bastıysan vazgeç, süre kaldığı yerden devam eder.'),
          h('div', { class: 'satir' },
            dugme('Vazgeç', () => c.hamle((s2) => m.tabuKarar(s2, c.ben.id, false)), 'esnek'),
            dugme('Evet, tabu! (−1)', () => { c.ses.yanlis(); c.hamle((s2) => m.tabuKarar(s2, c.ben.id, true)); }, 'birincil esnek tb-tabu-evet')))
        : h('div', { class: 'tb-onay' },
          h('b', {}, `⏸ ${ad(c, d.kim)} "Tabu!" dedi`),
          h('p', { class: 'ipucu' }, 'Onaylamasını bekliyoruz, süre durdu.'),
          !bagliOlanlar(c).includes(d.kim)
            ? sarDugme(dugme(`${c.kisi(d.kim).ad} bağlı değil, devam et`, () => c.hamle((s2, o) => m.duraklatmayiKaldir(s2, d.kim, bagliOlanlar(c, o.oyuncular))), 'birincil genis'))
            : benim ? h('button', { type: 'button', class: 'bag', onclick: () => c.hamle((s2) => m.tabuKarar(s2, c.ben.id, false)) }, 'Uzun sürdü, devam et') : null),
    ];
  } else if (benim) {
    govde = [
      kartCiz(s.kart),
      h('div', { class: 'satir' },
        dugme(s.pasKalan < 0 ? 'Pas' : `Pas (${s.pasKalan})`, () => { c.ses.tik(); c.hamle((s2) => m.pas(s2, c.ben.id)); }, 'esnek' + (s.pasKalan === 0 ? ' soluk' : '')),
        dugme('✓ Doğru', () => { c.ses.dogru(); c.hamle((s2) => m.dogru(s2, c.ben.id)); }, 'birincil esnek tb-dogru')),
    ];
  } else if (gozcu) {
    govde = [
      kartCiz(s.kart),
      h('button', {
        type: 'button', class: 'tb-tabu-dugme',
        onclick: () => { c.ses.tik(); c.hamle((s2) => m.tabuDe(s2, c.ben.id)); },
      }, 'TABU!'),
      h('p', { class: 'ipucu ortali' }, 'Basınca önce onay sorulur, süre durur.'),
    ];
  } else {
    govde = [
      h('div', { class: 'tb-tahmin', style: { '--takim': TAKIM_RENK[t] } },
        h('small', {}, takimim === t ? `${ad(c, anlatan)} anlatıyor` : `${m.TAKIM_ADLARI[t]} takım anlatıyor`),
        h('b', {}, takimim === t ? 'Tahmin et!' : 'İzliyorsun'),
        h('span', {}, `${dogrular} bildiniz`)),
    ];
  }

  return h('div', { class: 'sayfa tb-sayfa' },
    skorSeridi(s),
    sureCubugu(s),
    h('div', { class: 'tb-durum' },
      h('span', {}, `Anlatan: ${ad(c, anlatan)}`),
      h('span', {}, `✓ ${dogrular}`),
      h('span', {}, `✗ ${s.turKartlari.filter((x) => x.sonuc === 'tabu').length}`)),
    govde,
  );
}

// ---------------------------------------------------------------- tur sonu
const SONUC_YAZI = { dogru: '✓', pas: 'Pas', tabu: 'Tabu' };

function turSonuEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const kazanc = son.kazanc ?? son.kartlar.reduce((t, x) => t + (x.sonuc === 'dogru' ? 1 : x.sonuc === 'tabu' ? -1 : 0), 0);
  const sonraki = 1 - s.siraTakim;
  const sonrakiAnlatan = s.takimlar[sonraki][s.anlaticiNo[sonraki] % Math.max(1, s.takimlar[sonraki].length)];
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik' }, 'Süre bitti!'),
    h('p', { class: 'ortali' }, `${m.TAKIM_ADLARI[son.takim]} takım bu tur `, h('b', { class: 'vurgu-yazi' }, (kazanc > 0 ? '+' : '') + kazanc), ' aldı.'),
    skorSeridi(s),
    h('div', { class: 'kutu' },
      h('h3', {}, son.anlatici === c.ben.id ? 'Sen anlattın' : `${c.kisi(son.anlatici).ad} anlattı`),
      son.kartlar.length
        ? son.kartlar.map((x) => h('div', { class: 'tb-gecmis ' + x.sonuc },
          h('span', { class: 'esnek' }, KARTLAR[x.kart].kelime),
          h('b', {}, SONUC_YAZI[x.sonuc], x.kim ? h('small', {}, x.kim === c.ben.id ? ' (sen bastın)' : ` (${c.kisi(x.kim).ad} bastı)`) : null)))
        : h('p', { class: 'ipucu' }, 'Bu tur hiç kart geçmedi.'),
    ),
    h('p', { class: 'ipucu ortali' }, `Sırada ${m.TAKIM_ADLARI[sonraki]} takım: ${sonrakiAnlatan === c.ben.id ? 'sen anlatacaksın' : `${sonrakiAnlatan ? ad(c, sonrakiAnlatan) : '?'} anlatacak`}.`),
    dugme('Sıradaki tur ▶', () => c.hamle((s2, d) => m.sonrakiTur(s2, d.oyuncular)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- bitiş
// Oyun boyunca her tur: hangi takım, kim anlattı, hangi kelime bilindi / pas / tabu
function turDokumu(c, s) {
  if (!s.gecmis.length) return null;
  return h('div', { class: 'kutu' },
    h('h3', {}, 'Tur tur kelimeler'),
    s.gecmis.map((tur, i) => h('div', { class: 'tb-tur', style: { '--takim': TAKIM_RENK[tur.takim] } },
      h('div', { class: 'tb-tur-baslik' },
        h('b', {}, `${i + 1}. tur · ${m.TAKIM_ADLARI[tur.takim]}`),
        h('small', {}, `${tur.anlatici === c.ben.id ? 'Sen' : c.kisi(tur.anlatici).ad} anlattı`),
        h('span', { class: 'esnek' }),
        tur.kazanc != null ? h('b', { class: 'tb-tur-puan' }, (tur.kazanc > 0 ? '+' : '') + tur.kazanc) : null),
      tur.kartlar.length
        ? tur.kartlar.map((x) => h('div', { class: 'tb-gecmis ' + x.sonuc },
          h('span', { class: 'esnek' }, KARTLAR[x.kart].kelime),
          h('b', {}, x.sonuc === 'dogru' ? '+1' : x.sonuc === 'tabu' ? 'Tabu' : 'Pas', x.kim ? h('small', {}, x.kim === c.ben.id ? ' (sen bastın)' : ` (${c.kisi(x.kim).ad} bastı)`) : null)))
        : h('p', { class: 'ipucu' }, 'Kart geçmedi.'))),
  );
}

function bitisEkrani(c, s) {
  const k = m.kazanan(s);
  const takimim = m.takimim(s, c.ben.id);
  const anahtar = 'tabu-' + s.gecmis.length;
  if (calinanSon !== anahtar) { calinanSon = anahtar; if (takimim >= 0) (k === takimim ? c.ses.kazandi() : c.ses.yanlis()); }
  const anlaticilar = Object.entries(s.anlatilan || {}).sort((a, b) => b[1] - a[1]);
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, k < 0 ? 'Berabere!' : `🏆 ${m.TAKIM_ADLARI[k]} takım kazandı!`),
    kazananlar(c, k < 0 ? s.takimlar.flat() : s.takimlar[k]),
    skorSeridi(s),
    anlaticilar.length ? h('div', { class: 'kutu' },
      h('h3', {}, 'En çok anlattıranlar'),
      anlaticilar.map(([id, n], i) => h('div', { class: 'cift' },
        h('span', {}, `${i + 1}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)), h('b', {}, `${n} kart`)))) : null,
    turDokumu(c, s),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ), { satirlar: '.tb-skor-takim' });
}
