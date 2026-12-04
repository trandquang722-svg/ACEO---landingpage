FROM nginx:1.27-alpine

ENV PORT=10000
ENV NGINX_ENVSUBST_FILTER=^PORT$

RUN rm -rf /usr/share/nginx/html/*

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY *.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY v2 /usr/share/nginx/html/v2
COPY v12 /usr/share/nginx/html/v12

EXPOSE 10000
