# İndikatör Akademi — Backtest Raporu

> **Üretim:** 2026-12-02 · **Motor:** ia-bt-v1 · **Kapsam:** 100 indikatör × 526 sembol × 6 zaman dilimi
> Bu rapor otomatik üretilir: `node tools/bt/report.mjs` — tüm sayılar `assets/bt/*.json` çıktılarından okunur.

## 1. Özet

- **Dönem:** En eski kontratlar için arşiv **2022-08**'de başlar ve veri **Eylül 2026**'ya kadar sürer; portföy eğrisi **2022-08-01 → 2026-09-07** arasını haftalık **215 noktayla** örnekler. Sonradan listelenen semboller daha kısa geçmişle katkı verir.
- **Simüle edilen işlem:** 1.031.022.244 adet (100 indikatörün tüm zaman dilimleri toplamı, ham işlem sayısı).
- **Maliyetler:** %0,04 taker + 1bp kayma / bacak; funding dahil; 1x (kaldıraçsız).
- **En iyi dilimi pozitif olan:** 67/100 indikatör.
- Hiçbir parametre optimizasyonu yapılmadı; her indikatör için tek, mekanik ve öğretilebilir bir kural kullanıldı.

**En yüksek portföy toplam getirisi (en iyi dilim):**

| İndikatör | Dilim | İşlem | Kazanma | İşlem başına | PF | Portföy toplamı |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ADX / DMI | 1h | 240.473 | 35.7% | -0.16% | 0.93 | +320.67% |
| NVI | 4h | 56.038 | 37.4% | +0.39% | 1.11 | +113.11% |
| Ultimate Osc. | 1d | 1.138 | 56.7% | +19.96% | 1.93 | +105.35% |
| StochRSI | 1d | 2.001 | 67.7% | +17.94% | 3.12 | +93.33% |
| SMI | 4h | 83.864 | 54.1% | +0.18% | 1.05 | +82.56% |
| DPO | 1d | 85.697 | 53.5% | +0.50% | 1.14 | +75.25% |
| MFI | 1d | 4.379 | 60.6% | +6.25% | 1.51 | +68.67% |
| Supertrend | 4h | 52.449 | 36.2% | +0.13% | 1.02 | +67.72% |
| Williams %R | 1d | 16.602 | 60.7% | +0.77% | 1.10 | +63.53% |
| CCI | 4h | 89.608 | 60.6% | +0.05% | 1.01 | +60.94% |

**En zayıf portföy toplam getirisi (en iyi dilim):**

| İndikatör | Dilim | İşlem | Kazanma | İşlem başına | PF | Portföy toplamı |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| McGinley | 1d | 54.875 | 24.6% | -0.49% | 0.87 | -34.36% |
| PVT | 1d | 28.172 | 25.7% | -0.05% | 0.99 | -26.13% |
| Pivot Noktaları | 1h | 245.148 | 66.2% | -0.05% | 0.97 | -22.68% |
| ROC | 1w | 5.253 | 34.4% | -0.19% | 0.98 | -19.69% |
| CMF | 1w | 2.821 | 37.7% | -1.75% | 0.87 | -17.46% |

## 2. Veri kaynağı ve kapsam

- **Kaynak:** Binance USDT-M vadeli işlemler, 1 dakikalık (1m) kline arşivi (yerel `D:\1mDataBinance`, aylık CSV dosyaları).
- **Semboller:** 526 USDT-M kontratı (tam liste §11). Dönem içinde kotasyon dışı kalan kontratlar veri setinde yoktur — bu bir **hayatta kalma (survivorship) etkisi** yaratabilir.
- **Zaman dilimleri:** 5m, 15m, 1h, 4h, 1d, 1w — 5m'ten 1d'ye arşivdeki hazır kline serileri kullanılır; **1w**, 1d barlarından Pazartesi başlangıçlı haftalara toplanarak türetilir (veri setinin son haftası kısmi olabilir).
- **Funding:** Binance vadeli funding arşivindeki gerçek olaylar; pozisyonun tutulduğu zaman aralığına düşen oranların toplamı olarak uygulanır (long pozitif oranda öder, short tahsil eder).
- **Isınma:** Strateji, indikatör serisinin ilk geçerli değerinden 2 bar sonra işlem yapmaya başlar (en az 40 bar). Böylece ısınma dönemi işlem üretmez.
- **Veri geçmişi:** arşiv en eski kontratlar için 2022-08'de başlar (BTCUSDT, ETHUSDT); sonradan listelenen kontratlar (ör. AKEUSDT) yalnızca liste tarihinden sonrasına sahiptir. `tot` (toplam getiri) her sembol için kendi verisinin başlangıcından dönem sonuna kadardır.
- **1w kapsamı:** 1w'de yeterli geçmişi veya işlemi olmayan kontratlar sonuçlara girmez (bu üretimde 157 kontrat: 0GUSDT, 2ZUSDT, 4USDT, ACUUSDT, AIAUSDT, AIGENSYNUSDT, AIOUSDT, AKEUSDT, ALLOUSDT, ALLUSDT, APRUSDT, ARIAUSDT …). 60 bardan az haftalık geçmişi olanlar test edilemez; kısa geçmişli diğer kontratlarda da haftalık ısınma penceresi işlem üretmeye yetmeyebilir ve ilgili hücre ısı tablosunda boş kalır.

## 3. Emir, maliyet ve sermaye modeli

- **Sinyal → emir:** Sinyal bar *i* kapanışında üretilir; emir bar *i+1* **açılışında** uygulanır (bakışsızlık / look-ahead yok).
- **Maliyet:** Her bacakta (giriş ve çıkış) taker komisyonu **%0,04** + **1bp kayma**; yani işlem başına maliyet ≈ %0,10 (5bp giriş + 5bp çıkış). Long: çıkış / giriş maliyetli kurlardan; short simetrik.
- **Funding:** Pozisyon açık kaldığı her 8 saatlik funding anı için gerçek oran uygulanır.
- **Kaldıraç yok (1×):** Her sembole ayrılan sermaye tam olarak tek pozisyonda değerlendirilir; sinyalsiz dönemde nakit (faiz yok). Semboller birbirinden bağımsızdır.
- **Stop:** Stop türleri: ATR (izleyen/trailing — her barda en yüksek/dip değere göre güncellenir), NATR, sabit seviye (indikatör çizgisi) veya yüzde. Stop giriş barından itibaren izlenir ama **yalnızca sonraki barlarda** tetiklenir; long'da `min(açılış, stop)`, short'ta `max(açılış, stop)` fiyatından gerçekleşir (boşluklu açılışta açılıştan).
- **Ters sinyal (flip):** İki yönlü stratejilerde karşıt sinyal aynı bar açılışında pozisyonu kapatıp yenisini açar.
- **Zaman aşımı:** Bazı stratejilerde `maxBars` süre sınırı vardır; süre dolunca pozisyon kapanır.
- **Tek işlem kaybı** en fazla %99,9 olarak sınırlandırılır (r ≥ −0,999). Dönem sonunda açık pozisyon son kapanıştan kapatılır.

## 4. Strateji kataloğu ve test dışı dilimler

Her indikatör için **tek** mekanik yorum vardır: ya "sadece long" (sinyal tersine dönünce nakde geçer) ya "iki yön" (long/short flip). Kuralların tam listesi §10'dadır.

Bazı indikatörler kavramsal olarak anlamsız olduğu için belirli dilimlerde **hiç test edilmedi**:

| İndikatör | Test dışı dilimler |
| --- | --- |
| Çoklu Zaman Dilimi — Çoklu Zaman Dilimi Trend + EMA(20) Tetiği | 1w |
| ORB — Açılış Aralığı Kırılımı (ORB) | 4h, 1d, 1w |
| Pivot Noktaları — Klasik Pivot (PP/S1/R1) Sekmesi | 1d, 1w |

Ayrıca veri kaynaklı boşluklar olabilir: bir dilimde hiç işlem üremezse özet `null` olur (örnek: Cross 1w).

## 5. Metrik sözlüğü

