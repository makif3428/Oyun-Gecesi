// "İsim Şehir" ekranları: ayar → yaz → kontrol → tur sonu → … → bitti.

import { h, avatar, dugme } from '../ui.js?v=4';
import { depo } from '../yardim.js';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './isimsehir.js?v=2';

const YEDEK_BEKLE_MS = 4000;   // yöneten telefon geçiremezse bu kadar sonra herkes dener
const TEKRAR_MS = 3000;
// Telefonlar aynı anda yazmasın diye ara kayıt ve teslim sırayla dağıtılır (teslim payı 4 sn)
const ARA_KAYIT_MS = 6000;     // süre bitmeden en erken bu kadar önce yazılanlar bir kez kaydedilir
const ARA_KAYIT_ARASI = 400;   // ms: bir sonraki telefon bu kadar sonra (8. telefon: 3,2 sn kala)
const TESLIM_ARASI = 250;      // ms: süre bitince teslimler arası (8. telefon: 1,75 sn sonra)
const KOPMA_BEKLE_MS = 5000;   // yeni kopan bu kadar beklenir
const IZLEME_BOSLUGU_MS = 3000;
const TASLAK_KAYDI = 'og_isimsehir';

let sonBaglam = null;
let sonDurum = null;
let sonEkran = null;
let tetik = { anahtar: '', zaman: 0 };
let teslimDeneme = { anahtar: '', zaman: 0 };
let araKayit = '';
let taslak = null;              // { anahtar, metin: { sutun: yazı } }
let calinanSon = '';
let gorunenSutun = '';
let uyarilanTur = '';
const duyulanItirazlar = new Set(); // kurucuya sesi bir kez çalınan itirazlar
let tekDeneme = 0;
const acikTurlar = new Set();   // bitişte açılan cevap tabloları

// Taslak oyuna ve tura bağlıdır: yeni tura sızmaz, sayfa yenilenirse geri gelir
const turAnahtari = (c, s) => `${c.ben.id}|${s.oyunId}|${s.tur}`;

function taslakAl(c, s) {
  const anahtar = turAnahtari(c, s);
  if (taslak?.anahtar !== anahtar) {
    let kayit = null;
    try { kayit = JSON.parse(depo.al(TASLAK_KAYDI)); } catch { /* bozuk kayıt: boş başla */ }
    taslak = kayit?.anahtar === anahtar ? kayit : { anahtar, metin: { ...(s.cevaplar?.[c.ben.id] || {}) } };
  }
  return taslak.metin;
}

function taslakYaz(c, s, sutun, deger) {
  taslakAl(c, s)[sutun] = deger;
  depo.koy(TASLAK_KAYDI, JSON.stringify(taslak));
}

const katilimciMi = (c, s) => s.katilimcilar.includes(c.ben.id);
const kurucuMu = (c) => c.kurucu === c.ben.id;
const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const sutunAdi = (k) => `${m.SUTUNLAR[k].simge} ${m.SUTUNLAR[k].ad}`;
const sira = (c, s) => Math.max(0, s.katilimcilar.indexOf(c.ben.id));

// ---------------------------------------------------------------- kopanlar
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

// Oyunda kalanlar: odadan çıkmamış, bağlı ya da kopalı TEK_BEKLE dolmamış katılımcılar.
// Bağlı listesi güvenilir değilse null.
function kalanlar(c, s, oyuncular = c.oyuncular) {
  if (!c.cevrimici.has(c.ben.id)) return null;
  return s.katilimcilar.filter((id) => oyuncular.some((o) => o.id === id)
    && (c.cevrimici.has(id) || !kopuslar.has(id) || Date.now() - kopuslar.get(id) < m.TEK_BEKLE));
}

// Geçişleri tek telefon yazar: kurucu (bağlı değilse ilk bağlı katılımcı)
function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : s.katilimcilar.find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

// ---------------------------------------------------------------- gönderme
const cevaplarim = (c, s) => {
  const t = taslakAl(c, s);
  return Object.fromEntries(s.ayar.sutunlar.map((k) => [k, t[k] || '']));
};

