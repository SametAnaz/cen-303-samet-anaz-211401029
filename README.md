# Samet Anaz — Kişisel Site (CEN303 Final Projesi)

- **Canlı site:** https://web-mobil.sametanaz.com *(yayına alma aşamasında eklenecek)*
- **GitHub deposu:** https://github.com/SametAnaz/cen-303-samet-anaz-211401029

CEN303 Web Mobil Programlama dersi final projesi. Kişisel sitem [beyond-samet](https://github.com/SametAnaz/beyond-samet)'in
ödev gereksinimlerine göre sadeleştirilmiş, **yalnızca HTML, CSS ve JavaScript** ile (framework/kütüphane olmadan)
yeniden yazılmış hâlidir.

## Klasör yapısı

```
├── index.html        Ana sayfa
├── projeler.html     Projeler (arama ve filtreleme)
├── hakkimda.html     Hakkımda
├── iletisim.html     İletişim formu
├── 404.html          Bulunamadı sayfası
├── css/              Stil dosyası
├── js/               JavaScript dosyaları
├── img/              Görseller (SVG çizimler, favicon, paylaşım görseli)
├── data/             JSON verileri
├── Dockerfile        Yayın imajı (nginx:alpine)
└── nginx.conf        Sunucu yapılandırması (gzip, önbellek, 404)
```

## Sayfalar

Dört sayfa da aynı üst menüyü, alt bilgiyi, karanlık mod düğmesini ve "PAFTA" (teknik çizim
kâğıdı) görünümünü paylaşır. Telefonda menü, hamburger düğmesiyle açılıp kapanır.

| Sayfa | İçerik |
| --- | --- |
| **Ana sayfa** (`index.html`) | Kısa tanıtım ve yönlendirme düğmeleri, kullandığım teknolojiler, geliştirdiğim siteler (`data/sites.json` dosyasından üretilir) ve seçilmiş projeler (`data/projects.json` dosyasından üretilen kartlar). |
| **Projeler** (`projeler.html`) | Tüm projeler kart olarak listelenir. Arama kutusu ad, açıklama ve teknolojilerde anlık arar; kategori düğmeleri JSON'daki kategorilerden üretilir. Alt bölümde GitHub API'den çekilen son güncellenen 6 herkese açık depo gösterilir. |
| **Hakkımda** (`hakkimda.html`) | Eğitim ve çalışma yaklaşımı, uzmanlık alanları (Grid kartlar) ve odak noktaları. |
| **İletişim** (`iletisim.html`) | İletişim bilgileri ve JavaScript ile doğrulanan iletişim formu. Yazılanlar gönderilene kadar tarayıcıda taslak olarak saklanır. |
| **404** (`404.html`) | Bulunamayan adresler için nginx'in gösterdiği sayfa. |

Yükleniyor ve hata durumları her dinamik bölümde ekranda gösterilir. Site statik olduğu için form
mesajı bir sunucuya gönderilmez; başarılı doğrulamada bu durum kullanıcıya açıkça yazılır.

## Gereksinimlerin karşılandığı yerler

Satır numaraları depodaki son sürüme göredir. Aynı özellik birden çok yerde kullanıldığında ilk veya
en belirgin örnek verilmiştir.

### HTML

| Gereksinim | Dosya ve satır |
| --- | --- |
| En az 3 sayfa | `index.html`, `projeler.html`, `hakkimda.html`, `iletisim.html` (+ `404.html`) |
| Tüm sayfalarda ortak menü | `index.html` 39. satır, `projeler.html` 40, `hakkimda.html` 38, `iletisim.html` 39 (`<nav id="ana-menu">`) |
| Anlamsal etiketler (header, nav, main, section, article, footer) | `index.html` 32 (header), 39 (nav), 51 (main), 52 (section), 110 (footer); `hakkimda.html` 85 (article) |
| meta viewport | `index.html` 5. satır (tüm sayfalarda 5. satır) |
| Doğrulama nitelikli form | `iletisim.html` 76 (form), 79 (`required minlength="3"`), 84 (`type="email" required`), 99 (`required minlength="10"`) |
| Anlamlı alt metinleri | `hakkimda.html` 62; proje görselleri `data/projects.json` 9 (`imageAlt`) → `js/projects.js` 75 |

### CSS (tek dosya: `css/style.css`)

| Gereksinim | Satır |
| --- | --- |
| `:root` değişkenleri | 8 (açık tema), 46 (`.dark` karanlık tema) |
| Flexbox | 267–268 (`.header-inner`), 288 (`.site-nav ul`), 591 (`.footer-inner`) |
| Grid | 619–620 (`.project-grid`), 682 (`.site-row`), 717 (`.skill-grid`), 915 (`.contact-layout`) |
| Kırılma noktaları (telefon / tablet / masaüstü) | 1103 (≤600 px), 1073 (601–1024 px), 1035 (≥1025 px) |
| Mobilde açılıp kapanan menü | 333 (`.menu-toggle`), 1189 (`.js .site-nav` katlanmış), 1206 (`.is-open`) |
| transition / animasyon | 97 (tema geçişi), 1249 (`.reveal` kaydırınca görünme); hareket azaltma tercihi 1262 |
| `:hover` | 120 (bağlantılar), 320 (menü), 536 (düğmeler) |
| `:focus` / `:focus-visible` | 144 (genel odak çerçevesi), 979 (form alanları) |

### JavaScript – DOM

| Gereksinim | Dosya ve satır |
| --- | --- |
| Harici .js dosyaları, satır içi `onclick` yok | `js/main.js`, `js/projects.js`, `js/form.js` (her sayfanın `<head>` bölümünde bağlanır) |
| `addEventListener` ile en az 3 farklı olay | `click`: `js/main.js` 82; `submit`: `js/form.js` 118; `input`: `js/projects.js` 230 ve `js/form.js` 142; `change`: `js/form.js` 155; `keydown`: `js/main.js` 95; `blur`: `js/form.js` 163 |
| JSON'dan `createElement` ile dinamik öğe | `js/projects.js` 39–40 (yardımcı), 70 (`createProjectCard`), 181 (kategori düğmeleri JSON'dan üretilir) |
| Arama / filtreleme | `js/projects.js` 164 (`projectMatches`), 230 (arama), 236 (kategori filtresi) |
| `classList` ile görünüm değişimi | karanlık mod `js/main.js` 33; mobil menü `js/main.js` 73; aktif filtre `js/projects.js` 242; hatalı alan `js/form.js` 53 |

