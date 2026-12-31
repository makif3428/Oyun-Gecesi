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
Hangisi bir memelidir?|Yunus|Köpek balığı|Timsah|Penguen
Bir düzine kaç tanedir?|12|10|6|24
Örümceklerin kaç bacağı vardır?|8|6|10|12
Bir saat kaç saniyedir?|3600|360|6000|1440
Pi sayısı yaklaşık kaçtır?|3,14|2,71|1,61|3,41
Dünya'nın tek doğal uydusu hangisidir?|Ay|Phobos|Titan|Europa
"Romeo ve Juliet" kimin eseridir?|Shakespeare|Goethe|Cervantes|Victor Hugo
Bir yılda kaç mevsim vardır?|4|3|5|6
Bir arı kovanında yumurtlayan arıya ne denir?|Kraliçe arı|İşçi arı|Erkek arı|Asker arı
Termometre neyi ölçer?|Sıcaklık|Basınç|Nem|Rüzgâr hızı
Güneş'e en yakın gezegen hangisidir?|Merkür|Venüs|Mars|Dünya
Periyodik tabloda "O" simgesi hangi elementi gösterir?|Oksijen|Osmiyum|Altın|Ozon
"Kürk Mantolu Madonna" romanı kime aittir?|Sabahattin Ali|Orhan Kemal|Yaşar Kemal|Reşat Nuri Güntekin
Su deniz seviyesinde kaç santigrat derecede kaynar?|100|90|80|120
Kanı vücuda pompalayan organ hangisidir?|Kalp|Böbrek|Dalak|Mide
Karada en hızlı koşan hayvan hangisidir?|Çita|Aslan|Tazı|Zebra
Dünyanın en büyük hayvanı hangisidir?|Mavi balina|Afrika fili|Balina köpek balığı|Zürafa
Dünya atmosferinde en çok bulunan gaz hangisidir?|Azot|Oksijen|Karbondioksit|Argon
Botanik açıdan domates nedir?|Meyve|Sebze|Kök|Yaprak
Çikolata hangi bitkinin tohumundan yapılır?|Kakao|Kahve|Vanilya|Fındık
Baklavanın kat kat açılan ince hamuruna ne denir?|Yufka|Kadayıf|Lavaş|Pide
Türk kahvesi geleneksel olarak hangi kapta pişirilir?|Cezve|Demlik|Güveç|Semaver
Kanı süzüp idrar oluşturan organımız hangisidir?|Böbrek|Karaciğer|Mide|Dalak
CD ve DVD'ler hangi ışınla okunur?|Lazer|Ultraviyole|Radyo dalgası|X ışını
Yunan mitolojisinde şimşeği elinde tutan tanrı kimdir?|Zeus|Poseidon|Hades|Apollon
Devenin hörgücünde ağırlıklı olarak ne depolanır?|Yağ|Su|Süt|Kan
"Suç ve Ceza" kimin romanıdır?|Dostoyevski|Lev Tolstoy|Çehov|Gogol
Atom numarası 1 olan element hangisidir?|Hidrojen|Helyum|Oksijen|Karbon
`,
    orta: `
Güneş Sistemi'ndeki en büyük gezegen hangisidir?|Jüpiter|Satürn|Neptün|Uranüs
İnsan vücudundaki en büyük organ hangisidir?|Deri|Karaciğer|Akciğer|Beyin
Altının kimyasal sembolü nedir?|Au|Ag|Al|Fe
Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus (Pasifik)|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu
En küçük asal sayı hangisidir?|2|1|3|0
Bir üçgenin iç açıları toplamı kaç derecedir?|180|90|360|270
Türk alfabesinde kaç harf vardır?|29|28|26|30
Nobel Edebiyat Ödülü'nü alan ilk Türk yazar kimdir?|Orhan Pamuk|Yaşar Kemal|Nâzım Hikmet|Sait Faik
Elektrik akımının birimi nedir?|Amper|Volt|Ohm|Watt
Hangi vitamin güneş ışığı sayesinde vücutta üretilir?|D vitamini|C vitamini|A vitamini|B12 vitamini
Satrançta her oyuncu oyuna kaç taşla başlar?|16|12|18|20
Hangi metal oda sıcaklığında sıvıdır?|Cıva|Demir|Kurşun|Bakır
Bitkilerin güneş ışığıyla besin üretmesine ne denir?|Fotosentez|Solunum|Terleme|Mayalanma
Ses hangi ortamda yayılamaz?|Boşlukta|Suda|Havada|Demirde
Hangisi bir ana renk değildir? (boyada)|Yeşil|Kırmızı|Sarı|Mavi
Mehmet Akif Ersoy'un şiirlerini topladığı eserin adı nedir?|Safahat|Çile|Kendi Gök Kubbemiz|Memleketimden İnsan Manzaraları
"Yıldızlı Gece" tablosunu hangi ressam yapmıştır?|Vincent van Gogh|Claude Monet|Pablo Picasso|Salvador Dalí
İnsülin hormonu hangi organ tarafından salgılanır?|Pankreas|Karaciğer|Böbrek üstü bezi|Tiroid
"İnce Memed" romanının yazarı kimdir?|Yaşar Kemal|Orhan Pamuk|Kemal Tahir|Fakir Baykurt
"Dört Mevsim" keman konçertolarının bestecisi kimdir?|Antonio Vivaldi|Johann Sebastian Bach|Mozart|Beethoven
"Tutunamayanlar" romanının yazarı kimdir?|Oğuz Atay|Yusuf Atılgan|Sait Faik Abasıyanık|Peyami Safa
2015'te Nobel Kimya Ödülü'nü alan Türk bilim insanı kimdir?|Aziz Sancar|Oktay Sinanoğlu|Feza Gürsey|Cahit Arf
"Sinekli Bakkal" romanının yazarı kimdir?|Halide Edip Adıvar|Reşat Nuri Güntekin|Yakup Kadri Karaosmanoğlu|Refik Halit Karay
Havada asılı kalıp geriye doğru da uçmasıyla ünlü kuş hangisidir?|Sinek kuşu|Kırlangıç|Kartal|Güvercin
Charles Darwin'in dünya turunda bindiği geminin adı nedir?|HMS Beagle|HMS Endeavour|HMS Bounty|HMS Challenger
Kolonya adını hangi şehirden alır?|Köln|Kopenhag|Cenevre|Lyon
Alexander Graham Bell 1876'da hangi icadın patentini aldı?|Telefon|Telgraf|Radyo|Ampul
Mikrodalga fırının doğmasını sağlayan Percy Spencer, ilk bilinçli denemesini neyle yaptı?|Patlamış mısır|Yumurta|Patates|Peynir
Post-it'in hafif yapışkanı hangi şirketin laboratuvarında bulundu?|3M|IBM|Kodak|Xerox
Theseus, Minotor'u hangi adadaki labirentte yendi?|Girit|Rodos|Sicilya|Kıbrıs
Flamingoların pembe rengi nereden gelir?|Yedikleri besinlerden|Doğuştan gelen genlerden|Güneşte kalmaktan|Suyun sıcaklığından
"Robot" sözcüğü hangi dilden dünyaya yayıldı?|Çekçe|Almanca|Yunanca|Latince
Dünyanın en pahalı baharatı olarak bilinen hangisidir?|Safran|Vanilya|Kakule|Karabiber
`,
    zor: `
