// "2027 Kehanetleri" ekranları: ayar → yaz → tahmin (kart kart) → tur sonu açılışı → … → bitti.

import { h, avatar, dugme } from '../ui.js?v=4';
import { depo } from '../yardim.js';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './kehanet.js?v=2';
import { IPUCLARI } from './kehanet-ipuclari.js?v=2';

const YEDEK_BEKLE_MS = 4000;  // yöneten telefon geçiremezse bu kadar sonra herkes dener
const TEKRAR_MS = 3000;
const TESLIM_TEKRAR_MS = 1000; // süre bitince gönderilen yazı/tahmin ulaşmadıysa yeniden
const KOPMA_BEKLE_MS = 5000;  // yeni kopan bu kadar beklenir
const IZLEME_BOSLUGU_MS = 3000;
const ACILMA_MS = 800;        // tur sonunda yazarlar bu kadar sonra görünür
const IPUCU_ADEDI = 3;
const TASLAK_KAYDI = 'og_kehanet';

let sonBaglam = null;
let sonDurum = null;
let sonEkran = null;
let tetik = { anahtar: '', zaman: 0, hazir: 0 };
let teslimDeneme = { anahtar: '', zaman: 0 };
let calinanSon = '';
let gorunenKart = { anahtar: '', zaman: 0 };
let ayarSayisi = 0;
let taslak = null;            // { anahtar, metin, yer }: oyuna ve tura bağlı
const secim = { anahtar: '', aday: '' };

// Yarım yazı yeni tura sızmaz, sayfa yenilenirse geri gelir
const taslakAnahtari = (c, s) => `${c.ben.id}|${turAnahtari(s)}`;

function taslakAl(c, s) {
  const anahtar = taslakAnahtari(c, s);
  if (taslak?.anahtar !== anahtar) {
    let kayit = null;
    try { kayit = JSON.parse(depo.al(TASLAK_KAYDI)); } catch { /* bozuk kayıt: boş başla */ }
    taslak = kayit?.anahtar === anahtar ? kayit : { anahtar, metin: '', yer: 0 };
  }
  return taslak;
}

function taslakYaz(c, s, metin) {
  taslakAl(c, s).metin = metin;
  depo.koy(TASLAK_KAYDI, JSON.stringify(taslak));
}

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

// Başlarsa kaç kişi oynar: uzun süredir kopuk olan sayılmaz
function oynayacakSayisi(c) {
  return Math.max(m.BILGI.enAz, Math.min(m.BILGI.enCok, kimler(c).beklenen.length));
}

function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : (s.katilimcilar || []).find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

// ---------------------------------------------------------------- sayaç
function sureToplami(s) {
  return (s.faz === 'yaz' ? s.ayar.yazSure : s.ayar.tahminSure) * 1000;
}

// Süre bitti: yazılan ama gönderilmeyen kehanet ya da seçilip kilitlenmeyen tahmin kendiliğinden gider.
// Ağ hatasında geç payı dolana kadar yeniden denenir.
function teslimiDene(c, s) {
  const simdi = suan();
  if (simdi < s.bitis || simdi > s.bitis + m.GEC_PAYI || !s.gorevler[c.ben.id]) return;
  const anahtar = m.asama(s);
  let hamle = null;
  if (s.faz === 'yaz' && s.yazilar[c.ben.id] === undefined) {
    const { metin } = taslakAl(c, s);
    if (m.gecerliMi(metin)) hamle = (s2, d) => m.yaz(s2, c.ben.id, metin, anahtar, kimler(c, d.oyuncular));
  } else if (s.faz === 'tahmin' && s.oylar[c.ben.id] === undefined && secim.anahtar === anahtar && secim.aday) {
    const { aday } = secim;
    hamle = (s2, d) => m.oyVer(s2, c.ben.id, aday, anahtar, kimler(c, d.oyuncular));
  }
  if (!hamle) return;
  if (teslimDeneme.anahtar === anahtar && Date.now() - teslimDeneme.zaman < TESLIM_TEKRAR_MS) return;
  teslimDeneme = { anahtar, zaman: Date.now() };
  c.hamleSirali(hamle);
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !sonEkran?.isConnected) return; // lobi ya da odadan çıkış
  kopuslariIzle(c);
  if (s.faz === 'ayar') { // uzun süredir kopuk olan hesaptan düşünce ekran yenilensin
    if (oynayacakSayisi(c) !== ayarSayisi) c.yenidenCiz();
    return;
  }
  if (!['yaz', 'tahmin', 'acilis'].includes(s.faz)) return;
  const simdi = suan();
  const kalan = Math.max(0, s.bitis - simdi);
  if (s.faz === 'acilis') {
    const el = document.getElementById('kh-devam');
    if (el) el.textContent = devamYazisi(s);
  } else {
    const el = document.getElementById('kh-sure');
    if (el) {
      el.querySelector('i').style.width = Math.min(100, (kalan / sureToplami(s)) * 100) + '%';
      el.querySelector('b').textContent = Math.ceil(kalan / 1000);
      el.classList.toggle('az', kalan < 5000);
    }
    if (kalan <= 0) {
      const gec = document.getElementById('kh-gec');
      if (gec) gec.hidden = false;
      const girdi = document.getElementById('kh-girdi');
      if (girdi) girdi.readOnly = true;
      teslimiDene(c, s);
    }
  }
  const k = kimler(c);
  const herkesTamam = (s.faz === 'yaz' && m.yazmayanYok(s, k.beklenen))
    || (s.faz === 'tahmin' && m.oyuYok(s, k.beklenen));
  const sinir = s.faz === 'acilis' ? s.bitis : s.bitis + m.GEC_PAYI;
  if (!herkesTamam && simdi < sinir) return;
  // Yedek telefonlar: süre dolmadan "herkes tamam" olduysa da biraz sonra onlar dener
  const anahtar = m.asama(s);
  if (tetik.anahtar !== anahtar) tetik = { anahtar, zaman: 0, hazir: Date.now() };
  if (!yonetenMiyim(c, s) && Date.now() - tetik.hazir < YEDEK_BEKLE_MS) return;
  if (Date.now() - tetik.zaman < TEKRAR_MS) return;
  tetik.zaman = Date.now();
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

