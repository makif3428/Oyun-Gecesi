// "101 Okey" ekranları.

import { h, avatar, dugme, onayla } from '../ui.js?v=3';
import { ikon } from '../ikon.js?v=1';
import { depo } from '../yardim.js';
import * as m from './okey101.js?v=3';
import * as bot from './okey101-bot.js?v=3';

const SLOT = 28; // ıstaka: 2 sıra × 14
const RENK_SINIF = ['k', 's', 'm', 'y'];

let sonBaglam = null;
let sonDurum = null;
let secili = new Set();
let dizilim = { anahtar: '', slot: {} }; // taş → ıstaka yeri
let hazirlik = { tur: null, gruplar: [] }; // açış hazırlığı
let skorAcik = false;
let sonSira = null;
let calinanSon = '';
let botBekleme = { hamleNo: -1, zaman: 0, gonderildi: 0 };

// ---------------------------------------------------------------- arka plan işleri
// Botları ve süresi dolan oyuncuları, masadaki ilk çevrimiçi oyuncunun telefonu oynatır.
setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s) return;
  const sure = document.getElementById('okey-sure');
  if (sure) {
    const kalan = Number(sure.dataset.bitis) - Date.now();
    sure.textContent = Math.max(0, Math.ceil(kalan / 1000)) + ' sn';
    sure.classList.toggle('az', kalan < 10000);
  }
  if (!s.koltuklar) return;
  const yurutucu = s.koltuklar.findIndex((k) => k && !k.bot && c.cevrimici.has(k.id));
  if (yurutucu < 0 || s.koltuklar[yurutucu].id !== c.ben.id) return;

  if (s.faz === 'ayar') {
    const idler = c.oyuncular.map((o) => o.id);
    if (s.koltuklar.some((k) => k && !idler.includes(k.id))) c.hamleSirali((s2) => m.koltuklariTemizle(s2, idler));
    return;
  }
  if (s.faz !== 'oyun') return;
  const k = s.sira;
  const kisi = s.koltuklar[k];
  const simdi = Date.now();
  const botSirasi = kisi.bot;
  const sureDoldu = s.bitis && simdi > s.bitis + 1200;
  if (!botSirasi && !sureDoldu) return;
  if (botBekleme.hamleNo !== s.hamleNo) { botBekleme = { hamleNo: s.hamleNo, zaman: simdi, gonderildi: 0 }; return; }
  if (botSirasi && simdi - botBekleme.zaman < 1300) return;
  if (botBekleme.gonderildi && simdi - botBekleme.gonderildi < 5000) return; // gönderildi, cevap bekleniyor
  botBekleme.gonderildi = simdi;
  const beklenen = s.hamleNo;
  c.hamleSirali((s2) => {
    if (s2.faz !== 'oyun' || s2.hamleNo !== beklenen || s2.sira !== k) return false;
    bot.botOyna(s2, k);
  });
}, 400);

// ---------------------------------------------------------------- giriş
export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  if (s.faz === 'ayar') return ayarEkrani(c, s);
  const ben = m.koltukBul(s, c.ben.id);
  if (s.faz === 'oyun') {
    if (s.sira !== sonSira) {
      if (s.sira === ben && sonSira !== null) c.ses.bildirim();
      sonSira = s.sira;
    }
    return oyunEkrani(c, s, ben);
  }
  return sonucEkrani(c, s, ben);
}

const adi = (s, k, ben) => (k === ben ? 'Sen' : s.koltuklar[k]?.ad || '?');
const takim = (k) => (k % 2 === 0 ? 'A' : 'B');

function cipler(liste, aktif, sec) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', { type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), onclick: () => sec(id) }, yazi)));
}

// ---------------------------------------------------------------- taş çizimi
function tas(t, okey, { kucuk = false, secili: sec = false, soluk = false, onclick, ek = '' } = {}) {
  const sinif = ['ok-tas'];
  if (kucuk) sinif.push('kucuk');
  if (sec) sinif.push('secili');
  if (soluk) sinif.push('soluk');
  if (ek) sinif.push(ek);
  let icerik;
  if (t == null) {
    sinif.push('arka');
    icerik = '';
  } else if (m.SAHTE(t)) {
    sinif.push('sahte');
    icerik = h('b', {}, '★');
  } else {
    const y = m.tasYuzu(t);
    sinif.push(RENK_SINIF[y.r]);
    if (okey && y.r === okey.r && y.n === okey.n) sinif.push('okey');
    icerik = h('b', {}, y.n);
  }
  return h(onclick ? 'button' : 'span', { class: sinif.join(' '), type: onclick ? 'button' : null, onclick }, icerik, h('i'));
}

function grupCiz(g, s, ben, { onclick, islenir } = {}) {
  const sahip = s.koltuklar[g.sahip];
  return h(onclick ? 'button' : 'div', {
    class: 'ok-grup' + (islenir ? ' islenir' : '') + (g.tur === 'cift' ? ' cift' : ''),
    type: onclick ? 'button' : null,
    style: { '--sahip': sahip?.renk || '#888' },
    onclick,
    title: adi(s, g.sahip, ben),
  }, g.d.map((x) => tas(x.t, s.okey, { kucuk: true })));
}

