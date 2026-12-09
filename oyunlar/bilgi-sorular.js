// Bilgi Yarışması soruları, kategori ve zorluğa göre. Her satır: "Soru|Doğru cevap|Yanlış 1|Yanlış 2|Yanlış 3"
// Şıklar oyunda karıştırılır. Zamanla değişebilecek bilgilerden (rekorlar, güncel kadrolar) kaçınıldı.

export const ZORLUKLAR = {
  kolay: { ad: 'Kolay', simge: '🟢' },
  orta: { ad: 'Orta', simge: '🟡' },
  zor: { ad: 'Zor', simge: '🔴' },
};

export const KATEGORILER = {
  genel: { ad: 'Genel kültür', simge: '🧠' },
  spor: { ad: 'Spor', simge: '⚽' },
  tarih: { ad: 'Tarih ve coğrafya', simge: '🌍' },
  eglence: { ad: 'Dizi, film, müzik', simge: '🎬' },
};

const HAM = {
  genel: {
    kolay: `
Gökkuşağında kaç renk vardır?|7|5|6|8
Suyun kimyasal formülü nedir?|H₂O|CO₂|O₂|H₂O₂
Hangi gezegen "Kızıl Gezegen" olarak bilinir?|Mars|Venüs|Jüpiter|Merkür
Halkalarıyla ünlü gezegen hangisidir?|Satürn|Mars|Venüs|Merkür
Mona Lisa tablosunu kim yapmıştır?|Leonardo da Vinci|Michelangelo|Picasso|Van Gogh
Hangisi bir memelidir?|Yunus|Köpekbalığı|Timsah|Penguen
Bir düzine kaç tanedir?|12|10|6|24
Örümceklerin kaç bacağı vardır?|8|6|10|12
Bir saat kaç saniyedir?|3600|360|6000|1440
Pi sayısı yaklaşık kaçtır?|3,14|2,71|1,61|3,41
Dünya'nın tek doğal uydusu hangisidir?|Ay|Phobos|Titan|Europa
"Romeo ve Juliet" kimin eseridir?|Shakespeare|Goethe|Cervantes|Victor Hugo
Bir yılda kaç mevsim vardır?|4|3|5|6
Bir arı kovanında yumurtlayan arıya ne denir?|Kraliçe arı|İşçi arı|Erkek arı|Asker arı
Termometre neyi ölçer?|Sıcaklık|Basınç|Nem|Rüzgar hızı
`,
    orta: `
Güneş Sistemi'ndeki en büyük gezegen hangisidir?|Jüpiter|Satürn|Neptün|Uranüs
İnsan vücudundaki en büyük organ hangisidir?|Deri|Karaciğer|Akciğer|Beyin
Altının kimyasal sembolü nedir?|Au|Ag|Al|Fe
Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus (Pasifik)|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu
En küçük asal sayı hangisidir?|2|1|3|0
Bir üçgenin iç açıları toplamı kaç derecedir?|180|90|360|270
Türk alfabesinde kaç harf vardır?|29|28|26|30
Nobel Edebiyat Ödülü'nü alan ilk Türk yazar kimdir?|Orhan Pamuk|Yaşar Kemal|Nazım Hikmet|Sait Faik
Elektrik akımının birimi nedir?|Amper|Volt|Ohm|Watt
Hangi vitamin güneş ışığı sayesinde vücutta üretilir?|D vitamini|C vitamini|A vitamini|B12 vitamini
Satrançta her oyuncu oyuna kaç taşla başlar?|16|12|18|20
Hangi metal oda sıcaklığında sıvıdır?|Cıva|Demir|Kurşun|Bakır
Bitkilerin güneş ışığıyla besin üretmesine ne denir?|Fotosentez|Solunum|Terleme|Mayalanma
Ses hangi ortamda yayılamaz?|Boşlukta|Suda|Havada|Demirde
Hangisi bir ana renk değildir? (boyada)|Yeşil|Kırmızı|Sarı|Mavi
`,
    zor: `
Işık boşlukta saniyede yaklaşık kaç kilometre yol alır?|300.000|30.000|3.000.000|150.000
Penisilini kim keşfetmiştir?|Alexander Fleming|Louis Pasteur|Marie Curie|Isaac Newton
"Genel verici" olarak bilinen kan grubu hangisidir?|0 Rh−|AB Rh+|A Rh+|B Rh−
"Sefiller" romanının yazarı kimdir?|Victor Hugo|Charles Dickens|Lev Tolstoy|Dostoyevski
"Suç ve Ceza" kimin romanıdır?|Dostoyevski|Lev Tolstoy|Çehov|Gogol
Elektriksel direncin birimi nedir?|Ohm|Amper|Volt|Joule
Hangisi yumurtlayan bir memelidir?|Ornitorenk|Kanguru|Yarasa|Balina
Standart bir piyanoda kaç tuş bulunur?|88|76|96|64
İnsanın kaç süt dişi olur?|20|28|32|16
İnsan vücudundaki en uzun kemik hangisidir?|Uyluk kemiği (femur)|Kaval kemiği|Pazu kemiği|Köprücük kemiği
Atom numarası 1 olan element hangisidir?|Hidrojen|Helyum|Oksijen|Karbon
Ahtapotun kaç kalbi vardır?|3|1|2|4
"Don Kişot" romanının yazarı kimdir?|Cervantes|Shakespeare|Dante|Goethe
Elmas hangi elementten oluşur?|Karbon|Silisyum|Azot|Kalsiyum
Sesten hızlı uçakların hızı hangi birimle ifade edilir?|Mach|Knot|Beaufort|Richter
`,
  },
  spor: {
    kolay: `
Bir futbol takımı sahaya kaç oyuncuyla çıkar?|11|10|9|12
Basketbolda bir takım sahada kaç oyuncuyla oynar?|5|6|7|4
Voleybolda bir takım sahada kaç oyuncuyla oynar?|6|5|7|9
Olimpiyat halkaları kaç tanedir?|5|4|6|7
Olimpiyat Oyunları kaç yılda bir düzenlenir?|4|2|3|5
Basketbolda üç sayı çizgisinin dışından atılan basket kaç sayıdır?|3|2|4|1
Bir futbol maçının normal süresi kaç dakikadır?|90|80|100|120
Futbolda bir oyuncunun bir maçta 3 gol atmasına ne denir?|Hat-trick|Rövaşata|Frikik|Ofsayt
"Filenin Sultanları" hangi spor dalındaki milli takımımızdır?|Voleybol|Basketbol|Hentbol|Su topu
"Kanarya" lakabıyla bilinen takım hangisidir?|Fenerbahçe|Galatasaray|Beşiktaş|Trabzonspor
"Kara Kartal" lakabıyla bilinen takım hangisidir?|Beşiktaş|Fenerbahçe|Galatasaray|Bursaspor
"Cimbom" lakabıyla bilinen takım hangisidir?|Galatasaray|Fenerbahçe|Beşiktaş|Göztepe
Michael Jordan hangi sporun efsanesidir?|Basketbol|Beyzbol|Amerikan futbolu|Tenis
Formula 1'de yarışın bittiğini hangi bayrak gösterir?|Damalı bayrak|Kırmızı bayrak|Sarı bayrak|Mavi bayrak
Satrançta oyunu bitiren hamleye ne denir?|Şah mat|Rok|Pat|Gambit
`,
    orta: `
Hentbolda bir takım sahada kaç oyuncuyla oynar (kaleci dahil)?|7|6|5|11
2024 Yaz Olimpiyatları hangi şehirde yapıldı?|Paris|Tokyo|Londra|Los Angeles
Türkiye 2002 Dünya Kupası'nı kaçıncı sırada bitirdi?|Üçüncü|İkinci|Dördüncü|Çeyrek finalde elendi
2002 Dünya Kupası'nı hangi ülke kazandı?|Brezilya|Almanya|Fransa|İtalya
2022 Dünya Kupası'nı hangi ülke kazandı?|Arjantin|Fransa|Brezilya|Hırvatistan
2018 Dünya Kupası'nı hangi ülke kazandı?|Fransa|Hırvatistan|Belçika|Almanya
Dünya Kupası'nı en çok kazanan ülke hangisidir?|Brezilya|Almanya|İtalya|Arjantin
2000 yılında UEFA Kupası'nı kazanan Türk takımı hangisidir?|Galatasaray|Fenerbahçe|Beşiktaş|Trabzonspor
Roger Federer hangi ülkenin sporcusudur?|İsviçre|İspanya|Sırbistan|İsveç
Usain Bolt hangi ülkenin sporcusudur?|Jamaika|ABD|Kenya|Trinidad ve Tobago
Basketbolda başarılı bir serbest atış kaç sayıdır?|1|2|3|0
Boksta "K.O." ne demektir?|Nakavt|Puan galibiyeti|Diskalifiye|Beraberlik
Naim Süleymanoğlu hangi sporla ünlüdür?|Halter|Güreş|Boks|Atletizm
Filenin Sultanları 2023 Avrupa Şampiyonası'nda hangi madalyayı kazandı?|Altın|Gümüş|Bronz|Madalya alamadı
Fenerbahçe'nin stadının adı nedir?|Şükrü Saracoğlu|Ali Sami Yen|İnönü|Atatürk Olimpiyat
`,
    zor: `
Galatasaray 2000 UEFA Kupası finalinde hangi takımı yendi?|Arsenal|Real Madrid|Chelsea|Leeds United
Galatasaray 2000 UEFA Süper Kupası'nda hangi takımı yendi?|Real Madrid|Barcelona|Bayern Münih|Manchester United
Hangisi bir Grand Slam tenis turnuvası değildir?|Miami Açık|Wimbledon|Roland Garros|Avustralya Açık
Wimbledon hangi zeminde oynanır?|Çim|Toprak|Sert kort|Halı
Roland Garros hangi zeminde oynanır?|Toprak|Çim|Sert kort|Halı
Rafael Nadal en çok hangi Grand Slam turnuvasını kazanmıştır?|Roland Garros|Wimbledon|ABD Açık|Avustralya Açık
Maraton koşusu yaklaşık kaç kilometredir?|42|21|50|36
Golfte bir deliği parın bir vuruş altında bitirmeye ne denir?|Birdie|Eagle|Bogey|Albatros
"Cep Herkülü" lakaplı sporcu kimdir?|Naim Süleymanoğlu|Hamza Yerlikaya|Rıza Kayaalp|Halil Mutlu
Türkiye Erkek Basketbol Milli Takımı 2010 Dünya Şampiyonası'nda hangi madalyayı kazandı?|Gümüş|Altın|Bronz|Madalya alamadı
Türkiye'ye ilk olimpiyat altın madalyasını kazandıran sporcu kimdir?|Yaşar Erkan|Hamit Kaplan|Yaşar Doğu|Naim Süleymanoğlu
Voleybolda bir set (beşinci set hariç) kaç sayıda biter?|25|21|15|30
Masa tenisinde bir set kaç sayıya oynanır?|11|21|15|25
İlk FIFA Dünya Kupası hangi yıl düzenlendi?|1930|1950|1924|1934
Standart bir golf turunda kaç delik oynanır?|18|9|12|24
`,
  },
  tarih: {
    kolay: `
Türkiye Cumhuriyeti hangi yıl ilan edildi?|1923|1920|1919|1938
İstanbul hangi yıl fethedildi?|1453|1071|1299|1517
Malazgirt Meydan Muharebesi hangi yıl yapıldı?|1071|1453|1176|1299
Osmanlı Devleti'nin kurucusu kimdir?|Osman Bey|Orhan Bey|Ertuğrul Gazi|I. Murat
TBMM hangi tarihte açıldı?|23 Nisan 1920|29 Ekim 1923|19 Mayıs 1919|30 Ağustos 1922
Atatürk Samsun'a hangi tarihte çıktı?|19 Mayıs 1919|23 Nisan 1920|30 Ağustos 1922|29 Ekim 1923
Çanakkale Deniz Zaferi hangi yıl kazanıldı?|1915|1923|1912|1918
Ay'a ayak basan ilk insan kimdir?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Michael Collins
Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Erciyes|Uludağ|Kaçkar Dağı
Türkiye'nin en büyük gölü hangisidir?|Van Gölü|Tuz Gölü|Beyşehir Gölü|Eğirdir Gölü
Türkiye'de kaç il vardır?|81|80|82|79
Dünyanın en yüksek dağı hangisidir?|Everest|K2|Kangchenjunga|Kilimanjaro
Hangisi Türkiye'nin kıyısı olduğu bir deniz değildir?|Kızıldeniz|Karadeniz|Ege Denizi|Akdeniz
Anıtkabir hangi şehirdedir?|Ankara|İstanbul|Samsun|Selanik
İstanbul Boğazı hangi iki denizi birbirine bağlar?|Karadeniz ve Marmara|Marmara ve Ege|Ege ve Akdeniz|Karadeniz ve Ege
`,
    orta: `
Lozan Antlaşması hangi yıl imzalandı?|1923|1920|1919|1922
Harf Devrimi hangi yıl yapıldı?|1928|1923|1934|1925
Birinci Dünya Savaşı hangi yıl başladı?|1914|1918|1912|1939
İkinci Dünya Savaşı hangi yıl sona erdi?|1945|1918|1939|1950
Berlin Duvarı hangi yıl yıkıldı?|1989|1991|1985|1961
1492'de Amerika kıtasına ulaşan kaşif kimdir?|Kristof Kolomb|Macellan|Vasco da Gama|Marco Polo
Uzaya çıkan ilk insan kimdir?|Yuri Gagarin|Neil Armstrong|Alan Shepard|Valentina Tereşkova
Tamamı Türkiye'de olan en uzun nehir hangisidir?|Kızılırmak|Fırat|Sakarya|Yeşilırmak
Yüzölçümü en büyük ilimiz hangisidir?|Konya|Sivas|Erzurum|Ankara
Avustralya'nın başkenti neresidir?|Kanberra|Sidney|Melbourne|Perth
Kanada'nın başkenti neresidir?|Ottawa|Toronto|Vancouver|Montreal
Yüzölçümü en büyük ülke hangisidir?|Rusya|Kanada|Çin|ABD
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Arabistan Çölü
Peri bacalarıyla ünlü Göreme hangi ildedir?|Nevşehir|Kayseri|Aksaray|Niğde
Pamukkale travertenleri hangi ildedir?|Denizli|Aydın|Burdur|Afyonkarahisar
`,
    zor: `
Fatih Sultan Mehmet kaçıncı Osmanlı padişahıdır?|7.|6.|8.|10.
Soyadı Kanunu hangi yıl çıkarıldı?|1934|1928|1923|1938
Fransız İhtilali hangi yıl gerçekleşti?|1789|1776|1815|1848
Yüzölçümü en küçük ilimiz hangisidir?|Yalova|Kilis|Bartın|Düzce
Brezilya'nın başkenti neresidir?|Brasília|Rio de Janeiro|São Paulo|Salvador
Afrika'nın en yüksek dağı hangisidir?|Kilimanjaro|Kenya Dağı|Atlas Dağları|Ruwenzori
Sümela Manastırı hangi ildedir?|Trabzon|Rize|Giresun|Artvin
Efes Antik Kenti hangi ildedir?|İzmir|Aydın|Muğla|Denizli
Dev heykelleriyle ünlü Nemrut Dağı hangi ildedir?|Adıyaman|Malatya|Şanlıurfa|Diyarbakır
Göbeklitepe hangi ildedir?|Şanlıurfa|Mardin|Adıyaman|Gaziantep
Büyük Taarruz hangi tarihte başladı?|26 Ağustos 1922|30 Ağustos 1922|9 Eylül 1922|23 Ağustos 1921
Sakarya Meydan Muharebesi hangi yıl yapıldı?|1921|1920|1922|1919
Osmanlı Devleti'nin son padişahı kimdir?|VI. Mehmed Vahdeddin|V. Mehmed Reşad|II. Abdülhamid|Abdülmecid Efendi
Dünyanın en derin gölü hangisidir?|Baykal Gölü|Tanganika Gölü|Victoria Gölü|Hazar Denizi
Türkiye'de kadınlara milletvekili seçme ve seçilme hakkı hangi yıl tanındı?|1934|1930|1923|1946
`,
  },
  eglence: {
    kolay: `
"Hababam Sınıfı"nda İnek Şaban'ı kim canlandırdı?|Kemal Sunal|Şener Şen|Halit Akçatepe|Tarık Akan
"G.O.R.A." filminin başrol oyuncusu kimdir?|Cem Yılmaz|Şahan Gökbakar|Ata Demirer|Yılmaz Erdoğan
"Recep İvedik" karakterini kim canlandırır?|Şahan Gökbakar|Cem Yılmaz|Ata Demirer|Tolga Çevik
"Kurtlar Vadisi"nin baş karakteri kimdir?|Polat Alemdar|Memati Baş|Abdülhey Çoban|Süleyman Çakır
"Muhteşem Yüzyıl" hangi padişahın dönemini anlatır?|Kanuni Sultan Süleyman|Fatih Sultan Mehmet|Yavuz Sultan Selim|IV. Murat
"Harry Potter" kitaplarının yazarı kimdir?|J. K. Rowling|J. R. R. Tolkien|Roald Dahl|Stephen King
"Aslan Kral"daki aslan yavrusunun adı nedir?|Simba|Mufasa|Scar|Nala
"Squid Game" hangi ülkenin dizisidir?|Güney Kore|Japonya|Çin|Tayland
Jon Snow hangi dizinin karakteridir?|Game of Thrones|Vikings|The Witcher|House of Cards
"Şımarık" şarkısı kime aittir?|Tarkan|Mustafa Sandal|Kenan Doğulu|Mahsun Kırmızıgül
"Megastar" lakaplı şarkıcı kimdir?|Tarkan|Kenan Doğulu|Mustafa Sandal|Hande Yener
"Minik Serçe" lakaplı sanatçı kimdir?|Sezen Aksu|Ajda Pekkan|Sertab Erener|Nilüfer
"Arkadaşım Eşek" şarkısı kime aittir?|Barış Manço|Cem Karaca|Erkin Koray|Fikret Kızılok
"Bohemian Rhapsody" hangi grubun şarkısıdır?|Queen|The Beatles|Pink Floyd|Led Zeppelin
"Thriller" albümü kime aittir?|Michael Jackson|Prince|Madonna|Elvis Presley
`,
    orta: `
"Hababam Sınıfı"nda Mahmut Hoca'yı kim canlandırdı?|Münir Özkul|Şener Şen|Halit Akçatepe|Kemal Sunal
"Eşkıya" filminde Baran'ı kim canlandırdı?|Şener Şen|Uğur Yücel|Kemal Sunal|Haluk Bilginer
"Vizontele"de Deli Emin'i kim canlandırdı?|Yılmaz Erdoğan|Cem Yılmaz|Altan Erkekli|Cezmi Baskın
"Ezel" dizisinde Ezel'i kim canlandırdı?|Kenan İmirzalıoğlu|Kıvanç Tatlıtuğ|Tuncel Kurtiz|Barış Arduç
"Behzat Ç." dizisinde Behzat'ı kim canlandırdı?|Erdal Beşikçioğlu|Fatih Artman|Ercan Kesal|Haluk Bilginer
"Diriliş: Ertuğrul"da Ertuğrul Gazi'yi kim canlandırdı?|Engin Altan Düzyatan|Burak Özçivit|Kıvanç Tatlıtuğ|Çağatay Ulusoy
"Titanik" filminin yönetmeni kimdir?|James Cameron|Steven Spielberg|Christopher Nolan|Ridley Scott
"Yüzüklerin Efendisi" kitaplarının yazarı kimdir?|J. R. R. Tolkien|C. S. Lewis|J. K. Rowling|George R. R. Martin
"La Casa de Papel"de soygun ekibinin lideri kimdir?|Profesör|Tokyo|Berlin|Rio
"Breaking Bad"de uyuşturucu işine giren kimya öğretmeni kimdir?|Walter White|Jesse Pinkman|Saul Goodman|Hank Schrader
"Süperstar" lakaplı sanatçı kimdir?|Ajda Pekkan|Sezen Aksu|Bülent Ersoy|Hülya Avşar
"Sanat Güneşi" olarak anılan sanatçı kimdir?|Zeki Müren|Müslüm Gürses|Bülent Ersoy|Orhan Gencebay
Eurovision'u kazanan Türk şarkıcı kimdir?|Sertab Erener|Hadise|Şebnem Paker|Kenan Doğulu
The Beatles hangi ülkenin grubudur?|İngiltere|ABD|İrlanda|Avustralya
"Yeşilçam'ın Sultanı" olarak anılan oyuncu kimdir?|Türkan Şoray|Hülya Koçyiğit|Fatma Girik|Filiz Akın
`,
    zor: `
"Başlangıç" (Inception) filminin yönetmeni kimdir?|Christopher Nolan|Quentin Tarantino|David Fincher|Martin Scorsese
"Baba" (The Godfather) filminde Vito Corleone'yi kim canlandırdı?|Marlon Brando|Al Pacino|Robert De Niro|Joe Pesci
Türkiye Eurovision'u hangi yıl kazandı?|2003|2001|2005|2008
"Uzun İnce Bir Yoldayım"ın sözleri kime aittir?|Aşık Veysel|Neşet Ertaş|Karacaoğlan|Yunus Emre
"Bozkırın Tezenesi" olarak anılan sanatçı kimdir?|Neşet Ertaş|Aşık Veysel|Musa Eroğlu|Arif Sağ
"Bir Derdim Var" şarkısı hangi gruba aittir?|mor ve ötesi|Duman|Athena|maNga
"Senden Daha Güzel" şarkısı hangi gruba aittir?|Duman|mor ve ötesi|Teoman|Kurban
"Gesi Bağları" türküsü hangi ilimize aittir?|Kayseri|Konya|Sivas|Yozgat
"Selvi Boylum Al Yazmalım" filminde Asya'yı kim canlandırdı?|Türkan Şoray|Hülya Koçyiğit|Fatma Girik|Filiz Akın
"Buz Devri"ndeki palamut peşindeki sincabın adı nedir?|Scrat|Sid|Manny|Diego
"Hababam Sınıfı" hangi yazarın eserinden uyarlanmıştır?|Rıfat Ilgaz|Aziz Nesin|Orhan Kemal|Sait Faik
"Eşkıya" filminin yönetmeni kimdir?|Yavuz Turgul|Ertem Eğilmez|Nuri Bilge Ceylan|Çağan Irmak
"Kış Uykusu" ile Cannes'da Altın Palmiye kazanan yönetmen kimdir?|Nuri Bilge Ceylan|Yılmaz Güney|Fatih Akın|Semih Kaplanoğlu
"Leyla ile Mecnun" dizisinde Mecnun'u kim canlandırdı?|Ali Atay|Serkan Keskin|Cengiz Bozkurt|Ahmet Mümtaz Taylan
"Adam Olacak Çocuk" programını kim sunardı?|Barış Manço|Cem Karaca|Zeki Müren|Erkin Koray
`,
  },
};

export const SORULAR = Object.entries(HAM).flatMap(([kategori, zorluklar]) =>
  Object.entries(zorluklar).flatMap(([zorluk, metin]) =>
    metin.trim().split('\n').map((satir) => {
      const [soru, dogru, ...yanlis] = satir.split('|').map((x) => x.trim());
      return { kategori, zorluk, soru, dogru, yanlis };
    }))).filter((s) => s.soru && s.dogru && s.yanlis.length === 3);
