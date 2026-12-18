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
      period === 5
        ? '5-DARS YAKUNLANDI — SO‘NGGI YO‘QLAMA'
        : period === 4
          ? '4-DARS YAKUNLANDI — MAKTAB ESLAB QOLADI'
          : period === 3
            ? '3-DARS YAKUNLANDI — UZVIYLIK LOYIHASI'
            : period === 2
              ? '2-DARS YAKUNLANDI — HECH KIM ESLAMAYDI'
              : '1-DARS YAKUNLANDI — NIMADIR NOTO‘G‘RI',
    debriefAdvanceBtn: (nextPeriod) =>
      nextPeriod === 5
        ? '5-DARSGA O‘TISH — SO‘NGGI YO‘QLAMA'
        : nextPeriod === 4
          ? '4-DARSGA O‘TISH — MAKTAB ESLAB QOLADI'
          : nextPeriod === 3
            ? '3-darsga o‘tish: Uzviylik loyihasi'
            : `${nextPeriod}-darsga o‘tish: Hech kim eslamaydi`,
    debriefAccuracyCorrectP2:
      'QAROR TASDIQLANDI: 205-sinf 2-o‘rinda ikkala ro‘yxatda takrorlangan soxta shaxs bor edi.',
    debriefAccuracyWrongP2:
      'QAROR XATO BO‘LDI: Haqiqiy guvoh ajratildi, Samuel Ortiz esa jilmaygancha chiqib ketdi.',
    debriefAccuracyCorrectP3:
      'QAROR TASDIQLANDI: Doktor Victor Brennan Uzviylik arxividagi faol almashtirilgan xodim edi.',
    debriefAccuracyWrongP3:
      'QAROR XATO BO‘LDI: Sodiq maktab xodimi ajratildi, doktor Brennan esa 1994-yilgi qorong‘i xonani qulfladi.',
    debriefAccuracyCorrectP4:
      'QAROR TASDIQLANDI: 21-partada Daniel Vancening tugallanmagan soxta nusxasi o‘tirgan edi.',
    debriefAccuracyWrongP4:
      'QAROR XATO BO‘LDI: 1994-yildagi tirik guvoh qurbon qilindi, qiyofadoshingiz esa 21-o‘rinni egalladi.',
    caseboardTitleForPeriod: (period) =>
      period === 5
        ? 'ISH TAXTASI — 5-DARS (YO‘QLAMA ZALI)'
        : period === 4
          ? 'ISH TAXTASI — 4-DARS (RAQAMSIZ QANOT)'
          : period === 3
            ? 'HALCYON ISH TAXTASI — 3-DARS (O‘QITUVCHILAR XONASI VA ARXIV)'
            : period === 2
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
    consequenceContainedForPeriod: (period) =>
      period === 5
        ? 'Yo‘qlama zali ichida so‘nggi qo‘ng‘iroq tindi. Yigirma bir parta bo‘r changi ostida jim qoldi.'
        : period === 4
          ? '21-parta kulrang bo‘r kuliga aylanib qulab tushdi. Bilagingizdagi chandiq lo‘qillaydi — yo‘lak endi yakuniy Davomat zaliga ochilmoqda.'
          : period === 3
            ? 'Elektr qutisi ortidagi o‘qituvchi stoli jim bo‘lib qoldi. Stol ustida esa Danielning 1994-yilgi surati bugungi xodimlar ro‘yxatiga qistirilgancha yotardi.'
            : period === 2
              ? '205-sinf 2-partasi changga aylanib bo‘shadi. Ikkala davomat ro‘yxati yana o‘n to‘qqiz ismga qaytdi — oktabrda qaytmagan boladan tashqari.'
              : '1-parta sovuq jimjitlikda bo‘shab qoldi. Qolganlar biroz tinchlandi — biroq nega partada hamon iliq qalam yotganini hech kim tushuntira olmadi.',
    consequenceAlienated: (names) => `Hamkorlikdan bosh tortgan guvohlar: ${names}.`,
    consequenceWitnessAltered: (name) =>
      `Xato karantindan so‘ng ${name} avvalgi ko‘rsatmasini jimgina o‘zgartirdi.`,
    consequenceUncontained:
      'Nazoratdan chiqqan taqlid: Vahima chog‘ida ko‘rinmas shaxs boshqa o‘quvchilar orasiga singib ketdi.',
    profilerHeader: 'HALCYON / XULQ-ATVOR KUZATUVI',
    campaignStatPeriods: 'Hal qilingan darslar',
    campaignStatDeductions: 'Tasdiqlangan xulosalar',
    campaignStatEvidence: 'Jami dalillar',
    unauthorizedPhotoP3Caption: 'Ruxsatsiz kadr — Yomg‘irli O‘qituvchilar oynasida soya (Tugmani bosmagansiz)',
    unauthorizedPhotoP4Caption: 'Ruxsatsiz kadr — 21-parta ustida sizning paltongizdagi shaxs (1994-11-14)',
    unauthorizedPhotoP5Caption: 'SO‘NGGI KADR — Diqqat bilan qarang: Yo‘qlama zalidagi ikkala qiyofa ham SIZSIZ',
    epilogueBannerDeparture: '03:18 · KVARTIRANGIZDA — Kalitlar yonida barmoqlaringizga yangi oq bo‘r ilashgan…',
    epilogueBannerReplacement: 'SO‘NGGI QO‘NG‘IROQ · ALDERBROOK 14 — 21-parta band. Ertangi tergovchi allaqachon yo‘lda.',
    epilogueBannerContinuity: '21:14 · OSHXONA OYNASIDA YOMG‘IR — SMS kelmaydi. Stolda faqat 1994-yilgi jurnal yopiq yotibdi.',
    impersonatorGlitchSuffix: ' — "…shoshmang. Ho‘l paltongiz kecha ham 21-partada ilig‘liq emasmidingiz?"',
    repeatGlitchPrefix: '[Kuzatuv: Xuddi o‘sha so‘zlar — biroq ular eslagan sana 1994-yil oktabrga o‘zgarib qoldi.]',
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
    period3Start:
      '3-DARS: UZVIYLIK LOYIHASI — Maxfiy 1994-yil suratlari va xodimlar hujjatlarini tekshirish uchun O‘qituvchilar xonasiga kiring.',
    quarantineCorrectP3: (name) =>
      `${name} qorong‘i xona tumaniga singib yo‘qoldi. Eleanor Grant pichirlaydi: "Demak… o‘qituvchilarning o‘zi ham almashtirilgan ekan…"`,
    danielPhotoReveal:
      'KASHFIYOT: 1994-yilgi hovli suratida SIZNING yuzingiz — Halcyon sizni yuborishidan ancha yillar oldin tushirilgan.',
    period4Start:
      '4-DARS: MAKTAB ESLAB QOLADI — Sizning familiyangiz yozilgan 21-parta atrofida raqamsiz 4-qanot sinfxonasi ochildi.',
    quarantineCorrectP4: (name) =>
      `${name} 21-partada kuygan plyonkadek g‘oyib bo‘ldi. Clara pichirlaydi: "Oxirgi qo‘ng‘iroqda ismingiz aytilsa javob bermang…"`,
    danielMemoryReveal:
      'XOTIRA OCHILDI: #94-21 Halcyon shartnomasi siz hech qachon ishga olinmaganingizni — 21-guruhni Alderbrookka qaytarish uchun tuzilganini isbotlaydi.',
    period5Start:
      '5-DARS: SO‘NGGI YO‘QLAMA — Maktab to‘liq yopildi. Yo‘qlama zali ichidagi 1994-yilgi Asosiy Jurnal taqdirini hal qiling.',
    period5FullHunt:
      'TO‘LIQ QAMAL — Asosiy Jurnal qalamingiz ostida yirtildi! O‘rinbosar zal bo‘ylab quvmoqda — Shimoli-sharqiy eshikka yuguring!',
    period5ContinuityRestored:
      'SHAXSLAR TIKLANDI — Barcha yigirma bir ism 1994-yil siyohida qotib qoldi. Shimoli-sharqiy chiqish eshigiga yuring.',
    period1Vanish:
      'Hannah Parkning partasi bo‘sh — qolganlarga qaraganingizda, 6-o‘rinda kimdir o‘tirganini hech kim eslamaydi.',
    unauthorizedPhotoInjected:
      'KAMERA ANOMALIYASI — Siz hech qachon tushirmagan ruxsatsiz surat Suratlar [Tab] bo‘limida paydo bo‘ldi.',
    period4DanielPhoto:
      'KAMERA ANOMALIYASI — Yangi kadrda 21-parta ortida SIZNING paltongizni kiygan qiyofa turibdi.',
    period5SelfBehindSelf:
      'DSLR KASHFIYOTI — Suratlarni ko‘ring [Tab]: Yo‘qlama zalida Daniel ortida turgan soya — Danielning o‘zi.',
    repeatMemoryGlitch:
      'Birinchi jumla so‘zma-so‘z takrorlandi — lekin ularning xotirasidagi sana o‘zgardi.',
    impersonatorTellToast:
      'SHOSHILING — Uning ovoz ohangi birdan yodlangan taqlidga o‘tdi.',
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
    tch_301_brennan: {
      code: 'FAC-301-01',
      name: 'Dr. Victor Brennan',
      homeroom: 'O‘qituvchilar xonasi — Uzviylik dasturi rahbari',
      status: 'LOYIHA DIREKTORI · FAOL',
      familyNote: 'Halcyon buzishdan oldingi tekshiruviga biriktirilgan tuman vakili.',
      historyNote: '1994-yil sentabrda Uzviylik loyihasi nizomini imzolagan; asl guvohnomasida chapaqay.',
      attendanceNote: 'Yarim tunda qozonxona va maxfiy qorong‘i xonaga kirgani qayd etilgan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY (1994-yil asl karta)',
      evidenceTitle: 'Arxiv FAC-301-01: Doktor Victor Brennan',
      evidenceDetail: 'Uzviylik loyihasi rahbari; 1994-yilgi guvohnomaga ko‘ra asli chapaqay.',
    },
    photo_1994_daniel: {
      code: 'CONT-IMG-94',
      name: '1994-yil Hovli Foto-varaqasi #11',
      homeroom: 'MAXFIY QORONG‘I XONA · 1994-YIL 12-NOYABR',
      status: 'KELISHDAN OLDINGI ANOMALIYA · RO‘YXATSIZ',
      familyNote: 'Orqasidagi muhr: Brennan, V. / Alderbrook qo‘shimcha binosi.',
      historyNote: 'Maktab yopilishidan ikki kun avval — 1994-yil 12-noyabrda chiqarilgan negativ.',
      attendanceNote: 'KADRDA: Daniel Mercer (21-o‘rin ro‘yxati yonida xuddi shunday 35mm kamera bilan).',
      handednessNote: 'MUHR: QAYTA OCHILMASIN · 21-GURUH NOMZODI',
      evidenceTitle: 'Maxfiy surat CONT-IMG-94: 1994-yildagi Daniel',
      evidenceDetail:
        'Maktab yopilishidan ikki kun oldin chiqarilgan 1994-yilgi suratda Daniel Mercer doktor Brennan jurnali yonida turibdi.',
    },
    stf_301_grant: {
      code: 'FAC-301-02',
      name: 'Eleanor Grant',
      homeroom: 'O‘qituvchilar xonasi — Arxiv mudirasi',
      status: 'DOIMIY KOTIBA · FAOL',
      familyNote: 'Singlisi: Margaret Grant.',
      historyNote: 'Hujjatlar muhrlanishidan oldin barcha 1994-yil suratlarini kataloglagan.',
      attendanceNote: 'Tungi smenada ishlagan; shu hafta negativ konvertlari yo‘qolganini payqagan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv FAC-301-02: Eleanor Grant',
      evidenceDetail: 'Tasdiqlangan arxiv mudirasi; 1994-yildan beri qulflangan negativ tortmalarini saqlaydi.',
    },
    stf_301_keller: {
      code: 'FAC-301-03',
      name: 'Raymond Keller',
      homeroom: 'O‘qituvchilar xonasi — Xo‘jalik va qozonxona ustasi',
      status: 'TEXNIK XODIM · FAOL',
      familyNote: 'O‘g‘li: Thomas Keller.',
      historyNote: 'Qozonxona yo‘lagi kalit kirish jurnalini qo‘lda yuritadi.',
      attendanceNote: 'Yarim tunda #301 tuman ruxsatnomasi bilan qorong‘i xona ochilganini yozib qo‘ygan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv FAC-301-03: Raymond Keller',
      evidenceDetail: 'Qorong‘i xonani kim ochganini jismoniy daftarda yuritadigan tungi usta.',
    },
    stf_301_wade: {
      code: 'FAC-301-04',
      name: 'Miriam Wade',
      homeroom: 'O‘qituvchilar xonasi — Maktab hamshirasi',
      status: 'TIBBIY XODIM · FAOL',
      familyNote: 'Favqulodda aloqa: Alderbrook shifoxonasi.',
      historyNote: 'Uzviylik ishtirokchilari uchun yetakchi qo‘l va xotira varaqalarini tuzgan.',
      attendanceNote: '1994-yil 13–14-noyabr kunlari navbatchi bo‘lgan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv FAC-301-04: Miriam Wade',
      evidenceDetail: 'Yetakchi qo‘l va klinik kuzatuv jadvallarini yuritgan hamshira.',
    },
    stf_301_cross: {
      code: 'FAC-301-05',
      name: 'Julian Cross',
      homeroom: 'O‘qituvchilar xonasi — Halcyon kichik tahlilchisi',
      status: 'VAQTINCHA VAKIL · SINOV',
      familyNote: 'Halcyon hududiy bo‘limidan yuborilgan.',
      historyNote: 'Tunda bitta oxirgi suratchini chaqirish haqidagi doktor Brennan so‘rovini imzolagan.',
      attendanceNote: 'Daniel Mercer nomi oldindan yozilgan qabul buyrug‘i bilan kelgan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv FAC-301-05: Julian Cross',
      evidenceDetail: 'Daniel Mercerning kechki topshirig‘ini qarshi imzolagan Halcyon tahlilchisi.',
    },
    dop_401_daniel: {
      code: 'MEM-401-21',
      name: 'Daniel Vance (21-parta)',
      homeroom: '4-qanot — Raqamsiz 21-parta',
      status: 'VAQTINCHA TIKLANISH · DAVOMAT KUTILMOQDA',
      familyNote: 'Singlisi: Clara Vance; 1994-yil tibbiy ko‘rigida chap bilagida kuyish izi qayd etilgan.',
      historyNote: 'Bu kecha #21 yo‘lak partasida paydo bo‘lib, qotib qolgan o‘ng qo‘l bilan yozyapti.',
      attendanceNote: '21-partada o‘tiribdi, garchi tashqi buyruqlarda Daniel Mercer yo‘lda deyilgan bo‘lsa ham.',
      handednessNote: 'Asl qabul qo‘li: CHAPAQAY (Hozirgi shaxs: O‘NG QO‘L)',
      evidenceTitle: 'Arxiv MEM-401-21: 21-parta tiklanishi',
      evidenceDetail: '21-guruh jurnali 21-partada Daniel Vancening tugallanmagan nusxasi borligini ko‘rsatadi.',
    },
    halcyon_contract_daniel: {
      code: 'HLC-94-21',
      name: 'Halcyon chaqiruv nizomi #21',
      homeroom: '4-qanot — Maxfiy kod buyrug‘i',
      status: 'MAXFIY BUYRUQ · 1994 IMZOLANGAN',
      familyNote: 'Halcyon bo‘limi va Jonah Mercer birgalikda imzolagan vasiylik ruxsatnomasi.',
      historyNote: 'Danielni istalgan yillik kechada chaqirish uchun sana joyi ochiq qoldirilgan.',
      attendanceNote: '4-band: "Yigirma birinchi qatorni to‘ldirish uchun #21 shaxsni qorong‘idan keyin yolg‘iz qaytaring."',
      handednessNote: 'Tasdiqlash shifri: COHORT-21-LEFT',
      evidenceTitle: 'Nizom HLC-94-21: Halcyon Danielni qaytarish uchun tuzilgan',
      evidenceDetail: 'Muhrlangan nizom tungi surat topshirig‘i 21-guruhni Alderbrookka qaytarish tuzog‘i ekanini isbotlaydi.',
    },
    mem_401_clara: {
      code: 'MEM-401-02',
      name: 'Clara Vance',
      homeroom: '4-qanot — 2-qator',
      status: '2-GURUH · 1994 GUVOHI',
      familyNote: 'Akasi: Daniel Vance (14-noyabr zinapoya tirbandligida ajralib qolgan).',
      historyNote: 'Geometriya jildi ichida Danielning chap bilak chandiqli suratini saqlagan.',
      attendanceNote: '4-qanotdagi bugungi tungi xotira tiklanishida hozir.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv MEM-401-02: Clara Vance',
      evidenceDetail: 'Clara chiroq o‘chishidan oldin Daniel bilan xizmat zinapoyasidan qochganini eslaydi.',
    },
    mem_401_arthur: {
      code: 'MEM-401-03',
      name: 'Arthur Pendelton',
      homeroom: '4-qanot — 1-qator',
      status: '3-GURUH · SINF SARADORI',
      familyNote: 'Otasi: Thomas Pendelton.',
      historyNote: '1994-yil kuzida 21-parta yonida o‘tirgan; har bir parta joyini chizib borgan.',
      attendanceNote: '1994-yil noyabrdagi soxta 21-partali xaritaga imzo qo‘yishdan bosh tortgan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv MEM-401-03: Arthur Pendelton',
      evidenceDetail: 'Sinf saradori xaritalari 21-partaning tunda paydo bo‘lganini kuzatgan.',
    },
    mem_401_elena: {
      code: 'MEM-401-04',
      name: 'Hamshira Elena Ross',
      homeroom: '4-qanot — Tibbiy kuzatuvchi',
      status: '1994 TIBBIYOT XONASI GUVOHI',
      familyNote: 'Singlisi: Hamshira Miriam Wade.',
      historyNote: '1994-yil 12-noyabrda Daniel Vancening chap bilak kuyishini tikib bog‘lagan.',
      attendanceNote: '4-qanot chizmalardan yo‘qolishidan oldin o‘quvchilarga yordam bergan.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: CHAPAQAY',
      evidenceTitle: 'Arxiv MEM-401-04: Hamshira Elena Ross',
      evidenceDetail: 'Yopilishdan bir necha kun oldin Danielning chap qo‘l chandiğini davolagan hamshira.',
    },
    tch_401_mercer: {
      code: 'MEM-401-01',
      name: 'Direktor Jonah Mercer',
      homeroom: '4-qanot — Doska minbari',
      status: 'VAQTINCHA SAQLOVCHI · 1994',
      familyNote: '21-guruh o‘quvchisi Daniel uchun vasiylik hujjatlarini imzolagan.',
      historyNote: 'Daniel ismini umumiy jurnallardan o‘chirish sharti bilan HLC-94-21 nizomini imzolagan.',
      attendanceNote: '4-qanot 14-noyabrni tiklaganida doska jurnalini qo‘riqlaydi.',
      handednessNote: 'Qayd etilgan yetakchi qo‘l: O‘NG QO‘L',
      evidenceTitle: 'Arxiv MEM-401-01: Direktor Jonah Mercer',
      evidenceDetail: 'Direktor Mercer 1994-yildan keyin Danielni himoya qilish uchun hujjatlarni yashirgan.',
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
    stf_301_grant: {
      header: 'Mudira jildi — Eleanor Grant (O‘qituvchilar xonasi)',
      writtenDate: 'Muhr sanasi: 1994-yil 14-noyabr',
      handObservation: 'Qalam yo‘nalishi: Aniq o‘ng qo‘l arxiv husnixati.',
      excerpt:
        'Katalog qaydi: "Doktor Brennan 11-noyabrgacha barcha Uzviylik hujjatlarini chap qo‘lda imzolagan. Bugungi buyruq esa qotib qolgan o‘ng qo‘lda yozilgan."',
      evidenceTitle: 'Grant jildi: Brennan asli chapaqay edi',
      evidenceDetail: 'Eleanor Grant qaydi doktor Brennan 12-noyabrgacha chapaqay bo‘lganini tasdiqlaydi.',
    },
    stf_301_keller: {
      header: 'Qozonxona va Qorong‘i xona jurnali — Raymond Keller',
      writtenDate: 'Jurnal varag‘i: 1994-YIL 13–14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Og‘ir o‘ng qo‘l usta qalami.',
      excerpt:
        '"00:40 — Doktor Brennan raqamsiz mis guvohnoma bilan yerto‘ladagi qorong‘i xonani ochdi. O‘qituvchi stoligacha ho‘l bo‘r izi qoldirdi."',
      evidenceTitle: 'Keller jurnali: Brennan qorong‘i xonaga kirgan',
      evidenceDetail: 'Usta jurnali doktor Brennan yarim tunda qorong‘i xonani ochganini fosh qiladi.',
    },
    stf_301_wade: {
      header: 'Uzviylik tibbiy varaqasi — Miriam Wade (Hamshira)',
      writtenDate: 'Klinik qayd: 1994-YIL 14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Tartibli chapaqay tibbiy yozuv.',
      excerpt:
        '"Kuzatuv: Hozir doktor Brennan paltosida o‘tirgan shaxs o‘ng qo‘lda yozyapti, gaplarni so‘zma-so‘z qaytaradi va uzun soya tashlayapti."',
      evidenceTitle: 'Wade varaqasi: Xodim almashtirilgan',
      evidenceDetail: 'Hamshira Wade doktor Brennan qo‘l o‘zgartirib, yodlangan iborani takrorlayotganini ogohlantiradi.',
    },
    stf_301_cross: {
      header: 'Halcyon qabul xati — Julian Cross',
      writtenDate: 'Teleks muhri: 21:14 · BUGUN TUNDA',
      handObservation: 'Qalam yo‘nalishi: Rasmiy o‘ng qo‘l stenografiyasi.',
      excerpt:
        'Martin Halstead xati nusxasi: "Mercerga 21-guruh haqida aytmang. U O‘qituvchilar xonasidagi terminalga yolg‘iz yetib borishi shart."',
      evidenceTitle: 'Cross xati: Qasddan chaqiruv buyrug‘i',
      evidenceDetail: 'Qabul xati Halcyon Danielni ataylab Alderbrookka qaytarganini isbotlaydi.',
    },
    dop_401_daniel: {
      header: 'Daftar — Daniel Vance (Raqamsiz 21-parta)',
      writtenDate: 'Sarlavha sanasi: 1994-YIL 14-NOYABR / BUGUN',
      handObservation: 'Qalam yo‘nalishi: Chap bilagi toza, qotib qolgan O‘NG QO‘L tik yozuvi.',
      excerpt:
        'Qotgan siyohda takrorlangan qatorlar: "Davomat tugamaguncha hovli zinapoyasida kuting. Mening chandig‘im hech qachon bo‘lmagan."',
      evidenceTitle: '21-parta daftari: Chandiqsiz o‘ng qo‘lli qiyofadosh',
      evidenceDetail: '21-partadagi shaxs o‘ng qo‘lda yozadi va Danielning 1994-yilgi chap bilak chandig‘ini inkor etadi.',
    },
    mem_401_clara: {
      header: 'Daftar — Clara Vance (4-qanot)',
      writtenDate: 'Chekka sanasi: 1994-YIL 14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Tez yozilgan o‘ng qo‘l yozuvi.',
      excerpt:
        '"Daniel kamarida mis qozonxona kalitini taqib yurardi va 16:42 da meni zaxira eshikdan olib chiqqan. 21-partadagi bola uy qo‘shig‘imizni bilmaydi."',
      evidenceTitle: 'Clara qaydi: Zaxira eshik xotirasi',
      evidenceDetail: 'Clara 1994-yil 14-noyabrda Daniel uni zaxira eshikdan olib chiqqanini eslaydi.',
    },
    mem_401_arthur: {
      header: 'Sarador xaritasi — Arthur Pendelton (4-qanot)',
      writtenDate: 'Jurnal sanasi: 1994-YIL 14-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Chizmachining o‘ng qo‘l bosma harflari.',
      excerpt:
        '"15:00 da faqat 20 ta mahkamlangan parta bor edi. 16:15 da 21-parta o‘z-o‘zidan yo‘lakka siljib chiqdi — ustida Daniel Vance o‘ymasi bor edi."',
      evidenceTitle: 'Arthur xaritasi: Imkonsiz 21-parta joylashuvi',
      evidenceDetail: 'Arthur xaritasi 21-parta o‘yma bosh harflar bilan sun’iy paydo bo‘lganini isbotlaydi.',
    },
    mem_401_elena: {
      header: 'Tibbiy varaq — Hamshira Elena Ross (4-qanot)',
      writtenDate: 'Klinik yozuv: 1994-YIL 12-NOYABR',
      handObservation: 'Qalam yo‘nalishi: Aniq chapaqay tibbiy yozuv.',
      excerpt:
        '"Bemor Daniel Vance — CHAP bilagining orqa qismida 1,8 sm yarim oy bug‘ kuyishi bor, qalamni chap qo‘lda ushlaydi."',
      evidenceTitle: 'Tibbiy varaq: Chap bilak kuyishi va chapaqaylik tasdig‘i',
      evidenceDetail: '1994-yilgi tibbiy varaq haqiqiy Daniel chapaqay va chap bilagida chandiq borligini isbotlaydi.',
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
    tch_301_brennan: {
      intro: 'Doktor Brennan jurnal ortida g‘ayritabiiy tik turadi — na ko‘z pirpiratadi, na nafas oladi.',
      refusedReply: 'Doktor Brennan ikki qattiq qo‘lini ko‘ksiga qo‘yib mutlaqo qimirlamaydi.',
      topics: {
        personal: {
          question: '1994-yilgi Uzviylik loyihasining asl maqsadi nima edi, doktor Brennan?',
          reply: '"Alderbrookda hech qanday Uzviylik loyihasi bo‘lmagan. Siz faqat tong otmasdan Halcyon uchun devorlarni suratga olyapsiz."',
          evidenceTitle: 'Brennan da’vosi: Loyihani inkor etadi',
          evidenceDetail: 'Doktor Brennan Uzviylik loyihasi mavjud bo‘lganini keskin rad etdi.',
        },
        lesson: {
          question: 'Kecha yarim tunda 00:40 da yerto‘la signali chalinganda qayerda edingiz?',
          reply: '"Shahar tashqarisidagi uyimda edim. 1994-yildan beri qorong‘i xona kaliti hech kimda yo‘q."',
          evidenceTitle: 'Brennan alibisi: Qorong‘i xonani rad etadi',
          evidenceDetail: 'Brennan kecha 00:40 da maktabda bo‘lmaganini va kaliti yo‘qligini aytdi.',
        },
        peers: {
          question: 'Eleanor Grant va hamshira Wade siz bilan qanchadan beri ishlaydi?',
          reply: '"Eski muhrlarni chalg‘itib yuboradigan darajada uzoq. Ularning har bir shubhasi buzish chiqindisiga tashlanishi kerak."',
          evidenceTitle: 'Brennan qaydi: Xodimlar jurnalini rad etadi',
          evidenceDetail: 'Doktor Brennan o‘z xodimlarining arxiv qaydlarini chalkashlik deb atadi.',
        },
      },
    },
    stf_301_grant: {
      intro: 'Eleanor Grant tirnalgan shisha negativlar solingan konvertni mahkam quchoqlab turadi.',
      refusedReply: 'Eleanor negativ konvertini tortib oladi.',
      topics: {
        personal: {
          question: 'Nega maxfiy CONT-IMG-94 negativida 1994-yilda mening yuzim turibdi?',
          reply: '"Chunki tortma muhrlanishidan oldin 21-guruhda siz bor edingiz… Biz sizni boshqa hech qachon qaytmaydi deb o‘ylagandik."',
          evidenceTitle: 'Grant guvohligi: 1994-yil Daniel suratini tasdiqlaydi',
          evidenceDetail: 'Eleanor Grant Daniel 1994-yilda Alderbrook 21-guruhida suratga olinganini tasdiqladi.',
        },
        lesson: {
          question: 'Bu xonada arxiv yozuvlarini o‘zgartirish qachon boshlangan?',
          reply: '"1994-yil 12-noyabrdan darhol keyin. Elektr qutisi o‘chgandan keyin ham sanalar oldinga yurishda davom etdi."',
          evidenceTitle: 'Grant guvohligi: 1994-yildan beri sanalar o‘zgaradi',
          evidenceDetail: 'Grant arxiv yozuvlari 1994-yil 12-noyabrdan keyin o‘zini-o‘zi tahrirlaganini aytdi.',
        },
        peers: {
          question: 'Bugungi xodimlar jurnaliga doktor Brennanning o‘zi imzo chekdimi?',
          reply: '"Qaysi qo‘lda ruchka ushlayotganiga qarang — shubha qilsangiz, mening jildimni tekshiring."',
          evidenceTitle: 'Grant ishorasi: Brennan qo‘lini kuzating',
          evidenceDetail: 'Eleanor doktor Brennanning imzo qo‘lini 1994-yilgi hujjatlar bilan solishtirishni maslahat berdi.',
        },
      },
    },
    stf_301_keller: {
      intro: 'Raymond Keller zanglagan mis kalitlar halqasidan bo‘r changini artadi.',
      refusedReply: 'Raymond bosh chayqab, radiator quvurlariga o‘giriladi.',
      topics: {
        personal: {
          question: '1994-yilgi buzish ro‘yxatida yo‘qolgan ismlarni taniysizmi?',
          reply: '"Yigirmadan ortiq. Kechqurun chiqib ketmay qolgan har bir o‘quvchi yoki o‘qituvchi ustiga rahbariyat yangi sana bosib qo‘yavergan."',
          evidenceTitle: 'Keller guvohligi: Yo‘qolganlar ustiga sana bosilgan',
          evidenceDetail: 'Usta yo‘qolgan odamlar yangi sanalar bilan yashirilganini tasdiqladi.',
        },
        lesson: {
          question: 'Nega ortingizdagi elektr qutisi 204-205-206 sinf raqamlarini ishlatadi?',
          reply: '"Chunki uchala sinf yo‘qlama tartibidan chiqsa, Shimoliy qanot o‘z-o‘zidan qulflanadi."',
          evidenceTitle: 'Keller ishorasi: Elektr qutisi qanotlarni bog‘laydi',
          evidenceDetail: 'Keller elektr qutisi 204, 205 va 206-sinflarni Shimoliy qanotga ulashini tushuntirdi.',
        },
        peers: {
          question: 'Kecha 00:40 da qorong‘i xonaga kim kirgan edi?',
          reply: '"Doktor Brennanning o‘zi — raqamsiz mis guvohnoma taqib, stoligacha ho‘l bo‘r izi tortib chiqdi."',
          evidenceTitle: 'Keller guvohligi: Brennan qorong‘i xonaga kirganini ko‘rgan',
          evidenceDetail: 'Usta doktor Brennan yarim tunda qorong‘i xonani ochganini o‘z ko‘zi bilan ko‘rgan.',
        },
      },
    },
    stf_301_wade: {
      intro: 'Hamshira Wade doktor Brennanga qaramaslikka urinib, mis fonarini asabiy bosadi.',
      refusedReply: 'Hamshira Wade tibbiy jildini ohista yopadi.',
      topics: {
        personal: {
          question: 'Uzviylik loyihasida qanday tibbiy ko‘rsatkichlarni o‘lchagan edingiz?',
          reply: '"Yetakchi qo‘l, ko‘z qorachig‘i tezligi va hissiy xotira. Qaytib kelgan narsa xato bo‘lsa, qo‘li almashib qoladi."',
          evidenceTitle: 'Wade qaydi: Yetakchi qo‘l va reaksiya belgilari',
          evidenceDetail: 'Tibbiy jadvallar taqlidchini aniqlash uchun qo‘l almashishini kuzatadi.',
        },
        lesson: {
          question: 'Nega qo‘shni tibbiyot xonasi muhrlab tashlangan?',
          reply: '"Juda ko‘p o‘quvchilar bir vaqtning o‘zida 14-noyabrni ikki xil o‘n yillikdan eslay boshladi."',
          evidenceTitle: 'Wade qaydi: O‘n yilliklar ustma-ust tushgan',
          evidenceDetail: 'Ishtirokchilar turli o‘n yilliklardagi xotiralarni aralashtirib yuborgan.',
        },
        peers: {
          question: 'Doktor Brennan hali ham 1992-yilda ishga kirgan o‘sha odammi?',
          reply: '"Yo‘q. Brennan qat’iy chapaqay edi — bunisi o‘ng qo‘lda yozadi, yodlangan iborani qaytaradi va bo‘yi ham balandroq."',
          evidenceTitle: 'Wade guvohligi: Brennan almashtirilgan',
          evidenceDetail: 'Hamshira Wade hozirgi doktor Brennan barcha taqlid belgilari namoyon etayotganini tasdiqlaydi.',
        },
      },
    },
    stf_301_cross: {
      intro: 'Julian Cross Halcyon nishonini to‘g‘rilab, siz yetib kelganingizdan g‘alati yengil tortgandek ko‘rinadi.',
      refusedReply: 'Julian nishonini yoqasi ichiga yashirib javob bermaydi.',
      topics: {
        personal: {
          question: 'Nega Halcyon MENI 1994-yilda yopilgan maktabga tungi suratga yubordi?',
          reply: '"Chunki Arxiv qulfini boshqa hech bir suratchining ismi ochmaydi. Sizning kodingiz bu yerda Halcyon tuzilishidan oldin ham bor edi."',
          evidenceTitle: 'Cross e’tirofi: Daniel oldindan ro‘yxatda edi',
          evidenceDetail: 'Cross Alderbrook Danielning ismini avvaldan taniganini ochib berdi.',
        },
        lesson: {
          question: 'Martin Halstead rostdan ham hududiy bo‘limda ishlaydimi?',
          reply: '"Bugungi SMS vaqtiga qarang — o‘ttiz mil radiusda u xabarni o‘tkazgan birorta minora yo‘q."',
          evidenceTitle: 'Cross ishorasi: Soxta SMS tarmog‘i',
          evidenceDetail: 'Halstead SMSi hech qanday haqiqiy uyali tarmoq orqali kelmagan.',
        },
        peers: {
          question: 'Nega hamon doktor Brennan imzosini himoya qilyapsiz?',
          reply: '"Chunki agar u rahbar bo‘lmasa, bugun mening ish buyrug‘imga imzo qo‘ygan odam 1994-yil noyabrdan beri o‘lik bo‘lib chiqadi."',
          evidenceTitle: 'Cross qo‘rquvi: Ish buyrug‘ini Brennan imzolagan',
          evidenceDetail: 'Cross bugungi buyruqni imzolagan Brennan taqlidchi ekanini tan olishdan qo‘rqadi.',
        },
      },
    },
    dop_401_daniel: {
      intro: 'U sizning harakatingizni yarim soniya kechikib takrorlaydi va ko‘z uzmay kamera tasmangizga tikiladi.',
      refusedReply: 'U yuz burmasdan parta qopqog‘iga yigirma bir marta bir tekis uradi.',
      topics: {
        personal: {
          question: 'Chap bilagingizni ko‘rsating — 1994-yilgi radiator chandig‘i qayerdan paydo bo‘lgan?',
          reply: '"Hech qanday chandiq yo‘q. Qo‘llarim doim toza bo‘lgan va hamisha o‘ng qo‘lim bilan tekis yozganman."',
          evidenceTitle: '21-parta inkori: Chandiqsiz o‘ng qo‘l da’vosi',
          evidenceDetail: '21-parta egasi 1994-yilgi hujjatlashtirilgan bilak chandig‘ini inkor etib, o‘zini o‘ng qo‘l deydi.',
        },
        lesson: {
          question: 'Oldingi chap yo‘lakda 21-parta qanchadan beri turibdi?',
          reply: '"1988-yildan beri har chorakda yigirma bir parta. Siz shunchaki o‘z o‘rningiz qayerda ekanini unutgansiz."',
          evidenceTitle: '21-parta da’vosi: Doim 21 parta bo‘lgan emish',
          evidenceDetail: 'Qiyofadosh xonada hamisha 21 ta parta bo‘lganini ta’kidlaydi.',
        },
        peers: {
          question: '1994-yilda zinapoya chiroqlari o‘chishidan oldin Clara nima degan edi?',
          reply: '"Uyga ketishdan oldin davomat tugashini kuting."',
          evidenceTitle: '21-parta javobi: Yodlangan davomat qoidasini aytdi',
          evidenceDetail: 'Qiyofadosh Claraning haqiqiy xotirasini yodlama davomat iborasi bilan almashtiradi.',
        },
      },
    },
    mem_401_clara: {
      intro: 'Clara ho‘l jildni bag‘riga bosib, siz bilan 21-parta orasiga asabiy qaraydi.',
      refusedReply: 'Clara yomg‘ir urgan oynaga o‘girilib boshqa gapirmaydi.',
      topics: {
        personal: {
          question: 'Nega 21-partadagi bola sizning familiyangizni biladi?',
          reply: '"U faqat qog‘ozga muhrlangan ismlarni biladi. Siz meni 1994-yil noyabrda qorga olib chiqib, uy kalitini panjaraga tushirib yuborgansiz."',
          evidenceTitle: 'Clara hikoyasi: 1994-yil noyabrdagi haqiqiy qochish',
          evidenceDetail: 'Clara 1994-yil noyabrda haqiqiy Daniel bilan qorga qochib chiqqanini aytib beradi.',
        },
        lesson: {
          question: 'Halcyon sizni bu yerga qanday qaytarganini direktor Mercer biladimi?',
          reply: '"U sizni tirik qolganingiz uchun hibsga olmasliklari uchun ruxsatnomaga imzo qo‘ygan — bugun Halcyon sizga o‘z chaqiruvingizni yuborishini xayoliga ham keltirmagan."',
          evidenceTitle: 'Clara ishorasi: Mercer maxfiy ruxsatnomani imzolagan',
          evidenceDetail: 'Clara Mercer 1994-yilda Danielni asrash uchun uning shaxsini yashirganini tasdiqlaydi.',
        },
        peers: {
          question: '21-partadagi daftarga qarang — bu Danielning yozuvimi?',
          reply: '"Aslo. Akam o‘mrovi singandan keyin o‘ng qo‘lida qalam tutolmasdi, chiroq o‘chishidan oldin esa 21-parta umuman yo‘q edi."',
          evidenceTitle: 'Clara guvohligi: 21-parta yozuvi soxta',
          evidenceDetail: 'Clara 21-partaning o‘ng qo‘l daftari Danielning haqiqiy xotirasiga zid ekanini tasdiqlaydi.',
        },
      },
    },
    mem_401_arthur: {
      intro: 'Arthur mis chizg‘ich bilan partalar orasini o‘lchab, qator raqamlarini pichirlaydi.',
      refusedReply: 'Arthur chizg‘ichni yopib, pol taxtalariga tikilib qoladi.',
      topics: {
        personal: {
          question: '1994-yilgi yopilishdan keyin bu raqamsiz qanotni kimdir tekshirganmi?',
          reply: '"Buzish guruhi hech qachon 4-qanotga yetolmaydi, chunki u faqat davomat ochiq paytidagina paydo bo‘ladi."',
          evidenceTitle: 'Arthur qaydi: 4-qanot faqat davomatda paydo bo‘ladi',
          evidenceDetail: '4-qanot saqlanib qolgan sinfxona o‘tirish xotiralaridan qayta tiklanadi.',
        },
        lesson: {
          question: 'Ro‘yxatda yigirma ism bo‘lsa, nega bu parta yigirma birinchi raqamli?',
          reply: '"Chunki bitta o‘rin doim O‘rinbosar haqiqiy guvoh bilan to‘ldirishni istagan bo‘shliqni saqlaydi."',
          evidenceTitle: 'Arthur fikri: 21-o‘rinning asl maqsadi',
          evidenceDetail: '21-parta halqa ichiga haqiqiy o‘quvchini bog‘lab qo‘yish uchun mavjud.',
        },
        peers: {
          question: 'Kecha tushdan keyin bu yerda yigirma bitta parta turganmidi?',
          reply: '"Polga mahkamlangan yigirmata eman parta — qo‘ng‘iroqdan oldin ikki marta sanaganman! O‘sha yigirma birinchisi polning o‘zidan o‘sib chiqdi."',
          evidenceTitle: 'Arthur guvohligi: 21-parta dars o‘rtasida paydo bo‘lgan',
          evidenceDetail: 'Arthur 21-parta egasining 1988-yildan beri 21 parta bor degan gapini fosh qiladi.',
        },
      },
    },
    mem_401_elena: {
      intro: 'Hamshira Elena Ross lampochka g‘o‘ng‘illashi ostida ikki rangsiz tibbiy bilakuzukni solishtiradi.',
      refusedReply: 'Elena ikkala bilakuzukni fartuk cho‘ntagiga yashiradi.',
      topics: {
        personal: {
          question: 'Sirena chalinishidan oldin 4-qanot ichida nimani davolagan edingiz?',
          reply: '"Radio tizimi to‘rt daqiqa oldin jiringlagach, shok, sovqotish va xotira uzilishlarini."',
          evidenceTitle: 'Elena qaydi: Qorong‘ida xotira o‘chirilishi',
          evidenceDetail: 'Hamshira Ross 1994-yilda Danielning xotira uzilishi shokini davolagan.',
        },
        lesson: {
          question: 'O‘rinbosar eski hujjatlardan qanday qilib butun boshli odam yasay oladi?',
          reply: '"Hoshiyalardan, suratlardan va guvohlardan — ammo har bir nusxa siyohda yozilmagan narsani o‘tkazib yuboradi."',
          evidenceTitle: 'Elena ogohlantirishi: Nusxalarda yozilmagan tana izi yo‘q',
          evidenceDetail: 'Qayta tiklangan nusxalarda ma’muriy jadvallarga kirmagan jismoniy chandiqlar bo‘lmaydi.',
        },
        peers: {
          question: '21-partadagi bolani 12-noyabr tibbiy varaqangiz bilan solishtiring.',
          reply: '"Chap bilakda yarim oy kuyishi yo‘q, titroq nol, yetakchi qo‘li xato — 21-partada o‘tirgan shaxs tanadan emas, bosma blankadan yasalgan."',
          evidenceTitle: 'Elena guvohligi: 21-parta tibbiy tekshiruvdan o‘tolmadi',
          evidenceDetail: 'Hamshira Ross 21-partada Danielning 12-noyabrda tikilgan chap bilak kuyishi yo‘qligini tasdiqlaydi.',
        },
      },
    },
    tch_401_mercer: {
      intro: 'Direktor Jonah Mercer doska yonida qotib qoladi — u sizning yuzingizni darhol taniydi.',
      refusedReply: 'Direktor Mercer sukut saqlab bo‘sh doskaga o‘giriladi.',
      topics: {
        personal: {
          question: 'Nega 1994-yil ko‘chish hujjatida onamning qizlik familiyasi — Mercerni ishlatgansiz?',
          reply: '"Chunki agar 21-guruh Vance nomi bilan qolganida, bu bino sizning eshigingizni chaqirishdan hech qachon to‘xtamasdi."',
          evidenceTitle: 'Mercer e’tirofi: Danielni familiya ortiga yashirgan',
          evidenceDetail: 'Mercer Alderbrook tortish kuchini uzish uchun Danielni Mercer nomi bilan qayta ro‘yxatga olganini tushuntiradi.',
        },
        lesson: {
          question: 'Bugun kechasi meni qaytarish uchun #94-21 Halcyon nizomini siz tasdiqlaganmisiz?',
          reply: '"Faqat muhrlangan ehtiyot chorasi sifatida — agar qulf buzilsa, kimdir Zaldagi Asosiy Jurnalni yoqib yuborishi kerak bo‘ladi."',
          evidenceTitle: 'Mercer guvohligi: Halcyon nizomi buzib ochilgan',
          evidenceDetail: 'Mercer #94-21 nizomi Danielni 4-qanotga qaytarish uchun qurol qilinganini ochib beradi.',
        },
        peers: {
          question: 'Bu sinfdagi qaysi qiyofa Alderbrookdan tashqariga chiqishi kerak?',
          reply: '"Radiator chandig‘i hali ham kimda borligini tekshiring — va oxirgi qo‘ng‘iroqdan oldin 21-parta ortidagi nusxani ajrating."',
          evidenceTitle: 'Mercer ko‘rsatmasi: 21-parta qiyofadoshini ajrating',
          evidenceDetail: 'Direktor Mercer Danielni 21-parta qiyofadoshini fosh etib karantinga olishga undaydi.',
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
    brennanTitle: 'DSLR buzilishi: Doktor Brennan ortidagi yuzsiz qiyofa',
    brennanDetail:
      'Kadrda O‘qituvchilar jurnali yonida doktor Victor Brennan ortiga egilgan uzun jaketli soya ko‘rindi.',
    danielDoubleTitle: 'DSLR buzilishi: 21-parta ustidagi bo‘sh aks',
    danielDoubleDetail:
      'Kadrda 21-partadagi bola soya tashlamay o‘tirgan holda, uning ortida sizning teskari qiyofangiz tik turgani ko‘rindi.',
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
    brennan_continuity_denial:
      'ZIDDIYAT (Dr. Victor Brennan): Brennan Uzviylik loyihasini rad etmoqda — bu uning o‘z FAC-301-01 nizomi va CONT-IMG-94 suratiga zid.',
    brennan_boiler_badge:
      'ZIDDIYAT (Dr. Victor Brennan): Brennan 00:40 da uyda bo‘lganini aytdi, biroq Keller jurnali uni qorong‘i xonani ochganida qayd etgan.',
    brennan_handwriting_flip:
      'ZIDDIYAT (Dr. Victor Brennan): Grant va Wade Brennan 1994-yilda chapaqay bo‘lganini tasdiqlaydi — stoldagi shaxs esa o‘ng qo‘lda yozyapti.',
    daniel_1994_prearrival:
      'ZIDDIYAT (21-guruh · Daniel): CONT-IMG-94 surati Danielni 1994-yil noyabrda Alderbrookda ko‘rsatib, Grant guvohligini tasdiqlaydi.',
    daniel_doppelganger_scar:
      'ZIDDIYAT (Daniel Vance · 21-parta): 21-parta egasi bilak chandig‘ini rad etmoqda — bu hamshira Elena Rossning 12-noyabr chap bilak varaqasiga zid.',
    daniel_seat21_double:
      'ZIDDIYAT (Daniel Vance · 21-parta): 21-parta 1988-yildan beri bor degan da’vo Arthurning 20 partali xaritasi va DSLR qo‘sh soyasiga zid.',
    daniel_halcyon_lure:
      'ZIDDIYAT (21-guruh · Halcyon): HLC-94-21 nizomi bugungi tungi topshiriq Danielni Alderbrookka qaytarish uchun uyushtirilganini isbotlaydi.',
    daniel_blackout_memory:
      'ZIDDIYAT (Daniel Vance · 21-parta): Clara guvohligi va 21-partaning o‘ng qo‘l daftari hujjatlardan yasalgan chandiqsiz nusxani fosh qiladi.',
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
  masterRegisterP5: {
    actDestroy: 'Asosiy Jurnalni yo‘q qilish (21-qatorni o‘chirish)',
    actRestoreReady: 'Yo‘qolgan 1994 shaxslarini tiklash (Uzviylik ochiq)',
    actRestoreLocked: 'Yo‘qolgan shaxslarni tiklash (Uzviylik siri va kam yo‘qotish kerak)',
    actComplete: '21-qatorni to‘ldirish ("Borman")',
  },
  campaignEndings: {
    DEPARTURE: {
      title: 'JO‘NAB KETISH',
      subtitle: 'A YAKUN (3 TADAN) · QOCHISH',
      epilogue:
        'Yo‘qlama zali shiftidan gips to‘kilayotganida 21-qatorni muqovadan yirtib olib, yomg‘irga otilasiz. Bir necha soatdan so‘ng kvartirangizdagi ho‘l paltongiz ostidagi stolda sizga tanish bo‘lmagan yangi davomat varag‘i paydo bo‘ladi — 21-ustun siyoh kutmoqda.',
      cleanNote: 'Tirik qolgan guvohlar shift qulashidan oldin qutulib qoldi — biroq bo‘sh ustun sizning dastxatingizni eslab qolgan.',
      scarredNote: 'Qulagan qanot ortida bo‘sh partalar qolib ketdi; ularning o‘chirilgan ismlari uyingizdagi varaq chetida miltillaydi.',
      badgeLine: 'ISH JILDI YOPILDI (?) · ALDERBROOK BUZISH JURNALI #1994-21',
    },
    REPLACEMENT: {
      title: 'ALMASHINUV',
      subtitle: 'B YAKUN (3 TADAN) · QABUL QILINDI',
      epilogue:
        '21-qatorga BOR deb belgi qo‘yasiz. O‘rinbosar minbar yoniga bo‘rini qo‘yib g‘oyib bo‘ladi — paltosi bo‘sh qoladi. Chiroqlar bir maromda yonadi. O‘ttizta parta sokin qiyofalar bilan to‘ladi — faqat orqa qatordagi bitta bo‘sh parta ertangi navbatchini kutadi.',
      cleanNote: 'Guruh yangi qo‘ng‘iroq ostida butun turibdi — sizning guvohnomangiz esa minbar qulfini tovushsiz ochadi.',
      scarredNote: 'Oldingi guvohlar jim qilingani uchun nega yangi o‘qituvchi doskadan hech qachon o‘girilmasligini hech kim so‘ramaydi.',
      badgeLine: 'ALDERBROOK 14-MAKTAB · XODIM: D. VANCE-MERCER — NAVBATCHI O‘RINBOSAR',
    },
    CONTINUITY: {
      title: 'UZVIYLIK',
      subtitle: 'C YAKUN (3 TADAN) · HALQA QAYTA OCHILDI',
      epilogue:
        'Soxta Halcyon kodi ustidan yo‘qolgan 1994-yilgi barcha ismlarni tiklash binoning soatini to‘xtatadi. Oshxona oynasiga yana mayin yomg‘ir uriladi — Halstead’dan kechki SMS hali kelmagan, kurtkangiz cho‘ntagida esa barcha qatorlari to‘liq yopilgan 1994-yil 14-noyabr jurnali turibdi.',
      cleanNote: 'Topilgan ziddiyatlar va asralgan guvohlar 21-partada soya qoldirmay Uzviylik halqasini uzdi.',
      scarredNote: 'Halqa oqshomga qaytdi, biroq choy dog‘i tushgan hoshiyada siz adashib ayblagan guvoh ismi hanuz titraydi.',
      badgeLine: 'UZVIYLIK ARXIVI #94-21 · TIKLANDI — GURUH HISOBI TO‘LIQ',
    },
  },
};
