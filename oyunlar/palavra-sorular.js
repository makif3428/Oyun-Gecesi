// Palavra soruları. Her satır: "Soru ___ ...|Doğru cevap|Sahte 1|Sahte 2|Sahte 3|kabul1;kabul2"
// ___ boşluğu gösterir. Son sütun (isteğe bağlı) doğru sayılacak başka yazılışlardır (sayılar için yazıyla da).
// Her bilgi ayrıca web'de güvenilir kaynaktan doğrulandı. Güncel durumu değişebilecek şeylerden kaçınıldı.
// Sahteler: oyun süresi dolduğunda ve seçenek azken ortaya "inandırıcı yalan" olarak eklenir.

const HAM = `
Vombatın dışkısı ___ şeklindedir.|Küp|Yıldız|Piramit|Spiral|küp şeklinde;kübik
Kutup ayısının tüyleri beyaz görünür ama derisi ___ renktedir.|Siyah|Pembe|Mavi|Gri|
Kediler ___ tadını alamaz.|Tatlı|Acı|Tuzlu|Ekşi|tatlıyı
Tembel hayvan tuvalet ihtiyacı için ağaçtan yaklaşık ___ bir kez iner.|Haftada|Günde|Ayda|Yılda|haftada bir;hafta
Japonya'da yapılan bir deneyde güvercinler ___ tablolarıyla Picasso tablolarını ayırt etmeyi öğrendi.|Monet|Rembrandt|Dalí|Van Gogh|
Kakapo, dünyada uçamayan tek ___ türüdür.|Papağan|Baykuş|Kartal|Kaz|
1932'de Avustralya ordusu, tarlaları basan ___ ile savaşıp kaybetti.|Emu|Kanguru|Yarasa|Tavşan|emular;emus
Japonya'daki Ōkunoshima adasında yüzlerce ___ serbestçe dolaşır.|Tavşan|Kedi|Geyik|Maymun|tavşanlar
Edinburgh Hayvanat Bahçesi'ndeki kral penguen Nils Olav, Norveç ordusunda ___ rütbesine yükseldi.|Tümgeneral|Albay|Amiral|Çavuş|general;major general
1859'da ABD ile İngiltere'yi savaşın eşiğine getiren olay, San Juan Adası'nda bir çiftçinin ___ vurmasıyla başladı.|Domuz|Köpek|At|İnek|domuzu
Pablo Escobar'ın çiftliğinden kaçanların torunları bugün Kolombiya nehirlerinde yaşayan ___ olarak çoğalıyor.|Su aygırı|Zürafa|Zebra|Fil|aygır;hipopotam
Denizatlarında doğumu yapan ___ olur.|Baba|Anne|Yavru|Sürünün yaşlısı|erkek;erkeği;baba denizatı
2007'de uzay boşluğuna çıkarılıp hayatta kalan minik canlı ___ idi.|Su ayısı|Hamamböceği|Karınca|Solucan|tardigrad;tardigrade
Uzaya gönderilen ilk hayvanlar ___ oldu.|Meyve sinekleri|Köpekler|Fareler|Maymunlar|meyve sineği;sinek
Ahtapotun kanı ___ renktedir.|Mavi|Yeşil|Mor|Siyah|
Parmak izleri insanınkine şaşırtıcı biçimde benzeyen Avustralya hayvanı: ___.|Koala|Kanguru|Vombat|Ornitorenk|koalalar
İngiltere'de sahibi belli olmayan sessiz kuğuların sahibi: ___.|Kral|Belediye|Donanma|Çiftçi birliği|taç;kraliyet;kraliçe;kral charles
Afrika'da filler ___ sesini duyunca kaçar.|Arı|Aslan|Sivrisinek|Fare|arı vızıltısı;arılar
Flamingonun yavrularını beslediği "kuş sütü" ___ renktedir.|Kırmızı|Beyaz|Sarı|Mavi|pembe;kırmızımsı
Zebra çizgilerinin ısırıcı ___ uzak tutmaya yaradığı deneylerle gösterildi.|Sinekleri|Aslanları|Akbabaları|Sıcağı|sinek;sinekler
1952'de Albert Einstein'a ___ cumhurbaşkanlığı teklif edildi.|İsrail|Almanya|İsviçre|ABD|
Mark Twain ___ kuyruklu yıldızıyla doğdu, aynı kuyruklu yıldız geri dönerken öldü.|Halley|Hale-Bopp|Encke|Swift|halley kuyruklu yıldızı
Isaac Newton kariyerinin bir döneminde İngiltere'nin ___ yönetti.|Darphanesini|Donanma tersanelerini|Posta teşkilatını|Kraliyet bahçelerini|darphane
Rusya Çarı Büyük Petro 1698'de ___ vergisi getirdi.|Sakal|Şapka|Parmak|Kedi|sakal vergisi
İngiltere'de 1696'dan 1851'e kadar evlerin ___ sayısına göre vergi alınırdı.|Pencere|Kapı|Perde|Merdiven|pencereleri
1518 yazında Strasbourg'da yüzlerce kişi günlerce durmadan ___.|Dans etti|Güldü|Ağladı|Zıpladı|dans;dans etmek
1962'de Tanganyika'da (bugünkü Tanzanya) bir okulda başlayan ___ salgını aylarca sürdü.|Kahkaha|Esneme|Hıçkırık|Ağlama|gülme
1814'te Londra sokaklarına ___ taşan bir sel birkaç kişinin ölümüne yol açtı.|Bira|Süt|Şarap|Zeytinyağı|
George Washington başkanlıktan sonra ülkenin en büyük ___ üreticilerinden biri oldu.|Viski|Peynir|Sabun|Şarap|
Wi-Fi ve Bluetooth'un öncüsü sayılan frekans atlama yöntemini patentleyen 1940'ların film yıldızı ___ idi.|Hedy Lamarr|Greta Garbo|Audrey Hepburn|Ingrid Bergman|lamarr
Bruce Lee 1958'de Hong Kong ___ şampiyonu oldu.|Cha-cha|Vals|Tango|Salsa|chacha;cha cha
1966'da çalınan Dünya Kupası'nı bir çalının dibinde ___ adlı köpek buldu.|Pickles|Rex|Rocky|Lassie|
Marie Curie'nin defterleri ___ olduğu için hâlâ kurşun kaplı kutularda saklanıyor.|Radyoaktif|Zehirli|Yanıcı|Mıknatıslı|radyasyon;radyoaktivite
Leonardo da Vinci defterlerini çoğunlukla ___ yazardı.|Ayna yazısıyla|Latince şifreyle|Kırmızı mürekkeple|Sembollerle|ayna;sağdan sola;aynada
Eyfel Kulesi 1889'da kurulurken ___ yıl sonra söküleceği şartıyla izin almıştı.|20|5|50|100|yirmi
Özgürlük Heykeli ilk yapıldığında ___ renkteydi.|Kahverengi|Beyaz|Altın|Mor|bakır;bakır rengi;kahve
Fanta, 1940'ta Almanya'da Coca-Cola şurubu ___ yüzünden bulunamayınca icat edildi.|Ambargo|Grev|Kıtlık|Sel|ticaret ambargosu
Roma İmparatoru Vespasianus ___ vergisi koyduğu için adı dillere düştü.|İdrar|Koku|Gölge|Banyo|çiş
Oyuncak ayıya "teddy bear" denmesi, bir av gezisinde ayı vurmayı reddeden ABD başkanından gelir: ___.|Roosevelt|Lincoln|Washington|Truman|theodore roosevelt;teddy roosevelt
Atatürk'ün kendi yazdığı bir ___ kitabı vardır.|Geometri|Fizik|Kimya|Astronomi|geometri kitabı
Noel Baba'nın ilham kaynağı Aziz Nikolaos'un bugünkü Türkiye'de doğduğu yer: ___.|Patara|Kapadokya|Efes|Alanya|
BM'nin New York binasında, bilinen en eski barış antlaşmalarından biri olan ___ Antlaşması'nın kopyası asılıdır.|Kadeş|Karlofça|Westfalya|Nanking|
Ayasofya'nın üst galerisindeki korkuluğa bir ___ savaşçısının kazıdığı isim yazısı hâlâ duruyor.|Viking|Samuray|Hun|Aztek|vikinglerden;İskandinav
İstanbul'daki Tünel, dünyanın ___ en eski yeraltı demiryoludur.|İkinci|Birinci|Üçüncü|Beşinci|2;2.;2'nci
Lale soğanları 16. yüzyılda ___ topraklarından Hollanda'ya gitti.|Osmanlı|Çin|Mısır|Japonya|osmanlı imparatorluğu;türkiye;istanbul
1961'de Cemal Gürsel'e gösterilen ilk yerli otomobil Devrim, tam önünde ___ bitirip durdu.|Benzin|Motor yağı|Akü|Fren|yakıt
1912 ile 1948 arasında olimpiyatlarda resim, heykel ve edebiyat gibi ___ yarışmaları da vardı.|Sanat|Satranç|Yemek|Moda|sanat dalları;resim;heykel
1900'den 1920'ye kadar olimpiyat spor dalları arasında ___ vardı.|Halat çekme|Yastık kavgası|Çuval yarışı|Kaşıkla yumurta taşıma|halat çekme yarışı
Apollo 14'ün komutanı Alan Shepard Ay yüzeyinde ___ vurdu.|Golf topu|Beyzbol topu|Tenis topu|Futbol topu|golf
2001'de Uluslararası Uzay İstasyonu'na ilk kez ısmarlanıp teslim edilen yemek ___ idi.|Pizza|Hamburger|Suşi|Hindi|
Nepal bayrağı, dünyada ___ olmayan tek ulusal bayraktır.|Dikdörtgen|Bantlı|Renkli|Simetrik|dörtgen;kare
İzlanda'da hiç ___ hattı yoktur.|Demiryolu|Otoyol|Havalimanı|Köprü|tren;demir yolu;tren yolu
Dünyada en çok saat dilimine sahip ülke: ___.|Fransa|Rusya|ABD|Çin|
Okyanustaki Nemo Noktası'na en yakın insanlar bazen Uzay İstasyonu'ndaki ___ oluyor.|Astronotlar|Balinacılar|Denizciler|Kaşifler|astronot
Kosta Rika 1948'de ___ kaldırıp parasını eğitime ayırdı.|Ordusunu|Hapishanelerini|Gümrük vergilerini|Resmî tatilleri|ordu
Fransa'da cumhurbaşkanı izniyle ___ biriyle evlenmek mümkündür.|Ölmüş|Rahip|Mahkûm|Askerî|ölü;ölmüş biriyle
Kinder Sürpriz'in ABD'de satışı, çikolatanın içindeki ___ yüzünden yasaktır.|Oyuncak|Alkol|Fıstık|Kafein|küçük oyuncak
Avustralya'da Burger King ___ adıyla bilinir.|Hungry Jack's|Kangaroo King|Burger Mate|Aussie Whopper|hungry jacks
İngiltere'de her yıl Cooper's Hill'in dik yamacından aşağı koca bir ___ yuvarlanır, yarışmacılar da peşinden koşar.|Peynir|Kabak|Fıçı|Top|peynir tekeri
1893'te ABD Yüksek Mahkemesi vergi açısından domatesin bir ___ olduğuna karar verdi.|Sebze|Meyve|Baklagil|Bitki|sebzedir
1904 Olimpiyat maratonunu önde bitirdiğini sanan Fred Lorz yolun bir kısmını ___ gitmişti.|Arabayla|Trenle|Bisikletle|Atla|araba;otomobil
Japonya'da bazı çiftçiler karpuzu kutuda yetiştirip ___ şeklinde satar.|Kare|Yıldız|Kalp|Piramit|küp;kübik
Panama şapkasının asıl memleketi: ___.|Ekvador|Meksika|Küba|Brezilya|
Olimpiyat altın madalyasının büyük kısmı aslında şu metaldir: ___.|Gümüş|Bakır|Pirinç|Bronz|gümüşten
Avustralya vahşi ___ yakalayıp Orta Doğu'ya ihraç eder.|Deve|Lama|Fil|Zürafa|develer
Singapur 1992'de ___ satışını yasakladı.|Sakız|Dondurma|Şeker|Gazoz|çiklet
Yunanistan'da antik alanlara ___ ile girmek yasaktır.|Yüksek topuklu ayakkabı|Şapka|Çanta|Kamera|topuklu;topuklu ayakkabı;yüksek topuk
İsviçre'de tek başına bir ___ beslemek yasa dışıdır, çünkü yalnız kalmaları hayvan hakkı ihlali sayılır.|Gine domuzu|Hamster|Kaplumbağa|Kedi|gine;gine domuzları
İsveç, enerji üretmek için komşu ülkelerden ___ ithal eder.|Çöp|Buz|Gübre|Saman|çöp ithal eder
Japonya'da 2011'den sonra bebek bezinden çok ___ satılmaya başladı.|Yetişkin bezi|Islak mendil|Ped|Maske|yetişkin bezleri;bez
İskoçya'nın ulusal hayvanı: ___.|Tek boynuzlu at|Aslan|Kurt|Geyik|unicorn;tekboynuzlu at
Gine domuzu ne Gine'den ne domuzdan; aslında ___ kökenlidir.|Güney Amerika|Afrika|Asya|Avrupa|güney amerikalı
Finlandiya'da trafik cezaları sürücünün ___ göre hesaplanır.|Gelirine|Yaşına|Araba fiyatına|Boyuna|gelir
İzlanda'da Noel arifesinde insanlar birbirine ___ hediye eder ve gece okur.|Kitap|Çorap|Kuru balık|Mum|kitaplar
Japonya'da milyonlarca insan Noel yemeği için ___ sipariş eder.|Kızartılmış tavuk|Hindi|Suşi|Pizza|tavuk;kfc;kızarmış tavuk
İspanya'da yılbaşı gecesi çan sesine uyarak on iki tane ___ yenir.|Üzüm|Nar|Elma|Fındık|üzümler
Danimarka'da 25. yaş gününde hâlâ bekâr olanın üzerine geleneksel olarak ___ serpilir.|Tarçın|Un|Şeker|Kakao|
Finlandiya'daki Eş Taşıma Şampiyonası'nda birinciye, taşıdığı eşin ağırlığınca ___ verilir.|Bira|Altın|Süt|Balık|
Venedik'te San Marco Meydanı'nda ___ para cezası gerektirir.|Güvercin beslemek|Bisiklete binmek|Şarkı söylemek|Kedi beslemek|güvercine yem vermek;güvercin
Kanada'nın Ontario eyaletinde 2009'dan beri ___ dilemek, tek başına suçu kabul sayılmaz.|Özür|Af|Mazeret|Teşekkür|özür dilemek
Uranüs'ün bulutlarındaki gaz yüzünden gezegen ___ gibi kokar.|Çürük yumurta|Naftalin|Sarımsak|Yanık lastik|yumurta;hidrojen sülfür
Dünyanın en pahalı kahvelerinden kopi luwak'ın çekirdekleri şu hayvanın dışkısından toplanır: ___.|Misk kedisi|Yarasa|Papağan|Kirpi|luwak;civet;misk
Vanilya aslında bir ___ bitkisidir.|Orkide|Palmiye|Kaktüs|Asma|
Dünyanın en büyük çölü Sahra değil, ___.|Antarktika|Gobi|Kalahari|Taklamakan|antartika
Tabanından zirvesine ölçülünce dünyanın en yüksek dağı Everest değil, Hawaii'deki ___.|Mauna Kea|Fuji|Mont Blanc|Kilimanjaro|
Dünya'nın merkezine en uzak nokta Everest değil, Ekvador'daki ___ yanardağıdır.|Chimborazo|Cotopaxi|Sangay|Tungurahua|
1979'da Sahra Çölü'nde yarım saat boyunca ___ yağdı.|Kar|Dolu|Çekirge|Kurbağa|
Dr. Seuss, "Green Eggs and Ham" kitabını yalnızca ___ farklı kelimeyle yazdı.|50|10|100|250|elli
Muz, içindeki potasyum yüzünden çok az miktarda ___ yayar.|Radyasyon|Işık|Elektrik|Manyetizma|radyoaktivite;radyoaktif
Yer fıstığı botanik açıdan fındık gibi sert kabuklu bir yemiş değil, bir ___ türüdür.|Baklagil|Sebze|Yosun|Kök|baklagiller
Fransız simgesi kruvasanın atası, Viyana'daki hilal şeklindeki ___ adlı hamur işidir.|Kipferl|Strudel|Krapfen|Pretzel|kipfel
Basketbol ilk oynandığında pota yerine ___ kullanıldı.|Şeftali sepeti|Çamaşır sepeti|Fıçı|Elek|şeftali;sepet
Voleybolun ilk adı ___ idi.|Mintonette|Netball|Voleyto|Topnet|
Günlük hayatta kullandığımız "Arap rakamları" aslında başka bir yerde icat edildi: ___.|Hindistan|Mısır|Çin|Yunanistan|hint;hindistanda
Fransız ekmeği baget, 2022'de ___ listesine girdi.|UNESCO|Michelin|Guinness|Nobel|unesco kültürel miras
Venüs'ün kendi çevresinde bir turu, Venüs'teki bir ___ süresinden bile uzundur.|Yıl|Ay|Hafta|Mevsim|venüs yılı
Yeterince büyük bir havuz olsaydı Satürn suda ___.|Yüzerdi|Batardı|Erirdi|Kaynardı|yüzer
Neptün, keşfinden sonra Güneş çevresindeki ilk turunu ___ yılında tamamladı.|2011|1999|1976|2024|iki bin on bir
Google'ın ilk adı ___ idi.|BackRub|WebCrawl|PageFind|NetHound|back rub
Jeff Bezos şirketine önce ___ adını verdi, ama avukatı "ölü" kelimesine benzediği için vazgeçirdi.|Cadabra|Bookworm|Alphabet|Pagemaster|cadabra.com
Starbucks adı ___ romanındaki bir karakterden gelir.|Moby-Dick|Define Adası|Robinson Crusoe|Yaşlı Adam ve Deniz|moby dick
Lamborghini önce ___ üretiyordu.|Traktör|Çamaşır makinesi|Bisiklet|Piyano|traktörler
1889'da kurulan Nintendo'nun ilk ürünü ___ idi.|Oyun kartı|Origami kâğıdı|Tahta oyuncak|Yoyo|iskambil;hanafuda;kart
Nokia 1865'te bir ___ fabrikası olarak kuruldu.|Kâğıt hamuru|Mobilya|Konserve|Çelik|kağıt;odun hamuru;selüloz
LEGO adı, Danca ___ anlamına gelen iki kelimenin birleşmesidir.|İyi oyna|Küçük blok|Yap ve yık|Hep birlikte|iyi oynamak;leg godt
Bluetooth logosu, Kral Harald'ın baş harflerini birleştiren ___ harflerinden oluşur.|Rün|Hiyeroglif|Kiril|Çivi yazısı|run;rune
Instagram, önce ___ adlı bir uygulama olarak yola çıktı.|Burbn|Snapbook|PicChat|Photoloop|bourbon
Mario'nun ilk adı ___ idi.|Jumpman|Bay Tesisatçı|Hoppa|Pixelman|jump man;mr video
`;

export const SORULAR = HAM.split('\n')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((satir) => {
    const [soru, cevap, a, b, c, kabul = ''] = satir.split('|');
    return {
      soru,
      cevap,
      sahte: [a, b, c],
      kabul: kabul ? kabul.split(';').map((k) => k.trim()).filter(Boolean) : [],
    };
  });