### JavaScript – veri

| Gereksinim | Dosya ve satır |
| --- | --- |
| `fetch` + `async/await` | `js/projects.js` 13–14 (JSON), 305 ve 311 (GitHub API) |
| Yükleniyor durumu | `js/projects.js` 121, 152, 213, 307 |
| Hata durumu | `js/projects.js` 15 (`response.ok`), 127, 220, 285 (GitHub istek sınırı), 313 (bağlantı hatası) |
| localStorage | tema: `js/main.js` 18 ve 26; form taslağı: `js/form.js` 76, 84, 94 |

### JavaScript – form

| Gereksinim | Dosya ve satır |
| --- | --- |
| submit'te `preventDefault` ile JS doğrulaması | `js/form.js` 118–119; kurallar 17 (`fieldValidators`) |
| Hata mesajı ilgili alanın yanında | `js/form.js` 48–53 (`showFieldError`); mesaj alanları `iletisim.html` 80, 85, 95, 100 |
| Başarıda geri bildirim | `js/form.js` 131 |

### Güvenlik ve kod yönetimi

| Gereksinim | Nerede |
| --- | --- |
| Kullanıcı girdisi ve API verisi `textContent` ile yazılır, `innerHTML` kullanılmaz | `js/projects.js` 24, 42; `js/form.js` 52, 64. Depoda `innerHTML` geçen tek yer bunu belirten yorum satırlarıdır. |
| API'den gelen bağlantıların denetimi | `js/projects.js` 29 (`isSafeUrl`) |
| API anahtarı yok | GitHub API anahtarsız kullanılır; depoda anahtar veya gizli bilgi bulunmaz. |
| Klasör yapısı | `css/`, `js/`, `img/`, `data/` |
| Düzenli ve anlamlı commitler | `git log` (her gün 2–4 commit, Türkçe açıklayıcı mesajlar) |

