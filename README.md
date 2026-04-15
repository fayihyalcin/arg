# ENFA Paylaşım ve İhtiyaç Platformu

## Proje Tanımı

ENFA Paylaşım ve İhtiyaç Platformu, okul içindeki öğrenci ve öğretmenlerin:

- İhtiyaçlarını paylaşabildiği
- Sahip olduğu kaynakları sunabildiği
- Yeteneklerini sergileyebildiği
- Proje ve fikir geliştirebildiği

modern ve merkezi bir dijital platformdur.

**Amaç:** Okul içinde iş birliği, dayanışma ve üretkenliği artırmak.

## Hedefler

- Okul içi iletişimi güçlendirmek
- Kaynak israfını azaltmak
- Öğrenciler arasında iş birliği sağlamak
- Proje üretimini teşvik etmek
- Yetenek keşfini kolaylaştırmak

## Teknoloji Mimarisi

### Frontend

- HTML5
- CSS3 (modern, responsive, utility-based yapı)
- Vanilla JavaScript (framework kullanılmaz)
- Responsive tasarım (mobile-first)

### Backend

- PHP (Laravel Framework)
- MVC mimarisi
- RESTful yapı

### Veritabanı

- MySQL
- İlişkisel veri modeli

## Sistem Mimarisi

```text
Frontend (HTML/CSS/JS)
        |
        v
Laravel (Controller / API)
        |
        v
MySQL Database
```

## Sayfa ve Modül Yapısı

### 1. Landing Page (Public)

**Amaç:** Platformu tanıtmak

**İçerik:**

- Hero alanı (başlık + açıklama + CTA)
- Platform özellikleri (card yapısı)
- Modüller:
  - İhtiyaç Bülteni
  - Kaynak Havuzu
  - Yetenek Havuzu
  - Proje Pazarı
- Kayıt / Giriş butonları
- Footer

### 2. Authentication

#### Login

- Email / Şifre
- Beni Hatırla

#### Register

- Ad Soyad
- Email
- Şifre
- Rol seçimi:
  - Öğrenci
  - Öğretmen

### 3. Dashboard Layout

#### Sidebar Menü

- Ana Sayfa
- İhtiyaçlar
- Kaynaklar
- Yetenekler
- Projeler
- Anketler
- Paylaşımlar
- Fikirler
- Kütüphane

#### Topbar

- Arama kutusu
- Bildirimler
- Profil menüsü

### 4. Dashboard Home

**İçerik:**

- İstatistik kartları:
  - Toplam ihtiyaç
  - Toplam kaynak
  - Kullanıcı sayısı
- Son eklenen ihtiyaçlar
- Son paylaşımlar
- Aktif anketler

### 5. İhtiyaç Bülteni

Kullanıcılar ihtiyaç paylaşır.

**Kart yapısı:**

- Başlık
- Açıklama
- Aciliyet:
  - Düşük
  - Orta
  - Yüksek
- Durum:
  - Bekliyor
  - Çözüldü

**Özellikler:**

- Yeni ihtiyaç ekleme (modal)
- Filtreleme
- Durum güncelleme

### 6. Kaynak Havuzu

Kullanıcıların sahip olduğu kaynaklar:

- Kitap
- Ekipman
- Notlar
- Dijital içerik

**Kart içeriği:**

- Kaynak adı
- Açıklama
- "Bende Var" etiketi
- Eşleşme önerisi (ihtiyaçlarla)

### 7. Yetenek Havuzu

Kullanıcılar yeteneklerini paylaşır.

**Örnek yetenekler:**

- Arduino
- Grafik Tasarım
- İngilizce
- Kodlama

**Kart yapısı:**

- Kullanıcı adı
- Yetenek etiketleri
- İletişim butonu

### 8. Proje Pazarı

Projeler paylaşılır.

**İçerik:**

- Proje adı
- Açıklama
- Dosya türü:
  - PDF
  - Video
  - Sunum

**Özellikler:**

- Dosya indirme
- Proje inceleme

### 9. Anketler

Kullanıcılar anket oluşturabilir.

- Soru
- Seçenekler
- Oy verme sistemi
- Sonuçlar:
  - Progress bar ile gösterim

### 10. Sosyal Paylaşım (Fikir ve Feed)

- Post oluşturma
- Beğeni sistemi
- Yorum alanı (demo)

## Fonksiyonel Özellikler

### Frontend (JavaScript)

- Sidebar toggle (mobil)
- Modal aç / kapat
- Fake veri ile render
- Tab switching
- Filtreleme UI
- Hover animasyonları

### Backend (Laravel)

- Authentication (Laravel Breeze / Sanctum)
- CRUD işlemleri
- API endpointleri
- Rol bazlı yetkilendirme

## Veritabanı Tasarımı (MySQL)

### Tablolar

#### `users`

- `id`
- `name`
- `email`
- `password`
- `role`

#### `needs`

- `id`
- `title`
- `description`
- `urgency`
- `status`
- `user_id`

#### `resources`

- `id`
- `title`
- `description`
- `user_id`

#### `talents`

- `id`
- `user_id`
- `skill_name`

#### `projects`

- `id`
- `title`
- `description`
- `file_path`

#### `polls`

- `id`
- `question`

#### `poll_options`

- `id`
- `poll_id`
- `option_text`
- `votes`

#### `posts`

- `id`
- `user_id`
- `content`

## UI/UX Tasarım Prensipleri

- Soft renk paleti:
  - Beyaz
  - Açık gri
  - Soft mavi
- Rounded card tasarım
- Shadow kullanımı
- 8px spacing sistemi
- Grid layout
- Mobile-first yaklaşım
- Hover ve transition efektleri

## Proje Klasör Yapısı

```text
/enfa-platform
|
|-- public/
|   |-- index.html
|   |-- css/
|   |-- js/
|
|-- resources/
|   |-- views/
|
|-- app/
|   |-- Models/
|   |-- Http/Controllers/
|
|-- routes/
|   |-- web.php
|   |-- api.php
|
|-- database/
|   |-- migrations/
|
`-- README.md
```

## Geliştirme Aşamaları

1. UI tasarım (HTML/CSS/JS)
2. Laravel kurulumu
3. Auth sistemi
4. Modül bazlı backend geliştirme
5. API entegrasyonu
6. MySQL bağlantısı
7. Test ve iyileştirme

## Güvenlik

- CSRF koruması
- Şifre hashleme (`bcrypt`)
- Validation kuralları
- Yetkilendirme kontrolü

## Gelecek Geliştirmeler

- Gerçek zamanlı bildirimler
- Chat sistemi
- AI öneri sistemi (eşleşme)
- Mobil uygulama (Flutter)

## Hedef Kullanıcılar

- Öğrenciler
- Öğretmenler
- Okul yönetimi

## Sonuç

Bu platform:

- Okul içi sosyal ağı güçlendirir
- Kaynakları optimize eder
- Öğrencileri üretken hale getirir

Modern bir SaaS benzeri yapıda tasarlanmıştır ve gerçek bir ürün olarak sunulabilir.

## Sonraki Adımlar

İstenirse bir sonraki aşamada şu başlıklar profesyonel şekilde parça parça geliştirilebilir:

- Laravel backend kodları
- MySQL migration dosyaları
- Frontend UI'nin gerçek koda dönüştürülmesi

