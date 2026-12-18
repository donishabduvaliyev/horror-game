/** Complete literary Uzbek (O‘zbekcha Lotin) localization dictionary. */
import { INVESTIGATION_UZ } from './investigationUz.ts';
import { NIGHT_SHIFT_UZ } from './nightShiftUz.ts';
import type { TranslationBundle } from './types.ts';

export const UZ_TRANSLATIONS: TranslationBundle = {
  meta: {
    pageTitle: 'SO‘NGGI YO‘QLAMA',
  },
  menu: {
    eyebrow: 'ALDERBROOK 14-MAKTAB · 00:00 · TUNGI SMENA',
    title: 'SO‘NGGI YO‘QLAMA',
    synopsis:
      'Halcyon sizni 1994-yil 14-noyabrda yopilgan Alderbrook 14-sonli maktabning tungi qabulxonasiga tayinladi — oynangizga kelayotganlarning ba’zilari o‘nlab yillar oldin vafot etgan, eng g‘alati ko‘ringanlari esa ba’zan eng xavfsizi bo‘lishi mumkin.',
    continueShift: 'Tungi smenani davom ettirish',
    newShift: '1-tunni boshlash',
    beginShift: '1-tunni boshlash',
    settings: 'Sozlamalar',
    languageLabel: 'TIL',
    controlsHint: 'KOMPYUTER VERSIYASI · QULOQCHIN TAVSIYA ETILADI · IXTIYORIY MIKROFON',
    controls: {
      move: ['WASD', 'Yurish'],
      slow: ['SHIFT / ALT', 'Yugurish / Sekin'],
      crouch: ['CTRL / X', 'Cho‘kkalash'],
      look: ['SICHQONCHA', 'Qarash'],
      interact: ['E', 'Ta’sir / Ushlash'],
      light: ['F / L', 'Fonar / Chiroq'],
      viewfinder: ['Q', 'DSLR Surat'],
      shutter: ['V / R', 'Ruxsat / Karantin'],
      gallery: ['G / TAB', 'UV / CRT'],
      pause: ['ESC', 'Pauza'],
    },
  },
  pause: {
    eyebrow: 'SMENA TO‘XTATILDI · ALDERBROOK 14-MAKTAB',
    title: 'PAUZA',
    resume: 'Davom ettirish',
    settings: 'Sozlamalar',
    restart: 'Smenani qayta boshlash',
    mainMenu: 'Bosh menyuga qaytish',
  },
  settings: {
    eyebrow: 'TIZIM VA ARXIV SOZLAMALARI',
    title: 'SOZLAMALAR',
    language: 'O‘yin tili',
    langEn: 'English',
    langUz: 'O‘zbekcha',
    masterVolume: 'Umumiy ovoz',
    narrationVolume: 'Hikoyachi ovozi',
    sfxVolume: 'Effekt va muhit ovozi',
    mouseSensitivity: 'Sichqoncha sezgirligi',
    subtitles: 'Subtitrlar',
    on: 'YOQILGAN',
    off: 'O‘CHIRILGAN',
    back: 'Orqaga',
    resetDefaults: 'Asl holiga qaytarish',
  },
  hud: {
    phoneHeader: 'TARMOQ YO‘Q · SMS · Martin Halstead (Halcyon Bo‘limi) · 21:14',
    phoneBody:
      'Alderbrook #14 darvoza kodi — <strong>0419</strong>. DSLR kamera va kalitlarni ol. Maktab 94-yilda yopilgan bo‘lsa-da, yangi yo‘qlamalar kelmoqda — Qabulxona, Asosiy yo‘lak, 204-sinf va 2-qavat arxiv eshigini hujjatlashtirib, hisobot topshir.',
    phoneHint: '[P] Telefonni yashirish · [Tab] Vazifa va suratlar · [Esc] Pauza',
    equipKeys: 'Kalitlar',
    equipDslr: 'DSLR',
    equipLight: 'Fonar',
    equipShots: 'Suratlar',
    viewfinderMeta: '1/60s · F2.8 · ISO 1600 · [CHAP TUGMA] SURATGA OLISH · [O‘NG / C] TUSHIRISH',
    driveText: '21:38 · Old oynada yomg‘ir · Alderbrook 14-sonli maktabga yaqinlashilmoqda...',
    paSpeakerPrefix: 'RADIOTUZILMA:',
    rollCallPrefix: 'RADIODAN YO‘QLAMA:',
    rollCallHint: '[Y] "Borman" deb javob berish · YOKI Fonarni o‘chiring [F] va qimirlamang',
    clueDiscovered: (count, total, caption) => `DSLR Haqiqat linzasi (${count}/${total}): ${caption}`,
    photoAnomalyToast:
      'Surat saqlandi. Galereyada [Tab] 204-sinf suratini ko‘ring — o‘qituvchi stoli yonida nimadir turgan edi.',
    photoSavedToast: 'Surat dala planšetiga saqlandi [Tab].',
    stealthCrouch: 'CHO‘KKALASH',
    stealthHidden: 'YASHIRIN',
    stealthQuiet: 'SOKIN',
    stealthExposed: 'OCHIQ',
    evidenceTamperedToast: 'Qaydlaringizda nimadir o‘zgardi — avvalgi yozuv boshqacha ko‘rinmoqda.',
  },
  gallery: {
    header: 'DALA PLANSHETI — HALCYON SHAXS TEKSHIRUVI',
    hiddenCluesBadge: (count) => `Yashirin dalillar: ${count}/4`,
    resumeBtn: 'Davom etish [Tab]',
    emptyMsg: 'Hali suratga olinmadi. Fotoapparatni ko‘tarish uchun [O‘ng tugma] yoki [C] ni bosing.',
    clueTag: ' · [DALIL]',
    chairDisappearedNote: 'Shoshmang — stol yonidagi ortiqcha stul endi g‘oyib bo‘libdi.',
    inspectedAlt: 'Tekshirilayotgan surat',
    shotLabels: {
      reception: 'Qabulxona zali',
      main_corridor: 'Asosiy yo‘lak',
      classroom_204: '204-sinfxona',
      archive_door: '2-qavat Arxiv eshigi',
      fallback: 'Maktab ichki qismi',
      hiddenEvidence: 'Yashirin dalil (DSLR linzasi)',
    },
  },
  register: {
    header204: 'ALDERBROOK 14-SONLI MAKTAB — YO‘QLAMA DAFTARI (1994-YIL 14-NOYABR · 204-SINF)',
    headerMaster: 'YO‘QLAMA ZALI — ASOSIY DAFTAR (1994-YIL 14-NOYABR · SO‘NGGI DARS)',
    presentStatus: 'Bor',
    marginNote: '«Hamma kelmaguncha hech kim ketmaydi.»',
    blankLine21: '21. ________________________   [   ]',
    line21Present: '21. Mercer, Daniel — Bor',
    line21StruckOutHtml: '<s>21. Mercer, Daniel — Bor</s>  <b>[O‘CHIRILGAN]</b>',
    line21DismissedHtml: '21. Mercer, Daniel — <b>JAVOB BERILDI (TASDIQLANDI)</b>',
    closeBtn: 'Daftarni yopish [Tab / Esc]',
    actCrossOut: '21-qatorni chizib o‘chirish (Chiqish)',
    actSignDismissedReady: 'O‘qituvchi qatoriga "JAVOB BERILDI" deb yozish (Tayyor)',
    actSignDismissedLocked: (count) =>
      `O‘qituvchi qatoriga "JAVOB BERILDI" deb yozish (4/4 DSLR dalil kerak — ${count}/4)`,
    actMarkPresent: 'Yo‘qlamaga javob berish ("Borman")',
  },
  breaker: {
    header: 'SHAHAR ELEKTR SHITI — SHIMOLIY QANOT MAGNIT QULFI',
    locked: 'QULFLANGAN',
    disengaged: 'OCHILDI',
    instructions:
      '204, 205 va 206-sinflardagi to‘xtab qolgan soatlarning vaqt ketma-ketligiga ko‘ra avtomatlarni yoqing.',
    breakerBtn: (num) => `AVTOMAT ${num}`,
    sequencePrefix: 'Tartib:',
    sequenceEmpty: 'Tartib: —',
    disengagedFull: 'SHIMOLIY QANOT MAGNIT QULFI OCHILDI — Arxiv zinapoyasiga qayting.',
    disengagedBanner: 'SHIMOLIY QANOT MAGNIT QULFI OCHILDI',
    tripped: 'TARMOQ UZILDI — Soatlar tartibi noto‘g‘ri. 204, 205, 206-xonalarni tekshiring.',
    resetBtn: 'Qayta sozlash',
    closeBtn: 'Shitni yopish [Tab / Esc]',
  },
  endings: {
    A_DISMISSED: {
      title: 'JAVOB BERILDI',
      subtitle: 'A YAKUN (3 TADAN) · QOCHISH',
      epilogue:
        'Sovuq yomg‘irga otilib chiqasiz va binoni yengdim deb o‘ylaysiz — ammo peshonangizni artganingizda barmoqlaringizda yangi oq bo‘r changini ko‘rasiz. Telefoningiz 1994-yil 14-noyabrdan beri tarmoqsiz, Martin Halstead’ning xabari g‘oyib bo‘lgan, Yo‘qlama zalidagi so‘nggi suratda esa doska yonida turgan sharpa — sizning o‘zingiz. Demak, 21-partada kamerangizni ushlab boshqa birov o‘tirgan edi.',
    },
    B_PRESENT: {
      title: 'YORLIQLANGAN (BOR)',
      subtitle: 'B YAKUN (3 TADAN) · QABUL QILINDI',
      epilogue:
        'So‘nggi qo‘ng‘iroq bir marta chalinadi. 21-partaga o‘tirishingiz bilan daftardagi har bir ismni yoddan bilishingizni anglaysiz — jumladan, ularning yonidagi o‘z dastxatingizni ham. Yo‘lak oxirida eshik ochiladi, qadam tovushlari yomg‘irga chiqib ketadi — ertaga esa darvoza tashqarisida yana bir mashina to‘xtaydi.',
    },
    C_NEW_TEACHER: {
      title: 'YANGI O‘QITUVCHI',
      subtitle: 'C YAKUN (3 TADAN) · HALQA UZILDI',
      epilogue:
        'O‘qituvchi qatoriga "JAVOB BERILDI" deb yozishingiz bilan butun bino muzlab qoladi. Tungi ko‘chaga qadam qo‘yganingizda, kalitlaringiz hamyoningiz yonidagi laminatlangan kartaga uriladi — 1994-yilgi o‘z xodim guvohnomangizga. Mashina rulining ortidagi qorong‘i bo‘sh o‘rindiqdan esa shivir eshitiladi: «Dars tugadi, janob Mercer.»',
    },
    badgeLine:
      'ALDERBROOK 14-MAKTAB · XODIM GUVOHNOMASI: D. MERCER — O‘RINBOSAR O‘QITUVCHI (1994-YIL 14-NOYABR)',
    chapterEndTitle: 'SO‘NGGI YO‘QLAMA',
    chapterEndSubtitle: 'I BOB YAKUNI',
    statClues: 'DSLR dalillar',
    statDepth: 'Shimoliy qanot chuqurligi',
    statRollCall: 'Radiodan yo‘qlama',
    answered: 'Javob berilgan',
    silent: 'Jim turilgan',
    restartBtn: 'Yangi smena boshlash',
  },
  director: {
    paAnnouncement:
      'So‘nggi qo‘ng‘iroq. Qolgan barcha o‘quvchilar yakuniy yo‘qlama uchun 204-sinfga kirsin.',
    rollCallPrompt: 'So‘nggi qo‘ng‘iroq. Sinf tekshiruvi... Mercer, Daniel?',
    rollCallSilentDark: 'Radiokarnay shiqillab o‘chdi. Qorong‘ilikda qimirlamay turish sizni saqlab qoldi.',
    rollCallAnswered:
      'Ismingiz chaqirilganda javob berdingiz. Zaldagi nimadir sizni hozirgina «BOR» deb belgiladi.',
    rollCallMovedOrLit:
      'Qimirladingiz yoki fonarni yoqiq qoldirdingiz — yo‘lakdagi nimadir sizni eshitib qoldi.',
  },
  toasts: {
    pickedKeys: 'Alderbrook kalitlari olindi (Darvoza kodi: 0419).',
    pickedCamera: 'Tekshiruv DSLR kamerasi olindi. Nishonga olish uchun [O‘ng tugma] yoki [C] ni bosing.',
    needGearFirst: 'Avval stol ustidan kalitlar va DSLR kamerani oling.',
    breakerLocked:
      'Shimoliy qanot magnit qulfi yoqilgan. O‘qituvchilar xonasidagi 3 soatli elektr shitini yeching.',
    breakerSolved: 'Shimoliy qanot magnit qulfi ochildi! Arxiv zinapoyasiga qayting.',
    hallExitLocked: 'Chiqish eshigi qulflangan — avval Asosiy daftardagi 21-qatorni hal qiling.',
    hallBreaksOpen: 'Yo‘lak yorilib ochildi — oldinda Yo‘qlama zali.',
    hallUnlocked: 'Yo‘lak nihoyat ochildi — Yo‘qlama zaliga yo‘l ochiq.',
    wingCleared: (progress) => `Qism o‘tildi (${progress}/3). Shimoliy qanot ichkarisiga...`,
    wrongTurn: 'Noto‘g‘ri burilish — yo‘lak yana takrorlandi (Halqa 0/3).',
    frontDoorsLooped: 'Old eshiklar yana Asosiy yo‘lakka olib chiqdi...',
    staffMemo:
      'Xodimlar yozuvi (1994): "O‘rinbosar 35mm kamera ko‘tarib kelib, soat 06:00 da buzishni talab qildi. Qoida: barcha 20 parta va chiroqlar me’yorda bo‘lsa SHIMOLGA yuring — aks holda JANUBGA qayting (3 marta)."',
    ledgerDismissed: 'Daftar o‘zgartirildi ("JAVOB BERILDI"). Shimoli-sharqiy chiqish eshigidan chiqing.',
    line21StruckOut: '21-qator o‘chirildi. Shimoli-sharqiy chiqish eshigiga yetib oling!',
    line21Guidance:
      'Ismingiz 21-qatorda turibdi. Shimoliy qanotni ochish uchun O‘qituvchilar xonasidagi elektr shitini toping.',
    shoulderGrabAfter: 'Muzdek qo‘l yelkangizdan tutdi — ammo ortingizdagi yo‘lak bo‘m-bo‘sh.',
  },
  prompts: {
    aptKeys: '[E] Alderbrook kalitlarini olish (Kod: 0419)',
    aptCamera: '[E] Tekshiruv DSLR kamerasini olish',
    aptDrive: '[E] Alderbrook 14-sonli maktabga haydash',
    gateUnlock: '[E] Kirish eshigini ochish (Darvoza kodi: 0419)',
    inspectRegister: '[E] 1994-yilgi Yo‘qlama daftarini ko‘rish',
    enterMainCorridor: '[E] Asosiy yo‘lakka kirish',
    tryFrontExitDoors: '[E] Old chiqish eshiklarini tortib ko‘rish',
    exitToGate: '[E] Hovli darvozasiga chiqish',
    returnReception: '[E] Qabulxonaga qaytish',
    enter204: '[E] 204-sinfxonaga kirish',
    enter205: '[E] 205-sinfxonaga kirish (Kuzatuv)',
    enter206: '[E] 206-sinfxonaga kirish (Imtihon)',
    enterFaculty: '[E] O‘qituvchilar xonasiga kirish',
    checkArchiveStairwell: '[E] 2-qavat Arxiv zinapoyasini tekshirish',
    exitToMainCorridor: '[E] Asosiy yo‘lakka chiqish',
    enterNorthWing: '[E] Shimoliy qanot yo‘lagiga kirish (Xaritada yo‘q)',
    returnMainCorridor: '[E] Asosiy yo‘lakka qaytish',
    exit205: '[E] 205-xonadan Asosiy yo‘lakka chiqish',
    exit206: '[E] 206-xonadan Asosiy yo‘lakka chiqish',
    readStaffMemo: '[E] Xodimlar hisobotini o‘qish (1994-yil 14-noyabr)',
    breakerUnlocked: '[E] Elektr shiti (SHIMOLIY QANOT OCHIQ)',
    breakerInspect: '[E] Shahar elektr shitini tekshirish (204 / 205 / 206)',
    exitFaculty: '[E] O‘qituvchilar xonasidan chiqish',
    enterAttendanceHall: '[E] Yo‘qlama zaliga kirish',
    proceedNorth: (depth, progress) => `[E] Shimolga yurish (Chuqurlik ${depth} — ${progress}/3)`,
    turnBackSouth: '[E] Janubga qaytish (G‘ayritabiiy belgi bo‘lsa)',
    inspectClassroomNum: (roomNum) => `[E] ${roomNum}-sinfxonani tekshirish`,
    returnNorthWing: '[E] Shimoliy qanot yo‘lagiga qaytish',
    inspectMasterRegister: '[E] Asosiy Yo‘qlama daftarini tekshirish',
    sitEmptySeat21: '[E] Bo‘sh o‘ringa o‘tirish (21-parta)',
    stepOutExitDoor: '[E] Maktab chiqish eshigidan tashqariga chiqish',
    hallExitLocked: '[E] Chiqish eshigi (Qulflangan — Daftarda 21-qatorni hal qiling)',
  },
  world3d: {
    schoolSign: 'ALDERBROOK 14-SONLI SHAHAR MAKTABI',
    closureNotice: [
      'SHAHAR ARXIVI BILDIRISHNOMASI',
      '1994-YIL NOYABR — YOPILGAN',
      'BUZISH REJALASHTIRILGAN',
      'FAQAT RUXSAT ETILGAN TEKSHIRUV',
    ],
    plaqueFaculty: 'O‘QITUVCHILAR',
    plaqueArchive: 'ARXIV',
    plaqueNorthWing: 'SHIMOLIY QANOT',
    wingBannerSubtitle: (roomNumber, progress) => `XONA ${roomNumber} · HALQA ${progress}/3`,
    wingLabelEven: (letter) => `${letter} QANOT — 2.5-QAVAT`,
    wingLabelOdd: (depth) => `SHIMOLIY QANOT — CHUQURLIK ${depth}`,
    chalkboards: {
      period6: '14-NOYABR — 6-DARS',
      attendanceNov14: 'YO‘QLAMA — 14-NOYABR',
      obs205: '14-NOYABR — KUZATUV (16:40)',
      exam206: 'IMTIHON — JIM TURING (16:50)',
      finalHall: 'SO‘NGGI YO‘QLAMA — BARCHA BOR',
      infNone: '14-NOYABR — SO‘NGGI DARS',
      infExtra21stDesk: '21 KISHI BOR — 1-QATORNI TEKSHIRING',
      infBackwardsChairs: 'ORQANGIZGA QARAMANG',
      infRedWash: 'DARHOL ORQAGA QAYTING',
      infSubstituteFar: 'YO‘QLAMA KETMOQDA',
      infExtraLockers: 'YURISHDAN OLDIN PARTALARNI SANANG',
    },
    hiddenClues: {
      room204Caption: 'O‘qituvchi stoli yonidagi ortiqcha stul (faqat kamerada ko‘rinadi)',
      room205Lines: ['KALIT TARTIBI:', '204 -> 205 -> 206'],
      room205Caption: 'Yashirin bo‘r yozuvi: Avtomat tartibi 204 -> 205 -> 206',
      room206Lines: ['1968 · 1979 · 1988 · 1994', 'U HAR KECHA TASHQARIDA TO‘XTAYDI'],
      room206Caption: 'Yashirin yozuv: 1968 · 1979 · 1988 · 1994 — "U har kecha tashqarida to‘xtaydi"',
      facultyLines: ['YO‘QLAMA QOIDASI:', 'FONARNI O‘CHIR · JAVOB BERMA'],
      facultyCaption: 'Qizil siyohli ogohlantirish: Fonarni o‘chiring va yo‘qlamaga aslo javob bermang',
    },
    staffBadge: {
      header: 'ALDERBROOK #14',
      role: 'O‘RINBOSAR',
    },
  },
  investigation: INVESTIGATION_UZ,
  nightShift: NIGHT_SHIFT_UZ,
  narration: {
    nar_01_apartment:
      'Tong otmasdan oddiy bir tekshiruv, Daniel. Kalitlar va kamera stol ustida — shoshilishga hojat yo‘q.',
    nar_02_gate:
      'Alderbrook 1994-yil 14-noyabrda yopilgan. Diqqat bilan qarang — kimdir ikkinchi qavatda siz uchun chiroq yoqib qoldiribdi.',
    nar_03_reception:
      'Nizom bo‘yicha yigirmata parta, ammo maktab yopilgandan keyin ham bo‘r sotib olishda davom etishgan. Istasangiz daftarni ko‘ring, so‘ng asosiy yo‘lakka o‘ting.',
    nar_04_corridor_first:
      'To‘g‘riga — 204-sinfxonaga. Havo hali ham qanchalik iliqligini sezdingizmi — go‘yo qo‘ng‘iroq bir daqiqa oldin chalingandek.',
    nar_05_room204_entry:
      'Obyektivni ko‘tarishdan oldin partalarni sanang, Daniel. Ro‘yxatda yigirmata… nega bitta ortiqcha stul turganini sezsangiz, menga ayting.',
    nar_06_chair_anomaly:
      'Orqangizga o‘girildingiz — u esa g‘oyib bo‘ldi. Kamerangiz faqat xonaning ichidagi narsalarni ko‘rsatyapti, deb hali ham ishonasizmi?',
    nar_07_corridor_shifted:
      'Qiziq — ko‘zingizni uzishingiz bilan yo‘laklar cho‘zilib ketarkan. Kecha 205 va 206-xonalar qulf emasdi… boring, u yerda kim o‘tirganini ko‘ring.',
    nar_08_hesitation:
      'Nega to‘xtab qoldingiz? Anavi eshik ortidagi qadam tovushlarini ikkalamiz ham eshityapmiz… yo shu qorong‘ilikda qolishni afzal ko‘rasizmi?',
    nar_09_room205_peek:
      'Xotirjam bo‘ling — bu shunchaki kuzatuv oynasidagi o‘z aksingiz edi. Kadrdan chetlashishi biroz uzoq cho‘zilib ketmadimi?',
    nar_10_exit_lie:
      'Halcyon uchun yetarlicha surat olding. Hoziroq qabulxonaga qayt — hovliga chiqadigan eshiklar ochiq. Va’da beraman.',
    nar_11_exit_mock:
      'Eh, Daniel… o‘sha oyna ortida hali ham ko‘cha borligiga chindan ishondingmi? Qo‘ng‘iroqdan oldin kimdir ketishi mumkin deb nega o‘ylading?',
    nar_12_infinite_wing:
      'Hammasi joyida bo‘lsa shimolga, yolg‘on sezsang janubga — diqqat bilan o‘qi. Uyg‘onish uchun uchta to‘g‘ri burilish… lekin aylanib yurishingni tomosha qilish menga juda yoqyapti.',
    nar_13_loop_reset:
      'Noto‘g‘ri eshik. Besh qadam oldin nima ko‘rganingni unutdingmi — yoki har kecha bu yerga nega qaytib kelishingni endi eslay boshladingmi?',
    nar_14_pre_grab:
      'Orqangga qarama, Daniel… men shundoq ortingda turibman. Qimirlamay tur — seni «bor» deb belgilab qo‘yay.',
    nar_15_hall_entry:
      'Qorong‘ilikda yigirma bitta parta kutib turibdi. Kurtkang yengiga qara, Daniel — oq bo‘r changi. Seni topish uchun hech qachon uzoq qidirishimga to‘g‘ri kelmagan.',
    nar_16_register_final:
      'Mana o‘sha daftar. O‘z ismingni o‘chirib yomg‘irga chiqib ket… yoki yigirma birinchi o‘ringa o‘tir-da, qachondir uyga qaytganman deb o‘zingni aldashni bas qil.',
  },
};