| Alan | Anlamı |
| --- | --- |
| `n` | İşlem sayısı (tüm semboller toplamı, ilgili zaman diliminde) |
| `wr` | Kazanma oranı = kârlı işlem / n |
| `avg` | İşlem başına ortalama getiri (aritmetik ortalama) |
| `sd` | İşlem getirilerinin standart sapması |
| `pf` | Profit factor = brüt kâr / brüt zarar (99 üstü 99'a kırpılır) |
| `tot` | **Eşit ağırlıklı portföyün toplam getirisi**: eğrinin son değeri − 1 (bileşik) |
| `dd` | Portföy eğrisinin maksimum düşüşü (tepe → dip, negatif) |
| `bars` | Ortalama tutma süresi (bar sayısı) |
| `best` / `worst` | En iyi / en kötü tek işlem getirisi |
| `nsym` | En az 3 işlem yapan sembol sayısı |
| `pos` | Ortalaması pozitif olan sembollerin oranı (nsym içinde) |
| `top` / `bot` | Sembol bazında en iyi / en kötü **ortalama işlem getirisi** olan sembol |
| `hist` | Tüm işlem getirilerinin dağılımı: 82 kova (−10%…+10% arası 0,25'lik 80 kova + alt/üst taşma) |
| `heat` | Sembol × dilim tablosu; metrikler: `avg`, `wr`, `n`, `dd`, `pf`, `bh` |
| `bh` | Al-tut getirisi: sembolün son kapanışı / ilk kapanışı − 1 |
| `years` | `[portföy yıllık getirisi, o yıl kazanma oranı, işlem sayısı]` |

**Not:** Ortalama işlem getirisi ile toplam portföy getirisi farklı şeylerdir; yeni listelenen coinlerin uç işlemleri ortalamayı saptırabildiği için medyan > ortalama olabilir (§12).

## 6. Portföy eğrisi ve "en iyi dilim" kuralı

- Her sembole başlangıçta **1 birim** sermaye verilir; sembolün eğrisi işlem getirileriyle sırayla bileşiklenir.
- **Portföy eğrisi** = o hafta verisi olan sembollerin eğri değerlerinin **ortalaması** (haftalık 215 nokta).
- Dönem içinde **yeniden dengeleme yoktur**; kazanan semboller portföyde doğal olarak büyür (eşit ağırlıklı al-tut mantığı).
- Yıllık getiri, portföy eğrisinden yıl sonu / önceki yıl sonu − 1 olarak hesaplanır. 2022 yılı ızgara Ağustos'ta başladığı için **2022 (Ağu–Ara)**, son yıl ise **kısmi** dönemdir.
- **En iyi dilim kuralı:** Önce uygunluk kademesi (n ≥ 100 → n ≥ 30 → diğer), eşitlikte **en yüksek portföy toplam getirisi** (`tot`). Böylece hem istatistiksel olarak güvenilir hem de gerçekten kazandıran dilim seçilir.

## 7. Sonuçlar — en iyi dilim (100 indikatör)

### Trend (20 indikatör)

| İndikatör | Strateji | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı | Poz. sembol |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ADX / DMI | ADX + DI Kesişimi (14) | 1h | 240.473 | 35.7% | -0.16% | 0.93 | -62.1% | **+320.67%** | 28% |
| Supertrend | Supertrend Dönüşü (10, 3) | 4h | 52.449 | 36.2% | +0.13% | 1.02 | -36.3% | **+67.72%** | 48% |
| Ichimoku | Ichimoku Bulut Kırılımı | 1h | 136.754 | 33.4% | -0.12% | 0.96 | -41.2% | **+56.33%** | 39% |
| SMA | SMA Kesişimi (10/30) | 1d | 13.643 | 36.2% | +1.07% | 1.12 | -57.4% | **+32.48%** | 54% |
| Hull MA | HMA(20) Fiyat Kesişimi | 1d | 11.654 | 38.7% | +1.99% | 1.21 | -37.1% | **+32.25%** | 54% |
| Trend Çizgileri | Trend Çizgisi Kırılımı (yaklaşım) | 1w | 2.257 | 46.3% | +5.13% | 1.38 | -17.4% | **+31.14%** | 57% |
| MA Şeridi | EMA Şeridi Hizalanması (13-89) | 4h | 18.218 | 32.5% | +1.29% | 1.16 | -45.6% | **+28.10%** | 58% |
| Alligator | Alligator Hizalanması | 1d | 19.854 | 43.2% | +1.15% | 1.15 | -54.6% | **+26.90%** | 59% |
| WMA | WMA Kesişimi (10/30) | 1d | 17.067 | 34.0% | +0.69% | 1.08 | -47.5% | **+26.65%** | 51% |
| Aroon | Aroon Eşik Kesişimi (25) | 1d | 12.657 | 38.6% | +1.13% | 1.11 | -49.0% | **+25.41%** | 48% |
| Parabolic SAR | Parabolic SAR Dönüşü | 4h | 201.575 | 38.9% | +0.05% | 1.02 | -55.0% | **+19.51%** | 51% |
| Altın / Ölüm Kesişimi | Altın / Ölüm Kesişimi (50/200) | 4h | 6.752 | 26.8% | +1.84% | 1.20 | -46.9% | **+15.54%** | 35% |
| Zarflar | Zarf Geri Dönüşü (20, %2,5) | 5m | 212.470 | 62.8% | +0.03% | 1.03 | -19.6% | **+11.93%** | 58% |
| EMA | EMA Kesişimi (12/26) | 1d | 11.841 | 30.8% | +0.78% | 1.08 | -42.4% | **+10.68%** | 52% |
| Vortex | Vortex Kesişimi (14) | 1d | 38.116 | 36.1% | +0.30% | 1.06 | -48.7% | **+5.27%** | 50% |
| Guppy MMA | GMMA Kısa/Uzun Grup Kesişimi | 1d | 6.235 | 34.9% | +1.20% | 1.09 | -43.4% | **-0.05%** | 55% |
| TRIX | TRIX Sinyal Kesişimi (15) | 1w | 1.707 | 45.4% | +3.08% | 1.19 | -33.5% | **-0.57%** | 51% |
| LinReg Kanalı | LinReg Kanal Orta Çizgisi (50) | 1d | 40.370 | 28.3% | +0.05% | 1.01 | -60.9% | **-9.68%** | 45% |
| Fractals | Fractal Kırılımı (Bill Williams) | 1w | 1.758 | 39.6% | -1.64% | 0.91 | -32.1% | **-11.00%** | 45% |
| McGinley | McGinley Dinamik Eğrisi (14) | 1d | 54.875 | 24.6% | -0.49% | 0.87 | -63.3% | **-34.36%** | 30% |

### Hız (Momentum) (20 indikatör)

| İndikatör | Strateji | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı | Poz. sembol |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ultimate Osc. | Ultimate Oscillator Dönüşü | 1d | 1.138 | 56.7% | +19.96% | 1.93 | -10.5% | **+105.35%** | 74% |
| StochRSI | StochRSI Kesişimi (0,2/0,8) | 1d | 2.001 | 67.7% | +17.94% | 3.12 | -8.5% | **+93.33%** | 83% |
| SMI | SMI Aşırılık Dönüşü (14,3) | 4h | 83.864 | 54.1% | +0.18% | 1.05 | -59.3% | **+82.56%** | 51% |
| DPO | DPO Sıfır Kesişimi (20) | 1d | 85.697 | 53.5% | +0.50% | 1.14 | -44.2% | **+75.25%** | 71% |
| Williams %R | Williams %R Dönüşü (14) | 1d | 16.602 | 60.7% | +0.77% | 1.10 | -40.7% | **+63.53%** | 54% |
| CCI | CCI Aşırılık Dönüşü (20) | 4h | 89.608 | 60.6% | +0.05% | 1.01 | -65.3% | **+60.94%** | 52% |
| Fisher Transform | Fisher Dönüşü (10) | 4h | 53.314 | 61.5% | +0.45% | 1.10 | -62.9% | **+47.81%** | 55% |
| Awesome Oscillator | Awesome Oscillator Sıfır Kesişimi | 1d | 15.216 | 34.2% | +0.99% | 1.12 | -47.7% | **+29.12%** | 53% |
| MACD | MACD Sinyal Kesişimi | 1w | 2.056 | 44.3% | +4.47% | 1.30 | -27.6% | **+14.33%** | 55% |
| KST | KST Sinyal Kesişimi | 1w | 1.871 | 46.2% | +5.00% | 1.33 | -24.9% | **+14.27%** | 60% |
| PPO | PPO Sinyal Kesişimi | 1w | 2.456 | 41.2% | +4.50% | 1.31 | -30.0% | **+11.53%** | 57% |
| Stochastic | Stokastik Kesişimi (14,3,3) | 4h | 65.471 | 62.6% | +0.11% | 1.02 | -73.3% | **+8.63%** | 51% |
| TSI | TSI Sinyal Kesişimi (25,13) | 1w | 3.124 | 39.1% | +3.15% | 1.23 | -37.9% | **+5.80%** | 53% |
| CMO | CMO Sıfır Kesişimi (14) | 1d | 44.902 | 34.3% | +0.31% | 1.07 | -45.1% | **+2.57%** | 49% |
| RSI | RSI Aşırılık Dönüşü (14) | 4h | 8.767 | 53.6% | -0.79% | 0.91 | -42.2% | **-3.84%** | 35% |
| Coppock | Coppock Eğrisi Sıfır Kesişimi | 1d | 9.143 | 27.7% | +0.54% | 1.06 | -54.0% | **-6.69%** | 36% |
| Momentum | Momentum Sıfır Kesişimi (10) | 1w | 4.727 | 36.6% | +0.99% | 1.09 | -43.3% | **-7.86%** | 50% |
| RVI | RVI Sinyal Kesişimi (10) | 1w | 11.353 | 42.2% | -0.08% | 0.99 | -54.1% | **-8.94%** | 47% |
| PMO | PMO Sinyal Kesişimi | 1w | 2.076 | 38.8% | +0.25% | 1.01 | -33.3% | **-11.46%** | 42% |
| ROC | ROC Sıfır Kesişimi (9) | 1w | 5.253 | 34.4% | -0.19% | 0.98 | -39.7% | **-19.69%** | 45% |

### Hacim (20 indikatör)

| İndikatör | Strateji | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı | Poz. sembol |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| NVI | NVI + EMA(200) Trendi | 4h | 56.038 | 37.4% | +0.39% | 1.11 | -24.3% | **+113.11%** | 59% |
| MFI | MFI Aşırılık Dönüşü (14) | 1d | 4.379 | 60.6% | +6.25% | 1.51 | -19.0% | **+68.67%** | 68% |
| Hacim ROC | Hacim ROC Sıfır Kesişimi (25) | 1d | 99.616 | 47.8% | +0.14% | 1.04 | -60.4% | **+60.11%** | 46% |
| VWAP | VWAP Üstü/Altı + Hacim Filtresi | 1d | 21.903 | 33.5% | +0.99% | 1.15 | -31.3% | **+58.87%** | 59% |
| OBV | OBV + EMA(21) Kesişimi | 4h | 326.910 | 25.4% | -0.07% | 0.96 | -48.3% | **+51.91%** | 34% |
| Hacim Profili | Hacim Profili / Değer Alanı Kırılımı (yaklaşım) | 1h | 119.935 | 31.7% | +0.10% | 1.04 | -36.2% | **+29.26%** | 51% |
| Force Index | Force Index EMA(13) Sıfır Kesişimi | 1d | 40.139 | 27.5% | +0.27% | 1.06 | -37.0% | **+24.35%** | 44% |
| EOM | Ease of Movement Sıfır Kesişimi (14) | 1w | 2.442 | 37.7% | +4.70% | 1.44 | -18.0% | **+20.49%** | 67% |
| PVI | PVI + EMA(200) Trendi | 1d | 8.343 | 26.8% | -0.32% | 0.97 | -40.1% | **+10.00%** | 37% |
| VWMA | VWMA(20) Fiyat Kesişimi | 1w | 3.631 | 31.1% | +2.16% | 1.20 | -23.7% | **+9.63%** | 54% |
| Hacim Barları | Hacim Patlaması (2× ortalama) | 1d | 19.958 | 42.2% | -0.11% | 0.98 | -24.2% | **+4.66%** | 43% |
| Chaikin Osc. | Chaikin Oscillator Sıfır Kesişimi | 1w | 2.936 | 37.9% | +1.62% | 1.12 | -36.0% | **+2.67%** | 52% |
| KVO | KVO Sinyal Kesişimi | 1w | 2.374 | 43.0% | +1.49% | 1.10 | -16.1% | **+2.32%** | 53% |
| Volume Osc. | Hacim Osilatörü Sıfır Kesişimi (5,20) | 1d | 42.638 | 46.7% | +0.24% | 1.04 | -59.7% | **-1.69%** | 52% |
| RVOL | RVOL Patlaması (1,5×) | 1d | 20.680 | 44.3% | -0.22% | 0.97 | -36.9% | **-2.23%** | 42% |
| Anchored VWAP | Anchored VWAP Kesişimi | 1w | 4.304 | 27.4% | -0.44% | 0.96 | -24.3% | **-5.70%** | 45% |
| A/D Çizgisi | A/D Çizgisi + EMA(21) | 1w | 3.268 | 34.8% | +0.50% | 1.04 | -35.8% | **-7.64%** | 48% |
| Twiggs MF | Twiggs Money Flow Sıfır Kesişimi (21) | 1w | 2.093 | 33.5% | -0.63% | 0.95 | -43.1% | **-11.62%** | 44% |
| CMF | Chaikin Para Akışı Sıfır Kesişimi (20) | 1w | 2.821 | 37.7% | -1.75% | 0.87 | -39.9% | **-17.46%** | 43% |
| PVT | PVT + EMA(21) Kesişimi | 1d | 28.172 | 25.7% | -0.05% | 0.99 | -52.0% | **-26.13%** | 39% |

### Volatilite (20 indikatör)

| İndikatör | Strateji | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı | Poz. sembol |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Choppiness | Choppiness Trend Filtresi (38) | 5m | 21.123 | 37.7% | +0.74% | 1.11 | -22.1% | **+31.39%** | 42% |
| VIX / Korku | Kripto Korku Endeksi Rejim Anahtarı (yaklaşım) | 4h | 153.141 | 22.5% | +0.15% | 1.08 | -49.9% | **+30.40%** | 56% |
| Tarihsel Vol. | Tarihsel Volatilite Düşüş Filtresi | 4h | 80.103 | 21.7% | -0.01% | 1.00 | -44.3% | **+26.29%** | 43% |
| Ulcer Index | Ulcer Index Sakinlik Filtresi | 1w | 921 | 29.4% | +8.52% | 1.71 | -22.9% | **+25.52%** | 61% |
| RVI | RVI Bölgesi (50) Trendi | 4h | 409.671 | 25.0% | -0.06% | 0.96 | -54.1% | **+24.62%** | 34% |
| Chaikin Vol. | Chaikin Volatilite + Zirve Kırılımı | 1h | 229.831 | 33.6% | -0.20% | 0.91 | -63.2% | **+20.27%** | 26% |
| True Range | True Range Patlaması | 1w | 1.770 | 48.3% | +3.13% | 1.29 | -13.8% | **+11.93%** | 60% |
| %B | %B Aşırılık Dönüşü | 1d | 13.496 | 66.7% | +0.53% | 1.09 | -43.1% | **+10.46%** | 54% |
| Bollinger | Bollinger Ortalamaya Dönüş (20, 2) | 1d | 13.499 | 66.6% | +0.53% | 1.09 | -43.1% | **+10.45%** | 54% |
| TTM Squeeze | TTM Squeeze Serbest Kalışı | 1h | 224.176 | 36.2% | -0.07% | 0.96 | -48.4% | **+8.30%** | 35% |
| Chandelier Exit | Chandelier Çıkış Çizgisi (22, 3) | 1d | 22.054 | 33.4% | +0.17% | 1.05 | -27.5% | **+6.76%** | 44% |
| Donchian | Donchian Kırılımı (20/10 — Turtle) | 1h | 243.647 | 33.9% | -0.18% | 0.92 | -63.5% | **+6.45%** | 25% |
| ATR | EMA(50) Trendi + ATR Takip Stopu | 1w | 1.664 | 27.9% | +2.29% | 1.20 | -31.4% | **+5.75%** | 57% |
| Band Genişliği | Bant Sıkışması Kırılımı | 1w | 273 | 42.9% | +3.20% | 1.22 | -10.2% | **+4.90%** | 32% |
| Mass Index | Mass Index Tümsek Dönüşü (yaklaşım) | 1d | 3.187 | 32.6% | +0.52% | 1.08 | -11.9% | **+1.32%** | 43% |
| Volatilite Oranı | Volatilite Oranı Kırılımı (1,5) | 1d | 29.859 | 43.6% | -0.07% | 0.98 | -30.7% | **-2.31%** | 44% |
| Keltner | Keltner Kanal Kırılımı (20, 1,5) | 4h | 68.708 | 33.6% | +0.06% | 1.02 | -35.2% | **-2.77%** | 44% |
| NATR | EMA(50) Trendi + NATR Yüzde Stopu | 1d | 27.150 | 20.7% | +0.22% | 1.04 | -44.7% | **-3.91%** | 45% |
| Std Sapma | Standart Sapma Genişleme Filtresi | 1d | 10.722 | 26.3% | -0.24% | 0.96 | -18.4% | **-5.39%** | 45% |
| Parkinson | Parkinson Volatilite + Zirve Kırılımı | 1w | 333 | 43.8% | -0.99% | 0.96 | -27.5% | **-8.73%** | 21% |

### Piyasa Yapısı (20 indikatör)

| İndikatör | Strateji | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı | Poz. sembol |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Destek & Direnç | Destek/Direnç Pivot Kırılımı | 1h | 221.505 | 32.5% | -0.12% | 0.95 | -65.5% | **+58.70%** | 33% |
| Üç Mum Formasyonları | Yutan Mum + 3 Asker/Karga | 1w | 5.203 | 46.3% | +3.12% | 1.29 | -13.3% | **+45.08%** | 58% |
| Çoklu Zaman Dilimi | Çoklu Zaman Dilimi Trend + EMA(20) Tetiği | 4h | 153.890 | 23.9% | -0.02% | 0.99 | -25.8% | **+36.32%** | 47% |
| İkili Dip / Tepe | İkiz Tepe / İkiz Dip Kırılımı (yaklaşım) | 4h | 54.722 | 37.0% | +0.19% | 1.08 | -20.1% | **+18.06%** | 59% |
| Market Profile | POC Göçü Trendi (yaklaşım) | 4h | 24.581 | 34.2% | +0.30% | 1.05 | -30.3% | **+15.82%** | 44% |
| ORB | Açılış Aralığı Kırılımı (ORB) | 5m | 1.139.902 | 28.2% | -0.13% | 0.90 | -85.7% | **+9.03%** | 15% |
| Wyckoff Şeması | Wyckoff Yay/Spring Dönüşü | 1d | 10.926 | 14.8% | +0.31% | 1.09 | -22.8% | **+6.32%** | 46% |
| Fibo Uzantı | Fibonacci 1,618 Uzantı Hedefli Kırılım | 1d | 2.518 | 55.0% | +1.18% | 1.14 | -13.8% | **+6.29%** | 47% |
| Order Block | Order Block Geri Testi (yaklaşım) | 1d | 1.345 | 50.1% | +0.50% | 1.06 | -5.1% | **+1.73%** | 44% |
| Elliott Dalga | Dalga 3 Devam Kırılımı (yaklaşım) | 1h | 11.969 | 16.8% | +0.02% | 1.01 | -7.1% | **+1.42%** | 37% |
| Omuz-Baş-Omuz | Omuz-Baş-Omuz Boyun Çizgisi Kırılımı (yaklaşım) | 1w | 253 | 45.1% | +0.42% | 1.02 | -17.6% | **-1.51%** | 30% |
| Sıkışma Formasyonları | Sıkışan Üçgen Kırılımı | 1w | 857 | 41.3% | +1.50% | 1.08 | -19.9% | **-1.58%** | 39% |
| Fiyat Kanalları | Regresyon Kanalı Kırılımı (50) | 4h | 109.792 | 32.1% | -0.10% | 0.93 | -43.8% | **-1.66%** | 37% |
| Likidite & Stop Avı | Likidite Süpürme + Geri Alım | 1w | 1.996 | 37.7% | +0.34% | 1.02 | -23.8% | **-2.36%** | 43% |
| Tek Mum Formasyonları | Pin Bar / Çekiç Dönüşü | 1w | 1.043 | 42.6% | -2.18% | 0.82 | -15.7% | **-4.43%** | 39% |
| FVG | FVG (Adaletsiz Fiyat Boşluğu) Dolumu | 1w | 7.150 | 41.1% | +0.45% | 1.05 | -33.5% | **-6.11%** | 52% |
| Fibo Geri Çekilme | Fibonacci %50-61,8 Geri Çekilme Alımı | 1w | 587 | 40.5% | -2.38% | 0.89 | -28.8% | **-6.36%** | 43% |
| Kırılım & Tuzak | 30-Bar Kırılım Sistemi | 1d | 10.167 | 36.4% | -0.82% | 0.90 | -33.0% | **-10.55%** | 40% |
| Harmonik Formasyonlar | Harmonik 0,618-0,786 Bölgesi Dönüşü (yaklaşım) | 1w | 659 | 21.4% | -4.20% | 0.78 | -30.9% | **-12.01%** | 36% |
| Pivot Noktaları | Klasik Pivot (PP/S1/R1) Sekmesi | 1h | 245.148 | 66.2% | -0.05% | 0.97 | -54.1% | **-22.68%** | 43% |

## 8. Yıllık portföy getirileri (en iyi dilim)

Yıllar: 2022 = Ağu–Ara (kısmi), 2026 = Oca–8 Eyl (kısmi). Değerler portföy eğrisinden; işlem sayıları o yıl kapanan işlemlerdir.

| İndikatör | 2022* | 2023 | 2024 | 2025 | 2026* |
| --- | ---: | ---: | ---: | ---: | ---: |
| ADX / DMI | -17.3% | -27.8% | -29.2% | +362.4% | +115.0% |
| NVI | -0.1% | +11.0% | +75.2% | -1.3% | +11.2% |
| Ultimate Osc. | 0.0% | +2.1% | +7.3% | +20.6% | +55.5% |
| StochRSI | +3.6% | +5.2% | +0.4% | +17.8% | +49.9% |
| SMI | +18.3% | -27.0% | -27.4% | +89.1% | +53.8% |
| DPO | +15.1% | +6.6% | -26.5% | +98.7% | -2.2% |
| MFI | +4.5% | +17.7% | +0.2% | +28.0% | +7.0% |
| Supertrend | -17.7% | +1.7% | +48.2% | -16.4% | +61.8% |
| Williams %R | +14.2% | -11.1% | +15.0% | +2.6% | +36.4% |
| CCI | +11.9% | -34.5% | -33.7% | +117.3% | +52.2% |
| Hacim ROC | +9.2% | +47.6% | +116.6% | -33.7% | -30.9% |
| VWAP | -1.8% | +29.2% | +7.8% | -19.4% | +44.1% |
| Destek & Direnç | -35.3% | -23.5% | +8.0% | +202.3% | -1.8% |
| Ichimoku | -18.5% | -17.2% | +31.6% | -4.5% | +84.2% |
| OBV | -4.4% | -23.8% | -9.8% | +133.1% | -0.8% |
| Fisher Transform | +12.5% | -35.6% | -10.4% | +56.4% | +45.6% |
| Üç Mum Formasyonları | 0.0% | +9.0% | +8.2% | +12.9% | +9.0% |
| Çoklu Zaman Dilimi | -8.1% | -4.6% | +5.4% | +35.4% | +9.0% |
| SMA | -29.7% | +16.1% | -5.0% | +6.9% | +59.8% |
| Hull MA | -20.9% | -11.1% | +20.8% | +74.3% | -10.7% |
| Choppiness | -3.8% | -9.6% | +24.7% | +4.0% | +16.6% |
| Trend Çizgileri | 0.0% | -1.6% | +10.8% | +2.5% | +17.3% |
| VIX / Korku | -24.4% | -2.8% | +50.0% | +86.2% | -36.5% |
| Hacim Profili | -16.2% | -12.0% | +81.3% | -11.6% | +9.3% |
| Awesome Oscillator | -26.0% | +18.7% | +17.0% | -6.2% | +33.8% |
| MA Şeridi | -26.2% | +18.8% | +33.6% | -18.8% | +34.7% |
| Alligator | -37.3% | +26.5% | -11.5% | +49.4% | +20.8% |
| WMA | -30.5% | +19.5% | +21.9% | -5.2% | +32.0% |
| Tarihsel Vol. | -7.5% | +0.3% | -22.0% | +45.0% | +20.4% |
| Ulcer Index | 0.0% | -4.5% | -13.7% | -3.3% | +57.4% |
| Aroon | -22.1% | +9.4% | -2.8% | +11.1% | +36.2% |
| RVI | -10.8% | -20.9% | -19.2% | +66.2% | +31.6% |
| Force Index | -18.8% | +7.9% | +35.7% | -28.5% | +46.3% |
| EOM | 0.0% | -3.0% | -1.4% | -6.8% | +35.2% |
| Chaikin Vol. | -35.9% | -22.7% | -11.3% | +90.8% | +43.5% |
| Parabolic SAR | -26.2% | -16.2% | +26.0% | +40.9% | +8.8% |
| İkili Dip / Tepe | -9.8% | -5.0% | +25.6% | +12.2% | -2.1% |
| Market Profile | -18.1% | +15.9% | +15.5% | +15.6% | -8.6% |
| Altın / Ölüm Kesişimi | -24.3% | +20.1% | +25.4% | -17.2% | +22.3% |
| MACD | 0.0% | -9.1% | +40.6% | -17.1% | +7.9% |
| KST | 0.0% | -9.2% | +41.1% | -21.6% | +13.7% |
| Zarflar | -9.5% | +13.3% | +19.3% | -11.1% | +3.0% |
| True Range | 0.0% | -3.6% | +15.8% | +7.8% | -7.0% |
| PPO | 0.0% | -7.5% | +31.8% | -20.1% | +14.4% |
| EMA | -22.6% | +9.9% | +18.4% | -20.0% | +37.4% |
| %B | +16.0% | -17.2% | -15.0% | +24.1% | +9.1% |
| Bollinger | +16.0% | -17.2% | -15.0% | +24.1% | +9.0% |
| PVI | -12.2% | -20.0% | +11.3% | -18.7% | +73.2% |
| VWMA | 0.0% | -6.4% | +11.8% | -14.4% | +22.4% |
| ORB | -44.1% | -54.0% | -11.8% | +96.4% | +144.8% |
| Stochastic | +15.5% | -32.5% | -41.1% | +99.1% | +18.8% |
| TTM Squeeze | -15.7% | -15.3% | +2.5% | +35.4% | +9.3% |
| Chandelier Exit | -9.0% | +11.9% | +24.9% | -20.8% | +5.9% |
| Donchian | -36.9% | -20.3% | -10.9% | +79.3% | +32.5% |
| Wyckoff Şeması | -0.4% | +1.6% | +22.2% | -16.0% | +2.4% |
| Fibo Uzantı | -3.2% | +3.8% | +13.2% | -7.7% | +1.3% |
| TSI | 0.0% | -10.7% | +19.2% | -14.6% | +16.4% |
| ATR | 0.0% | -4.5% | -5.9% | -14.8% | +38.1% |
| Vortex | -10.7% | +22.8% | +20.4% | -30.8% | +15.1% |
| Band Genişliği | 0.0% | 0.0% | +1.6% | -4.4% | +8.0% |
| Hacim Barları | +4.8% | +5.9% | -15.7% | -2.9% | +15.2% |
| Chaikin Osc. | 0.0% | -4.9% | -10.7% | -8.1% | +31.6% |
| CMO | -13.5% | +6.7% | +30.4% | -26.8% | +16.3% |
| KVO | 0.0% | -3.5% | +7.9% | +14.6% | -14.2% |
| Order Block | +1.6% | -1.9% | -1.3% | +0.2% | +3.2% |
| Elliott Dalga | -1.4% | -3.3% | -0.8% | +8.6% | -1.4% |
| Mass Index | -7.5% | +0.6% | +2.2% | +3.7% | +2.9% |
| Guppy MMA | -16.1% | +1.7% | +8.6% | -19.0% | +33.1% |
| TRIX | 0.0% | -8.0% | +38.8% | -30.7% | +12.4% |
| Omuz-Baş-Omuz | 0.0% | -0.2% | -6.3% | -7.0% | +13.3% |
| Sıkışma Formasyonları | 0.0% | -6.8% | -1.2% | -6.6% | +14.6% |
| Fiyat Kanalları | +8.6% | -22.4% | -23.0% | +44.4% | +4.9% |
| Volume Osc. | -9.8% | +16.8% | +94.8% | -24.4% | -36.6% |
| RVOL | -1.5% | +6.5% | +35.9% | -33.3% | +2.9% |
| Volatilite Oranı | -5.9% | +9.3% | +13.7% | -20.7% | +5.3% |
| Likidite & Stop Avı | 0.0% | -1.3% | +5.7% | -12.5% | +6.9% |
| Keltner | -3.6% | -2.3% | +33.8% | -17.0% | -7.1% |
| RSI | -0.4% | -2.2% | +9.3% | -10.6% | +1.0% |
| NATR | -19.0% | +6.6% | +29.0% | -35.5% | +33.5% |
| Tek Mum Formasyonları | 0.0% | +0.4% | +1.8% | -11.7% | +5.8% |
| Std Sapma | -1.6% | +2.9% | -4.9% | -7.5% | +6.2% |
| Anchored VWAP | 0.0% | -9.0% | -11.2% | -4.2% | +21.9% |
| FVG | 0.0% | +6.1% | -12.2% | -3.7% | +4.7% |
| Fibo Geri Çekilme | 0.0% | +5.3% | +22.5% | -25.2% | -3.0% |
| Coppock | -25.1% | +36.1% | +40.5% | -38.3% | +5.6% |
| A/D Çizgisi | 0.0% | -9.9% | -11.2% | -12.0% | +31.2% |
| Momentum | 0.0% | -10.5% | +8.8% | -21.7% | +21.0% |
| Parkinson | 0.0% | 0.0% | -10.1% | -17.7% | +23.4% |
| RVI | 0.0% | -10.3% | +16.7% | -36.2% | +36.3% |
| LinReg Kanalı | -21.9% | +10.7% | +95.1% | -57.2% | +25.2% |
| Kırılım & Tuzak | -8.7% | -1.1% | -14.4% | +5.4% | +9.9% |
| Fractals | 0.0% | -12.1% | +7.3% | -16.9% | +13.5% |
| PMO | 0.0% | -8.3% | +22.0% | -24.5% | +4.8% |
| Twiggs MF | 0.0% | -7.5% | -14.0% | -21.2% | +41.0% |
| Harmonik Formasyonlar | 0.0% | +4.9% | +5.5% | -17.6% | -3.5% |
| CMF | 0.0% | -8.3% | -5.4% | -25.0% | +26.9% |
| ROC | 0.0% | -16.1% | +13.1% | -17.5% | +2.6% |
| Pivot Noktaları | +14.3% | +1.4% | -28.9% | -7.2% | +1.2% |
| PVT | -19.9% | +9.6% | +26.3% | -31.2% | -3.1% |
| McGinley | -26.0% | +22.4% | +20.2% | -43.5% | +6.8% |

## 9. Tüm zaman dilimi sonuçları (tam tablo)

100 indikatör × 6 dilim; `null` (test dışı / işlemsiz) dilimler atlanmıştır. Sıralama: indikatör adı.

| İndikatör | Dilim | İşlem | Kazanma | İşlem başına | PF | Mak. düşüş | Portföy toplamı |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| %B | 5m | 4.206.604 | 61.6% | -0.08% | 0.80 | -93.6% | -89.30% |
| %B | 15m | 1.424.744 | 64.7% | -0.08% | 0.88 | -75.1% | -69.03% |
| %B | 1h | 351.875 | 66.1% | -0.05% | 0.96 | -51.4% | -18.76% |
| %B | 4h | 85.889 | 66.4% | -0.01% | 0.99 | -52.5% | -14.77% |
| %B | 1d | 13.496 | 66.7% | +0.53% | 1.09 | -43.1% | +10.46% |
| %B | 1w | 1.037 | 61.2% | +1.20% | 1.08 | -17.8% | +1.39% |
| A/D Çizgisi | 5m | 14.020.699 | 25.8% | -0.11% | 0.68 | -99.9% | -99.68% |
| A/D Çizgisi | 15m | 4.997.178 | 27.6% | -0.12% | 0.77 | -98.9% | -98.87% |
| A/D Çizgisi | 1h | 1.253.837 | 29.6% | -0.14% | 0.86 | -83.3% | -83.25% |
| A/D Çizgisi | 4h | 307.119 | 32.2% | -0.04% | 0.98 | -55.2% | -38.34% |
| A/D Çizgisi | 1d | 46.333 | 32.0% | -0.16% | 0.96 | -57.8% | -19.63% |
| A/D Çizgisi | 1w | 3.268 | 34.8% | +0.50% | 1.04 | -35.8% | -7.64% |
| ADX / DMI | 5m | 2.746.461 | 33.0% | -0.11% | 0.83 | -96.1% | -96.13% |
| ADX / DMI | 15m | 923.703 | 34.7% | -0.11% | 0.90 | -88.7% | -67.29% |
| ADX / DMI | 1h | 240.473 | 35.7% | -0.16% | 0.93 | -62.1% | +320.67% |
| ADX / DMI | 4h | 59.181 | 36.4% | +0.01% | 1.00 | -40.8% | +29.73% |
| ADX / DMI | 1d | 9.571 | 36.8% | -0.12% | 0.99 | -29.3% | -13.49% |
| ADX / DMI | 1w | 728 | 37.9% | -0.78% | 0.96 | -13.1% | -9.32% |
| Alligator | 5m | 6.239.561 | 36.7% | -0.11% | 0.78 | -99.3% | -99.26% |
| Alligator | 15m | 2.075.960 | 39.6% | -0.10% | 0.88 | -90.8% | -86.30% |
| Alligator | 1h | 511.862 | 41.7% | -0.01% | 0.99 | -56.8% | -13.77% |
| Alligator | 4h | 127.030 | 41.3% | -0.09% | 0.97 | -60.0% | -16.64% |
| Alligator | 1d | 19.854 | 43.2% | +1.15% | 1.15 | -54.6% | +26.90% |
| Alligator | 1w | 1.749 | 42.4% | -2.76% | 0.86 | -36.2% | -20.01% |
| Altın / Ölüm Kesişimi | 5m | 367.811 | 30.0% | -0.10% | 0.92 | -58.1% | -46.19% |
| Altın / Ölüm Kesişimi | 15m | 121.398 | 29.9% | +0.01% | 1.00 | -49.8% | -11.01% |
| Altın / Ölüm Kesişimi | 1h | 29.701 | 28.1% | -0.18% | 0.96 | -57.0% | -20.08% |
| Altın / Ölüm Kesişimi | 4h | 6.752 | 26.8% | +1.84% | 1.20 | -46.9% | +15.54% |
| Altın / Ölüm Kesişimi | 1d | 783 | 20.9% | -12.95% | 0.49 | -41.1% | -30.33% |
| Anchored VWAP | 5m | 1.006.139 | 8.8% | -0.12% | 0.76 | -83.0% | -76.25% |
| Anchored VWAP | 15m | 556.182 | 10.5% | -0.14% | 0.82 | -74.5% | -65.76% |
| Anchored VWAP | 1h | 252.367 | 13.1% | -0.17% | 0.87 | -61.6% | -47.18% |
| Anchored VWAP | 4h | 108.794 | 16.5% | -0.19% | 0.92 | -50.9% | -32.37% |
| Anchored VWAP | 1d | 32.539 | 21.9% | -0.28% | 0.94 | -44.3% | -13.48% |
| Anchored VWAP | 1w | 4.304 | 27.4% | -0.44% | 0.96 | -24.3% | -5.70% |
| Aroon | 5m | 3.995.156 | 32.1% | -0.12% | 0.81 | -95.9% | -95.89% |
| Aroon | 15m | 1.318.274 | 34.1% | -0.12% | 0.89 | -88.3% | -72.94% |
| Aroon | 1h | 327.864 | 35.2% | -0.12% | 0.94 | -71.5% | -24.90% |
| Aroon | 4h | 80.397 | 36.3% | -0.03% | 0.99 | -42.1% | +23.78% |
| Aroon | 1d | 12.657 | 38.6% | +1.13% | 1.11 | -49.0% | +25.41% |
| Aroon | 1w | 1.295 | 37.1% | -6.06% | 0.77 | -43.1% | -25.01% |
| ATR | 5m | 10.553.889 | 17.7% | -0.11% | 0.66 | -99.5% | -99.46% |
| ATR | 15m | 3.458.966 | 18.3% | -0.12% | 0.76 | -97.3% | -97.28% |
| ATR | 1h | 826.000 | 19.8% | -0.11% | 0.88 | -72.8% | -69.67% |
| ATR | 4h | 190.254 | 21.5% | -0.01% | 0.99 | -45.6% | -13.56% |
| ATR | 1d | 27.150 | 22.4% | +0.02% | 1.00 | -37.9% | -0.42% |
| ATR | 1w | 1.664 | 27.9% | +2.29% | 1.20 | -31.4% | +5.75% |
| Awesome Oscillator | 5m | 5.229.976 | 26.9% | -0.12% | 0.78 | -98.8% | -98.74% |
| Awesome Oscillator | 15m | 1.724.814 | 29.1% | -0.11% | 0.88 | -87.0% | -85.50% |
| Awesome Oscillator | 1h | 421.819 | 30.6% | -0.09% | 0.95 | -68.8% | -51.47% |
| Awesome Oscillator | 4h | 103.387 | 31.6% | 0.00% | 1.00 | -55.6% | -8.22% |
| Awesome Oscillator | 1d | 15.216 | 34.2% | +0.99% | 1.12 | -47.7% | +29.12% |
| Awesome Oscillator | 1w | 1.168 | 36.4% | -3.55% | 0.84 | -45.1% | -21.69% |
| Band Genişliği | 5m | 2.090.606 | 30.4% | -0.12% | 0.73 | -93.3% | -93.33% |
| Band Genişliği | 15m | 701.120 | 32.0% | -0.16% | 0.79 | -77.8% | -77.76% |
| Band Genişliği | 1h | 171.382 | 34.5% | -0.12% | 0.91 | -33.6% | -30.39% |
| Band Genişliği | 4h | 43.031 | 36.2% | +0.04% | 1.02 | -28.4% | +2.37% |
| Band Genişliği | 1d | 6.970 | 36.7% | -0.65% | 0.90 | -22.9% | -12.31% |
| Band Genişliği | 1w | 273 | 42.9% | +3.20% | 1.22 | -10.2% | +4.90% |
| Bollinger | 5m | 4.206.640 | 61.6% | -0.08% | 0.80 | -93.6% | -89.22% |
| Bollinger | 15m | 1.424.751 | 64.7% | -0.08% | 0.88 | -75.1% | -68.98% |
| Bollinger | 1h | 351.881 | 66.1% | -0.05% | 0.96 | -51.1% | -18.12% |
| Bollinger | 4h | 85.895 | 66.4% | -0.01% | 1.00 | -52.5% | -14.68% |
| Bollinger | 1d | 13.499 | 66.6% | +0.53% | 1.09 | -43.1% | +10.45% |
| Bollinger | 1w | 1.037 | 61.2% | +1.20% | 1.08 | -17.8% | +1.39% |
| CCI | 5m | 4.462.587 | 54.6% | -0.10% | 0.81 | -96.3% | -95.44% |
| CCI | 15m | 1.484.872 | 56.9% | -0.11% | 0.88 | -85.0% | -84.25% |
| CCI | 1h | 366.996 | 59.3% | -0.07% | 0.96 | -72.5% | +2.94% |
| CCI | 4h | 89.608 | 60.6% | +0.05% | 1.01 | -65.3% | +60.94% |
| CCI | 1d | 13.961 | 59.7% | +0.22% | 1.02 | -42.7% | +0.46% |
| CCI | 1w | 1.386 | 57.9% | +6.50% | 1.38 | -37.8% | +18.47% |
| Chaikin Osc. | 5m | 12.407.800 | 29.0% | -0.11% | 0.70 | -99.8% | -99.59% |
| Chaikin Osc. | 15m | 4.312.441 | 30.8% | -0.12% | 0.80 | -98.6% | -98.64% |
| Chaikin Osc. | 1h | 1.081.083 | 32.6% | -0.13% | 0.89 | -79.5% | -79.36% |
| Chaikin Osc. | 4h | 267.727 | 34.8% | 0.00% | 1.00 | -41.6% | +0.42% |
| Chaikin Osc. | 1d | 41.203 | 34.5% | -0.29% | 0.95 | -66.8% | -35.22% |
| Chaikin Osc. | 1w | 2.936 | 37.9% | +1.62% | 1.12 | -36.0% | +2.67% |
| Chaikin Vol. | 5m | 2.821.557 | 30.8% | -0.14% | 0.79 | -96.7% | -96.72% |
| Chaikin Vol. | 15m | 931.929 | 32.6% | -0.17% | 0.85 | -85.1% | -71.65% |
| Chaikin Vol. | 1h | 229.831 | 33.6% | -0.20% | 0.91 | -63.2% | +20.27% |
| Chaikin Vol. | 4h | 55.903 | 35.4% | -0.03% | 0.99 | -35.3% | -14.19% |
| Chaikin Vol. | 1d | 8.910 | 35.5% | +0.30% | 1.03 | -41.8% | -3.18% |
| Chaikin Vol. | 1w | 928 | 32.4% | -12.47% | 0.57 | -39.4% | -26.20% |
| Chandelier Exit | 5m | 8.337.904 | 21.1% | -0.11% | 0.58 | -99.2% | -99.21% |
| Chandelier Exit | 15m | 2.746.951 | 25.1% | -0.12% | 0.70 | -94.6% | -94.53% |
| Chandelier Exit | 1h | 659.537 | 29.0% | -0.10% | 0.85 | -63.8% | -63.46% |
| Chandelier Exit | 4h | 152.868 | 31.2% | -0.08% | 0.94 | -34.0% | -25.47% |
| Chandelier Exit | 1d | 22.054 | 33.4% | +0.17% | 1.05 | -27.5% | +6.76% |
| Chandelier Exit | 1w | 1.367 | 35.3% | +1.79% | 1.20 | -14.5% | +4.23% |
| Choppiness | 5m | 21.123 | 37.7% | +0.74% | 1.11 | -22.1% | +31.39% |
| Choppiness | 15m | 4.402 | 37.7% | -1.39% | 0.91 | -20.4% | -15.11% |
| Choppiness | 1h | 1.061 | 36.3% | +0.93% | 1.03 | -17.2% | -5.60% |
| Choppiness | 4h | 341 | 28.2% | -17.66% | 0.56 | -22.4% | -22.36% |
| Choppiness | 1d | 130 | 18.5% | -35.22% | 0.28 | -37.1% | -37.10% |
| Choppiness | 1w | 14 | 0.0% | -71.87% | 0.00 | -74.6% | -74.57% |
| CMF | 5m | 11.596.907 | 29.4% | -0.11% | 0.69 | -99.7% | -99.67% |
| CMF | 15m | 4.074.138 | 32.3% | -0.11% | 0.80 | -98.4% | -98.36% |
| CMF | 1h | 1.009.687 | 35.0% | -0.11% | 0.90 | -75.6% | -74.95% |
| CMF | 4h | 253.620 | 37.0% | -0.04% | 0.98 | -54.4% | -40.37% |
| CMF | 1d | 39.486 | 37.5% | -0.08% | 0.98 | -59.0% | -23.67% |
| CMF | 1w | 2.821 | 37.7% | -1.75% | 0.87 | -39.9% | -17.46% |
| CMO | 5m | 14.061.464 | 24.0% | -0.11% | 0.67 | -99.8% | -99.59% |
| CMO | 15m | 4.870.175 | 26.4% | -0.12% | 0.77 | -98.5% | -98.44% |
| CMO | 1h | 1.191.223 | 29.5% | -0.12% | 0.88 | -82.0% | -81.51% |
| CMO | 4h | 295.420 | 31.4% | -0.05% | 0.97 | -51.5% | -24.72% |
| CMO | 1d | 44.902 | 34.3% | +0.31% | 1.07 | -45.1% | +2.57% |
| CMO | 1w | 3.742 | 36.9% | +0.92% | 1.09 | -29.4% | +0.60% |
| Coppock | 5m | 2.935.279 | 28.8% | -0.11% | 0.78 | -95.7% | -95.69% |
| Coppock | 15m | 973.805 | 30.1% | -0.11% | 0.87 | -73.3% | -72.17% |
| Coppock | 1h | 238.874 | 31.9% | -0.05% | 0.97 | -52.4% | -28.84% |
| Coppock | 4h | 59.393 | 30.1% | -0.02% | 0.99 | -60.9% | -14.08% |
| Coppock | 1d | 9.143 | 27.7% | +0.54% | 1.06 | -54.0% | -6.69% |
| Coppock | 1w | 715 | 20.7% | -9.90% | 0.55 | -40.4% | -25.40% |
| Çoklu Zaman Dilimi | 5m | 8.267.560 | 18.5% | -0.11% | 0.64 | -99.2% | -99.17% |
| Çoklu Zaman Dilimi | 15m | 2.734.079 | 19.5% | -0.12% | 0.74 | -92.6% | -92.59% |
| Çoklu Zaman Dilimi | 1h | 637.976 | 21.2% | -0.13% | 0.86 | -64.8% | -64.19% |
| Çoklu Zaman Dilimi | 4h | 153.890 | 23.9% | -0.02% | 0.99 | -25.8% | +36.32% |
| Çoklu Zaman Dilimi | 1d | 22.870 | 27.1% | +0.01% | 1.00 | -31.0% | +0.09% |
| Destek & Direnç | 5m | 2.557.619 | 29.3% | -0.14% | 0.82 | -95.6% | -95.62% |
| Destek & Direnç | 15m | 880.361 | 31.0% | -0.16% | 0.88 | -84.4% | -80.13% |
| Destek & Direnç | 1h | 221.505 | 32.5% | -0.12% | 0.95 | -65.5% | +58.70% |
| Destek & Direnç | 4h | 56.223 | 33.9% | -0.07% | 0.99 | -42.4% | -30.22% |
| Destek & Direnç | 1d | 8.677 | 36.3% | +1.94% | 1.16 | -39.8% | +37.00% |
| Destek & Direnç | 1w | 993 | 36.2% | -8.44% | 0.73 | -44.0% | -18.27% |
| Donchian | 5m | 3.023.064 | 30.8% | -0.14% | 0.78 | -97.2% | -97.16% |
| Donchian | 15m | 990.348 | 32.7% | -0.16% | 0.85 | -86.2% | -77.47% |
| Donchian | 1h | 243.647 | 33.9% | -0.18% | 0.92 | -63.5% | +6.45% |
| Donchian | 4h | 59.447 | 35.5% | -0.03% | 0.99 | -35.2% | -14.06% |
| Donchian | 1d | 9.396 | 35.6% | +0.35% | 1.03 | -43.0% | +1.23% |
| Donchian | 1w | 1.007 | 34.8% | -9.74% | 0.64 | -37.7% | -23.95% |
| DPO | 5m | 27.352.587 | 39.5% | -0.10% | 0.64 | -100.0% | -99.70% |
| DPO | 15m | 9.166.054 | 44.5% | -0.09% | 0.77 | -99.1% | -98.49% |
| DPO | 1h | 2.212.202 | 48.6% | -0.07% | 0.91 | -88.7% | -87.86% |
| DPO | 4h | 531.908 | 48.8% | -0.21% | 0.87 | -80.5% | -60.20% |
| DPO | 1d | 85.697 | 53.5% | +0.50% | 1.14 | -44.2% | +75.25% |
| DPO | 1w | 7.993 | 48.7% | -1.41% | 0.86 | -53.1% | -26.42% |
| Elliott Dalga | 5m | 148.385 | 18.0% | -0.11% | 0.81 | -26.2% | -25.74% |
| Elliott Dalga | 15m | 49.518 | 19.3% | -0.09% | 0.91 | -9.8% | -7.70% |
| Elliott Dalga | 1h | 11.969 | 16.8% | +0.02% | 1.01 | -7.1% | +1.42% |
| Elliott Dalga | 4h | 2.693 | 15.2% | -0.71% | 0.81 | -6.3% | -3.65% |
| Elliott Dalga | 1d | 298 | 15.1% | -2.51% | 0.78 | -9.6% | -5.27% |
| Elliott Dalga | 1w | 12 | 16.7% | -11.30% | 0.36 | -14.0% | -14.02% |
| EMA | 5m | 4.257.843 | 24.5% | -0.12% | 0.79 | -98.3% | -98.33% |
| EMA | 15m | 1.385.745 | 26.2% | -0.12% | 0.88 | -84.0% | -66.73% |
| EMA | 1h | 339.292 | 27.4% | -0.09% | 0.95 | -58.8% | -45.61% |
| EMA | 4h | 81.480 | 28.8% | +0.07% | 1.02 | -48.9% | -4.69% |
| EMA | 1d | 11.841 | 30.8% | +0.78% | 1.08 | -42.4% | +10.68% |
| EMA | 1w | 869 | 31.4% | -6.02% | 0.77 | -53.5% | -30.53% |
| EOM | 5m | 16.427.357 | 24.4% | -0.11% | 0.66 | -99.9% | -99.67% |
| EOM | 15m | 5.621.948 | 26.5% | -0.11% | 0.77 | -98.7% | -98.69% |
| EOM | 1h | 1.374.264 | 29.0% | -0.12% | 0.87 | -84.7% | -58.55% |
| EOM | 4h | 328.804 | 30.8% | -0.08% | 0.95 | -65.8% | -40.07% |
| EOM | 1d | 43.441 | 32.4% | -0.01% | 1.00 | -46.6% | -13.02% |
| EOM | 1w | 2.442 | 37.7% | +4.70% | 1.44 | -18.0% | +20.49% |
| Fibo Geri Çekilme | 5m | 2.347.837 | 48.7% | -0.11% | 0.78 | -91.4% | -91.39% |
| Fibo Geri Çekilme | 15m | 806.272 | 48.9% | -0.13% | 0.85 | -72.5% | -72.53% |
| Fibo Geri Çekilme | 1h | 199.806 | 48.1% | -0.20% | 0.88 | -47.2% | -41.08% |
| Fibo Geri Çekilme | 4h | 51.941 | 48.6% | -0.07% | 0.98 | -25.0% | -11.43% |
| Fibo Geri Çekilme | 1d | 7.840 | 46.8% | -0.75% | 0.92 | -35.4% | -13.78% |
| Fibo Geri Çekilme | 1w | 587 | 40.5% | -2.38% | 0.89 | -28.8% | -6.36% |
| Fibo Uzantı | 5m | 841.539 | 52.2% | -0.12% | 0.81 | -74.7% | -74.67% |
| Fibo Uzantı | 15m | 281.567 | 52.3% | -0.14% | 0.87 | -48.9% | -48.93% |
| Fibo Uzantı | 1h | 69.890 | 52.3% | -0.15% | 0.93 | -23.7% | -18.51% |
| Fibo Uzantı | 4h | 17.465 | 52.2% | -0.26% | 0.93 | -21.5% | -8.93% |
| Fibo Uzantı | 1d | 2.518 | 55.0% | +1.18% | 1.14 | -13.8% | +6.29% |
| Fibo Uzantı | 1w | 161 | 50.3% | -4.75% | 0.80 | -19.1% | -7.02% |
| Fisher Transform | 5m | 2.590.348 | 57.1% | -0.10% | 0.86 | -90.2% | -88.00% |
| Fisher Transform | 15m | 840.628 | 58.7% | -0.11% | 0.91 | -73.5% | -70.35% |
| Fisher Transform | 1h | 210.384 | 59.8% | -0.18% | 0.93 | -78.8% | -51.50% |
| Fisher Transform | 4h | 53.314 | 61.5% | +0.45% | 1.10 | -62.9% | +47.81% |
| Fisher Transform | 1d | 7.767 | 58.5% | -0.06% | 0.99 | -37.2% | -1.58% |
| Fisher Transform | 1w | 767 | 50.1% | -0.41% | 0.98 | -46.9% | -12.35% |
| Fiyat Kanalları | 5m | 5.756.112 | 23.3% | -0.11% | 0.59 | -98.6% | -98.59% |
| Fiyat Kanalları | 15m | 1.919.182 | 26.2% | -0.13% | 0.71 | -90.9% | -90.94% |
| Fiyat Kanalları | 1h | 462.933 | 29.6% | -0.13% | 0.83 | -66.4% | -50.38% |
| Fiyat Kanalları | 4h | 109.792 | 32.1% | -0.10% | 0.93 | -43.8% | -1.66% |
| Fiyat Kanalları | 1d | 16.708 | 34.3% | -0.26% | 0.93 | -22.9% | -5.64% |
| Fiyat Kanalları | 1w | 856 | 27.3% | -2.21% | 0.77 | -16.2% | -10.28% |
| Force Index | 5m | 12.992.572 | 22.4% | -0.11% | 0.67 | -99.7% | -99.50% |
| Force Index | 15m | 4.498.164 | 23.1% | -0.13% | 0.77 | -97.1% | -97.08% |
| Force Index | 1h | 1.103.957 | 24.8% | -0.14% | 0.86 | -83.1% | -69.21% |
| Force Index | 4h | 267.062 | 26.2% | -0.08% | 0.96 | -56.9% | -22.02% |
| Force Index | 1d | 40.139 | 27.5% | +0.27% | 1.06 | -37.0% | +24.35% |
| Force Index | 1w | 3.859 | 28.8% | -1.89% | 0.84 | -34.4% | -21.28% |
| Fractals | 5m | 4.961.686 | 28.8% | -0.13% | 0.77 | -98.9% | -98.88% |
| Fractals | 15m | 1.706.423 | 30.2% | -0.15% | 0.84 | -89.1% | -83.85% |
| Fractals | 1h | 435.396 | 32.0% | -0.16% | 0.91 | -71.9% | -45.39% |
| Fractals | 4h | 107.368 | 33.2% | -0.06% | 0.98 | -44.1% | -13.90% |
| Fractals | 1d | 17.676 | 33.2% | -0.38% | 0.96 | -48.2% | -21.64% |
| Fractals | 1w | 1.758 | 39.6% | -1.64% | 0.91 | -32.1% | -11.00% |
| FVG | 5m | 22.925.755 | 35.4% | -0.11% | 0.58 | -100.0% | -99.71% |
| FVG | 15m | 7.485.861 | 37.6% | -0.11% | 0.72 | -99.2% | -99.23% |
| FVG | 1h | 1.818.521 | 37.9% | -0.11% | 0.85 | -89.6% | -88.71% |
| FVG | 4h | 463.229 | 38.7% | -0.11% | 0.92 | -63.1% | -62.83% |
| FVG | 1d | 71.092 | 37.8% | -0.29% | 0.92 | -51.7% | -40.36% |
| FVG | 1w | 7.150 | 41.1% | +0.45% | 1.05 | -33.5% | -6.11% |
| Guppy MMA | 5m | 2.221.286 | 26.0% | -0.13% | 0.84 | -93.4% | -93.35% |
| Guppy MMA | 15m | 720.166 | 27.8% | -0.11% | 0.92 | -75.3% | -42.83% |
| Guppy MMA | 1h | 176.639 | 29.2% | -0.01% | 1.00 | -53.8% | -16.72% |
| Guppy MMA | 4h | 42.918 | 30.5% | +0.27% | 1.05 | -47.1% | -9.91% |
| Guppy MMA | 1d | 6.235 | 34.9% | +1.20% | 1.09 | -43.4% | -0.05% |
| Guppy MMA | 1w | 774 | 40.4% | -5.38% | 0.83 | -35.5% | -5.66% |
| Hacim Barları | 5m | 7.667.954 | 36.8% | -0.11% | 0.68 | -99.1% | -99.06% |
| Hacim Barları | 15m | 2.365.214 | 39.6% | -0.12% | 0.79 | -94.8% | -94.78% |
| Hacim Barları | 1h | 555.852 | 41.6% | -0.11% | 0.90 | -62.9% | -62.82% |
| Hacim Barları | 4h | 129.917 | 45.0% | -0.02% | 0.99 | -36.6% | -12.24% |
| Hacim Barları | 1d | 19.958 | 42.2% | -0.11% | 0.98 | -24.2% | +4.66% |
| Hacim Barları | 1w | 2.001 | 40.0% | -1.28% | 0.90 | -19.8% | -10.29% |
| Hacim Profili | 5m | 1.560.449 | 27.6% | -0.13% | 0.84 | -84.2% | -77.61% |
| Hacim Profili | 15m | 498.893 | 29.3% | -0.10% | 0.93 | -63.7% | +7.44% |
| Hacim Profili | 1h | 119.935 | 31.7% | +0.10% | 1.04 | -36.2% | +29.26% |
| Hacim Profili | 4h | 28.283 | 34.5% | +0.55% | 1.10 | -25.2% | +28.44% |
| Hacim Profili | 1d | 3.851 | 38.7% | +2.03% | 1.16 | -26.7% | +4.91% |
| Hacim Profili | 1w | 246 | 49.2% | +1.77% | 1.07 | -33.8% | -5.87% |
| Hacim ROC | 5m | 41.311.176 | 35.0% | -0.10% | 0.56 | -100.0% | -99.73% |
| Hacim ROC | 15m | 12.834.036 | 41.0% | -0.10% | 0.72 | -99.6% | -99.41% |
| Hacim ROC | 1h | 2.945.064 | 45.9% | -0.08% | 0.88 | -92.0% | -92.05% |
| Hacim ROC | 4h | 722.203 | 47.4% | -0.07% | 0.95 | -81.5% | -72.43% |
| Hacim ROC | 1d | 99.616 | 47.8% | +0.14% | 1.04 | -60.4% | +60.11% |
| Hacim ROC | 1w | 9.421 | 45.6% | -0.92% | 0.90 | -40.2% | -12.12% |
| Harmonik Formasyonlar | 5m | 2.297.935 | 23.3% | -0.11% | 0.76 | -92.4% | -92.39% |
| Harmonik Formasyonlar | 15m | 766.272 | 23.0% | -0.13% | 0.83 | -75.4% | -75.31% |
| Harmonik Formasyonlar | 1h | 187.876 | 22.9% | -0.19% | 0.87 | -45.9% | -42.71% |
| Harmonik Formasyonlar | 4h | 49.145 | 23.6% | -0.14% | 0.95 | -21.1% | -14.54% |
| Harmonik Formasyonlar | 1d | 8.102 | 22.0% | -0.89% | 0.88 | -29.8% | -17.11% |
| Harmonik Formasyonlar | 1w | 659 | 21.4% | -4.20% | 0.78 | -30.9% | -12.01% |
| Hull MA | 5m | 3.835.553 | 31.3% | -0.11% | 0.82 | -94.8% | -93.91% |
| Hull MA | 15m | 1.292.082 | 32.5% | -0.12% | 0.88 | -83.4% | -83.42% |
| Hull MA | 1h | 319.716 | 34.0% | -0.11% | 0.95 | -86.3% | -21.56% |
| Hull MA | 4h | 75.480 | 35.5% | +0.13% | 1.03 | -44.2% | +24.57% |
| Hull MA | 1d | 11.654 | 38.7% | +1.99% | 1.21 | -37.1% | +32.25% |
| Hull MA | 1w | 1.226 | 37.8% | -7.37% | 0.68 | -37.4% | -20.93% |
| Ichimoku | 5m | 1.687.831 | 30.7% | -0.12% | 0.86 | -90.6% | -90.49% |
| Ichimoku | 15m | 551.276 | 32.4% | -0.13% | 0.92 | -66.4% | -63.73% |
| Ichimoku | 1h | 136.754 | 33.4% | -0.12% | 0.96 | -41.2% | +56.33% |
| Ichimoku | 4h | 33.916 | 34.6% | -0.01% | 1.00 | -50.4% | -15.67% |
| Ichimoku | 1d | 4.614 | 37.0% | +2.13% | 1.16 | -32.6% | +18.14% |
| Ichimoku | 1w | 283 | 30.4% | -20.80% | 0.49 | -43.6% | -25.68% |
| İkili Dip / Tepe | 5m | 4.266.131 | 31.2% | -0.11% | 0.75 | -97.7% | -97.68% |
| İkili Dip / Tepe | 15m | 1.385.925 | 32.8% | -0.13% | 0.82 | -87.4% | -87.39% |
| İkili Dip / Tepe | 1h | 296.674 | 34.9% | -0.08% | 0.94 | -48.8% | -30.13% |
| İkili Dip / Tepe | 4h | 54.722 | 37.0% | +0.19% | 1.08 | -20.1% | +18.06% |
| İkili Dip / Tepe | 1d | 3.499 | 39.3% | +0.99% | 1.16 | -6.6% | +6.75% |
| İkili Dip / Tepe | 1w | 43 | 37.2% | +3.13% | 1.19 | -11.3% | +0.68% |
| Keltner | 5m | 3.876.006 | 27.3% | -0.13% | 0.75 | -98.3% | -98.26% |
| Keltner | 15m | 1.201.052 | 29.6% | -0.14% | 0.83 | -83.4% | -62.85% |
| Keltner | 1h | 285.626 | 31.5% | -0.15% | 0.91 | -60.4% | -44.58% |
| Keltner | 4h | 68.708 | 33.6% | +0.06% | 1.02 | -35.2% | -2.77% |
| Keltner | 1d | 10.347 | 33.4% | +0.05% | 1.01 | -37.6% | -12.42% |
| Keltner | 1w | 758 | 26.4% | -9.66% | 0.57 | -35.6% | -26.24% |
| Kırılım & Tuzak | 5m | 3.324.362 | 30.8% | -0.12% | 0.76 | -96.7% | -96.65% |
| Kırılım & Tuzak | 15m | 1.087.995 | 32.7% | -0.13% | 0.84 | -80.8% | -80.09% |
| Kırılım & Tuzak | 1h | 264.303 | 34.6% | -0.14% | 0.92 | -59.4% | -39.46% |
| Kırılım & Tuzak | 4h | 65.388 | 36.3% | -0.06% | 0.98 | -39.3% | -15.49% |
| Kırılım & Tuzak | 1d | 10.167 | 36.4% | -0.82% | 0.90 | -33.0% | -10.55% |
| Kırılım & Tuzak | 1w | 945 | 37.5% | -4.65% | 0.77 | -27.2% | -12.10% |
| KST | 5m | 6.466.574 | 33.7% | -0.12% | 0.78 | -99.2% | -99.21% |
| KST | 15m | 2.125.512 | 35.9% | -0.11% | 0.87 | -92.3% | -92.14% |
| KST | 1h | 527.505 | 38.2% | -0.11% | 0.93 | -76.7% | -64.64% |
| KST | 4h | 130.658 | 38.6% | -0.04% | 0.99 | -61.1% | -46.13% |
| KST | 1d | 21.019 | 39.3% | +0.05% | 1.01 | -48.2% | -8.15% |
| KST | 1w | 1.871 | 46.2% | +5.00% | 1.33 | -24.9% | +14.27% |
| KVO | 5m | 12.831.230 | 30.8% | -0.11% | 0.72 | -99.6% | -99.49% |
| KVO | 15m | 4.303.931 | 32.7% | -0.12% | 0.81 | -98.3% | -98.29% |
| KVO | 1h | 1.063.931 | 35.3% | -0.11% | 0.91 | -82.3% | -79.20% |
| KVO | 4h | 250.379 | 37.3% | -0.05% | 0.98 | -65.7% | -33.88% |
| KVO | 1d | 34.593 | 38.9% | +0.01% | 1.00 | -52.1% | -7.51% |
| KVO | 1w | 2.374 | 43.0% | +1.49% | 1.10 | -16.1% | +2.32% |
| Likidite & Stop Avı | 5m | 6.984.524 | 34.0% | -0.09% | 0.77 | -98.4% | -98.36% |
| Likidite & Stop Avı | 15m | 2.521.033 | 35.6% | -0.10% | 0.84 | -93.5% | -93.35% |
| Likidite & Stop Avı | 1h | 658.356 | 36.5% | -0.13% | 0.90 | -72.8% | -72.52% |
| Likidite & Stop Avı | 4h | 162.570 | 37.6% | -0.15% | 0.94 | -51.9% | -38.29% |
| Likidite & Stop Avı | 1d | 24.805 | 37.9% | -0.25% | 0.96 | -36.6% | -23.09% |
| Likidite & Stop Avı | 1w | 1.996 | 37.7% | +0.34% | 1.02 | -23.8% | -2.36% |
| LinReg Kanalı | 5m | 14.250.712 | 21.7% | -0.11% | 0.68 | -99.8% | -99.72% |
| LinReg Kanalı | 15m | 4.683.884 | 23.0% | -0.12% | 0.78 | -98.3% | -98.33% |
| LinReg Kanalı | 1h | 1.123.864 | 25.1% | -0.14% | 0.87 | -86.8% | -85.25% |
| LinReg Kanalı | 4h | 271.256 | 26.4% | -0.11% | 0.95 | -82.6% | -44.16% |
| LinReg Kanalı | 1d | 40.370 | 28.3% | +0.05% | 1.01 | -60.9% | -9.68% |
| LinReg Kanalı | 1w | 2.618 | 34.8% | +0.13% | 1.01 | -44.8% | -14.36% |
| MA Şeridi | 5m | 980.834 | 28.4% | -0.11% | 0.91 | -78.9% | -56.67% |
| MA Şeridi | 15m | 323.110 | 29.2% | -0.06% | 0.97 | -56.7% | -35.91% |
| MA Şeridi | 1h | 79.203 | 30.1% | +0.13% | 1.03 | -39.8% | +14.82% |
| MA Şeridi | 4h | 18.218 | 32.5% | +1.29% | 1.16 | -45.6% | +28.10% |
| MA Şeridi | 1d | 2.569 | 40.8% | +2.43% | 1.14 | -31.7% | +3.76% |
| MA Şeridi | 1w | 372 | 58.1% | +17.75% | 1.88 | -22.3% | +13.04% |
| MACD | 5m | 9.367.823 | 28.9% | -0.11% | 0.74 | -99.4% | -99.38% |
| MACD | 15m | 3.086.157 | 30.3% | -0.13% | 0.82 | -96.8% | -96.75% |
| MACD | 1h | 750.935 | 33.0% | -0.12% | 0.92 | -77.7% | -69.81% |
| MACD | 4h | 182.408 | 34.2% | +0.02% | 1.01 | -66.6% | -7.83% |
| MACD | 1d | 27.813 | 34.8% | -0.30% | 0.96 | -64.6% | -32.98% |
| MACD | 1w | 2.056 | 44.3% | +4.47% | 1.30 | -27.6% | +14.33% |
| Market Profile | 5m | 1.318.456 | 30.5% | -0.11% | 0.88 | -85.4% | -85.44% |
| Market Profile | 15m | 425.878 | 32.0% | -0.11% | 0.93 | -55.8% | -52.30% |
| Market Profile | 1h | 104.106 | 32.8% | -0.10% | 0.97 | -54.1% | -32.96% |
| Market Profile | 4h | 24.581 | 34.2% | +0.30% | 1.05 | -30.3% | +15.82% |
| Market Profile | 1d | 3.677 | 35.3% | -0.32% | 0.98 | -32.8% | +6.65% |
| Market Profile | 1w | 308 | 34.4% | -1.50% | 0.95 | -12.3% | +2.07% |
| Mass Index | 5m | 701.599 | 27.2% | -0.12% | 0.77 | -72.3% | -72.23% |
| Mass Index | 15m | 261.698 | 29.6% | -0.07% | 0.91 | -37.7% | -25.69% |
| Mass Index | 1h | 59.139 | 29.4% | -0.24% | 0.85 | -31.5% | -21.88% |
| Mass Index | 4h | 16.633 | 30.6% | -0.40% | 0.88 | -30.6% | -9.96% |
| Mass Index | 1d | 3.187 | 32.6% | +0.52% | 1.08 | -11.9% | +1.32% |
| Mass Index | 1w | 549 | 39.7% | -0.01% | 1.00 | -12.7% | -0.14% |
| McGinley | 5m | 15.637.289 | 19.3% | -0.11% | 0.63 | -99.9% | -98.58% |
| McGinley | 15m | 5.591.050 | 20.5% | -0.12% | 0.73 | -97.2% | -85.91% |
| McGinley | 1h | 1.466.270 | 22.4% | -0.13% | 0.85 | -84.7% | -83.92% |
| McGinley | 4h | 352.927 | 23.9% | -0.13% | 0.92 | -56.0% | -50.69% |
| McGinley | 1d | 54.875 | 24.6% | -0.49% | 0.87 | -63.3% | -34.36% |
| McGinley | 1w | 5.173 | 23.6% | -3.53% | 0.65 | -47.7% | -36.11% |
| MFI | 5m | 1.357.295 | 58.5% | -0.10% | 0.90 | -76.9% | -35.96% |
| MFI | 15m | 409.827 | 59.6% | -0.11% | 0.94 | -63.1% | -46.21% |
| MFI | 1h | 100.055 | 60.3% | -0.10% | 0.97 | -67.5% | -4.71% |
| MFI | 4h | 25.673 | 60.3% | +0.74% | 1.10 | -50.3% | +41.92% |
| MFI | 1d | 4.379 | 60.6% | +6.25% | 1.51 | -19.0% | +68.67% |
| MFI | 1w | 753 | 59.9% | +16.92% | 1.95 | -8.6% | +53.22% |
| Momentum | 5m | 16.554.972 | 24.4% | -0.11% | 0.66 | -99.9% | -99.64% |
| Momentum | 15m | 5.741.915 | 26.9% | -0.12% | 0.76 | -98.9% | -98.93% |
| Momentum | 1h | 1.423.578 | 29.8% | -0.12% | 0.87 | -85.0% | -78.05% |
| Momentum | 4h | 351.118 | 32.6% | -0.02% | 0.99 | -45.1% | -34.95% |
| Momentum | 1d | 55.629 | 32.9% | -0.17% | 0.96 | -43.9% | -19.65% |
| Momentum | 1w | 4.727 | 36.6% | +0.99% | 1.09 | -43.3% | -7.86% |
| NATR | 5m | 10.553.889 | 15.5% | -0.11% | 0.66 | -99.6% | -99.52% |
| NATR | 15m | 3.458.966 | 16.4% | -0.12% | 0.76 | -96.3% | -96.19% |
| NATR | 1h | 826.000 | 17.9% | -0.12% | 0.88 | -71.6% | -66.48% |
| NATR | 4h | 190.254 | 19.5% | -0.02% | 0.99 | -40.9% | -10.68% |
| NATR | 1d | 27.150 | 20.7% | +0.22% | 1.04 | -44.7% | -3.91% |
| NATR | 1w | 1.664 | 25.3% | -0.07% | 0.99 | -42.8% | -8.84% |
| NVI | 5m | 3.523.723 | 31.5% | -0.10% | 0.81 | -97.5% | -97.45% |
| NVI | 15m | 1.126.933 | 33.7% | -0.09% | 0.90 | -80.0% | -78.22% |
| NVI | 1h | 263.461 | 36.0% | -0.04% | 0.98 | -68.4% | -3.64% |
| NVI | 4h | 56.038 | 37.4% | +0.39% | 1.11 | -24.3% | +113.11% |
| NVI | 1d | 5.178 | 38.4% | +0.83% | 1.11 | -22.5% | +10.66% |
| NVI | 1w | 154 | 46.8% | +10.16% | 1.80 | -19.8% | +21.36% |
| OBV | 5m | 14.196.509 | 21.9% | -0.11% | 0.66 | -99.8% | -99.58% |
| OBV | 15m | 5.109.558 | 22.8% | -0.12% | 0.76 | -98.6% | -98.56% |
| OBV | 1h | 1.316.948 | 24.1% | -0.11% | 0.87 | -82.9% | -75.88% |
| OBV | 4h | 326.910 | 25.4% | -0.07% | 0.96 | -48.3% | +51.91% |
| OBV | 1d | 49.908 | 25.2% | -0.35% | 0.92 | -48.4% | -29.95% |
| OBV | 1w | 4.533 | 26.0% | -2.48% | 0.78 | -37.1% | -28.69% |
| Omuz-Baş-Omuz | 5m | 2.021.088 | 31.4% | -0.11% | 0.76 | -92.1% | -92.14% |
| Omuz-Baş-Omuz | 15m | 694.727 | 33.2% | -0.12% | 0.85 | -68.2% | -68.19% |
| Omuz-Baş-Omuz | 1h | 178.185 | 35.1% | -0.08% | 0.95 | -41.0% | -20.95% |
| Omuz-Baş-Omuz | 4h | 43.998 | 37.0% | +0.01% | 1.00 | -19.7% | -3.16% |
| Omuz-Baş-Omuz | 1d | 5.894 | 37.4% | -0.41% | 0.94 | -13.5% | -5.51% |
| Omuz-Baş-Omuz | 1w | 253 | 45.1% | +0.42% | 1.02 | -17.6% | -1.51% |
| ORB | 5m | 1.139.902 | 28.2% | -0.13% | 0.90 | -85.7% | +9.03% |
| ORB | 15m | 990.866 | 31.3% | -0.13% | 0.90 | -86.5% | -21.92% |
| ORB | 1h | 674.569 | 39.9% | -0.14% | 0.91 | -79.0% | -56.20% |
| Order Block | 5m | 590.497 | 48.3% | -0.09% | 0.77 | -59.5% | -59.48% |
| Order Block | 15m | 175.575 | 53.5% | -0.12% | 0.85 | -29.3% | -29.30% |
| Order Block | 1h | 43.902 | 55.8% | -0.13% | 0.92 | -12.8% | -10.19% |
| Order Block | 4h | 11.081 | 56.0% | -0.17% | 0.95 | -11.3% | -3.10% |
| Order Block | 1d | 1.345 | 50.1% | +0.50% | 1.06 | -5.1% | +1.73% |
| Order Block | 1w | 98 | 39.8% | -1.78% | 0.89 | -15.2% | -2.92% |
| Parabolic SAR | 5m | 9.994.408 | 32.6% | -0.11% | 0.75 | -99.4% | -99.29% |
| Parabolic SAR | 15m | 3.360.281 | 34.5% | -0.12% | 0.84 | -97.1% | -97.09% |
| Parabolic SAR | 1h | 832.050 | 36.8% | -0.10% | 0.93 | -81.0% | -57.93% |
| Parabolic SAR | 4h | 201.575 | 38.9% | +0.05% | 1.02 | -55.0% | +19.51% |
| Parabolic SAR | 1d | 30.088 | 40.5% | +0.15% | 1.02 | -34.7% | +2.34% |
| Parabolic SAR | 1w | 2.359 | 44.6% | +3.26% | 1.21 | -30.1% | +5.27% |
| Parkinson | 5m | 2.157.720 | 31.9% | -0.12% | 0.81 | -93.1% | -93.07% |
| Parkinson | 15m | 715.480 | 33.7% | -0.13% | 0.87 | -72.8% | -69.64% |
| Parkinson | 1h | 174.921 | 34.8% | -0.17% | 0.92 | -61.1% | -29.65% |
| Parkinson | 4h | 41.695 | 37.0% | -0.15% | 0.96 | -33.3% | -15.61% |
| Parkinson | 1d | 5.990 | 36.0% | -1.59% | 0.84 | -41.0% | -19.16% |
| Parkinson | 1w | 333 | 43.8% | -0.99% | 0.96 | -27.5% | -8.73% |
| Pivot Noktaları | 5m | 292.981 | 66.4% | -0.06% | 0.96 | -54.3% | -25.71% |
| Pivot Noktaları | 15m | 277.083 | 66.6% | -0.06% | 0.96 | -55.4% | -24.34% |
| Pivot Noktaları | 1h | 245.148 | 66.2% | -0.05% | 0.97 | -54.1% | -22.68% |
| Pivot Noktaları | 4h | 191.934 | 64.3% | -0.05% | 0.97 | -49.7% | -23.45% |
| PMO | 5m | 6.978.984 | 28.8% | -0.12% | 0.77 | -99.2% | -99.18% |
| PMO | 15m | 2.294.266 | 30.3% | -0.13% | 0.85 | -92.3% | -88.07% |
| PMO | 1h | 558.414 | 32.7% | -0.11% | 0.93 | -72.9% | -64.76% |
| PMO | 4h | 137.600 | 33.5% | 0.00% | 1.00 | -66.3% | -28.18% |
| PMO | 1d | 21.768 | 33.8% | +0.24% | 1.03 | -55.2% | -21.00% |
| PMO | 1w | 2.076 | 38.8% | +0.25% | 1.01 | -33.3% | -11.46% |
| PPO | 5m | 9.368.450 | 28.9% | -0.11% | 0.74 | -99.4% | -99.38% |
| PPO | 15m | 3.086.331 | 30.3% | -0.13% | 0.82 | -96.0% | -95.97% |
| PPO | 1h | 751.514 | 33.0% | -0.12% | 0.92 | -76.8% | -68.94% |
| PPO | 4h | 183.224 | 34.1% | -0.01% | 1.00 | -68.2% | -12.06% |
| PPO | 1d | 28.815 | 34.2% | -0.28% | 0.96 | -64.3% | -28.24% |
| PPO | 1w | 2.456 | 41.2% | +4.50% | 1.31 | -30.0% | +11.53% |
| PVI | 5m | 2.743.002 | 20.7% | -0.12% | 0.79 | -96.1% | -95.92% |
| PVI | 15m | 889.119 | 22.0% | -0.14% | 0.86 | -79.7% | -76.24% |
| PVI | 1h | 206.419 | 22.8% | -0.10% | 0.95 | -50.3% | -12.41% |
| PVI | 4h | 48.818 | 24.2% | -0.12% | 0.97 | -36.8% | -15.67% |
| PVI | 1d | 8.343 | 26.8% | -0.32% | 0.97 | -40.1% | +10.00% |
| PVI | 1w | 1.166 | 25.7% | -7.97% | 0.61 | -42.9% | -29.19% |
| PVT | 5m | 9.438.264 | 21.5% | -0.12% | 0.70 | -99.3% | -99.23% |
| PVT | 15m | 3.236.291 | 22.2% | -0.13% | 0.79 | -96.0% | -95.98% |
| PVT | 1h | 797.058 | 23.6% | -0.15% | 0.87 | -80.4% | -57.21% |
| PVT | 4h | 190.214 | 25.0% | -0.07% | 0.97 | -48.3% | -27.97% |
| PVT | 1d | 28.172 | 25.7% | -0.05% | 0.99 | -52.0% | -26.13% |
| PVT | 1w | 2.737 | 25.9% | -4.80% | 0.66 | -35.1% | -31.46% |
| ROC | 5m | 17.367.689 | 24.6% | -0.11% | 0.66 | -99.9% | -99.67% |
| ROC | 15m | 6.038.936 | 27.0% | -0.12% | 0.76 | -99.1% | -99.09% |
| ROC | 1h | 1.502.348 | 30.0% | -0.12% | 0.87 | -87.8% | -83.75% |
| ROC | 4h | 367.955 | 32.4% | -0.02% | 0.99 | -54.0% | -32.91% |
| ROC | 1d | 58.946 | 33.3% | -0.12% | 0.97 | -59.3% | -24.15% |
| ROC | 1w | 5.253 | 34.4% | -0.19% | 0.98 | -39.7% | -19.69% |
| RSI | 5m | 386.553 | 60.9% | -0.10% | 0.93 | -71.0% | -39.18% |
| RSI | 15m | 129.074 | 60.9% | -0.11% | 0.95 | -62.7% | -26.57% |
| RSI | 1h | 33.924 | 57.8% | -0.25% | 0.94 | -48.4% | -14.43% |
| RSI | 4h | 8.767 | 53.6% | -0.79% | 0.91 | -42.2% | -3.84% |
| RSI | 1d | 1.589 | 44.1% | -3.22% | 0.83 | -23.1% | -11.60% |
| RSI | 1w | 228 | 23.2% | -14.96% | 0.50 | -24.1% | -15.60% |
| RVI | 5m | 18.871.557 | 20.9% | -0.11% | 0.64 | -100.0% | -99.79% |
| RVI | 15m | 6.679.770 | 22.3% | -0.12% | 0.74 | -99.3% | -99.26% |
| RVI | 1h | 1.683.998 | 23.9% | -0.10% | 0.87 | -84.6% | -84.52% |
| RVI | 4h | 409.671 | 25.0% | -0.06% | 0.96 | -54.1% | +24.62% |
| RVI | 1d | 61.835 | 25.3% | -0.16% | 0.96 | -41.9% | -18.10% |
| RVI | 1w | 4.048 | 27.5% | +1.33% | 1.13 | -29.4% | +3.34% |
| RVI | 5m | 36.005.553 | 29.4% | -0.10% | 0.59 | -100.0% | -99.79% |
| RVI | 15m | 12.091.848 | 33.3% | -0.11% | 0.72 | -99.7% | -99.64% |
| RVI | 1h | 3.001.673 | 36.5% | -0.12% | 0.83 | -95.5% | -95.52% |
| RVI | 4h | 741.708 | 38.8% | -0.13% | 0.91 | -85.6% | -68.44% |
| RVI | 1d | 116.366 | 40.5% | -0.09% | 0.97 | -51.7% | -32.09% |
| RVI | 1w | 11.353 | 42.2% | -0.08% | 0.99 | -54.1% | -8.94% |
| RVOL | 5m | 8.359.586 | 38.4% | -0.11% | 0.71 | -99.2% | -99.24% |
| RVOL | 15m | 2.602.909 | 40.9% | -0.12% | 0.82 | -96.4% | -96.38% |
| RVOL | 1h | 614.272 | 43.3% | -0.14% | 0.90 | -68.5% | -57.32% |
| RVOL | 4h | 149.297 | 45.3% | -0.03% | 0.99 | -43.9% | -24.63% |
| RVOL | 1d | 20.680 | 44.3% | -0.22% | 0.97 | -36.9% | -2.23% |
| RVOL | 1w | 2.100 | 41.4% | -1.76% | 0.89 | -20.2% | -8.27% |
| Sıkışma Formasyonları | 5m | 2.634.360 | 30.9% | -0.12% | 0.75 | -95.2% | -95.22% |
| Sıkışma Formasyonları | 15m | 878.513 | 32.5% | -0.14% | 0.83 | -80.6% | -80.63% |
| Sıkışma Formasyonları | 1h | 219.742 | 34.7% | -0.13% | 0.92 | -54.2% | -35.09% |
| Sıkışma Formasyonları | 4h | 54.583 | 35.7% | -0.11% | 0.96 | -41.0% | -10.85% |
| Sıkışma Formasyonları | 1d | 8.999 | 35.8% | -1.26% | 0.83 | -26.1% | -16.16% |
| Sıkışma Formasyonları | 1w | 857 | 41.3% | +1.50% | 1.08 | -19.9% | -1.58% |
| SMA | 5m | 4.633.955 | 29.9% | -0.12% | 0.80 | -98.3% | -98.32% |
| SMA | 15m | 1.526.902 | 32.1% | -0.11% | 0.89 | -87.1% | -74.95% |
| SMA | 1h | 375.386 | 33.7% | -0.05% | 0.97 | -53.0% | -26.03% |
| SMA | 4h | 92.580 | 34.9% | +0.07% | 1.02 | -54.3% | +11.23% |
| SMA | 1d | 13.643 | 36.2% | +1.07% | 1.12 | -57.4% | +32.48% |
| SMA | 1w | 1.208 | 38.7% | -4.24% | 0.82 | -45.7% | -24.44% |
| SMI | 5m | 4.304.087 | 46.0% | -0.10% | 0.82 | -96.8% | -96.78% |
| SMI | 15m | 1.384.481 | 49.6% | -0.10% | 0.89 | -86.2% | -84.69% |
| SMI | 1h | 333.400 | 52.3% | -0.15% | 0.92 | -74.4% | -48.71% |
| SMI | 4h | 83.864 | 54.1% | +0.18% | 1.05 | -59.3% | +82.56% |
| SMI | 1d | 11.805 | 52.1% | +0.19% | 1.02 | -48.3% | +3.49% |
| SMI | 1w | 1.031 | 55.1% | +6.90% | 1.32 | -41.3% | +10.29% |
| Std Sapma | 5m | 3.890.867 | 22.0% | -0.10% | 0.70 | -96.8% | -96.82% |
| Std Sapma | 15m | 1.273.857 | 22.7% | -0.11% | 0.80 | -84.5% | -84.48% |
| Std Sapma | 1h | 291.219 | 24.2% | -0.13% | 0.88 | -47.2% | -42.16% |
| Std Sapma | 4h | 68.182 | 25.3% | -0.09% | 0.96 | -19.9% | -7.27% |
| Std Sapma | 1d | 10.722 | 26.3% | -0.24% | 0.96 | -18.4% | -5.39% |
| Std Sapma | 1w | 557 | 30.9% | -3.39% | 0.74 | -16.0% | -8.23% |
| Stochastic | 5m | 3.416.449 | 59.5% | -0.08% | 0.87 | -92.8% | -82.65% |
| Stochastic | 15m | 1.077.639 | 60.8% | -0.10% | 0.92 | -72.1% | -68.58% |
| Stochastic | 1h | 258.568 | 60.7% | -0.21% | 0.91 | -81.1% | -43.88% |
| Stochastic | 4h | 65.471 | 62.6% | +0.11% | 1.02 | -73.3% | +8.63% |
| Stochastic | 1d | 8.746 | 60.1% | +0.05% | 1.00 | -40.9% | -0.44% |
| Stochastic | 1w | 849 | 48.4% | -1.79% | 0.94 | -47.8% | -0.49% |
| StochRSI | 5m | 514.434 | 48.6% | -0.04% | 0.97 | -74.6% | -34.80% |
| StochRSI | 15m | 154.856 | 50.5% | +0.06% | 1.03 | -67.5% | -0.24% |
| StochRSI | 1h | 34.258 | 52.0% | +0.92% | 1.24 | -54.3% | +29.57% |
| StochRSI | 4h | 11.559 | 56.6% | +3.47% | 1.56 | -48.8% | +65.34% |
| StochRSI | 1d | 2.001 | 67.7% | +17.94% | 3.12 | -8.5% | +93.33% |
| StochRSI | 1w | 611 | 70.9% | +28.09% | 3.65 | -4.4% | +45.19% |
| Supertrend | 5m | 2.964.813 | 31.6% | -0.12% | 0.83 | -96.0% | -95.99% |
| Supertrend | 15m | 898.813 | 33.4% | -0.13% | 0.90 | -80.5% | -67.74% |
| Supertrend | 1h | 216.997 | 34.5% | -0.16% | 0.94 | -60.5% | -45.03% |
| Supertrend | 4h | 52.449 | 36.2% | +0.13% | 1.02 | -36.3% | +67.72% |
| Supertrend | 1d | 8.035 | 38.7% | +2.56% | 1.21 | -48.7% | +27.81% |
| Supertrend | 1w | 783 | 39.2% | -8.71% | 0.71 | -42.2% | -21.39% |
| Tarihsel Vol. | 5m | 4.401.837 | 18.8% | -0.11% | 0.74 | -97.2% | -97.17% |
| Tarihsel Vol. | 15m | 1.442.934 | 19.4% | -0.12% | 0.84 | -88.0% | -88.00% |
| Tarihsel Vol. | 1h | 352.734 | 21.0% | -0.06% | 0.96 | -49.4% | -44.88% |
| Tarihsel Vol. | 4h | 80.103 | 21.7% | -0.01% | 1.00 | -44.3% | +26.29% |
| Tarihsel Vol. | 1d | 10.792 | 24.4% | +1.70% | 1.26 | -35.7% | +19.10% |
| Tarihsel Vol. | 1w | 632 | 28.3% | +3.20% | 1.21 | -17.3% | +10.62% |
| Tek Mum Formasyonları | 5m | 3.917.732 | 43.2% | -0.09% | 0.70 | -95.8% | -95.81% |
| Tek Mum Formasyonları | 15m | 1.291.996 | 47.2% | -0.09% | 0.83 | -79.6% | -79.17% |
| Tek Mum Formasyonları | 1h | 335.261 | 49.5% | -0.10% | 0.90 | -47.7% | -46.75% |
| Tek Mum Formasyonları | 4h | 83.541 | 51.5% | -0.04% | 0.98 | -29.3% | -7.81% |
| Tek Mum Formasyonları | 1d | 12.726 | 50.6% | -0.19% | 0.96 | -19.8% | -7.54% |
| Tek Mum Formasyonları | 1w | 1.043 | 42.6% | -2.18% | 0.82 | -15.7% | -4.43% |
| Trend Çizgileri | 5m | 6.226.880 | 31.9% | -0.11% | 0.74 | -98.7% | -98.71% |
| Trend Çizgileri | 15m | 2.193.536 | 33.5% | -0.13% | 0.81 | -94.5% | -94.47% |
| Trend Çizgileri | 1h | 573.307 | 35.9% | -0.12% | 0.91 | -66.4% | -62.26% |
| Trend Çizgileri | 4h | 145.974 | 37.7% | -0.01% | 0.99 | -42.4% | -12.43% |
| Trend Çizgileri | 1d | 24.180 | 39.5% | -0.01% | 1.00 | -34.9% | -3.01% |
| Trend Çizgileri | 1w | 2.257 | 46.3% | +5.13% | 1.38 | -17.4% | +31.14% |
| TRIX | 5m | 6.152.402 | 33.9% | -0.12% | 0.79 | -99.1% | -99.09% |
| TRIX | 15m | 2.024.175 | 36.0% | -0.12% | 0.87 | -91.1% | -90.64% |
| TRIX | 1h | 502.454 | 38.2% | -0.11% | 0.94 | -76.2% | -64.49% |
| TRIX | 4h | 123.514 | 38.7% | -0.01% | 1.00 | -69.9% | -43.12% |
| TRIX | 1d | 19.677 | 38.4% | -0.23% | 0.97 | -55.0% | -25.02% |
| TRIX | 1w | 1.707 | 45.4% | +3.08% | 1.19 | -33.5% | -0.57% |
| True Range | 5m | 8.206.244 | 38.0% | -0.11% | 0.69 | -99.2% | -99.20% |
| True Range | 15m | 2.580.078 | 41.0% | -0.12% | 0.80 | -95.7% | -95.68% |
| True Range | 1h | 675.950 | 43.3% | -0.14% | 0.87 | -74.0% | -72.11% |
| True Range | 4h | 174.416 | 46.8% | -0.05% | 0.98 | -50.9% | -17.53% |
| True Range | 1d | 24.298 | 47.2% | +0.29% | 1.06 | -23.3% | +1.55% |
| True Range | 1w | 1.770 | 48.3% | +3.13% | 1.29 | -13.8% | +11.93% |
| TSI | 5m | 11.287.536 | 29.1% | -0.11% | 0.73 | -99.6% | -99.44% |
| TSI | 15m | 3.754.920 | 30.5% | -0.13% | 0.81 | -97.2% | -97.17% |
| TSI | 1h | 914.285 | 33.0% | -0.11% | 0.92 | -80.9% | -68.77% |
| TSI | 4h | 223.952 | 34.2% | +0.01% | 1.00 | -49.5% | -9.20% |
| TSI | 1d | 35.120 | 34.7% | -0.08% | 0.99 | -56.2% | -7.33% |
| TSI | 1w | 3.124 | 39.1% | +3.15% | 1.23 | -37.9% | +5.80% |
| TTM Squeeze | 5m | 2.543.488 | 31.3% | -0.13% | 0.76 | -94.1% | -94.14% |
| TTM Squeeze | 15m | 895.167 | 34.1% | -0.14% | 0.84 | -79.5% | -74.53% |
| TTM Squeeze | 1h | 224.176 | 36.2% | -0.07% | 0.96 | -48.4% | +8.30% |
| TTM Squeeze | 4h | 56.512 | 37.5% | -0.04% | 0.99 | -37.4% | -12.73% |
| TTM Squeeze | 1d | 8.864 | 37.9% | -0.08% | 0.99 | -32.5% | -3.83% |
| TTM Squeeze | 1w | 759 | 48.2% | +2.83% | 1.15 | -21.1% | +1.00% |
| Twiggs MF | 5m | 9.682.221 | 25.0% | -0.11% | 0.70 | -99.6% | -99.57% |
| Twiggs MF | 15m | 3.438.367 | 26.8% | -0.12% | 0.80 | -97.3% | -97.26% |
| Twiggs MF | 1h | 848.782 | 28.6% | -0.12% | 0.89 | -79.8% | -79.66% |
| Twiggs MF | 4h | 204.370 | 31.0% | -0.03% | 0.99 | -45.1% | -14.62% |
| Twiggs MF | 1d | 28.816 | 31.4% | -0.14% | 0.97 | -61.7% | -16.00% |
| Twiggs MF | 1w | 2.093 | 33.5% | -0.63% | 0.95 | -43.1% | -11.62% |
| Ulcer Index | 5m | 5.068.765 | 17.7% | -0.11% | 0.74 | -98.5% | -98.46% |
| Ulcer Index | 15m | 1.682.231 | 18.4% | -0.11% | 0.84 | -90.3% | -90.27% |
| Ulcer Index | 1h | 410.463 | 19.8% | -0.07% | 0.95 | -52.2% | -47.72% |
| Ulcer Index | 4h | 96.499 | 21.3% | +0.15% | 1.06 | -35.7% | +12.49% |
| Ulcer Index | 1d | 14.356 | 22.1% | +0.48% | 1.08 | -36.1% | +7.25% |
| Ulcer Index | 1w | 921 | 29.4% | +8.52% | 1.71 | -22.9% | +25.52% |
| Ultimate Osc. | 5m | 701.560 | 57.0% | -0.03% | 0.97 | -63.2% | -24.47% |
| Ultimate Osc. | 15m | 164.731 | 57.6% | -0.02% | 0.99 | -61.8% | -0.73% |
| Ultimate Osc. | 1h | 33.095 | 59.2% | +0.59% | 1.10 | -61.5% | +21.06% |
| Ultimate Osc. | 4h | 7.331 | 56.0% | +1.44% | 1.12 | -40.3% | +16.41% |
| Ultimate Osc. | 1d | 1.138 | 56.7% | +19.96% | 1.93 | -10.5% | +105.35% |
| Ultimate Osc. | 1w | 405 | 41.2% | +3.89% | 1.15 | -13.5% | +9.60% |
| Üç Mum Formasyonları | 5m | 15.004.983 | 35.7% | -0.11% | 0.69 | -99.9% | -99.52% |
| Üç Mum Formasyonları | 15m | 5.308.228 | 37.4% | -0.12% | 0.78 | -98.9% | -98.89% |
| Üç Mum Formasyonları | 1h | 1.371.086 | 39.3% | -0.13% | 0.87 | -89.6% | -89.59% |
| Üç Mum Formasyonları | 4h | 349.091 | 40.4% | -0.14% | 0.93 | -66.3% | -48.21% |
| Üç Mum Formasyonları | 1d | 56.869 | 40.0% | -0.36% | 0.93 | -43.2% | -12.39% |
| Üç Mum Formasyonları | 1w | 5.203 | 46.3% | +3.12% | 1.29 | -13.3% | +45.08% |
| VIX / Korku | 5m | 8.751.094 | 18.6% | -0.11% | 0.68 | -99.3% | -99.23% |
| VIX / Korku | 15m | 2.876.489 | 19.4% | -0.12% | 0.77 | -95.7% | -95.74% |
| VIX / Korku | 1h | 692.377 | 20.8% | -0.09% | 0.91 | -61.0% | -55.64% |
| VIX / Korku | 4h | 153.141 | 22.5% | +0.15% | 1.08 | -49.9% | +30.40% |
| VIX / Korku | 1d | 18.552 | 23.4% | +0.31% | 1.07 | -43.0% | +10.67% |
| VIX / Korku | 1w | 180 | 33.3% | -3.00% | 0.81 | -24.6% | -8.68% |
| Volatilite Oranı | 5m | 9.410.686 | 30.6% | -0.11% | 0.60 | -99.4% | -99.33% |
| Volatilite Oranı | 15m | 2.934.922 | 35.7% | -0.11% | 0.75 | -96.6% | -96.64% |
| Volatilite Oranı | 1h | 764.254 | 40.2% | -0.13% | 0.85 | -71.5% | -68.43% |
| Volatilite Oranı | 4h | 201.861 | 43.0% | -0.10% | 0.94 | -45.5% | -26.85% |
| Volatilite Oranı | 1d | 29.859 | 43.6% | -0.07% | 0.98 | -30.7% | -2.31% |
| Volatilite Oranı | 1w | 2.564 | 43.0% | +0.48% | 1.06 | -21.3% | -2.97% |
| Volume Osc. | 5m | 15.424.433 | 40.6% | -0.10% | 0.72 | -99.7% | -99.47% |
| Volume Osc. | 15m | 4.796.452 | 44.3% | -0.09% | 0.83 | -97.6% | -97.31% |
| Volume Osc. | 1h | 1.139.205 | 47.4% | -0.08% | 0.93 | -80.6% | -73.38% |
| Volume Osc. | 4h | 283.682 | 47.1% | -0.12% | 0.95 | -61.5% | -52.97% |
| Volume Osc. | 1d | 42.638 | 46.7% | +0.24% | 1.04 | -59.7% | -1.69% |
| Volume Osc. | 1w | 4.011 | 46.5% | -0.28% | 0.98 | -17.4% | -5.16% |
| Vortex | 5m | 11.894.100 | 26.1% | -0.11% | 0.69 | -99.6% | -99.62% |
| Vortex | 15m | 4.054.705 | 29.1% | -0.12% | 0.80 | -97.2% | -97.16% |
| Vortex | 1h | 999.749 | 32.4% | -0.11% | 0.90 | -79.1% | -75.84% |
| Vortex | 4h | 249.867 | 34.2% | 0.00% | 1.00 | -51.3% | -0.98% |
| Vortex | 1d | 38.116 | 36.1% | +0.30% | 1.06 | -48.7% | +5.27% |
| Vortex | 1w | 3.221 | 40.1% | +0.87% | 1.08 | -28.2% | -2.15% |
| VWAP | 5m | 3.231.966 | 20.0% | -0.10% | 0.81 | -93.7% | -93.64% |
| VWAP | 15m | 1.795.607 | 24.8% | -0.10% | 0.86 | -88.5% | -88.54% |
| VWAP | 1h | 688.405 | 32.4% | -0.07% | 0.94 | -74.6% | -50.55% |
| VWAP | 4h | 198.203 | 36.3% | -0.04% | 0.98 | -71.8% | -11.85% |
| VWAP | 1d | 21.903 | 33.5% | +0.99% | 1.15 | -31.3% | +58.87% |
| VWAP | 1w | 2.715 | 38.3% | +3.52% | 1.29 | -12.5% | +16.12% |
| VWMA | 5m | 15.651.325 | 20.0% | -0.11% | 0.66 | -99.9% | -99.67% |
| VWMA | 15m | 5.211.547 | 21.0% | -0.12% | 0.77 | -98.8% | -98.77% |
| VWMA | 1h | 1.238.971 | 23.0% | -0.11% | 0.88 | -81.5% | -77.62% |
| VWMA | 4h | 299.336 | 24.5% | -0.05% | 0.97 | -50.8% | -29.14% |
| VWMA | 1d | 45.803 | 25.8% | +0.14% | 1.03 | -50.1% | -8.50% |
| VWMA | 1w | 3.631 | 31.1% | +2.16% | 1.20 | -23.7% | +9.63% |
| Williams %R | 5m | 5.916.052 | 55.4% | -0.09% | 0.81 | -96.5% | -96.36% |
| Williams %R | 15m | 1.927.080 | 58.3% | -0.10% | 0.87 | -85.2% | -85.01% |
| Williams %R | 1h | 461.475 | 59.8% | -0.14% | 0.92 | -79.1% | -65.43% |
| Williams %R | 4h | 111.418 | 61.5% | 0.00% | 1.00 | -66.6% | +1.72% |
| Williams %R | 1d | 16.602 | 60.7% | +0.77% | 1.10 | -40.7% | +63.53% |
| Williams %R | 1w | 1.513 | 55.9% | +4.08% | 1.22 | -45.0% | +7.30% |
| WMA | 5m | 5.779.082 | 28.2% | -0.12% | 0.78 | -98.9% | -98.91% |
| WMA | 15m | 1.906.190 | 29.8% | -0.12% | 0.87 | -89.6% | -89.47% |
| WMA | 1h | 466.652 | 31.8% | -0.06% | 0.96 | -60.5% | -43.32% |
| WMA | 4h | 114.378 | 32.9% | +0.03% | 1.01 | -54.1% | +4.12% |
| WMA | 1d | 17.067 | 34.0% | +0.69% | 1.08 | -47.5% | +26.65% |
| WMA | 1w | 1.352 | 42.7% | +3.99% | 1.24 | -33.4% | +1.97% |
| Wyckoff Şeması | 5m | 3.252.171 | 14.5% | -0.10% | 0.66 | -94.5% | -94.48% |
| Wyckoff Şeması | 15m | 1.150.293 | 14.0% | -0.11% | 0.74 | -80.9% | -80.93% |
| Wyckoff Şeması | 1h | 306.832 | 13.7% | -0.10% | 0.86 | -40.7% | -40.63% |
| Wyckoff Şeması | 4h | 78.564 | 13.1% | -0.18% | 0.88 | -27.5% | -22.25% |
| Wyckoff Şeması | 1d | 10.926 | 14.8% | +0.31% | 1.09 | -22.8% | +6.32% |
| Wyckoff Şeması | 1w | 971 | 16.5% | -1.93% | 0.77 | -15.1% | -6.38% |
| Zarflar | 5m | 212.470 | 62.8% | +0.03% | 1.03 | -19.6% | +11.93% |
| Zarflar | 15m | 225.719 | 63.3% | -0.04% | 0.96 | -50.9% | -18.40% |
| Zarflar | 1h | 153.143 | 63.9% | -0.08% | 0.94 | -44.0% | -22.85% |
| Zarflar | 4h | 62.118 | 63.7% | -0.24% | 0.89 | -44.7% | -25.87% |
| Zarflar | 1d | 12.063 | 55.7% | -0.69% | 0.88 | -39.5% | -18.16% |
| Zarflar | 1w | 1.072 | 40.0% | -4.57% | 0.73 | -35.8% | -19.72% |

## 10. İndikatör başına strateji kuralları

Her indikatörün raporda kullanılan **tek** mekanik stratejisi. "Test dışı" satırı, o indikatörün kavramsal olarak anlamsız olduğu için hiç koşulmadığı dilimleri gösterir.

### Trend

**SMA — SMA Kesişimi (10/30)**
- Yön: İki yön (long/short flip)
- SMA(10) SMA(30)’u yukarı keserse AL (long)
- Aşağı keserse SAT (short) — ters sinyalde pozisyon döner
- Stop: Yok (ters sinyal)

**EMA — EMA Kesişimi (12/26)**
- Yön: İki yön (long/short flip)
- EMA(12) EMA(26)’yı yukarı keserse AL
- Aşağı keserse SAT (short) — ters sinyalde döner
- Stop: Yok (ters sinyal)

**WMA — WMA Kesişimi (10/30)**
- Yön: İki yön (long/short flip)
- WMA(10) WMA(30)’u yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Hull MA — HMA(20) Fiyat Kesişimi**
- Yön: İki yön (long/short flip)
- Fiyat HMA(20)’yı yukarı keser ve HMA yükseliyorsa AL
- Aşağı keser ve HMA düşüyorsa SAT (short)
- Stop: Yok (ters sinyal)

**MA Şeridi — EMA Şeridi Hizalanması (13-89)**
- Yön: İki yön (long/short flip)
- EMA’lar yukarıdan aşağı hizalanınca (13>21>34>55>89) AL
- Aşağı hizalanınca SAT (short)
- Stop: Yok (hizalama bozulana kadar)

**Guppy MMA — GMMA Kısa/Uzun Grup Kesişimi**
- Yön: İki yön (long/short flip)
- Kısa EMA grubu uzun grubun tamamen üstüne çıkınca AL
- Tamamen altına inince SAT (short)
- Stop: Yok (grup kesişimi ters dönene kadar)

**Ichimoku — Ichimoku Bulut Kırılımı**
- Yön: İki yön (long/short flip)
- Fiyat bulutu yukarı keser ve Tenkan>Kijun ise AL
- Bulut aşağı kesilir ve Tenkan<Kijun ise SAT (short)
- Stop: Yok (ters sinyal / bulut)
- Not: Bulut değerleri kaydırılmadan (anlık) kullanılır — basitleştirilmiştir.

**Parabolic SAR — Parabolic SAR Dönüşü**
- Yön: İki yön (long/short flip)
- Fiyat SAR’ı yukarı kesince AL (dönüş)
- Aşağı kesince SAT (short)
- Stop: Yok (SAR ters tarafta iz sürer)

**ADX / DMI — ADX + DI Kesişimi (14)**
- Yön: İki yön (long/short flip)
- +DI, -DI’yi yukarı keser VE ADX>20 ise AL
- -DI üste geçer VE ADX>20 ise SAT (short)
- ADX eşiği trend gücü filtresidir
- Stop: Yok (ters sinyal)

**Supertrend — Supertrend Dönüşü (10, 3)**
- Yön: İki yön (long/short flip)
- Fiyat Supertrend çizgisini yukarı kesince AL
- Aşağı kesince SAT (short)
- Stop: Yok (Supertrend iz süren stop gibi davranır)

**Aroon — Aroon Eşik Kesişimi (25)**
- Yön: İki yön (long/short flip)
- Aroon Up 70’i yukarı kesince AL (taze zirve)
- Aroon Down 70’i yukarı kesince SAT (short)
- Stop: Yok (ters sinyal)

**LinReg Kanalı — LinReg Kanal Orta Çizgisi (50)**
- Yön: İki yön (long/short flip)
- Fiyat regresyon kanalının orta çizgisini yukarı kesince AL
- Aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**Zarflar — Zarf Geri Dönüşü (20, %2,5)**
- Yön: Sadece long (sinyalsizken nakit)
- Fiyat alt zarfı yukarı kesince (ortalamadan sapma) AL
- Orta çizgiye dönünce SAT (kâr al)
- Stop: Yok

**TRIX — TRIX Sinyal Kesişimi (15)**
- Yön: İki yön (long/short flip)
- TRIX sinyal çizgisini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**McGinley — McGinley Dinamik Eğrisi (14)**
- Yön: İki yön (long/short flip)
- Fiyat McGinley’i yukarı keser ve eğri yükseliyorsa AL
- Aşağı keser ve eğri düşüyorsa SAT (short)
- Stop: Yok (ters sinyal)

**Alligator — Alligator Hizalanması**
- Yön: İki yön (long/short flip)
- Dudak>Diş>Çene sıralaması oluşunca (ağız açılınca) AL
- Ters sıralama oluşunca SAT (short)
- Uyuyan timsah = sıralama karışık, işlem yok
- Stop: Yok (hizalama ters dönene kadar)

**Fractals — Fractal Kırılımı (Bill Williams)**
- Yön: İki yön (long/short flip)
- Son yukarı fractal zirvesi kırılınca AL
- Son aşağı fractal dibi kırılınca SAT (short)
- Stop: karşı fractal seviyesi
- Stop: Teknik stop (kurallarda)

**Altın / Ölüm Kesişimi — Altın / Ölüm Kesişimi (50/200)**
- Yön: Sadece long (sinyalsizken nakit)
- SMA50 SMA200’ü yukarı keserse (altın kesişim) AL
- Aşağı keserse (ölüm kesişimi) pozisyonu KAPAT
- Stop: Yok (kesişim)
- Not: SMA200 ısınması uzundur; kısa geçmişli sembollerin payı düşüktür.

**Trend Çizgileri — Trend Çizgisi Kırılımı (yaklaşım)**
- Yön: İki yön (long/short flip)
- Düşen direnç çizgisi (son iki alçalan tepe) yukarı kırılırsa AL
- Yükselen destek çizgisi aşağı kırılırsa SAT (short)
- Stop: 2,5×ATR
- Stop: Teknik stop (kurallarda)
- Not: Çizgiler otomatik olarak son iki pivot tepe/dipten çizilir — elle çizime yaklaşımdır.

**Vortex — Vortex Kesişimi (14)**
- Yön: İki yön (long/short flip)
- VI+ VI-’yi yukarı keserse AL (yükseliş hareketi başlar)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

### Hız (Momentum)

**RSI — RSI Aşırılık Dönüşü (14)**
- Yön: Sadece long (sinyalsizken nakit)
- RSI 30’un altına inip geri yukarı kesince AL
- RSI 70’i aşağı kesince SAT (kâr al)
- Stop: Yok

**MACD — MACD Sinyal Kesişimi**
- Yön: İki yön (long/short flip)
- MACD sinyal çizgisini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Stochastic — Stokastik Kesişimi (14,3,3)**
- Yön: İki yön (long/short flip)
- %K, %D’yi aşırı satım bölgesinde (K<25) yukarı keserse AL
- %K, %D’yi aşırı alımda (K>75) aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**StochRSI — StochRSI Kesişimi (0,2/0,8)**
- Yön: İki yön (long/short flip)
- %K, %D’yi 0,25 altında yukarı keserse AL
- 0,75 üstünde aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**CCI — CCI Aşırılık Dönüşü (20)**
- Yön: İki yön (long/short flip)
- CCI -100’ü yukarı kesince AL
- CCI +100’ü aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**ROC — ROC Sıfır Kesişimi (9)**
- Yön: İki yön (long/short flip)
- ROC sıfırı yukarı keserse AL (pozitif ivme)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Momentum — Momentum Sıfır Kesişimi (10)**
- Yön: İki yön (long/short flip)
- Momentum sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Williams %R — Williams %R Dönüşü (14)**
- Yön: İki yön (long/short flip)
- %R -80’i yukarı kesince AL (aşırı satım çıkışı)
- %R -20’yi aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**TSI — TSI Sinyal Kesişimi (25,13)**
- Yön: İki yön (long/short flip)
- TSI sinyalini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Ultimate Osc. — Ultimate Oscillator Dönüşü**
- Yön: İki yön (long/short flip)
- UO 30’u yukarı kesince AL
- UO 70’i aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**Awesome Oscillator — Awesome Oscillator Sıfır Kesişimi**
- Yön: İki yön (long/short flip)
- AO sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**PPO — PPO Sinyal Kesişimi**
- Yön: İki yön (long/short flip)
- PPO sinyalini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**DPO — DPO Sıfır Kesişimi (20)**
- Yön: İki yön (long/short flip)
- DPO sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**KST — KST Sinyal Kesişimi**
- Yön: İki yön (long/short flip)
- KST sinyalini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**CMO — CMO Sıfır Kesişimi (14)**
- Yön: İki yön (long/short flip)
- CMO sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Fisher Transform — Fisher Dönüşü (10)**
- Yön: İki yön (long/short flip)
- Fisher -2’yi yukarı kesince AL (aşırı satımdan dönüş)
- Fisher +2’yi aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**SMI — SMI Aşırılık Dönüşü (14,3)**
- Yön: İki yön (long/short flip)
- SMI -40’ı yukarı kesince AL
- SMI +40’ı aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**RVI — RVI Sinyal Kesişimi (10)**
- Yön: İki yön (long/short flip)
- RVI sinyal çizgisini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**PMO — PMO Sinyal Kesişimi**
- Yön: İki yön (long/short flip)
- PMO sinyalini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Coppock — Coppock Eğrisi Sıfır Kesişimi**
- Yön: Sadece long (sinyalsizken nakit)
- Coppock sıfırı yukarı keserse AL
- Sıfırı aşağı keserse SAT
- Stop: Yok (kesişim)

### Hacim

**OBV — OBV + EMA(21) Kesişimi**
- Yön: İki yön (long/short flip)
- OBV, kendi EMA(21)’ini yukarı keserse AL (birikim)
- Aşağı keserse SAT (short, dağıtım)
- Stop: Yok (ters sinyal)

**VWAP — VWAP Üstü/Altı + Hacim Filtresi**
- Yön: İki yön (long/short flip)
- Fiyat VWAP’ı yukarı keser VE hacim 20-bar ortalamasının üstündeyse AL
- VWAP altına inerse SAT (short)
- Gün içi TF’lerde günlük, üstlerinde 24 saatlik/kayan VWAP kullanılır
- Stop: Yok (ters sinyal)

**Anchored VWAP — Anchored VWAP Kesişimi**
- Yön: İki yön (long/short flip)
- Fiyat AVWAP’ı yukarı keserse AL
- Aşağı keserse SAT (short)
- Demir noktası: son onaylı pivot dipten başlatılır, daha düşük dip gelirse taşınır
- Stop: Yok (ters sinyal)

**Hacim Barları — Hacim Patlaması (2× ortalama)**
- Yön: İki yön (long/short flip)
- Hacim 20-bar ortalamasının 2 katını aşarsa
- Yeşil mum → AL; kırmızı mum → SAT (short)
- En fazla 5 bar tutulur (patlama işlemi)
- Stop: Yok (5 bar zaman stopu)

**Hacim Profili — Hacim Profili / Değer Alanı Kırılımı (yaklaşım)**
- Yön: İki yön (long/short flip)
- Fiyat değer alanı üst sınırını (VWAP+1,5σ) yukarı keserse AL
- Alt sınırı aşağı keserse SAT (short)
- Çıkış: POC (orta çizgi)
- Stop: Yok
- Not: Gerçek hacim profili yerine VWAP±σ değer alanı vekili kullanılır.

**MFI — MFI Aşırılık Dönüşü (14)**
- Yön: İki yön (long/short flip)
- MFI 20’yi yukarı kesince AL
- MFI 80’i aşağı kesince SAT (short)
- Stop: Yok (ters sinyal)

**CMF — Chaikin Para Akışı Sıfır Kesişimi (20)**
- Yön: İki yön (long/short flip)
- CMF sıfırı yukarı keserse AL (alım baskısı)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**A/D Çizgisi — A/D Çizgisi + EMA(21)**
- Yön: İki yön (long/short flip)
- A/D çizgisi kendi EMA(21)’ini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Chaikin Osc. — Chaikin Oscillator Sıfır Kesişimi**
- Yön: İki yön (long/short flip)
- Chaikin Osc sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Force Index — Force Index EMA(13) Sıfır Kesişimi**
- Yön: İki yön (long/short flip)
- Force Index (EMA 13) sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**EOM — Ease of Movement Sıfır Kesişimi (14)**
- Yön: İki yön (long/short flip)
- EOM sıfırı yukarı keserse AL (kolay yükseliş)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Volume Osc. — Hacim Osilatörü Sıfır Kesişimi (5,20)**
- Yön: İki yön (long/short flip)
- Kısa hacim ortalaması uzunu yukarı keserse AL (hacim artıyor)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**KVO — KVO Sinyal Kesişimi**
- Yön: İki yön (long/short flip)
- KVO sinyalini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**NVI — NVI + EMA(200) Trendi**
- Yön: İki yön (long/short flip)
- NVI kendi EMA(200)’ünü yukarı keserse AL (sessiz birikim)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**PVI — PVI + EMA(200) Trendi**
- Yön: İki yön (long/short flip)
- PVI kendi EMA(200)’ünü yukarı keserse AL (kalabalık katılımı)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**PVT — PVT + EMA(21) Kesişimi**
- Yön: İki yön (long/short flip)
- PVT kendi EMA(21)’ini yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**RVOL — RVOL Patlaması (1,5×)**
- Yön: İki yön (long/short flip)
- RVOL 1,5×’i yukarı kesince (hacim ortalamanın 1,5 katı)
- Mum yönü yukarıysa AL, aşağıysa SAT (short)
- En fazla 10 bar
- Stop: Yok (10 bar zaman stopu)

**VWMA — VWMA(20) Fiyat Kesişimi**
- Yön: İki yön (long/short flip)
- Fiyat VWMA(20)’yi yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Twiggs MF — Twiggs Money Flow Sıfır Kesişimi (21)**
- Yön: İki yön (long/short flip)
- Twiggs MF sıfırı yukarı keserse AL
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Hacim ROC — Hacim ROC Sıfır Kesişimi (25)**
- Yön: İki yön (long/short flip)
- Hacim ROC sıfırı yukarı keserse AL (hacim ivmeleniyor)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

### Volatilite

**ATR — EMA(50) Trendi + ATR Takip Stopu**
- Yön: İki yön (long/short flip)
- Fiyat EMA(50)’yi yukarı kesince AL, aşağı kesince SAT (short)
- Stop: en yüksek zirveden 3×ATR(14) iz süren (chandelier tipi)
- Stop: İz süren 3×ATR(14)

**Bollinger — Bollinger Ortalamaya Dönüş (20, 2)**
- Yön: İki yön (long/short flip)
- Fiyat alt bandı yukarı keserse AL (ortalamaya dönüş)
- Üst bandı aşağı keserse SAT (short)
- Çıkış: orta band
- Stop: Yok

**%B — %B Aşırılık Dönüşü**
- Yön: İki yön (long/short flip)
- %B 0’ı yukarı kesince AL (bandın altından dönüş)
- %B 1’i aşağı kesince SAT (short)
- Çıkış: 0,5 (orta)
- Stop: Yok

**Band Genişliği — Bant Sıkışması Kırılımı**
- Yön: İki yön (long/short flip)
- Bant genişliği son 10 barda 100-bar yüzdelik %15’inin altına inmişse (sıkışma)
- 20-bar zirvesi kırılırsa AL, dibi kırılırsa SAT (short)
- Stop: 2,5×ATR
- Stop: Teknik stop (kurallarda)

**Keltner — Keltner Kanal Kırılımı (20, 1,5)**
- Yön: İki yön (long/short flip)
- Fiyat üst kanalı yukarı keserse AL (kırılım)
- Alt kanalı aşağı keserse SAT (short)
- Çıkış: orta çizgi
- Stop: Yok

**Donchian — Donchian Kırılımı (20/10 — Turtle)**
- Yön: İki yön (long/short flip)
- 20-bar zirvesi üstüne kapanış → AL (Turtle kuralı)
- 20-bar dibi altına kapanış → SAT (short)
- Çıkış: ters yönde 10-bar kanal kırılımı
- Stop: Yok (10-bar kanal çıkışı)

**Std Sapma — Standart Sapma Genişleme Filtresi**
- Yön: İki yön (long/short flip)
- Volatilite (StdDev 20) son 24 barda GENİŞLİYORSA
- Fiyat EMA(50)’yi kesince yönde işlem aç
- Stop: 2,5×ATR
- Stop: Teknik stop (kurallarda)

**Tarihsel Vol. — Tarihsel Volatilite Düşüş Filtresi**
- Yön: İki yön (long/short flip)
- Tarihsel volatilite son 12 barda DÜŞÜYORSA
- Fiyat EMA(50)’yi kesince yönde işlem aç
- Sakin piyasada trend avı
- Stop: Yok (ters sinyal)

**Chaikin Vol. — Chaikin Volatilite + Zirve Kırılımı**
- Yön: İki yön (long/short flip)
- Chaikin volatilite artıyorsa VE
- 20-bar zirvesi kırılırsa AL / dibi kırılırsa SAT (short)
- Çıkış: 10-bar kanal kırılımı
- Stop: Yok (10-bar kanal çıkışı)

**NATR — EMA(50) Trendi + NATR Yüzde Stopu**
- Yön: İki yön (long/short flip)
- Fiyat EMA(50)’yi kesince yönde işlem aç
- Stop: giriş anında 3×NATR(14) yüzde mesafesi (sabit)
- Stop: Sabit 3×NATR yüzde stopu

**Ulcer Index — Ulcer Index Sakinlik Filtresi**
- Yön: İki yön (long/short flip)
- Ulcer Index (düşüş acısı) kendi EMA(24)’ünün altındaysa
- Fiyat EMA(50)’yi kesince yönde işlem aç
- Sakin (az sancılı) piyasada trend avı
- Stop: Yok (ters sinyal)

**Mass Index — Mass Index Tümsek Dönüşü (yaklaşım)**
- Yön: İki yön (long/short flip)
- Mass Index 27 üstünde tümsek yapıp geri dönerse (tümsek bitti)
- Fiyat SMA(20) üstündeyse AL, altındaysa SAT (short)
- Çıkış: SMA(20) kesişimi
- Stop: Yok
- Not: Tümsek tespiti yaklaşıktır; klasik kullanımın mekanikleştirilmiş hâlidir.

**Choppiness — Choppiness Trend Filtresi (38)**
- Yön: İki yön (long/short flip)
- Choppiness 38’in altındaysa (piyasa trendli)
- Fiyat EMA(50)’yi kesince yönde işlem aç
- Stop: Yok (ters sinyal)

**TTM Squeeze — TTM Squeeze Serbest Kalışı**
- Yön: İki yön (long/short flip)
- Bollinger bantları Keltner kanalının içindeyken (sıkışma) BEKLE
- Sıkışma bittiği barda momentum (+) ise AL, (−) ise SAT (short)
- Çıkış: momentum yönü ters dönünce
- Stop: Yok (momentum dönüşü)

**True Range — True Range Patlaması**
- Yön: İki yön (long/short flip)
- True Range, 1,5×ATR(14)’yü taze şekilde aşarsa (patlama barı)
- Yeşil mum → AL; kırmızı mum → SAT (short)
- En fazla 5 bar
- Stop: Yok (5 bar zaman stopu)

**Chandelier Exit — Chandelier Çıkış Çizgisi (22, 3)**
- Yön: İki yön (long/short flip)
- Fiyat EMA(50)’yi kesince yönde gir
- Çıkış: Avize (Chandelier) 3×ATR çizgisi kırılınca
- Stop: Yok (chandelier çizgisi)

**RVI — RVI Bölgesi (50) Trendi**
- Yön: İki yön (long/short flip)
- RVI 50’yi yukarı keserse AL (yukarı oynaklık baskın)
- Aşağı keserse SAT (short)
- Stop: Yok (ters sinyal)

**Volatilite Oranı — Volatilite Oranı Kırılımı (1,5)**
- Yön: İki yön (long/short flip)
- Volatilite oranı 1,5’i taze şekilde aşarsa
- Bar yönü yukarıysa AL, aşağıysa SAT (short)
- Çıkış: oran 0,8 altına inince veya 10 bar
- Stop: Yok

**Parkinson — Parkinson Volatilite + Zirve Kırılımı**
- Yön: İki yön (long/short flip)
- Parkinson volatilitesi 100-bar medyanının üstündeyse
- 20-bar zirvesi kırılırsa AL / dibi kırılırsa SAT (short)
- Stop: 3×ATR
- Stop: Teknik stop (kurallarda)

**VIX / Korku — Kripto Korku Endeksi Rejim Anahtarı (yaklaşım)**
- Yön: İki yön (long/short flip)
- Volatilite 200-bar yüzdelik %80 üstündeyse (panik rejimi): sadece alt bant dönüşünde AL
- Sakin rejimde: EMA(50) kesişimleriyle iki yönlü işlem
- Panik pozisyonları orta bandda kapatılır
- Stop: Yok
- Not: VIX kriptoda doğrudan yoktur; tarihsel volatilite yüzdeliği vekil olarak kullanılır.

### Piyasa Yapısı

**Destek & Direnç — Destek/Direnç Pivot Kırılımı**
- Yön: İki yön (long/short flip)
- Son onaylı direnç (pivot tepe) üstüne kapanış → AL
- Son onaylı destek (pivot dip) altına kapanış → SAT (short)
- Stop: karşı seviye
- Stop: Teknik stop (kurallarda)

**Fiyat Kanalları — Regresyon Kanalı Kırılımı (50)**
- Yön: İki yön (long/short flip)
- Fiyat üst kanal bandını yukarı keserse AL (kanal kırılımı)
- Alt bandı aşağı keserse SAT (short)
- Çıkış: kanala geri dönüş (bant ters kesişimi)
- Stop: Yok

**Fibo Geri Çekilme — Fibonacci %50-61,8 Geri Çekilme Alımı**
- Yön: Sadece long (sinyalsizken nakit)
- Son yukarı impuls (pivot dip→pivot tepe, >2×ATR) sonrası
- Fiyat %50-61,8 geri çekilme bölgesine inip yukarı dönerse AL
- Hedef: önceki tepe; stop: impuls dibi
- Stop: Teknik stop (kurallarda)

**Fibo Uzantı — Fibonacci 1,618 Uzantı Hedefli Kırılım**
- Yön: Sadece long (sinyalsizken nakit)
- Fiyat önceki tepeyi kırarsa AL (devam kırılımı)
- Hedef: impuls dibinden 1,618 Fibonacci uzantısı
- Stop: impuls dibi
- Stop: Teknik stop (kurallarda)

**Pivot Noktaları — Klasik Pivot (PP/S1/R1) Sekmesi**
- Yön: İki yön (long/short flip)
- Önceki günün H/L/C’si ile PP, S1, R1 hesaplanır
- S1’den yukarı dönüş → AL; R1’den aşağı dönüş → SAT (short)
- Çıkış: PP (orta pivot)
- Günlük/haftalıkta anlamsız olduğu için yalnızca 5m-4h arası test edilir
- Stop: Yok
- Test dışı dilimler: 1d, 1w

**Order Block — Order Block Geri Testi (yaklaşım)**
- Yön: İki yön (long/short flip)
- Impuls (1 barda >2×ATR) mumundan önceki ters mum = Order Block
- Fiyat OB seviyesine geri çekip reddederse yönde gir
- Stop: OB karşı kenarı; hedef: impuls zirvesi/dibi; 60 bar zaman aşımı
- Stop: Teknik stop (kurallarda)
- Not: OB tespiti mekanik yaklaşımdır; öznel çizime tam eşdeğer değildir.

**FVG — FVG (Adaletsiz Fiyat Boşluğu) Dolumu**
- Yön: İki yön (long/short flip)
- 3 mum arasında boşluk (FVG) oluşursa bölgeyi izle
- Fiyat boşluğa geri dönüp doldurup dönerse yönde gir
- Stop: boşluğun karşı kenarı; 60 bar zaman aşımı
- Stop: Teknik stop (kurallarda)

**Likidite & Stop Avı — Likidite Süpürme + Geri Alım**
- Yön: İki yön (long/short flip)
- 20-bar dibin altı süpürülüp aynı barda geri alınırsa AL (stop avı sonrası)
- 20-bar zirve süpürülüp geri satılırsa SAT (short)
- Stop: 2×ATR; 30 bar zaman aşımı
- Stop: Teknik stop (kurallarda)

**Tek Mum Formasyonları — Pin Bar / Çekiç Dönüşü**
- Yön: İki yön (long/short flip)
- Uzun alt fitil (≥2×gövde), 20-bar dibinde: ÇEKİÇ → AL
- Uzun üst fitil, 20-bar zirvesinde: KAYAN YILDIZ → SAT (short)
- En fazla 5 bar
- Stop: Yok (5 bar zaman stopu)

**Üç Mum Formasyonları — Yutan Mum + 3 Asker/Karga**
- Yön: İki yön (long/short flip)
- Yutan mum veya 3 asker (düşüş bağlamında) → AL
- Yutan mum veya 3 karga (yükseliş bağlamında) → SAT (short)
- En fazla 8 bar
- Stop: Yok (8 bar zaman stopu)

**Sıkışma Formasyonları — Sıkışan Üçgen Kırılımı**
- Yön: İki yön (long/short flip)
- 20-bar aralığı daralıyorsa (≤ %75, üçgen sıkışma)
- Kırılım yönünde gir: zirve üstü AL / dip altı SAT (short)
- Stop: 2,5×ATR
- Stop: Teknik stop (kurallarda)

**Omuz-Baş-Omuz — Omuz-Baş-Omuz Boyun Çizgisi Kırılımı (yaklaşım)**
- Yön: İki yön (long/short flip)
- Pivotlardan OBO (yüksek orta tepe + benzer omuzlar) tespit edilir
- Boyun çizgisi aşağı kırılırsa SAT (short); ters OBO yukarı kırılırsa AL
- Stop: 2,5×ATR; 80 bar zaman aşımı
- Stop: Teknik stop (kurallarda)
- Not: Formasyon tespiti pivot kurallarına dayalı yaklaşımdır.

**İkili Dip / Tepe — İkiz Tepe / İkiz Dip Kırılımı (yaklaşım)**
- Yön: İki yön (long/short flip)
- Yaklaşık aynı seviyede iki pivot tepe (≤ %1,5 fark): ikiz tepe
- Ara dip (boyun) kırılırsa SAT; ikiz dip boyun kırılırsa AL
- Stop: 2,5×ATR; 60 bar zaman aşımı
- Stop: Teknik stop (kurallarda)

**Kırılım & Tuzak — 30-Bar Kırılım Sistemi**
- Yön: İki yön (long/short flip)
- 30-bar zirvesi üstüne kapanış → AL
- 30-bar dibi altına kapanış → SAT (short)
- Çıkış: 15-bar kanal; stop: 2,5×ATR
- Stop: Teknik stop (kurallarda)

**Elliott Dalga — Dalga 3 Devam Kırılımı (yaklaşım)**
- Yön: Sadece long (sinyalsizken nakit)
- 50-bar zirvesi kıran impuls (dalga 1) izlenir
- Geri çekilme (dalga 2) dalga 1 dibinin üstünde kalırsa
- Dalga 1 zirvesi kırılınca (dalga 3 başlangıcı) AL
- Stop: dalga 2 dibi; 40 bar zaman aşımı
- Stop: Teknik stop (kurallarda)
- Not: Dalga sayımı otomatik yaklaşımdır; öznel sayımın yerini tutmaz.

**Harmonik Formasyonlar — Harmonik 0,618-0,786 Bölgesi Dönüşü (yaklaşım)**
- Yön: Sadece long (sinyalsizken nakit)
- Yukarı impuls sonrası %61,8-78,6 (D noktası) bölgesine geri çekilme
- Bölgede yukarı dönüş mumu gelirse AL (ipotetik Gartley benzeri)
- Hedef: 1,272 uzantı; stop: %88,6 seviyesi
- Stop: Teknik stop (kurallarda)
- Not: Fibonacci oranlarına dayalı basitleştirilmiş harmonik yaklaşımdır.

**Wyckoff Şeması — Wyckoff Yay/Spring Dönüşü**
- Yön: İki yön (long/short flip)
- Aralık dibi DÜŞÜK hacimle süpürülüp geri alınırsa: SPRING → AL
- Aralık zirvesi düşük hacimle süpürülüp geri satılırsa: UPTHRUST → SAT (short)
- Stop: süpürme barının ucu; 25 bar zaman aşımı
- Stop: Teknik stop (kurallarda)
- Not: Wyckoff fazlarının mekanikleştirilmiş (spring/upthrust) yaklaşımıdır.

**Market Profile — POC Göçü Trendi (yaklaşım)**
- Yön: İki yön (long/short flip)
- 50-bar VWAP (POC vekili) yükselirken fiyat üstüne çıkarsa AL
- POC düşerken fiyat altına inerse SAT (short)
- Değer alanının kayması trend olarak yorumlanır
- Stop: Yok (ters sinyal)
- Not: Gerçek POC yerine kayan VWAP vekili kullanılır.

**ORB — Açılış Aralığı Kırılımı (ORB)**
- Yön: İki yön (long/short flip)
- Günün ilk 30 dakikası aralığı belirler (5m: 6 bar, 15m: 2 bar, 1h: 1 bar)
- Aralık üstü kırılım → AL; altı kırılım → SAT (short)
- Gün sonunda pozisyon kapanır
- 4h+ zaman dilimlerinde gün içi kavram anlamsız → test dışı
- Stop: Yok (gün sonu çıkış)
- Test dışı dilimler: 4h, 1d, 1w

**Çoklu Zaman Dilimi — Çoklu Zaman Dilimi Trend + EMA(20) Tetiği**
- Yön: İki yön (long/short flip)
- Üst zaman diliminde (4h üstü: günlük; 1d: haftalık) EMA20>EMA50 ise trend yukarı sayılır
- Alt dilimde fiyat EMA(20)’yi trend yönünde kesince gir
- Çıkış: EMA(20) ters kesişimi
- Haftalıkta üst dilim yok → test dışı
- Stop: Yok
- Test dışı dilimler: 1w

## 11. Sembol listesi (526)

```
0GUSDT, 1000000MOGUSDT, 1000BONKUSDT, 1000CATUSDT, 1000CHEEMSUSDT, 1000FLOKIUSDT, 1000LUNCUSDT, 1000PEPEUSDT
1000RATSUSDT, 1000SATSUSDT, 1000SHIBUSDT, 1000XECUSDT, 1INCHUSDT, 1MBABYDOGEUSDT, 2ZUSDT, 4USDT
AAVEUSDT, ACEUSDT, ACHUSDT, ACTUSDT, ACUUSDT, ADAUSDT, AEROUSDT, AEVOUSDT
AGLDUSDT, AGTUSDT, AIAUSDT, AIGENSYNUSDT, AINUSDT, AIOTUSDT, AIOUSDT, AIXBTUSDT
AKEUSDT, AKTUSDT, ALCHUSDT, ALGOUSDT, ALICEUSDT, ALLOUSDT, ALLUSDT, ALPINEUSDT
ALTUSDT, ANIMEUSDT, ANKRUSDT, APEUSDT, API3USDT, APRUSDT, APTUSDT, ARBUSDT
ARCUSDT, ARIAUSDT, ARKMUSDT, ARKUSDT, ARPAUSDT, ARUSDT, ARXUSDT, ASRUSDT
ASTERUSDT, ASTRUSDT, ATHUSDT, ATOMUSDT, ATUSDT, AUCTIONUSDT, AUSDT, AVAAIUSDT
AVAUSDT, AVAXUSDT, AVNTUSDT, AWEUSDT, AXLUSDT, AXSUSDT, AZTECUSDT, B2USDT
BABYUSDT, BANANAS31USDT, BANANAUSDT, BANDUSDT, BANKUSDT, BANUSDT, BARDUSDT, BASEDUSDT
BASUSDT, BATUSDT, BBUSDT, BCHUSDT, BEAMXUSDT, BEATUSDT, BELUSDT, BERAUSDT
BICOUSDT, BIGTIMEUSDT, BILLUSDT, BIOUSDT, BIRBUSDT, BLESSUSDT, BLUAIUSDT, BLURUSDT
BMTUSDT, BNBUSDT, BNTUSDT, BOMEUSDT, BRETTUSDT, BREVUSDT, BROCCOLI714USDT, BROCCOLIF3BUSDT
BRUSDT, BSBUSDT, BSVUSDT, BTCDOMUSDT, BTCUSDT, BTRUSDT, BTWUSDT, BULLAUSDT
BUSDT, C98USDT, CAKEUSDT, CAPUSDT, CARVUSDT, CATIUSDT, CCUSDT, CELOUSDT
CELRUSDT, CETUSUSDT, CFGUSDT, CFXUSDT, CGPTUSDT, CHILLGUYUSDT, CHIPUSDT, CHRUSDT
CHZUSDT, CKBUSDT, CLANKERUSDT, CLOUSDT, COAIUSDT, COLLECTUSDT, COMPUSDT, COOKIEUSDT
COTIUSDT, COWUSDT, CROSSUSDT, CRVUSDT, CTKUSDT, CTRUSDT, CTSIUSDT, CTUSDT
CUSDT, CVCUSDT, CVXUSDT, CYBERUSDT, CYSUSDT, DASHUSDT, DATAIPUSDT, DEEPUSDT
DEXEUSDT, DIAUSDT, DODOXUSDT, DOGEUSDT, DOGSUSDT, DOLOUSDT, DOODUSDT, DOSUSDT
DOTUSDT, DRIFTUSDT, DUSKUSDT, DYDXUSDT, DYMUSDT, EDENUSDT, EDGEUSDT, EDUUSDT
EGLDUSDT, EIGENUSDT, ELSAUSDT, ENAUSDT, ENJUSDT, ENSOUSDT, ENSUSDT, EPICUSDT
ERAUSDT, ESPORTSUSDT, ESPUSDT, ETCUSDT, ETHFIUSDT, ETHUSDT, ETHWUSDT, EULUSDT
EVAAUSDT, FARTCOINUSDT, FETUSDT, FFUSDT, FHEUSDT, FIDAUSDT, FIGHTUSDT, FILUSDT
FLOCKUSDT, FLOWUSDT, FLUIDUSDT, FLUXUSDT, FOGOUSDT, FOLKSUSDT, FORMUSDT, FRAXUSDT
FUSDT, GALAUSDT, GASUSDT, GENIUSUSDT, GIGGLEUSDT, GLMUSDT, GMTUSDT, GMXUSDT
GOATUSDT, GPSUSDT, GRAMUSDT, GRASSUSDT, GRIFFAINUSDT, GRTUSDT, GRVTUSDT, GTCUSDT
GUAUSDT, GUNUSDT, GUSDT, GWEIUSDT, HAEDALUSDT, HANAUSDT, HBARUSDT, HEIUSDT
HEMIUSDT, HIVEUSDT, HMSTRUSDT, HOLOUSDT, HOMEUSDT, HOTUSDT, HUMAUSDT, HUSDT
HYPERUSDT, HYPEUSDT, ICNTUSDT, ICPUSDT, IDOLUSDT, IDUSDT, ILVUSDT, IMXUSDT
INITUSDT, INJUSDT, INUSDT, INXUSDT, IOSTUSDT, IOTAUSDT, IOTXUSDT, IOUSDT
IRYSUSDT, JASMYUSDT, JCTUSDT, JELLYJELLYUSDT, JOEUSDT, JSTUSDT, JTOUSDT, JUPUSDT
KAIAUSDT, KAITOUSDT, KASUSDT, KATUSDT, KAVAUSDT, KERNELUSDT, KGENUSDT, KITEUSDT
KMNOUSDT, KNCUSDT, KOMAUSDT, KSMUSDT, LABUSDT, LAUSDT, LAYERUSDT, LDOUSDT
LIGHTUSDT, LINEAUSDT, LINKUSDT, LISTAUSDT, LITUSDT, LPTUSDT, LQTYUSDT, LSKUSDT
LTCUSDT, LUMIAUSDT, LUNA2USDT, LYNUSDT, MAGICUSDT, MAGMAUSDT, MANAUSDT, MANTAUSDT
MANTRAUSDT, MARSCOINUSDT, MASKUSDT, MAVIAUSDT, MAVUSDT, MEGAUSDT, MELANIAUSDT, MEMEUSDT
MERLUSDT, METISUSDT, METUSDT, MEUSDT, MEWUSDT, MINAUSDT, MIRAUSDT, MITOUSDT
MMTUSDT, MOCAUSDT, MONUSDT, MOODENGUSDT, MORPHOUSDT, MOVEUSDT, MOVRUSDT, MTLUSDT
MUBARAKUSDT, MUSDT, MYXUSDT, NAORISUSDT, NEARUSDT, NEIROUSDT, NEOUSDT, NEWTUSDT
NIGHTUSDT, NILUSDT, NMRUSDT, NOMUSDT, NOTUSDT, NXPCUSDT, OGNUSDT, OGUSDT
ONDOUSDT, ONEUSDT, ONGUSDT, ONTUSDT, ONUSDT, OPENUSDT, OPGUSDT, OPNUSDT
OPUSDT, ORCAUSDT, ORDERUSDT, ORDIUSDT, OUSDT, PARTIUSDT, PAXGUSDT, PENDLEUSDT
PENGUUSDT, PEOPLEUSDT, PHAROSUSDT, PHAUSDT, PIEVERSEUSDT, PIPPINUSDT, PIXELUSDT, PLAYUSDT
PLUMEUSDT, PNUTUSDT, POLUSDT, POLYXUSDT, PONSUSDT, POPCATUSDT, PORTALUSDT, POWERUSDT
POWRUSDT, PREDICTUSDT, PRLUSDT, PROMUSDT, PROVEUSDT, PTBUSDT, PUMPUSDT, PUNDIXUSDT
PYTHUSDT, QNTUSDT, QTUMUSDT, QUSDT, RAREUSDT, RAVEUSDT, RAYSOLUSDT, RECALLUSDT
REDUSDT, RENDERUSDT, RESOLVUSDT, REUSDT, REZUSDT, RIFUSDT, RIVERUSDT, RLCUSDT
ROBOUSDT, RONINUSDT, ROSEUSDT, RPLUSDT, RSRUSDT, RUNEUSDT, RVNUSDT, SAFEUSDT
SAGAUSDT, SAHARAUSDT, SANDUSDT, SANTOSUSDT, SAPIENUSDT, SCRUSDT, SEIUSDT, SENTUSDT
SFPUSDT, SHELLUSDT, SIGNUSDT, SIRENUSDT, SKLUSDT, SKRUSDT, SKYAIUSDT, SKYUSDT
SLPUSDT, SLXUSDT, SNXUSDT, SOLUSDT, SOLVUSDT, SOMIUSDT, SONICUSDT, SOONUSDT
SOPHUSDT, SPACEUSDT, SPELLUSDT, SPKUSDT, SPORTFUNUSDT, SPXUSDT, SQDUSDT, SSVUSDT
STABLEUSDT, STARUSDT, STBLUSDT, STEEMUSDT, STOUSDT, STRKUSDT, STXUSDT, SUIUSDT
SUNUSDT, SUPERUSDT, SUSDT, SUSHIUSDT, SWARMSUSDT, SXTUSDT, SYNUSDT, SYRUPUSDT
TACUSDT, TAGUSDT, TAIKOUSDT, TAKEUSDT, TAOUSDT, TAUSDT, THETAUSDT, THEUSDT
TIAUSDT, TLMUSDT, TNSRUSDT, TOSHIUSDT, TOWNSUSDT, TRADOORUSDT, TRBUSDT, TREEUSDT
TRIAUSDT, TRUMPUSDT, TRUSTUSDT, TRUTHUSDT, TRXUSDT, TSTUSDT, TURBOUSDT, TURTLEUSDT
TUSDT, TUTUSDT, TWTUSDT, UAIUSDT, UBUSDT, UMAUSDT, UNIUSDT, USDCUSDT
USELESSUSDT, USTCUSDT, USUALUSDT, USUSDT, VANAUSDT, VELODROMEUSDT, VELVETUSDT, VETUSDT
VIRTUALUSDT, VTHOUSDT, VVVUSDT, WALUSDT, WAXPUSDT, WCTUSDT, WETUSDT, WIFUSDT
WLDUSDT, WLFIUSDT, WOOUSDT, WUSDT, XAIUSDT, XANUSDT, XAUTUSDT, XLMUSDT
XMRUSDT, XNYUSDT, XPINUSDT, XPLUSDT, XRPUSDT, XTZUSDT, XVGUSDT, XVSUSDT
YBUSDT, YFIUSDT, YGGUSDT, ZAMAUSDT, ZBTUSDT, ZECUSDT, ZENUSDT, ZEREBROUSDT
ZESTUSDT, ZETAUSDT, ZILUSDT, ZKCUSDT, ZKPUSDT, ZKUSDT, ZORAUSDT, ZROUSDT
ZRXUSDT, 哈基米USDT, 币安人生USDT, 我踏马来了USDT, 牛来USDT, 龙虾USDT
```

## 12. Sınırlar ve varsayımlar

- Emir defteri derinliği, kısmi dolum ve likidite şokları modellenmez; kayma sabit 1bp varsayılır. Gerçek kayma, özellikle düşük likiditeli altcoinlerde daha yüksek olur.
- Marj/limit koşulları ve tasfiye yoktur (1× kaldıraç).
- Veri setindeki 526 güncel kontrat kapsanır; dönem içinde delist olan kontratlar dahil değildir (hayatta kalma etkisi).
- Yeni listelenen coinlerin ilk mumları ve düşük likidite dönemleri **gerçek** ama uç sonuçlar üretir (ör. ilk saatlerde ±%1000 barlar). Bu yüzden birçok indikatörde medyan işlem getirisi ortalamadan daha iyidir; dağılım grafikleri ve medyan çizgisi bu nedenle panoda vurgulanır.
- 1w diliminde bar sayısı azdır (dönem ≈ 4 yıl / ~210 hafta); bu dilimin istatistikleri diğerlerine göre daha gürültülüdür. Ayrıca yeni listelenen kontratlarda haftalık ısınma penceresi işlem üretmeye yetmeyebilir; bu hücreler ısı tablosunda boş görünür ve ilgili zaman diliminin toplamlarına katkı vermez (sıfır işlemli semboller ortalama ve dağılım dışında bırakılır).
- Sonuçlar geçmiş veriye dayanır; **gelecek getiriyi garanti etmez ve yatırım tavsiyesi değildir**.

## 13. Yeniden üretim

```bash
python tools/bt/prep-525.py  # 1m arşivinden 525 sembollük veri seti üretir (bt525)
node tools/bt/run.mjs        # tüm backtestleri yeniden üretir (tüm semboller, 10 işçi)
node tools/bt/report.mjs     # bu raporu yeniden oluşturur
npm run validate           # içerik + katalog + çıktı doğrulaması
npm run bt:qa              # pano uçtan uca testi (45 kontrol)
```

---

*İndikatör Akademi — Backtest Raporu · 2026-12-02 · Eğitim amaçlıdır; yatırım tavsiyesi değildir.*
