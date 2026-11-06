# Interstellar portfolio: 3D sifat va tezlik rejasi

Tuzilgan sana: 2026-09-25.

## Kelishilgan yo‘nalish

- Interstellar filmiga yaqin kinematik realizm. Birinchi savolga berilgan “ha” javobi shu yo‘nalish sifatida talqin qilindi.
- Barcha mavjud 3D obyektlarni bosqichma-bosqich yaxshilash.
- Telefon va kompyuterda yuqori vizual sifat hamda tez ishlash.
- Faqat bepul modellar va teksturalar; resurslarni tanlash loyiha ishining bir qismi.
- Asosiy vazifa: aniq bajarish rejasi va resurs nomzodlarini tayyorlash. Quyidagi amalga oshirish ishlari hali bajarilmagan.

## Hozirgi holat: koddan aniqlangan

- Next.js 16.2.10, React 19, React Three Fiber, Drei va Three.js ishlatiladi.
- Endurance, Ranger va TARS sodda geometriyalardan yig‘ilgan. `ShipParts.tsx` materiallarida sirt teksturalari yo‘q; ko‘p qismlarda bir xil metallik qiymati ishlatiladi.
- `Experience.tsx` da yoritish, akslar uchun environment, bo‘limlarni navbat bilan ulash va FPS pasayganda sifatni kamaytirish mavjud.
- `SceneWrapper.tsx` mobil ekranlarda `Auto` rejimida 3D ni o‘chiradi. Bu yangi mobil sifat talabiga moslashtirilishi kerak.
- Sayyoralar, Saturn, Gargantua va wormhole shader orqali chiziladi. Turli shaderlardagi yorug‘lik yo‘nalishlari bir tizimga keltirilishi kerak.
- `SceneWrapper` butun 3D tajribani kechiktirib yuklaydi; `Experience` ichida obyektlar statik import qilingan. Sahna ulanishini kechiktirish va uning kodini alohida yuklash alohida masalalar.
- Playwright testlarida navigatsiya, tillar, chat, 3D shader xatolari va WebGL yo‘qolgandagi holat tekshiruvlari bor. Haqiqiy qurilmalardagi FPS va vizual sifat bu tekshiruvda o‘lchanmadi.

## Bajarildi (2026-09-26, ikkinchi iteratsiya)

- **Tone mapping**: `EffectComposer` renderer’ni `NoToneMapping` ga o‘tkazishi aniqlandi; `Effects.tsx` ga `ToneMapping(ACES_FILMIC)` qo‘shildi, desktopda `N8AO` kontakt soyalari. Yorug‘lik `lighting.ts` da yagona `SUN_DIR`.
- **Sayyoralar**: `Planet.tsx` qayta yozildi — simplex noise (`shaders.ts` `SIMPLEX_GLSL`, 6/4 oktava), analitik normal, per-kind balandlik (Miller to‘lqinlar + ulkan to‘lqin tizmasi, Mann muz yoriqlari, Edmunds barxan/krater), atmosfera qatlami. Joylashuv `POS`/`POS_MOBILE` (`journey.ts`) — Mann va Edmunds endi kadrda.
- **Gargantua**: ekran fazosida lensing (`effects/LensingEffect.ts`, `effects/Lensing.tsx`), disk ACES uchun qayta sozlandi, Doppler rang.
- **Wormhole**: tashqaridan sharsimon lensed yulduzlar, truba ichida yulduz chiziqlari, chiqishda nur, `ChromaticAberration` (`effects/WormholeAberration.tsx`) va `CameraRig` da roll/FOV.
- **Kemalar**: CC0 ambientCG teksturalar (`public/textures/`, `npm run assets` yuklab oladi), dunyo masshtabidagi UV proyeksiya, Ranger detallari (RCS, tayanchlar, kabina nuri), `EngineGlow` sprite. `Model.tsx` teksturalarni material nomi bo‘yicha ulaydi.
- Medium (mobil Auto) rejimida N8AO, lensing va aberratsiya o‘chiq; oktavalar 4.
- Keyingi: haqiqiy qurilmada FPS, Tesseract/ilmiy modellar chuqurroq, TARS animatsiyasi.

## Bajarildi (2026-09-25, birinchi iteratsiya)