function devamYazisi(s) {
  const sn = Math.max(1, Math.ceil((s.bitis - suan()) / 1000));
  return `${s.tur + 1 < s.ayar.turSayisi ? 'Yeni tur' : 'Sonuçlar'} ${sn} sn içinde…`;
}

const oyunlaraDon = (c) => (kurucuMu(c) ? dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis') : null);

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

// Krem taş üstünde kehanet: hem tahmin hem tur sonu ekranında
function kehanetKarti(c, k) {
  return h('div', { class: 'kh-kart' },
    h('div', { class: 'kh-kime' }, avatar(c.kisi(k.hedef), { kucuk: true }),
      h('span', {}, k.hedef === c.ben.id ? 'Senin için kehanet' : `${c.kisi(k.hedef).ad} için kehanet`)),
    h('p', {}, h('b', {}, '2027’de'), m.gosterim(k.metin)));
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
  ayarSayisi = oynayacakSayisi(c);
  const kart = m.kartSayisi(ayarSayisi);
  const dakika = Math.ceil((s.ayar.turSayisi * (s.ayar.yazSure + kart * s.ayar.tahminSure + m.acilisSuresi(kart))) / 60);
  const kure = m.kureAdedi(ayarSayisi);
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad),
      h('div', { class: 'kh-isiklar', 'aria-hidden': 'true' })),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Sana gizlice biri düşer, onun için bir ', h('b', {}, '2027 kehaneti'), ' yazarsın.'),
        h('li', {}, 'Kehanetler tek tek gelir, herkes ', h('b', {}, 'kimin yazdığını'), ' tahmin eder. Yazan da bir isme dokunur ki belli olmasın.'),
        h('li', {}, 'Yazarlar ve puanlar ', h('b', {}, 'tur sonunda hep birlikte'), ' açılır.'),
        h('li', {}, 'Yazarı bilene ', h('b', {}, `+${m.DOGRU_PUANI}`), '. Yazana, bulamayan (ya da oy vermeyen) her kişi için ', h('b', {}, `+${m.KANDIRMA_PUANI}`), '; kimse bulamazsa ', h('b', {}, `+${m.GIZEM_PUANI}`), ' daha.'),
        kure ? h('li', {}, ayarSayisi === 4
          ? ['4 kişide araya ', h('b', {}, 'Kristal Küre'), '’nin ', h('b', {}, `${kure} kehaneti`), ' karışır. “Küre” de bir şık!']
          : ['3 kişide ', h('b', {}, 'Kristal Küre'), ' de herkese birer kehanet yazar. “Küre” de bir şık!']) : null,
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kaç tur?'),
      cipler(m.TUR_SECENEKLER.map((n) => [n, `${n} tur`]), s.ayar.turSayisi, (v) => ayarla({ turSayisi: v }), kilit),
      h('p', { class: 'ipucu' }, `${ayarSayisi} kişiyle en çok ${dakika} dakika.`),
      h('h3', {}, 'Yazma süresi'),
      cipler(m.YAZ_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.yazSure, (v) => ayarla({ yazSure: v }), kilit),
      h('h3', {}, 'Tahmin süresi'),
      cipler(m.TAHMIN_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.tahminSure, (v) => ayarla({ tahminSure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🔮', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular, c.ben.id, d.kurucu, kimler(c, d.oyuncular).beklenen)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    oyunlaraDon(c),
  );
}

// ---------------------------------------------------------------- yaz
function gonder(c, s) {
  const { metin } = taslakAl(c, s);
  if (!m.gecerliMi(metin)) { c.toast('Önce bir kehanet yaz 🙂'); return; }
  const anahtar = m.asama(s);
  c.ses.tik();
  c.hamleSirali((s2, d) => m.yaz(s2, c.ben.id, metin, anahtar, kimler(c, d.oyuncular)));
}

function ipucuSec(c, s, metin) {
  if (suan() >= s.bitis) return;
  const su = taslakAl(c, s).metin.trim();
  if (su && !IPUCLARI.includes(su)) { c.toast('Yazdığın silinmesin: önce kutuyu boşalt 🙂'); return; }
  taslakYaz(c, s, metin);
  c.ses.tik();
  c.yenidenCiz();
}

const gecYazisi = (s, yazi) => h('p', { id: 'kh-gec', class: 'ipucu ortali sifir', hidden: suan() < s.bitis }, yazi);

function yazEkrani(c, s) {
  const hedef = s.gorevler[c.ben.id];
  const benimki = s.yazilar[c.ben.id];
  const yazarlar = m.yazarlar(s);
  const t = hedef ? taslakAl(c, s) : null;
  const havuz = hedef ? m.onerilenler(s, c.ben.id) : [];
  const oneriler = havuz.length
    ? Array.from({ length: Math.min(IPUCU_ADEDI, havuz.length) }, (_, i) => havuz[(t.yer + i) % havuz.length]) : [];
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, '✍️ Kehanetini yaz'),
    sureCubugu(s),
    s.uyari ? h('div', { class: 'kh-uyari' }, s.uyari) : null,
    !hedef ? h('p', { class: 'ipucu ortali' }, s.katilimcilar.includes(c.ben.id)
      ? 'Bu tur başlarken odada yoktun, bu turu izliyorsun.' : 'Bu oyuna sonradan geldin, izliyorsun.')
      : h('div', { class: 'kh-hedef' }, avatar(c.kisi(hedef)),
        h('small', {}, 'Gizli görevin'),
        h('b', {}, `${c.kisi(hedef).ad} için kehanet yaz`)),
    !hedef ? null
      : benimki !== undefined
        ? h('div', { class: 'pl-verdim' }, h('small', {}, 'Kehanetin'), h('b', {}, `2027’de… ${m.gosterim(benimki)}`), h('small', {}, 'Kimse görmeden küreye girdi. Diğerlerini bekleyelim…'))
        : h('form', { class: 'pl-form', onsubmit: (e) => { e.preventDefault(); gonder(c, s); } },
          h('label', { class: 'kh-on', for: 'kh-girdi' }, '2027’de…'),
          h('textarea', {
            id: 'kh-girdi', class: 'pl-girdi kh-girdi', rows: '3', maxlength: String(m.EN_COK_UZUNLUK),
            placeholder: '…ne yapacak?', value: t.metin, readonly: suan() >= s.bitis,
            oninput: (e) => taslakYaz(c, s, e.target.value),
            onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); gonder(c, s); } },
          }),
          gecYazisi(s, 'Süre doldu, yazdığın gönderiliyor…'),
          h('button', { type: 'submit', class: 'dugme birincil genis' }, 'Küreye gönder 🔮'),
          h('p', { class: 'ipucu' }, 'Aklına gelmiyorsa birine dokun, istediğin gibi değiştir:'),
          h('div', { class: 'kh-oneriler' }, oneriler.map((o) =>
            h('button', { type: 'button', class: 'kh-oneri', onclick: () => ipucuSec(c, s, o) }, o))),
          dugme('Başka öneriler ↻', () => {
            t.yer += IPUCU_ADEDI;
            depo.koy(TASLAK_KAYDI, JSON.stringify(t));
            c.yenidenCiz();
          }, 'hayalet genis')),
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
  if (gorunenKart.anahtar !== anahtar) { // yeni karta yukarıdan başla (uygulama kaydırmayı koruduğu için çizimden sonra)
    gorunenKart = { anahtar, zaman: Date.now() };
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }
  const oynuyor = !!s.gorevler[c.ben.id];
  const oyum = s.oylar[c.ben.id];
  const kartOgesi = kehanetKarti(c, k);
  kartOgesi.classList.add('kh-yeni');
  kartOgesi.style.animationDelay = gorunenKart.zaman - Date.now() + 'ms'; // yeniden çizimde baştan oynamasın
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, `🕵️ Kehanet ${s.sira + 1}/${s.deste.length}`),
    sureCubugu(s),
    kartOgesi,
    h('h3', { class: 'kh-soru' }, 'Bunu kim yazdı?'),
    h('div', { class: 'secenekler' }, m.secenekler(s, c.ben.id).map((id) => {
      const secili = (oyum !== undefined ? oyum : secim.aday) === id;
      const kilitli = !oynuyor || oyum !== undefined;
      return h('button', {
        type: 'button', class: 'secenek' + (secili ? ' secili' : ''), disabled: kilitli,
        onclick: kilitli ? null : () => { secim.aday = id; c.ses.tik(); c.yenidenCiz(); },
      }, avatar(kisi(c, id), { kucuk: true }), h('span', { class: 'esnek' }, kisi(c, id).ad));
    })),
    !oynuyor ? h('p', { class: 'ipucu ortali' }, s.katilimcilar.includes(c.ben.id)
      ? 'Bu turun kehanetleri yazılırken yoktun, bu turu izliyorsun.' : 'Bu oyuna sonradan geldin, izliyorsun.')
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
    oynuyor && oyum === undefined ? gecYazisi(s, 'Süre doldu, seçtiğin gönderiliyor…') : null,
    oynuyor ? h('p', { class: 'ipucu ortali' }, 'Kendin yazdıysan da birine dokun, belli etme 🤫') : null,
    bekleme(c, m.yazarlar(s), s.oylar),
    h('p', { class: 'ipucu ortali' }, 'Yazarlar tur sonunda açılacak.'),
  );
}

