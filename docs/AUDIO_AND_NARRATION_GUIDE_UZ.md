# O‘zbek tilidagi Hikoyachi (ElevenLabs v3) — Ovoz yozish qo‘llanmasi

Ushbu qo‘llanmadagi barcha 16 ta satr **SO‘NGGI YO‘QLAMA** (*THE LAST ATTENDANCE*) o‘yini uchun maxsus yozilgan.  
O‘yin **O‘zbekcha** tilida ishga tushirilganda, dvigatel avtomatik ravishda `public/assets/audio/narration/uz/` papkasidan ovozlarni qidiradi.  
Hali yuklanmagan fayllar bo‘lsa, o‘yin inglizcha ovozni qo‘shib chalg‘itmaydi — **subtitrlar jim ko‘rsatiladi**, siz MP3 faylni papkaga tashlashingiz bilan o‘yin uni avtomatik ijro eta boshlaydi.

---

## ElevenLabs sozlamalari (Tavsiya etiladi)

- **Model:** **Eleven v3** (`[whispers]`, `[sighs]`, `[pause]`, `[soft chuckle]`, `[soft rasp]` teglarini to‘liq tushunadi).
- **Ovoz tanlash (Voice Library):** Chuqur, sokin, hujjatli film hikoyachisidek past bariton erkak ovozini tanlang (`Dark Storyteller`, `Suspense Narrator` yoki o‘zbek/ko‘p tilli chuqur sokin ovoz).
- **Bosqichlar bo‘yicha slaydlar (Sliders):**
  - **1-bosqich (01–04 — Xotirjam va ishonchli «Siz»):** Stability `38–42%` · Similarity `82%` · Style Exaggeration `28–38%` · Speaker Boost **ON**
  - **2-bosqich (05–09 — Sovuq va shubhali):** Stability `28–32%` · Similarity `84%` · Style Exaggeration `44–50%` · Speaker Boost **ON**
  - **3–4-bosqichlar (10–16 — Aldov, ikki ovozli shivir va niqob yechilishi «Sen»):** Stability `22–28%` · Similarity `85–88%` · Style Exaggeration `52–62%` · Speaker Boost **ON**

Yuklab olingan MP3 fayllarni **aniq shu nomlar bilan** `public/assets/audio/narration/uz/` papkasiga joylashtiring:

| Aniq fayl nomi (`public/assets/audio/narration/uz/...`) | Bosqich | Qayerda yangraydi | ElevenLabs v3 uchun tayyor matn (Teglar bilan nusxalang) |
| --- | --- | --- | --- |
| `nar_01_apartment.mp3` | 1 (Xotirjam) | Kvartirada o‘yin boshlanishi | `[calm, warm] Tong otmasdan oddiy bir tekshiruv, Daniel. [softly] Kalitlar va kamera stol ustida... shoshilishga hojat yo‘q.` |
| `nar_02_gate.mp3` | 1 (Xotirjam) | Maktab darvozasi tashqarisida | `[calm, measured] Alderbrook ming to‘qqiz yuz to‘qson to‘rtinchi yil o‘n to‘rtinchi noyabrda yopilgan. [pause] Diqqat bilan qarang... kimdir ikkinchi qavatda siz uchun chiroq yoqib qoldiribdi.` |
| `nar_03_reception.mp3` | 1 (Xotirjam) | Qabulxona zaliga kirganda | `[quietly] Nizom bo‘yicha yigirmata parta, ammo maktab yopilgandan keyin ham bo‘r sotib olishda davom etishgan. Istasangiz daftarni ko‘ring, so‘ng asosiy yo‘lakka o‘ting.` |
| `nar_04_corridor_first.mp3` | 1 (Xotirjam) | Asosiy yo‘lakdan birinchi o‘tish | `To‘g‘riga — ikki yuz to‘rtinchi sinfxonaga. [softly] Havo hali ham qanchalik iliqligini sezdingizmi... go‘yo qo‘ng‘iroq bir daqiqa oldin chalingandek.` |
| `nar_05_room204_entry.mp3` | 2 (Shubha) | 204-sinfxonaga kirganda | `[softly, uneasy] Obyektivni ko‘tarishdan oldin partalarni sanang, Daniel. Ro‘yxatda yigirmata... [whispers] nega bitta ortiqcha stul turganini sezsangiz, menga ayting.` |
| `nar_06_chair_anomaly.mp3` | 2 (Shubha) | 204-suratdagi g‘oyib stulni ko‘rganda | `[cold, darkly amused] Orqangizga o‘girildingiz — u esa g‘oyib bo‘ldi. Kamerangiz faqat xonaning ichidagi narsalarni ko‘rsatyapti, deb hali ham ishonasizmi?` |
| `nar_07_corridor_shifted.mp3` | 2 (Shubha) | O‘zgargan Asosiy yo‘lak | `[low voice] Qiziq — ko‘zingizni uzishingiz bilan yo‘laklar cho‘zilib ketarkan. Kecha ikki yuz besh va ikki yuz oltinchi xonalar qulf emasdi... boring, u yerda kim o‘tirganini ko‘ring.` |
| `nar_08_hesitation.mp3` | 2 (Shubha) | Maktab ichida 22 soniya qimirlamay turganda | `[whispers] Nega to‘xtab qoldingiz? Anavi eshik ortidagi qadam tovushlarini ikkalamiz ham eshityapmiz... yo shu qorong‘ilikda qolishni afzal ko‘rasizmi?` |
| `nar_09_room205_peek.mp3` | 2 (Shubha) | 205-xona oynasidan sharpa g‘oyib bo‘lgach | `[soft chuckle] Xotirjam bo‘ling... bu shunchaki kuzatuv oynasidagi o‘z aksingiz edi. Kadrdan chetlashishi biroz uzoq cho‘zilib ketmadimi?` |
| `nar_10_exit_lie.mp3` | 3 (Aldov / «Sen») | Asosiy yo‘lakka qaytganda | `[persuasive, gentle] Halcyon uchun yetarlicha surat olding. Hoziroq qabulxonaga qayt — hovliga chiqadigan eshiklar ochiq. [whispers] Va’da beraman.` |
| `nar_11_exit_mock.mp3` | 3 (Ikki ovoz) | Qabulxona eshigi tuzog‘iga tushganda | `[sighs, darkly amused] Eh, Daniel... o‘sha oyna ortida hali ham ko‘cha borligiga chindan ishondingmi? [cold] Qo‘ng‘iroqdan oldin kimdir ketishi mumkin deb nega o‘ylading?` |
| `nar_12_infinite_wing.mp3` | 3 (Ikki ovoz) | Cheksiz Shimoliy qanotga kirganda | `[intimate, taunting] Hammasi joyida bo‘lsa shimolga, yolg‘on sezsang janubga — diqqat bilan o‘qi. Uyg‘onish uchun uchta to‘g‘ri burilish... [whispers] lekin aylanib yurishingni tomosha qilish menga juda yoqyapti.` |
| `nar_13_loop_reset.mp3` | 3 (Ikki ovoz) | Noto‘g‘ri burilish halqani qaytarganda | `[cold] Noto‘g‘ri eshik. Besh qadam oldin nima ko‘rganingni unutdingmi — yoki har kecha bu yerga nega qaytib kelishingni endi eslay boshladingmi?` |
| `nar_14_pre_grab.mp3` | 4 (Niqob yechiladi) | Yelkadan tutish sahnasida | `[whispers, breathless] Orqangga qarama, Daniel... men shundoq ortingda turibman. [soft rasp] Qimirlamay tur — seni «bor» deb belgilab qo‘yay.` |
| `nar_15_hall_entry.mp3` | 4 (Niqob yechiladi) | Yo‘qlama zaliga kirganda | `[hollow, intimate] Qorong‘ilikda yigirma bitta parta kutib turibdi. Kurtkang yengiga qara, Daniel — oq bo‘r changi. Seni topish uchun hech qachon uzoq qidirishimga to‘g‘ri kelmagan.` |
| `nar_16_register_final.mp3` | 4 (Niqob yechiladi) | Asosiy Yo‘qlama daftarini ochganda | `[whispers, predatory] Mana o‘sha daftar. O‘z ismingni o‘chirib yomg‘irga chiqib ket... yoki yigirma birinchi o‘ringa o‘tir-da, qachondir uyga qaytganman deb o‘zingni aldashni bas qil.` |

---

## Tekshirish

Fayllarni `public/assets/audio/narration/uz/` papkasiga qo‘ygandan so‘ng terminalda ishga tushiring:

```bash
npm run audio:check
```

Bu buyruq [available.json](file:///Users/a1/Desktop/horror-game/public/assets/audio/available.json) indeksini yangilaydi va nechta o‘zbekcha hamda inglizcha hikoyachi fayli tayyorligini ko‘rsatadi.