- `scripts/build-space-assets.mjs` tuzatildi va ishga tushirildi (`npm run assets`): `public/models/` da `endurance.glb` (896 KB, 25.4k uchburchak), `ranger.glb` (146 KB), `tars.glb` (137 KB), `saturn.glb` (240 KB, 2K) va `saturn-mobile.glb` (135 KB, 1K). NASA xom fayli `scripts/.cache/` da (gitga kirmaydi, skript o‘zi yuklab oladi).
- `src/lib/models.ts` manifesti va `Model.tsx` (`ModelSlot`: har model o‘z Suspense + error boundary ichida, `preloadModels`). Endurance, Ranger, TARS, Saturn GLB dan chiziladi; indikatorlar va animatsiya React da qoldi.
- Auto rejim: telefon/planshetda 3D yengil bosqichdan boshlanadi; ikkinchi sekinlashuvda `autoFallback` bilan statik ko‘rinishga o‘tadi (`hud.autoLite` xabari). Testlar mobil canvas=1 ga yangilandi.
- `next.config.ts`: `/models/*` uchun kesh sarlavhasi. `webglcontextlost` tinglovchisi Canvas ichidagi `ContextGuard` ga ko‘chirildi: avval Canvas unmount bo‘lganda (Light rejimga o‘tish, `autoFallback`) R3F `forceContextLoss` chaqirib, sahna noto‘g‘ri "3D ishlamadi" holatiga tushardi.
- Tor ekranlarda Endurance, Ranger va Saturn joylashuvi `mobile` bo‘yicha moslandi (kadrdan tashqarida qolmasligi uchun).
- Testlar: 7/9 o‘tadi. Qolgan 2 ta chat testi (`getByRole("alert")`) Next route announcer ham `role="alert"` bo‘lgani uchun avvaldan yiqilar edi; bu iteratsiyada tegilmadi. Kreditlar: `public/models/ASSET_CREDITS.md`.
- Keyingi: Gargantua/yoritish (3-bosqich), wormhole (4), sayyora teksturalari (5), TARS/Tesseract/ilmiy modellar (6), haqiqiy qurilmada FPS.

## Bepul resurslar ro‘yxati

Quyidagilar nomzodlar: sonlar va litsenziya nomlari manba sahifalarida ko‘rsatilgan. Sketchfab natijalari qidiruvda ko‘rindi, ammo bevosita sahifalarni ochish 403 qaytardi. Fayllar yuklab olinmagan; teksturalar to‘liqligi, geometriya sifati va mahalliy sahnadagi ko‘rinish hali tekshirilmagan. Ko‘p uchburchak bo‘lishining o‘zi sifat mezoni emas.

