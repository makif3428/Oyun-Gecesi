// "Hangisi Daha Olası?" oyun motoru. Puan yok; amaç gülmek ve masanın kararını görmek.
// İki soru tipi var:
//   kim  → "Kim … ?" Herkes masadan birini oylar (kendini de seçebilir).
//   yada → İki seçenek. Herkes birini seçer.
// Oyun sonunda herkesin kazandığı "unvanlar" ve en sıra dışı kişi gösterilir.

import { karistir } from '../yardim.js';

export const BILGI = {
  id: 'hangisi',
  ad: 'Hangisi Daha Olası?',
  simge: '🤔',
  renk: '#c77dff',
  enAz: 2,
  enCok: 8,
  aciklama: '"Kim ilk zombi olur?" Masada oylayın, sonuçlar ortaya dökülsün.',
};

export const TUR_SECENEKLER = [8, 12, 20];
export const MODLAR = [
  ['karisik', '🎲 Karışık'],
  ['kim', '👉 Kim daha olası?'],
  ['yada', '⚖️ Ya da'],
];

export const KIM = [
  'Zombi kıyametinde ilk kim ölür?', 'Kim en geç uyanır?', 'Gizlice en çok dizi izleyen kim?', 'Kim bir gün ünlü olur?',
  'Issız adada en uzun kim hayatta kalır?', 'En çok kim kaybolur?', 'En kötü yemeği kim yapar?', 'Telefonunu en çok kim kaybeder?',
  'En çok fotoğraf çeken kim?', 'Bir bilgi yarışmasında büyük ödülü kim kazanır?', 'En çok kim güler?', 'En kolay kim kandırılır?',
  'Kim ilk evlenir?', '10 yıl sonra en zengin kim olur?', 'Korku filminde ilk çığlığı kim atar?', 'En çok sesli mesajı kim atar?',
  'En uzun duşu kim alır?', 'Karaokede mikrofonu kim bırakmaz?', 'Bir sırrı en hızlı kim ağzından kaçırır?', 'Tartışmayı asla kaybetmeyen kim?',
  'En çok emoji kullanan kim?', 'Son lokmayı kim yer?', 'Yolda yabancıyla sohbete kim başlar?', 'Parayı en hızlı kim harcar?',
  'En çok kim uyur?', 'Kim bir gün astronot olur?', 'Yanlış kişiye mesaj atan kim olur?', 'Doğum günlerini kim unutur?',
  'Bir hayvanat bahçesinden hayvan kaçırmaya kim kalkar?', 'Kim kendi düğününe geç kalır?', 'Grubun annesi / babası kim?', 'En iyi sevgili kim olur?',
  'Hesap gelince tuvalete kim kaçar?', '"5 dakikaya oradayım" deyip hâlâ evde olan kim?', 'Kim eski sevgilisinin hikâyesine yanlışlıkla kalp atar?',
  'Garsona "size de afiyet olsun" diyen kim?', '"Ben sonra atarım" deyip hiç atmayan kim?', 'İndirimde ihtiyacı olmayan şeyi kapan kim?',
  'Sepeti doldurup hiçbirini satın almayan kim?', 'Cebinde yıllarca bozuk para taşıyan kim?', 'Maaştan üç gün sonra parasız kalan kim?',
  'Pazarda satıcıyla en uzun pazarlığı kim yapar?', 'Gelen kargoyu kimseye göstermeden saklayan kim?', 'Hesap bölünürken "ben sadece çorba içtim" diyen kim?',
  'Borç verip bir daha sormayan kim?', 'Marketten "sadece ekmek alacağım" deyip dolu poşetle çıkan kim?', 'Kullanmadığı aboneliği yıllarca ödemeye devam eden kim?',
  'Başkasının tabağından habersizce çalan kim?', 'Menüye yarım saat bakıp hep aynısını söyleyen kim?', '"Acı olmasın" deyip sonra acıdan ağlayan kim?',
  'Bayat ekmeği bile çöpe atmayan kim?', 'Gece 3\'te buzdolabının önünde yakalanan kim?', 'Çayı en demli içen kim?',
  'Mutfağı savaş alanına çeviren kim?', 'Dondurmasını hemen bitirip herkesinkine göz diken kim?', 'Tuzluğu elinden bırakmayan kim?',
  'Kahvaltıda son zeytini alan kim?', 'Kuryeyi kapıda en çok bekleten kim?', 'Güzel bir lokanta için yolu uzatmaya hazır olan kim?',
  'Yemeği ilk bitirip herkesin tabağına bakan kim?', 'Navigasyon varken yolu şaşıran kim?', 'Otobüste uyuyup son durakta uyanan kim?',
  'Arabada şarkıyı en yüksek sesle söyleyen kim?', 'Park yeri ararken sinir krizi geçiren kim?', 'Uçuştan üç saat önce havalimanında bekleyen kim?',
  'Uzun yolda sürücüye en çok tarif veren kim?', 'Mola isteyip herkesi yarım saat bekleten kim?', 'Scooter\'dan ilk düşecek kim?',
  'Taksiciyle en uzun sohbete giren kim?', '"Kestirme biliyorum" deyip herkesi daha uzun yola sokan kim?', 'Sinemada filme en son gelip herkesin önünden geçen kim?',
  'Telefonu şarja takmadan %1\'e kadar götüren kim?', 'Galerisinde 14 bin fotoğrafı olup hiçbirine bakmayan kim?', 'Mesajı okuyup cevap vermeyi unutan kim?',
  'Grubu sessize alıp 400 mesaj biriktiren kim?', 'Zil sesini herkesin duyacağı kadar açık tutan kim?', 'Gece 2\'de "uyudun mu?" diye yazan kim?',
  'Elinde telefonla telefonunu arayan kim?', 'Hikâye atıp beş dakikada silen kim?', 'Telefon çalarken ekrana bakıp "açsam mı?" diye düşünen kim?',
  'Ekranı kırık telefonla aylarca gezen kim?', 'Aynı fotoğrafı 40 kez çekip ilkini seçen kim?', 'Gelen mesajı arkadaşlarına ekran görüntüsüyle yorumlatan kim?',
  'Mesajı yazıp silip tekrar yazan kim?', 'Aramaya mesajla dönen kim?', 'Telefonunu masaya hep ters koyan kim?',
  'Ödevi son 10 dakikada yapan kim?', 'Sınav gecesi sabaha kadar ders çalışan kim?', 'Toplantıda kamerayı kapatıp uyuyan kim?',
  'Not tutmadan derse girip ödünç not isteyen kim?', 'Yoklamada arkadaşı yerine "burada" diyen kim?', 'Mezuniyette ilk ağlayan kim?',
  'İş görüşmesinde fazla dürüst olup işi kaçıran kim?', 'Patronuna yanlışlıkla "canım" diyen kim?', 'İşe ilk gelip son çıkan kim?',
  'Resmî yazışmaya yanlışlıkla emoji koyan kim?', 'Kopya çekerken ilk yakalanan kim?', 'Sunumu heyecandan hızlandırıp erken bitiren kim?',
  'Alarmı beş kez erteleyip koşarak çıkan kim?', 'Spor salonu üyeliği alıp ayda bir giden kim?', 'Toplantıda "kısaca bir şey ekleyeyim" deyip yarım saat konuşan kim?',
  'Annesiyle telefonda en uzun konuşan kim?', 'Aile grubuna yanlışlıkla özel mesaj atan kim?', 'Bayramda annesinden en çok yemek paketi alan kim?',
  'Bayramda "ne zaman evleniyorsun?" sorusundan sıvışan kim?', 'Kardeşiyle en sık kapışan kim?', 'Babasının esprilerini aynen tekrarlayan kim?',
  'Annesinin aramasını ilk çalışta açmayan kim?', 'Çocukken en çok "ben yapmadım" diyen kim?', 'Eve geç gelince en iyi bahaneyi bulan kim?',
  'Aile grubuna sabahları çiçekli günaydın atan kim?', 'Evde sessizce herkesin işini toplayan kim?', 'Sofradan kalkıp bulaşıktan sıvışan kim?',
  'Düğünde pisti ilk açan kim?', 'Düğünde tanımadığı biriyle arkadaş olan kim?', 'Düğünde konuşmalar sırasında ağlayan kim?',
  'Düğünde fotoğrafçıya en çok poz veren kim?', 'Nikâh şahidi olup imzayı yanlış yere atan kim?', 'Gelin çiçeğini kapmak için herkesi ezip geçen kim?',
  'Düğünden en son çıkan kim?', 'Evlilik teklifini en tuhaf yoldan yapacak kim?', 'Kendi düğününde şarkı listesini kimseye bırakmayan kim?',
  'Evlenince televizyon kumandasını kimseye vermeyen kim?', 'Tatilde valizi son dakikada toplayan kim?', 'Otelde kahvaltı büfesinden cebine bir şey sıkıştıran kim?',
  'Tatilde herkesi sabah 7\'de uyandıran kim?', 'Tatilde güneş kremini unutan kim?', 'Çadırda gece ilk korkan kim?',
  'Yabancı ülkede dil bilmeden en rahat idare eden kim?', 'Tatil planını tabloya dökecek kim?', 'Havalimanında hediye almayı hatırlayıp panikleyen kim?',
  'Kamp ateşinde en ürkütücü hikâyeyi uyduran kim?', 'Denizde en uzağa yüzen kim?', 'Havuz kenarında hiç suya girmeyen kim?',
  'Pasaportunu evde unutan kim?', 'Maçta hakeme en çok bağıran kim?', 'Halı sahada zorla kaleye sokulacak kim?',
  'Koşuya başlayıp ilk haftada bırakan kim?', 'Topu kimseye vermeyen kim?', 'Spor ayakkabıyı sadece şıklık için giyen kim?',
  'Maç günü şans için aynı tişörtü giyen kim?', 'Masa tenisinde kaybedince masayı suçlayan kim?', 'Yürüyüşte ilk "dönelim mi?" diyen kim?',
  'Egzersiz videosunu açıp sadece izleyen kim?', 'Takımı kaybedince üç gün konuşulmayan kim?', 'Elektrikler kesilince ilk paniğe kapılan kim?',
  'Asansörde mahsur kalınca herkesi sakinleştiren kim?', 'Böcek görünce odadan ilk çıkan kim?', 'Anahtarı içeride bırakıp kapıyı kapatan kim?',
  'Gece evde ses duyunca bakmaya giden kim?', 'Yangın alarmı çalınca ne yapacağını bilemeyip telefonunu arayan kim?', 'Yolda lastik patlayınca ne yapacağını bilen kim?',
  'Sınavda kalemi bitip "bir tane verir misin" diyen kim?', 'Wi-Fi gidince modemi ilk çekip takan kim?', 'Kriz anında espriyle ortamı bozan kim?',
  'Yolda kalan birine ilk yardıma koşan kim?', 'Ağaçta mahsur kalan kediyi kurtarmak için tırmanan kim?', 'Kırılan dolap kapısını "ben yaparım" deyip daha kötü yapan kim?',
  'Çocukken evden kaçma planı yapan kim?', 'Çocukken en çok belaya karışan kim?', 'Çocukken bakkala gidip para üstünü unutan kim?',
  'Çocukken oyunda kaybedince eve giden kim?', 'Çocukken karne gününden en çok korkan kim?', 'Çocukken saklambaçta saklanıp unutulan kim?',
  'Çocukken görünmez arkadaşı olan kim?', 'Çocukken duvarı karalayıp kardeşine yıkan kim?', 'Çocukken yaptığı yaramazlığı ailesi hâlâ bilmeyen kim?',
  'Çocukken hasta numarası yapıp okuldan kalan kim?', 'Çocukluk çizgi filmlerini hâlâ izleyen kim?', 'Çocukluk oyuncağını hâlâ saklayan kim?',
  'Kapıyı kilitleyip geri dönüp kontrol eden kim?', 'Aynı şarkıyı günlerce döndüren kim?', 'Işığı kapatmayı hep unutan kim?',
  'Bir kelimeyi sürekli tekrar eden kim?', 'Dizinin sezonunu bir gecede bitiren kim?', 'Kitabı yarım bırakıp yenisine başlayan kim?',
  'Saatini hep 5 dakika ileri kuran kim?', 'Çayı koyup soğuyana kadar unutan kim?', 'Eve gelince kıyafetlerini koltuğa yığan kim?',
  'Masasında fincan kolonisi kuran kim?', '"Bir dakika" deyip bir saat geçiren kim?', '"Bugün erken yatacağım" deyip gece 3\'te yatan kim?',
  'Kendi söylediğine kendisi gülen kim?', 'Başkasının cümlesini bitiren kim?', 'Bulaşığı lavaboda biriktiren kim?',
  'Sabah yatağını mutlaka toplayan kim?', 'Gizli yeteneği olup kimseye göstermeyen kim?', 'Elindekilerle doğaçlama yemek yapıp şaşırtan kim?',
  'Bozulan aleti beş dakikada tamir eden kim?', 'Yeni oyunu kural okumadan çözen kim?', 'Dans yarışmasına çıksa herkesi şaşırtacak kim?',
  'Üç ayda yeni bir dil öğrenebilecek kim?', 'Stand-up yapsa salonu güldürecek kim?', 'Blöf yaparken yüzü hiç oynamayan kim?',
  'Çadırı en hızlı kuran kim?', 'Sahnede korkmadan şarkı söyleyecek kim?', 'Kitap yazsa en çok satacak kim?',
  'Çocuklarla en iyi anlaşan kim?', 'Hayvanlarla en iyi anlaşan kim?', 'Piyango çıksa kimseye söylemeyecek kim?',
  'Bir gün görünmez olsa en saçma şeyi yapacak kim?', 'Zaman makinesi bulsa ilk iş bir şeyi bozacak kim?', 'Bir yarışma programına girse ilk elenecek kim?',
  'Telefonsuz bir haftada ilk pes edecek kim?', 'Dünyanın son günü olsa en tuhaf şeyi yapacak kim?', 'Gizli ajan olsa ilk görevde yakalanacak kim?',
  'Soygun filminde ekibin beyni olacak kim?', 'Hayalet olsa arkadaşlarını en çok korkutan kim?', 'İki yere birden söz verip ikisine de geç kalan kim?',
  '"Nereye gidelim?" diyene hep "fark etmez" diyen kim?', 'Buluşmayı son dakika iptal eden kim?', 'Grup fotoğrafında hep gözü kapalı çıkan kim?',
  'Tartışırken konuyu dağıtıp başka yere götüren kim?', 'Arkadaşının yeni arkadaşını ilk süzen kim?', 'Oyun gecesinde kural tartışması çıkaran kim?',
  'Oyunda kaybedince "bir tur daha" diyen kim?', 'Oyun gecesinde hile yapmaya kalkan kim?', 'Sır tutacağına en çok güvenilen kim?',
  'Hediye almayı hep son güne bırakan kim?', 'Ev sahibi olsa en çok misafir ağırlayan kim?',
];

