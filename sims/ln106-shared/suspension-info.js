// What each suspension part (suspension.js, u:) does and the numbers known for it. EPC numbers are from the
// LN106L-PRMRS rows read in December 2026 where marked; "?" where a row was not found. The leaf counts, the shocks'
// positions and the stabilizer's run are the model's unless a card says otherwise.
const v = (tr, en) => ({tr, en});
const NF = v('EPC satırı okunmadı (?)', 'EPC row not read (?)');

export const SU_INFO = {
  'u:fMainLeaf': {
    tr: 'Ön ana yaprak: paketin en uzun yaprağı, iki ucu göz olarak kıvrılmıştır; öndeki göz sabit askıya, arkadaki küpeye pimlenir. Yük bu yaprak üzerinden şasiye geçer; kırılırsa aks şasiye göre yer değiştirir. Yay aksın üstünde durur (spring over axle).',
    en: 'Front main leaf: the pack\'s longest leaf, both ends rolled into eyes; the front eye pins to the fixed hanger, the rear to the shackle. The load reaches the frame through this leaf; if it breaks the axle shifts under the frame. The spring sits over the axle.',
    pn: NF,
  },
  'u:fLeaves': {
    tr: 'Ön alt yapraklar: ana yaprağın altına kademeli kısalan yapraklar; yük arttıkça birlikte eğilip yay katılığını paylaşırlar. Yaprak sayısı modelde SUSP_SPEC ile tutulur; katalog sayısı doğrulanmadı.',
    en: 'Front shorter leaves: leaves stepping shorter under the main leaf; as the load rises they bend together and share the spring rate. The count is the model\'s (SUSP_SPEC); the catalogue count was not confirmed.',
    pn: NF,
  },
  'u:fClips': {
    tr: 'Yaprak kelepçeleri paketi yanlardan sarar, yaprakların yana kaymasını ve geri yaylanmada ayrılmasını önler. Merkez cıvatası paketi ortasından geçer; başı aks oturağındaki deliğe oturup yayı aks üzerinde konumlar.',
    en: 'The leaf clips wrap the pack, keeping the leaves from spreading sideways or parting on rebound. The centre bolt runs through the stack; its head seats in the perch\'s hole and locates the spring on the axle.',
    pn: NF,
  },
  'u:fBushes': {
    tr: 'Göz burçları: yay gözü ile askı pimi arasındaki kauçuk burçlar; yayın her eğilmesinde gözün pim üzerinde dönmesini sessiz ve yağsız sağlar. Eskidiğinde gıcırtı ve direksiyonda belirsizlik verir.',
    en: 'Eye bushings: the rubber between the spring eye and the hanger pin; they let the eye turn on the pin with every deflection without noise or grease. Worn, they squeak and loosen the steering feel.',
    pn: NF,
  },
  'u:fHanger': {
    tr: 'Sabit askı: şasi kirişinin altına perçinli iki plaka ve aradan geçen pim; yayın ön gözünü sabit bir noktaya bağlar. Aksı boyuna konumlayan göz budur: fren ve tahrik kuvvetleri buradan şasiye geçer.',
    en: 'Fixed hanger: two plates riveted under the rail and the pin through them, holding the spring\'s front eye at a fixed point. This eye locates the axle fore-and-aft: braking and drive forces reach the frame here.',
    pn: NF,
  },
  'u:fShackle': {
    tr: 'Küpe: iki plaka ve iki pim; yayın arka gözünü şasiye sallanır biçimde bağlar. Yay eğildikçe gözler arası uzunluk değişir, küpe bu farkı sallanarak karşılar. Pimler burçlu, plakalar şasi yanındaki brakete bağlı.',
    en: 'Shackle: two plates and two pins hanging the spring\'s rear eye so it can swing. As the spring flexes the eye-to-eye length changes and the shackle swings to take it up. The pins run in bushings; the bracket bolts to the rail\'s side.',
    pn: NF,
  },
  'u:fPerch': {
    tr: 'Yay oturağı: ön aks borusunun üstüne kaynaklı yastık; merkez cıvatasının başı buradaki deliğe oturur. Ön yay aksın üstünde olduğundan oturak yukarı bakar; kaster açısı oturağın eğimiyle verilir.',
    en: 'Spring perch: the pad welded on top of the front axle tube; the centre bolt\'s head seats in its hole. With the front spring over the axle the perch faces up; the caster angle is set by the perch\'s tilt.',
    pn: NF,
  },
  'u:fUBolts': {
    tr: 'U cıvatalar: her yayda iki adet, aks borusunun altından dolanıp üstteki plakadan geçer; somunları plakayı yay paketine, paketi oturağa sıkar. Aksı yaya bağlayan tek şey bunlardır; gevşerse aks yay üzerinde kayar.',
    en: 'U-bolts: two per spring, wrapping under the axle tube and through the plate on top; their nuts clamp the plate to the pack and the pack to the perch. They are all that holds the axle to the spring; loose, the axle walks on the spring.',
    pn: NF,
  },
  'u:fPlate': {
    tr: 'U cıvata plakası: paketin üstünde U cıvataların geçtiği plaka; dış ucunda amortisörün alt kulağı ve (modelde) viraj demiri bağlantısı vardır. Plaka yayın ortasını aks borusuna sabitler.',
    en: 'U-bolt plate: the plate on top of the pack the U-bolts pass through; its outer end carries the shock\'s lower eye and (in the model) the stabilizer link. The plate pins the spring\'s centre to the axle tube.',
    pn: NF,
  },
  'u:fShocks': {
    tr: 'Ön amortisörler: çift etkili teleskopik; alt gözü plakada, üst gözü şasi yanındaki brakette, aksın arkasında eğik dururlar. Yayın salınımını yağın orifislerden geçişiyle söndürürler; yay yükü taşır, amortisör taşımaz.',
    en: 'Front shocks: double-acting telescopic; the lower eye on the plate, the upper on the bracket on the rail\'s side, leaning behind the axle. They damp the spring\'s oscillation by forcing oil through orifices; the spring carries the load, the shock never does.',
    pn: NF,
  },
  'u:fShockMounts': {
    tr: 'Amortisör üst braketleri: şasi kirişinin dışına cıvatalı plaka ve içinden geçen pim; amortisörün üst gözü kauçuk burçla buna oturur. Burç eskidiğinde takırtı buradan gelir.',
    en: 'Shock upper brackets: the plate bolted to the rail\'s outer face and the pin through it; the shock\'s upper eye sits on it in a rubber bushing. A worn bushing knocks here.',
    pn: NF,
  },
  'u:fBumpStops': {
    tr: 'Takozlar: şasi kirişinin altında aks borusunun üzerindeki kauçuk bloklar; yay dibe vurduğunda aks şasiye değil takoza çarpar. Ön yay şasiye yakın olduğundan takoz kısadır.',
    en: 'Bump stops: rubber blocks under the rails over the axle tubes; when the spring bottoms the axle meets the stop, not the frame. With the front spring close under the rail the stop is short.',
    pn: NF,
  },
  'u:stabBar': {
    tr: 'Viraj demiri: aksın önünde şasi altına burçlarla bağlı yay çeliği çubuk; kolları iki yay plakasına bağlanır. Virajda bir tekerlek diğerine göre yükselince çubuk burulup gövdenin yatmasına karşı koyar; iki tekerlek birlikte inip kalkarken burulmaz. Çubuğun gidişi ve bağlantı yerleri modelin; FSM figürü burçların şasiye, bağlantıların yay tarafına geldiğini gösterir (?).',
    en: 'Stabilizer bar: a spring-steel bar in bushings under the frame ahead of the axle, its arms linked to the two spring plates. When one wheel rises against the other in a bend the bar twists and resists body roll; when both move together it does not twist. The bar\'s run and link points are the model\'s; the FSM figure puts the bushings on the frame and the links on the spring side (?).',
    pn: NF,
  },
  'u:stabBushes': {
    tr: 'Viraj demiri burçları: çubuğun şasi altındaki iki yatak noktasında kauçuk burçlar ve onları saran U braketler. Burç eskidiğinde virajda takırtı ve gıcırtı verir.',
    en: 'Stabilizer bushings: the rubber bushings at the bar\'s two bearing points under the frame and the U-brackets round them. Worn, they knock and squeak in bends.',
    pn: NF,
  },
  'u:stabLinks': {
    tr: 'Viraj demiri bağlantıları: çubuğun uçlarını yay plakalarına bağlayan kısa çubuklar; iki ucunda kauçuk burçlar ve pullar, aks ile çubuk arasındaki açı değişimini bu burçlar karşılar.',
    en: 'Stabilizer links: the short rods joining the bar\'s ends to the spring plates; rubber bushings and washers at both ends take up the angle change between the axle and the bar.',
    pn: NF,
  },
  'u:rMainLeaf': {
    tr: 'Arka ana yaprak: arka paketin gözlü ana yaprağı; öndeki göz sabit askıda, arkadaki küpede. Arka yay aksın altında durur (spring under axle): aks borusu altındaki oturakla yayın üstüne biner, böylece kasa tabanı alçak kalır.',
    en: 'Rear main leaf: the rear pack\'s eyed main leaf; the front eye in the fixed hanger, the rear on the shackle. The rear spring sits under the axle: the tube rides on the spring through the seat under it, which keeps the bed floor low.',
    pn: NF,
  },
  'u:rLeaves': {
    tr: 'Arka alt yapraklar: arka paketin kısalan yaprakları; yük taşıyan arka yay öndekinden daha çok yapraklı ve daha kamburdur. Sayı modelin; katalog sayısı doğrulanmadı.',
    en: 'Rear shorter leaves: the rear pack\'s stepping leaves; the load-carrying rear spring has more leaves and more camber than the front. The count is the model\'s; the catalogue count was not confirmed.',
    pn: NF,
  },
  'u:rClips': {
    tr: 'Arka yaprak kelepçeleri ve merkez cıvatası: paketi bir arada tutar, cıvata başı aks oturağının deliğine girip yayı aks üzerinde konumlar.',
    en: 'Rear leaf clips and centre bolt: they hold the pack together; the bolt\'s head enters the seat\'s hole and locates the spring under the axle.',
    pn: NF,
  },
  'u:rBushes': {
    tr: 'Arka göz burçları: yay gözleri ile askı ve küpe pimleri arasındaki kauçuk burçlar.',
    en: 'Rear eye bushings: the rubber between the spring eyes and the hanger and shackle pins.',
    pn: NF,
  },
  'u:rHanger': {
    tr: 'Arka sabit askı: arka yayın ÖN gözünü şasiye sabitler; aksın boyuna konumu ve tahrik kuvveti buradan geçer (Hotchkiss tahrik: arka aksı ileri iten yaylardır).',
    en: 'Rear fixed hanger: holds the rear spring\'s FRONT eye to the frame; the axle\'s fore-and-aft location and the drive thrust pass here (Hotchkiss drive: the springs push the truck along).',
    pn: NF,
  },
  'u:rShackle': {
    tr: 'Arka küpe: arka yayın arka gözünü sallanır biçimde taşır; yük bindikçe yay düzleşip uzar, küpe geriye sallanır.',
    en: 'Rear shackle: hangs the rear spring\'s rear eye so it can swing; as load flattens and lengthens the spring the shackle swings back.',
    pn: NF,
  },
  'u:rSeat': {
    tr: 'Arka yay oturağı: aks borusunun altına kaynaklı yastık; aks bunun üzerinden yay paketine oturur, merkez cıvatasının başı deliğine girer.',
    en: 'Rear spring seat: the pad welded under the axle tube; the axle rests on the pack through it, the centre bolt\'s head in its hole.',
    pn: NF,
  },
  'u:rUBolts': {
    tr: 'Arka U cıvatalar: aks borusunun üstünden dolanıp alttaki plakadan geçer; somunlar plakayı paketin altına, paketi oturağa sıkar.',
    en: 'Rear U-bolts: wrapping over the axle tube and through the plate below; the nuts clamp the plate under the pack and the pack to the seat.',
    pn: NF,
  },
  'u:rPlate': {
    tr: 'Arka U cıvata plakası: paketin altındaki plaka; dış ucunda amortisörün alt kulağı. Arka yay aksın altında olduğundan plaka en altta kalır ve yere en yakın parçadır.',
    en: 'Rear U-bolt plate: the plate under the pack, the shock\'s lower eye on its outer end. With the rear spring under the axle the plate is the lowest piece, nearest the ground.',
    pn: NF,
  },
  'u:rShocks': {
    tr: 'Arka amortisörler: alt gözü plakada, üst gözü şasi yanındaki brakette, aksın arkasında eğik. Fotoğraflarda ikisi de aksın arkasında; sağ-sol öne-arkaya şaşırtmalı olup olmadığı doğrulanmadı.',
    en: 'Rear shocks: the lower eye on the plate, the upper on the rail-side bracket, leaning behind the axle. Photographs show both behind the axle; whether they stagger fore-and-aft side to side was not confirmed.',
    pn: NF,
  },
  'u:rShockMounts': {
    tr: 'Arka amortisör üst braketleri: şasi kirişinin dış yüzündeki plaka ve pimi; kauçuk burçlu üst göz buna oturur.',
    en: 'Rear shock upper brackets: the plate on the rail\'s outer face and its pin; the rubber-bushed upper eye sits on it.',
    pn: NF,
  },
  'u:rBumpStops': {
    tr: 'Arka takozlar: şasi altında aks borusunun üzerindeki kauçuk bloklar; yüklü kasada yay dibe vurduğunda aks bunlara dayanır.',
    en: 'Rear bump stops: rubber blocks under the rails over the axle tubes; with a loaded bed and the spring bottomed the axle rests on them.',
    pn: NF,
  },
};