## Kullanılan API

| Kaynak | Adres | Nerede |
| --- | --- | --- |
| GitHub REST API (anahtarsız, herkese açık) | `https://api.github.com/users/SametAnaz/repos?sort=updated&per_page=6` | Projeler sayfası, "GitHub Depolarım" bölümü |
| Yerel JSON | `data/projects.json` | Ana sayfa (öne çıkan projeler) ve projeler sayfası |
| Yerel JSON | `data/sites.json` | Ana sayfa, "Geliştirdiğim Siteler" bölümü |

- İstekler `fetch` ve `async/await` ile yapılır; her bölümde "yükleniyor" mesajı ve hata mesajı vardır.
- GitHub API anahtarsız kullanıldığı için aynı IP adresinden saatte 60 istek sınırı vardır. Sınır
  aşılırsa sayfada sınırın sıfırlanacağı saat gösterilir; bağlantı hatası, sunucu hatası ve boş liste
  durumları için ayrı mesajlar vardır.
- Depoda hiçbir API anahtarı bulunmaz.
- API'den gelen metinler (depo adı, açıklama) `textContent` ile yazılır; bağlantı yalnızca
  `github.com` adresine verilir.

## Ekran görüntüleri

Görüntüler Playwright (Chromium) ile 375 px (telefon) ve 1280 px (masaüstü) genişlikte alındı;
dosyalar `docs/screenshots/` klasöründedir.

| Sayfa | Telefon (375 px) | Masaüstü (1280 px) |
| --- | --- | --- |
| Ana sayfa | <img src="docs/screenshots/index-telefon.png" alt="Ana sayfanın telefon görünümü" width="180"> | <img src="docs/screenshots/index-masaustu.png" alt="Ana sayfanın masaüstü görünümü" width="420"> |
| Projeler | <img src="docs/screenshots/projeler-telefon.png" alt="Projeler sayfasının telefon görünümü" width="180"> | <img src="docs/screenshots/projeler-masaustu.png" alt="Projeler sayfasının masaüstü görünümü" width="420"> |
| Hakkımda | <img src="docs/screenshots/hakkimda-telefon.png" alt="Hakkımda sayfasının telefon görünümü" width="180"> | <img src="docs/screenshots/hakkimda-masaustu.png" alt="Hakkımda sayfasının masaüstü görünümü" width="420"> |
| İletişim | <img src="docs/screenshots/iletisim-telefon.png" alt="İletişim sayfasının telefon görünümü" width="180"> | <img src="docs/screenshots/iletisim-masaustu.png" alt="İletişim sayfasının masaüstü görünümü" width="420"> |

Karanlık tema (masaüstü):

<img src="docs/screenshots/index-masaustu-karanlik.png" alt="Ana sayfanın karanlık temadaki masaüstü görünümü" width="640">

> Projeler sayfasının görüntüsü yalnızca ilk ekranı kapsar: görüntülerin alındığı geliştirme ortamı
> GitHub API'ye erişemediği için alt kısımdaki depo listesi orada boş kalıyordu.

## Yayına alma (Coolify)

Site statik dosyalardan oluşur; `Dockerfile` bu dosyaları `nginx:1.27-alpine` imajına kopyalar ve
`nginx.conf` ile sunar (gzip sıkıştırma, önbellek başlıkları, güvenlik başlıkları, `.html` uzantısız
adresler ve özel 404 sayfası). Konteyner 80 numaralı portu dinler ve bir sağlık kontrolü (healthcheck) içerir.

### Yerelde deneme

```bash
docker build -t cen303-site .
docker run --rm -p 8080:80 cen303-site
# Tarayıcıda: http://localhost:8080
```