Işık boşlukta saniyede yaklaşık kaç kilometre yol alır?|300.000|30.000|3.000.000|150.000
Penisilini kim keşfetmiştir?|Alexander Fleming|Louis Pasteur|Marie Curie|Isaac Newton
"Genel verici" olarak bilinen kan grubu hangisidir?|0 Rh−|AB Rh+|A Rh+|B Rh−
"Sefiller" romanının yazarı kimdir?|Victor Hugo|Charles Dickens|Lev Tolstoy|Dostoyevski
Suşiyi saran yeşil-siyah yosun yaprağına ne denir?|Nori|Wasabi|Tofu|Miso
Elektriksel direncin birimi nedir?|Ohm|Amper|Volt|Joule
Hangisi yumurtlayan bir memelidir?|Ornitorenk|Kanguru|Yarasa|Balina
Standart bir piyanoda kaç tuş bulunur?|88|76|96|64
İnsanın kaç süt dişi olur?|20|28|32|16
İnsan vücudundaki en uzun kemik hangisidir?|Uyluk kemiği (femur)|Kaval kemiği|Pazu kemiği|Köprücük kemiği
Güneş Sistemi'nin en sıcak gezegeni hangisidir?|Venüs|Merkür|Mars|Jüpiter
Ahtapotun kaç kalbi vardır?|3|1|2|4
"Don Kişot" romanının yazarı kimdir?|Cervantes|Shakespeare|Dante|Goethe
Elmas hangi elementten oluşur?|Karbon|Silisyum|Azot|Kalsiyum
Sesten hızlı uçakların hızı hangi birimle ifade edilir?|Mach|Knot|Beaufort|Richter
Nobel Ödülü'nü hem Fizik hem Kimya dalında kazanan bilim insanı kimdir?|Marie Curie|Linus Pauling|Albert Einstein|Niels Bohr
İnsan vücudunun en küçük kemiği hangisidir?|Üzengi kemiği|Örs kemiği|Çekiç kemiği|Köprücük kemiği
"Saatleri Ayarlama Enstitüsü" romanının anlatıcısı ve başkahramanı kimdir?|Hayri İrdal|Halit Ayarcı|Selim Işık|Turgut Özben
Elektromanyetik indüksiyonu keşfeden bilim insanı kimdir?|Michael Faraday|James Clerk Maxwell|Georg Ohm|André-Marie Ampère
Mutlak sıfır yaklaşık kaç santigrat derecedir?|-273|-196|-300|-250
Oda sıcaklığında sıvı olan tek ametal hangisidir?|Brom|Klor|İyot|Kükürt
Özgürlük Heykeli'nin iç iskeletini de tasarlayan Fransız mühendis kimdir?|Gustave Eiffel|Ferdinand de Lesseps|Isambard Brunel|Joseph Paxton
Zürafanın boynunda kaç omur vardır?|7|14|10|12
Dünyadaki tatlı suyun büyük bölümü nerede bulunur?|Buzullarda|Yer altında|Göllerde|Nehirlerde
Einstein 1921 Nobel Fizik Ödülü'nü hangi çalışmasıyla aldı?|Fotoelektrik olay|Özel görelilik|Genel görelilik|Brown hareketi
"Hipopotam" sözcüğü Eski Yunancada ne anlama gelir?|Nehir atı|Su domuzu|Büyük burun|Çamur ayısı
Malayca kökenli "orangutan" sözcüğü ne demektir?|Orman insanı|Ağaç adam|Kızıl maymun|Dağ ruhu
Pandora'nın küpü açılınca, en sonunda içinde ne kalmıştır?|Umut|Aşk|Zaman|Ölüm
Edison'la ortak şirket kuran, ampulün mucitlerinden biri olan İngiliz kimdir?|Joseph Swan|Michael Faraday|James Watt|Humphry Davy
Charles Babbage'ın makinesi için ilk algoritmayı yazdığı kabul edilen kadın kimdir?|Ada Lovelace|Grace Hopper|Marie Curie|Hedy Lamarr
Gökyüzü neden mavi görünür?|Güneş ışığının havada saçılması|Denizlerin gökyüzüne yansıması|Ozon tabakasının mavi rengi|Havadaki mavi renkli gazlar
Hidrojen adı Eski Yunancada hangi anlamdan gelir?|Su yapan|Hafif gaz|Yanıcı hava|Güneş taşı
`,
  },
  spor: {
    kolay: `
