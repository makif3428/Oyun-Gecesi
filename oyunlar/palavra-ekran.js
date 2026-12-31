// "Palavra" ekranları: ayar → yaz → oy → sonuç → … → bitti.

import { h, avatar, dugme } from '../ui.js?v=4';
import { kutlama, kazananlar } from '../kutlama.js?v=1';
import { suan } from '../saat.js?v=1';
import { ikon } from '../ikon.js?v=11';
import * as m from './palavra.js?v=4';

const HARFLER = ['A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'H', 'I'];
const YEDEK_BEKLE_MS = 4000; // yönetici telefon yoksa bitişten bu kadar sonra herkes aşamayı ilerletmeyi dener
const TEKRAR_MS = 6000;
const DOGRU_BEKLE_MS = 500; // doğru kart diğerleri gibi gelir, bu kadar sonra yeşile döner

let sonBaglam = null;
let sonDurum = null;
let sonEkran = null;
const taslak = { tur: '', metin: '' };   // yazılan yalan (ekran yenilense de kalsın)
const secim = { tur: '', idx: -1 };      // oy ekranında işaretlenen seçenek
const tetik = { anahtar: '', zaman: 0 }; // aynı ilerletmeyi sık sık denemeyelim
let calinanSon = '';

// Aşamanın bitiş anı da katılır: oyun yeniden başlayınca önceki oyunun aynı numaralı turuyla karışmasın
const asamaAnahtari = (s) => `${s.tur}-${s.faz}-${s.bitis}`;

// Aşamayı ilerletmeyi öncelikle kurucu (çevrimdışıysa ilk çevrimiçi katılımcı) dener; olmazsa herkes biraz sonra.
function yonetenMiyim(c, s) {
  const yoneten = c.cevrimici.has(c.kurucu) ? c.kurucu : (s.katilimcilar || []).find((id) => c.cevrimici.has(id));
  return yoneten === c.ben.id;
}

function herkesBitti(c, s) {
  const mevcut = c.oyuncular.map((o) => o.id);
  const alan = s.faz === 'yaz' ? s.yazilar : s.oylar;
  return s.katilimcilar.every((k) => !mevcut.includes(k) || alan[k] !== undefined);
}

setInterval(() => {
  const c = sonBaglam;
  const s = sonDurum;
  if (!c || !s || !sonEkran?.isConnected || !['yaz', 'oy', 'sonuc'].includes(s.faz)) return;
  const simdi = suan();
  const kalan = Math.max(0, s.bitis - simdi);
  if (s.faz === 'sonuc') {
    const el = document.getElementById('pl-devam');
    if (el) el.textContent = `Sonraki soru ${Math.max(1, Math.ceil(kalan / 1000))} sn içinde…`;
  } else {
    const toplam = (s.faz === 'yaz' ? s.ayar.yazSure : s.ayar.oySure) * 1000;
    const el = document.getElementById('pl-sure');
    if (el) {
      el.querySelector('i').style.width = Math.min(100, (kalan / toplam) * 100) + '%';
      el.querySelector('b').textContent = Math.ceil(kalan / 1000);
      el.classList.toggle('az', kalan < 5000);
    }
  }
  const hazir = s.faz === 'sonuc' ? kalan <= 0 : (kalan <= 0 || herkesBitti(c, s));
  if (!hazir) return;
  const gecen = simdi - s.bitis;
  const benim = yonetenMiyim(c, s);
  if (!benim && gecen < YEDEK_BEKLE_MS) return;
  const anahtar = asamaAnahtari(s);
  if (tetik.anahtar === anahtar && simdi - tetik.zaman < TEKRAR_MS) return;
  tetik.anahtar = anahtar; tetik.zaman = simdi;
  const tur = s.tur; const faz = s.faz;
  c.hamleSirali((s2, d) => m.ilerle(s2, tur, faz, d.oyuncular.map((o) => o.id)));
}, 200);

export function ciz(c, s) {
  sonBaglam = c;
  sonDurum = s;
  sonEkran = s.faz === 'ayar' ? ayarEkrani(c, s)
    : s.faz === 'yaz' ? yazEkrani(c, s)
      : s.faz === 'oy' ? oyEkrani(c, s)
        : s.faz === 'sonuc' ? sonucEkrani(c, s)
          : bitisEkrani(c, s);
  return sonEkran;
}

const ad = (c, id) => (id === c.ben.id ? 'Sen' : c.kisi(id).ad);
const adlar = (c, ids) => ids.map((id) => ad(c, id)).join(', ');
const kurucuMu = (c) => c.kurucu === c.ben.id;
const katilimciMi = (c, s) => s.katilimcilar.includes(c.ben.id);

function cipler(liste, aktif, sec, kilitli) {
  return h('div', { class: 'cipler' }, liste.map(([id, yazi]) =>
    h('button', {
      type: 'button', class: 'cip' + (aktif === id ? ' aktif' : ''), disabled: kilitli && aktif !== id,
      onclick: kilitli ? null : () => sec(id),
    }, yazi)));
}

// Sorudaki ___ boşluğunu belirgin bir kutuya çevirir
function soruMetni(q) {
  const parcalar = q.soru.split('___');
  const cocuklar = [];
  parcalar.forEach((p, i) => {
    if (i > 0) cocuklar.push(h('span', { class: 'pl-bosluk' }, '?'));
    cocuklar.push(p);
  });
  return cocuklar;
}

function ust(s) {
  return h('div', { class: 'ilerleme' },
    h('span', {}, `Soru ${s.tur + 1}/${s.sorular.length}`), h('div', { class: 'esnek' }),
    h('span', {}, s.faz === 'yaz' ? '✍️ Yalanını yaz' : s.faz === 'oy' ? '🔎 Doğruyu bul' : '🎭 Sonuç'));
}

function sureCubugu(s) {
  const toplam = (s.faz === 'yaz' ? s.ayar.yazSure : s.ayar.oySure) * 1000;
  const kalan = Math.max(0, s.bitis - suan());
  return h('div', { id: 'pl-sure', class: 'tb-sure' + (kalan < 5000 ? ' az' : '') },
    h('div', { class: 'tb-sure-cubuk' }, h('i', { style: { width: Math.min(100, (kalan / toplam) * 100) + '%' } })),
    h('b', {}, Math.ceil(kalan / 1000)));
}

// Odadan çıkanlar sayıda ve listede görünmesin (oyun onları beklemiyor)
const odadakiler = (c, s) => s.katilimcilar.filter((id) => c.oyuncular.some((o) => o.id === id));

function bekleme(c, s, alan) {
  return h('div', { class: 'bekleme' }, odadakiler(c, s).map((id) =>
    h('div', { class: 'bekleyen' + (alan[id] !== undefined ? ' tamam' : '') }, avatar(c.kisi(id), { kucuk: true }), alan[id] !== undefined ? '✓' : '…')));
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
        h('li', {}, 'Garip ama gerçek bir bilgi gelir, bir yeri boş.'),
        h('li', {}, 'Herkes boşluğa ', h('b', {}, 'inandırıcı bir yalan'), ' yazar.'),
        h('li', {}, 'Yalanlar ve doğrusu karışık sıralanır. Doğruyu bulana ', h('b', {}, '+2'), ', senin yalanına kanan her kişi için sana ', h('b', {}, '+1'), '.'),
      ),
    ),
    h('div', { class: 'kutu' },
      h('h3', {}, 'Kaç soru?'),
      cipler(m.TUR_SECENEKLER.map((n) => [n, `${n} soru`]), s.ayar.turSayisi, (v) => ayarla({ turSayisi: v }), kilit),
      h('h3', {}, 'Yazma süresi'),
      cipler(m.YAZ_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.yazSure, (v) => ayarla({ yazSure: v }), kilit),
      h('h3', {}, 'Oylama süresi'),
      cipler(m.OY_SURELERI.map((n) => [n, `${n} sn`]), s.ayar.oySure, (v) => ayarla({ oySure: v }), kilit),
      kilit ? h('p', { class: 'ipucu' }, 'Ayarları oda kurucusu seçiyor.') : null,
    ),
    kurucu
      ? dugme('Başla 🤥', () => c.hamle((s2, d) => m.basla(s2, d.oyuncular, c.ben.id, d.kurucu)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusunun başlatmasını bekliyoruz…'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  );
}

// ---------------------------------------------------------------- yaz
function gonder(c, s) {
  const metin = taslak.metin.trim();
  if (!metin) { c.toast('Önce bir şeyler yaz 🙂'); return; }
  if (m.gercegeYakin(m.soruAl(s), metin)) { c.toast(m.UYARI_YASAK); return; } // başkaları görmeden uyar
  const tur = s.tur;
  c.ses.tik();
  c.hamle((s2, d) => m.yaz(s2, c.ben.id, metin, tur, d.oyuncular.map((o) => o.id)));
}

function yazEkrani(c, s) {
  const q = m.soruAl(s);
  if (taslak.tur !== asamaAnahtari(s)) { taslak.tur = asamaAnahtari(s); taslak.metin = ''; }
  const benimki = s.yazilar[c.ben.id];
  const yazanlar = odadakiler(c, s).filter((id) => s.yazilar[id] !== undefined);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s),
    sureCubugu(s),
    h('div', { class: 'bq-soru pl-soru' }, soruMetni(q)),
    !katilimciMi(c, s) ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : benimki !== undefined
        ? h('div', { class: 'pl-verdim' }, h('small', {}, 'Yalanın'), h('b', {}, m.bicim(benimki)), h('small', {}, 'Diğerleri yazarken bekleyelim…'))
        : h('form', { class: 'pl-form', onsubmit: (e) => { e.preventDefault(); gonder(c, s); } },
          h('input', {
            id: 'pl-girdi', class: 'pl-girdi', type: 'text', autocomplete: 'off', autocapitalize: 'sentences', maxlength: String(m.EN_COK_UZUNLUK),
            placeholder: 'İnandırıcı bir yalan yaz…', value: taslak.metin,
            oninput: (e) => { taslak.metin = e.target.value; },
          }),
          h('p', { class: 'ipucu' }, 'Kısa yaz, gerçek gibi dursun. Doğruyu yazarsan seni uyarırız (kimse görmez).'),
          h('button', { type: 'submit', class: 'dugme birincil genis' }, 'Yalanımı gönder')),
    bekleme(c, s, s.yazilar),
    h('p', { class: 'ipucu ortali' }, `${yazanlar.length}/${odadakiler(c, s).length} kişi yazdı`),
  );
}

