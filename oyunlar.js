// Oyun listesi. Yeni oyun eklemek için: oyunlar/ klasörüne motor + ekran dosyası yaz, buraya ekle.
//   motor: BILGI { id, ad, simge, renk, enAz, enCok, aciklama } ve yeniOyun() içermeli
//   ekran: ciz(baglam, oyunDurumu) içermeli

import * as tanis from './oyunlar/tanis.js?v=6';
import * as tanisEkran from './oyunlar/tanis-ekran.js?v=18';
import * as casus from './oyunlar/casus.js?v=3';
import * as casusEkran from './oyunlar/casus-ekran.js?v=17';
import * as refleks from './oyunlar/refleks.js';
import * as refleksEkran from './oyunlar/refleks-ekran.js?v=16';
import * as aynikafa from './oyunlar/aynikafa.js?v=4';
import * as aynikafaEkran from './oyunlar/aynikafa-ekran.js?v=17';
import * as hangisi from './oyunlar/hangisi.js?v=4';
import * as hangisiEkran from './oyunlar/hangisi-ekran.js?v=17';
import * as cizbil from './oyunlar/cizbil.js?v=5';
import * as cizbilEkran from './oyunlar/cizbil-ekran.js?v=20';
import * as tabu from './oyunlar/tabu.js?v=5';
import * as tabuEkran from './oyunlar/tabu-ekran.js?v=17';
import * as vampir from './oyunlar/vampir.js?v=3';
import * as vampirEkran from './oyunlar/vampir-ekran.js?v=11';
import * as bomba from './oyunlar/bomba.js?v=5';
import * as bombaEkran from './oyunlar/bomba-ekran.js?v=12';
import * as sessiz from './oyunlar/sessiz.js?v=4';
import * as sessizEkran from './oyunlar/sessiz-ekran.js?v=10';
import * as bilgi from './oyunlar/bilgi.js?v=7';
import * as bilgiEkran from './oyunlar/bilgi-ekran.js?v=12';
import * as wordle from './oyunlar/wordle.js?v=3';
import * as wordleEkran from './oyunlar/wordle-ekran.js?v=7';
import * as goz from './oyunlar/goz.js?v=5';
import * as gozEkran from './oyunlar/goz-ekran.js?v=8';
import * as okey101 from './oyunlar/okey101.js?v=4';
import * as okey101Ekran from './oyunlar/okey101-ekran.js?v=15';
import * as amiral from './oyunlar/amiral.js?v=1';
import * as amiralEkran from './oyunlar/amiral-ekran.js?v=5';
import * as palavra from './oyunlar/palavra.js?v=4';
import * as palavraEkran from './oyunlar/palavra-ekran.js?v=7';
import * as kehanet from './oyunlar/kehanet.js?v=2';
import * as kehanetEkran from './oyunlar/kehanet-ekran.js?v=2';
import * as isimsehir from './oyunlar/isimsehir.js?v=2';
import * as isimsehirEkran from './oyunlar/isimsehir-ekran.js?v=2';

export const OYUNLAR = [
  { ...kehanet.BILGI, renk: '#9fc8ff', motor: kehanet, ekran: kehanetEkran },
  { ...isimsehir.BILGI, renk: '#b8d660', motor: isimsehir, ekran: isimsehirEkran },
  { ...tanis.BILGI, renk: '#ec5a45', motor: tanis, ekran: tanisEkran },
  { ...cizbil.BILGI, renk: '#5b9cf0', motor: cizbil, ekran: cizbilEkran },
  { ...casus.BILGI, renk: '#f3b53a', motor: casus, ekran: casusEkran },
  { ...aynikafa.BILGI, renk: '#5fc0a8', motor: aynikafa, ekran: aynikafaEkran },
  { ...refleks.BILGI, renk: '#ec5a45', motor: refleks, ekran: refleksEkran },
  { ...hangisi.BILGI, renk: '#5b9cf0', motor: hangisi, ekran: hangisiEkran },
  { ...tabu.BILGI, renk: '#ec5a45', motor: tabu, ekran: tabuEkran },
  { ...vampir.BILGI, renk: '#e07a9a', motor: vampir, ekran: vampirEkran },
  { ...bomba.BILGI, renk: '#f3b53a', motor: bomba, ekran: bombaEkran },
  { ...sessiz.BILGI, renk: '#5b9cf0', motor: sessiz, ekran: sessizEkran },
  { ...bilgi.BILGI, renk: '#5fc0a8', motor: bilgi, ekran: bilgiEkran },
  { ...wordle.BILGI, renk: '#9fe3ad', motor: wordle, ekran: wordleEkran },
  { ...goz.BILGI, renk: '#ff9d6b', motor: goz, ekran: gozEkran },
  { ...okey101.BILGI, renk: '#f3b53a', motor: okey101, ekran: okey101Ekran },
  { ...amiral.BILGI, renk: '#4fa8d8', motor: amiral, ekran: amiralEkran },
  { ...palavra.BILGI, renk: '#b58cf0', motor: palavra, ekran: palavraEkran },
];

export function oyunBul(id) {
  return OYUNLAR.find((o) => o.id === id) || null;
}
