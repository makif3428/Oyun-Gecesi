// "2027 Kehanetleri" ekranları: ayar → yaz → tahmin → açılış → … → bitti.

import { h, avatar, dugme } from '../ui.js?v=4';
import { karistir } from '../yardim.js';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './kehanet.js?v=1';
import { IPUCLARI } from './kehanet-ipuclari.js?v=1';

const YEDEK_BEKLE_MS = 4000;  // yöneten telefon geçiremezse bu kadar sonra herkes dener
const TEKRAR_MS = 6000;
const KOPMA_BEKLE_MS = 5000;  // yeni kopan bu kadar beklenir
const IZLEME_BOSLUGU_MS = 3000;
const OTO_GONDER_MS = 1500;   // süre biterken yazılmış taslak kendiliğinden gider
const IPUCU_ADEDI = 3;

let sonBaglam = null;
let sonDurum = null;
let sonEkran = null;
let tetik = { anahtar: '', zaman: 0 };
let calinanSon = '';
const taslak = { tur: '', metin: '', ipuclari: [], yer: 0, otoGitti: false }; // oyun ve tura bağlı
const secim = { anahtar: '', aday: '' };

// ---------------------------------------------------------------- bağlantı takibi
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

function kimler(c, oyuncular = c.oyuncular) {
  const odada = oyuncular.map((o) => o.id);
  const beklenen = c.cevrimici.has(c.ben.id) ? odada.filter((id) => c.cevrimici.has(id) || yeniKoptu(id)) : odada;
  return { odada, beklenen };
}

function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : (s.katilimcilar || []).find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

// ---------------------------------------------------------------- sayaç
function sureToplami(s) {
  return (s.faz === 'yaz' ? s.ayar.yazSure : s.ayar.tahminSure) * 1000;
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !sonEkran?.isConnected || !['yaz', 'tahmin', 'acilis'].includes(s.faz)) return; // lobi ya da odadan çıkış
  kopuslariIzle(c);
  const simdi = suan();
  const kalan = Math.max(0, s.bitis - simdi);
  if (s.faz === 'acilis') {
    const el = document.getElementById('kh-devam');
    if (el) el.textContent = `${sonrakiAdi(s)} ${Math.max(1, Math.ceil(kalan / 1000))} sn içinde…`;
  } else {
    const el = document.getElementById('kh-sure');
    if (el) {
      el.querySelector('i').style.width = Math.min(100, (kalan / sureToplami(s)) * 100) + '%';
      el.querySelector('b').textContent = Math.ceil(kalan / 1000);
      el.classList.toggle('az', kalan < 5000);
    }
  }
  if (s.faz === 'yaz' && kalan > 0 && kalan < OTO_GONDER_MS && !taslak.otoGitti && taslak.tur === turAnahtari(s)
    && s.gorevler[c.ben.id] && s.yazilar[c.ben.id] === undefined && m.temizle(taslak.metin)) {
    taslak.otoGitti = true;
    gonder(c, s);
  }
  const k = kimler(c);
  const hazir = kalan <= 0
    || (s.faz === 'yaz' && m.yazmayanYok(s, k.beklenen))
    || (s.faz === 'tahmin' && m.oyuYok(s, k.beklenen));
  if (!hazir) return;
  if (!yonetenMiyim(c, s) && simdi - s.bitis < YEDEK_BEKLE_MS) return;
  const anahtar = m.asama(s);
  if (tetik.anahtar === anahtar && Date.now() - tetik.zaman < TEKRAR_MS) return;
  tetik = { anahtar, zaman: Date.now() };
  c.hamleSirali((s2, d) => m.ilerle(s2, anahtar, kimler(c, d.oyuncular)));
}, 200);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  kopuslariIzle(c);
  sonEkran = s.faz === 'ayar' ? ayarEkrani(c, s)
    : s.faz === 'yaz' ? yazEkrani(c, s)
      : s.faz === 'tahmin' ? tahminEkrani(c, s)
        : s.faz === 'acilis' ? acilisEkrani(c, s)
          : bitisEkrani(c, s);
  return sonEkran;
}

