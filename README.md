# Toyota Hilux LN106 · Aktarma Organları Simülatörü / Drivetrain Simulator

Teardown skill'i ile kurulmuş, tek dosyalık (offline) etkileşimli 3D simülatör: 3L 2.8 dizel, çift kabin 4×4,
G52 5 ileri şanzıman, iki kademeli dişli tahrikli transfer kutusu, iki parçalı arka şaft, yaprak yaylı rijit ön ve
arka akslar, manuel kilitli poyralar. Arayüz Türkçe veya İngilizce (tarayıcı diline göre, sağ üstten değiştirilebilir).

Built with the teardown skill: one offline HTML page, every readout driven by the same model that moves the parts.

## Yayın · Live

- Simülatör · simulator: https://mgurevin.github.io/vis-ln106/
- Film sayfası (kaydedilen tur) · recorded tour page: https://mgurevin.github.io/vis-ln106/film.html
- Video (720p, 42 s): https://mgurevin.github.io/vis-ln106/ln106-720p.mp4

`docs/` GitHub Pages'in yayımladığı derlenmiş kopyadır (`index.html` = canlı sayfa, `film.html` = film sayfası).
Yeniden derledikten sonra güncellemek için · refresh after a rebuild:

```bash
cp teardown-out/dist/ln106-live.html docs/index.html && cp teardown-out/dist/ln106-film.html docs/film.html
```

## Kullanım · Use

**Dil:** sayfa tarayıcı diline göre Türkçe ya da İngilizce açılır (seçim hatırlanır); sağ üstteki TR | EN anahtarı değiştirir. Arayüz tek dilde yazılır; parça adları ve açıklamalar her iki dilde `parts-info.js` / `wheelend.js` / `kin.js` içinde tutulur.

**Seçim ve DETAY:** parçalara tıklayarak birden fazla parça seçin (çipler alt ortada birikir), **GRUBU SEÇ** o görünümün bütün parçalarını (örn. ön aks: kovan, diferansiyel, rulmanlar, şimler, cıvatalar, teker uçları) seçer, **DETAY** yalnızca seçili parçaların olduğu bir pencere açar: sürükleyerek döndürün, Shift+sürükle/sağ tuş ile kaydırın, tekerlekle yakınlaşın; yanda her parçanın açıklaması ve parça numarası (OE/Koyo/muadil; bilinmeyenler için EPC uyarısı) listelenir. Klavye: A grubu seç, D detay, ESC kapat/temizle.

**Her parça tıklanabilir:** 3D sahnede motor, debriyaj, şanzıman dişlileri, senkromeçler, transfer bilezikleri, şaft mafsalları, ayna/mahruti/istavroz, yaylar, şasi ve teker ucu parçalarının her birine tıklayın; parça kırmızı yanar, etiketi çıkar ve alt ortadaki kart ne işe yaradığını seçili dilde anlatır (`parts-info.js`). İmleç bir parçanın üzerine gelince adı görünür. Aynı parçaya tekrar tıklamak ya da ESC kartı kapatır.

Canlı sayfada bir lastiğe tıklayın ya da **TEKER UCU** düğmelerinden birini seçin: o teker ucu izole olur, sağda **PARÇALAR** listesi açılır (dıştan içe). **PATLATILMIŞ** parçaları aks ekseni boyunca ayırır, listedeki bir satır parçayı kırmızı vurgular ve etiketler, **FREN** balataları/pabuçları sıkar, **POYRA KİLİTLİ/SERBEST** kavrama bileziğini kaydırır, **CAM** kampana, aks başı küresi, poyra gövdesi, lastik ve jantı saydamlaştırır. Klavye: 1-9 kameralar, W teker değiştir, X patlat, G cam, B fren, I izole, L etiket, boşluk duraklat.

## Derleme · Build

```bash
node ~/.claude/skills/teardown/sims/build.mjs ./sims/ln106-live ./sims/ln106-film
```

Çıktılar `teardown-out/dist/ln106-live.html` (sürülen sayfa) ve `ln106-film.html` (kaydedilen tur).
Sayfayı tarayıcıda açmak için bu klasörden `python3 -m http.server 8765 --directory teardown-out/dist`.

## Dosyalar · Files

