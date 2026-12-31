// Sessiz Sinema eserleri. Türler: film (film ve dizi), sarki, atasozu (atasözü ve deyim), unlu.
// Yeni eser eklemek için ilgili türün listesine satır ekle.

export const TURLER = {
  film: { ad: 'Film / Dizi', simge: '🎬' },
  sarki: { ad: 'Şarkı', simge: '🎵' },
  atasozu: { ad: 'Atasözü / Deyim', simge: '📜' },
  unlu: { ad: 'Ünlü kişi', simge: '⭐' },
};

const HAM = {
  film: `
Hababam Sınıfı
Tosun Paşa
Süt Kardeşler
Şaban Oğlu Şaban
Kibar Feyzo
Neşeli Günler
Selvi Boylum Al Yazmalım
Babam ve Oğlum
G.O.R.A.
Vizontele
Eşkıya
Ayla
Organize İşler
Recep İvedik
Düğün Dernek
A.R.O.G
Yahşi Batı
Kurtlar Vadisi
Ezel
Avrupa Yakası
Leyla ile Mecnun
Behzat Ç.
Kuzey Güney
Muhteşem Yüzyıl
Diriliş Ertuğrul
Çukur
Yaprak Dökümü
Aşk-ı Memnu
Kara Sevda
Gibi
Bizimkiler
Cennet Mahallesi
Seksenler
Kardeş Payı
Yedi Kocalı Hürmüz
Titanik
Harry Potter
Yüzüklerin Efendisi
Örümcek Adam
Batman
Joker
Matrix
Avatar
Aslan Kral
Buz Devri
Shrek
Karayip Korsanları
Jurassic Park
Rocky
Esaretin Bedeli
Baba
Hızlı ve Öfkeli
Kara Şövalye
Yıldız Savaşları
Hayalet Avcıları
Evde Tek Başına
Squid Game
Breaking Bad
Game of Thrones
La Casa de Papel
Friends
Prison Break
Sherlock
Narcos
Stranger Things
Peaky Blinders
Dark
Kuşlar
Çılgın Hırsız
Sihirli Annem
`,
  sarki: `
Bir Derdim Var
Şımarık
Kuzu Kuzu
Hop De
Gülümse
Sen Ağlama
Yalan
Unuttun mu Beni
Benim Yerime
Dünya Dönüyor
Bu Gece
Ben Bazen
Ölürüm Sana
Hasret
Yanarım
Leylim Ley
Dom Dom Kurşunu
Arkadaşım Eşek
Tamirci Çırağı
Meyhaneci
Unutamadım
Senden Daha Güzel
Delikanlım
Kalbim Çukurda
Dudu
Dokunma
İstanbul İstanbul Olalı
Bekle Beni
Hadi Bakalım
Elfida
Dönence
Gesi Bağları
Ankara'nın Bağları
Çanakkale İçinde
Uzun İnce Bir Yoldayım
Kara Toprak
Yine Yeni Yeniden
Tek Başına
Öpücük
Sorma
Bangır Bangır
Prenses
Cambaz
Geri Dön
Aşkın Olayım
Sevmek Zor
Bilmem mi?
Kalpsizsin
Despacito
Gangnam Style
Macarena
Bohemian Rhapsody
Thriller
Shape of You
Bella Ciao
Happy Birthday
Jingle Bells
We Will Rock You
Hotel California
`,
  atasozu: `
Damlaya damlaya göl olur
Ağaç yaşken eğilir
Sakla samanı gelir zamanı
Üzüm üzüme baka baka kararır
Bir elin nesi var iki elin sesi var
İşleyen demir ışıldar
Ayağını yorganına göre uzat
Dost kara günde belli olur
Komşu komşunun külüne muhtaçtır
Aç tavuk kendini darı ambarında sanır
Atı alan Üsküdar'ı geçti
Balık baştan kokar
Bin ölçüp bir biçmeli
Çok gezen çok bilir
Dağ dağa kavuşmaz insan insana kavuşur
Gülü seven dikenine katlanır
İt ürür kervan yürür
Keskin sirke küpüne zarardır
Körle yatan şaşı kalkar
Mum dibine ışık vermez
Ne ekersen onu biçersin
Su testisi su yolunda kırılır
Tencere yuvarlanmış kapağını bulmuş
Yalancının mumu yatsıya kadar yanar
Yuvayı dişi kuş yapar
Sütten ağzı yanan yoğurdu üfleyerek yer
Bir taşla iki kuş vurmak
Etekleri zil çalmak
Göz boyamak
Kulak kesilmek
Pire için yorgan yakmak
Ağzı kulaklarına varmak
Burnundan solumak
Dilinde tüy bitmek
Eli ayağına dolaşmak
Gözden düşmek
Havanda su dövmek
Kafayı yemek
Kılı kırk yarmak
Küplere binmek
Sırtını yere getirmek
Tabanları yağlamak
Ateş pahası
Ayvayı yemek
Çam devirmek
Dut yemiş bülbüle dönmek
Etekleri tutuşmak
Gözünü kan bürümek
Kendi kuyusunu kazmak
Leb demeden leblebiyi anlamak
Nabzına göre şerbet vermek
Ödü kopmak
Pabucu dama atılmak
Saman altından su yürütmek
Tepesinin tası atmak
Yerin kulağı var
Zıvanadan çıkmak
Ağzından bal damlamak
`,
  unlu: `
Atatürk
Barış Manço
Tarkan
Sezen Aksu
Kemal Sunal
Cem Yılmaz
Şener Şen
Müslüm Gürses
İbrahim Tatlıses
Ajda Pekkan
Zeki Müren
Fatih Terim
Arda Güler
Hakan Şükür
Naim Süleymanoğlu
Ata Demirer
Şahan Gökbakar
Kıvanç Tatlıtuğ
Hande Erçel
Kenan İmirzalıoğlu
Hadise
Mustafa Sandal
Neşet Ertaş
Âşık Veysel
Nasreddin Hoca
Fatih Sultan Mehmet
Kanuni Sultan Süleyman
Mimar Sinan
Mevlana
Yunus Emre
Nâzım Hikmet
Orhan Pamuk
Aziz Sancar
Cristiano Ronaldo
Lionel Messi
Michael Jackson
Albert Einstein
Charlie Chaplin
Adile Naşit
Elon Musk
Leonardo da Vinci
Napolyon
Kleopatra
Shakespeare
Mozart
Beethoven
Usain Bolt
Muhammed Ali
Michael Jordan
Steve Jobs
Bill Gates
Mark Zuckerberg
Taylor Swift
Shakira
Elvis Presley
Bruce Lee
Jackie Chan
Acun Ilıcalı
Halit Akçatepe
Münir Özkul
`,
};

export const ESERLER = Object.entries(HAM).flatMap(([tur, metin]) =>
  metin.trim().split('\n').map((ad) => ad.trim()).filter(Boolean).map((ad) => ({ tur, ad })));
