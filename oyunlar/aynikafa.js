// "Aynı Kafa" oyun motoru.
// Herkes aynı soruya gizlice yazılı cevap verir. Aynı cevabı verenler gruplanır;
// bir gruptaki herkes (grup büyüklüğü - 1) puan alır. Farklı yazılmış aynı cevaplar
// sonuç ekranında elle birleştirilebilir ("elma" / "elmaa").

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'aynikafa',
  ad: 'Aynı Kafa',
  simge: '🧠',
  renk: '#ffb347',
  enAz: 2,
  enCok: 8,
  aciklama: 'Herkes gizlice yazar. Aynı cevabı verenler puan kapar!',
};

export const TUR_SECENEKLER = [6, 10, 15];

export const SORULAR = [
  'Bir meyve söyle', 'Bir renk söyle', 'Bir hayvan söyle', 'Bir şehir söyle', 'Bir futbol takımı söyle',
  'Kahvaltıda olmazsa olmaz bir şey', 'Bir dizi ya da film', 'Bir şarkıcı söyle', 'Bir süper kahraman söyle',
  'Okuldaki en sevilen ders', 'Bir tatlı söyle', 'Bir sebze söyle', 'Bir meslek söyle', 'Bir ülke söyle',
  '1 ile 10 arasında bir sayı', 'Haftanın bir günü', 'Bir içecek söyle', 'Telefonda en çok açılan uygulama',
  'Bir spor dalı söyle', 'Bir çiçek söyle', 'Bir müzik aleti söyle', 'Mutfakta bulunan bir şey',
  'Plajda görülen bir şey', 'Bir doğum günü hediyesi', 'Kırmızı bir şey', 'Soğuk bir şey', 'Bir kuş söyle',
  'Bir böcek söyle', 'Bir araba markası', 'Bir Türk yemeği', 'Bir fast food yemeği', 'Bir giysi söyle',
  'Bir okul eşyası', 'Gökyüzünde görülen bir şey', 'Uyumadan önce yapılan bir şey', 'Bir masal karakteri',
  'Bir çizgi film', 'Bir peynir çeşidi', 'Kışın giyilen bir şey', 'Bir burç söyle', 'Bir gezegen söyle',
  'Bir tatil yeri', 'İlk buluşma için bir yer', 'Bir kahve çeşidi', 'Sarı bir şey', 'Bir oyun söyle',
  'Bir sosyal medya uygulaması', 'Bir kuruyemiş', 'Çantada taşınan bir şey', 'Bir bayram yemeği',
  'Bir hayal mesleği', 'Bir korku filmi yaratığı', 'Yazın yapılan bir şey', 'Bir çorba çeşidi',
  'Banyoda bulunan bir şey', 'Bir pizza malzemesi', 'Bir dondurma çeşidi', 'Bir deniz canlısı',
  'Misafir gelince saklanan şey', 'Annenin en çok kurduğu cümle', 'Düğünde mutlaka çalan şarkı',
  'Babanın en çok kurduğu cümle', 'Evden çıkarken unutulan şey', 'Çekmecede mutlaka bulunan şey',
  'Buzdolabında hep bulunan şey', 'Evde en çok kaybolan şey', 'Her evde bulunan gereksiz şey',
  'Salonda mutlaka olan eşya', 'Yatağın yanında duran şey', 'Komşudan istenen şey', 'Balkonda duran şey',
  'Kapının önünde bırakılan şey', 'Elektrik kesilince ilk yapılan şey', 'Sabah uyanınca ilk bakılan şey',
  'Anahtar kaybolunca ilk bakılan yer', 'Dolapta hiç giyilmeyen ama atılmayan şey',
  'Birlikte yaşarken en çok kavga çıkaran şey', 'Misafire ilk ikram edilen şey', 'Yeni eve taşınınca ilk alınan şey',
  'Evde en çok vakit geçirilen oda', 'Evde hep açık kalan şey', 'Gece uyanınca yapılan şey',
  'Evde tek başınayken yapılan şey', 'Duşta yapılan şey', 'Komşunun en sinir bozan huyu',
  'Çay varsa yanında ... olur', 'Türk kahvesinin yanında verilen şey', 'Pilavın yanında ... olmazsa olmaz',
  'Annenin yaptığı en güzel yemek', 'Çorbaya eklenen şey', 'Tostun içinde olması gereken şey',
  'Yumurtayla yapılan yemek', 'Mutfakta en çok kullanılan baharat', 'Evde bozulunca en çok sinir bozan şey',
  'Ekmeğin üstüne sürülen şey', 'Hasta olunca yenen şey', 'Gece yarısı buzdolabından çıkan şey',
  'Gece geç saatte sipariş edilen yemek', 'Akşam yemeğinden sonra yapılan şey', 'Öğle yemeğinde yenen şey',
  'Sofrada ilk biten şey', 'Makarnanın üstüne eklenen şey', 'Salataya konan şey', 'Ev işlerinden en sevilmeyeni',
  'Mangalda pişirilen şey', 'Fırında pişirilen şey', 'Sabah en çok içilen şey', 'Tatlı canı çekince yenen şey',
  'Sınavdan önceki gece yapılan şey', 'Sınavdan hemen sonra yapılan şey', 'Öğretmenin en çok kurduğu cümle',
  'Okul kantininde alınan şey', 'Sıranın altında bulunan şey', 'Okuldaki en sıkıcı ders',
  'Ders sırasında gizlice yapılan şey', 'Ders çalışırken yapılan şey', 'Ödevi yapmama bahanesi',
  'Sınav haftasında en çok tüketilen şey', 'Teneffüste yapılan şey', 'Mezuniyette yapılan şey',
  'Yurt odasında olmazsa olmaz şey', 'Kütüphanede yapılan şey', 'Okulda en çok kaybolan şey',
  'Kalemlikte hep bulunan şey', 'Kampüste en çok vakit geçirilen yer', 'Okul servisinde yapılan şey',
  'Patrona söylenemeyen şey', 'Mesaiye kalınca yenen şey', 'Toplantıda yapılan şey',
  'İş yerinde ortak kullanılan şey', 'Ofiste en çok kaybolan şey', 'Maaş gelince ilk yapılan şey',
  'İş görüşmesinde sorulan soru', 'Çay molasında konuşulan şey', 'İş yerinde en çok bozulan makine',
  'Evden çalışırken yapılan şey', 'Emekli olunca yapılacak ilk şey', 'Pazartesi sabahı hissedilen şey',
  'İş arkadaşının en sinir bozucu huyu', 'Trafikte yapılan şey', 'Yolda en çok duyulan ses', 'Uzun yolda yenen şey',
  'Otobüste yapılan şey', 'Yolculukta oynanan oyun', 'Benzin istasyonunda alınan şey', 'Arabada hep bulunan şey',
  'Yola çıkmadan önce bakılan şey', 'Havalimanında beklerken yapılan şey', 'Dolmuşta söylenen cümle',
  'Taksi şoförünün sorduğu soru', 'Kırmızı ışıkta yapılan şey', 'Arabada tek başınayken yapılan şey',
  'Arabada en çok kavga çıkaran şey', 'Geç kalınca söylenen yalan', 'Valize konan ilk şey', 'Valizde unutulan şey',
  'Tatilde ilk yapılan şey', 'Tatilden alınan hediye', 'Otel kahvaltısında alınan şey',
  'Denize girmeden önce yapılan şey', 'Kamp ateşinin başında yapılan şey', 'Güneşten korunmak için kullanılan şey',
  'Fotoğrafta yapılan poz', 'Sahilde yürürken yenen şey', 'Otel odasında bulunan şey', 'Uçakta verilen şey',
  'Yılbaşı gecesi yenen şey', 'Kar yağınca yapılan şey', 'Tatil dönüşü hissedilen şey', 'Lunaparkta binilen şey',
  'Düğünde yenen şey', 'Düğünde en çok oynanan dans', 'Düğün daveti gelince ilk düşünülen şey', 'Düğünde en çok şikâyet edilen şey',
  'Düğüne giderken alınan hediye', 'Düğünde en çok ağlayan kişi', 'Düğün pastasının üstünde olan şey',
  'Eve gelince ilk yapılan şey', 'Evlenme teklifi için en klişe yer', 'Mahallede mutlaka olan dükkân',
  'Bakkaldan alınan şey', 'Mahallede herkesin tanıdığı kişi', 'Pazardan alınan şey', 'Sokakta en çok görülen hayvan',
  'Apartmanda en çok duyulan ses', 'Apartman toplantısında konuşulan şey', 'Komşuya götürülen şey',
  'Parkta yapılan şey', 'Berberde konuşulan şey', 'Pastaneden alınan şey', 'Kırtasiyeden alınan şey',
  'Merdivende komşuyla yapılan konuşma', 'Akşam televizyonda izlenen şey', 'Reklam arasında yapılan şey',
  'Dizilerde mutlaka olan sahne', 'Maçta bağırılan şey', 'Film izlerken yenen şey',
  'Kumandada en çok basılan tuş', 'Yeşilçam filminde mutlaka olan sahne',
  'Televizyonda sürekli tekrar gösterilen film', 'Film seçerken bakılan şey', 'Gece üçte telefonda yapılan şey',
  'Mesajlaşırken en çok yazılan kelime', 'Mesaj atıp cevap gelmeyince yapılan şey', 'Şarj yüzde bire düşünce yapılan şey',
  'Ekran görüntüsü alınan şey', 'Telefonda en çok izlenen video türü', 'Hikâyede paylaşılan şey',
  'Telefonda en çok yer kaplayan şey', 'İnternet kesilince yapılan şey', 'Sosyal medyada en çok sinir bozan şey',
  'Grup sohbetinde en çok atılan şey', 'Şifre olarak en çok kullanılan şey', 'Tamam yerine yazılan şey',
  'Merhaba yerine yazılan şey', 'Annenin telefonda kayıtlı olduğu isim', 'Çocukken sokakta oynanan oyun',
  'Çocukken yenen abur cubur', 'Çocukken en çok korkulan şey', 'Çocukken saklanılan yer',
  'Çocukken en çok duyulan tehdit', 'Bayram harçlığıyla alınan şey', 'Çocukken biriktirilen şey',
  'Babaannenin dolabında hep bulunan şey', 'Çocukken en çok istenen oyuncak', 'Çocukken verilen ceza',
  'Çocukken yaz tatilinde yapılan şey', 'Maç izlerken yenen şey', 'Spor salonunda yapılan şey',
  'Halı saha maçından sonra yapılan şey', 'Gelmiş geçmiş en iyi futbolcu', 'Beden dersinde yapılan şey',
  'Spora başlamayı erteleme bahanesi', 'Havuza girerken takılan şey', 'Yağmur yağınca yapılan şey',
  'Aşırı sıcakta yapılan şey', 'Üşüyünce içilen şey', 'Hava güzelken yapılan şey', 'Gök gürleyince yapılan şey',
  'Hava durumunda en çok bakılan şey', 'Sonbaharda yerde görülen şey', 'Bahar gelince yapılan şey',
  'Yaz akşamı yenen şey', 'Rüzgârda uçan şey', 'Marketten plansız alınan şey', 'Marketin kasasında satılan şey',
  'İndirimde alınan şey', 'Alışveriş merkezinde yapılan şey', 'Online alışverişte iade edilen şey',
  'Alışveriş listesinde unutulan şey', 'Alışverişte pişman olunan şey', 'Yeni bir şey alınca ilk yapılan şey',
  'Telefon alırken en çok bakılan özellik', 'Ev kiralarken en çok bakılan şey', 'Utanınca yapılan şey',
  'Heyecanlanınca olan şey', 'Sinirlenince yapılan şey', 'Üzgünken yapılan şey', 'Mutlu olunca yapılan şey',
  'Korkunca yapılan şey', 'Pişman olunca söylenen cümle', 'Birini özleyince yapılan şey', 'Yalan söylerken yapılan şey',
  'Şaşırınca söylenen kelime', 'Âşık olunca değişen şey', 'Kırgınken söylenen cümle', 'Sevgiliye söylenen lakap',
  'Küsünce yapılan şey', 'Barışırken söylenen şey', 'Sinirlenen birine söylenen cümle', 'Çok yorgunken yapılan şey',
  'Saatlerin nasıl geçtiği anlaşılmayan şey', 'Hayvanat bahçesinde ilk gidilen kafes', 'En çok korkulan hayvan',
  'Evcil hayvana verilen isim', 'Hayvan olsaydın hangisi olurdun', 'En sevimli hayvan', 'En sinir bozan canlı',
  'Doktorun en çok sorduğu soru', 'Berberin sorduğu soru', 'Garsonun söylediği ilk cümle', 'En yorucu meslek',
  'En çok para kazanan meslek', 'Kıyafetiyle tanınan meslek', 'Eczaneden alınan şey',
  'Hastane bekleme salonunda yapılan şey', 'Hıçkırık tutunca yapılan şey', 'Baş ağrısına iyi gelen şey',
  'Yaz denince akla gelen şey', 'Kış denince akla gelen şey', 'Aşk denince akla gelen şey',
  'Para denince akla gelen şey', 'İstanbul denince akla gelen şey', 'İzmir denince akla gelen şey',
  'Karadeniz denince akla gelen şey', 'Doğum günü denince akla gelen şey', 'Okul denince akla gelen şey',
  'Hastane denince akla gelen şey', 'Türkiye denince akla gelen şey', 'Cuma akşamı yapılan şey',
  'Pazar akşamı hissedilen şey', 'Cumartesi sabahı yapılan şey', 'Sevgililer Günü hediyesi',
  'Telefonu açınca söylenen ilk kelime', 'Hayatı en çok kolaylaştıran icat', 'Mavi bir şey', 'Yeşil bir şey',
  'Beyaz bir şey', 'Siyah bir şey', 'Acı bir şey', 'Ekşi bir şey', 'Sıcak bir şey', 'Yuvarlak bir şey',
  'Yumuşak bir şey', 'Kokusu güzel olan şey', 'Kötü kokan şey', 'Pahalı bir şey', 'Hızlı bir şey',
  'Cüzdanda hep bulunan şey', 'Kâbusta görülen şey', 'Yemek yapmayı bilmeyenin yaptığı yemek', 'Yurt dışına çıkınca özlenen şey',
  'Restoranda yemekten önce istenen şey', 'Doğum günü kutlanan yer', 'Kafede en çok sipariş edilen tatlı',
  'Kafede içilen soğuk içecek', 'Issız adaya götürülecek şey', 'Piyangodan para çıksa alınacak ilk şey',
  'Hayalindeki evde olması gereken şey', 'Teşekkür edince verilen cevap', 'Büyüklerin en çok kurduğu cümle',
  'Parayla alınamayan şey', 'Asansörde yapılan şey', 'Kapı çalınca yapılan şey',
  'Sokakta tanıdık biri görülünce yapılan şey', 'Konserde yapılan şey', 'Alarm çalınca yapılan şey',
  'Her mevsim giyilen şey', 'Ceketin cebinde unutulan şey', 'Hediye olarak gelen ama sevilmeyen şey',
  'Sürekli ertelenen şey', 'Yılbaşında verilen karar', 'Misafirken en çok söylenen cümle',
  'Arkadaşa ödünç verilip geri gelmeyen şey', 'Arkadaşın evine giderken götürülen şey', 'Ev partisinde bulunan şey',
  'Arkadaşlarla buluşunca ilk sorulan şey', 'Ne yiyelim sorusuna verilen cevap', 'Hesap gelince yapılan şey',
  'Oyun gecesinde yenen şey', 'Oyun oynarken kavga çıkaran şey', 'Kaybedince söylenen cümle',
  'Sevgilide en çok sinir bozan şey', 'Bir film türü söyle', 'Bir kart oyunu söyle', 'Bir çikolata markası söyle',
  'Bir market zinciri söyle', 'Bir giyim markası söyle', 'Bir yemek sipariş uygulaması söyle',
  'Bir ayakkabı markası söyle', 'Bir pasta çeşidi söyle', 'Bir kebap çeşidi söyle', 'Bir hamur işi söyle',
  'Bir sokak lezzeti söyle', 'Bir meze söyle', 'Bir ağaç söyle', 'Bir dağ söyle', 'Bir futbolcu söyle',
  'Bir süper güç söyle', 'Bir mobilya söyle', 'Bir beyaz eşya söyle', 'Bir banka söyle', 'Bir kargo firması söyle',
  'Bir TV kanalı söyle', 'Bir baharat söyle', 'Bir yabancı şarkıcı söyle', 'Bir yarışma programı söyle',
  'Sinemada yan koltuktaki kişinin sinir bozan huyu', 'Yemeğin tadına bakınca söylenen şey',
  'Telefonu kapatmadan önce söylenen şey', 'Telefonla en çok fotoğrafı çekilen şey', 'Bayat ekmekten yapılan şey',
  'Hocaya en çok sorulan soru', 'Kendine ödül olarak alınan şey', 'Başın belaya girince aranan kişi',
  'Buluşmaya hazırlanırken yapılan şey', 'İlk buluşmada konuşulan konu', 'Telefona gelince sinir bozan arama',
  'Nasılsın sorusuna verilen cevap', 'Uzun zamandır görüşmeyen birine söylenen şey',
];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { turSayisi: 10 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const katilimcilar = oyuncular.map((o) => o.id);
  Object.assign(s, {
    faz: 'yaz',
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sorular: karistir(SORULAR).slice(0, s.ayar.turSayisi),
    tur: 0,
    cevaplar: {},
    puan: Object.fromEntries(katilimcilar.map((id) => [id, 0])),
    gecmis: [],
  });
}