| | |
|---|---|
| `sims/ln106-shared/kin.js` | Gerçek sayılar tek kaynakta: 3L tork eğrisi, G52 oranları ve diş sayıları, transfer, 4.300 diferansiyel, 205R16; şaft kaskadı; sürüş döngüsü. |
| `sims/ln106-shared/truck.js` | Geometri (metre): motor, debriyaj, şanzıman, transfer, şaftlar, akslar, şasi, hayalet gövde. `update(st)` pozlar. |
| `sims/ln106-shared/parts-info.js` | Her parçanın işlevi (TR/EN) ve bilinen parça numaraları. |
| `sims/ln106-shared/detail.js` | DETAY penceresi: seçili parçaların kendi sahnesi, orbit/pan/zoom, açıklama listesi. |
| `sims/ln106-shared/i18n.js` | Dil seçimi (tarayıcı dili, TR/EN anahtarı). |
| `sims/ln106-shared/wheelend.js` | Teker uçları, parça parça (ön: Birfield, kingpin yatakları, aks başı, mil ucu, konik rulmanlar, poyra, Ø302 havalı disk, 4 pistonlu kaliper ve balatalar, somun takımı, Aisin kilitli poyra iç mekanizması; arka: yarı yüzer aks mili, bilyalı rulman, tutucu bilezik, keçe, fren tablası, pabuçlar, fren merkezi, yaylar, ayar çarkı, el freni, Ø295 kampana). Her parça adlı, patlatılabilir, vurgulanabilir. |
| `sims/ln106-shared/stage.js` | Stüdyo, kayan yol, gölgeler, GTAO. |
| `sims/ln106-shared/console.js` | 1600×900 tek dilli (TR ya da EN) konsol: hız/devir, oran tablosu, güç akışı, sürücü paneli, motor ve hız grafikleri, düğmeler, etiketler. |
| `sims/ln106-shared/film.js` | Operatör script'i, açı tabloları, kameralar, etiket yerleşimi, imleç. |
| `sims/ln106-shared/live.js` | Etkileşimli sayfa: otomatik tur, manuel sürüş (vites, aralık, poyra, gaz), kamera/kesit/katman düğmeleri. |
| `sims/ln106-shared/score.py` | Filmin sesi (ateşleme vuruşları, debriyaj, tıklar). |
| `sims/ln106-shared/timeline.mjs` | `ln106-film/timeline.json` ve `sample.json` üretir. |
| `sims/ln106-shared/fonts.mjs` | Türkçe karakterler için latin-ext font alt kümelerini `style.css` olarak gömer. |

## Film · Video

```bash
node sims/ln106-shared/timeline.mjs
node ~/.claude/skills/teardown/sims/capture.mjs ln106-film --size 1600x900 --dpr 1.2 --out teardown-out/ln106-silent.mp4
python3 ~/.claude/skills/teardown/run_sfx.py sims/ln106-shared/score.py
ffmpeg -y -i teardown-out/ln106-silent.mp4 -i teardown-out/ln106-score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart teardown-out/ln106.mp4
```

## Kaynaklar · Sources

Teker uçları: ön disk Ø302 × 20 havalı, sabit 4 × Ø43 pistonlu kaliper; arka kampana Ø295, pabuç 295 × 50, fren merkezi Ø22.2 çift piston; konik rulmanlar 50×82 / 45×73, kingpin 17×47; arka bilyalı rulman 40×90×23; Aisin manuel poyra (kadran-kam, kapak, baskı yayı, dış dişli kavrama bileziği, iç dişli gövde, iç göbek).

Katalog/forum doğrulaması: G52 oranları 3.928 / 2.333 / 1.451 / 1.000 / 0.851 / R 4.743; transfer düşük 2.277;
diferansiyel 43:10 (4.300) ön ve arka, 8"; dingil mesafesi 2840 mm; 3L EEC 64 kW (87 PS) @3800, 178 Nm @2400
(JIS: 91 PS / 188 Nm); debriyaj diski 236 mm; iki parçalı arka şaft (askı yataklı); manuel serbest poyra.
Şanzıman ve transfer diş sayıları katalog oranlarını üç ondalıkta veren seçimlerdir, fabrika verisi değildir.