Bir futbol takımı sahaya kaç oyuncuyla çıkar?|11|10|9|12
Basketbolda bir takım sahada kaç oyuncuyla oynar?|5|6|7|4
Voleybolda bir takım sahada kaç oyuncuyla oynar?|6|5|7|9
Olimpiyat halkaları kaç tanedir?|5|4|6|7
Yaz Olimpiyatları kaç yılda bir düzenlenir?|4|2|3|5
Basketbolda üç sayı çizgisinin dışından atılan basket kaç sayıdır?|3|2|4|1
Bir futbol maçının normal süresi kaç dakikadır?|90|80|100|120
Futbolda bir oyuncunun bir maçta 3 gol atmasına ne denir?|Hat-trick|Rövaşata|Frikik|Ofsayt
"Filenin Sultanları" hangi spor dalındaki millî takımımızdır?|Voleybol|Basketbol|Hentbol|Su topu
"Kanarya" lakabıyla bilinen takım hangisidir?|Fenerbahçe|Galatasaray|Beşiktaş|Trabzonspor
"Kara Kartal" lakabıyla bilinen takım hangisidir?|Beşiktaş|Fenerbahçe|Galatasaray|Bursaspor
"Cimbom" lakabıyla bilinen takım hangisidir?|Galatasaray|Fenerbahçe|Beşiktaş|Göztepe
Michael Jordan hangi sporun efsanesidir?|Basketbol|Beyzbol|Amerikan futbolu|Tenis
Formula 1'de yarışın bittiğini hangi bayrak gösterir?|Damalı bayrak|Kırmızı bayrak|Sarı bayrak|Mavi bayrak
Satrançta tehdit altındaki şahın hiçbir kaçışı kalmayınca oyunu bitiren duruma ne denir?|Şah mat|Rok|Pat|Gambit
Futbolda penaltı noktası kaleye kaç metre uzaklıktadır?|11|9|12|16
Satranç tahtasında kaç kare vardır?|64|49|81|100
"Cep Herkülü" lakaplı sporcu kimdir?|Naim Süleymanoğlu|Hamza Yerlikaya|Rıza Kayaalp|Halil Mutlu
Futbolda aynı maçta ikinci sarı kartı gören oyuncuya ne olur?|Kırmızı kartla oyundan atılır|Takımına penaltı verilir|10 dakika oyun dışı kalır|Uyarı alır, oyuna devam eder
Voleybolda bir maçı kazanmak için kaç set almak gerekir?|3|2|4|5
Wimbledon'da oyuncuların neredeyse tamamen hangi renkte giyinmesi zorunludur?|Beyaz|Yeşil|Krem|Gri
Okçulukta hedefin tam ortası hangi renktedir?|Sarı|Kırmızı|Mavi|Siyah
Bursaspor'un simgesi ve lakabı olan hayvan hangisidir?|Timsah|Kaplan|Kartal|Aslan
Teniste sıfır puana ne denir?|Love|Deuce|Ace|Let
Voleybolda bir set (beşinci set hariç) kaç sayıda biter?|25|21|15|30
Pehlivanların zeytinyağı sürünüp güreştiği geleneksel güreş türü hangisidir?|Yağlı güreş|Karakucak|Aba güreşi|Sumo
Türk sporlarından cirit hangi hayvanın üzerinde oynanır?|At|Deve|Eşek|Boğa
Teniste sayıyı başlatan ilk vuruşa ne denir?|Servis|Vole|Lob|Bekhend
Bayrak yarışında takım arkadaşına elden ele geçirilen nesne nedir?|Baton|Kemer|Top|Kurdele
Olimpiyat meşalesi hangi antik kentte yakılır?|Olimpiya|Atina|Delfi|Sparta
Maraton koşusu yaklaşık kaç kilometredir?|42|21|50|36
Boks ringi hangi şekildedir?|Kare|Yuvarlak|Altıgen|Sekizgen
`,
    orta: `
Hentbolda bir takım sahada kaç oyuncuyla oynar (kaleci dâhil)?|7|6|5|11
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
Buz hokeyinde sopayla vurulan yassı diske ne ad verilir?|Puck (pak)|Frizbi|Baton|Shuttlecock
Filenin Sultanları 2023 Avrupa Şampiyonası'nda hangi madalyayı kazandı?|Altın|Gümüş|Bronz|Madalya alamadı
Fenerbahçe'nin stadının adı nedir?|Şükrü Saracoğlu|Ali Sami Yen|İnönü|Atatürk Olimpiyat
İlk FIFA Dünya Kupası hangi ülkede düzenlendi?|Uruguay|Brezilya|İtalya|Fransa
"Cep Herkülü" lakaplı halterci üst üste kaç olimpiyatta altın madalya kazandı?|3|2|4|1
Teniste bir sette 6-6 olunca oynanan belirleyici oyuna ne denir?|Tie-break|Deuce|Match point|Break point
UEFA Şampiyonlar Ligi'nin 1992'den önceki adı neydi?|Şampiyon Kulüpler Kupası|Kupa Galipleri Kupası|UEFA Kupası|Fuar Şehirleri Kupası
Türkiye ev sahipliği yaptığı EuroBasket 2001 finalinde hangi ülkeye yenildi?|Yugoslavya|İspanya|Yunanistan|Litvanya
Tour de France'ta genel klasman liderinin giydiği forma hangi renktir?|Sarı|Yeşil|Beyaz|Puantiyeli
Basketbolda çember yerden kaç metre yüksektedir?|3,05|2,75|3,35|2,45
Klasik 32 parçalı futbol topunda kaç tane beşgen parça vardır?|12|20|32|16
Türkiye, Euro 2008 yarı finalinde hangi takıma 3-2 yenildi?|Almanya|İspanya|Hollanda|Rusya
Michael Jordan'ın altı NBA şampiyonluğunu da yaşadığı takım hangisidir?|Chicago Bulls|Los Angeles Lakers|Boston Celtics|Detroit Pistons
Bowling'de üst üste üç strike yapmaya hangi hayvanın adı verilir?|Hindi|Kartal|Kaz|Güvercin
Basketbolu icat eden James Naismith hangi ülkede doğdu?|Kanada|ABD|İskoçya|İngiltere
Dekatlonda sporcular kaç branşta yarışır?|10|7|5|12
Trabzonspor'un renkleri hangisidir?|Bordo-mavi|Sarı-kırmızı|Yeşil-beyaz|Siyah-beyaz
Krikette sıfır sayıyla oyundan çıkmaya hangi hayvanın adı verilir?|Ördek|Kaz|Horoz|Baykuş
Maçtan önce haka yapmasıyla ünlü All Blacks hangi ülkenin rugby takımıdır?|Yeni Zelanda|Avustralya|Güney Afrika|Fiji
Golf toplarının üzerinde neden küçük çukurlar vardır?|Havada daha uzağa gitmesi için|Daha rahat tutulması için|Suda yüzebilmesi için|Gece parlaması için
1966 Dünya Kupası'nın maskotu hangi hayvandı?|Aslan|Kartal|Boğa|Ayı
`,
    zor: `
