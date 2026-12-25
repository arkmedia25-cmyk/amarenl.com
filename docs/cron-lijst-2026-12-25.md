# Cron listesi — 25 Aralık 2026 (Hermes, default profil)

Yeni/değişen: **VitaalRoute GSC haftalık (NL)** eklendi · **Icerik Kuyrugu Saglik Kontrolu** artık NL kuyruk
runway'ini de ölçüyor · **Cited GeoIP** scripti düzeltildi.

## Aktif — site/SEO operasyonu

| Job | Zaman | Ne yapar | Son durum |
|---|---|---|---|
| **VitaalRoute GSC haftalık (NL)** `aeb0539ca786` | Pzt 09:30 | Son 7 gün vs önceki 7 gün; core update öncesi günlük ortalamaya (153) göre fark; en çok düşen/artan 3 sayfa; %25+ düşüşte uyarı | **yeni**, manuel test ✓ (17.12–23.12: 500 gösterim, -43%) |
| Icerik Kuyrugu Saglik Kontrolu `c8946b2f699f` | günlük 08:00 | FR/DE açık konu (<4), NL son makale (>5 gün), **NL kuyruk runway (~açık konu < 8)**, 3 günü geçen taslak PR | NL: ~6 konu / ~1,5 hafta ✓ |
| vitaalroute yayın bekçisi `d0d6670ff36e` | günlük 09:20 | Webhook + makale akışı | ok |
| VitaalRoute taslak kontrolü `1137ceb04673` | günlük 15:30 | Taslak kontrolü (script) | ok (23 Ara'da 1 hata, sonra düzeldi) |
| Cited GeoIP aylık yenileme `01132b5791db` | 5'i 07:00 | DB-IP mmdb indir → doğrula → atomik yükle → restart → meta teyidi | 7 Ara hata (token yok) → **script düzeltildi, 25 Ara elle koşum OK (2026-12)** |
| vitalroute.fr performans takibi `0c2e4b59e89d` | günlük 09:20 | FR GSC perf | ok |
| vitalroute.fr SEO takibi `9a3421254024` | Pzt 09:00 | FR GSC haftalık | ok |
| FR GSC indeksleme kuyruğu `b74786e56ef5` | günlük 10:15 | sitemap + URL Inspection | ok |
| DE GSC indeksleme kuyruğu `2fda14bd75e7` | günlük 10:45 | aynı, DE | ok |
| WeArkMedia AI-scan kuyruğu `ffbe688d5d7c` | 5 dk | tarama kuyruğu | ok |
| Vital4you Günlük Kontrol `f172e7565c56` | günlük 08:00 | DE site kontrolü | ok |
| VitalRoute Günlük Kontrol `2123c85c8a98` | günlük 08:30 | FR site kontrolü | ok |
| Vital4you posta bekçisi `a2c29dbf3246` | 30 dk | DE posta | ok |
| GEO/AI görünürlük `58f6b0b61d0c` | 6'sı 09:00 | aylık AI görünürlük ölçümü | ⚠️ 7 Ara: 402 Insufficient Balance |
| Rank-engine weekrapport `f46993af864f` | Pzt 09:20 | haftalık rank raporu | ⚠️ 21 Ara: model yanıtı kesildi |
| Hermes Dashboard Günlük Yenileme `b32fe28bd9aa` | günlük 07:00 | dashboard scan | ok |
| Ajan Ofisi — Günlük Durum Özeti `1cc2f18bdf35` | günlük 09:00 | ajan ofisi özeti | ok |
| Metin Ölçümü `d9debbe03ece` | Pzt 18:10 | Instantly metin A/B | ok |

## Duraklatılmış — bilinçli

| Job | Neden |
|---|---|
| VitaalRoute Günlük Makale `42fc71dcca93` | NL makaleyi artık CI yazıyor (tek yazar kuralı) |
| VitaalRoute Product SEO Orkestratör `de8fde06b5ce` | hiç başarılı koşmamış; CI ile çift yazar olur |
| Instantly Kampanya Takibi `677ab705710e` | Instantly plan bitti (402); kampanya durdu |
| Müşteri Yanıt Bekçisi `bf6428320a38` | Instantly durdu |
| Site Portföyü Günlük Brifingi `ddf310f76f64` | duraklatıldı (402 geçmişi) |
| Social Shorts / video pipeline'lar (4 job) | duraklatıldı — Ark istedi |
| JARVIS Lead Gen, Hotmail, Rakip İstihbaratı, self-dev, supabase keepalive, social post | duraklatıldı |

## Açık işler (cron tarafı)

- DataForSEO anahtarı 401 → `kw_queue.py` ile ölçülmüş konu üretimi çalışmıyor; keyword kaynağı şimdilik
  `docs/keywords-nl-2026-12.csv` (Eylül–Ekim 2026 Keyword Planner export'ları).
- NL kuyruk ~6 konu → ocak başı dolar; **dolum gerekli** (runway uyarısı artık günlük Telegram'a düşecek).
- GEO/AI aylık ölçümü 402'de; model sağlayıcı bakiyesi kontrol edilmeli.
- NL için günlük GSC indeksleme kuyruğu yok (FR/DE var, NL'de `docs/reindex-queue-vitaalroute.json` 10 pending).
