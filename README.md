# Zehra Elif Ba

5–10 yaş çocuklar için oyunlarla Elif Ba ve kısa sureler. İnternetsiz çalışan web uygulaması (PWA); sonraki aşamada mağaza uygulamasına paketlenecek.

## İlkeler

- Hesap yok, kişisel veri yok, reklam ve takip yok. İlerleme yalnızca cihazda (`localStorage`) saklanır.
- Tamamen ücretsiz.
- Telaffuz yalnızca gerçek ses kaydından öğretilir. Tarayıcının sentez sesi bilerek kullanılmaz.

## İçerik

| Bölüm | Ders | Oyunlar |
|---|---|---|
| Harf Bahçesi | 7 ders × 4 harf + genel tekrar | Tanışma kartı, dinle-bul, hafıza kartları, iz sürerek yazma |
| Yazı Ormanı | 3 ders | Harfin başta/ortada/sonda şeklini tanıma, şekil eşleştirme |
| Hareke Tepesi | Üstün, esre, ötre, karışık; cezm, şedde, tenvin, med | Hece bulma, işaret tanıma |
| Sure Bahçesi | Fâtiha, İhlâs, Felak, Nâs, Kevser, Nasr, Tebbet, Kureyş, Fîl, Mâûn, Kâfirûn | Ayet ayet okuma (meal isteğe bağlı), ayet sıralama |

Ödül sistemi: her derste 1–3 yıldız, 7 rozet, dersler sırayla açılır. Ebeveyn alanı basit bir işlem sorusuyla korunur; ilerleme, ses, Latin harfli okunuş ve meal ayarları oradadır.

## Çalıştırma

```bash
npm start      # http://localhost:8080
npm test       # veri bütünlüğü testleri
```

Derleme adımı yoktur; dosyalar doğrudan sunulur.

## Önizleme

`main` dalına her gönderimde testler çalışır ve uygulama GitHub Pages'e yayımlanır: https://talha-unlu.github.io/Tyz/

İlk kurulumda bir kez: Settings → Pages → Source: **GitHub Actions**.

## Ses kayıtları

Ses dosyası henüz yok. Uygulama kayıt olmadan da çalışır; ses düğmeleri kayıt eklendikçe görünür.

1. `audio/KAYIT_LISTESI.md` içindeki listeye göre kayıt alın (173 kayıt: 28 harf, 84 hece, 6 işaret, 55 ayet).
2. Dosyaları `audio/<dosya adı>.mp3` olarak koyun.
3. Dosya adlarını `audio/manifest.json` içindeki `kayitlar` dizisine ekleyin.

Liste veriden üretilir: `npm run kayit-listesi`.

## Kaynaklar ve lisanslar

- Kur'an metni: Kur'an-ı Kerim Ansiklopedisi (quranenc.com) Osmanî (Medine) hattı, `quran-json` 3.1.2 paketi (CC BY 4.0) üzerinden. Türkçe meal aynı paketten.
- Yazı tipleri: Amiri Quran, Nunito (SIL OFL 1.1, `fonts/` altında lisans metinleri).
- Maskot ve simgeler bu proje için çizildi.

## Bilinen sınırlar

- Sure metni Medine mushafı imlasındadır; Türkiye'de yaygın Diyanet mushafı imlasıyla bazı işaretler (sükûn, vasl elifi) farklı görünür.
- Latin harfli okunuşlar yaklaşık yazımdır; kalın/ince ayrımı basitleştirilmiştir.
- İz sürme, harfin yazılış yönünü kontrol etmez; yalnızca kapsama ve çizgi dışına taşmaya bakar.
