// 101 Okey: eldeki en iyi perleri/çiftleri bulan çözücü ve botun hamleleri.
// Ekran da "Otomatik diz" ve "Önerilen açış" için çözücüyü kullanır.

import * as m from './okey101.js?v=4';

// ---------------------------------------------------------------- çözücü
// Eldeki taşlardan birbirine karışmayan, toplamı en yüksek per kümesini bulur.
// zorunlu: verilirse bu taş mutlaka bir perde kullanılır (bulunamazsa null döner).
export function enIyiPerler(el, okey, { zorunlu = null, limit = 120000 } = {}) {
  const jokerler = el.filter((t) => m.jokerMi(t, okey));
  const havuz = new Map(); // "r-n" → [taş]
  const normaller = [];
  for (const t of el) {
    if (m.jokerMi(t, okey)) continue;
    const v = m.deger(t, okey);
    const a = v.r + '-' + v.n;
    if (!havuz.has(a)) havuz.set(a, []);
    havuz.get(a).push(t);
    normaller.push({ t, r: v.r, n: v.n });
  }
  normaller.sort((a, b) => (zorunlu != null ? (b.t === zorunlu) - (a.t === zorunlu) : 0) || a.r - b.r || a.n - b.n);
  const kullanildi = new Set();
  let jokerKalan = jokerler.length;
  let enIyi = { gruplar: [], toplam: -1 };
  let dugum = 0;
  const secili = [];

  const al = (r, n) => {
    const liste = havuz.get(r + '-' + n);
    return liste ? liste.find((t) => !kullanildi.has(t)) : undefined;
  };

  function ustSinir(i) {
    let s = jokerKalan * 13;
    for (let j = i; j < normaller.length; j++) if (!kullanildi.has(normaller[j].t)) s += normaller[j].n;
    return s;
  }

  function ara(i, toplam) {
    if (++dugum > limit) return;
    while (i < normaller.length && kullanildi.has(normaller[i].t)) i++;
    if (zorunlu != null && !kullanildi.has(zorunlu) && (i >= normaller.length || normaller[i].t !== zorunlu)) return;
    if (i >= normaller.length) {
      if (toplam > enIyi.toplam) enIyi = { gruplar: secili.map((g) => [...g.taslar]), toplam, jokerKalan };
      return;
    }
    if (toplam + ustSinir(i) <= enIyi.toplam) return;
    const x = normaller[i];
    kullanildi.add(x.t);

    // Seriler (x'i içeren)
    for (let a = Math.max(1, x.n - 12); a <= x.n; a++) {
      for (let b = Math.max(x.n, a + 2); b <= Math.min(13, a + 12); b++) {
        const taslar = [x.t];
        let lazim = 0;
        let deg = 0;
        const alinan = [];
        let olmaz = false;
        for (let n = a; n <= b; n++) {
          deg += n;
          if (n === x.n) continue;
          const t = al(x.r, n);
          if (t !== undefined) { kullanildi.add(t); alinan.push(t); taslar.push(t); }
          else if (++lazim > jokerKalan) { olmaz = true; break; }
        }
        if (!olmaz) {
          const jk = jokerler.filter((t) => !kullanildi.has(t)).slice(0, lazim);
          jk.forEach((t) => kullanildi.add(t));
          jokerKalan -= lazim;
          secili.push({ taslar: [...taslar, ...jk] });
          ara(i + 1, toplam + deg);
          secili.pop();
          jokerKalan += lazim;
          jk.forEach((t) => kullanildi.delete(t));
        }
        alinan.forEach((t) => kullanildi.delete(t));
        if (olmaz && lazim > jokerKalan && b > x.n) break; // daha uzunu da olmaz
      }
    }
    // Aynı sayılar (x'i içeren)
    const digerRenk = [0, 1, 2, 3].filter((r) => r !== x.r);
    for (let maske = 1; maske < 8; maske++) {
      const renkler = digerRenk.filter((_, j) => maske & (1 << j));
      if (renkler.length < 2 && jokerKalan === 0) continue;
      const taslar = [x.t];
      let lazim = 0;
      const alinan = [];
      for (const r of renkler) {
        const t = al(r, x.n);
        if (t !== undefined) { kullanildi.add(t); alinan.push(t); taslar.push(t); }
        else lazim++;
      }
      const boy = renkler.length + 1;
      if (lazim <= jokerKalan && boy >= 3) {
        const jk = jokerler.filter((t) => !kullanildi.has(t)).slice(0, lazim);
        jk.forEach((t) => kullanildi.add(t));
        jokerKalan -= lazim;
        secili.push({ taslar: [...taslar, ...jk] });
        ara(i + 1, toplam + x.n * boy);
        secili.pop();
        jokerKalan += lazim;
        jk.forEach((t) => kullanildi.delete(t));
      }
      alinan.forEach((t) => kullanildi.delete(t));
    }
    kullanildi.delete(x.t);
    // x'i kullanmadan devam
    if (x.t !== zorunlu) ara(i + 1, toplam);
  }

  ara(0, 0);
  if (enIyi.toplam < 0) return null;
  // Artan okeyleri perlere ekleyerek toplamı büyüt
  const gruplar = enIyi.gruplar.map((g) => [...g]);
  const kalanJoker = jokerler.filter((t) => !gruplar.flat().includes(t));
  for (const j of kalanJoker) {
    let enIyiEk = null;
    gruplar.forEach((g, i) => {
      const once = m.perCoz(g, okey);
      const sonra = m.perCoz([...g, j], okey);
      if (sonra && (!enIyiEk || sonra.toplam - once.toplam > enIyiEk.fark)) enIyiEk = { i, fark: sonra.toplam - once.toplam };
    });
    if (enIyiEk) gruplar[enIyiEk.i].push(j);
  }
  const toplam = gruplar.reduce((s, g) => s + m.perCoz(g, okey).toplam, 0);
  return { gruplar, toplam };
}

