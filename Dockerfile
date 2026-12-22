# Samet Anaz — CEN303 final projesi
# Statik siteyi nginx ile sunan küçük bir imaj (Coolify "Dockerfile" build pack ile kullanılır).
FROM nginx:1.27-alpine

# Varsayılan nginx yapılandırması projenin yapılandırmasıyla değiştirilir.
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/site.conf

# Yalnızca sitenin çalışması için gereken dosyalar kopyalanır (.dockerignore ile desteklenir).
COPY index.html projeler.html hakkimda.html iletisim.html 404.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY img/ /usr/share/nginx/html/img/
COPY data/ /usr/share/nginx/html/data/

EXPOSE 80

# Coolify'ın konteyner sağlığını izleyebilmesi için basit bir sağlık kontrolü.
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
