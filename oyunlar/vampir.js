// "Vampir Köylü" oyun motoru. DOM yok, ağ yok: sadece kurallar.
//
// Akış: ayar → rol → gece → sabah → gunduz → oylama → asildi → gece … → bitti
// Yönetim: "otomatik" (site geçişleri kendisi yapar) ya da "anlatici" (bir oyuncu oynamaz, geçişleri o yapar).
// Gece herkes telefonundan bir seçim yapar (köylüler de "şüphelendiği" kişiyi seçer; böylece kimin özel rolü
// olduğu telefon kullanımından anlaşılmaz).

import { karistir, belirtme } from '../yardim.js';
import { suan } from '../saat.js?v=1';

export const BILGI = {
  id: 'vampir',
  ad: 'Vampir Köylü',
  simge: '🧛',
  renk: '#ec5a45',
  enAz: 5,
  enCok: 8,
  aciklama: 'Gece vampirler avlanır, gündüz köy oylar. Vampirleri bulun!',
};

export const ROLLER = {
  vampir: {
    ad: 'Vampir', taraf: 'vampir',
    aciklama: 'Her gece diğer vampirlerle birlikte bir kurban seçer. Gündüz köylü gibi davranıp şüpheyi başkasına çeker. Diğer vampirleri tanır. Yaşayan vampir sayısı diğerlerine eşit olunca vampirler kazanır.',
  },
  koylu: {
    ad: 'Köylü', taraf: 'koy',
    aciklama: 'Özel gücü yok. Gündüz tartışıp oylamayla vampirleri bulmaya çalışır. Gece sadece şüphelendiği birini seçer, bunun oyuna etkisi yoktur. Bütün vampirler ölünce köy kazanır.',
  },
  doktor: {
    ad: 'Doktor', taraf: 'koy',
    aciklama: 'Her gece bir kişiyi korur, kendini de seçebilir. Vampirler o kişiye saldırırsa kimse ölmez. Aynı kişiyi üst üste iki gece koruyamaz. Köyün tarafındadır.',
  },
  gozcu: {
    ad: 'Gözcü', taraf: 'koy',
    aciklama: 'Her gece bir kişiyi seçer ve onun vampir olup olmadığını hemen öğrenir. Bildiğini fazla belli ederse vampirlerin hedefi olur. Köyün tarafındadır.',
  },
  avci: {
    ad: 'Avcı', taraf: 'koy',
    aciklama: 'Gece öldürülürse ya da gündüz asılırsa, son nefesinde bir kişiyi seçip yanında götürür. Köyün tarafındadır.',
  },
  deli: {
    ad: 'Deli', taraf: 'deli',
    aciklama: 'Tek başına oynar. Amacı gündüz oylamayla asılmaktır; asılırsa oyunu tek başına kazanır. Gece vampirler öldürürse kaybeder. Gözcü ona bakarsa "vampir değil" görür.',
  },
};
export const OZEL_ROLLER = ['doktor', 'gozcu', 'avci', 'deli'];
export const TARTISMA = [2, 3, 5];
const AVCI_SURE = 60;