// Eldeki en çok çifti bul (okey herhangi bir taşla çift olur).
export function enIyiCiftler(el, okey, { zorunlu = null } = {}) {
  const jokerler = el.filter((t) => m.jokerMi(t, okey));
  const kume = new Map();
  for (const t of el) {
    if (m.jokerMi(t, okey)) continue;
    const v = m.deger(t, okey);
    const a = v.r + '-' + v.n;
    if (!kume.has(a)) kume.set(a, []);
    kume.get(a).push(t);
  }
  const ciftler = [];
  const tekler = [];
  for (const liste of kume.values()) {
    for (let i = 0; i + 1 < liste.length; i += 2) ciftler.push([liste[i], liste[i + 1]]);
    if (liste.length % 2) tekler.push(liste[liste.length - 1]);
  }
  // Tekleri okeyle eşle: önce zorunlu, sonra büyük sayılar
  tekler.sort((a, b) => (b === zorunlu) - (a === zorunlu) || m.deger(b, okey).n - m.deger(a, okey).n);
  const jk = [...jokerler];
  for (const t of tekler) { if (!jk.length) break; ciftler.push([t, jk.pop()]); }
  if (jk.length === 2) ciftler.push([jk[0], jk[1]]);
  if (zorunlu != null && !ciftler.flat().includes(zorunlu)) return null;
  return ciftler;
}

// Açılışı, elde en az bir taş kalacak şekilde kırp.
function birTasBirak(gruplar, elBoyu) {
  const g = gruplar.map((x) => [...x]);
  while (g.length && elBoyu - g.flat().length < 1) {
    // en az değerli grubu bırak
    g.sort((a, b) => b.length - a.length);
    g.pop();
  }
  return g;
}

export function acisOnerisi(s, k, tur) {
  const el = s.eller[k];
  const zorunlu = s.yanTasi;
  if (tur === 'per') {
    const r = enIyiPerler(el, s.okey, { zorunlu });
    if (!r) return null;
    const gruplar = birTasBirak(r.gruplar, el.length);
    const toplam = gruplar.reduce((t, g) => t + m.perCoz(g, s.okey).toplam, 0);
    if (zorunlu != null && !gruplar.flat().includes(zorunlu)) return null;
    return { gruplar, toplam };
  }
  const c = enIyiCiftler(el, s.okey, { zorunlu });
  if (!c) return null;
  const gruplar = birTasBirak(c, el.length);
  if (zorunlu != null && !gruplar.flat().includes(zorunlu)) return null;
  return { gruplar, toplam: gruplar.length };
}

// ---------------------------------------------------------------- bot
// Bir taşın elde ne kadar işe yaradığı (düşük = atılabilir).
function faydasi(t, el, okey, ciftStrateji) {
  if (m.jokerMi(t, okey)) return 1000;
  const v = m.deger(t, okey);
  let f = 0;
  for (const u of el) {
    if (u === t) continue;
    const w = m.deger(u, okey);
    if (w.joker) continue;
    if (w.r === v.r && w.n === v.n) f += ciftStrateji ? 6 : 1;
    else if (!ciftStrateji && w.r === v.r && Math.abs(w.n - v.n) === 1) f += 3;
    else if (!ciftStrateji && w.r === v.r && Math.abs(w.n - v.n) === 2) f += 1.5;
    else if (!ciftStrateji && w.n === v.n && w.r !== v.r) f += 2.5;
  }
  return f;
}

export function atilacakTas(s, k) {
  const el = s.eller[k];
  if (el.length === 1) return el[0];
  const acilis = s.acilis[k];
  const ciftStrateji = acilis ? acilis.tur === 'cift' : ciftlemeyeUygun(s, k);
  let perdeki = new Set();
  if (!acilis || acilis.tur === 'per') {
    const r = enIyiPerler(el, s.okey, { limit: 20000 });
    if (r) perdeki = new Set(r.gruplar.flat());
  }
  let enIyi = null;
  for (const t of el) {
    if (t === s.yanTasi) continue;
    let puan = faydasi(t, el, s.okey, ciftStrateji) + (perdeki.has(t) ? 20 : 0);
    if (m.jokerMi(t, s.okey)) puan += 5000;
    else if (m.islenebilirMi(s, t)) puan += 3000;
    // Açtıysa büyük sayıları elden çıkarmak cezayı azaltır
    puan -= m.deger(t, s.okey).n * (acilis ? 0.25 : 0.08);
    if (!enIyi || puan < enIyi.puan) enIyi = { t, puan };
  }
  return enIyi ? enIyi.t : el[0];
}

