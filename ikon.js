// Çizgi ikonlar (24×24, 2px çizgi). Emoji yerine her yerde aynı kalınlıkta, aynı dilde ikonlar.

const YOLLAR = {
  ev: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  sesAcik: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
  sesKapali: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>',
  cikis: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  paylas: '<path d="M7 17L17 7M9 7h8v8"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  // oyunlar
  tanis: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  cizbil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  casus: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  aynikafa: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  refleks: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  hangisi: '<path d="M12 4v16M7 20h10M4 8h16"/><path d="M4 8l-2.5 6h5zM20 8l-2.5 6h5z"/>',
  tabu: '<path d="M4 4.5h16v11H10l-5 4.5v-4.5H4z"/><path d="M8.5 7.5l7 5M15.5 7.5l-7 5"/>',
  vampir: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M10.5 14.5l1 2.5 1-2.5"/>',
  bomba: '<circle cx="10.5" cy="14" r="7"/><path d="M15.5 9l2.5-2.5"/><path d="M18 6.5c.8-1.6 2.2-2 3-2.5"/>',
  sessiz: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M3.5 9l1.6-4.5 15 .1L18.5 9"/><path d="M9 4.6L7.5 9M14 4.6L12.5 9"/>',
  bilgi: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  wordle: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5" fill="currentColor"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>',
  goz: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
  okey101: '<rect x="6.5" y="3" width="11" height="18" rx="2"/><path d="M10 8.5l2-1.5v6"/><circle cx="12" cy="17" r="1" fill="currentColor"/>',
  amiral: '<path d="M3 14h18l-3 5H6z"/><path d="M7 14v-4h9v4"/><path d="M10 10V6.5h4V10"/><path d="M12 6.5V3"/>',
  palavra: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 10h7"/><path d="M8.5 13h4"/>',
  kehanet: '<circle cx="12" cy="10" r="7"/><path d="M7.5 15.5 6 20h12l-1.5-4.5"/><path d="M9 9.5a3.2 3.2 0 0 1 3-3"/>',
  isimsehir: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8.5 17l3.5-10 3.5 10M9.8 13.5h4.4"/>',
};

export function ikon(ad) {
  const s = document.createElement('span');
  s.className = 'ikon';
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${YOLLAR[ad] || YOLLAR.arti}</svg>`;
  return s;
}

// Logo: üst üste iki okey taşı
export function logoIsareti() {
  const s = document.createElement('span');
  s.className = 'logo-isaret';
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 56 56">
    <g transform="rotate(-9 20 30)"><rect x="7" y="9" width="24" height="36" rx="4" fill="#c4b391"/><rect x="7" y="7" width="24" height="36" rx="4" fill="#f4ecdb"/>
    <text x="19" y="30" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="17" fill="#c8352a">1</text><circle cx="19" cy="36" r="2.2" fill="#c8352a"/></g>
    <g transform="rotate(8 36 28)"><rect x="25" y="9" width="24" height="36" rx="4" fill="#c4b391"/><rect x="25" y="7" width="24" height="36" rx="4" fill="#f4ecdb"/>
    <text x="37" y="30" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="17" fill="#1d58c4">7</text><circle cx="37" cy="36" r="2.2" fill="#1d58c4"/></g>
  </svg>`;
  return s;
}

// Oda kodu: her harf bir taş
export function kodTaslari(kod) {
  const s = document.createElement('span');
  s.className = 'kod-taslari';
  for (const harf of String(kod)) {
    const t = document.createElement('span');
    t.className = 'kod-tasi';
    t.textContent = harf;
    s.append(t);
  }
  return s;
}