export const YADA = [
  ['Uçabilmek', 'Görünmez olmak'], ['Hep sıcak', 'Hep soğuk'], ['Deniz', 'Dağ'], ['Kedi', 'Köpek'], ['Çay', 'Kahve'],
  ['Geçmişe gitmek', 'Geleceğe gitmek'], ['Bir ay internetsiz', 'Bir yıl tatlısız'], ['Sabahçı olmak', 'Gece kuşu olmak'],
  ['Film', 'Dizi'], ['Pizza', 'Döner'], ['Yaz', 'Kış'], ['Şehirde yaşamak', 'Köyde yaşamak'],
  ['Herkesin aklını okumak', 'Hiç yalan söyleyememek'], ['Ünlü olmak', 'Zengin olmak'], ['Tek başına tatil', 'Kalabalık tatil'],
  ['Sınırsız yemek', 'Sınırsız uyku'], ['Hayvanlarla konuşmak', 'Bütün dilleri konuşmak'], ['Önce kitabını okumak', 'Önce filmini izlemek'],
  ['Mesajlaşmak', 'Telefonla konuşmak'], ['Plaj tatili', 'Şehir turu'], ['Konser', 'Maç'], ['Tatlı', 'Tuzlu'],
  ['Bir gün hiç konuşamamak', 'Bir gün hiç susamamak'], ['Erken kalkıp spor', 'Geç kalkıp kahvaltı'],
  ['Her yere 10 dk geç kalmak', 'Her yere 1 saat erken gitmek'], ['Sürpriz parti', 'Planlı kutlama'],
  ['Arama geçmişin okunsun', 'Galerin projeksiyona yansısın'], ['Ekran süren herkese görünsün', 'Konum geçmişin herkese görünsün'],
  ['Ortaokul günlüğün yüksek sesle okunsun', 'Lise paylaşımların yeniden ortaya çıksın'], ['Herkesin önünde sana şarkı söylenmesi', 'Doğum gününde kimsenin aramaması'],
  ['Yanlış kişiye "seni özledim" atmak', 'Sesli mesajını yanlışlıkla gruba atmak'], ['Toplantıda yanlışlıkla ekranını paylaşmak', 'Toplantıda mikrofonu açık unutmak'],
  ['Konuşmaların alt yazılı çıksın', 'Girdiğin her yerde fon müziği çalsın'], ['Yalan söyleyince burnun uzasın', 'Yalan söyleyince hıçkırığın tutsun'],
  ['Eski sevgilinin düğününe gitmek', 'Eski sevgilinle aynı otelde kalmak'], ['Telefonunu bir günlüğüne annene vermek', 'Telefonunu bir günlüğüne patronuna vermek'],
  ['Maaşın iki katı, hiç izin yok', 'Maaşın yarısı, haftada 3 gün çalış'], ['Bir milyon lira ama bir yıl telefonsuz', 'Yarım milyon lira, telefonun yanında'],
  ['Ömür boyu bedava uçak bileti', 'Ömür boyu bedava market alışverişi'], ['Sevmediğin işte çok kazan', 'Sevdiğin işte az kazan'],
  ['Yakın arkadaşın patronun olsun', 'Hiç anlaşamadığın biri iş arkadaşın olsun'], ['Her yıl büyük zam ama stres bitmesin', 'Maaş hep aynı ama iş sakin geçsin'],
  ['Mülakatta dürüst olup işi kaçırmak', 'Mülakatta abartıp işi kapmak'], ['Kendi işini kurup batma riskiyle yaşamak', 'Güvenli işte emekli olana kadar kalmak'],
  ['İşe 5 dakika ama maaş düşük', 'İşe 2 saat ama maaş yüksek'], ['Haftada 4 gün, günde 10 saat', 'Haftada 5 gün, günde 8 saat'],
  ['Gürültülü açık ofiste çalışmak', 'Evden çalışıp günlerce kimseyi görmemek'], ['Her gün kısa toplantı', 'Haftada tek toplantı ama 5 saat'],
  ['Bütün sınavlar sözlü olsun', 'Bütün sınavlar sürpriz olsun'], ['Her sınavdan 70 almak', 'Yarısından 100, yarısından 40 almak'],
  ['Ödevi erken bitirip huzursuz olmak', 'Son geceye bırakıp yetiştirmek'], ['Telefonun şarjı hep %10\'da kalsın', 'Telefonun ekranı hep çatlak olsun'],
  ['Bir yıl sadece emojiyle yazışmak', 'Bir yıl sadece sesli mesajla yazışmak'], ['Bütün fotoğraflarını kaybetmek', 'Bütün rehberini kaybetmek'],
  ['Son model telefon, yavaş internet', 'Eski telefon, ışık hızında internet'], ['Sosyal medyadan tamamen çıkmak', 'Sosyal medyada sadece izlemek, hiç paylaşmamak'],
  ['Telefonu havuza düşürmek', 'Telefonu sokakta çaldırmak'], ['Bildirimler hep açık kalsın', 'Telefon her gece 10\'da kilitlensin'],
  ['Ömür boyu acı yememek', 'Ömür boyu tatlı yememek'], ['Yemeğin hep soğuk gelsin', 'Yemeğin hep fazla tuzlu gelsin'],
  ['Her gün ev yemeği ama yapan sen ol', 'Her gün dışarıda ama hep aynı yer'], ['Arkadaşının kötü yemeğini bitirmek', '"Tuzu fazla olmuş" deyip kırmak'],
  ['Hesabı kuruşu kuruşuna bölmek', 'Hesabı sırayla ödemek, bazen fazla vermek'], ['Herkesinki gelsin, seninki 20 dk sonra', 'Seninki ilk gelsin, herkes seni izlesin'],
  ['Bir ay sadece ev yemeği', 'Bir ay sadece sipariş'], ['Kahvaltının ortasında çay bitsin', 'Kahvaltının ortasında ekmek bitsin'],
  ['Herkes tabağına çatal uzatsın', 'Herkes kendi tabağını yesin, kimse paylaşmasın'], ['Her yere bisikletle, yağmurda da', 'Her yere toplu taşımayla, kalabalıkta da'],
  ['Arabayla trafikte 2 saat', 'Otobüste ayakta 1 saat'], ['Uçakta 10 saat yanındaki sürekli konuşsun', 'Uçakta 10 saat hiç eğlence olmasın'],
  ['Valizin bir gün geç gelsin', 'Uçuşun 5 saat rötar yapsın'], ['Yeni şehirde navigasyonsuz kaybolmak', 'Navigasyon var ama telefon %2'],
  ['Hep yağmur ama trafik yok', 'Hep güneş ama trafik bitmesin'], ['Arabada hep aynı şarkı', 'Arabada hep radyo reklamı'],
  ['Uzun yolda hep sen sürmek', 'Uzun yolda hep ön koltukta tarif verip suçlanmak'], ['Anneannen her gün arasın', 'Anneannen sürpriz kapına gelsin'],
  ['Aile grubundaki her mesaja cevap vermek', 'Aile grubundan çıkıp herkesi kırmak'], ['Bayramda herkesin evlilik sorusunu yanıtlamak', 'Bayramda bütün bulaşığı yıkamak'],
  ['Annenin 100 poz fotoğrafına katlanmak', 'Babanın telefonunu 10. kez düzeltmek'], ['Ailen arkadaşlarına çocukluk fotoğraflarını göstersin', 'Arkadaşların ailenle seni konuşsun'],
  ['Kardeşinle aynı odayı paylaşmak', 'Ailenle aynı evde 5 yıl daha kalmak'], ['Düğününde sürpriz konuşma yapılsın', 'Düğününde sürpriz dans istensin'],
  ['Kalabalık büyük düğün', '10 kişilik sade nikâh'], ['Düğünde 3 saat fotoğraf çekimi', 'Düğünde 3 saat konuşma dinlemek'],
  ['Eski sevgiliyle aynı masaya düşmek', 'Hiç tanımadığın bir masaya düşmek'], ['Teklifi herkesin önünde yapmak', 'Teklifi sadece ikiniz'],
  ['En yakın arkadaşının nikâh şahidi olmak', 'En yakın arkadaşının düğününde konuşma yapmak'], ['Tatilde saat saat plan', 'Tatilde hiç plan yok'],
  ['Tatilde yağmur ama muhteşem otel', 'Tatilde güneş ama vasat otel'], ['Yılda bir uzak ülke', 'Yılda dört yakın şehir'],
  ['Tatilde telefon tamamen kapalı', 'Tatilde her gün 1 saat iş maili'], ['Bir ay çadırda yaşamak', 'Bir ay aynı otel odasında kalmak'],
  ['Sevgilinin ailesiyle bir hafta tatil', 'Sevgilinin arkadaşlarıyla bir hafta tatil'], ['Sadece sırt çantasıyla tatil', 'Dev bavul, her ihtimale hazır'],
  ['Maratonu yürüyerek bitirmek', 'Bir maçta 90 dakika kalecilik'], ['Her sabah 6\'da koşmak', 'Her akşam 10\'da spor salonu'],
  ['Takımın şampiyon olsun ama maçı izleyemeyesin', 'Takımın küme düşsün ama her maça gidebilesin'], ['Her sporda ortalama olmak', 'Tek sporda dünya birincisi olmak'],
  ['Her sabah soğuk duş', 'Her akşam 20 şınav'], ['Maçta yanında karşı takım taraftarı otursun', 'Sinemada yanında hep telefona bakan otursun'],
  ['Asansörde yalnız mahsur kalmak', 'Asansörde 5 yabancıyla mahsur kalmak'], ['Anahtarı içeride unutmak', 'Cüzdanı takside unutmak'],
  ['Toplantıya geç kalmak', 'Toplantıya yanlış günde gelmek'], ['Sınavda kalemin bitsin', 'Sınavda saatin durmuş olsun'],
  ['Gece yarısı arabanın bozulması', 'Gece yarısı kapının kilitli kalması'], ['Çocukluk evinde bir gün', 'Çocukluk arkadaşlarınla bir gün'],
  ['Hep 10 yaşında kalmak', 'Hep 40 yaşında kalmak'], ['Her sabah erken kalkıp erken yatmak', 'Öğlene kadar uyuyup gece 3\'te yatmak'],
  ['Her şeyi listeyle yapmak', 'Her şeyi doğaçlama yapmak'], ['Alarmı beş kez ertelemek', 'Alarmdan önce uyanıp tavana bakmak'],
  ['Her gün aynı rutin, huzurlu', 'Her gün farklı, kaotik'], ['Hep kendi kendine şarkı mırıldanmak', 'Hep kendi kendine konuşmak'],
  ['Çok konuşup kimseyi dinlememek', 'Hiç konuşmayıp herkesi dinlemek'], ['Her enstrümanı çalmak', 'Her sporda iyi olmak'],
  ['Çok iyi yemek yapmak', 'Çok iyi şarkı söylemek'], ['Herkesi güldürmek', 'Herkesi ikna etmek'],
  ['Gördüğünü hiç unutmamak', 'Hiç uykuya ihtiyaç duymamak'], ['Zamanı 10 saniye geri almak', 'Zamanı 10 saniye durdurmak'],
  ['Hep haklı olmak ama sevilmemek', 'Hep haksız ama herkesin sevdiği olmak'], ['Bir gün başka birinin hayatını yaşamak', 'Bir gün 10 yıl sonranı görmek'],
  ['Bir ay Mars\'ta', 'Bir ay okyanus dibinde'], ['Zombi kıyametinde kalabalık grup', 'Zombi kıyametinde tek başına'],
  ['Issız adada tek başına 1 yıl', 'Issız adada en sevmediğin kişiyle 1 ay'], ['Her gece rüyanı izlemek', 'Rüyalarını hiç hatırlamamak'],
  ['Geçmişteki bir kararını değiştirmek', 'Bir kararının sonucunu önceden görmek'], ['Küçük bir adanın sahibi olmak', 'Büyük şehirde pahalı bir ev'],
  ['Hep sen birilerini beklemek', 'Hep sen birilerini bekletmek'], ['Son dakika iptal edilen plan', 'Son dakika gelen sürpriz misafir'],
  ['Herkes seni sevsin ama yakın arkadaşın olmasın', 'Üç yakın arkadaşın olsun, gerisi seni sevmesin'], ['Hediye olarak pahalı bir şey', 'Hediye olarak elle yapılmış bir şey'],
  ['Arkadaş grubunun esprilisi olmak', 'Arkadaş grubunun akıllısı olmak'], ['Herkes sana hep dürüst olsun', 'Herkes sana hep tatlı konuşsun'],
  ['Arkadaşının sırrını bilip tutmak', 'Hiçbir sırrı bilmeden yaşamak'], ['İlk buluşmada eski sevgiliyle karşılaşmak', 'İlk buluşmada yemeği üstüne dökmek'],
  ['Yıl dönümünü unutmak', 'Doğum gününü unutmak'], ['Hiç tartışmayan ama sıkıcı bir ilişki', 'Çok tartışıp çok barışan bir ilişki'],
  ['Yeni şehirde sıfırdan arkadaş edinmek', 'Eski şehirde hep aynı insanlarla kalmak'], ['Filmin sonunu baştan öğrenmek', 'Filmin sonunu hiç öğrenememek'],
  ['Konserde en önde ezilmek', 'Konserde arkada hiç görememek'], ['Partide ev sahibi olmak', 'Partide DJ olup istek şarkı çalmak'],
  ['Oyun gecesinde hep kaybedip eğlenmek', 'Hep kazanıp kimsenin seninle oynamak istememesi'], ['Bir yıl her hafta yeni bir şey denemek', 'Bir yıl aynı şeyde ustalaşmaya çalışmak'],
  ['Boş mekânın tek müşterisi olmak', 'Kalabalık mekânda sıra beklemek'], ['Gece yarısı komşunun şarkısı', 'Sabah 7\'de matkap sesi'],
  ['Bir ay yemeğini arkadaşların seçsin', 'Bir ay filmini arkadaşların seçsin'], ['Hep dışarıda yemek', 'Hep evde yemek'],
  ['Sinemada film', 'Evde film'], ['Tatlı gece atıştırması', 'Tuzlu gece atıştırması'],
  ['Yağmurlu gün', 'Karlı gün'], ['Gün batımı', 'Gün doğumu'],
  ['Açık hava konseri', 'Küçük mekânda konser'], ['Deniz', 'Havuz'],
  ['Çorba', 'Salata'], ['Hamburger', 'Dürüm'],
  ['Lunapark', 'Müze'], ['Karaoke', 'Bowling'],
  ['Masa oyunu gecesi', 'Sinema gecesi'], ['Kamp', 'Otel'],
  ['Uzun mesaj', 'Kısa mesaj'], ['Sıcak çikolata', 'Soğuk limonata'],
  ['Sessizlikte çalışmak', 'Müzikle çalışmak'], ['Kitap okumak', 'Podcast dinlemek'],
  ['Paylaşılan tatlı', 'Kendi tatlın'], ['Sabah kahvaltısı', 'Öğlene doğru brunch'],
  ['Tek kişilik koltuk', 'Kalabalık kanepe'], ['Sevgililer Günü', 'Yılbaşı'],
  ['Bir hafta boyunca hiç yalan söylememek', 'Bir hafta boyunca hiç gerçeği söylememek'], ['Her gün aynı sabah kahvaltısı', 'Her gün tamamen rastgele kahvaltı'],
  ['En sevdiğin diziyi unutup baştan izlemek', 'Hiç bilmediğin bir dizinin 5 sezonunu bitirmek'], ['Bir gün boyunca kimsenin seni duymaması', 'Bir gün boyunca herkesin seni yanlış anlaması'],
];

