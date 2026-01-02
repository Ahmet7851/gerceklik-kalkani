<div align="center">

# 🛡️ Gerçeklik Kalkanı

### Yapay Zeka Destekli Yalan Haber Tespiti Uygulaması

[![React](https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.5-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

*Dijital medya okuryazarlığı ve dezenformasyonla mücadele için güçlü bir araç*

[Demo](#demo) • [Özellikler](#-özellikler) • [Kurulum](#-kurulum) • [Kullanım](#-kullanım) • [Teknolojiler](#-teknolojiler)

</div>

---

## 📖 Proje Hakkında

**Gerçeklik Kalkanı**, kullanıcıların metin, URL, görsel ve video içeriklerini yapay zeka destekli analiz araçlarıyla doğrulamasını sağlayan kapsamlı bir web uygulamasıdır. Google Gemini 2.5 API'si kullanılarak geliştirilmiş olan uygulama, haberlerdeki iddiaları ayrıştırır, güvenilir kaynaklardan kanıt toplar ve kullanıcılara detaylı doğruluk raporları sunar.

### 🎯 Amaç

- Yalan haberlerin ve dezenformasyonun yayılmasını engellemek
- Kullanıcılara dijital medya okuryazarlığı konusunda yardımcı olmak
- Haberlerin doğruluğunu hızlı ve güvenilir bir şekilde kontrol etmek
- Taraflılık ve propaganda tekniklerini tespit etmek

---

## 📸 Proje Görselleri

### Ana Sayfa
<!-- Buraya ana sayfa ekran görüntüsü eklenecek -->
![Ana Sayfa](./screenshots/ana-sayfa.png)

### Analiz Formu
<!-- Buraya analiz formu ekran görüntüsü eklenecek -->
![Analiz Formu](./screenshots/analiz-formu.png)

### Analiz Sonucu
<!-- Buraya analiz sonucu ekran görüntüsü eklenecek -->
![Analiz Sonucu](./screenshots/analiz-sonucu.png)

### Zaman Çizelgesi
<!-- Buraya zaman çizelgesi ekran görüntüsü eklenecek -->
![Zaman Çizelgesi](./screenshots/zaman-cizelgesi.png)

### Global Kaynak Taraması
<!-- Buraya global kaynak taraması ekran görüntüsü eklenecek -->
![Global Kaynak](./screenshots/global-kaynak.png)

### Chatbot Asistanı
<!-- Buraya chatbot ekran görüntüsü eklenecek -->
![Chatbot](./screenshots/chatbot.png)

### Kişisel Analiz Karnesi
<!-- Buraya kişisel karne ekran görüntüsü eklenecek -->
![Kişisel Karne](./screenshots/kisisel-karne.png)

---

## ✨ Özellikler

### 🔍 Çoklu Analiz Türleri

| Analiz Türü | Açıklama |
|-------------|----------|
| **Doğruluk Kontrolü (Fact-Check)** | Metindeki iddiaları ayrıştırır, Google Arama ile kanıt toplar ve her iddiayı doğrular/yanlışlar |
| **Taraflılık Analizi** | Metindeki siyasi, ideolojik veya diğer türdeki taraflılıkları tespit eder |
| **Propaganda Tespiti** | Manipülatif dil kullanımı ve propaganda tekniklerini ortaya çıkarır |

### 📥 Desteklenen Girdi Türleri

- **📝 Metin:** Doğrudan metin yapıştırma
- **🔗 URL:** Web sayfası analizi
- **🖼️ Görsel:** Resim + metin birlikte analizi, görsel orijinallik kontrolü
- **🎬 Video:** Video içerik analizi (Gemini 2.5 Pro ile)

### 🛠️ Gelişmiş Araçlar

#### ⏱️ Olay Zaman Çizelgesi
Haberdeki olayları kronolojik sıraya dizer ve görsel bir timeline oluşturur.

#### 🌍 Global Kaynak Taraması
Haberin uluslararası basındaki (Reuters, BBC, AP, Al Jazeera vb.) yansımasını analiz eder. Yerel ve global anlatı arasındaki farkları ortaya koyar.

#### 🔬 Derinlemesine Analiz (Deep Dive)
Rapor üzerinde metin seçerek o bölümün detaylı analizini yapabilirsiniz.

#### 💬 Akıllı Chatbot Asistanı
Analiz sonuçlarını tartışabilir, sorular sorabilir ve ek bilgi alabilirsiniz.

#### 📊 Kişisel Analiz Karnesi
Geçmiş analizlerinizin istatistiklerini görüntüler ve dijital medya okuryazarlığı performansınızı takip eder.

#### 📥 Rapor İndirme
Analiz sonuçlarını Markdown formatında indirebilirsiniz.

---

## 🚀 Kurulum

### Gereksinimler

- [Node.js](https://nodejs.org/) (v18 veya üzeri)
- [npm](https://www.npmjs.com/) veya [yarn](https://yarnpkg.com/)
- [Google Gemini API Anahtarı](https://aistudio.google.com/app/apikey)

### Adımlar

1. **Projeyi klonlayın:**
   ```bash
   git clone https://github.com/KULLANICI_ADINIZ/gerceklik-kalkani.git
   cd gerceklik-kalkani
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **API anahtarınızı ayarlayın:**
   
   `config.ts` dosyasını açın ve `GEMINI_API_KEY` değerini kendi API anahtarınızla değiştirin:
   ```typescript
   export const AppConfig = {
       GEMINI_API_KEY: "YOUR_API_KEY_HERE"
   };
   ```

4. **Uygulamayı başlatın:**
   ```bash
   npm run dev
   ```

5. **Tarayıcıda açın:**
   ```
   http://localhost:3000
   ```

---

## 📖 Kullanım

### Temel Kullanım

1. **Girdi türünü seçin:** Metin, URL, Görsel veya Video
2. **Analiz türünü seçin:** Doğruluk Kontrolü, Taraflılık veya Propaganda
3. **İçeriği girin:** Metin yapıştırın, URL girin veya dosya yükleyin
4. **"Analiz Et" butonuna tıklayın**
5. **Sonuçları inceleyin:** İddialar, kanıtlar ve genel değerlendirme

### Gelişmiş Özellikler

#### Deep Dive Kullanımı
1. Analiz raporunda herhangi bir metni seçin (en az 10 karakter)
2. Çıkan "✨ Derinlemesine İncele" butonuna tıklayın
3. Seçilen bölümün detaylı analizini görüntüleyin

#### Zaman Çizelgesi
1. Rapor sayfasında "⏱️ Zaman Çizelgesi" butonuna tıklayın
2. Haberdeki olayların kronolojik sıralamasını görün

#### Global Bakış
1. Rapor sayfasında "🌍 Global Bakış" butonuna tıklayın
2. Uluslararası kaynakların perspektifini inceleyin

---

## 🔧 Teknolojiler

### Frontend
| Teknoloji | Versiyon | Kullanım Alanı |
|-----------|----------|----------------|
| React | 19.1.1 | Kullanıcı arayüzü |
| TypeScript | 5.8.2 | Tip güvenliği |
| Vite | 6.2.0 | Build tool & Dev server |
| TailwindCSS | - | Styling (inline) |

### Backend / API
| Teknoloji | Versiyon | Kullanım Alanı |
|-----------|----------|----------------|
| Google Gemini API | 2.5 | Yapay zeka analizi |
| @google/genai | 1.19.0 | API istemcisi |
| Supabase | 2.57.4 | Geri bildirim veritabanı |

### Yapay Zeka Modelleri
| Model | Kullanım Alanı |
|-------|----------------|
| gemini-2.5-flash | Metin, görsel ve URL analizleri |
| gemini-2.5-pro | Video analizleri |

---

## 📁 Proje Yapısı

```
gerceklik-kalkani/
├── components/           # React bileşenleri
│   ├── icons/           # SVG ikon bileşenleri
│   ├── AnalysisForm.tsx # Analiz giriş formu
│   ├── Chatbot.tsx      # AI asistan chatbot
│   ├── ReportView.tsx   # Rapor görüntüleme
│   ├── ResultDisplay.tsx# Sonuç gösterimi
│   └── ...
├── services/            # Servis katmanı
│   ├── geminiService.ts # Gemini API entegrasyonu
│   ├── trendsService.ts # İstatistik servisi
│   └── feedbackService.ts# Geri bildirim servisi
├── hooks/               # Custom React hooks
│   └── useLocalStorage.ts
├── data/                # Mock data
├── App.tsx              # Ana uygulama bileşeni
├── config.ts            # Yapılandırma dosyası
├── types.ts             # TypeScript tipleri
└── index.tsx            # Giriş noktası
```

---

## 🔒 Güvenlik

⚠️ **Önemli Uyarılar:**

- `config.ts` dosyasındaki API anahtarınızı **asla** halka açık bir şekilde paylaşmayın
- Production ortamında environment variables kullanın
- API anahtarınızı düzenli olarak yenileyin

---

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/YeniOzellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/YeniOzellik`)
5. Pull Request açın

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.

---

## 📞 İletişim

Sorularınız veya önerileriniz için:

- **GitHub Issues:** [Issues](https://github.com/KULLANICI_ADINIZ/gerceklik-kalkani/issues)

---

<div align="center">

**⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın! ⭐**

*Gerçeklik Kalkanı - Dezenformasyona Karşı Kalkanınız*

</div>