// ---------------------------------------------------------------- oy
function oyEkrani(c, s) {
  const q = m.soruAl(s);
  if (secim.tur !== asamaAnahtari(s)) { secim.tur = asamaAnahtari(s); secim.idx = -1; }
  const benimOyum = s.oylar[c.ben.id];
  const katilimci = katilimciMi(c, s);
  const verenler = odadakiler(c, s).filter((id) => s.oylar[id] !== undefined);
  const secenekler = s.secenekler.map((o, i) => {
    const benim = katilimci && o.yazanlar.includes(c.ben.id);
    const secili = (benimOyum !== undefined ? benimOyum : secim.idx) === i;
    const kilitli = !katilimci || benimOyum !== undefined || benim;
    return h('button', {
      type: 'button', class: 'secenek' + (secili ? ' secili' : '') + (benim ? ' pl-benim' : ''), disabled: kilitli,
      onclick: kilitli ? null : () => { secim.idx = i; c.ses.tik(); c.yenidenCiz(); },
    }, h('span', { class: 'harf' }, HARFLER[i] || String(i + 1)), h('span', { class: 'esnek' }, o.metin),
    benim ? h('small', { class: 'soluk' }, 'senin yalanın') : null);
  });
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s),
    sureCubugu(s),
    h('div', { class: 'bq-soru pl-soru kucuk' }, soruMetni(q)),
    h('div', { class: 'secenekler' }, secenekler),
    !katilimci ? h('p', { class: 'ipucu ortali' }, 'Bu oyuna sonradan geldin, izliyorsun.')
      : benimOyum !== undefined ? h('p', { class: 'ipucu ortali' }, 'Oyun kilitlendi, diğerleri bekleniyor…')
        : h('button', {
          type: 'button', class: 'dugme birincil genis', disabled: secim.idx < 0,
          onclick: () => {
            const idx = secim.idx; const tur = s.tur;
            if (idx < 0) return;
            c.ses.bildirim();
            c.hamle((s2, d) => m.oyVer(s2, c.ben.id, idx, tur, d.oyuncular.map((o) => o.id)));
          },
        }, secim.idx < 0 ? 'Bir cevap seç' : 'Bu doğru, eminim!'),
    bekleme(c, s, s.oylar),
    h('p', { class: 'ipucu ortali' }, `${verenler.length}/${odadakiler(c, s).length} kişi oy verdi`),
  );
}