// ---------------------------------------------------------------- ortak parçalar
const KURE_KISI = { ad: 'Kristal Küre', renk: '#9fc8ff', emoji: '🔮' };
const kisi = (c, id) => (id === m.KURE ? KURE_KISI : c.kisi(id));
const ad = (c, id) => (id === c.ben.id ? 'Sen' : kisi(c, id).ad);
const kurucuMu = (c) => c.kurucu === c.ben.id;
const odadakiler = (c, ids) => ids.filter((id) => c.oyuncular.some((o) => o.id === id));
const turAnahtari = (s) => `${s.no}-${s.tur}`;

function sonrakiAdi(s) {
  if (s.sira + 1 < s.deste.length) return 'Sıradaki kehanet';
  return s.tur + 1 < s.ayar.turSayisi ? 'Yeni tur' : 'Sonuçlar';
}

function ust(s, sag) {
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Tur ${s.tur + 1}/${s.ayar.turSayisi}`), h('div', { class: 'esnek' }), h('span', {}, sag));
}

function sureCubugu(s) {
  const kalan = Math.max(0, s.bitis - suan());
  return h('div', { id: 'kh-sure', class: 'tb-sure' + (kalan < 5000 ? ' az' : '') },
    h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: Math.min(100, (kalan / sureToplami(s)) * 100) + '%' } })),
    h('b', {}, Math.ceil(kalan / 1000)));
}

function bekleme(c, ids, alan) {
  return h('div', { class: 'bekleme' }, odadakiler(c, ids).map((id) =>
    h('div', { class: 'bekleyen' + (alan[id] !== undefined ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), alan[id] !== undefined ? '✓' : '…')));
}

// Krem taş üstünde kehanet: hem tahmin hem açılış ekranında
function kehanetKarti(c, k) {
  return h('div', { class: 'kh-kart' },
    h('div', { class: 'kh-kime' }, avatar(c.kisi(k.hedef), { kucuk: true }),
      h('span', {}, k.hedef === c.ben.id ? 'Senin için kehanet' : `${c.kisi(k.hedef).ad} için kehanet`)),
    h('p', {}, h('b', {}, '2027’de '), k.metin));
}

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const kilit = !kurucu;
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg, c.ben.id, c.kurucu));
  const kisiSayisi = Math.max(m.BILGI.enAz, Math.min(m.BILGI.enCok, c.oyuncular.length));
  const kartSayisi = kisiSayisi <= m.KURE_SINIRI ? kisiSayisi * 2 : kisiSayisi;
  const dakika = Math.round((s.ayar.turSayisi * (60 + kartSayisi * 30)) / 60);
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad),
      h('div', { class: 'kh-isiklar', 'aria-hidden': 'true' })),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Sana gizlice biri düşer, onun için bir ', h('b', {}, '2027 kehaneti'), ' yazarsın.'),
        h('li', {}, 'Kehanetler tek tek açılır, herkes ', h('b', {}, 'kimin yazdığını'), ' tahmin eder. Yazan da bir isme dokunur ki belli olmasın.'),
        h('li', {}, 'Yazarı bilene ', h('b', {}, `+${m.DOGRU_PUANI}`), '. Yazana, bulamayan her kişi için ', h('b', {}, `+${m.KANDIRMA_PUANI}`), '; kimse bulamazsa ', h('b', {}, `+${m.GIZEM_PUANI}`), ' daha.'),
        kisiSayisi <= m.KURE_SINIRI ? h('li', {}, 'Üç kişi olunca ', h('b', {}, 'Kristal Küre'), ' de kehanet yazar. Araya karışanı yakalayın!') : null,
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kaç tur?'),
      cipler(m.TUR_SECENEKLER.map((n) => [n, `${n} tur`]), s.ayar.turSayisi, (v) => ayarla({ turSayisi: v }), kilit),
      h('p', { class: 'ipucu' }, `${kisiSayisi} kişiyle yaklaşık ${dakika} dakika.`),
      h('h3', {}, 'Yazma süresi'),
      cipler(m.YAZ_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.yazSure, (v) => ayarla({ yazSure: v }), kilit),
      h('h3', {}, 'Tahmin süresi'),
      cipler(m.TAHMIN_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.tahminSure, (v) => ayarla({ tahminSure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🔮', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular, c.ben.id, d.kurucu, kimler(c, d.oyuncular).beklenen)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- yaz
function gonder(c, s) {
  const metin = m.temizle(taslak.metin);
  if (!metin) { c.toast('Önce bir kehanet yaz 🙂'); return; }
  const anahtar = m.asama(s);
  c.ses.tik();
  c.hamleSirali((s2, d) => m.yaz(s2, c.ben.id, metin, anahtar, kimler(c, d.oyuncular)));
}

function ipucuSec(c, metin) {
  const su = taslak.metin.trim();
  if (su && !IPUCLARI.includes(su)) { c.toast('Yazdığın silinmesin: önce kutuyu boşalt 🙂'); return; }
  taslak.metin = metin;
  c.ses.tik();
  c.yenidenCiz();
}

function yazEkrani(c, s) {
  if (taslak.tur !== turAnahtari(s)) {
    Object.assign(taslak, { tur: turAnahtari(s), metin: '', ipuclari: karistir(IPUCLARI), yer: 0, otoGitti: false });
  }
  const hedef = s.gorevler[c.ben.id];
  const benimki = s.yazilar[c.ben.id];
  const yazarlar = Object.keys(s.gorevler);
  const oneriler = Array.from({ length: IPUCU_ADEDI }, (_, i) => taslak.ipuclari[(taslak.yer + i) % taslak.ipuclari.length]);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, '✍️ Kehanetini yaz'),
    sureCubugu(s),
    !hedef ? h('p', { class: 'ipucu ortali' }, 'Bu turu izliyorsun.')
      : h('div', { class: 'kh-hedef' }, avatar(c.kisi(hedef)),
        h('small', {}, 'Gizli görevin'),
        h('b', {}, `${c.kisi(hedef).ad} için kehanet yaz`)),
    !hedef ? null
      : benimki !== undefined
        ? h('div', { class: 'pl-verdim' }, h('small', {}, 'Kehanetin'), h('b', {}, `2027’de ${benimki}`), h('small', {}, 'Kimse görmeden küreye girdi. Diğerlerini bekleyelim…'))
        : h('form', { class: 'pl-form', onsubmit: (e) => { e.preventDefault(); gonder(c, s); } },
          h('label', { class: 'kh-on', for: 'kh-girdi' }, '2027’de…'),
          h('textarea', {
            id: 'kh-girdi', class: 'pl-girdi kh-girdi', rows: '3', maxlength: String(m.EN_COK_UZUNLUK),
            placeholder: '…ne yapacak?', value: taslak.metin,
            oninput: (e) => { taslak.metin = e.target.value; },
            onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); gonder(c, s); } },
          }),
          h('button', { type: 'submit', class: 'dugme birincil genis' }, 'Küreye gönder 🔮'),
          h('p', { class: 'ipucu' }, 'Aklına gelmiyorsa birine dokun, istediğin gibi değiştir:'),
          h('div', { class: 'kh-oneriler' }, oneriler.map((o) =>
            h('button', { type: 'button', class: 'kh-oneri', onclick: () => ipucuSec(c, o) }, o))),
          dugme('Başka öneriler ↻', () => { taslak.yer += IPUCU_ADEDI; c.yenidenCiz(); }, 'hayalet genis')),
    bekleme(c, yazarlar, s.yazilar),
    h('p', { class: 'ipucu ortali' }, `${odadakiler(c, yazarlar).filter((id) => s.yazilar[id] !== undefined).length}/${odadakiler(c, yazarlar).length} kişi yazdı`),
  );
}

// ---------------------------------------------------------------- tahmin
// Yazanın ekranı da herkesinkiyle birebir aynıdır: burada yazara özel hiçbir şey çizilmez.
function tahminEkrani(c, s) {
  const k = m.kart(s);
  const anahtar = m.asama(s);
  if (secim.anahtar !== anahtar) { secim.anahtar = anahtar; secim.aday = ''; }
  const katilimci = s.katilimcilar.includes(c.ben.id);
  const oyum = s.oylar[c.ben.id];
  const verenler = odadakiler(c, s.katilimcilar);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, `🕵️ Kehanet ${s.sira + 1}/${s.deste.length}`),
    sureCubugu(s),
    kehanetKarti(c, k),
    h('h3', { class: 'kh-soru' }, 'Bunu kim yazdı?'),
    h('div', { class: 'secenekler' }, m.secenekler(s, c.ben.id).map((id) => {
      const secili = (oyum !== undefined ? oyum : secim.aday) === id;
      const kilitli = !katilimci || oyum !== undefined;
      return h('button', {
        type: 'button', class: 'secenek' + (secili ? ' secili' : ''), disabled: kilitli,
        onclick: kilitli ? null : () => { secim.aday = id; c.ses.tik(); c.yenidenCiz(); },
      }, avatar(kisi(c, id), { kucuk: true }), h('span', { class: 'esnek' }, kisi(c, id).ad));
    })),
    !katilimci ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : oyum !== undefined ? h('p', { class: 'ipucu ortali' }, 'Tahminin kilitlendi.')
        : h('button', {
          type: 'button', class: 'dugme birincil genis', disabled: !secim.aday,
          onclick: () => {
            const aday = secim.aday;
            if (!aday) return;
            c.ses.bildirim();
            c.hamleSirali((s2, d) => m.oyVer(s2, c.ben.id, aday, anahtar, kimler(c, d.oyuncular)));
          },
        }, secim.aday ? 'Tahminimi kilitle' : 'Bir isim seç'),
    h('p', { class: 'ipucu ortali' }, 'Kendin yazdıysan da birine dokun, belli etme 🤫'),
    bekleme(c, verenler, s.oylar),
  );
}

// ---------------------------------------------------------------- açılış
function acilisEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const anahtar = m.asama(s);
  const gecen = suan() - (s.bitis - m.ACILIS_SURESI * 1000);
  const katilimci = s.katilimcilar.includes(c.ben.id);
  if (calinanSon !== anahtar && katilimci) {
    calinanSon = anahtar;
    if (son.yazan === c.ben.id || son.oylar[c.ben.id] === undefined) c.ses.bildirim();
    else if (son.oylar[c.ben.id] === son.yazan) c.ses.dogru();
    else c.ses.yanlis();
  }
  const tahminciler = Object.keys(son.oylar);
  const bilenler = tahminciler.filter((id) => son.oylar[id] === son.yazan);
  const yanilanlar = tahminciler.filter((id) => son.oylar[id] !== son.yazan);
  const gecikme = (ms) => ({ animationDelay: ms - gecen + 'ms' });
  const tutarim = son.tutar[c.ben.id];
  const say = (deger) => Object.values(son.tutar).filter((v) => v === deger).length;
  const oy = (deger, yazi) => h('button', {
    type: 'button', class: 'cip' + (tutarim === deger ? ' aktif' : ''), disabled: !katilimci,
    onclick: () => { c.ses.tik(); c.hamleSirali((s2) => m.tutarOyu(s2, c.ben.id, deger, anahtar)); },
  }, `${yazi} ${say(deger) || ''}`);
  const satir = (baslik, ids) => (ids.length ? h('div', { class: 'kh-satir' },
    h('small', { class: 'soluk' }, baslik),
    ids.map((id) => h('span', { class: 'kh-kisi' }, avatar(c.kisi(id), { kucuk: true }), ad(c, id),
      son.kazanc[id] ? h('b', {}, `+${son.kazanc[id]}`) : null))) : null);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, `🔮 Kehanet ${s.sira + 1}/${s.deste.length}`),
    kehanetKarti(c, son),
    h('div', { class: 'kh-yazan kh-sonra', style: gecikme(600) },
      h('small', {}, 'Yazan'),
      avatar(kisi(c, son.yazan)),
      h('b', {}, son.yazan === c.ben.id ? 'Sensin!' : kisi(c, son.yazan).ad),
      son.kazanc[son.yazan] ? h('span', { class: 'kh-arti' }, `+${son.kazanc[son.yazan]}`) : null),
    h('div', { class: 'kutu kh-sonra', style: gecikme(1100) },
      satir('Bilenler', bilenler),
      satir('Bilemeyenler', yanilanlar),
      !tahminciler.length ? h('p', { class: 'ipucu ortali sifir' }, 'Kimse tahmin etmedi.')
        : !bilenler.length ? h('p', { class: 'ipucu ortali sifir' }, 'Kimse bulamadı!') : null),
    h('div', { class: 'kh-tutar kh-sonra', style: gecikme(1100) },
      h('span', {}, 'Tutar mı?'),
      h('div', { class: 'cipler' }, oy(true, '👍 Tutar'), oy(false, '👎 Tutmaz'))),
    h('p', { id: 'kh-devam', class: 'ipucu ortali' }, `${sonrakiAdi(s)} birazdan…`),
    kurucuMu(c) ? dugme('Devam ▶', () => c.hamle((s2, d) => m.sonraki(s2, anahtar, kimler(c, d.oyuncular))), 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const birinciler = sira.filter((id) => s.puan[id] === s.puan[sira[0]]);
  const anahtar = 'kh-bitti-' + s.no;
  if (calinanSon !== anahtar && s.katilimcilar.includes(c.ben.id)) {
    calinanSon = anahtar;
    birinciler.includes(c.ben.id) ? c.ses.kazandi() : c.ses.bildirim();
  }
  // Ekran görüntüsü herkesin telefonunda aynı olsun diye burada "Sen" yerine adlar yazar
  const isim = (id) => kisi(c, id).ad;
  const kehanetler = m.kisiKehanetleri(s).map(({ id, kehanetler: liste }) => h('section', { class: 'kh-ozet' },
    h('h3', {}, avatar(c.kisi(id), { kucuk: true }), h('span', {}, isim(id))),
    liste.length ? h('ul', {}, liste.map((k) => {
      const tutar = Object.values(k.tutar).filter(Boolean).length;
      const tutmaz = Object.values(k.tutar).length - tutar;
      return h('li', {},
        h('p', {}, `2027’de ${k.metin}`),
        h('small', {}, `— ${k.yazan === m.KURE ? '🔮 Kristal Küre' : isim(k.yazan)}`,
          tutar || tutmaz ? ` · 👍 ${tutar} 👎 ${tutmaz}` : ''));
    })) : h('p', { class: 'kh-bos' }, 'Küre sustu: 2027 sürpriz olacak.')));
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map(isim).join(' & ')}` : `🏆 En iyi kâhin: ${isim(sira[0])}`),
    kazananlar(c, birinciler),
    h('div', { class: 'puanlar' }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1] || `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, isim(id)),
      h('small', { class: 'soluk' }, `${s.dogru[id]} doğru`),
      h('b', {}, s.puan[id])))),
    h('div', { class: 'kh-defter' },
      h('h2', {}, '✨ 2027 Kehanetleri ✨'),
      h('div', { class: 'kh-isiklar', 'aria-hidden': 'true' }),
      s.gecmis.length ? kehanetler : h('p', { class: 'kh-bos' }, 'Bu oyunda hiç kehanet açılmadı.')),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
