# 📝 Todo App

HTML, CSS ve JavaScript ile yapılmış basit bir yapılacaklar listesi. Veriler **Supabase** (Postgres) üzerinde kalıcı olarak saklanır.

## Özellikler

- E-posta + şifre ile kayıt ve giriş (Supabase Auth)
- E-posta doğrulama: kayıt sonrası gönderilen bağlantıya tıklayınca otomatik giriş
- Her kullanıcı yalnızca kendi görevlerini görür (Row Level Security)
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

`anon` anahtarı tarayıcı tarafında kullanılmak üzere tasarlanmıştır ve herkese açıktır;
asıl koruma RLS politikalarındadır. Görevler `auth.uid()` ile kullanıcıya bağlanır,
böylece her kullanıcı yalnızca kendi verisine erişebilir.

> Not: E-posta doğrulaması ücretsiz planda **magic-link** (bağlantıya tıklama) ile çalışır.
> E-postaya yazılan 6 haneli kod göndermek için özel bir SMTP sağlayıcısı yapılandırmak gerekir.