// ---------------------------------------------------------------- sonuç
function sonucEkrani(c, s) {
  const q = m.soruAl(s);
  const son = s.gecmis[s.gecmis.length - 1];
  const gecen = suan() - (s.bitis - m.SONUC_SURESI * 1000);
  const benOy = son.oylar[c.ben.id];
  const anahtar = 'pl-' + asamaAnahtari(s);
  if (calinanSon !== anahtar && katilimciMi(c, s)) {
    calinanSon = anahtar;
    if (benOy === undefined) c.ses.bildirim();
    else if (son.secenekler[benOy]?.dogru) c.ses.dogru();
    else c.ses.yanlis();
  }
  const oyverenler = (i) => Object.keys(son.oylar).filter((id) => son.oylar[id] === i);
  // Önce komik kısım: yalanlar (en çok kandıran en üstte), doğru en sonda
  const sirali = son.secenekler.map((o, i) => ({ o, i })).sort((a, b) => {
    if (a.o.dogru !== b.o.dogru) return a.o.dogru ? 1 : -1;
    return oyverenler(b.i).length - oyverenler(a.i).length;
  });
  const kartlar = sirali.map(({ o, i }, sira) => {
    const kandi = oyverenler(i);
    return h('div', {
      class: 'pl-kart' + (o.dogru ? ' dogru' : ''),
      style: { animationDelay: sira * 800 - gecen + 'ms', '--pl-ac': sira * 800 + DOGRU_BEKLE_MS - gecen + 'ms' },
    },
    h('div', { class: 'pl-kart-ust' },
      h('b', { class: 'pl-kart-metin' }, o.metin),
      o.dogru ? h('span', { class: 'pl-etiket iyi' }, '✔ DOĞRUSU') : null),
    o.dogru
      ? h('div', { class: 'pl-satir' }, h('small', { class: 'soluk' }, kandi.length ? 'Bulanlar' : 'Kimse bulamadı 😅'), kandi.map((id) => avatar(c.kisi(id), { kucuk: true })))
      : h('div', { class: 'pl-satir' },
        h('small', { class: 'soluk' }, o.hazir ? 'Hazır yalan' : 'Yazan'),
        o.hazir ? null : o.yazanlar.map((id) => avatar(c.kisi(id), { kucuk: true })),
        o.hazir ? null : h('small', {}, adlar(c, o.yazanlar))),
    !o.dogru ? h('div', { class: 'pl-satir' },
      h('small', { class: 'soluk' }, kandi.length ? 'Kanan' : 'Kimse kanmadı'),
      kandi.map((id) => avatar(c.kisi(id), { kucuk: true })),
      kandi.length ? h('small', {}, adlar(c, kandi)) : null) : null);
  });
  const sira = m.siralama(s);
  const surucu = kurucuMu(c);
  return h('div', { class: 'sayfa bq-sayfa' },
    ust(s),
    h('div', { class: 'bq-soru pl-soru kucuk' }, soruMetni(q)),
    h('div', { class: 'pl-kartlar' }, kartlar),
    h('div', { class: 'kutu pl-sonra', style: { animationDelay: sirali.length * 800 - gecen + 'ms' } }, h('h3', {}, 'Bu turun puanları'),
      s.katilimcilar.map((id) => h('div', { class: 'cift' + (id === c.ben.id ? ' ben' : '') },
        avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
        h('b', {}, son.kazanc[id] ? `+${son.kazanc[id]}` : '0')))),
    h('div', { class: 'puanlar pl-sonra', style: { animationDelay: sirali.length * 800 - gecen + 'ms' } }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }), h('span', { class: 'esnek' }, ad(c, id)),
      h('b', {}, s.puan[id])))),
    h('p', { id: 'pl-devam', class: 'ipucu ortali' }, 'Sonraki soru birazdan…'),
    surucu ? dugme(s.tur + 1 >= s.sorular.length ? 'Sonuçlara geç ▶' : 'Hemen geç ▶', () => { const tur = s.tur; c.hamle((s2) => m.sonraki(s2, tur)); }, 'genis') : null,
  );
}

