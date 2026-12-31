# Oyun Gecesi 🎲

Telefonlar elde, oyun masada. Arkadaşlarla ve sevgiliyle, herkesin kendi telefonundan oynadığı oyunlar.

## Oyunlar
- 💞 **Beni Ne Kadar Tanıyorsun?** (2–8 kişi): Sırayla biri kendini anlatır, diğerleri tahmin eder. Sonunda uyum yüzdesi çıkar.
- 🎨 **Çiz Bil** (2–8 kişi): Biri çizer, diğerleri canlı izleyip tahmin eder.
- 🕵️ **Casus Kim?** (3–8 kişi): Herkes gizli kelimeyi bilir, casus hariç. Soru sorup casusu bulun.
- 🧠 **Aynı Kafa** (2–8 kişi): Herkes gizlice yazar; aynı cevabı verenler puan alır.
- ⚡ **Refleks Düellosu** (2–8 kişi): Yeşil olunca ilk dokunan kazanır; tuzaklar ve hedefler var.
- 🤔 **Hangisi Daha Olası?** (2–8 kişi): "Kim … ?" ve "Ya da" sorularında masa oylar, sonunda unvanlar çıkar.
- 🚫 **Tabu** (4–8 kişi): İki takım; yasaklı kelimeleri kullanmadan anlat. Karşı takım kartı görür, Tabu'ya basınca onay sorulur ve süre durur.
- 🧛 **Vampir Köylü** (5–8 kişi): Gizli roller (vampir, köylü, doktor, gözcü, avcı, deli). Site yönetebilir ya da bir oyuncu anlatıcı olur.
- 💣 **Bomba** (2–8 kişi): Kategoriye uyan bir şey söyle, bombayı at. Kategori oyun boyunca aynı kalır; bomba 10–120 sn arası rastgele patlar, canı biten elenir.
- 🎬 **Sessiz Sinema** (4–8 kişi): İki takım; film, şarkı, atasözü ya da ünlü konuşmadan anlatılır. Eseri uygulama verir ya da karşı takım yazar. Ne kadar çabuk bilinirse o kadar puan.
- 🧠 **Bilgi Yarışması** (1–8 kişi): 4 şıklı sorular, herkes aynı anda cevaplar; doğru 500 + hız bonusu. Kategoriler ve zorluklar (kolay/orta/zor) birlikte seçilebilir; her kategoride her zorlukta en az 32 soru (toplam 390).
- 🟩 **Wordle** (1–8 kişi): Herkes aynı gizli kelimeyi aynı anda arar. Yeşil doğru yer, sarı yanlış yer, gri yok. 4/5/6 harf, 5/6/7 hak, 3/5/10 tur; az denemede bulan çok puan alır. Sözlükte olmayan tahminde "yine de dene" seçeneği var.
- 🎯 **Göz Kararı** (1–8 kişi): Cevabı sayı olan sorular (bonservis, yıl, nüfus, metre…); herkes tahmin yazar, doğruya yakın olan çok puan alır (en fazla 1000, tam isabet +200). 7 kategori, toplam 390 soru; 5/10/20 soru, 15/30/45 sn.
- 🚢 **Amiral Battı** (2 kişi): 10×10 tahtaya 5 gemi (5, 4, 3, 3, 2) dizilir; sırayla atış yapılır. İsabet eden tekrar atar, batan geminin çevresi kendiliğinden ıska olur. Odada ikiden fazla kişi varsa oynayacak ikiliyi kurucu seçer, kalanlar izler (gemi yerlerini görmeden).
- 🤥 **Palavra** (3–8 kişi): Garip ama gerçek bir bilginin boşluğuna herkes inandırıcı bir yalan yazar; yalanlar ve doğru cevap karışık sıralanır, herkes doğrusunu arar. Doğruyu bulana +2, yalanına kanan her kişi için yazana +1. Aynı yalanlar birleşir, doğruyu yazanı oyun uyarır. 108 doğrulanmış soru; 5/8/12 soru, 30/45/60 sn yazma, 20/30/45 sn oylama.
- 🔮 **2027 Kehanetleri** (3–8 kişi): Herkese gizlice biri düşer, onun için "2027'de …" diye bir kehanet yazar. Kehanetler tek tek açılır, herkes kimin yazdığını tahmin eder. Yazarı bilene +2; yazana bulamayan her kişi için +1, kimse bulamazsa +1 daha. Üç kişide Kristal Küre de araya karışır.
- 🔤 **İsim Şehir** (2–8 kişi): Bir harf gelir, herkes aynı anda sütunları doldurur; ilk bitirince diğerlerine 10 sn kalır. Cevaplar sütun sütun açılır, oy hakkı olanların yarısından fazlası itiraz ederse cevap düşer. Benzersiz 10, ortak 5, tek dolduran 20.
- 🀄 **101 Okey** (1–4 kişi): Tekli ya da eşli 101. Boş koltuklara bot oturur; botları masadaki ilk bağlı oyuncunun telefonu oynatır.

## Bilgisayarda denemek
1. Bu klasörü VS Code'da aç (Dosya → Klasör Aç).
2. Sağ alttaki **Go Live** düğmesine bas. Tarayıcıda açılır.
3. İki oyuncuyu denemek için ikinci bir sekme yetmez (aynı tarayıcı = aynı kişi). Bir normal pencere + bir gizli pencere kullan.

## Yayınlama (GitHub Pages)
1. GitHub'da yeni bir **public** depo aç, ör. `oyun-gecesi`.
2. "uploading an existing file" bağlantısıyla bu klasördeki tüm dosyaları (oyunlar klasörü dahil) sürükleyip bırak, Commit.
3. Depo → **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1–2 dakika sonra adres: `https://KULLANICIADIN.github.io/oyun-gecesi/`

Güncellemelerde dosyaları yeniden yükle; telefonlar eski sürümü gösterirse `index.html` içindeki `?v=1` sayılarını artır.

## Nasıl çalışıyor?
- Site sade HTML/CSS/JavaScript, kurulum ya da derleme yok.
- Odalar Supabase'deki `odalar` tablosunda tutulur; telefonlar değişiklikleri anlık alır.
- Her hamle bir sürüm numarasıyla yazılır, aynı anda basılan hamleler birbirini ezmez.
- 3 günden eski odalar her gece otomatik silinir.

## Dosyalar
| Dosya | Ne işe yarar |
|---|---|
| `app.js` | Giriş, oda, lobi ekranları |
| `ag.js` | Supabase bağlantısı, oda kur/katıl, güvenli güncelleme |
| `oyunlar.js` | Oyun listesi |
| `oyunlar/*.js` | Her oyunun kuralları (`oyun.js`) ve ekranı (`oyun-ekran.js`) |
| `ui.js`, `ses.js`, `yardim.js` | Ekran, ses ve küçük yardımcılar |
| `kutlama.js`, `anim-*.css` | Kazanma kutlaması ve oyun animasyonları |
| `config.js` | Supabase adresi ve (paylaşılabilir) anahtar |

Soru eklemek için `oyunlar/tanis-sorular.js` dosyasının sonuna yeni satır ekle.
Tabu kartı eklemek için `oyunlar/tabu-kartlar.js` içine `Kelime|yasak1|yasak2|yasak3|yasak4|yasak5` biçiminde satır ekle.
