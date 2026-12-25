# Makale kuyruğu ve cron durumu — 25 Aralık 2026

## Kim yazıyor

| Görev | Nerede | Durum | Kadans |
|---|---|---|---|
| VitaalRoute — Makale (Claude API, Faz 2) | GitHub Actions `vitaalroute-article-claude.yml` | **çalışıyor** | Pzt/Sal/Per/Cmt 12:57 UTC → hedef 4/hafta |
| VitaalRoute taslak kontrolü (script) | Hermes cron `1137ceb04673` | aktif | günlük 15:30 |
| vitaalroute yayın bekçisi | Hermes cron | aktif | günlük 09:20 |
| VitaalRoute Günlük Makale | Hermes cron `42fc71dcca93` | **duraklatılmış** (kasıtlı: tek yazar CI) | — |
| Product SEO Artikel Orkestrator | Hermes cron `de8fde06b5ce` | **duraklatılmış** | — |

Son 5 CI çalışması: 24 Ara başarılı, **22 Ara hata**, 21 Ara ✓, 19 Ara ✓, 17 Ara ✓.

8 Aralık'tan bu yana yayınlanan 8 makale: astaxanthine (09), greens poeder (13), opvliegers (15),
histamine (16), plantaardig (17), huid verstevigen (19), L-glutamine (21), supplementenetiket (24).
Toplam makale: 133. Tempo ~3,5/hafta.

## Kuyrukta ne var

`content/article-queue.md` — 8 Aralık güncellemesi 15 açık konu bırakmış.
O tarihten sonra 8'i yayınlandı. **Kalan ≈ 6 konu**:

- multivitamine voor vrouwen na 50
- vitamine B12: welke vorm, welke dosering
- vitamine D3 + K2 samen
- omega 3-6-9
- rimpels bovenlip
- gebufferde vitamine C

4 makale/hafta tempoyla bu **~1,5 hafta** eder; doygun yaklaşık **5 Ocak 2027** civarı.

Ayrıca kuyrukta 7 "optimalisatie" maddesi var (yeni makale değil: enerji yazısına derinlik, slaap hub,
probiotica vrouw bölümü vb.) — bunlar yukarıdaki 6 konudan bağımsız iş kalemleri.

## Not: kuyruk işaretleme bozuk

Yayınlanan konular (`[ ]` → `[x]`) tabloda hâlâ işaretsiz; CI sadece
`data/extra-articles.json` + sitemap commit ediyor, kuyruk dosyasına dokunmuyor. CI aynı konuyu tekrar
seçmesin diye mevcut makale listesiyle dedupe yapıyor. Sonuç: kuyruk dosyasına bakınca "15 açık" görünüyor,
gerçekte 6. Her yayında checkbox güncellenmeli ya da kuyruğa bir "yayınlanmış" kolonu eklenmeli.

## Keyword kaynağı

Kuyruk notu: **DataForSEO 401** (login geçersiz) — ölçülü hacim verisi alınamıyor;
Keyword Planner export'ları yalnızca hacim sınıfı veriyor.

GSC 120 gün (kendi verimiz) en çok aranan, karşılığı zayıf kümeler:

| Sorgu | 120 gün gösterim | Ort. poz |
|---|---|---|
| energie supplementen (+ varyantlar) | 476+107+96+89+51+40 | 40-72 |
| collageen voor mannen / collageen mannen | 170 + 111 | 24-31 |
| collageen poeder of capsules | 133 | 40 |
| supplement slapen / natuurlijke slaap | 49+42+41 | 41-57 |
| elektrolyten (+ sporten, wanneer nemen) | 47+40+33+27 | 72-90 |
| zink | 30 | 70 |
| probiotica vrouw | 27 | 55 |

Bu kümelerin çoğu zaten 8-14 başlıkla doygun; yeni yazı yerine **mevcut sayfaların güçlendirilmesi**
kuyruğun kendi notuyla da uyumlu. Yeni konu açılacaksa: (a) GSC'de talep olup 0 başlık olan nişler,
(b) İngilizce/Hollandaca uzun kuyruk varyantları.

## Sonuç

Kuyruk **ocak başına kadar yeterli, ama sınırda**. Bu hafta içinde 6-8 yeni konu eklenmezse
CI 5 Ocak'tan sonra boş döner (makale üretmez).
