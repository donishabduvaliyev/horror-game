/** Uzbek (O‘zbekcha) localization mirror for Investigation, Archive, Interrogation & Period 1 UI. */
import type { InvestigationLocale } from './investigationEn.ts';

export const INVESTIGATION_UZ: InvestigationLocale = {
  prompts: {
    inspectArchiveTerminal: 'O‘qituvchilar arxiv terminalidan foydalanish',
    inspectNotebook: (name) => `${name} daftarini ko‘zdan kechirish`,
    questionNpc: (name, roleLabel) => `${name} (${roleLabel}) bilan suhbatlashish`,
    escapeClassroom: 'QOCHING — Asosiy yo‘lakka chiqing!',
    doorLockedUntilQuarantine:
      'Avval 204-sinf shaxslarini tekshiring va [Tab] orqali karantin qarorini qabul qiling.',
  },
  labels: {
    studentRole: 'O‘quvchi',
    teacherRole: 'O‘qituvchi',
    caseboardTitle: 'HALCYON ISH TAXTASI — 1-DARS (204-SINF)',
    tabSuspects: 'Gumonlanuvchilar va Karantin',
    tabEvidence: 'Dalillar va Ziddiyatlar',
    tabPhotos: 'DSLR Suratlar',
    classificationVerified: 'TASDIQLANGAN',
    classificationDisputed: 'BAHS-MUNOZARALI',
    classificationUnverified: 'TASDIQLANMAGAN',
    markTrust: 'Ishonish',
    markSuspicious: 'Shubhali',
    markQuarantine: 'Karantinga belgilash',
    quarantineBtn: 'Karantin buyrug‘ini tasdiqlash',
    quarantineLockedHint: 'Karantin qarori uchun kamida 2 ta dalil to‘plang.',
    quarantinedBadge: 'KARANTINDA',
    closeBtn: 'Yopish [Esc]',
    logToCaseboardBtn: 'Ish taxtasiga yozish',
    alreadyLoggedBadge: 'Ish taxtasida saqlandi',
    contradictionsHeader: 'ANIQLANGAN ZIDDIYATLAR',
    noContradictionsYet:
      'Hozircha bevosita ziddiyat bog‘lanmagan. Arxiv yozuvlari, daftarlar va so‘roqlarni solishtiring.',
    noEvidenceYet:
      'Hali dalil qayd etilmagan. Daftarlarni tekshiring, o‘quvchilarni so‘roq qiling, arxivga kiring yoki DSLR bilan suratga oling.',
    archiveTitle: 'ALDERBROOK 14-MAKTAB — O‘QITUVCHILAR ARXIVI v1.94',
    archiveSubtitle: 'UZVIYLIK LOYIHASI SHAXSLAR REYESTRI · 204-TERMINAL',
    archiveSearchPlaceholder: 'Ism yoki ID bo‘yicha qidiring (masalan: Hayes, AB-204-06, 1994)...',
    archiveSelectPrompt: 'Tasdiqlangan 1994-yil tarixini ko‘rish uchun chapdagi hujjatni tanlang.',
    notebookTitle: 'PARTA DAFTARINI TEKSHIRISH',
    interrogationTitle: 'JOYIDA SO‘ROQ',
    questionsLeft: (remaining, total) => `Qolgan savollar: ${remaining}/${total}`,
    trustLabel: 'Hamkorlik',
    demeanorCalm: 'Xotirjam',
    demeanorNervous: 'Bezovta',
    demeanorDefensive: 'Ehtiyotkor',
    topicPersonal: 'Shaxsiy va oila',
    topicLesson: 'Bugungi dars va sanalar',
    topicPeers: 'Sinfdoshlar va kechagi kun',
    debriefTitle: '1-DARS YAKUNLANDI — NIMADIR NOTO‘G‘RI',
    debriefAccuracyCorrect: 'QAROR TASDIQLANDI: 1-o‘rindagi o‘quvchi soxta shaxs bo‘lib chiqdi.',
    debriefAccuracyWrong: 'QAROR XATO BO‘LDI: Begunoh o‘quvchi ajratildi, taqlidchi esa kuzatib turdi.',
    debriefStatsEvidence: 'To‘plangan dalillar',
    debriefStatsContradictions: 'Topilgan ziddiyatlar',
    debriefStatsDeductions: 'Bog‘langan xulosalar',
    debriefStatsCaught: 'Qora ekran tiklanishlari',
    debriefReplayBtn: '1-darsni qayta boshlash',
    debriefExploreBtn: 'Maktab bo‘ylab davom etish',
    debriefTitleForPeriod: (period) =>
      period === 2
        ? '2-DARS YAKUNLANDI — HECH KIM ESLAMAYDI'
        : '1-DARS YAKUNLANDI — NIMADIR NOTO‘G‘RI',
    debriefAdvanceBtn: (nextPeriod) =>
      `${nextPeriod}-darsga o‘tish: Hech kim eslamaydi`,
    debriefAccuracyCorrectP2:
      'QAROR TASDIQLANDI: 205-sinf 2-o‘rinda ikkala ro‘yxatda takrorlangan soxta shaxs bor edi.',
    debriefAccuracyWrongP2:
      'QAROR XATO BO‘LDI: Haqiqiy guvoh ajratildi, Samuel Ortiz esa jilmaygancha chiqib ketdi.',
    caseboardTitleForPeriod: (period) =>
      period === 2
        ? 'HALCYON ISH TAXTASI — 2-DARS (205 VA 206-SINF)'
        : 'HALCYON ISH TAXTASI — 1-DARS (204-SINF)',
    archiveTamperedTag: '[YOZUV O‘ZGARTIRILGAN?]',
    unauthorizedPhotoCaption: 'Ruxsatsiz kadr — Vaqt belgisi 1994-11-14 (Siz tugmani bosmagansiz)',
    confirmedDeductionsHeader: 'TASDIQLANGAN XULOSALAR',
    noLinkedDeductionsYet:
      'Hali bog‘langan xulosalar yo‘q. Rasmiy dalil chiqarish uchun quyida ikkita zid keluvchi qaydni ketma-ket bosing.',
    linkInstructions:
      'SOLISHTIRISH: Ziddiyatni tekshirish uchun avval bitta dalilni, so‘ngra ikkinchi dalilni bosing.',
    linkSelectSecond: (title) =>
      `TANLANDI: "${title}" — ziddiyatni tekshirish uchun ikkinchi dalilni bosing.`,
    linkCancelBtn: 'Bekor qilish',
    linkConfirmedBadge: 'TASDIQLANDI',
    linkedTag: 'BOG‘LANGAN',
    linksShortLabel: 'Bog‘lam',
    caseStrengthThin: 'Ish: Kuchsiz',
    caseStrengthDeveloping: 'Ish: Shakllanmoqda',
    caseStrengthCompelling: 'Ish: Jiddiy',
    consequenceHeader: 'QAROR OQIBATLARI',
    consequenceContained:
      '1-parta sovuq jimjitlikda bo‘shab qoldi. Qolganlar biroz tinchlandi — biroq nega partada hamon iliq qalam yotganini hech kim tushuntira olmadi.',
    consequenceAlienated: (names) => `Hamkorlikdan bosh tortgan guvohlar: ${names}.`,
    consequenceWitnessAltered: (name) =>
      `Xato karantindan so‘ng ${name} avvalgi ko‘rsatmasini jimgina o‘zgartirdi.`,
    consequenceUncontained:
      'Nazoratdan chiqqan taqlid: Vahima chog‘ida ko‘rinmas shaxs boshqa o‘quvchilar orasiga singib ketdi.',
    profilerHeader: 'HALCYON / XULQ-ATVOR KUZATUVI',
  },
  toasts: {
    evidenceLogged: (title) => `Ish taxtasiga qo‘shildi: ${title}`,
    quarantineCorrect: (name) =>
      `${name} partadan g‘oyib bo‘ldi. Maya pichirlaydi: "Shoshmang… 1-o‘rin noyabrdan beri bo‘sh ediku…"`,
    quarantineWrong: (name) =>
      `${name} arxiv oynasi ortiga olindi. Qolganlar qo‘rquv bilan chekindi — ishonch yo‘qoldi.`,
    escapeAlert: 'YORUG‘LIK UZILDI — Doska yonida nimadir turibdi! Chiqish eshigiga yuguring!',
    blackoutReset:
      'QORA EKRAN TIKLANISHI — Dalillaringiz saqlandi, biroq kamerangizda ortiqcha kadr paydo bo‘ldi.',
    dslrSubjectLogged: (name, anomalous) =>
      anomalous
        ? `DSLR anomaliyasi: ${name} ortida ortiqcha soya qayd etildi!`
        : `DSLR shaxs surati saqlandi: ${name}`,
    deductionConfirmed: (summary) => `Ziddiyat bog‘landi: ${summary}`,
    deductionAlreadyLinked: 'Bu ziddiyat allaqachon Ish taxtasiga qadalgan.',
    deductionCorroborated: (subjectName) =>
      `Bir xil shaxs (${subjectName}), biroq bu ikki qayd bir-biriga zid emas.`,
    deductionNoLink: 'Bu ikki yozuv o‘rtasida tasdiqlangan ziddiyat topilmadi.',
    consequenceWitnessShift: (name) =>
      `Oqibatlardan keyin ${name} ro‘yxatdagi avvalgi ko‘rsatmasini o‘zgartirdi.`,
    period2Start:
      '2-DARS: HECH KIM ESLAMAYDI — Takroriy yozuvlar va qarama-qarshi guvohliklarni topish uchun 205 va 206-sinflarni tekshiring.',
    quarantineCorrectP2: (name) =>
      `${name} bo‘r panjarasi ortida g‘oyib bo‘ldi. Janob Hale pichirlaydi: "Shoshmang… Ortiz oktabrda ketgan ediku…"`,
  },
  archiveRecords: {
    stu_204_oliver: {
      code: 'AB-204-06',
      name: 'Oliver Hayes',
      homeroom: '204-sinf — 1-parta',
      status: 'RO‘YXATDA (OXIRGI KELGAN: 13-NOYABR)',
      familyNote: 'Onasi: Eleanor Hayes — 1994-yil mart oyida vafot etgan (St. Jude shifoxonasi).',
      historyNote: '1992-yil oktabrda ko‘chib kelgan. Tibbiy kartaga ko‘ra umrbod chapaqay.',
      attendanceNote: 'Kecha (13-noyabr) DARSDA YO‘Q EDI — o‘qituvchi jurnalida belgilangan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv AB-204-06: Oliver Hayes hujjati',
      evidenceDetail:
        'Chapaqay. Kecha (13-noyabr) darsda yo‘q deb belgilangan. Onasi Eleanor Hayes 1994-yil martda vafot etgan.',
    },
    stu_204_maya: {
      code: 'AB-204-01',
      name: 'Maya Alvarez',
      homeroom: '204-sinf — 2-parta',
      status: 'RO‘YXATDA — FAOL',
      familyNote: 'Onasi: Sofia Alvarez (Telefon raqami saqlangan).',
      historyNote: 'Munozara to‘garagi hamraisi; Evelyn Chen bilan yaqin do‘st.',
      attendanceNote: '10–13-noyabr kunlari uzluksiz darsda bo‘lgan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-204-01: Maya Alvarez hujjati',
      evidenceDetail: '10–13-noyabr davomati to‘liq tasdiqlangan. O‘ng qo‘l. Uzilish yo‘q.',
    },
    stu_204_thomas: {
      code: 'AB-204-02',
      name: 'Thomas Bennett',
      homeroom: '204-sinf — 3-parta',
      status: 'RO‘YXATDA — FAOL',
      familyNote: 'Otasi: Howard Bennett (Shahar xo‘jaligi texnigi).',
      historyNote: 'Matematika daftari chetiga qush chizgani uchun tez-tez tanbeh oladi.',
      attendanceNote: '13-noyabr darsda; burni qonagani uchun 15 daqiqa tibbiyot xonasiga chiqqan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-204-02: Thomas Bennett hujjati',
      evidenceDetail: 'Ro‘yxat tasdiqlangan. Kecha 15 daqiqa tibbiyot xonasida bo‘lgan; o‘ng qo‘l.',
    },
    stu_204_evelyn: {
      code: 'AB-204-03',
      name: 'Evelyn Chen',
      homeroom: '204-sinf — 4-parta',
      status: 'RO‘YXATDA — NAZORATCHI',
      familyNote: 'Ota-onasi: Doktor Lin va Grace Chen.',
      historyNote: 'Janob Vance uchun kunlik yo‘qlama navbatchisi etib tayinlangan.',
      attendanceNote: '13-noyabr darsda; bo‘r hisobini imzolagan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv AB-204-03: Evelyn Chen hujjati',
      evidenceDetail: 'Sinf navbatchisi. Chapaqay. Kechagi jurnalni janob Vance bilan birga imzolagan.',
    },
    stu_204_caleb: {
      code: 'AB-204-04',
      name: 'Caleb Dawson',
      homeroom: '204-sinf — 5-parta',
      status: 'RO‘YXATDA — SINOV MUDDATI',
      familyNote: 'Vasiy: Xolasi Ruth Dawson.',
      historyNote: 'O‘tgan hafta ikki marta kech qolgan; tuman tekshiruvchilarini yoqtirmaydi.',
      attendanceNote: '13-noyabr darsda (16:30 gacha qo‘shimcha mashg‘ulotda qolgan).',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-204-04: Caleb Dawson hujjati',
      evidenceDetail: 'Intizomiy ogohlantirishda, lekin 13-noyabr 16:30 gacha maktabda bo‘lgani tasdiqlangan.',
    },
    stu_204_hannah: {
      code: 'AB-204-05',
      name: 'Hannah Ellis',
      homeroom: '204-sinf — 6-parta',
      status: 'RO‘YXATDA — FAOL',
      familyNote: 'Onasi: Clara Ellis.',
      historyNote: 'Rassomlik tanlovi nomzodi; sukunat daqiqalarida kuzatuvchan.',
      attendanceNote: '13-noyabr darsda.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv AB-204-05: Hannah Ellis hujjati',
      evidenceDetail: 'Chapaqay rassom o‘quvchi; 1994-yilgi ro‘yxat va kechagi davomat toza.',
    },
    tch_204_vance: {
      code: 'FAC-204-01',
      name: 'Arthur Vance',
      homeroom: 'O‘qituvchi — Fuqarolik va Tarix',
      status: 'DOIMIY SHTAT',
      familyNote: 'Favqulodda aloqa: Alderbrook qo‘shimcha binosi.',
      historyNote: '1994-yil oktabrda Uzviylik loyihasiga qarshi norozilik bildirishnomasi yozgan.',
      attendanceNote: '13-noyabr 204-sinf varaqlarini imzolagan; 1-o‘rin bo‘sh ekanini belgilagan.',
      handednessNote: 'Yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv FAC-204-01: Arthur Vance',
      evidenceDetail: 'Shtatli o‘qituvchi. 13-noyabr varaqasida Oliver Hayesni YO‘Q deb belgilagan.',
    },
    emp_1994_daniel: {
      code: 'CONT-1994-21',
      name: 'Mercer, Daniel [YASHIRILGAN]',
      homeroom: '21-GURUH — ARXIV MUHRLANGAN',
      status: 'UZVIYLIK KO‘CHIRISH / QAYTA CHAQIRILGAN',
      familyNote: 'Ota-ona satri Halcyon qabul buyrug‘i bilan o‘chirilgan.',
      historyNote: 'Asl o‘rindiq 1994-yil 14-noyabrda bo‘shagan. 1–5-darslar uchun shaxs qayta tiklangan.',
      attendanceNote: 'BOR — QARSHI IMZO KUTILMOQDA.',
      handednessNote: 'Holat: CHIQARILMASIN.',
      evidenceTitle: 'Muhrlangan Uzviylik yozuvi: Daniel Mercer',
      evidenceDetail:
        '1994-yilgi Uzviylik #21 yozuvida Daniel Mercerning o‘z ismi turibdi — muhri: "CHIQARILMASIN".',
    },
    stu_205_nora: {
      code: 'AB-205-01',
      name: 'Nora Lind',
      homeroom: '205-sinf — 1-parta',
      status: 'RO‘YXATDA — FAOL',
      familyNote: 'Onasi: Helen Lind (Tuman kutubxonachisi).',
      historyNote: 'Maktab yilnoma suratchisi; kuzatuv seminarlarini qoldirmaydi.',
      attendanceNote: '13 va 14-noyabr kunlari 205-sinfda bor.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-205-01: Nora Lind hujjati',
      evidenceDetail: '205-sinfdagi haqiqiy o‘quvchi; 1994-yilgi hujjati toza.',
    },
    stu_205_sam: {
      code: 'AB-205-02',
      name: 'Samuel Ortiz',
      homeroom: '205-sinf — 2-parta',
      status: 'RO‘YXATDA — FAOL (SEMINAR)',
      familyNote: 'Amakisi: Ray Ortiz (Okrug kotibi).',
      historyNote: '1994-yil 12-noyabrda 205-sinf fuqarolik seminariga kiritilgan.',
      attendanceNote: 'Kecha 15:00–16:15 oralig‘ida 205-sinfda BOR deb belgilangan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-205-02: Samuel Ortiz (205-sinf)',
      evidenceDetail: 'Faol ro‘yxat Samuel Ortizni kecha 15:00–16:15 da 205-sinfda ko‘rsatmoqda.',
    },
    dup_206_sam: {
      code: 'DUP-206-02',
      name: 'Samuel Ortiz [TAKRORIY YOZUV]',
      homeroom: '206-sinf — KO‘CHIRILGAN / VAFOT JURNALI',
      status: 'TAKRORIY XATO · 1994-YIL OKTABR KO‘CHISHI',
      familyNote: 'Shoshilinch aloqa 1994-yil 19-oktabrda uzilgan.',
      historyNote: 'Asl 206-sinf fayli oktabrda yopilgan — biroq 12-noyabrda aynan o‘sha ID bilan qayta ochilgan.',
      attendanceNote: 'ZIDDIYAT: 206-sinf jurnali ham kecha 15:00 imtihonida Ortiz S. ni o‘tirgan deb ko‘rsatadi.',
      handednessNote: 'Kotib muhri: QAYSI HUJJAT HAQIQIY EKANINI TEKSHIRING.',
      evidenceTitle: 'Takroriy hujjat DUP-206-02: Samuel Ortiz',
      evidenceDetail:
        'Zid 1994-yil yozuviga ko‘ra Samuel Ortiz oktabrda 206-sinfdan chiqib ketgan, ammo kechagi 15:00 imtihonida ham bor.',
    },
    stu_205_claire: {
      code: 'AB-205-03',
      name: 'Claire Sato',
      homeroom: '205-sinf — 3-parta',
      status: 'RO‘YXATDA — FAOL',
      familyNote: 'Otasi: Kenji Sato (Shahar me’mori).',
      historyNote: 'Maktab e’lonlarini aniq stenografik daftarda yuritadi.',
      attendanceNote: '13-noyabr 205-sinfda bor.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv AB-205-03: Claire Sato hujjati',
      evidenceDetail: '205-sinfdagi chapaqay o‘quvchi; aniq sanalangan stenografik guvoh.',
    },
    tch_205_hale: {
      code: 'FAC-205-01',
      name: 'Martin Hale',
      homeroom: 'O‘qituvchi — 205-sinf seminar rahbari',
      status: 'DOIMIY SHTAT',
      familyNote: 'Yaqin qarindoshi: Margaret Hale.',
      historyNote: '1994-yil oktabrda Ortiz va Lind ustidan qo‘shimcha Uzviylik nazorati olgan.',
      attendanceNote: 'Bu hafta takroriy yozuvlarni sezmagandek har ikki 205-sinf varaqasini imzolagan.',
      handednessNote: 'Yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv FAC-205-01: Martin Hale',
      evidenceDetail: '205-sinf o‘qituvchisi; takroriy ro‘yxatlarni xabar bermasdan tasdiqlagan.',
    },
    stu_206_lucas: {
      code: 'AB-206-01',
      name: 'Lucas Vance',
      homeroom: '206-sinf — 1-parta',
      status: 'RO‘YXATDA — IMTIHON GURUHI',
      familyNote: 'Amakisi: Arthur Vance (204-sinf o‘qituvchisi).',
      historyNote: 'Tinchroq yoritish so‘rab 206-imtihon guruhiga o‘tgan.',
      attendanceNote: '13-noyabr 206-sinfda bor.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-206-01: Lucas Vance hujjati',
      evidenceDetail: 'Arthur Vancening jiyani; 206-sinf ro‘yxati toza.',
    },
    stu_206_iris: {
      code: 'AB-206-02',
      name: 'Iris Kowalski',
      homeroom: '206-sinf — 2-parta',
      status: 'RO‘YXATDA — IMTIHON GURUHI',
      familyNote: 'Onasi: Mara Kowalski.',
      historyNote: 'Imtihon o‘rinlarini juda aniq eslab qoladi.',
      attendanceNote: '13-noyabr 206-sinfda bor.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv AB-206-02: Iris Kowalski hujjati',
      evidenceDetail: 'Tasdiqlangan 206-sinf o‘quvchisi.',
    },
    stu_206_devon: {
      code: 'AB-206-03',
      name: 'Devon Brooks',
      homeroom: '206-sinf — 3-parta',
      status: 'RO‘YXATDA — IMTIHON GURUHI',
      familyNote: 'Onasi: Paula Brooks.',
      historyNote: 'Matematika papkasida eski maktab gazeta kesmalarini saqlaydi.',
      attendanceNote: '13-noyabr 206-sinfda bor.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv AB-206-03: Devon Brooks hujjati',
      evidenceDetail: '206-sinf chapaqay o‘quvchisi; 1994-yilgi e’lonlarni to‘playdi.',
    },
  },
  notebooks: {
    stu_204_oliver: {
      header: 'Daftar — Oliver Hayes (1-parta)',
      writtenDate: 'Sarlavha sanasi: 2026-YIL 14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Kuchli O‘NG QO‘L qiyaligi — qalam o‘ng qo‘lda ushlangan.',
      excerpt:
        '14-bet: "Hamma bor bo‘lmaguncha hech kim ketmaydi. Hamma bor bo‘lmaguncha hech kim ketmaydi." (Chetida 19 qator qaytarilgan.)',
      evidenceTitle: 'Daftar anomaliyasi: Oliver o‘ng qo‘lda va kelajak sanasi bilan yozyapti',
      evidenceDetail:
        'Oliver O‘NG qo‘lda yozyapti; sana "2026-yil 14-noyabr" deb yozilgan va "Hamma bor bo‘lmaguncha hech kim ketmaydi" jumlasi takrorlangan.',
    },
    stu_204_maya: {
      header: 'Daftar — Maya Alvarez (2-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Tartibli o‘ng qo‘l husnixati.',
      excerpt:
        '14-bet: Shahar nizomlari haqida aniq yozuvlar va chetida kichik qayd: "Evidan so‘rash kerak — nega Oliver tushlikda Olly laqabiga qaramadi?"',
      evidenceTitle: 'Maya daftaridagi chekka yozuv',
      evidenceDetail: 'Oddiy 1994-yil qoralamalari; Oliver bugun o‘z laqabini tanimaganini qayd etgan.',
    },
    stu_204_thomas: {
      header: 'Daftar — Thomas Bennett (3-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Shoshma-shoshar o‘ng qo‘l bosma yozuv.',
      excerpt:
        'Chala yozilgan konspekt ustida qarg‘a rasmlari va burchakda: "16:15 qo‘ng‘irog‘i HALI HAM BUZUQMI?"',
      evidenceTitle: 'Thomas daftari',
      evidenceDetail: 'Qarg‘a rasmlari va buzuq qo‘ng‘iroq haqidagi qaydlar; 1994-yilgi ma’lumotlarga mos.',
    },
    stu_204_evelyn: {
      header: 'Daftar — Evelyn Chen (4-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Aniq chapaqay yozuv.',
      excerpt:
        'Muqova ichidagi navbatchi varaqasi: "13-noyabr bo‘r: 3 quti. Kelmagan: Oliver H. (1-o‘rin). Radiator yonidan g‘alati hid."',
      evidenceTitle: 'Navbatchi nazorat varaqasi (Evelyn)',
      evidenceDetail: 'Evelynning ro‘yxatida 13-noyabr kuni "Oliver H." KELMAGAN deb aniq yozilgan.',
    },
    stu_204_caleb: {
      header: 'Daftar — Caleb Dawson (5-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Og‘ir o‘ng qo‘l yozuv.',
      excerpt:
        'Sahifalar deyarli bo‘sh, faqat bitta yozuv: "Kamera ko‘targan yangi odamga tikilishni bas qiling. Yana 16:30 gacha qolish."',
      evidenceTitle: 'Caleb daftari',
      evidenceDetail: 'Halcyon tekshiruvchilaridan norozilik; qolish vaqti arxiv bilan mos keladi.',
    },
    stu_204_hannah: {
      header: 'Daftar — Hannah Ellis (6-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Nozik chapaqay chizgilar.',
      excerpt:
        'O‘rtadagi sahifani qoplagan ko‘mir rasm: doska yonida qora paltoda turgan g‘ayritabiiy baland bo‘yli, og‘zi keng ochiq figura.',
      evidenceTitle: 'Hannah chizgan ko‘mir rasm',
      evidenceDetail: 'Hannah doska yonida ochiq paltoli baland bo‘yli yuzsiz qiyofani chizgan.',
    },
    stu_205_nora: {
      header: 'Daftar — Nora Lind (205-sinf · 1-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Aniq o‘ng qo‘l husnixati.',
      excerpt:
        'Chekka qayd: "Kecha 15:20 da Sam shu yerda — 205-sinfda mening qizil ruchkamni oldi; nega Iris u 206-da imtihon topshirdi deb qasam ichyapti?"',
      evidenceTitle: 'Nora daftari: 205-sinf vaqt qaydi',
      evidenceDetail: 'Nora kecha 15:20 da Samga 205-sinfda ruchka berganini yozib qo‘ygan.',
    },
    stu_205_sam: {
      header: 'Daftar — Samuel Ortiz (205-sinf · 2-parta)',
      writtenDate: 'Sarlavha sanasi: 19-OKTABR / 1994-YIL 14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Nusxalangan bir xil bo‘shliqlar — so‘zma-so‘z takrorlanadi.',
      excerpt:
        '"Uchinchi qo‘ng‘iroq seminar o‘z vaqtida tugashini bildiradi. Favvora yonida kut." To‘rt xil sanada aynan bir xil yozilgan.',
      evidenceTitle: 'Sam daftari: Yodlangan bir xil ibora',
      evidenceDetail: 'Har bir sahifada ikki xil sana bilan aynan bir xil gap so‘zma-so‘z takrorlangan.',
    },
    stu_205_claire: {
      header: 'Daftar — Claire Sato (205-sinf · 3-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Aniq chapaqay stenografiya.',
      excerpt:
        'Stenografiya: "Samdan oktabrdagi avtobus buzilishi haqida har safar so‘raganimda, u aynan o‘sha bir xil o‘n so‘zni qaytaradi."',
      evidenceTitle: 'Claire stenografik kuzatuvi',
      evidenceDetail: 'Claire Sam so‘roq qilinganda aynan bir xil yodlangan javobni qaytarishini qayd etgan.',
    },
    stu_206_lucas: {
      header: 'Daftar — Lucas Vance (206-sinf · 1-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Zich o‘ng qo‘l yozuvi.',
      excerpt:
        'Imtihon varaqasi chetida: "Arthur amakim 14-noyabr sanali 206-varaqqa imzo qo‘ymaslikni tayinladi."',
      evidenceTitle: 'Lucas imtihon varaqasi',
      evidenceDetail: 'Oddiy 206-sinf imtihon qoralamalari va janob Vance ogohlantirishi.',
    },
    stu_206_iris: {
      header: 'Daftar — Iris Kowalski (206-sinf · 2-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Tartibli o‘ng qo‘l ro‘yxati.',
      excerpt:
        'Quyi burchak ro‘yxati: "15:00 qo‘ng‘irog‘ida o‘tirganlar: 1. Lucas, 2. Men, 3. Devon, Orqa qator: Samuel Ortiz (radiatorga tikilib turdi)."',
      evidenceTitle: 'Irisning 206-sinf o‘rinlar ro‘yxati',
      evidenceDetail: 'Iris kecha soat 15:00 da Samuel Ortizni 206-sinfda o‘tirganini yozib olgan.',
    },
    stu_206_devon: {
      header: 'Daftar — Devon Brooks (206-sinf · 3-parta)',
      writtenDate: 'Gazeta kesmasi: 1994-YIL 20-OKTABR',
      handObservation: 'Qalam yo‘nalishi: Kesma atrofidagi chapaqay qaydlar.',
      excerpt:
        'Muqova ichiga yopishtirilgan oktabr xabarnomasi: "Ko‘chirilgan/Yo‘qolgan: Ortiz, Samuel — 206-sinfdagi o‘rni oilaviy tekshiruvgacha bo‘sh."',
      evidenceTitle: 'Devon saqlagan 1994-yil oktabr xabarnomasi',
      evidenceDetail: 'Gazeta kesmasi Samuel Ortiz 1994-yil oktabrda 206-sinfdan g‘oyib bo‘lganini isbotlaydi.',
    },
  },
  interrogations: {
    stu_204_oliver: {
      intro: 'U ikkala qo‘lini partada mahkam ushlab, haddan tashqari silliq harakat bilan bosh ko‘taradi.',
      refusedReply: 'U ko‘z pirpiratmay yanada kengroq jilmayadi.',
      topics: {
        personal: {
          question: 'Bugun ertalab uy ruxsatnomangizga kim imzo chekdi?',
          reply:
            '"Onam, Eleanor. Tong otmasdan termosimga choy quyib berdi va yo‘qlamaga kechikmasligimni tayinladi."',
          evidenceTitle: 'Oliver da’vosi: Onasi bugun tirik',
          evidenceDetail:
            'Oliver bugun tongda onasi Eleanor Hayes tushlik tayyorlab ruxsatnoma berganini aytmoqda.',
        },
        lesson: {
          question: 'Kecha, 13-noyabr darsida janob Vance nima vazifa bergan edi?',
          reply:
            '"Uzviylik haqidagi to‘rtinchi bobni. Men darsning birinchi daqiqasidan oxirigacha shu yerda o‘tirgan edim."',
          evidenceTitle: 'Oliver da’vosi: Kecha darsda bo‘lganman',
          evidenceDetail: 'Oliver 13-noyabr kuni butun dars davomida 1-partada o‘tirganini ta’kidlamoqda.',
        },
        peers: {
          question: 'Oxirgi qo‘ng‘iroqdan keyin uyga kim bilan birga qaytasiz?',
          reply:
            '"Maya va Caleb bilan… to‘xtang. Yo‘q, hech kim erta ketmaydi. Hammaning ismi o‘qilmaguncha kutamiz."',
          evidenceTitle: 'Oliver gapi: Hech kim erta ketmaydi',
          evidenceDetail:
            'Oliver do‘stlarini aytishda ikkilanib, hamma ismi chaqirilishini kutishini takrorladi.',
        },
      },
    },
    stu_204_maya: {
      intro: 'U ruchkasini qo‘yib, javob berishdan oldin 1-partaga xavotir bilan qaraydi.',
      refusedReply: 'U daftarini shartta yopadi. "Noto‘g‘ri odamni qamadingiz. Meni tinch qo‘ying."',
      topics: {
        personal: {
          question: 'Alderbrookda qanchadan beri o‘qiysiz?',
          reply:
            '"9-sinfdan beri. Besh daqiqa kech qolsam ham onam darhol kotibiyatga qo‘ng‘iroq qiladi."',
          evidenceTitle: 'Maya gapi: Oila ma’lumoti tasdiqlandi',
          evidenceDetail: 'Mayaning so‘zlari Sofia Alvarez haqidagi arxiv yozuviga to‘liq mos keladi.',
        },
        lesson: {
          question: 'Kecha hamma darsda bormidi?',
          reply:
            '"Oliver yo‘q edi — partasi kun bo‘yi bo‘sh turdi. Shoshmang… faqat dars tugashidan oldin uning kurtkasida kimdir turgan edi."',
          evidenceTitle: 'Maya guvohligi: Bo‘sh o‘rin va notanish shaxs',
          evidenceDetail:
            'Maya 13-noyabr kuni Oliver kelmaganini, lekin ketish oldidan 1-o‘rinda kimdir paydo bo‘lganini aytadi.',
        },
        peers: {
          question: 'Bugun Oliverda g‘alati narsa sezdingizmi?',
          reply:
            '"Uni boshlang‘ich sinfdan beri Olly deb chaqirardim, bugun esa u xuddi chet tilidagi so‘zni eshitgandek qaradi."',
          evidenceTitle: 'Maya guvohligi: Laqabini tanimadi',
          evidenceDetail: 'Maya Oliver o‘zining ko‘p yillik laqabini tanimaganini ta’kidladi.',
        },
      },
    },
    stu_204_thomas: {
      intro: 'U yengi bilan qush rasmini shosha-pisha yopib xo‘rsinadi.',
      refusedReply: 'U yerga qarab oladi. "Devor bilan gaplashing. Boshqa hech narsa demayman."',
      topics: {
        personal: {
          question: 'Otangiz shu hafta ikkinchi qavat chiroqlarini tuzatdimi?',
          reply:
            '"Ha, dadamning aytishicha shimoliy qanotda tok 16:40 da uzilib turarkan. Qulog‘ida g‘uvillash qolarkan."',
          evidenceTitle: 'Thomas gapi: Ota kasbi tasdiqlandi',
          evidenceDetail: 'Howard Bennettning shahar xo‘jaligi hujjatlari bilan mos keladi.',
        },
        lesson: {
          question: 'Kecha darsdan nega chiqqandingiz?',
          reply:
            '"Radiator changidan burnim qonadi. Hamshira Reed 14:20 da meni yana ro‘yxatga kiritib qo‘ygan."',
          evidenceTitle: 'Thomas alibisi tasdiqlandi',
          evidenceDetail: 'Thomasning tibbiyot xonasi haqidagi gapi 13-noyabr arxiviga mos keladi.',
        },
        peers: {
          question: 'Shu qatorda kimdir g‘alati tutmayaptimi?',
          reply:
            '"Caleb doimgidek qovoq soladi. Lekin 1-partadagi yigit bir soatdan beri bitta ham varaq ag‘darmay, faqat bir satrni yozyapti."',
          evidenceTitle: 'Thomas kuzatuvi: Takroriy yozish',
          evidenceDetail: 'Thomas 1-parta varaq ochmay bir jumlani tinmay yozayotganini payqagan.',
        },
      },
    },
    stu_204_evelyn: {
      intro: 'U navbatchi nishonini to‘g‘rilab, past ovozda aniq gapiradi.',
      refusedReply: 'U yuzini buradi. "Navbatchi ro‘yxatimga ishonmadingiz. Endi yordam so‘ramang."',
      topics: {
        personal: {
          question: 'Kunlik yo‘qlama varaqalariga siz javobgarmisiz?',
          reply:
            '"Ha. Har kuni 16:15 da bo‘r hisobi va janob Vance ro‘yxatini Qabulxonaga olib tushaman."',
          evidenceTitle: 'Evelyn vazifasi: Yo‘qlama navbatchisi',
          evidenceDetail: '204-sinf rasmiy navbatchisi ekani tasdiqlandi.',
        },
        lesson: {
          question: '13-noyabr yo‘qlama varaqasida g‘alati holat bo‘ldimi?',
          reply:
            '"Kecha Oliver aniq kasal edi — janob Vance 1-o‘rinni qizil qalamda aylantirib qo‘ygandi. Bugun ertalab esa ismi allaqachon siyohda belgilangan ekan."',
          evidenceTitle: 'Evelyn nazorat yozuvi: Siyoh izi anomaliyasi',
          evidenceDetail:
            '13-noyabrda yo‘q deb belgilangan 1-o‘rin bugun dars boshlanmasdanoq siyohda belgilab qo‘yilgan.',
        },
        peers: {
          question: 'Oliver odatda qaysi qo‘li bilan yozadi?',
          reply:
            '"Chapaqay — ikkalamiz ham chapaqaymiz! Doim tirsagimiz urishardi. Bugun esa… u qalamni o‘ng qo‘lida ushlab o‘tiribdi."',
          evidenceTitle: 'Evelyn guvohligi: Yetakchi qo‘l o‘zgarishi',
          evidenceDetail: 'Hamchapaqay Evelyn Oliver bugun chapdan o‘ng qo‘lga o‘tganini tasdiqladi.',
        },
      },
    },
    stu_204_caleb: {
      intro: 'U qo‘llarini chalishtirib suyanadi va Halcyon nishoningizga shubha bilan qaraydi.',
      refusedReply: 'U zaharxanda kuladi. "Halcyon bu maktabni bir marta barbod qilgan. Yo‘qol."',
      topics: {
        personal: {
          question: 'Darsdan keyin nega jazo xonasida qoldingiz?',
          reply:
            '"Chunki janob Vance shimoliy zinaga yaqinlashgan hammani ushlaydi. Xolam Ruth 16:30 gacha qolishimni biladi."',
          evidenceTitle: 'Caleb gapi: Vasiy tasdiqlandi',
          evidenceDetail: 'Ruth Dawson bilan bog‘liq arxiv ma’lumotiga mos keladi.',
        },
        lesson: {
          question: 'Kecha kechki mashg‘ulotdan biror narsa eslaysizmi?',
          reply:
            '"Qorong‘i tushgach karnaydan ovoz qayta-qayta eshitildi — hech kim javob bermadi, Vance esa eshik oynasidan qaramaslikni buyurdi."',
          evidenceTitle: 'Caleb guvohligi: Kechki e’lonlar',
          evidenceDetail: 'Caleb darsdan keyingi karnay chaqiruvi va Vance ogohlantirishini tasdiqlaydi.',
        },
        peers: {
          question: '204-xona atrofida yangi odam ko‘rdingizmi?',
          reply:
            '"Faqat sizni, tekshiruvchi. Aslida… shoshmang. Siz ilgari orqa qatorda o‘tirmasmidiz? Yo‘q, unuting."',
          evidenceTitle: 'Caleb izohi: Tanish chehra',
          evidenceDetail: 'Caleb Danielni orqa qatorda ko‘rgandek tuyulganini aytib, darrov inkor etdi.',
        },
      },
    },
    stu_204_hannah: {
      intro: 'U qalamini mahkam siqib, yelkangiz ortidagi eshik tomonga qarab turadi.',
      refusedReply: 'U titrab rasm daftarini parta ostiga yashiradi.',
      topics: {
        personal: {
          question: 'Har darsda rasm chizasizmi?',
          reply:
            '"Faqat chiroqlar shunday g‘uvillaganda. Eshik yonida turgan narsani chizmasam, u yaqinlashib kelaveradi."',
          evidenceTitle: 'Hannah gapi: Kuzatuvchini chizish',
          evidenceDetail: 'Hannah rasm chizib turmasa eshik yonidagi qiyofa yaqinlashishini aytadi.',
        },
        lesson: {
          question: 'Kecha oxirgi qo‘ng‘iroqdan keyin kimdir kirdimi?',
          reply:
            '"Pol ustida poyabzal tovushi yo‘q edi. Xonaga kirgan kimsa yalangoyoq yurardi."',
          evidenceTitle: 'Hannah guvohligi: Yalangoyoq qadamlar',
          evidenceDetail: 'Hannah darsdan keyin yo‘lakda yalangoyoq yurish tovushini eshitgan.',
        },
        peers: {
          question: 'Biroz avval Oliver gapirganini eshitdingizmi?',
          reply:
            '"Faqat unga hech kim qaramay turganda. 1-o‘ringa to‘g‘ri qaraganimda, uning lablari deyarli qimirlamasdi."',
          evidenceTitle: 'Hannah kuzatuvi: Qimirlamagan lablar',
          evidenceDetail: 'Hannah Oliver gapirganda lablari deyarli qimirlamaganini payqagan.',
        },
      },
    },
    tch_204_vance: {
      intro: 'Janob Vance bo‘rni ohista qo‘yib, qalin ko‘zoynak ortidan sizni kuzatadi.',
      refusedReply:
        'Janob Vance jurnalini shartta yopadi. "1994-yilda Halcyonga bir marta ishonganman. Bugun emas."',
      topics: {
        personal: {
          question: '1994-yilda siz e’tiroz bildirgan Uzviylik loyihasi nima edi?',
          reply:
            '"Rahbariyat shaxsni uzluksiz qayd etish orqali saqlab qolmoqchi edi. Natijada bino bo‘sh partalarni o‘zi to‘ldirishni o‘rgandi."',
          evidenceTitle: 'Vance guvohligi: Uzviylik loyihasi ildizi',
          evidenceDetail:
            'Vance maktab bo‘sh qolgan o‘quvchilarni o‘zi qayta tiklashni o‘rganganini ochib berdi.',
        },
        lesson: {
          question: 'Kecha, 13-noyabr kuni Oliver Hayes darsingizda bormidi?',
          reply:
            '"Yo‘q. 1-parta kecha kun bo‘yi bo‘sh edi. Hozir o‘tirgan kimsa esa bir dars ham qoldirmaganini da’vo qilyapti."',
          evidenceTitle: 'Vance guvohligi: Oliver 13-noyabrda yo‘q edi',
          evidenceDetail: 'O‘qituvchi kecha (13-noyabr) 1-o‘rin butun kun bo‘sh bo‘lganini tasdiqladi.',
        },
        peers: {
          question: 'Ro‘yxatingizdagi biror kishini himoya qilyapsizmi, janob Vance?',
          reply:
            '"Maya va Evelyn tuzoqqa tushgan haqiqiy bolalar. Kim noto‘g‘ri qo‘l bilan yozayotganini va kimning onasi uyda kutayotgan bo‘lishi mumkin emasligini tekshiring."',
          evidenceTitle: 'Vance ishorasi: Yetakchi qo‘l va ona',
          evidenceDetail: 'Vance yetakchi qo‘l nomuvofiqligi va vafot etgan ona da’vosini tekshirishni maslahat berdi.',
        },
      },
    },
    stu_205_nora: {
      intro: 'Nora seminar partasiga foto-kapsulasini ohista urib qo‘yadi.',
      refusedReply: 'Nora sumkasini yopadi. "Ko‘r-ko‘rona odam ajratsangiz, Halening o‘zidan so‘rang."',
      topics: {
        personal: {
          question: 'Oktabrdan keyin 205-sinfga biror kishi ko‘chirildimi?',
          reply: '"Faqat Samning hujjatlari paydo bo‘ldi. Qizig‘i, papkasi ichida 206-sinfning ko‘k yorlig‘i o‘chirilgan izi bor."',
          evidenceTitle: 'Nora qaydi: O‘chirilgan 206-yorliq',
          evidenceDetail: 'Nora Samuel Ortiz papkasida 206-sinf yorlig‘i qirilganini ko‘rgan.',
        },
        lesson: {
          question: 'Kecha 15:00 dan 16:00 gacha qayerda edingiz?',
          reply: '"Shu yerda, 205-sinf seminarida janob Hale bilan Uzviylik matnlarini ko‘rib chiqayotgandik."',
          evidenceTitle: 'Nora alibisi: 205-sinf seminari',
          evidenceDetail: 'Nora 15:00–16:00 oralig‘ida 205-sinfda bo‘lgan.',
        },
        peers: {
          question: 'Kecha 15:20 da 205-sinfda yoningizda kim o‘tirgan edi?',
          reply: '"Samuel Ortiz. U 15:20 da aynan shu yerda mendan qizil ruchkamni so‘rab oldi — bir marta ham joyidan turmadi."',
          evidenceTitle: 'Nora guvohligi: Sam 15:20 da 205-sinfda edi',
          evidenceDetail: 'Nora Samuel Ortiz 15:00–16:00 oralig‘ida 205-sinfdan chiqmaganini tasdiqlaydi.',
        },
      },
    },
    stu_205_sam: {
      intro: 'Samuel ikki tirsagini parta qirrasiga teng qo‘yib, bir tekis jilmayadi.',
      refusedReply: 'Uning jilmayishi bir millimetr ham o‘zgarmaydi.',
      topics: {
        personal: {
          question: 'O‘tgan oktabrda 206-sinfdan nega ketdingiz, Samuel?',
          reply: '"Uchinchi qo‘ng‘iroq seminar o‘z vaqtida tugashini bildiradi. Favvora yonida kut."',
          evidenceTitle: 'Sam javobi: So‘zma-so‘z yodlangan matn',
          evidenceDetail: 'Oktabr haqida so‘ralganda, Samuel daftaridagi favvora gapini so‘zma-so‘z qaytardi.',
        },
        lesson: {
          question: 'Kecha tushdan keyin 205-dami yoki 206-sinfdami edingiz?',
          reply: '"Ikkala ro‘yxat ham tekshirilgan. Mening qatorimda hech kim yo‘qlamadan qolmagan."',
          evidenceTitle: 'Sam javobi: Ikkala ro‘yxat toza deydi',
          evidenceDetail: 'Samuel qaysi sinfda o‘tirganini aniq aytishdan qochdi.',
        },
        peers: {
          question: 'Nora bilan kuzgi yarmarka haqida gaplashganingizni eslaysizmi?',
          reply: '"Favvora yonida kut. Uchinchi qo‘ng‘iroq seminar o‘z vaqtida tugashini bildiradi."',
          evidenceTitle: 'Sam javobi: Qaytadan o‘girilgan yozuv',
          evidenceDetail: 'Samuel aynan o‘sha yodlangan iborani teskari tartibda takrorladi.',
        },
      },
    },
    stu_205_claire: {
      intro: 'Claire stenografiya qalamini tushirib, xavotir bilan janob Halega qaraydi.',
      refusedReply: 'Claire bo‘sh varaqni daftari ustiga yopib jim turadi.',
      topics: {
        personal: {
          question: 'Samuel Ortizni qanchadan beri bilasiz?',
          reply: '"9-sinfdan beri. Shuning uchun g‘alati — haqiqiy Sam munozarani yomon ko‘rar va doim chap bilagini silardi."',
          evidenceTitle: 'Claire xotirasi: Avvalgi Sam boshqa edi',
          evidenceDetail: 'Claire haqiqiy Samuel Ortiz oktabrgacha butunlay boshqacha bo‘lganini eslaydi.',
        },
        lesson: {
          question: 'Janob Halening bugungi yo‘qlamasida g‘alati narsa sezdingizmi?',
          reply: '"U faqat ovozlarni sanaydi, yuzlarga qaramaydi. Sam ikki daqiqa nafas olmay qolganda ham belgi qo‘yaverdi."',
          evidenceTitle: 'Claire kuzatuvi: Hale tekshirmaydi',
          evidenceDetail: 'Claire janob Hale 2-partani ataylab tekshirmasligini payqagan.',
        },
        peers: {
          question: 'Sam o‘tgan haftadagi suhbatingizni esladimi?',
          reply: '"Qaysi xonada turganimizni aytdi-yu, Noraga aytgan so‘zlarini nuqta-verguligacha aynan takrorladi."',
          evidenceTitle: 'Claire guvohligi: Bir xil takrorlangan nutq',
          evidenceDetail: 'Claire Samuel har xil odamlarga aynan bir xil monologni qaytarishini tasdiqlaydi.',
        },
      },
    },
    tch_205_hale: {
      intro: 'Janob Hale yo‘qlama jildini shoshib ko‘kragiga bosadi.',
      refusedReply: 'Janob Hale tortmasini qulflaydi. "Yo‘lakka chiqing, tekshiruvchi. Suhbat tugadi."',
      topics: {
        personal: {
          question: 'Nega 205 va 206-sinf jurnallari Uzviylik kodi bilan bog‘langan?',
          reply: '"Tuman uzluksiz davomat zanjiri binoni ushlab turishini aytgan. Juda ko‘p savol bersangiz, bo‘sh partalar ko‘payadi."',
          evidenceTitle: 'Hale e’tirofi: Uzluksiz son buyrug‘i',
          evidenceDetail: 'Hale yuzlarni tekshirishdan ko‘ra sonlarni to‘ldirish muhimligini tan oldi.',
        },
        lesson: {
          question: '1994-yil oktabrda guruhingizdan kimdir ko‘chirilganmi?',
          reply: '"Yo‘q. Oktabrdagi barcha ko‘chirish varaqalari xato. Noyabr ro‘yxatimga qarang."',
          evidenceTitle: 'Hale inkori: Oktabr qog‘ozini rad etadi',
          evidenceDetail: 'Hale oktabr xabarnomalarini oddiy xato deb inkor etmoqda.',
        },
        peers: {
          question: 'Samuel Ortiz 206-sinf ko‘chirilganlar ro‘yxatida ham yo‘qmi?',
          reply: '"Ortizni tinch qo‘ying! Ikkala fayl ham bitta yaxshi bolaga tegishli — seminarimda shubha qo‘zg‘amang."',
          evidenceTitle: 'Hale himoyasi: Samuel Ortizni yopmoqda',
          evidenceDetail: 'Janob Hale takroriy 205/206 hujjatlariga qaramay Samuel Ortizni qizg‘in himoya qildi.',
        },
      },
    },
    stu_206_lucas: {
      intro: 'Lucas 206-sinfning xira chirog‘i ostida burnini ishqalaydi.',
      refusedReply: 'Lucas imtihon varaqasiga tikilib bosh ko‘tarmaydi.',
      topics: {
        personal: {
          question: 'Amakingiz Arthur Vance 204-da dars beradi — 206 haqida aytganmi?',
          reply: '"Faqat eski gazeta kesmasidan qaytib chiqqan hech kimga ishonmaslikni tayinlagan."',
          evidenceTitle: 'Lucas qaydi: Arthur Vance ogohlantirishi',
          evidenceDetail: 'Arthur Vance jiyanini oktabrdan keyin qaytganlardan ehtiyot bo‘lishga chaqirgan.',
        },
        lesson: {
          question: 'Kecha 15:00 da qaysi imtihonni yozayotgan edingiz?',
          reply: '"Fuqarolik mashq testi. 2-parta ortidagi radiator taqillashidan boshqa suv quygandek jim edi."',
          evidenceTitle: 'Lucas alibisi: 206-sinf imtihoni',
          evidenceDetail: 'Lucas kecha 15:00 da 206-sinf imtihoni jim o‘tganini tasdiqlaydi.',
        },
        peers: {
          question: 'Kecha 206-sinfning orqa qatorida yana kimdir bormidi?',
          reply: '"Irisdan so‘rang — u orqa shkaflarga yaqin o‘tiradi va har bir yo‘lak ruxsatnomasini yozib boradi."',
          evidenceTitle: 'Lucas ishorasi: Irisdan so‘rang',
          evidenceDetail: 'Lucas 206-sinf orqa qatori uchun Irisning ro‘yxatiga yo‘naltiradi.',
        },
      },
    },
    stu_206_iris: {
      intro: 'Iris po‘lat shkaflar tomonga qarab olib shivirlaydi.',
      refusedReply: 'Iris bosh chayqaydi. "Boshqa savol kerak emas."',
      topics: {
        personal: {
          question: 'Nega har imtihonda o‘tirganlar ro‘yxatini yozib borasiz?',
          reply: '"Chunki uch hafta oldin bir parta tunda bo‘shab qoldi va ertalab uning ismini hech kim eslay olmadi."',
          evidenceTitle: 'Iris odati: Yo‘qolgan o‘rinlarni qayd etadi',
          evidenceDetail: 'Iris birov unutilib g‘oyib bo‘lganidan keyin har kuni o‘quvchilarni yozib boradi.',
        },
        lesson: {
          question: 'Kecha 15:00 da bo‘sh partalar bormidi?',
          reply: '"Oldinda uch kishi edik — orqada esa qo‘ng‘iroq chalinguncha to‘rtinchi kishi o‘tirardi."',
          evidenceTitle: 'Iris kuzatuvi: 206-da to‘rtinchi kishi',
          evidenceDetail: 'Iris kecha 15:00 qo‘ng‘irog‘igacha 206-sinfda to‘rtinchi kishini ko‘rgan.',
        },
        peers: {
          question: 'Kecha 15:20 da 206-sinfda kim o‘tirganini ko‘rdingiz?',
          reply: '"Samuel Ortiz. O‘sha yo‘l-yo‘l galstukda, shkaflar yonida qimirlamay o‘tirardi — bir marta ham ko‘z pirpiratmadi."',
          evidenceTitle: 'Iris guvohligi: Sam 15:20 da 206-sinfda edi',
          evidenceDetail: 'Iris kecha 15:20 da Samuel Ortiz 206-sinfda o‘tirganini aniq qayd etgan.',
        },
      },
    },
    stu_206_devon: {
      intro: 'Devon papkasi ichidagi gazeta kesmasi ustida barmog‘ini bosib turadi.',
      refusedReply: 'Devon matematika papkasini shartta yopadi.',
      topics: {
        personal: {
          question: 'Nega papkangiz ichida oktabr gazeta kesmasini yashiryapsiz?',
          reply: '"Chunki yo‘lak stendiga qoldirsangiz, kechasi kimdir hammasini yulib oladi."',
          evidenceTitle: 'Devon qaydi: Kesmalar tunda yo‘qoladi',
          evidenceDetail: 'Devon 1994-yil oktabr xabarlarini xodimlar yulib olmasligi uchun yashiradi.',
        },
        lesson: {
          question: 'Kecha imtihon o‘rtasida kimdir chiqib ketdimi?',
          reply: '"Qo‘ng‘iroq ikki marta chalinsa ham, hech kim 205 va 206 o‘rtasida besh soniyada o‘tib ololmaydi."',
          evidenceTitle: 'Devon kuzatuvi: Ikki joyda bir vaqtda imkonsiz',
          evidenceDetail: 'Hech bir o‘quvchi bir soatda ikkala sinfda baravar o‘tira olmaydi.',
        },
        peers: {
          question: '19-oktabrdan keyin Samuel Ortizga nima bo‘lgan?',
          reply: '"206-dagi partasi ikki hafta chang bosib yotdi. O‘tgan dushanba esa hech narsa bo‘lmagandek birdan 205-ga kirib keldi."',
          evidenceTitle: 'Devon guvohligi: Dushanbagacha parta bo‘sh edi',
          evidenceDetail: 'Devon Ortizning 206-o‘rni ikki hafta bo‘sh turib, keyin 205-da paydo bo‘lganini aytdi.',
        },
      },
    },
  },
  dslrEvidence: {
    oliverTitle: 'DSLR buzilishi: Oliver ortidagi ikkinchi soya',
    oliverDetail:
      'Kadrda 1-partadagi Oliver Hayes ortiga egilib turgan g‘ayritabiiy baland ozg‘in soya muhrlangan.',
    samTitle: 'DSLR buzilishi: Samuel Ortiz ortidagi ikkilangan soya',
    samDetail:
      'Kadrda 205-sinf 2-partasidagi Samuel Ortiz ortida turgan oqish baland soya muhrlangan.',
    genericTitle: (name) => `DSLR kadri: ${name}`,
    genericDetail: (name) => `${name}ning suratida ortiqcha soya buzilishi ko‘rinmadi.`,
  },
  contradictions: {
    oliver_mother_vs_archive:
      'ZIDDIYAT (Oliver Hayes): Oliver bugun onasi Eleanor tushlik tayyorlaganini aytdi, biroq AB-204-06 arxivi u 1994-yil martda vafot etganini tasdiqlaydi.',
    oliver_attendance_vs_archive:
      'ZIDDIYAT (Oliver Hayes): Oliver 13-noyabr darsida bo‘lganini aytdi — bu arxiv va janob Vance imzolagan yo‘qlamaga zid.',
    oliver_handedness_vs_archive:
      'ZIDDIYAT (Oliver Hayes): Jonli kuzatuv va daftar Oliver O‘NG QO‘LDA yozayotganini ko‘rsatmoqda — tibbiy karta va Evelyn esa u chapaqay ekanini tasdiqlaydi.',
    oliver_dslr_vs_archive:
      'ZIDDIYAT (Oliver Hayes): DSLR kadri 1-parta ortida ikkinchi soyani ko‘rsatmoqda — garchi Oliver 13-noyabrda darsda yo‘q bo‘lgan bo‘lsa ham.',
    oliver_nickname_vs_personal:
      'ZIDDIYAT (Oliver Hayes): Maya daftarida Oliver "Olly" laqabini tanimagani yozilgan — bu esa uning oilasi haqidagi yodlangan javobiga zid.',
    sam_duplicate_enrollment:
      'ZIDDIYAT (Samuel Ortiz): AB-205-02 hujjati Samni uzluksiz o‘qigan deydi — bu 1994-yil oktabr 206-sinf ko‘chish/takroriy hujjatiga zid.',
    sam_simultaneous_alibi:
      'ZIDDIYAT (Samuel Ortiz): Nora kecha 15:20 da Samni 205-sinfda ko‘rgan, Iris esa ayni 15:20 da uni 206-sinfda qayd etgan.',
    sam_verbatim_memory_loop:
      'ZIDDIYAT (Samuel Ortiz): Claire va Sam daftari har xil sanalarda so‘zma-so‘z takrorlangan yodlama nutqni fosh qiladi.',
    hale_coverup_vs_records:
      'ZIDDIYAT (Martin Hale): Janob Hale 1994-yil oktabr ko‘chish xabari va DSLR suratiga qaramay Samning qo‘sh faylini himoya qilmoqda.',
  },
  alteredWitness: {
    title: (name) => `O‘zgargan ko‘rsatma: ${name} qaydni tahrirladi`,
    detail: (name, targetName) =>
      `${targetName} kutilmaganda karantinga olingach, ${name} sinfni himoya qilish uchun kechagi o‘rinlar haqidagi ko‘rsatmasini o‘zgartirdi.`,
  },
  profilerObservations: {
    corrupt_dslr:
      'Kuzatuv qaydi: Siz ko‘proq DSLR kamerasiga tayandingiz. Obyektiv ortidagi narsa buni payqadi — keyingi darslarda surat buzilishlari kuchayadi.',
    tamper_archive:
      'Kuzatuv qaydi: Siz arxiv hujjatlariga ko‘proq ishondingiz. Maktab ichidagi kimdir raqamli yozuvlar sanasini orqaga qaytara boshladi.',
    impersonate_witness:
      'Kuzatuv qaydi: Siz asosan yuzma-yuz so‘roqqa tayandingiz. O‘quvchilarga taqlid qilayotgan kuch endi sizning ohangingizni mashq qilmoqda.',
    rewrite_notebook:
      'Kuzatuv qaydi: Siz avval o‘quvchilar husnixatini tekshirdingiz. Ertaga daftar hoshiyalari siz o‘qimasdan oldin o‘zini-o‘zi qayta yozadi.',
  },
};
