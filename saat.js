// Ortak saat: telefonların saati farklı olsa da süreler herkeste aynı işlesin.
// Paylaşılan her süre (başlangıç, bitiş, "simdi") Date.now() yerine suan() ile alınır.
// Farkı ag.js ölçer. Tek kopya kalsın diye her yerde aynı adla çağrılır: saat.js?v=1
let fark = 0;

export const suan = () => Date.now() + fark;
export function farkAyarla(ms) { if (Number.isFinite(ms)) fark = Math.round(ms); }
