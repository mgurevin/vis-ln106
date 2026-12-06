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

**Dil:** sayfa tarayıcı diline göre Türkçe ya da İngilizce açılır (seçim hatırlanır); sağ üstteki TR | EN anahtarı değiştirir. Arayüz tek dilde yazılır; parça adları ve açıklamalar her iki dilde `parts-info.js` (ve modüllerin `*-info.js` dosyaları) / `wheelend.js` / `kin.js` içinde tutulur.

**Seçim ve DETAY:** parçalara tıklayarak birden fazla parça seçin (çipler alt ortada birikir), **GRUBU SEÇ** o görünümün bütün parçalarını (örn. ön aks: kovan, diferansiyel, rulmanlar, şimler, cıvatalar, teker uçları) seçer, **DETAY** yalnızca seçili parçaların olduğu bir pencere açar: sürükleyerek döndürün, Shift+sürükle/sağ tuş ile kaydırın, tekerlekle yakınlaşın; yanda her parçanın açıklaması ve parça numarası (OE/Koyo/muadil; bilinmeyenler için EPC uyarısı) listelenir. Klavye: A grubu seç, D detay, ESC kapat/temizle.

**Her parça tıklanabilir:** 3D sahnede motor, debriyaj, şanzıman dişlileri, senkromeçler, transfer bilezikleri, şaft mafsalları, ayna/mahruti/istavroz, yaylar, şasi ve teker ucu parçalarının her birine tıklayın; parça kırmızı yanar, etiketi çıkar ve alt ortadaki kart ne işe yaradığını seçili dilde anlatır (`parts-info.js`). İmleç bir parçanın üzerine gelince adı görünür. Aynı parçaya tekrar tıklamak ya da ESC kartı kapatır.

**Şanzıman (G52), topuza kadar:** **ŞANZIMAN** kamerasında (tuş 6) sağda 64 parçalık **PARÇALAR** listesi açılır, önden arkaya: ön rulman kapağı, contası, keçesi; giriş mili ve rulmanı; 3-4 ve 1-2 senkromeç göbekleri, bilezikleri, pirinç halkaları, kamaları ve yayları; 3., 2., 1. vites dişlileri iğneli rulmanları, baskı pulları ve segmanlarıyla; ana mil, orta rulmanı ve tespit plakası; ana mile presli 5. vites dişlisi; ara mil dişli bloğu ve ara gövdedeki 5. vites takımı (boşta dönen 47 dişli, freze göbeği No.5, No.3 bileziği, halkası); kayan geri vites ara dişlisi ve mili; gövde, ara gövde, FIPG/conta, cıvatalar, tapalar, müşir, takoz; üç çatal mili, çatallar, pimler, başlıklar, kilit bilyaları, kilitleme pimleri, geri vites başlığı ve kolu; kol yuvası, contası, küresel yatak, kapak ve yay, iç körük, vites kolu, konsol körüğü ve topuz. Düzen gerçek G52'dir: geri vites dişlisi 1-2 bileziğinin üzerindedir, ara dişli R'de kayarak ona girer; 5. vites ara mil tarafında kilitlenir. Vites değişince bilezik, çatal, çatal mili ve kol birlikte hareket eder; **PATLATILMIŞ** şanzımanı milleri boyunca açar. Her parçanın kartında işlevi ve Toyota EPC parça numarası (LN106R, → eskiyen numara, … seçmeli kalınlık) vardır; numaralar `gearbox-info.js` içindedir ve şasi numarasıyla doğrulanmalıdır.

In the **GEARBOX** camera (key 6) a 63-part list opens, front to back, down to the shift knob; the layout follows the real G52 (reverse teeth on the 1-2 sleeve with a sliding idler, 5th synchronised on the countershaft) and every card carries the Toyota EPC number for the LN106R.