Docker olmadan hızlı deneme için proje klasöründe `python3 -m http.server` yeterlidir
(fetch istekleri `file://` ile açılan sayfalarda çalışmaz, mutlaka bir sunucu gerekir).

### Coolify'da kurulum

1. **DNS:** Alan adı sağlayıcısında `web-mobil` için sunucunun IP adresini gösteren bir **A kaydı**
   ekle (sunucunun IPv6 adresi varsa ayrıca **AAAA kaydı**). Cloudflare kullanılıyorsa sertifika
   alınana kadar kaydı "DNS only" bırak ya da SSL modunu "Full (strict)" yap.
2. **Kaynak oluştur:** Coolify panelinde proje ve ortamı (ör. *production*) seç → **+ New** →
   depo herkese açıksa **Public Repository**, özelse **Private Repository (GitHub App)**.
3. **Depo:** `https://github.com/SametAnaz/cen-303-samet-anaz-211401029`, dal: `main`.
4. **Build Pack:** `Dockerfile` seç. Base Directory `/`, Dockerfile konumu `/Dockerfile`.
5. **Port:** *Ports Exposes* alanına `80` yaz.
6. **Domain:** *Domains* alanına `https://web-mobil.sametanaz.com` yaz. Adres `https://` ile
   yazıldığında Coolify, Let's Encrypt sertifikasını otomatik alır ve HTTP isteklerini HTTPS'e yönlendirir.
7. **Deploy:** **Deploy** düğmesine bas; derleme günlüğünde imajın oluştuğunu ve konteynerin
   *healthy* durumuna geçtiğini kontrol et.
8. **Otomatik yayın (isteğe bağlı):** GitHub App ile bağlanan depolarda `main` dalına her push'ta
   yeniden yayın otomatik yapılır; herkese açık depo yöntemi seçildiyse Coolify'ın verdiği webhook
   adresi GitHub deposunun *Settings → Webhooks* bölümüne eklenmelidir.

### Yayından sonra kontrol

- `https://web-mobil.sametanaz.com` açılıyor ve kilit simgesi (geçerli sertifika) görünüyor.
- `https://web-mobil.sametanaz.com/olmayan-sayfa` özel 404 sayfasını gösteriyor.
- Projeler sayfasında GitHub depoları listeleniyor (GitHub API anahtarsız kullanıldığı için
  aynı IP'den saatte 60 istek sınırı vardır; sınır aşılırsa sayfada uyarı görünür).

## Yapay zekâ kullanımı beyanı

Bu proje **Claude Code** (Anthropic'in yapay zekâ destekli kodlama aracı) ile geliştirildi.

- **Benim yaptıklarım:** Ödev şartnamesini, sayfaların içeriğini (projelerim, sitelerim, hakkımda
  bilgileri) ve tasarım yönünü belirledim. Tasarım, kendi kişisel sitemin
  ([beyond-samet](https://github.com/SametAnaz/beyond-samet)) "pafta" görünümüne dayanır.
  Çalışmayı günlere bölen planı hazırladım. Siteyi yayına alma (Coolify kurulumu ve alan adı)
  bana aittir.
- **Claude Code'un yaptıkları:** Belirlediğim plana göre her gün bir aşamayı yazdı: HTML
  iskeletleri, `css/style.css`, `js/main.js`, `js/projects.js`, `js/form.js`, JSON verileri,
  `img/` altındaki SVG çizimler, Dockerfile ve nginx yapılandırması ile bu README'nin metinleri.
  Kodu Playwright ile tarayıcıda (375 px ve 1280 px) ve Lighthouse ile test etti; ekran
  görüntülerini aldı.
- **Commitler:** Commitler, Claude Code tarafından benim adım ve e-posta adresimle, her gün gerçek
  zamanında atıldı; commit geçmişi geliştirmenin hangi sırayla yapıldığını gösterir.
- Hiçbir framework veya hazır kütüphane kullanılmadı; şartnamedeki kısıtlar Claude Code'a baştan
  verildi ve her aşamada kontrol edildi.