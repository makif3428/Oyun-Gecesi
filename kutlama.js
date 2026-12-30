// Oyun sonu kazanma animasyonu (~1,2 sn). Görünüm anim-kazanma.css'te.
//
// Kullanımı: oyun sonu ekranının kök öğesini döndürürken sar.
//   import { kutlama, kazananlar } from '../kutlama.js?v=1';   // ?v= her ekranda aynı olmalı
//   return kutlama('oyun-bitti-' + s.turNo, h('div', { class: 'sayfa giris-anim' },
//     h('div', { class: 'sonuc-baslik iyi' }, '…kazandı!'),
//     kazananlar(c, [kazananId]),          // avatarlar; takım ya da beraberlikte birden çok id
//     h('div', { class: 'puanlar' }, …),   // satırlar alttan yukarı gelir, <b> içindeki puan sayar
//   ));
// - Zıplayan: kazananlar(...) içindeki avatarlar ve 'kz-zipla' sınıflı öğeler (ör. ekrandaki hazır avatar/kupa).
// - Puan satırları başka sınıftaysa: kutlama(anahtar, kok, { satirlar: '.tablo-satir' })
//   Satırın ilk doğrudan <b> çocuğu "12" ya da "3 can" biçimindeyse sayılır.
// - Aynı anahtar, o ekran açık kaldıkça bir kez oynar (yeniden çizimde her şey hemen son halinde).
//   Ekrandan çıkılınca (ayar, lobi) anahtar unutulur, sonraki oyunda yine oynar.

import { h, avatar } from './ui.js?v=4';

const oynayan = new Set();
let gozcu = null;

export function kazananlar(c, idler) {
  return h('div', { class: 'kz-kazananlar' }, idler.map((id) => avatar(c.kisi(id))));
}

export function kutlama(anahtar, kok, { satirlar = '.puanlar > .puan' } = {}) {
  kok.dataset.kz = anahtar;
  unutmayiKur();
  if (oynayan.has(anahtar)) return kok;
  oynayan.add(anahtar);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return kok;

  kok.querySelectorAll('.kz-kazananlar > *, .kz-zipla').forEach((el, i) => {
    el.classList.add('kz-ziplat');
    el.style.setProperty('--kz-gecikme', Math.min(i * 70, 420) + 'ms');
  });

  const liste = [...kok.querySelectorAll(satirlar)];
  const adim = Math.min(80, 480 / Math.max(1, liste.length - 1));
  liste.forEach((satir, i) => {
    const gecikme = 150 + (liste.length - 1 - i) * adim; // en alttaki önce
    satir.classList.add('kz-satir');
    satir.style.setProperty('--kz-gecikme', gecikme + 'ms');
    say(satir.querySelector(':scope > b'), gecikme);
  });
  return kok;
}

function say(el, gecikme) {
  const parca = el && /^(\d+)(\D*)$/.exec(el.textContent);
  if (!parca) return;
  const [, hedef, ek] = parca;
  const basla = performance.now() + gecikme;
  const kare = (simdi) => {
    const oran = Math.max(0, Math.min(1, (simdi - basla) / 450));
    el.textContent = Math.round(Number(hedef) * oran * (2 - oran)) + ek;
    if (oran < 1) requestAnimationFrame(kare);
  };
  el.textContent = '0' + ek;
  requestAnimationFrame(kare);
  setTimeout(() => { el.textContent = hedef + ek; }, gecikme + 500); // kare gelmese de son değer yazılsın
}

// Kutlanan ekran #app'ten kalkınca anahtarını unut
function unutmayiKur() {
  const app = document.getElementById('app');
  if (gozcu || !app) return;
  gozcu = new MutationObserver(() => {
    const ekranda = new Set([...app.querySelectorAll('[data-kz]')].map((el) => el.dataset.kz));
    for (const a of oynayan) if (!ekranda.has(a)) oynayan.delete(a);
  });
  gozcu.observe(app, { childList: true });
}