**Transfer (RF1A), topuza kadar:** **TRANSFER** kamerasında (tuş 7) sağda 60 parçalık **PARÇALAR** listesi açılır, önden arkaya: ana mil ucundaki 23 dişli giriş dişlisi, rulmanı, segmanları ve pilot iğneli rulmanı; çıkış mili üzerinde işlenmiş yüksek-düşük göbeği ve bileziği, iğneli rulmanlı 47 dişli arazi dişlisi, ara bilezikler ve segmanlar; çıkış mili, orta ve arka rulmanları; 4WD göbeği ve bileziği, boşta dönen 30 dişli tahrik dişlisi, yağ pompası vidası, kilometre saati tahrik (6 diş) ve sürülen (19 diş) dişlileri, arka keçeler ve flanş; iki rulmanlı tek parça ara dişli (39/35 diş) ve takırtı önleyici yardımcı dişlileri; 36 dişli avara dişlisi ve rulmanları; mille tek parça ön tahrik dişlisi, rulmanları, keçeleri ve ön flanş; gövde, uzatma gövdesi, contalar, cıvata ve pimler, rulman tutucuları, gövde kapağı, PTO kapağı, yağ boruları, tapalar, 4WD müşiri; iki çatal mili, çatallar, pimler, başlıklar, kilit bilyaları, kilitleme pimi, iç manivela; kol yuvası, contası, küresel yatak, kapak ve yay, iç körük, transfer kolu, konsol körüğü ve topuz. Tek kol dört konumu sürer: 2H · 4H · N · 4L; kolun ucu bir manivela üzerinden iki çatal milinin kayıplı yuvalı başlıklarını yürütür, 2H→4H yalnızca 4WD bileziğini, 4H→4L yalnızca yüksek-düşük bileziğini kaydırır. **PATLATILMIŞ** transferi milleri boyunca açar. Her kartta işlev ve Toyota EPC parça numarası vardır (`transfer-info.js`).

In the **TRANSFER** camera (key 7) a 58-part list opens, front to back, down to the transfer lever knob; the layout follows the real RF1A (counter and idler gears on ball bearings, the high-low hub machined on the output shaft, anti-rattle sub-gears, a screw oil pump with supply pipes) and every card carries the Toyota EPC number for the LN106R.

**Debriyaj, volandan pedala:** **DEBRİYAJ** kamerasında (tuş 5) sağda 31 parçalık **PARÇALAR** listesi açılır: volan, dişli çemberi ve cıvataları; pilot rulmanı; disk balataları, disk plakası, yaylı göbek ve burulma yayları (disk komple Ø236); baskı plakası, diyafram yayı ve kapak sacı (baskı komple) ile cıvataları; baskı rulmanı, göbeği ve klipsleri; çatal, mesnedi ve körüğü; debriyaj muhafazası, cıvataları, pimleri ve takviyeleri, alt kapak; alt merkez (çalıştırma silindiri), itme çubuğu, hava alma vidası ve cıvataları; esnek hortum ve sol şasi kirişindeki braketi; borular; torpido duvarındaki üst merkez, deposu ve itme çubuğu; pedal ve dönüş yayı (pedal, PEDALLAR görünümündeki askı braketinin fren pedalıyla ortak mili üzerindedir). Soldan direksiyon düzeni: pedal ve üst merkez sürücü tarafında (x −0.53), alt merkez muhafazanın sol duvarına dökülmüş bir yuvaya cıvatalı, krankın arka flanşı volanın önünde. Vites değişince pedal basılır, üst merkezin itme çubuğu girer, alt merkez çatalı iter, baskı rulmanı diyaframın parmaklarına yüklenir ve disk serbest kalır; **PATLATILMIŞ** yığını krank ekseni boyunca açar. Hidrolik hat EPC sırasıyladır: üst merkez → boru No.1 → şasideki hortum → boru No.2 → alt merkez. Her kartta işlev ve Toyota EPC numarası vardır (`clutch-info.js`).