// Karşılaştırma için sadeleştir: küçük harf, şapkasız, noktalama ve boşluk yok.
export function sade(metin) {
  return String(metin)
    .toLocaleLowerCase('tr-TR')
    .replace(/[âà]/g, 'a').replace(/[îì]/g, 'i').replace(/[ûù]/g, 'u')
    .replace(/[^0-9a-zçğıöşü]/g, '');
}

export function cevapVer(s, id, metin, mevcutlar) {
  if (s.faz !== 'yaz') throw new Error('Bu soru kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const temiz = String(metin || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!sade(temiz)) throw new Error('Bir şey yazmalısın 🙂');
  if (s.cevaplar[id] === temiz) return false;
  s.cevaplar[id] = temiz;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && s.cevaplar[k] === undefined);
  if (bekleyen.length === 0) ac(s);
}

export function ac(s) {
  if (s.faz !== 'yaz') return false;
  const gruplar = {};
  for (const id of s.katilimcilar) {
    const c = s.cevaplar[id];
    if (c === undefined) continue;
    (gruplar[sade(c)] ??= []).push(id);
  }
  s.gecmis.push({
    soru: s.sorular[s.tur],
    cevaplar: { ...s.cevaplar },
    gruplar: Object.values(gruplar).sort((a, b) => b.length - a.length),
  });
  puanHesapla(s);
  s.faz = 'sonuc';
}