// ---------------------------------------------------------------- tur sonu açılışı
function acilisEkrani(c, s) {
  const kartlar = m.turKartlari(s);
  const anahtar = m.asama(s);
  const gecen = suan() - (s.bitis - m.acilisSuresi(s.deste.length) * 1000);
  const katilimci = s.katilimcilar.includes(c.ben.id);
  if (calinanSon !== anahtar && katilimci) { // ses yazarlar göründüğü anda
    calinanSon = anahtar;
    const oyVerdiklerim = kartlar.filter((g) => g.oylar[c.ben.id] !== undefined);
    const tuttu = oyVerdiklerim.some((g) => g.oylar[c.ben.id] === g.yazan);
    setTimeout(() => (!oyVerdiklerim.length ? c.ses.bildirim() : tuttu ? c.ses.dogru() : c.ses.yanlis()),
      Math.max(0, ACILMA_MS - gecen));
  }
  const gecikme = () => ({ animationDelay: ACILMA_MS - gecen + 'ms' });
  const kisaKisi = (id) => h('span', { class: 'kh-kisi' }, avatar(kisi(c, id), { kucuk: true }), h('span', {}, ad(c, id)));

  const acilim = (g, i) => {
    const bilenler = g.tahminciler.filter((id) => g.oylar[id] === g.yazan);
    const tutarim = g.tutar[c.ben.id];
    const say = (deger) => Object.values(g.tutar).filter((v) => v === deger).length;
    const oy = (deger, yazi) => h('button', {
      type: 'button', class: 'cip' + (tutarim === deger ? ' aktif' : ''), disabled: !katilimci,
      onclick: () => { c.ses.tik(); c.hamleSirali((s2) => m.tutarOyu(s2, c.ben.id, i, deger, anahtar)); },
    }, `${yazi} ${say(deger) || ''}`);
    return h('section', { class: 'kh-acilim' },
      kehanetKarti(c, g),
      h('div', { class: 'kh-sonuc kh-sonra', style: gecikme() },
        h('div', { class: 'kh-yazan' },
          h('small', {}, 'Yazan'),
          avatar(kisi(c, g.yazan)),
          h('b', {}, g.yazan === c.ben.id ? 'Sensin!' : kisi(c, g.yazan).ad),
          g.kazanc[g.yazan] ? h('span', { class: 'kh-arti' }, `+${g.kazanc[g.yazan]}`) : null),
        h('p', { class: 'kh-bilen' }, !g.tahminciler.length ? 'Kimse tahmin etmedi.'
          : !bilenler.length ? 'Kimse bulamadı!' : `Bilen: ${bilenler.map((id) => ad(c, id)).join(', ')}`),
        g.tahminciler.length ? h('ul', { class: 'kh-sanilar' }, g.tahminciler.map((id) => {
          const sandi = g.oylar[id];
          const dogru = sandi === g.yazan;
          return h('li', { class: dogru ? 'dogru' : '' },
            kisaKisi(id),
            h('span', { class: 'soluk', 'aria-hidden': 'true' }, '→'),
            sandi === undefined ? h('span', { class: 'kh-kisi soluk' }, 'oy vermedi') : kisaKisi(sandi),
            h('b', {}, dogru ? `✓ +${g.kazanc[id]}` : '✗'));
        })) : null,
        h('div', { class: 'kh-tutar' },
          h('span', {}, 'Tutar mı?'),
          h('div', { class: 'cipler' }, oy(true, '👍 Tutar'), oy(false, '👎 Tutmaz')))));
  };

  const turPuani = (id) => kartlar.reduce((t, g) => t + (g.kazanc[id] || 0), 0);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s, '🔮 Tur sonu'),
    h('h2', { class: 'kh-soru' }, 'Kim yazmış?'),
    kartlar.map(acilim),
    h('div', { class: 'puanlar kh-sonra', style: gecikme() }, m.siralama(s).map((id) =>
      h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
        avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek kh-ad' }, ad(c, id)),
        h('small', { class: 'soluk' }, `+${turPuani(id)}`), h('b', {}, s.puan[id])))),
    h('p', { id: 'kh-devam', class: 'ipucu ortali' }, devamYazisi(s)),
    kurucuMu(c)
      ? dugme('Devam ▶', () => c.hamle((s2, d) => m.sonraki(s2, anahtar, kimler(c, d.oyuncular))), 'birincil genis')
      : h('p', { class: 'ipucu ortali sifir' }, 'Kurucu devam edince herkes geçer.'),
  );
}

