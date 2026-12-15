# GemGym — 12 Haftalık Evde Vücut Dönüşüm Sistemi

2×24 kg ayarlanabilir dumbbell seti ve %5 eğimli (12 km/s) yürüme bandına göre bilimsel olarak hazırlanmış, **Firebase Authentication + Cloud Firestore** bulut senkronizasyonlu ve **animasyonlu egzersiz GIF'leri** içeren kişisel fitness takip web uygulaması.

## Özellikler
- **Kullanıcı Adı & Şifre Girişi:** Firebase Authentication üzerinde güvenli oturum açma ve kayıt olma.
- **Canlı Bulut Senkronizasyonu:** Tüm set, ağırlık, tekrar, RIR, kardiyo, kilo/bel ölçümü ve su/kreatin kayıtları `gemgym-79731` Firebase projesine kaydedilir (telefon ve bilgisayardan aynı verilere erişim).
- **Animasyonlu Egzersiz GIF'leri:** Her hareket için çok katmanlı açık egzersiz GIF kataloğu + detaylı Türkçe form, nefes ve hata rehberi.
- **Akıllı Double Progression Motoru:** Geçen haftanın verisini hatırlar; tüm setlerde üst tekrara ulaştığınızda otomatik kilo artışı veya 24 kg limit aşımı önerisi sunar.
- **Otomatik Dinlenme Sayacı:** Seti tamamla tikine bastığınızda ilgili hareketin dinlenme süresini (60–120 sn) otomatik başlatır.

---

## 1. Firebase Console Ayarları (Tek Seferlik — 2 Dakika)

`src/firebase.js` dosyasına sizin `gemgym-79731` Firebase bilgileriniz **hazır olarak girilmiştir**. Giriş ve kayıtların çalışması için Firebase Console'da şu 2 servisi aktif edin:

1. **Authentication (Giriş Sistemi):**
   - [Firebase Console](https://console.firebase.google.com/) → **gemgym-79731** projesini açın.
   - Sol menüden **Build > Authentication** → **Get started** tıklayın.
   - **Sign-in method** sekmesinden **Email/Password** seçeneğini **Enable** yapıp kaydedin.

2. **Cloud Firestore (Veritabanı):**
   - Sol menüden **Build > Firestore Database** → **Create database** tıklayın (ör. `eur3` veya `europe-west3` seçebilirsiniz).
   - **Rules (Kurallar)** sekmesine geçip proje içindeki `firestore.rules` içeriğini yapıştırıp **Publish** tıklayın:
     ```
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /users/{userId}/{document=**} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
     }
     ```

---

## 2. GitHub & Vercel Deploy Adımları

1. Bu zip dosyasını bir klasöre çıkarın.
2. GitHub'da yeni (Private veya Public) bir repository oluşturun ve dosyaları yükleyin:
   ```bash
   git init
   git add .
   git commit -m "GemGym 12 haftalik donusum uygulamasi"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADINIZ/gemgym.git
   git push -u origin main
   ```
3. [Vercel](https://vercel.com/) hesabınıza girip **Add New > Project** → GitHub reponuzu seçin → **Deploy** butonuna tıklayın (`vercel.json` ve Vite ayarları hazırdır, ekstra ayar gerekmez).
4. **Opsiyonel (Auth Domain):** Vercel size `https://xxx.vercel.app` adresi verdiğinde Firebase Console → **Authentication > Settings > Authorized domains** kısmına bu alan adını ekleyin.

## Yerel Çalıştırma (Opsiyonel)
```bash
npm install
npm run dev
```