// ---------------------------------------------------------------- ayar
function ayarEkrani(c, s) {
  const esli = s.ayar.mod === 'esli';
  const oturan = new Set(s.koltuklar.filter(Boolean).map((k) => k.id));
  const ayakta = c.oyuncular.filter((o) => !oturan.has(o.id));
  const benOturdum = oturan.has(c.ben.id);
  const kisi = c.oyuncular.find((o) => o.id === c.ben.id) || { id: c.ben.id, ad: c.ben.ad, renk: '#888' };

  const koltuk = (i) => {
    const k = s.koltuklar[i];
    return h('button', {
      type: 'button', class: 'ok-koltuk' + (k ? ' dolu' : '') + (k?.id === c.ben.id ? ' ben' : ''),
      onclick: () => { c.ses.tik(); c.hamle((s2) => m.otur(s2, kisi, i)); },
    },
    h('small', {}, esli ? `Takım ${takim(i)}` : `${i + 1}. koltuk`),
    k ? avatar(c.kisi(k.id), { kucuk: true }) : h('span', { class: 'ok-bos' }, '🤖'),
    h('b', {}, k ? (k.id === c.ben.id ? 'Sen' : k.ad) : 'Bot oturur'),
    k?.id === c.ben.id ? h('small', {}, 'kalkmak için dokun') : (!k ? h('small', {}, 'oturmak için dokun') : null),
    );
  };

  return h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'oyun-baslik' }, h('div', { class: 'buyuk-simge' }, ikon(m.BILGI.id)), h('h1', {}, m.BILGI.ad)),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kısaca kurallar'),
      h('ol', { class: 'kurallar' },
        h('li', {}, 'En az ', h('b', {}, s.ayar.katlamali ? '101 (katlamalı)' : '101'), ' sayıyla per açarsın ya da ', h('b', {}, '5 çiftle'), ' çiftten açarsın.'),
        h('li', {}, 'Açtıktan sonraki turlarda perlere taş işlersin. Elini ilk bitiren ', h('b', {}, '−101 (siler)'), ' yazar.'),
        h('li', {}, 'Açamayana 202, açana elinde kalanlar yazılır. Okeyle, çiftten bitirince ×2, elden bitirince ×4.'),
        h('li', {}, 'Okey atmak, işlenebilir taş atmak ve okeyini çaldırmak 101 ceza. 150+ açan ve 7 çift açan siler yazar.'),
        h('li', {}, 'Oyun sonunda ', h('b', {}, 'en düşük puan'), ' kazanır.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Mod'),
      cipler([['tekli', '👤 Tekli'], ['esli', '👥 Eşli (karşılıklı takım)']], s.ayar.mod, (v) => c.hamle((s2) => m.ayarla(s2, { mod: v }))),
      h('h3', {}, 'Kaç el?'),
      cipler(m.EL_SECENEK.map((n) => [n, `${n} el`]), s.ayar.el, (v) => c.hamle((s2) => m.ayarla(s2, { el: v }))),
      h('h3', {}, 'Açma barajı'),
      cipler([[false, 'Sabit 101'], [true, 'Katlamalı']], s.ayar.katlamali, (v) => c.hamle((s2) => m.ayarla(s2, { katlamali: v }))),
      s.ayar.katlamali ? h('p', { class: 'ipucu' }, 'Biri açınca sonraki, açılan en yüksek sayıdan fazlasıyla açmak zorunda (çiftte bir fazla çift).') : null,
      h('h3', {}, 'Hamle süresi'),
      cipler(m.SURE_SECENEK.map((n) => [n, n ? `${n} sn` : 'Süresiz']), s.ayar.sure, (v) => c.hamle((s2) => m.ayarla(s2, { sure: v }))),
      s.ayar.sure ? h('p', { class: 'ipucu' }, 'Süre dolunca taş otomatik çekilip atılır.') : null,
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Masa'),
      h('div', { class: 'ok-masa-duzen' }, koltuk(2), h('div', { class: 'ok-yan' }, koltuk(3), h('div', { class: 'ok-masa-orta' }, '🀄'), koltuk(1)), koltuk(0)),
      esli ? h('p', { class: 'ipucu ortali' }, 'Karşılıklı oturanlar takım arkadaşı.') : null,
      ayakta.length ? h('p', { class: 'ipucu' }, 'Henüz oturmayanlar: ', ayakta.map((o) => o.ad).join(', '), '. Oturmayanlar izler.') : null,
    ),
    benOturdum
      ? dugme('Başla', () => c.hamle((s2) => m.basla(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali uyari' }, 'Oynamak için bir koltuğa dokun.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- ıstaka dizilimi
function dizilimGuncelle(s, el) {
  const anahtar = `${s.elNo}-${s.gosterge}-${s.baslayan}`;
  if (dizilim.anahtar !== anahtar) {
    let kayit = null;
    try { kayit = JSON.parse(depo.al('og101_dizilim', 'null')); } catch { /* yok say */ }
    dizilim = kayit && kayit.anahtar === anahtar ? kayit : { anahtar, slot: {} };
    if (!Object.keys(dizilim.slot).length) otomatikDiz(s, el, 'seri');
    secili = new Set();
    hazirlik = { tur: null, gruplar: [] };
  }
  // Elden çıkanları sil
  for (const t of Object.keys(dizilim.slot)) if (!el.includes(Number(t))) delete dizilim.slot[t];
  for (const t of [...secili]) if (!el.includes(t)) secili.delete(t);
  hazirlik.gruplar = hazirlik.gruplar.filter((g) => g.every((t) => el.includes(t)));
  if (!hazirlik.gruplar.length) hazirlik.tur = null;
  // Yeni gelenleri yerleştir: son dolu yerin sağına
  const dolu = new Set(Object.values(dizilim.slot));
  for (const t of el) {
    if (dizilim.slot[t] !== undefined) continue;
    const son = dolu.size ? Math.max(...dolu) : -1;
    let yer = -1;
    for (let i = son + 1; i < SLOT; i++) if (!dolu.has(i)) { yer = i; break; }
    if (yer < 0) for (let i = SLOT - 1; i >= 0; i--) if (!dolu.has(i)) { yer = i; break; }
    dizilim.slot[t] = yer;
    dolu.add(yer);
  }
  kaydet();
}

function kaydet() {
  depo.koy('og101_dizilim', JSON.stringify(dizilim));
}

function otomatikDiz(s, el, tur) {
  const okey = s.okey;
  const sirala = (a, b) => {
    const x = m.deger(a, okey);
    const y = m.deger(b, okey);
    return (x.joker - y.joker) || x.r - y.r || x.n - y.n;
  };
  let gruplar = [];
  if (tur === 'seri') {
    const r = bot.enIyiPerler(el, okey, { limit: 40000 });
    gruplar = r ? r.gruplar.map((g) => (m.perCoz(g, okey)?.d || []).map((x) => x.t)) : [];
  } else {
    gruplar = bot.enIyiCiftler(el, okey) || [];
  }
  const kullanilan = new Set(gruplar.flat());
  const kalan = el.filter((t) => !kullanilan.has(t)).sort(sirala);
  const slot = {};
  let i = 0;
  const yerlestir = (liste) => {
    // Grup satır sonuna sığmıyorsa alt satıra geç
    const satirSonu = i < 14 ? 14 : SLOT;
    if (i + liste.length > satirSonu && liste.length <= 14 && satirSonu === 14) i = 14;
    for (const t of liste) { if (i < SLOT) slot[t] = i++; }
    i++; // boşluk
  };
  for (const g of gruplar) yerlestir(g);
  // Kalanları renk renk diz
  let renk = null;
  for (const t of kalan) {
    const v = m.deger(t, okey);
    const r = v.joker ? 9 : v.r;
    if (renk !== null && r !== renk && i < SLOT - 1) i++;
    renk = r;
    if (i >= SLOT) i = 0;
    while (Object.values(slot).includes(i)) i = (i + 1) % SLOT;
    slot[t] = i++;
  }
  // Taşma olursa boş yerlere dağıt
  const dolu = new Set();
  for (const t of el) {
    let y = slot[t];
    if (y === undefined || y >= SLOT || dolu.has(y)) {
      y = [...Array(SLOT).keys()].find((n) => !dolu.has(n) && !Object.values(slot).includes(n));
      if (y === undefined) y = [...Array(SLOT).keys()].find((n) => !dolu.has(n));
    }
    slot[t] = y;
    dolu.add(y);
  }
  dizilim.slot = slot;
  kaydet();
}

// ---------------------------------------------------------------- oyun
function oyunEkrani(c, s, ben) {
  const izleyici = ben < 0;
  const bakis = izleyici ? 0 : ben;
  const el = izleyici ? [] : s.eller[ben];
  if (!izleyici) dizilimGuncelle(s, el);
  const benimSiram = !izleyici && s.sira === ben;
  const toplam = m.toplamlar(s);

  return h('div', { class: 'sayfa ok-sayfa' },
    bilgiSeridi(c, s),
    rakipler(c, s, bakis, ben, toplam),
    ortaAlan(c, s, ben, benimSiram),
    masaAlani(c, s, ben),
    olayGunlugu(s),
    izleyici ? h('div', { class: 'kutu ortali' }, h('p', {}, 'Bu elde izliyorsun.')) : [
      benimSiram ? siraPaneli(c, s, ben) : h('div', { class: 'ok-durum' }, `${adi(s, s.sira, ben)} oynuyor…`, sureEtiketi(s)),
      istaka(c, s, ben, el),
      istakaDugmeleri(c, s, ben, el, benimSiram),
    ],
    skorAlani(c, s, ben, toplam),
    benOyuncuMuyum(s, c) ? yerineBotDugmesi(c, s) : null,
  );
}

function benOyuncuMuyum(s, c) {
  return s.koltuklar.some((k) => k && k.id === c.ben.id);
}

// Masadan biri yoksa yerine bot oynatma / geri dönünce yerini alma
function yerineBotDugmesi(c, s) {
  const benimBotum = s.koltuklar.findIndex((k) => k && k.id === c.ben.id && k.bot);
  if (benimBotum >= 0) {
    return dugme('🙋 Yerime ben oynayayım', () => c.hamle((s2) => m.botaDevret(s2, benimBotum, false)), 'birincil genis');
  }
  const yok = s.koltuklar.map((k, i) => [k, i]).filter(([k]) => k && !k.bot && !k.id.startsWith('bot') && !c.cevrimici.has(k.id));
  if (!yok.length) return null;
  return h('div', { class: 'kutu ortali' },
    h('p', { class: 'ipucu' }, yok.map(([k]) => k.ad).join(', '), ' bağlı değil.'),
    yok.map(([k, i]) => dugme(`🤖 ${k.ad} yerine bot oynasın`, () => c.hamle((s2) => m.botaDevret(s2, i, true)), 'genis')),
  );
}

function sureEtiketi(s) {
  if (!s.bitis) return null;
  return h('span', { id: 'okey-sure', class: 'ok-sure', 'data-bitis': s.bitis }, Math.max(0, Math.ceil((s.bitis - Date.now()) / 1000)) + ' sn');
}

function bilgiSeridi(c, s) {
  const barajYazi = s.ayar.katlamali ? `Açma: ${m.barajPer(s)} / ${m.barajCift(s)} çift` : 'Açma: 101 / 5 çift';
  return h('div', { class: 'ok-bilgi' },
    h('span', {}, `El ${s.elNo}/${s.ayar.el}`),
    h('span', { class: 'ok-gosterge' }, 'Gösterge', tas(s.gosterge, null, { kucuk: true })),
    h('span', { class: 'ok-gosterge' }, 'Okey', okeyTasi(s.okey)),
    h('span', {}, barajYazi),
  );
}

function okeyTasi(okey) {
  return h('span', { class: `ok-tas kucuk ${RENK_SINIF[okey.r]} okey` }, h('b', {}, okey.n), h('i'));
}

function rakipler(c, s, bakis, ben, toplam) {
  const kart = (k, yon) => {
    const kisi = s.koltuklar[k];
    const a = s.acilis[k];
    const sira = s.sira === k;
    return h('div', { class: 'ok-rakip' + (sira ? ' sira' : ''), style: { '--renk': kisi.renk } },
      h('div', { class: 'ok-rakip-ust' },
        kisi.id.startsWith('bot') ? h('span', { class: 'avatar kucuk ok-bot' }, '🤖') : avatar(c.kisi(kisi.id), { kucuk: true, cevrimici: c.cevrimici.has(kisi.id) }),
        h('b', {}, kisi.ad, kisi.bot && !kisi.id.startsWith('bot') ? ' 🤖' : ''),
      ),
      h('small', {}, `${yon}${s.ayar.mod === 'esli' ? ' · ' + takim(k) : ''} · ${s.eller[k].length} taş`),
      h('small', { class: a ? 'ok-acti' : '' }, a ? (a.tur === 'per' ? `✓ ${a.toplam} açtı` : `✓ ${a.toplam} çift`) : 'Açmadı'),
      h('small', {}, `Puan: ${toplam[k]}`),
      sira ? sureEtiketi(s) : null,
    );
  };
  return h('div', { class: 'ok-rakipler' },
    kart((bakis + 3) % 4, 'Sol'),
    kart((bakis + 2) % 4, 'Karşı'),
    kart((bakis + 1) % 4, 'Sağ'),
  );
}

function ortaAlan(c, s, ben, benimSiram) {
  const bakis = ben < 0 ? 0 : ben;
  const solYig = s.atilan[m.solu(bakis)];
  const solTas = solYig[solYig.length - 1];
  const benimYig = s.atilan[bakis];
  const benimTas = benimYig[benimYig.length - 1];
  const alabilirim = benimSiram && !s.cekti;
  return h('div', { class: 'ok-orta' },
    h('div', { class: 'ok-yigin' },
      h('small', {}, 'Solun attığı'),
      solTas !== undefined
        ? tas(solTas, s.okey, {
          ek: alabilirim ? 'alinabilir' : '',
          onclick: alabilirim ? () => yandanAlOnay(c, s, ben, solTas) : null,
        })
        : h('span', { class: 'ok-tas bos' }),
    ),
    h('button', {
      type: 'button', class: 'ok-deste' + (alabilirim ? ' alinabilir' : ''),
      onclick: alabilirim ? () => { c.ses.tik(); c.hamle((s2) => m.cek(s2, ben)); } : null,
      disabled: !alabilirim,
    }, h('b', {}, s.deste.length), h('small', {}, alabilirim ? 'Çek' : 'Deste')),
    h('div', { class: 'ok-yigin' },
      h('small', {}, 'Senin attığın'),
      benimTas !== undefined ? tas(benimTas, s.okey) : h('span', { class: 'ok-tas bos' }),
    ),
  );
}

async function yandanAlOnay(c, s, ben, t) {
  const a = s.acilis[ben];
  const mesaj = a
    ? 'Yandan alırsan bu taşı bu tur işlemen ya da indirmen gerekir. Kullanamazsan 101 ceza. Alalım mı?'
    : 'Yandan alırsan bu tur bu taşla açman gerekir. Açamazsan 101 ceza. Alalım mı?';
  if (!(await onayla(mesaj, { evet: 'Al' }))) return;
  c.ses.tik();
  c.hamle((s2) => m.yandanAl(s2, ben));
  secili = new Set([t]);
}

function masaAlani(c, s, ben) {
  if (!s.masa.length) return h('div', { class: 'ok-masa bos' }, 'Masada henüz açılan yok.');
  const tek = secili.size === 1 ? [...secili][0] : null;
  const a = ben >= 0 ? s.acilis[ben] : null;
  const isleyebilirim = ben >= 0 && s.sira === ben && s.cekti && a && a.turNo !== s.turNo && tek != null;
  // Per açan iki taş seçtiyse çiftten açanların çiftleri parlar: dokununca çift işlenir
  const ciftSec = secili.size === 2 ? [...secili] : null;
  const ciftIsleyebilirim = ben >= 0 && s.sira === ben && s.cekti && a && a.tur === 'per' && a.turNo !== s.turNo
    && ciftSec && m.ciftMi(ciftSec[0], ciftSec[1], s.okey);
  const sahipler = [0, 1, 2, 3].filter((k) => s.masa.some((g) => g.sahip === k));
  return h('div', { class: 'ok-masa' },
    sahipler.map((k) => h('div', { class: 'ok-masa-satir' },
      h('small', { style: { color: s.koltuklar[k].renk } }, adi(s, k, ben)),
      h('div', { class: 'ok-gruplar' }, s.masa.filter((g) => g.sahip === k).map((g) => {
        if (ciftIsleyebilirim && g.tur === 'cift' && s.acilis[k]?.tur === 'cift') {
          return grupCiz(g, s, ben, {
            islenir: true,
            onclick: () => {
              c.ses.tik();
              c.hamle((s2) => m.ciftIsle(s2, ben, ciftSec, k));
              secili = new Set();
            },
          });
        }
        const islenir = isleyebilirim && m.isleSonuc(g, tek, s.okey);
        return grupCiz(g, s, ben, {
          islenir,
          onclick: islenir ? () => {
            c.ses.tik();
            c.hamle((s2) => m.isle(s2, ben, tek, g.id));
            secili = new Set();
          } : null,
        });
      })),
    )),
  );
}

function olayGunlugu(s) {
  const son = s.olaylar.slice(-3);
  if (!son.length) return null;
  const anahtar = son.map((o) => o.no).join(',');
  return h('div', { class: 'ok-olaylar', 'data-a': anahtar },
    son.map((o) => h('div', { class: 'ok-olay ' + o.tip }, o.m)));
}

// ---------------------------------------------------------------- sıra paneli
function siraPaneli(c, s, ben) {
  const a = s.acilis[ben];
  if (!s.cekti) {
    return h('div', { class: 'ok-panel sira' }, h('b', {}, 'Sıra sende! '), 'Desteden çek ya da soldakinin taşını al.', sureEtiketi(s));
  }
  const parcalar = [];
  if (s.yanTasi != null) {
    parcalar.push(h('div', { class: 'ok-uyari' },
      h('span', {}, 'Yandan aldığın ', tas(s.yanTasi, s.okey, { kucuk: true }), a ? ' taşını işle ya da indir.' : ' taşıyla açmalısın.'),
      h('button', {
        type: 'button', class: 'bag',
        onclick: async () => {
          if (await onayla('Taşı geri bırakıp 101 ceza yazılsın mı? Sonra desteden çekeceksin.', { evet: 'Geri bırak' })) {
            c.hamle((s2) => m.yanGeriVer(s2, ben));
          }
        },
      }, 'Kullanamıyorum (101 ceza)'),
    ));
  }
  if (!a) parcalar.push(acisPaneli(c, s, ben));
  else if (a.turNo === s.turNo) parcalar.push(h('p', { class: 'ipucu' }, 'Açtın! Bu tur artık sadece taş atabilirsin.'));
  else parcalar.push(h('p', { class: 'ipucu' }, a.tur === 'per'
    ? 'Taş seçip masadaki parlayan gruba dokunarak işle, ya da seçtiğin taşlarla yeni per indir. Çiftten açan varsa iki taş seçip onun çiftlerine dokunarak çift işleyebilirsin.'
    : 'Taş seçip masadaki parlayan gruba dokunarak işle, ya da seçtiğin iki taşla çift indir.'));
  parcalar.push(h('p', { class: 'ipucu' }, s.eller[ben].length === 1 ? 'Son taşını at ve bitir!' : 'Turu bitirmek için bir taş seçip at.'));
  return h('div', { class: 'ok-panel sira' }, h('div', { class: 'satir ortala-sol' }, h('b', { class: 'esnek' }, 'Sıra sende'), sureEtiketi(s)), parcalar);
}

function hazirlikToplam(s) {
  if (hazirlik.tur === 'cift') return hazirlik.gruplar.length;
  return hazirlik.gruplar.reduce((t, g) => t + (m.perCoz(g, s.okey)?.toplam || 0), 0);
}

function acisPaneli(c, s, ben) {
  const bp = m.barajPer(s);
  const bc = m.barajCift(s);
  const toplam = hazirlikToplam(s);
  const hedef = hazirlik.tur === 'cift' ? bc : bp;
  const yeter = hazirlik.tur && toplam >= hedef;
  return h('div', { class: 'ok-acis' },
    h('div', { class: 'satir ortala-sol' },
      h('b', { class: 'esnek' }, 'Açış'),
      hazirlik.tur
        ? h('span', { class: 'ok-acis-toplam' + (yeter ? ' tamam' : '') }, hazirlik.tur === 'cift' ? `${toplam}/${bc} çift` : `${toplam}/${bp}`)
        : h('small', { class: 'soluk' }, `${bp} sayı ya da ${bc} çift`),
    ),
    hazirlik.gruplar.length
      ? h('div', { class: 'ok-gruplar' }, hazirlik.gruplar.map((g, i) => h('button', {
        type: 'button', class: 'ok-grup' + (hazirlik.tur === 'cift' ? ' cift' : ''), title: 'Geri almak için dokun',
        onclick: () => { hazirlik.gruplar.splice(i, 1); if (!hazirlik.gruplar.length) hazirlik.tur = null; c.yenidenCiz(); },
      }, (hazirlik.tur === 'per' ? m.perCoz(g, s.okey).d.map((x) => x.t) : g).map((t) => tas(t, s.okey, { kucuk: true })))))
      : h('p', { class: 'ipucu' }, 'Taşları seçip "Per ekle" ya da "Çift ekle" de. Ya da "Öner"e bas.'),
    h('div', { class: 'ok-dugmeler' },
      dugme('💡 Öner', () => oner(c, s, ben), 'kucuk'),
      hazirlik.gruplar.length ? dugme('Temizle', () => { hazirlik = { tur: null, gruplar: [] }; c.yenidenCiz(); }, 'kucuk hayalet') : null,
      yeter ? dugme(hazirlik.tur === 'cift' ? `✓ ${toplam} çiftle aç` : `✓ ${toplam} ile aç`, () => acisYap(c, s, ben), 'kucuk birincil') : null,
    ),
  );
}

function oner(c, s, ben) {
  const per = bot.acisOnerisi(s, ben, 'per');
  const cift = bot.acisOnerisi(s, ben, 'cift');
  const perOlur = per && per.toplam >= m.barajPer(s);
  const ciftOlur = cift && cift.toplam >= m.barajCift(s);
  if (perOlur) hazirlik = { tur: 'per', gruplar: per.gruplar };
  else if (ciftOlur) hazirlik = { tur: 'cift', gruplar: cift.gruplar };
  else {
    const p = per ? per.toplam : 0;
    const cc = cift ? cift.toplam : 0;
    c.toast(`Henüz açamıyorsun. En iyi per ${p}, çift ${cc}.`);
    return;
  }
  secili = new Set();
  c.ses.tik();
  c.yenidenCiz();
}

async function acisYap(c, s, ben) {
  const tur = hazirlik.tur;
  const gruplar = hazirlik.gruplar.map((g) => [...g]);
  const toplam = hazirlikToplam(s);
  let not = '';
  if (tur === 'per' && toplam >= 150) not = ' 150 üstü: siler yazacaksın!';
  if (tur === 'cift' && toplam >= 7) not = ' 7 çift: siler yazacaksın!';
  if (!(await onayla(`${tur === 'per' ? toplam : toplam + ' çift'} ile açılsın mı?${not}`, { evet: 'Aç' }))) return;
  c.ses.dogru();
  await c.hamle((s2) => m.ac(s2, ben, gruplar, tur));
  hazirlik = { tur: null, gruplar: [] };
  secili = new Set();
  c.yenidenCiz();
}

// ---------------------------------------------------------------- ıstaka
function istaka(c, s, ben, el) {
  const hazirda = new Set(hazirlik.gruplar.flat());
  const yerler = Array(SLOT).fill(null);
  for (const t of el) { const y = dizilim.slot[t]; if (y != null && y < SLOT) yerler[y] = t; }
  const hucre = (i) => {
    const t = yerler[i];
    if (t == null) {
      return h('button', {
        type: 'button', class: 'ok-yer',
        onclick: () => {
          if (secili.size !== 1) return;
          const [tasi] = secili;
          dizilim.slot[tasi] = i;
          kaydet();
          secili = new Set();
          c.yenidenCiz();
        },
      });
    }
    const yan = t === s.yanTasi;
    const yeni = t === s.sonCekilen && s.sira === ben;
    return tas(t, s.okey, {
      secili: secili.has(t),
      soluk: hazirda.has(t),
      ek: yan ? 'yandan' : (yeni ? 'yeni' : ''),
      onclick: () => {
        if (hazirda.has(t)) return;
        // Bir taş seçiliyken başka bir taşa dokunursan seçime eklenir; aynı taşa dokunursan bırakılır.
        if (secili.has(t)) secili.delete(t); else secili.add(t);
        c.ses.tik();
        c.yenidenCiz();
      },
    });
  };
  return h('div', { class: 'ok-istaka' + (secili.size === 1 ? ' tasima' : '') },
    h('div', { class: 'ok-sira' }, [...Array(14).keys()].map(hucre)),
    h('div', { class: 'ok-sira' }, [...Array(14).keys()].map((i) => hucre(i + 14))),
  );
}

function istakaDugmeleri(c, s, ben, el, benimSiram) {
  const sec = [...secili];
  const a = s.acilis[ben];
  const dugmeler = [];
  const tekrarCiz = () => { secili = new Set(); c.yenidenCiz(); };

  if (benimSiram && s.cekti) {
    if (!a && sec.length >= 3) {
      const p = m.perCoz(sec, s.okey);
      dugmeler.push(dugme(p ? `Per ekle (${p.toplam})` : 'Per değil', () => {
        if (!p) { c.toast('Bu taşlar per olmuyor.'); return; }
        if (hazirlik.tur === 'cift') { c.toast('Çift açışına per ekleyemezsin. Önce temizle.'); return; }
        hazirlik = { tur: 'per', gruplar: [...hazirlik.gruplar, sec] };
        tekrarCiz();
      }, 'kucuk' + (p ? ' birincil' : '')));
    }
    if (!a && sec.length === 2) {
      const olur = m.ciftMi(sec[0], sec[1], s.okey);
      dugmeler.push(dugme(olur ? 'Çift ekle' : 'Çift değil', () => {
        if (!olur) { c.toast('Bu iki taş çift değil.'); return; }
        if (hazirlik.tur === 'per') { c.toast('Per açışına çift ekleyemezsin. Önce temizle.'); return; }
        hazirlik = { tur: 'cift', gruplar: [...hazirlik.gruplar, sec] };
        tekrarCiz();
      }, 'kucuk' + (olur ? ' birincil' : '')));
    }
    if (a && a.turNo !== s.turNo) {
      if (a.tur === 'per' && sec.length >= 3) {
        const p = m.perCoz(sec, s.okey);
        dugmeler.push(dugme(p ? `Per indir (${p.toplam})` : 'Per değil', () => {
          if (!p) { c.toast('Bu taşlar per olmuyor.'); return; }
          c.hamle((s2) => m.indir(s2, ben, sec)); tekrarCiz();
        }, 'kucuk' + (p ? ' birincil' : '')));
      }
      if (a.tur === 'cift' && sec.length === 2) {
        const olur = m.ciftMi(sec[0], sec[1], s.okey);
        dugmeler.push(dugme(olur ? 'Çift indir' : 'Çift değil', () => {
          if (!olur) { c.toast('Bu iki taş çift değil.'); return; }
          c.hamle((s2) => m.indir(s2, ben, sec)); tekrarCiz();
        }, 'kucuk' + (olur ? ' birincil' : '')));
      }
    }
    if (sec.length === 1) {
      const t = sec[0];
      const bitir = el.length === 1;
      dugmeler.push(dugme(bitir ? '🏁 At ve bitir' : '⬇ At', () => atOnay(c, s, ben, t, bitir), 'kucuk birincil'));
    }
  }
  if (sec.length) dugmeler.push(dugme('Seçimi bırak', tekrarCiz, 'kucuk hayalet'));
  dugmeler.push(dugme('Seri diz', () => { otomatikDiz(s, el, 'seri'); tekrarCiz(); }, 'kucuk'));
  dugmeler.push(dugme('Çift diz', () => { otomatikDiz(s, el, 'cift'); tekrarCiz(); }, 'kucuk'));
  return h('div', { class: 'ok-dugmeler' }, dugmeler,
    secili.size === 1 && !(benimSiram && s.cekti) ? h('small', { class: 'soluk' }, 'Taşı taşımak için boş bir yere dokun.') : null,
    secili.size === 1 && benimSiram && s.cekti ? h('small', { class: 'soluk' }, 'Boş yere dokunursan taş oraya taşınır.') : null,
  );
}

async function atOnay(c, s, ben, t, bitir) {
  if (bitir && !s.acilis[ben]) { c.toast('Açmadan bitemezsin.'); return; }
  if (s.yanTasi != null) { c.toast('Önce yandan aldığın taşı kullan.'); return; }
  if (!bitir) {
    if (m.jokerMi(t, s.okey)) {
      if (!(await onayla('Okey atıyorsun! 101 ceza yazılacak. Emin misin?', { evet: 'At' }))) return;
    } else if (m.islenebilirMi(s, t)) {
      if (!(await onayla('Bu taş masadaki bir pere işlenebilir. Atarsan 101 ceza. Emin misin?', { evet: 'At' }))) return;
    }
  }
  c.ses.tik();
  secili = new Set();
  c.hamle((s2) => m.at(s2, ben, t));
}

// ---------------------------------------------------------------- skor
function skorTablosu(s, ben, toplam) {
  const esli = s.ayar.mod === 'esli';
  const kisaAd = (k) => (k === ben ? 'Sen' : (s.koltuklar[k]?.ad || '?').replace('Bot ', '🤖'));
  return h('table', { class: 'ok-skor' },
    h('thead', {}, h('tr', {}, h('th', {}, 'El'), [0, 1, 2, 3].map((k) => h('th', { style: { color: s.koltuklar[k].renk } }, kisaAd(k), esli ? h('small', {}, ' ' + takim(k)) : null)))),
    h('tbody', {},
      s.skorlar.map((e) => h('tr', {}, h('td', {}, e.el),
        e.satir.map((x, k) => h('td', { class: (k === e.bitiren ? 'bitiren' : '') + (x.puan < 0 ? ' eksi' : '') }, x.puan)))),
      h('tr', { class: 'toplam' }, h('td', {}, 'Top.'), toplam.map((p) => h('td', {}, p))),
      esli ? h('tr', { class: 'toplam' }, h('td', {}, 'Takım'),
        h('td', { colspan: 4 }, `A: ${toplam[0] + toplam[2]}  ·  B: ${toplam[1] + toplam[3]}`)) : null,
    ),
  );
}

function skorAlani(c, s, ben, toplam) {
  if (!s.skorlar.length) return null;
  return h('div', { class: 'kutu' },
    h('button', { type: 'button', class: 'ok-acilir', onclick: () => { skorAcik = !skorAcik; c.yenidenCiz(); } },
      h('b', { class: 'esnek' }, '📋 Skor tablosu'), skorAcik ? '▲' : '▼'),
    skorAcik ? skorTablosu(s, ben, toplam) : null,
  );
}

// ---------------------------------------------------------------- el sonu / oyun sonu
function sonucEkrani(c, s, ben) {
  const e = s.skorlar[s.skorlar.length - 1];
  const toplam = m.toplamlar(s);
  const bitti = s.faz === 'bitti';
  const esli = s.ayar.mod === 'esli';
  const anahtar = `${s.elNo}-${s.faz}`;
  if (calinanSon !== anahtar && ben >= 0) {
    calinanSon = anahtar;
    if (bitti) {
      const kazanan = esli ? (m.takimToplamlari(s)[ben % 2] <= m.takimToplamlari(s)[(ben + 1) % 2]) : toplam[ben] === Math.min(...toplam);
      kazanan ? c.ses.kazandi() : c.ses.yanlis();
    } else if (e.bitiren === ben || (esli && e.bitiren === m.esi(ben))) c.ses.kazandi();
  }

  let baslik;
  if (e.bitiren == null) baslik = 'Deste bitti 🫤';
  else if (e.bitiren === ben) baslik = 'Eli bitirdin! 🎉';
  else baslik = `${adi(s, e.bitiren, ben)} bitirdi`;

  const sirali = [0, 1, 2, 3].sort((a, b) => toplam[a] - toplam[b]);
  const takimlar = m.takimToplamlari(s);

  return h('div', { class: 'sayfa giris-anim' },
    bitti ? h('div', { class: 'sonuc-baslik iyi' }, '🏆 Oyun bitti!') : null,
    h('div', { class: 'sonuc-baslik' + (e.bitiren === ben ? ' iyi' : '') }, `${e.el}. el: ${baslik}`),
    e.nedenler.length ? h('p', { class: 'ortali vurgu-yazi' }, e.nedenler.join(' · ')) : null,
    h('div', { class: 'kutu' },
      h('h3', {}, 'Bu el'),
      [0, 1, 2, 3].map((k) => h('div', { class: 'ok-el-satir' },
        h('div', { class: 'satir ortala-sol' },
          h('b', { class: 'esnek', style: { color: s.koltuklar[k].renk } }, adi(s, k, ben), esli ? ` (${takim(k)})` : ''),
          h('b', { class: 'ok-puan' + (e.satir[k].puan < 0 ? ' eksi' : '') }, e.satir[k].puan)),
        h('small', { class: 'soluk' }, e.satir[k].aciklama, ': ', e.satir[k].temel, e.satir[k].ceza ? ` · ceza/siler: ${e.satir[k].ceza > 0 ? '+' : ''}${e.satir[k].ceza}` : ''),
        s.eller[k].length ? h('div', { class: 'ok-kalan' }, [...s.eller[k]].sort((a, b) => a - b).map((t) => tas(t, s.okey, { kucuk: true }))) : null,
      )),
      e.cezalar.length ? [h('h3', {}, 'Cezalar ve silerler'),
        e.cezalar.map((x) => h('div', { class: 'cift' }, h('span', { class: 'esnek' }, `${adi(s, x.k, ben)}: ${x.neden}`), h('b', {}, (x.puan > 0 ? '+' : '') + x.puan)))] : null,
    ),
    esli ? h('div', { class: 'kutu ortali' },
      h('h3', {}, 'Takımlar'),
      h('div', { class: 'satir ortala' },
        h('div', { class: 'ok-takim' + (takimlar[0] <= takimlar[1] ? ' onde' : '') }, h('small', {}, `A: ${adi(s, 0, ben)} + ${adi(s, 2, ben)}`), h('b', {}, takimlar[0])),
        h('div', { class: 'ok-takim' + (takimlar[1] < takimlar[0] ? ' onde' : '') }, h('small', {}, `B: ${adi(s, 1, ben)} + ${adi(s, 3, ben)}`), h('b', {}, takimlar[1])),
      )) : null,
    h('div', { class: 'puanlar' }, sirali.map((k, i) => h('div', { class: 'puan' + (k === ben ? ' ben' : '') },
      h('span', {}, bitti && i === 0 && !esli ? '🏆' : `${i + 1}.`),
      h('span', { class: 'esnek' }, adi(s, k, ben)),
      h('b', {}, toplam[k])))),
    h('div', { class: 'kutu' }, h('h3', {}, 'Skor tablosu'), skorTablosu(s, ben, toplam)),
    bitti
      ? dugme('Yeniden oyna 🔄', () => c.hamle((s2) => m.yenidenBaslat(s2)), 'birincil genis')
      : dugme(`Sonraki el (${s.elNo + 1}/${s.ayar.el}) ▶`, () => c.hamle((s2) => m.sonrakiEl(s2)), 'birincil genis'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}