function ciftlemeyeUygun(s, k) {
  const c = enIyiCiftler(s.eller[k], s.okey);
  return c.length >= 4;
}

// Bot ya da süresi dolan oyuncu için sıradaki hamleyi oyna (tek seferde tüm tur).
export function botOyna(s, k, simdi = Date.now()) {
  if (s.faz !== 'oyun' || s.sira !== k) return false;
  const okey = s.okey;

  // 1) Taş al
  if (!s.cekti) {
    const yig = s.atilan[m.solu(k)];
    const yan = yig[yig.length - 1];
    let yandan = false;
    if (yan !== undefined) {
      const el = [...s.eller[k], yan];
      const a = s.acilis[k];
      if (!a) {
        const p = enIyiPerler(el, okey, { zorunlu: yan, limit: 40000 });
        const bp = m.barajPer(s);
        if (p && p.toplam >= bp && el.length - p.gruplar.flat().length >= 1) yandan = true;
        else if (ciftlemeyeUygun(s, k)) {
          const c = enIyiCiftler(el, okey, { zorunlu: yan });
          if (c && c.length >= m.barajCift(s) && el.length - c.length * 2 >= 1) yandan = true;
        }
      } else if (a.turNo !== s.turNo && !m.jokerMi(yan, okey)) {
        if (m.islenebilirMi(s, yan)) yandan = true;
        else if (a.tur === 'cift' && s.eller[k].some((t) => m.ciftMi(t, yan, okey) && !m.jokerMi(t, okey))) yandan = true;
      }
    }
    if (yandan) m.yandanAl(s, k);
    else m.cek(s, k);
    if (s.faz !== 'oyun') return;
  }

  // 2) Aç ya da indir/işle
  const a = s.acilis[k];
  if (!a) {
    const per = acisOnerisi(s, k, 'per');
    const cift = acisOnerisi(s, k, 'cift');
    const perOlur = per && per.toplam >= m.barajPer(s);
    const ciftOlur = cift && cift.toplam >= m.barajCift(s);
    try {
      if (perOlur) m.ac(s, k, per.gruplar, 'per');
      else if (ciftOlur) m.ac(s, k, cift.gruplar, 'cift');
    } catch { /* açamadı */ }
  } else if (a.turNo !== s.turNo) {
    indirVeIsle(s, k);
  }
  if (s.yanTasi != null) { m.yanGeriVer(s, k); m.cek(s, k); }
  if (s.faz !== 'oyun') return;

  // 3) At
  m.at(s, k, atilacakTas(s, k), simdi);
}

function indirVeIsle(s, k) {
  const okey = s.okey;
  const a = s.acilis[k];
  for (let tekrar = 0; tekrar < 3; tekrar++) {
    if (a.tur === 'per') {
      const r = enIyiPerler(s.eller[k], okey, { limit: 40000 });
      if (r) {
        for (const g of r.gruplar) {
          if (s.eller[k].length - g.length < 1) continue;
          try { m.indir(s, k, g); } catch { /* geç */ }
        }
      }
    } else {
      const c = enIyiCiftler(s.eller[k], okey) || [];
      for (const g of c) {
        if (s.eller[k].length - 2 < 1) break;
        // okeyle çift yapmaktansa okeyi tut, ancak bitirmeye yarıyorsa kullan
        if (g.some((t) => m.jokerMi(t, okey)) && s.eller[k].length > 3) continue;
        try { m.indir(s, k, g); } catch { /* geç */ }
      }
    }
    let islendi = false;
    // Per açan bot, çiftten açanlara çift işler
    const ciftci = [0, 1, 2, 3].find((x) => s.acilis[x]?.tur === 'cift');
    if (a.tur === 'per' && ciftci !== undefined) {
      for (const g of enIyiCiftler(s.eller[k], okey) || []) {
        if (g.some((t) => m.jokerMi(t, okey)) || s.eller[k].length - 2 < 1) continue;
        try { m.ciftIsle(s, k, g, ciftci); islendi = true; } catch { /* geç */ }
      }
    }
    for (const t of [...s.eller[k]]) {
      if (m.jokerMi(t, okey)) continue;
      for (const g of s.masa) {
        const r = m.isleSonuc(g, t, okey);
        if (!r) continue;
        if (!r.alinan && s.eller[k].length < 2) continue;
        try { m.isle(s, k, t, g.id); islendi = true; } catch { /* geç */ }
        break;
      }
    }
    if (!islendi) break;
  }
  // Elde sadece okey(ler) ve bir taş kaldıysa okeyi de işle
  for (const t of [...s.eller[k]]) {
    if (!m.jokerMi(t, okey) || s.eller[k].length < 2) continue;
    const g = s.masa.find((x) => m.isleSonuc(x, t, okey));
    if (g && s.eller[k].length === 2) { try { m.isle(s, k, t, g.id); } catch { /* geç */ } }
  }
}