In the **CLUTCH** camera (key 5) a 31-part list runs from the flywheel to the pedal (Ø236 disc, diaphragm cover, release bearing, fork, release cylinder on its housing boss, hose on the left rail, tubes, master cylinder on the firewall, pedal on the shared pedal shaft); a gear change presses the pedal and the whole linkage moves.

**Pedallar, fren hattı ve gaz teli:** **PEDALLAR** kamerasında (tuş P) 24 parçalık liste açılır, duvardan aksa: torpido duvarı, pedal tabanı ve döşeme (saydam bağlam paneli, şanzıman tüneli kesiğiyle); pedal askı braketi ve debriyaj-fren pedallarının ortak mili; fren pedalı, geri getirme yayı ve tamponu, fren lambası müşiri; takviye itme çubuğu ve çatalı; vakum servo (takviye) ve çek valfi, alternatörün arkasındaki vakum pompasına giden vakum hortumu; tandem fren merkezi ve seviye müşirli deposu; ön fren boruları (sol kirişteki 3 yollu, ön traversin arkasından sağ kirişe), ön esnek hortumlar ve aks braketleri, kaliper boruları; arka boru sol kiriş boyunca LSPV'ye, yük algılayan oransal valf (LSPV) ve aks kovanına inen yayı, traversin altından aksa inen arka hortum, aks üstünde tee'den iki tekerlek silindirine giden borular; gaz pedalı ve askısı, torpido duvarındaki gaz bağlantısı (manivela) ve ara çubuğu, gaz teli (kılıf ve iç tel) ve enjeksiyon pompasındaki tel desteği ile gaz kolu. Fren pedalı sürüş döngüsünün FREN fazında ve **FREN** düğmesiyle basılır (itme çubuğu takviyeye girer), gaz pedalı motor devriyle iner (ara çubuk, manivela, tel ve pompa kolu birlikte hareket eder). **PATLATILMIŞ** pedal kutusunu açar. Her kartta işlev ve Toyota EPC numarası vardır (`pedals-info.js`; pedal, braket ve takviye satırları sağdan direksiyon).

In the **PEDALS** camera (key P) a 24-part list runs from the firewall to the axles: pedal bracket and shared shaft, brake pedal with its spring and stop-lamp switch, booster rod, vacuum booster, vacuum hose and pump, tandem master cylinder and reservoir, front tubes, hoses and caliper tubes, rear tube, LSPV with its spring, rear hose and axle tubes, accelerator pedal, link, cable and the support on the injection pump; the brake pedal goes down with the BRAKE button and the accelerator with engine rpm.

**Şaftlar, transferden akslara:** **ŞAFTLAR** kamerasında (tuş 8) 27 parçalık liste açılır. Arka şaft çift kabinde iki parçadır: transfer flanşındaki flanş çatalı ve kardan mafsalı No.1, ara şaft, askı yatağı (kapalı bilyalı rulman, kapakları, kauçuk takozu, braketi ve cıvataları; şasi traversine asılır), orta flanş, mafsal No.2, kayar mafsal manşonu ve toz kapağı, arka şaft, mafsal No.3 ve mahruti flanşına oturan flanş çatalı, flanş cıvataları ve balans ağırlıkları. Ön şaft tek parçadır: transfer ön flanşındaki flanş çatalı, kayar mafsal (transfer tarafında) ve toz kapağı, boru, ön mahruti flanşındaki çatal ve mafsalı, kayar mafsal muhafazası. Flanş çatalları karşı flanşın ekseninde düz oturur, eğimi kardan mafsalları alır; askı yatağı transfer flanşı ile mahruti flanşını birleştiren doğru üzerindedir. Numaralar `propshaft-info.js` içindedir (istavroz takımı 04371-35031 → 35050).

In the **PROP SHAFTS** camera (key 8) a 27-part list covers the two-piece rear shaft (three universal joints, centre bearing on a crossmember, slip joint) and the one-piece front shaft; the flange yokes sit flat on their mating flanges and the universal joints take the angles.

