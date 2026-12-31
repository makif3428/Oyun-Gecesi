// Tabu kartları. Her satır: "Kelime|yasaklı1|yasaklı2|yasaklı3|yasaklı4|yasaklı5"
// Yeni kart eklemek için listenin sonuna aynı biçimde satır ekle.

const HAM = `
Çay|Bardak|Demlik|Şeker|Sıcak|İçmek
Simit|Susam|Fırın|Kahvaltı|Halka|Çay
Lahmacun|Kıyma|Ayran|İnce|Hamur|Fırın
Baklava|Tatlı|Şerbet|Fıstık|Antep|Bayram
Döner|Et|Ekmek|Dürüm|Usta|Şiş
Menemen|Yumurta|Domates|Biber|Soğan|Kahvaltı
Mantı|Yoğurt|Kayseri|Hamur|Kıyma|Sarımsak
Kokoreç|Bağırsak|Ekmek|Gece|Sokak|Kuzu
Pide|Karadeniz|Kaşar|Hamur|Fırın|Kıymalı
İskender|Bursa|Döner|Tereyağı|Yoğurt|Domates
Lokum|Tatlı|Gül|Fındık|Bayram|Şeker
Künefe|Hatay|Peynir|Tel kadayıf|Şerbet|Sıcak
Ayran|Yoğurt|Su|Tuz|İçecek|Köpük
Kahve|Türk|Telve|Fincan|Fal|Cezve
Sucuk|Kayseri|Et|Yumurta|Kahvaltı|Baharat
Börek|Yufka|Peynir|Ispanak|Hamur|Kahvaltı
Pilav|Pirinç|Tereyağı|Tabak|Bulgur|Tane
Mercimek çorbası|Kırmızı|Limon|Kaşık|Sıcak|Kâse
Karpuz|Yaz|Kırmızı|Çekirdek|Kavun|Meyve
Fındık|Karadeniz|Giresun|Kabuk|Ordu|Nutella
Pizza|İtalya|Dilim|Hamur|Peynir|Sipariş
Hamburger|Köfte|Ekmek|Patates|Fast food|McDonald's
Patlamış mısır|Sinema|Mısır|Tuz|Tava|Film
Dondurma|Külah|Soğuk|Maraş|Yaz|Çikolata
Çikolata|Kakao|Tatlı|Sütlü|Bitter|Tablet
Bal|Arı|Kovan|Tatlı|Petek|Sarı
Zeytin|Yağ|Kahvaltı|Siyah|Yeşil|Ağaç
Turşu|Sirke|Lahana|Salatalık|Ekşi|Kavanoz
Kebap|Adana|Urfa|Şiş|Mangal|Et
Mangal|Kömür|Et|Piknik|Közlemek|Ateş
Piknik|Çimen|Örtü|Mangal|Park|Hafta sonu
Kahvaltı|Sabah|Yumurta|Peynir|Zeytin|Çay
İstanbul|Boğaz|Köprü|Şehir|Kalabalık|Trafik
Ankara|Başkent|Anıtkabir|Kızılay|Meclis|Şehir
Kapadokya|Balon|Peribacası|Nevşehir|Ürgüp|Göreme
Pamukkale|Beyaz|Travertenler|Denizli|Su|Termal
Efes|İzmir|Antik|Selçuk|Bira|Tapınak
Galata Kulesi|İstanbul|Beyoğlu|Yüksek|Taş|Manzara
Kız Kulesi|Üsküdar|Deniz|Ada|İstanbul|Efsane
Karadeniz|Hamsi|Yağmur|Yayla|Horon|Deniz
Antalya|Tatil|Deniz|Otel|Turist|Kaleiçi
Boğaz Köprüsü|Asya|Avrupa|Geçmek|Trafik|İstanbul
Vapur|Martı|Deniz|Simit|İskele|Kadıköy
Metrobüs|Kalabalık|İstanbul|Otobüs|Yol|Durak
Taksi|Sarı|Şoför|Taksimetre|Yolcu|Araba
Dolmuş|Minibüs|Şoför|İnecek var|Para|Durak
Uçak|Havalimanı|Pilot|Uçmak|Bilet|Kanat
Tren|Ray|Vagon|İstasyon|Makinist|Bilet
Bisiklet|Pedal|Tekerlek|Sürmek|Zincir|Kask
Motosiklet|İki teker|Kask|Hız|Motor|Kurye
Araba|Tekerlek|Sürmek|Benzin|Direksiyon|Şoför
Trafik lambası|Kırmızı|Yeşil|Sarı|Durmak|Kavşak
Benzinlik|Yakıt|Pompa|Depo|Araba|Mazot
Ehliyet|Sınav|Araba|Kurs|Direksiyon|Belge
Pasaport|Vize|Yurt dışı|Kimlik|Seyahat|Damga
Bavul|Valiz|Tatil|Eşya|Tekerlek|Seyahat
Otel|Oda|Resepsiyon|Tatil|Yatak|Kalmak
Kamp|Çadır|Doğa|Ateş|Uyku tulumu|Orman
Plaj|Deniz|Kum|Güneş|Şemsiye|Yüzmek
Güneş kremi|Yanmak|Plaj|Faktör|Sürmek|Cilt
Kar|Kış|Beyaz|Soğuk|Kardan adam|Yağmak
Şemsiye|Yağmur|Islanmak|Açmak|Sap|Kapalı
Gökkuşağı|Renk|Yağmur|Güneş|Yedi|Kemer
Deprem|Sallanmak|Fay|Richter|Bina|Toprak
Fırtına|Rüzgâr|Yağmur|Şimşek|Hava|Deniz
Ay|Gece|Dolunay|Gökyüzü|Hilal|Dünya
Yıldız|Gökyüzü|Gece|Parlamak|Kayan|Uzay
Güneş|Sıcak|Işık|Gündüz|Yaz|Yıldız
Okul|Öğretmen|Ders|Sınıf|Öğrenci|Teneffüs
Üniversite|Kampüs|Hoca|Fakülte|Vize|Final
Sınav|Soru|Not|Kopya|Çalışmak|Kalem
Kopya|Sınav|Hoca|Yakalanmak|Kâğıt|Gizli
Teneffüs|Zil|Ders|Ara|Bahçe|Okul
Öğretmen|Okul|Ders|Sınıf|Hoca|Anlatmak
Kütüphane|Kitap|Sessiz|Ödünç|Raf|Okumak
Ödev|Okul|Teslim|Ders|Hoca|Yapmak
Diploma|Mezuniyet|Okul|Kâğıt|Bitirmek|Tören
Yurt|Öğrenci|Oda|Ranza|Kalmak|Üniversite
Staj|Şirket|Öğrenci|Deneyim|Yaz|Maaş
Mülakat|İş|Soru|Görüşme|CV|Başvuru
Patron|İş|Şef|Yönetici|Maaş|Çalışan
Maaş|Para|Ay sonu|Banka|Zam|Çalışmak
Zam|Maaş|Fiyat|Artmak|Para|Enflasyon
Mesai|İş|Saat|Fazla|Çalışmak|Ofis
Tatil|İzin|Deniz|Otel|Dinlenmek|Gezmek
Doktor|Hastane|Hasta|Muayene|Reçete|İlaç
Hastane|Doktor|Hemşire|Acil|Hasta|Ambulans
Diş hekimi|Dişçi|Ağız|Dolgu|Çekmek|Ağrı
Eczane|İlaç|Reçete|Nöbetçi|Eczacı|Hap
Ambulans|Siren|Hastane|Acil|112|Sedye
İtfaiye|Yangın|Su|Hortum|Kırmızı|112
Polis|Hırsız|Karakol|Ceza|Düdük|112
Avukat|Mahkeme|Dava|Hukuk|Hâkim|Savunma
Berber|Saç|Tıraş|Makas|Sakal|Kesmek
Kuaför|Saç|Boya|Fön|Kadın|Makas
Aşçı|Mutfak|Yemek|Şef|Restoran|Pişirmek
Garson|Restoran|Sipariş|Bahşiş|Masa|Servis
Kasap|Et|Kıyma|Bıçak|Dükkân|Tavuk
Manav|Meyve|Sebze|Pazar|Domates|Dükkân
Bakkal|Mahalle|Dükkân|Ekmek|Veresiye|Market
Pazar|Tezgâh|Sebze|Meyve|Pazarlık|Haftalık
Market|Alışveriş|Kasa|Sepet|Raf|Poşet
Pazarlık|Fiyat|İndirim|Satıcı|Ucuz|Kapalıçarşı
İndirim|Fiyat|Ucuz|Kampanya|Yüzde|Black Friday
Kredi kartı|Banka|Ödeme|Borç|Şifre|Taksit
Taksit|Ödeme|Ay|Kredi kartı|Peşin|Bölmek
ATM|Para|Banka|Kart|Şifre|Çekmek
Kira|Ev|Ev sahibi|Ay|Ödemek|Daire
Ev sahibi|Kira|Daire|Kiracı|Zam|Mülk
Taşınmak|Nakliye|Koli|Ev|Yeni|Eşya
Komşu|Kapı|Apartman|Yan|Mahalle|Tanımak
Apartman|Daire|Kat|Asansör|Yönetici|Bina
Asansör|Kat|Düğme|Bina|Yukarı|Merdiven
Kapıcı|Apartman|Ekmek|Bina|Çöp|Görevli
Balkon|Ev|Dışarı|Çiçek|Çamaşır|Manzara
Çamaşır makinesi|Yıkamak|Kıyafet|Deterjan|Leke|Sıkma
Bulaşık|Tabak|Yıkamak|Makine|Mutfak|Deterjan
Buzdolabı|Soğuk|Mutfak|Yiyecek|Dondurucu|Kapak
Elektrik süpürgesi|Toz|Temizlik|Halı|Çekmek|Kablo
Ütü|Kıyafet|Buruşuk|Sıcak|Buhar|Düzeltmek
Kumanda|Televizyon|Kanal|Düğme|Pil|Uzaktan
Televizyon|Ekran|Kanal|Dizi|İzlemek|Kumanda
Telefon|Aramak|Mesaj|Ekran|Şarj|Akıllı
Şarj aleti|Kablo|Telefon|Batarya|Priz|Doldurmak
Powerbank|Şarj|Telefon|Batarya|Taşınabilir|Kablo
Kulaklık|Müzik|Kulak|Dinlemek|Kablosuz|Ses
Bilgisayar|Klavye|Ekran|Fare|İnternet|Laptop
Klavye|Tuş|Yazmak|Bilgisayar|Harf|Basmak
Şifre|Gizli|Giriş|Hesap|Unutmak|Harf
Wi-Fi|İnternet|Kablosuz|Şifre|Modem|Bağlanmak
Modem|İnternet|Işık|Wi-Fi|Kablo|Bağlantı
Instagram|Fotoğraf|Hikâye|Takipçi|Beğeni|Sosyal medya
WhatsApp|Mesaj|Grup|Yeşil|Sesli|Mavi tik
YouTube|Video|Kanal|Abone|İzlemek|Reklam
Selfie|Fotoğraf|Kendi|Telefon|Çekmek|Poz
Emoji|Mesaj|Gülen|Yüz|Kalp|Simge
Oyun konsolu|PlayStation|Oyun|Kol|Xbox|Televizyon
Futbol|Top|Gol|Kale|Maç|Takım
Basketbol|Pota|Top|Smaç|Basket|Sayı
Voleybol|File|Smaç|Top|Pasör|Filenin Sultanları
Penaltı|Futbol|Kaleci|Gol|Faul|Nokta
Hakem|Düdük|Maç|Kart|Faul|Ofsayt
Kaleci|Kale|Eldiven|Gol|Futbol|Kurtarmak
Derbi|Maç|Fenerbahçe|Galatasaray|Beşiktaş|Rakip
Millî takım|Ay yıldız|Türkiye|Maç|Futbolcu|Forma
Tavla|Zar|Pul|Kahvehane|Mars|Şeşbeş
Okey|Taş|Istaka|Kahvehane|Gösterge|101
Satranç|Şah|Vezir|At|Piyon|Mat
İskambil|Kart|Kupa|Maça|Joker|Deste
Saklambaç|Ebe|Saklanmak|Saymak|Bulmak|Oyun
Yüzme|Havuz|Deniz|Kulaç|Su|Mayo
Koşu|Hız|Ayakkabı|Maraton|Spor|Nefes
Spor salonu|Ağırlık|Kas|Fitness|Antrenman|Üyelik
Yoga|Esneme|Mat|Nefes|Meditasyon|Poz
Doğum günü|Pasta|Mum|Hediye|Kutlama|Yaş
Pasta|Doğum günü|Mum|Krem|Dilim|Tatlı
Hediye|Paket|Vermek|Sürpriz|Doğum günü|Kurdele
Düğün|Gelin|Damat|Nikâh|Halay|Takı
Kına gecesi|Gelin|Kına|Düğün|Ağlamak|Türkü
Nişan|Yüzük|Söz|Düğün|Takmak|Kurdele
Bayram|Şeker|El öpmek|Harçlık|Tatil|Kurban
Yılbaşı|Çam ağacı|Noel Baba|31 Aralık|Piyango|Kutlamak
Millî Piyango|Bilet|Yılbaşı|Büyük ikramiye|Çekiliş|Zengin
Sevgililer Günü|14 Şubat|Aşk|Çiçek|Kalp|Hediye
Halay|Düğün|Mendil|Dans|Davul|El ele
Davul|Zurna|Tokmak|Ses|Düğün|Ramazan
Bağlama|Saz|Tel|Türkü|Çalmak|Halk müziği
Gitar|Tel|Çalmak|Akor|Müzik|Elektro
Konser|Sahne|Şarkıcı|Bilet|Müzik|Kalabalık
Karaoke|Şarkı|Mikrofon|Söylemek|Ekran|Eğlence
Sinema|Film|Perde|Bilet|Patlamış mısır|Salon
Dizi|Bölüm|Sezon|Televizyon|Netflix|İzlemek
Netflix|Dizi|Film|Abonelik|İzlemek|Platform
Fragman|Film|Kısa|Tanıtım|Video|Sinema
Kitap|Okumak|Sayfa|Yazar|Roman|Kapak
Gazete|Haber|Manşet|Kâğıt|Köşe yazısı|Okumak
Hava durumu|Derece|Yağmur|Güneş|Sunucu|Tahmin
Haberler|Televizyon|Spiker|Akşam|Gündem|Son dakika
Fotoğraf makinesi|Çekmek|Lens|Fotoğraf|Deklanşör|Kamera
Ayna|Yansıma|Bakmak|Cam|Kırılmak|Görüntü
Diş fırçası|Diş|Macun|Sabah|Fırçalamak|Banyo
Havlu|Kurulanmak|Banyo|Islak|Plaj|Pamuk
Yastık|Yatak|Uyku|Baş|Kılıf|Yumuşak
Battaniye|Örtü|Soğuk|Kış|Yorgan|Isınmak
Uyku|Yatak|Gece|Rüya|Yorgun|Horlamak
Rüya|Uyku|Gece|Kâbus|Görmek|Tabir
Horlamak|Uyku|Ses|Gece|Burun|Rahatsız
Çalar saat|Sabah|Uyanmak|Alarm|Erteleme|Zil
Kahve falı|Fincan|Telve|Kapatmak|Bakmak|Gelecek
Nazar boncuğu|Mavi|Göz|Kötü|Uğur|Takmak
Cüzdan|Para|Kart|Cep|Deri|Kimlik
Anahtar|Kapı|Kilit|Açmak|Ev|Araba
Gözlük|Göz|Cam|Görmek|Numara|Güneş
Saat|Zaman|Dakika|Kol|Akrep|Yelkovan
Ayakkabı|Ayak|Bağcık|Giymek|Numara|Topuk
Terlik|Ayak|Ev|Banyo|Anne|Fırlatmak
Mont|Kış|Soğuk|Giymek|Fermuar|Ceket
Çorap|Ayak|Tek|Kaybolmak|Giymek|Çift
Kravat|Takım elbise|Boyun|Düğüm|İş|Gömlek
Makyaj|Ruj|Rimel|Yüz|Kadın|Fondöten
Parfüm|Koku|Sıkmak|Şişe|Güzel|Ter
Kedi|Miyav|Tüy|Evcil|Fare|Pati
Köpek|Havlamak|Kuyruk|Evcil|Kemik|Gezdirmek
Martı|Deniz|Kuş|Simit|Vapur|Bağırmak
Güvercin|Kuş|Meydan|Barış|Yem|Uçmak
Arı|Bal|Sokmak|Çiçek|Kovan|Vızıltı
Sivrisinek|Isırmak|Kaşınmak|Yaz|Gece|Vızıltı
Hamam böceği|Böcek|İğrenç|Mutfak|Kaçmak|İlaç
Yılan|Sürüngen|Zehir|Tıslamak|Kaygan|Uzun
Aslan|Orman|Kral|Yele|Kükremek|Galatasaray
Kanarya|Kuş|Sarı|Ötmek|Kafes|Fenerbahçe
Kartal|Kuş|Pençe|Uçmak|Yüksek|Beşiktaş
Fil|Hortum|Büyük|Fildişi|Afrika|Kulak
Zürafa|Boyun|Uzun|Afrika|Benek|Yüksek
Penguen|Buz|Kutup|Kuş|Siyah beyaz|Yürümek
Dinozor|Soyu tükenmiş|Fosil|T-Rex|Büyük|Jurassic
Ejderha|Ateş|Kanat|Masal|Uçmak|Efsane
Vampir|Kan|Diş|Dracula|Gece|Sarımsak
Zombi|Ölü|Yürümek|Isırmak|Film|Beyin
Hayalet|Ruh|Korku|Beyaz|Görünmez|Ev
Süper kahraman|Güç|Pelerin|Kurtarmak|Marvel|Kötü
Robot|Makine|Metal|Yapay zekâ|Otomatik|İnsan
Uzaylı|Uzay|UFO|Yeşil|Gezegen|Dünya dışı
Astronot|Uzay|Roket|Ay|NASA|Kask
Korsan|Gemi|Hazine|Göz bandı|Kanca|Deniz
Kral|Taç|Saray|Kraliçe|Taht|Hükümdar
Prenses|Saray|Kral|Masal|Taç|Prens
Sihirbaz|Şapka|Tavşan|Numara|Gösteri|Sihir
Palyaço|Kırmızı burun|Sirk|Gülmek|Makyaj|Komik
Ninja|Japon|Siyah|Kılıç|Gizli|Savaşçı
Dedektif|Suç|İpucu|Sherlock|Araştırmak|Büyüteç
Casus|Gizli|Ajan|Bilgi|James Bond|Görev
Kahvehane|Çay|Tavla|Okey|Erkek|Masa
Hamam|Kese|Köpük|Sıcak|Mermer|Terlemek
Cami|Minare|Ezan|Namaz|Kubbe|İbadet
Müze|Eser|Tarih|Bilet|Sergi|Gezmek
Lunapark|Dönme dolap|Eğlence|Çarpışan araba|Bilet|Çocuk
Hayvanat bahçesi|Hayvan|Kafes|Aslan|Ziyaret|Bakıcı
Akvaryum|Balık|Su|Cam|Deniz|Fanus
Orman|Ağaç|Yeşil|Doğa|Hayvan|Yürüyüş
Şelale|Su|Akmak|Yüksek|Doğa|Dökülmek
Volkan|Lav|Patlamak|Dağ|Ateş|Kül
Çöl|Kum|Sıcak|Deve|Vaha|Susuz
Ada|Deniz|Su|Çevrili|Büyükada|Tatil
Köprü|Nehir|Geçmek|Yol|Karşı|Boğaz
Tünel|Karanlık|Dağ|Yol|Geçmek|Yer altı
Merdiven|Basamak|Çıkmak|İnmek|Kat|Asansör
Kapı|Açmak|Kapamak|Kol|Zil|Giriş
Pencere|Cam|Perde|Açmak|Manzara|Hava almak
Perde|Pencere|Kumaş|Çekmek|Güneş|Tül
Halı|Yer|Kilim|Desen|Süpürge|Yün
Mum|Işık|Yanmak|Elektrik kesintisi|Fitil|Doğum günü
Elektrik kesintisi|Karanlık|Mum|Ampul|Gitmek|Fatura
Fatura|Ödemek|Elektrik|Su|Doğal gaz|Ay sonu
Doğal gaz|Isınmak|Kombi|Fatura|Kış|Mutfak
Kombi|Isınmak|Petek|Doğal gaz|Sıcak su|Arıza
Klima|Serin|Yaz|Soğuk|Kumanda|Fan
Ampul|Işık|Lamba|Yanmak|Elektrik|Değiştirmek
Priz|Fiş|Elektrik|Duvar|Şarj|Takmak
Pil|Enerji|Kumanda|Bitmek|Şarj|Kalem
Mıknatıs|Çekmek|Demir|Kutup|Buzdolabı|Manyetik
Hesap makinesi|Toplamak|Sayı|Matematik|Tuş|Hesap
Matematik|Sayı|Ders|Problem|Toplama|Formül
Tarih|Geçmiş|Ders|Savaş|Yıl|Osmanlı
Coğrafya|Harita|Ders|Dağ|İklim|Ülke
Fizik|Ders|Kuvvet|Newton|Formül|Enerji
Kimya|Element|Deney|Laboratuvar|Molekül|Ders
Harita|Yol|Konum|Ülke|Kâğıt|Pusula
Pusula|Kuzey|Yön|İğne|Harita|Kaybolmak
Kaybolmak|Yol|Bulmak|Harita|Şaşırmak|Arama
Trafik|Araba|Sıkışmak|Yol|Korna|Kalabalık
Korna|Araba|Ses|Basmak|Trafik|Düt
Otopark|Araba|Park|Yer|Ücret|Bırakmak
Ceza|Polis|Para|Trafik|Kesmek|Kural
Hırsız|Çalmak|Polis|Gizli|Kaçmak|Soymak
Kilit|Anahtar|Kapı|Kilitlemek|Açmak|Güvenlik
Alarm|Ses|Hırsız|Çalmak|Uyarı|Güvenlik
Fal|Gelecek|Bakmak|Kahve|Tarot|Kehanet
Burç|Yıldız|Doğum|Koç|Akrep|Astroloji
Şans|Uğur|Talih|Piyango|Zar|Kader
Aşk|Sevgi|Kalp|Sevgili|Romantik|Sevmek
Kıskançlık|Sevgili|Duygu|Başkası|Kıskanmak|Öfke
Ayrılık|Sevgili|Bitmek|Gitmek|Üzüntü|Ayrılmak
Barışmak|Kavga|Özür|Küs|Tekrar|Anlaşmak
Küsmek|Konuşmamak|Kavga|Kırılmak|Barışmak|Çocuk
Dedikodu|Konuşmak|Arkadan|Komşu|Söylenti|Laf
Sır|Gizli|Saklamak|Söylememek|Anlatmak|Kimse
Yalan|Doğru|Söylemek|Kandırmak|Pinokyo|Gerçek
Şaka|Gülmek|Espri|Komik|Fıkra|Eşek şakası
Fıkra|Temel|Komik|Anlatmak|Gülmek|Nasreddin Hoca
Nasreddin Hoca|Fıkra|Eşek|Akşehir|Kazan|Ters binmek
Keloğlan|Masal|Kel|Anadolu|Kahraman|Çizgi film
Karagöz|Hacivat|Gölge oyunu|Perde|Bursa|Tasvir
Hacivat|Karagöz|Gölge oyunu|Perde|Bilgiç|Tasvir
Temel|Fıkra|Dursun|Karadeniz|Komik|Hamsi
Kelebek|Kanat|Renk|Tırtıl|Uçmak|Böcek
Çiçek|Bahçe|Koku|Yaprak|Gül|Saksı
Gül|Çiçek|Kırmızı|Diken|Koku|Sevgili
Lale|Çiçek|Hollanda|Emirgan|İstanbul|Bahar
Çınar|Ağaç|Gölge|Yaşlı|Büyük|Yaprak
Mantar|Orman|Zehirli|Şapka|Yemek|Toplamak
Sabun|Yıkamak|Köpük|El|Temizlik|Kalıp
Kolonya|Limon|Koku|El|Misafir|Bayram
Misafir|Gelmek|Ev|Çay|Ağırlamak|Ziyaret
Selam|Merhaba|Söylemek|El sallamak|Karşılaşmak|Günaydın
Kahkaha|Gülmek|Ses|Komik|Yüksek|Şaka
Hapşırmak|Burun|Çok yaşa|Nezle|Toz|Ses
Esnemek|Uyku|Ağız|Yorgun|Sıkılmak|Açmak
Hıçkırık|Su|Korkutmak|Ses|Durmamak|Nefes
Gıdıklamak|Gülmek|Dokunmak|Ayak|Koltuk altı|Parmak
Altın günü|Toplanmak|Çeyrek|Hanımlar|Sırayla|Para
Görüldü atmak|Mesaj|Cevap|Mavi tik|Okumak|Yazmamak
Trip atmak|Surat|Sinirlenmek|Sevgili|Huzursuz|Bozulmak
Vize haftası|Sınav|Ders|Uykusuz|Üniversite|Çalışmak
Ghostlamak|Mesaj|Cevap|Kaybolmak|Sevgili|Hayalet
Ekran görüntüsü|Telefon|Kaydetmek|Fotoğraf|Mesaj|Atmak
Takipten çıkmak|Instagram|Hesap|Arkadaş|Silmek|Kırılmak
Bildirim|Telefon|Zil|Uygulama|Titreşim|Ekran
Kota|İnternet|Telefon|Gigabayt|Bitmek|Paket
Link|Tıklamak|İnternet|Adres|Göndermek|Site
Viral|Herkes|İnternet|Paylaşmak|Video|Yayılmak
Fenomen|Instagram|Takipçi|Ünlü|Sosyal medya|Reklam
Canlı yayın|İzleyici|Anlık|Telefon|Kamera|Sohbet
Kargo|Paket|Kurye|Sipariş|Kapı|Takip
İade|Ürün|Kargo|Para|Geri|Beğenmemek
Kurye|Motosiklet|Paket|Sipariş|Kapı|Getirmek
Personel servisi|İş|Sabah|Şoför|Minibüs|Durak
Bütünleme|Sınav|Final|Kalmak|Üniversite|Dönem
Devamsızlık|Okul|Ders|Gitmemek|Sınır|Yoklama
Yoklama|Hoca|İsim|Sınıf|İmza|Liste
Burs|Öğrenci|Para|Devlet|Başarı|Üniversite
Sunum|Slayt|Hoca|Proje|Konuşmak|PowerPoint
Grup projesi|Arkadaş|Yük|Yapmayan|Sunum|Teslim
Toplantı|Patron|Masa|Ofis|Online|Saat
Terfi|İş|Patron|Maaş|Yükselmek|Unvan
İstifa|İş|Patron|Ayrılmak|Dilekçe|Çıkmak
Öğle arası|Yemek|İş|Mola|Ofis|Saat
Pazartesi|Hafta|İş|Okul|Yorgun|Başlangıç
Ay sonunu getirmek|Para|Maaş|Yetmek|Zor|Geçinmek
Borç|Para|Vermek|Almak|Arkadaş|Ödemek
Cimri|Para|Harcamak|Tutumlu|Pinti|Vermemek
Gurbet|Memleket|Uzak|Özlem|Aile|Şehir
Memleket|Köy|Doğmak|Aile|Bayram|Şehir
Çeyiz|Gelin|Düğün|Hazırlık|Sandık|Anne
Teyze|Anne|Kardeş|Akraba|Çocuk|Hala
Ev yemeği|Anne|Pişirmek|Lezzet|Mutfak|Sofra
Sofra|Yemek|Masa|Aile|Kurmak|Tabak
Tost|Ekmek|Kaşar|Makine|Sıcak|Peynir
Gözleme|Yufka|Köy|Sac|Peynir|Patates
Cacık|Yoğurt|Salatalık|Nane|Sarımsak|Soğuk
Çiğ köfte|Acı|Bulgur|Dürüm|Marul|Nar ekşisi
Kestane|Kış|Sokak|Kabuk|Közlemek|Satıcı
Salep|Kış|Tarçın|Sıcak|Süt|İçecek
Diyet|Kilo|Zayıflamak|Yemek|Tatlı|Başlamak
Bahşiş|Garson|Para|Fazla|Masa|Bırakmak
Sıraya girmek|Beklemek|Kuyruk|Banka|Önde|Bilet
Torpil|Tanıdık|İş|Kayırmak|Arka kapı|Bulmak
Hayırlı olsun|Tebrik|Yeni|Ev|İş|Dilek
Geçmiş olsun|Hasta|Ziyaret|Dilek|İyileşmek|Söylemek
Afiyet olsun|Yemek|Sofra|Dilek|Söylemek|Tabak
Kolay gelsin|İş|Çalışan|Söylemek|Dilek|Esnaf
Burnu havada|Kibir|Gurur|Kendini beğenmiş|Kasılmak|Tavır
Ayvayı yemek|Dert|Hata|Sorun|Mahvolmak|Belaya girmek
Kafayı yemek|Delirmek|Akıl|Sinir|Stres|Çıldırmak
Çenesi düşük|Konuşkan|Susmamak|Laf|Gevezelik|Ağız
Pot kırmak|Hata|Gaf|Söylemek|Utanmak|Yanlış
Utanmak|Kızarmak|Yüz|Mahcup|Rezil|Gizlenmek
Heyecan|Kalp|Çarpmak|Sabırsızlık|Terlemek|Bekleme
Can sıkıntısı|Boş|Bunalmak|Zaman|Uyumak|Dizi
Özlemek|Hasret|Uzak|Görmek|Sevgili|Aramak
Nostalji|Eski|Çocukluk|Anı|Hatıra|Geçmiş
Mahalle|Sokak|Komşu|Çocuk|Bakkal|Futbol
Halı saha|Futbol|Kiralamak|Akşam|Arkadaş|Çim
Tribün|Maç|Taraftar|Stadyum|Bağırmak|Forma
Transfer|Futbolcu|Takım|Sezon|Para|İmza
Emekli|Çalışmak|Yaşlı|Dinlenmek|Bahçe|Dede
Erken kalkmak|Sabah|Alarm|Uykulu|Zor|Gün
Kafe|Kahve|Oturmak|Masa|Sohbet|Sipariş
Spoiler|Film|Dizi|Sonu|Söylemek|Bozmak
Playlist|Müzik|Şarkı|Liste|Spotify|Dinlemek
Canı çekmek|Yemek|Arzu|İstek|Tatlı|Gece
Mandal|Çamaşır|İp|Asmak|Balkon|Sıkıştırmak
Çöp|Poşet|Atmak|Konteyner|Koku|Akşam
Dolar|Kur|Para|Döviz|Yükselmek|Ekonomi
Öğrenci kartı|Bilet|Ucuz|Kimlik|Otobüs|Metro
Aktarma|Metro|Otobüs|Bağlantı|Durak|Değiştirmek
İstanbulkart|Ulaşım|Bakiye|Okutmak|Metro|Yüklemek
Randevu|Doktor|Berber|Saat|Gün|Almak
Yazlık|Deniz|Ev|Tatil|Site|Bodrum
Grip|Ateş|Hasta|Burun|İlaç|Yatmak
`;

export const KARTLAR = HAM.trim().split('\n').map((satir) => {
  const [kelime, ...yasak] = satir.split('|').map((x) => x.trim());
  return { kelime, yasak };
}).filter((k) => k.kelime && k.yasak.length >= 5);
