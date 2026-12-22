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

*(Geliştirme sürecinde doldurulacak.)*

## Gereksinimlerin karşılandığı yerler

*(Geliştirme sürecinde doldurulacak.)*

## Kullanılan API

*(Geliştirme sürecinde doldurulacak.)*

## Ekran görüntüleri

*(Geliştirme sürecinde doldurulacak.)*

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