**Akslar, flanştan kovana:** **ARKA AKS** (tuş 9) 31, **ÖN AKS** (tuş 0) 34 parçalık liste açar. Üçüncü parça (taşıyıcı) iki aksta aynıdır: mahruti flanşı, somunu, saptırıcı ve keçesi; iç ve dış konik mahruti rulmanları, ara parçası ve ayar şimi; 9 dişli hipoid mahruti ve 41 dişli ayna (41:9 = 4.556, takım 41201-29536); diferansiyel kafesi, aks (yan) dişlileri ve pulları, istavroz dişlileri, pulları, mili ve kilit pimi; yan rulmanlar, ayar somunları ve kilitleri, rulman kepleri; taşıyıcı dökümü, contası, saplama ve somunları. Arka: banjo kovanı (42110-35410), havalık, dolum ve boşaltma tapaları. Ön: taşıyıcı 180° çevrilmiştir (mahruti arkadan girer, ayna solda), kovan sağa kaymıştır; sol (uzun) ve sağ (kısa) iç aks milleri segmanlarıyla, boru uçlarındaki keçeler, havalık ve tapalar. **PATLATILMIŞ** taşıyıcıyı kovandan çıkarır ve yığını mahruti ekseni boyunca açar. Numaralar `axle-info.js` içindedir.

The **REAR AXLE** (key 9) and **FRONT AXLE** (key 0) cameras list 30 and 33 parts: the shared 8-inch third member (41:9 = 4.556 hypoid set, differential case, side and spider gears, side bearings, adjusting nuts, caps, carrier), the banjo housing and plugs behind, and in front the offset housing with its long left and short right inner shafts and seals.

**Yağ, gres ve tapalar:** Her yağ hacmi **CAM** görünümünde kehribar bir gövde olarak kendi seviyesinde görünür ve listeden seçilir: şanzıman yağı (dolum tapası hizası; el kitabı aktarımı 3.9 L, başka listelerde 2.2–2.4 L), transfer yağı (1.6 L), arka ve ön diferansiyel yağı (banjo ve borularda; ön 2.3 L, arka LN105 listesine göre 2.2 L), aks başı küresindeki gres dolgusu ve karterdeki motor yağı (5.3 L). Tapalar: şanzıman ve transferde dolum/boşaltma tapaları (24 mm altıgen) ve havalıklar (şanzımanda kol yuvasında, transferde gövde üstünde), akslarda dolum/boşaltma tapaları ve havalık, aks başında gres tapası, karterde boşaltma tapası. Motor yağ devresi **MOTOR** görünümünde: karter ve emiş süzgeci, yağ seviye çubuğu ve kılavuzu, dolum kapağı, bloğun yanındaki su soğutmalı yağ soğutucusu ve hortumları, filtre braketi ve kartuş filtre, karter havalandırma hortumu. Hepsinin kartında EPC numarası vardır; **ETİKET** görünümleri tapaları da adlandırır.

**Oil, grease and plugs:** every oil volume shows in the **GLASS** view as an amber body at its level and can be picked from the list: gearbox oil, transfer oil (1.6 L), rear and front differential oil in the banjo and tubes, the grease charge in the swivel ball and the engine oil in the pan (5.3 L). Fill and drain plugs, breathers, the knuckle grease plug and the engine's pan, strainer, dipstick, filler cap, oil cooler with hoses, filter and ventilation hose each carry a card with the EPC number.

Canlı sayfada bir lastiğe tıklayın ya da **TEKER UCU** düğmelerinden birini seçin: o teker ucu izole olur, sağda **PARÇALAR** listesi açılır (dıştan içe). **PATLATILMIŞ** parçaları aks ekseni boyunca ayırır, listedeki bir satır parçayı kırmızı vurgular ve etiketler, **FREN** balataları/pabuçları sıkar, **POYRA KİLİTLİ/SERBEST** kavrama bileziğini kaydırır, **CAM** kampana, aks başı küresi, poyra gövdesi, lastik ve jantı saydamlaştırır. Klavye: 1-9 ve 0 kameralar (genel, yan, alt, motor, debriyaj, şanzıman, transfer, şaftlar, arka aks, ön aks), P pedallar, W teker değiştir, X patlat, G cam, B fren, I izole, L etiket, boşluk duraklat.

