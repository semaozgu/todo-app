# 📱 Todo Mobil (React Native + Expo)

Web sürümüyle **aynı Supabase backend'ini** kullanan React Native (Expo) mobil uygulaması.
Expo Go (SDK 54) ile telefonda çalışır.

## Çalıştırma

```bash
cd mobile
npm install          # ilk sefer (bağımlılıklar)
npx expo start       # geliştirme sunucusunu başlat
```

Ardından telefonundaki **Expo Go** uygulamasıyla terminaldeki **QR kodu** okut.

> Telefon ve bilgisayar **aynı Wi-Fi ağında** olmalı. Bağlantı kurulamazsa tünel modunu dene:
> ```bash
> npx expo start --tunnel
> ```

## Özellikler

- E-posta + şifre ile giriş / kayıt (Supabase Auth)
- Oturum telefonda kalıcı (AsyncStorage)
- Görev ekleme, tamamlama, silme ve filtreleme
- Her kullanıcı yalnızca kendi görevlerini görür (RLS)

## E-posta doğrulaması hakkında

Proje e-posta onayı gerektirir. Yeni kayıtta doğrulama e-postasındaki **bağlantıya**
tıklayıp hesabı onayladıktan sonra uygulamadan e-posta + şifre ile giriş yapılır.
(Web sürümüyle aynı kurallar; aynı kullanıcı her iki platformda da geçerlidir.)

## Yapı

```
mobile/
  App.js                # oturum yönetimi, ekran seçimi
  lib/supabase.js       # Supabase istemcisi (AsyncStorage ile)
  components/Auth.js     # giriş / kayıt ekranı
  components/Todos.js    # görev listesi ekranı
```