export function puanHesapla(s) {
  for (const id of s.katilimcilar) s.puan[id] = 0;
  for (const g of s.gecmis) for (const grup of g.gruplar) for (const id of grup) s.puan[id] += grup.length - 1;
}

// Son turdaki iki grubu "aslında aynı cevap" diye birleştir. Gruplar sıra numarasıyla değil,
// içindeki oyuncu kimlikleriyle tanınır: biri daha önce davrandıysa sıra kayar, yanlış gruplar birleşmesin.
export function birlestir(s, a, b) {
  if (s.faz !== 'sonuc') return false;
  const g = s.gecmis[s.gecmis.length - 1];
  const bul = (ids) => g.gruplar.findIndex((gr) => gr.join() === ids.join());
  const i = bul(a), j = bul(b);
  if (i < 0 || j < 0) throw new Error('Cevaplar az önce değişti, tekrar dene.');
  if (i === j) return false;
  const yeni = [...g.gruplar[i], ...g.gruplar[j]];
  g.once = g.gruplar; // yalnız son birleştirme geri alınır
  g.gruplar = g.gruplar.filter((_, k) => k !== i && k !== j);
  g.gruplar.push(yeni);
  g.gruplar.sort((x, y) => y.length - x.length);
  puanHesapla(s);
}

// birlesen: geri alınmak istenen birleştirmenin oluşturduğu gruplar (ekranda görülen hal).
export function geriAl(s, gorulen) {
  if (s.faz !== 'sonuc') return false;
  const g = s.gecmis[s.gecmis.length - 1];
  if (!g.once || JSON.stringify(g.gruplar) !== JSON.stringify(gorulen)) return false;
  g.gruplar = g.once;
  delete g.once;
  puanHesapla(s);
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  delete s.gecmis[s.gecmis.length - 1].once;
  s.tur++;
  s.cevaplar = {};
  s.faz = s.tur >= s.sorular.length ? 'bitti' : 'yaz';
}

// En çok eşleşen ikililer
export function ikililer(s) {
  const sayac = {};
  for (const g of s.gecmis) {
    for (const grup of g.gruplar) {
      for (let a = 0; a < grup.length; a++) {
        for (let b = a + 1; b < grup.length; b++) {
          const k = [grup[a], grup[b]].sort().join('|');
          sayac[k] = (sayac[k] || 0) + 1;
        }
      }
    }
  }
  return Object.entries(sayac).map(([k, n]) => ({ ikili: k.split('|'), n })).sort((x, y) => y.n - x.n);
}
