// Oyun listesi. Yeni oyun eklemek için: oyunlar/ klasörüne motor + ekran dosyası yaz, buraya ekle.
//   motor: BILGI { id, ad, simge, renk, enAz, enCok, aciklama } ve yeniOyun() içermeli
//   ekran: ciz(baglam, oyunDurumu) içermeli

import * as tanis from './oyunlar/tanis.js?v=2';
import * as tanisEkran from './oyunlar/tanis-ekran.js?v=3';
import * as casus from './oyunlar/casus.js';
import * as casusEkran from './oyunlar/casus-ekran.js?v=3';
import * as refleks from './oyunlar/refleks.js';
import * as refleksEkran from './oyunlar/refleks-ekran.js?v=3';
import * as aynikafa from './oyunlar/aynikafa.js';
import * as aynikafaEkran from './oyunlar/aynikafa-ekran.js?v=3';
import * as hangisi from './oyunlar/hangisi.js';
import * as hangisiEkran from './oyunlar/hangisi-ekran.js?v=3';
import * as cizbil from './oyunlar/cizbil.js?v=2';
import * as cizbilEkran from './oyunlar/cizbil-ekran.js?v=5';
import * as okey101 from './oyunlar/okey101.js?v=2';
import * as okey101Ekran from './oyunlar/okey101-ekran.js?v=2';

export const OYUNLAR = [
  { ...tanis.BILGI, motor: tanis, ekran: tanisEkran },
  { ...cizbil.BILGI, motor: cizbil, ekran: cizbilEkran },
  { ...casus.BILGI, motor: casus, ekran: casusEkran },
  { ...aynikafa.BILGI, motor: aynikafa, ekran: aynikafaEkran },
  { ...refleks.BILGI, motor: refleks, ekran: refleksEkran },
  { ...hangisi.BILGI, motor: hangisi, ekran: hangisiEkran },
  { ...okey101.BILGI, motor: okey101, ekran: okey101Ekran },
];

export function oyunBul(id) {
  return OYUNLAR.find((o) => o.id === id) || null;
}