Galatasaray 2000 UEFA Kupası finalinde hangi takımı yendi?|Arsenal|Real Madrid|Chelsea|Leeds United
Galatasaray 2000 UEFA Süper Kupası'nda hangi takımı yendi?|Real Madrid|Barcelona|Bayern Münih|Manchester United
Hangisi bir Grand Slam tenis turnuvası değildir?|Miami Açık|Wimbledon|Roland Garros|Avustralya Açık
Wimbledon hangi zeminde oynanır?|Çim|Toprak|Sert kort|Halı
Roland Garros hangi zeminde oynanır?|Toprak|Çim|Sert kort|Halı
Rafael Nadal en çok hangi Grand Slam turnuvasını kazanmıştır?|Roland Garros|Wimbledon|ABD Açık|Avustralya Açık
Sumo güreşçilerinin yarıştığı yükseltilmiş yuvarlak alana ne denir?|Dohyo|Dojo|Tatami|Kumite
Golfte bir deliği parın bir vuruş altında bitirmeye ne denir?|Birdie|Eagle|Bogey|Albatros
Hangi spor dalında "ippon" maçı anında kazandırır?|Judo|Güreş|Boks|Tekvando
Türkiye Erkek Basketbol Millî Takımı 2010 Dünya Şampiyonası'nda hangi madalyayı kazandı?|Gümüş|Altın|Bronz|Madalya alamadı
Türkiye'ye ilk olimpiyat altın madalyasını kazandıran sporcu kimdir?|Yaşar Erkan|Hamit Kaplan|Yaşar Doğu|Naim Süleymanoğlu
Badmintonda oyuncuların karşıya vurduğu tüylü nesnenin adı nedir?|Shuttlecock|Frisbee|Bumerang|Diabolo
Masa tenisinde bir set kaç sayıya oynanır?|11|21|15|25
İlk FIFA Dünya Kupası hangi yıl düzenlendi?|1930|1950|1924|1934
Standart bir golf turunda kaç delik oynanır?|18|9|12|24
1994 Dünya Kupası finalinde son penaltıyı kaçıran İtalyan futbolcu kimdir?|Roberto Baggio|Franco Baresi|Paolo Maldini|Daniele Massaro
1972'de Boris Spassky'yi yenerek dünya satranç şampiyonu olan Amerikalı kimdir?|Bobby Fischer|Garry Kasparov|Anatoly Karpov|Mikhail Tal
1968 Meksika Olimpiyatları'nda uzun atlamada 8,90 metreyle dünya rekoru kıran atlet kimdir?|Bob Beamon|Carl Lewis|Mike Powell|Jesse Owens
NBA'de tek maçta 100 sayı atan basketbolcu kimdir?|Wilt Chamberlain|Kobe Bryant|Kareem Abdul-Jabbar|Bill Russell
Sarı ve kırmızı kartlar ilk kez hangi Dünya Kupası'nda kullanıldı?|1970|1966|1974|1978
Fenerbahçe 2017'de EuroLeague şampiyonu olurken finalde hangi takımı yendi?|Olympiacos|Real Madrid|CSKA Moskova|Panathinaikos
Maratonun 42,195 km'lik mesafesi ilk kez hangi Olimpiyat'ta uygulandı?|1908 Londra|1896 Atina|1912 Stockholm|1924 Paris
Euro 2008 çeyrek finalinde Türkiye, Hırvatistan'ı penaltılarda kaç-kaç yendi?|3-1|4-3|5-4|4-2
1936 Berlin Olimpiyatları'nda 4 altın madalya kazanan Amerikalı atlet kimdir?|Jesse Owens|Carl Lewis|Paavo Nurmi|Emil Zátopek
Modern Olimpiyat Oyunları'nın kurucusu sayılan Fransız kimdir?|Pierre de Coubertin|Alice Milliat|Henri Delaunay|Henri Desgrange
Kayak ve atıcılığı bir arada yapan kış sporu hangisidir?|Biatlon|Triatlon|Pentatlon|Dekatlon
Super Bowl'un numarası neden Romen rakamıyla yazılır?|Yıl ile karışmaması için|Kuralların Latince yazılması yüzünden|Kurucusunun İtalyan olması yüzünden|Sponsorun isteği yüzünden
Dünya Kupası'nda 1970'e kadar verilen kupa hangi FIFA başkanının adını taşıyordu?|Jules Rimet|João Havelange|Stanley Rous|Sepp Blatter
1997'de dünya şampiyonu Kasparov'u yenen satranç bilgisayarı hangisidir?|Deep Blue|Watson|AlphaGo|Stockfish
Voleybolda farklı renk forma giyen ve yalnız arka sırada oynayan oyuncuya ne denir?|Libero|Pasör|Smaçör|Korner
Her yıl takvimdeki ilk Grand Slam tenis turnuvası hangisidir?|Avustralya Açık|Roland Garros|Wimbledon|ABD Açık
Ragbide topu rakip sayı alanında yere değdirerek kazanılan sayıya ne denir?|Try|Gol|Smaç|Faul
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
And Dağları hangi kıtadadır?|Güney Amerika|Asya|Kuzey Amerika|Avrupa
Mısır medeniyetine hayat veren büyük nehir hangisidir?|Nil|Fırat|Dicle|Amazon
Türkiye Büyük Millet Meclisi hangi şehirde açıldı?|Ankara|İstanbul|Sivas|Erzurum
Japonya'nın başkenti neresidir?|Tokyo|Kyoto|Osaka|Hiroşima
Machu Picchu antik kenti hangi ülkededir?|Peru|Meksika|Bolivya|Şili
Plaka kodu 07 olan il hangisidir?|Antalya|Adana|Mersin|Aydın
Yüz ölçümüne göre dünyanın en küçük ülkesi hangisidir?|Vatikan|Monako|San Marino|Lihtenştayn
Hangisi Türkiye'nin kara komşusu değildir?|Ürdün|Bulgaristan|Ermenistan|İran
Atatürk hangi şehirde doğdu?|Selanik|İstanbul|Manastır|Ankara
Dünyanın en büyük adası hangisidir?|Grönland|Madagaskar|Borneo|Yeni Gine
Kalıcı yerleşik nüfusu bulunmayan kıta hangisidir?|Antarktika|Avustralya|Avrupa|Güney Amerika
Türkiye'de çay üretiminin merkezi sayılan il hangisidir?|Rize|Trabzon|Giresun|Ordu
Roma'da gladyatör dövüşlerinin yapıldığı dev amfitiyatro hangisidir?|Kolezyum|Pantheon|Forum|Circus Maximus
İzmir'in simgesi Saat Kulesi hangi meydandadır?|Konak|Alsancak|Karşıyaka|Bornova
Kız Kulesi İstanbul'da hangi su yolunun içinde yer alır?|Boğaz|Haliç|Marmara Denizi|Karadeniz
Dünyanın en büyük kıtası hangisidir?|Asya|Afrika|Kuzey Amerika|Avrupa
Nil Nehri hangi denize dökülür?|Akdeniz|Kızıldeniz|Karadeniz|Atlas Okyanusu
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
Yüz ölçümü en büyük ilimiz hangisidir?|Konya|Sivas|Erzurum|Ankara
Avustralya'nın başkenti neresidir?|Kanberra|Sidney|Melbourne|Perth
Kanada'nın başkenti neresidir?|Ottawa|Toronto|Vancouver|Montreal
Yüz ölçümü en büyük ülke hangisidir?|Rusya|Kanada|Çin|ABD
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Arabistan Çölü
Peri bacalarıyla ünlü Göreme hangi ildedir?|Nevşehir|Kayseri|Aksaray|Niğde
Pamukkale travertenleri hangi ildedir?|Denizli|Aydın|Burdur|Afyonkarahisar
Başkenti Astana olan, hem Asya'da hem Avrupa'da toprağı bulunan ülke hangisidir?|Kazakistan|Rusya|Azerbaycan|Gürcistan
İbrahim Müteferrika ilk Türk matbaasını hangi dönemde kurdu?|Lale Devri|Tanzimat Dönemi|Meşrutiyet Dönemi|Kuruluş Dönemi
Efes'te bulunan ve Dünyanın Yedi Harikası'ndan biri sayılan yapı hangisidir?|Artemis Tapınağı|Zeus Heykeli|Halikarnas Mozolesi|İskenderiye Feneri
Başkomutanlık Meydan Muharebesi hangi tarihte kazanıldı?|30 Ağustos 1922|26 Ağustos 1922|13 Eylül 1921|9 Eylül 1922
Sivas Kongresi hangi yıl toplandı?|1919|1920|1918|1921
Truva (Troya) Antik Kenti hangi ilimizdedir?|Çanakkale|Balıkesir|İzmir|Edirne
Fatih Sultan Mehmet İstanbul'u fethettiğinde kaç yaşındaydı?|21|25|19|28
Mustafa Kemal'e "Gazi" unvanı hangi savaşın ardından verildi?|Sakarya Meydan Muharebesi|Büyük Taarruz|Çanakkale Savaşı|Birinci İnönü Muharebesi
Dünyanın en uzun ortak kara sınırı hangi iki ülke arasındadır?|Kanada ve ABD|Rusya ve Kazakistan|Çin ve Moğolistan|Arjantin ve Şili
Bayrağında sedir ağacı bulunan ülke hangisidir?|Lübnan|Suriye|Ürdün|Kıbrıs
Vezüv Yanardağı'nın patlamasıyla küle gömülen ve kalıntılarıyla ünlü antik kent hangisidir?|Pompeii|Efes|Kartaca|Truva
Bugünkü Ayasofya'yı yaptıran Bizans imparatoru kimdir?|Justinianus|Konstantin|Herakleios|Theodosius
Antik Dünyanın Yedi Harikası'ndan günümüze ayakta kalan hangisidir?|Giza'daki Büyük Piramit|Rodos Heykeli|Babil Asma Bahçeleri|İskenderiye Feneri
Dünyanın en kurak çöllerinden biri sayılan Atacama'nın büyük bölümü hangi ülkededir?|Şili|Arjantin|Peru|Meksika
Venedik'teki binalar hangi malzemeden kazıklar üzerine kurulmuştur?|Ahşap|Taş|Demir|Beton
Efes Antik Kenti hangi ildedir?|İzmir|Aydın|Muğla|Denizli
UNESCO listesindeki tarihi evleriyle ünlü Safranbolu hangi ilimizdedir?|Karabük|Bartın|Bolu|Zonguldak
`,
    zor: `