// Süre bitti (ya da kontrole geçildi) ve yazdıklarımız henüz ulaşmadıysa gönder, ulaşana kadar dene
function teslimiDene(c, s) {
  if (!katilimciMi(c, s) || s.teslim?.[c.ben.id]) return;
  if (!(s.faz === 'kontrol' || (s.faz === 'yaz' && suan() >= s.bitis + sira(c, s) * TESLIM_ARASI))) return;
  const anahtar = turAnahtari(c, s);
  if (teslimDeneme.anahtar === anahtar && Date.now() - teslimDeneme.zaman < TEKRAR_MS) return;
  teslimDeneme = { anahtar, zaman: Date.now() };
  const an = m.anOf(s);
  const cevaplar = cevaplarim(c, s);
  c.hamleSirali((s2) => m.teslimEt(s2, c.ben.id, cevaplar, an, beklenenler(c)));
}

function araKaydet(c, s) {
  if (s.faz !== 'yaz' || !katilimciMi(c, s) || s.teslim[c.ben.id]) return;
  const an = m.anOf(s);
  const cevaplar = cevaplarim(c, s);
  if (!Object.values(cevaplar).some((v) => v.trim())) return;
  c.hamleSirali((s2) => m.kaydet(s2, c.ben.id, cevaplar, an));
}

// Telefon kararır ya da başka uygulamaya geçilirse yazılanlar odaya kaydedilsin
document.addEventListener('visibilitychange', () => {
  if (document.hidden && sonBaglam && sonDurum && sonEkran?.isConnected) araKaydet(sonBaglam, sonDurum);
});

// ---------------------------------------------------------------- sayaç
const toplamSure = (s) => (s.faz === 'yaz' ? s.ayar.sure : s.faz === 'kontrol' ? m.KONTROL_SURESI : m.SONUC_SURESI) * 1000;

function sureCubugu(s) {
  const kalan = Math.max(0, s.bitis - suan());
  return h('div', { id: 'is-sure', class: 'tb-sure' + (kalan < 10000 ? ' az' : '') },
    h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: Math.min(100, (kalan / toplamSure(s)) * 100) + '%' } })),
    h('b', {}, Math.ceil(kalan / 1000)));
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !sonEkran?.isConnected || !['yaz', 'kontrol', 'sonuc'].includes(s.faz)) return; // lobi ya da oda dışı
  kopuslariIzle(c);
  const simdi = suan();
  const kalan = Math.max(0, s.bitis - simdi);
  const geri = document.getElementById('is-geri');
  if (geri) {
    if (simdi >= s.baslangic) c.yenidenCiz(); // geri sayım bitti, harfi aç
    else geri.textContent = Math.max(1, Math.ceil((s.baslangic - simdi) / 1000));
  }
  const el = document.getElementById('is-sure');
  if (el) {
    el.querySelector('i').style.width = Math.min(100, (kalan / toplamSure(s)) * 100) + '%';
    el.querySelector('b').textContent = Math.ceil(kalan / 1000);
    el.classList.toggle('az', kalan < 10000);
  }
  if (s.faz === 'sonuc') {
    const d = document.getElementById('is-devam');
    if (d) d.textContent = `${s.tur + 1 >= s.ayar.turSayisi ? 'Sonuçlar' : 'Sonraki harf'} ${Math.max(1, Math.ceil(kalan / 1000))} sn içinde…`;
  }
  if (s.faz === 'yaz') {
    if (kalan <= 0) document.querySelectorAll('.is-girdi').forEach((g) => { g.readOnly = true; });
    else if (kalan <= ARA_KAYIT_MS - sira(c, s) * ARA_KAYIT_ARASI && araKayit !== turAnahtari(c, s)) { araKayit = turAnahtari(c, s); araKaydet(c, s); }
  }
  teslimiDene(c, s);

  // Oyunda tek kişi kaldıysa bitir
  const kalanIdler = kalanlar(c, s);
  if (kalanIdler && kalanIdler.length < m.BILGI.enAz) {
    if (Date.now() - tekDeneme >= TEKRAR_MS) {
      tekDeneme = Date.now();
      const { oyunId } = s;
      c.hamleSirali((s2, d) => {
        const simdikiler = kalanlar(c, s2, d.oyuncular);
        return simdikiler ? m.tekKaldi(s2, oyunId, simdikiler) : false;
      });
    }
    return;
  }

  const beklenen = beklenenler(c);
  const ilgili = s.katilimcilar.filter((id) => beklenen.includes(id));
  const herkesTamam = s.faz === 'kontrol' ? m.kapanabilir(s, beklenen)
    : s.faz === 'yaz' && ilgili.length > 0 && ilgili.every((id) => s.teslim[id]);
  const sinir = s.faz === 'yaz' ? s.bitis + m.TESLIM_PAYI : s.bitis;
  if (!herkesTamam && simdi < sinir) return;
  // Yedek telefonlar: süre dolmadan "herkes tamam" olduysa da biraz sonra onlar dener
  const an = m.anOf(s);
  const anahtar = `${an.oyunId}|${an.tur}|${an.faz}|${an.sutunNo}|${s.ek ? 'ek' : ''}`;
  if (tetik.anahtar !== anahtar) tetik = { anahtar, zaman: 0, hazir: Date.now() };
  if (!yonetenMiyim(c, s) && Date.now() - tetik.hazir < YEDEK_BEKLE_MS) return;
  if (Date.now() - tetik.zaman < TEKRAR_MS) return;
  tetik.zaman = Date.now();
  c.hamleSirali((s2, d) => m.ilerle(s2, an, beklenenler(c, d.oyuncular)));
}, 200);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  kopuslariIzle(c);
  sonEkran = s.faz === 'ayar' ? ayarEkrani(c, s)
    : s.faz === 'yaz' ? yazEkrani(c, s)
      : s.faz === 'kontrol' ? kontrolEkrani(c, s)
        : s.faz === 'sonuc' ? sonucEkrani(c, s)
          : bitisEkrani(c, s);
  if (s.faz === 'kontrol') {
    teslimiDene(c, s);
    // Yeni sütuna geçince yukarıdan başla (uygulama kaydırmayı koruduğu için çizimden sonra)
    const anahtar = `${turAnahtari(c, s)}|${s.sutunNo}`;
    if (gorunenSutun !== anahtar) { gorunenSutun = anahtar; requestAnimationFrame(() => window.scrollTo(0, 0)); }
  }
  return sonEkran;
}

