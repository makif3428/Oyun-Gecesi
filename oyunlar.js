// Oyun listesi. Yeni oyun eklemek için: oyunlar/ klasörüne motor + ekran dosyası yaz, buraya ekle.
//   motor: BILGI { id, ad, simge, renk, enAz, enCok, aciklama } ve yeniOyun() içermeli
//   ekran: ciz(baglam, oyunDurumu) içermeli

import * as tanis from './oyunlar/tanis.js';
import * as tanisEkran from './oyunlar/tanis-ekran.js?v=2';

export const OYUNLAR = [
  { ...tanis.BILGI, motor: tanis, ekran: tanisEkran },
];

export function oyunBul(id) {
  return OYUNLAR.find((o) => o.id === id) || null;
}
