# Chosen 1m backtest sonuçları

29 Kasım 2026 Chosen listesindeki 45 kombinasyon. Sinyaller stratejinin zaman diliminde hesaplandı. Giriş ve çıkış fiyatları D:/1mDataBinance/1m verisinden alındı. Mevcut fiyat stopları giriş dakikasından itibaren 1m high/low üzerinden izlendi. Fibonacci ve Order Block stopu sinyal kapanışında sabitlendi, Wyckoff sweep low/high seviyeleri stopa bağlandı.

Her ölçümde eski düzeltilmiş dashboard → yeni 1m sırası kullanıldı. Getiriler işlem başına ortalama net yüzdedir. Kayıtlar seçili kombinasyonlara ait tarihsel backtest sonuçlarıdır.

| Chosen | Strateji | Filtre | TF | İşlem | All Getiri % | 2026 All Getiri % |
|---:|---|---|---|---:|---:|---:|
| 1 | %B Aşırılık Dönüşü | Korku + hacim patlaması | 4h | 10.932 → 10.954 | 1,6158 → 1,4722 | 1,4956 → 1,3724 |
| 2 | %B Aşırılık Dönüşü | RSI > 70 (zirve) | 1d | 405 → 405 | 11,6420 → 11,4212 | 37,6983 → 37,3267 |
| 3 | %B Aşırılık Dönüşü | RSI > 70 (zirve) | 1h | 11.368 → 11.476 | 0,5082 → 0,4192 | 0,4725 → 0,3498 |
| 12 | Bollinger Ortalamaya Dönüş (20, 2) | Korku + hacim patlaması | 4h | 10.934 → 10.956 | 1,6137 → 1,4701 | 1,4934 → 1,3702 |
| 13 | Bollinger Ortalamaya Dönüş (20, 2) | RSI > 70 (zirve) | 1d | 406 → 406 | 11,5877 → 11,3674 | 37,6983 → 37,3267 |
| 14 | Bollinger Ortalamaya Dönüş (20, 2) | RSI > 70 (zirve) | 1h | 11.371 → 11.479 | 0,5086 → 0,4197 | 0,4766 → 0,3539 |
| 17 | CCI Aşırılık Dönüşü (20) | RSI > 70 (zirve) | 1h | 3.496 → 3.541 | 0,4251 → 0,3209 | 0,8562 → 0,6615 |
| 18 | CCI Aşırılık Dönüşü (20) | RSI > 70 (zirve) | 4h | 642 → 644 | 2,0141 → 2,0054 | 4,8687 → 4,6576 |
| 21 | DPO Sıfır Kesişimi (20) | RSI > 70 (zirve) | 1d | 2.197 → 2.200 | 6,4700 → 6,1913 | 19,1149 → 17,9914 |
| 22 | DPO Sıfır Kesişimi (20) | RSI > 70 (zirve) | 4h | 13.562 → 13.601 | 0,6848 → 0,5890 | 1,6949 → 1,5323 |
| 24 | Fibonacci 1,618 Uzantı Hedefli Kırılım | Hacim + ATR bandı | 1d | 191 → 218 | 3,2313 → 1,3512 | 1,5993 → 1,5836 |
| 25 | Fibonacci 1,618 Uzantı Hedefli Kırılım | RSI < 30 (dip) | 15m | 13 → 3 | 1,1727 → 0,0876 | 0,6728 → 0,5007 |
| 26 | Fisher Dönüşü (10) | BTC yönü + hacim patlaması | 4h | 3.240 → 3.253 | 2,2318 → 2,1322 | 3,2781 → 3,1593 |
| 27 | Fisher Dönüşü (10) | RSI > 70 (zirve) | 1h | 1.424 → 1.453 | 0,7193 → 0,5055 | 1,2995 → 0,9485 |
| 72 | Hacim Osilatörü Sıfır Kesişimi (5,20) | RSI < 30 (dip) | 4h | 17.133 → 17.142 | 0,3274 → 0,3484 | 0,4267 → 0,4597 |
| 73 | Klasik Pivot (PP/S1/R1) Sekmesi | Hacim + ATR bandı | 5m | 95.475 → 95.477 | 0,3934 → 0,3786 | 0,3867 → 0,3710 |
| 74 | Klasik Pivot (PP/S1/R1) Sekmesi | RSI aşırı + funding lehte | 1h | 10.505 → 5.484 | 0,6422 → 0,6664 | 0,8274 → 0,9451 |
| 75 | Klasik Pivot (PP/S1/R1) Sekmesi | RSI aşırı + funding lehte | 4h | 7.056 → 3.692 | 0,9874 → 0,9268 | 0,9997 → 0,8482 |
| 76 | Kripto Korku Endeksi Rejim Anahtarı (yaklaşım) | RSI < 30 (dip) | 4h | 2.027 → 2.032 | 2,6505 → 2,7673 | 0,5273 → 0,8746 |
| 77 | Likidite Süpürme + Geri Alım | ADX > 25 (trend) | 1d | 11.969 → 12.124 | 2,2909 → 2,1576 | 4,0793 → 3,7587 |
| 78 | Likidite Süpürme + Geri Alım | Hacim > 1,5× ortalama | 4h | 68.490 → 69.413 | 0,3343 → 0,2936 | 0,4412 → 0,3808 |
| 80 | MFI Aşırılık Dönüşü (14) | RSI > 70 (zirve) | 15m | 19.848 → 20.242 | 0,6414 → 0,5595 | 0,9074 → 0,7758 |
| 81 | MFI Aşırılık Dönüşü (14) | RSI > 70 (zirve) | 1h | 5.457 → 5.497 | 1,9154 → 1,6578 | 2,6302 → 2,2683 |
| 82 | MFI Aşırılık Dönüşü (14) | RSI > 70 (zirve) | 4h | 1.456 → 1.460 | 7,8033 → 7,1444 | 11,5617 → 10,2225 |
| 83 | NVI + EMA(200) Trendi | ADX > 25 (trend) | 4h | 30.722 → 30.814 | 2,4914 → 2,3674 | 4,8658 → 4,5353 |
| 84 | NVI + EMA(200) Trendi | Korku + hacim patlaması | 1h | 17.764 → 17.795 | 0,8546 → 0,7918 | 0,6921 → 0,6113 |
| 85 | Order Block Geri Testi (yaklaşım) | Korku + hacim patlaması | 1d | 394 → 408 | 4,5990 → 5,7894 | 4,4788 → 6,0344 |
| 89 | Pin Bar / Çekiç Dönüşü | RSI > 70 (zirve) | 1d | 1.042 → 1.045 | 7,0779 → 6,8062 | 17,2562 → 16,3622 |
| 90 | Pin Bar / Çekiç Dönüşü | RSI > 70 (zirve) | 4h | 6.664 → 6.679 | 0,8461 → 0,7517 | 2,4487 → 2,2828 |
| 93 | RSI Aşırılık Dönüşü (14) | ADX > 25 + EMA50 yönü | 15m | 327 → 513 | 1,5083 → 0,9379 | 1,4401 → 1,2123 |
| 94 | RSI Aşırılık Dönüşü (14) | EMA50 yönü + saat filtresi | 1h | 80 → 98 | 3,5592 → 2,8650 | 7,0345 → 6,0907 |
| 102 | StochRSI Kesişimi (0,2/0,8) | Hacim > 1,5× ortalama | 1h | 7.423 → 7.480 | 5,1745 → 5,0191 | 9,7327 → 9,4077 |
| 103 | StochRSI Kesişimi (0,2/0,8) | RSI > 70 (zirve) | 15m | 653 → 665 | 3,8333 → 3,6178 | 9,2006 → 8,8670 |
| 104 | StochRSI Kesişimi (0,2/0,8) | RSI > 70 (zirve) | 5m | 1.985 → 3.152 | 1,7329 → 1,0020 | 3,1606 → 2,1001 |
| 105 | Stokastik Kesişimi (14,3,3) | RSI > 70 (zirve) | 1h | 8.278 → 8.329 | 0,9938 → 0,8308 | 1,2552 → 1,0740 |
| 106 | Stokastik Kesişimi (14,3,3) | RSI > 70 (zirve) | 4h | 2.410 → 2.417 | 3,4340 → 3,1131 | 5,5835 → 5,1795 |
| 108 | Ultimate Oscillator Dönüşü | Hacim + ATR bandı | 5m | 98.403 → 98.406 | 0,4602 → 0,4401 | 0,7401 → 0,6995 |
| 109 | Ultimate Oscillator Dönüşü | RSI > 70 (zirve) | 15m | 17.835 → 18.440 | 1,7064 → 1,5271 | 2,0596 → 1,8120 |
| 110 | Ultimate Oscillator Dönüşü | RSI > 70 (zirve) | 1h | 4.833 → 4.895 | 5,6261 → 5,3132 | 8,0514 → 7,4377 |
| 111 | VWAP Üstü/Altı + Hacim Filtresi | BTC yükseliş trendi | 4h | 95.587 → 96.053 | 0,7289 → 0,7397 | 0,5562 → 0,5419 |
| 112 | Williams %R Dönüşü (14) | RSI > 70 (zirve) | 1h | 5.281 → 5.423 | 1,5248 → 1,2902 | 2,2835 → 1,9508 |
| 113 | Williams %R Dönüşü (14) | RSI > 70 (zirve) | 4h | 1.712 → 1.717 | 3,7284 → 3,1781 | 5,1647 → 4,5195 |
| 114 | Wyckoff Yay/Spring Dönüşü | RSI > 70 (zirve) | 1h | 7.107 → 16.348 | 0,3785 → 0,0043 | 0,8616 → -0,1931 |
| 115 | Wyckoff Yay/Spring Dönüşü | RSI > 70 (zirve) | 4h | 1.679 → 3.578 | 2,2787 → 0,4770 | 3,7800 → 1,3074 |
| 118 | Zarf Geri Dönüşü (20, %2,5) | Hacim + ATR bandı | 1d | 228 → 228 | 1,4988 → 1,4210 | 3,8401 → 3,8363 |