// ---------------------------------------------------------------- bitiş
function bitisEkrani(c, s) {
  const sira = m.siralama(s);
  const ilk = sira[0];
  const birinciler = sira.filter((id) => s.puan[id] === s.puan[ilk]);
  const u = m.unvanlar(s);
  const anahtar = 'pl-bitti-' + s.sorulan.length;
  if (calinanSon !== anahtar && katilimciMi(c, s)) { calinanSon = anahtar; s.puan[c.ben.id] === s.puan[ilk] ? c.ses.kazandi() : c.ses.bildirim(); }
  const unvan = (simge, baslik, sonuc, yazi) => sonuc ? h('div', { class: 'pl-unvan' },
    h('span', { class: 'pl-unvan-simge' }, simge),
    h('div', { class: 'esnek' }, h('small', { class: 'soluk' }, baslik), h('b', {}, adlar(c, sonuc.kisiler)), h('small', {}, yazi(sonuc.sayi) + (!sonuc.kisiler.includes(c.ben.id) ? '' : sonuc.kisiler.length > 1 ? 'nız' : 'n'))),
    h('div', { class: 'pl-unvan-av' }, sonuc.kisiler.map((id) => avatar(c.kisi(id), { kucuk: true })))) : null;
  return kutlama(anahtar, h('div', { class: 'sayfa giris-anim' },
    h('div', { class: 'sonuc-baslik iyi' }, birinciler.length > 1 ? `🤝 Berabere: ${birinciler.map((id) => ad(c, id)).join(' & ')}` : ilk === c.ben.id ? '🏆 Sen kazandın!' : `🏆 ${ad(c, ilk)} kazandı!`),
    kazananlar(c, birinciler),
    h('div', { class: 'puanlar' }, sira.map((id) => h('div', { class: 'puan' + (id === c.ben.id ? ' ben' : '') },
      h('span', {}, ['🥇', '🥈', '🥉'][m.siraNo(s, id) - 1] || `${m.siraNo(s, id)}.`), avatar(c.kisi(id), { kucuk: true }),
      h('span', { class: 'esnek' }, ad(c, id)),
      h('small', { class: 'soluk' }, `${u.st[id].dogru} doğru`),
      h('b', {}, s.puan[id])))),
    unvan('🎭', 'En iyi palavracı', u.palavraci, (n) => `${n} kez birini kandırdı`),
    unvan('🐑', 'En kolay kanan', u.kanan, (n) => `${n} yalana kandı`),
    kurucuMu(c)
      ? dugme('Tekrar oyna 🔄', () => c.hamle((s2) => m.ayaraDon(s2)), 'birincil genis')
      : h('p', { class: 'ipucu ortali' }, 'Oda kurucusu yeni oyunu başlatabilir.'),
    dugme('← Oyunlara dön', c.lobiyeDon, 'hayalet genis'),
  ));
}