export function yeniOyun(ayar) {
  return {
    faz: 'ayar',
    ayar: ayar ? { ...ayar } : {
      yonetim: 'otomatik', anlatici: null, vampir: 1,
      roller: { doktor: true, gozcu: true, avci: false, deli: false },
      rolAcik: true, tartisma: 3,
    },
  };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

// kisi: oynayan sayısı (anlatıcı hariç)
export function rolAyarla(s, rol, acik, kisi) {
  if (s.faz !== 'ayar') return false;
  const engel = acik && rolEngeli(s, rol, kisi);
  if (engel) throw new Error(`${ROLLER[rol].ad}: ${engel}`);
  // Sınır yüzünden kapanmış roller, başka bir rol kapatılınca kendiliğinden geri gelmesin
  const acikRoller = etkinRoller(s, kisi);
  s.ayar.roller = Object.fromEntries(OZEL_ROLLER.map((r) => [r, r === rol ? acik : acikRoller.includes(r)]));
}

// Oynayanlar (anlatıcı hariç)
export function oyuncuIdleri(s, oyuncular) {
  return oyuncular.map((o) => o.id).filter((id) => !(s.ayar.yonetim === 'anlatici' && id === s.ayar.anlatici));
}

// ---------------------------------------------------------------- kişi sayısına göre sınırlar
// Ayardaki seçim olduğu gibi durur; o anki kişi sayısına sığmayan kısmı oyuna girmez.
export const AVCI_EN_AZ = 5; // 4 kişide avcı birini götürünce 1 vampir + 1 kişi kalır, oyun biter
export const enCokOzel = (kisi) => (kisi <= 5 ? 2 : kisi === 6 ? 3 : 4);
const rolAcilir = (rol, kisi) => rol !== 'avci' || kisi >= AVCI_EN_AZ;

// Oyuna girecek özel roller. Fazlaysa OZEL_ROLLER sırasında sonda olan çıkar.
export const etkinRoller = (s, kisi) =>
  OZEL_ROLLER.filter((r) => s.ayar.roller[r] && rolAcilir(r, kisi)).slice(0, enCokOzel(kisi));

// Kapalı bir rol neden açılamıyor? Açılabiliyorsa null.
export function rolEngeli(s, rol, kisi) {
  const acik = etkinRoller(s, kisi);
  if (acik.includes(rol)) return null;
  if (!rolAcilir(rol, kisi)) return `${AVCI_EN_AZ} oyuncuyla açılır`;
  return acik.length >= enCokOzel(kisi) ? `En çok ${enCokOzel(kisi)} özel rol, önce birini kapat` : null;
}

// İlk gece vampirler kazanamasın: o gece 1 kişi, avcı varsa 2 kişi ölür; vampir kalan diğerlerinden az olmalı
export const enCokVampir = (kisi, avci) => Math.max(1, Math.floor((kisi - (avci ? 2 : 1) - 1) / 2));
export const vampirSayisi = (s, kisi) => Math.min(s.ayar.vampir, enCokVampir(kisi, etkinRoller(s, kisi).includes('avci')));

// Kişi yetmiyorsa null
export function rolListesi(s, kisi) {
  const roller = [];
  for (let i = 0; i < vampirSayisi(s, kisi); i++) roller.push('vampir');
  roller.push(...etkinRoller(s, kisi));
  if (roller.length > kisi) return null;
  while (roller.length < kisi) roller.push('koylu');
  return roller;
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar' && s.faz !== 'bitti') return false;
  if (s.ayar.yonetim === 'anlatici' && !oyuncular.some((o) => o.id === s.ayar.anlatici)) throw new Error('Önce bir anlatıcı seç.');
  const idler = oyuncuIdleri(s, oyuncular);
  if (idler.length < 4) throw new Error('Oynamak için en az 4 oyuncu gerekli (anlatıcı hariç).');
  const roller = rolListesi(s, idler.length);
  const dagit = karistir(roller);
  Object.assign(s, {
    faz: 'rol',
    kimlik: Math.random().toString(36).slice(2), // eski oyundan kalan "atla" bu oyuna işlemesin
    oyuncular: idler.map((id, i) => ({ id, rol: dagit[i], canli: true })),
    anlatici: s.ayar.yonetim === 'anlatici' ? s.ayar.anlatici : null,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    gordu: [],
    gun: 0,
    gece: null,
    doktorSon: null,
    gozcuGecmis: [],
    sabah: null,
    avci: null,
    gunluk: [],
    kazanan: null,
    asilma: null,
    oylar: {},
  });
}

// ---------------------------------------------------------------- yardımcılar
export const kim = (s, id) => s.oyuncular?.find((o) => o.id === id) || null;
export const canlilar = (s) => s.oyuncular.filter((o) => o.canli);
export const rolu = (s, id) => kim(s, id)?.rol || null;
const yonetici = (s, id) => s.anlatici != null && id === s.anlatici;
const otomatik = (s) => s.anlatici == null;

function canliMi(s, id) {
  const o = kim(s, id);
  return !!(o && o.canli);
}

function olay(s, metin) {
  s.gunluk.push({ gun: s.gun, m: metin });
}

const ad = (s, id) => s.kisiler[id]?.ad || '?';
function rolEki(s, id) {
  return s.ayar.rolAcik ? ` (${ROLLER[rolu(s, id)].ad})` : '';
}

// ---------------------------------------------------------------- bekleyenleri atlama
export function beklenenler(s) {
  if (s.faz === 'rol') return s.oyuncular.filter((o) => !s.gordu.includes(o.id));
  if (s.faz === 'gece') return canlilar(s).filter((o) => !s.gece.secim[o.id]);
  if (s.faz === 'oylama') return canlilar(s).filter((o) => !s.oylar[o.id]);
  return [];
}

export const adim = (s) => `${s.kimlik}-${s.gun}-${s.faz}`;

// beklenen: düğmeye basıldığı andaki adım. Aynı adım iki kez atlanamaz.
export function atla(s, beklenen) {
  if (!s.oyuncular || adim(s) !== beklenen) return false;
  if (s.faz === 'rol') return geceyiBaslat(s);
  if (s.faz === 'gece') return geceyiBitir(s);
  if (s.faz === 'oylama') return oylamayiBitir(s);
  return false;
}

// Anlatıcı gidince oyun otomatik moda geçer; kimse yeni anlatıcı olup rolleri görmez.
// giden: düğmeye basıldığı andaki anlatıcı. İki kişi basarsa ikincisi bir şey yapmaz.
export function anlaticisizDevam(s, giden) {
  if (s.anlatici == null || s.anlatici !== giden || s.faz === 'bitti') return false;
  s.eskiAnlatici = s.anlatici;
  s.anlatici = null;
  s.ayar.yonetim = 'otomatik';
  // Herkes işini bitirmiş, yalnız anlatıcı bekleniyorduysa adımı hemen kapat
  if (!beklenenler(s).length) atla(s, adim(s));
}

// ---------------------------------------------------------------- rol kartı
export function rolGordum(s, id) {
  if (s.faz !== 'rol') return false;
  if (!kim(s, id) || s.gordu.includes(id)) return false;
  s.gordu.push(id);
  if (otomatik(s) && s.gordu.length === s.oyuncular.length) geceyiBaslat(s);
}

// Anlatıcı ya da (otomatik modda) herkes gördükten sonra
export function geceyiBaslat(s, id) {
  if (s.faz !== 'rol' && s.faz !== 'asildi') return false;
  if (id !== undefined && !otomatik(s) && !yonetici(s, id)) throw new Error('Geceyi anlatıcı başlatır.');
  if (s.faz === 'asildi' && s.avci) throw new Error('Önce avcı hedefini seçmeli.');
  s.gun += 1;
  s.faz = 'gece';
  s.gece = { secim: {}, gozcu: null };
}

// ---------------------------------------------------------------- gece
export function geceSecimi(s, id, hedef) {
  if (s.faz !== 'gece') throw new Error('Şu an gece değil.');
  if (!canliMi(s, id)) throw new Error('Ölüler seçim yapamaz.');
  if (!canliMi(s, hedef)) throw new Error('Bu kişi oyunda değil.');
  const rol = rolu(s, id);
  if (rol === 'vampir' && rolu(s, hedef) === 'vampir') throw new Error('Vampir arkadaşını seçemezsin.');
  if (rol === 'doktor' && hedef === s.doktorSon) throw new Error('Aynı kişiyi üst üste iki gece koruyamazsın.');
  if (rol === 'gozcu') {
    if (hedef === id) throw new Error('Kendine bakamazsın.');
    if (s.gece.secim[id]) throw new Error('Bu gece birine baktın bile.');
    s.gece.gozcu = { hedef, vampir: rolu(s, hedef) === 'vampir' };
  }
  if (rol !== 'doktor' && rol !== 'vampir' && rol !== 'gozcu' && hedef === id) throw new Error('Kendini seçemezsin.');
  s.gece.secim[id] = hedef;
  if (otomatik(s) && canlilar(s).every((o) => s.gece.secim[o.id])) geceyiBitir(s);
}

export function vampirHedefi(s) {
  const sayi = {};
  for (const o of canlilar(s)) {
    if (o.rol !== 'vampir') continue;
    const h = s.gece.secim[o.id];
    if (h) sayi[h] = (sayi[h] || 0) + 1;
  }
  const enCok = Math.max(0, ...Object.values(sayi));
  if (!enCok) return null;
  const adaylar = Object.keys(sayi).filter((k) => sayi[k] === enCok);
  return adaylar.length === 1 ? adaylar[0] : null;
}

export function geceyiBitir(s, id) {
  if (s.faz !== 'gece') return false;
  if (id !== undefined && !otomatik(s) && !yonetici(s, id)) throw new Error('Sabahı anlatıcı açar.');
  // Vampirler anlaşamadıysa (eşit oy) rastgele biri seçilir
  let hedef = vampirHedefi(s);
  if (!hedef) {
    const secimler = canlilar(s).filter((o) => o.rol === 'vampir').map((o) => s.gece.secim[o.id]).filter(Boolean);
    hedef = secimler.length ? karistir(secimler)[0] : null;
  }
  const doktor = canlilar(s).find((o) => o.rol === 'doktor');
  const korunan = doktor ? s.gece.secim[doktor.id] || null : null;
  s.doktorSon = korunan;
  const gozcu = canlilar(s).find((o) => o.rol === 'gozcu');
  if (gozcu && s.gece.gozcu) s.gozcuGecmis.push({ gun: s.gun, ...s.gece.gozcu });

  let olen = null;
  if (hedef && hedef !== korunan) {
    olen = hedef;
    kim(s, olen).canli = false;
  }
  s.sabah = { gun: s.gun, olen, kurtarildi: !!(hedef && hedef === korunan) };
  if (olen) olay(s, `${s.gun}. gece ${ad(s, olen)}${rolEki(s, olen)} öldürüldü.`);
  else olay(s, `${s.gun}. gece kimse ölmedi.`);
  s.faz = 'sabah';
  if (olen && rolu(s, olen) === 'avci') avciyiBekle(s, olen);
  else kazanmaKontrol(s);
}

// ---------------------------------------------------------------- avcı
function avciyiBekle(s, id, simdi = suan()) {
  s.avci = { id, bitis: simdi + AVCI_SURE * 1000 };
}

// hedef null = kimseyi götürmeden ölür. Süre dolarsa ya da avcı yoksa anlatıcı/kurucu karar verebilir.
export function avciAtes(s, id, hedef, { yetkili = false } = {}) {
  if (!s.avci) return false;
  if (id !== s.avci.id && !yetkili && !yonetici(s, id)) throw new Error('Hedefi avcı seçer.');
  if (hedef != null) {
    if (!canliMi(s, hedef)) throw new Error('Bu kişi oyunda değil.');
    kim(s, hedef).canli = false;
    olay(s, `Avcı ${ad(s, s.avci.id)} ölürken ${belirtme(ad(s, hedef))}${rolEki(s, hedef)} de götürdü.`);
    s.avciVurdu = { avci: s.avci.id, hedef, gun: s.gun };
  }
  s.avci = null;
  const sonraki = hedef != null && rolu(s, hedef) === 'avci';
  if (sonraki) avciyiBekle(s, hedef);
  else kazanmaKontrol(s);
}

// ---------------------------------------------------------------- gündüz
export function gunduzeGec(s, id, simdi = suan()) {
  if (s.faz !== 'sabah') return false;
  if (s.avci) throw new Error('Önce avcı hedefini seçmeli.');
  if (!otomatik(s) && !yonetici(s, id)) throw new Error('Günü anlatıcı başlatır.');
  s.faz = 'gunduz';
  s.avciVurdu = null;
  s.bitis = simdi + s.ayar.tartisma * 60000;
}

export function oylamayaGec(s, id) {
  if (s.faz !== 'gunduz') return false;
  if (id !== undefined && !otomatik(s) && !yonetici(s, id)) throw new Error('Oylamayı anlatıcı başlatır.');
  s.faz = 'oylama';
  s.oylar = {};
}

export function oyVer(s, id, hedef) {
  if (s.faz !== 'oylama') throw new Error('Oylama açık değil.');
  if (!canliMi(s, id)) throw new Error('Ölüler oy veremez.');
  if (hedef !== 'pas') {
    if (!canliMi(s, hedef)) throw new Error('Bu kişi oyunda değil.');
    if (hedef === id) throw new Error('Kendine oy veremezsin.');
  }
  if (s.oylar[id] === hedef) return false;
  s.oylar[id] = hedef;
  if (otomatik(s) && canlilar(s).every((o) => s.oylar[o.id])) oylamayiBitir(s);
}

// "Kimse" (pas) da bir aday gibi sayılır
export function oySayilari(s) {
  const sayi = {};
  for (const h of Object.values(s.oylar)) sayi[h] = (sayi[h] || 0) + 1;
  return sayi;
}

export function oylamayiBitir(s, id) {
  if (s.faz !== 'oylama') return false;
  if (id !== undefined && !otomatik(s) && !yonetici(s, id)) throw new Error('Oylamayı anlatıcı kapatır.');
  const sayi = oySayilari(s);
  const enCok = Math.max(0, ...Object.values(sayi));
  const liderler = Object.keys(sayi).filter((k) => sayi[k] === enCok);
  const asilan = liderler.length === 1 && liderler[0] !== 'pas' ? liderler[0] : null;
  s.asilma = { gun: s.gun, asilan, oylar: { ...s.oylar }, berabere: liderler.length > 1 };
  s.faz = 'asildi';
  if (!asilan) {
    olay(s, `${s.gun}. gün ${liderler.length > 1 ? 'oylar eşit çıktı, ' : ''}kimse asılmadı.`);
    return;
  }
  kim(s, asilan).canli = false;
  olay(s, `${s.gun}. gün köy ${belirtme(ad(s, asilan))}${rolEki(s, asilan)} astı.`);
  if (rolu(s, asilan) === 'deli') {
    s.kazanan = 'deli';
    s.deliKazanan = asilan;
    s.faz = 'bitti';
    return;
  }
  if (rolu(s, asilan) === 'avci') avciyiBekle(s, asilan);
  else kazanmaKontrol(s);
}

// ---------------------------------------------------------------- kazanma
export function kazanmaKontrol(s) {
  const c = canlilar(s);
  const v = c.filter((o) => o.rol === 'vampir').length;
  const digerleri = c.length - v;
  if (v === 0) { s.kazanan = 'koy'; s.faz = 'bitti'; }
  else if (v >= digerleri) { s.kazanan = 'vampir'; s.faz = 'bitti'; }
}

export function kazandiMi(s, id) {
  const r = rolu(s, id);
  if (!r || !s.kazanan) return false;
  if (s.kazanan === 'deli') return r === 'deli';
  return ROLLER[r].taraf === s.kazanan;
}

// Süresi dolan avcı: yöneten telefon kimseyi götürmeden geçer
export function avciSuresiDoldu(s, simdi = suan()) {
  if (!s.avci || simdi < s.avci.bitis) return false;
  avciAtes(s, null, null, { yetkili: true });
}

export function ayaraDon(s) {
  if (s.faz !== 'bitti') return false;
  const ayar = s.ayar;
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, yeniOyun(ayar));
}