Fatih Sultan Mehmet kaçıncı Osmanlı padişahıdır?|7.|6.|8.|10.
Soyadı Kanunu hangi yıl çıkarıldı?|1934|1928|1923|1938
Fransız İhtilali hangi yıl gerçekleşti?|1789|1776|1815|1848
Yüz ölçümü en küçük ilimiz hangisidir?|Yalova|Kilis|Bartın|Düzce
Brezilya'nın başkenti neresidir?|Brasília|Rio de Janeiro|São Paulo|Salvador
Afrika'nın en yüksek dağı hangisidir?|Kilimanjaro|Kenya Dağı|Atlas Dağları|Ruwenzori
Sümela Manastırı hangi ildedir?|Trabzon|Rize|Giresun|Artvin
Divriği Ulu Camii ve Darüşşifası hangi ildedir?|Sivas|Erzurum|Kayseri|Malatya
Dev heykelleriyle ünlü Nemrut Dağı hangi ildedir?|Adıyaman|Malatya|Şanlıurfa|Diyarbakır
Göbeklitepe hangi ildedir?|Şanlıurfa|Mardin|Adıyaman|Gaziantep
Büyük Taarruz hangi tarihte başladı?|26 Ağustos 1922|30 Ağustos 1922|9 Eylül 1922|23 Ağustos 1921
Sakarya Meydan Muharebesi hangi yıl yapıldı?|1921|1920|1922|1919
Osmanlı Devleti'nin son padişahı kimdir?|VI. Mehmed Vahdeddin|V. Mehmed Reşad|II. Abdülhamid|Abdülmecid Efendi
Dünyanın en derin gölü hangisidir?|Baykal Gölü|Tanganika Gölü|Victoria Gölü|Hazar Denizi
Türkiye'de kadınlara milletvekili seçme ve seçilme hakkı hangi yıl tanındı?|1934|1930|1923|1946
1514'te Osmanlılar ile Safeviler arasında yapılan savaş hangisidir?|Çaldıran Savaşı|Mercidabık Savaşı|Ridaniye Savaşı|Otlukbeli Savaşı
Bilinen ilk yazılı barış antlaşması Kadeş Antlaşması hangi iki devlet arasında imzalandı?|Hititler ve Mısırlılar|Sümerler ve Babiller|Asurlular ve Urartular|Persler ve Yunanlar
Anadolu Selçuklularının 1243'te Moğollara yenildiği savaş hangisidir?|Kösedağ Savaşı|Miryokefalon Savaşı|Yassıçemen Savaşı|Dandanakan Savaşı
1215'te İngiltere kralının yetkilerini sınırlayan belge hangisidir?|Magna Carta|Haklar Bildirgesi|Vestfalya Antlaşması|Viyana Kongresi Kararları
Büyük İskender'in MÖ 333'te Pers Kralı III. Darius'u yendiği, bugünkü Hatay yakınlarındaki savaş hangisidir?|İssos Savaşı|Gaugamela Savaşı|Granikos Savaşı|Termopylae Savaşı
Tarihin en kısa savaşı olarak bilinen, yaklaşık 40 dakika süren 1896 savaşında İngiltere hangi yerle savaştı?|Zanzibar|Madagaskar|Zululand|Hawaii
Kleopatra hangi hanedana mensuptu?|Ptolemaios Hanedanı|Selevkos Hanedanı|Antigonos Hanedanı|Ahameniş Hanedanı
Kendisi gibi bütün komşularının da denize kıyısı olmayan iki ülkeden biri Lihtenştayn'dır. Diğeri hangisidir?|Özbekistan|Moğolistan|Nepal|Bolivya
UNESCO'ya göre Göbeklitepe'deki yapılar yaklaşık kaç yıl önce inşa edilmeye başlandı?|11.500|7.000|8.500|5.000
Dünyanın en yüksek kesintisiz şelalesi sayılan Angel Şelalesi hangi ülkededir?|Venezuela|Brezilya|Kolombiya|Peru
Hitit başkenti Hattuşa bugün hangi ilimizin sınırları içindedir?|Çorum|Yozgat|Kırşehir|Çankırı
Gordion düğümünü kılıçla keserek çözdüğü anlatılan kişi kimdir?|Büyük İskender|Jül Sezar|Hannibal|Napolyon
Macellan'ın filosundan dünya turunu tamamlayabilen tek gemi hangisidir?|Victoria|Trinidad|Concepción|Santiago
1526 Mohaç Meydan Muharebesi'nde Osmanlı hangi ülkenin ordusunu yendi?|Macaristan|Avusturya|Polonya|Romanya
Rosetta Taşı'ndaki hiyerogliflerin çözülmesinde anahtar olan dil hangisidir?|Eski Yunanca|Latince|İbranice|Aramice
Antik Yunan kolonicileri İstanbul'u hangi adla kurdu?|Bizantion|Konstantinopolis|Nova Roma|Nikomedia
Çin'de ilk imparatorun mezarını koruyan Terakota Ordusu hangi imparatora aittir?|Qin Shi Huang|Kubilay Han|Han Wudi|Kangxi
Kartacalı komutan Hannibal, Alpler'i hangi sıra dışı savaş hayvanlarıyla aşmasıyla ünlüdür?|Filler|Develer|Aslanlar|Boğalar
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
"Aslan Kral" filminin başkahramanı olan aslanın adı nedir?|Simba|Mufasa|Scar|Nala
"Squid Game" hangi ülkenin dizisidir?|Güney Kore|Japonya|Çin|Tayland
Jon Snow hangi dizinin karakteridir?|Game of Thrones|Vikings|The Witcher|House of Cards
"Şımarık" şarkısı kime aittir?|Tarkan|Mustafa Sandal|Kenan Doğulu|Mahsun Kırmızıgül
"Megastar" lakaplı şarkıcı kimdir?|Tarkan|Kenan Doğulu|Mustafa Sandal|Hande Yener
"Minik Serçe" lakaplı sanatçı kimdir?|Sezen Aksu|Ajda Pekkan|Sertab Erener|Nilüfer
"Arkadaşım Eşek" şarkısı kime aittir?|Barış Manço|Cem Karaca|Erkin Koray|Fikret Kızılok
"Bohemian Rhapsody" hangi grubun şarkısıdır?|Queen|The Beatles|Pink Floyd|Led Zeppelin
"Thriller" albümü kime aittir?|Michael Jackson|Prince|Madonna|Elvis Presley
"Kibar Feyzo" filminde Maho Ağa'yı kim canlandırdı?|Şener Şen|Münir Özkul|İlyas Salman|Halit Akçatepe
"Kurtlar Vadisi"nde Polat Alemdar'ı kim canlandırdı?|Necati Şaşmaz|Oktay Kaynarca|Gürkan Uygun|Kenan İmirzalıoğlu
"Gülpembe" ve "Dağlar Dağlar" şarkıları kime aittir?|Barış Manço|Cem Karaca|Erkin Koray|Fikret Kızılok
"Aşk-ı Memnu" dizisinde Bihter'i kim canlandırdı?|Beren Saat|Hazal Kaya|Nebahat Çehre|Tuba Büyüküstün
"Ezel" dizisinde Ramiz Dayı'yı kim canlandırdı?|Tuncel Kurtiz|Haluk Bilginer|Çetin Tekindor|Şener Şen
Barbie filmi hangi filmle aynı gün vizyona girip "Barbenheimer" akımını doğurdu?|Oppenheimer|Dune|Indiana Jones|Mission: Impossible
"Wednesday" dizisinde Wednesday Addams'ı kim canlandırdı?|Jenna Ortega|Millie Bobby Brown|Sydney Sweeney|Emma Myers
The Beatles'ın tanınmış dörtlüsünde davulcu kimdir?|Ringo Starr|John Lennon|Paul McCartney|George Harrison
"Titanik" filminde Rose'u kim canlandırdı?|Kate Winslet|Cate Blanchett|Nicole Kidman|Emma Thompson
Minecraft'ta sessizce yaklaşıp patlayan yeşil yaratığın adı nedir?|Creeper|Zombi|Enderman|İskelet
Pikachu hangi türden bir Pokémon'dur?|Elektrik|Ateş|Su|Ot
Pac-Man hangi renktedir?|Sarı|Kırmızı|Mavi|Yeşil
Doge memindeki köpek hangi ırktandır?|Shiba Inu|Akita|Husky|Corgi
"Rickroll" şakasında kullanılan şarkıyı kim söylüyor?|Rick Astley|Michael Jackson|Elton John|Rick James
Among Us'ta mürettebattan biri gibi davranan düşman rol hangisidir?|Impostor|Casus|Hırsız|Haydut
Gitar tellerine vurmak için kullanılan küçük üçgen parçaya ne denir?|Pena|Arşe|Baget|Kapodastro
Standart bir gitarda kaç tel bulunur?|6|4|5|7
Sünger Bob hangi su altı kasabasında yaşar?|Bikini Bottom|Atlantis|Coral Bay|Aqua City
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
"Harry Potter"da Harry'nin okuduğu büyücülük okulunun adı nedir?|Hogwarts|Durmstrang|Beauxbatons|Ilvermorny
The Beatles hangi ülkenin grubudur?|İngiltere|ABD|İrlanda|Avustralya
"Yeşilçam'ın Sultanı" olarak anılan oyuncu kimdir?|Türkan Şoray|Hülya Koçyiğit|Fatma Girik|Filiz Akın
"Tamirci Çırağı" ve "Namus Belası" şarkıları kime aittir?|Cem Karaca|Barış Manço|Erkin Koray|Edip Akbayram
"Breaking Bad"de Walter White'ı kim canlandırdı?|Bryan Cranston|Aaron Paul|Bob Odenkirk|Giancarlo Esposito
MFÖ grubunun adı hangi üç sanatçının baş harflerinden oluşur?|Mazhar, Fuat, Özkan|Murat, Fatih, Orhan|Mehmet, Feridun, Ömer|Mustafa, Fikret, Ozan
Haluk Bilginer 2019'da Uluslararası Emmy'yi hangi dizideki rolüyle kazandı?|Şahsiyet|Ezel|Masum|Tatlı Hayat
Sertab Erener'in 2003'te Eurovision'u kazandığı şarkının adı nedir?|Everyway That I Can|Düm Tek Tek|Shake It Up Şekerim|Dinle
Tetris oyunu ilk olarak hangi ülkede geliştirildi?|Sovyetler Birliği|Japonya|ABD|Almanya
"Avrupa Yakası"nda Burhan Altıntop'u kim canlandırdı?|Engin Günaydın|Haluk Bilginer|Cem Yılmaz|Yılmaz Erdoğan
Disney'in ilk uzun metrajlı animasyon filmi hangisidir?|Pamuk Prenses ve Yedi Cüceler|Pinokyo|Bambi|Fantasia
"Yüzüklerin Efendisi" film üçlemesinin yönetmeni kimdir?|Peter Jackson|Christopher Nolan|Steven Spielberg|Ridley Scott
Zelda serisinin çoğu oyununda yönettiğimiz kahramanın adı nedir?|Link|Zelda|Ganon|Epona
YouTube'a yüklenen ilk video nerede çekildi?|Hayvanat bahçesinde|Plajda|Üniversitede|Havalimanında
Squid Game'de oynanan ilk oyun hangisidir?|Kırmızı ışık yeşil ışık|Misket|Halat çekme|Şeker oyma
Rubik küpü hangi ülkede icat edildi?|Macaristan|Almanya|Japonya|Çin
"The Simpsons" ailesi hangi kurgusal şehirde yaşar?|Springfield|Quahog|South Park|Bikini Bottom
Ekşi Sözlük hangi yıl kuruldu?|1999|2003|1995|2008
Şirinler hangi ülkenin çizgi romanında doğdu?|Belçika|Fransa|ABD|Japonya
Mario ve Zelda'nın yaratıcılarından biri olan oyun tasarımcısı kimdir?|Shigeru Miyamoto|Hideo Kojima|Satoru Iwata|Gunpei Yokoi
`,
    zor: `
