# Oyun Gecesi 🎲

Telefonlar elde, oyun masada. Arkadaşlarla ve sevgiliyle, herkesin kendi telefonundan oynadığı oyunlar.

## Oyunlar
- 💞 **Beni Ne Kadar Tanıyorsun?** (2–8 kişi): Sırayla biri kendini anlatır, diğerleri tahmin eder. Sonunda uyum yüzdesi çıkar.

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
| `oyunlar/tanis*.js` | Tanış oyunu: kurallar, ekran, sorular |
| `ui.js`, `ses.js`, `yardim.js` | Ekran, ses ve küçük yardımcılar |
| `config.js` | Supabase adresi ve (paylaşılabilir) anahtar |

Soru eklemek için `oyunlar/tanis-sorular.js` dosyasının sonuna yeni satır ekle.