export function yeniOyun(ayar) {
  return { faz: 'ayar', ayar: ayar ? { ...ayar } : { mod: 'karisik', turSayisi: 12 } };
}

export function ayarla(s, degisiklik) {
  if (s.faz !== 'ayar') return false;
  Object.assign(s.ayar, degisiklik);
}

export function basla(s, oyuncular) {
  if (s.faz !== 'ayar') return false;
  if (oyuncular.length < BILGI.enAz) throw new Error('En az 2 kişi gerekli.');
  const kimler = karistir(KIM).map((soru) => ({ t: 'kim', soru }));
  const yadalar = karistir(YADA).map(([a, b]) => ({ t: 'yada', a, b }));
  let liste;
  if (s.ayar.mod === 'kim') liste = kimler;
  else if (s.ayar.mod === 'yada') liste = yadalar;
  else { liste = []; while (kimler.length || yadalar.length) { if (kimler.length) liste.push(kimler.shift()); if (yadalar.length) liste.push(yadalar.shift()); } }
  const katilimcilar = oyuncular.map((o) => o.id);
  Object.assign(s, {
    faz: 'oy',
    katilimcilar,
    kisiler: Object.fromEntries(oyuncular.map((o) => [o.id, { ad: o.ad, renk: o.renk }])),
    sorular: liste.slice(0, s.ayar.turSayisi),
    tur: 0,
    oylar: {},
    gecmis: [],
  });
}