"Başlangıç" (Inception) filminin yönetmeni kimdir?|Christopher Nolan|Quentin Tarantino|David Fincher|Martin Scorsese
1972 yapımı ilk "Baba" (The Godfather) filminde Vito Corleone'yi kim canlandırdı?|Marlon Brando|Al Pacino|Robert De Niro|Joe Pesci
"Casablanca" filminde Rick'i kim canlandırdı?|Humphrey Bogart|Cary Grant|Clark Gable|James Stewart
"Uzun İnce Bir Yoldayım"ın sözleri kime aittir?|Âşık Veysel|Neşet Ertaş|Karacaoğlan|Yunus Emre
"Bozkırın Tezenesi" olarak anılan sanatçı kimdir?|Neşet Ertaş|Âşık Veysel|Musa Eroğlu|Arif Sağ
"Bir Derdim Var" şarkısı hangi gruba aittir?|mor ve ötesi|Duman|Athena|maNga
"Senden Daha Güzel" şarkısı hangi gruba aittir?|Duman|mor ve ötesi|Athena|Kurban
"Gesi Bağları" türküsü hangi ilimize aittir?|Kayseri|Konya|Sivas|Yozgat
"Selvi Boylum Al Yazmalım" filminde Asya'yı kim canlandırdı?|Türkan Şoray|Hülya Koçyiğit|Fatma Girik|Filiz Akın
"Buz Devri"ndeki palamut peşindeki sincabın adı nedir?|Scrat|Sid|Manny|Diego
"Hababam Sınıfı" hangi yazarın eserinden uyarlanmıştır?|Rıfat Ilgaz|Aziz Nesin|Orhan Kemal|Sait Faik
"Eşkıya" filminin yönetmeni kimdir?|Yavuz Turgul|Ertem Eğilmez|Nuri Bilge Ceylan|Çağan Irmak
"Kış Uykusu" ile Cannes'da Altın Palmiye kazanan yönetmen kimdir?|Nuri Bilge Ceylan|Yılmaz Güney|Fatih Akın|Semih Kaplanoğlu
"Leyla ile Mecnun" dizisinde Mecnun'u kim canlandırdı?|Ali Atay|Serkan Keskin|Cengiz Bozkurt|Ahmet Mümtaz Taylan
"Adam Olacak Çocuk" programını kim sunardı?|Barış Manço|Cem Karaca|Zeki Müren|Erkin Koray
1964 Berlin Film Festivali'nde Altın Ayı kazanan Metin Erksan filmi hangisidir?|Susuz Yaz|Sevmek Zamanı|Yılanların Öcü|Kuyu
1997 Eurovision'da "Dinle" şarkısıyla Türkiye'ye üçüncülük getiren sanatçı kimdir?|Şebnem Paker|Sertab Erener|Athena|Kenan Doğulu
Muhsin Ertuğrul'un 1931 yapımı, ilk Türk sesli filmi hangisidir?|İstanbul Sokaklarında|Ateşten Gömlek|Bir Millet Uyanıyor|Aysel Bataklı Damın Kızı
Ferzan Özpetek'in 1997 yapımı ilk uzun metrajlı filmi hangisidir?|Hamam|Cahil Periler|Karşı Pencere|Harem Suare
maNga 2010 Eurovision'da hangi şarkıyla ikinci oldu?|We Could Be the Same|Bir Kadın Çizeceksin|Dursun Zaman|Cevapsız Sorular
En İyi Film Oscar'ını kazanan İngilizce olmayan ilk film hangisidir?|Parazit|Roma|Amélie|Hayat Güzeldir
Walt Disney, Mickey Mouse'a ilk olarak hangi adı düşünmüştü?|Mortimer|Maurice|Montgomery|Marvin
Gollum'un asıl adı nedir?|Sméagol|Déagol|Gríma|Bandobras
11 Oscar kazanıp Titanik ve Ben-Hur ile rekoru paylaşan film hangisidir?|Yüzüklerin Efendisi: Kralın Dönüşü|Batı Yakası Hikâyesi|Rüzgâr Gibi Geçti|Gladyatör
Hitchcock'un "Psycho" filmindeki duş sahnesinde kan yerine ne kullanıldığı söylenir?|Çikolata şurubu|Domates sosu|Boya|Nar ekşisi
Senkronize konuşma ve şarkı içeren ilk uzun metrajlı film olarak anılan yapım hangisidir?|Caz Şarkıcısı|Metropolis|Modern Zamanlar|Kayıp Dünya
Dünyanın ilk web sitesi hangi kurumda yayınlandı?|CERN|MIT|NASA|Stanford
E-posta adreslerinde @ işaretini seçen mühendis kimdir?|Ray Tomlinson|Tim Berners-Lee|Bill Gates|Vint Cerf
Do-re-mi nota adları hangi dildeki bir ilahinin dizelerinden türetilmiştir?|Latince|Yunanca|İtalyanca|İbranice
Yeşilçam Sokağı İstanbul'un hangi ilçesindedir?|Beyoğlu|Kadıköy|Üsküdar|Beşiktaş
"Jaws" çekilirken mekanik köpek balığına ekip hangi adı taktı?|Bruce|Sammy|Moby|Chomp
Doctor Who'nun zaman makinesi TARDIS neye benzer?|Mavi polis kulübesine|Kırmızı telefon kulübesine|Sarı taksiye|Mavi trene
"Emoji" sözcüğü hangi dilden gelir?|Japonca|Korece|Çince|İngilizce
`,
  },
};

export const SORULAR = Object.entries(HAM).flatMap(([kategori, zorluklar]) =>
  Object.entries(zorluklar).flatMap(([zorluk, metin]) =>
    metin.trim().split('\n').map((satir) => {
      const [soru, dogru, ...yanlis] = satir.split('|').map((x) => x.trim());
      return { kategori, zorluk, soru, dogru, yanlis };
    }))).filter((s) => s.soru && s.dogru && s.yanlis.length === 3);
