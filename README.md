# Gerçek Zamanlı Sohbet Uygulaması

React, Node.js ve Socket.IO ile hazırlanmış sohbet uygulaması.

## Özellikler
- Oda adına göre sohbet
- Çevrimiçi kullanıcı listesi
- "Yazıyor..." bildirimi
- Odanın son 50 mesajını gösterme
- Bağlantı kopunca yeniden katılma

## Gereksinim
Node.js 22.12 veya üzeri.

## Çalıştırma
Birinci terminal (sunucu):
```
cd server
npm install
npm start
```
İkinci terminal (arayüz):
```
cd client
npm install
npm run dev
```
Tarayıcıda terminalde yazan adresi iki ayrı sekmede açıp farklı adlarla
aynı odaya girin.

## Test
```
cd server
npm test
```

> Not: Mesajlar bellekte tutulur, sunucu kapanınca silinir. Kullanıcı
> girişi yoktur; yerel kullanım ve öğrenme içindir.
