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

**Şanzıman (G52), topuza kadar:** **ŞANZIMAN** kamerasında (tuş 6) sağda 63 parçalık **PARÇALAR** listesi açılır, önden arkaya: ön rulman kapağı, contası, keçesi; giriş mili ve rulmanı; 3-4 ve 1-2 senkromeç göbekleri, bilezikleri, pirinç halkaları, kamaları ve yayları; 3., 2., 1. vites dişlileri iğneli rulmanları, baskı pulları ve segmanlarıyla; ana mil, orta rulmanı ve tespit plakası; ana mile presli 5. vites dişlisi; ara mil dişli bloğu ve ara gövdedeki 5. vites takımı (boşta dönen 47 dişli, freze göbeği No.5, No.3 bileziği, halkası); kayan geri vites ara dişlisi ve mili; gövde, ara gövde, FIPG/conta, cıvatalar, tapalar, müşir, takoz; üç çatal mili, çatallar, pimler, başlıklar, kilit bilyaları, kilitleme pimleri, geri vites başlığı ve kolu; kol yuvası, contası, küresel yatak, kapak ve yay, iç körük, vites kolu, konsol körüğü ve topuz. Düzen gerçek G52'dir: geri vites dişlisi 1-2 bileziğinin üzerindedir, ara dişli R'de kayarak ona girer; 5. vites ara mil tarafında kilitlenir. Vites değişince bilezik, çatal, çatal mili ve kol birlikte hareket eder; **PATLATILMIŞ** şanzımanı milleri boyunca açar. Her parçanın kartında işlevi ve Toyota EPC parça numarası (LN106R, → eskiyen numara, … seçmeli kalınlık) vardır; numaralar `gearbox-info.js` içindedir ve şasi numarasıyla doğrulanmalıdır.

In the **GEARBOX** camera (key 6) a 63-part list opens, front to back, down to the shift knob; the layout follows the real G52 (reverse teeth on the 1-2 sleeve with a sliding idler, 5th synchronised on the countershaft) and every card carries the Toyota EPC number for the LN106R.

**Transfer (RF1A), topuza kadar:** **TRANSFER** kamerasında (tuş 7) sağda 58 parçalık **PARÇALAR** listesi açılır, önden arkaya: ana mil ucundaki 23 dişli giriş dişlisi, rulmanı, segmanları ve pilot iğneli rulmanı; çıkış mili üzerinde işlenmiş yüksek-düşük göbeği ve bileziği, iğneli rulmanlı 47 dişli arazi dişlisi, ara bilezikler ve segmanlar; çıkış mili, orta ve arka rulmanları; 4WD göbeği ve bileziği, boşta dönen 30 dişli tahrik dişlisi, yağ pompası vidası, kilometre saati tahrik (6 diş) ve sürülen (19 diş) dişlileri, arka keçeler ve flanş; iki rulmanlı tek parça ara dişli (39/35 diş) ve takırtı önleyici yardımcı dişlileri; 36 dişli avara dişlisi ve rulmanları; mille tek parça ön tahrik dişlisi, rulmanları, keçeleri ve ön flanş; gövde, uzatma gövdesi, contalar, cıvata ve pimler, rulman tutucuları, gövde kapağı, PTO kapağı, yağ boruları, tapalar, 4WD müşiri; iki çatal mili, çatallar, pimler, başlıklar, kilit bilyaları, kilitleme pimi, iç manivela; kol yuvası, contası, küresel yatak, kapak ve yay, iç körük, transfer kolu, konsol körüğü ve topuz. Tek kol dört konumu sürer: 2H · 4H · N · 4L; kolun ucu bir manivela üzerinden iki çatal milinin kayıplı yuvalı başlıklarını yürütür, 2H→4H yalnızca 4WD bileziğini, 4H→4L yalnızca yüksek-düşük bileziğini kaydırır. **PATLATILMIŞ** transferi milleri boyunca açar. Her kartta işlev ve Toyota EPC parça numarası vardır (`transfer-info.js`).

In the **TRANSFER** camera (key 7) a 58-part list opens, front to back, down to the transfer lever knob; the layout follows the real RF1A (counter and idler gears on ball bearings, the high-low hub machined on the output shaft, anti-rattle sub-gears, a screw oil pump with supply pipes) and every card carries the Toyota EPC number for the LN106R.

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
| `sims/ln106-shared/gearbox.js` · `gearbox-info.js` | G52 şanzıman parça parça (63 parça, `g:` anahtarları): miller, dişliler, senkromeçler, kayan geri vites ara dişlisi ve kolu, gövdeler, çatal milleri, kilitler, vites kolu yuvasından topuza; vites kinematiği (`shiftPose`) ve patlatma. Açıklamalar ve EPC parça numaraları `gearbox-info.js`. |
| `sims/ln106-shared/transfer.js` · `transfer-info.js` | RF1A transfer parça parça (58 parça, `t:` anahtarları): giriş dişlisi, çıkış mili yığını, ara dişli ve yardımcı dişliler, avara, mille tek parça ön tahrik dişlisi, gövdeler, yağ pompası vidası ve boruları, çatal milleri, kilitler, iç manivela, kol yuvasından topuza; kademe kinematiği (`railsAt`) ve patlatma. Açıklamalar ve EPC numaraları `transfer-info.js`. |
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
G52 ve RF1A transfer parça numaraları Toyota EPC'nin LN106R-PRMRS listesinden (Aralık 2026; transfer grupları 3608–3611 ve 3304, 1988–1997 üretim tarihlerinde okunup birleştirildi); sonradan değişen numaralar "→" ile verilir. Doğrulanamayanlar: fabrika diş sayıları, yağ hacimleri, konsol körüğü, kapak/yay ve cıvata numaraları, soldan direksiyon transfer kolu numarası, transfer havalandırması, 33309B/C flanşlarının ön/arka ataması; transferin iç manivelası modelin çözümüdür, EPC ayrı parça saymaz.
Şanzıman ve transfer diş sayıları katalog oranlarını üç ondalıkta veren seçimlerdir, fabrika verisi değildir.