// ---------------------------------------------------------------- bitiş
function defterMetni(c, s) {
  const isim = (id) => kisi(c, id).ad;
  const bolumler = m.kisiKehanetleri(s).filter((x) => x.kehanetler.length).map(({ id, kehanetler }) =>
    [`${isim(id)}:`, ...kehanetler.map((k) => `• 2027’de… ${m.gosterim(k.metin)} (${isim(k.yazan)})`)].join('\n'));
  return ['✨ 2027 Kehanetleri ✨', ...bolumler].join('\n\n');
}

// Telefonda paylaşım menüsü, yoksa panoya kopyala
function defteriPaylas(c, s) {
  const text = defterMetni(c, s);
  const kopyala = () => (navigator.clipboard?.writeText(text) || Promise.reject())
    .then(() => c.toast('Kehanet defteri kopyalandı.'), () => c.toast('Kopyalanamadı, ekran görüntüsü al 🙂'));
  if (navigator.share) navigator.share({ text }).catch((e) => { if (e.name !== 'AbortError') kopyala(); });
  else kopyala();
}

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
        h('p', {}, `2027’de… ${m.gosterim(k.metin)}`),
        h('small', {}, `— ${k.yazan === m.KURE ? '🔮 Kristal Küre' : isim(k.yazan)}`,
          tutar || tutmaz ? ` · 👍 ${tutar} 👎 ${tutmaz}` : ''));
    })) : h('p', { class: 'kh-bos' }, 'Küre sustu: 2027 sürpriz olacak.')));
  const oynandi = s.gecmis.length > 0;
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, !oynandi ? 'Oyun bitti'
      : birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map(isim).join(' & ')}` : `🏆 En iyi kâhin: ${isim(sira[0])}`),
    s.sebep ? h('div', { class: 'kh-uyari' }, s.sebep) : null,
    s.uyari ? h('div', { class: 'kh-uyari' }, s.uyari) : null,
    oynandi ? kazananlar(c, birinciler) : null,
    h('div', { class: 'puanlar' }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1] || `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek kh-ad' }, isim(id)),
      h('small', { class: 'soluk' }, `${s.dogru[id]} doğru`),
      h('b', {}, s.puan[id])))),
    h('div', { class: 'kh-defter' },
      h('h2', {}, '✨ 2027 Kehanetleri ✨'),
      h('div', { class: 'kh-isiklar', 'aria-hidden': 'true' }),
      oynandi ? kehanetler : h('p', { class: 'kh-bos' }, 'Bu oyunda hiç kehanet açılmadı.')),
    oynandi ? dugme(navigator.share ? 'Kehanet defterini paylaş ↗' : 'Kehanet defterini kopyala', () => defteriPaylas(c, s), 'genis') : null,
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir ya da oyunlara döndürür.'),
    oyunlaraDon(c),
  ));
}
