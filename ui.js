// Ekran çizim yardımcıları. Kullanıcı yazıları her zaman metin olarak eklenir (innerHTML yok).

export function h(etiket, ozellikler = {}, ...cocuklar) {
  const el = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellikler || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [ad, deger] of Object.entries(v)) {
        if (ad.startsWith('--')) el.style.setProperty(ad, deger); // CSS değişkenleri Object.assign ile atanmıyor
        else el.style[ad] = deger;
      }
    }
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
  const emoji = kisi?.emoji;
  return h('span', { class: 'avatar' + (kucuk ? ' kucuk' : '') + (emoji ? ' emojili' : ''), style: { background: kisi?.renk || '#888' }, title: kisi?.ad || '' },
    emoji ? h('span', { class: 'avatar-emoji', 'aria-hidden': 'true' }, emoji) : harf,
    cevrimici === undefined ? null : h('i', { class: 'nokta' + (cevrimici ? ' acik' : '') }),
  );
}

export function dugme(yazi, onclick, sinif = '') {
  return h('button', { class: 'dugme ' + sinif, type: 'button', onclick }, yazi);
}

// Tarayıcının kendi confirm() penceresi bazı yerlerde (uygulama içi tarayıcılar vb.) hiç açılmıyor.
// Bu yüzden sayfanın içinde kendi onay kutumuzu gösteriyoruz. Promise<boolean> döner.
export function onayla(mesaj, { evet = 'Evet', hayir = 'Vazgeç' } = {}) {
  return new Promise((coz) => {
    const kapat = (sonuc) => { perde.remove(); document.removeEventListener('keydown', tus); coz(sonuc); };
    const tus = (e) => { if (e.key === 'Escape') kapat(false); };
    const perde = h('div', { class: 'perde', onclick: (e) => { if (e.target === perde) kapat(false); } },
      h('div', { class: 'onay', role: 'dialog', 'aria-modal': 'true' },
        h('p', {}, mesaj),
        h('div', { class: 'satir' },
          h('button', { type: 'button', class: 'dugme hayalet esnek', onclick: () => kapat(false) }, hayir),
          h('button', { type: 'button', class: 'dugme birincil esnek', onclick: () => kapat(true) }, evet),
        ),
      ),
    );
    document.addEventListener('keydown', tus);
    document.body.append(perde);
    perde.querySelector('.birincil').focus();
  });
}
