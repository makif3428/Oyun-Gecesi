// Ekran çizim yardımcıları. Kullanıcı yazıları her zaman metin olarak eklenir (innerHTML yok).

export function h(etiket, ozellikler = {}, ...cocuklar) {
  const el = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellikler || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of cocuklar.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

let toastZamani;
export function toast(mesaj) {
  const t = document.getElementById('toast');
  t.textContent = mesaj;
  t.classList.add('acik');
  clearTimeout(toastZamani);
  toastZamani = setTimeout(() => t.classList.remove('acik'), 2800);
}

export function serit(mesaj) {
  const s = document.getElementById('serit');
  s.textContent = mesaj || '';
  s.classList.toggle('acik', !!mesaj);
}

export function avatar(kisi, { kucuk = false, cevrimici } = {}) {
  const harf = (kisi?.ad || '?').trim().slice(0, 1).toLocaleUpperCase('tr-TR');
  return h('span', { class: 'avatar' + (kucuk ? ' kucuk' : ''), style: { background: kisi?.renk || '#888' }, title: kisi?.ad || '' },
    harf,
    cevrimici === undefined ? null : h('i', { class: 'nokta' + (cevrimici ? ' acik' : '') }),
  );
}

export function dugme(yazi, onclick, sinif = '') {
  return h('button', { class: 'dugme ' + sinif, type: 'button', onclick }, yazi);
}