function cipler(liste, secili, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (secili(id) ? ' aktif' : ''), 'aria-pressed': String(secili(id)),
      disabled: kilitli && !secili(id), onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const kurucu = kurucuMu(c);
  const kilit = !kurucu;
  const ayarla = (deg) => c.hamle((s2) => m.ayarla(s2, deg, c.ben.id, c.kurucu));
  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Nasıl oynanır?'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'Bir harf gelir, herkes aynı anda kutuları doldurur.'),
        h('li', {}, 'Hepsini dolduran ', h('b', {}, '"Bitirdim"'), ' derse diğerlerine ', h('b', {}, '10 saniye'), ' kalır.'),
        h('li', {}, 'Cevaplar sütun sütun açılır. Uydurma bulduğuna ', h('b', {}, 'itiraz et'), '.'),
        h('li', {}, 'İtirazı ', h('b', {}, 'oda kurucusu'), ' karara bağlar: ', h('b', {}, 'Geçerli'), ' ya da ', h('b', {}, 'Geçersiz'), '. Karar gelmezse cevap geçerli sayılır.'),
        h('li', {}, 'Benzersiz ', h('b', {}, '10'), ', aynısını yazan varsa ', h('b', {}, '5'), ', sütunu tek dolduran ', h('b', {}, '20'), ', boş ya da geçersiz 0.'),
        h('li', {}, 'I ile İ aynı harf sayılır.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, `Sütunlar (${m.EN_AZ_SUTUN}–${m.EN_COK_SUTUN})`),
      cipler(Object.keys(m.SUTUNLAR).map((k) => [k, sutunAdi(k)]), (k) => s.ayar.sutunlar.includes(k),
        (k) => c.hamle((s2) => m.sutunDegistir(s2, k, c.ben.id, c.kurucu)), kilit),
      h('h3', {}, 'Kaç tur?'),
      cipler(m.TUR_SECENEKLER.map((n) => [n, `${n} tur`]), (n) => s.ayar.turSayisi === n, (v) => ayarla({ turSayisi: v }), kilit),
      h('h3', {}, 'Yazma süresi'),
      cipler(m.SURELER.map((n) => [n, `${n} sn`]), (n) => s.ayar.sure === n, (v) => ayarla({ sure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🔤', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular, c.ben.id, d.kurucu)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    oyunlaraDon(c),
  );
}

// ---------------------------------------------------------------- ortak parçalar
// Oyunu yalnız oda kurucusu değiştirir
const oyunlaraDon = (c) => (kurucuMu(c)
  ? dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis')
  : h('p', { class: 'ipucu ortali' }, 'Kurucu devam edince başka oyuna geçebilirsiniz.'));

function ust(s, sag) {
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Tur ${s.tur + 1}/${s.ayar.turSayisi}`), h('div', { class: 'esnek' }), h('span', {}, sag));
}

// Odadan çıkanlar sayıda ve listede görünmesin (oyun onları beklemiyor)
function bekleme(c, s, alan) {
  const idler = s.katilimcilar.filter((id) => c.oyuncular.some((o) => o.id === id));
  return h('div', { class: 'bekleme' }, idler.map((id) =>
    h('div', { class: 'bekleyen' + (alan[id] ? ' tamam' : '') + (c.cevrimici.has(id) ? '' : ' cikti') },
      avatar(c.kisi(id), { kucuk: true }), alan[id] ? '✓' : '…')));
}

// ---------------------------------------------------------------- yaz
function yazEkrani(c, s) {
  const simdi = suan();
  if (simdi < s.baslangic) {
    return h('div', { class: 'sayfa is-sayfa' }, ust(s, 'Hazır ol'),
      h('div', { class: 'bq-hazir' }, h('small', {}, 'Harf geliyor…'), h('b', { id: 'is-geri' }, Math.ceil((s.baslangic - simdi) / 1000))));
  }
  const anahtar = 'is-yaz-' + turAnahtari(c, s) + (s.bitiren || '');
  if (calinanSon !== anahtar && katilimciMi(c, s)) {
    calinanSon = anahtar;
    if (s.bitiren && s.bitiren !== c.ben.id) c.ses.bildirim(); else c.ses.tik();
  }
  const izleyici = !katilimciMi(c, s);
  const gonderdim = !!s.teslim[c.ben.id];
  const kilitli = gonderdim || simdi >= s.bitis;
  const degerler = izleyici ? {} : gonderdim ? s.cevaplar[c.ben.id] || {} : taslakAl(c, s);
  const sutunlar = s.ayar.sutunlar;

  const girdiler = sutunlar.map((k, i) => h('label', { class: 'is-satir', for: 'is-g-' + k },
    h('span', { class: 'is-etiket' }, sutunAdi(k)),
    h('input', {
      id: 'is-g-' + k, class: 'girdi is-girdi', type: 'text', value: degerler[k] || '', readonly: kilitli,
      maxlength: String(m.uzunluk(k)), autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false',
      enterkeyhint: i + 1 < sutunlar.length ? 'next' : 'done', placeholder: m.harfAdi(s.harf) + '…',
      oninput: (e) => taslakYaz(c, s, k, e.target.value),
      onkeydown: (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const sonraki = sutunlar[i + 1];
        if (sonraki) document.getElementById('is-g-' + sonraki)?.focus(); else e.target.blur();
      },
    })));

  const bitirdim = () => {
    const cevaplar = cevaplarim(c, s);
    const eksik = m.eksikSutun(s, cevaplar);
    if (eksik) {
      c.toast(`${m.SUTUNLAR[eksik].ad} kutusunu "${m.harfAdi(s.harf)}" ile doldurmadan bitiremezsin.`);
      document.getElementById('is-g-' + eksik)?.focus();
      return;
    }
    const an = m.anOf(s);
    c.ses.dogru();
    c.hamleSirali((s2) => m.bitir(s2, c.ben.id, cevaplar, an, beklenenler(c)));
  };

  return h('div', { class: 'sayfa is-sayfa' },
    ust(s, '✍️ Doldur'),
    h('div', { class: 'is-bas' }, h('div', { class: 'is-harf' + (m.harfAdi(s.harf).length > 1 ? ' cift' : '') }, m.harfAdi(s.harf)), h('div', { class: 'esnek' }, sureCubugu(s))),
    s.bitiren
      ? h('div', { class: 'is-bitiren' }, s.bitiren === c.ben.id ? 'İlk sen bitirdin! 🏁' : `🏁 ${c.kisi(s.bitiren).ad} bitirdi, acele et!`)
      : null,
    izleyici
      ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : h('div', { class: 'is-form' }, girdiler),
    izleyici ? null
      : gonderdim ? h('p', { class: 'ipucu ortali' }, 'Cevapların gitti, diğerleri bekleniyor…')
        : kilitli ? h('p', { class: 'ipucu ortali' }, 'Süre doldu, yazdıkların gönderiliyor…')
          : dugme('Bitirdim 🏁', bitirdim, 'birincil genis'),
    bekleme(c, s, s.teslim),
  );
}

// ---------------------------------------------------------------- kontrol
const adlar = (c, idler) => idler.map((id) => ad(c, id)).join(', ');
const sonucYazisi = (gecerli) => (gecerli ? '✓ Kurucu: geçerli' : '✕ Kurucu: geçersiz');

function kararDugmeleri(c, s, anahtar) {
  const an = m.anOf(s);
  const secili = Object.hasOwn(s.karar, anahtar) ? s.karar[anahtar] : null;
  return h('div', { class: 'is-karar' }, [[true, 'Geçerli'], [false, 'Geçersiz']].map(([deger, yazi]) => h('button', {
    type: 'button', id: `is-k-${deger ? 'e' : 'h'}-${anahtar}`, class: (deger ? 'gecerli' : 'gecersiz') + (secili === deger ? ' aktif' : ''),
    'aria-pressed': String(secili === deger),
    onclick: () => { c.ses.tik(); c.hamleSirali((s2, d) => m.kararVer(s2, c.ben.id, anahtar, deger, an, d.kurucu)); },
  }, yazi)));
}

function kontrolEkrani(c, s) {
  const sutun = s.ayar.sutunlar[s.sutunNo];
  const { gruplar, uymayan, bos } = m.sutunCevaplari(s, sutun);
  const katilimci = katilimciMi(c, s);
  const kurucu = kurucuMu(c);
  const mevcutlar = beklenenler(c);
  const an = m.anOf(s);
  const bekleyenler = m.bekleyenItirazlar(s);
  const itirazEdenler = (g) => (Object.hasOwn(s.itiraz, g.anahtar) ? s.itiraz[g.anahtar] : []);
  const baslik = (g) => `“${g.metin}” cevabına itiraz edildi`;
  const kimden = (g) => `İtiraz: ${adlar(c, itirazEdenler(g))} · Yazan: ${adlar(c, g.sahipler)}`;

  const kartlar = gruplar.map((g) => {
    const kararli = Object.hasOwn(s.karar, g.anahtar);
    const gecerli = s.karar[g.anahtar] === true;
    const bekliyor = bekleyenler.includes(g.anahtar);
    const ettim = itirazEdenler(g).includes(c.ben.id);
    return h('div', { class: 'is-kart' + (kararli ? (gecerli ? ' kabul' : ' dustu') : bekliyor ? ' itirazli' : '') },
      h('div', { class: 'is-kart-ust' },
        h('div', { class: 'esnek' },
          h('b', { class: 'is-metin' }, g.metin),
          h('div', { class: 'is-kimler' }, g.sahipler.map((id) => avatar(c.kisi(id), { kucuk: true })),
            h('small', {}, adlar(c, g.sahipler)))),
        !kararli && m.itirazEdebilir(s, c.ben.id, g, mevcutlar)
          ? h('button', {
            type: 'button', id: 'is-i-' + g.anahtar, class: 'is-itiraz' + (ettim ? ' aktif' : ''), 'aria-pressed': String(ettim),
            onclick: () => { c.ses.tik(); c.hamleSirali((s2, d) => m.itirazEt(s2, c.ben.id, g.anahtar, !ettim, an, beklenenler(c, d.oyuncular))); },
          }, ettim ? 'İtiraz ettin' : 'İtiraz')
          : null),
      bekliyor ? h('small', { class: 'is-durum' }, `✋ ${baslik(g)} (${adlar(c, itirazEdenler(g))}). ${kurucu ? 'Karar sende, aşağıda.' : 'Kurucu karar veriyor…'}`) : null,
      kararli ? h('small', { class: 'is-durum' }, sonucYazisi(gecerli)) : null,
      kararli && kurucu ? kararDugmeleri(c, s, g.anahtar) : null);
  });

  // Kurucunun karar kutusu: ekranın altında sabit durur
  const bekleyenGruplar = gruplar.filter((g) => bekleyenler.includes(g.anahtar));
  if (kurucu) {
    for (const g of bekleyenGruplar) {
      const kimlik = `${turAnahtari(c, s)}|${s.sutunNo}|${g.anahtar}`;
      if (!duyulanItirazlar.has(kimlik)) { duyulanItirazlar.add(kimlik); c.ses.bildirim(); }
    }
  }
  const kararKutusu = kurucu && bekleyenGruplar.length
    ? h('div', { class: 'is-hakem', role: 'alert' }, bekleyenGruplar.map((g) => h('div', {},
      h('b', {}, baslik(g)),
      h('small', {}, kimden(g)),
      kararDugmeleri(c, s, g.anahtar))))
    : null;

  const sifirlar = [
    ...uymayan.map((u) => h('div', { class: 'is-sifir' }, avatar(c.kisi(u.id), { kucuk: true }),
      h('span', { class: 'esnek' }, `${ad(c, u.id)}: `, h('s', {}, u.metin)), h('small', {}, `${NEDEN[m.kusur(u.metin, s.harf)]} · 0`))),
    bos.length ? h('div', { class: 'is-sifir' }, bos.map((id) => avatar(c.kisi(id), { kucuk: true })),
      h('span', { class: 'esnek' }, adlar(c, bos)), h('small', {}, 'boş · 0')) : null,
  ];

  return h('div', { class: 'sayfa is-sayfa' },
    ust(s, `Harf ${m.harfAdi(s.harf)} · sütun ${s.sutunNo + 1}/${s.ayar.sutunlar.length}`),
    h('h2', { class: 'is-sutun' }, sutunAdi(sutun)),
    sureCubugu(s),
    h('p', { id: 'is-ek', class: 'ipucu ortali sifir uyari', hidden: !s.ek }, 'Ek süre: karar gelmezse cevap geçerli sayılır.'),
    h('p', { class: 'ipucu ortali sifir' }, 'Uydurma bulduğuna itiraz et, kararı kurucu verir.'),
    h('div', { class: 'is-liste' }, kartlar),
    h('div', { class: 'is-liste' }, sifirlar),
    !katilimci ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : s.tamam[c.ben.id] ? h('p', { class: 'ipucu ortali' }, 'Diğerleri bekleniyor…')
        : dugme('Tamam ✓', () => { c.ses.tik(); c.hamleSirali((s2, d) => m.tamamDe(s2, c.ben.id, an, beklenenler(c, d.oyuncular))); }, 'birincil genis'),
    bekleme(c, s, s.tamam),
    kurucu && !bekleyenler.length
      ? dugme('Beklemeden geç ▶', () => c.hamle((s2, d) => (d.kurucu === c.ben.id ? m.ilerle(s2, an, beklenenler(c, d.oyuncular), suan(), true) : false)), 'hayalet genis')
      : null,
    kararKutusu,
  );
}

// ---------------------------------------------------------------- cevap tablosu
const NEDEN = { bos: 'boş', harf: 'harfe uymuyor', kisa: 'çok kısa', red: 'kurucu geçersiz dedi' };

// Telefonda yana taşmasın diye geniş tablo yerine: her sütun bir kutu, her oyuncu bir satır
function cevapTablosu(c, s, kayit) {
  return h('div', { class: 'is-tablo' }, s.ayar.sutunlar.map((k) => h('div', { class: 'kutu is-bolum' },
    h('h3', {}, sutunAdi(k)),
    s.katilimcilar.map((id) => {
      const x = kayit.tablo[k][id];
      return h('div', { class: 'is-hucre' + (id === c.ben.id ? ' ben' : '') },
        avatar(c.kisi(id), { kucuk: true }),
        h('span', { class: 'esnek' },
          h('small', { class: 'is-ad' }, ad(c, id)),
          x.m ? h(x.n ? 's' : 'span', {}, x.m) : h('span', { class: 'soluk' }, '—'),
          x.n && x.n !== 'bos' ? h('small', {}, ' ' + NEDEN[x.n]) : null),
        h('b', { class: x.p ? '' : 'sifir-puan' }, x.p));
    }))));
}

function puanListesi(c, s, ek, madalya) {
  return h('div', { class: 'puanlar' }, m.siralama(s).map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
    h('span', {}, (madalya && ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1]) || `${m.siraNo(s, id)}.`),
    avatar(c.kisi(id), { kucuk: true }),
    h('span', { class: 'esnek' }, ad(c, id)),
    ek?.[id] !== undefined ? h('small', { class: 'bq-artis' }, `+${ek[id]}`) : null,
    h('b', {}, s.puan[id]))));
}

// ---------------------------------------------------------------- tur sonu
function sonucEkrani(c, s) {
  const son = s.gecmis[s.gecmis.length - 1];
  const anahtar = 'is-sonuc-' + turAnahtari(c, s);
  if (calinanSon !== anahtar && katilimciMi(c, s)) {
    calinanSon = anahtar;
    son.kazanc[c.ben.id] ? c.ses.dogru() : c.ses.yanlis();
    // Süre sonunda yazdıkları ulaşamayan varsa sessiz kalmasın
    const yazdi = taslak?.anahtar === turAnahtari(c, s) && s.ayar.sutunlar.some((k) => m.temizle(taslak.metin[k], k) && !son.tablo[k][c.ben.id].m);
    if (yazdi && uyarilanTur !== anahtar) { uyarilanTur = anahtar; c.toast('Son yazdıkların bağlantı yüzünden bu tura yetişmedi.'); }
  }
  const an = m.anOf(s);
  return h('div', { class: 'sayfa is-sayfa giris-anim' },
    ust(s, `Harf ${m.harfAdi(son.harf)} · tur bitti`),
    puanListesi(c, s, son.kazanc),
    cevapTablosu(c, s, son),
    h('div', { class: 'is-alt' },
      h('p', { id: 'is-devam', class: 'ipucu ortali sifir' }, s.tur + 1 >= s.ayar.turSayisi ? 'Sonuçlar birazdan…' : 'Sonraki harf birazdan…'),
      kurucuMu(c)
        ? dugme(s.tur + 1 >= s.ayar.turSayisi ? 'Sonuçlara geç ▶' : 'Sonraki tur ▶', () => c.hamle((s2, d) => (d.kurucu === c.ben.id ? m.ilerle(s2, an, beklenenler(c, d.oyuncular), suan(), true) : false)), 'birincil genis')
        : null),
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const dizilis = m.siralama(s);
  const ilk = dizilis[0];
  const birinciler = dizilis.filter((id) => s.puan[id] === s.puan[ilk]);
  const anahtar = 'is-bitti-' + s.oyunId;
  if (!s.erken && calinanSon !== anahtar && katilimciMi(c, s)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  const sayfa = h('div', { class: 'sayfa is-sayfa giris-anim' },
    s.erken
      ? [h('div', { class: 'sonuc-baslik' }, '⏹️ Oyun yarıda bitti'),
        h('p', { class: 'ipucu ortali sifir' }, 'Oyunda tek kişi kaldı. Buraya kadarki puanlar aşağıda.')]
      : [h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${adlar(c, birinciler).replaceAll(', ', ' & ')}` : ilk === c.ben.id ? '🏆 Sen kazandın!' : `🏆 ${ad(c, ilk)} kazandı!`),
        kazananlar(c, birinciler)],
    puanListesi(c, s, null, !s.erken),
    s.gecmis.length ? h('h3', { class: 'bolum' }, 'Cevap tabloları') : null,
    s.gecmis.map((kayit, i) => {
      const no = `${s.oyunId}-${i}`;
      return h('details', { class: 'is-tur', open: acikTurlar.has(no), ontoggle: (e) => { e.target.open ? acikTurlar.add(no) : acikTurlar.delete(no); } },
        h('summary', {}, `Tur ${i + 1} · harf ${m.harfAdi(kayit.harf)}`),
        cevapTablosu(c, s, kayit));
    }),
    kurucuMu(c)
      ? [dugme('Tekrar oyna 🔄', () => c.hamle((s2, d) => (d.kurucu === c.ben.id ? m.ayaraDon(s2) : false)), 'birincil genis'), oyunlaraDon(c)]
      : h('p', { class: 'ipucu ortali' }, 'Kurucu devam edince yeni oyun başlar.'),
  );
  return s.erken ? sayfa : kutlama(anahtar, sayfa);
}