## Derleme · Build

```bash
node ~/.claude/skills/teardown/sims/build.mjs ./sims/ln106-live ./sims/ln106-film
```

Çıktılar `teardown-out/dist/ln106-live.html` (sürülen sayfa) ve `ln106-film.html` (kaydedilen tur).
Sayfayı tarayıcıda açmak için bu klasörden `python3 -m http.server 8765 --directory teardown-out/dist`.

## Dosyalar · Files

| | |
|---|---|
| `sims/ln106-shared/kin.js` | Gerçek sayılar tek kaynakta: 3L tork eğrisi, G52 oranları ve diş sayıları, transfer, 41:9 = 4.556 diferansiyel, 205R16; şaft kaskadı; sürüş döngüsü. |
| `sims/ln106-shared/truck.js` | Geometri (metre): motor, debriyaj, pedallar, şanzıman, transfer, şaftlar, akslar, şasi, hayalet gövde. `update(st)` pozlar. Araç çerçevesi x sağ / y yukarı / z ileri; three.js'in sağ el dünyasında +x sol kalacağından kök x'te aynalanır (`root.scale.x = −1`) ve z ekseninde dönen üyelerin açıları işaret değiştirir; kameralar `film.js`'te aynı şekilde aynalanır. |
| `sims/ln106-shared/parts-info.js` | Her parçanın işlevi (TR/EN) ve bilinen parça numaraları. |
| `sims/ln106-shared/gearbox.js` · `gearbox-info.js` | G52 şanzıman parça parça (64 parça, `g:` anahtarları): miller, dişliler, senkromeçler, kayan geri vites ara dişlisi ve kolu, gövdeler, çatal milleri, kilitler, vites kolu yuvasından topuza; vites kinematiği (`shiftPose`) ve patlatma. Açıklamalar ve EPC parça numaraları `gearbox-info.js`. |
| `sims/ln106-shared/transfer.js` · `transfer-info.js` | RF1A transfer parça parça (60 parça, `t:` anahtarları): giriş dişlisi, çıkış mili yığını, ara dişli ve yardımcı dişliler, avara, mille tek parça ön tahrik dişlisi, gövdeler, yağ pompası vidası ve boruları, çatal milleri, kilitler, iç manivela, kol yuvasından topuza; kademe kinematiği (`railsAt`) ve patlatma. Açıklamalar ve EPC numaraları `transfer-info.js`. |
| `sims/ln106-shared/clutch.js` · `clutch-info.js` | Debriyaj parça parça (31 parça, `c:` anahtarları): volan, disk, baskı, baskı rulmanı, çatal, muhafaza, alt ve üst merkez, hortum ve borular, pedal; pedal → çatal → rulman → diyafram kinematiği ve patlatma. Açıklamalar ve EPC numaraları `clutch-info.js`. |
| `sims/ln106-shared/pedals.js` · `pedals-info.js` | Pedal kutusu ve hatlar parça parça (24 parça, `k:` anahtarları): torpido duvarı (bağlam), pedal braketi ve mili, fren pedalı, takviye, vakum hortumu ve pompası, fren merkezi ve deposu, ön/arka fren boruları ve hortumları, LSPV ve yayı, aks boruları, gaz pedalı, bağlantısı, teli ve pompa desteği; fren ve gaz kinematiği ve patlatma. Açıklamalar ve EPC numaraları `pedals-info.js`. |
| `sims/ln106-shared/propshaft.js` · `propshaft-info.js` | Şaftlar parça parça (27 parça, `p:` anahtarları): iki parçalı arka şaft (üç kardan mafsalı, askı yatağı, kayar mafsal), tek parçalı ön şaft; flanş çatalları karşı flanşın ekseninde, eğimli bölümler mafsaldan mafsala. Açıklamalar ve EPC numaraları `propshaft-info.js`. |
| `sims/ln106-shared/axle.js` · `axle-info.js` | Akslar parça parça (arka 31, ön 34 parça, `r:` / `f:` anahtarları): ortak 8" taşıyıcı (mahruti yığını, 41:9 takım, diferansiyel, yan rulmanlar, ayar somunları), banjo ve ön kovan, iç aks milleri, tapalar; patlatma. Açıklamalar ve EPC numaraları `axle-info.js`. |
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
diferansiyel 41:9 (4.556) ön ve arka, 8" (EPC LN106R-PRMRS: taşıyıcı 41110-35222, dişli takımı 41201-29536; forumlarda anılan 4.300 bu şasi için listelenmez); dingil mesafesi 2840 mm; 3L EEC 64 kW (87 PS) @3800, 178 Nm @2400
(JIS: 91 PS / 188 Nm); debriyaj diski 236 mm; iki parçalı arka şaft (askı yataklı); manuel serbest poyra.
G52 ve RF1A transfer parça numaraları Toyota EPC'nin LN106R-PRMRS listesinden (Aralık 2026; transfer grupları 3608–3611 ve 3304, 1988–1997 üretim tarihlerinde okunup birleştirildi); sonradan değişen numaralar "→" ile verilir. Doğrulanamayanlar: fabrika diş sayıları, yağ hacimleri, konsol körüğü, kapak/yay ve cıvata numaraları, soldan direksiyon transfer kolu numarası, transfer havalandırması, 33309B/C flanşlarının ön/arka ataması; transferin iç manivelası modelin çözümüdür, EPC ayrı parça saymaz.
Debriyaj (volan, disk, baskı, hidrolik, pedal), şaft ve aks numaraları da aynı EPC listesindendir (sağdan direksiyon satırları). Pedal kutusu ve fren hattı numaraları EPC'nin 4701 (fren pedalı ve braketi), 4702 (fren merkezi), 4703 (takviye), 4708 (fren boruları, hortumlar, LSPV), 7851 (gaz bağlantısı ve teli), 1105 (vakum pompası) gruplarındandır; pedal, braket ve takviye satırları sağdan direksiyon içindir, fren lambası müşiri ve vakum hortumu numaraları okunmadı, torpido duvarı bağlam panelidir (parça değil), LSPV'nin yeri, boru güzergâhları ve ön traversten geçiş modelin çözümüdür. Doğrulanamayanlar: soldan direksiyon için pedal (31301), boru (31481) ve ön aks kovanı (43110) numaraları; ön taşıyıcının ayar somunları, kilitleri ve istavroz mili kilit pimi (ön figürde yok, arkadan alındı); hangi iç aks milinin uzun olduğu (model: sol); ayna çapı (8" varsayımı); alt kapak için ayrı EPC satırı yok; istavroz takımı adetleri çizime göre; çatal mesnedi tipi. Askı yatağının yeri ve şaft eğimleri modelin çözümüdür. Yağ devresi numaraları EPC'nin 1104 (dolum kapağı), 1105 (karter, boşaltma tapası, seviye çubuğu), 1201 (havalandırma hortumu), 1502 (filtre, braket, rakor), 1503 (yağ soğutucusu) ve 4802 (aks başı gres tapası) gruplarındandır; yağ kapasiteleri forumlara aktarılmış el kitabı değerleridir (motor 5.3 L, transfer 1.6 L, ön diferansiyel 2.3 L; şanzıman için 3.9 L ile 2.2–2.4 L arasında çelişen kaynaklar, arka diferansiyel için LN106 değeri bulunamadı), EPC 3609 listesinde transfer havalığı için ayrı satır yoktur ve filtre, soğutucu ve seviye çubuğunun hangi yanda olduğu modelin varsayımıdır.
Şanzıman ve transfer diş sayıları katalog oranlarını üç ondalıkta veren seçimlerdir, fabrika verisi değildir.
