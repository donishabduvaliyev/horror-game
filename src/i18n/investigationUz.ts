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
    debriefStatsCaught: 'Qora ekran tiklanishlari',
    debriefReplayBtn: '1-darsni qayta boshlash',
    debriefExploreBtn: 'Maktab bo‘ylab davom etish',
    unauthorizedPhotoCaption: 'Ruxsatsiz kadr — Vaqt belgisi 1994-11-14 (Siz tugmani bosmagansiz)',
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
  },
  dslrEvidence: {
    oliverTitle: 'DSLR buzilishi: Oliver ortidagi ikkinchi soya',
    oliverDetail:
      'Kadrda 1-partadagi Oliver Hayes ortiga egilib turgan g‘ayritabiiy baland ozg‘in soya muhrlangan.',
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
  },
};
