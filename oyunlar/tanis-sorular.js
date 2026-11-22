// "Beni Ne Kadar Tanıyorsun?" soruları.
// k: kategori (g = genel, c = sevgililer, e = eğlenceli). s: soru. c: 4 seçenek.
// Soru ekleyeceksen sona ekle ve yeni bir id ver (id'ler değişmesin, açık oyunlar bozulmasın).

export const KATEGORILER = [
  { id: 'karisik', ad: 'Karışık', simge: '🎲' },
  { id: 'g', ad: 'Genel', simge: '🙂' },
  { id: 'c', ad: 'Sevgililer', simge: '💞' },
  { id: 'e', ad: 'Eğlenceli', simge: '🤪' },
];

export const SORULAR = [
  // ---------- Genel ----------
  { id: 1, k: 'g', s: 'En sevdiğin mevsim hangisi?', c: ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'] },
  { id: 2, k: 'g', s: 'Sabah uyanınca ilk ne yaparsın?', c: ['Telefona bakarım', 'Su içerim', 'Alarmı ertelerim', 'Hemen kalkıp yüzümü yıkarım'] },
  { id: 3, k: 'g', s: 'Hangi süper güç senin olsun isterdin?', c: ['Uçmak', 'Görünmezlik', 'Zihin okumak', 'Işınlanmak'] },
  { id: 4, k: 'g', s: 'Bir tatil seçmen gerekse?', c: ['Deniz kenarı', 'Dağ evi', 'Yabancı bir şehir', 'Evde dinlenmek'] },
  { id: 5, k: 'g', s: 'Kahvaltıda vazgeçemediğin şey?', c: ['Çay', 'Peynir', 'Yumurta', 'Simit / poğaça'] },
  { id: 6, k: 'g', s: 'Stresliyken ne yaparsın?', c: ['Müzik dinlerim', 'Yürüyüşe çıkarım', 'Bir şeyler yerim', 'Uyurum'] },
  { id: 7, k: 'g', s: 'Hangi hayvan sana daha çok benziyor?', c: ['Kedi', 'Köpek', 'Baykuş', 'Tembel hayvan'] },
  { id: 8, k: 'g', s: 'Büyük ikramiye çıksa ilk ne yaparsın?', c: ['Ev alırım', 'Dünya turuna çıkarım', 'Aileme dağıtırım', 'Kimseye söylemem'] },
  { id: 9, k: 'g', s: 'Hangi film türü seni en çok çeker?', c: ['Komedi', 'Korku / gerilim', 'Aksiyon', 'Romantik / dram'] },
  { id: 10, k: 'g', s: 'Telefonunda en çok vakit geçirdiğin uygulama?', c: ['Instagram', 'WhatsApp', 'YouTube', 'Oyunlar'] },
  { id: 11, k: 'g', s: 'Gece kuşu musun, sabahçı mı?', c: ['Kesinlikle gece kuşu', 'Biraz gece kuşu', 'Biraz sabahçı', 'Kesinlikle sabahçı'] },
  { id: 12, k: 'g', s: 'En sevdiğin yemek hangisi?', c: ['Mantı', 'Lahmacun / pide', 'Makarna', 'Köfte / ızgara'] },
  { id: 13, k: 'g', s: 'Bir partide sen genelde…', c: ['Ortamı ısıtan kişiyim', 'Tanıdıklarla köşede takılırım', 'Yemeklerin başındayım', 'Erkenden kaçarım'] },
  { id: 14, k: 'g', s: 'Hangi zamana ışınlanmak isterdin?', c: ['Osmanlı dönemi', '80\'ler', '2000\'lerin başı', '100 yıl sonrası'] },
  { id: 15, k: 'g', s: 'Kafanı en çok kurcalayan şey?', c: ['Gelecek / kariyer', 'İnsan ilişkileri', 'Para', 'Ne yesem acaba'] },
  { id: 16, k: 'g', s: 'Seni en hızlı ne kızdırır?', c: ['Geç kalınması', 'Yalan söylenmesi', 'Gürültü', 'Açken konuşulması'] },
  { id: 17, k: 'g', s: 'Hangi özellik seni en iyi anlatır?', c: ['İnatçı', 'Sabırlı', 'Dağınık', 'Mükemmeliyetçi'] },
  { id: 18, k: 'g', s: 'Bir günlüğüne başka bir meslek?', c: ['Pilot', 'Şef', 'Futbolcu', 'Dedektif'] },
  { id: 19, k: 'g', s: 'Çay mı kahve mi?', c: ['Çay', 'Türk kahvesi', 'Filtre / soğuk kahve', 'İkisi de değil'] },
  { id: 20, k: 'g', s: 'En sevdiğin tatlı?', c: ['Baklava', 'Sütlaç', 'Çikolatalı pasta', 'Dondurma'] },
  { id: 21, k: 'g', s: 'En çok neyi ertelersin?', c: ['Spor', 'Ders / iş', 'Temizlik', 'Uyumayı'] },
  { id: 22, k: 'g', s: 'Issız bir adaya yanına tek bir şey alsan?', c: ['Şarjlı telefon', 'Çakı', 'Bir kitap', 'En yakın arkadaşım'] },
  { id: 23, k: 'g', s: 'Hangi hava ruh haline daha uygun?', c: ['Güneşli', 'Yağmurlu', 'Karlı', 'Bulutlu ve serin'] },
  { id: 24, k: 'g', s: 'Bir yemek davetinde ne getirirsin?', c: ['Tatlı', 'İçecek', 'Çerez / kuruyemiş', 'Sadece kendimi'] },

  // ---------- Sevgililer ----------
  { id: 101, k: 'c', s: 'Sevgilinde ilk dikkatini çeken şey neydi?', c: ['Gülüşü', 'Gözleri', 'Konuşması', 'Tarzı'] },
  { id: 102, k: 'c', s: 'Birlikte en sevdiğin aktivite?', c: ['Film / dizi izlemek', 'Dışarıda yemek', 'Gezmek', 'Saatlerce sohbet'] },
  { id: 103, k: 'c', s: 'Bir tartışmadan sonra sen genelde…', c: ['Hemen barışmak isterim', 'Biraz yalnız kalmak isterim', 'Konuşup çözmek isterim', 'Hiçbir şey olmamış gibi davranırım'] },
  { id: 104, k: 'c', s: 'Hayalindeki ortak tatil?', c: ['Ege\'de bir koy', 'Avrupa\'da şehir turu', 'Kapadokya\'da balon', 'Karadeniz yaylası'] },
  { id: 105, k: 'c', s: 'Sevgini en çok nasıl gösterirsin?', c: ['Güzel sözlerle', 'Birlikte vakit geçirerek', 'Hediyelerle', 'Sarılarak'] },
  { id: 106, k: 'c', s: 'Hangi sürpriz seni en çok mutlu eder?', c: ['Hazırlanmış bir yemek', 'Elle yazılmış bir not', 'Bir hediye', 'Plansız bir kaçamak'] },
  { id: 107, k: 'c', s: 'İlişkinizde seni en çok ne güldürür?', c: ['İç şakalarımız', 'Onun saçmalıkları', 'Benim saçmalıklarım', 'Birlikte yaptığımız rezillikler'] },
  { id: 108, k: 'c', s: 'Mesajlaşmada sen hangisisin?', c: ['Hemen cevap veririm', 'Görür, sonra cevaplarım', 'Sesli mesajcıyım', 'Emoji / sticker yağdırırım'] },
  { id: 109, k: 'c', s: 'Birlikte yemek yapsanız sen ne olursun?', c: ['Şef', 'Yardımcı', 'Tadımcı', 'Bulaşıkçı'] },
  { id: 110, k: 'c', s: 'Sevgilinin en sevdiğin huyu?', c: ['İlgisi', 'Esprileri', 'Sakinliği', 'Zekâsı'] },
  { id: 111, k: 'c', s: 'Seni en çok ne kıskandırır?', c: ['Eski sevgilileri', 'Telefona dalması', 'Arkadaşlarına çok vakit ayırması', 'Pek kıskanmam'] },
  { id: 112, k: 'c', s: 'Yıldönümünü nasıl kutlamak istersin?', c: ['Şık bir akşam yemeği', 'Evde baş başa', 'Küçük bir kaçamak', 'Kutlamaya gerek yok'] },
  { id: 113, k: 'c', s: 'Birlikte izlemek için en iyi dizi türü?', c: ['Komedi', 'Suç / gerilim', 'Romantik', 'Belgesel'] },
  { id: 114, k: 'c', s: 'Sana nasıl seslenilmesini seversin?', c: ['Tatlım', 'Aşkım', 'Bebeğim', 'Adımla'] },
  { id: 115, k: 'c', s: 'Ayrı kaldığınızda en çok neyi özlersin?', c: ['Sarılmayı', 'Sesini', 'Birlikte yemek yemeyi', 'Kokusunu'] },
  { id: 116, k: 'c', s: 'Hayalindeki düğün nasıl?', c: ['Büyük düğün', 'Küçük ve samimi', 'Sadece nikâh', 'Kaçalım gitsin'] },
  { id: 117, k: 'c', s: 'Sevgilin hasta olsa ilk ne yaparsın?', c: ['Çorba yaparım', 'İlaç alırım', 'Yanından ayrılmam', 'Doktora sürüklerim'] },
  { id: 118, k: 'c', s: 'Birlikte bir hayvan sahiplenseniz?', c: ['Kedi', 'Köpek', 'Kuş', 'Balık'] },
  { id: 119, k: 'c', s: 'İlişkiniz bir film olsa türü ne olurdu?', c: ['Romantik komedi', 'Macera', 'Dram', 'Absürt komedi'] },
  { id: 120, k: 'c', s: 'Onunla ilgili en çok neyi merak ediyorsun?', c: ['Çocukluğunu', 'Gelecek planlarını', 'Aklından geçenleri', 'Telefonunun galerisini'] },

  // ---------- Eğlenceli ----------
  { id: 201, k: 'e', s: 'Zombi kıyametinde ilk ne yaparsın?', c: ['Marketi yağmalarım', 'Silah ararım', 'Saklanırım', 'İlk ölen ben olurum'] },
  { id: 202, k: 'e', s: 'Ömür boyu tek bir yemek yiyebilsen?', c: ['Pizza', 'Döner', 'Mantı', 'Hamburger'] },
  { id: 203, k: 'e', s: 'Bir günlüğüne görünmez olsan?', c: ['Herkesi trollerim', 'Gizli yerlere girerim', 'Bedava yemek yerim', 'Rahat rahat uyurum'] },
  { id: 204, k: 'e', s: 'Hangisi daha kötü?', c: ['Bütün gün ıslak çorap', 'Bir hafta telefonsuz', 'İki gün uykusuz', 'Bir ay şekersiz'] },
  { id: 205, k: 'e', s: 'Ünlü olsan neyle ünlü olurdun?', c: ['Müzik', 'Spor', 'Sosyal medya', 'Bilim / icat'] },
  { id: 206, k: 'e', s: 'Telefonunun galerisinde en çok ne var?', c: ['Selfie', 'Ekran görüntüsü', 'Yemek fotoğrafı', 'Caps / meme'] },
  { id: 207, k: 'e', s: 'Bir hayvanla konuşabilsen hangisi?', c: ['Kedi', 'Köpek', 'Yunus', 'Karga'] },
  { id: 208, k: 'e', s: 'Hangisi tam sensin?', c: ['Alarmı 5 kez ertelerim', 'Her işi son dakikaya bırakırım', 'Her şeyi listelerim', 'Plan mı? O ne?'] },
  { id: 209, k: 'e', s: 'Ömür boyu tek müzik türü?', c: ['Pop', 'Rock', 'Rap', 'Türk halk / sanat'] },
  { id: 210, k: 'e', s: 'Uzaylılar gelse ilk ne yaparsın?', c: ['Selam veririm', 'Kaçarım', 'Video çekerim', '"Beni de götürün" derim'] },
  { id: 211, k: 'e', s: 'Çocukken en büyük korkun neydi?', c: ['Karanlık', 'Palyaço', 'Böcekler', 'İğne'] },
  { id: 212, k: 'e', s: 'Bir günlüğüne hayvan olsan?', c: ['Kartal', 'Kedi', 'Panda', 'Yunus'] },
  { id: 213, k: 'e', s: 'Sınıfta / işte sen hangisisin?', c: ['Herkesi güldüren', 'Sessiz ama zeki', 'Hep geç kalan', 'Hep aç olan'] },
  { id: 214, k: 'e', s: 'Bir yere geç kalıyorsun, ne yaparsın?', c: ['Koşarım', 'Haber veririm', 'Bahane uydururum', 'Hiç umursamam'] },
  { id: 215, k: 'e', s: 'Sabaha kadar uyumamak için seçimin?', c: ['Oyun', 'Dizi maratonu', 'Derin sohbet', 'Parti'] },
  { id: 216, k: 'e', s: 'Asansörde mahsur kalsan?', c: ['Panik yaparım', 'Herkesi sakinleştiririm', 'Atıştırmalık çıkarırım', 'Selfie çekerim'] },
  { id: 217, k: 'e', s: 'Yeni tanıştığın birine ilk ne sorarsın?', c: ['Ne iş yapıyorsun?', 'Nerelisin?', 'Burcun ne?', 'Hiçbir şey sormam'] },
  { id: 218, k: 'e', s: 'Bir talk show\'a çıksan en çok neyi anlatırdın?', c: ['Hobilerimi', 'Utanç verici anılarımı', 'Hayallerimi', 'Ailemi'] },
];

export const SORU = Object.fromEntries(SORULAR.map((q) => [q.id, q]));
