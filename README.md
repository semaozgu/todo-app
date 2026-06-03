# 📝 Todo App

HTML, CSS ve JavaScript ile yapılmış basit bir yapılacaklar listesi. Veriler **Supabase** (Postgres) üzerinde kalıcı olarak saklanır.

## Özellikler

- Görev ekleme, tamamlama ve silme
- Filtreleme: Tümü / Aktif / Tamamlanan
- Tamamlananları toplu silme
- Kalan görev sayacı
- Supabase ile kalıcı veri saklama

## Canlı Demo

GitHub Pages üzerinden yayınlanır (repo ayarları → Pages).

## Kurulum (kendi Supabase projenle)

1. [supabase.com](https://supabase.com) üzerinde bir proje oluştur.
2. SQL Editor'da [`schema.sql`](schema.sql) dosyasını çalıştır.
3. `config.js` içindeki `SUPABASE_URL` ve `SUPABASE_ANON_KEY` değerlerini kendi projenden gir.
4. `index.html`'i bir tarayıcıda aç.

## Teknolojiler

- Vanilla HTML / CSS / JavaScript
- [Supabase JS](https://github.com/supabase/supabase-js) (CDN)

## Güvenlik notu

`anon` anahtarı tarayıcı tarafında kullanılmak üzere tasarlanmıştır ve herkese açıktır.
Bu basit uygulamada RLS politikası anon role tam erişim verir; çok kullanıcılı bir
sürümde Supabase Auth + kullanıcı bazlı politikalar kullanılmalıdır.