export function oyVer(s, id, secim, mevcutlar) {
  if (s.faz !== 'oy') throw new Error('Oylama kapandı.');
  if (!s.katilimcilar.includes(id)) throw new Error('Bu oyunda izleyicisin.');
  const soru = s.sorular[s.tur];
  if (soru.t === 'kim' && !s.katilimcilar.includes(secim)) throw new Error('Geçersiz oy.');
  if (soru.t === 'yada' && secim !== 0 && secim !== 1) throw new Error('Geçersiz oy.');
  if (s.oylar[id] === secim) return false;
  s.oylar[id] = secim;
  const bekleyen = s.katilimcilar.filter((k) => mevcutlar.includes(k) && s.oylar[k] === undefined);
  if (bekleyen.length === 0) ac(s);
}

export function sayim(oylar) {
  const n = {};
  for (const v of Object.values(oylar)) n[v] = (n[v] || 0) + 1;
  return n;
}

export function ac(s) {
  if (s.faz !== 'oy') return false;
  s.gecmis.push({ soru: s.sorular[s.tur], oylar: { ...s.oylar } });
  s.faz = 'sonuc';
}

export function sonraki(s) {
  if (s.faz !== 'sonuc') return false;
  s.tur++;
  s.oylar = {};
  s.faz = s.tur >= s.sorular.length ? 'bitti' : 'oy';
}

// Oyun sonu: kim sorularında en çok oyu alan(lar) o unvanı kazanır;
// ya-da sorularında azınlıkta kalma sayısı "sıra dışılık" puanıdır.
export function ozet(s) {
  const unvan = Object.fromEntries(s.katilimcilar.map((id) => [id, []]));
  const azinlik = Object.fromEntries(s.katilimcilar.map((id) => [id, 0]));
  for (const g of s.gecmis) {
    const n = sayim(g.oylar);
    const en = Math.max(0, ...Object.values(n));
    if (en === 0) continue;
    if (g.soru.t === 'kim') {
      for (const [id, k] of Object.entries(n)) if (k === en && unvan[id]) unvan[id].push(g.soru.soru);
    } else if ((n[0] || 0) !== (n[1] || 0)) {
      const cogunluk = (n[0] || 0) > (n[1] || 0) ? 0 : 1;
      for (const [id, v] of Object.entries(g.oylar)) if (v !== cogunluk && id in azinlik) azinlik[id]++;
    }
  }
  return { unvan, azinlik };
}