| Obyekt | Manba va muallif | Manbada ko‘rsatilgan ma’lumot | Loyihadagi qaror |
| --- | --- | --- | --- |
| Endurance, batafsil | [High Fidelity — devPilot](https://sketchfab.com/3d-models/interstellar-endurance-high-fidelity-e6c8117c8a994e0e9550f81b2ee8b6fc) | Bepul yuklash, CC Attribution, taxminan 240.4 ming uchburchak | Bosh sahna uchun asosiy nomzod. Mobil va uzoq rakurs uchun yengil variant tayyorlash. |
| Endurance, yengil | [Endurance — devPilot](https://sketchfab.com/3d-models/interstellar-endurance-901fec2809704b74bec891e9a40a8726) | Bepul yuklash, CC Attribution, taxminan 60.5 ming uchburchak | Taqqoslash uchun nomzod. Ikki mustaqil modelni almashtirishdan avval proporsiyalar va materiallar mosligini tekshirish. |
| Ranger | [Ranger Ship — arthihalder](https://sketchfab.com/3d-models/ranger-ship-of-interstellar-free-fd7ab668c07d4eb0aa4eb8833a207c70) | Bepul yuklash, CC Attribution, taxminan 2.9 ming uchburchak; rig yo‘q | Bazaviy nomzod. Yuqori sifatli yakuniy model deb tasdiqlanmagan; korpus, kabina, dvigatel va sirt detallarini yaxshilash talab qilinishi mumkin. |
| TARS, batafsil | [TARS — THAD](https://sketchfab.com/3d-models/tars-interstellar-92ed97b8708041119a5a1033c8430aa5) | Bepul yuklash, CC Attribution, taxminan 59.6 ming uchburchak | Material va bo‘g‘imlar bo‘yicha tekshirish. Ekrandagi o‘lchamiga mos soddalashtirish. |
| TARS, animatsiya bazasi | [TARS — fingo.bf](https://sketchfab.com/3d-models/tars-b9e6cde192f64caca55b3df92569863f) | Bepul yuklash, CC Attribution; muallif rig mavjudligini bildirgan, 184 uchburchak | Animatsiya tuzilishini baholash uchun zaxira nomzod. Yakuniy tashqi ko‘rinish uchun qo‘shimcha ish kerak. |
| Saturn | [NASA Saturn 3D Model — VTAD](https://science.nasa.gov/resource/saturn-3d-model/) | glTF yuklash havolasi; sahifada 5.22 MB ko‘rsatilgan | Saturn yuzasi va halqalari uchun asosiy nomzod; teksturalarni web uchun optimallashtirish. |
| Metall, muz, tosh, qum | [ambientCG](https://ambientcg.com/) | Bepul PBR materiallar, CC0 | Tegishli sirtlarni tanlab, film ranglari va obyekt masshtabiga moslashtirish. |
| Qo‘shimcha materiallar | [Poly Haven](https://polyhaven.com/license) | Resurslar CC0 | Sirt tafsilotlari va zarur yoritish resurslari uchun qo‘shimcha manba. |

Import vaqtida har bir tanlangan resursning muallifi, asl URL, aniq litsenziya havolasi, yuklash sanasi va qilingan o‘zgarishlarini `ASSET_CREDITS.md` da qayd etish. CC Attribution resurslari uchun saytda ham ko‘rinadigan kredit havolasi qo‘yish. NASA fayllari uchun manbada keltirilgan foydalanish shartlarini saqlash: [NASA 3D resurslari](https://github.com/nasa/NASA-3D-Resources).

Ranger yoki TARS nomzodi vizual tekshiruvdan o‘tmasa, shu bosqichning ichida boshqa bepul manba tanlanadi yoki mavjud geometriya qayta ishlanadi. Resursning bepul bo‘lishi yakuniy sifat talabini pasaytirmaydi.

## Amalga oshirish ketma-ketligi

### 1. Boshlang‘ich o‘lchov va vizual mezon

- Har bir bo‘lim uchun bir xil kamera holatida boshlang‘ich tasvir olish.
- Kompyuter va telefonda FPS, sekin kadrlar, draw call, uchburchaklar, yuklash hajmi va sahna almashishlarini o‘lchash.
- Har obyekt uchun siluet, material, rang va yorug‘likni ko‘rsatadigan namuna to‘plami tayyorlash.
- Sovuq yuklash va oldindan keshlangan yuklashni alohida qayd etish.

Natija: oldingi/keyingi ko‘rinishni solishtirish va tezlikni baholash uchun qayta takrorlanadigan asos.

### 2. Modellarni tayyorlash va yuklash tizimi

- Nomzodlarni ruxsat etilgan yuklash yo‘li orqali olish; geometriya, UV, normal, material, tekstura va animatsiya tarkibini tekshirish.
- Blender yoki mos bepul vosita bilan o‘lcham, koordinata o‘qi va aylanish markazlarini birxillashtirish.
- GLB tayyorlash; katta modeldan bir xil tashqi ko‘rinishga ega yaqin/o‘rta/uzoq masofa variantlari yaratish.
- Mayda detallarni normal va AO teksturalariga yozish; ortiqcha ichki geometriyani olib tashlash; materiallar sonini kamaytirish.
- Geometriya uchun Meshopt yoki Draco variantini hajm va ochish vaqti bo‘yicha tanlash; teksturalar uchun KTX2 mosligini tekshirish.
- Resurslarni loyiha ichidan yetkazish. Faol sahna va harakat yo‘nalishidagi keyingi sahnani yuklash; oldingi sahnaga qaytishda keshdan foydalanish.
- Har bir sahna uchun yuklanish va xato holati. Bir model yuklanmagani butun sahnani yo‘qotmasin.

Tegishli joylar: `SceneWrapper.tsx`, `Experience.tsx`, yangi asset manifesti va `public/models/`, `public/textures/`.

Natija: o‘lchangan hajmli modellar, kreditlar va kompyuter/telefon uchun variantlar.

### 3. Bosh sahna: Endurance va Gargantua

- Endurance modullari, ulanishlar, dvigatellar, oynalar va panellar siluetini yaxshilash.
- Bo‘yalgan sirt, ochiq metall, shisha va issiqlik qoplamasiga alohida material berish; sirtning mayda eskirishini me’yorida qo‘shish.
- Yorug‘lik manbasi, akslar, soya, ekspozitsiya va rang hisoblashni moslashtirish. Yorqinlik effektini detallarning o‘qilishiga qarab sozlash.
- Gargantua akkretsiya diski, qora markaz, yuqori/pastki yoylar va fon yorug‘ligining egilishini kameraga moslashtirish.
- Yorug‘lik egilishi uchun tez ishlaydigan vizual yaqinlashuv; tanlangan rakurslarda barqaror ko‘rinish. To‘liq fizik simulyatsiya bu rejaning qabul mezoni emas.
- Kamera joylashuvini ism, kirish matni va tugmalar bilan muvofiqlashtirish.

Tegishli joylar: `Endurance.tsx`, `Gargantua.tsx`, `Effects.tsx`, `Experience.tsx`, `CameraRig.tsx`.

Natija: qolgan sahnalarga namuna bo‘ladigan, ikkala qurilma turida tekshirilgan birinchi sahna.

### 4. Saturn, Ranger va wormhole

- Saturn yuzasi, halqalarning shaffofligi va sayyora/halqa soyalarini yagona yorug‘lik yo‘nalishiga moslashtirish.
- Ranger proporsiyalari, kabina oynalari, qoplama choklari va dvigatel detallarini sifat mezonigacha ishlash.
- Uchish yo‘li, burilishlar va kamera tezligini birgalikda sozlash.
- Wormhole cheti, fon buzilishi va ichki ko‘rinishini chuqurlik hissi beradigan qilib qayta ishlash.
- Oldinga va orqaga aylantirishda obyektlar keskin paydo bo‘lishi yoki yo‘qolishini tekshirish.

Tegishli joylar: `Saturn.tsx`, `Ranger.tsx`, `Wormhole.tsx`, `journey.ts`, `CameraRig.tsx`.

### 5. Miller, Mann va Edmunds

- Miller: keng masshtabdagi suv, burchakka bog‘liq aks, atmosfera va me’yorli to‘lqin tafsilotlari.
- Mann: muz qatlamlari, yoriqlar, relyef, sovuq ranglar va sayyora chetidagi atmosfera.
- Edmunds: tosh va qum farqi, relyef masshtabi, changli atmosfera va iliq yorug‘lik.
- Har sayyora uchun o‘ziga xos material qatlamlari. Sirt teksturalarini sayyora geometriyasiga choklarsiz moslashtirish.
- Uzoqdan ko‘rinmaydigan mayda tafsilotlarni yengillashtirish; bulut va atmosfera qatlamlarini qurilmaga mos chizish.

Tegishli joylar: `Planet.tsx`, `shaders.ts`, yangi teksturalar.

### 6. TARS, Tesseract va ilmiy modellar

- TARS: metall yo‘nalishi, qirralar, yozuvlar, ekran, bo‘g‘imlar va og‘irlik hissi beruvchi harakatlar.
- Mavjud chat holatlarini TARS indikatori va animatsiyalariga ulash; telefonda matn yoki boshqaruvlarni to‘smasligini tekshirish.
- Tesseract: kitoblar, javonlar, chuqurlik va yorug‘lik qatlamlari; takroriy qismlarning mavjud instancing usulini rivojlantirish.
- Robot qo‘li: bo‘g‘im va material tafsilotlari. Neyron tarmoq va fazo geometriyasi: aniq shakl, chiroyli yoritish va tushunarli animatsiya.
- Yulduzlar: o‘lcham/yorqinlik taqsimoti va kamera harakatida miltillashni kamaytirish.

Tegishli joylar: `Tars.tsx`, `Tesseract.tsx`, `ScienceModels.tsx`, `Starfield.tsx`.

### 7. Mobil sifat va portfolio qulayligi

- `Auto` rejimini ekran kengligidan tashqari real kadr vaqtiga ham moslashtirish. Mos telefonlarda 3D boshlang‘ich rejimda ko‘rinsin.
- FPS tushganda avval render aniqligi va qimmat effektlarni bosqichma-bosqich kamaytirish; yaxshi ishlash davom etsa sifatni sekin oshirish. Tez-tez almashib ketmasligi uchun kutish oralig‘i belgilash.
- Animatsiyalar yashirin tabda to‘xtasin; reduced motion va 3D ishlamagan holat uchun o‘qiladigan sahifa saqlansin.
- Bosh sahna matni va tugmalari model yuklanishini kutmasin. Model yuklash indikatori sahifani to‘smasin.
- Mobil ekranlarda 3D uchun kompozitsiyani qayta joylashtirish; loyiha kartalari va bog‘lanish tugmalarining kontrastini tekshirish.
- Portfolio tavsiflarini muammo, bajarilgan ish va dalil bilan tasdiqlanadigan natija asosida boyitish.

Tegishli joylar: `SceneWrapper.tsx`, `Experience.tsx`, `useJourney.ts`, `Hud.tsx`, `Sections.tsx`, `globals.css`, tarjimalar.

## Sifat va tezlik uchun boshlang‘ich budjetlar

Bular hali erishilgan ko‘rsatkichlar emas. Birinchi sahna o‘lchovidan keyin qurilma sinfiga qarab aniqlashtiriladi. 60 FPS ikkala qurilma turi uchun maqsad; barcha telefonlarda bir xil effektlar va 60 FPS kafolatlanmaydi.

| Ko‘rsatkich | Kompyuter | Telefon |
| --- | --- | --- |
| Asosiy maqsad | 60 FPS | 60 FPS; kuchsizroq qurilmada barqaror 30 FPS |
| Dastlabki DPR chegarasi | 1–1.75 | 1–1.25, natijaga qarab moslashadi |
| Teksturalar | Odatda 2K; 4K faqat yaqin rakurs zarur qilsa | Odatda 1K; asosiy obyektga zarurat bo‘lsa 2K |
| Birinchi sahnaning siqilgan 3D resurslari | 6 MB gacha maqsad | 3 MB gacha maqsad |
| Faol sahna uchburchaklari | 350 minggacha boshlang‘ich budjet | 120 minggacha boshlang‘ich budjet |
| Chizish chaqiriqlari, effektlar bilan | 120 tagacha boshlang‘ich budjet | 70 tagacha boshlang‘ich budjet |

Hajm budjeti JavaScript, sahifa rasmlari va audio hajmidan alohida o‘lchanadi; ularning umumiy yuklashga ta’siri ham hisobotga kiritiladi. Uchburchak va chaqiriq soni bilan birga shader va shaffof qatlamlar xarajati ham tekshiriladi.

## Qabul qilish va tekshirish

- Bir xil kamera, vaqt va yoritishda oldingi/keyingi tasvirlar; barcha olti bo‘lim va TARS tekshiriladi.
- Har asosiy model yaqin rakursda: buzilgan siluet, qora tekstura, ochiq chok yoki noto‘g‘ri normal bo‘lmasin.
- Bo‘limlar orasida oldinga/orqaga o‘tish va keskin sakrashda bo‘sh sahna qolmasin.
- iPhone Safari, o‘rta sinf Android Chrome va kompyuterda haqiqiy GPU bilan sinov; qurilma va brauzer versiyasi natijaga yoziladi.
- 360/390/768/1440 piksel kengliklari; ekran aylantirish va sahifaga qaytish tekshirilsin.
- Kamida 5 daqiqalik mobil sayohatda kadr vaqti kuzatilsin. Sust qurilmada sifat moslashsin; mazmun va boshqaruvlar ishlasin.
- Shader xatolari, yo‘qolgan modellar, WebGL context loss, reduced motion va saqlangan sifat sozlamalari tekshirilsin.
- Mavjud testdagi mobil `canvas` yo‘qligi haqidagi kutilma yangi `Auto` xatti-harakatiga yangilansin. 3D o‘chadigan holatlar alohida tekshirilsin.
- Kod o‘zgarishlaridan keyin: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`.
- Playwright konfiguratsiyasidagi SwiftShader ishlatilgan natijalar haqiqiy GPU tezligining o‘lchovi sifatida qabul qilinmasin.

Har bosqich keyingisiga o‘tishdan oldin o‘z sahnasi uchun vizual tekshiruv va telefon/kompyuter tezlik hisobotini beradi. Eng yaqin amaliy ish: Endurance resursini tekshirish, bazaviy o‘lchov olish va Endurance + Gargantua sahnasini sifat namunasi qilish.

## Texnik tayanchlar

- [Three.js PBR materiallari](https://threejs.org/docs/pages/MeshStandardMaterial.html): rang, normal, dag‘allik, metallik, AO va environment bilan ishlash.
- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html): glTF va mos siqish formatlarini yuklash.
- [Three.js rang boshqaruvi](https://threejs.org/manual/pages/color-management.html): tekstura, shader va yakuniy tasvir ranglarini mos hisoblash.
- Loyihadagi Next.js yo‘riqnomasi: `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`. `ssr: false` ishlatiladigan dinamik import Client Component ichida qolishi kerak.
