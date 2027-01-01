/*! KEKAL Al-Qur'an v1.0.53 | mushaf Madinah (rasm Utsmani, 604 halaman) untuk program menghafal — dimuat saat tab Al-Qur'an dibuka */
(function () {
  'use strict';
  const VERSI = '1.0.31';
  // folder tempat skrip ini dimuat (kekal-assets) — dipakai untuk mengambil indeks pencarian
  const ASAL_SKRIP = (() => { try { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : ''; } catch (e) { return ''; } })();

  /* ---------- sumber data (gratis, dibaca online) ---------- */
  const API = 'https://api.quran.com/api/v4';                                   // teks, susunan baris, terjemahan Kemenag
  const FONT_HAL = (p) => `https://static.qurancdn.com/fonts/quran/hafs/v2/woff2/p${p}.woff2`; // font mushaf Madinah edisi terbaru (KFGQPC V2, cetakan 1441 H) per halaman
  const API_HAL = 'https://api.qurancdn.com/api/qdc';                          // susunan baris per halaman sesuai edisi V2
  const AUDHU = { Husary_128kbps: 'Husary_128kbps', Husary_Muallim_128kbps: 'Husary_128kbps', Muhammad_Ayyoub_128kbps: 'Muhammad_Ayyoub_128kbps', Alafasy_128kbps: 'Alafasy_128kbps', Ghamadi_40kbps: 'Ghamadi_40kbps', Hani_Rifai_192kbps: 'Hani_Rifai_64kbps' };
  const AUDIO = (folder, s, a) => `https://everyayah.com/data/${folder}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
  // qari yang memiliki data waktu per kata di quran.com (id recitation) → penunjuk per kata
  const RESITASI = { Husary_128kbps: 6, Husary_Muallim_128kbps: 12, Alafasy_128kbps: 7, Minshawy_Murattal_128kbps: 9, Abdul_Basit_Murattal_192kbps: 2, Hani_Rifai_192kbps: 5, 'Abdurrahmaan_As-Sudais_192kbps': 3 };
  const LAJU = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  const labelLaju = (v) => String(v).replace('.', ',') + '×';
  const TERJEMAH_ID = 33;                                                          // Kementerian Agama RI
  const QARI = [
    ['Husary_128kbps', 'Mahmud Khalil Al-Hushari'],
    ['Husary_Muallim_128kbps', 'Al-Hushari (Mu\'allim / talqin)'],
    ['Muhammad_Ayyoub_128kbps', 'Muhammad Ayyub'],
    ['Alafasy_128kbps', 'Mishary Rasyid Alafasy'],
    ['Minshawy_Murattal_128kbps', 'Muhammad Shiddiq Al-Minsyawi'],
    ['Abdul_Basit_Murattal_192kbps', 'Abdul Basith Abdus Shamad'],
    ['Abdullah_Basfar_192kbps', 'Abdullah Basfar'],
    ['Hani_Rifai_192kbps', 'Hani ar-Rifa\'i'],
    ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman as-Sudais'],
    ['Ghamadi_40kbps', 'Sa\'ad al-Ghamidi'],
    ['Yasser_Ad-Dussary_128kbps', 'Yasir ad-Dausari']
  ];
  // ayat pembuka tiap hizb (1–60) & halamannya — untuk pemilih hizb
  const HIZB = [["1:1",1],["2:75",11],["2:142",22],["2:203",32],["2:253",42],["3:15",51],["3:93",62],["3:171",72],["4:24",82],["4:88",92],["4:148",102],["5:27",112],["5:82",121],["6:36",132],["6:111",142],["7:1",151],["7:88",162],["7:171",173],["8:41",182],["9:34",192],["9:93",201],["10:26",212],["11:6",222],["11:84",231],["12:53",242],["13:19",252],["15:1",262],["16:51",272],["17:1",282],["17:99",292],["18:75",302],["20:1",312],["21:1",322],["22:1",332],["23:1",342],["24:21",352],["25:21",362],["26:111",371],["27:56",382],["28:51",392],["29:46",402],["31:22",413],["33:31",422],["34:24",431],["36:28",442],["37:145",451],["39:32",462],["40:41",472],["41:47",482],["43:24",491],["46:1",502],["48:18",513],["51:31",522],["55:1",531],["58:1",542],["62:1",553],["67:1",562],["72:1",572],["78:1",582],["87:1",591]];
  // kata kunci awal ayat pembuka tiap hizb: 1 kata bila ≥ 8 huruf, selain itu 2–3 kata
  const HIZB_KATA = ["بِسْمِ اللَّهِ الرَّحْمَٰنِ", "أَفَتَطْمَعُونَ", "سَيَقُولُ السُّفَهَاءُ", "وَاذْكُرُوا اللَّهَ", "تِلْكَ الرُّسُلُ", "قُلْ أَؤُنَبِّئُكُم", "كُلُّ الطَّعَامِ", "يَسْتَبْشِرُونَ", "وَالْمُحْصَنَاتُ", "فَمَا لَكُمْ فِي", "لَّا يُحِبُّ اللَّهُ", "وَاتْلُ عَلَيْهِمْ", "لَتَجِدَنَّ أَشَدَّ", "إِنَّمَا يَسْتَجِيبُ", "وَلَوْ أَنَّنَا نَزَّلْنَا", "المص", "قَالَ الْمَلَأُ", "وَإِذْ نَتَقْنَا", "وَاعْلَمُوا أَنَّمَا", "يَا أَيُّهَا الَّذِينَ", "إِنَّمَا السَّبِيلُ", "لِّلَّذِينَ أَحْسَنُوا", "وَمَا مِن دَابَّةٍ", "وَإِلَىٰ مَدْيَنَ", "وَمَا أُبَرِّئُ نَفْسِي", "أَفَمَن يَعْلَمُ", "الر تِلْكَ", "وَقَالَ اللَّهُ", "سُبْحَانَ الَّذِي", "أَوَلَمْ يَرَوْا", "قَالَ أَلَمْ أَقُل", "طه", "اقْتَرَبَ لِلنَّاسِ", "يَا أَيُّهَا النَّاسُ", "قَدْ أَفْلَحَ الْمُؤْمِنُونَ", "يَا أَيُّهَا الَّذِينَ", "وَقَالَ الَّذِينَ", "قَالُوا أَنُؤْمِنُ", "فَمَا كَانَ جَوَابَ", "وَلَقَدْ وَصَّلْنَا", "وَلَا تُجَادِلُوا", "وَمَن يُسْلِمْ وَجْهَهُ", "وَمَن يَقْنُتْ مِنكُنَّ", "قُلْ مَن يَرْزُقُكُم", "وَمَا أَنزَلْنَا", "فَنَبَذْنَاهُ بِالْعَرَاءِ", "فَمَنْ أَظْلَمُ مِمَّن", "وَيَا قَوْمِ مَا", "إِلَيْهِ يُرَدُّ عِلْمُ", "قَالَ أَوَلَوْ جِئْتُكُم", "حم", "لَّقَدْ رَضِيَ اللَّهُ", "قَالَ فَمَا خَطْبُكُمْ", "الرَّحْمَٰنُ", "قَدْ سَمِعَ اللَّهُ", "يُسَبِّحُ لِلَّهِ مَا", "تَبَارَكَ الَّذِي", "قُلْ أُوحِيَ إِلَيَّ", "عَمَّ يَتَسَاءَلُونَ", "سَبِّحِ اسْمَ رَبِّكَ"];
  // 15 ayat sajdah tilawah: [kunci ayat, halaman, 3 kata awal]
  const SAJDAH = [
    ['7:206', 176, 'إِنَّ الَّذِينَ عِندَ'], ['13:15', 251, 'وَلِلَّهِ يَسْجُدُ مَن'], ['16:50', 272, 'يَخَافُونَ رَبَّهُم مِّن'],
    ['17:109', 293, 'وَيَخِرُّونَ لِلْأَذْقَانِ يَبْكُونَ'], ['19:58', 309, 'أُولَٰئِكَ الَّذِينَ أَنْعَمَ'], ['22:18', 334, 'أَلَمْ تَرَ أَنَّ'],
    ['22:77', 341, 'يَا أَيُّهَا الَّذِينَ'], ['25:60', 365, 'وَإِذَا قِيلَ لَهُمُ'], ['27:26', 379, 'اللَّهُ لَا إِلَٰهَ'],
    ['32:15', 416, 'إِنَّمَا يُؤْمِنُ بِآيَاتِنَا'], ['38:24', 454, 'قَالَ لَقَدْ ظَلَمَكَ'], ['41:38', 480, 'فَإِنِ اسْتَكْبَرُوا فَالَّذِينَ'],
    ['53:62', 528, 'فَاسْجُدُوا لِلَّهِ وَاعْبُدُوا'], ['84:21', 589, 'وَإِذَا قُرِئَ عَلَيْهِمُ'], ['96:19', 598, 'كَلَّا لَا تُطِعْهُ']
  ];
  const SAJDAH_NO = new Map(SAJDAH.map((x, i) => [x[0], i + 1]));
  const AWAL_JUZ = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];
  const TOTAL_HAL = 604;
  const SIMPAN = 'kl_quran';
  const KATA_PANJANG = 8;   // jumlah huruf 2 kata (tanpa harakat) — ≥ 8 dianggap panjang → cukup 2 kata, selain itu 3 kata
  /** Jumlah huruf Arab tanpa harakat & tanda baca Al-Qur'an. */
  const hurufArab = (t) => (String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').match(/[\u0621-\u064A\u0671-\u06D3]/g) || []).length;
  const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';

  let O = {};          // opsi dari dashboard
  let Q = null;        // keadaan tampilan
  const cacheHal = new Map(), cacheTerjemah = new Map(), fontSiap = new Map();
  const siapHal = new Map(), fontOk = new Set(), fontObj = new Map();   // halaman yang data & hurufnya sudah selesai dimuat
  let SURAH = [];      // [{id, ar, nama, arti, ayat, hal:[awal,akhir]}]

  const IKON = {
    kubus: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    matacoret: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    tafsir: '<path d="M12 7v14"/><path d="M16 12h2"/><path d="M16 8h2"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/><path d="M6 12h2"/><path d="M6 8h2"/>',
    atur: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
    sampah: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    huruf: '<path d="M21 14h-5"/><path d="M16 16v-3.5a2.5 2.5 0 0 1 5 0V16"/><path d="M4.5 13h6"/><path d="m3 16 4.5-9 4.5 9"/>',
    bawah: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    bagikan: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>',
    wa: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    unduh: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    salin: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    palet: '<circle cx="13.5" cy="6.5" r="1" fill="currentColor"/><circle cx="17.5" cy="10.5" r="1" fill="currentColor"/><circle cx="8.5" cy="7.5" r="1" fill="currentColor"/><circle cx="6.5" cy="12.5" r="1" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.12-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/>',
    ulang: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    penanda: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    buku: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    suara: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    awal: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    akhir: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    centang: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    awas: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    putar: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>',
    ketuk: '<path d="M9 11.5V5a1.5 1.5 0 0 1 3 0v5"/><path d="M12 10V8.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.9-2.6L4 14.6a1.6 1.6 0 0 1 2.5-2l1.5 1.7V11.5"/><path d="M6 3.5 4.8 2.3M14.5 3.3l1.2-1.2M10.5 1.5V1"/>',
    henti: '<rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    tetes: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    urung: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    pena: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
    layar: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    kecil: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    mik: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    pegang: '<circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none"/>',
    kembali: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    atasbawah: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    salin: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    centang2: '<path d="M20 6 9 17l-5-5"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    perbesar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/>',
    perkecil: '<path d="M5 12h14"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>',
    jeda: '<rect x="6.5" y="5" width="3.6" height="14" rx="1"/><rect x="13.9" y="5" width="3.6" height="14" rx="1"/>',
    mata: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    ai: '<path d="M11 3.5 12.9 8l4.6 1.9-4.6 1.9L11 16.3l-1.9-4.5L4.5 9.9 9.1 8z"/><path d="m18.5 14.5.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    gembok: '<rect x="4.5" y="11" width="15" height="10" rx="2.2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    gembokbuka: '<rect x="4.5" y="11" width="15" height="10" rx="2.2"/><path d="M8 11V7.5a4 4 0 0 1 7.7-1.6"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5 12.6a10 10 0 0 1 14 0"/><path d="M8.5 16.3a5 5 0 0 1 7 0"/><path d="M12 20h.01"/>',
    wifilemah: '<path d="M2 8.8a15 15 0 0 1 20 0" opacity=".28"/><path d="M5 12.6a10 10 0 0 1 14 0" opacity=".28"/><path d="M8.5 16.3a5 5 0 0 1 7 0"/><path d="M12 20h.01"/>',
    wifiputus: '<path d="M12 20h.01"/><path d="M8.5 16.4a5 5 0 0 1 7 0"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M10.7 5a15 15 0 0 1 11.3 3.8"/><path d="M16.9 11.3a10 10 0 0 1 2.1 1.6"/><path d="M5 12.6a10 10 0 0 1 5.2-2.8"/><path d="m3 3 18 18"/>',
    koreksi: '<path d="M4 6h11"/><path d="M4 12h7"/><path d="M4 18h5"/><path d="m13.5 16.5 2.5 2.5 5-5.5"/>',
    unggah: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'
  };
  const ik = (n) => `<svg class="qk-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n]}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const angkaAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const kunci = (s, a) => s + ':' + a;
  const pecah = (k) => { const [s, a] = String(k).split(':').map(Number); return { s, a }; };
  const urut = (k) => { const { s, a } = pecah(k); return s * 1000 + a; };
  const tunda = (ms) => new Promise((r) => setTimeout(r, ms));
  const namaSurah = (s) => (SURAH[s - 1] ? SURAH[s - 1].nama : 'Surah ' + s);
  const labelAyat = (k) => { const { s, a } = pecah(k); return `${namaSurah(s)} ${a}`; };

  function bacaSimpan() { try { return JSON.parse(localStorage.getItem(SIMPAN)) || {}; } catch (e) { return {}; } }
  function tulisSimpan() {
    try { localStorage.setItem(SIMPAN, JSON.stringify({ hal: Q.hal, qari: Q.qari, terakhir: Q.terakhir, ulang: Q.ulang, rentang: Q.rentang, warna: Q.warna, blok: Q.blok, warnaBlok: Q.warnaBlok, warnaKu: Q.warnaKu, laju: Q.laju, warnaAw: Q.warnaAw, warnaAk: Q.warnaAk, warnaAyat: Q.warnaAyat })); } catch (e) {}
  }

  /* ---------- gaya ---------- */
  const PITA = "data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><rect width='22' height='22' fill='#c8a06a'/>" +
    "<g fill='none' stroke='#5a3b1c' stroke-width='1.15'><circle cx='11' cy='11' r='6.4'/><circle cx='0' cy='0' r='6.4'/><circle cx='22' cy='0' r='6.4'/><circle cx='0' cy='22' r='6.4'/><circle cx='22' cy='22' r='6.4'/></g>" +
    "<g fill='none' stroke='#f4e7c8' stroke-width='.7'><circle cx='11' cy='11' r='3.4'/></g><circle cx='11' cy='11' r='1.4' fill='#5a3b1c'/>" +
    "<g fill='#5a3b1c'><circle cx='0' cy='11' r='1.1'/><circle cx='22' cy='11' r='1.1'/><circle cx='11' cy='0' r='1.1'/><circle cx='11' cy='22' r='1.1'/></g></svg>");
  // pola khas bingkai versi tipis (garis halus, warna lembut) untuk kepala surah
  const PITA_TIPIS = "data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'><rect width='22' height='22' fill='#efe2c4'/>" +
    "<g fill='none' stroke='#c29a62' stroke-width='.75'><circle cx='11' cy='11' r='6.4'/><circle cx='0' cy='0' r='6.4'/><circle cx='22' cy='0' r='6.4'/><circle cx='0' cy='22' r='6.4'/><circle cx='22' cy='22' r='6.4'/></g>" +
    "<g fill='none' stroke='#d9bf92' stroke-width='.5'><circle cx='11' cy='11' r='3.4'/></g><circle cx='11' cy='11' r='1' fill='#c29a62'/>" +
    "<g fill='#c29a62'><circle cx='0' cy='11' r='.8'/><circle cx='22' cy='11' r='.8'/><circle cx='11' cy='0' r='.8'/><circle cx='11' cy='22' r='.8'/></g></svg>");
  const LENCANA = "data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 40' preserveAspectRatio='none'>" +
    "<path d='M11,1.5 H37 L46.5,20 L37,38.5 H11 L1.5,20Z' fill='#f6ecd4' stroke='#5a3b1c' stroke-width='1.1' stroke-linejoin='round' vector-effect='non-scaling-stroke'/>" +
    "<path d='M12.6,4.6 H35.4 L43.2,20 L35.4,35.4 H12.6 L4.8,20Z' fill='none' stroke='#a9773c' stroke-width='.6' stroke-linejoin='round' vector-effect='non-scaling-stroke'/></svg>");
  const CSS = `
  .qk{--qk-kertas:#fffdf6;--qk-latar:#eee7d8;--qk-coklat:#5a3b1c;--qk-emas:#c8a06a;--qk-sorot:rgba(96,140,200,.2);--qk-hafal:rgba(34,160,90,.17);--qk-blok:rgba(120,185,240,.12);--qk-tiga1:rgba(90,200,150,.11);--qk-tiga2:rgba(120,185,240,.13);--qk-tiga3:rgba(170,145,235,.11);--qk-main:rgba(234,170,40,.32);
    position:relative;display:flex;flex-direction:column;height:var(--qk-tinggi,100%);min-height:420px;background:var(--qk-latar);color:#2b2118;font-family:inherit;border-radius:16px;overflow:hidden;-webkit-tap-highlight-color:transparent}
  .qk *{box-sizing:border-box}
  .qk-atas{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#f7f2e6;border-bottom:1px solid #e3d8c0}
  .qk-atas label{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#7a6446}
  .qk-atas select,.qk-atas input{height:32px;border:1px solid #dccdaf;border-radius:9px;background:#fff;color:#3b2a18;font-weight:700;font-size:12.5px;padding:0 6px;max-width:190px}
  .qk-atas input{width:58px;text-align:center}
  .qk-tb{height:32px;padding:0 11px;border:1px solid #dccdaf;border-radius:9px;background:#fff;color:#5a3b1c;font-weight:800;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
  .qk-tb:hover{background:#fbf6ea}.qk-tb.utama{background:var(--qk-coklat);border-color:var(--qk-coklat);color:#fff}
  .qk-tb:disabled{opacity:.45;cursor:default}
  .qk-lanjut{margin-left:auto}
  .qk-panggung{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;padding:10px 44px;overflow:hidden;touch-action:pan-y;overscroll-behavior:none}
  .qk-pk{position:absolute;z-index:4;display:flex;flex-direction:column;background:rgba(255,253,246,.94);border:1px solid rgba(160,120,60,.22);border-radius:18px;box-shadow:0 14px 34px -22px rgba(74,47,20,.55);overflow:hidden;animation:qk-pk-masuk .35s ease both}
  .qk-pk[hidden],.qk-pk-buka[hidden]{display:none}
  .qk-pk-kepala{display:flex;align-items:center;gap:7px;padding:10px 6px 9px 12px;border-bottom:1px solid rgba(160,120,60,.16);font-size:12.5px;font-weight:800;color:#7a5a2c}
  .qk-pk-kepala .qk-ik{width:16px;height:16px;flex:none}
  .qk-pk-kepala span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-pk-kepala button{width:26px;height:26px;flex:none;border:0;border-radius:50%;background:transparent;color:#8a6a3c;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .qk-pk-kepala button:hover{background:#f1e7d2}.qk-pk-kepala button .qk-ik{width:14px;height:14px}
  .qk-pk-isi{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 8px 16px;scrollbar-width:thin;scrollbar-color:#e0d2b4 transparent}
  .qk-pk-ayat{padding:9px 8px 7px;border-radius:14px;margin-bottom:6px;border:1px solid transparent;cursor:pointer;transition:background .25s,border-color .25s,box-shadow .25s}
  .qk-pk-ayat:hover{background:rgba(240,228,204,.45)}
  .qk-pk-ayat.aktif{background:#eef6ef;border-color:rgba(34,140,80,.28);box-shadow:0 8px 20px -16px rgba(20,100,50,.7)}
  .qk-pk-ayat header{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:#9a7b4c;margin-bottom:6px}
  .qk-pk-ayat.aktif header{color:#15803d}
  .qk-pk-ayat header i{flex:1;height:1px;background:currentColor;opacity:.22}
  .qk-pk-kata{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 4px;direction:rtl}
  .qk-pk-kata span{display:flex;flex-direction:column;align-items:center;max-width:100%;padding:3px 6px 5px;border-radius:10px;text-align:center;transition:background .15s}
  .qk-pk-kata b{font-family:'Amiri Quran','Amiri',serif;font-weight:400;font-size:19px;line-height:1.85;padding-bottom:.18em;color:#2b1d0e}
  .qk-pk-kata small{direction:ltr;font-size:11.5px;line-height:1.35;font-weight:600;color:#6d5638;margin-top:6px;overflow-wrap:anywhere;text-align:center}
  .qk-pk-kata span.main{background:rgba(234,170,40,.38)}
  .qk-pk-kosong{padding:18px 8px;text-align:center;font-size:12.5px;font-weight:600;color:#9a8566}
  .qk-pk-buka{position:absolute;z-index:4;display:flex;align-items:center;gap:7px;padding:9px 13px;border:1px solid rgba(160,120,60,.25);border-radius:999px;background:#fffdf6;color:#7a5a2c;font-family:inherit;font-size:12px;font-weight:700;line-height:1;cursor:pointer;box-shadow:0 8px 20px -14px rgba(74,47,20,.6)}
  .qk-pk-buka:hover{background:#fbf3e2}.qk-pk-buka .qk-ik{width:15px;height:15px}
  .qk.uji .qk-pk,.qk.uji .qk-pk-buka{display:none}
  @keyframes qk-pk-masuk{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){.qk-pk{animation:none}.qk-pk-ayat{transition:none}}
  .qk-bagi{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(34,24,12,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:qk-bagi-masuk .22s ease both;font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
  .qk-bagi .kartu{width:min(440px,100%);max-height:calc(100dvh - 36px);display:flex;flex-direction:column;background:#fffdf7;border-radius:22px;box-shadow:0 30px 70px -30px rgba(0,0,0,.6);overflow:hidden}
  .qk-bagi .kepala{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 18px;border-bottom:1px solid #efe4cc}
  .qk-bagi .kepala b{flex:1;font-size:15.5px;color:#2b1d0e}
  .qk-bagi .kepala button{width:32px;height:32px;border:0;border-radius:50%;background:#f3ebdb;color:#6a5236;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .qk-bagi .kepala .qk-ik{width:15px;height:15px}
  .qk-bagi .pratinjau{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:14px;background:#f1eadb}
  .qk-bagi .pratinjau img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 12px 30px -16px rgba(60,40,10,.7)}
  .qk-bagi .muat{display:flex;flex-direction:column;align-items:center;gap:12px;padding:46px 10px;color:#7a5a2c;font-size:13.5px;font-weight:700}
  .qk-bagi .muat i{width:30px;height:30px;border-radius:50%;border:3px solid #e8dcc2;border-top-color:#8a6a3c;animation:qk-putar .8s linear infinite}
  .qk-bagi .aksi{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px 14px}
  .qk-bagi .aksi button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 12px;border-radius:14px;border:1px solid #e3d5b8;background:#fff;color:#4a3720;font:700 13.5px/1.2 inherit;font-family:inherit;cursor:pointer}
  .qk-bagi .aksi button .qk-ik{width:18px;height:18px;flex:none}
  .qk-bagi .aksi button.wa{grid-column:1/-1;border:0;background:#1fa855;color:#fff;font-size:15px;min-height:50px;box-shadow:0 12px 24px -14px rgba(20,120,60,.9)}
  .qk-bagi .aksi button.wa:hover{background:#18964b}
  .qk-bagi .aksi button:disabled{opacity:.55;cursor:default}
  .qk-bagi .catatan{padding:0 16px 14px;font-size:12px;line-height:1.5;color:#8a7458;text-align:center}
  @keyframes qk-bagi-masuk{from{opacity:0}to{opacity:1}}
  @keyframes qk-putar{to{transform:rotate(360deg)}}
  .qk-buka{position:relative;isolation:isolate;display:flex;flex-direction:row-reverse;justify-content:center;align-items:flex-start;gap:0}
  .qk-buka::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:2px;box-shadow:0 10px 22px rgba(60,40,10,.18);pointer-events:none}
  .qk-geserlapis{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}
  .qk-geserlapis>.qk-hal{position:absolute!important;left:0;top:0;box-shadow:0 10px 22px rgba(60,40,10,.18)}
  .qk-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:34px;height:34px;border-radius:50%;border:0;background:#3f3a35;color:#fff;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:.85}
  .qk-nav:hover{opacity:1}.qk-nav.kiri{left:6px}.qk-nav.kanan{right:6px}
  .qk-hal{position:relative;color:#2b2118;width:var(--qk-w);height:var(--qk-h);background:var(--qk-kertas);flex:none}
  .qk-hal.dua-kanan{border-radius:2px 8px 8px 2px}.qk-hal.dua-kiri{border-radius:8px 2px 2px 8px}
  .qk-hal.dua-kanan::after,.qk-hal.dua-kiri::after{content:'';position:absolute;top:0;bottom:0;width:12%;pointer-events:none;z-index:2}
  .qk-hal.dua-kanan::after{left:0;background:linear-gradient(90deg,rgba(96,62,22,.34) 0,rgba(120,82,34,.2) 7%,rgba(150,108,52,.09) 30%,rgba(180,140,80,.03) 60%,transparent 100%)}
  .qk-hal.dua-kiri::after{right:0;background:linear-gradient(270deg,rgba(96,62,22,.34) 0,rgba(120,82,34,.2) 7%,rgba(150,108,52,.09) 30%,rgba(180,140,80,.03) 60%,transparent 100%)}
  .qk-lapis3d{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}
  .qk-lapis3d>.qk-hal{position:absolute!important;margin:0!important}
  .qk-daun{position:absolute;background:var(--qk-kertas);will-change:transform;z-index:2}
  .qk-daun>.qk-hal{position:absolute!important;left:0!important;top:0!important;margin:0!important;transform:none!important}
  .qk-daun .gelap{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:20}
  .qk-jatuh{position:absolute;pointer-events:none;opacity:0;z-index:5}
  .qk-punggung{position:absolute;width:30px;margin-left:-15px;z-index:7;pointer-events:none;background:linear-gradient(90deg,transparent 0,rgba(90,58,20,.16) 30%,rgba(60,38,12,.42) 48%,rgba(255,240,210,.35) 52%,rgba(90,58,20,.16) 70%,transparent 100%);will-change:transform}
  .qk-bingkai{position:absolute;inset:var(--qk-tepi);background:url("${PITA}") repeat;background-size:var(--qk-pita) var(--qk-pita);border:2px solid var(--qk-coklat);border-radius:3px}
  .qk-dalam{position:absolute;inset:calc(var(--qk-tepi) + var(--qk-tebal));background:var(--qk-kertas);border:1.5px solid var(--qk-coklat);box-shadow:0 0 0 3px var(--qk-kertas),0 0 0 4.5px var(--qk-coklat)}
  .qk-kartu{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;text-align:center;height:calc(var(--qk-tebal) * 1.25);padding:.2em .8em 0;background:#f4ead2;border:1.5px solid var(--qk-coklat);border-radius:999px;color:#3b2512;font-family:'Amiri',serif;font-weight:700;font-size:calc(var(--qk-tebal) * .58);white-space:nowrap;line-height:1;overflow:hidden;direction:rtl}
  .qk-kartu.juz{top:calc(var(--qk-tepi) - var(--qk-tebal) * .12);right:12%;width:34%}.qk-kartu.sur{top:calc(var(--qk-tepi) - var(--qk-tebal) * .12);left:12%;width:34%}
  .qk-kartu.no{bottom:calc(var(--qk-tepi) - var(--qk-tebal) * .12);left:39%;width:22%;font-size:calc(var(--qk-tebal) * .7)}
  button.qk-kartu{cursor:pointer;font-family:'Amiri',serif;margin:0;-webkit-tap-highlight-color:transparent;transition:background .18s,box-shadow .18s,transform .18s;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 5px -2px rgba(90,59,28,.35)}
  button.qk-kartu:hover{background:#f9efd8;box-shadow:inset 0 1px 0 #fff,0 0 0 2px rgba(200,160,106,.35),0 3px 8px -3px rgba(90,59,28,.45)}
  button.qk-kartu:active,button.qk-kartu.buka{background:#fbe8c8;box-shadow:inset 0 2px 4px rgba(90,59,28,.2),0 0 0 2px rgba(224,113,26,.35)}
  .qk-kartu.sur{gap:.35em}.qk-kartu.sur .ay{font-family:'Amiri',serif;font-weight:700;font-size:.92em;color:#7a4a1c;direction:rtl;unicode-bidi:isolate}
  .qk-nav-hal{position:absolute;z-index:3;bottom:calc(var(--qk-tepi) - var(--qk-tebal) * .12);width:max(24px,calc(var(--qk-tebal) * 1.25));height:max(26px,calc(var(--qk-tebal) * 1.25));margin-bottom:min(0px,calc((var(--qk-tebal) * 1.25 - 26px) / 2));padding:0;border:1.5px solid var(--qk-coklat);border-radius:50%;background:#f4ead2;color:var(--qk-coklat);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 5px -2px rgba(90,59,28,.35);transition:background .18s,transform .15s}
  .qk .qk-hal button.qk-kartu,.qk .qk-hal button.qk-nav-hal{min-height:0!important;max-height:none;box-sizing:border-box;-webkit-appearance:none;appearance:none;-webkit-text-size-adjust:100%;text-size-adjust:100%;margin:0}
  .qk .qk-hal button.qk-nav-hal{aspect-ratio:1/1;height:max(24px,calc(var(--qk-tebal) * 1.25))!important;width:auto!important;margin-bottom:0;bottom:calc(var(--qk-tepi) + var(--qk-tebal) / 2 - max(24px,calc(var(--qk-tebal) * 1.25)) / 2)}
  .qk .qk-hal button.qk-kartu{height:calc(var(--qk-tebal) * 1.25)!important;padding:.15em .8em 0!important}
  .qk-nav-hal:hover{background:#f9efd8}.qk-nav-hal:active{transform:scale(.92)}
  .qk-nav-hal .qk-ik{width:62%;height:62%;stroke-width:2.6}
  .qk-nav-hal.kiri{left:calc(39% - max(24px,calc(var(--qk-tebal) * 1.25)) - 6px)}.qk-nav-hal.kanan{right:calc(39% - max(24px,calc(var(--qk-tebal) * 1.25)) - 6px)}
  .qk-hal.dua-kanan:not(.tunggal) .qk-nav-hal.kiri,.qk-hal.dua-kiri:not(.tunggal) .qk-nav-hal.kanan{display:none}
  .qk-lapis3d .qk-nav-hal,.qk-geserlapis .qk-nav-hal{pointer-events:none}
  .qk-isi{position:absolute;inset:calc(var(--qk-tepi) + var(--qk-tebal) + var(--qk-ruang));display:grid;grid-template-rows:repeat(15,1fr);direction:rtl}
  .qk-isi.awal{grid-template-rows:repeat(15,1fr);align-content:center}
  .qk-baris{position:relative;z-index:0;display:flex;align-items:center;justify-content:center;gap:.14em;white-space:nowrap;line-height:1;font-size:var(--qk-fs);min-height:0}
  .qk-baris.penuh{justify-content:space-between;gap:0}
  .qk-hal{contain:layout style}.qk-k{cursor:pointer;border-radius:.18em;padding:.08em .03em .16em;transition:background .15s}
  .qk-isi{z-index:1}
  .qk-blok{position:absolute;left:-1.5%;right:-1.5%;z-index:-1;background:var(--qk-blok);border-radius:4px;display:none}
  .qk-blok.bs{top:calc(100% * 7 / 15);bottom:-.6%}
  .qk-blok.b1{top:-.6%;height:calc(100% * 5 / 15 + .6%);border-radius:4px 4px 0 0}
  .qk-blok.b2{top:calc(100% * 5 / 15);height:calc(100% * 5 / 15)}
  .qk-blok.b3{top:calc(100% * 10 / 15);bottom:-.6%;border-radius:0 0 4px 4px}
  .qk.blok-setengah .qk-blok.bs,.qk.blok-tengah .qk-blok.b2,.qk.blok-tiga .qk-blok.b1,.qk.blok-tiga .qk-blok.b2,.qk.blok-tiga .qk-blok.b3{display:block}
  .qk.blok-tengah .qk-blok.b2{border-radius:4px}
  .qk.blok-tiga .qk-blok.b1{background:var(--qk-tiga1)}.qk.blok-tiga .qk-blok.b2{background:var(--qk-tiga2)}.qk.blok-tiga .qk-blok.b3{background:var(--qk-tiga3)}
  .qk.blok-ayat .qk-k.zb{background:var(--qk-blok);box-shadow:.14em 0 0 var(--qk-blok),-.14em 0 0 var(--qk-blok)}
  .qk.qk .qk-k.hafal{background:var(--qk-hafal);box-shadow:none}
  .qk-baris.hafal-penuh{background:var(--qk-hafal);border-radius:.22em}.qk.qk .qk-baris.hafal-penuh .qk-k.hafal{background:transparent}
  .qk.qk.warna .qk-k.w-aw{background:var(--qk-aw,rgba(244,114,182,.32));box-shadow:none}.qk.qk.warna .qk-k.w-ak{background:var(--qk-ak,rgba(250,204,21,.45));box-shadow:none}
  .qk.qk.qk .qk-k.sorot{background:var(--qk-sorot)}.qk.qk.qk .qk-k.main{background:var(--qk-main)}
  .qk-k.end{padding-left:.04em;padding-right:.04em}
  /* blok warna kata-kata berurutan disambung (celah antar kata ikut berwarna) */
  .qk-sambung{position:absolute;z-index:-1;border-radius:.18em;pointer-events:none}
  .qk-sambung.wr{display:none}.qk-sambung[hidden]{display:none!important}
  .qk.warna .qk-sambung.wr.aw{display:block;background:var(--qk-aw,rgba(244,114,182,.32))}.qk.warna .qk-sambung.wr.ak{display:block;background:var(--qk-ak,rgba(250,204,21,.45))}
  .qk-sambung.hf{background:var(--qk-hafal)}.qk-sambung.so{background:var(--qk-sorot)}.qk-sambung.mn{background:var(--qk-main)}
  .qk.kata-aktif .qk-sambung.mn{background:rgba(234,170,40,.13)}
  .qk.qk.qk.qk.warna .qk-k.sb-wr:not(.hafal):not(.sorot):not(.main):not(.main-kata){background:transparent;box-shadow:none}
  .qk.qk.qk.qk .qk-k.sb-hf.hafal:not(.sorot):not(.main):not(.main-kata){background:transparent;box-shadow:none}
  .qk.qk.qk.qk .qk-k.sb-so.sorot:not(.main-kata){background:transparent;box-shadow:none}
  .qk.qk.qk.qk .qk-k.sb-mn.main:not(.sorot):not(.main-kata){background:transparent;box-shadow:none}
  .qk-judul{display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:100%;container-type:size;align-items:center;justify-items:center;box-sizing:border-box;height:88%;margin:0 2%;padding:3px 0;border:1.5px solid var(--qk-coklat);border-radius:6px;background:#efe2c4 url("${PITA_TIPIS}") repeat center/var(--qk-pita) var(--qk-pita);position:relative;font-family:'Amiri Quran','Amiri',serif;font-size:calc(var(--qk-fs) * .82);color:#3b2512;direction:ltr}
  .qk-judul button{margin:0;padding:0;border:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:filter .15s,transform .15s}
  .qk-judul button:hover{filter:brightness(1.05) drop-shadow(0 1px 2px rgba(60,35,10,.25))}.qk-judul button:active{transform:scale(.97)}.qk-judul button.buka{filter:brightness(1.06) drop-shadow(0 0 3px rgba(200,160,106,.8))}
  .qk-judul button:focus-visible{outline:2px solid var(--qk-emas);outline-offset:1px}
  .qk-judul .nm{display:flex;align-items:center;justify-content:center;box-sizing:border-box;align-self:stretch;margin:-3px 0;padding:0 .8em;border:solid var(--qk-coklat);border-width:0 1.1px;border-radius:.6em;background:linear-gradient(#f6ecd4,#efe0bd);direction:rtl;white-space:nowrap}
  .qk-judul .bl{display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:76cqh;width:136cqh;padding-top:.08em;background:url("${LENCANA}") no-repeat center/100% 100%;font-family:'Amiri',serif;font-weight:400;font-size:.62em;line-height:1;color:#3b2512;direction:rtl}
  .qk-polos .qk-judul{background-image:none}.qk-polos .qk-judul .bl{background:#f6ecd4;border:1.5px solid var(--qk-coklat);border-radius:4px}
  .qk-bism{display:flex;align-items:center;justify-content:center;font-family:'Amiri Quran','Amiri',serif;font-size:calc(var(--qk-fs) * .86);color:#2b2118;direction:rtl}
  /* pita penanda terakhir dibaca: di pojok atas pita bingkai (ganjil kiri, genap kanan) agar tidak menutupi ayat */
  .qk-pita{position:absolute;top:-3px;z-index:4;width:calc(var(--qk-tebal) * .72);height:15%;overflow:hidden;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}
  /* digeser ke dalam sampai tepat sebelum bidang teks (sebagian di area putih) */
  .qk-pita.kiri{left:calc(var(--qk-tepi) + var(--qk-tebal) * .28 + var(--qk-ruang) - 1px)}.qk-pita.kanan{right:calc(var(--qk-tepi) + var(--qk-tebal) * .28 + var(--qk-ruang) - 1px)}
  .qk-pita i{position:absolute;inset:0;background:linear-gradient(90deg,#8c1616 0,#b42424 35%,#c63030 50%,#a51d1d 70%,#7c1212 100%);clip-path:polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)}
  .qk-pita i::after{content:'';position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(rgba(0,0,0,.35),transparent)}
  .qk-pita.turun i{animation:qk-pita-turun 1.15s cubic-bezier(.25,.75,.3,1.08) both}
  .qk-pita.naik i{animation:qk-pita-naik .55s cubic-bezier(.5,0,.75,.4) both}
  @keyframes qk-pita-turun{0%{transform:translateY(-102%)}100%{transform:translateY(0)}}
  @keyframes qk-pita-naik{0%{transform:translateY(0)}100%{transform:translateY(-102%)}}
  .qk-hizb{position:absolute;z-index:3;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.05em;width:calc(var(--qk-tebal) * 1.45);padding:.45em 0;background:#f6edd6;border:1.5px solid var(--qk-coklat);border-radius:46% / 18%;color:#3b2512;font-family:'Amiri',serif;font-weight:700;font-size:calc(var(--qk-tebal) * .3);line-height:1.15;text-align:center;box-shadow:0 0 0 2px #f6edd6,0 0 0 3px var(--qk-coklat);cursor:help}
  .qk-hizb.kanan{right:calc(var(--qk-tepi) + var(--qk-tebal) * .5 - var(--qk-tebal) * .725)}
  .qk-hizb.kiri{left:calc(var(--qk-tepi) + var(--qk-tebal) * .5 - var(--qk-tebal) * .725)}
  .qk-hal.tunggal{border-radius:3px}
  .qk-hal.tunggal.dua-kanan::after,.qk-hal.tunggal.dua-kiri::after{width:12%}
  .qk-lapis{position:absolute;inset:0;z-index:15;pointer-events:none;perspective:1800px;overflow:hidden}
  .qk-lembar{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform}
  .qk-lembar > .qk-hal{position:absolute!important;left:0;top:0}
  .qk-bayang{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,.08) 40%,rgba(0,0,0,.3));opacity:0;pointer-events:none;z-index:9}
  .qk-sisi{font-size:11px;font-weight:800;color:#8a6a3c;background:#fff;border:1px solid #dccdaf;border-radius:999px;padding:3px 9px;white-space:nowrap}
  .qk-muat{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#8a7458;font-size:13px;font-weight:700}
  .qk-muat i{width:26px;height:26px;border-radius:50%;border:3px solid #e3d5b8;border-top-color:#8a6a3c;animation:qk-putar .8s linear infinite;margin-right:8px}
  @keyframes qk-putar{to{transform:rotate(360deg)}}
  .qk-pemutar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#f7f2e6;border-top:1px solid #e3d8c0;flex-wrap:wrap}
  .qk-pemutar .ket{flex:1;min-width:120px;font-size:12px;font-weight:700;color:#6a5236;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .qk-pemutar select{height:32px;border:1px solid #dccdaf;border-radius:9px;background:#fff;font-weight:700;font-size:12px;color:#3b2a18;max-width:200px}
  .qk-bulat{width:36px;height:36px;border-radius:50%;border:0;background:var(--qk-coklat);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:14px;flex:none}
  .qk-bulat.abu{background:#d9ccb2;color:#4a3720}
  .qk-bulat.qk-henti{width:28px;height:28px;background:#efe4cc;color:#6a4a26;box-shadow:inset 0 0 0 1px #dcc9a3}
  .qk-bulat.qk-henti .qk-ik{width:11px;height:11px}.qk-bulat.qk-henti[hidden]{display:none}
  .qk-bulat.qk-henti:hover{background:#e6d6b4}
  .qk-bulat.menunggu{box-shadow:0 0 0 4px rgba(200,160,106,.28);animation:qk-detak 1.6s ease-in-out infinite}
  @keyframes qk-detak{50%{box-shadow:0 0 0 7px rgba(200,160,106,.12)}}
  .qk-ajak{position:absolute;left:50%;bottom:72px;transform:translateX(-50%);z-index:41;display:flex;align-items:center;gap:12px;width:min(440px,calc(100% - 24px));padding:12px 12px 12px 14px;border-radius:18px;background:rgba(255,252,244,.97);border:1px solid rgba(160,120,60,.25);box-shadow:0 24px 50px -22px rgba(60,40,10,.55),0 2px 6px rgba(60,40,10,.08);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);animation:qk-ajak-masuk .42s cubic-bezier(.2,.9,.25,1.15)}
  .qk-ajak.keluar{animation:qk-ajak-keluar .26s ease forwards}
  .qk-ajak .ikon{width:42px;height:42px;flex:none;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f6e7c4,#ecd3a0);color:#6a4520}
  .qk-ajak .ikon .qk-ik{width:22px;height:22px;animation:qk-ketuk 1.5s ease-in-out 3}
  .qk-ajak .teks{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
  .qk-ajak .teks b{font-size:14px;color:#3b2512}.qk-ajak .teks span{font-size:12.5px;line-height:1.45;color:#7a6142;font-weight:600}
  .qk-ajak button{flex:none;height:34px;padding:0 14px;border-radius:11px;border:1px solid #e0cfab;background:#fff;color:#6a4a26;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}
  .qk-ajak button:hover{background:#fbf3e2}
  @keyframes qk-ajak-masuk{from{opacity:0;transform:translate(-50%,14px) scale(.97)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes qk-ajak-keluar{to{opacity:0;transform:translate(-50%,10px) scale(.98)}}
  @keyframes qk-ketuk{0%,100%{transform:translateY(0)}45%{transform:translateY(2px) scale(.94)}}
  .qk.pilih-mulai .qk-buka .qk-k{cursor:pointer}
  .qk.pilih-mulai .qk-buka .qk-k:hover{background:rgba(234,170,40,.22);border-radius:6px}
  .qk.penuh .qk-ajak{bottom:84px}
  .qk-pemutar .ket.ada{min-width:160px;gap:10px;padding:0 4px}
  .qk-eq{display:inline-flex;align-items:center;gap:2px;height:22px;flex:none}
  .qk-eq i{display:block;width:2.5px;height:100%;border-radius:2px;background:var(--c);transform:scaleY(.18);transform-origin:center;transition:transform .12s linear;opacity:.92}
  .qk-eq.nyata i{transition:none}
  .qk-jalan{flex:1;min-width:0;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent)}
  .qk-jalan .trek{display:inline-flex;gap:48px;padding-left:8px;will-change:transform}
  .qk-jalan .trek span{flex:none;font-size:12.5px;font-weight:700;letter-spacing:.01em;color:#5a4128}
  .qk-jalan .trek.gerak{animation:qk-jalan var(--dur,14s) linear infinite}
  .qk-jalan:hover .trek.gerak{animation-play-state:paused}
  .qk:not(.memutar) .qk-jalan .trek.gerak{animation-play-state:paused}
  @keyframes qk-jalan{from{transform:translateX(0)}to{transform:translateX(calc(-50% - 24px))}}
  .qk.penuh .qk-jalan .trek span{color:#efe0c2}
  .qk.penuh .qk-eq i{filter:brightness(1.45)}
  @media (prefers-reduced-motion:reduce){.qk-jalan .trek.gerak{animation:none}.qk-ajak,.qk-ajak .ikon .qk-ik,.qk-bulat.menunggu{animation:none}}
  .qk-hizb{cursor:pointer;transition:transform .18s,box-shadow .18s}
  .qk-hizb:hover{box-shadow:0 0 0 3px rgba(200,160,106,.35)}
  .qk-sajdah{padding:.9em 0;font-size:calc(var(--qk-tebal) * .32)}
  .qk-roda.sajdah .it .no{font-family:'Amiri',serif;font-size:20px;color:#a6895f}
  .qk-roda.sajdah .it.tengah .no{color:#e0711a}
  .qk-rentang{position:absolute;left:50%;bottom:12px;z-index:8;transform:translateX(-50%);display:flex;align-items:center;gap:4px;max-width:calc(100% - 20px);padding:5px 5px 5px 12px;background:rgba(255,253,248,.98);border:1px solid rgba(90,59,28,.14);border-radius:999px;box-shadow:0 14px 34px -12px rgba(40,25,5,.45),0 2px 6px rgba(40,25,5,.08);font-size:12.5px;color:#3b2a18;font-weight:700;animation:qk-pil-masuk .42s cubic-bezier(.2,.9,.25,1.15)}
  .qk-rentang .isi{flex:1;min-width:0;cursor:pointer;padding:4px 4px 4px 0;overflow:hidden}
  .qk-rentang .isi>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .qk-rentang .isi small{color:#8a7458;font-weight:700;margin-left:4px}
  .qk-rentang .qk-tb{height:32px;border-radius:999px;border-color:transparent;background:transparent;padding:0 10px}
  .qk-rentang .qk-tb:hover{background:#f3ebdb}
  .qk-rentang .qk-tb.utama{background:var(--qk-coklat);color:#fff}
  .qk-rentang .qk-tb.ikon{width:32px;padding:0;justify-content:center;color:#8a7458}
  .qk-rentang.tunggu{background:rgba(45,36,24,.92);color:#fbf3e2;border-color:rgba(255,255,255,.08)}
  .qk-rentang.tunggu .isi .qk-ik{color:#f9a8d4;animation:qk-denyut 1.6s ease-in-out 4}
  .qk-rentang.tunggu .isi small{color:#d9c3a0}
  .qk-rentang.tunggu .qk-tb{color:#fbf3e2}.qk-rentang.tunggu .qk-tb:hover{background:rgba(255,255,255,.1)}
  .qk-rentang.keluar{animation:qk-pil-keluar .2s ease forwards}
  .qk-rentang.lekat{bottom:auto;max-width:min(330px,calc(100% - 16px));transition:top .38s cubic-bezier(.2,.9,.25,1),left .38s cubic-bezier(.2,.9,.25,1)}
  .qk-rentang.lekat::after{content:'';position:absolute;left:var(--qk-panah,50%);bottom:-5px;width:11px;height:11px;margin-left:-5.5px;background:#2d2418;transform:rotate(45deg);border-radius:0 0 3px 0;pointer-events:none}
  .qk-rentang.lekat.bawah::after{bottom:auto;top:-5px;border-radius:3px 0 0 0}
  .qk-rentang.lekat.tunggu{background:#2d2418}
  .qk-rentang{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
  .qk-rentang .pegang{display:flex;align-items:center;margin:0 -4px 0 -6px;opacity:.5}.qk-rentang .pegang .qk-ik{width:14px;height:14px}
  .qk-rentang.manual::after{display:none}
  .qk-rentang.diseret{cursor:grabbing;transition:none!important;box-shadow:0 22px 44px -12px rgba(40,25,5,.6),0 4px 10px rgba(40,25,5,.15);transform:translateX(-50%) scale(1.03)}
  .qk.qk.qk.kata-aktif .qk-k.main{background:rgba(234,170,40,.13)}
  .qk.qk.qk .qk-k.main-kata{background:rgba(234,170,40,.55);box-shadow:0 0 0 .06em rgba(200,130,20,.35);transition:background .12s}
  .qk-laju{height:32px;min-width:46px;flex:none;padding:0 9px;border:1px solid #dccdaf;border-radius:999px;background:#fff;color:#5a3b1c;font:800 12px/1 inherit;font-variant-numeric:tabular-nums;cursor:pointer;transition:background .15s}
  .qk-laju:hover{background:#fbf6ea}.qk-laju.ubah{background:#5a3b1c;color:#fff;border-color:#5a3b1c}
  .qk-menu.laju{width:auto;min-width:150px}
  .qk-menu.laju .pilih{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:2px}
  .qk-menu.laju .pilih button{justify-content:center;padding:8px 4px;font-variant-numeric:tabular-nums;border:1px solid #efe5cf}
  .qk-menu.laju .pilih button.on{background:#5a3b1c;color:#fff;border-color:#5a3b1c}
  .qk.penuh .qk-laju{background:rgba(255,255,255,.07);border-color:rgba(200,160,106,.26);color:#f3e6cc}.qk.penuh .qk-laju.ubah{background:#c8a06a;color:#1c140c}
  @keyframes qk-pil-masuk{from{opacity:0;transform:translate(-50%,18px) scale(.94)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes qk-pil-keluar{to{opacity:0;transform:translate(-50%,12px) scale(.96)}}
  @keyframes qk-denyut{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.18);opacity:.7}}
  /* lembar (pop up bawah) setelah rentang hafalan ditandai */
  .qk-latar{position:absolute;inset:0;z-index:34;background:rgba(28,20,10,.32);animation:qk-pudar-masuk .3s ease}
  .qk-latar.keluar{animation:qk-pudar-keluar .24s ease forwards}
  .qk-lembaran{position:absolute;z-index:35;color:#2b2118;left:50%;bottom:16px;width:min(440px,calc(100% - 24px));transform:translateX(-50%);background:#fffdf8;border:1px solid rgba(90,59,28,.1);border-radius:22px;box-shadow:0 30px 70px -20px rgba(30,18,4,.55),0 4px 14px rgba(30,18,4,.08);padding:10px 18px 18px;animation:qk-lembar-masuk .46s cubic-bezier(.2,.9,.25,1)}
  .qk-lembaran.keluar{animation:qk-lembar-keluar .26s cubic-bezier(.4,0,.8,.4) forwards}
  .qk-lembaran .pegangan{width:40px;height:4px;border-radius:9px;background:#e4d8c0;margin:0 auto 12px}
  .qk-lembaran .kepala{display:flex;align-items:flex-start;gap:12px}
  .qk-lembaran .lencana{width:42px;height:42px;flex:none;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#e6f4ea,#d2ecd9);color:#15803d}
  .qk-lembaran .lencana .qk-ik{width:22px;height:22px}
  .qk-lembaran .judul{flex:1;min-width:0}
  .qk-lembaran .judul small{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#15803d;margin-bottom:2px}
  .qk-lembaran .judul b{display:block;font-size:17px;line-height:1.3;color:#2b1d0e}
  .qk-lembaran .judul span{display:block;margin-top:3px;font-size:12.5px;font-weight:700;color:#8a7458}
  .qk-lembaran .tutup{width:32px;height:32px;flex:none;border:0;border-radius:50%;background:#f3ebdb;color:#6a5236;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
  .qk-lembaran .tutup:hover{background:#eadfc8}.qk-lembaran .tutup .qk-ik{width:15px;height:15px}
  .qk-lembaran .ar{margin:14px 0 4px;padding:10px 12px;border-radius:14px;background:#faf5ea;border:1px solid #efe5cf;font-family:'Amiri Quran','Amiri',serif;font-size:19px;line-height:1.9;direction:rtl;text-align:right;color:#2b2118;max-height:96px;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
  .qk-lembaran .ar:empty{display:none}
  .qk-lembaran .setor{margin-top:14px;width:100%;display:flex;align-items:center;gap:12px;padding:13px 16px;border:0;border-radius:16px;background:linear-gradient(135deg,#6b4423,#4a2f14);color:#fff;cursor:pointer;text-align:left;box-shadow:0 12px 24px -12px rgba(74,47,20,.8);transition:transform .18s cubic-bezier(.2,.9,.25,1.2),box-shadow .18s}
  .qk-lembaran .setor:hover{transform:translateY(-1px);box-shadow:0 16px 28px -12px rgba(74,47,20,.9)}.qk-lembaran .setor:active{transform:scale(.985)}
  .qk-lembaran .setor .bul{width:38px;height:38px;flex:none;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}
  .qk-lembaran .setor .bul .qk-ik{width:19px;height:19px}
  .qk-lembaran .setor b{display:block;font-size:14.5px}.qk-lembaran .setor small{display:block;font-size:11.5px;font-weight:600;opacity:.78;margin-top:1px}
  .qk-lembaran .setor>.qk-ik{margin-left:auto;width:18px;height:18px;opacity:.8}
  .qk.uj-lembar .qk-at,.qk.uj-lembar .qk-at-menu{visibility:hidden}
  .qk-lembaran .uj-atur{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding:8px;border-radius:16px;background:#faf5ea;border:1px solid #efe5cf}
  .qk-lembaran .uj-atur button{width:42px;height:42px;flex:none;border:1px solid #e3d5b8;border-radius:12px;background:#fff;color:#6b4423;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .qk-lembaran .uj-atur button:disabled{opacity:.35;cursor:default}.qk-lembaran .uj-atur .qk-ik{width:18px;height:18px}
  .qk-lembaran .uj-atur output{flex:1;text-align:center;font-size:16px;font-weight:800;color:#2b1d0e;font-variant-numeric:tabular-nums}
  .qk-lembaran .uj-cepat{display:flex;gap:6px;margin-top:8px}
  .qk-lembaran .uj-cepat button{flex:1;padding:8px 2px;border:1px solid #ece2cc;border-radius:999px;background:#fff;color:#4a3720;font:inherit;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer}
  .qk-lembaran .uj-cepat button.on{background:#6b4423;border-color:#6b4423;color:#fff}
  .qk-lembaran .uj-info{display:flex;gap:14px;align-items:center;margin-top:12px;padding:12px 14px;border-radius:14px;background:#fff4cc;border:1px solid #edd27a;color:#5c4308;font-size:13px;line-height:1.55}
  .qk-lembaran .uj-info .qk-ik{width:42px;height:42px;flex:none;color:#b45309}.qk-lembaran .uj-info b{display:block;font-size:13.5px}
  .qk-lembaran .uj-hasil{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
  .qk-lembaran .uj-hasil div{padding:12px 6px;border-radius:14px;background:#faf5ea;border:1px solid #efe5cf;text-align:center;font-size:11.5px;font-weight:700;color:#8a7458}
  .qk-lembaran .uj-hasil b{display:block;font-size:21px;color:#2b1d0e;font-variant-numeric:tabular-nums}.qk-lembaran .uj-hasil .merah b{color:#b91c1c}
  .qk-lembaran .opsi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
  .qk-lembaran .opsi button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:11px 6px;border:1px solid #ece2cc;border-radius:14px;background:#fff;color:#4a3720;font-weight:700;font-size:12px;cursor:pointer;transition:background .15s,border-color .15s,transform .15s}
  .qk-lembaran .opsi button:hover{background:#fbf6ea;border-color:#dccdaf}.qk-lembaran .opsi button:active{transform:scale(.97)}
  .qk-lembaran .opsi .qk-ik{width:19px;height:19px;color:#8a6a3c}
  @keyframes qk-lembar-masuk{from{opacity:0;transform:translate(-50%,40px) scale(.97)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes qk-lembar-keluar{to{opacity:0;transform:translate(-50%,30px) scale(.98)}}
  @keyframes qk-pudar-masuk{from{opacity:0}}
  @keyframes qk-pudar-keluar{to{opacity:0}}
  /* layar penuh */
  .qk-penuh-tb{position:relative;width:36px;height:36px;flex:none;border-radius:50%;border:1px solid #dccdaf;background:#fff;color:#5a3b1c;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,transform .15s}
  .qk-penuh-tb:hover{background:#fbf6ea}.qk-penuh-tb:active{transform:scale(.94)}.qk-penuh-tb .qk-ik{width:17px;height:17px}
  .qk.penuh{--qk-tinggi:100%;border-radius:0;background:radial-gradient(120% 85% at 50% 45%,#3b2c1c 0%,#22180e 62%,#140d07 100%);color:#f3e6cc;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);animation:qk-pudar-masuk .35s ease}
  .qk.penuh.semu{position:fixed!important;inset:0!important;z-index:2147483000;width:auto!important;height:auto!important;margin:0!important;overscroll-behavior:none}
  .qk-penuh-x{display:none}
  .qk.penuh>.qk-penuh-x{position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:calc(env(safe-area-inset-left) + 10px);z-index:45;width:46px;height:46px;padding:0;display:grid;place-items:center;border-radius:15px;border:1px solid rgba(200,160,106,.3);background:rgba(24,17,10,.72);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#f3e6cc;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 8px 20px -10px rgba(0,0,0,.7);transition:background .15s,transform .15s}
  .qk.penuh>.qk-penuh-x .qk-ik{width:22px;height:22px}
  .qk.penuh>.qk-penuh-x:hover{background:rgba(60,45,28,.9)}.qk.penuh>.qk-penuh-x:active{transform:scale(.94)}
  .qk.penuh>.qk-penuh-x{transition:background .15s,transform .25s ease,opacity .25s ease}
  .qk.penuh.x-sembunyi>.qk-penuh-x{opacity:0;transform:translateY(-10px) scale(.9);pointer-events:none}
  @media (prefers-reduced-motion:reduce){.qk.penuh>.qk-penuh-x{transition:none}}
  .qk.penuh .qk-atas,.qk.penuh .qk-pemutar{background:rgba(24,17,10,.92);border-color:rgba(200,160,106,.16)}
  .qk.penuh .qk-atas label{color:#cdb48a}
  .qk.penuh .qk-atas select,.qk.penuh .qk-atas input,.qk.penuh .qk-atas .qk-tb,.qk.penuh .qk-pemutar select,.qk.penuh .qk-penuh-tb{background:rgba(255,255,255,.07);border-color:rgba(200,160,106,.26);color:#f3e6cc}
  .qk.penuh select option{background:#fff;color:#2b2118}
  .qk.penuh .qk-atas .qk-tb:hover,.qk.penuh .qk-penuh-tb:hover{background:rgba(255,255,255,.13)}
  .qk.penuh .qk-atas .qk-tb.utama{background:#c8a06a;border-color:#c8a06a;color:#1c140c}
  .qk.penuh .qk-sisi{background:rgba(255,255,255,.07);border-color:rgba(200,160,106,.26);color:#e2c99c}
  .qk.penuh .qk-pemutar .ket{color:#e2d2b4}.qk.penuh .qk-pemutar .ket .qk-ik{color:#c8a06a}
  .qk.penuh .qk-bulat{background:#c8a06a;color:#1c140c}
  .qk.penuh .qk-nav{background:rgba(60,45,28,.85);color:#f3e6cc;transition:opacity .3s ease}
  /* layar penuh: bilah tombol melayang di bawah & sembunyi otomatis; mushaf memakai seluruh layar */
  .qk.penuh .qk-panggung{padding:4px}
  .qk.penuh .qk-pemutar{position:absolute;left:0;right:0;bottom:0;z-index:25;padding-bottom:max(8px,env(safe-area-inset-bottom));box-shadow:0 -14px 30px -12px rgba(0,0,0,.6);transition:transform .38s cubic-bezier(.2,.8,.25,1),opacity .3s ease}
  .qk.penuh.bilah-sembunyi .qk-pemutar{transform:translateY(105%);opacity:0;pointer-events:none}
  .qk.penuh.bilah-sembunyi .qk-nav{opacity:0;pointer-events:none}
  .qk.penuh .qk-buka::before,.qk.penuh .qk-geserlapis>.qk-hal{box-shadow:0 22px 44px rgba(0,0,0,.6)}
  .qk.penuh .qk-muat{color:#d9c3a0}
  .qk:fullscreen{width:100%;height:100%}
  .qk::backdrop{background:#140d07}
  .qk-tunggu{position:absolute;z-index:46;left:0;right:0;margin:0 auto;bottom:84px;width:max-content;max-width:calc(100% - 24px);display:flex;align-items:center;gap:10px;padding:10px 16px 10px 12px;border-radius:999px;background:rgba(43,29,14,.94);color:#fdf6e6;font-size:13px;font-weight:700;box-shadow:0 14px 30px -12px rgba(20,10,0,.6);pointer-events:none;animation:qk-muncul .18s ease}
  .qk-tunggu.keluar{animation:qk-hilang .16s ease forwards}
  .qk-tunggu i,.qk-putaran{width:18px;height:18px;flex:none;border-radius:50%;border:2.5px solid rgba(233,201,143,.32);border-top-color:#e9c98f;animation:qk-putar .8s linear infinite}
  .tf-memuat{display:flex;align-items:center;gap:9px;margin:0 0 12px;direction:ltr;text-align:left;font:700 13px/1.4 Inter,system-ui,sans-serif;color:#8a7458}.tf-memuat .qk-putaran{border-color:#eadfc8;border-top-color:#8a6a3c}
  .qk-memuat{display:flex;flex-direction:column;align-items:center;gap:12px;padding:26px 12px;text-align:center;color:#8a7458;font-size:13.5px;font-weight:700}
  .qk-memuat i{width:34px;height:34px;border-radius:50%;border:3px solid #eadfc8;border-top-color:#8a6a3c;animation:qk-putar .8s linear infinite}
  .qk-memuat button,.qk-gagal button{margin-top:10px;border:0;border-radius:999px;padding:9px 18px;background:#6b4423;color:#fff;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
  .qk-gagal{color:#b91c1c;font-weight:700;text-align:center;padding:14px 8px}
  .qk-menu{position:absolute;z-index:20;color:#3b2a18;width:min(270px,86vw);background:#fffdf8;border:1px solid #e0d3b8;border-radius:14px;box-shadow:0 20px 44px -14px rgba(40,25,5,.45);padding:6px;animation:qk-muncul .16s ease}
  .qk-menu h5{margin:4px 8px 6px;font-size:12px;color:#8a7458;font-weight:800}
  .qk-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;background:none;border-radius:9px;text-align:left;font-size:13px;font-weight:700;color:#3b2a18;cursor:pointer}
  .qk-menu button:hover{background:#f6efe0}.qk-menu button.utama{background:#e6f4ea;color:#14532d}
  .qk-menu button span{width:20px;display:flex;align-items:center;justify-content:center;color:#8a6a3c}.qk-menu button.utama span{color:#15803d}
  .qk-ik{width:1.2em;height:1.2em;flex:none;display:block}
  .qk-menu .qk-ik{width:17px;height:17px}
  .qk-tb .qk-ik{width:15px;height:15px}
  .qk-nav .qk-ik{width:20px;height:20px;stroke-width:2.4}
  .qk-bulat .qk-ik{width:15px;height:15px}
  .qk-kotak h4>span{display:inline-flex;align-items:center;gap:9px}.qk-kotak h4>span .qk-ik{width:19px;height:19px;color:#8a6a3c}
  .qk-kotak .tutup{display:flex;align-items:center;justify-content:center}.qk-kotak .tutup .qk-ik{width:15px;height:15px}
  .qk-sisi{display:inline-flex;align-items:center;gap:3px}.qk-sisi .qk-ik{width:12px;height:12px;stroke-width:2.6}
  .qk-rentang .isi{display:inline-flex;align-items:center;gap:6px}.qk-rentang .isi .qk-ik{width:16px;height:16px;color:#15803d}
  .qk-pemutar .ket{display:flex;align-items:center;gap:6px}.qk-pemutar .ket .qk-ik{width:15px;height:15px;color:#8a6a3c}.qk-pemutar .ket span{overflow:hidden;text-overflow:ellipsis}
  .qk-wb button .ub{display:flex}.qk-wb button .ub .qk-ik{width:14px;height:14px}
  .qk-bawaan{display:inline-flex;align-items:center;gap:6px}.qk-bawaan .qk-ik{width:13px;height:13px}
  .qk-toast .qk-ik{width:16px;height:16px;color:#facc15}
  @keyframes qk-muncul{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:none}}
  @keyframes qk-hilang{to{opacity:0;transform:translateY(4px) scale(.98)}}
  @keyframes qk-naik{from{opacity:0;transform:translateY(28px) scale(.98)}to{opacity:1;transform:none}}
  @keyframes qk-turun{to{opacity:0;transform:translateY(22px) scale(.98)}}
  .qk-menu{transform-origin:top center;animation:qk-muncul .2s cubic-bezier(.2,.9,.25,1)}
  .qk-menu.keluar{animation:qk-hilang .14s ease forwards;pointer-events:none}
  .qk-tirai.keluar{animation:qk-pudar-keluar .22s ease forwards;pointer-events:none}
  .qk-tirai.keluar .qk-kotak{animation:qk-turun .22s ease forwards}
  .qk-toast.keluar{animation:qk-pudar-keluar .25s ease forwards}
  .qk-tirai{position:absolute;inset:0;z-index:30;background:rgba(30,22,10,.42);display:flex;align-items:center;justify-content:center;padding:14px;animation:qk-pudar-masuk .22s ease}
  .qk-kotak{width:min(460px,100%);max-height:100%;overflow:auto;background:#fffdf8;color:#2b2118;border-radius:18px;box-shadow:0 24px 60px -18px rgba(0,0,0,.5);padding:16px 18px;animation:qk-naik .36s cubic-bezier(.2,.9,.25,1)}
  .qk-kotak h4{margin:0 0 10px;font-size:15px;font-weight:800;color:#3b2512;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .qk-kotak .tutup{border:0;background:#f1e9d8;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:14px;color:#5a3b1c}
  .qk-ar{font-family:'Amiri Quran','Amiri',serif;font-size:24px;line-height:2.1;text-align:right;direction:rtl;color:#2b2118;margin-bottom:10px}
  .qk-tj{font-size:14px;line-height:1.75;color:#3b3226}
  .qk-tj sup{display:none}
  .qk-kotak h4 .jdl{display:flex;flex-direction:column;gap:1px;min-width:0}.qk-kotak h4 .jdl small{font-size:12px;font-weight:600;color:#9a8566}
  .qk-kaki-tj{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;flex-wrap:wrap}
  .qk-kaki-tj .sumber{font-size:11px;color:#9a8566}
  .qk-salin{display:inline-flex;align-items:center;gap:7px;border:1px solid #e3d5b8;background:#fff;color:#5a3b1c;border-radius:999px;padding:7px 14px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;transition:background .15s,border-color .15s,color .15s,transform .1s}
  .qk-salin:hover{background:#f7efdf;border-color:#d4bf96}.qk-salin:active{transform:scale(.97)}
  .qk-salin .qk-ik{width:15px;height:15px}
  .qk-salin.ok{background:#ecfdf3;border-color:#86efac;color:#15803d}
  .qk-set{border:1px solid #e3d5b8;border-radius:12px;padding:10px 12px 12px;margin:0 0 10px}
  .qk-set legend{padding:0 6px;font-size:12.5px;font-weight:800;color:#5a3b1c}
  .qk-set .brs{display:grid;grid-template-columns:62px 1fr 92px;gap:6px;align-items:center;margin-top:6px}
  .qk-set .brs b{font-size:12px;color:#7a6446;background:#f4ecd9;border-radius:8px;padding:6px 0;text-align:center}
  .qk-set select{width:100%;height:34px;border:1px solid #dccdaf;border-radius:9px;background:#fff;font-weight:700;font-size:12.5px;color:#3b2a18;padding:0 6px}
  .qk-pilih{display:flex;gap:6px;flex-wrap:wrap}.qk-pilih.kolom{flex-direction:column}
  .qk-pilih button{flex:1;min-width:90px;display:flex;align-items:center;justify-content:center;gap:7px;padding:9px 10px;border:1px solid #dccdaf;border-radius:10px;background:#fbf7ee;color:#3b2a18;font-weight:700;font-size:12.5px;cursor:pointer}
  .qk-pilih button.on{border-color:#5a3b1c;box-shadow:0 0 0 2px #5a3b1c inset;background:#fff}
  .qk-pilih button i{width:16px;height:16px;border-radius:5px;border:1px solid rgba(0,0,0,.12)}
  .qk-tiga{display:flex;flex-direction:column;gap:4px}.qk-tiga span{padding:7px 10px;border-radius:8px;font-size:12px;font-weight:700;color:#3b2a18;border:1px solid rgba(0,0,0,.05)}
  .qk-ket{font-size:11.5px;color:#8a7458;margin-top:7px;line-height:1.6}.qk-ket b{padding:0 4px;border-radius:4px;color:#3b2a18}
  .qk-wb{display:flex;flex-direction:column;gap:6px}
  .qk-wa{display:flex;align-items:center;gap:8px;margin-top:6px}.qk-wa:first-of-type{margin-top:0}
  .qk-wa .qk-wb{flex:1;min-width:0}
  .qk-wa.mati .qk-wb button{opacity:.5}
  .qk-wa .nm small{display:block;font-size:10.5px;font-weight:600;color:#8a7458;margin-top:1px}
  .qk-saklar{position:relative;flex:none;width:44px;height:26px;border-radius:999px;border:0;background:#d9ccb2;cursor:pointer;transition:background .2s;padding:0}
  .qk-saklar i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .22s cubic-bezier(.3,1.4,.5,1)}
  .qk-saklar.on{background:#5a3b1c}.qk-saklar.on i{transform:translateX(18px)}
  .qk-wa-asal{flex:none;width:34px;height:34px;border-radius:10px;border:1px solid #dccdaf;background:#fbf7ee;color:#8a5a1c;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .qk-wa-asal:hover{background:#fff}.qk-wa-asal .qk-ik{width:15px;height:15px}
  .qk-wa-asal[hidden]{display:none}
  .qk-wb button{display:flex;align-items:center;gap:10px;width:100%;padding:7px 10px;border:1px solid #dccdaf;border-radius:10px;background:#fbf7ee;color:#3b2a18;font-weight:700;font-size:12.5px;cursor:pointer;text-align:left}
  .qk-wb button:hover{background:#fff;border-color:#c9b48c}.qk-wb button.buka{border-color:#5a3b1c;box-shadow:0 0 0 2px #5a3b1c inset;background:#fff}
  .qk-wb button .cth{width:46px;height:24px;flex:none;border-radius:6px;background:#fffdf6;position:relative;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
  .qk-wb button .cth b{position:absolute;inset:0}
  .qk-wb button .nm{flex:1}.qk-wb button code{font:700 11.5px ui-monospace,SFMono-Regular,Menlo,monospace;color:#7a6446}
  .qk-wb button .ub{font-size:13px;color:#8a7458}
  .qk-geser{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12px;font-weight:700;color:#5a3b1c}
  .qk-geser input{flex:1;accent-color:#5a3b1c}.qk-geser output{min-width:40px;text-align:right;font-variant-numeric:tabular-nums}
  .qk-bawaan{margin-top:8px;border:0;background:none;color:#8a5a1c;font-weight:800;font-size:12px;cursor:pointer;padding:4px 0;text-decoration:underline}
  #qk-cpop{position:fixed;z-index:10070;width:272px;max-width:calc(100vw - 16px);box-sizing:border-box;background:#fff;border:1px solid #E5E7E9;border-radius:16px;box-shadow:0 12px 36px rgba(15,23,42,.22);padding:12px 14px 14px;font-family:inherit;color:#31353B;user-select:none;-webkit-user-select:none;animation:qk-muncul .14s ease}
  #qk-cpop .cp-tab{display:flex;justify-content:center;margin:0 0 10px}
  #qk-cpop .cp-tab span{font-size:13px;font-weight:700;padding:2px 4px 8px;border-bottom:3px solid #5a3b1c}
  #qk-cpop .cp-sv{position:relative;height:148px;border-radius:12px;cursor:crosshair;touch-action:none;background-image:linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,rgba(255,255,255,0))}
  #qk-cpop .cp-hue{position:relative;height:14px;margin-top:12px;border-radius:999px;cursor:pointer;touch-action:none;background:linear-gradient(to right,#f00 0%,#ff0 16.66%,#0f0 33.33%,#0ff 50%,#00f 66.66%,#f0f 83.33%,#f00 100%)}
  #qk-cpop .cp-dot{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 2px 6px rgba(0,0,0,.35);pointer-events:none;box-sizing:border-box}
  #qk-cpop .cp-hue .cp-dot{top:50%}
  #qk-cpop .cp-row{display:flex;gap:8px;margin-top:12px}
  #qk-cpop .cp-hexbox{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:40px;border:1px solid #E5E7E9;border-radius:10px;padding:0 10px;box-sizing:border-box}
  #qk-cpop .cp-hexbox:focus-within{border-color:#5a3b1c;box-shadow:0 0 0 3px rgba(90,59,28,.15)}
  #qk-cpop .cp-chip{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
  #qk-cpop .cp-hex{flex:1;min-width:0;border:0;outline:0;background:transparent;font:600 13px ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;color:#31353B}
  #qk-cpop .cp-pip{width:40px;height:40px;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid #E5E7E9;border-radius:10px;background:#fff;cursor:pointer;color:#31353B}
  #qk-cpop .cp-pip:hover{background:#F3F4F5}
  #qk-cpop .cp-hasil{display:flex;align-items:center;gap:8px;margin-top:12px;padding:8px 10px;border-radius:10px;background:#fffdf6;border:1px solid #efe5cf;font-size:11px;font-weight:700;color:#6D7588}
  #qk-cpop .cp-hasil i{flex:1;height:22px;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
  #qk-cpop .cp-sec{margin-top:12px}
  #qk-cpop .cp-lbl{font-size:11px;font-weight:600;color:#6D7588;margin-bottom:6px}
  #qk-cpop .cp-sw{display:flex;flex-wrap:wrap;gap:6px}
  #qk-cpop .cp-s{flex:none;box-sizing:border-box;width:26px;height:26px;padding:0;margin:0;border:0;border-radius:50%;-webkit-appearance:none;appearance:none;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
  #qk-cpop .cp-s:hover{transform:scale(1.08)}
  #qk-cpop .cp-s.on{box-shadow:0 0 0 2px #fff,0 0 0 4px #5a3b1c}
  #qk-cpop .cp-note{margin-top:10px;font-size:10.5px;color:#6D7588;line-height:1.35}
  .qk-aksi{display:flex;gap:8px;justify-content:flex-end;margin-top:4px}
  .qk-toast{display:flex;align-items:center;gap:8px;position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:40;background:#2d2418;color:#fff;font-size:12.5px;font-weight:700;padding:9px 14px;border-radius:12px;box-shadow:0 10px 26px -8px rgba(0,0,0,.4);max-width:90%;text-align:center;animation:qk-muncul .2s ease}
  /* kolom pilihan 3D: judul di dalam kolom */
  select.qk-asli{display:none!important}
  .qk-atas{gap:6px;padding:8px 10px}
  .qk-pil{position:relative;height:38px;min-width:62px;max-width:190px;flex:none;display:inline-flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;padding:0 26px 0 10px;border:1px solid #e2d3b4;border-radius:11px;background:linear-gradient(180deg,#fff 0%,#fbf4e4 100%);box-shadow:inset 0 1px 0 #fff,0 1px 0 #e3d2ae,0 4px 10px -5px rgba(90,59,28,.45);color:#3b2a18;cursor:pointer;text-align:left;font-family:inherit;transition:transform .16s ease,box-shadow .16s ease,border-color .16s}
  .qk-pil small{font-size:8.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a6895f;line-height:1}
  .qk-pil b{display:block;max-width:100%;font-size:12.5px;font-weight:800;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-pil>.qk-ik{position:absolute;right:8px;top:50%;width:13px;height:13px;margin-top:-6.5px;color:#a6895f;transition:transform .2s}
  .qk-pil:hover{border-color:#d6c096;box-shadow:inset 0 1px 0 #fff,0 1px 0 #dcc79c,0 6px 14px -6px rgba(90,59,28,.5)}
  .qk-pil:active,.qk-pil.buka{transform:translateY(1px);box-shadow:inset 0 2px 5px rgba(90,59,28,.16),0 0 0 3px rgba(200,160,106,.25);border-color:var(--qk-emas)}
  .qk-pil.buka>.qk-ik{transform:scale(1.15);color:#e0711a}
  .qk-pil.polos{height:36px}
  .qk-pil[data-jenis="surah"]{min-width:128px}
  .qk-atas{display:none!important}
  .qk-pemutar{gap:6px}
  .qk-pemutar .qk-tb{height:36px;padding:0 11px;border-radius:11px;border-color:#e2d3b4;background:linear-gradient(180deg,#fff,#fbf4e4);box-shadow:inset 0 1px 0 #fff,0 1px 0 #e3d2ae,0 4px 10px -5px rgba(90,59,28,.45);transition:transform .16s,box-shadow .16s}
  .qk-pemutar .qk-tb:active{transform:translateY(1px);box-shadow:inset 0 2px 5px rgba(90,59,28,.16)}
  .qk-pemutar .qk-tb.utama{background:linear-gradient(180deg,#6d4a26,#5a3b1c);border-color:#5a3b1c;color:#fff}
  .qk-pemutar .qk-lanjut{margin-left:0}
  .qk-pemutar .qk-penuh-tb{width:36px;height:36px}
  .qk-pemutar .qk-tb.qk-zm-tb.on{background:linear-gradient(180deg,#6d4a26,#5a3b1c);border-color:#5a3b1c;color:#fff}
  .qk.penuh .qk-pemutar .qk-tb.qk-zm-tb.on{background:#c8a06a;border-color:#c8a06a;color:#1c140c}
  .qk.zoom .qk-panggung{touch-action:none;cursor:grab}.qk.zoom .qk-panggung.seret{cursor:grabbing}
  .qk.zoom .qk-buka{transform-origin:0 0}
  .qk.zoom .qk-nav{z-index:26}
  .qk-zbar{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:4px;padding:5px;border-radius:999px;background:rgba(255,253,248,.97);border:1px solid #e3d5b8;box-shadow:0 12px 28px -14px rgba(60,40,15,.6);touch-action:manipulation}
  .qk-zbar[hidden]{display:none}
  .qk-zbar button{height:38px;min-width:38px;padding:0 11px;border:0;border-radius:999px;background:#f5ecdb;color:#5a3b1c;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
  .qk-zbar button .qk-ik{width:18px;height:18px}.qk-zbar button:disabled{opacity:.4;cursor:default}
  .qk-zbar output{min-width:50px;text-align:center;font-size:14px;font-weight:800;color:#3b2512;font-variant-numeric:tabular-nums}
  .qk-zbar .ikut{background:#fff;box-shadow:inset 0 0 0 1px #dcc9a3}.qk-zbar .ikut.on{background:#5a3b1c;color:#fff;box-shadow:none}
  .qk-zbar .x{background:none;padding:0}
  .qk-zbar i.pisah{width:1px;height:22px;background:#e3d5b8;margin:0 2px}
  .qk.penuh .qk-zbar{background:rgba(24,17,10,.92);border-color:rgba(200,160,106,.26)}.qk.penuh .qk-zbar button{background:rgba(255,255,255,.08);color:#f3e6cc}
  .qk.penuh .qk-zbar output{color:#f3e6cc}.qk.penuh .qk-zbar .ikut{box-shadow:inset 0 0 0 1px rgba(200,160,106,.35)}.qk.penuh .qk-zbar .ikut.on{background:#c8a06a;color:#1c140c}.qk.penuh .qk-zbar i.pisah{background:rgba(200,160,106,.3)}
  /* tablet (iPad tegak): dua baris rapi — tombol fitur rata selebar bilah, lalu qari · kecepatan · layar penuh */
  @media (min-width:641px) and (max-width:1000px){
    .qk-pemutar{flex-wrap:wrap;row-gap:7px}
    .qk-pemutar .qk-tb:not(.qk-lanjut){flex:1 1 0;justify-content:center;min-width:0}
    .qk-pemutar .ket{flex:1 0 100%;min-width:0;height:0;overflow:hidden}.qk-pemutar .ket.ada{height:24px}
    .qk-pemutar .qk-pil{flex:1 1 auto;max-width:none}
  }
  .qk.penuh .qk-pemutar .qk-tb{background:rgba(255,255,255,.07);border-color:rgba(200,160,106,.26);color:#f3e6cc;box-shadow:none}
  .qk.penuh .qk-pemutar .qk-tb.utama{background:#c8a06a;border-color:#c8a06a;color:#1c140c}
  .qk.penuh button.qk-kartu,.qk.penuh .qk-nav-hal{box-shadow:none}
  .qk-roda.ar .it{font-family:'Amiri',serif;font-size:19px;direction:rtl}
  .qk-atas .qk-tb,.qk-panah .qk-tb{height:38px;border-radius:11px;border-color:#e2d3b4;background:linear-gradient(180deg,#fff,#fbf4e4);box-shadow:inset 0 1px 0 #fff,0 1px 0 #e3d2ae,0 4px 10px -5px rgba(90,59,28,.45);transition:transform .16s,box-shadow .16s}
  .qk-atas .qk-tb:active{transform:translateY(1px);box-shadow:inset 0 2px 5px rgba(90,59,28,.16)}
  .qk-atas .qk-tb.utama{background:linear-gradient(180deg,#6d4a26,#5a3b1c);border-color:#5a3b1c}
  .qk-panah{display:inline-flex;flex:none;border-radius:11px;box-shadow:0 4px 10px -5px rgba(90,59,28,.45)}
  .qk-panah .qk-tb{width:36px;padding:0;justify-content:center;box-shadow:inset 0 1px 0 #fff,0 1px 0 #e3d2ae}
  .qk-panah .qk-tb:first-child{border-radius:11px 0 0 11px}.qk-panah .qk-tb:last-child{border-radius:0 11px 11px 0;margin-left:-1px}
  .qk-panah .qk-tb .qk-ik{width:18px;height:18px;stroke-width:2.4}
  .qk-panah .qk-tb:active{transform:translateY(1px)}
  .qk-kotak .qk-pil{width:100%;max-width:none;min-width:0}
  /* tombol layar penuh berdenyut agar mudah ditemukan */
  .qk-atas .qk-penuh-tb{width:38px;height:38px}
  .qk-lanjut[style*="none"]+.qk-penuh-tb{margin-left:auto}
  .qk:not(.penuh) .qk-penuh-tb{background:linear-gradient(180deg,#71502b,#5a3b1c);border-color:#5a3b1c;color:#fff;box-shadow:0 4px 12px -4px rgba(90,59,28,.55)}
  .qk-penuh-tb::after{content:'';position:absolute;inset:-2px;border-radius:50%;border:2px solid #c8a06a;opacity:0;pointer-events:none}
  .qk:not(.penuh).denyut .qk-penuh-tb::after{animation:qk-cincin 2.2s ease-out 3}
  .qk:not(.penuh).denyut .qk-penuh-tb .qk-ik{animation:qk-denyut-ikon 2.2s ease-in-out 3}
  .qk:not(.penuh) .qk-penuh-tb:hover{background:#6d4a26}
  @keyframes qk-cincin{0%{transform:scale(1);opacity:.85}75%,100%{transform:scale(1.32);opacity:0}}
  @keyframes qk-denyut-ikon{0%,100%{transform:scale(1)}35%{transform:scale(1.16)}}
  /* roda pilihan */
  .qk-roda{position:absolute;z-index:70;background:linear-gradient(180deg,#fffdf8,#f9f1e0);border:1px solid #e3d5b8;border-radius:18px;box-shadow:inset 0 1px 0 #fff,0 26px 54px -20px rgba(40,25,5,.55),0 3px 10px -4px rgba(40,25,5,.25);padding:8px;transform-origin:50% 0;animation:qk-roda-masuk .26s cubic-bezier(.2,.9,.25,1.15);outline:none}
  .qk-roda.atas{transform-origin:50% 100%}
  .qk-roda.keluar{animation:qk-roda-keluar .17s ease forwards;pointer-events:none}
  @keyframes qk-roda-masuk{from{opacity:0;transform:perspective(700px) rotateX(-18deg) translateY(-8px) scale(.95)}}
  @keyframes qk-roda-keluar{to{opacity:0;transform:perspective(700px) rotateX(-10deg) translateY(-6px) scale(.97)}}
  .qk-roda .cari{position:relative;display:block;margin-bottom:6px}
  .qk-roda .cari input{width:100%;height:36px;border:1px solid #e3d5b8;border-radius:11px;padding:0 10px 0 32px;font:inherit;font-size:13px;font-weight:600;background:#fff;color:#3b2a18;outline:none;box-shadow:inset 0 1px 3px rgba(90,59,28,.08)}
  .qk-roda .cari input:focus{border-color:var(--qk-emas);box-shadow:0 0 0 3px rgba(200,160,106,.2)}
  .qk-roda .cari .qk-ik{position:absolute;left:10px;top:10px;width:16px;height:16px;color:#a6895f}
  .qk-roda .jendela{position:relative;height:200px;overflow:hidden;border-radius:12px}
  .qk-roda .pita{position:absolute;left:2px;right:2px;top:80px;height:40px;border-radius:12px;background:linear-gradient(180deg,#fdf0da,#fbe8c8);box-shadow:inset 0 0 0 1px #f2d9ad,0 2px 6px -3px rgba(200,120,30,.35);pointer-events:none}
  .qk-roda .gulung{position:relative;height:100%;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none;padding:80px 0;-webkit-mask-image:linear-gradient(transparent 0,#000 34%,#000 66%,transparent 100%);mask-image:linear-gradient(transparent 0,#000 34%,#000 66%,transparent 100%)}
  .qk-roda .gulung::-webkit-scrollbar{display:none}
  .qk-roda .it{height:40px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 14px;scroll-snap-align:center;font-size:15px;font-weight:700;color:#8b7a64;cursor:pointer;white-space:nowrap;user-select:none;-webkit-user-select:none;font-variant-numeric:tabular-nums;transition:color .12s}
  .qk-roda .it[hidden]{display:none}
  .qk-roda .it.tengah{color:#e0711a;font-weight:800}
  .qk-roda.surah .it{justify-content:space-between}
  .qk-roda.hizb .it{justify-content:space-between;gap:12px;padding:0 12px}
  .qk-roda.hizb .it .no{flex:none;font-size:18px}
  .qk-roda.hizb .it .ket{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1}
  .qk-roda.hizb .it .ket b{font-weight:400;font-size:16px;line-height:21px;color:#6b4f2c;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .qk-roda.hizb .it .ket small{direction:ltr;font-family:inherit;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;font-size:10.5px;font-weight:700;color:#a6895f;letter-spacing:.01em}
  .qk-roda.hizb .it.tengah .ket b{color:#c25e10}.qk-roda.hizb .it.tengah .ket small{color:#d98a3d}
  .qk.penuh .qk-roda.hizb .it .ket b{color:#cdb48a}
  .qk-roda .it .lt{overflow:hidden;text-overflow:ellipsis;min-width:0}
  .qk-roda .it .kal{flex:none;direction:rtl;font-family:'Amiri',serif;font-size:17px;font-weight:400;line-height:1;color:#6b4f2c}
  .qk-roda .it .kal.sn{font-family:'qk-surah';font-size:27px;line-height:40px;direction:ltr;unicode-bidi:isolate}
  .qk-roda .it.tengah .kal{color:#c25e10}
  .qk-roda.sa .kolom2{display:grid;grid-template-columns:1fr 74px;gap:6px}
  .qk-roda.sa .it{justify-content:space-between;padding:0 10px}
  .qk-roda.sa .gulung.a .it{justify-content:center;font-family:'Amiri',serif;font-size:19px}
  .qk-roda.sa .it .lt{font-size:12px;font-weight:700}
  .qk-roda.sa .pratinjau{display:flex;align-items:center;justify-content:center;gap:10px;direction:rtl;height:46px;margin:-2px 0 6px;border-radius:12px;background:#fbefd9;box-shadow:inset 0 0 0 1px #f2d9ad;color:#5a3b1c}
  .qk-roda.sa .pratinjau .kal{color:#5a3b1c;font-size:20px}.qk-roda.sa .pratinjau .kal.sn{font-family:'qk-surah';font-size:30px;line-height:46px;direction:ltr;unicode-bidi:isolate}
  .qk-roda.sa .pratinjau .no{font-family:'Amiri',serif;font-size:21px;font-weight:700;color:#e0711a}
  .qk-roda.sa .pakai{width:100%;justify-content:center;height:38px;margin-top:8px;border-radius:11px}
  .qk.penuh .qk-roda.sa .pratinjau{background:rgba(200,160,106,.16);box-shadow:inset 0 0 0 1px rgba(200,160,106,.35)}
  .qk.penuh .qk-roda.sa .pratinjau .kal,.qk.penuh .qk-roda.sa .pratinjau{color:#f3e6cc}
  .qk-roda .kosong{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;color:#a6895f}
  /* nama surah berkhat kaligrafi */
  .qk-judul .kal{display:none;font-family:'qk-surah';font-weight:400;font-size:calc(var(--qk-fs) * 1.62);line-height:1;direction:ltr;unicode-bidi:isolate}
  .qk-sn .qk-judul .kal{display:inline}.qk-sn .qk-judul .ar{display:none}
  .qk-kartu.sur .kal{display:none;font-family:'qk-surah';font-weight:400;font-size:1.45em;line-height:1;direction:ltr;unicode-bidi:isolate;margin-top:-.1em}
  .qk-sn .qk-kartu.sur .kal{display:inline}.qk-sn .qk-kartu.sur .ar{display:none}
  /* layar penuh: kolom & roda gelap */
  .qk.penuh .qk-pil,.qk.penuh .qk-atas .qk-tb,.qk.penuh .qk-panah .qk-tb{background:rgba(255,255,255,.07);border-color:rgba(200,160,106,.26);color:#f3e6cc;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 4px 10px -5px rgba(0,0,0,.6)}
  .qk.penuh .qk-pil small,.qk.penuh .qk-pil>.qk-ik{color:#cdb48a}
  .qk.penuh .qk-atas .qk-tb.utama{background:#c8a06a;border-color:#c8a06a;color:#1c140c}
  .qk.penuh .qk-roda{background:linear-gradient(180deg,#2e2216,#21180f);border-color:rgba(200,160,106,.3);box-shadow:0 26px 54px -18px rgba(0,0,0,.8)}
  .qk.penuh .qk-roda .pita{background:rgba(200,160,106,.16);box-shadow:inset 0 0 0 1px rgba(200,160,106,.35)}
  .qk.penuh .qk-roda .it{color:#a8957a}.qk.penuh .qk-roda .it .kal{color:#cdb48a}
  .qk.penuh .qk-roda .it.tengah,.qk.penuh .qk-roda .it.tengah .kal{color:#f3b35e}
  .qk.penuh .qk-roda .cari input{background:rgba(255,255,255,.06);border-color:rgba(200,160,106,.3);color:#f3e6cc}
  @media (max-width:640px){
    .qk-panggung{padding:6px 4px}
    .qk-nav{display:none}
    .qk-atas{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.qk-atas::-webkit-scrollbar{display:none}
    .qk-atas>*{flex:none}
    .qk-tirai{align-items:flex-end;padding:0}
    .qk-kotak{width:100%;max-height:88%;border-radius:22px 22px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}
    .qk-lembaran{bottom:0;width:100%;border-radius:24px 24px 0 0;border-bottom:0;padding:10px 16px calc(16px + env(safe-area-inset-bottom))}
    .qk-lembaran .judul b{font-size:16px}
    .qk-rentang{bottom:10px;font-size:12px}
    .qk-zbar{top:6px;gap:3px;padding:4px}.qk-zbar button{height:36px;min-width:36px;padding:0 9px}.qk-zbar output{min-width:44px;font-size:13px}
    .qk-atas select{max-width:150px}
    .qk-sembunyi-hp{display:none!important}
    .qk-atas{padding:6px 8px;gap:5px}.qk-atas label{font-size:0}.qk-atas label select,.qk-atas label input{font-size:12px}
    .qk-atas select[data-qk="surah"]{max-width:132px}
    .qk-pemutar .qk-tb{width:36px;padding:0;justify-content:center}.qk-pemutar .qk-tb.qk-lanjut{width:36px}
    .qk-pemutar .ket:empty{flex:1}
    .qk-pil[data-jenis="surah"]{min-width:112px;max-width:132px}
    .qk-pemutar .qk-pil{max-width:112px;min-width:0;height:36px}
    .qk-pemutar{flex-wrap:nowrap;padding:6px 8px;gap:6px}.qk-pemutar .ket{min-width:0;font-size:11px}
    .qk-pemutar:has(.ket.ada){flex-wrap:wrap;row-gap:4px;column-gap:4px}
    .qk-pemutar:has(.ket.ada) .qk-pil{max-width:70px}.qk-pemutar:has(.ket.ada) .qk-pil small{display:none}.qk-pemutar .ket.ada{order:-1;flex:1 0 100%;height:26px;padding:0 2px}
    .qk-ajak{bottom:118px}.qk-pemutar select{max-width:96px;font-size:11px}.qk-laju{min-width:40px;padding:0 7px}
  }`;

  function pasangGaya() {
    if (!document.getElementById('qk-css')) { const s = document.createElement('style'); s.id = 'qk-css'; s.textContent = CSS; document.head.appendChild(s); }
    twGaya();
    if (!document.getElementById('qk-amiri')) {
      const l = document.createElement('link'); l.id = 'qk-amiri'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&display=swap';
      document.head.appendChild(l);
    }
  }

  /* ---------- data ---------- */
  // 1.0.51: tiap percobaan dibatasi waktu — koneksi yang menggantung tidak lagi membuat tampilan menunggu selamanya
  async function ambilBatas(url, ms, opsi) {
    const ac = window.AbortController ? new AbortController() : null, induk = opsi && opsi.signal;
    const batal = () => ac && ac.abort();
    if (induk) { if (induk.aborted) batal(); else induk.addEventListener('abort', batal, { once: true }); }
    const t = setTimeout(batal, ms);
    try {
      const r = await fetch(url, Object.assign({}, opsi, ac ? { signal: ac.signal } : {}));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); if (induk) induk.removeEventListener('abort', batal); }
  }
  async function ambilJson(url, ms) {
    let galat;
    for (let i = 0; i < 3; i++) {
      try { return await ambilBatas(url, ms || 20000); } catch (e) { galat = e; if (navigator.onLine === false) break; if (i < 2) await tunda(500 * (i + 1)); }
    }
    throw galat;
  }
  /** Pekerjaan panjang dipotong-potong: layar tetap bisa digulir & diketuk di sela-selanya. */
  function pembagiKerja(ms) { let t = performance.now(); return async () => { if (performance.now() - t > (ms || 10)) { await new Promise((ok) => setTimeout(ok, 0)); t = performance.now(); } }; }
  const PESAN_LAMBAT = 'Koneksi lambat, masih memuat…';
  /** Pita kecil "sedang memuat". jeda = baru muncul bila lebih lama dari sekian md. → { tutup } */
  function pitaTunggu(teks, jeda) {
    const el = document.createElement('div'); el.className = 'qk-tunggu'; el.setAttribute('role', 'status');
    el.innerHTML = `<i></i><span>${esc(teks)}</span>`;
    let habis = false; const wadah = Q && Q.el;
    const muncul = () => { if (habis || !wadah || !Q || Q.el !== wadah) return; wadah.querySelectorAll('.qk-tunggu').forEach((x) => x.remove()); wadah.appendChild(el); };
    const t1 = jeda ? setTimeout(muncul, jeda) : (muncul(), 0);
    const t2 = setTimeout(() => { if (!habis) el.lastChild.textContent = PESAN_LAMBAT; }, 7000);
    return { tutup() { if (habis) return; habis = true; clearTimeout(t1); clearTimeout(t2); if (el.isConnected) tutupHalus(el); } };
  }
  // nama Latin & arti surah sesuai Al-Qur'an dan Terjemahannya (Kementerian Agama RI)
  const NAMA_KEMENAG = "Al-Fatihah|Pembukaan;Al-Baqarah|Sapi Betina;Ali 'Imran|Keluarga Imran;An-Nisa'|Perempuan;Al-Ma'idah|Hidangan;Al-An'am|Binatang Ternak;Al-A'raf|Tempat Tertinggi;Al-Anfal|Harta Rampasan Perang;At-Taubah|Pengampunan;Yunus|Yunus;Hud|Hud;Yusuf|Yusuf;Ar-Ra'd|Guruh;Ibrahim|Ibrahim;Al-Hijr|Hijr;An-Nahl|Lebah;Al-Isra'|Perjalanan Malam;Al-Kahf|Gua;Maryam|Maryam;Taha|Taha;Al-Anbiya'|Para Nabi;Al-Hajj|Haji;Al-Mu'minun|Orang-Orang Mukmin;An-Nur|Cahaya;Al-Furqan|Pembeda;Asy-Syu'ara'|Para Penyair;An-Naml|Semut-Semut;Al-Qasas|Kisah-Kisah;Al-'Ankabut|Laba-Laba;Ar-Rum|Bangsa Romawi;Luqman|Luqman;As-Sajdah|Sajdah;Al-Ahzab|Golongan-Golongan yang Bersekutu;Saba'|Saba';Fatir|Pencipta;Yasin|Yasin;As-Saffat|Barisan-Barisan;Sad|Sad;Az-Zumar|Rombongan-Rombongan;Gafir|Yang Maha Pengampun;Fussilat|Yang Dijelaskan;Asy-Syura|Musyawarah;Az-Zukhruf|Perhiasan;Ad-Dukhan|Kabut;Al-Jasiyah|Yang Berlutut;Al-Ahqaf|Bukit-Bukit Pasir;Muhammad|Muhammad;Al-Fath|Kemenangan;Al-Hujurat|Kamar-Kamar;Qaf|Qaf;Az-Zariyat|Angin yang Menerbangkan;At-Tur|Bukit;An-Najm|Bintang;Al-Qamar|Bulan;Ar-Rahman|Yang Maha Pengasih;Al-Waqi'ah|Hari Kiamat;Al-Hadid|Besi;Al-Mujadilah|Gugatan;Al-Hasyr|Pengusiran;Al-Mumtahanah|Wanita yang Diuji;As-Saff|Barisan;Al-Jumu'ah|Jumat;Al-Munafiqun|Orang-Orang Munafik;At-Tagabun|Pengungkapan Kesalahan;At-Talaq|Talak;At-Tahrim|Pengharaman;Al-Mulk|Kerajaan;Al-Qalam|Pena;Al-Haqqah|Hari Kiamat;Al-Ma'arij|Tempat-Tempat Naik;Nuh|Nuh;Al-Jinn|Jin;Al-Muzzammil|Orang yang Berselimut;Al-Muddassir|Orang yang Berkemul;Al-Qiyamah|Hari Kiamat;Al-Insan|Manusia;Al-Mursalat|Malaikat-Malaikat yang Diutus;An-Naba'|Berita Besar;An-Nazi'at|Malaikat-Malaikat yang Mencabut;'Abasa|Ia Bermuka Masam;At-Takwir|Penggulungan;Al-Infitar|Terbelah;Al-Mutaffifin|Orang-Orang Curang;Al-Insyiqaq|Terbelah;Al-Buruj|Gugusan Bintang;At-Tariq|Yang Datang pada Malam Hari;Al-A'la|Yang Paling Tinggi;Al-Gasyiyah|Hari Pembalasan;Al-Fajr|Fajar;Al-Balad|Negeri;Asy-Syams|Matahari;Al-Lail|Malam;Ad-Duha|Duha;Asy-Syarh|Lapang;At-Tin|Buah Tin;Al-'Alaq|Segumpal Darah;Al-Qadr|Kemuliaan;Al-Bayyinah|Bukti Nyata;Az-Zalzalah|Guncangan;Al-'Adiyat|Kuda Perang yang Berlari Kencang;Al-Qari'ah|Hari Kiamat;At-Takasur|Bermegah-megahan;Al-'Asr|Masa;Al-Humazah|Pengumpat;Al-Fil|Gajah;Quraisy|Suku Quraisy;Al-Ma'un|Barang-Barang yang Berguna;Al-Kausar|Nikmat yang Berlimpah;Al-Kafirun|Orang-Orang Kafir;An-Nasr|Pertolongan;Al-Lahab|Gejolak Api;Al-Ikhlas|Ikhlas;Al-Falaq|Subuh;An-Nas|Manusia".split(';').map((x) => x.split('|'));
  function pakaiNamaKemenag() {
    SURAH.forEach((su, i) => { const k = NAMA_KEMENAG[i]; if (!k) return; if (!su.latin) su.latin = su.nama; su.nama = k[0]; su.arti = k[1]; });
  }
  async function muatSurah() {
    if (SURAH.length) return;
    try { const c = JSON.parse(localStorage.getItem(SIMPAN + '_surah')); if (c && c.length === 114) { SURAH = c; pakaiNamaKemenag(); return; } } catch (e) {}
    const d = await ambilJson(`${API}/chapters?language=id`);
    SURAH = d.chapters.map((c) => ({ id: c.id, ar: c.name_arabic, nama: c.name_simple, arti: c.translated_name && c.translated_name.name, ayat: c.verses_count, hal: c.pages }));
    pakaiNamaKemenag();
    try { localStorage.setItem(SIMPAN + '_surah', JSON.stringify(SURAH)); } catch (e) {}
  }
  const URL_HAL = (p) => `${API_HAL}/verses/by_page/${p}?words=true&mushaf=${p === 27 ? 19 : 1}&per_page=all&filter_page_words=true&word_translation_language=id&word_fields=code_v2,line_number,text_uthmani,text_imlaei`;
  function muatHal(p) {
    if (cacheHal.has(p)) return cacheHal.get(p);
    const janji = mhAmbilHal(p).then((d) => d || ambilJson(URL_HAL(p)))
      .then((d) => { const h = susunHal(p, d.verses); siapHal.set(p, h); return h; }).catch((e) => { cacheHal.delete(p); throw e; });
    cacheHal.set(p, janji);
    return janji;
  }
  function muatFont(p) {
    if (fontSiap.has(p)) return fontSiap.get(p);
    const janji = mhFontBuf(p).then((buf) => new FontFace('qkp' + p, buf || `url(${FONT_HAL(p)}) format('woff2')`, { display: 'block' }).load()).then((ff) => { document.fonts.add(ff); fontObj.set(p, ff); fontOk.add(p); }).catch((e) => { fontSiap.delete(p); throw e; });
    fontSiap.set(p, janji);
    return janji;
  }
  // simpan hanya halaman di sekitar posisi baca (±8); sisanya dilepas dari memori
  function rapikanCache(p) {
    const jauh = (x) => Math.abs(x - p) > 8;
    fontObj.forEach((ff, x) => { if (jauh(x)) { try { document.fonts.delete(ff); } catch (e) {} fontObj.delete(x); fontOk.delete(x); fontSiap.delete(x); } });
    [cacheHal, siapHal].forEach((m) => m.forEach((_, x) => { if (jauh(x)) m.delete(x); }));
  }
  /** Ubah data API → 15 baris: kata per baris, judul surah & basmalah pada baris kosong. */
  function susunHal(p, ayat) {
    const baris = Array.from({ length: 16 }, () => null);
    let juz = 0, surahPertama = 0, surahTerakhir = 0;
    const rub = [];   // ayat pembuka tiap rub' (seperempat hizb) di halaman ini
    const sajdah = [];   // ayat sajdah di halaman ini (baris akhir ayat)
    let rubSblm = null;
    ayat.forEach((v) => {
      const { s, a } = pecah(v.verse_key);
      juz = juz || v.juz_number; if (!surahPertama) surahPertama = s; surahTerakhir = s;
      const L0 = v.words[0] ? v.words[0].line_number : 1;
      rub.push({ k: v.verse_key, L: L0, rub: v.rub_el_hizb_number, hizb: v.hizb_number, juz: v.juz_number, baru: rubSblm != null && v.rub_el_hizb_number !== rubSblm });
      rubSblm = v.rub_el_hizb_number;
      if (SAJDAH_NO.has(v.verse_key)) { const wz = v.words[v.words.length - 1]; sajdah.push({ k: v.verse_key, no: SAJDAH_NO.get(v.verse_key), L: wz ? wz.line_number : L0 }); }
      v.words.forEach((w) => {
        const L = w.line_number; if (!baris[L]) baris[L] = { kata: [] };
        const kt = { k: v.verse_key, g: w.code_v2, t: w.char_type_name, s, a, teks: w.text_uthmani || '', im: w.text_imlaei || '', pos: w.position, arti: (w.translation && w.translation.language_name === 'indonesian' && w.translation.text) || '' };
        baris[L].kata.push(kt); if (kt.t === 'word') (v._kata = v._kata || []).push(kt);
      });
    });
    // warna hafalan: 2–3 kata awal ayat (merah muda) & 2–3 kata akhir ayat (kuning)
    ayat.forEach((v) => {
      const kt = v._kata || []; const n = kt.length; if (!n) return;
      const ambil = (dari) => (dari[0] ? hurufArab(dari[0].teks) : 0) + (dari[1] ? hurufArab(dari[1].teks) : 0);
      const nAw = Math.max(1, Math.min(ambil(kt) >= KATA_PANJANG ? 2 : 3, Math.floor(n / 2) || 1));
      const nAk = Math.max(0, Math.min(ambil(kt.slice(-2).reverse()) >= KATA_PANJANG ? 2 : 3, n - nAw));
      kt.forEach((w, i) => { if (i < nAw) w.wr = 'aw'; else if (i >= n - nAk) w.wr = 'ak'; });
    });
    // baris kosong → judul surah / basmalah (dikelompokkan per deret baris kosong)
    const tanda = {};
    const akhirIsi = (() => { for (let L = 15; L >= 1; L--) if (baris[L]) return L; return 0; })();
    let L = 1;
    while (L <= 15) {
      if (baris[L]) { L++; continue; }
      const mulai = L; while (L <= 15 && !baris[L]) L++;
      const deret = []; for (let x = mulai; x < L; x++) deret.push(x);
      const n = L;                                   // baris isi sesudah deret (16 = tidak ada)
      if (n > 15 && p <= 2) break;                   // halaman 1–2: sisa bawah dibiarkan kosong
      let sMulai;
      if (n <= 15) { const w = baris[n].kata[0]; if (w.a !== 1) continue; sMulai = w.s; }
      else { sMulai = surahTerakhir + 1; if (sMulai > 114 || mulai <= akhirIsi) continue; }
      const pakaiBism = sMulai !== 1 && sMulai !== 9;
      if (n <= 15) {
        // tepat sebelum ayat 1: [judul][basmalah]; bila hanya 1 baris & butuh basmalah → judul ada di halaman sebelumnya
        if (pakaiBism) { tanda[deret[deret.length - 1]] = { jenis: 'bism', s: sMulai }; if (deret.length >= 2) tanda[deret[deret.length - 2]] = { jenis: 'judul', s: sMulai }; }
        else tanda[deret[deret.length - 1]] = { jenis: 'judul', s: sMulai };
      } else {
        // di akhir halaman: [judul][basmalah?] — ayat pertamanya di halaman berikut
        tanda[deret[0]] = { jenis: 'judul', s: sMulai };
        if (pakaiBism && deret.length >= 2) tanda[deret[1]] = { jenis: 'bism', s: sMulai };
      }
    }
    return { p, juz, surahPertama, surahTerakhir, baris, tanda, awal: p <= 2, rub: rub.filter((x, i) => i === 0 || x.baru), rubAkhir: rubSblm, sajdah };
  }

  /* ---------- tampilan ---------- */
  function ukurTata() {
    const pg = Q.el.querySelector('.qk-panggung');
    const lebar = pg.clientWidth, tinggi = pg.clientHeight;
    const hp = lebar < 640;
    const dua = !hp && lebar > tinggi * 1.05 && lebar >= 860;
    const penuh = Q.el.classList.contains('penuh');
    const padX = hp ? 30 : penuh ? 40 : dua ? 88 : 110, padY = penuh ? 8 : hp ? 14 : 20;
    const rasio = 0.655;    // lebar : tinggi halaman mushaf Madinah
    // halaman selalu muat utuh di layar: dibatasi tinggi maupun lebar panggung
    let h = tinggi - padY, w = h * rasio;
    const maxW = (lebar - padX) / (dua ? 2 : 1);
    if (w > maxW) { w = maxW; h = w / rasio; }
    w = Math.floor(w); h = Math.floor(h);
    return { dua, w, h, hp };
  }
  function halPasangan(p) { return Q.tata.dua ? (p % 2 ? [p, p + 1] : [p - 1, p]).filter((x) => x >= 1 && x <= TOTAL_HAL) : [p]; }

  const kurangiGerak = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function kelasHal(x, jumlah, i) {
    // halaman ganjil = sisi kanan mushaf, genap = sisi kiri (punggung buku di sisi dalam)
    if (jumlah === 2) return i === 0 ? 'dua-kanan' : 'dua-kiri';
    return 'tunggal ' + (x % 2 ? 'dua-kanan sisi-kanan' : 'dua-kiri sisi-kiri');
  }
  async function tampilkan(p, opsiT) {
    opsiT = opsiT || {};
    p = Math.max(1, Math.min(TOTAL_HAL, p | 0));
    if (Q.lanjutSampai && p !== Q.hal && Q.el.querySelector('.qk-lanjutkan')) lanjutTutup();
    Q.tata = ukurTata();
    const daftar = halPasangan(p);
    Q.hal = p; Q.tampil = daftar;
    tulisSimpan(); segarkanAtas();
    const buka = Q.el.querySelector('.qk-buka');
    const token = (Q.tokenTampil = (Q.tokenTampil || 0) + 1);
    const { w, h } = Q.tata;
    const tepi = Math.round(w * 0.018), tebal = Math.round(w * 0.05), ruang = Math.round(w * 0.022);
    const gaya = `--qk-w:${w}px;--qk-h:${h}px;--qk-tepi:${tepi}px;--qk-tebal:${tebal}px;--qk-pita:${Math.max(12, Math.round(tebal * 0.9))}px;--qk-ruang:${ruang}px`;
    const ukur = { h, atas: tepi + tebal + ruang, tebal, tepi };
    Q.gaya = gaya; Q.ukur = ukur;
    // halaman lama disimpan untuk animasi membalik
    hentikanAnim();
    const animasi = opsiT.arah && !kurangiGerak() && !(Q.zoom && Q.zoom.on) ? [...buka.querySelectorAll('.qk-hal')].map((el) => ({ el, r: el.getBoundingClientRect() })) : null;
    const kerangka = () => { buka.innerHTML = daftar.map((x, i) => `<div class="qk-hal ${kelasHal(x, daftar.length, i)}" data-hal="${x}" style="${gaya}">
        <div class="qk-bingkai"></div><div class="qk-dalam"></div><div class="qk-muat"><i></i> Memuat halaman ${x}…</div></div>`).join(''); };
    const muat = Promise.all(daftar.map((x) => Promise.all([muatHal(x), muatFont(x)]).then(([d]) => d)));
    const sblm = daftar[0] > 1 ? muatHal(daftar[0] - 1).catch(() => null) : Promise.resolve(null);
    let pakaiAnimasi = !!(animasi && animasi.length);
    if (!opsiT.diam) {
      if (pakaiAnimasi) {
        const cepat = await Promise.race([muat.then(() => true, () => true), tunda(350).then(() => false)]);
        if (token !== Q.tokenTampil) return;
        if (!cepat) { pakaiAnimasi = false; kerangka(); }
      } else kerangka();
    }
    try {
      const data = await muat;
      const dSblm = await Promise.race([sblm, tunda(600).then(() => null)]);
      if (token !== Q.tokenTampil) return;
      const klonLama = pakaiAnimasi ? animasi.map((x) => ({ el: x.el.cloneNode(true), r: x.r })) : null;
      buka.innerHTML = data.map((d, i) => htmlHal(d, kelasHal(d.p, data.length, i), gaya, i === 0 ? (dSblm ? dSblm.rubAkhir : null) : data[i - 1].rubAkhir, ukur)).join('');
      buka.querySelectorAll('.qk-hal').forEach(pasUkuran);
      // surah di toolbar ikut halaman (kecuali baru dipilih dari daftar surah)
      if (Q.surahTerkunci) Q.surahTerkunci = false;
      else Q.surahNow = data[0].surahPertama;
      segarkanAtas();
      pkAtur();
      tandaiSemua();
      if (Q.zoom && Q.zoom.on) { zmAwalHal(); zmIkut(true); } else if (Q.zoom) zmTerap();
      if (Q.periksaB) pbTandai(false);
      if (Q.uji) { ujiTaruhTombol(false); if (Q.uji.aktif) ujiPeta(); }
      if (klonLama) {
        const baruEl = [...buka.querySelectorAll('.qk-hal')];
        const kec = opsiT.kec || 1;
        if (opsiT.geser) animasiGeser(klonLama, baruEl, opsiT.arah, kec);
        else if (klonLama.length === 1 && baruEl.length === 1) animasiDaun(klonLama[0], baruEl[0], opsiT.arah, token, kec);
        else animasiBalik(klonLama, baruEl, opsiT.arah, kec);
      }
      // halaman tetangga dimuat diam-diam agar membalik terasa cepat
      const sesudah = daftar[daftar.length - 1] + 1, sebelum = daftar[0] - 1;
      const pramuat = () => {
        if (!Q || token !== Q.tokenTampil) return;
        rapikanCache(p);
        [sesudah, sesudah + 1, sebelum, sebelum - 1].filter((x) => x >= 1 && x <= TOTAL_HAL).forEach((x) => { muatHal(x).catch(() => {}); muatFont(x).catch(() => {}); });
      };
      if (window.requestIdleCallback) requestIdleCallback(pramuat, { timeout: 1200 }); else setTimeout(pramuat, 400);
    } catch (e) {
      if (token !== Q.tokenTampil) return;
      if (!buka.querySelector('.qk-muat')) kerangka();
      buka.querySelectorAll('.qk-muat').forEach((m) => { m.innerHTML = `<span>Gagal memuat (${esc(e.message || e)}). <button class="qk-tb" data-qk="ulang-muat">Coba lagi</button></span>`; });
    }
  }

  /**
   * Animasi 3D membalik halaman (arah mushaf: halaman berikutnya di sebelah kiri).
   * lama: salinan halaman sebelumnya (+ posisi layar), baru: halaman yang sudah terpasang.
   */
  const ANIM = new Set();
  function hentikanAnim() { [...ANIM].forEach((f) => { try { f(); } catch (e) {} }); ANIM.clear(); }
  function animasiBalik(lama, baru, arah, kec) {
    const akar = Q.el, rA = akar.getBoundingClientRect();
    const lapis = document.createElement('div'); lapis.className = 'qk-lapis';
    akar.appendChild(lapis);
    const pasang = (el, r, asal) => {
      const k = document.createElement('div'); k.className = 'qk-lembar';
      k.style.cssText = `left:${r.left - rA.left}px;top:${r.top - rA.top}px;width:${r.width}px;height:${r.height}px;transform-origin:${asal}`;
      el.style.margin = '0'; k.appendChild(el);
      const bayang = document.createElement('i'); bayang.className = 'qk-bayang'; k.appendChild(bayang);
      lapis.appendChild(k); return k;
    };
    const rB = baru.map((el) => el.getBoundingClientRect());
    const t = Math.round(330 * Math.max(0.6, kec || 1)), ease = 'cubic-bezier(.45,.05,.35,1)';
    const jalan = (k, dari, ke, mulai, gelap) => {
      const a = k.animate([{ transform: `rotateY(${dari}deg)` }, { transform: `rotateY(${ke}deg)` }], { duration: t, delay: mulai, easing: ease, fill: 'both' });
      k.querySelector('.qk-bayang').animate([{ opacity: gelap[0] }, { opacity: gelap[1] }], { duration: t, delay: mulai, easing: ease, fill: 'both' });
      return a.finished;
    };
    const thDua = Math.round(480 * Math.max(0.55, kec || 1));
    /** diam = halaman lama yang tetap, daun = halaman lama yang terangkat, tujuan = halaman baru yang rebah di sisi seberang */
    const balikDua = (diam, daun, tujuan, maju) => {
      pasang(diam.el, diam.r, 'center');
      const rT = tujuan.getBoundingClientRect();
      // bayangan lembar yang jatuh: gelap di punggung, memudar ke tepi luar
      const jatuh = (r, punggungKiri) => {
        const b = document.createElement('i'); b.className = 'qk-jatuh';
        b.style.cssText = `z-index:0;left:${r.left - rA.left}px;top:${r.top - rA.top}px;width:${r.width}px;height:${r.height}px;background:linear-gradient(${punggungKiri ? 90 : 270}deg,rgba(40,25,8,.5),rgba(40,25,8,.18) 26%,rgba(40,25,8,.05) 55%,transparent 80%)`;
        lapis.appendChild(b); return b;
      };
      const jDaun = jatuh(daun.r, !maju), jTuju = jatuh(rT, maju);
      const k1 = pasang(daun.el, daun.r, maju ? 'right center' : 'left center');
      const k2 = pasang(tujuan.cloneNode(true), rT, maju ? 'left center' : 'right center');
      k2.style.visibility = 'hidden';
      const naik = 'cubic-bezier(.12,0,.39,0)', turun = 'cubic-bezier(.61,1,.88,1)', a = maju ? 1 : -1;
      const o = (el, f, d, e, delay) => el.animate(f, { duration: d, delay: delay || 0, easing: e, fill: 'both' });
      const a1 = o(k1, [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${90 * a}deg)` }], thDua, naik);
      o(k1.querySelector('.qk-bayang'), [{ opacity: 0 }, { opacity: 0.55 }], thDua, naik);
      o(jDaun, [{ opacity: 0 }, { opacity: 0.75 }], thDua, naik);
      o(jTuju, [{ opacity: 0 }, { opacity: 0.3 }], thDua, naik);
      return a1.finished.then(() => {
        k1.style.visibility = 'hidden'; k2.style.visibility = '';
        const a2 = o(k2, [{ transform: `rotateY(${-90 * a}deg)` }, { transform: 'rotateY(0deg)' }], thDua, turun);
        o(k2.querySelector('.qk-bayang'), [{ opacity: 0.55 }, { opacity: 0 }], thDua, turun);
        o(jDaun, [{ opacity: 0.75 }, { opacity: 0 }], thDua, turun);
        o(jTuju, [{ opacity: 0.3 }, { opacity: 0.8 }], thDua, turun);
        return a2.finished;
      });
    };
    let selesai;
    if (lama.length === 1 || baru.length === 1) {
      // satu halaman: berikutnya → halaman terangkat dari tepi kiri, berengsel di kanan
      const L = lama[0], B = baru[0];
      if (arah > 0) {
        const k = pasang(L.el, L.r, 'right center');
        selesai = jalan(k, 0, 92, 0, [0, 0.55]).then(() => tunda(0));
        k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: t - 40, fill: 'both' });
      } else {
        // sebelumnya (jari kanan → kiri): halaman terangkat dari tepi kanan, berengsel di kiri
        const k = pasang(L.el, L.r, 'left center');
        selesai = jalan(k, 0, -92, 0, [0, 0.55]).then(() => tunda(0));
        k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: t - 40, fill: 'both' });
      }
    } else if (arah > 0) {
      // dua halaman, maju: halaman kiri lama terbalik melewati punggung ke kanan
      const kiriLama = lama.find((x) => x.el.classList.contains('dua-kiri')) || lama[1];
      const kananLama = lama.find((x) => x.el.classList.contains('dua-kanan')) || lama[0];
      const kananBaru = baru.find((x) => x.classList.contains('dua-kanan')) || baru[0];
      selesai = balikDua(kananLama, kiriLama, kananBaru, true);
    } else {
      // dua halaman, mundur: halaman kanan lama terbalik ke kiri
      const kiriLama = lama.find((x) => x.el.classList.contains('dua-kiri')) || lama[1];
      const kananLama = lama.find((x) => x.el.classList.contains('dua-kanan')) || lama[0];
      const kiriBaru = baru.find((x) => x.classList.contains('dua-kiri')) || baru[1];
      selesai = balikDua(kiriLama, kananLama, kiriBaru, false);
    }
    const bersih = () => { lapis.remove(); ANIM.delete(bersih); }; ANIM.add(bersih);
    selesai.then(bersih, bersih);
    setTimeout(bersih, Math.max(1600, thDua * 2 + 400));
  }

  /**
   * HP (satu halaman): membalik selembar kertas secara 3D seperti mushaf asli.
   * Maju 580 → 581: lembar 580|581 berputar pada punggung (sisi kanan 580); selama berputar halaman 582
   * yang ada di bawahnya sudah terlihat. Setelah lembar rebah, bentangan 581–582 bergeser ke kiri
   * sehingga 581 masuk ke layar. Mundur 581 → 580 adalah cerminannya (di bawahnya terlihat 579).
   */
  async function animasiDaun(L, T, arah, token, kec) {
    kec = kec || 1;
    const pg = Q.el.querySelector('.qk-panggung'), buka = Q.el.querySelector('.qk-buka');
    const rP = pg.getBoundingClientRect(), r = L.r;
    const pLama = +(L.el.dataset.hal || 0), pBaru = +(T.dataset.hal || 0);
    const pBawah = arah > 0 ? pBaru + 1 : pBaru - 1;       // halaman yang terlihat di balik lembar
    const kanan = pLama % 2 === 1;                          // halaman lama di sisi kanan (punggung di kirinya)
    const lapis = document.createElement('div'); lapis.className = 'qk-lapis3d';
    const posisi = (el) => { el.style.left = (r.left - rP.left) + 'px'; el.style.top = (r.top - rP.top) + 'px'; el.style.width = r.width + 'px'; el.style.height = r.height + 'px'; };
    // langsung tutupi halaman baru dengan halaman lama agar tidak berkedip
    // lembar depan (halaman lama) berputar pada punggung sampai tegak
    const daun = document.createElement('div'); daun.className = 'qk-daun'; posisi(daun);
    daun.style.transformOrigin = kanan ? 'left center' : 'right center';
    daun.appendChild(L.el);
    const gelapD = document.createElement('i'); gelapD.className = 'gelap';
    gelapD.style.background = `linear-gradient(${kanan ? 90 : 270}deg, rgba(40,25,8,.06), rgba(40,25,8,.45))`;
    daun.appendChild(gelapD);
    // lembar belakang (halaman tujuan) berada di seberang punggung, rebah dari posisi tegak
    const daunB = document.createElement('div'); daunB.className = 'qk-daun'; posisi(daunB);
    daunB.style.left = ((kanan ? r.left - r.width : r.right) - rP.left) + 'px';
    daunB.style.transformOrigin = kanan ? 'right center' : 'left center';
    daunB.style.visibility = 'hidden';
    const salinT = T.cloneNode(true); daunB.appendChild(salinT);
    const gelapB = gelapD.cloneNode(); gelapB.style.background = `linear-gradient(${kanan ? 270 : 90}deg, rgba(40,25,8,.06), rgba(40,25,8,.4))`;
    daunB.appendChild(gelapB);
    lapis.appendChild(daun); lapis.appendChild(daunB); pg.appendChild(lapis);
    buka.style.visibility = 'hidden';
    let habis = false, Gd = null;
    const bersih = () => {
      if (habis) return; habis = true; ANIM.delete(bersih); if (Gd) Gd.henti = true; lapis.remove();
      buka.style.visibility = ''; buka.style.transform = ''; buka.style.transformOrigin = ''; buka.style.willChange = '';
    };
    ANIM.add(bersih);
    const batal = () => !Q || token !== Q.tokenTampil || !lapis.isConnected;
    setTimeout(bersih, 6000);
    // halaman di balik lembar (582 / 579)
    let bawah = null;
    if (pBawah >= 1 && pBawah <= TOTAL_HAL) {
      const d = await Promise.race([Promise.all([muatHal(pBawah), muatFont(pBawah)]).then(([x]) => x, () => null), tunda(450).then(() => null)]);
      if (batal()) return bersih();
      if (d) {
        const sb = siapHal.get(pBawah - 1);
        const w = document.createElement('div');
        w.innerHTML = htmlHal(d, kelasHal(pBawah, 1, 0), Q.gaya, sb ? sb.rubAkhir : null, Q.ukur);
        bawah = w.firstElementChild; posisi(bawah); bawah.style.width = ''; bawah.style.height = '';
        lapis.insertBefore(bawah, daun); pasUkuran(bawah);
      }
    }
    if (!bawah) { if (habis) return; bersih(); return animasiBalik([L], [T], arah); }
    tandaiSemua();
    // bayangan lembar yang jatuh di halaman bawah, dekat punggung
    const jatuh = document.createElement('i'); jatuh.className = 'qk-jatuh'; posisi(jatuh);
    jatuh.style.background = `linear-gradient(${kanan ? 90 : 270}deg, rgba(40,25,8,.38), rgba(40,25,8,.12) 35%, transparent 75%)`;
    lapis.insertBefore(jatuh, daun);

    // 1) lembar dibalik 3D: paruh pertama halaman lama terangkat hingga tegak (90°),
    //    paruh kedua halaman tujuan rebah di sisi seberang. Setiap lembar padat (tidak tembus pandang).
    const t = Math.round(860 * kec), sp = 'perspective(1600px)';
    const naik = kanan ? -90 : 90, turun = kanan ? 90 : -90;
    const a1 = daun.animate([{ transform: `${sp} rotateY(0deg)` }, { transform: `${sp} rotateY(${naik}deg)` }], { duration: t / 2, easing: 'cubic-bezier(.12,0,.39,0)', fill: 'both' });
    gelapD.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t / 2, easing: 'ease-in', fill: 'both' });
    jatuh.animate([{ opacity: 0 }, { opacity: 1, offset: .7 }, { opacity: .55 }], { duration: t / 2, easing: 'ease-in', fill: 'both' });
    try { await a1.finished; } catch (e) {}
    if (batal()) return bersih();
    daun.style.visibility = 'hidden'; daunB.style.visibility = '';
    const a2 = daunB.animate([{ transform: `${sp} rotateY(${turun}deg)` }, { transform: `${sp} rotateY(0deg)` }], { duration: t / 2, easing: 'cubic-bezier(.61,1,.88,1)', fill: 'both' });
    gelapB.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t / 2, easing: 'ease-out', fill: 'both' });
    jatuh.animate([{ opacity: .55 }, { opacity: 0 }], { duration: t / 2, easing: 'ease-out', fill: 'both' });
    try { await a2.finished; } catch (e) {}
    if (batal()) return bersih();
    // lembar tujuan (daunB) tetap terlihat selama jeda; tanpa celah kosong = tanpa kedipan
    daun.remove(); jatuh.remove();
    if (batal()) return bersih();
    // 2) bentangan bergeser sehingga halaman tujuan masuk ke layar:
    //    halaman asli ditaruh tepat di tempat lembar tujuan, ditampilkan, baru lembar salinannya dilepas
    const G = Gd = { lama: bawah, baru: buka, ganjil: pBawah % 2 === 1, arah: -arah, jarak: r.width, dx: 0, lebih: sisaTepi(r, rP, -arah), tanpaPudar: true };
    posisiBentang(G, 0);
    buka.style.visibility = '';
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    daunB.remove();
    if (batal()) return bersih();
    G.punggung = buatPunggung(lapis, r, rP, G.ganjil);
    await jalankanBentang(G, G.arah * G.jarak, Math.round(720 * kec), true);
    bersih();
  }

  /**
   * Geser datar antar halaman dalam satu bentangan (mis. 7 → 8): seperti memindahkan pandangan
   * dari halaman kanan ke halaman kiri buku yang sedang terbuka. Berikutnya = bergeser ke kanan.
   */
  function animasiGeser(lama, baru, arah, kec) {
    kec = kec || 1;
    const pg = Q.el.querySelector('.qk-panggung'), rP = pg.getBoundingClientRect();
    const L = lama[0], B = baru[0]; if (!L || !B) return;
    const buka = B.closest('.qk-buka') || B;
    const lapis = document.createElement('div'); lapis.className = 'qk-geserlapis';
    L.el.style.cssText += `;left:${L.r.left - rP.left}px;top:${L.r.top - rP.top}px;margin:0`;
    lapis.appendChild(L.el); pg.appendChild(lapis);
    const ganjil = +(L.el.dataset.hal || 0) % 2 === 1;
    // halaman baru = buka (di tempatnya), halaman lama = salinan; dipetakan terbalik: baru bergerak dari sisi seberang
    const G = { lama: L.el, baru: buka, ganjil, arah, jarak: L.r.width, dx: 0, lebih: sisaTepi(L.r, rP, arah), munculPudar: true };
    G.punggung = buatPunggung(lapis, L.r, rP, ganjil);
    posisiBentang(G, 0);
    let selesai = false;
    const bersih = () => { if (selesai) return; selesai = true; ANIM.delete(bersih); G.henti = true; lapis.remove(); buka.style.transform = ''; buka.style.transformOrigin = ''; buka.style.opacity = ''; buka.style.willChange = ''; };
    ANIM.add(bersih);
    jalankanBentang(G, arah * G.jarak, Math.round(860 * kec), true).then(bersih, bersih);
    setTimeout(bersih, Math.round(860 * kec) + 60);
  }
  const satuBentang = (a, b) => Math.ceil(a / 2) === Math.ceil(b / 2);
  /* Dua halaman satu bentangan bergerak sebagai satu buku terbuka: menempel di punggung (tanpa celah),
     sedikit melengkung ke belakang di sisi luar ketika punggung lewat di tengah layar. */
  function posisiBentang(G, dx) {
    const p = Math.min(1, Math.abs(dx) / G.jarak), sudut = 9 * Math.sin(p * Math.PI);
    const tf = (x, kanan) => `perspective(1500px) translateX(${x.toFixed(2)}px) rotateY(${(kanan ? sudut : -sudut).toFixed(2)}deg)`;
    // halaman lama tetap menempel di punggung; menjelang akhir ia memudar perlahan (tidak hilang mendadak di tepi)
    const pudar = G.tanpaPudar || p <= 0.45 ? 1 : 1 - Math.pow((p - 0.45) / 0.55, 1.4);
    if (!G.wc) { G.wc = true; G.lama.style.willChange = G.baru.style.willChange = 'transform, opacity'; }
    G.lama.style.transformOrigin = G.ganjil ? 'left center' : 'right center';
    G.lama.style.transform = tf(dx, G.ganjil);
    G.lama.style.opacity = pudar < 0.999 ? Math.max(0, pudar).toFixed(3) : '';
    G.baru.style.transformOrigin = G.ganjil ? 'right center' : 'left center';
    G.baru.style.transform = tf(dx - G.arah * G.jarak, !G.ganjil);
    // mode geser: halaman yang masuk muncul perlahan (tidak tiba-tiba terlihat di tepi)
    if (G.munculPudar) { const m = Math.min(1, p / 0.5), o = m * m * (3 - 2 * m); G.baru.style.opacity = o < 0.999 ? o.toFixed(3) : ''; }
    if (G.punggung) G.punggung.style.transform = `translateX(${dx.toFixed(2)}px)`;
    G.dx = dx;
  }
  /** jarak tambahan agar halaman lama (lebar rH) keluar penuh dari panggung rP ke arah gerak */
  const sisaTepi = (rH, rP, arah) => Math.max(0, (arah > 0 ? rP.right - rH.right : rH.left - rP.left)) + 28;
  function buatPunggung(lapis, rH, rP, ganjil) {
    const g = document.createElement('div'); g.className = 'qk-punggung';
    g.style.left = ((ganjil ? rH.left : rH.right) - rP.left) + 'px';
    g.style.top = (rH.top - rP.top) + 'px'; g.style.height = rH.height + 'px';
    lapis.appendChild(g); return g;
  }
  // gerak halus berbasis waktu (ease-out), tanpa lompatan saat jari dilepas
  // kurva 'halus': mulai pelan, melaju lembut, lalu melambat (untuk tombol & setelah flip);
  // tanpa kurva: lanjutan dari jari yang dilepas (sudah bergerak, jadi cukup melambat perlahan)
  function jalankanBentang(G, ke, lama, halus) {
    const dari = G.dx || 0, mulai = performance.now();
    lama = lama || Math.round(380 + 420 * Math.min(1, Math.abs(ke - dari) / G.jarak));
    const ease = halus ? (t) => (1 - Math.cos(Math.PI * t)) / 2
      : (t) => 1 - Math.pow(1 - t, 2.2);
    return new Promise((ok) => {
      const langkah = (n) => {
        if (G.henti) return ok();
        const t = Math.min(1, (n - mulai) / lama);
        posisiBentang(G, dari + (ke - dari) * ease(t));
        if (t < 1) requestAnimationFrame(langkah); else ok();
      };
      requestAnimationFrame(langkah);
    });
  }

  /* ---------- geser real-time dengan jari (HP, satu halaman) ---------- */
  function pasangSeret(pg) {
    let S = null;
    const halSkrg = () => Q.el.querySelector('.qk-buka');
    const siapkan = (arah) => {
      if (S.lapis) { S.lapis.remove(); S.lapis = null; }
      S.G = null; S.el = null; const b0 = halSkrg(); b0.style.transform = ''; b0.style.transformOrigin = ''; b0.style.filter = ''; b0.style.opacity = ''; b0.style.willChange = '';
      S.arah = arah; S.tujuan = Q.hal + arah;
      S.mode = 'tahan';
      if (Q.tata.dua) { S.mode = 'balik'; return; }
      if (S.tujuan < 1 || S.tujuan > TOTAL_HAL) { S.mode = 'tepi'; return; }
      if (!satuBentang(Q.hal, S.tujuan)) { S.mode = 'balik'; return; }
      const d = siapHal.get(S.tujuan);
      if (!d || !fontOk.has(S.tujuan) || !Q.gaya) { S.mode = 'balik'; return; }
      const rH = S.rH; if (!rH) { S.mode = 'balik'; return; }
      const rP = pg.getBoundingClientRect();
      const sblm = siapHal.get(S.tujuan - 1);
      const lapis = document.createElement('div'); lapis.className = 'qk-geserlapis';
      lapis.innerHTML = htmlHal(d, kelasHal(S.tujuan, 1, 0), Q.gaya, sblm ? sblm.rubAkhir : null, Q.ukur);
      pg.appendChild(lapis);
      const el = lapis.firstElementChild;
      el.style.left = (rH.left - rP.left) + 'px'; el.style.top = (rH.top - rP.top) + 'px';
      pasUkuran(el); requestAnimationFrame(() => { if (S && S.lapis === lapis) tandaiSemua(); });
      const ganjil = Q.hal % 2 === 1;
      S.G = { lama: halSkrg(), baru: el, ganjil, arah, jarak: rH.width, dx: 0, lebih: sisaTepi(rH, rP, arah), munculPudar: true };
      S.G.punggung = buatPunggung(lapis, rH, rP, ganjil);
      S.lapis = lapis; S.el = el; S.jarak = rH.width; S.mode = 'geser';
    };
    const gerak = (dx, transisi) => {
      const b = halSkrg();
      if (S && S.G && S.mode === 'geser') { b.style.transition = 'none'; posisiBentang(S.G, dx); return; }
      const tr = transisi ? 'transform .3s cubic-bezier(.22,.8,.24,1)' : 'none';
      b.style.transition = tr; b.style.transform = dx ? `translateX(${dx}px)` : '';
    };
    pg.addEventListener('touchstart', (e) => {
      if ((Q.zoom && Q.zoom.on) || e.touches.length !== 1 || e.target.closest('.qk-rentang,.qk-nav,.qk-menu') || (S && S.sibuk)) { if (S && !S.sibuk) S = null; return; }
      S = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, t0: Date.now(), arah: 0, mode: null, dx: 0 };
    }, { passive: true });
    pg.addEventListener('touchmove', (e) => {
      if (!S || S.sibuk || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - S.x0, dy = e.touches[0].clientY - S.y0;
      if (!S.mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) < Math.abs(dy) * 1.2) { S = null; return; }
        tutupMenu(); hentikanAnim();
        const h0 = halSkrg().querySelector('.qk-hal'); S.rH = h0 ? h0.getBoundingClientRect() : null;
      }
      const arah = dx > 0 ? 1 : -1;   // jari ke kanan = halaman berikutnya (mushaf dibuka dari kanan)
      if (arah !== S.arah) siapkan(arah);
      S.dx = dx;
      if (S.mode === 'geser') gerak(dx);
      // halaman lain bentangan & tepi: mushaf diam (tidak ikut jari), dibalik setelah jari dilepas
    }, { passive: true });
    const lepas = async () => {
      if (!S || !S.mode || S.sibuk) { S = null; return; }
      const z = S; z.sibuk = true; Q.baruSeret = Date.now();
      const dt = Math.max(1, Date.now() - z.t0), v = Math.abs(z.dx) / dt;
      const cukup = Math.abs(z.dx) > 70 || (v > 0.45 && Math.abs(z.dx) > 30);
      if (z.mode === 'geser') {
        const jadi = Math.abs(z.dx) > z.jarak * 0.22 || (v > 0.45 && Math.abs(z.dx) > 30);
        const sisa = Math.abs((jadi ? z.arah * z.jarak : 0) - z.dx) / z.jarak;
        await jalankanBentang(z.G, jadi ? z.arah * z.jarak : 0, Math.round(220 + 300 * Math.min(1, sisa)));
        if (jadi) { await tampilkan(z.tujuan, { diam: true }); }
        const b = halSkrg(); b.style.transition = 'none'; b.style.transform = ''; b.style.transformOrigin = ''; b.style.filter = ''; b.style.opacity = ''; b.style.willChange = '';
        if (z.lapis) z.lapis.remove();
        if (!jadi) tandaiSemua();
      } else {
        const b = halSkrg(); b.style.transition = 'transform .2s ease'; b.style.transform = '';
        if (cukup && z.mode === 'balik') { b.style.transition = ''; balik(z.arah, v <= 0.9 ? 1 : Math.max(0.55, 1 - 0.45 * (v - 0.9) / 1.4)); }
      }
      if (S === z) S = null;
    };
    pg.addEventListener('touchend', lepas, { passive: true });
    pg.addEventListener('touchcancel', lepas, { passive: true });
  }

  /* ---------- 1.0.31: Perbesar (untuk mata plus): geser manual & ikuti kata saat murottal ---------- */
  const ZM_KUNCI = 'kekal-perbesar', ZM_TINGKAT = [1.5, 1.75, 2, 2.5, 3, 4, 5, 6];
  function zmBaca() {
    let z = {}; try { z = JSON.parse(localStorage.getItem(ZM_KUNCI) || '{}') || {}; } catch (e) {}
    return { on: !!z.on, s: ZM_TINGKAT.includes(z.s) ? z.s : 2, ikut: z.ikut !== false, x: 0, y: 0, tahan: 0 };
  }
  function zmSimpan() { try { localStorage.setItem(ZM_KUNCI, JSON.stringify({ on: Q.zoom.on, s: Q.zoom.s, ikut: Q.zoom.ikut })); } catch (e) {} }
  const zmEl = () => ({ pg: Q.el.querySelector('.qk-panggung'), b: Q.el.querySelector('.qk-buka') });
  /** posisi di layar (relatif panggung) = offset + geser + skala × titik halaman; halaman selalu menutupi layar */
  function zmBatas(x, y) {
    const { pg, b } = zmEl(), s = Q.zoom.s;
    const kl = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
    return [kl(x, pg.clientWidth - b.offsetLeft - s * b.offsetWidth, -b.offsetLeft), kl(y, pg.clientHeight - b.offsetTop - s * b.offsetHeight, -b.offsetTop)];
  }
  function zmTerap(halus) {
    if (!Q || !Q.el || !Q.zoom) return;
    const { b } = zmEl(); if (!b) return;
    const on = Q.zoom.on;
    Q.el.classList.toggle('zoom', on);
    const bar = Q.el.querySelector('.qk-zbar'); if (bar) bar.hidden = !on;
    const tb = Q.el.querySelector('[data-qk="perbesar"].qk-zm-tb'); if (tb) { tb.classList.toggle('on', on); tb.setAttribute('aria-pressed', on); }
    if (!on) { b.style.transition = ''; b.style.transform = ''; return; }
    [Q.zoom.x, Q.zoom.y] = zmBatas(Q.zoom.x, Q.zoom.y);
    b.style.transition = halus ? 'transform .45s cubic-bezier(.2,.8,.25,1)' : 'none';
    b.style.transform = `translate(${Q.zoom.x.toFixed(1)}px,${Q.zoom.y.toFixed(1)}px) scale(${Q.zoom.s})`;
    if (Q.tw) twLukisSelama(halus ? 520 : 0);
    if (bar) {
      bar.querySelector('output').textContent = Math.round(Q.zoom.s * 100) + '%';
      bar.querySelector('[data-qk="zm-kurang"]').disabled = Q.zoom.s <= ZM_TINGKAT[0];
      bar.querySelector('[data-qk="zm-tambah"]').disabled = Q.zoom.s >= ZM_TINGKAT[ZM_TINGKAT.length - 1];
      const ik_ = bar.querySelector('.ikut'); ik_.classList.toggle('on', Q.zoom.ikut); ik_.setAttribute('aria-pressed', Q.zoom.ikut);
    }
  }
  /** halaman baru: mulai dari kanan atas (awal membaca) */
  function zmAwalHal() {
    const { pg, b } = zmEl(), s = Q.zoom.s;
    Q.zoom.x = pg.clientWidth - b.offsetLeft - s * b.offsetWidth; Q.zoom.y = -b.offsetTop;
    zmTerap(false);
  }
  /** kata/elemen dibawa ke tengah layar */
  function zmFokus(el, halus) {
    const { pg, b } = zmEl(); if (!el || !b.contains(el)) return;
    const s = Q.zoom.s, rb = b.getBoundingClientRect(), re = el.getBoundingClientRect();
    const px = (re.left + re.width / 2 - rb.left) / s, py = (re.top + re.height / 2 - rb.top) / s;
    Q.zoom.x = pg.clientWidth / 2 - b.offsetLeft - s * px; Q.zoom.y = pg.clientHeight * 0.42 - b.offsetTop - s * py;
    zmTerap(halus);
  }
  /** saat murottal: tampilan bergeser hanya bila kata yang dibaca keluar dari area tengah (gerak sedikit, hemat daya) */
  /** kata yang sedang/terakhir diucapkan saat penguji hafalan mendengarkan (null bila penguji tidak aktif) */
  function zmKataUji() {
    const U = Q && Q.uji; if (!U || !U.aktif || !U.W || !U.W.length || U.D == null) return null;
    let el = null;
    for (const w of U.W) { if (w.end || !w.el) continue; if (w.c0 < U.D - 1e-6) el = w.el; else break; }
    if (!el && U.awal != null) { const i = ujiKataBerikut(0); el = i != null && U.W[i] ? U.W[i].el : null; }
    return el && el.isConnected ? el : null;
  }
  function zmIkut(paksa) {
    if (!Q || !Q.zoom || !Q.zoom.on || !Q.zoom.ikut) return;
    const ujiEl = zmKataUji();
    if (!ujiEl && (!Q.putar || Q.dijeda)) return;
    if (!paksa && Q.zoom.tahan && Date.now() < Q.zoom.tahan) return;
    const el = ujiEl || Q.el.querySelector('.qk-buka .qk-k.main-kata') || Q.el.querySelector('.qk-buka .qk-k.main'); if (!el) return;
    const p = Q.el.querySelector('.qk-panggung').getBoundingClientRect(), r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!paksa && cx > p.left + p.width * 0.16 && cx < p.right - p.width * 0.16 && cy > p.top + p.height * 0.18 && cy < p.bottom - p.height * 0.24) return;
    zmFokus(el, true);
  }
  function zmUbah(arah) {
    const i = ZM_TINGKAT.indexOf(Q.zoom.s), j = Math.max(0, Math.min(ZM_TINGKAT.length - 1, i + arah)); if (j === i) return;
    const { pg, b } = zmEl(), s0 = Q.zoom.s;
    const cx = (pg.clientWidth / 2 - b.offsetLeft - Q.zoom.x) / s0, cy = (pg.clientHeight / 2 - b.offsetTop - Q.zoom.y) / s0;
    Q.zoom.s = ZM_TINGKAT[j];
    Q.zoom.x = pg.clientWidth / 2 - b.offsetLeft - Q.zoom.s * cx; Q.zoom.y = pg.clientHeight / 2 - b.offsetTop - Q.zoom.s * cy;
    zmTerap(true); zmSimpan();
    if (Q.tw) setTimeout(() => twSiapkan(false), 480);
  }
  /** geser manual dengan jari / tetikus; roda tetikus & trackpad juga menggeser */
  function pasangZoomSeret(pg) {
    let G = null;
    pg.addEventListener('pointerdown', (e) => {
      if (!Q.zoom.on || e.target.closest('.qk-zbar,.qk-nav,.qk-rentang,.qk-menu,.qk-at,.qk-twbar,.qk-tw-bilah,.qk-tw-cincin,.qk-penuh-x,button,a,input,label,select') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      G = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: Q.zoom.x, y: Q.zoom.y, gerak: false };
    });
    pg.addEventListener('pointermove', (e) => {
      if (!G || e.pointerId !== G.id) return;
      const dx = e.clientX - G.x0, dy = e.clientY - G.y0;
      if (!G.gerak) { if (Math.hypot(dx, dy) < 8) return; G.gerak = true; try { pg.setPointerCapture(G.id); } catch (er) {} pg.classList.add('seret'); tutupMenu(); }
      Q.zoom.x = G.x + dx; Q.zoom.y = G.y + dy; Q.zoom.tahan = Date.now() + 6000;   // jeda mengikuti bacaan sejenak setelah digeser manual
      zmTerap(false);
    });
    const lepas = (e) => { if (!G || e.pointerId !== G.id) return; if (G.gerak) { Q.baruSeret = Date.now(); pg.classList.remove('seret'); } G = null; };
    pg.addEventListener('pointerup', lepas); pg.addEventListener('pointercancel', lepas);
    pg.addEventListener('wheel', (e) => {
      if (!Q.zoom.on || e.ctrlKey) return;
      e.preventDefault(); Q.zoom.x -= e.deltaX; Q.zoom.y -= e.deltaY; Q.zoom.tahan = Date.now() + 6000; zmTerap(false);
    }, { passive: false });
  }

  /* =====================================================================
   * 1.0.35 — LATIHAN MENULIS AYAT (di atas Perbesar)
   * Huruf ayat menjadi panduan abu-abu, pengguna menebalinya dengan tinta hitam.
   * Penilaian berjalan di perangkat: bentuk huruf digambar ulang dari font halaman,
   * lalu dibandingkan dengan coretan (cakupan × ketepatan). Coretan & nilai tidak
   * dikirim ke mana pun; yang disimpan hanya ayat terakhir yang ditulis.
   * ===================================================================== */
  const TW_KUNCI = 'kekal-tulis', TW_INGAT = 'kekal-tulis-ingat', TW_PENA = 0.085, TW_CAK = 0.97, TW_TEP = 0.9;
  const TW_CSS = `
  .qk.tulis .qk-buka .qk-k{color:rgba(70,52,30,.12)!important;background:none!important;box-shadow:none!important;cursor:default}
  .qk.tulis .qk-buka .qk-k.tw-t{color:#c2b49a!important}
  .qk.tulis .qk-buka .qk-sambung,.qk.tulis .qk-buka .qk-blok{display:none!important}
  .qk.tulis .qk-nav,.qk.tulis .qk-rentang,.qk.tulis .qk-zbar .ikut,.qk.tulis .qk-zbar .ikut+i.pisah{display:none!important}
  .qk-isi canvas.qk-tw-umpan{position:absolute;left:0;top:0;width:100%;height:100%;z-index:6}
  .qk-panggung>canvas.qk-tw{position:absolute;left:0;top:0;width:100%;height:100%;z-index:20;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
  /* huruf ayat tidak bisa diseleksi (mengganggu saat menulis & tidak berguna: salin lewat menu ayat) */
  .qk-isi,.qk-isi *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .qk.tulis,.qk.tulis *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
  .qk.tulis .qk-zbar,.qk.tulis .qk-tw-bilah,.qk.tulis .qk-twbar,.qk.tulis>.qk-penuh-x{transition:opacity .25s ease,visibility .25s}
  .qk.tw-gores .qk-zbar,.qk.tw-gores .qk-tw-bilah,.qk.tw-gores .qk-twbar,.qk.tw-gores>.qk-penuh-x{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s ease,visibility .12s}
  .qk-panggung>canvas.qk-tw-konfeti{position:absolute;left:0;top:0;width:100%;height:100%;z-index:29;pointer-events:none}
  .qk-panggung>canvas.qk-tw-aktif{position:absolute;left:0;top:0;width:100%;height:100%;z-index:21;pointer-events:none}
  .qk-tw-kursor{position:absolute;z-index:22;pointer-events:none;box-sizing:border-box;border-radius:50%;background:var(--w);opacity:.38;box-shadow:0 0 0 1.5px rgba(255,255,255,.95),0 0 0 2.5px rgba(60,40,15,.55);transition:width .12s,height .12s}
  .qk-tw-kursor.pena{opacity:.5}
  .qk-tw-kursor.kal{border-radius:2px}
  .qk-tw-kursor[hidden]{display:none}
  .qk-tw-kursor.hapus{background:rgba(255,255,255,.35);opacity:1;border:1.5px dashed rgba(60,40,15,.75);box-shadow:0 0 0 1px rgba(255,255,255,.9)}
  .qk-tw-kursor.hapus.obj{border-style:solid;border-color:#c2410c;background:rgba(234,88,12,.12)}
  .qk-tw-bilah .ab.hapus .mini{position:absolute;right:1px;bottom:1px;width:15px;height:15px;border-radius:5px;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 1px #e3d5b8}
  .qk-tw-bilah .ab.hapus .mini .qk-ik{width:11px;height:11px}
  .qk-tw-bilah .ab.hapus.on{background:#5a3b1c;color:#fff}
  .qk-tw-bilah .ab.hapus.on .mini{color:#5a3b1c}
  .qk-tw-bilah.mode-hapus .ab.kuas{background:#f5ecdb;color:#5a3b1c}
  .qk-tw-pop .hapus-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .qk-tw-pop .hapus-grid button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px 8px;border:1.5px solid #eadcbf;border-radius:14px;background:#fff;color:#5a3b1c;font:inherit;font-size:12px;font-weight:800;cursor:pointer;text-align:center}
  .qk-tw-pop .hapus-grid button .qk-ik{width:24px;height:24px}
  .qk-tw-pop .hapus-grid button small{font-size:10.5px;font-weight:600;color:#8a6d45;line-height:1.3}
  .qk-tw-pop .hapus-grid button[aria-pressed="true"]{border-color:#5a3b1c;background:#f5ecdb;box-shadow:0 3px 0 #d9c39a}
  .qk-tw-cincin .pil button.hps.on{background:#5a3b1c;color:#fff}
  .qk-tw-bilah{--bw:48px;position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:30;width:var(--bw);box-sizing:border-box;padding:8px 0;display:flex;flex-direction:column;align-items:center;gap:7px;border-radius:24px;background:rgba(255,253,248,.9);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border:1px solid #e3d5b8;box-shadow:0 14px 32px -16px rgba(60,40,10,.55);touch-action:none;-webkit-user-select:none;user-select:none}
  .qk-tw-bilah[data-sisi="kanan"]{left:auto;right:10px}
  .qk-tw-bilah .ab{position:relative;width:38px;height:38px;padding:0;border:0;border-radius:13px;background:transparent;color:#5a3b1c;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,transform .15s,box-shadow .15s}
  .qk-tw-bilah .ab .qk-ik{width:20px;height:20px}
  .qk-tw-bilah .ab.kecil{height:28px;color:#8a6d45}
  .qk-tw-bilah .ab.kecil .qk-ik{width:16px;height:16px}
  .qk-tw-bilah .ab.kuas{background:#5a3b1c;color:#fff}
  .qk-tw-bilah .ab.warna i{width:24px;height:24px;border-radius:50%;box-shadow:0 0 0 2.5px #fff,0 0 0 3.5px #d8c59f}
  .qk-tw-bilah .ab.sudut{flex-direction:column;gap:2px;height:42px;background:#f5ecdb}
  .qk-tw-bilah .ab.sudut i{width:18px;height:5px;border-radius:2px;background:currentColor;transform:rotate(var(--sd,-40deg));transition:transform .15s}
  .qk-tw-bilah .ab.sudut b{font-size:10.5px;line-height:1;font-weight:800}
  .qk-tw-bilah:not(.kaligrafi) .ab.sudut{display:none}
  .qk-tw-bilah .ikon-stabil{display:grid;place-items:center;color:#2f6b4f;margin-bottom:-4px}
  .qk-tw-bilah .ikon-stabil .qk-ik{width:18px;height:18px}
  .qk-tw-bilah .vg{position:relative;width:100%;height:112px;display:flex;justify-content:center;cursor:ns-resize;outline:none;touch-action:none}
  .qk-tw-bilah .vg .rel{position:relative;width:14px;height:100%;border-radius:99px;background:#efe3cb;overflow:hidden}
  .qk-tw-bilah .vg.tebal .rel{width:20px;border-radius:6px;clip-path:polygon(8% 0,92% 0,62% 100%,38% 100%)}
  .qk-tw-bilah .vg .isi{position:absolute;left:0;right:0;bottom:0;height:calc(var(--v,.5)*100%);background:linear-gradient(0deg,#a77b46,#5a3b1c)}
  .qk-tw-bilah .vg.stabil .isi{background:linear-gradient(0deg,#7cc2a2,#2f6b4f)}
  .qk-tw-bilah .vg .pg{position:absolute;left:50%;bottom:calc(var(--v,.5)*(100% - 14px));width:34px;height:14px;margin-left:-17px;border-radius:99px;background:#fff;box-shadow:0 2px 8px rgba(60,40,10,.3),inset 0 0 0 2px #5a3b1c;pointer-events:none;transition:transform .12s}
  .qk-tw-bilah .vg.stabil .pg{box-shadow:0 2px 8px rgba(60,40,10,.3),inset 0 0 0 2px #2f6b4f}
  .qk-tw-bilah .vg.geser .pg,.qk-tw-bilah .vg:focus-visible .pg{transform:scale(1.18)}
  .qk-tw-bilah .vg:focus-visible .rel{box-shadow:0 0 0 3px var(--qk-emas,#c8a046)}
  .qk-tw-bilah .gel{position:absolute;left:calc(100% + 10px);top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:8px;padding:8px 13px;min-height:40px;box-sizing:border-box;border-radius:16px;background:rgba(43,29,14,.88);color:#fff;white-space:nowrap;pointer-events:none;font-size:13px;box-shadow:0 10px 24px -10px rgba(43,29,14,.7)}
  .qk-tw-bilah .gel .qk-ik{width:18px;height:18px}
  .qk-tw-bilah .gel .titik{display:block;border-radius:50%;background:#e9d7b4;flex:none}
  .qk-tw-bilah[data-sisi="kanan"] .gel,.qk-tw-bilah[data-sisi="kanan"] .qk-tw-pop{left:auto;right:calc(100% + 10px)}
  .qk-tw-bilah .gel[hidden],.qk-tw-pop[hidden]{display:none}
  .qk-tw-pop{position:absolute;left:calc(100% + 10px);top:0;width:268px;max-width:calc(100vw - 90px);box-sizing:border-box;padding:12px;border-radius:18px;background:#fffdf8;border:1px solid #e3d5b8;box-shadow:0 18px 40px -16px rgba(60,40,10,.55);display:flex;flex-direction:column;gap:10px;color:#2b1d0e;font-size:13px;touch-action:manipulation;animation:qkTwPop .16s ease-out}
  @keyframes qkTwPop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
  .qk-tw-pop .jd{font-weight:800;font-size:13.5px;color:#5a3b1c}
  .qk-tw-pop .jd.kecil{font-size:11.5px;color:#8a6d45;margin-bottom:-4px}
  .qk-tw-pop .kuas-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .qk-tw-pop .kuas-grid button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 2px 7px;border:1.5px solid #eadcbf;border-radius:14px;background:#fff;color:#5a3b1c;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer;transition:transform .15s,border-color .15s,background .15s,box-shadow .15s}
  .qk-tw-pop .kuas-grid button .qk-ik{width:22px;height:22px}
  .qk-tw-pop .kuas-grid button,.qk-tw-pop .lain{position:relative}
  .qk-tw-pop .qk-kunci{position:absolute;top:4px;right:4px;width:15px;height:15px;padding:2px;border-radius:50%;background:#fff;color:#8a6a3c;box-shadow:0 0 0 1px #eadcbf;pointer-events:none}
  .qk-tw-pop .krayon button .qk-kunci{top:auto;bottom:-1px;right:50%;margin-right:-17px;width:15px;height:15px;filter:none}
  .qk-tw-pop .kuas-grid button[aria-pressed="true"]{border-color:#5a3b1c;background:#f5ecdb;box-shadow:0 3px 0 #d9c39a}
  .qk-tw-pop .krayon{display:grid;grid-template-columns:repeat(7,1fr);gap:4px 3px;padding:10px 6px 8px;border-radius:14px;background:#fbf6ea;border:1.5px dashed #e6d4b0}
  .qk-tw-pop .krayon button{position:relative;height:46px;padding:0;border:0;background:none;cursor:pointer;transition:transform .18s cubic-bezier(.3,1.6,.5,1)}
  .qk-tw-pop .krayon button svg{width:100%;height:100%;display:block;filter:drop-shadow(0 1.5px 1px rgba(60,40,10,.18))}
  .qk-tw-pop .krayon button[aria-pressed="true"]{transform:translateY(-7px) scale(1.06)}
  .qk-tw-pop .krayon button[aria-pressed="true"]::after{content:'';position:absolute;left:50%;bottom:-8px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#5a3b1c}
  .qk-tw-pop .bulat{display:flex;flex-wrap:wrap;gap:7px}
  .qk-tw-pop .bulat button{width:26px;height:26px;border-radius:50%;border:0;padding:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
  .qk-tw-pop .bulat button[aria-pressed="true"]{box-shadow:0 0 0 2px #fff,0 0 0 4px #5a3b1c}
  .qk-tw-pop .lain{display:flex;align-items:center;justify-content:center;gap:7px;height:36px;border:0;border-radius:12px;background:#f5ecdb;color:#5a3b1c;font:inherit;font-weight:800;cursor:pointer}
  .qk-tw-pop .lain .qk-ik{width:17px;height:17px}
  .qk-tw-pop .catat{font-size:11.5px;line-height:1.45;color:#7a5a2c;padding:8px 10px;border-radius:12px;background:#fbf6ea}
  .qk-tw-pop .catat b{color:#5a3b1c}
  .qk-tw-pop .saklar{display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer}
  .qk-tw-pop .saklar input{width:18px;height:18px;accent-color:#5a3b1c;flex:none;margin:0}
  .qk-tw-pop small{color:#8a6d45;font-size:11.5px;line-height:1.4}
  .qk-tw-pop .sudut-baris{display:flex;align-items:center;gap:8px}
  .qk-tw-pop .sudut-baris button{width:36px;height:36px;border:0;border-radius:12px;background:#f5ecdb;color:#5a3b1c;font-size:19px;font-weight:800;cursor:pointer}
  .qk-tw-pop .sudut-baris b{min-width:42px;text-align:center;font-size:16px;color:#5a3b1c}
  .qk-tw-pop .nib,.qk-tw-cincin .nib{position:relative;flex:1;height:36px;display:grid;place-items:center}
  .qk-tw-pop .nib i,.qk-tw-cincin .nib i{width:30px;height:7px;border-radius:2px;background:linear-gradient(90deg,#2b1d0e,#8a5a2b);transform:rotate(var(--sd,-40deg));transition:transform .1s}
  .qk-tw-pop input[type=range]{width:100%;accent-color:#5a3b1c;margin:0}
  .qk-tw-cincin{position:absolute;z-index:32;width:244px;height:244px;margin:-122px 0 0 -122px;transform:scale(.6);opacity:0;transition:transform .2s cubic-bezier(.3,1.5,.5,1),opacity .15s;touch-action:manipulation;-webkit-user-select:none;user-select:none}
  .qk-tw-cincin.tampil{transform:none;opacity:1}
  .qk-tw-cincin>svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 14px 22px rgba(60,40,10,.32))}
  .qk-tw-cincin .sg{cursor:pointer}
  .qk-tw-cincin .sg>path{fill:rgba(255,253,248,.96);stroke:#e3d5b8;stroke-width:1;transition:fill .15s}
  .qk-tw-cincin .sg.kuas>path{fill:rgba(247,239,223,.97)}
  .qk-tw-cincin .sg .ik{fill:none;stroke:#5a3b1c;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .qk-tw-cincin .sg circle{stroke:#fff;stroke-width:2.5;transition:r .15s}
  .qk-tw-cincin .sg:hover>path,.qk-tw-cincin .sg:focus>path{fill:#f1e3c6}
  .qk-tw-cincin .sg:hover circle{r:13}
  .qk-tw-cincin .sg.on>path{fill:#5a3b1c;stroke:#5a3b1c}
  .qk-tw-cincin .sg.on .ik{stroke:#fff}
  .qk-tw-cincin .tengah{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border:0;border-radius:50%;background:#fffdf8;color:#5a3b1c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:inherit;cursor:pointer;box-shadow:inset 0 0 0 1px #e3d5b8;transition:background .15s,transform .15s}
  .qk-tw-cincin .tengah .qk-ik{width:22px;height:22px}
  .qk-tw-cincin .tengah small{max-width:74px;font-size:10.5px;font-weight:800;line-height:1.15;text-align:center;color:#8a6d45}
  .qk-tw-cincin .tengah:hover{background:#f5ecdb;transform:scale(1.05)}
  .qk-tw-cincin .pil{position:absolute;left:50%;top:calc(100% + 6px);transform:translateX(-50%);display:flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:rgba(255,253,248,.97);border:1px solid #e3d5b8;box-shadow:0 10px 22px -12px rgba(60,40,10,.5);white-space:nowrap}
  .qk-tw-cincin .pil button{width:34px;height:34px;padding:0;border:0;border-radius:50%;background:transparent;color:#5a3b1c;font:inherit;font-size:18px;font-weight:800;cursor:pointer;display:grid;place-items:center;transition:background .15s}
  .qk-tw-cincin .pil button:hover{background:#f5ecdb}
  .qk-tw-cincin .pil button .qk-ik{width:18px;height:18px}
  .qk-tw-cincin .pil>i{width:1px;height:20px;background:#e3d5b8;margin:0 2px}
  .qk-tw-cincin .pil .tb{width:22px;height:22px;display:grid;place-items:center}
  .qk-tw-cincin .pil .tb span{display:block;border-radius:50%}
  .qk-tw-cincin .pil .nib{flex:none;width:30px;height:30px}
  .qk-tw-cincin .pil .nib i{width:20px;height:5px}
  .qk-tw-cincin .pil b{font-size:12px;color:#5a3b1c;min-width:30px;text-align:center}
  @media (hover:hover){.qk-tw-bilah .ab:hover{background:#f5ecdb;transform:translateY(-1px)}.qk-tw-bilah .ab.kuas:hover{background:#6e4a25}.qk-tw-pop .kuas-grid button:hover{transform:translateY(-2px);border-color:#c9a978}.qk-tw-pop .krayon button:hover{transform:translateY(-4px)}}
  .qk-tw-bilah .ab.buka{box-shadow:0 0 0 2.5px var(--qk-emas,#c8a046)}
  @media (max-width:520px){.qk-tw-bilah{--bw:42px;left:6px;gap:5px;padding:6px 0}.qk-tw-bilah[data-sisi="kanan"]{right:6px}.qk-tw-bilah .ab{width:34px;height:34px}.qk-tw-bilah .vg{height:76px}.qk-tw-pop{width:236px}.qk-tw-pop .krayon{grid-template-columns:repeat(5,1fr)}}
  @media (max-height:560px){.qk-tw-bilah .vg{height:64px}.qk-tw-bilah .ikon-stabil{display:none}}
  @media (prefers-reduced-motion:reduce){.qk-tw-cincin,.qk-tw-bilah .vg .pg,.qk-tw-pop{transition:none;animation:none}}
  .qk-isi canvas.qk-tw-umpan{z-index:5;pointer-events:none;image-rendering:auto;opacity:.85}
  .qk-twbar{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:31;width:min(470px,calc(100% - 14px));display:flex;flex-direction:column;gap:6px;padding:7px;border-radius:18px;background:rgba(255,253,248,.97);border:1px solid #e3d5b8;box-shadow:0 14px 32px -14px rgba(60,40,15,.6);touch-action:manipulation;font-size:13px;color:#3b2512}
  .qk-twbar .b1,.qk-twbar .b2{display:flex;align-items:center;gap:5px}
  .qk-twbar button{height:38px;min-width:38px;padding:0 10px;border:0;border-radius:999px;background:#f5ecdb;color:#5a3b1c;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:800;cursor:pointer;white-space:nowrap}
  .qk-twbar button .qk-ik{width:17px;height:17px;flex:none}
  .qk-twbar button:disabled{opacity:.4;cursor:default}
  .qk-twbar .lbl{flex:1;min-width:0;text-align:center;line-height:1.2}
  .qk-twbar .lbl b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-twbar .lbl small{display:block;font-size:11px;color:#8a6d45;font-weight:600}
  .qk-twbar .mode{display:inline-flex;padding:3px;border-radius:999px;background:#f5ecdb;flex:none}
  .qk-twbar .mode button{height:30px;min-width:0;padding:0 10px;background:none;font-size:12px}
  .qk-twbar .mode button.on{background:#5a3b1c;color:#fff}
  .qk-twbar .b2 button{flex:1;padding:0 8px}
  .qk-twbar .b2 .utama{flex:1.4;background:#5a3b1c;color:#fff}
  .qk-twbar .hasil{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:#fbf6ea;border:1px solid #eadcbf}
  .qk-twbar .hasil[hidden]{display:none}
  .qk-twbar .hasil .angka{--c:#b45309;--r:#f59e0b;position:relative;flex:none;width:58px;height:58px;border-radius:50%;background:conic-gradient(var(--r) calc(var(--p,0) * 1%),rgba(120,90,50,.18) 0)}
  .qk-twbar .hasil .angka span{position:absolute;inset:5px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:900;color:#fff;background:var(--c);font-variant-numeric:tabular-nums;transition:background .3s}
  .qk-twbar .hasil .angka.sedang{--c:#a16207;--r:#f0bf45}.qk-twbar .hasil .angka.baik{--c:#2f6b4f;--r:#5fd3a0}
  .qk-twbar .hasil .angka.tuntas{animation:qkTwPop2 .45s cubic-bezier(.3,1.6,.5,1)}
  .qk-twbar .hasil .angka.sempurna{box-shadow:0 0 0 0 rgba(95,211,160,.55);animation:qkTwPop2 .45s cubic-bezier(.3,1.6,.5,1),qkTwDenyut 1.6s ease-out .45s 3}
  @keyframes qkTwPop2{0%{transform:scale(1)}45%{transform:scale(1.14)}100%{transform:scale(1)}}
  @keyframes qkTwDenyut{0%{box-shadow:0 0 0 0 rgba(95,211,160,.55)}100%{box-shadow:0 0 0 14px rgba(95,211,160,0)}}
  .qk-twbar .hasil .pesan{opacity:0;transform:translateY(3px);transition:opacity .35s ease,transform .35s ease}
  .qk-twbar .hasil.tuntas .pesan{opacity:1;transform:none}
  .qk-twbar .hasil .ukur{display:flex;align-items:center;gap:8px;margin-top:3px;font-size:11.5px;color:#7a5a2c}
  .qk-twbar .hasil .ukur span{flex:none;width:104px;white-space:nowrap}
  .qk-twbar .hasil .ukur em{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}
  .qk-twbar .hasil .ukur>i{flex:1;height:6px;border-radius:99px;background:rgba(120,90,50,.16);overflow:hidden;display:block;width:auto;margin:0}
  .qk-twbar .hasil .ukur s{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#c8a046,#5fd3a0);text-decoration:none}
  .qk-twbar .hasil .ket{margin-top:4px}
  @media (prefers-reduced-motion:reduce){.qk-twbar .hasil .angka,.qk-twbar .hasil .pesan{animation:none!important;transition:none}}
  .qk-twbar .hasil .rinci{flex:1;min-width:0;line-height:1.35}
  .qk-twbar .hasil .rinci b{display:block;font-size:13px}
  .qk-twbar .hasil .rinci small{display:block;font-size:11.5px;color:#7a5a2c}
  .qk-twbar .hasil .rinci i{display:inline-block;width:9px;height:9px;border-radius:2px;margin:0 3px 0 6px;vertical-align:-1px}
  .qk-twbar .hasil .x{height:30px;min-width:30px;padding:0;background:none}
  .qk.penuh .qk-twbar{background:rgba(24,17,10,.94);border-color:rgba(200,160,106,.26);color:#f3e6cc}
  .qk.penuh .qk-twbar button{background:rgba(255,255,255,.08);color:#f3e6cc}.qk.penuh .qk-twbar .b2 .utama,.qk.penuh .qk-twbar .mode button.on{background:#c8a06a;color:#1c140c}
  .qk.penuh .qk-twbar .mode{background:rgba(255,255,255,.08)}.qk.penuh .qk-twbar .lbl small{color:#c8a06a}
  .qk.penuh .qk-twbar .hasil{background:rgba(255,255,255,.06);border-color:rgba(200,160,106,.25)}.qk.penuh .qk-twbar .hasil .rinci small,.qk.penuh .qk-twbar .hasil .ukur{color:#d8c3a0}.qk.penuh .qk-twbar .hasil .ukur>i,.qk.penuh .qk-twbar .hasil .angka:not(.x){--trek:rgba(255,255,255,.14)}
  .qk-zbar button{white-space:nowrap}
  @media (max-width:420px){.qk-zbar .qk-zb-pjg{display:none}.qk-zbar button{padding:0 9px}}
  @media (max-width:420px){.qk-twbar .b2 button span{display:none}.qk-twbar .b2 .utama span{display:inline}}
  /* tanda pena: ayat terakhir yang ditulis */
  .qk-k.end.ditulis{position:relative}
  .qk-k.end.ditulis::after{content:'';position:absolute;top:-.34em;left:50%;width:.46em;height:.46em;margin-left:-.23em;border-radius:50%;background:#2f6b4f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z'/%3E%3C/svg%3E") center/60% no-repeat;box-shadow:0 0 0 .05em #fff,0 1px 3px rgba(0,0,0,.25);pointer-events:none}
  .qk.uji .qk-k.end.ditulis::after,.qk.tulis .qk-k.end.ditulis::after{display:none}
  /* pengingat adab */
  .qk-adab{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(34,24,12,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:qkAdabMasuk .22s ease}
  .qk-adab.keluar{animation:qkAdabKeluar .2s ease forwards}
  @keyframes qkAdabMasuk{from{opacity:0}to{opacity:1}}@keyframes qkAdabKeluar{to{opacity:0}}
  .qk-adab .kotak{width:min(400px,100%);padding:22px 20px 18px;border-radius:20px;background:#fffdf6;border:1px solid #e9dcc0;box-shadow:0 24px 50px -20px rgba(40,25,10,.55);color:#3b2512;text-align:center}
  .qk-adab .lambang{width:54px;height:54px;margin:0 auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#eef5f0;color:#2f6b4f}
  .qk-adab .lambang .qk-ik{width:26px;height:26px}
  .qk-adab h3{margin:0 0 12px;font-size:17px;font-weight:800}
  .qk-adab ul{list-style:none;margin:0 0 14px;padding:0;text-align:left;display:flex;flex-direction:column;gap:8px}
  .qk-adab li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:#faf4e6;font-size:14px;line-height:1.45}
  .qk-adab li .qk-ik{width:18px;height:18px;flex:none;margin-top:1px;color:#8a6d45}
  .qk-adab .cek{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 14px;font-size:13px;color:#6b5434;cursor:pointer}
  .qk-adab .cek input{width:17px;height:17px;accent-color:#5a3b1c;margin:0}
  .qk-adab .aksi{display:flex;flex-direction:column-reverse;gap:8px}
  .qk-adab .aksi button{min-height:46px;padding:10px 14px;border-radius:14px;border:1px solid #e3d5b8;background:#fff;color:#5a3b1c;font:inherit;font-size:14px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
  .qk-adab .aksi .utama{background:#2f6b4f;border-color:#2f6b4f;color:#fff}
  .qk-adab .aksi .qk-ik{width:18px;height:18px}
  /* kartu lanjutkan */
  .qk-lanjutkan{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:32;width:min(520px,calc(100% - 14px));display:flex;gap:6px;align-items:stretch;padding:6px;border-radius:18px;background:rgba(255,253,248,.97);border:1px solid #e3d5b8;box-shadow:0 14px 32px -14px rgba(60,40,15,.6);animation:qkLanjutMasuk .32s cubic-bezier(.2,.8,.25,1)}
  .qk.zoom .qk-lanjutkan{top:60px}
  .qk-lanjutkan.keluar{animation:qkLanjutKeluar .25s ease forwards}
  @keyframes qkLanjutMasuk{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes qkLanjutKeluar{to{opacity:0;transform:translate(-50%,-10px)}}
  .qk-lanjutkan .isi{flex:1;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:6px}
  .qk-lanjutkan .kartu{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;padding:9px 10px;border:1px solid #eadcbf;border-radius:13px;background:#fbf6ea;color:#3b2512;font:inherit;text-align:left;cursor:pointer}
  .qk-lanjutkan .kartu .kp{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:#8a6d45}
  .qk-lanjutkan .kartu .kp .qk-ik{width:15px;height:15px}
  .qk-lanjutkan .kartu.tulis .kp{color:#2f6b4f}
  .qk-lanjutkan .kartu b{font-size:14px;font-weight:800;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-lanjutkan .kartu .bw{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;font-size:11.5px;color:#7a5a2c}
  .qk-lanjutkan .kartu .bw em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-lanjutkan .kartu .tb{flex:none;padding:3px 9px;border-radius:999px;background:#5a3b1c;color:#fff;font-weight:800;font-size:11.5px}
  .qk-lanjutkan .kartu.tulis .tb{background:#2f6b4f}
  .qk-lanjutkan .x{flex:none;align-self:flex-start;width:30px;height:30px;border:0;border-radius:50%;background:none;color:#8a6d45;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
  .qk-lanjutkan .x .qk-ik{width:16px;height:16px}
  .qk.penuh .qk-lanjutkan{background:rgba(24,17,10,.94);border-color:rgba(200,160,106,.26)}
  .qk.penuh .qk-lanjutkan .kartu{background:rgba(255,255,255,.06);border-color:rgba(200,160,106,.25);color:#f3e6cc}
  .qk.penuh .qk-lanjutkan .kartu .bw{color:#d8c3a0}
  `;
  function twGaya() { if (!document.getElementById('qk-tw-css')) { const s = document.createElement('style'); s.id = 'qk-tw-css'; s.textContent = TW_CSS; document.head.appendChild(s); } }

  /* ---------- posisi terakhir ditulis ---------- */
  function twBacaAkhir() { try { const v = JSON.parse(localStorage.getItem(TW_KUNCI) || 'null'); return v && /^\d{1,3}:\d{1,3}$/.test(v.k) ? v : null; } catch (e) { return null; } }
  function twSimpanAkhir() { try { if (Q.tulisAkhir) localStorage.setItem(TW_KUNCI, JSON.stringify(Q.tulisAkhir)); else localStorage.removeItem(TW_KUNCI); } catch (e) {} }
  /** dari aplikasi induk (database), tanpa memanggil onTulis lagi */
  function aturTulis(k, t) {
    Q.tulisAkhir = k ? { k, t: t || Date.now() } : null;
    twSimpanAkhir(); tandaiSemua(); lanjutSegar();
  }
  function twCatat(k) {
    if (!k || !Q) return;
    const lama = Q.tulisAkhir && Q.tulisAkhir.k;
    Q.tulisAkhir = { k, t: Date.now() }; twSimpanAkhir();
    if (lama !== k) { tandaiSemua(); if (O.onTulis) { try { O.onTulis(k); } catch (e) {} } }
  }

  /* ---------- pengingat adab sebelum menulis ---------- */
  const hariIni = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function twIngat() {
    return new Promise((jadi) => {
      let lewati = false; try { lewati = localStorage.getItem(TW_INGAT) === hariIni(); } catch (e) {}
      if (lewati) return jadi(true);
      const m = document.createElement('div'); m.className = 'qk-adab';
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'qk-adab-j');
      m.innerHTML = `<div class="kotak">
        <div class="lambang">${ik('tetes')}</div>
        <h3 id="qk-adab-j">Sebelum menulis ayat Al-Qur'an</h3>
        <ul><li>${ik('tetes')}<span>Jagalah wudhu selama berlatih.</span></li><li>${ik('awas')}<span>Jangan menulis dalam keadaan hadats besar (junub, haid, atau nifas).</span></li></ul>
        <label class="cek"><input type="checkbox"> Jangan tampilkan lagi hari ini</label>
        <div class="aksi"><button type="button" data-a="batal">Batal</button><button type="button" class="utama" data-a="ok">${ik('centang')}Saya dalam keadaan suci, mulai menulis</button></div>
      </div>`;
      Q.el.appendChild(m);
      let selesai = false;
      const tutup = (ok) => {
        if (selesai) return; selesai = true;
        if (ok && m.querySelector('input').checked) { try { localStorage.setItem(TW_INGAT, hariIni()); } catch (e) {} }
        tutupHalus(m); jadi(ok);
      };
      m.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if (b) tutup(b.dataset.a === 'ok'); else if (e.target === m) tutup(false); });
      m.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); tutup(false); } });
      ['pointerdown', 'touchstart'].forEach((t) => m.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
      setTimeout(() => { const u = m.querySelector('.utama'); if (u) u.focus(); }, 60);
    });
  }

  /* ---------- mode menulis ---------- */
  const twHal = () => [...Q.el.querySelectorAll('.qk-buka .qk-hal')];
  function twAyatTampil() {
    const daf = [];
    Q.el.querySelectorAll('.qk-buka .qk-k[data-a]').forEach((s) => { const k = s.dataset.a; if (daf[daf.length - 1] !== k && !daf.includes(k)) daf.push(k); });
    return daf;
  }
  async function twMulai(k) {
    if (!Q) return;
    if (Q.uji && Q.uji.aktif) return toast('Selesaikan penguji hafalan dulu', 2400);
    if (Q.tw) { if (k) { await twKe(k); } return; }
    lanjutTutup();
    if (!(await twIngat()) || !Q) return;
    if (Q.putar && !Q.dijeda) { try { jedaPutar(); } catch (e) {} }
    tutupMenu();
    if (!Q.zoom.on) { Q.zoom.on = true; zmSimpan(); zmAwalHal(); }
    Q.tw = { mode: 'ayat', k: null, gores: {}, urutan: [], ulang: [], pena: false, alat: twAlatBaca() };
    Q.tw.pena = Q.tw.alat.hanyaPena === true;   // pernah memakai pena di perangkat ini → telapak/jari tidak menulis sejak sentuhan pertama
    document.addEventListener('keydown', twTombol, true);
    Q.el.classList.add('tulis');
    twBar();
    if (k && !Q.el.querySelector(`.qk-buka .qk-k[data-a="${k}"]`)) await keAyat(k);
    if (!Q || !Q.tw) return;
    const daf = twAyatTampil();
    Q.tw.k = k && daf.includes(k) ? k : Q.tulisAkhir && daf.includes(Q.tulisAkhir.k) ? Q.tulisAkhir.k : Q.dipilih && daf.includes(Q.dipilih) ? Q.dipilih : daf[0];
    Q.dipilih = null;
    twSiapkan(true);
  }
  async function twKe(k) {
    if (!Q.el.querySelector(`.qk-buka .qk-k[data-a="${k}"]`)) await keAyat(k);
    if (!Q || !Q.tw) return;
    Q.tw.mode = 'ayat'; Q.tw.k = k; Q.dipilih = null; twSiapkan(true);
  }
  function twKeluar() {
    if (!Q || !Q.tw) return;
    if (PemilihWarna.terbuka()) PemilihWarna.tutup();
    Q.tw = null;
    document.removeEventListener('keydown', twTombol, true);
    clearTimeout(twTFokus); Q.el.classList.remove('tulis', 'tw-gores'); twConfettiHenti();
    Q.el.querySelectorAll('canvas.qk-tw,canvas.qk-tw-aktif,canvas.qk-tw-umpan,.qk-tw-kursor,.qk-tw-bilah,.qk-tw-cincin').forEach((c) => c.remove());
    cancelAnimationFrame(twRaf); twRaf = 0;
    Q.el.querySelectorAll('.qk-k.tw-t').forEach((s) => s.classList.remove('tw-t'));
    const b = Q.el.querySelector('.qk-twbar'); if (b) b.remove();
    tandaiSemua();
  }
  const twTarget = () => (Q.tw.mode === 'hal' ? twAyatTampil() : [Q.tw.k]);
  /** dipanggil setelah halaman digambar ulang / ayat berganti: panduan dipasang lagi, tinta digambar ulang */
  function twSiapkan(fokus) {
    if (!Q || !Q.tw) return;
    const daf = twAyatTampil();
    if (Q.tw.mode === 'ayat' && !daf.includes(Q.tw.k)) Q.tw.k = daf[0];
    const target = new Set(twTarget());
    Q.el.querySelectorAll('.qk-buka .qk-k').forEach((s) => s.classList.toggle('tw-t', target.has(s.dataset.a)));
    twKanvas(); twLukis(); twBilah();
    twHapusUmpan();
    twSegarBar();
    if (fokus) {
      if (Q.tw.mode === 'ayat') { const el = Q.el.querySelector(`.qk-buka .qk-k[data-a="${Q.tw.k}"]`); if (el) zmFokus(el, true); }
      else zmAwalHal();
    }
  }
  /** tebal pena per halaman: sebanding tebal huruf, sebagai pecahan lebar bidang teks */
  function twPena(isi) {
    const b = isi.querySelector('.qk-baris'), fs = b ? parseFloat(getComputedStyle(b).fontSize) || 24 : 24;
    return (fs * TW_PENA) / (isi.offsetWidth || 1);
  }
  /* =====================================================================
   * 1.0.37 — ALAT MENULIS: warna (palet krayon ala KEKAL Coret + pemilih warna Penata),
   * jenis kuas (pena, pensil, spidol, krayon, neon, kaligrafi), tebal, stabilitas,
   * kemiringan kuas kaligrafi (bisa mengikuti arah Apple Pencil), cincin pintasan,
   * kursor melayang (hover pena / tetikus), urungkan & ulangi.
   * ===================================================================== */
  const TW_ALAT = 'kekal-tulis-alat';
  const TW_KUAS = [
    ['pena', 'Pena', '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>'],
    ['pensil', 'Pensil', '<path d="M17.5 2.5a2.1 2.1 0 0 1 3 3L8 18l-5 1.5L4.5 15z"/><path d="m15 5 3 3"/><path d="M4.5 15 8 18"/>'],
    ['spidol', 'Spidol', '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'],
    ['krayon', 'Krayon', '<path d="M15 3.5 20.5 9 9 20.5H3.5V15z"/><path d="m12 6.5 5.5 5.5"/><path d="m9.2 9.3 5.5 5.5"/>'],
    ['neon', 'Neon', '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="m5.6 5.6 2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="2.5"/>'],
    ['kaligrafi', 'Kaligrafi', '<path d="M15.7 21.3a1 1 0 0 1-1.4 0l-1.6-1.6a1 1 0 0 1 0-1.4l5.6-5.6a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4z"/><path d="m18 13-1.4-6.9a1 1 0 0 0-.7-.8L3.2 2a1 1 0 0 0-1.2 1.2l3.3 12.7a1 1 0 0 0 .8.7L13 18"/><path d="m2.3 2.3 7.3 7.3"/><circle cx="11" cy="11" r="2"/>']
  ];
  // palet krayon (urutan & nuansa mengikuti KEKAL Coret) + tinta hitam mushaf
  const TW_WARNA = [['#141009', 'Tinta hitam'], ['pelangi', 'Gradasi'], ['pastel', 'Gradasi lembut'], ['#e5566a', 'Merah'], ['#ee8a3c', 'Jingga'], ['#f0bf45', 'Kuning'], ['#84cc5c', 'Hijau muda'], ['#4fbf91', 'Hijau'], ['#4b93ee', 'Biru'], ['#7458ee', 'Ungu'], ['#ea67a2', 'Merah muda'], ['#87582f', 'Cokelat'], ['#26223d', 'Biru gelap']];
  const IK_TW = {
    tebal: '<circle cx="6.5" cy="16" r="2"/><circle cx="15" cy="9.5" r="5"/>',
    stabil: '<path d="M2 10c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-2.5 5-1.5"/><path d="M3 17h18"/>',
    hapus: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    hapusObj: '<path d="M3 16c2.4-5.5 4.8-5.5 7.2 0s4.8 5.5 7.2 0"/><path d="m15.5 3 5 5"/><path d="m20.5 3-5 5"/>',
    hapusPiksel: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="m14.5 14.5 6 6"/><path d="m20.5 14.5-6 6"/>',
    tukar: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    ulangi: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    sudut: '<path d="M3 20h18"/><path d="M4 20 15.5 6"/><path d="M10.5 20a7 7 0 0 0-2-4.6"/>',
    pintas: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3v5.8M12 15.2V21M3 12h5.8M15.2 12H21"/>',
    kembali: '<path d="m15 18-6-6 6-6"/>',
    lain: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    arah: '<path d="M4 20 20 4"/><path d="M13 4h7v7"/><circle cx="6" cy="18" r="1.5"/>'
  };
  const ikTw = (n) => `<svg class="qk-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK_TW[n] || IKON[n] || ''}</svg>`;
  const ikKuas = (id) => { const k = TW_KUAS.find((x) => x[0] === id) || TW_KUAS[0]; return `<svg class="qk-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${k[2]}</svg>`; };
  const namaKuas = (id) => (TW_KUAS.find((x) => x[0] === id) || TW_KUAS[0])[1];
  const namaWarna = (w) => { const x = TW_WARNA.find((y) => y[0] === w); return x ? x[1] : String(w).toUpperCase(); };
  const twPelangi = (w) => w === 'pelangi' || w === 'pastel';
  const latarWarna = (w) => (w === 'pelangi' ? 'conic-gradient(#e5566a,#ee8a3c,#f0bf45,#84cc5c,#4fbf91,#4b93ee,#7458ee,#ea67a2,#e5566a)' : w === 'pastel' ? 'linear-gradient(180deg,#f7a6b4,#f9cf91,#c9eaa0,#9fd3f7,#c7b3fb)' : w);
  let twKrayonN = 0;
  /** krayon vektor (bukan gambar/emoji) untuk palet warna */
  function krayonSvg(w) {
    const id = 'qkkr' + (++twKrayonN);
    const isi = w === 'pelangi' ? `url(#${id})` : w === 'pastel' ? `url(#${id})` : w;
    const grad = w === 'pelangi' ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5566a"/><stop offset=".3" stop-color="#f0bf45"/><stop offset=".55" stop-color="#4fbf91"/><stop offset=".8" stop-color="#4b93ee"/><stop offset="1" stop-color="#7458ee"/></linearGradient>`
      : w === 'pastel' ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a6b4"/><stop offset=".35" stop-color="#f9cf91"/><stop offset=".6" stop-color="#c9eaa0"/><stop offset=".8" stop-color="#9fd3f7"/><stop offset="1" stop-color="#c7b3fb"/></linearGradient>` : '';
    return `<svg viewBox="0 0 32 48" aria-hidden="true"><defs>${grad}</defs><path d="M9 17 13.6 4.6c1-2.6 3.8-2.6 4.8 0L23 17z" fill="${isi}"/><path d="M9 17 13.6 4.6c1-2.6 3.8-2.6 4.8 0L23 17z" fill="#fff" opacity=".18"/><rect x="7" y="16" width="18" height="29" rx="3.5" fill="${isi}"/><rect x="7" y="16" width="18" height="29" rx="3.5" fill="#000" opacity=".06"/><path d="M10 24v8M13.3 24v8M16.6 24v8M19.9 24v8" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/><rect x="21" y="16" width="4" height="29" rx="2" fill="#000" opacity=".1"/></svg>`;
  }
  function twAlatBaca() {
    let a = {}; try { a = JSON.parse(localStorage.getItem(TW_ALAT) || '{}') || {}; } catch (e) {}
    const kl = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
    return {
      kuas: TW_KUAS.some((x) => x[0] === a.kuas) ? a.kuas : 'pena',
      warna: twPelangi(a.warna) || /^#[0-9a-f]{6}$/i.test(a.warna || '') ? a.warna : '#141009',
      tebal: kl(a.tebal, 0.4, 3, 1), stabil: kl(a.stabil, 0, 1, 0.3), sudut: kl(a.sudut, 0, 179, 40),
      arahPena: a.arahPena !== false, sisi: a.sisi === 'kanan' ? 'kanan' : 'kiri', tahan: a.tahan !== false, mode: 'tulis', hanyaPena: typeof a.hanyaPena === 'boolean' ? a.hanyaPena : null, jenisHapus: a.jenisHapus === 'piksel' ? 'piksel' : 'objek',
      terakhir: Array.isArray(a.terakhir) ? a.terakhir.filter((w) => twPelangi(w) || /^#[0-9a-f]{6}$/i.test(w)).slice(0, 8) : []
    };
  }
  function twAlatSimpan() { try { const o = Object.assign({}, Q.tw.alat); delete o.mode; localStorage.setItem(TW_ALAT, JSON.stringify(o)); } catch (e) {} }
  const namaHapus = (j) => (j === 'piksel' ? 'Hapus piksel' : 'Hapus objek');

  /* 1.0.47 — gerbang alat (opsional). Aplikasi induk boleh memasang
   *   window.KekalGerbangAlat = { aktif(), bebas(), izin(ayat, {kuas, warna}) → Promise<boolean>, ditolak(ayat), ket }
   * Kuas kaligrafi / warna selain tinta hitam di ayat yang belum diizinkan → tanya izin sekali per ayat.
   * Ditolak = goresan alat itu di ayat tsb. menjadi tinta hitam biasa (latihan tidak terputus).
   * Tanpa gerbang (bawaan): semua kuas & warna bebas seperti sebelumnya. */
  const TW_HITAM = '#141009';
  const twAlatKhusus = (kuas, warna) => kuas === 'kaligrafi' || String(warna || '').toLowerCase() !== TW_HITAM;
  const twGerbang = () => { const g = window.KekalGerbangAlat; try { return g && g.aktif && g.aktif() ? g : null; } catch (e) { return null; } };
  const twTerkunci = (kuas, warna) => { const g = twGerbang(); try { return !!(g && twAlatKhusus(kuas, warna) && !(g.bebas && g.bebas())); } catch (e) { return false; } };
  const twKetKunci = () => { const g = twGerbang(); return (g && g.ket) || ''; };
  const IK_KUNCI = '<svg class="qk-kunci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  /** 1.0.49: alat terkunci dipilih → layar dari gerbang langsung terbuka, alat tidak berganti */
  function twBukaKunci(kuas, warna) {
    const g = twGerbang(); if (!g || !g.buka || !twTerkunci(kuas, warna)) return false;
    twPopTutup(); twCincinTutup();
    try { g.buka({ jenis: kuas === 'kaligrafi' ? 'kaligrafi' : 'warna' }); } catch (e) {}
    return true;
  }
  /** alat terkunci yang tersimpan dari sesi lama dikembalikan ke pena hitam */
  function twAlatBebas() {
    const g = twGerbang(), A = Q && Q.tw && Q.tw.alat; if (!g || !g.buka || !A || !twTerkunci(A.kuas, A.warna)) return;
    if (A.kuas === 'kaligrafi') A.kuas = 'pena';
    A.warna = TW_HITAM; twAlatSimpan();
  }
  let twIzin = new Map();   // ayat → true (diizinkan) | Promise (sedang ditanyakan)
  function twGerbangSegar() {
    twIzin = new Map();
    if (Q && Q.tw && Q.tw.alat) twBilahSegar();   // juga menyegarkan palet yang sedang terbuka
  }
  function twCekIzin(s, p) {
    const g = twGerbang(); if (!g || !s || !twAlatKhusus(s.kuas, s.warna)) return;
    const k = s.k || ('hal:' + p);
    if (twIzin.has(k)) return;
    let janji; try { janji = Promise.resolve(g.izin(k, { kuas: s.kuas, warna: s.warna })); } catch (e) { janji = Promise.resolve(false); }
    twIzin.set(k, janji);
    janji.then((ok) => { if (ok === true) twIzin.set(k, true); else { twIzin.delete(k); twTurunkan(k); } }, () => { twIzin.delete(k); twTurunkan(k); });
  }
  function twTurunkan(k) {
    if (!Q || !Q.tw) return;
    Object.keys(Q.tw.gores).forEach((p) => (Q.tw.gores[p] || []).forEach((s) => {
      if (s.kuas === 'penghapus' || (s.k || ('hal:' + p)) !== k || !twAlatKhusus(s.kuas, s.warna)) return;
      if (s.kuas === 'kaligrafi') { s.kuas = 'pena'; delete s.sudut; }
      s.warna = TW_HITAM;
    }));
    const A = Q.tw.alat;
    if (A.kuas === 'kaligrafi') A.kuas = 'pena';
    A.warna = TW_HITAM; twAlatSimpan(); twBilahSegar(); twLukis();
    const g = twGerbang(); if (g && g.ditolak) { try { g.ditolak(k); } catch (e) {} }
  }

  /* ---------- kanvas: tinta jadi (bawah) + goresan aktif (atas) + kursor melayang ---------- */
  function twKanvas() {
    const pg = Q.el.querySelector('.qk-panggung'); if (!pg) return null;
    let c = pg.querySelector('canvas.qk-tw'), a = pg.querySelector('canvas.qk-tw-aktif');
    if (!c) {
      c = document.createElement('canvas'); c.className = 'qk-tw'; pg.appendChild(c);
      a = document.createElement('canvas'); a.className = 'qk-tw-aktif'; pg.appendChild(a);
      const k = document.createElement('div'); k.className = 'qk-tw-kursor'; k.hidden = true; pg.appendChild(k);
      twPasangPena(c);
    }
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const cw = Math.max(1, Math.round(pg.clientWidth * dpr)), ch = Math.max(1, Math.round(pg.clientHeight * dpr));
    [c, a].forEach((x) => { if (x.width !== cw || x.height !== ch) { x.width = cw; x.height = ch; } });
    return c;
  }
  /** kotak bidang teks tiap halaman yang tampil (piksel kanvas + kotak layar) */
  function twKotak(c) {
    const pr = c.getBoundingClientRect(), d = c.width / (pr.width || 1), m = {};
    twHal().forEach((h) => {
      const isi = h.querySelector('.qk-isi'); if (!isi) return;
      const r = isi.getBoundingClientRect();
      m[h.dataset.hal] = { x: (r.left - pr.left) * d, y: (r.top - pr.top) * d, w: r.width * d, h: r.height * d, r, isi };
    });
    return m;
  }
  function twLukis() {
    if (!Q || !Q.tw) return;
    const c = Q.el.querySelector('.qk-panggung canvas.qk-tw'); if (!c) return;
    const x = twCtx(c); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    const K = twKotak(c);
    Object.keys(K).forEach((p) => { const k = K[p]; x.setTransform(1, 0, 0, 1, k.x, k.y); (Q.tw.gores[p] || []).forEach((s) => twGambarGores(x, s, k.w, k.h)); });
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  let twRaf = 0, twSampai = 0;
  /** tinta digambar ulang tiap bingkai selama tampilan bergerak (geser / perbesar halus) */
  function twLukisSelama(ms) {
    twSampai = Math.max(twSampai, performance.now() + (ms || 0));
    if (twRaf) return;
    const jalan = () => { twRaf = 0; twLukis(); if (Q && Q.tw && performance.now() < twSampai) twRaf = requestAnimationFrame(jalan); };
    twRaf = requestAnimationFrame(jalan);
  }
  function twCtx(c) { const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#141009'; x.fillStyle = '#141009'; x.globalAlpha = 1; x.shadowBlur = 0; x.globalCompositeOperation = 'source-over'; return x; }

  /* ---------- kuas ---------- */
  // pengali tebal & sifat tiap kuas (dipakai juga oleh penilaian, agar tinta tebal tetap dinilai jujur)
  const KUAS_SIFAT = { pena: 1, pensil: 0.7, spidol: 1.25, krayon: 1.35, neon: 1, kaligrafi: 1.7 };
  const twLebar = (s, q) => s.w * (s.tekan ? 0.35 + 1.3 * Math.max(0, Math.min(1, q == null ? 0.5 : q)) : 1);
  const acak = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  function twWarnaDi(s, panjang, w) {
    if (s.warna === 'pelangi') return `hsl(${Math.round((panjang / w) * 900) % 360},82%,54%)`;
    if (s.warna === 'pastel') return `hsl(${Math.round((panjang / w) * 900) % 360},78%,74%)`;
    return s.warna || '#141009';
  }
  function twTitik(x, pt, lw, w, h) { x.beginPath(); x.arc(pt[0] * w, pt[1] * h, lw / 2, 0, Math.PI * 2); x.fill(); }
  /** sudut mata kuas kaligrafi (radian) di titik i: ikut arah pena bila tercatat, selain itu sudut tetap */
  const twSudut = (s, i) => ((s.pts[i] && s.pts[i][3] != null ? s.pts[i][3] : s.sudut != null ? s.sudut : 40) * Math.PI) / 180;
  /** sudut semua titik (radian): titik tanpa data miring memakai tetangga terdekat, lalu dihaluskan (sudut berperiode 180°)
      dan dua titik di tiap ujung mengikuti titik dalam → ujung goresan tidak "patah" saat pena menyentuh/diangkat */
  function twSudutGores(s) {
    const p = s.pts, n = p.length, cad = s.sudut != null ? s.sudut : 40, raw = new Array(n);
    let akhir = null;
    for (let i = 0; i < n; i++) { const v = p[i][3]; if (v != null) akhir = v; raw[i] = v != null ? v : akhir; }
    akhir = null;
    for (let i = n - 1; i >= 0; i--) { if (p[i][3] != null) akhir = p[i][3]; if (raw[i] == null) raw[i] = akhir != null ? akhir : cad; }
    const R = 3, out = new Array(n);
    for (let i = 0; i < n; i++) {
      let cx = 0, cy = 0;
      for (let j = Math.max(0, i - R); j <= Math.min(n - 1, i + R); j++) { const b = (raw[j] * Math.PI) / 90, wt = R + 1 - Math.abs(j - i); cx += Math.cos(b) * wt; cy += Math.sin(b) * wt; }
      out[i] = Math.atan2(cy, cx) / 2;
    }
    if (n >= 7) { out[0] = out[1] = out[2]; out[n - 1] = out[n - 2] = out[n - 3]; }
    return out;
  }
  /** segitiga searah jarum jam (agar isian "nonzero" menyatu tanpa lubang) */
  function twSegitiga(x, a, b, c) {
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { const t = b; b = c; c = t; }
    x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.closePath();
  }
  /**
   * Menggambar satu goresan. polos = true → bentuk saja, hitam pekat tanpa tekstur/kilau
   * (untuk penilaian: yang dinilai letak tinta, bukan gayanya).
   */
  function twGambarGoresInti(x, s, w, h, polos) {
    const p = s.pts, n = p.length, kuas = s.kuas || 'pena';
    if (kuas === 'penghapus') {
      x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.shadowBlur = 0;
      x.strokeStyle = x.fillStyle = '#000'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(2, s.w * w);
      if (n === 1) twTitik(x, p[0], x.lineWidth, w, h);
      else { x.beginPath(); x.moveTo(p[0][0] * w, p[0][1] * h); for (let i = 1; i < n; i++) x.lineTo(p[i][0] * w, p[i][1] * h); x.stroke(); twTitik(x, p[0], x.lineWidth, w, h); twTitik(x, p[n - 1], x.lineWidth, w, h); }
      x.restore(); return;
    }
    const lw0 = (i) => Math.max(1, twLebar(s, p[i][2]) * (KUAS_SIFAT[kuas] || 1) * w);
    x.save();
    if (polos) { x.strokeStyle = x.fillStyle = '#000'; x.globalAlpha = 1; }
    if (kuas === 'kaligrafi') {
      // mata kuas pipih: tiap ruas = dua segitiga searah + pita tipis di tengah (agar ruas sejajar mata kuas tetap terlihat).
      // Warna polos diisi sekali sebagai satu bentuk → tanpa garis sambungan, ujung tidak lebih pekat dari badan goresan.
      const A = twSudutGores(s), bel = !polos && twPelangi(s.warna);
      const ujung = (i) => { const r = lw0(i) / 2, dx = Math.cos(A[i]) * r, dy = -Math.sin(A[i]) * r, X = p[i][0] * w, Y = p[i][1] * h; return [X, Y, dx, dy, r]; };
      if (!polos) x.fillStyle = twWarnaDi(s, 0, w);
      x.beginPath();
      if (n >= 1) {   // cap mata kuas di titik awal (juga untuk ketukan tanpa gerak)
        const [X, Y, dx, dy, r] = ujung(0), t = Math.max(0.6, r * 0.11), nx = (-dy / r) * t, ny = (dx / r) * t;
        twSegitiga(x, [X - dx - nx, Y - dy - ny], [X + dx - nx, Y + dy - ny], [X + dx + nx, Y + dy + ny]);
        twSegitiga(x, [X - dx - nx, Y - dy - ny], [X + dx + nx, Y + dy + ny], [X - dx + nx, Y - dy + ny]);
      }
      let L = 0;
      for (let i = 1; i < n; i++) {
        const [X0, Y0, dx0, dy0] = ujung(i - 1), [X, Y, dx, dy, r] = ujung(i), d = Math.hypot(X - X0, Y - Y0);
        if (bel) { L += d; x.fill(); x.beginPath(); x.fillStyle = twWarnaDi(s, L, w); }
        const a = [X0 - dx0, Y0 - dy0], b = [X0 + dx0, Y0 + dy0], c = [X + dx, Y + dy], e = [X - dx, Y - dy];
        twSegitiga(x, a, b, c); twSegitiga(x, a, c, e);
        if (d > 0.01) { const t = Math.max(0.55, r * 0.11), nx = (-(Y - Y0) / d) * t, ny = ((X - X0) / d) * t;
          twSegitiga(x, [X0 - nx, Y0 - ny], [X0 + nx, Y0 + ny], [X + nx, Y + ny]); twSegitiga(x, [X0 - nx, Y0 - ny], [X + nx, Y + ny], [X - nx, Y - ny]); }
      }
      x.fill('nonzero');
      x.restore(); return;
    }
    const pelangi = !polos && twPelangi(s.warna);
    const rata = !s.tekan && !pelangi && kuas !== 'krayon';
    if (!polos) {
      x.strokeStyle = x.fillStyle = twWarnaDi(s, 0, w);
      if (kuas === 'pensil') x.globalAlpha = 0.78;
      if (kuas === 'spidol') x.globalAlpha = 0.9;
      if (kuas === 'neon') { x.shadowColor = pelangi ? 'rgba(255,255,255,.6)' : s.warna; x.shadowBlur = lw0(0) * 1.4; }
    }
    if (rata) {
      // garis halus satu jalur (tanpa tumpukan di sambungan, kurva kuadrat)
      x.lineWidth = lw0(0);
      if (n === 1) twTitik(x, p[0], x.lineWidth, w, h);
      else {
        x.beginPath(); x.moveTo(p[0][0] * w, p[0][1] * h);
        for (let i = 1; i < n - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; x.quadraticCurveTo(p[i][0] * w, p[i][1] * h, mx * w, my * h); }
        x.lineTo(p[n - 1][0] * w, p[n - 1][1] * h); x.stroke();
        if (polos || kuas === 'pena' || kuas === 'neon') { twTitik(x, p[0], x.lineWidth, w, h); twTitik(x, p[n - 1], x.lineWidth, w, h); }
      }
    } else {
      // per ruas: tebal mengikuti tekanan / warna berubah sepanjang goresan
      let L = 0;
      if (!polos && pelangi) x.fillStyle = twWarnaDi(s, 0, w);
      twTitik(x, p[0], lw0(0), w, h);
      for (let i = 1; i < n; i++) {
        const X0 = p[i - 1][0] * w, Y0 = p[i - 1][1] * h, X = p[i][0] * w, Y = p[i][1] * h;
        L += Math.hypot(X - X0, Y - Y0);
        if (pelangi) x.strokeStyle = x.fillStyle = twWarnaDi(s, L, w);
        x.lineWidth = (lw0(i - 1) + lw0(i)) / 2;
        x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X, Y); x.stroke();
      }
    }
    if (polos) { x.restore(); return; }
    // tekstur: pensil berbutir, krayon kasar & berserat, neon berinti terang
    if (kuas === 'pensil' || kuas === 'krayon') {
      const lw = lw0(0), langkah = Math.max(1.5, lw * (kuas === 'krayon' ? 0.35 : 0.5));
      x.shadowBlur = 0; let L = 0;
      for (let i = 1; i < n; i++) {
        const X0 = p[i - 1][0] * w, Y0 = p[i - 1][1] * h, X = p[i][0] * w, Y = p[i][1] * h, d = Math.hypot(X - X0, Y - Y0); if (!d) continue;
        const nx = -(Y - Y0) / d, ny = (X - X0) / d;
        for (let t = 0; t < d; t += langkah) {
          const j = i * 131 + Math.floor(t), sisi = (acak(j) - 0.5) * lw0(i) * 0.95, X1 = X0 + ((X - X0) * t) / d + nx * sisi, Y1 = Y0 + ((Y - Y0) * t) / d + ny * sisi;
          if (kuas === 'pensil') { x.globalAlpha = 0.18 + acak(j + 7) * 0.25; x.fillStyle = twWarnaDi(s, L + t, w); x.fillRect(X1, Y1, 1.2, 1.2); }
          else { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.35 + acak(j + 3) * 0.4; x.fillRect(X1, Y1, lw * 0.16, lw * 0.12); x.globalCompositeOperation = 'source-over'; }
        }
        L += d;
      }
    }
    if (kuas === 'neon') {
      x.shadowBlur = 0; x.globalAlpha = 0.85; x.strokeStyle = x.fillStyle = 'rgba(255,255,255,.85)';
      x.lineWidth = Math.max(1, lw0(0) * 0.32);
      x.beginPath(); x.moveTo(p[0][0] * w, p[0][1] * h); for (let i = 1; i < n; i++) x.lineTo(p[i][0] * w, p[i][1] * h); x.stroke();
    }
    x.restore();
  }
  // krayon dilubangi teksturnya pada lapisan sendiri, supaya tidak ikut melubangi tinta di bawahnya
  let twLapisC = null;
  const twGambarGoresAsli = (x, s, w, h, polos) => twGambarGoresInti(x, s, w, h, polos);
  function twGambarGores(x, s, w, h, polos) {
    if (polos || s.kuas !== 'krayon' || x.qkLapis) return twGambarGoresAsli(x, s, w, h, polos);
    const c = x.canvas; if (!twLapisC) twLapisC = document.createElement('canvas');
    if (twLapisC.width !== c.width || twLapisC.height !== c.height) { twLapisC.width = c.width; twLapisC.height = c.height; }
    const lx = twLapisC.getContext('2d'); lx.qkLapis = true;
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, c.width, c.height);
    lx.setTransform(x.getTransform()); lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.globalAlpha = 1; lx.shadowBlur = 0; lx.globalCompositeOperation = 'source-over';
    twGambarGoresAsli(lx, s, w, h, false);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(twLapisC, 0, 0); x.restore();
  }

  /** kemiringan Apple Pencil / stylus (altitude/azimuth; cadangan tiltX/tiltY) — sama dengan KEKAL Coret */
  function bacaMiring(ev) {
    if (!ev || ev.pointerType !== 'pen') return null;
    let alt = ev.altitudeAngle, az = ev.azimuthAngle;
    if (typeof alt !== 'number' || typeof az !== 'number' || (alt >= Math.PI / 2 - 1e-6 && !ev.tiltX && !ev.tiltY)) {
      if (!ev.tiltX && !ev.tiltY) return null;
      const tx = Math.tan((ev.tiltX * Math.PI) / 180), ty = Math.tan((ev.tiltY * Math.PI) / 180);
      az = Math.atan2(ty, tx); alt = Math.atan(1 / Math.hypot(tx, ty));
    }
    return { miring: Math.round(90 - (alt * 180) / Math.PI), arah: ((((az * 180) / Math.PI) % 360) + 360) % 360 };
  }
  /** sudut mata kuas kaligrafi untuk satu kejadian pena (derajat, 0–179, berlawanan jarum jam dari mendatar) */
  /** sudut untuk titik goresan: null bila pena belum mengirim data miring (sering terjadi tepat saat menyentuh/diangkat) */
  function twSudutTitik(ev) {
    const A = Q.tw.alat;
    if (!A.arahPena || !ev || ev.pointerType !== 'pen') return A.sudut;
    const m = bacaMiring(ev);
    return m && m.miring >= 12 ? Math.round((((90 - m.arah) % 180) + 180) % 180) : null;
  }
  function twSudutDari(ev) {
    const A = Q.tw.alat;
    if (A.arahPena) { const m = bacaMiring(ev); if (m && m.miring >= 8) return Math.round((((90 - m.arah) % 180) + 180) % 180); }
    return A.sudut;
  }

  /* ---------- pena: tulis, stabilisasi, geser 2 jari, ketuk 2/3 jari, tahan = pintasan, hover ---------- */
  function twPasangPena(c) {
    const P = new Map(); let G = null, geser = null, ketuk = null, tahan = 0, rafA = 0, penaT = -1e9;
    const penaAktif = () => !!(G && G.pena);   // pena sedang menulis
    const tengah = () => { let x = 0, y = 0; P.forEach((v) => { x += v.x; y += v.y; }); return [x / P.size, y / P.size]; };
    const sentuh = () => [...P.values()].filter((v) => v.t === 'touch').length;
    ['touchstart', 'touchmove', 'touchend', 'dblclick', 'contextmenu', 'selectstart', 'gesturestart'].forEach((t) => c.addEventListener(t, (e) => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }));
    c.addEventListener('click', (e) => e.stopPropagation());
    const lukisAktif = () => {
      rafA = 0; const a = Q && Q.el.querySelector('.qk-panggung canvas.qk-tw-aktif'); if (!a) return;
      const x = twCtx(a); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, a.width, a.height);
      if (!G || !G.s) return;
      if (G.s.kuas === 'penghapus') return twLukis();
      x.setTransform(1, 0, 0, 1, G.k.x, G.k.y); twGambarGores(x, G.s, G.k.w, G.k.h); x.setTransform(1, 0, 0, 1, 0, 0);
    };
    const jadwalAktif = () => { if (!rafA) rafA = requestAnimationFrame(lukisAktif); };
    /** titik baru melalui "tali penarik" (stabilisasi): getaran kecil diabaikan, garis ditarik halus */
    function tambah(q, mentah) {
      const A = Q.tw.alat, k = G.s.kuas === 'penghapus' ? 0 : A.stabil, h = G.h, r = G.k.r;
      let X = q.clientX, Y = q.clientY;
      if (!mentah && k > 0.02) {
        const R = k * 7, a = 1 - Math.min(0.8, k * 0.8), d = Math.hypot(X - h.x, Y - h.y), f = d > R ? (d - R) / d : 0;
        const tx = h.x + (X - h.x) * f, ty = h.y + (Y - h.y) * f;
        X = h.x + (tx - h.x) * a; Y = h.y + (ty - h.y) * a;
      }
      const L = G.s.pts[G.s.pts.length - 1];
      if (L && !mentah && Math.hypot(X - h.x, Y - h.y) < 0.35) return;
      h.x = X; h.y = Y;
      const tk = q.pressure > 0 ? q.pressure : L ? L[2] : 0.5;   // tekanan 0 (sesaat sebelum pena diangkat) → ikut titik sebelumnya
      const pt = [(X - r.left) / r.width, (Y - r.top) / r.height, G.s.tekan ? Math.max(0.05, tk) : 0.5];
      if (G.s.kuas === 'kaligrafi') pt.push(twSudutTitik(q));
      G.s.pts.push(pt);
    }
    c.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); if (e.cancelable) e.preventDefault();
      if (!Q || !Q.tw) return;
      twPopTutup(); const adaCincin = twCincinTutup();
      if (e.pointerType === 'mouse' && e.button === 2) return twCincinBuka(e.clientX, e.clientY);
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (adaCincin && e.pointerType !== 'pen') return;   // ketukan pertama hanya menutup pintasan
      try { const sel = window.getSelection && window.getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges(); } catch (er) {}
      if (e.pointerType === 'touch') {
        // tolak telapak: sentuhan yang datang selama pena menulis diabaikan. Di luar itu jari tetap bisa
        // geser 1/2 jari, ketuk 2 jari = urungkan, 3 jari = ulangi (saklar "hanya pena" hanya mencegah jari mencoret)
        if (penaAktif()) return;
      }
      if (e.pointerType === 'pen') {
        penaT = performance.now();
        const A0 = Q.tw.alat;
        if (A0.hanyaPena == null) { A0.hanyaPena = true; twAlatSimpan(); }
        Q.tw.pena = A0.hanyaPena !== false;
        // telapak yang lebih dulu menempel tidak boleh menahan pena: buang sentuhan, batalkan geser/ketuk
        for (const [id, v] of P) if (v.t === 'touch') P.delete(id);
        geser = null; ketuk = null;
      }
      try { c.setPointerCapture(e.pointerId); } catch (er) {}
      if (e.pointerType === 'touch' && !sentuh()) ketuk = { t0: performance.now(), n: 0, gerak: false };
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.pointerType });
      if (ketuk && e.pointerType === 'touch') ketuk.n = Math.max(ketuk.n, sentuh());
      twKursor(null);
      // dua jari = geser tampilan; saat memakai stylus, sentuhan jari/telapak tidak menulis
      if (P.size >= 2 || (e.pointerType === 'touch' && Q.tw.pena)) {
        clearTimeout(tahan);
        if (G && G.hapusObj) { if (G.daftar.length) Q.tw.urutan.push(['hapus', G.daftar]); }
        else if (G && performance.now() - G.t0 < 400) twBatalGores(G); else if (G) twGoresSelesai(G);
        if (G) twFokus(false);
        G = null; jadwalAktif(); geser = tengah(); return;
      }
      if (geser) return;
      const K = twKotak(c), p = Object.keys(K).find((h) => { const r = K[h].r; return e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8; });
      if (!p) return;
      const k = K[p], A = Q.tw.alat;
      if (A.mode === 'hapus' && A.jenisHapus === 'objek') {
        G = { hapusObj: true, k, p, K, id: e.pointerId, pena: e.pointerType === 'pen', t0: performance.now(), daftar: [], r: twJariHapus(k), akhir: e };
        twHapusObjekDi(G, e.clientX, e.clientY); twFokus(true);
        clearTimeout(tahan);
        if (A.tahan) { const g = G, X = e.clientX, Y = e.clientY; tahan = setTimeout(() => { if (G === g && g.jauh < 7 && !g.daftar.length) { G = null; twFokus(false); twCincinBuka(X, Y); } }, 560); }
        G.jauh = 0; return;
      }
      if (A.mode === 'hapus') {   // hapus piksel: goresan "penghapus" yang melubangi tinta di bawahnya
        const s = { w: twPena(k.isi) * A.tebal * 3, kuas: 'penghapus', pts: [], k: Q.tw.mode === 'ayat' ? Q.tw.k : twAyatDi(e.clientX, e.clientY) };
        (Q.tw.gores[p] = Q.tw.gores[p] || []).push(s); Q.tw.urutan.push([p, s]);
        G = { s, k, p, id: e.pointerId, pena: e.pointerType === 'pen', t0: performance.now(), h: { x: e.clientX, y: e.clientY }, jauh: 0, akhir: e };
        tambah(e, true); twHapusUmpan(); jadwalAktif(); twFokus(true);
        clearTimeout(tahan);
        if (A.tahan) { const g = G, X = e.clientX, Y = e.clientY; tahan = setTimeout(() => { if (G === g && g.jauh < 7) { twBatalGores(g); G = null; jadwalAktif(); twFokus(false); twCincinBuka(X, Y); } }, 560); }
        return;
      }
      const s = { w: twPena(k.isi) * A.tebal, kuas: A.kuas, warna: A.warna, tekan: e.pointerType === 'pen', pts: [], k: Q.tw.mode === 'ayat' ? Q.tw.k : twAyatDi(e.clientX, e.clientY) };
      if (A.kuas === 'kaligrafi') s.sudut = A.sudut;
      (Q.tw.gores[p] = Q.tw.gores[p] || []).push(s); Q.tw.urutan.push([p, s]);
      twCekIzin(s, p);
      G = { s, k, p, id: e.pointerId, pena: e.pointerType === 'pen', t0: performance.now(), h: { x: e.clientX, y: e.clientY }, jauh: 0, akhir: e };
      tambah(e, true);
      twHapusUmpan(); jadwalAktif(); twFokus(true);
      // tahan pena / jari diam sejenak = buka cincin pintasan (pengganti squeeze, yang belum bisa dibaca browser)
      clearTimeout(tahan);
      if (A.tahan) { const g = G, X = e.clientX, Y = e.clientY; tahan = setTimeout(() => { if (G === g && g.jauh < 7) { twBatalGores(g); G = null; jadwalAktif(); twFokus(false); twCincinBuka(X, Y); } }, 560); }
    });
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'pen') penaT = performance.now();   // termasuk pena melayang (hover)
      if (!P.has(e.pointerId)) { if (Q && Q.tw && e.pointerType !== 'touch') twKursor(e); return; }
      e.stopPropagation();
      const v = P.get(e.pointerId); v.x = e.clientX; v.y = e.clientY;
      if (ketuk && Math.hypot(v.x - v.x0, v.y - v.y0) > 12) ketuk.gerak = true;
      if (geser) {
        const m = tengah(); Q.zoom.x += m[0] - geser[0]; Q.zoom.y += m[1] - geser[1]; geser = m;
        Q.zoom.tahan = Date.now() + 6000; zmTerap(false); return;
      }
      if (!G || e.pointerId !== G.id) return;
      G.jauh = Math.max(G.jauh, Math.hypot(e.clientX - v.x0, e.clientY - v.y0));
      if (G.jauh >= 7) clearTimeout(tahan);
      const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (G.hapusObj) { (ev.length ? ev : [e]).forEach((q) => twHapusObjekDi(G, q.clientX, q.clientY)); G.akhir = e; return; }
      (ev.length ? ev : [e]).forEach((q) => tambah(q));
      G.akhir = e; jadwalAktif();
    });
    const lepas = (e) => {
      if (e.pointerType === 'pen') penaT = performance.now();
      if (!P.has(e.pointerId)) return;
      e.stopPropagation(); P.delete(e.pointerId);
      if (G && e.pointerId === G.id) {
        clearTimeout(tahan);
        if (G.hapusObj) { if (G.daftar.length) { Q.tw.urutan.push(['hapus', G.daftar]); Q.tw.ulang = []; twSembunyiHasil(); } G = null; twFokus(false); }
        else {
          if (e.type === 'pointerup') tambah(G.akhir, true);   // ujung goresan menyusul titik pena terakhir
          twGoresSelesai(G); G = null; jadwalAktif(); twFokus(false);
        }
      }
      if (geser) geser = P.size ? tengah() : null;
      if (ketuk && !sentuh()) {
        const k = ketuk; ketuk = null;
        if (!k.gerak && k.n >= 2 && performance.now() - k.t0 < 380) { if (k.n === 2) twUrung(); else twUlangi(); }
      }
    };
    c.addEventListener('pointerup', lepas); c.addEventListener('pointercancel', lepas);
    c.addEventListener('pointerleave', (e) => { if (!P.has(e.pointerId)) twKursor(null); });
  }
  /** saat menggores: bilah perbesar, bilah alat & bilah tulis menghilang; muncul lagi sesaat setelah pena/jari diangkat */
  let twTFokus = 0;
  function twFokus(on) {
    if (!Q) return; clearTimeout(twTFokus);
    if (on) Q.el.classList.add('tw-gores');
    else twTFokus = setTimeout(() => { if (Q) Q.el.classList.remove('tw-gores'); }, 350);
  }
  function twAyatDi(x, y) {
    const s = document.elementsFromPoint(x, y).find((el) => el.classList && el.classList.contains('qk-k'));
    return s ? s.dataset.a : Q.tw.k;
  }
  /** jari-jari penghapus (piksel layar) */
  const twJariHapus = (k) => Math.max(6, (twPena(k.isi) * Q.tw.alat.tebal * 3 * k.r.width) / 2);
  /** hapus objek: goresan tinta yang tersentuh penghapus dibuang utuh (bisa diurungkan) */
  function twHapusObjekDi(G, X, Y) {
    const L = Q.tw.gores[G.p]; if (!L || !L.length) return;
    const r = G.k.r, px = X - r.left, py = Y - r.top;
    let berubah = false;
    for (let i = L.length - 1; i >= 0; i--) {
      const s = L[i]; if (s.kuas === 'penghapus' || !twDalamCakupan(s)) continue;
      const lw = (s.w * (KUAS_SIFAT[s.kuas] || 1) * (s.tekan ? 1.65 : 1) * r.width) / 2, batas = G.r + lw, b2 = batas * batas, q = s.pts;
      let kena = false;
      for (let j = 0; j < q.length && !kena; j++) {
        const ax = q[j][0] * r.width, ay = q[j][1] * r.height;
        if (j === 0) { kena = (ax - px) ** 2 + (ay - py) ** 2 <= b2; continue; }
        const bx = q[j - 1][0] * r.width, by = q[j - 1][1] * r.height, dx = ax - bx, dy = ay - by, ll = dx * dx + dy * dy;
        const t = ll ? Math.max(0, Math.min(1, ((px - bx) * dx + (py - by) * dy) / ll)) : 0;
        kena = (bx + dx * t - px) ** 2 + (by + dy * t - py) ** 2 <= b2;
      }
      if (kena) { L.splice(i, 1); G.daftar.push([G.p, s, i]); berubah = true; }
    }
    if (berubah) { twLukis(); twHapusUmpan(); }
  }
  function twGoresSelesai(G) {
    Q.tw.ulang = [];
    twLukis();
    twCatat(G.s.k);
  }
  function twBatalGores(G) {
    for (const p in Q.tw.gores) { const L = Q.tw.gores[p], i = L.indexOf(G.s); if (i >= 0) L.splice(i, 1); }
    Q.tw.urutan = Q.tw.urutan.filter((u) => u[1] !== G.s);
    if (!G.s) return;
    twLukis();
  }

  /* ---------- kursor melayang: bayangan ujung kuas saat Apple Pencil mendekat / tetikus di atas halaman ---------- */
  function twKursor(e) {
    const el = Q && Q.el.querySelector('.qk-panggung .qk-tw-kursor'); if (!el) return;
    if (!e) { el.hidden = true; return; }
    const pg = el.parentNode.getBoundingClientRect(), isi = Q.el.querySelector('.qk-buka .qk-isi'); if (!isi) return;
    const A = Q.tw.alat, r = isi.getBoundingClientRect();
    if (A.mode === 'hapus') {
      const d = Math.max(12, twPena(isi) * A.tebal * 3 * r.width);
      el.hidden = false; el.className = 'qk-tw-kursor hapus' + (A.jenisHapus === 'objek' ? ' obj' : '');
      el.style.cssText = `left:${e.clientX - pg.left}px;top:${e.clientY - pg.top}px;width:${d}px;height:${d}px;transform:translate(-50%,-50%)`;
      return;
    }
    const w = Math.max(3, twPena(isi) * A.tebal * (KUAS_SIFAT[A.kuas] || 1) * r.width);
    const kal = A.kuas === 'kaligrafi', sd = kal ? twSudutDari(e) : 0, warna = twPelangi(A.warna) ? '' : A.warna;
    el.hidden = false;
    el.className = 'qk-tw-kursor' + (kal ? ' kal' : '') + (e.pointerType === 'pen' ? ' pena' : '');
    el.style.cssText = `left:${e.clientX - pg.left}px;top:${e.clientY - pg.top}px;width:${w}px;height:${kal ? Math.max(2, w * 0.16) : w}px;transform:translate(-50%,-50%) rotate(${-sd}deg);--w:${warna || '#7458ee'};${warna ? '' : 'background-image:' + latarWarna(A.warna)}`;
  }

  /* ---------- bilah alat samping (kuas, warna, tebal, stabil, sudut, pintasan) ---------- */
  const STABIL_LABEL = (v) => (v < 0.05 ? 'Mati' : v < 0.3 ? 'Ringan' : v < 0.6 ? 'Sedang' : v < 0.85 ? 'Kuat' : 'Sangat kuat');
  const TEBAL_LABEL = (v) => (v < 0.75 ? 'Tipis' : v < 1.15 ? 'Sedang' : v < 1.6 ? 'Tebal' : v < 2.2 ? 'Besar' : 'Jumbo');
  const TEBAL_MIN = 0.4, TEBAL_MAX = 3;
  function twBilah() {
    const pg = Q.el.querySelector('.qk-panggung'); if (!pg) return null;
    let b = pg.querySelector('.qk-tw-bilah'); if (b) return twBilahSegar(b);
    b = document.createElement('div'); b.className = 'qk-tw-bilah'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Alat menulis'); b.setAttribute('aria-orientation', 'vertical');
    b.innerHTML = `<button type="button" class="ab kuas" data-twa="pop-kuas" aria-haspopup="true"></button>
      <button type="button" class="ab warna" data-twa="pop-warna" aria-haspopup="true" title="Warna tinta"><i></i></button>
      <button type="button" class="ab hapus" data-twa="pop-hapus" aria-haspopup="true"></button>
      <div class="vg tebal" data-vg="tebal" role="slider" tabindex="0" aria-label="Tebal kuas" aria-orientation="vertical"><span class="rel"><span class="isi"></span></span><span class="pg"></span></div>
      <span class="ikon-stabil" title="Stabilitas coretan">${ikTw('stabil')}</span>
      <div class="vg stabil" data-vg="stabil" role="slider" tabindex="0" aria-label="Stabilitas coretan" aria-orientation="vertical"><span class="rel"><span class="isi"></span></span><span class="pg"></span></div>
      <button type="button" class="ab sudut" data-twa="pop-sudut" aria-haspopup="true" title="Kemiringan kuas kaligrafi"><i></i><b></b></button>
      <button type="button" class="ab" data-twa="cincin" title="Pintasan (tahan pena ½ detik · tombol Q)" aria-label="Buka pintasan">${ikTw('pintas')}</button>
      <button type="button" class="ab kecil" data-twa="sisi" title="Pindahkan bilah ke sisi lain" aria-label="Pindahkan bilah ke sisi lain">${ikTw('tukar')}</button>
      <div class="gel" hidden></div><div class="qk-tw-pop" hidden></div>`;
    ['pointerdown', 'touchstart'].forEach((t) => b.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-twa]'); if (!t) return;
      twAksi(t.dataset.twa, t);
    });
    b.querySelectorAll('.vg').forEach(twPasangGeser);
    pg.appendChild(b);
    return twBilahSegar(b);
  }
  function twBilahSegar(b) {
    b = b || (Q && Q.el.querySelector('.qk-tw-bilah')); if (!b || !Q.tw) return b;
    twAlatBebas();
    const A = Q.tw.alat;
    const hps = A.mode === 'hapus';
    b.dataset.sisi = A.sisi; b.classList.toggle('kaligrafi', A.kuas === 'kaligrafi' && !hps); b.classList.toggle('mode-hapus', hps);
    const kb = b.querySelector('.ab.kuas'); kb.innerHTML = ikKuas(A.kuas); kb.title = 'Jenis kuas: ' + namaKuas(A.kuas); kb.setAttribute('aria-label', kb.title); kb.setAttribute('aria-pressed', String(!hps));
    const hb = b.querySelector('.ab.hapus'); hb.innerHTML = ikTw('hapus') + `<i class="mini">${ikTw(A.jenisHapus === 'piksel' ? 'hapusPiksel' : 'hapusObj')}</i>`;
    hb.title = hps ? namaHapus(A.jenisHapus) + ' aktif — ketuk lagi untuk memilih jenis (tombol E)' : 'Penghapus: ' + namaHapus(A.jenisHapus) + ' (tombol E)'; hb.setAttribute('aria-label', hb.title); hb.setAttribute('aria-pressed', String(hps)); hb.classList.toggle('on', hps);
    const wb = b.querySelector('.ab.warna i'); wb.style.background = latarWarna(A.warna); b.querySelector('.ab.warna').setAttribute('aria-label', 'Warna tinta: ' + namaWarna(A.warna));
    const v1 = (A.tebal - TEBAL_MIN) / (TEBAL_MAX - TEBAL_MIN), g1 = b.querySelector('.vg.tebal');
    g1.style.setProperty('--v', v1); g1.setAttribute('aria-valuenow', A.tebal.toFixed(1)); g1.setAttribute('aria-valuetext', TEBAL_LABEL(A.tebal)); g1.title = 'Tebal: ' + TEBAL_LABEL(A.tebal);
    const g2 = b.querySelector('.vg.stabil'); g2.style.setProperty('--v', A.stabil); g2.setAttribute('aria-valuenow', Math.round(A.stabil * 100)); g2.setAttribute('aria-valuetext', STABIL_LABEL(A.stabil)); g2.title = 'Stabilitas: ' + STABIL_LABEL(A.stabil);
    const sb = b.querySelector('.ab.sudut'); sb.style.setProperty('--sd', -A.sudut + 'deg'); sb.querySelector('b').textContent = A.arahPena && Q.tw.pena ? 'Pena' : A.sudut + '°';
    const pop = b.querySelector('.qk-tw-pop'); if (!pop.hidden) twPopIsi(pop, pop.dataset.jenis);
    return b;
  }
  function twAlatUbah(o, gelembung) {
    Object.assign(Q.tw.alat, o); twAlatSimpan(); twBilahSegar();
    const c = Q.el.querySelector('.qk-tw-cincin'); if (c) twCincinSegar(c);
    if (gelembung) twGelembung(gelembung);
  }
  function twGelembung(teks) {
    const g = Q.el.querySelector('.qk-tw-bilah .gel'); if (!g) return;
    g.innerHTML = teks; g.hidden = false; clearTimeout(twGelembung.t); twGelembung.t = setTimeout(() => { g.hidden = true; }, 1100);
  }
  /** penggeser tegak (tebal & stabilitas): seret, ketuk, roda tetikus, atau panah papan ketik */
  function twPasangGeser(el) {
    const jenis = el.dataset.vg;
    const atur = (v) => {
      v = Math.max(0, Math.min(1, v));
      if (jenis === 'tebal') { const t = Math.round((TEBAL_MIN + v * (TEBAL_MAX - TEBAL_MIN)) * 20) / 20; twAlatUbah({ tebal: t }, `<span class="titik" style="width:${Math.round(6 + v * 26)}px;height:${Math.round(6 + v * 26)}px"></span><b>${TEBAL_LABEL(t)}</b>`); }
      else { const t = Math.round(v * 20) / 20; twAlatUbah({ stabil: t }, `${ikTw('stabil')}<b>Stabil: ${STABIL_LABEL(t)}</b>`); }
    };
    const nilai = () => (jenis === 'tebal' ? (Q.tw.alat.tebal - TEBAL_MIN) / (TEBAL_MAX - TEBAL_MIN) : Q.tw.alat.stabil);
    const dariY = (e) => { const r = el.getBoundingClientRect(); return 1 - (e.clientY - r.top) / r.height; };
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault(); twPopTutup();
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
      el.classList.add('geser'); atur(dariY(e));
      const gerak = (q) => atur(dariY(q));
      const usai = () => { el.classList.remove('geser'); el.removeEventListener('pointermove', gerak); el.removeEventListener('pointerup', usai); el.removeEventListener('pointercancel', usai); };
      el.addEventListener('pointermove', gerak); el.addEventListener('pointerup', usai); el.addEventListener('pointercancel', usai);
    });
    el.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); atur(nilai() - Math.sign(e.deltaY) * 0.05); }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key];
      if (d == null) return; e.preventDefault(); e.stopPropagation(); atur(nilai() + d);
    });
  }
  function twAksi(a, t) {
    const A = Q.tw.alat;
    if (a === 'pop-hapus' && A.mode !== 'hapus') { twPopTutup(); return twAlatUbah({ mode: 'hapus' }, `${ikTw(A.jenisHapus === 'piksel' ? 'hapusPiksel' : 'hapusObj')}<b>${namaHapus(A.jenisHapus)}</b>`); }
    if (a === 'mode-hapus') { if (A.mode === 'hapus') return twAlatUbah({ mode: 'tulis' }, `${ikKuas(A.kuas)}<b>${namaKuas(A.kuas)}</b>`); return twAlatUbah({ mode: 'hapus' }, `${ikTw(A.jenisHapus === 'piksel' ? 'hapusPiksel' : 'hapusObj')}<b>${namaHapus(A.jenisHapus)}</b>`); }
    if (a.startsWith('hapus:')) { const j = a.slice(6) === 'piksel' ? 'piksel' : 'objek'; twAlatUbah({ mode: 'hapus', jenisHapus: j }, `${ikTw(j === 'piksel' ? 'hapusPiksel' : 'hapusObj')}<b>${namaHapus(j)}</b>`); return setTimeout(twPopTutup, 180); }
    if (a === 'pop-kuas' && A.mode === 'hapus') { const pop = Q.el.querySelector('.qk-tw-bilah .qk-tw-pop'); if (pop.hidden || pop.dataset.jenis !== 'kuas') { Q.tw.alat.mode = 'tulis'; twBilahSegar(); twKursor(null); } }
    if (a.startsWith('pop-')) { const pop = Q.el.querySelector('.qk-tw-bilah .qk-tw-pop'); if (!pop.hidden && pop.dataset.jenis === a.slice(4)) return twPopTutup(); return twPopBuka(a.slice(4), t); }
    if (a === 'cincin') { const r = Q.el.querySelector('.qk-panggung').getBoundingClientRect(); return twCincinBuka(r.left + r.width / 2, r.top + r.height / 2); }
    if (a === 'sisi') return twAlatUbah({ sisi: A.sisi === 'kiri' ? 'kanan' : 'kiri' });
    if (a.startsWith('kuas:') && twBukaKunci(a.slice(5), TW_HITAM)) return;
    if (a.startsWith('warna:') && twBukaKunci('pena', a.slice(6))) return;
    if (a === 'warna-lain' && twBukaKunci('pena', '#000001')) return;
    if (a.startsWith('kuas:')) { twAlatUbah({ kuas: a.slice(5), mode: 'tulis' }, `${ikKuas(a.slice(5))}<b>${namaKuas(a.slice(5))}</b>`); return; }
    if (a.startsWith('warna:')) { twPilihWarna(a.slice(6)); return; }
    if (a === 'warna-lain') {
      const pop = Q.el.querySelector('.qk-tw-bilah .qk-tw-pop'), anchor = Q.el.querySelector('.qk-tw-bilah .ab.warna');
      pop.hidden = true;
      return PemilihWarna.buka({ anchor, hex: twPelangi(A.warna) ? '#141009' : A.warna, judul: 'Warna tinta', saran: TW_WARNA.filter((w) => !twPelangi(w[0])).map((w) => w[0]),
        onInput: (h) => twPilihWarna(h, true), onSelesai: (h, berubah) => { if (berubah) twPilihWarna(h); } });
    }
    if (a === 'sudut-') return twAlatUbah({ sudut: (A.sudut + 175) % 180 }, `<b>Kemiringan ${(A.sudut + 175) % 180}°</b>`);
    if (a === 'sudut+') return twAlatUbah({ sudut: (A.sudut + 5) % 180 }, `<b>Kemiringan ${(A.sudut + 5) % 180}°</b>`);
    if (a === 'arah') return twAlatUbah({ arahPena: !A.arahPena });
    if (a === 'tahan') return twAlatUbah({ tahan: !A.tahan });
    if (a === 'hanya-pena') { const v = !A.hanyaPena; Q.tw.pena = v; return twAlatUbah({ hanyaPena: v }, `<b>${v ? 'Hanya pena yang menulis' : 'Jari juga bisa menulis'}</b>`); }
    if (a === 'urung') return twUrung();
    if (a === 'ulangi') return twUlangi();
    if (a === 'tebal-') return twAlatUbah({ tebal: Math.max(TEBAL_MIN, Math.round((A.tebal - 0.1) * 20) / 20) }, `<b>${TEBAL_LABEL(Math.max(TEBAL_MIN, A.tebal - 0.1))}</b>`);
    if (a === 'tebal+') return twAlatUbah({ tebal: Math.min(TEBAL_MAX, Math.round((A.tebal + 0.1) * 20) / 20) }, `<b>${TEBAL_LABEL(Math.min(TEBAL_MAX, A.tebal + 0.1))}</b>`);
  }
  function twPilihWarna(w, diam) {
    const A = Q.tw.alat, akhir = [w, ...(A.terakhir || []).filter((x) => x !== w)].slice(0, 8);
    twAlatUbah({ warna: w, terakhir: akhir, mode: 'tulis' }, diam ? '' : `<span class="titik" style="width:18px;height:18px;background:${latarWarna(w)}"></span><b>${namaWarna(w)}</b>`);
  }
  function twPopBuka(jenis, t) {
    const pop = Q.el.querySelector('.qk-tw-bilah .qk-tw-pop'); if (!pop) return;
    pop.dataset.jenis = jenis; twPopIsi(pop, jenis); pop.hidden = false;
    const b = pop.parentNode.getBoundingClientRect(), r = t.getBoundingClientRect(), pr = Q.el.querySelector('.qk-panggung').getBoundingClientRect();
    const tinggi = pop.offsetHeight, atas = Math.max(pr.top + 6 - b.top, Math.min(r.top + r.height / 2 - b.top - tinggi / 2, pr.bottom - 6 - b.top - tinggi));
    pop.style.top = atas + 'px';
    Q.el.querySelectorAll('.qk-tw-bilah [data-twa^="pop-"]').forEach((x) => x.classList.toggle('buka', x === t));
  }
  function twPopTutup() {
    const pop = Q && Q.el.querySelector('.qk-tw-bilah .qk-tw-pop'); if (!pop || pop.hidden) return false;
    pop.hidden = true; Q.el.querySelectorAll('.qk-tw-bilah .buka').forEach((x) => x.classList.remove('buka')); return true;
  }
  function twPopIsi(pop, jenis) {
    const A = Q.tw.alat;
    if (jenis === 'kuas') {
      pop.innerHTML = `<div class="jd">Jenis kuas</div><div class="kuas-grid">${TW_KUAS.map(([id, nm], i) => { const kc = twTerkunci(id, TW_HITAM); return `<button type="button" data-twa="kuas:${id}" aria-pressed="${A.kuas === id}" title="${nm} (tombol ${i + 1})${kc && twKetKunci() ? ' · ' + twKetKunci() : ''}">${ikKuas(id)}<span>${nm}</span>${kc ? IK_KUNCI : ''}</button>`; }).join('')}</div>
        <div class="catat"><b>Pintasan</b> tahan pena/jari diam ½ detik · ketuk 2 jari = urungkan · 3 jari = ulangi · klik kanan · papan ketik: Q, E (penghapus), 1–6, [ ], ⌘Z</div>
        <label class="saklar"><input type="checkbox" data-twa="tahan" ${A.tahan ? 'checked' : ''}> Tahan pena untuk membuka pintasan</label>
        <label class="saklar"><input type="checkbox" data-twa="hanya-pena" ${A.hanyaPena ? 'checked' : ''}> Hanya Apple Pencil / stylus yang mencoret (jari tetap bisa menggeser, ketuk 2 jari = urungkan, 3 jari = ulangi)</label>`;
    } else if (jenis === 'warna') {
      const akhir = (A.terakhir || []).filter((w) => !TW_WARNA.some((x) => x[0] === w)).slice(0, 6);
      pop.innerHTML = `<div class="jd">Warna tinta</div><div class="krayon">${TW_WARNA.map(([w, nm]) => { const kc = twTerkunci('pena', w); return `<button type="button" data-twa="warna:${w}" aria-pressed="${A.warna === w}" title="${nm}${kc && twKetKunci() ? ' · ' + twKetKunci() : ''}" aria-label="${nm}">${krayonSvg(w)}${kc ? IK_KUNCI : ''}</button>`; }).join('')}</div>
        ${akhir.length ? `<div class="jd kecil">Terakhir dipakai</div><div class="bulat">${akhir.map((w) => `<button type="button" data-twa="warna:${w}" aria-pressed="${A.warna === w}" style="background:${w}" title="${w.toUpperCase()}" aria-label="${w.toUpperCase()}"></button>`).join('')}</div>` : ''}
        <button type="button" class="lain" data-twa="warna-lain">${ikTw('lain')}<span>Warna lain…</span>${twTerkunci('pena', '#000001') ? IK_KUNCI : ''}</button>`;
    } else if (jenis === 'hapus') {
      pop.innerHTML = `<div class="jd">Penghapus</div><div class="hapus-grid">
          <button type="button" data-twa="hapus:objek" aria-pressed="${A.jenisHapus === 'objek'}">${ikTw('hapusObj')}<span>Hapus objek</span><small>Satu goresan yang tersentuh terhapus utuh</small></button>
          <button type="button" data-twa="hapus:piksel" aria-pressed="${A.jenisHapus === 'piksel'}">${ikTw('hapusPiksel')}<span>Hapus piksel</span><small>Hanya tinta di bawah penghapus, seperti karet</small></button></div>
        <div class="catat">Ukuran penghapus mengikuti penggeser tebal. Tombol <b>E</b> beralih menulis / menghapus. Pilih kuas atau warna untuk kembali menulis.</div>`;
    } else if (jenis === 'sudut') {
      pop.innerHTML = `<div class="jd">Kemiringan kuas kaligrafi</div>
        <div class="sudut-baris"><button type="button" data-twa="sudut-" aria-label="Kurangi 5 derajat">−</button><span class="nib" style="--sd:${-A.sudut}deg"><i></i></span><b>${A.sudut}°</b><button type="button" data-twa="sudut+" aria-label="Tambah 5 derajat">+</button></div>
        <input type="range" min="0" max="179" step="1" value="${A.sudut}" data-tw-sudut aria-label="Kemiringan kuas">
        <label class="saklar"><input type="checkbox" data-twa="arah" ${A.arahPena ? 'checked' : ''}> Ikuti arah Apple Pencil / stylus</label>
        <small>Mata kuas pipih seperti qalam: garis tebal-tipis mengikuti arah goresan. Bila "Ikuti arah" aktif, kemiringan mengikuti condong pena; pena yang hampir tegak memakai sudut di atas. Tombol , dan . mengubah 5°.</small>`;
      const rg = pop.querySelector('[data-tw-sudut]');
      rg.addEventListener('input', () => { Q.tw.alat.sudut = +rg.value; twAlatSimpan(); twBilahSegar0(); pop.querySelector('.sudut-baris b').textContent = rg.value + '°'; pop.querySelector('.nib').style.setProperty('--sd', -rg.value + 'deg'); });
      ['pointerdown', 'touchstart'].forEach((t) => rg.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    }
  }
  function twBilahSegar0() { const b = Q.el.querySelector('.qk-tw-bilah'); if (!b) return; const sb = b.querySelector('.ab.sudut'); sb.style.setProperty('--sd', -Q.tw.alat.sudut + 'deg'); sb.querySelector('b').textContent = Q.tw.alat.sudut + '°'; }

  /* ---------- cincin pintasan: cakram dua lapis (warna di luar, kuas di dalam), urungkan di tengah ---------- */
  function twCincinBuka(X, Y) {
    twCincinTutup(); twPopTutup(); twKursor(null);
    const pg = Q.el.querySelector('.qk-panggung'), pr = pg.getBoundingClientRect(), R = 122;
    const c = document.createElement('div'); c.className = 'qk-tw-cincin'; c.setAttribute('role', 'menu'); c.setAttribute('aria-label', 'Pintasan menulis');
    c.style.left = Math.max(R + 4, Math.min(pr.width - R - 4, X - pr.left)) + 'px';
    c.style.top = Math.max(R + 4, Math.min(pr.height - R - 52, Y - pr.top)) + 'px';
    ['pointerdown', 'touchstart'].forEach((t) => c.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    c.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-twa]'); if (!t) return;
      const a = t.dataset.twa; twAksi(a, t);
      if (a.startsWith('kuas:') || a.startsWith('warna:') || a === 'warna-lain' || a === 'mode-hapus') setTimeout(twCincinTutup, a === 'warna-lain' ? 0 : 160);
    });
    const label = (e) => { const t = e.target.closest('[data-nama]'); const l = c.querySelector('.tengah small'); if (l) l.textContent = t ? t.dataset.nama : 'Urungkan'; };
    c.addEventListener('pointerover', label); c.addEventListener('pointerout', (e) => { if (!e.relatedTarget || !c.contains(e.relatedTarget)) label({ target: c }); });
    pg.appendChild(c); twCincinSegar(c);
    requestAnimationFrame(() => c.classList.add('tampil'));
  }
  function twCincinSegar(c) {
    const A = Q.tw.alat, warna = [...new Set([A.warna, ...(A.terakhir || []), ...TW_WARNA.map((w) => w[0])])].slice(0, 8);
    const busur = (r0, r1, a0, a1) => {
      const p = (r, a) => [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)], b = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
      return `M${x0} ${y0}A${r1} ${r1} 0 ${b} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${b} 0 ${x3} ${y3}Z`;
    };
    const cel = 0.035, luar = warna.length + 1, dalam = TW_KUAS.length;
    let svg = '';
    warna.forEach((w, i) => {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / luar + cel, a1 = a0 + (2 * Math.PI) / luar - 2 * cel, am = (a0 + a1) / 2;
      const id = 'qkcg' + i, grad = twPelangi(w) ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${(w === 'pelangi' ? ['#e5566a', '#f0bf45', '#4fbf91', '#4b93ee', '#7458ee'] : ['#f7a6b4', '#f9cf91', '#c9eaa0', '#9fd3f7', '#c7b3fb']).map((x, k) => `<stop offset="${k / 4}" stop-color="${x}"/>`).join('')}</linearGradient></defs>` : '';
      svg += `<g class="sg${A.warna === w ? ' on' : ''}" data-twa="warna:${w}" data-nama="${namaWarna(w)}" role="menuitemradio" aria-checked="${A.warna === w}" aria-label="${namaWarna(w)}">${grad}<path d="${busur(82, 118, a0, a1)}"/><circle cx="${(100 * Math.cos(am)).toFixed(1)}" cy="${(100 * Math.sin(am)).toFixed(1)}" r="${A.warna === w ? 12 : 10}" fill="${twPelangi(w) ? `url(#${id})` : w}"/></g>`;
    });
    { const i = warna.length, a0 = -Math.PI / 2 + (i * 2 * Math.PI) / luar + cel, a1 = a0 + (2 * Math.PI) / luar - 2 * cel, am = (a0 + a1) / 2;
      svg += `<g class="sg" data-twa="warna-lain" data-nama="Warna lain…" role="menuitem" aria-label="Warna lain"><path d="${busur(82, 118, a0, a1)}"/><g transform="translate(${(100 * Math.cos(am) - 9).toFixed(1)} ${(100 * Math.sin(am) - 9).toFixed(1)}) scale(.75)" class="ik">${IK_TW.lain}</g></g>`; }
    TW_KUAS.forEach(([id, nm, d], i) => {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / dalam + cel, a1 = a0 + (2 * Math.PI) / dalam - 2 * cel, am = (a0 + a1) / 2;
      const on = A.kuas === id && A.mode !== 'hapus';
      svg += `<g class="sg kuas${on ? ' on' : ''}" data-twa="kuas:${id}" data-nama="${nm}" role="menuitemradio" aria-checked="${on}" aria-label="${nm}"><path d="${busur(46, 79, a0, a1)}"/><g transform="translate(${(62.5 * Math.cos(am) - 9).toFixed(1)} ${(62.5 * Math.sin(am) - 9).toFixed(1)}) scale(.75)" class="ik">${d}</g></g>`;
    });
    c.innerHTML = `<svg viewBox="-122 -122 244 244" aria-hidden="false">${svg}</svg>
      <button type="button" class="tengah" data-twa="urung" data-nama="Urungkan" aria-label="Urungkan">${ik('urung')}<small>Urungkan</small></button>
      <div class="pil">
        <button type="button" data-twa="ulangi" data-nama="Ulangi" title="Ulangi (⇧⌘Z · ketuk 3 jari)">${ikTw('ulangi')}</button>
        <button type="button" class="hps${A.mode === 'hapus' ? ' on' : ''}" data-twa="mode-hapus" data-nama="${A.mode === 'hapus' ? 'Kembali menulis' : namaHapus(A.jenisHapus)}" title="Penghapus (E)" aria-pressed="${A.mode === 'hapus'}">${ikTw('hapus')}</button><i></i>
        <button type="button" data-twa="tebal-" data-nama="Lebih tipis" title="Lebih tipis ( [ )">−</button><span class="tb" title="Tebal"><span style="width:${Math.round(4 + ((A.tebal - TEBAL_MIN) / (TEBAL_MAX - TEBAL_MIN)) * 14)}px;height:${Math.round(4 + ((A.tebal - TEBAL_MIN) / (TEBAL_MAX - TEBAL_MIN)) * 14)}px;background:${latarWarna(A.warna)}"></span></span><button type="button" data-twa="tebal+" data-nama="Lebih tebal" title="Lebih tebal ( ] )">+</button>
        ${A.kuas === 'kaligrafi' ? `<i></i><button type="button" data-twa="sudut-" data-nama="Miring −5°" title="Kemiringan −5° ( , )">−</button><span class="nib" style="--sd:${-A.sudut}deg" title="Kemiringan ${A.sudut}°"><i></i></span><b>${A.sudut}°</b><button type="button" data-twa="sudut+" data-nama="Miring +5°" title="Kemiringan +5° ( . )">+</button>` : ''}
      </div>`;
  }
  function twCincinTutup() {
    const c = Q && Q.el.querySelector('.qk-tw-cincin'); if (!c) return false;
    c.remove(); return true;
  }
  function twUlangi() {
    const u = Q.tw.ulang && Q.tw.ulang.pop();
    if (!u) return toast('Belum ada yang bisa diulangi', 1600);
    const [p, s] = u;
    if (p === 'hapus') s.forEach(([h, g]) => { const L = Q.tw.gores[h] || [], j = L.indexOf(g); if (j >= 0) L.splice(j, 1); });
    else (Q.tw.gores[p] = Q.tw.gores[p] || []).push(s);
    Q.tw.urutan.push(u);
    twLukis(); twHapusUmpan(); twSembunyiHasil();
  }
  /* ---------- papan ketik (iPad Magic Keyboard / laptop) ---------- */
  function twTombol(e) {
    if (!Q || !Q.tw) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const k = e.key, mod = e.metaKey || e.ctrlKey, A = Q.tw.alat;
    let ok = true;
    if (mod && (k === 'z' || k === 'Z')) { if (e.shiftKey) twUlangi(); else twUrung(); }
    else if (mod && (k === 'y' || k === 'Y')) twUlangi();
    else if (mod || e.altKey) ok = false;
    else if (/^[1-6]$/.test(k)) twAksi('kuas:' + TW_KUAS[+k - 1][0]);
    else if (k === '[') twAksi('tebal-');
    else if (k === ']') twAksi('tebal+');
    else if (k === ',' && A.kuas === 'kaligrafi') twAksi('sudut-');
    else if (k === '.' && A.kuas === 'kaligrafi') twAksi('sudut+');
    else if (k === 'e' || k === 'E') twAksi('mode-hapus');
    else if (k === 'q' || k === 'Q') { if (!twCincinTutup()) twAksi('cincin'); }
    else if (k === 'Escape') ok = twCincinTutup() || twPopTutup();
    else ok = false;
    if (ok) { e.preventDefault(); e.stopPropagation(); }
  }

  const twDalamCakupan = (s) => Q.tw.mode === 'hal' || s.k === Q.tw.k;
  function twUrung() {
    const tampil = new Set(twHal().map((h) => h.dataset.hal));
    for (let i = Q.tw.urutan.length - 1; i >= 0; i--) {
      const [p, s] = Q.tw.urutan[i];
      if (p === 'hapus') {   // urungkan penghapusan objek: goresan dikembalikan ke urutan semula
        if (!s.some(([h, g]) => tampil.has(h) && twDalamCakupan(g))) continue;
        const u = Q.tw.urutan.splice(i, 1)[0]; (Q.tw.ulang = Q.tw.ulang || []).push(u);
        for (let j = s.length - 1; j >= 0; j--) { const [h, g, idx] = s[j], L = (Q.tw.gores[h] = Q.tw.gores[h] || []); L.splice(Math.min(idx, L.length), 0, g); }
        twLukis(); twSembunyiHasil(); twHapusUmpan(); return;
      }
      if (!tampil.has(p) || !twDalamCakupan(s)) continue;
      const u = Q.tw.urutan.splice(i, 1)[0]; (Q.tw.ulang = Q.tw.ulang || []).push(u);
      const L = Q.tw.gores[p] || [], j = L.indexOf(s); if (j >= 0) L.splice(j, 1);
      twLukis(); twSembunyiHasil(); twHapusUmpan(); return;
    }
    toast('Belum ada tulisan untuk diurungkan', 1800);
  }
  function twHapus() {
    const tampil = new Set(twHal().map((h) => h.dataset.hal));
    let ada = false;
    tampil.forEach((p) => { const L = Q.tw.gores[p] || []; const sisa = L.filter((s) => !twDalamCakupan(s)); if (sisa.length !== L.length) ada = true; Q.tw.gores[p] = sisa; });
    Q.tw.urutan = Q.tw.urutan.filter(([p, s]) => (p === 'hapus' ? !s.every(([h, g]) => tampil.has(h) && twDalamCakupan(g)) : !(tampil.has(p) && twDalamCakupan(s))));
    twLukis(); twHapusUmpan(); twSembunyiHasil();
    if (!ada) toast('Belum ada tulisan', 1600);
  }
  async function twPindah(d) {
    twSembunyiHasil();
    if (Q.tw.mode === 'ayat') {
      const daf = twAyatTampil(), i = daf.indexOf(Q.tw.k), j = i + d;
      if (j >= 0 && j < daf.length) { Q.tw.k = daf[j]; return twSiapkan(true); }
    }
    const hal = (Q.tampil || [Q.hal]).map(Number);
    const np = d > 0 ? Math.max(...hal) + 1 : Math.min(...hal) - 1;
    if (np < 1 || np > TOTAL_HAL) return toast(d > 0 ? 'Ini halaman terakhir' : 'Ini halaman pertama', 1600);
    const lama = Q.tw.k;
    await tampilkan(np);
    if (!Q || !Q.tw) return;
    const daf = twAyatTampil();
    if (Q.tw.mode === 'ayat') Q.tw.k = d > 0 ? daf[0] : (daf[daf.length - 1] === lama && daf.length > 1 && !Q.el.querySelector(`.qk-buka .qk-k[data-a="${lama}"]`) ? daf[daf.length - 2] : daf[daf.length - 1]);
    twSiapkan(true);
  }

  /* ---------- penilaian ---------- */
  function twMelebar(a, w, h, r) {
    if (r <= 0) return a;
    const t = new Uint8Array(w * h), o = new Uint8Array(w * h), ps = new Int32Array(Math.max(w, h) + 1);
    for (let y = 0; y < h; y++) {
      const b = y * w; ps[0] = 0;
      for (let x = 0; x < w; x++) ps[x + 1] = ps[x] + a[b + x];
      for (let x = 0; x < w; x++) t[b + x] = ps[Math.min(w, x + r + 1)] - ps[Math.max(0, x - r)] > 0 ? 1 : 0;
    }
    for (let x = 0; x < w; x++) {
      ps[0] = 0;
      for (let y = 0; y < h; y++) ps[y + 1] = ps[y] + t[y * w + x];
      for (let y = 0; y < h; y++) o[y * w + x] = ps[Math.min(h, y + r + 1)] - ps[Math.max(0, y - r)] > 0 ? 1 : 0;
    }
    return o;
  }
  const twAlfa = (c, w, h) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 100 ? 1 : 0; return a; };
  /** bentuk huruf ayat sasaran digambar ulang dari font halaman, tepat di posisi tiap kata */
  function twTopeng(isi, target, gw, gh) {
    const c = document.createElement('canvas'); c.width = gw; c.height = gh;
    const x = c.getContext('2d'), ir = isi.getBoundingClientRect(), sc = ir.width / isi.offsetWidth, g = gw / isi.offsetWidth;
    let n = 0;
    isi.querySelectorAll('.qk-k:not(.end)').forEach((s) => {
      if (!target.has(s.dataset.a)) return;
      const cs = getComputedStyle(s), fs = parseFloat(cs.fontSize), r = s.getBoundingClientRect();
      const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0;
      const x0 = (r.left - ir.left) / sc + pl, x1 = (r.right - ir.left) / sc - pr, y0 = (r.top - ir.top) / sc + pt;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.font = `${fs}px ${cs.fontFamily}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.direction = 'ltr';
      const mt = x.measureText(s.textContent);
      const A = mt.fontBoundingBoxAscent != null ? mt.fontBoundingBoxAscent : fs * 0.8, D = mt.fontBoundingBoxDescent != null ? mt.fontBoundingBoxDescent : fs * 0.2;
      const lineH = parseFloat(cs.lineHeight) || fs;
      const base = y0 + (lineH - (A + D)) / 2 + A, sx = mt.width ? (x1 - x0) / mt.width : 1;
      x.setTransform(g * sx, 0, 0, g, g * x0, g * base);
      x.fillStyle = '#000'; x.fillText(s.textContent, 0, 0); n++;
    });
    return { a: n ? twAlfa(c, gw, gh) : new Uint8Array(gw * gh), n };
  }
  function twNilai() {
    const target = new Set(twTarget());
    let nG = 0, nGk = 0, nI = 0, nIk = 0;
    const umpan = [];
    twHal().forEach((hal) => {
      const isi = hal.querySelector('.qk-isi'); if (!isi || !isi.offsetWidth) return;
      const W = isi.offsetWidth, H = isi.offsetHeight, g = Math.min(2, 560 / W), gw = Math.max(1, Math.round(W * g)), gh = Math.max(1, Math.round(H * g));
      const m = twTopeng(isi, target, gw, gh);
      const gores = (Q.tw.gores[hal.dataset.hal] || []).filter(twDalamCakupan);
      if (!m.n && !gores.length) return;
      const kc = document.createElement('canvas'); kc.width = gw; kc.height = gh;
      const kx = twCtx(kc); gores.forEach((s) => twGambarGores(kx, s, gw, gh, true));
      const ink = twAlfa(kc, gw, gh);
      const pena = twPena(isi) * gw;
      const gD = twMelebar(m.a, gw, gh, Math.round(pena * 0.6 + 1.5));   // toleransi tepi huruf
      const iD = twMelebar(ink, gw, gh, Math.round(pena * 0.5 + 1));     // huruf dianggap tertutup bila tinta sangat dekat
      const u = new Uint8Array(gw * gh);   // 1 = huruf belum tertutup, 2 = tinta keluar huruf
      for (let i = 0; i < u.length; i++) {
        if (m.a[i]) { nG++; if (iD[i]) nGk++; else u[i] = 1; }
        if (ink[i]) { nI++; if (gD[i]) nIk++; else u[i] = 2; }
      }
      umpan.push({ isi, gw, gh, u });
    });
    const cak = nG ? nGk / nG : 0, tep = nI ? nIk / nI : 0;
    const nilai = !nG || !nI ? 0 : Math.round(100 * Math.min(1, cak / TW_CAK) * Math.min(1, tep / TW_TEP));
    return { nilai, cak, tep, umpan, kosong: !nI };
  }
  function twHapusUmpan() { if (Q) Q.el.querySelectorAll('canvas.qk-tw-umpan').forEach((c) => c.remove()); }
  function twPeriksa() {
    const h = twNilai();
    if (h.kosong) return toast(Q.tw.mode === 'ayat' ? 'Tebali dulu huruf ayat yang berwarna abu-abu' : 'Tebali dulu huruf di halaman ini', 2400);
    twHapusUmpan();
    h.umpan.forEach(({ isi, gw, gh, u }) => {
      const c = document.createElement('canvas'); c.className = 'qk-tw-umpan'; c.width = gw; c.height = gh;
      const x = c.getContext('2d'), im = x.createImageData(gw, gh), d = im.data;
      for (let i = 0; i < u.length; i++) {
        if (u[i] === 1) { d[i * 4] = 220; d[i * 4 + 1] = 38; d[i * 4 + 2] = 38; d[i * 4 + 3] = 170; }
        else if (u[i] === 2) { d[i * 4] = 234; d[i * 4 + 1] = 140; d[i * 4 + 2] = 12; d[i * 4 + 3] = 150; }
      }
      x.putImageData(im, 0, 0); isi.appendChild(c);
    });
    const kelas = h.nilai >= 90 ? 'baik' : h.nilai >= 70 ? 'sedang' : '';
    const pesan = h.nilai >= 100 ? 'Sempurna, semua huruf tertutup rapi'
      : h.cak < TW_CAK && h.tep < TW_TEP ? 'Tebali bagian merah, jaga tinta tetap di atas huruf'
      : h.cak < TW_CAK ? 'Tebali bagian yang masih merah'
      : 'Tinta oranye keluar dari huruf, tulis lebih rapi';
    const el = Q.el.querySelector('.qk-twbar .hasil'); if (!el) return;
    const cak = Math.round(h.cak * 100), tep = Math.round(h.tep * 100);
    el.innerHTML = `<div class="angka" style="--p:0" role="img" aria-label="Nilai ${h.nilai}"><span>0</span></div><div class="rinci"><b class="pesan">${esc(pesan)}</b>
      <div class="ukur"><span>Cakupan <em data-a="cak">0</em>%</span><i><s data-b="cak"></s></i></div>
      <div class="ukur"><span>Ketepatan <em data-a="tep">0</em>%</span><i><s data-b="tep"></s></i></div>
      <small class="ket"><i style="background:#dc2626"></i>belum ditebali<i style="background:#ea8c0c"></i>keluar huruf</small></div><button type="button" class="x" data-tw="tutup-hasil" aria-label="Tutup nilai">${ik('x')}</button>`;
    el.hidden = false;
    twAnimNilai(el, h.nilai, cak, tep, kelas);
  }
  /** angka & cincin progres naik dari 0 ke nilai akhir (ease-out); umpan merah/oranye muncul setelahnya; nilai 100 → confetti */
  let twRafNilai = 0;
  function twAnimNilai(el, nilai, cak, tep, kelas) {
    cancelAnimationFrame(twRafNilai);
    const A = el.querySelector('.angka'), N = A.querySelector('span'), eC = el.querySelector('[data-a="cak"]'), eT = el.querySelector('[data-a="tep"]'), bC = el.querySelector('[data-b="cak"]'), bT = el.querySelector('[data-b="tep"]');
    const umpan = [...Q.el.querySelectorAll('canvas.qk-tw-umpan')]; umpan.forEach((c) => { c.style.opacity = '0'; });
    const warna = (v) => (v >= 90 ? 'baik' : v >= 70 ? 'sedang' : '');
    const selesai = () => {
      N.textContent = nilai; A.style.setProperty('--p', nilai); A.className = 'angka ' + kelas + ' tuntas' + (nilai >= 100 ? ' sempurna' : '');
      eC.textContent = cak; eT.textContent = tep; bC.style.width = cak + '%'; bT.style.width = tep + '%';
      el.classList.add('tuntas');
      // 1.0.46: kabari aplikasi induk (mis. ajakan masuk untuk pengunjung) — hanya nomor ayat & nilai, coretan tidak dikirim
      try { window.dispatchEvent(new CustomEvent('kekal-tulis-nilai', { detail: { k: (Q && Q.tw && Q.tw.k) || null, nilai } })); } catch (e) {}
      umpan.forEach((c) => { c.style.transition = 'opacity .45s ease'; c.style.opacity = ''; });
      if (nilai >= 100) twConfetti(10000);
    };
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return selesai();
    el.classList.remove('tuntas');
    const dur = Math.max(700, 1400 * Math.max(nilai, cak, tep) / 100), t0 = performance.now();
    const langkah = (t) => {
      if (!el.isConnected || el.hidden) return;
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(nilai * e);
      N.textContent = v; A.style.setProperty('--p', nilai * e); A.className = 'angka ' + warna(v);
      eC.textContent = Math.round(cak * e); eT.textContent = Math.round(tep * e);
      bC.style.width = cak * e + '%'; bT.style.width = tep * e + '%';
      if (k < 1) twRafNilai = requestAnimationFrame(langkah); else selesai();
    };
    twRafNilai = requestAnimationFrame(langkah);
  }
  /* ---------- confetti nilai 100 — gaya perayaan klaim slip gaji: ledakan dari tengah lalu hujan berulang 10 detik ----------
     ringan: 1 kanvas, partikel dipakai ulang, jeda saat tab tersembunyi; setelah 10 detik partikel dibiarkan jatuh habis */
  let twKonf = null;
  function twConfetti(ms) {
    if (!Q) return;
    const pg = Q.el.querySelector('.qk-panggung'); if (!pg) return;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (twKonf) { twKonf.loop = !reduce; twKonf.akhir = performance.now() + (ms || 10000); return; }   // sedang berjalan: diperpanjang
    const cv = document.createElement('canvas'); cv.className = 'qk-tw-konfeti'; cv.setAttribute('aria-hidden', 'true'); pg.appendChild(cv);
    const C = twKonf = { cv, ctx: cv.getContext('2d'), raf: 0, parts: [], loop: !reduce, w: 0, h: 0, dpr: 1, last: 0, akhir: performance.now() + (ms || 10000) };
    const size = () => {
      C.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      C.w = pg.clientWidth; C.h = pg.clientHeight;
      cv.width = Math.round(C.w * C.dpr); cv.height = Math.round(C.h * C.dpr);
      C.ctx.setTransform(C.dpr, 0, 0, C.dpr, 0, 0);
    };
    size();
    const colors = ['#f43f5e', '#f59e0b', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899'];
    const max = C.w < 640 ? 55 : 90, rnd = (a, b) => a + Math.random() * (b - a);
    const reset = (p, burst) => {
      p.color = colors[(Math.random() * colors.length) | 0];
      p.shape = Math.random() < 0.6 ? 0 : (Math.random() < 0.5 ? 1 : 2);   // 0 kertas, 1 bulat, 2 pita
      p.s = rnd(6, 11);
      p.rot = rnd(0, Math.PI * 2); p.vr = rnd(-0.2, 0.2);
      p.tilt = rnd(0, Math.PI * 2); p.vt = rnd(0.05, 0.12);
      p.sway = rnd(0, Math.PI * 2); p.vs = rnd(0.02, 0.05);
      if (burst) { const a = rnd(-Math.PI * 0.92, -Math.PI * 0.08), v = rnd(7, 15); p.x = C.w / 2; p.y = C.h * 0.45; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; }
      else { p.x = rnd(0, C.w); p.y = rnd(-C.h * 0.25, -20); p.vx = rnd(-0.6, 0.6); p.vy = rnd(1.4, 2.8); }
    };
    for (let i = 0; i < max; i++) { const p = {}; reset(p, i < max * 0.7); if (i >= max * 0.7) p.y -= rnd(0, C.h * 0.6); C.parts.push(p); }
    const frame = (t) => {
      C.raf = 0;
      if (twKonf !== C || !cv.isConnected || !Q || !Q.tw) return twConfettiHenti(C);
      const sisa = C.akhir - t;
      if (sisa < 2500) C.loop = false;                                   // 2,5 detik terakhir: tidak didaur ulang, hujan mereda
      const dt = Math.min(2.5, C.last ? (t - C.last) / 16.67 : 1); C.last = t;
      const ctx = C.ctx; ctx.clearRect(0, 0, C.w, C.h);
      ctx.globalAlpha = sisa < 800 ? Math.max(0, sisa / 800) : 1;          // memudar halus di akhir
      let alive = 0;
      for (const p of C.parts) {
        if (p.dead) continue;
        p.vx *= Math.pow(0.985, dt);
        p.vy = Math.min(p.vy + 0.18 * dt, 3.2);
        p.sway += p.vs * dt; p.tilt += p.vt * dt; p.rot += p.vr * dt;
        p.x += (p.vx + Math.sin(p.sway) * 0.9) * dt; p.y += p.vy * dt;
        if (p.y > C.h + 20) { if (C.loop) reset(p, false); else { p.dead = true; continue; } }
        alive++;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        const sy = Math.cos(p.tilt);
        if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.s * 0.35, 0, Math.PI * 2); ctx.fill(); }
        else if (p.shape === 2) ctx.fillRect(-p.s * 0.15, -p.s, p.s * 0.3, p.s * 2 * sy);
        else ctx.fillRect(-p.s / 2, -p.s * 0.3 * sy, p.s, p.s * 0.6 * sy);
        ctx.restore();
      }
      if (!alive || sisa <= 0) return twConfettiHenti(C);
      C.raf = requestAnimationFrame(frame);
    };
    C.onVis = () => {
      if (twKonf !== C) return;
      if (document.hidden) { cancelAnimationFrame(C.raf); C.raf = 0; }
      else if (!C.raf) { C.last = 0; C.raf = requestAnimationFrame(frame); }
    };
    C.onResize = size;
    document.addEventListener('visibilitychange', C.onVis);
    window.addEventListener('resize', C.onResize);
    C.raf = requestAnimationFrame(frame);
  }
  function twConfettiHenti(C) {
    C = C || twKonf; if (!C) return;
    if (C.raf) cancelAnimationFrame(C.raf); C.raf = 0;
    document.removeEventListener('visibilitychange', C.onVis);
    window.removeEventListener('resize', C.onResize);
    C.cv.remove(); if (twKonf === C) twKonf = null;
  }
  function twSembunyiHasil() { cancelAnimationFrame(twRafNilai); const el = Q && Q.el.querySelector('.qk-twbar .hasil'); if (el) el.hidden = true; twHapusUmpan(); }

  /* ---------- bilah menulis ---------- */
  function twBar() {
    let b = Q.el.querySelector('.qk-twbar'); if (b) return b;
    b = document.createElement('div'); b.className = 'qk-twbar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Latihan menulis ayat');
    b.innerHTML = `<div class="hasil" hidden></div>
      <div class="b1"><button type="button" data-tw="berikut" aria-label="Berikutnya" title="Berikutnya">${ik('kiri')}</button><div class="lbl"><b></b><small></small></div><button type="button" data-tw="sebelum" aria-label="Sebelumnya" title="Sebelumnya">${ik('kanan')}</button>
        <div class="mode" role="group" aria-label="Satuan latihan"><button type="button" data-tw="m-ayat">Ayat</button><button type="button" data-tw="m-hal">Halaman</button></div></div>
      <div class="b2"><button type="button" data-tw="keluar" title="Keluar dari latihan menulis">${ik('x')}<span>Keluar</span></button><button type="button" data-tw="urung" title="Urungkan coretan terakhir">${ik('urung')}<span>Urungkan</span></button><button type="button" data-tw="hapus" title="Hapus tulisan">${ik('sampah')}<span>Hapus</span></button><button type="button" class="utama" data-tw="periksa">${ik('centang')}<span>Periksa</span></button></div>`;
    ['pointerdown', 'touchstart'].forEach((t) => b.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-tw]'); if (!t || !Q || !Q.tw) return;
      const a = t.dataset.tw;
      if (a === 'keluar') return twKeluar();
      if (a === 'berikut') return twPindah(1);
      if (a === 'sebelum') return twPindah(-1);
      if (a === 'm-ayat' || a === 'm-hal') { const m = a === 'm-ayat' ? 'ayat' : 'hal'; if (m !== Q.tw.mode) { Q.tw.mode = m; twSembunyiHasil(); twSiapkan(true); } return; }
      if (a === 'urung') { twSembunyiHasil(); return twUrung(); }
      if (a === 'hapus') return twHapus();
      if (a === 'periksa') return twPeriksa();
      if (a === 'tutup-hasil') return twSembunyiHasil();
    });
    Q.el.querySelector('.qk-panggung').appendChild(b);
    return b;
  }
  function twSegarBar() {
    const b = Q.el.querySelector('.qk-twbar'); if (!b) return;
    const hal = (Q.tampil || [Q.hal]).map(Number);
    if (Q.tw.mode === 'ayat' && Q.tw.k) { const { s, a } = pecah(Q.tw.k); b.querySelector('.lbl b').textContent = `${namaSurah(s)} · ayat ${a}`; b.querySelector('.lbl small').textContent = 'Tebali huruf abu-abu'; }
    else { b.querySelector('.lbl b').textContent = hal.length > 1 ? `Halaman ${Math.min(...hal)}–${Math.max(...hal)}` : `Halaman ${hal[0]}`; b.querySelector('.lbl small').textContent = 'Tebali seluruh halaman'; }
    b.querySelector('[data-tw="m-ayat"]').classList.toggle('on', Q.tw.mode === 'ayat');
    b.querySelector('[data-tw="m-hal"]').classList.toggle('on', Q.tw.mode === 'hal');
  }

  /* ---------- kartu "Lanjutkan": terakhir dibaca & terakhir ditulis ---------- */
  function waktuLalu(t) {
    const d = (Date.now() - t) / 1000; if (!t || d < 0) return '';
    if (d < 60) return 'Baru saja'; if (d < 3600) return Math.floor(d / 60) + ' menit lalu'; if (d < 86400) return Math.floor(d / 3600) + ' jam lalu';
    const h = Math.floor(d / 86400); return h === 1 ? 'Kemarin' : h + ' hari lalu';
  }
  function lanjutJadwal() { if (!Q) return; Q.lanjutSampai = Date.now() + 6000; clearTimeout(Q.tLanjut); Q.tLanjut = setTimeout(lanjutSegar, 900); }
  function lanjutSegar() {
    if (!Q || Q.lanjutTutup || !Q.lanjutSampai || Date.now() < Q.lanjutSampai - 5200) return;
    const ada = Q.el.querySelector('.qk-lanjutkan:not(.keluar)');
    if (!ada && Date.now() > Q.lanjutSampai) return;
    if (Q.tw || (Q.uji && Q.uji.aktif)) return;
    const kartu = [];
    if (Q.terakhir) kartu.push(['baca', 'penanda', 'Terakhir dibaca', Q.terakhir, 'Lanjut']);
    if (Q.tulisAkhir) kartu.push(['tulis', 'pena', 'Terakhir ditulis', Q.tulisAkhir, 'Lanjut']);
    if (!kartu.length) { if (ada) tutupHalus(ada); return; }
    const html = kartu.map(([j, i, n, v, tb]) => {
      const { s, a } = pecah(v.k), sur = SURAH[s - 1], w = waktuLalu(v.t);
      return `<button type="button" class="kartu ${j}" data-lj="${j}" aria-label="${esc(tb + ': ' + namaSurah(s) + ' ayat ' + a)}"><span class="kp">${ik(i)}${n}</span><b>${esc(namaSurah(s))} · ayat ${a}</b><span class="bw"><em>${esc(w || (sur ? 'Surah ke-' + s : ''))}</em><span class="tb">${tb}</span></span></button>`;
    }).join('');
    const el = ada || document.createElement('div');
    if (!ada) {
      el.className = 'qk-lanjutkan'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Lanjutkan');
      el.addEventListener('click', lanjutKlik);
      ['pointerdown', 'touchstart'].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
      Q.el.querySelector('.qk-panggung').appendChild(el);
      clearTimeout(Q.tLanjutTutup); Q.tLanjutTutup = setTimeout(lanjutTutup, 15000);
    }
    el.innerHTML = `<div class="isi">${html}</div><button type="button" class="x" data-lj="x" aria-label="Tutup">${ik('x')}</button>`;
  }
  function lanjutTutup() {
    if (!Q) return;
    Q.lanjutTutup = true; clearTimeout(Q.tLanjutTutup); clearTimeout(Q.tLanjut);
    const el = Q.el.querySelector('.qk-lanjutkan'); if (el) tutupHalus(el);
  }
  function lanjutKlik(e) {
    e.stopPropagation();
    const b = e.target.closest('[data-lj]'); if (!b || !Q) return;
    const j = b.dataset.lj; lanjutTutup();
    if (j === 'baca' && Q.terakhir) keAyat(Q.terakhir.k);
    if (j === 'tulis' && Q.tulisAkhir) twMulai(Q.tulisAkhir.k);
  }

  /* ---------- layar penuh ---------- */
  const elPenuh = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  function segarkanPenuh() {
    if (!Q) return;
    const asli = elPenuh() === Q.el;
    if (!asli && !Q.semu) Q.el.classList.remove('penuh');
    else Q.el.classList.add('penuh');
    Q.el.classList.toggle('semu', !!Q.semu && !asli);
    let x = Q.el.querySelector(':scope > .qk-penuh-x');
    if (Q.el.classList.contains('penuh')) {   // semua perangkat: tombol keluar yang jelas di kiri atas
      if (!x) {
        x = document.createElement('button'); x.type = 'button'; x.className = 'qk-penuh-x'; x.title = 'Keluar layar penuh'; x.setAttribute('aria-label', 'Keluar layar penuh'); x.innerHTML = ik('x');
        ['pointerdown', 'touchstart'].forEach((t) => x.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
        x.addEventListener('click', (e) => { e.stopPropagation(); aturPenuh(false); });
        Q.el.appendChild(x);
      }
      if (!Q.xAktif) { Q.xAktif = true; tampilX(); }
    } else { if (x) x.remove(); Q.xAktif = false; clearTimeout(Q.tX); Q.el.classList.remove('x-sembunyi'); }
    const b = Q.el.querySelector('[data-qk="penuh"]');
    if (Q.el.classList.contains('penuh')) { if (!Q.sudahPenuh) { Q.sudahPenuh = true; tampilBilah(); } }
    else { Q.sudahPenuh = false; clearTimeout(Q.tSembunyi); Q.el.classList.remove('bilah-sembunyi'); }
    if (b) { const on = Q.el.classList.contains('penuh'); b.innerHTML = ik(on ? 'kecil' : 'layar'); b.title = on ? 'Keluar layar penuh' : 'Layar penuh'; b.setAttribute('aria-label', b.title); }
  }
  // bilah tombol di layar penuh: muncul saat area kosong diketuk, sembunyi lagi setelah 3 detik tanpa aktivitas
  function jadwalSembunyi() {
    if (!Q) return; clearTimeout(Q.tSembunyi);
    if (!Q.el.classList.contains('penuh')) return;
    Q.tSembunyi = setTimeout(() => {
      if (!Q || !Q.el.classList.contains('penuh')) return;
      const sibuk = Q.el.querySelector('.qk-roda:not(.keluar), .qk-menu.laju:not(.keluar), .qk-tirai:not(.keluar)') || (Q.el.querySelector('.qk-pemutar') || document.body).contains(document.activeElement) && document.activeElement.tagName === 'SELECT';
      if (sibuk) return jadwalSembunyi();
      Q.el.classList.add('bilah-sembunyi');
    }, 3000);
  }
  function tampilBilah() { if (!Q) return; Q.el.classList.remove('bilah-sembunyi'); jadwalSembunyi(); }
  function ketukKosong() {
    if (!Q || !Q.el.classList.contains('penuh')) return;
    if (Q.el.classList.contains('bilah-sembunyi')) tampilBilah(); else { clearTimeout(Q.tSembunyi); Q.el.classList.add('bilah-sembunyi'); }
  }
  /** tombol X layar penuh: hilang setelah 3 detik tanpa sentuhan, muncul lagi begitu layar disentuh / tetikus bergerak */
  function tampilX() {
    if (!Q || !Q.el.classList.contains('penuh')) return;
    Q.el.classList.remove('x-sembunyi'); clearTimeout(Q.tX);
    Q.tX = setTimeout(() => { if (Q && Q.el.classList.contains('penuh')) Q.el.classList.add('x-sembunyi'); }, 3000);
  }
  /** Apple Pencil / stylus: di Safari iPad ketukan pena pada tombol kadang tidak menjadi "click" (mis. saat menulis
      atau perbesar aktif). Ketukan pena yang singkat pada tombol mushaf langsung dijalankan; klik asli yang menyusul
      untuk tombol yang sama diabaikan agar tidak terpanggil dua kali. */
  (function pasangKetukPena() {
    if (typeof document === 'undefined' || document.qkKetukPena) return; document.qkKetukPena = true;
    const SASARAN = 'button,[role="button"],[role="menuitem"],[role="menuitemradio"],[role="tab"],[role="option"],a[href],label,summary,input[type="checkbox"],input[type="radio"],[data-twa],[data-tw]';
    const milikMushaf = (el) => el && el.closest('.qk,#qk-cpop,[class^="qk-"],[class*=" qk-"]');
    const cari = (t) => { const el = t && t.closest ? t.closest(SASARAN) : null; return el && milikMushaf(el) && !el.disabled && !el.closest('[inert]') ? el : null; };
    let K = null;
    document.addEventListener('pointerdown', (e) => {
      K = null; if (e.pointerType !== 'pen' || !e.isPrimary) return;
      const el = cari(e.target); if (el) K = { el, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
    }, true);
    document.addEventListener('pointermove', (e) => { if (K && e.pointerId === K.id && Math.hypot(e.clientX - K.x, e.clientY - K.y) > 14) K = null; }, true);
    document.addEventListener('pointercancel', (e) => { if (K && e.pointerId === K.id) K = null; }, true);
    document.addEventListener('pointerup', (e) => {
      const k = K; K = null;
      if (!k || e.pointerId !== k.id || performance.now() - k.t > 900 || Math.hypot(e.clientX - k.x, e.clientY - k.y) > 14) return;
      const di = cari(document.elementFromPoint(e.clientX, e.clientY));
      if (di !== k.el || !k.el.isConnected) return;
      k.el.qkPena = performance.now();
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, detail: 1 });
      k.el.dispatchEvent(ev);
      if (k.el.matches('input,button,a,[tabindex]')) { try { k.el.focus({ preventScroll: true }); } catch (er) {} }
    }, true);
    // klik asli yang menyusul ketukan pena yang sudah dijalankan → abaikan
    document.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      const el = cari(e.target); if (!el || !el.qkPena) return;
      if (performance.now() - el.qkPena < 800) { e.stopImmediatePropagation(); e.preventDefault(); }
      el.qkPena = 0;
    }, true);
  })();
  async function aturPenuh(mau) {
    const on = Q.el.classList.contains('penuh');
    if (mau == null) mau = !on;
    if (mau === on) return;
    if (mau) {
      const minta = Q.el.requestFullscreen || Q.el.webkitRequestFullscreen;
      let ok = false;
      // iPad/iPhone: layar penuh asli Safari tertutup sendiri saat layar diusap ke bawah → pakai layar penuh semu,
      // keluar hanya lewat tombol tutup di kiri atas (atau tombol layar penuh / Esc)
      const apelSentuh = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (minta && !apelSentuh) { try { await minta.call(Q.el, { navigationUI: 'hide' }); ok = true; } catch (e) {} }
      if (!ok) { Q.semu = true; const h = document.documentElement.style; Q.overflowLama = [h.overflow, h.overscrollBehavior, document.body.style.overscrollBehavior]; h.overflow = 'hidden'; h.overscrollBehavior = 'none'; document.body.style.overscrollBehavior = 'none'; }
    } else {
      if (Q.semu) { Q.semu = false; const L = Q.overflowLama || [], h = document.documentElement.style; h.overflow = L[0] || ''; h.overscrollBehavior = L[1] || ''; document.body.style.overscrollBehavior = L[2] || ''; }
      if (elPenuh() === Q.el) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    }
    segarkanPenuh();
  }

  /** Tutup elemen dengan animasi keluar, lalu hapus. */
  function tutupHalus(el) {
    if (!el || el.dataset.keluar) return;
    el.dataset.keluar = '1'; el.classList.add('keluar');
    let selesai = false; const hapus = () => { if (!selesai) { selesai = true; el.remove(); } };
    el.addEventListener('animationend', (e) => { if (e.target === el) hapus(); });
    setTimeout(hapus, 420);
  }

  const NAMA_RUB = { 1: ['الحِزْب'], 2: ['رُبُع', 'الحِزْب'], 3: ['نِصْف', 'الحِزْب'], 0: ['ثَلاثَة', 'أَرْبَاع', 'الحِزْب'] };
  const ARTI_RUB = { 1: 'awal hizb', 2: '¼ hizb', 3: '½ hizb', 0: '¾ hizb' };
  function htmlHizb(d, rubSblm, ukur) {
    if (!ukur || d.awal) return '';
    const kanan = d.p % 2 === 1;
    const tinggiBaris = (ukur.h - 2 * ukur.atas) / 15;
    return d.rub.filter((x, i) => (i === 0 ? rubSblm != null && x.rub !== rubSblm : true)).map((x) => {
      const pos = x.rub % 4;
      const awalJuz = x.rub % 8 === 1;
      const baris = awalJuz ? ['الجُزْء', angkaAr(x.juz)] : NAMA_RUB[pos].concat(angkaAr(x.hizb));
      const judul = awalJuz ? `Awal Juz ${x.juz}` : `Hizb ${x.hizb} · ${ARTI_RUB[pos]}`;
      const atas = Math.round(ukur.atas + (x.L - 0.5) * tinggiBaris);
      return `<div class="qk-hizb ${kanan ? 'kanan' : 'kiri'}" data-hizb="${x.hizb}" role="button" tabindex="0" style="top:${atas}px" title="${judul} (mulai ${esc(labelAyat(x.k))}) · ketuk untuk pindah hizb">${baris.map((t) => `<span>${t}</span>`).join('')}</div>`;
    }).join('');
  }
  function htmlSajdah(d, rubSblm, ukur) {
    if (!ukur || !d.sajdah || !d.sajdah.length) return '';
    const kanan = d.p % 2 === 1, tinggiBaris = (ukur.h - 2 * ukur.atas) / 15;
    const barisHizb = d.awal ? [] : d.rub.filter((x, i) => (i === 0 ? rubSblm != null && x.rub !== rubSblm : true)).map((x) => x.L);
    return d.sajdah.map((x) => {
      let L = x.L;
      if (barisHizb.some((h) => Math.abs(h - L) < 2.6)) L = L <= 12 ? L + 2.8 : L - 2.8;   // jangan menumpuk tanda hizb
      const atas = Math.round(ukur.atas + (Math.max(1, Math.min(15, L)) - 0.5) * tinggiBaris);
      return `<div class="qk-hizb qk-sajdah ${kanan ? 'kanan' : 'kiri'}" data-sajdah="${x.no}" role="button" tabindex="0" style="top:${atas}px" title="Ayat sajdah ${x.no} dari 15 (${esc(labelAyat(x.k))}) · ketuk untuk melihat semua ayat sajdah"><span>سَجْدَة</span></div>`;
    }).join('');
  }
  function bayangTumpukan(p, kanan) {
    // tebal tumpukan sama di kanan (halaman ganjil) dan kiri (halaman genap)
    const n = 7, arah = kanan ? 1 : -1, lapis = [];
    // tiap lembar: kertas terang lalu garis tepi tipis yang lebih gelap, seperti tepi buku
    for (let i = 1; i <= n; i++) {
      const x = (arah * i * 1.7).toFixed(1), y = (i * 0.45).toFixed(2);
      lapis.push(`${x}px ${y}px 0 ${i % 2 ? '#fbf6ea' : '#bca97f'}`);
    }
    lapis.push(`${(arah * (n * 1.7 + 2)).toFixed(1)}px ${(n * 0.45 + 2).toFixed(1)}px 7px rgba(60,40,10,.28)`);
    return lapis.join(',');
  }
  // rentang ayat surah pertama di halaman, mis. "٧–١٦"
  function ayatSurahDiHal(d) {
    let lo = 0, hi = 0;
    for (let L = 1; L <= 15; L++) {
      const b = d.baris[L]; if (!b) continue;
      b.kata.forEach((w) => { const [ss, aa] = String(w.k).split(':').map(Number); if (ss !== d.surahPertama) return; if (!lo || aa < lo) lo = aa; if (aa > hi) hi = aa; });
    }
    return [lo, hi];
  }
  function rentangKartu(d) {
    const [lo, hi] = ayatSurahDiHal(d); if (!lo) return '';
    return `<span class="ay">${angkaAr(lo)}${hi !== lo ? '–' + angkaAr(hi) : ''}</span>`;
  }
  function htmlHal(d, kelas, gaya, rubSblm, ukur) {
    const sur = SURAH[d.surahPertama - 1];
    let isi = '';
    for (let L = 1; L <= 15; L++) {
      const b = d.baris[L], t = d.tanda[L];
      if (b) isi += `<div class="qk-baris" data-l="${L}">${b.kata.map((w) => `<span class="qk-k${w.t === 'end' ? ' end' : ''}${w.wr ? ' w-' + w.wr : ''}${w.a % 2 ? '' : ' zb'}" data-a="${w.k}"${w.t === 'word' ? ` data-w="${w.pos}"` : ''}>${w.g}</span>`).join('')}</div>`;
      else if (t && t.jenis === 'judul') isi += `<div class="qk-judul" data-s="${t.s}"><button type="button" class="bl ay" title="Pilih ayat" aria-label="Pilih ayat surah ini (${SURAH[t.s - 1] ? SURAH[t.s - 1].ayat : ''} ayat)">${SURAH[t.s - 1] ? angkaAr(SURAH[t.s - 1].ayat) : ''}</button><button type="button" class="nm" title="Pilih surah & ayat" aria-label="Pilih surah dan ayat"><span class="kal" aria-hidden="true">${kodeSurah(t.s)}</span><span class="ar">سُورَةُ ${esc(SURAH[t.s - 1] ? SURAH[t.s - 1].ar : '')}</span></button><button type="button" class="bl no" data-jenis="surah" title="Pindah surah" aria-label="Pindah ke surah lain (surah ke-${t.s})">${angkaAr(t.s)}</button></div>`;
      else if (t && t.jenis === 'bism') isi += `<div class="qk-bism">${BISMILLAH}</div>`;
      else if (!d.awal) isi += '<div></div>';
      // (halaman 1–2: baris kosong tanpa tanda tidak digambar)
    }
    const tunggal = /tunggal/.test(kelas);
    return `<div class="qk-hal ${kelas}" data-hal="${d.p}" style="${gaya}${tunggal ? ';box-shadow:' + bayangTumpukan(d.p, d.p % 2 === 1) : ''}">
      <div class="qk-bingkai"></div><div class="qk-dalam"></div>${htmlHizb(d, rubSblm, ukur)}${htmlSajdah(d, rubSblm, ukur)}
      <button type="button" class="qk-kartu juz" title="Pilih juz" aria-label="Juz ${d.juz}, pilih juz">الجُزْءُ ${angkaAr(d.juz)}</button>
      <button type="button" class="qk-kartu sur" title="Pilih surah & ayat" aria-label="Pilih surah dan ayat">${sur ? `<span class="kal" aria-hidden="true">${kodeSurah(sur.id)}</span>` : ''}<span class="ar">سُورَةُ ${esc(sur ? sur.ar : '')}</span>${rentangKartu(d)}</button>
      <button type="button" class="qk-nav-hal kiri" data-qk="berikut" title="Halaman berikutnya" aria-label="Halaman berikutnya">${ik('kiri')}</button>
      <button type="button" class="qk-kartu no" title="Pilih halaman" aria-label="Halaman ${d.p}, pilih halaman">${angkaAr(d.p)}</button>
      <button type="button" class="qk-nav-hal kanan" data-qk="sebelum" title="Halaman sebelumnya" aria-label="Halaman sebelumnya">${ik('kanan')}</button>
      <div class="qk-isi${d.awal ? ' awal' : ''}" style="font-family:'qkp${d.p}'">${d.awal ? '' : '<div class="qk-blok bs" aria-hidden="true"></div><div class="qk-blok b1" aria-hidden="true"></div><div class="qk-blok b2" aria-hidden="true"></div><div class="qk-blok b3" aria-hidden="true"></div>'}${isi}</div>
    </div>`;
  }

  /* ---------- sambung blok warna: kata berurutan dengan warna sama menjadi satu blok ---------- */
  const JENIS_SAMBUNG = {
    wr: (x) => (x.classList.contains('w-aw') ? 'aw' : x.classList.contains('w-ak') ? 'ak' : null),
    hf: (x, b) => (!b.classList.contains('hafal-penuh') && x.classList.contains('hafal') ? 'hf' : null),
    so: (x) => (x.classList.contains('sorot') ? 'so' : null),
    mn: (x) => (x.classList.contains('main') ? 'mn' : null)
  };
  function sambungkan(akar, daftarJenis) {
    const semuaBaris = [...akar.querySelectorAll('.qk-baris')];
    // 1) bersihkan (tulis)
    semuaBaris.forEach((b) => daftarJenis.forEach((j) => {
      b.querySelectorAll('.qk-sambung.' + j).forEach((x) => x.remove());
      b.querySelectorAll('.sb-' + j).forEach((x) => x.classList.remove('sb-' + j));
    }));
    // 2) ukur kelompok (baca; offset tidak terpengaruh animasi transform)
    const tugas = [];
    semuaBaris.forEach((b) => {
      const kata = [...b.querySelectorAll('.qk-k')];
      daftarJenis.forEach((j) => {
        let grup = [], kunciL = null;
        const tutup = () => {
          if (grup.length >= 2) tugas.push({ b, j, t: String(kunciL).split('|')[0], a: grup[0].dataset.a, grup, kotak: grup.map((x) => [x.offsetLeft, x.offsetTop, x.offsetWidth, x.offsetHeight]) });
          grup = [];
        };
        kata.forEach((x) => {
          const t = JENIS_SAMBUNG[j](x, b); const k = t && (j === 'wr' ? t + '|' + x.dataset.a : t);
          if (k && k === kunciL) grup.push(x); else { tutup(); if (k) grup = [x]; }
          kunciL = k;
        });
        tutup();
      });
    });
    // 3) pasang blok penyambung (tulis)
    tugas.forEach(({ b, j, t, a, grup, kotak }) => {
      const kiri = Math.min(...kotak.map((k) => k[0])), kanan = Math.max(...kotak.map((k) => k[0] + k[2]));
      const atas = Math.min(...kotak.map((k) => k[1])), bawah = Math.max(...kotak.map((k) => k[1] + k[3]));
      const d = document.createElement('i'); d.className = `qk-sambung ${j} ${t}`; d.dataset.a = a; d.setAttribute('aria-hidden', 'true');
      d.style.cssText = `left:${kiri}px;top:${atas}px;width:${kanan - kiri}px;height:${bawah - atas}px`;
      b.appendChild(d); grup.forEach((x) => x.classList.add('sb-' + j));
    });
  }

  /** Ukuran huruf per halaman: baris terpanjang pas selebar bidang teks; baris pendek rata tengah. */
  function pasUkuran(hal) {
    const isi = hal.querySelector('.qk-isi');
    const bidangW = isi.clientWidth, barisH = isi.clientHeight / 15;
    const baris = [...isi.querySelectorAll('.qk-baris')];
    isi.style.setProperty('--qk-fs', '100px');
    // lebar asli isi baris = tepi kiri kata paling kiri s.d. tepi kanan kata paling kanan
    // (scrollWidth keliru untuk baris rata tengah yang meluber ke dua sisi)
    const lebar = baris.map((b) => {
      b.classList.remove('penuh');
      let L = Infinity, R = -Infinity;
      for (const c of b.children) { L = Math.min(L, c.offsetLeft); R = Math.max(R, c.offsetLeft + c.offsetWidth); }
      return R > L ? R - L : 0;
    });
    const maks = Math.max(1, ...lebar);
    const halAwal = isi.classList.contains('awal');
    let fs = Math.min(100 * bidangW / maks * (halAwal ? 0.78 : 0.995), barisH * (halAwal ? 0.62 : 0.74));
    isi.style.setProperty('--qk-fs', fs.toFixed(2) + 'px');
    // 1.0.48: seperti mushaf Madinah, semua baris rata kiri-kanan (kecuali halaman 1–2 & baris penutup surah);
    // hanya baris yang sangat pendek (< 60% bidang teks) yang tetap rata tengah agar tidak terlalu renggang
    const akhirSurah = (b) => [...b.querySelectorAll('.qk-k.end')].some((x) => { const [ss, aa] = String(x.dataset.a).split(':').map(Number); return SURAH[ss - 1] && aa === SURAH[ss - 1].ayat; });
    baris.forEach((b, i) => { if (!halAwal && lebar[i] * fs / 100 >= bidangW * 0.6 && !akhirSurah(b)) b.classList.add('penuh'); });
    if (halAwal) { isi.style.gridTemplateRows = `repeat(${isi.children.length},${(barisH * 1.15).toFixed(1)}px)`; }
    sambungKata(hal);
  }
  function sambungKata(hal) { sambungkan(hal, ['wr']); }

  /* ---------- panel arti per kata (desktop: ruang kosong kiri & kanan mushaf) ---------- */
  const PK_KUNCI = SIMPAN + '_perkata';
  const pkNyala = () => { try { return localStorage.getItem(PK_KUNCI) !== '0'; } catch (e) { return true; } };
  function pkAyatHal(p) {
    const d = siapHal.get(p); if (!d) return null;
    const peta = new Map();
    d.baris.forEach((b) => { if (b && b.kata) b.kata.forEach((kt) => { if (kt.t !== 'word') return; let a = peta.get(kt.k); if (!a) peta.set(kt.k, (a = { k: kt.k, kata: [] })); a.kata.push(kt); }); });
    return [...peta.values()];
  }
  function pkHtml(p) {
    const ayat = pkAyatHal(p);
    if (!ayat) return '<div class="qk-pk-kosong">Memuat…</div>';
    if (!ayat.some((a) => a.kata.some((k) => k.arti))) return '<div class="qk-pk-kosong">Arti per kata belum tersedia untuk halaman ini.</div>';
    return ayat.map((a) => `<section class="qk-pk-ayat" data-pk-a="${a.k}"><header>${esc(labelAyat(a.k))}<i></i></header><div class="qk-pk-kata">${a.kata.map((k) => `<span data-w="${k.pos}"><b lang="ar">${esc(k.teks)}</b><small>${esc(k.arti || '–')}</small></span>`).join('')}</div></section>`).join('');
  }
  function pkAtur() {
    if (!Q || !Q.el) return;
    const pg = Q.el.querySelector('.qk-panggung'); if (!pg) return;
    const hal = [...pg.querySelectorAll('.qk-buka > .qk-hal')];
    let pn = [...pg.querySelectorAll('.qk-pk')], tb = pg.querySelector('.qk-pk-buka');
    const sembunyi = () => { pn.forEach((x) => { x.hidden = true; }); if (tb) tb.hidden = true; };
    if (!Q.tata || !Q.tata.dua || Q.tata.hp || hal.length !== 2) return sembunyi();
    const rp = pg.getBoundingClientRect();
    const rs = hal.map((x) => x.getBoundingClientRect());
    const kiri = Math.min(rs[0].left, rs[1].left) - rp.left, kanan = Math.max(rs[0].right, rs[1].right) - rp.left;
    const atas = Math.min(rs[0].top, rs[1].top) - rp.top, tinggi = Math.max(rs[0].bottom, rs[1].bottom) - rp.top - atas;
    const tepi = 62, celah = 14;   // tepi: ruang tombol balik halaman & tombol mikrofon
    const W = Math.min(360, Math.floor(kiri - tepi - celah));
    if (W < 140 || tinggi < 260) return sembunyi();
    if (!pn.length) {
      ['kiri', 'kanan'].forEach((sisi) => {
        const a = document.createElement('aside'); a.className = 'qk-pk ' + sisi; a.setAttribute('aria-label', 'Arti per kata halaman ' + sisi);
        a.innerHTML = `<div class="qk-pk-kepala">${ik('buku')}<span title="Terjemah per kata (bahasa Indonesia)">Arti kata</span><button type="button" data-pk="tutup" title="Sembunyikan arti per kata" aria-label="Sembunyikan arti per kata">${ik('x')}</button></div><div class="qk-pk-isi"></div>`;
        pg.appendChild(a);
      });
      tb = document.createElement('button'); tb.type = 'button'; tb.className = 'qk-pk-buka'; tb.dataset.pk = 'buka'; tb.title = 'Tampilkan arti per kata'; tb.innerHTML = `${ik('buku')}Arti per kata`; pg.appendChild(tb);
      pn = [...pg.querySelectorAll('.qk-pk')];
    }
    if (!pkNyala()) {
      pn.forEach((x) => { x.hidden = true; });
      tb.hidden = false; tb.style.left = Math.max(tepi, kiri - celah - tb.offsetWidth) + 'px'; tb.style.top = atas + 'px';
      return;
    }
    tb.hidden = true;
    // halaman ganjil (Q.tampil[0]) di sisi kanan, genap di sisi kiri
    const [pKanan, pKiri] = Q.tampil;
    pn.forEach((x) => {
      const kn = x.classList.contains('kanan'), p = kn ? pKanan : pKiri;
      x.hidden = false;
      Object.assign(x.style, { width: W + 'px', top: atas + 'px', height: tinggi + 'px', left: (kn ? kanan + celah : kiri - celah - W) + 'px' });
      const isi = x.querySelector('.qk-pk-isi');
      const siap = String(!!siapHal.get(p));
      if (isi.dataset.hal !== String(p) || isi.dataset.siap !== siap) {
        isi.innerHTML = pkHtml(p); isi.dataset.hal = p; isi.dataset.siap = siap; isi.scrollTop = 0; isi.dataset.aktif = '';
      }
    });
    pkSorot();
  }
  /** Ayat aktif (sedang diputar / dipilih) disorot & panel bergulir ke sana. */
  function pkSorot() {
    if (!Q || !Q.el) return;
    const k = Q.diputar || Q.dipilih || '';
    Q.el.querySelectorAll('.qk-pk:not([hidden]) .qk-pk-isi').forEach((isi) => {
      isi.querySelectorAll('.qk-pk-ayat').forEach((x) => x.classList.toggle('aktif', x.dataset.pkA === k));
      if (isi.dataset.aktif === k) return;
      isi.dataset.aktif = k;
      const sec = k && isi.querySelector(`.qk-pk-ayat[data-pk-a="${k}"]`);
      if (sec) isi.scrollTo({ top: Math.max(0, sec.offsetTop - isi.offsetTop - 8), behavior: kurangiGerak() ? 'auto' : 'smooth' });
    });
  }
  /** Kata yang sedang dibaca qari ikut ditandai di panel. */
  function pkKata(k, pos) {
    if (!Q || !Q.el) return;
    Q.el.querySelectorAll('.qk-pk-kata span.main').forEach((x) => x.classList.remove('main'));
    if (!pos) return;
    Q.el.querySelectorAll(`.qk-pk-ayat[data-pk-a="${k}"] .qk-pk-kata span[data-w="${pos}"]`).forEach((x) => {
      x.classList.add('main');
      const isi = x.closest('.qk-pk-isi'); if (!isi) return;
      const r = x.getBoundingClientRect(), ri = isi.getBoundingClientRect();
      if (r.top < ri.top + 8 || r.bottom > ri.bottom - 8) isi.scrollTo({ top: isi.scrollTop + (r.top - ri.top) - ri.height / 3, behavior: kurangiGerak() ? 'auto' : 'smooth' });
    });
  }
  function pkKlik(e) {
    const b = e.target.closest('[data-pk]');
    if (b) {
      try { localStorage.setItem(PK_KUNCI, b.dataset.pk === 'tutup' ? '0' : '1'); } catch (er) {}
      pkAtur(); return;
    }
    const sec = e.target.closest('.qk-pk-ayat');
    if (sec) { bukaMenu(sec.dataset.pkA, e.clientX, e.clientY); segarkanPemutar(); }
  }

  /* ---------- sorotan: ayat dipilih, rentang hafalan, ayat sedang diputar, terakhir dibaca ---------- */
  function tandaiSemua() {
    const r = Q.ujiRentang || (Q.ujiAwal ? null : Q.rentang), awalP = Q.ujiAwal || Q.pilihAwal;
    const lo = r ? urut(r.awal) : awalP ? urut(awalP) : 0, hi = r ? urut(r.akhir) : awalP ? urut(awalP) : -1;
    Q.el.querySelectorAll('.qk-k').forEach((s) => {
      const u = urut(s.dataset.a);
      s.classList.toggle('hafal', u >= lo && u <= hi);
      s.classList.toggle('sorot', s.dataset.a === Q.dipilih);
      s.classList.toggle('main', s.dataset.a === Q.diputar);
    });
    Q.el.querySelectorAll('.qk-baris').forEach((b) => { const k = b.querySelectorAll('.qk-k'); b.classList.toggle('hafal-penuh', k.length > 0 && [...k].every((x) => x.classList.contains('hafal'))); });
    sambungkan(Q.el, ['hf', 'so', 'mn']);
    // blok merah muda/kuning disembunyikan bila ayatnya sedang disorot warna lain
    Q.el.querySelectorAll('.qk-sambung.wr').forEach((d) => {
      d.hidden = [...d.parentElement.querySelectorAll('.qk-k.sb-wr')].some((x) => x.dataset.a === d.dataset.a && x.classList.contains('w-' + (d.classList.contains('aw') ? 'aw' : 'ak')) && x.matches('.hafal,.sorot,.main'));
    });
    Q.el.querySelectorAll('.qk-pita').forEach((x) => x.remove());
    if (Q.terakhir) {
      const s = Q.el.querySelector(`.qk-k[data-a="${Q.terakhir.k}"]`);
      if (s) {
        const hal = s.closest('.qk-hal'), ganjil = +hal.dataset.hal % 2 === 1;
        const pt = document.createElement('div'); pt.className = 'qk-pita ' + (ganjil ? 'kiri' : 'kanan') + (Q.pitaTurun ? ' turun' : '');
        pt.title = 'Terakhir dibaca: ' + labelAyat(Q.terakhir.k); pt.innerHTML = '<i></i>'; hal.appendChild(pt);
      }
      Q.pitaTurun = false;
    }
    Q.el.querySelectorAll('.qk-k.end.ditulis').forEach((x) => x.classList.remove('ditulis'));
    if (Q.tulisAkhir) Q.el.querySelectorAll(`.qk-k.end[data-a="${Q.tulisAkhir.k}"]`).forEach((x) => { x.classList.add('ditulis'); x.title = 'Terakhir ditulis: ' + labelAyat(Q.tulisAkhir.k); });
    if (Q.tw) twSiapkan(false);
    segarkanRentang();
    pkSorot();
  }

  function segarkanAtas() {
    const a = Q.el.querySelector('.qk-atas'); if (!a || !SURAH.length) return;
    const sNow = Q.surahNow || 1;
    const selS = a.querySelector('[data-qk="surah"]'), selA = a.querySelector('[data-qk="ayat"]');
    if (selS.value !== String(sNow)) selS.value = String(sNow);
    if (+selA.dataset.s !== sNow) { selA.dataset.s = sNow; selA.innerHTML = Array.from({ length: SURAH[sNow - 1].ayat }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join(''); }
    a.querySelector('[data-qk="hal"]').value = Q.hal;
    const sisi = a.querySelector('[data-qk-sisi]');
    if (sisi) { const dua = Q.tata && Q.tata.dua; sisi.style.display = dua ? 'none' : ''; sisi.innerHTML = Q.hal % 2 ? `Halaman kanan ${ik('kanan')}` : `${ik('kiri')} Halaman kiri`; }
    const jz = AWAL_JUZ.filter((x) => x <= Q.hal).length;
    a.querySelector('[data-qk="juz"]').value = String(jz);
    const hz = a.querySelector('[data-qk="hizb"]'); if (hz) { hz.value = String(Math.max(1, HIZB.filter((x) => x[1] <= Q.hal).length)); segarPil(hz); }
    const lj = Q.el.querySelector('[data-qk="lanjut"]');
    if (lj) {
      lj.style.display = Q.terakhir ? '' : 'none';
      if (Q.terakhir) { lj.innerHTML = `${ik('penanda')}<span class="qk-sembunyi-hp">Lanjut: ${esc(labelAyat(Q.terakhir.k))}</span>`; lj.title = 'Lanjut membaca: ' + labelAyat(Q.terakhir.k); }
    }
    segarSemuaPil(a);
  }

  function labelRentang(r) {
    const A = pecah(r.awal), B = pecah(r.akhir);
    return A.s === B.s ? (A.a === B.a ? labelAyat(r.awal) : `${namaSurah(A.s)} ${A.a}–${B.a}`) : `${labelAyat(r.awal)} – ${labelAyat(r.akhir)}`;
  }
  const jumlahAyat = (r) => { try { return daftarAyat(r.awal, r.akhir).length; } catch (e) { return 0; } };
  /** Pil mengambang di bawah halaman: petunjuk langkah berikutnya / ringkasan rentang hafalan. */
  function segarkanRentang() {
    const pg = Q.el.querySelector('.qk-panggung'); if (!pg) return;
    let bar = pg.querySelector('.qk-rentang:not(.keluar)');
    let isi = '', kelas = '', kunciP = '';
    if (Q.ujiRentang || (Q.uji && Q.uji.lat)) {
      // sedang menyiapkan / menjalankan uji hafalan: pil setoran disembunyikan sementara
    } else if (Q.ujiAwal) {
      kunciP = 'u' + Q.ujiAwal; kelas = 'tunggu';
      isi = `<span class="isi">${ik('matacoret')}<span>Ketuk ayat akhir uji<small>mulai ${esc(labelAyat(Q.ujiAwal))}</small></span></span><button class="qk-tb utama" data-qk="uji-satu">1 ayat</button><button class="qk-tb" data-qk="uji-batal">Batal</button>`;
    } else if (Q.rentang && !Q.lembaran) {
      kunciP = 'r' + Q.rentang.awal + Q.rentang.akhir + (O.onRentang ? 1 : 0);
      isi = `<span class="isi" data-qk="buka-lembar" role="button" tabindex="0">${ik('centang')}<span>${esc(labelRentang(Q.rentang))}<small>${jumlahAyat(Q.rentang)} ayat</small></span></span>
        ${O.onRentang ? `<button class="qk-tb utama" data-qk="pakai-rentang">${ik('mik')}Setor</button>` : `<button class="qk-tb" data-qk="buka-lembar">Pilihan</button>`}
        <button class="qk-tb ikon" data-qk="hapus-rentang" title="Hapus pilihan" aria-label="Hapus pilihan">${ik('tutup')}</button>`;
    } else if (Q.pilihAwal && !Q.rentang) {
      kunciP = 'a' + Q.pilihAwal; kelas = 'tunggu';
      isi = `<span class="isi">${ik('akhir')}<span>Ketuk ayat akhir<small>mulai ${esc(labelAyat(Q.pilihAwal))}</small></span></span><button class="qk-tb" data-qk="hapus-rentang">Batal</button>`;
    }
    if (bar && bar.dataset.kunci === kunciP) { posisiPil(bar); return; }
    if (bar) tutupHalus(bar);
    if (!isi) { if (!Q.pilihAwal && !Q.rentang && !Q.ujiAwal) Q.posPil = null; return; }
    isi = `<span class="pegang" aria-hidden="true">${ik('pegang')}</span>` + isi;
    bar = document.createElement('div'); bar.className = 'qk-rentang ' + kelas; bar.title = 'Geser untuk memindahkan'; bar.dataset.kunci = kunciP; bar.innerHTML = isi;
    pg.appendChild(bar);
    posisiPil(bar);
  }
  /** Petunjuk "Ketuk ayat akhir" melayang tepat di atas ayat awal yang sedang ditandai (bila ada di halaman ini). */
  function posisiPil(bar) {
    if (Q.posPil) return terapkanPosPil(bar);
    const lepas = () => { bar.classList.remove('lekat', 'bawah'); bar.style.top = ''; bar.style.left = ''; };
    const kAwal = Q.ujiAwal || Q.pilihAwal;
    if (!bar.classList.contains('tunggu') || !kAwal) return lepas();
    const kata = [...Q.el.querySelectorAll('.qk-buka .qk-k')].filter((x) => x.dataset.a === kAwal);
    if (!kata.length) return lepas();
    const pg = bar.parentElement, rP = pg.getBoundingClientRect();
    const r0 = kata[0].getBoundingClientRect();
    const sebaris = kata.map((x) => x.getBoundingClientRect()).filter((r) => Math.abs(r.top - r0.top) < r0.height * 0.5);
    const kiri = Math.min(...sebaris.map((r) => r.left)), kanan = Math.max(...sebaris.map((r) => r.right));
    bar.classList.add('lekat');
    const h = bar.offsetHeight || 44, w = bar.offsetWidth || 260;
    let atas = r0.top - rP.top - h - 9, bawah = false;
    if (atas < 6) { const rL = kata[kata.length - 1].getBoundingClientRect(); atas = rL.bottom - rP.top + 9; bawah = true; }
    const tengah = (kiri + kanan) / 2 - rP.left;
    const cx = Math.max(w / 2 + 8, Math.min(rP.width - w / 2 - 8, tengah));
    bar.classList.toggle('bawah', bawah);
    bar.style.top = Math.round(atas) + 'px'; bar.style.left = Math.round(cx) + 'px';
    bar.style.setProperty('--qk-panah', Math.round(Math.max(20, Math.min(w - 20, tengah - (cx - w / 2)))) + 'px');
  }

  /** Posisi pil yang dipindah sendiri oleh desainer (disimpan relatif terhadap panggung). */
  function terapkanPosPil(bar) {
    const pg = bar.parentElement; if (!pg || !Q.posPil) return;
    const W = pg.clientWidth, T = pg.clientHeight, w = bar.offsetWidth || 260, h = bar.offsetHeight || 44;
    const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, Q.posPil.x * W)), y = Math.max(6, Math.min(T - h - 6, Q.posPil.y * T));
    bar.classList.add('lekat', 'manual'); bar.classList.remove('bawah');
    bar.style.left = Math.round(x) + 'px'; bar.style.top = Math.round(y) + 'px';
  }
  function pasangGeserPil(pg) {
    let G = null;
    pg.addEventListener('pointerdown', (e) => {
      const bar = e.target.closest('.qk-rentang');
      if (!bar || bar.classList.contains('keluar') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const r = bar.getBoundingClientRect(), rP = pg.getBoundingClientRect();
      G = { bar, id: e.pointerId, x0: e.clientX, y0: e.clientY, cx: r.left + r.width / 2 - rP.left, cy: r.top - rP.top, w: r.width, h: r.height, W: rP.width, T: rP.height, gerak: false };
    });
    pg.addEventListener('pointermove', (e) => {
      if (!G || e.pointerId !== G.id) return;
      const dx = e.clientX - G.x0, dy = e.clientY - G.y0;
      if (!G.gerak) {
        if (Math.hypot(dx, dy) < 6) return;
        G.gerak = true; try { G.bar.setPointerCapture(G.id); } catch (er) {}
        G.bar.classList.add('diseret');
      }
      const x = Math.max(G.w / 2 + 6, Math.min(G.W - G.w / 2 - 6, G.cx + dx)), y = Math.max(6, Math.min(G.T - G.h - 6, G.cy + dy));
      Q.posPil = { x: x / G.W, y: y / G.T };
      terapkanPosPil(G.bar);
    });
    const selesai = (e) => {
      if (!G || e.pointerId !== G.id) return;
      if (G.gerak) { Q.baruSeret = Date.now(); G.bar.classList.remove('diseret'); }
      G = null;
    };
    pg.addEventListener('pointerup', selesai);
    pg.addEventListener('pointercancel', selesai);
  }

  /** Pop up halus setelah awal–akhir hafalan ditandai: jelas langkah berikutnya. */
  function bukaLembar() {
    if (!Q.rentang) return;
    tutupLembar(true);
    const r = Q.rentang, n = jumlahAyat(r);
    const latar = document.createElement('div'); latar.className = 'qk-latar';
    const L = document.createElement('div'); L.className = 'qk-lembaran'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-label', 'Rentang hafalan');
    L.innerHTML = `<div class="pegangan"></div>
      <div class="kepala"><div class="lencana">${ik('centang')}</div>
        <div class="judul"><small>Hafalan ditandai</small><b>${esc(labelRentang(r))}</b><span>${n} ayat · ${esc(labelAyat(r.awal))} s/d ${esc(labelAyat(r.akhir))}</span></div>
        <button class="tutup" data-l="kecil" aria-label="Tutup">${ik('tutup')}</button></div>
      <div class="ar"></div>
      ${O.onRentang ? `<button class="setor" data-l="setor"><span class="bul">${ik('mik')}</span><span><b>Setor hafalan ini</b><small>Rekam bacaan Anda lalu kirim laporan</small></span>${ik('kanan')}</button>` : ''}
      <div class="opsi">
        <button data-l="dengar">${ik('suara')}Dengarkan</button>
        <button data-l="ulang">${ik('ulang')}Pengulangan</button>
        <button data-l="ubah">${ik('pena')}Pilih ulang</button>
      </div>`;
    Q.el.appendChild(latar); Q.el.appendChild(L);
    Q.lembaran = { L, latar }; segarkanRentang();
    // cuplikan teks ayat awal
    (async () => {
      try {
        if (!cacheTerjemah.has(r.awal)) cacheTerjemah.set(r.awal, ambilTerjemah(r.awal));
        const d = await cacheTerjemah.get(r.awal);
        if (Q && Q.lembaran && Q.lembaran.L === L) L.querySelector('.ar').textContent = d.verse.text_uthmani + ' ﴿' + angkaAr(pecah(r.awal).a) + '﴾';
      } catch (e) { cacheTerjemah.delete(r.awal); }
    })();
    const tutup = () => tutupLembar();
    latar.addEventListener('click', tutup);
    L.addEventListener('click', (e) => {
      const b = e.target.closest('[data-l]'); if (!b) return;
      e.stopPropagation();
      const a = b.dataset.l;
      if (a === 'kecil') return tutup();
      if (a === 'setor') { tutupLembar(); return pakaiRentang(); }
      if (a === 'dengar') { tutupLembar(); return putar(Object.assign({}, Q.ulang || { tiapAyat: 1, rentang: 1, jeda: 0 }, Q.rentang)); }
      if (a === 'ulang') { tutupLembar(); return bukaPengulangan(Q.rentang); }
      if (a === 'ubah') { Q.rentang = null; Q.pilihAwal = null; tutupLembar(); tulisSimpan(); tandaiSemua(); toast('Ketuk ayat awal hafalan, lalu pilih “Tandai ayat awal hafalan”.', 3200, 'awal'); }
    });
  }
  function tutupLembar(langsung) {
    if (!Q || !Q.lembaran) return;
    const { L, latar, uji } = Q.lembaran; Q.lembaran = null;
    if (uji) Q.el.classList.remove('uj-lembar');
    if (uji && Q.ujiRentang) { Q.ujiRentang = null; tandaiSemua(); }
    if (langsung) { L.remove(); latar.remove(); return; }
    tutupHalus(L); tutupHalus(latar);
    segarkanRentang();
  }
  function pakaiRentang() {
    if (!Q.rentang || !O.onRentang) return;
    O.onRentang({ awal: Q.rentang.awal, akhir: Q.rentang.akhir, label: `${labelAyat(Q.rentang.awal)} s/d ${labelAyat(Q.rentang.akhir)}`, jumlah: jumlahAyat(Q.rentang) });
  }
  function tetapkanAkhir(k) {
    let a1 = Q.pilihAwal, a2 = k; if (urut(a2) < urut(a1)) [a1, a2] = [a2, a1];
    Q.rentang = { awal: a1, akhir: a2 }; Q.pilihAwal = null; Q.dipilih = null; tulisSimpan();
    bukaLembar(); tandaiSemua();
  }

  function toast(t, ms, ikon) {
    const lama = Q.el.querySelector('.qk-toast'); if (lama) lama.remove();
    const d = document.createElement('div'); d.className = 'qk-toast'; d.innerHTML = (ikon ? ik(ikon) : '') + `<span>${esc(t)}</span>`; Q.el.appendChild(d);
    setTimeout(() => tutupHalus(d), ms || 2600);
  }

  /* ---------- bagikan: gambar halaman mushaf + hadits, dikirim ke WhatsApp ---------- */
  const BAGI_SITUS = 'www.kekalquran.com';
  const BAGI_URL = 'https://www.kekalquran.com/';
  const HADITS = {
    judul: 'Keutamaan Menunjukkan Kebaikan',
    sanad: 'عَنْ أَبِي مَسْعُودٍ رَضِيَ اللهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللهِ ﷺ',
    matan: '«مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»',
    arti: 'Dari Abu Mas’ud radhiyallahu ‘anhu, ia berkata: Rasulullah shallallahu ‘alaihi wa sallam bersabda, “Barangsiapa menunjukkan suatu kebaikan, maka ia mendapatkan pahala seperti pahala orang yang melakukannya.”',
    sumber: 'HR. Muslim'
  };
  let janjiH2C = null;
  const bufFont = new Map();
  function muatH2C() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (!janjiH2C) janjiH2C = new Promise((ok, gagal) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      sc.onload = () => (window.html2canvas ? ok(window.html2canvas) : gagal(new Error('html2canvas')));
      sc.onerror = () => { janjiH2C = null; gagal(new Error('Gagal memuat alat tangkapan layar')); };
      document.head.appendChild(sc);
    });
    return janjiH2C;
  }
  async function siapkanHuruf() {
    if (!document.querySelector('link[data-qk-jakarta]') && !document.fonts.check('600 16px "Plus Jakarta Sans"')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.qkJakarta = '1';
      l.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(l);
      await new Promise((r) => { l.onload = r; l.onerror = r; setTimeout(r, 2500); });
    }
    await Promise.race([Promise.all(['400 40px Amiri', '700 40px Amiri', '500 26px "Plus Jakarta Sans"', '700 26px "Plus Jakarta Sans"', '800 26px "Plus Jakarta Sans"']
      .map((f) => document.fonts.load(f, 'ابت abc').catch(() => null))), tunda(4000)]);
  }
  /** Tangkap satu halaman mushaf (font halaman dipasang ulang di dokumen salinan). */
  async function tangkapHal(el, skala, polos) {
    const h2c = await muatH2C();
    const p = +el.dataset.hal;
    return h2c(el, {
      scale: skala, backgroundColor: null, logging: false, useCORS: true,
      onclone: async (doc) => {
        const win = doc.defaultView;
        try {
          if (!bufFont.has(p)) bufFont.set(p, (await mhFontBuf(p)) || await fetch(FONT_HAL(p)).then((r) => r.arrayBuffer()));
          const f = new win.FontFace('qkp' + p, bufFont.get(p).slice(0)); await f.load(); doc.fonts.add(f);
        } catch (e) {}
        try { await doc.fonts.ready; } catch (e) {}
        const salinan = doc.querySelector(`.qk-hal[data-hal="${p}"]`);
        if (salinan) {
          salinan.style.transform = 'none'; salinan.style.animation = 'none';
          salinan.querySelectorAll('.qk-pita, .qk-muat, .qk-nav-hal').forEach((x) => x.remove());
          if (polos) salinan.classList.add('qk-polos');
          if (polos) salinan.querySelectorAll('.qk-bingkai').forEach((x) => { x.style.backgroundImage = 'none'; x.style.background = 'repeating-linear-gradient(45deg,#c8a06a 0 6px,#b98f58 6px 12px)'; });
        }
      }
    });
  }
  function bungkusTeks(c, teks, lebarMaks) {
    const kata = teks.split(/\s+/); const baris = []; let b = '';
    kata.forEach((k) => { const coba = b ? b + ' ' + k : k; if (c.measureText(coba).width > lebarMaks && b) { baris.push(b); b = k; } else b = coba; });
    if (b) baris.push(b);
    return baris;
  }
  function kotakBulat(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ikonBuku(c, x, y, s, warna) {
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.strokeStyle = warna; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
    c.stroke(new Path2D('M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z')); c.stroke(new Path2D('M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z')); c.restore();
  }
  /** Susun gambar akhir: kepala situs, halaman mushaf, kartu hadits, kaki. */
  function susunGambar(gbr, info) {
    const n = gbr.length, W = n > 1 ? 1600 : 1080, M = 64, celah = 0;
    const lebarHal = (W - M * 2 - celah * (n - 1)) / n;
    const tinggiHal = Math.max(...gbr.map((g) => g.height * (lebarHal / g.width)));
    const ukur = document.createElement('canvas').getContext('2d');
    const lebarTeks = W - M * 2 - 96;
    const fsAr = n > 1 ? 46 : 42, fsSanad = n > 1 ? 30 : 28, fsArti = n > 1 ? 29 : 27;
    ukur.font = `400 ${fsSanad}px Amiri`; const bSanad = bungkusTeks(ukur, HADITS.sanad, lebarTeks);
    ukur.font = `700 ${fsAr}px Amiri`; const bMatan = bungkusTeks(ukur, HADITS.matan, lebarTeks);
    ukur.font = `500 ${fsArti}px "Plus Jakarta Sans", system-ui, sans-serif`; const bArti = bungkusTeks(ukur, HADITS.arti, lebarTeks);
    const tKepala = 150, tKartu = 64 + 34 + bSanad.length * fsSanad * 1.9 + 14 + bMatan.length * fsAr * 1.85 + 30 + 2 + 30 + bArti.length * fsArti * 1.58 + 24 + 34 + 54;
    const tKaki = 150;
    let H = tKepala + tinggiHal + 48 + tKartu + tKaki;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = Math.round(H);
    const c = cv.getContext('2d');
    // latar
    const lt = c.createLinearGradient(0, 0, 0, H); lt.addColorStop(0, '#f7f1e3'); lt.addColorStop(1, '#efe5cf'); c.fillStyle = lt; c.fillRect(0, 0, W, H);
    // kepala: logo + nama situs + keterangan halaman
    const hijau = '#0f766e';
    kotakBulat(c, M, 44, 64, 64, 18); const lg = c.createLinearGradient(M, 44, M + 64, 108); lg.addColorStop(0, '#14857a'); lg.addColorStop(1, '#0d5f58'); c.fillStyle = lg; c.fill();
    ikonBuku(c, M + 14, 58, 36, '#ffffff');
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#2b1d0e';
    c.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText('KEKALQuran', M + 84, 66);
    const lebarNama = c.measureText('KEKALQuran').width;
    c.fillStyle = hijau; c.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText('.com', M + 84 + lebarNama, 66);
    c.fillStyle = '#8a7458'; c.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText('Mushaf & program hafalan Al-Qur’an', M + 86, 98);
    c.textAlign = 'right'; c.fillStyle = '#6b4a22'; c.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    c.fillText(info.judul, W - M, 64); c.fillStyle = '#9a8566'; c.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(info.sub, W - M, 96);
    // halaman mushaf
    let y = tKepala;
    c.save(); c.shadowColor = 'rgba(60,40,10,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18;
    gbr.forEach((g, i) => { const h = g.height * (lebarHal / g.width); c.drawImage(g, M + i * (lebarHal + celah), y, lebarHal, h); });
    c.restore();
    gbr.forEach((g, i) => { const h = g.height * (lebarHal / g.width); c.drawImage(g, M + i * (lebarHal + celah), y, lebarHal, h); });
    y += tinggiHal + 48;
    // kartu hadits
    const xK = M, wK = W - M * 2;
    c.save(); c.shadowColor = 'rgba(60,40,10,.18)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
    kotakBulat(c, xK, y, wK, tKartu, 28); c.fillStyle = '#fffdf8'; c.fill(); c.restore();
    kotakBulat(c, xK, y, wK, tKartu, 28); c.strokeStyle = 'rgba(15,118,110,.25)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = hijau; c.fillRect(xK + 48, y, wK - 96, 6);
    let yy = y + 64;
    c.textAlign = 'center'; c.fillStyle = hijau; c.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '3px';
    c.fillText(HADITS.judul.toUpperCase(), W / 2, yy);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    yy += 34 + fsSanad * 0.95;
    c.direction = 'rtl'; c.fillStyle = '#6b5236'; c.font = `400 ${fsSanad}px Amiri`;
    bSanad.forEach((b) => { c.fillText(b, W / 2, yy); yy += fsSanad * 1.9; });
    yy += 14 - fsSanad * 0.95 + fsAr * 0.92;
    c.fillStyle = '#2b1d0e'; c.font = `700 ${fsAr}px Amiri`;
    bMatan.forEach((b) => { c.fillText(b, W / 2, yy); yy += fsAr * 1.85; });
    c.direction = 'ltr';
    yy += 30 - fsAr * 0.92;
    // pemisah
    c.strokeStyle = 'rgba(160,120,60,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 90, yy); c.lineTo(W / 2 + 90, yy); c.stroke();
    c.fillStyle = '#c8a06a'; c.beginPath(); c.arc(W / 2, yy, 6, 0, Math.PI * 2); c.fill();
    yy += 30 + fsArti * 0.8;
    c.fillStyle = '#3b2a18'; c.font = `500 ${fsArti}px "Plus Jakarta Sans", system-ui, sans-serif`;
    bArti.forEach((b) => { c.fillText(b, W / 2, yy); yy += fsArti * 1.58; });
    yy += 24;
    c.fillStyle = hijau; c.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(HADITS.sumber, W / 2, yy);
    // kaki
    const yKaki = y + tKartu + 44;
    c.font = '700 25px "Plus Jakarta Sans", system-ui, sans-serif'; c.textBaseline = 'middle';
    const tKk = 'Baca, dengarkan & hafalkan di ' + BAGI_SITUS, wKk = c.measureText(tKk).width + 84;
    kotakBulat(c, W / 2 - wKk / 2, yKaki, wKk, 62, 31); c.fillStyle = hijau; c.fill();
    c.fillStyle = '#ffffff'; c.fillText(tKk, W / 2, yKaki + 32);
    return cv;
  }
  function infoBagi(halEl) {
    const ps = halEl.map((x) => +x.dataset.hal).sort((a, b) => a - b);
    const d = siapHal.get(ps[0]);
    const s1 = d ? d.surahPertama : Q.surahNow || 1, s2 = siapHal.get(ps[ps.length - 1]) ? siapHal.get(ps[ps.length - 1]).surahTerakhir : s1;
    const nm = (s) => (SURAH[s - 1] ? SURAH[s - 1].nama : 'Surah ' + s);
    const judul = s1 === s2 ? 'QS. ' + nm(s1) : `QS. ${nm(s1)} – ${nm(s2)}`;
    const jz = d ? d.juz : AWAL_JUZ.filter((x) => x <= ps[0]).length;
    return { judul, sub: `Juz ${jz} · Halaman ${ps.join('–')}` };
  }
  function teksBagi(info) {
    return `*${HADITS.judul}*\n\n${HADITS.arti} (${HADITS.sumber})\n\n${info.judul} · ${info.sub}\nBaca, dengarkan murottal & setor hafalan Al-Qur’an di ${BAGI_URL}`;
  }
  async function bagikanHalaman() {
    if (document.querySelector('.qk-bagi')) return;
    tutupMenu();
    const halEl = [...Q.el.querySelectorAll('.qk-buka > .qk-hal')].filter((x) => !x.querySelector('.qk-muat'));
    if (!halEl.length) { toast('Halaman masih dimuat, coba lagi sebentar', 2200); return; }
    halEl.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const info = infoBagi(halEl);
    dialogBagi({
      judul: 'Bagikan halaman ini', teks: teksBagi(info),
      nama: `kekalquran-hal-${halEl.map((x) => x.dataset.hal).sort((a, b) => a - b).join('-')}.png`,
      alt: 'Pratinjau gambar halaman mushaf dengan hadits keutamaan menunjukkan kebaikan',
      buat: async () => {
        await siapkanHuruf();
        const lebar = halEl[0].getBoundingClientRect().width || 400;
        const skala = Math.min(4, Math.max(1.5, (halEl.length > 1 ? 760 : 960) / lebar));
        let gbr;
        try { gbr = []; for (const el of halEl) gbr.push(await tangkapHal(el, skala, false)); susunGambar(gbr, info).toDataURL('image/png').slice(0, 30); }
        catch (er) { gbr = []; for (const el of halEl) gbr.push(await tangkapHal(el, skala, true)); }   // browser menolak pola bingkai → bingkai polos
        return susunGambar(gbr, info);
      }
    });
  }
  /* ---------- kartu ayat untuk dibagikan ---------- */
  /** Halaman & baris awal ayat menurut susunan mushaf yang sedang dimuat. */
  function letakAyat(k) {
    let hasil = null;
    siapHal.forEach((d, p) => {
      if (hasil && hasil.p <= p) return;
      for (let L = 1; L < d.baris.length; L++) {
        const b = d.baris[L];
        if (b && b.kata && b.kata.some((x) => x.k === k && x.t === 'word')) { hasil = { p, L, juz: d.juz }; break; }
      }
    });
    return hasil;
  }
  /** Pecah teks Arab per kata; tanda waqaf/simbol yang berdiri sendiri digabung ke kata sebelumnya. */
  function kataArab(teks) {
    const hasil = [];
    String(teks || '').trim().split(/\s+/).forEach((t) => {
      if (hasil.length && /^[ؐ-ؚۖ-ۭ࣓-ࣿ]+$/.test(t)) hasil[hasil.length - 1] += ' ' + t; else hasil.push(t);
    });
    return hasil;
  }
  function bungkusKata(c, kata, lebarMaks) {
    const baris = []; let b = '';
    kata.forEach((k) => { const coba = b ? b + ' ' + k : k; if (c.measureText(coba).width > lebarMaks && b) { baris.push(b); b = k; } else b = coba; });
    if (b) baris.push(b);
    return baris;
  }
  function bintangSudut(c, x, y, r, warna) {
    c.save(); c.translate(x, y); c.fillStyle = warna;
    for (let i = 0; i < 2; i++) { c.save(); c.rotate(i * Math.PI / 4); c.fillRect(-r / 2, -r / 2, r, r); c.restore(); }
    c.fillStyle = '#fffdf8'; c.beginPath(); c.arc(0, 0, r * 0.22, 0, Math.PI * 2); c.fill(); c.restore();
  }
  function susunKartuAyat(d) {
    const W = 1080, M = 44, P = 84;                    // M: tepi luar, P: jarak isi dari tepi kartu
    const lebarIsi = W - 2 * M - 2 * P;
    const JKT = '"Plus Jakarta Sans", system-ui, sans-serif';
    const ukur = document.createElement('canvas').getContext('2d');
    // ukuran huruf menyesuaikan panjang ayat
    const kata = kataArab(d.ar), nKata = kata.length;
    const fsAr = nKata <= 6 ? 66 : nKata <= 14 ? 58 : nKata <= 28 ? 50 : nKata <= 50 ? 44 : nKata <= 90 ? 38 : 34;
    const nTj = d.tj.length;
    const fsTj = nTj <= 110 ? 36 : nTj <= 260 ? 32 : nTj <= 520 ? 29 : nTj <= 900 ? 27 : 25;
    const tag = ' ﴿' + angkaAr(d.a) + '﴾';   // ﴿٢٨٢﴾ (urutan logis RTL)
    ukur.font = `400 ${fsAr}px "Amiri Quran", Amiri, serif`; ukur.direction = 'rtl';
    const bAr = bungkusKata(ukur, kata.concat([tag.trim()]), lebarIsi);
    ukur.direction = 'ltr'; ukur.font = `500 ${fsTj}px ${JKT}`;
    const bTj = bungkusKata(ukur, d.tj.split(/\s+/), lebarIsi);
    const tengahTj = bTj.length <= 4;
    const lhAr = fsAr * 2.05, lhTj = fsTj * 1.62;
    // tinggi
    const tKepala = 52 + 64 + 58 + 22 + 60 + 50;          // nama Arab, nama Latin, arti, chip, pemisah
    const tAr = bAr.length * lhAr;
    const tTj = 46 + bTj.length * lhTj + 30 + 30;          // jarak, terjemah, sumber
    const tKartu = P * 0.7 + tKepala + tAr + tTj + P * 0.6;
    const tKaki = 170;
    const H = Math.round(M + tKartu + tKaki);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const hijau = '#0f766e', emas = '#c8a06a', coklat = '#2b1d0e';
    // latar
    const lt = c.createLinearGradient(0, 0, W, H); lt.addColorStop(0, '#f6efdf'); lt.addColorStop(1, '#ebe0c7'); c.fillStyle = lt; c.fillRect(0, 0, W, H);
    // kartu + bingkai ganda emas
    const xK = M, yK = M, wK = W - 2 * M, hK = tKartu;
    c.save(); c.shadowColor = 'rgba(70,45,10,.22)'; c.shadowBlur = 50; c.shadowOffsetY = 18;
    kotakBulat(c, xK, yK, wK, hK, 34); c.fillStyle = '#fffdf8'; c.fill(); c.restore();
    kotakBulat(c, xK, yK, wK, hK, 34); c.strokeStyle = emas; c.lineWidth = 3; c.stroke();
    kotakBulat(c, xK + 16, yK + 16, wK - 32, hK - 32, 24); c.strokeStyle = 'rgba(200,160,106,.55)'; c.lineWidth = 1.5; c.stroke();
    [[xK + 16, yK + 16], [xK + wK - 16, yK + 16], [xK + 16, yK + hK - 16], [xK + wK - 16, yK + hK - 16]].forEach(([x, y]) => bintangSudut(c, x, y, 18, emas));
    // kepala
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let y = yK + P * 0.7 + 26;
    c.direction = 'rtl'; c.fillStyle = '#7a4a1c'; c.font = '700 50px Amiri, serif';
    c.fillText('سُورَةُ ' + (d.surahAr || ''), W / 2, y);
    c.direction = 'ltr';
    y += 64;
    c.fillStyle = coklat; c.font = `800 44px ${JKT}`; c.fillText(d.surah, W / 2, y);
    y += 50;
    c.fillStyle = '#8a7458'; c.font = `600 27px ${JKT}`; if (d.arti) c.fillText(d.arti, W / 2, y);
    y += 22 + 36;
    // chip: Ayat · Juz · Halaman · Baris
    const chip = [['Ayat', d.a], ['Juz', d.juz], ['Halaman', d.hal], ['Baris', d.baris]].filter((x) => x[1]);
    c.font = `700 24px ${JKT}`;
    const ukChip = chip.map(([l, v]) => { c.font = `600 24px ${JKT}`; const wl = c.measureText(l + ' ').width; c.font = `800 24px ${JKT}`; return wl + c.measureText(String(v)).width + 40; });
    const jarak = 12, totalChip = ukChip.reduce((a, b) => a + b, 0) + jarak * (chip.length - 1);
    let xc = W / 2 - totalChip / 2;
    chip.forEach(([l, v], i) => {
      kotakBulat(c, xc, y - 24, ukChip[i], 48, 24); c.fillStyle = i === 0 ? hijau : '#eef6f3'; c.fill();
      c.textAlign = 'left';
      c.font = `600 24px ${JKT}`; c.fillStyle = i === 0 ? 'rgba(255,255,255,.85)' : '#4b6b63'; c.fillText(l + ' ', xc + 20, y + 1);
      const wl = c.measureText(l + ' ').width;
      c.font = `800 24px ${JKT}`; c.fillStyle = i === 0 ? '#ffffff' : '#0f4f49'; c.fillText(String(v), xc + 20 + wl, y + 1);
      xc += ukChip[i] + jarak;
    });
    c.textAlign = 'center';
    y += 24 + 36;
    // pemisah berhias
    c.strokeStyle = 'rgba(200,160,106,.6)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(W / 2 - 150, y); c.lineTo(W / 2 - 22, y); c.moveTo(W / 2 + 22, y); c.lineTo(W / 2 + 150, y); c.stroke();
    bintangSudut(c, W / 2, y, 16, emas);
    y += 50;
    // ayat
    c.direction = 'rtl'; c.fillStyle = coklat; c.font = `400 ${fsAr}px "Amiri Quran", Amiri, serif`;
    y += lhAr / 2 - 8;
    bAr.forEach((b) => { c.fillText(b, W / 2, y); y += lhAr; });
    c.direction = 'ltr';
    y += -lhAr / 2 + 46;
    // terjemahan
    c.fillStyle = '#3b2a18'; c.font = `500 ${fsTj}px ${JKT}`;
    c.textAlign = tengahTj ? 'center' : 'left';
    const xTj = tengahTj ? W / 2 : M + P;
    y += lhTj / 2;
    bTj.forEach((b) => { c.fillText(b, xTj, y); y += lhTj; });
    y += -lhTj / 2 + 30 + 12;
    c.textAlign = 'center'; c.fillStyle = '#a08a68'; c.font = `600 21px ${JKT}`;
    c.fillText(`(QS. ${d.surah} [${d.s}]: ${d.a}) · Terjemahan Kementerian Agama RI`, W / 2, y);
    // kaki: merek
    const yKaki = yK + hK + 62;
    c.font = `800 34px ${JKT}`; const w1 = c.measureText('KEKALQuran').width;
    c.font = `700 34px ${JKT}`; const w2 = c.measureText('.com').width;
    const lebarMerek = 52 + 14 + w1 + w2, xm = W / 2 - lebarMerek / 2;
    kotakBulat(c, xm, yKaki - 26, 52, 52, 15); const lg = c.createLinearGradient(xm, yKaki - 26, xm + 52, yKaki + 26); lg.addColorStop(0, '#14857a'); lg.addColorStop(1, '#0d5f58'); c.fillStyle = lg; c.fill();
    ikonBuku(c, xm + 11, yKaki - 15, 30, '#ffffff');
    c.textAlign = 'left'; c.fillStyle = coklat; c.font = `800 34px ${JKT}`; c.fillText('KEKALQuran', xm + 66, yKaki - 6);
    c.fillStyle = hijau; c.font = `700 34px ${JKT}`; c.fillText('.com', xm + 66 + w1, yKaki - 6);
    c.textAlign = 'center'; c.fillStyle = '#8a7458'; c.font = `600 21px ${JKT}`;
    c.fillText('Baca, dengarkan & hafalkan Al-Qur’an', W / 2, yKaki + 50);
    return cv;
  }
  async function bagikanAyat(k) {
    if (document.querySelector('.qk-bagi')) return;
    const pk = pecah(k), su = SURAH[pk.s - 1] || {};
    const nama = namaSurah(pk.s);
    let teksBagiAyat = `QS. ${nama} [${pk.s}]: ${pk.a}\n${BAGI_URL}`;
    const opsi = {
      judul: 'Bagikan ayat ini', nama: `kekalquran-${pk.s}-${pk.a}.png`, alt: `Kartu ayat QS. ${nama} ayat ${pk.a} dengan terjemahan`,
      get teks() { return teksBagiAyat; },
      buat: async () => {
        if (!cacheTerjemah.has(k)) cacheTerjemah.set(k, ambilTerjemah(k));
        let v;
        try { v = (await cacheTerjemah.get(k)).verse; } catch (e) { cacheTerjemah.delete(k); throw new Error('Gagal memuat ayat. Periksa koneksi lalu coba lagi.'); }
        const tjHtml = ((v.translations && v.translations[0] && v.translations[0].text) || '').replace(/<sup[^>]*>.*?<\/sup>/g, '');
        const x = document.createElement('div'); x.innerHTML = tjHtml;
        const tj = (x.textContent || '').replace(/\s+/g, ' ').trim();
        const ar = String(v.text_uthmani || '').trim();
        const letak = letakAyat(k);
        const d = { s: pk.s, a: pk.a, surah: nama, surahAr: su.ar || '', arti: su.arti && su.arti !== nama ? su.arti : '', ar, tj,
          juz: (letak && letak.juz) || v.juz_number || '', hal: (letak && letak.p) || v.page_number || '', baris: letak ? letak.L : '' };
        teksBagiAyat = `${ar} ﴿${angkaAr(pk.a)}﴾\n\n“${tj}”\n\n(QS. ${nama} [${pk.s}]: ${pk.a})\n\nBaca, dengarkan & hafalkan Al-Qur’an di ${BAGI_URL}`;
        await siapkanHuruf();
        await Promise.race([Promise.all([document.fonts.load(`400 40px "Amiri Quran"`, ar), document.fonts.load('700 50px Amiri', d.surahAr || 'ا')]).catch(() => null), tunda(4000)]);
        return susunKartuAyat(d);
      }
    };
    dialogBagi(opsi);
  }
  /** Dialog pratinjau + Kirim ke WhatsApp / Salin / Unduh. o: { judul, teks, nama, alt, buat: async () => canvas } */
  function dialogBagi(o) {
    if (document.querySelector('.qk-bagi')) return;
    const ov = document.createElement('div'); ov.className = 'qk-bagi'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', o.judul);
    ov.innerHTML = `<div class="kartu"><div class="kepala"><b>${esc(o.judul)}</b><button type="button" data-b="tutup" aria-label="Tutup">${ik('tutup')}</button></div>
      <div class="pratinjau"><div class="muat"><i></i>Menyiapkan gambar…</div></div>
      <div class="aksi"><button type="button" class="wa" data-b="wa" disabled>${ik('wa')}Kirim ke WhatsApp</button>
        <button type="button" data-b="salin" disabled>${ik('salin')}Salin gambar</button><button type="button" data-b="unduh" disabled>${ik('unduh')}Unduh gambar</button></div>
      <div class="catatan"></div></div>`;
    (document.fullscreenElement || document.body).appendChild(ov);
    let berkas = null, url = null, selesai = false;
    const catatan = ov.querySelector('.catatan');
    const tutup = () => { selesai = true; ov.remove(); if (url) URL.revokeObjectURL(url); document.removeEventListener('keydown', esc_); };
    const esc_ = (e) => { if (e.key === 'Escape') tutup(); };
    document.addEventListener('keydown', esc_);
    const unduh = () => { const l = document.createElement('a'); l.href = url; l.download = berkas.name; document.body.appendChild(l); l.click(); l.remove(); };
    ov.addEventListener('click', async (e) => {
      if (e.target === ov) return tutup();
      const b = e.target.closest('[data-b]'); if (!b) return;
      const a = b.dataset.b;
      if (a === 'tutup') return tutup();
      if (!berkas) return;
      if (a === 'unduh') { unduh(); catatan.textContent = 'Gambar diunduh.'; return; }
      if (a === 'salin') {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': berkas })]); catatan.textContent = 'Gambar disalin. Tempel (Ctrl/⌘ + V) di WhatsApp atau aplikasi lain.'; }
        catch (er) { catatan.textContent = 'Browser ini tidak mengizinkan menyalin gambar. Gunakan Unduh gambar.'; }
        return;
      }
      if (a === 'wa') {
        // HP: lembar bagikan bawaan (pilih WhatsApp → Status / chat / grup) membawa gambar + teks
        if (navigator.canShare && navigator.canShare({ files: [berkas] })) {
          try { await navigator.share({ files: [berkas], text: o.teks }); return; }
          catch (er) { if (er && er.name === 'AbortError') return; }
        }
        // desktop: gambar disalin (atau diunduh), WhatsApp dibuka dengan teks
        let cara = 'diunduh';
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': berkas })]); cara = 'disalin'; } catch (er) { unduh(); }
        window.open('https://wa.me/?text=' + encodeURIComponent(o.teks), '_blank', 'noopener');
        catatan.textContent = cara === 'disalin' ? 'WhatsApp dibuka dan gambar sudah disalin: tempel (Ctrl/⌘ + V) di chat sebelum mengirim.' : 'WhatsApp dibuka dan gambar sudah diunduh: lampirkan gambar itu di chat sebelum mengirim.';
      }
    });
    (async () => {
      try {
        const cv = await o.buat();
        if (selesai) return;
        const blob = await new Promise((ok, gagal) => cv.toBlob((b) => (b ? ok(b) : gagal(new Error('Gagal membuat gambar'))), 'image/png'));
        if (selesai) return;
        berkas = new File([blob], o.nama, { type: 'image/png' });
        url = URL.createObjectURL(blob);
        ov.querySelector('.pratinjau').innerHTML = `<img alt="${esc(o.alt || o.judul)}" src="${url}">`;
        ov.querySelectorAll('.aksi button').forEach((x) => { x.disabled = false; });
        const bisaBagi = !!(navigator.canShare && navigator.canShare({ files: [berkas] }));
        if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) ov.querySelector('[data-b="salin"]').style.display = 'none';
        catatan.textContent = bisaBagi ? 'Pilih WhatsApp, lalu kirim ke Status, kontak, atau grup.' : 'WhatsApp akan terbuka dengan teksnya; gambar ikut disalin agar tinggal ditempel.';
      } catch (er) {
        if (selesai) return;
        ov.querySelector('.pratinjau').innerHTML = `<div class="muat">Gagal menyiapkan gambar.<br><small>${esc(er.message || er)}</small></div>`;
      }
    })();
  }

  /* ---------- menu ayat ---------- */
  function tutupMenu() { Q.el.querySelectorAll('.qk-menu:not(.keluar)').forEach(tutupHalus); }
  function bukaMenu(k, x, y) {
    tutupMenu();
    Q.dipilih = k; tandaiSemua();
    const m = document.createElement('div'); m.className = 'qk-menu';
    const modeAkhir = Q.pilihAwal && !Q.rentang;
    m.innerHTML = `<h5>${esc(labelAyat(k))}</h5>
      ${modeAkhir ? `<button class="utama" data-m="akhir"><span>${ik('akhir')}</span>Tandai sebagai ayat akhir hafalan</button>` : ''}
      <button data-m="terjemah"><span>${ik('buku')}</span>Lihat terjemahan</button>
      <button data-m="tafsir"><span>${ik('tafsir')}</span>Lihat tafsir</button>
      ${window.KekalVisual && window.KekalVisual.untuk(k).length ? `<button data-m="visual"><span>${ik('kubus')}</span>Lihat Penjelasan Visual</button>` : ''}
      <button data-m="bagikan"><span>${ik('bagikan')}</span>Bagikan ayat ini</button>
      <button data-m="dengar"><span>${ik('suara')}</span>Dengarkan ayat ini</button>
      <button data-m="mulai"><span>${ik('putar')}</span>Putar mulai dari ayat ini</button>
      <button data-m="ulang"><span>${ik('ulang')}</span>Putar berulang dari ayat ini</button>
      ${Q.terakhir && Q.terakhir.k === k ? `<button data-m="hapus-penanda"><span>${ik('penanda')}</span>Hapus penanda terakhir dibaca</button>` : `<button data-m="terakhir"><span>${ik('penanda')}</span>Tandai terakhir dibaca</button>`}
      <button data-m="tulis"><span>${ik('pena')}</span>Latihan menulis ayat ini</button>
      ${modeAkhir ? '' : `<button data-m="awal"><span>${ik('awal')}</span>Tandai ayat awal hafalan</button>`}
      ${modeAkhir ? '' : `<button data-m="uji"><span>${ik('matacoret')}</span>Mulai uji hafalan saya</button>`}`;
    // terjemahan ayat ini disiapkan begitu menu terbuka → biasanya sudah siap saat diketuk
    siapTerjemah(k).catch(() => {}); tfMulai().catch(() => {});
    Q.el.appendChild(m);
    const kotak = Q.el.getBoundingClientRect();
    let kiri = x - kotak.left - m.offsetWidth / 2, atas = y - kotak.top + 14;
    kiri = Math.max(8, Math.min(kotak.width - m.offsetWidth - 8, kiri));
    if (atas + m.offsetHeight > kotak.height - 8) atas = Math.max(8, y - kotak.top - m.offsetHeight - 14);
    m.style.left = kiri + 'px'; m.style.top = atas + 'px';
    m.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      e.stopPropagation(); tutupMenu();
      const aksi = b.dataset.m;
      if (aksi === 'terjemah') return bukaTerjemah(k);
      if (aksi === 'tafsir') return bukaTafsir(k);
      if (aksi === 'visual') return window.KekalVisual.bukaAyat(k);
      if (aksi === 'bagikan') return bagikanAyat(k);
      if (aksi === 'dengar') return putar({ awal: k, akhir: k, tiapAyat: 1, rentang: 1, jeda: 0 });
      if (aksi === 'mulai') return mulaiDari(k);
      if (aksi === 'ulang') return bukaPengulangan({ awal: k, akhir: Q.rentang && urut(Q.rentang.akhir) >= urut(k) ? Q.rentang.akhir : k });
      if (aksi === 'terakhir') { Q.terakhir = { k, t: Date.now() }; Q.pitaTurun = true; tulisSimpan(); tandaiSemua(); segarkanAtas(); toast('Ditandai: terakhir dibaca ' + labelAyat(k), 0, 'penanda'); if (O.onTerakhir) O.onTerakhir(k); return; }
      if (aksi === 'hapus-penanda') { hapusPenanda(); return; }
      if (aksi === 'tulis') return twMulai(k);
      if (aksi === 'awal') { tutupLembar(true); Q.rentang = null; Q.pilihAwal = k; Q.dipilih = null; tulisSimpan(); tandaiSemua(); segarkanPemutar(); return; }
      if (aksi === 'akhir') tetapkanAkhir(k);
      if (aksi === 'uji') ujiPilihMulai(k);
    });
  }

  // pita ditarik naik perlahan, lalu penanda dihapus
  function hapusPenanda() {
    const selesai = () => { Q.terakhir = null; tulisSimpan(); tandaiSemua(); segarkanAtas(); toast('Penanda terakhir dibaca dihapus', 0, 'penanda'); if (O.onTerakhir) O.onTerakhir(null); };
    const pt = Q.el.querySelector('.qk-pita');
    if (!pt || kurangiGerak()) return selesai();
    pt.classList.remove('turun'); pt.classList.add('naik'); setTimeout(() => { if (Q) selesai(); }, 560);
  }
  // dipakai aplikasi induk: penanda dari database (tanpa memanggil onTerakhir lagi)
  function aturTerakhir(k, animasi, t) {
    const lama = Q.terakhir ? Q.terakhir.k : null;
    if ((k || null) === lama) { if (k && t) { Q.terakhir.t = t; tulisSimpan(); lanjutSegar(); } return; }
    Q.terakhir = k ? { k, t: t || Date.now() } : null; Q.pitaTurun = !!(k && animasi);
    tulisSimpan(); tandaiSemua(); segarkanAtas(); lanjutSegar();
  }
  async function salinTeks(teks) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(teks); return true; } } catch (e) {}
    try {
      const ta = document.createElement('textarea'); ta.value = teks; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      (document.fullscreenElement || document.body).appendChild(ta); ta.select(); ta.setSelectionRange(0, teks.length);
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e) { return false; }
  }
  async function bukaTerjemah(k) {
    const t = document.createElement('div'); t.className = 'qk-tirai';
    const pk = pecah(k), su = SURAH[pk.s - 1];
    t.innerHTML = `<div class="qk-kotak"><h4><span>${ik('buku')}<span class="jdl">${esc(namaSurah(pk.s))} · Ayat ${pk.a}${su && su.arti ? `<small>${esc(su.arti)}</small>` : ''}</span></span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4><div class="qk-isi-tj"></div></div>`;
    Q.el.appendChild(t);
    t.addEventListener('click', (e) => { if (e.target === t || e.target.closest('.tutup')) return tutupHalus(t); if (e.target.closest('[data-tj-ulang]')) isiTerjemah(t, k); });
    return isiTerjemah(t, k);
  }
  async function isiTerjemah(t, k) {
    const pk = pecah(k), wadah = t.querySelector('.qk-isi-tj');
    wadah.innerHTML = '<div class="qk-memuat" role="status"><i></i><span>Memuat terjemahan…</span></div>';
    const lambat = setTimeout(() => { const x = wadah.querySelector('.qk-memuat span'); if (x) x.textContent = PESAN_LAMBAT; }, 6000);
    try {
      const d = await siapTerjemah(k);
      const v = d.verse, tj = (v.translations && v.translations[0] && v.translations[0].text) || '';
      const tjHtml = tj.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<(?!\/?(b|i|em|strong)\b)[^>]*>/g, '');
      t.querySelector('.qk-isi-tj').innerHTML = `<div class="qk-ar">${esc(v.text_uthmani)} ﴿${angkaAr(pk.a)}﴾</div>
        <div class="qk-tj">${tjHtml}</div>
        <div class="qk-kaki-tj"><span class="sumber">Terjemahan Kementerian Agama RI</span><button type="button" class="qk-salin" aria-label="Salin ayat dan terjemahan">${ik('salin')}<span>Salin</span></button></div>`;
      const tjPolos = (() => { const x = document.createElement('div'); x.innerHTML = tjHtml; return (x.textContent || '').replace(/\s+/g, ' ').trim(); })();
      const teks = `${String(v.text_uthmani || "").trim()} ﴿${angkaAr(pk.a)}﴾\n\n${pk.a}. ${tjPolos}\n\n(QS. ${namaSurah(pk.s)} [${pk.s}]: ${pk.a})\n\nSumber: kekalquran.com (Terjemahan Kementerian Agama RI)`;
      const tb = t.querySelector('.qk-salin');
      tb.addEventListener('click', async () => {
        const ok = await salinTeks(teks);
        if (!ok) { toast('Gagal menyalin. Coba lagi.', 2200); return; }
        tb.classList.add('ok'); tb.innerHTML = `${ik('centang2')}<span>Tersalin</span>`;
        clearTimeout(tb._t); tb._t = setTimeout(() => { tb.classList.remove('ok'); tb.innerHTML = `${ik('salin')}<span>Salin</span>`; }, 1800);
      });
    } catch (e) { cacheTerjemah.delete(k); wadah.innerHTML = '<div class="qk-gagal">Gagal memuat terjemahan. Periksa koneksi internet Anda.<br><button type="button" data-tj-ulang>Coba lagi</button></div>'; } finally { clearTimeout(lambat); }
  }


  /* =====================================================================
   * TAFSIR (1.0.21): dibaca per ayat, diunduh mandiri ke perangkat (IndexedDB),
   * tanpa database/server KEKAL. Tafsir Arab dari Quran.com, tafsir Indonesia dari QUL (jsDelivr).
   * ===================================================================== */
  const TF_QC = 'https://api.qurancdn.com/api/qdc/tafsirs/';
  const TF_GH = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@1.2.3/tafsir/';
  const TAFSIR = [
    { id: 'id-mukhtashar', slug: 'indonesian-mokhtasar', src: 'gh', bhs: 'id', nama: 'Al-Mukhtashar', judul: 'Al-Mukhtashar fi Tafsir Al-Qur’an', oleh: 'Markaz Tafsir, Riyadh', sumber: 'Al-Mukhtashar · Markaz Tafsir · QuranEnc', mb: 0.7, simpan: 2.2, bawaan: true },
    { id: 'id-saadi', slug: 'id-tafsir-as-saadi', src: 'gh', bhs: 'id', nama: 'As-Sa’di', judul: 'Taisir al-Karim ar-Rahman', oleh: 'Syaikh Abdurrahman as-Sa’di', sumber: 'Tafsir As-Sa’di (terjemah Indonesia) · QUL', mb: 8.6, simpan: 8.8 },
    { id: 'ar-muyassar', slug: 'ar-tafsir-muyassar', src: 'qc', bhs: 'ar', nama: 'Al-Muyassar', ar: 'التفسير الميسر', oleh: 'Mujamma’ Malik Fahd', sumber: 'At-Tafsir al-Muyassar · Quran.com', mb: 0.7, simpan: 2.0 },
    { id: 'ar-saadi', slug: 'ar-tafseer-al-saddi', src: 'qc', bhs: 'ar', nama: 'As-Sa’di', ar: 'تفسير السعدي', oleh: 'Syaikh Abdurrahman as-Sa’di', sumber: 'Tafsir As-Sa’di · Quran.com', mb: 1.9, simpan: 5.7 },
    { id: 'ar-baghawi', slug: 'ar-tafsir-al-baghawi', src: 'qc', bhs: 'ar', nama: 'Al-Baghawi', ar: 'تفسير البغوي', oleh: 'Imam al-Baghawi', sumber: 'Tafsir al-Baghawi · Quran.com', mb: 2.3, simpan: 7.6 },
    { id: 'ar-ibnkatsir', slug: 'ar-tafsir-ibn-kathir', src: 'qc', bhs: 'ar', nama: 'Ibnu Katsir', ar: 'تفسير ابن كثير', oleh: 'Imam Ibnu Katsir', sumber: 'Tafsir Ibnu Katsir · Quran.com', mb: 4.1, simpan: 14.5 },
    { id: 'ar-wasith', slug: 'ar-tafsir-al-wasit', src: 'qc', bhs: 'ar', nama: 'Al-Wasith', ar: 'التفسير الوسيط', oleh: 'Syaikh Muhammad Sayyid Thanthawi', sumber: 'At-Tafsir al-Wasith · Quran.com', mb: 4.9, simpan: 17.4 },
    { id: 'ar-qurthubi', slug: 'ar-tafseer-al-qurtubi', src: 'qc', bhs: 'ar', nama: 'Al-Qurthubi', ar: 'تفسير القرطبي', oleh: 'Imam al-Qurthubi', sumber: 'Tafsir al-Qurthubi · Quran.com', mb: 5.4, simpan: 19.7 },
    { id: 'ar-thabari', slug: 'ar-tafsir-al-tabari', src: 'qc', bhs: 'ar', nama: 'Ath-Thabari', ar: 'تفسير الطبري', oleh: 'Imam ath-Thabari', sumber: 'Tafsir ath-Thabari · Quran.com', mb: 8.9, simpan: 34.6 }
  ];
  const tfCari = (id) => TAFSIR.find((t) => t.id === id) || (typeof MH_ITEM !== 'undefined' ? MH_ITEM.get(id) : undefined);
  const tfMB = (x) => (x < 10 ? x.toFixed(1) : String(Math.round(x))).replace('.', ',');
  const TF = { siap: new Set(), unduh: new Map(), dengar: new Set(), mem: new Map(), idx: new Map(), idxJanji: new Map(), init: null, dbJanji: null };
  const TF_PREF = 'kekal-tafsir-v1';
  function tfPref() { try { return Object.assign({ sembunyi: [], buka: [], skala: 0, cari: 'mushaf' }, JSON.parse(localStorage.getItem(TF_PREF) || '{}')); } catch (e) { return { sembunyi: [], buka: [], skala: 0, cari: 'mushaf' }; } }
  function tfSimpanPref(p) { try { localStorage.setItem(TF_PREF, JSON.stringify(p)); } catch (e) {} }
  const TF_SKALA = [1, 1.15, 1.3];
  function tfKabar() { TF.dengar.forEach((f) => { try { f(); } catch (e) {} }); }

  /* ---- penyimpanan di perangkat ---- */
  function tfDb() {
    if (TF.dbJanji) return TF.dbJanji;
    TF.dbJanji = new Promise((ok, gagal) => {
      if (!window.indexedDB) return gagal(new Error('Penyimpanan perangkat tidak didukung browser ini.'));
      const r = indexedDB.open('kekal-tafsir', 1);
      r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('surah')) db.createObjectStore('surah'); if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => gagal(r.error || new Error('Penyimpanan perangkat tidak bisa dibuka.'));
      r.onblocked = () => gagal(new Error('Penyimpanan perangkat sedang dipakai tab lain.'));
      setTimeout(() => gagal(new Error('Penyimpanan perangkat tidak menjawab.')), 4000);
    });
    TF.dbJanji.catch(() => { TF.dbJanji = null; });
    return TF.dbJanji;
  }
  async function tfOp(store, mode, fn) {
    const db = await tfDb();
    return new Promise((ok, gagal) => {
      const tx = db.transaction(store, mode), st = tx.objectStore(store);
      const r = fn(st); let hasil;
      if (r) r.onsuccess = () => { hasil = r.result; };
      tx.oncomplete = () => ok(hasil);
      tx.onerror = () => gagal(tx.error); tx.onabort = () => gagal(tx.error || new Error('Penyimpanan penuh atau ditolak.'));
    });
  }
  const tfAmbil = (store, k) => tfOp(store, 'readonly', (st) => st.get(k));
  const tfTaruh = (store, k, v) => tfOp(store, 'readwrite', (st) => st.put(v, k));
  const tfKunci = (store) => tfOp(store, 'readonly', (st) => st.getAllKeys());
  async function tfHapusData(id) {
    await tfOp('surah', 'readwrite', (st) => st.delete(IDBKeyRange.bound(id + '|', id + '|~')));
    await tfOp('meta', 'readwrite', (st) => st.delete(id));
  }
  function tfMulai() {
    if (!TF.init) TF.init = (async () => {
      try { const k = await tfKunci('meta'); for (const id of k || []) { const m = await tfAmbil('meta', id); if (m && m.selesai && tfCari(id)) TF.siap.add(id); } } catch (e) {}
      await mhMulai();
    })();
    return TF.init;
  }

  /* ---- ambil & rapikan teks ---- */
  function tfBersih(html) {
    const t = String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n\n').replace(/<[^>]+>/g, '');
    const x = document.createElement('textarea'); x.innerHTML = t;
    return x.value.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  /** → [[ayatAwal, ayatAkhir, teks], ...]  (ayat yang ditafsirkan bersama digabung jadi satu rentang) */
  function tfKelompok(rec, n) {
    rec.sort((a, b) => a[0] - b[0]);
    const g = [];
    for (const [a, t] of rec) { if (!t) continue; const l = g[g.length - 1]; if (l && l[2] === t) l[1] = a; else g.push([a, a, t]); }
    for (let i = 0; i < g.length; i++) g[i][1] = Math.max(g[i][1], i + 1 < g.length ? g[i + 1][0] - 1 : n);
    return g;
  }
  async function tfUnduhSurah(T, s, sinyal) {
    const n = SURAH[s - 1] ? SURAH[s - 1].ayat : 300;
    for (let coba = 0; ; coba++) {
      try {
        const d = await ambilBatas(T.src === 'qc' ? `${TF_QC}${T.slug}/by_chapter/${s}?per_page=300` : `${TF_GH}${T.slug}/${s}.json`, 60000, sinyal ? { signal: sinyal } : null);
        const rec = [], napas = pembagiKerja();
        for (const x of (T.src === 'qc' ? d.tafsirs || [] : Array.isArray(d) ? d : [])) { rec.push(T.src === 'qc' ? [+String(x.verse_key).split(':')[1], tfBersih(x.text)] : [+x.ayah, tfBersih(x.text)]); await napas(); }
        return tfKelompok(rec, n);
      } catch (e) { if ((sinyal && sinyal.aborted) || coba >= 2) throw e; await new Promise((ok) => setTimeout(ok, 700 * (coba + 1))); }
    }
  }
  /** Tafsir satu surah: memori → perangkat → internet (yang langsung tersedia ikut disimpan agar ayat berikutnya instan & bisa offline). */
  async function tfSurah(id, s) {
    const k = id + '|' + s;
    if (TF.mem.has(k)) return TF.mem.get(k);
    const T = tfCari(id);
    const janji = (async () => {
      let g = null;
      try { g = await tfAmbil('surah', k); } catch (e) {}
      if (!g) { g = await tfUnduhSurah(T, s); try { await tfTaruh('surah', k, g); } catch (e) {} }
      return g;
    })();
    TF.mem.set(k, janji);
    janji.catch(() => TF.mem.delete(k));
    return janji;
  }
  const TF_JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  const tfJuz = (s, a) => TF_JUZ.filter(([js, ja]) => s > js || (s === js && a >= ja)).length;
  const tfDiAyat = (g, a) => (g || []).find((x) => x[0] <= a && a <= x[1]) || null;


  /* =====================================================================
   * MUSHAF OFFLINE (1.0.24): font & susunan halaman disimpan di perangkat (Cache Storage),
   * per juz atau seluruhnya. Tanpa server KEKAL.
   * ===================================================================== */
  const MH_CACHE = 'kekal-mushaf-hal-v1';
  const MH_UK = [40,42,147,138,130,144,148,123,123,124,142,128,134,127,132,127,119,125,132,125,123,123,127,130,124,121,130,117,123,147,110,119,130,123,134,140,140,129,114,113,107,128,118,126,121,171,125,123,122,119,121,119,124,131,147,107,153,126,129,120,119,113,128,120,126,112,163,124,134,130,128,130,134,119,122,146,133,128,106,174,155,116,149,168,127,128,134,170,126,142,128,136,162,142,123,119,116,117,119,168,159,126,135,125,123,117,137,120,117,106,127,123,118,119,120,134,146,141,129,133,112,130,128,130,137,125,139,119,125,148,135,134,135,127,136,124,125,127,135,133,130,128,128,122,112,120,121,122,123,136,110,136,131,135,127,132,129,125,120,116,181,131,122,125,126,121,123,120,131,121,168,131,128,135,163,129,162,123,123,132,119,120,122,126,127,133,128,179,127,177,166,173,119,178,114,123,170,178,122,138,120,121,128,124,115,122,110,118,122,123,131,134,138,134,128,117,131,129,122,127,117,123,125,123,128,124,124,136,123,131,120,122,126,123,159,126,120,118,133,120,131,164,123,120,152,153,122,124,116,122,144,139,193,190,99,176,172,177,180,176,175,157,178,180,184,183,155,168,180,189,180,195,193,201,179,177,177,174,167,173,181,155,193,183,192,203,185,181,180,181,182,188,173,180,181,182,193,192,190,185,187,182,196,207,98,175,187,187,195,187,181,159,180,194,183,197,183,182,185,182,198,108,189,184,173,181,176,178,164,161,162,163,187,180,177,192,187,188,169,186,173,168,192,191,190,193,179,182,175,195,205,201,191,201,198,203,192,122,114,176,175,193,178,183,180,112,179,187,197,185,192,195,190,199,185,170,183,181,208,200,174,179,182,189,159,175,192,177,177,171,176,182,187,182,203,162,182,181,172,169,174,180,193,157,186,178,178,192,190,185,162,185,187,176,167,178,166,172,190,190,182,120,189,179,180,183,189,156,182,182,182,188,212,167,200,184,185,177,196,153,182,182,193,191,173,185,194,187,193,179,185,179,182,198,198,193,199,165,196,203,186,173,179,183,181,184,111,180,182,181,174,176,131,171,180,176,167,192,194,182,193,183,189,189,178,195,203,185,154,185,190,185,181,181,192,159,187,151,193,190,207,166,191,199,189,177,196,209,182,194,115,185,187,182,173,204,195,166,194,160,213,192,157,188,186,175,195,160,192,193,152,186,183,149,187,188,164,191,198,205,205,166,200,204,162,188,181,170,192,215,162,215,164,173,174,187,115,182,221,175,182,177,201,164,209,176,206,164,207,170,192,167,193,174,182,200,177,172,210,166,193,155,171,182,179,160,141,194,159,191,138,161,178,152,137,132,137,147,135,132,73,61,63,52];   // ukuran font tiap halaman (KB)
  const MH_JSON_KB = 7;     // perkiraan unduhan susunan per halaman (KB, terkompres)
  const mhKunciHal = (p) => `https://offline.kekalquran.com/hal/${p}.json`;
  const MH = { ada: new Set(), init: null, c: null };
  const mhCache = () => (MH.c || (MH.c = window.caches ? caches.open(MH_CACHE) : Promise.reject(new Error('Penyimpanan perangkat tidak didukung browser ini.'))));
  /** terjemahan Kemenag satu ayat: dari internet, atau dari indeks pencarian di perangkat bila offline */
  function ambilTerjemah(k) {
    return new Promise((ok, gagal) => {
      let beres = false; const jadi = (d) => { if (!beres && d) { beres = true; clearTimeout(t); clearTimeout(t2); ok(d); } };
      // internet lambat, tetapi terjemahan sudah ada di perangkat → langsung dipakai
      const t = setTimeout(async () => { try { if (CR.data || (window.caches && await (await caches.open('kekal-quran-cari')).match(CARI_URL()))) jadi(await terjemahOffline(k)); } catch (e) {} }, navigator.onLine === false ? 0 : 2500);
      // sumber utama tidak menjawab 8 detik → terjemahan cadangan diambil bersamaan, yang lebih dulu selesai dipakai
      const t2 = setTimeout(() => { terjemahOffline(k).then(jadi, () => {}); }, 8000);
      ambilJson(`${API}/verses/by_key/${k}?translations=${TERJEMAH_ID}&fields=text_uthmani`, 12000).then(jadi, async (e) => {
        if (beres) return;
        let d = null; try { d = await Promise.race([terjemahOffline(k), tunda(25000)]); } catch (x) {}
        if (d) jadi(d); else if (!beres) { beres = true; clearTimeout(t); clearTimeout(t2); gagal(e); }
      });
    });
  }
  /** Terjemahan satu ayat (sekali ambil; yang gagal boleh dicoba lagi). */
  function siapTerjemah(k) {
    if (!cacheTerjemah.has(k)) { const p = ambilTerjemah(k); cacheTerjemah.set(k, p); p.catch(() => { if (cacheTerjemah.get(k) === p) cacheTerjemah.delete(k); }); }
    return cacheTerjemah.get(k);
  }
  async function terjemahOffline(k) {
    let D = CR.data; if (!D) { try { D = await muatIndeks(); } catch (e) { return null; } }
    const v = D && D.peta.get(k); if (!v) return null;
    let ar = '';
    try { const h = await mhAmbilHal(v.p); const ay = h && (h.verses || []).find((x) => x.verse_key === k); if (ay) ar = ay.words.filter((w) => w.char_type_name === 'word').map((w) => w.text_uthmani).join(' '); } catch (e) {}
    return { verse: { verse_key: k, text_uthmani: ar || v.ar, translations: [{ text: v.id }] }, offline: true };
  }
  async function mhAmbilHal(p) { try { const r = await (await mhCache()).match(mhKunciHal(p)); return r ? await r.json() : null; } catch (e) { return null; } }
  async function mhFontBuf(p) { try { const r = await (await mhCache()).match(FONT_HAL(p)); return r ? await r.arrayBuffer() : null; } catch (e) { return null; } }
  const mhRentang = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
  const mhMBHal = (hal) => hal.reduce((t, p) => t + MH_UK[p - 1] + MH_JSON_KB, 0) / 1024;
  const MH_ITEM = new Map();
  { const semua = mhRentang(1, 604); MH_ITEM.set('mh-semua', { id: 'mh-semua', mh: true, nama: 'Seluruh mushaf', hal: semua, mb: mhMBHal(semua) }); }
  for (let j = 1; j <= 30; j++) { const hal = mhRentang(AWAL_JUZ[j - 1], j < 30 ? AWAL_JUZ[j] - 1 : 604); MH_ITEM.set('mh-j' + j, { id: 'mh-j' + j, mh: true, juz: j, nama: 'Juz ' + j, hal, mb: mhMBHal(hal) }); }
  function mhSegarSiap() { MH_ITEM.forEach((T) => { if (T.hal.every((p) => MH.ada.has(p))) TF.siap.add(T.id); else TF.siap.delete(T.id); }); }
  function mhMulai() {
    if (!MH.init) MH.init = (async () => {
      try {
        const c = await mhCache(), k = await c.keys(), font = new Set(), hal = new Set();
        k.forEach((r) => { let m = /\/p(\d+)\.woff2$/.exec(r.url); if (m) font.add(+m[1]); m = /\/hal\/(\d+)\.json$/.exec(r.url); if (m) hal.add(+m[1]); });
        font.forEach((p) => { if (hal.has(p)) MH.ada.add(p); });
      } catch (e) {}
      mhSegarSiap();
    })();
    return MH.init;
  }
  async function mhUnduh(id) {
    const T = MH_ITEM.get(id); if (!T) return;
    const lama = TF.unduh.get(id); if (lama && !lama.galat && !lama.selesai) return;
    const st = { f: 0, galat: null, selesai: false, ac: new AbortController() };
    TF.unduh.set(id, st); tfKabar();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    try {
      await mhMulai();
      muatIndeks().catch(() => {});   // terjemahan Kemenag & pencarian ikut tersimpan (±2,6 MB, sekali)
      const c = await mhCache();
      const bobot = (p) => MH_UK[p - 1] + MH_JSON_KB;
      const total = T.hal.reduce((t, p) => t + bobot(p), 0);
      let selesai = T.hal.filter((p) => MH.ada.has(p)).reduce((t, p) => t + bobot(p), 0);
      st.f = selesai / total; tfKabar();
      const antre = T.hal.filter((p) => !MH.ada.has(p));
      const ambil = async (url, sinyal) => {
        for (let coba = 0; ; coba++) {
          try { const r = await fetch(url, { signal: sinyal }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
          catch (e) { if (sinyal.aborted || coba >= 2) throw e; await new Promise((ok) => setTimeout(ok, 700 * (coba + 1))); }
        }
      };
      const pekerja = async () => {
        while (antre.length) {
          if (st.ac.signal.aborted) return;
          const p = antre.shift();
          if (!MH.ada.has(p)) {
            const [rf, rh] = await Promise.all([ambil(FONT_HAL(p), st.ac.signal), ambil(URL_HAL(p), st.ac.signal)]);
            const teks = await rh.text(); JSON.parse(teks);
            await c.put(FONT_HAL(p), rf);
            await c.put(mhKunciHal(p), new Response(teks, { headers: { 'Content-Type': 'application/json' } }));
            MH.ada.add(p);
          }
          selesai += bobot(p); st.f = Math.min(.999, selesai / total); tfKabar();
        }
      };
      await Promise.all(Array.from({ length: 6 }, pekerja));
      if (st.ac.signal.aborted) return;
      mhSegarSiap(); st.f = 1; st.selesai = true; tfKabar();
      setTimeout(() => { if (TF.unduh.get(id) === st) { TF.unduh.delete(id); tfKabar(); } }, 1900);
    } catch (e) {
      if (st.ac.signal.aborted) return;
      mhSegarSiap();
      st.galat = /quota|QuotaExceeded/i.test(String(e && (e.name + e.message))) ? 'Ruang penyimpanan perangkat penuh.' : (e && e.message && !/^HTTP|Failed to fetch|NetworkError|Load failed/i.test(e.message) ? e.message : 'Koneksi terputus.');
      tfKabar();
    }
  }
  async function mhHapus(id) {
    const T = MH_ITEM.get(id); if (!T) return;
    tfBatal(id);
    try {
      const c = await mhCache();
      if (id === 'mh-semua') { await caches.delete(MH_CACHE); MH.c = null; MH.ada.clear(); }
      else for (const p of T.hal) { await c.delete(FONT_HAL(p)); await c.delete(mhKunciHal(p)); MH.ada.delete(p); }
    } catch (e) {}
    mhSegarSiap(); tfKabar();
  }
  function mhBaris(T) {
    const a = T.hal[0], z = T.hal[T.hal.length - 1];
    return `<div class="tf-baris" data-tf-baris="${T.id}"><div class="nm"><b>${esc(T.nama)}</b><small>${T.id === 'mh-semua' ? '30 juz · 604 halaman' : `Halaman ${a}–${z} · ${T.hal.length} halaman`}</small>
      <small class="uk">Di perangkat ±${tfMB(T.mb * 1.3)} MB${T.mb >= 20 ? ' · besar, sebaiknya pakai Wi-Fi' : ''}</small></div>${tfSlot(T)}</div>`;
  }
  async function bukaMushafOffline() {
    if (!document.getElementById('qk-tf-css')) { const st = document.createElement('style'); st.id = 'qk-tf-css'; st.textContent = TF_CSS; document.head.appendChild(st); }
    await tfMulai();
    const t = document.createElement('div'); t.className = 'qk-tirai tf-tirai';
    const juz = [...MH_ITEM.values()].filter((x) => x.juz);
    t.innerHTML = `<div class="qk-kotak tf-kelola"><h4 class="tf-kel-kepala"><span class="tf-jdl">${ik('unduh')}<span>Mushaf offline</span></span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4><div class="tf-kel-isi">
      <p class="tf-ket">Simpan halaman mushaf di perangkat ini agar halaman tampil seketika, penguji lebih lancar, dan mushaf tetap bisa dibaca saat internet putus. Pilih juz yang sedang dihafal, atau simpan seluruhnya.</p>
      <div class="mh-ringkas" data-mh-ringkas></div>
      <h5 class="tf-sub">Seluruh mushaf</h5><div class="tf-daftar">${mhBaris(MH_ITEM.get('mh-semua'))}</div>
      <h5 class="tf-sub">Per juz</h5><div class="tf-daftar">${juz.map(mhBaris).join('')}</div>
      <p class="tf-ket kecil">Terjemahan Kemenag dan pencarian ayat ikut tersimpan (±2,6 MB, sekali). Buka kekalquran.com sekali saat online; setelah itu halaman yang tersimpan tidak butuh internet.</p></div></div>`;
    Q.el.appendChild(t);
    const ringkas = () => {
      const el = t.querySelector('[data-mh-ringkas]'); if (!el) return;
      const n = MH.ada.size, nj = juz.filter((x) => TF.siap.has(x.id)).length;
      el.innerHTML = `<div class="mh-batang"><i style="width:${(n / 604 * 100).toFixed(1)}%"></i></div><span><b>${n}</b> dari 604 halaman tersimpan${nj ? ` · ${nj} juz lengkap` : ''}</span>`;
    };
    ringkas();
    tfDengar(t, () => { tfSegarSlot(t); ringkas(); });
    t.addEventListener('click', (e) => { if (tfKlikSlot(e)) return; if (e.target === t || e.target.closest('.tutup')) tutupHalus(t); });
  }

  /* ---- unduh / batal / hapus ---- */
  async function tfUnduh(id) {
    if (String(id).startsWith('mh-')) return mhUnduh(id);
    const T = tfCari(id); if (!T) return;
    const lama = TF.unduh.get(id); if (lama && !lama.galat && !lama.selesai) return;
    const st = { f: 0, galat: null, selesai: false, ac: new AbortController() };
    TF.unduh.set(id, st); tfKabar();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    try {
      await muatSurah();
      const bobot = (s) => { const h = SURAH[s - 1] && SURAH[s - 1].hal; return h ? Math.max(1, h[1] - h[0] + 1) : 1; };
      let total = 0; for (let s = 1; s <= 114; s++) total += bobot(s);
      let ada = new Set();
      try { (await tfKunci('surah')).forEach((k) => { const [i, n] = String(k).split('|'); if (i === id) ada.add(+n); }); } catch (e) { throw new Error('Penyimpanan perangkat tidak bisa dipakai (mode penyamaran?).'); }
      let selesai = 0; ada.forEach((s) => { selesai += bobot(s); });
      st.f = selesai / total; tfKabar();
      const antre = []; for (let s = 1; s <= 114; s++) if (!ada.has(s)) antre.push(s);
      const pekerja = async () => {
        while (antre.length) {
          if (st.ac.signal.aborted) return;
          const s = antre.shift();
          const g = await tfUnduhSurah(T, s, st.ac.signal);
          await tfTaruh('surah', id + '|' + s, g);
          TF.mem.set(id + '|' + s, Promise.resolve(g));
          selesai += bobot(s); st.f = Math.min(.999, selesai / total); tfKabar();
        }
      };
      await Promise.all([pekerja(), pekerja(), pekerja(), pekerja()]);
      if (st.ac.signal.aborted) return;
      await tfTaruh('meta', id, { selesai: true, t: Date.now() });
      TF.siap.add(id); st.f = 1; st.selesai = true; tfKabar();
      setTimeout(() => { if (TF.unduh.get(id) === st) { TF.unduh.delete(id); tfKabar(); } }, 1900);
    } catch (e) {
      if (st.ac.signal.aborted) return;
      st.galat = /quota|QuotaExceeded/i.test(String(e && (e.name + e.message))) ? 'Ruang penyimpanan perangkat penuh.' : (e && e.message && !/^HTTP|Failed to fetch|NetworkError|Load failed/i.test(e.message) ? e.message : 'Koneksi terputus.');
      tfKabar();
    }
  }
  function tfBatal(id) { const st = TF.unduh.get(id); if (!st) return; try { st.ac.abort(); } catch (e) {} TF.unduh.delete(id); tfKabar(); }
  async function tfHapus(id) {
    if (String(id).startsWith('mh-')) return mhHapus(id);
    tfBatal(id);
    try { await tfHapusData(id); } catch (e) {}
    TF.siap.delete(id); TF.idx.delete(id); TF.idxJanji.delete(id);
    [...TF.mem.keys()].forEach((k) => { if (k.startsWith(id + '|')) TF.mem.delete(k); });
    tfKabar();
  }

  /* ---- tombol unduh bercincin (dipakai di Kelola & pencarian) ---- */
  const TF_KELILING = 94.25;   // 2πr, r = 15
  function tfJenis(T) { const u = TF.unduh.get(T.id); return u ? (u.selesai ? 'selesai' : u.galat ? 'galat' : 'jalan') : TF.siap.has(T.id) ? 'siap' : T.bawaan ? 'bawaan' : 'unduh'; }
  function tfSlotHtml(T) {
    const j = tfJenis(T), u = TF.unduh.get(T.id);
    const cincin = (f, isi) => `<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="jalur" cx="18" cy="18" r="15"/><circle class="isi" cx="18" cy="18" r="15" style="stroke-dashoffset:${(TF_KELILING * (1 - f)).toFixed(2)}"/>${isi || ''}</svg>`;
    if (j === 'bawaan') return `<button type="button" class="tf-unduh" data-tf-unduh="${T.id}">${ik('unduh')}<span>Unduh · ${tfMB(T.mb)} MB</span></button>`;
    if (j === 'siap') return `<span class="tf-status on">${ik('centang')}Tersimpan</span><button type="button" class="tf-hapus" data-tf-hapus="${T.id}" aria-label="Hapus ${esc(T.nama)} dari perangkat" title="Hapus dari perangkat">${ik('sampah')}</button>`;
    if (j === 'selesai') return `<span class="tf-cincin selesai">${cincin(1, '<path class="cek" d="M11.5 18.5l4.5 4.5 8.5-9"/>')}</span><span class="tf-status on muncul">Tersimpan</span>`;
    if (j === 'galat') return `<button type="button" class="tf-cincin galat" data-tf-unduh="${T.id}" aria-label="Coba unduh lagi">${cincin(u.f)}<i>${ik('ulang')}</i></button><span class="tf-mb salah">${esc(u.galat)} <b>Coba lagi</b></span>`;
    if (j === 'jalan') return `<button type="button" class="tf-cincin jalan" data-tf-batal="${T.id}" aria-label="Batalkan unduhan ${esc(T.nama)}" title="Batalkan">${cincin(u.f)}<b>${Math.floor(u.f * 100)}%</b><i>${ik('tutup')}</i></button><span class="tf-mb">${tfMB(u.f * T.mb)} / ${tfMB(T.mb)} MB</span>`;
    return `<button type="button" class="tf-unduh" data-tf-unduh="${T.id}">${ik('unduh')}<span>Unduh · ${tfMB(T.mb)} MB</span></button>`;
  }
  /** Perbarui semua slot di dalam root tanpa menggambar ulang (agar cincin bergerak mulus). */
  function tfSegarSlot(root) {
    root.querySelectorAll('[data-tf-slot]').forEach((sl) => {
      const T = tfCari(sl.dataset.tfSlot), j = tfJenis(T);
      if (sl.dataset.k !== j) { sl.dataset.k = j; sl.innerHTML = tfSlotHtml(T); return; }
      if (j === 'jalan') {
        const u = TF.unduh.get(T.id);
        const c = sl.querySelector('circle.isi'); if (c) c.style.strokeDashoffset = (TF_KELILING * (1 - u.f)).toFixed(2);
        const b = sl.querySelector('.tf-cincin b'); if (b) b.textContent = Math.floor(u.f * 100) + '%';
        const m = sl.querySelector('.tf-mb'); if (m) m.textContent = `${tfMB(u.f * T.mb)} / ${tfMB(T.mb)} MB`;
      }
    });
  }
  const tfSlot = (T) => `<span class="tf-slot" data-tf-slot="${T.id}" data-k="${tfJenis(T)}">${tfSlotHtml(T)}</span>`;
  /** klik tombol slot (unduh, batal, hapus dengan konfirmasi di tempat) */
  function tfKlikSlot(e) {
    const b = e.target.closest('[data-tf-unduh],[data-tf-batal],[data-tf-hapus],[data-tf-hapus-ya],[data-tf-hapus-tidak]'); if (!b) return false;
    e.stopPropagation();
    if (b.dataset.tfUnduh) tfUnduh(b.dataset.tfUnduh);
    else if (b.dataset.tfBatal) tfBatal(b.dataset.tfBatal);
    else if (b.dataset.tfHapus) { const sl = b.closest('[data-tf-slot]'); sl.dataset.k = 'tanya'; sl.innerHTML = `<span class="tf-tanya">Hapus dari perangkat?</span><button type="button" class="tf-mini merah" data-tf-hapus-ya="${b.dataset.tfHapus}">Hapus</button><button type="button" class="tf-mini" data-tf-hapus-tidak="${b.dataset.tfHapus}">Batal</button>`; }
    else if (b.dataset.tfHapusYa) { const mh = b.dataset.tfHapusYa.startsWith('mh-'); tfHapus(b.dataset.tfHapusYa).then(() => toast(mh ? 'Halaman mushaf dihapus dari perangkat' : 'Tafsir dihapus dari perangkat', 1800, 'sampah')); }
    else if (b.dataset.tfHapusTidak) { const sl = b.closest('[data-tf-slot]'); sl.dataset.k = ''; tfSegarSlot(sl.parentNode); }
    return true;
  }
  function tfDengar(el, f) { const g = () => { if (!el.isConnected) { TF.dengar.delete(g); return; } f(); }; TF.dengar.add(g); return g; }

  /* ---- Kelola tafsir ---- */
  function tfBarisKelola(T) {
    return `<div class="tf-baris" data-tf-baris="${T.id}"><div class="nm"><b>${esc(T.nama)}${T.ar ? ` <span class="ar" lang="ar" dir="rtl">${esc(T.ar)}</span>` : ''}</b><small>${esc(T.judul ? T.judul + ' · ' : '')}${esc(T.oleh)}</small>
      <small class="uk">Di perangkat ±${tfMB(T.simpan)} MB${T.mb >= 4 ? ' · besar, sebaiknya pakai Wi-Fi' : ''}</small></div>${tfSlot(T)}</div>`;
  }
  async function bukaKelolaTafsir() {
    await tfMulai();
    const t = document.createElement('div'); t.className = 'qk-tirai tf-tirai';
    t.innerHTML = `<div class="qk-kotak tf-kelola"><h4 class="tf-kel-kepala"><span class="tf-jdl">${ik('atur')}<span>Kelola tafsir</span></span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4><div class="tf-kel-isi">
      <p class="tf-ket">Tafsir diunduh sekali ke perangkat ini, lalu bisa dibaca dan dicari tanpa internet. Hapus kapan saja untuk mengosongkan ruang.</p>
      <button type="button" class="tf-ajak mh-ajak" data-mh-buka><span class="ik">${ik('buku')}</span><span><b>Mushaf offline</b><small>Simpan halaman mushaf per juz atau seluruhnya agar bisa dibaca tanpa internet.</small></span>${ik('kanan')}</button>
      <h5 class="tf-sub">Bahasa Indonesia</h5><div class="tf-daftar">${TAFSIR.filter((x) => x.bhs === 'id').map(tfBarisKelola).join('')}</div>
      <h5 class="tf-sub">Bahasa Arab</h5><div class="tf-daftar">${TAFSIR.filter((x) => x.bhs === 'ar').map(tfBarisKelola).join('')}</div>
      <p class="tf-ket kecil">Sumber: Quran.com (tafsir Arab), Markaz Tafsir/QuranEnc dan QUL Tarteel (tafsir Indonesia). Ukuran unduhan adalah perkiraan.</p></div></div>`;
    Q.el.appendChild(t);
    tfDengar(t, () => tfSegarSlot(t));
    t.addEventListener('click', (e) => { if (tfKlikSlot(e)) return; if (e.target.closest('[data-mh-buka]')) return bukaMushafOffline(); if (e.target === t || e.target.closest('.tutup')) tutupHalus(t); });
  }

  /* ---- panel Lihat tafsir ---- */
  function tfTampil() { const p = tfPref(); return TAFSIR.filter((T) => (T.bawaan || TF.siap.has(T.id))); }
  function tfParagraf(teks) { return String(teks).split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join(''); }
  /* ---------- 1.0.31: terjemahan per kata (Indonesia), bisa disimpan untuk offline ---------- */
  const PK_CACHE = 'kekal-perkata-id', PK_MB = 3;
  const pkKunci = (s) => `https://offline.kekalquran.com/perkata-id/${s}.json`;
  const PK = { mem: new Map(), unduh: null, prog: null };
  const pkCache = () => (window.caches ? caches.open(PK_CACHE) : Promise.reject(new Error('Penyimpanan perangkat tidak didukung browser ini.')));
  /** { nomorAyat: [[arab, arti], …] } satu surah: dari perangkat bila tersimpan, bila tidak dari internet lalu disimpan. */
  function pkSurah(s) {
    if (PK.mem.has(s)) return PK.mem.get(s);
    const p = (async () => {
      try { const r = await (await pkCache()).match(pkKunci(s)); if (r) return await r.json(); } catch (e) {}
      const d = await ambilJson(`${API}/verses/by_chapter/${s}?language=id&words=true&word_fields=text_uthmani&fields=&per_page=300`, 45000);
      const out = {};
      (d.verses || []).forEach((v) => { out[v.verse_number] = (v.words || []).filter((w) => w.char_type_name === 'word').map((w) => [w.text_uthmani || w.text || '', (w.translation && w.translation.text) || '']); });
      if (!Object.keys(out).length) throw new Error('Data kosong');
      try { await (await pkCache()).put(pkKunci(s), new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } })); } catch (e) {}
      return out;
    })();
    PK.mem.set(s, p); p.catch(() => PK.mem.delete(s));
    return p;
  }
  async function pkTersimpan() {
    try { const k = await (await pkCache()).keys(); return new Set(k.map((r) => +((r.url.match(/\/(\d+)\.json$/) || [])[1])).filter(Boolean)); } catch (e) { return new Set(); }
  }
  function pkUnduhSemua() {
    if (PK.unduh) return PK.unduh;
    PK.unduh = (async () => {
      const ada = await pkTersimpan(); let n = ada.size; if (PK.prog) PK.prog(n);
      const sisa = []; for (let s = 1; s <= 114; s++) if (!ada.has(s)) sisa.push(s);
      let i = 0, gagal = 0;
      const kerja = async () => { while (i < sisa.length) { const s = sisa[i++]; try { await pkSurah(s); n++; } catch (e) { gagal++; } if (PK.prog) PK.prog(n); } };
      await Promise.all([kerja(), kerja(), kerja()]);
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
      if (gagal) throw new Error(`${gagal} surah gagal diunduh`);
      return n;
    })();
    PK.unduh.then(() => { PK.unduh = null; }, () => { PK.unduh = null; });
    return PK.unduh;
  }

  async function bukaTafsir(k, opsi) {
    opsi = opsi || {};
    if (!document.getElementById('qk-tf-css')) { const st = document.createElement('style'); st.id = 'qk-tf-css'; st.textContent = TF_CSS; document.head.appendChild(st); }
    const pref = tfPref();
    if (opsi.fokus) { pref.sembunyi = pref.sembunyi.filter((x) => x !== opsi.fokus); if (!pref.buka.includes(opsi.fokus)) pref.buka.unshift(opsi.fokus); tfSimpanPref(pref); }
    const t = document.createElement('div'); t.className = 'qk-tirai tf-tirai';
    t.innerHTML = `<div class="qk-kotak tf-panel" role="dialog" aria-modal="true" aria-label="Tafsir ayat" style="--tf-skala:${TF_SKALA[pref.skala] || 1}">
      <div class="tf-kepala"><span class="ik">${ik('tafsir')}</span><div class="jdl"><b data-tf-judul></b><small data-tf-arti></small></div>
        <button type="button" class="tf-btn-bulat" data-tf="aa" aria-label="Ukuran huruf" title="Ukuran huruf">${ik('huruf')}</button><button type="button" class="tf-btn-bulat" data-tf="tutup" aria-label="Tutup">${ik('tutup')}</button></div>
      <div class="tf-gulir"><div class="tf-ayat" data-tf-ayat></div><div class="tf-chips" data-tf-chips></div><div class="tf-kartu-wadah" data-tf-kartu></div><div data-tf-ajak></div></div>
      <div class="tf-kaki"><button type="button" data-tf="seb">${ik('kiri')}<span data-tf-seb></span></button><span class="pos" data-tf-pos></span><button type="button" data-tf="ber"><span data-tf-ber></span>${ik('kanan')}</button></div></div>`;
    Q.el.appendChild(t);
    const P = { k, el: t, salin: {} };
    const $ = (x) => t.querySelector(x);
    const tutup = () => { document.removeEventListener('keydown', tombol, true); tutupHalus(t); };
    const tetangga = (k0, arah) => {
      const { s, a } = pecah(k0);
      if (arah > 0) { if (a < SURAH[s - 1].ayat) return kunci(s, a + 1); return s < 114 ? kunci(s + 1, 1) : null; }
      if (a > 1) return kunci(s, a - 1); return s > 1 ? kunci(s - 1, SURAH[s - 2].ayat) : null;
    };
    const labelTetangga = (k0) => { if (!k0) return ''; const a = pecah(k0), b = pecah(P.k); return a.s === b.s ? 'Ayat ' + a.a : labelAyat(k0); };
    function gambarChips() {
      const p = tfPref(), daftar = tfTampil();
      $('[data-tf-chips]').innerHTML = daftar.map((T) => `<button type="button" class="tf-chip${p.sembunyi.includes(T.id) ? '' : ' on'}" data-tf-chip="${T.id}" aria-pressed="${!p.sembunyi.includes(T.id)}"><span class="bhs">${T.bhs.toUpperCase()}</span>${esc(T.nama)}</button>`).join('')
        + `<button type="button" class="tf-chip kelola" data-tf="kelola">${ik('atur')}Kelola</button>`;
      $('[data-tf-ajak]').innerHTML = daftar.length <= 1 ? `<button type="button" class="tf-ajak" data-tf="kelola"><span class="ik">${ik('unduh')}</span><span><b>Tambah tafsir lain untuk perbandingan</b><small>As-Sa’di (Indonesia), Al-Muyassar, Ibnu Katsir, dan lainnya. Unduh sekali, bisa dibaca tanpa internet.</small></span>${ik('kanan')}</button>` : '';
    }
    function gambarKartu() {
      const p = tfPref(), daftar = tfTampil().filter((T) => !p.sembunyi.includes(T.id));
      let buka = daftar.filter((T) => p.buka.includes(T.id)).map((T) => T.id);
      if (!buka.length && daftar[0]) buka = [daftar[0].id];
      $('[data-tf-kartu]').innerHTML = daftar.length ? daftar.map((T) => `<div class="tf-kartu${buka.includes(T.id) ? ' buka' : ''}" data-tf-k="${T.id}">
          <button type="button" class="tf-k-kepala" aria-expanded="${buka.includes(T.id)}"><span class="bhs ${T.bhs}">${T.bhs.toUpperCase()}</span><b>${esc(T.nama)}</b>${T.ar ? `<span class="ar" lang="ar" dir="rtl">${esc(T.ar)}</span>` : ''}<em class="rentang" hidden></em><span class="chev">${ik('bawah')}</span></button>
          <div class="tf-k-badan"><div class="dalam"><div class="tf-teks ${T.bhs}" ${T.bhs === 'ar' ? 'lang="ar" dir="rtl"' : ''}><div class="tf-kerangka"><i></i><i></i><i></i></div></div>
            <div class="tf-k-kaki"><span class="sumber">${esc(T.sumber)}</span><button type="button" class="qk-salin" data-tf-salin="${T.id}" aria-label="Salin tafsir ${esc(T.nama)}">${ik('salin')}<span>Salin</span></button></div></div></div></div>`).join('')
        : `<div class="tf-kosong">Semua tafsir disembunyikan. Ketuk nama tafsir di atas untuk menampilkannya.</div>`;
      daftar.forEach((T) => isiKartu(T));
    }
    async function isiKartu(T) {
      const kNow = P.k, { s, a } = pecah(kNow);
      const kartu = () => (P.k === kNow ? t.querySelector(`[data-tf-k="${T.id}"]`) : null);
      const kr = kartu() && kartu().querySelector('.tf-kerangka');
      if (kr && !kr.previousElementSibling) kr.insertAdjacentHTML('beforebegin', '<div class="tf-memuat" role="status"><i class="qk-putaran"></i><span>Memuat tafsir…</span></div>');
      const lambat = setTimeout(() => { const el = kartu(), x = el && el.querySelector('.tf-memuat span'); if (x) x.textContent = PESAN_LAMBAT; }, 6000);
      try {
        const g = tfDiAyat(await tfSurah(T.id, s), a), el = kartu(); if (!el) return;
        const teksEl = el.querySelector('.tf-teks');
        if (!g) { teksEl.innerHTML = `<p class="tf-redup">Tafsir untuk ayat ini tidak tersedia pada ${esc(T.nama)}.</p>`; P.salin[T.id] = null; return; }
        const r = el.querySelector('.rentang');
        if (g[0] !== g[1]) { r.hidden = false; r.textContent = `Ayat ${g[0]}–${g[1]}`; }
        teksEl.innerHTML = (g[0] !== g[1] ? `<p class="tf-catatan">Tafsir ini menjelaskan ayat ${g[0]}–${g[1]} sekaligus.</p>` : '') + tfParagraf(g[2]);
        P.salin[T.id] = { g, T };
      } catch (e) {
        const el = kartu(); if (!el) return;
        el.querySelector('.tf-teks').innerHTML = `<p class="tf-redup">${navigator.onLine === false ? 'Anda sedang offline. Unduh tafsir ini di Kelola agar bisa dibaca tanpa internet.' : 'Gagal memuat tafsir. Periksa koneksi lalu coba lagi.'}</p><button type="button" class="tf-mini" data-tf-ulang="${T.id}">${ik('ulang')}Coba lagi</button>`;
      } finally { clearTimeout(lambat); }
    }
    async function gambarAyat() {
      const { s, a } = pecah(P.k), su = SURAH[s - 1];
      $('[data-tf-judul]').textContent = `${namaSurah(s)} · Ayat ${a}`;
      $('[data-tf-arti]').textContent = (su && su.arti ? su.arti + ' · ' : '') + 'Tafsir';
      const kS = tetangga(P.k, -1), kB = tetangga(P.k, 1);
      $('[data-tf-seb]').textContent = labelTetangga(kS); $('[data-tf="seb"]').disabled = !kS;
      $('[data-tf-ber]').textContent = labelTetangga(kB); $('[data-tf="ber"]').disabled = !kB;
      $('[data-tf-pos]').textContent = `${a} / ${su ? su.ayat : ''}`;
      const ay = $('[data-tf-ayat]'); ay.innerHTML = '<div class="tf-kerangka ar"><i></i><i></i></div>';
      const kNow = P.k;
      try {
        const d = await siapTerjemah(kNow); if (P.k !== kNow) return;
        const v = d.verse, tj = ((v.translations && v.translations[0] && v.translations[0].text) || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
        P.ayat = String(v.text_uthmani || '').trim();
        ay.innerHTML = `<div class="qk-ar">${esc(P.ayat)} ﴿${angkaAr(a)}﴾</div><div class="tf-tj">${esc(tj)}</div>${pkHtml()}`;
        if (P.pkBuka) isiPerKata(); pkKaki();
      } catch (e) { cacheTerjemah.delete(kNow); if (P.k === kNow) { ay.innerHTML = ''; P.ayat = ''; } }
    }
    function pkHtml() {
      return `<div class="tf-pk${P.pkBuka ? ' buka' : ''}" data-tf-pk><button type="button" class="tf-pk-kepala" data-tf="pk" aria-expanded="${!!P.pkBuka}">${ik('buku')}<span><b>Terjemahan per kata</b><small>Arti setiap kata dalam ayat ini</small></span><span class="chev">${ik('bawah')}</span></button>
        <div class="tf-pk-badan"><div class="dalam"><div data-pk-isi><div class="tf-kerangka" style="padding:4px 12px 12px"><i></i><i></i></div></div><div class="tf-pk-kaki" data-pk-kaki></div><div class="tf-pk-sumber">Terjemahan per kata: Quran.com (Bahasa Indonesia)</div></div></div></div>`;
    }
    async function isiPerKata() {
      const kNow = P.k, { s, a } = pecah(kNow), isi = () => (P.k === kNow ? t.querySelector('[data-pk-isi]') : null);
      try {
        const d = await pkSurah(s), w = (d && (d[a] || d[String(a)])) || [], el = isi(); if (!el) return;
        el.innerHTML = w.length ? `<div class="tf-pk-kata">${w.map(([ar, id]) => `<span class="w"><span class="ar" lang="ar">${esc(ar)}</span><span class="id">${esc(id)}</span></span>`).join('')}</div>` : '<p class="tf-pk-pesan">Terjemahan per kata untuk ayat ini tidak tersedia.</p>';
        pkKaki();
      } catch (e) {
        const el = isi(); if (el) el.innerHTML = `<p class="tf-pk-pesan">${navigator.onLine === false ? 'Anda sedang offline. Unduh terjemahan per kata di bawah ini saat online agar bisa dibuka tanpa internet.' : 'Gagal memuat terjemahan per kata. Periksa koneksi lalu coba lagi.'}</p>`;
      }
    }
    async function pkKaki(n) {
      const el = t.querySelector('[data-pk-kaki]'); if (!el) return;
      if (!window.caches) { el.innerHTML = '<span class="isi">Penyimpanan offline tidak didukung browser ini.</span>'; return; }
      if (PK.unduh) {
        const x = n == null ? (P.pkN || 0) : n;
        el.innerHTML = `<span class="isi">Mengunduh untuk offline… <b>${x}</b> dari 114 surah</span><span class="jalur" style="--p:${(x / 114 * 100).toFixed(1)}%"><i></i></span>`;
        return;
      }
      const ada = (await pkTersimpan()).size; P.pkN = ada;
      if (!t.querySelector('[data-pk-kaki]') || PK.unduh) return;
      el.innerHTML = ada >= 114 ? `<span class="isi ok">${ik('centang')}Semua surah tersimpan · bisa dibuka offline</span><button type="button" data-tf="pk-hapus">${ik('sampah')}Hapus</button>`
        : `<span class="isi">${ada ? `${ada} dari 114 surah tersimpan. ` : ''}Unduh agar bisa dibuka tanpa internet.</span><button type="button" class="utama" data-tf="pk-unduh">${ik('unduh')}Unduh semua (± ${PK_MB} MB)</button>`;
    }
    function pindah(arah) {
      const kB = tetangga(P.k, arah); if (!kB) return;
      P.k = kB; P.salin = {};
      const g = $('.tf-gulir'); g.classList.remove('geser-kiri', 'geser-kanan'); void g.offsetWidth; g.classList.add(arah > 0 ? 'geser-kiri' : 'geser-kanan');
      g.scrollTop = 0;
      gambarAyat(); gambarKartu();
      if (Q) { Q.dipilih = kB; tandaiSemua(); }
    }
    function tombol(e) {
      if (!t.isConnected) return document.removeEventListener('keydown', tombol, true);
      if (t.parentNode && t !== t.parentNode.querySelector('.qk-tirai:last-of-type')) return;   // Kelola sedang di atas
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tutup(); }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) { e.preventDefault(); e.stopImmediatePropagation(); pindah(e.key === 'ArrowRight' ? 1 : -1); }
    }
    document.addEventListener('keydown', tombol, true);
    t.addEventListener('click', async (e) => {
      if (e.target === t) return tutup();
      const b = e.target.closest('button'); if (!b) return;
      const aksi = b.dataset.tf;
      if (aksi === 'tutup') return tutup();
      if (aksi === 'seb') return pindah(-1);
      if (aksi === 'ber') return pindah(1);
      if (aksi === 'kelola') return bukaKelolaTafsir();
      if (aksi === 'pk') {
        P.pkBuka = !P.pkBuka; const box = t.querySelector('[data-tf-pk]'); if (!box) return;
        box.classList.toggle('buka', P.pkBuka); b.setAttribute('aria-expanded', P.pkBuka);
        if (P.pkBuka && box.querySelector('[data-pk-isi] .tf-kerangka')) isiPerKata();
        return;
      }
      if (aksi === 'pk-unduh') {
        if (navigator.onLine === false) return toast('Sambungkan ke internet untuk mengunduh');
        PK.prog = (n) => { P.pkN = n; if (t.isConnected) pkKaki(n); };
        const j = pkUnduhSemua(); pkKaki();
        try { await j; toast('Terjemahan per kata tersimpan · bisa dibuka offline'); } catch (er) { toast('Sebagian gagal diunduh. Ketuk Unduh lagi untuk melanjutkan.'); }
        PK.prog = null; if (t.isConnected) pkKaki();
        return;
      }
      if (aksi === 'pk-hapus') {
        try { await caches.delete(PK_CACHE); } catch (er) {}
        PK.mem.clear(); toast('Terjemahan per kata offline dihapus'); pkKaki();
        return;
      }
      if (aksi === 'aa') {
        const p = tfPref(); p.skala = ((p.skala || 0) + 1) % TF_SKALA.length; tfSimpanPref(p);
        $('.tf-panel').style.setProperty('--tf-skala', TF_SKALA[p.skala]);
        return toast('Ukuran huruf: ' + ['normal', 'besar', 'sangat besar'][p.skala], 1300, 'huruf');
      }
      if (b.dataset.tfChip) {
        const p = tfPref(), id = b.dataset.tfChip;
        if (p.sembunyi.includes(id)) { p.sembunyi = p.sembunyi.filter((x) => x !== id); if (!p.buka.includes(id)) p.buka.push(id); } else p.sembunyi.push(id);
        tfSimpanPref(p); gambarChips(); gambarKartu(); return;
      }
      if (b.dataset.tfUlang) { const T = tfCari(b.dataset.tfUlang); const el = t.querySelector(`[data-tf-k="${T.id}"] .tf-teks`); if (el) el.innerHTML = '<div class="tf-kerangka"><i></i><i></i></div>'; return isiKartu(T); }
      if (b.classList.contains('tf-k-kepala')) {
        const kt = b.closest('.tf-kartu'), id = kt.dataset.tfK, buka = !kt.classList.contains('buka');
        kt.classList.toggle('buka', buka); b.setAttribute('aria-expanded', buka);
        const p = tfPref(); p.buka = p.buka.filter((x) => x !== id); if (buka) p.buka.unshift(id); tfSimpanPref(p);
        return;
      }
      if (b.dataset.tfSalin) {
        const x = P.salin[b.dataset.tfSalin]; if (!x) return;
        const { s } = pecah(P.k), [a0, a1, teks] = x.g;
        const isi = `${P.ayat ? P.ayat + ' ﴿' + angkaAr(pecah(P.k).a) + '﴾\n\n' : ''}Tafsir ${x.T.nama}${x.T.bhs === 'ar' ? ' (' + x.T.ar + ')' : ''} · QS. ${namaSurah(s)} [${s}]: ${a0 === a1 ? a0 : a0 + '–' + a1}\n\n${teks}\n\nSumber: kekalquran.com (${x.T.sumber})`;
        const ok = await salinTeks(isi);
        if (!ok) return toast('Gagal menyalin. Coba lagi.', 2200);
        b.classList.add('ok'); b.innerHTML = `${ik('centang2')}<span>Tersalin</span>`;
        clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); b.innerHTML = `${ik('salin')}<span>Salin</span>`; }, 1800);
      }
    });
    // geser kiri/kanan (HP) untuk pindah ayat
    const gl = $('.tf-gulir'); let x0 = null, y0 = 0;
    gl.addEventListener('touchstart', (e) => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; }, { passive: true });
    gl.addEventListener('touchend', (e) => { if (x0 == null) return; const p = e.changedTouches[0], dx = p.clientX - x0, dy = p.clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dy) < 45) pindah(dx < 0 ? 1 : -1); }, { passive: true });
    // daftar tafsir berubah (selesai unduh / dihapus di Kelola) → susun ulang
    let tanda = tfTampil().map((x) => x.id).join();
    tfDengar(t, () => { const baru = tfTampil().map((x) => x.id).join(); if (baru !== tanda) { tanda = baru; gambarChips(); gambarKartu(); } });
    gambarAyat(); gambarChips(); gambarKartu();
    // daftar tafsir yang tersimpan di perangkat dibaca di latar; panel tidak menunggunya
    tfMulai().then(() => { if (!t.isConnected) return; const baru = tfTampil().map((x) => x.id).join(); if (baru !== tanda) { tanda = baru; gambarChips(); gambarKartu(); } }).catch(() => {});
  }

  /* ---- pencarian di dalam tafsir yang sudah diunduh ---- */
  const TF_HARAKAT = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/;
  /** lipat teks (tanpa harakat / huruf kecil tanpa aksen) sambil menyimpan peta posisi ke teks asli */
  function tfLipat(t, bhs, peta) {
    let f = '';
    for (let i = 0; i < t.length; i++) {
      let c = t[i];
      if (bhs === 'ar') {
        if (TF_HARAKAT.test(c)) continue;
        c = c === 'أ' || c === 'إ' || c === 'آ' || c === 'ٱ' ? 'ا' : c === 'ى' ? 'ي' : c === 'ة' ? 'ه' : c === 'ؤ' ? 'و' : c === 'ئ' ? 'ي' : c;
      } else {
        if (/[’'‘`]/.test(c)) continue;
        c = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        if (c.length !== 1) c = c[0] || ' ';
      }
      f += c; if (peta) peta.push(i);
    }
    return f;
  }
  async function tfIndeks(id, kemajuan) {
    if (TF.idx.has(id)) return TF.idx.get(id);
    if (TF.idxJanji.has(id)) return TF.idxJanji.get(id);
    const T = tfCari(id);
    const j = (async () => {
      const daftar = [];
      for (let s = 1; s <= 114; s++) {
        const g = await tfSurah(id, s);
        for (const [a0, a1, teks] of g) daftar.push({ s, a0, a1, teks, f: tfLipat(teks, T.bhs) });
        if (kemajuan) kemajuan(s / 114);
      }
      TF.idx.set(id, daftar); return daftar;
    })();
    TF.idxJanji.set(id, j); j.catch(() => TF.idxJanji.delete(id));
    return j;
  }
  function tfTokenCari(q, bhs) { return (bhs === 'ar' ? cariNormAr(q) : cariNormId(q)).split(' ').filter((x) => x && (bhs === 'ar' ? x.length >= 2 : x.length >= 2)); }
  function tfJalankanCari(daftar, q, bhs) {
    const tok = tfTokenCari(q, bhs); if (!tok.length) return { tok, hasil: [] };
    const hasil = [];
    for (const e of daftar) { let ok = true; for (const x of tok) if (e.f.indexOf(x) < 0) { ok = false; break; } if (ok) hasil.push(e); }
    return { tok, hasil };
  }
  /** potongan teks di sekitar kecocokan pertama, semua kata dicari disorot */
  function tfPotongan(e, tok, bhs) {
    const peta = [], f = tfLipat(e.teks, bhs, peta);
    const pos = Math.min(...tok.map((x) => { const i = f.indexOf(x); return i < 0 ? 1e9 : i; }));
    const asli = e.teks, awalO = pos < 1e9 ? peta[pos] : 0;
    let a = Math.max(0, awalO - 80), z = Math.min(asli.length, awalO + 240);
    if (a > 0) { const sp = asli.lastIndexOf(' ', a + 12); if (sp > a - 20 && sp >= 0) a = sp + 1; }
    if (z < asli.length) { const sp = asli.indexOf(' ', z - 12); if (sp > 0 && sp < z + 20) z = sp; }
    const rentang = [];
    tok.forEach((x) => { let i = f.indexOf(x); while (i >= 0) { const o0 = peta[i], o1 = peta[i + x.length - 1] + 1; if (o1 > a && o0 < z) rentang.push([Math.max(a, o0), Math.min(z, o1)]); i = f.indexOf(x, i + x.length); } });
    rentang.sort((p, q2) => p[0] - q2[0]);
    let out = '', cur = a;
    for (const [r0, r1] of rentang) { if (r0 < cur) continue; out += esc(asli.slice(cur, r0)) + '<mark>' + esc(asli.slice(r0, r1)) + '</mark>'; cur = r1; }
    out += esc(asli.slice(cur, z));
    return (a > 0 ? '… ' : '') + out.replace(/\n+/g, ' ') + (z < asli.length ? ' …' : '');
  }

  /* ---------- murottal & pengulangan ---------- */
  const PILIH_ULANG = [[1, 'Tanpa pengulangan'], [2, '2 kali'], [3, '3 kali'], [5, '5 kali'], [7, '7 kali'], [10, '10 kali'], [20, '20 kali'], [0, 'Terus-menerus']];
  const PILIH_JEDA = [[0, 'Tanpa jeda'], [1, '1 detik'], [2, '2 detik'], [3, '3 detik'], [5, '5 detik'], [10, '10 detik'], [-1, 'Sepanjang bacaan ayat'], [-2, '2× panjang bacaan ayat']];
  function daftarAyat(awal, akhir) {
    const A = pecah(awal), B = pecah(akhir), hasil = [];
    for (let s = A.s; s <= B.s; s++) {
      const n = SURAH[s - 1].ayat;
      for (let a = s === A.s ? A.a : 1; a <= (s === B.s ? B.a : n); a++) hasil.push(kunci(s, a));
    }
    return hasil;
  }
  function opsiSurah(pilih) { return SURAH.map((s) => `<option value="${s.id}"${s.id === pilih ? ' selected' : ''}>${s.id}. ${esc(s.nama)}</option>`).join(''); }
  function opsiAyat(s, pilih) { return Array.from({ length: SURAH[s - 1].ayat }, (_, i) => `<option value="${i + 1}"${i + 1 === pilih ? ' selected' : ''}>${i + 1}</option>`).join(''); }
  function opsiDari(daftar, pilih) { return daftar.map(([v, t]) => `<option value="${v}"${v === pilih ? ' selected' : ''}>${t}</option>`).join(''); }

  function bukaPengulangan(awalAkhir) {
    const u = Object.assign({ tiapAyat: 1, jeda: 0, rentang: 1 }, Q.ulang || {});
    const r = awalAkhir || Q.rentang || { awal: Q.dipilih || kunci(Q.surahNow || 1, 1), akhir: Q.dipilih || kunci(Q.surahNow || 1, 1) };
    const A = pecah(r.awal), B = pecah(r.akhir);
    const t = document.createElement('div'); t.className = 'qk-tirai';
    t.innerHTML = `<div class="qk-kotak"><h4><span>${ik('ulang')}Pengaturan Pengulangan</span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4>
      <fieldset class="qk-set"><legend>Batas pengulangan</legend>
        <div class="brs"><b>Dari</b><select data-u="s1">${opsiSurah(A.s)}</select><select data-u="a1">${opsiAyat(A.s, A.a)}</select></div>
        <div class="brs"><b>Sampai</b><select data-u="s2">${opsiSurah(B.s)}</select><select data-u="a2">${opsiAyat(B.s, B.a)}</select></div>
      </fieldset>
      <fieldset class="qk-set"><legend>Ulangi setiap ayat</legend><select data-u="tiapAyat">${opsiDari(PILIH_ULANG, u.tiapAyat)}</select></fieldset>
      <fieldset class="qk-set"><legend>Jeda antar bacaan</legend><select data-u="jeda">${opsiDari(PILIH_JEDA, u.jeda)}</select>
        <div style="font-size:11px;color:#8a7458;margin-top:6px">“Sepanjang bacaan ayat” memberi waktu Anda menirukan bacaan setelah qari.</div></fieldset>
      <fieldset class="qk-set"><legend>Ulangi seluruh rentang</legend><select data-u="rentang">${opsiDari(PILIH_ULANG, u.rentang)}</select></fieldset>
      <fieldset class="qk-set"><legend>Kecepatan bacaan</legend><select data-u="laju">${LAJU.map((v) => `<option value="${v}"${v === (Q.laju || 1) ? ' selected' : ''}>${labelLaju(v)}${v === 1 ? ' (normal)' : ''}</option>`).join('')}</select></fieldset>
      <fieldset class="qk-set"><legend>Qari</legend><select data-u="qari">${QARI.map(([v, n]) => `<option value="${v}"${v === Q.qari ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></fieldset>
      <div class="qk-aksi"><button class="qk-tb" data-u="henti"${Q.putar ? '' : ' disabled'}>${ik('henti')}Berhenti</button><button class="qk-tb utama" data-u="mulai">${ik('putar')}Mulai</button></div></div>`;
    Q.el.appendChild(t);
    const v = (n) => t.querySelector(`[data-u="${n}"]`);
    t.querySelectorAll('select').forEach((x) => pilKan(x));
    t.addEventListener('change', (e) => {
      const n = e.target.dataset.u;
      if (n === 's1') { v('a1').innerHTML = opsiAyat(+v('s1').value, 1); segarPil(v('a1')); }
      if (n === 's2') { v('a2').innerHTML = opsiAyat(+v('s2').value, SURAH[+v('s2').value - 1].ayat); segarPil(v('a2')); }
    });
    t.addEventListener('click', (e) => {
      if (e.target === t || e.target.closest('.tutup')) return tutupHalus(t);
      const b = e.target.closest('[data-u]'); if (!b || b.tagName !== 'BUTTON') return;
      if (b.dataset.u === 'henti') { berhenti(); tutupHalus(t); return; }
      let a1 = kunci(+v('s1').value, +v('a1').value), a2 = kunci(+v('s2').value, +v('a2').value);
      if (urut(a2) < urut(a1)) [a1, a2] = [a2, a1];
      Q.ulang = { tiapAyat: +v('tiapAyat').value, jeda: +v('jeda').value, rentang: +v('rentang').value };
      Q.qari = v('qari').value; const sq = Q.el.querySelector('[data-qk="qari"]'); if (sq) { sq.value = Q.qari; segarPil(sq); }
      aturLaju(+v('laju').value || 1);
      tulisSimpan(); tutupHalus(t);
      putar(Object.assign({ awal: a1, akhir: a2 }, Q.ulang));
    });
  }

  function terapkanLaju(a) {
    const v = Q.laju || 1;
    try { a.defaultPlaybackRate = v; a.playbackRate = v; if ('preservesPitch' in a) a.preservesPitch = true; else if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true; } catch (e) {}
  }
  function aturLaju(v) {
    Q.laju = v; tulisSimpan();
    if (Q.audio) terapkanLaju(Q.audio);
    segarkanPemutar();
  }
  function bukaLaju(tombol) {
    const lama = Q.el.querySelector('.qk-menu.laju:not(.keluar)');
    tutupMenu(); if (lama) return;
    const m = document.createElement('div'); m.className = 'qk-menu laju';
    m.innerHTML = `<h5>Kecepatan bacaan</h5><div class="pilih">${LAJU.map((v) => `<button data-laju="${v}" class="${v === (Q.laju || 1) ? 'on' : ''}">${labelLaju(v)}</button>`).join('')}</div>`;
    Q.el.appendChild(m);
    const rA = Q.el.getBoundingClientRect(), rB = tombol.getBoundingClientRect();
    const kiri = Math.max(8, Math.min(rA.width - m.offsetWidth - 8, rB.left + rB.width / 2 - rA.left - m.offsetWidth / 2));
    m.style.left = kiri + 'px'; m.style.top = Math.max(8, rB.top - rA.top - m.offsetHeight - 8) + 'px';
    m.style.transformOrigin = 'bottom center';
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-laju]'); if (!b) return;
      e.stopPropagation(); aturLaju(+b.dataset.laju); tutupMenu();
      toast('Kecepatan bacaan ' + labelLaju(+b.dataset.laju), 1600);
    });
  }
  function tutupTungguSuara() { if (Q && Q.tungguSuara) { Q.tungguSuara.tutup(); Q.tungguSuara = null; } }
  function audioEl() {
    if (!Q.audio) { Q.audio = new Audio(); Q.audio.crossOrigin = 'anonymous'; Q.audio.preload = 'auto';
      Q.audio.addEventListener('playing', tutupTungguSuara);
      Q.audio.addEventListener('waiting', () => { if (Q && Q.putar && !Q.dijeda && !Q.tungguSuara) Q.tungguSuara = pitaTunggu('Memuat suara ayat…', 500); });
    }
    return Q.audio;
  }
  /** Sumber audio satu ayat: bila qari punya data waktu per kata, pakai berkas yang sama dengan datanya. */
  async function sumberAudio(qari, k) {
    const { s, a } = pecah(k);
    const cadangan = { url: AUDIO(qari, s, a), seg: null };
    const id = RESITASI[qari]; if (!id) return cadangan;
    try {
      // data waktu per kata terlalu lama → suaranya tetap diputar tanpa sorotan kata
      const d = await Promise.race([ambilJsonCache(`${API}/recitations/${id}/by_ayah/${k}?fields=segments`), tunda(6000)]);
      if (!d) return cadangan;
      const f = d.audio_files && d.audio_files[0]; if (!f || !f.url) return cadangan;
      let url = f.url;
      if (url.indexOf('//') === 0) url = 'https:' + url; else if (!/^https?:/.test(url)) url = 'https://verses.quran.com/' + url.replace(/^\//, '');
      const seg = (f.segments || []).map((x) => (x.length >= 4 ? [+x[1], +x[2]] : [+x[0], +x[1]])).filter((x) => x[0] > 0 && isFinite(x[1])).sort((p, q) => p[1] - q[1]);
      return { url, seg: seg.length ? seg : null };
    } catch (e) { return cadangan; }
  }
  function hapusSorotKata() { if (Q && Q.el) Q.el.querySelectorAll('.qk-k.main-kata, .qk-pk-kata span.main').forEach((x) => x.classList.remove('main-kata', 'main')); }
  function mainkanSekali(url, token, seg, k) {
    return new Promise((ok, gagal) => {
      const a = audioEl();
      let raf = 0, posLama = null, tLama = null;
      const ikuti = () => {
        if (!Q || token !== Q.tokenPutar) return;
        const t = a.currentTime * 1000 + 40;
        let pos = null;
        for (let i = 0; i < seg.length; i++) { if (t >= seg[i][1]) pos = seg[i][0]; else break; }
        if (pos !== posLama || tLama !== Q.tokenTampil) {
          tLama = Q.tokenTampil;
          hapusSorotKata();
          if (pos) Q.el.querySelectorAll(`.qk-buka .qk-k[data-a="${k}"][data-w="${pos}"]`).forEach((x) => x.classList.add('main-kata'));
          pkKata(k, pos);
          zmIkut();
          posLama = pos;
        }
        raf = setTimeout(ikuti, 90);
      };
      const bersih = () => { a.onended = a.onerror = a.onplaying = a.onpause = a.onloadedmetadata = null; clearInterval(cek); clearTimeout(raf); hapusSorotKata(); };
      let macet = 0;
      const cek = setInterval(() => {
        if (!Q || token !== Q.tokenPutar) { bersih(); a.pause(); ok(0); return; }
        // suara tidak kunjung datang (± 25 dtk) → dilaporkan gagal, bukan menunggu tanpa akhir
        macet = Q.dijeda || a.readyState >= 3 ? 0 : macet + 200;
        if (macet >= 25000) { bersih(); a.pause(); gagal(new Error('Suara terlalu lama dimuat')); }
      }, 200);
      a.onended = () => { bersih(); ok(a.duration || 0); };
      a.onerror = () => { bersih(); gagal(new Error('Audio gagal dimuat')); };
      a.onloadedmetadata = () => terapkanLaju(a);
      if (seg) a.onplaying = () => { clearTimeout(raf); ikuti(); };
      a.onpause = () => clearTimeout(raf);
      Q.el.classList.toggle('kata-aktif', !!seg);
      a.src = url; terapkanLaju(a);
      const j = a.play(); if (j && j.catch) j.catch((e) => { bersih(); gagal(e); });
    });
  }
  async function putar(set) {
    siapkanAnalis();
    berhenti(true);
    const token = (Q.tokenPutar = (Q.tokenPutar || 0) + 1);
    const daftar = daftarAyat(set.awal, set.akhir);
    const ulangAyat = set.tiapAyat || 0, ulangRentang = set.rentang || 0, jeda = set.jeda || 0;
    Q.putar = { set, daftar };
    tutupTungguSuara(); Q.tungguSuara = pitaTunggu('Memuat suara ' + labelAyat(set.awal) + '…');
    segarkanPemutar();
    const qari = Q.qari;
    try {
      for (let r = 1; ulangRentang === 0 || r <= ulangRentang; r++) {
        for (let i = 0; i < daftar.length; i++) {
          const k = daftar[i];
          for (let n = 1; ulangAyat === 0 || n <= ulangAyat; n++) {
            if (token !== Q.tokenPutar) return;
            if (set.pembuka && n === 1 && r === 1) {
              const { s: ns, a: na } = pecah(k), ada = ns !== 1 && ns !== 9;
              if (i === 0) { await sisipan('taawudz', k, token); if (na === 1 && ada) await sisipan('basmalah', k, token); }
              else if (na === 1) await sisipan(ada ? 'basmalah' : 'taawudz', k, token);
              if (token !== Q.tokenPutar) return;
            }
            Q.diputar = k; await ikutiAyat(k); tandaiSemua();
            Q.putar.ext = `${''}${ulangAyat !== 1 ? ` · ulang ${n}${ulangAyat ? '/' + ulangAyat : ''}` : ''}${ulangRentang !== 1 ? ` · putaran ${r}${ulangRentang ? '/' + ulangRentang : ''}` : ''}`;
            segarkanPemutar();
            // ayat berikutnya disiapkan agar tidak tersendat
            const brk = daftar[i + 1]; if (brk) sumberAudio(qari, brk).then((x) => { const pre = new Audio(); pre.crossOrigin = 'anonymous'; pre.preload = 'auto'; pre.src = x.url; });
            const sb = await sumberAudio(qari, k);
            if (token !== Q.tokenPutar) return;
            await tungguTidakJeda(token);
            if (token !== Q.tokenPutar) return;
            const durasi = await mainkanSekali(sb.url, token, sb.seg, k);
            if (token !== Q.tokenPutar) return;
            const tunggu = jeda > 0 ? jeda * 1000 : jeda < 0 ? durasi * 1000 * -jeda / (Q.laju || 1) : 0;
            if (tunggu) { const ext = Q.putar.ext; Q.putar.ext += jeda < 0 ? ' · giliran Anda menirukan…' : ' · jeda'; segarkanPemutar(); await tundaJeda(tunggu, token); if (Q.putar) { Q.putar.ext = ext; } }
          }
        }
      }
      if (token === Q.tokenPutar) { berhenti(); toast('Selesai diputar', 0, 'centang'); }
    } catch (e) {
      if (token === Q.tokenPutar) { berhenti(); toast('Audio tidak bisa diputar. Periksa koneksi internet.', 0, 'awas'); }
    }
  }
  // ta'awudz / basmalah sebelum ayat k (halaman ikut berpindah, ayat belum disorot)
  async function sisipan(jenis, k, token) {
    const url = jenis === 'basmalah' ? AUDIO(Q.qari, 1, 1) : AUDHU[Q.qari] ? `https://everyayah.com/data/${AUDHU[Q.qari]}/audhubillah.mp3` : '';
    if (!url) return;
    Q.diputar = null; Q.sisipan = { jenis, k };
    await ikutiAyat(k); tandaiSemua(); segarkanPemutar();
    try {
      await tungguTidakJeda(token);
      if (token === Q.tokenPutar) await mainkanSekali(url, token, null, k);
    } catch (e) {}
    if (Q) Q.sisipan = null;
  }
  async function ikutiAyat(k) {
    if (Q.el.querySelector(`.qk-k[data-a="${k}"]`)) return;
    try { const d = await ambilJsonCache(`${API}/verses/by_key/${k}?fields=v2_page`); Q.surahTerkunci = false; await tampilkan(d.verse.v2_page || d.verse.page_number); } catch (e) {}
  }
  const cacheKunci = new Map();
  function ambilJsonCache(url) { if (!cacheKunci.has(url)) cacheKunci.set(url, ambilJson(url).catch((e) => { cacheKunci.delete(url); throw e; })); return cacheKunci.get(url); }
  function berhenti(diam) {
    Q.tokenPutar = (Q.tokenPutar || 0) + 1;
    if (Q.audio) { Q.audio.pause(); }
    Q.putar = null; Q.diputar = null; Q.dijeda = false; Q.sisipan = null; tutupTungguSuara();
    hapusSorotKata(); if (Q.el) Q.el.classList.remove('kata-aktif');
    if (!diam) { tandaiSemua(); segarkanPemutar(); }
  }
  /* ---------- 1.0.13: pilih ayat awal, jeda/lanjut, keterangan berjalan + equalizer ---------- */
  function mintaAyatAwal() {
    tutupMenu(); tutupAjak();
    Q.tungguMulai = true; Q.el.classList.add('pilih-mulai');
    const d = document.createElement('div'); d.className = 'qk-ajak'; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="ikon">${ik('ketuk')}</div><div class="teks"><b>Pilih ayat awal</b><span>Ketuk ayat yang ingin mulai diputar. Murottal berlanjut otomatis sampai surah An-Nas.</span></div><button type="button" data-qk="batal-mulai">Batal</button>`;
    Q.el.appendChild(d);
    segarkanPemutar();
  }
  function tutupAjak() { Q.el.querySelectorAll('.qk-ajak').forEach((x) => tutupHalus(x)); }
  function batalPilihMulai() { Q.tungguMulai = false; Q.el.classList.remove('pilih-mulai'); tutupAjak(); segarkanPemutar(); }
  function mulaiDari(k) {
    batalPilihMulai();
    return putar({ awal: k, akhir: '114:6', tiapAyat: 1, rentang: 1, jeda: 0, pembuka: true });
  }
  function jedaPutar() {
    if (!Q.putar) return;
    Q.dijeda = true; tutupTungguSuara();
    try { if (Q.audio) Q.audio.pause(); } catch (e) {}
    segarkanPemutar();
  }
  function lanjutkanPutar() {
    if (!Q.putar) return;
    if (Q.ac && Q.ac.state === 'suspended') Q.ac.resume().catch(() => {});
    Q.dijeda = false;
    const a = Q.audio;
    if (a && a.src && a.paused && !a.ended && a.currentTime > 0) { const j = a.play(); if (j && j.catch) j.catch(() => {}); }
    segarkanPemutar();
  }
  async function tungguTidakJeda(token) { while (Q && Q.dijeda && token === Q.tokenPutar) await tunda(150); }
  async function tundaJeda(ms, token) {
    let sisa = ms;
    while (sisa > 0 && Q && token === Q.tokenPutar) { await tunda(100); if (!Q.dijeda) sisa -= 100; }
  }
  const namaQari = (v) => ((QARI.find((x) => x[0] === v) || [])[1] || '');
  function infoPutar() {
    if (!Q.putar) return '';
    if (Q.sisipan) {
      const { s: ss } = pecah(Q.sisipan.k), S2 = SURAH[ss - 1] || {};
      let t2 = [namaQari(Q.qari), Q.sisipan.jenis === 'basmalah' ? 'Basmalah' : "Ta'awudz", `${namaSurah(ss)}${S2.arti ? ` (${S2.arti})` : ''}`].filter(Boolean).join('  •  ');
      return Q.dijeda ? 'Dijeda  •  ' + t2 : t2;
    }
    const k = Q.diputar;
    if (!k) return 'Memuat audio…';
    const { s, a } = pecah(k), S = SURAH[s - 1] || {};
    const l = letakAyat(k);
    const bagian = [namaQari(Q.qari), `${namaSurah(s)}${S.arti ? ` (${S.arti})` : ''} · ayat ${a}`];
    if (l) bagian.push(`Juz ${l.juz}`, `Halaman ${l.p}`, `Baris ${l.L}`);
    let t = bagian.filter(Boolean).join('  •  ');
    if (Q.putar.ext) t += Q.putar.ext.replace(/ · /g, '  •  ');
    if (Q.dijeda) t = 'Dijeda  •  ' + t;
    return t;
  }
  function htmlEq() {
    let h = '';
    // nuansa coklat–emas khas tema: coklat tua di tepi, keemasan di tengah
    for (let i = 0; i < 22; i++) { const d = 1 - Math.abs(i - 10.5) / 10.5; h += `<i style="--c:hsl(${(26 + d * 12).toFixed(0)} ${(42 + d * 18).toFixed(0)}% ${(30 + d * 28).toFixed(0)}%)"></i>`; }
    return `<span class="qk-eq" aria-hidden="true">${h}</span>`;
  }
  /* Equalizer nyata: membaca kekuatan suara qari per rentang nada.
     Dimatikan di iPhone/iPad (Safari menghentikan Web Audio saat layar dikunci) dan
     jatuh ke animasi hiasan bila browser tidak memberi data suara. */
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function siapkanAnalis() {
    if (Q.analis || Q.analisGagal || iOS) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { Q.analisGagal = true; return; }
    try {
      const ac = Q.ac || (Q.ac = new AC());
      const an = ac.createAnalyser();
      an.fftSize = 1024; an.smoothingTimeConstant = 0.72; an.minDecibels = -88; an.maxDecibels = -18;
      const src = ac.createMediaElementSource(audioEl());
      src.connect(an); an.connect(ac.destination);
      Q.analis = { an, data: new Uint8Array(an.frequencyBinCount), sunyiSejak: 0 };
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch (e) { Q.analisGagal = true; }
  }
  // 11 pita (dari nada rendah ke tinggi, rentang suara manusia), dicerminkan jadi 22 batang: nada rendah di tengah
  function pitaSuara() {
    const A = Q.analis, ac = Q.ac;
    if (!A.batas) {
      const hzPerBin = ac.sampleRate / A.an.fftSize, b = [];
      for (let i = 0; i <= 11; i++) b.push(Math.max(1, Math.round((110 * Math.pow(6500 / 110, i / 11)) / hzPerBin)));
      A.batas = b;
    }
    A.an.getByteFrequencyData(A.data);
    const out = [];
    for (let i = 0; i < 11; i++) {
      let m = 0; for (let j = A.batas[i]; j <= Math.max(A.batas[i], A.batas[i + 1] - 1); j++) m = Math.max(m, A.data[j] || 0);
      out.push(m / 255);
    }
    return out;
  }
  // urutan pita dari tengah ke tepi: nada suara utama (± 200–1200 Hz) di tengah, nada tinggi & sangat rendah di tepi
  const URUT_PITA = [3, 4, 2, 5, 1, 6, 7, 8, 9, 10, 0];
  function gerakEq() {
    clearInterval(Q.eqDetak); cancelAnimationFrame(Q.eqRaf);
    const jalan = Q.putar && !Q.dijeda && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const eq = Q.el.querySelector('.qk-eq');
    const bar = Q.el.querySelectorAll('.qk-eq i');
    if (!jalan) { bar.forEach((x) => { x.style.transform = 'scaleY(.18)'; }); return; }
    if (Q.analis && !Q.analisGagal) {
      if (eq) eq.classList.add('nyata');
      const halus = new Array(11).fill(0.18);
      let tEq = 0;
      const langkah = (t) => {
        if (!Q || !Q.putar || Q.dijeda) return;
        // ±15 kali/detik: tetap hidup, jauh lebih hemat daya daripada 60 kali/detik
        if (t && t - tEq < 66) { Q.eqRaf = requestAnimationFrame(langkah); return; }
        tEq = t || 0;
        const p = pitaSuara();
        const total = p.reduce((x, y) => x + y, 0);
        const a = Q.audio;
        // browser tidak memberi data padahal audio berjalan → pakai hiasan
        if (total === 0 && a && !a.paused && a.currentTime > 0.6) {
          if (!Q.analis.sunyiSejak) Q.analis.sunyiSejak = performance.now();
          else if (performance.now() - Q.analis.sunyiSejak > 1800) { Q.analisGagal = true; if (eq) eq.classList.remove('nyata'); return gerakEq(); }
        } else if (total > 0) Q.analis.sunyiSejak = 0;
        for (let i = 0; i < 11; i++) {
          const v = 0.14 + 0.86 * Math.pow(p[i], 1.35) * (1 - i * 0.025);
          halus[i] = v > halus[i] ? halus[i] + (v - halus[i]) * 0.65 : halus[i] + (v - halus[i]) * 0.22;   // naik cepat, turun lembut
        }
        bar.forEach((x, k) => { const i = URUT_PITA[k < 11 ? 10 - k : k - 11]; x.style.transform = `scaleY(${Math.min(1, halus[i]).toFixed(3)})`; });
        Q.eqRaf = requestAnimationFrame(langkah);
      };
      Q.eqRaf = requestAnimationFrame(langkah);
      return;
    }
    if (eq) eq.classList.remove('nyata');
    const fase = Array.from(bar, () => Math.random() * 6.28);
    let t = 0;
    const langkah = () => {
      t += 0.32;
      const puncak = 0.55 + 0.45 * Math.sin(t * 0.37);
      bar.forEach((x, i) => {
        const pusat = 1 - Math.abs(i - 10.5) / 13;
        const v = 0.18 + puncak * pusat * (0.45 + 0.55 * Math.abs(Math.sin(t + fase[i]))) * (0.7 + Math.random() * 0.3);
        x.style.transform = `scaleY(${Math.min(1, v).toFixed(3)})`;
      });
    };
    langkah(); Q.eqDetak = setInterval(langkah, 150);
  }
  function segarkanPemutar() {
    const p = Q.el.querySelector('.qk-pemutar'); if (!p) return;
    const main = !!Q.putar, jeda = main && Q.dijeda;
    const tp = p.querySelector('[data-qk="putar"]');
    tp.innerHTML = ik(main && !jeda ? 'jeda' : 'putar');
    tp.title = main ? (jeda ? 'Lanjutkan' : 'Jeda') : Q.tungguMulai ? 'Batal memilih ayat' : 'Putar';
    tp.setAttribute('aria-label', tp.title);
    tp.classList.toggle('menunggu', !!Q.tungguMulai);
    const hb = p.querySelector('[data-qk="henti"]'); if (hb) hb.hidden = !main;
    const lj = p.querySelector('[data-qk="laju"]'); if (lj) { lj.textContent = labelLaju(Q.laju || 1); lj.classList.toggle('ubah', (Q.laju || 1) !== 1); }
    const ket = p.querySelector('.ket');
    Q.el.classList.toggle('memutar', main && !jeda);
    if (!main) { if (ket.innerHTML) ket.innerHTML = ''; ket.classList.remove('ada'); ket._t = ''; clearInterval(Q.eqDetak); return; }
    const teks = infoPutar();
    ket.classList.add('ada');
    if (!ket.querySelector('.qk-eq')) ket.innerHTML = htmlEq() + '<span class="qk-jalan"><span class="trek"></span></span>';
    if (ket._t !== teks) {
      ket._t = teks;
      const jl = ket.querySelector('.qk-jalan'), tr = jl.querySelector('.trek');
      tr.classList.remove('gerak'); tr.style.removeProperty('--dur');
      tr.innerHTML = `<span>${esc(teks)}</span>`;
      const ukur = (n) => {
        if (ket._t !== teks || !tr.firstElementChild) return;
        if (!jl.clientWidth) { if (n < 10) setTimeout(() => ukur(n + 1), 150); return; }
        const w = tr.firstElementChild.offsetWidth;
        if (w > jl.clientWidth + 2) {
          tr.innerHTML = `<span>${esc(teks)}</span><span aria-hidden="true">${esc(teks)}</span>`;
          tr.style.setProperty('--dur', Math.max(8, (w + 48) / 38).toFixed(1) + 's');
          tr.classList.add('gerak');
        }
      };
      requestAnimationFrame(() => ukur(0));
      jl.title = teks;
    }
    gerakEq();
  }


  /* ---------- nama surah berkhat kaligrafi (font quran.com) ---------- */
  let SN_SIAP = false, snJanji = null;
  // Font berisi glyph nama ("002") dan glyph "سورة" ("surah"). Ditulis berurutan LTR
  // nama dulu lalu "surah" agar tampil benar: سورة di kanan, nama surah di kiri.
  const kodeNama = (n) => String(n).padStart(3, '0');
  const kodeSurah = (n) => kodeNama(n) + 'surah';
  function muatFontSurah() {
    if (snJanji || !window.FontFace || !document.fonts) return snJanji;
    const f = new FontFace('qk-surah', 'url(https://static.qurancdn.com/fonts/quran/surah-names/v1/sura_names.woff2)', { display: 'block' });
    snJanji = f.load().then((ff) => { document.fonts.add(ff); SN_SIAP = true; if (Q && Q.el) Q.el.classList.add('qk-sn'); }).catch(() => {});
    return snJanji;
  }

  /* ---------- kolom pilihan 3D + roda pilihan ----------
     <select> asli tetap dipakai sebagai penyimpan nilai (event 'change' tetap berjalan);
     tampilannya diganti tombol berjudul di dalam kolom yang membuka roda bergaya 3D. */
  const TINGGI_IT = 40;
  function pilKan(sel, label) {
    if (sel._pil) return;
    sel.classList.add('qk-asli');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'qk-pil' + (label ? '' : ' polos');
    b.dataset.jenis = /^(surah|s1|s2)$/.test(sel.dataset.qk || sel.dataset.u || '') ? 'surah' : 'biasa';
    b.title = sel.title || label || '';
    b.setAttribute('aria-haspopup', 'listbox');
    b.innerHTML = `${label ? `<small>${esc(label)}</small>` : ''}<b></b>${ik('atasbawah')}`;
    sel._pil = b;
    sel.parentNode.insertBefore(b, sel);
    b.addEventListener('click', () => bukaRoda(sel, b));
    segarPil(sel);
  }
  function segarPil(sel) {
    const b = sel && sel._pil; if (!b) return;
    const o = sel.options[sel.selectedIndex];
    b.querySelector('b').textContent = o ? o.textContent : '–';
  }
  function segarSemuaPil(akar) { (akar || Q.el).querySelectorAll('select.qk-asli').forEach(segarPil); }

  function tutupRoda(r, simpan) {
    if (!r || r.classList.contains('keluar')) return;
    if (simpan && r._pilihTengah) r._pilihTengah();
    if (r.classList.contains('keluar')) return;
    r.classList.add('keluar');
    if (r._tombol) r._tombol.classList.remove('buka');
    document.removeEventListener('pointerdown', r._luar, true);
    setTimeout(() => r.remove(), 180);
  }
  function bukaRoda(sel, tombol) {
    const lama = Q.el.querySelector('.qk-roda:not(.keluar)');
    if (lama) { const sama = lama._sel === sel; tutupRoda(lama, true); if (sama) return; }
    tutupMenu();
    const surah = tombol.dataset.jenis === 'surah';
    const sajdah = sel.dataset.qk === 'sajdah';
    const hizb = sel.dataset.qk === 'hizb' || sajdah;
    const opsi = Array.from(sel.options).map((o) => ({ v: o.value, t: o.textContent }));
    const angka = !surah && opsi.every((o) => /^\d+$/.test(o.v));
    const cari = opsi.length > 30;
    const r = document.createElement('div');
    r.className = 'qk-roda' + (surah ? ' surah' : '') + (hizb ? ' hizb' : '') + (sajdah ? ' sajdah' : '') + (sel.dataset.ar ? ' ar' : '');
    r.tabIndex = -1;
    r._sel = sel; r._tombol = tombol;
    const isiIt = (o, i) => {
      if (sajdah && SAJDAH[+o.v - 1]) {
        const [k, hal, kt] = SAJDAH[+o.v - 1], { s: ss, a: sa } = pecah(k);
        // 2 kata bila sudah panjang, selain itu 3 kata — diakhiri titik-titik
        const kk = kt.split(' '), dua = kk.slice(0, 2).join(' ');
        const awal = hurufArab(dua) >= KATA_PANJANG ? dua : kt;
        return `<div class="it" role="option" data-i="${i}" aria-label="Sajdah ${o.v}, ${esc(namaSurah(ss))} ayat ${sa}, halaman ${hal}"><span class="no">${angkaAr(+o.v)}</span><span class="ket"><b lang="ar">${esc(awal)} …</b><small>${esc(namaSurah(ss))} · ${sa} · hal. ${hal}</small></span></div>`;
      }
      if (hizb && HIZB[+o.v - 1]) {
        const [k] = HIZB[+o.v - 1], { s: hs, a: ha } = pecah(k);
        return `<div class="it" role="option" data-i="${i}" aria-label="Hizb ${o.v}, ${esc(namaSurah(hs))} ayat ${ha}"><span class="no">${esc(o.t)}</span><span class="ket"><b lang="ar">${esc(HIZB_KATA[+o.v - 1] || '')} …</b><small>${esc(namaSurah(hs))} · ${ha}</small></span></div>`;
      }
      if (!surah) return `<div class="it" role="option" data-i="${i}">${esc(o.t)}</div>`;
      const ar = SURAH[+o.v - 1] ? SURAH[+o.v - 1].ar : '';
      return `<div class="it" role="option" data-i="${i}"><span class="lt">${esc(o.t)}</span><span class="kal${SN_SIAP ? ' sn' : ''}" lang="ar">${SN_SIAP ? kodeNama(+o.v) : esc(ar)}</span></div>`;
    };
    r.innerHTML = `${cari ? `<label class="cari">${ik('cari')}<input type="${angka ? 'number' : 'search'}" inputmode="${angka ? 'numeric' : 'search'}" placeholder="${surah ? 'Cari nama / nomor surah' : sel.dataset.qk === 'hal' ? 'Ketik nomor halaman' : 'Ketik nomor'}" aria-label="Cari"></label>` : ''}
      <div class="jendela"><div class="pita"></div><div class="gulung" role="listbox">${opsi.map(isiIt).join('')}</div></div>`;
    Q.el.appendChild(r);
    tombol.classList.add('buka');

    // posisi: di bawah kolom (atau di atasnya bila tidak muat)
    const kot = Q.el.getBoundingClientRect(), bt = tombol.getBoundingClientRect();
    const lebar = Math.min(kot.width - 16, Math.max(bt.width + 24, surah ? 300 : hizb ? 290 : angka ? 150 : 230));
    r.style.width = lebar + 'px';
    const x = Math.min(Math.max(8, bt.left - kot.left + bt.width / 2 - lebar / 2), kot.width - lebar - 8);
    let y = bt.bottom - kot.top + 8;
    if (y + r.offsetHeight > kot.height - 8 && bt.top - kot.top - r.offsetHeight - 8 > 8) { y = bt.top - kot.top - r.offsetHeight - 8; r.classList.add('atas'); }
    r.style.left = x + 'px'; r.style.top = Math.max(8, Math.min(y, kot.height - r.offsetHeight - 8)) + 'px';

    const g = r.querySelector('.gulung');
    const semua = Array.from(g.children);
    let tampak = semua, digaya = [], raf = 0;
    const lukis = () => {
      raf = 0;
      const ci = g.scrollTop / TINGGI_IT;
      digaya.forEach((x) => { x.style.transform = ''; x.style.opacity = ''; x.classList.remove('tengah'); });
      digaya = [];
      const a = Math.max(0, Math.floor(ci) - 4), z = Math.min(tampak.length - 1, Math.ceil(ci) + 4);
      for (let i = a; i <= z; i++) {
        const it = tampak[i], d = i - ci, ad = Math.abs(d);
        it.style.transform = `perspective(380px) rotateX(${(-d * 21).toFixed(1)}deg) scale(${(1 - Math.min(ad, 3) * .045).toFixed(3)})`;
        it.style.opacity = Math.max(.12, 1 - ad * .3).toFixed(2);
        if (ad < .5) it.classList.add('tengah');
        digaya.push(it);
      }
    };
    const keIndeks = (i, halus) => { g.scrollTo({ top: i * TINGGI_IT, behavior: halus ? 'smooth' : 'auto' }); if (!halus) lukis(); };
    const pilih = (it) => {
      r._pilihTengah = null;
      const o = it && opsi[+it.dataset.i];
      if (o && sel.value !== o.v) { sel.value = o.v; segarPil(sel); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      tutupRoda(r, false);
    };
    r._pilihTengah = () => pilih(tampak[Math.round(g.scrollTop / TINGGI_IT)]);
    g.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(lukis); }, { passive: true });
    g.addEventListener('click', (e) => {
      const it = e.target.closest('.it'); if (!it) return;
      const i = tampak.indexOf(it), jauh = Math.abs(g.scrollTop - i * TINGGI_IT) > 4;
      if (jauh) keIndeks(i, true);
      setTimeout(() => pilih(it), jauh ? 300 : 90);
    });
    r.addEventListener('keydown', (e) => {
      e.stopPropagation();
      const ci = Math.round(g.scrollTop / TINGGI_IT);
      if (e.key === 'Escape') { r._pilihTengah = null; tutupRoda(r, false); tombol.focus(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (r._pilihTengah) r._pilihTengah(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); keIndeks(Math.min(tampak.length - 1, ci + 1), true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); keIndeks(Math.max(0, ci - 1), true); }
    });
    const inp = r.querySelector('.cari input');
    if (inp) inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      if (angka) { const i = opsi.findIndex((o) => o.v === String(+q)); if (i >= 0) keIndeks(i, true); return; }
      semua.forEach((it) => {
        const o = opsi[+it.dataset.i];
        const teks = o.t.toLowerCase().replace(/[^a-z0-9]/g, '');
        it.hidden = !!q && !(o.v === q || teks.replace(/^\d+/, '').includes(q));
      });
      tampak = semua.filter((it) => !it.hidden);
      let k = r.querySelector('.kosong');
      if (!tampak.length && !k) { k = document.createElement('div'); k.className = 'kosong'; k.textContent = 'Tidak ditemukan'; r.querySelector('.jendela').appendChild(k); }
      else if (tampak.length && k) k.remove();
      digaya.forEach((x) => { x.style.transform = ''; x.style.opacity = ''; x.classList.remove('tengah'); }); digaya = [];
      keIndeks(0, false);
    });
    r._luar = (e) => { if (!r.contains(e.target) && !tombol.contains(e.target)) tutupRoda(r, true); };
    document.addEventListener('pointerdown', r._luar, true);
    keIndeks(Math.max(0, sel.selectedIndex), false);
    if (inp && matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true }); else r.focus({ preventScroll: true });
  }

  /* Roda gulir generik (dipakai pemilih surah + ayat) */
  function pasangGulung(g, ambilTampak, saatTengah) {
    let digaya = [], raf = 0, tunggu = 0;
    const bersihGaya = () => { digaya.forEach((x) => { x.style.transform = ''; x.style.opacity = ''; x.classList.remove('tengah'); }); digaya = []; };
    const lukis = () => {
      raf = 0; bersihGaya();
      const tampak = ambilTampak(), ci = g.scrollTop / TINGGI_IT;
      const a = Math.max(0, Math.floor(ci) - 4), z = Math.min(tampak.length - 1, Math.ceil(ci) + 4);
      for (let i = a; i <= z; i++) {
        const it = tampak[i], d = i - ci, ad = Math.abs(d);
        it.style.transform = `perspective(380px) rotateX(${(-d * 21).toFixed(1)}deg) scale(${(1 - Math.min(ad, 3) * .045).toFixed(3)})`;
        it.style.opacity = Math.max(.12, 1 - ad * .3).toFixed(2);
        if (ad < .5) it.classList.add('tengah');
        digaya.push(it);
      }
    };
    const tengah = () => Math.max(0, Math.min(ambilTampak().length - 1, Math.round(g.scrollTop / TINGGI_IT)));
    const keIndeks = (i, halus) => { g.scrollTo({ top: i * TINGGI_IT, behavior: halus ? 'smooth' : 'auto' }); if (!halus) lukis(); };
    g.addEventListener('scroll', () => {
      if (!raf) raf = requestAnimationFrame(lukis);
      clearTimeout(tunggu); tunggu = setTimeout(() => saatTengah && saatTengah(tengah()), 120);
    }, { passive: true });
    g.addEventListener('click', (e) => { const it = e.target.closest('.it'); if (!it) return; const i = ambilTampak().indexOf(it); if (i >= 0) keIndeks(i, true); });
    return { lukis, tengah, keIndeks, bersihGaya };
  }
  // kartu surah di halaman: pilih surah & ayat sekaligus (dua roda berdampingan)
  function bukaSurahAyat(kartu, hp, sAwal) {
    const lama = Q.el.querySelector('.qk-roda:not(.keluar)');
    if (lama) { const sama = lama._tombol === kartu; tutupRoda(lama, true); if (sama) return; }
    tutupMenu();
    const dh = siapHal.get(hp);
    let s = sAwal || (dh ? dh.surahPertama : (Q.surahNow || 1));
    let a = sAwal ? 1 : dh ? (ayatSurahDiHal(dh)[0] || 1) : 1;
    const s0 = s, a0 = a;
    const r = document.createElement('div'); r.className = 'qk-roda sa'; r.tabIndex = -1; r._tombol = kartu;
    const namaKal = (n) => SN_SIAP ? `<span class="kal sn" lang="ar">${kodeNama(n)}</span>` : `<span class="kal" lang="ar">${esc(SURAH[n - 1] ? SURAH[n - 1].ar : '')}</span>`;
    r.innerHTML = `<div class="pratinjau" aria-live="polite"></div>
      <label class="cari">${ik('cari')}<input type="search" inputmode="search" placeholder="Cari nama / nomor surah" aria-label="Cari surah"></label>
      <div class="kolom2">
        <div class="jendela"><div class="pita"></div><div class="gulung s" role="listbox" aria-label="Surah">${SURAH.map((x) => `<div class="it" role="option" data-s="${x.id}"><span class="lt">${x.id}. ${esc(x.nama)}</span>${namaKal(x.id)}</div>`).join('')}</div></div>
        <div class="jendela"><div class="pita"></div><div class="gulung a" role="listbox" aria-label="Ayat"></div></div>
      </div>
      <button type="button" class="qk-tb utama pakai">${ik('buku')}Buka ayat ini</button>`;
    Q.el.appendChild(r); kartu.classList.add('buka');
    const kot = Q.el.getBoundingClientRect(), bt = kartu.getBoundingClientRect();
    const lebar = Math.min(kot.width - 16, 340);
    r.style.width = lebar + 'px';
    const x = Math.min(Math.max(8, bt.left - kot.left + bt.width / 2 - lebar / 2), kot.width - lebar - 8);
    r.style.left = x + 'px'; r.style.top = Math.max(8, Math.min(bt.bottom - kot.top + 8, kot.height - r.offsetHeight - 8)) + 'px';

    const gS = r.querySelector('.gulung.s'), gA = r.querySelector('.gulung.a');
    const semuaS = Array.from(gS.children); let tampakS = semuaS, tampakA = [];
    const pv = r.querySelector('.pratinjau');
    const segarPv = () => {
      const nm = SN_SIAP ? `<span class="kal sn besar" lang="ar">${kodeSurah(s)}</span>` : `<span class="kal besar" lang="ar">سورة ${esc(SURAH[s - 1] ? SURAH[s - 1].ar : '')}</span>`;
      pv.innerHTML = `${nm}<span class="no">${angkaAr(a)}</span>`;
    };
    const isiAyat = (pilih) => {
      const n = SURAH[s - 1] ? SURAH[s - 1].ayat : 1;
      gA.innerHTML = Array.from({ length: n }, (_, i) => `<div class="it" role="option" data-a="${i + 1}">${angkaAr(i + 1)}</div>`).join('');
      tampakA = Array.from(gA.children);
      RA.bersihGaya(); a = Math.min(Math.max(1, pilih), n); RA.keIndeks(a - 1, false); segarPv();
    };
    const RS = pasangGulung(gS, () => tampakS, (i) => { const it = tampakS[i]; if (!it) return; const ns = +it.dataset.s; if (ns !== s) { s = ns; isiAyat(1); } });
    const RA = pasangGulung(gA, () => tampakA, (i) => { const it = tampakA[i]; if (!it) return; a = +it.dataset.a; segarPv(); });
    const pakai = () => {
      r._pilihTengah = null; tutupRoda(r, false);
      if (s !== s0 || a !== a0) keAyat(kunci(s, a));
    };
    r._pilihTengah = pakai;
    r.querySelector('.pakai').addEventListener('click', pakai);
    const inp = r.querySelector('.cari input');
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      semuaS.forEach((it) => { const n = +it.dataset.s, t = ((SURAH[n - 1].nama || '') + '|' + (SURAH[n - 1].latin || '')).toLowerCase().replace(/[^a-z0-9|]/g, ''); it.hidden = !!q && !(String(n) === q || t.includes(q)); });
      tampakS = semuaS.filter((it) => !it.hidden);
      RS.bersihGaya(); RS.keIndeks(0, false);
      if (tampakS[0] && +tampakS[0].dataset.s !== s) { s = +tampakS[0].dataset.s; isiAyat(1); }
    });
    r.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { r._pilihTengah = null; tutupRoda(r, false); }
      else if (e.key === 'Enter') { e.preventDefault(); pakai(); }
    });
    r._luar = (e) => { if (!r.contains(e.target) && !kartu.contains(e.target)) tutupRoda(r, true); };
    document.addEventListener('pointerdown', r._luar, true);
    RS.keIndeks(s - 1, false); isiAyat(a);
    if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true }); else r.focus({ preventScroll: true });
  }

  /* ---------- kerangka & interaksi ---------- */
  function bangun() {
    const el = Q.el;
    el.className = 'qk';
    el.innerHTML = `
      <div class="qk-atas">
        <select data-qk="surah" data-label="Surah">${opsiSurah(1)}</select>
        <select data-qk="ayat" data-s="" data-label="Ayat"></select>
        <select data-qk="hal" data-label="Hal." data-ar="1">${Array.from({ length: TOTAL_HAL }, (_, i) => `<option value="${i + 1}">${angkaAr(i + 1)}</option>`).join('')}</select>
        <span class="qk-sembunyi-hp" style="display:inline-flex"><select data-qk="juz" data-label="Juz" data-ar="1">${AWAL_JUZ.map((_, i) => `<option value="${i + 1}">الجُزْءُ ${angkaAr(i + 1)}</option>`).join('')}</select></span>
        <span class="qk-sembunyi-hp" style="display:inline-flex"><select data-qk="hizb" data-label="Hizb" data-ar="1">${HIZB.map((_, i) => `<option value="${i + 1}">الحِزْبُ ${angkaAr(i + 1)}</option>`).join('')}</select></span>
      </div>
      <div class="qk-panggung">
        <button class="qk-nav kiri" data-qk="berikut" title="Halaman berikutnya" aria-label="Halaman berikutnya">${ik('kiri')}</button>
        <div class="qk-buka"></div>
        <div class="qk-zbar" hidden role="toolbar" aria-label="Perbesar huruf"><button type="button" data-qk="zm-kurang" aria-label="Perkecil">${ik('perkecil')}</button><output>200%</output><button type="button" data-qk="zm-tambah" aria-label="Perbesar">${ik('tambah')}</button><i class="pisah"></i><button type="button" class="ikut" data-qk="zm-ikut" aria-pressed="true" title="Saat murottal diputar atau penguji hafalan mendengarkan, tampilan bergeser mengikuti kata yang dibaca">${ik('suara')}<span>Ikuti<span class="qk-zb-pjg"> bacaan</span></span></button><i class="pisah"></i><button type="button" class="tls" data-qk="tulis" title="Latihan menulis ayat (tidak disimpan di server)">${ik('pena')}<span>Tulis</span></button><button type="button" class="x" data-qk="perbesar" aria-label="Matikan perbesar">${ik('tutup')}</button></div>
        <button class="qk-nav kanan" data-qk="sebelum" title="Halaman sebelumnya" aria-label="Halaman sebelumnya">${ik('kanan')}</button>
      </div>
      <div class="qk-pemutar">
        <button class="qk-bulat" data-qk="putar" title="Putar" aria-label="Putar">${ik('putar')}</button>
        <button class="qk-bulat qk-henti" data-qk="henti" title="Berhenti" aria-label="Berhenti" hidden>${ik('henti')}</button>
        <button class="qk-tb" data-qk="warna" title="Warna ayat & blok warna untuk menghafal" aria-label="Warna">${ik('palet')}<span class="qk-sembunyi-hp">Warna</span></button>
        <button class="qk-tb" data-qk="pengulangan" title="Pengaturan pengulangan murottal" aria-label="Pengulangan">${ik('ulang')}<span class="qk-sembunyi-hp">Pengulangan</span></button>
        <button class="qk-tb qk-zm-tb" data-qk="perbesar" title="Perbesar huruf mushaf" aria-label="Perbesar huruf" aria-pressed="false">${ik('perbesar')}<span class="qk-sembunyi-hp">Perbesar</span></button>
        <span class="ket"></span>
        <button class="qk-tb qk-lanjut" data-qk="lanjut" style="display:none"></button>
        <button class="qk-laju" data-qk="laju" title="Kecepatan bacaan" aria-label="Kecepatan bacaan"></button>
        <select data-qk="qari" data-label="Qari" title="Qari">${QARI.map(([v, n]) => `<option value="${v}"${v === Q.qari ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <button class="qk-penuh-tb" data-qk="penuh" title="Layar penuh" aria-label="Layar penuh">${ik('layar')}</button>
      </div>`;
    if (SN_SIAP) el.classList.add('qk-sn');
    muatFontSurah();
    const denyut = () => { if (!Q || Q.el !== el || document.hidden || !el.isConnected) return; el.classList.remove('denyut'); void el.offsetWidth; el.classList.add('denyut'); };
    setTimeout(denyut, 600);
    el.querySelectorAll('.qk-pemutar select').forEach((x) => pilKan(x, x.dataset.label));
    ujiSiapkan();

    // aktivitas di bilah tombol menunda sembunyi otomatis
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('.qk-pemutar, .qk-roda, .qk-menu.laju, .qk-tirai')) jadwalSembunyi(); }, true);
    el.addEventListener('click', (e) => {
      if (Q.baruSeret && Date.now() - Q.baruSeret < 400) return;
      if (e.target.closest('.qk-pk, .qk-pk-buka')) { e.stopPropagation(); tutupMenu(); pkKlik(e); return; }
      const adaMenu = !!Q.el.querySelector('.qk-menu:not(.keluar), .qk-roda:not(.keluar)');
      const kata = e.target.closest('.qk-k');
      if (kata && kata.closest('.qk-buka')) {
        e.stopPropagation();
        if (Q.uji && Q.uji.aktif) { ujiKetuk(kata); return; }
        if (Q.tungguMulai) { tutupMenu(); mulaiDari(kata.dataset.a); return; }
        if (Q.ujiAwal) { tutupMenu(); ujiPilihAkhir(kata.dataset.a); segarkanPemutar(); return; }
        // sedang memilih rentang: ketukan berikutnya langsung menjadi ayat akhir
        if (Q.pilihAwal && !Q.rentang) { tutupMenu(); tetapkanAkhir(kata.dataset.a); segarkanPemutar(); return; }
        bukaMenu(kata.dataset.a, e.clientX, e.clientY); segarkanPemutar(); return;
      }
      if (!e.target.closest('.qk-menu')) { tutupMenu(); if (Q.dipilih) { Q.dipilih = null; tandaiSemua(); segarkanPemutar(); } }
      const sjd = e.target.closest('.qk-buka .qk-sajdah');
      if (sjd) {
        let sl = Q.el.querySelector('select[data-qk="sajdah"]');
        if (!sl) { sl = document.createElement('select'); sl.dataset.qk = 'sajdah'; sl.dataset.ar = '1'; sl.hidden = true; sl.innerHTML = SAJDAH.map((_, i) => `<option value="${i + 1}">${i + 1}</option>`).join(''); Q.el.appendChild(sl); }
        sl.value = String(+sjd.dataset.sajdah || 1);
        return bukaRoda(sl, sjd);
      }
      const hzb = e.target.closest('.qk-buka .qk-hizb');
      if (hzb) {
        const sl = Q.el.querySelector('select[data-qk="hizb"]'); if (!sl) return;
        const hp = +(hzb.closest('.qk-hal') || {}).dataset?.hal || Q.hal;
        sl.value = String(+hzb.dataset.hizb || Math.max(1, HIZB.filter((x) => x[1] <= hp).length));
        return bukaRoda(sl, hzb);
      }
      const jd = e.target.closest('.qk-buka .qk-judul button');
      if (jd) {
        const sj = +jd.parentElement.dataset.s || 1, hp = +(jd.closest('.qk-hal') || {}).dataset?.hal || Q.hal;
        if (jd.classList.contains('nm')) return bukaSurahAyat(jd, hp, sj);
        const qk = jd.classList.contains('ay') ? 'ayat-judul' : 'surah-judul';
        let sl = Q.el.querySelector(`select[data-qk="${qk}"]`);
        if (!sl) { sl = document.createElement('select'); sl.dataset.qk = qk; sl.hidden = true; Q.el.appendChild(sl); }
        if (qk === 'ayat-judul') {
          sl.dataset.ar = '1'; sl.dataset.s = sj;
          sl.innerHTML = Array.from({ length: SURAH[sj - 1] ? SURAH[sj - 1].ayat : 1 }, (_, i) => `<option value="${i + 1}">${angkaAr(i + 1)}</option>`).join('');
          sl.value = '1';
        } else { sl.innerHTML = opsiSurah(sj); sl.value = String(sj); }
        bukaRoda(sl, jd);
        sl.selectedIndex = -1;   // pilihan yang sama pun tetap memindahkan fokus ke ayat itu
        return;
      }
      const kartu = e.target.closest('.qk-buka .qk-kartu');
      if (kartu) {
        const hp = +(kartu.closest('.qk-hal') || {}).dataset?.hal || Q.hal;
        if (kartu.classList.contains('sur')) return bukaSurahAyat(kartu, hp);
        const jenis = kartu.classList.contains('juz') ? 'juz' : 'hal';
        const sl = Q.el.querySelector(`select[data-qk="${jenis}"]`);
        const dh = siapHal.get(hp);
        sl.value = String(jenis === 'juz' ? (dh ? dh.juz : AWAL_JUZ.filter((x) => x <= hp).length) : hp);
        return bukaRoda(sl, kartu);
      }
      const b = e.target.closest('[data-qk]');
      if (!b) {
        // ketukan di area kosong mushaf (bukan ayat/tombol) memunculkan bilah tombol di layar penuh
        if (!adaMenu && !e.target.closest('.qk-pemutar, .qk-menu, .qk-roda, .qk-tirai, .qk-lembaran, .qk-rentang, .qk-toast, button, select, input, label')) ketukKosong();
        return;
      }
      if (b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
      const k = b.dataset.qk;
      if (k === 'berikut') return balik(1);
      if (k === 'sebelum') return balik(-1);
      if (k === 'ulang-muat') return tampilkan(Q.hal);
      if (k === 'bagikan') return bagikanHalaman();
      if (k === 'pengulangan') return bukaPengulangan();
      if (k === 'warna') return bukaTampilan();
      if (k === 'lanjut' && Q.terakhir) return keAyat(Q.terakhir.k);
      if (k === 'putar') {
        if (Q.putar) return Q.dijeda ? lanjutkanPutar() : jedaPutar();
        if (Q.tungguMulai) return batalPilihMulai();
        return mintaAyatAwal();
      }
      if (k === 'henti') return berhenti();
      if (k === 'batal-mulai') return batalPilihMulai();
      if (k === 'putar-rentang' && Q.rentang) return putar(Object.assign({}, Q.ulang || { tiapAyat: 1, rentang: 1, jeda: 0 }, Q.rentang));
      if (k === 'ulang-rentang' && Q.rentang) return bukaPengulangan(Q.rentang);
      if (k === 'uji-satu') return ujiPilihAkhir(Q.ujiAwal);
      if (k === 'uji-batal') return ujiPilihBatal();
      if (k === 'hapus-rentang') { Q.rentang = null; Q.pilihAwal = null; tutupLembar(); tulisSimpan(); tandaiSemua(); return; }
      if (k === 'pakai-rentang') return pakaiRentang();
      if (k === 'buka-lembar') return bukaLembar();
      if (k === 'penuh') return aturPenuh();
      if (k === 'perbesar') { Q.zoom.on = !Q.zoom.on; zmSimpan(); if (Q.zoom.on) { zmAwalHal(); zmIkut(true); toast('Perbesar aktif · geser halaman dengan jari'); } else { twKeluar(); zmTerap(); } return; }
      if (k === 'tulis') return twMulai();
      if (k === 'zm-kurang') return zmUbah(-1);
      if (k === 'zm-tambah') return zmUbah(1);
      if (k === 'zm-ikut') { Q.zoom.ikut = !Q.zoom.ikut; Q.zoom.tahan = 0; zmSimpan(); zmTerap(); zmIkut(true); return; }
      if (k === 'laju') return bukaLaju(b);
    });
    el.addEventListener('change', (e) => {
      const k = e.target.dataset.qk;
      if (k === 'surah') { const s = +e.target.value; Q.surahNow = s; Q.surahTerkunci = true; tampilkan(SURAH[s - 1].hal[0]); }
      if (k === 'ayat') keAyat(kunci(+e.target.dataset.s || Q.surahNow, +e.target.value));
      if (k === 'ayat-judul') keAyat(kunci(+e.target.dataset.s || Q.surahNow, +e.target.value));
      if (k === 'surah-judul') { const s = +e.target.value; Q.surahNow = s; Q.surahTerkunci = true; keAyat(kunci(s, 1)); }
      if (k === 'hal') tampilkan(+e.target.value || 1);
      if (k === 'juz') tampilkan(AWAL_JUZ[+e.target.value - 1]);
      if (k === 'hizb') { const h = HIZB[+e.target.value - 1]; if (h) keAyat(h[0]); }
      if (k === 'sajdah') { const h = SAJDAH[+e.target.value - 1]; if (h) keAyat(h[0]); }
      if (k === 'qari') { Q.qari = e.target.value; tulisSimpan(); if (Q.putar) putar(Q.putar.set); }
    });
    // geser (HP): jari ke kanan = halaman berikutnya (mushaf dibuka dari kanan).
    // Dalam satu bentangan (7 ↔ 8) halaman ikut jari secara real-time; antar bentangan (8 ↔ 9) dibalik 3D.
    pasangSeret(el.querySelector('.qk-panggung'));
    Q.zoom = zmBaca(); pasangZoomSeret(el.querySelector('.qk-panggung'));
    pasangGeserPil(el.querySelector('.qk-panggung'));
    el.addEventListener('pointerdown', () => { if (Q && Q.xAktif) tampilX(); }, true);
    el.addEventListener('pointermove', (e) => { if (Q && Q.xAktif && e.pointerType !== 'touch' && !e.buttons) tampilX(); }, true);
    Q.ubahPenuh = () => segarkanPenuh();
    document.addEventListener('fullscreenchange', Q.ubahPenuh);
    document.addEventListener('webkitfullscreenchange', Q.ubahPenuh);
    Q.tombolKey = (e) => {
      if (!Q || !document.body.contains(Q.el) || /INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
      if (e.key === 'Escape' && Q.semu && !Q.tw && !document.querySelector('#qk-cpop')) { aturPenuh(false); return; }
      if (e.key === 'ArrowLeft') balik(1); else if (e.key === 'ArrowRight') balik(-1);
      else if (e.key === 'Escape') { if (Q.tungguMulai) batalPilihMulai(); else if (Q.ujiAwal) ujiPilihBatal(); else if (Q.el.querySelector('.qk-menu:not(.keluar)')) tutupMenu(); else if (Q.lembaran) tutupLembar(); else if (Q.semu) aturPenuh(false); }
    };
    document.addEventListener('keydown', Q.tombolKey);
    let tUbah = 0;
    Q.ro = new ResizeObserver(() => { clearTimeout(tUbah); tUbah = setTimeout(() => { if (!Q) return; const lama = Q.tata; const baru = ukurTata(); if (!lama || lama.w !== baru.w || lama.dua !== baru.dua) tampilkan(Q.hal); else pkAtur(); }, 180); });
    Q.ro.observe(el.querySelector('.qk-panggung'));
  }
  // warna dibuat sangat pudar agar teks & warna merah muda/kuning tetap paling menonjol
  const WARNA_BLOK = { biru: ['Biru muda', 'rgba(120,185,240,.12)', '#e2eefa', '#78b9f0'], mint: ['Hijau mint', 'rgba(90,200,150,.11)', '#dff3ea', '#5ac896'], lavender: ['Ungu lavender', 'rgba(170,145,235,.11)', '#ece7f9', '#aa91eb'], krem: ['Krem pasir', 'rgba(205,165,95,.12)', '#f5ecda', '#cda55f'] };
  const POLA_BLOK = [['mati', 'Tanpa blok'], ['tengah', 'Baris 6–10 saja'], ['tiga', '3 warna: baris 1–5 · 6–10 · 11–15'], ['setengah', 'Setengah halaman (baris 8–15)'], ['ayat', 'Selang-seling per ayat']];
  /* Warna blok pilihan desainer: warna solid (HEX) + satu tingkat kepekatan (%) untuk semua blok,
     supaya warna apa pun tetap pudar & tulisan mushaf tetap jelas. */
  const PUDAR_BAWAAN = 12;
  const warnaBawaan = () => ({ blok: (WARNA_BLOK[Q.warnaBlok] || WARNA_BLOK.biru)[3], tiga1: '#5ac896', tiga2: '#78b9f0', tiga3: '#aa91eb', pudar: PUDAR_BAWAAN });
  const SARAN_WARNA = ['#78b9f0', '#5ac896', '#aa91eb', '#cda55f', '#f4a261', '#f472b6', '#ef4444', '#facc15', '#14b8a6', '#6366f1', '#84cc16', '#94a3b8'];
  function warnaKu() {
    const d = warnaBawaan(), w = Q.warnaKu || {};
    const o = {};
    ['blok', 'tiga1', 'tiga2', 'tiga3'].forEach((k) => { o[k] = PemilihWarna.norm(w[k]) || d[k]; });
    o.pudar = Math.min(60, Math.max(4, +w.pudar || d.pudar));
    return o;
  }
  function rgbaDari(hex, pudar) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${(pudar / 100).toFixed(3)})`;
  }
  // warna awal (merah muda) & akhir (kuning) ayat: bisa diganti, bisa dikembalikan ke warna asal
  const WARNA_AYAT_ASAL = { aw: '#f472b6', ak: '#facc15' }, ALFA_AYAT = { aw: 32, ak: 45 };
  function warnaAyatKu() {
    const w = Q.warnaAyat || {};
    return { aw: PemilihWarna.norm(w.aw) || WARNA_AYAT_ASAL.aw, ak: PemilihWarna.norm(w.ak) || WARNA_AYAT_ASAL.ak };
  }
  function aturWarna() {
    Q.warna = !!(Q.warnaAw || Q.warnaAk);
    Q.el.classList.toggle('warna', Q.warna);
    const wa = warnaAyatKu();
    Q.el.style.setProperty('--qk-aw', Q.warnaAw ? rgbaDari(wa.aw, ALFA_AYAT.aw) : 'transparent');
    Q.el.style.setProperty('--qk-ak', Q.warnaAk ? rgbaDari(wa.ak, ALFA_AYAT.ak) : 'transparent');
    ['setengah', 'tengah', 'tiga'].forEach((x) => Q.el.classList.toggle('blok-' + x, Q.blok === x));
    Q.el.classList.toggle('blok-ayat', Q.blok === 'ayat');
    const w = warnaKu();
    Q.el.style.setProperty('--qk-blok', rgbaDari(w.blok, w.pudar));
    ['tiga1', 'tiga2', 'tiga3'].forEach((k) => Q.el.style.setProperty('--qk-' + k, rgbaDari(w[k], w.pudar)));
    const b = Q.el.querySelector('[data-qk="warna"]'); if (b) b.classList.toggle('utama', !!Q.warna || (Q.blok && Q.blok !== 'mati'));
  }
  function ubahWarnaKu(kunci, nilai) {
    Q.warnaKu = Object.assign(warnaKu(), { [kunci]: nilai });
    aturWarna();
  }

  /* ---------- POP-UP WARNA (gaya Penata Icon / Canva) ----------
     Kotak saturasi-terang + slider rona + kode HEX + pipet (bila didukung browser)
     + warna saran + "Terakhir dipakai". Perubahan langsung terlihat di mushaf;
     klik di luar / Esc = selesai & disimpan. */
  const PemilihWarna = (() => {
    const RECENT = 'kl_quran_warna_terakhir';
    let pop = null, cur = null, raf = 0;
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
    const norm = (v) => {
      const m = String(v || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (!m) return null;
      return '#' + (m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]).toLowerCase();
    };
    function hexToHsv(hex) {
      const n = parseInt(hex.slice(1), 16);
      const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      let h = 0;
      if (d) {
        if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
        h *= 60; if (h < 0) h += 360;
      }
      return { h, s: max ? d / max : 0, v: max };
    }
    function hsvToHex(h, s, v) {
      const f = (n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255); };
      return '#' + [f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    const recent = () => { try { return (JSON.parse(localStorage.getItem(RECENT) || '[]') || []).map(norm).filter(Boolean); } catch (e) { return []; } };
    function remember(hex) { try { localStorage.setItem(RECENT, JSON.stringify([hex, ...recent().filter((h) => h !== hex)].slice(0, 12))); } catch (e) {} }

    const sw = (list) => list.map((h) => `<button type="button" class="cp-s${cur && cur.hex === h ? ' on' : ''}" data-cp-hex="${h}" style="background:${h}" title="${h.toUpperCase()}" aria-label="Pakai ${h.toUpperCase()}"></button>`).join('');
    function build() {
      const sec = (label, html) => (html ? `<div class="cp-sec"><div class="cp-lbl">${label}</div><div class="cp-sw">${html}</div></div>` : '');
      const pip = typeof window.EyeDropper === 'function'
        ? `<button type="button" class="cp-pip" data-cp="pip" title="Ambil warna dari layar (pipet)" aria-label="Ambil warna dari layar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>` : '';
      pop.innerHTML = `
        <div class="cp-tab"><span>${cur.judul}</span></div>
        <div class="cp-sv" data-cp="sv"><div class="cp-dot" data-cp="svdot"></div></div>
        <div class="cp-hue" data-cp="hue"><div class="cp-dot" data-cp="huedot"></div></div>
        <div class="cp-row">
          <label class="cp-hexbox"><span class="cp-chip" data-cp="chip"></span><input class="cp-hex" data-cp="hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Kode warna HEX"></label>
          ${pip}
        </div>
        <div class="cp-hasil">Tampil di mushaf <i data-cp="hasil"></i></div>
        ${sec('Warna saran', sw(cur.saran || []))}
        ${sec('Terakhir dipakai', sw(recent()))}
        <div class="cp-note">Perubahan langsung terlihat di mushaf. Klik di luar / Esc untuk selesai. Kepudaran diatur dengan slider di panel.</div>`;
    }
    function paint() {
      if (!pop || !cur) return;
      const { h, s, v } = cur.hsv;
      pop.querySelector('[data-cp="sv"]').style.backgroundColor = hsvToHex(h, 1, 1);
      Object.assign(pop.querySelector('[data-cp="svdot"]').style, { left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: cur.hex });
      Object.assign(pop.querySelector('[data-cp="huedot"]').style, { left: `${h / 360 * 100}%`, background: hsvToHex(h, 1, 1) });
      pop.querySelector('[data-cp="chip"]').style.background = cur.hex;
      pop.querySelector('[data-cp="hasil"]').style.background = cur.pratinjau ? cur.pratinjau(cur.hex) : cur.hex;
      const hx = pop.querySelector('[data-cp="hex"]');
      if (document.activeElement !== hx) hx.value = cur.hex.toUpperCase();
      pop.querySelectorAll('.cp-s').forEach((b) => b.classList.toggle('on', b.dataset.cpHex === cur.hex));
    }
    function push(hex, now) {
      cur.hex = hex; paint();
      const send = () => { raf = 0; if (cur) cur.onInput(cur.hex); };
      if (now) { if (raf) cancelAnimationFrame(raf); send(); } else if (!raf) raf = requestAnimationFrame(send);
    }
    function setHex(hex) {
      const h = norm(hex); if (!h) return false;
      const keep = cur.hsv.h; cur.hsv = hexToHsv(h);
      if (cur.hsv.s === 0 || cur.hsv.v === 0) cur.hsv.h = keep;
      push(h, true); return true;
    }
    function drag(el, onMove, e) {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const move = (ev) => { const r = el.getBoundingClientRect(); onMove(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)); };
      move(e);
      const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    function place(anchor) {
      const r = anchor.getBoundingClientRect();
      const W = pop.offsetWidth, H = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
      let left = r.left, top = r.bottom + 8;
      if (top + H > vh - 8) top = r.top - H - 8;
      if (top < 8) top = clamp(vh - H - 8, 8, vh);
      left = clamp(left, 8, Math.max(8, vw - W - 8));
      pop.style.left = `${left}px`; pop.style.top = `${top}px`;
    }
    const onDown = (e) => {
      if (!cur || !pop || pop.contains(e.target)) return;
      if (cur.anchor && cur.anchor.contains(e.target)) return;
      tutup(true);
    };
    const onKey = (e) => { if (cur && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(); } };
    const onResize = () => { if (cur) tutup(); };
    /** buka({anchor, hex, judul, saran, onInput(hex), onSelesai(hex, berubah), pratinjau(hex)}) */
    function buka(o) {
      if (cur) tutup();
      const start = norm(o.hex) || '#78b9f0';
      cur = Object.assign({}, o, { start, hex: start, hsv: hexToHsv(start) });
      pop = document.createElement('div');
      pop.id = 'qk-cpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Pilih warna');
      build();
      (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(pop);
      place(o.anchor); paint();
      pop.addEventListener('pointerdown', (e) => {
        const sv = e.target.closest('[data-cp="sv"]'), hue = e.target.closest('[data-cp="hue"]');
        if (sv) drag(sv, (x, y) => { cur.hsv.s = x; cur.hsv.v = 1 - y; push(hsvToHex(cur.hsv.h, cur.hsv.s, cur.hsv.v)); }, e);
        else if (hue) drag(hue, (x) => { cur.hsv.h = Math.min(359.9, x * 360); push(hsvToHex(cur.hsv.h, cur.hsv.s, cur.hsv.v)); }, e);
      });
      pop.addEventListener('click', async (e) => {
        e.stopPropagation();
        const b = e.target.closest('[data-cp-hex]');
        if (b) return setHex(b.dataset.cpHex);
        if (e.target.closest('[data-cp="pip"]')) {
          try { const res = await new window.EyeDropper().open(); if (res && res.sRGBHex) setHex(res.sRGBHex); } catch (err) { /* dibatalkan */ }
        }
      });
      const hx = pop.querySelector('[data-cp="hex"]');
      hx.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (!setHex(hx.value)) { hx.style.color = '#b91c1c'; setTimeout(() => { hx.style.color = ''; }, 900); } }
      });
      hx.addEventListener('input', () => { if (/^#?[0-9a-f]{6}$/i.test(hx.value.trim())) setHex(hx.value); });
      hx.addEventListener('blur', () => { hx.value = cur ? cur.hex.toUpperCase() : hx.value; });
      document.addEventListener('pointerdown', onDown, true);
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onResize);
    }
    function tutup(dariLuar) {
      if (!cur) return;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      const c = cur; cur = null;
      if (pop) { pop.remove(); pop = null; }
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      const berubah = c.hex !== c.start;
      if (berubah) { c.onInput(c.hex); remember(c.hex); }
      if (c.onSelesai) c.onSelesai(c.hex, berubah, !!dariLuar);
    }
    return { buka, tutup, norm, terbuka: () => !!cur };
  })();

  function bukaTampilan() {
    const t = document.createElement('div'); t.className = 'qk-tirai';
    let tutupPopPada = 0;
    const KERTAS = [255, 253, 246];
    // warna yang benar-benar terlihat di atas kertas mushaf (untuk contoh di panel)
    const tampak = (hex, pudar) => {
      const n = parseInt(hex.slice(1), 16), a = pudar / 100;
      const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map((x, i) => Math.round(KERTAS[i] * (1 - a) + x * a));
      return `rgb(${c.join(',')})`;
    };
    const barisWarna = () => {
      if (Q.blok === 'tiga') return [['tiga1', 'Baris 1–5 (atas)'], ['tiga2', 'Baris 6–10 (tengah)'], ['tiga3', 'Baris 11–15 (bawah)']];
      const nama = { tengah: 'Baris 6–10', setengah: 'Baris 8–15', ayat: 'Ayat selang-seling' }[Q.blok] || 'Warna blok';
      return [['blok', nama]];
    };
    const tombolWarna = (k, nama, w) => `<button type="button" data-t-cp="${k}" data-nama="${nama}" title="Klik untuk memilih warna"><span class="cth"><b style="background:${tampak(w[k], w.pudar)}"></b></span><span class="nm">${nama}</span><code>${w[k].toUpperCase()}</code><span class="ub">${ik('pena')}</span></button>`;
    const segarkanContoh = () => {
      const w = warnaKu();
      t.querySelectorAll('[data-t-cp]').forEach((b) => {
        const k = b.dataset.tCp;
        b.querySelector('.cth b').style.background = tampak(w[k], w.pudar);
        b.querySelector('code').textContent = w[k].toUpperCase();
      });
      const o = t.querySelector('[data-t-pudar-nilai]'); if (o) o.textContent = w.pudar + '%';
    };
    const render = () => {
      const w = warnaKu();
      const adaBlok = Q.blok && Q.blok !== 'mati';
      t.innerHTML = `<div class="qk-kotak"><h4><span>${ik('palet')}Warna untuk menghafal</span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4>
        <fieldset class="qk-set"><legend>Awal & akhir ayat</legend>
          ${[['aw', 'Awal ayat', '2–3 kata pertama · asal: merah muda'], ['ak', 'Akhir ayat', '2–3 kata terakhir · asal: kuning']].map(([k, n, ket]) => {
            const on = k === 'aw' ? Q.warnaAw : Q.warnaAk, hx = warnaAyatKu()[k], ubah = hx !== WARNA_AYAT_ASAL[k];
            return `<div class="qk-wa${on ? '' : ' mati'}">
              <button type="button" class="qk-saklar${on ? ' on' : ''}" data-t-wa="${k}" role="switch" aria-checked="${on}" title="${on ? 'Matikan' : 'Nyalakan'} warna ${n.toLowerCase()}"><i></i></button>
              <div class="qk-wb"><button type="button" data-t-cpa="${k}" data-nama="Warna ${n.toLowerCase()}" title="Klik untuk mengganti warna"><span class="cth"><b style="background:${tampak(hx, ALFA_AYAT[k])}"></b></span><span class="nm">${n}<small>${ket}</small></span><code>${hx.toUpperCase()}</code><span class="ub">${ik('pena')}</span></button></div>
              <button type="button" class="qk-wa-asal" data-t-wa-asal="${k}" title="Kembalikan ke warna asal" aria-label="Kembalikan ke warna asal"${ubah ? '' : ' hidden'}>${ik('kembali')}</button>
            </div>`;
          }).join('')}
          <div class="qk-ket">Geser saklar untuk menyalakan / mematikan tiap warna. Klik warnanya untuk mengganti.</div></fieldset>
        <fieldset class="qk-set"><legend>Blok warna</legend>
          <div class="qk-pilih kolom">${POLA_BLOK.map(([v, n]) => `<button data-t-blok="${v}" class="${(Q.blok || 'mati') === v ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="qk-ket">Blok warna membantu mengingat <i>letak</i> ayat di halaman (atas / tengah / bawah).</div></fieldset>
        ${adaBlok ? `<fieldset class="qk-set"><legend>Warna blok (bebas dipilih)</legend>
          <div class="qk-wb">${barisWarna().map(([k, n]) => tombolWarna(k, n, w)).join('')}</div>
          <label class="qk-geser">Kepudaran <input type="range" min="4" max="60" step="1" value="${w.pudar}" data-t-pudar aria-label="Kepekatan warna blok"><output data-t-pudar-nilai>${w.pudar}%</output></label>
          <div class="qk-ket">Klik warna untuk memilih warna apa saja. Geser ke kiri = lebih pudar, ke kanan = lebih pekat.</div>
          <button type="button" class="qk-bawaan" data-t-bawaan>${ik('kembali')}Kembalikan warna bawaan</button></fieldset>` : ''}
      </div>`;
    };
    render(); Q.el.appendChild(t);
    const pud = (e) => {
      const r = e.target.closest('[data-t-pudar]'); if (!r) return;
      ubahWarnaKu('pudar', +r.value); segarkanContoh();
      if (e.type === 'change') tulisSimpan();
    };
    t.addEventListener('input', pud); t.addEventListener('change', pud);
    t.addEventListener('click', (e) => {
      if (e.target === t && Date.now() - tutupPopPada < 400) return; // klik di luar hanya menutup pop-up warna
      if (e.target === t || e.target.closest('.tutup')) { PemilihWarna.tutup(); return tutupHalus(t); }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tCp) {
        const k = b.dataset.tCp;
        if (PemilihWarna.terbuka() && b.classList.contains('buka')) return PemilihWarna.tutup();
        t.querySelectorAll('[data-t-cp].buka').forEach((x) => x.classList.remove('buka'));
        b.classList.add('buka');
        PemilihWarna.buka({
          anchor: b, hex: warnaKu()[k], judul: b.dataset.nama, saran: SARAN_WARNA,
          pratinjau: (h) => tampak(h, warnaKu().pudar),
          onInput: (h) => { ubahWarnaKu(k, h); segarkanContoh(); },
          onSelesai: (h, berubah, dariLuar) => { b.classList.remove('buka'); if (dariLuar) tutupPopPada = Date.now(); if (berubah) tulisSimpan(); }
        });
        return;
      }
      if (b.dataset.tCpa) {
        const k = b.dataset.tCpa;
        if (PemilihWarna.terbuka() && b.classList.contains('buka')) return PemilihWarna.tutup();
        t.querySelectorAll('[data-t-cp].buka,[data-t-cpa].buka').forEach((x) => x.classList.remove('buka'));
        b.classList.add('buka');
        const segarBaris = () => {
          const hx = warnaAyatKu()[k];
          b.querySelector('.cth b').style.background = tampak(hx, ALFA_AYAT[k]);
          b.querySelector('code').textContent = hx.toUpperCase();
          const r = t.querySelector(`[data-t-wa-asal="${k}"]`); if (r) r.hidden = hx === WARNA_AYAT_ASAL[k];
        };
        PemilihWarna.buka({
          anchor: b, hex: warnaAyatKu()[k], judul: b.dataset.nama, saran: SARAN_WARNA,
          pratinjau: (h) => tampak(h, ALFA_AYAT[k]),
          onInput: (h) => {
            Q.warnaAyat = Object.assign(warnaAyatKu(), { [k]: h });
            if (k === 'aw' ? !Q.warnaAw : !Q.warnaAk) { if (k === 'aw') Q.warnaAw = true; else Q.warnaAk = true; const row = b.closest('.qk-wa'); row.classList.remove('mati'); const sk = row.querySelector('.qk-saklar'); sk.classList.add('on'); sk.setAttribute('aria-checked', 'true'); }
            aturWarna(); segarBaris();
          },
          onSelesai: (h, berubah, dariLuar) => { b.classList.remove('buka'); if (dariLuar) tutupPopPada = Date.now(); if (berubah) tulisSimpan(); }
        });
        return;
      }
      if (b.dataset.tWa) { const k = b.dataset.tWa; if (k === 'aw') Q.warnaAw = !Q.warnaAw; else Q.warnaAk = !Q.warnaAk; PemilihWarna.tutup(); aturWarna(); tulisSimpan(); render(); return; }
      if (b.dataset.tWaAsal) { const k = b.dataset.tWaAsal; PemilihWarna.tutup(); Q.warnaAyat = Object.assign(warnaAyatKu(), { [k]: WARNA_AYAT_ASAL[k] }); aturWarna(); tulisSimpan(); render(); return; }
      if (b.dataset.tBawaan != null) { PemilihWarna.tutup(); Q.warnaKu = null; aturWarna(); tulisSimpan(); render(); return; }
      if (b.dataset.tWarna != null) Q.warna = b.dataset.tWarna === '1';
      if (b.dataset.tBlok) Q.blok = b.dataset.tBlok;
      PemilihWarna.tutup();
      aturWarna(); tulisSimpan(); render();
    });
  }
  function balik(arah, kec) {
    const langkah = Q.tata && Q.tata.dua ? 2 : 1;
    const dasar = Q.tampil ? (arah > 0 ? Q.tampil[Q.tampil.length - 1] : Q.tampil[0]) : Q.hal;
    const tujuan = arah > 0 ? dasar + 1 : dasar - (langkah === 2 ? 2 : 1);
    if (tujuan < 1 || tujuan > TOTAL_HAL) return;
    const geser = langkah === 1 && satuBentang(dasar, tujuan);
    tutupMenu(); tampilkan(tujuan, { arah, geser, kec: kec || 1 });
  }
  async function keAyat(k) {
    const pt = pitaTunggu('Membuka ' + labelAyat(k) + '…', 250);
    try {
      const d = await ambilJsonCache(`${API}/verses/by_key/${k}?fields=v2_page`);
      Q.surahNow = pecah(k).s; Q.surahTerkunci = true;
      await tampilkan(d.verse.v2_page || d.verse.page_number);
      Q.dipilih = k; tandaiSemua(); segarkanPemutar();
    } catch (e) { toast('Gagal membuka ayat. Periksa koneksi.'); } finally { pt.tutup(); }
  }

  /* =====================================================================
   * PENGUJI HAFALAN — kata terbuka satu per satu mengikuti bacaan
   *  1. Tanpa AI  : keras-pelan suara (Web Audio). Selama bersuara penunjuk maju
   *                 sesuai tempo pembaca; diam = berhenti; jeda di akhir ayat = dirapikan.
   *  2. AI gratis : pengenal suara bawaan browser. Teks yang terdengar dicocokkan
   *                 dengan kata di halaman → posisi dipastikan, ayat yang diulang
   *                 dikenali, pindah surah dikenali. Otomatis mati saat offline /
   *                 tidak didukung, lalu kembali otomatis saat online.
   *  Semua berjalan di perangkat; tidak ada data yang disimpan ke server KEKAL.
   * ===================================================================== */
  const UJI_SIMPAN = SIMPAN + '_uji';
  const UJI_CSS = `
  .qk.uji .qk-k.uj{-webkit-mask-image:linear-gradient(to left,#000 calc((var(--b,0) * 1.35 - .35) * 100%),rgba(0,0,0,var(--ua,0)) calc(var(--b,0) * 1.35 * 100%));mask-image:linear-gradient(to left,#000 calc((var(--b,0) * 1.35 - .35) * 100%),rgba(0,0,0,var(--ua,0)) calc(var(--b,0) * 1.35 * 100%))}
  .qk.uji .qk-k.uj.ok{-webkit-mask-image:none;mask-image:none}
  .qk.uji.uji-samar{--ua:.14}
  .qk.qk.uji .qk-k.uj:not(.ok){background:transparent;box-shadow:none}   /* warna awal/akhir ayat muncul setelah kata dibaca */
  .qk.uji .qk-sambung{display:none!important}   /* penyambung warna antar kata akan membocorkan letak ayat */
  .qk.uji .qk-k.uj.kini{position:relative}
  /* kata salah: yang belum dibaca dengan benar tetap TERSEMBUNYI — hanya garis merah penanda letaknya */
  .qk.uji .qk-k.uj.salah{position:relative}
  .qk.uji .qk-k.uj.salah:not(.ok){-webkit-mask-image:none;mask-image:none;color:transparent!important;-webkit-text-fill-color:transparent}
  .qk.uji .qk-k.uj.salah:not(.ok) *{color:transparent!important;-webkit-text-fill-color:transparent}
  .qk.uji .qk-k.uj.salah::after{content:'';position:absolute;left:.04em;right:.04em;bottom:.02em;height:2.5px;border-radius:2px;background:#e11d48;pointer-events:none}
  .qk.uji .qk-k.uj.salah.ok{color:inherit}
  .qk.uji .qk-k.uj.tunggu{-webkit-mask-image:none!important;mask-image:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important}
  .qk.uji .qk-k.uj.tunggu *{color:transparent!important;-webkit-text-fill-color:transparent!important}
  .qk.uji .qk-k.uj.ragu{position:relative}
  .qk.uji .qk-k.uj.ragu::after{content:'';position:absolute;left:.08em;right:.08em;bottom:.02em;height:0;border-bottom:2px dotted #d97706;opacity:.85;pointer-events:none}
  .qk-at-menu button.koreksi.on i{background:#e11d48;color:#fff}
  .qk-at-status.galat{background:rgba(159,18,57,.95)}
  .qk-at{position:absolute;z-index:45;width:54px;height:54px;border-radius:50%;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;outline:none;transition:opacity .45s ease,transform .45s ease;-webkit-tap-highlight-color:transparent}
  .qk-at.lepas{transition:left .42s cubic-bezier(.3,1.45,.5,1),top .42s cubic-bezier(.3,1.45,.5,1),opacity .45s ease,transform .45s ease}
  .qk-at.pudar{opacity:.38;transform:scale(.9)}
  .qk-at .inti{position:absolute;inset:6px;border-radius:50%;background:rgba(28,22,15,.78);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28),0 8px 20px -6px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;color:#fff}
  .qk-at .inti::before{content:'';position:absolute;inset:7px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}
  .qk-at .inti .qk-ik{width:20px;height:20px}
  .qk-at .cincin{position:absolute;inset:3px;border-radius:50%;border:3px solid transparent;transform:scale(calc(1 + var(--lv,0) * .34));transition:transform .09s linear,border-color .3s ease,opacity .3s ease;opacity:0}
  .qk-at[data-st] .cincin{opacity:1}
  .qk-at[data-st="dengar"] .cincin{border-color:rgba(34,197,94,.85)}
  .qk-at[data-st="cari"] .cincin{border-color:rgba(234,179,8,.9)}
  .qk-at[data-st="jeda"] .cincin{border-color:rgba(160,160,160,.7)}
  .qk-at[data-st="dengar"] .inti{background:rgba(20,83,45,.88)}
  .qk-at .gema{position:absolute;inset:6px;border-radius:50%;pointer-events:none;--wg:34,197,94;box-shadow:0 0 0 calc(var(--lv,0) * 11px) rgba(var(--wg),calc(var(--lv,0) * .28)),0 0 calc(var(--lv,0) * 26px) rgba(var(--wg),calc(var(--lv,0) * .6));transition:box-shadow .08s linear}
  .qk-at[data-st="cari"] .gema{--wg:234,179,8}
  .qk-at[data-st] .inti{transform:scale(calc(1 + var(--lv,0) * .08));transition:transform .08s linear,background .3s ease}
  .qk-at-menu{position:absolute;z-index:46;width:236px;padding:12px;border-radius:24px;background:rgba(28,22,15,.92);box-shadow:0 24px 50px -16px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.1);display:grid;grid-template-columns:repeat(3,1fr);gap:6px;color:#fff;transform-origin:var(--ox,50%) var(--oy,50%);animation:qk-at-buka .26s cubic-bezier(.2,.9,.25,1.12)}
  .qk-at-menu.keluar{animation:qk-at-tutup .17s ease forwards;pointer-events:none}
  @keyframes qk-at-buka{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
  @keyframes qk-at-tutup{to{opacity:0;transform:scale(.4)}}
  .qk-at-menu button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-height:0!important;padding:8px 2px;border:0;border-radius:14px;background:transparent;color:#fff;font:inherit;font-size:10.5px;font-weight:700;line-height:1.2;text-align:center;cursor:pointer}
  .qk-at-menu button:hover{background:rgba(255,255,255,.08)}
  .qk-at-menu button i{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12)}
  .qk-at-menu button i .qk-ik{width:19px;height:19px}
  .qk-at-menu button.on i{background:#22c55e;color:#06210f}
  .qk-at-menu button.offline i{background:rgba(94,234,212,.16);color:#5eead4}.qk-at-menu button.offline.on i{background:#14b8a6;color:#042f2e}
  .qk-at-menu button.visual i{background:rgba(200,160,240,.2);color:#dcc4ff}
  .qk-at-menu button.mode.on{background:rgba(56,189,248,.16)}.qk-at-menu button.mode.on i{background:#38bdf8;color:#04263a}
  .qk-at-menu button.kunci.on i{background:#f59e0b;color:#2a1700}
  .qk-at-menu button small{display:block;font-size:9.5px;font-weight:600;color:rgba(255,255,255,.6)}
  .qk-at-menu .judul{grid-column:1/-1;font-size:11px;font-weight:800;letter-spacing:.02em;color:rgba(255,255,255,.75);padding:0 4px 2px;display:flex;justify-content:space-between;align-items:center}
  .qk-at-menu .judul em{font-style:normal;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.1)}
  .qk-at-menu .judul em.ai{background:rgba(34,197,94,.22);color:#86efac}
  .qk-at-menu .judul em.lemah{background:rgba(245,158,11,.22);color:#fcd34d}
  .qk-at-menu .judul em.putus{background:rgba(244,63,94,.2);color:#fda4af}
  .qk-at-menu button.net.lemah i{background:#f59e0b;color:#2a1700}
  .qk-at-menu button.net.putus i{background:rgba(244,63,94,.85);color:#fff}
  .qk-at-status{position:absolute;z-index:44;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 20px);top:10px;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:999px;background:rgba(28,22,15,.88);color:#fff;font-size:12px;font-weight:700;box-shadow:0 10px 24px -10px rgba(0,0,0,.6);animation:qk-muncul .2s ease;white-space:normal;max-width:min(440px,calc(100% - 20px));box-sizing:border-box;border-radius:16px;line-height:1.35;text-align:center;justify-content:center}
  .qk-at-status:not(:has(button)){padding-right:12px}
  .qk-at-status button{min-height:0!important;border:0;border-radius:999px;padding:4px 10px;background:#fff;color:#1c140c;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}
  .qk-at-status.keluar{animation:qk-pudar-keluar .25s ease forwards}
  .qk.uji-tebus .qk-at-status{top:56px}
  .qk-tebus{position:absolute;z-index:45;left:0;right:0;margin:0 auto;top:10px;width:max-content;max-width:calc(100% - 20px);display:flex;align-items:center;gap:10px;padding:6px 6px 6px 12px;border-radius:999px;background:linear-gradient(135deg,#6b4423,#3b2410);color:#f6e7c8;font:700 12.5px/1.3 Inter,system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 14px 28px -14px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.08);animation:qk-muncul .25s ease;box-sizing:border-box;white-space:nowrap}
  .qk-tebus .qk-ik{width:16px;height:16px;flex:none;color:#e9c98f}
  .qk-tebus b{color:#fff;font-weight:800;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .qk-tebus .jejak{font-variant-numeric:tabular-nums;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.14);font-size:11.5px}
  .qk-tebus button{min-height:0!important;border:0;border-radius:999px;padding:5px 11px;background:#fff;color:#3b2410;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}
  .qk-tebus.keluar{animation:qk-pudar-keluar .25s ease forwards}
  @media (max-width:520px){.qk-tebus{gap:7px;font-size:11.5px;padding-left:10px}.qk-tebus .lbl{display:none}}
  @media (prefers-reduced-motion:reduce){.qk-at .cincin{transition:none}}
  /* pemeriksa bacaan (1.0.18) */
  .qk.pb .qk-k.pbk{transition:opacity .35s ease}
  .qk.pb .qk-k.pb-luar{opacity:.3}
  .qk.pb .qk-k.pb-tunda{opacity:.05}
  .qk.pb .qk-k.pb-ragu{background:rgba(245,158,11,.28)!important;border-radius:6px;box-shadow:none}
  .qk.pb .qk-k.pb-salah,.qk.pb .qk-k.pb-lewat{position:relative;background:rgba(225,29,72,.16)!important;border-radius:6px;box-shadow:none}
  .qk.pb .qk-k.pb-salah::after,.qk.pb .qk-k.pb-lewat::after{content:'';position:absolute;left:.04em;right:.04em;bottom:.02em;height:2.5px;border-radius:2px;background:#e11d48;pointer-events:none}
  .qk.pb .qk-k.pb-lewat::after{background:repeating-linear-gradient(90deg,#e11d48 0 5px,transparent 5px 8px)}
  .qk-pbp{position:absolute;z-index:45;left:0;right:0;margin:0 auto;top:10px;width:max-content;max-width:calc(100% - 20px);display:flex;align-items:center;gap:9px;padding:6px 6px 6px 12px;border-radius:999px;background:linear-gradient(135deg,#6b4423,#3b2410);color:#f6e7cf;font:600 12.5px/1.2 Inter,system-ui,sans-serif;box-shadow:0 12px 30px -12px rgba(40,20,0,.6);animation:qk-pudar-masuk .25s ease}
  .qk-pbp .qk-ik{width:16px;height:16px;flex:none;color:#e9c98f}
  .qk-pbp b{color:#fff;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .qk-pbp .nilai{padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap}
  .qk-pbp .nilai.lulus{background:#22c55e;color:#052e16}.qk-pbp .nilai.gagal{background:#f43f5e;color:#fff}
  .qk-pbp .jejak{font-size:11.5px;opacity:.85;white-space:nowrap}
  .qk-pbp button{min-height:0!important;display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:5px 11px;background:#fff;color:#3b2410;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}
  .qk-pbp button.garis{background:rgba(255,255,255,.14);color:#fff}.qk-pbp button .qk-ik{width:13px;height:13px;color:currentColor}
  .qk-pbp.keluar{animation:qk-pudar-keluar .25s ease forwards}
  @media (max-width:560px){.qk-pbp{gap:6px;font-size:11.5px;padding-left:10px}.qk-pbp .lbl,.qk-pbp .jejak{display:none}}
  .qk-pb-target{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:#fbf5ea;border:1px solid #eadcc4;margin-bottom:10px}
  .qk-pb-target small{font-size:11px;color:#8a7458;font-weight:700}.qk-pb-target b{font-size:15px;color:#3b2512}
  .qk-pb-langkah{display:flex;align-items:center;gap:8px;font-size:13px;margin:10px 0 6px;color:#3b2512}
  .qk-pb-langkah>b{flex:none;width:22px;height:22px;border-radius:50%;background:#6b4423;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px}
  .qk-pb-kode{direction:rtl;text-align:center;font-family:'Amiri Quran',Amiri,'Scheherazade New','Traditional Arabic',serif;font-size:23px;line-height:1.9;padding:10px 12px;border-radius:12px;background:#fffaf0;border:2px dashed #d9b98a;color:#2b2118}
  .qk-pb-kode small{display:block;direction:ltr;font:600 11px/1.4 Inter,system-ui,sans-serif;color:#8a7458}
  .qk-pb-ket{font-size:12px;color:#8a7458;line-height:1.55;margin:8px 0}
  .qk-pb-pilih{width:100%;display:flex;align-items:center;gap:10px;padding:12px 14px;margin:6px 0;border-radius:14px;border:2px dashed #cfae7c;background:#fffaf0;color:#5a3b1c;font:700 14px/1.2 Inter,system-ui,sans-serif;cursor:pointer;text-align:left}
  .qk-pb-pilih .qk-ik{width:20px;height:20px;flex:none}.qk-pb-pilih span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qk-pb-pilih small{font-size:11px;font-weight:600;color:#9a8566}
  .qk-pb-pilih:hover{background:#fdf3e1}.qk-pb-pilih:disabled{opacity:.6;cursor:default}
  .qk-pb-status{font-size:12.5px;line-height:1.5;margin:6px 0;color:#5a3b1c;font-weight:600}.qk-pb-status.galat{color:#b91c1c}.qk-pb-status.ok{color:#047857}
  .qk-pb-bar{height:6px;border-radius:99px;background:#efe5d3;overflow:hidden;margin:4px 0 10px}.qk-pb-bar i{display:block;height:100%;width:var(--p,0%);background:linear-gradient(90deg,#b78a4e,#6b4423);transition:width .25s}
  .qk-at-menu button.unggah i{background:rgba(233,201,143,.22);color:#e9c98f}
  `;

  /* ---------- teks: dirapikan agar cocok dengan hasil pengenal suara ---------- */
  const normAr = (t) => String(t || '').replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي]/g, '');
  function mirip(a, b) {
    if (!a || !b) return 0; if (a === b) return 1;
    const m = a.length, n = b.length; if (Math.abs(m - n) > Math.max(m, n) * 0.6) return 0;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return 1 - prev[n] / Math.max(m, n);
  }
  const TAAWUDZ = 'اعوذباللهمنالشيطانالرجيم', BASMALAH = 'بسماللهالرحمنالرحيم';

  function ujiBaca() { try { return JSON.parse(localStorage.getItem(UJI_SIMPAN)) || {}; } catch (e) { return {}; } }
  function ujiTulis() {
    const U = Q.uji; if (!U) return;
    const lama = ujiBaca(); lama.mode = U.mode; lama.kunciHal = U.kunciHal; lama.koreksi = U.koreksi;
    try { localStorage.setItem(UJI_SIMPAN, JSON.stringify(lama)); } catch (e) {}
  }
  function ujiSiapkan() {
    if (!document.getElementById('qk-uji-css')) { const s = document.createElement('style'); s.id = 'qk-uji-css'; s.textContent = UJI_CSS; document.head.appendChild(s); }
    const cfg = ujiBaca();
    Q.uji = { aktif: false, jalan: false, mode: cfg.mode === 'samar' ? 'samar' : 'sembunyi', kunciHal: !!cfg.kunciHal, koreksi: !!cfg.koreksi, celah: [], salah: new Set(), jmlSalah: 0, kPakai: [], W: [], total: 0, P: 0, D: 0, rate: 8, aiStatus: '', dengarAkhir: '', finals: [] };
    const t = document.createElement('div'); t.className = 'qk-at'; t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Penguji hafalan');
    t.innerHTML = `<span class="gema"></span><span class="cincin"></span><span class="inti">${ik('mik')}</span>`;
    Q.el.appendChild(t); Q.uji.tombol = t;
    ujiTaruhTombol(false); ujiPasangGeser(t); ujiJadwalPudar();
    Q.uji.onOn = () => { if (Q && Q.uji) { if (Q.uji.jalan) ujiAiMulai(); else if (Q.uji.aiStatus === 'offline') Q.uji.aiStatus = ''; ujiNetBerubah(); } };
    Q.uji.onOff = () => { if (Q && Q.uji) { if (Q.uji.jalan) { ujiAiBerhenti(); ujiAiStatus('offline'); } ujiNetBerubah(); } };
    const kon = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    Q.uji.onNet = () => ujiNetBerubah();
    if (kon && kon.addEventListener) kon.addEventListener('change', Q.uji.onNet);
    window.addEventListener('online', Q.uji.onOn); window.addEventListener('offline', Q.uji.onOff);
  }

  /* ---------- tombol melayang (seperti AssistiveTouch) ---------- */
  const ukuranAt = 54;
  function kunciPosAt() { return 'pos_' + (Q.el.clientWidth < 640 ? 'hp' : 'pc'); }
  function ujiTaruhTombol(halus) {
    const U = Q.uji, t = U.tombol; if (!t) return;
    const pos = ujiBaca()[kunciPosAt()] || { sisi: 'kanan', y: 0.62 };
    const W = Q.el.clientWidth, H = Q.el.clientHeight;
    const y = Math.max(8, Math.min(H - ukuranAt - 70, pos.y * H));
    t.classList.toggle('lepas', !!halus);
    t.style.left = (pos.sisi === 'kiri' ? 6 : W - ukuranAt - 6) + 'px'; t.style.top = y + 'px';
  }
  function ujiJadwalPudar() {
    const U = Q.uji; clearTimeout(U.tPudar); U.tombol.classList.remove('pudar');
    U.tPudar = setTimeout(() => { if (Q && Q.uji && !Q.uji.jalan && !Q.el.querySelector('.qk-at-menu:not(.keluar)')) Q.uji.tombol.classList.add('pudar'); }, 3000);
  }
  function ujiPasangGeser(t) {
    let mulai = null, tahan = 0;
    t.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.stopPropagation(); ujiJadwalPudar();
      const r = t.getBoundingClientRect(), k = Q.el.getBoundingClientRect();
      mulai = { x: e.clientX, y: e.clientY, l: r.left - k.left, t: r.top - k.top, geser: false, lama: false };
      t.setPointerCapture(e.pointerId); t.classList.remove('lepas');
      clearTimeout(tahan);
      tahan = setTimeout(() => { if (mulai && !mulai.geser) { mulai.lama = true; ujiBukaMenu(); } }, 480);
    });
    t.addEventListener('pointermove', (e) => {
      if (!mulai) return;
      const dx = e.clientX - mulai.x, dy = e.clientY - mulai.y;
      if (!mulai.geser && Math.hypot(dx, dy) > 7) { mulai.geser = true; clearTimeout(tahan); ujiTutupMenu(); }
      if (mulai.geser) {
        const W = Q.el.clientWidth, H = Q.el.clientHeight;
        t.style.left = Math.max(0, Math.min(W - ukuranAt, mulai.l + dx)) + 'px';
        t.style.top = Math.max(0, Math.min(H - ukuranAt, mulai.t + dy)) + 'px';
      }
    });
    const lepas = (e) => {
      if (!mulai) return; clearTimeout(tahan);
      const m = mulai; mulai = null;
      if (m.geser) {
        const W = Q.el.clientWidth, H = Q.el.clientHeight, x = parseFloat(t.style.left) + ukuranAt / 2;
        const simpan = ujiBaca(); simpan[kunciPosAt()] = { sisi: x < W / 2 ? 'kiri' : 'kanan', y: parseFloat(t.style.top) / H };
        try { localStorage.setItem(UJI_SIMPAN, JSON.stringify(simpan)); } catch (er) {}
        ujiTaruhTombol(true); ujiJadwalPudar(); return;
      }
      if (m.lama || e.type === 'pointercancel') return;
      // ketuk: saat penguji aktif = selesai lalu kembali ke menu; selain itu buka menu
      if (Q.uji.tebus && Q.uji.aktif) { ujiTanyaBatalTebus(); return; }
      if (Q.uji.aktif) { ujiSelesai(); setTimeout(() => { if (Q && Q.uji && !Q.uji.aktif) ujiBukaMenu(); }, 260); } else ujiBukaMenu();
    };
    t.addEventListener('pointerup', lepas); t.addEventListener('pointercancel', lepas);
    t.addEventListener('click', (e) => e.stopPropagation());
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ujiBukaMenu(); } });
  }
  function ujiTutupMenu() {
    if (Q.uji && Q.uji.luar) { document.removeEventListener('pointerdown', Q.uji.luar, true); Q.uji.luar = null; }
    Q.el.querySelectorAll('.qk-at-menu:not(.keluar)').forEach(tutupHalus);
  }
  // label kunci mengikuti tampilan: 2 muka (landscape) atau 1 halaman (HP)
  const labelKunci = () => (Q.tampil && Q.tampil.length > 1 ? 'Kunci di 2 halaman ini' : 'Kunci di halaman ini');
  /** Keadaan internet: aktif | lemah | putus (pengenal bacaan berjalan lewat internet). */
  function ujiNet() {
    if (!navigator.onLine || Q.uji.aiStatus === 'offline') return 'putus';
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (c && (c.effectiveType === 'slow-2g' || c.effectiveType === '2g' || (c.rtt && c.rtt >= 1200) || (c.downlink && c.downlink < 0.25))) return 'lemah';
    return 'aktif';
  }
  // [lencana judul, keterangan kecil, pengenal aktif?, judul tombol, ikon, kelas]
  function labelAi() {
    if (Q.uji.wSumber && Q.uji.aktif) return ['Di perangkat', 'Pengenal di perangkat', true, 'Pengenal bacaan di perangkat', 'koreksi', 'on'];
    const adaSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition), net = ujiNet();
    if (net === 'putus') return ['Offline', 'Offline', false, 'Koneksi internet putus', 'wifiputus', 'putus'];
    if (!adaSR || Q.uji.aiStatus === 'tidak') return ['Online', 'Browser tak mendukung', false, 'Internet tersambung', 'wifi', ''];
    if (net === 'lemah') return ['Internet lemah', 'Tidak stabil', true, 'Internet lemah', 'wifilemah', 'lemah'];
    return ['Online', 'Internet aktif', true, 'Internet tersambung', 'wifi', 'on'];
  }
  const PESAN_NET = { aktif: 'Internet aktif', lemah: 'Internet lemah · bacaan bisa terlambat dikenali', putus: 'Koneksi internet putus · kata dibuka mengikuti suara' };
  function ujiNetBerubah() {
    const U = Q && Q.uji; if (!U) return;
    const net = ujiNet(); if (net === U.netLalu) return; U.netLalu = net;
    if (U.jalan) ujiStatus(PESAN_NET[net], 2800, null, net === 'putus' ? 'galat' : '');
    const m = Q.el.querySelector('.qk-at-menu:not(.keluar)'); if (m && m.isiUlang) m.isiUlang();
  }
  function ujiBukaMenu() {
    const U = Q.uji;
    if (U.tebus) { ujiTanyaBatalTebus(); return; }   // pengaturan penguji dikunci selama uji tebusan
    if (Q.el.querySelector('.qk-at-menu:not(.keluar)')) return ujiTutupMenu();
    tutupMenu();
    const m = document.createElement('div'); m.className = 'qk-at-menu';
    let aiOn = false;
    // isi menu digambar ulang di tempat (tanpa menutup-membuka) agar setiap tombol tetap bisa diklik berkali-kali
    const isi = () => {
    const mode = { sembunyi: 'Sembunyi', samar: 'Samar' }[U.mode] || 'Sembunyi';
    const [aiJ, aiK, aiAktif, aiJudul, aiIkon, aiKelas] = labelAi(); aiOn = aiAktif;
    m.innerHTML = `<div class="judul"><span>Penguji hafalan</span><em class="${aiKelas === 'on' ? 'ai' : aiKelas}">${aiJ}</em></div>
      <button data-u="mulai" class="${U.jalan ? 'on' : ''}"><i>${ik(U.jalan ? 'jeda' : 'mik')}</i>${!U.aktif ? 'Mulai uji' : U.jalan ? 'Jeda' : 'Lanjut'}</button>
      <button data-u="mode" class="mode ${U.mode !== 'samar' ? 'on' : ''}" aria-pressed="${U.mode !== 'samar'}"><i>${ik(U.mode !== 'samar' ? 'matacoret' : 'mata')}</i>Kata belum dibaca<small>${mode}</small></button>
      <button data-u="ai" class="net ${aiKelas}"><i>${ik(aiIkon)}</i>${aiJudul}<small>${aiK}</small></button>
      <button data-u="kunci" class="kunci ${U.kunciHal ? 'on' : ''}"><i>${ik(U.kunciHal ? 'gembok' : 'gembokbuka')}</i>${labelKunci()}<small>${U.kunciHal ? 'Aktif' : 'Mati'}</small></button>
      <button data-u="koreksi" class="koreksi ${U.koreksi ? 'on' : ''}"><i>${ik('koreksi')}</i>Koreksi bacaan<small>${U.koreksi ? 'Aktif' : 'Mati'}</small></button>
      ${U.koreksi && pbDidukung() ? `<button data-u="model" class="model ${pbMesin ? 'on' : ''}"><i>${ik(pbMesin ? 'centang' : 'unduh')}</i>Pemeriksa di perangkat<small>${ujiWLabel()}</small></button>` : ''}
      <button data-u="cari" class="cari"><i>${ik('cari')}</i>Cari ayat<small>Seluruh Al-Qur'an</small></button>
      <button data-u="offline" class="offline ${MH.ada.size >= 604 ? 'on' : ''}"><i>${ik(MH.ada.size >= 604 ? 'centang' : 'unduh')}</i>Mushaf offline<small>${MH.ada.size >= 604 ? 'Semua tersimpan' : MH.ada.size ? `${MH.ada.size}/604 hal.` : 'Per juz / semua'}</small></button>
      ${U.aktif ? '' : `<button data-u="unggah" class="unggah"><i>${ik('unggah')}</i>Periksa rekaman<small>Unggah · maks. 3 menit</small></button>`}
      ${U.aktif || !window.KekalVisual ? '' : `<button data-u="visual" class="visual"><i>${ik('kubus')}</i>Lihat Daftar Visual<small>${window.KekalVisual.jumlah() ? window.KekalVisual.jumlah() + ' visual' : 'Penjelasan'}</small></button>`}
      ${U.aktif ? `<button data-u="selesai"><i>${ik('centang')}</i>Selesai</button>` : ''}`;
    m.querySelectorAll('button').forEach((b) => { b.type = 'button'; });
    };
    isi(); m.isiUlang = isi;
    if (!pbMesin) pbTersimpan().then((a) => { U.wAda = a; if (m.isConnected) isi(); });
    Q.el.appendChild(m);
    const k = Q.el.getBoundingClientRect(), b = U.tombol.getBoundingClientRect();
    const kanan = b.left - k.left > k.width / 2;
    let x = kanan ? b.right - k.left - m.offsetWidth : b.left - k.left, y = b.top - k.top - m.offsetHeight - 10;
    if (y < 8) y = b.bottom - k.top + 10;
    x = Math.max(8, Math.min(k.width - m.offsetWidth - 8, x)); y = Math.max(8, Math.min(k.height - m.offsetHeight - 8, y));
    m.style.left = x + 'px'; m.style.top = y + 'px';
    m.style.setProperty('--ox', (b.left - k.left + ukuranAt / 2 - x) + 'px'); m.style.setProperty('--oy', (b.top - k.top + ukuranAt / 2 - y) + 'px');
    U.tombol.classList.remove('pudar'); clearTimeout(U.tPudar);
    m.addEventListener('pointerdown', (e) => e.stopPropagation());
    m.addEventListener('click', (e) => {
      e.stopPropagation();
      const bt = e.target.closest('button'); if (!bt) return;
      const a = bt.dataset.u;
      if (a === 'mulai') { ujiTutupMenu(); if (!U.aktif) ujiMulai(); else if (U.jalan) ujiJeda(); else ujiLanjut(); }
      else if (a === 'mode') { U.mode = U.mode === 'sembunyi' ? 'samar' : 'sembunyi'; ujiTulis(); ujiTerapkanMode(); isi(); }
      else if (a === 'ai' && U.wSumber && U.aktif) ujiStatus('Bacaan dikenali pemeriksa di perangkat (tanpa internet) · kata dibuka setelah dibaca', 3600);
      else if (a === 'ai') { const n = ujiNet(); ujiStatus(n === 'putus' ? 'Koneksi internet putus · kata dibuka mengikuti suara. Kembali normal otomatis saat internet tersambung.' : !labelAi()[2] ? 'Browser ini tidak mendukung pengenal bacaan · kata dibuka mengikuti suara. Gunakan Chrome.' : n === 'lemah' ? 'Internet lemah · bacaan bisa terlambat dikenali' : 'Internet aktif · bacaan dikenali otomatis', 3600); }
      else if (a === 'kunci') {
        U.kunciHal = !U.kunciHal; ujiTulis(); isi();
        const dua = Q.tampil && Q.tampil.length > 1;
        ujiStatus(U.kunciHal ? (dua ? 'Dikunci di 2 halaman yang terbuka: tidak pindah halaman/surah otomatis' : 'Dikunci di halaman ini: tidak pindah halaman/surah otomatis') : 'Kunci dilepas: halaman & surah mengikuti bacaan', 2600);
      }
      else if (a === 'koreksi') {
        U.koreksi = !U.koreksi; ujiTulis(); isi();
        if (U.koreksi) { ujiSiapkanGalat(); if (U.aktif) { ujiHarapDari(); U.kPakai = []; } }
        if (U.koreksi && !pbMesin && pbDidukung() && !U.wAda) ujiStatus('Koreksi bacaan aktif · unduh pemeriksa di perangkat (± ' + PB_MB + ' MB, sekali saja) agar penilaian lebih teliti', 6000, { label: 'Unduh', fn: () => ujiWSiapkan(true) });
        else ujiStatus(U.koreksi ? (labelAi()[2] ? 'Koreksi bacaan aktif: dicocokkan kata demi kata, tidak loncat ayat' : 'Koreksi bacaan butuh internet — sementara mengikuti suara') : 'Koreksi bacaan mati: bacaan boleh loncat/mengulang ayat lain', 3200);
        if (U.koreksi && U.wAda) ujiWSiapkan();
      }
      else if (a === 'model') {
        if (pbMesin) ujiStatus('Pemeriksa di perangkat siap · kata yang diragukan didengar ulang sebelum ditandai salah', 3600);
        else if (U.wMuat == null) ujiWSiapkan(true);
      }
      else if (a === 'cari') { ujiTutupMenu(); bukaCari(); }
      else if (a === 'offline') { ujiTutupMenu(); bukaMushafOffline(); }
      else if (a === 'unggah') { ujiTutupMenu(); pbBukaUnggah({}); }
      else if (a === 'visual') { ujiTutupMenu(); window.KekalVisual.daftar(); }
      else if (a === 'selesai') { ujiTutupMenu(); ujiSelesai(); }
    });
    const luar = (e) => { if (!m.isConnected || m.classList.contains('keluar')) { document.removeEventListener('pointerdown', luar, true); return; } if (!m.contains(e.target) && !U.tombol.contains(e.target)) { ujiTutupMenu(); ujiJadwalPudar(); } };
    setTimeout(() => { if (m.isConnected && !m.classList.contains('keluar')) { U.luar = luar; document.addEventListener('pointerdown', luar, true); } }, 0);
  }
  function ujiStatus(teks, ms, aksi, kelas) {
    const lama = Q.el.querySelector('.qk-at-status'); if (lama) lama.remove();
    const d = document.createElement('div'); d.className = 'qk-at-status' + (kelas ? ' ' + kelas : '');
    d.innerHTML = `<span>${esc(teks)}</span>${aksi ? `<button type="button">${esc(aksi.label)}</button>` : ''}`;
    if (aksi) d.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); tutupHalus(d); aksi.fn(); });
    d.addEventListener('click', (e) => e.stopPropagation());
    Q.el.appendChild(d);
    clearTimeout(Q.uji.tStatus); Q.uji.tStatus = setTimeout(() => tutupHalus(d), ms || 2200);
  }
  function ujiTerapkanMode() {
    Q.el.classList.toggle('uji-samar', Q.uji.mode === 'samar');
    Q.uji.bLalu = []; ujiLukis(true);
  }

  /* ---------- peta kata halaman yang tampil (urutan baca) ---------- */
  function ujiPeta() {
    const U = Q.uji; if (!U || !U.aktif) return;
    // posisi sekarang diingat sebagai (ayat, kata) agar tidak hilang saat halaman digambar ulang
    let ingat = null;
    if (U.W.length) { const i = ujiIndeksDi(U.D); const w = U.W[i]; if (w) ingat = { k: w.k, pos: w.pos, end: w.end, f: w.L ? (U.D - w.c0) / w.L : 0 }; }
    const teks = new Map();
    (Q.tampil || []).forEach((p) => { const d = siapHal.get(p); if (!d) return; for (let L = 1; L <= 15; L++) { const b = d.baris[L]; if (b) b.kata.forEach((x) => teks.set(x.k + '|' + x.pos, x)); } });
    const W = []; let c = 0;
    // uji hafalan saya: hanya ayat dalam rentang yang ditutup & dinilai
    const lat = U.lat;
    if (lat) { ujiLatHitung(); if (ingat) lat.ingat = ingat; else ingat = lat.ingat || null; }
    Q.el.querySelectorAll('.qk-buka .qk-hal .qk-k').forEach((el) => {
      if (lat && !lat.set.has(el.dataset.a)) return;
      const k = el.dataset.a, end = el.classList.contains('end'), pos = end ? 0 : +el.dataset.w;
      const x = end ? null : teks.get(k + '|' + pos);
      const n = x ? normAr(x.im || x.teks) : '';
      const L = end ? 0.9 : Math.max(2, n.length || hurufArab(x ? x.teks : '') || 3);
      const t = x ? String(x.im || x.teks || '').replace(/[\u0610-\u061A\u06D6-\u06ED]/g, '').replace(/\s+/g, ' ').trim() : '';
      W.push({ el, k, pos, end, n, t, c0: c, L }); c += L;
      el.classList.add('uj');
      if (!end && U.salah && U.salah.has(k + '|' + pos)) el.classList.add('salah');
      if (!end && U.tunggu && U.tunggu.has(k + '|' + pos)) el.classList.add('tunggu');
      if (!end && U.ragu && U.ragu.has(k + '|' + pos)) el.classList.add('ragu');
    });
    U.W = W; U.total = c; U.bLalu = []; U.harap = null;
    let P = null;
    if (U.lompat) {
      const j = W.findIndex((w) => w.k === U.lompat.k && (!U.lompat.pos || w.pos === U.lompat.pos));
      if (j >= 0) P = W[j].c0 + (U.lompat.pos ? W[j].L : 0);
      U.lompat = null;
    } else if (U.lanjutHal) { P = 0; U.lanjutHal = false; } else if (ingat) {
      const j = W.findIndex((w) => w.k === ingat.k && w.pos === ingat.pos && w.end === ingat.end);
      if (j >= 0) P = W[j].c0 + ingat.f * W[j].L;
    }
    if (P == null) P = 0;
    U.awal = Math.min(U.awal != null && U.awalHal === Q.hal ? U.awal : P, P);
    U.awalHal = Q.hal;
    U.P = U.D = U.jangkar = P; U.ayatMulaiP = P; U.ayatSuara = 0;
    // kata yang dilompati tetap tertutup selama halaman yang tampil sama
    const sidikHal = (Q.tampil || []).join(',');
    if (U.celahHal !== sidikHal) { U.celah = []; U.celahHal = sidikHal; }
    ujiHarapDari();
    if (U.tebus && !U.tebus.mulaiBaca) ujiPetaTebus();
    ujiLukis(true);
    if (U.tundaSR && U.harap != null && U.jalan && !U.wTahan) { const z = U.tundaSR; U.tundaSR = null; ujiKoreksiHasil(z.e, z.dari); }
  }
  function ujiDiCelah(w) {
    const c = Q.uji.celah; if (!c || !c.length) return false;
    for (let i = 0; i < c.length; i++) if (w.c0 >= c[i].a - 1e-6 && w.c0 + w.L <= c[i].z + 1e-6) return true;
    return false;
  }
  function ujiKataBerikut(i) { const W = Q.uji.W; while (i < W.length && W[i].end) i++; return i < W.length ? i : null; }
  function ujiKataSebelum(i) { const W = Q.uji.W; while (i >= 0 && W[i].end) i--; return i >= 0 ? i : null; }
  /** Kata berikutnya yang harus dibaca (untuk koreksi bacaan) = kata pertama yang belum terlewati penunjuk. */
  function ujiHarapDari() {
    const U = Q.uji, W = U.W; let i = 0;
    while (i < W.length && (W[i].end || W[i].c0 + W[i].L <= U.P + 0.01)) i++;
    U.harap = i < W.length ? i : null;
  }
  function ujiIndeksDi(P) {
    const W = Q.uji.W; let lo = 0, hi = W.length - 1, r = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].c0 <= P + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; }
    return r;
  }
  function ujiAyatDi(P) {
    const U = Q.uji, i = ujiIndeksDi(P), k = U.W[i] && U.W[i].k; if (!k) return null;
    let a = i, z = i;
    while (a > 0 && U.W[a - 1].k === k) a--;
    while (z < U.W.length - 1 && U.W[z + 1].k === k) z++;
    return { k, mulai: U.W[a].c0, akhir: U.W[z].c0 + U.W[z].L, a, z };
  }

  /* ---------- gambar: tiap kata dibuka dari kanan ke kiri mengikuti penunjuk ---------- */
  function ujiLukis(semua) {
    const U = Q.uji, W = U.W, D = U.D, dasar = 0;
    if (!U.bLalu || semua) U.bLalu = [];
    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      let b = w.c0 + w.L <= U.awal + 1e-6 ? 1 : w.L ? (D - w.c0) / w.L : (D >= w.c0 + 0.01 ? 1 : 0);
      if (ujiDiCelah(w)) b = 0;
      b = Math.max(dasar, Math.min(1, b));
      const lama = U.bLalu[i];
      if (lama != null && Math.abs(lama - b) < 0.008 && !(b === 1 && lama !== 1)) continue;
      U.bLalu[i] = b;
      if (b >= 1) { w.el.classList.add('ok'); w.el.style.removeProperty('--b'); }
      else { w.el.classList.remove('ok'); w.el.style.setProperty('--b', b.toFixed(3)); }
    }
  }
  function ujiLangkah(n) {
    const U = Q.uji, dt = Math.min(0.12, Math.max(0, (n - (U.tGerak || n)) / 1000)); U.tGerak = n;
    const beda = U.P - U.D;
    // maju: halus mengikuti; mundur (ayat diulang): sedikit lebih lambat agar terlihat menutup
    U.D += beda * (1 - Math.exp(-dt / (beda < 0 ? 0.16 : U.aiStatus === 'ai' ? 0.2 : 0.12)));
    if (Math.abs(U.P - U.D) < 0.004) U.D = U.P;
    ujiLukis(false);
    if (Q.zoom && Q.zoom.on && Q.zoom.ikut && n - (U.tIkut || 0) > 140) { U.tIkut = n; zmIkut(); }   // ikuti kata yang diucapkan
  }
  function ujiGerak() {
    const U = Q.uji; if (U.raf) return;
    U.tGerak = performance.now();
    const langkah = (n) => {
      U.raf = 0; if (!Q || !Q.uji || !U.aktif) return;
      ujiLangkah(n);
      if (U.D !== U.P) U.raf = requestAnimationFrame(langkah);
    };
    U.raf = requestAnimationFrame(langkah);
  }

  /* ---------- mulai / jeda / selesai ---------- */
  function ujiPesanMik(e) {
    const n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') return 'Mikrofon tidak diizinkan. Klik ikon gembok/mikrofon di bilah alamat → izinkan. Di Mac, cek juga Pengaturan Sistem → Privasi → Mikrofon untuk browser ini.';
    if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Mikrofon tidak ditemukan di perangkat ini.';
    if (n === 'NotReadableError' || n === 'AbortError') return 'Mikrofon sedang dipakai aplikasi lain (mis. Zoom/WhatsApp). Tutup dulu, lalu coba lagi.';
    return 'Mikrofon tidak bisa dipakai' + (n ? ' (' + n + ')' : '') + '.';
  }
  // AudioContext wajib dibuat/dihidupkan langsung di dalam klik; bila dibuat sesudah izin mikrofon, Chrome/Safari menahannya (beku)
  function ujiSiapkanAudio() {
    const U = Q.uji, AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!U.ctx || U.ctx.state === 'closed') { try { U.ctx = new AC(); } catch (e) { U.ctx = null; } }
    if (U.ctx && U.ctx.state === 'suspended') U.ctx.resume().catch(() => {});
    if (U.koreksi) ujiSiapkanGalat();
  }
  /* bunyi peringatan koreksi bacaan */
  const BUNYI_GALAT = 'https://ia601604.us.archive.org/10/items/error-app/error%20app.mp3';
  function ujiSiapkanGalat() {
    const U = Q.uji; if (U.galat) return;
    try { U.galat = new Audio(BUNYI_GALAT); U.galat.preload = 'auto'; U.galat.volume = 0.85; U.galat.load(); } catch (e) { U.galat = null; }
  }
  function ujiBunyiGalat() {
    const U = Q.uji; ujiSiapkanGalat(); if (!U.galat) return;
    try { U.galat.currentTime = 0; const j = U.galat.play(); if (j && j.catch) j.catch(() => {}); } catch (e) {}
  }
  async function ujiMulai() {
    const U = Q.uji;
    if (U.memulai) return;
    berhenti(true); tutupMenu(); tutupLembar && tutupLembar(true); pbTutup();
    if (!U.sim) {
      if (!window.isSecureContext) return ujiStatus('Mikrofon hanya bisa dipakai di alamat https:// atau localhost.', 5200);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return ujiStatus('Browser ini tidak mendukung mikrofon.', 4200);
      ujiSiapkanAudio();
      U.memulai = true; U.tombol.dataset.st = 'cari'; U.tombol.classList.remove('pudar'); clearTimeout(U.tPudar);
      ujiStatus('Meminta izin mikrofon…', 60000);
      const lama = setTimeout(() => { if (U.memulai) ujiStatus('Menunggu izin mikrofon — pilih “Izinkan” pada jendela izin browser (biasanya di dekat bilah alamat).', 60000); }, 4000);
      try { await ujiMik(); }
      catch (e) { U.memulai = false; clearTimeout(lama); delete U.tombol.dataset.st; ujiJadwalPudar(); if (U.tebus) ujiTebusAkhir(false, 'mik', { pesan: ujiPesanMik(e) }); return ujiStatus(ujiPesanMik(e), 7000); }
      U.memulai = false; clearTimeout(lama);
    }
    U.aktif = true; U.awal = null; U.awalHal = null; U.terkunci = false; U.suaraMs = 0; U.anchors = 0;
    U.celah = []; U.celahHal = null; U.salah = new Set(); U.tunggu = new Set(); U.ragu = new Set(); U.vSesi = (U.vSesi || 0) + 1; U.vAntre = 0; U.vLog = []; U.vJobs = []; U.jmlSalah = 0; U.kPakai = []; U.harap = null; U.yakin = false;
    // sisa kata dari sesi mic sebelumnya dibuang → posisi dicari ulang dari bacaan yang baru
    U.finals = []; U.dengarAkhir = ''; U.kataLalu = null; U.gagal = 0; U.simR = []; U.cariLagi = null; U.asing = 0;
    Q.el.classList.add('uji'); ujiTerapkanMode();
    ujiPeta();
    // mulai dari ayat yang dipilih (bila ada), selain itu dari kata pertama halaman
    if (Q.dipilih) { const j = U.W.findIndex((w) => w.k === Q.dipilih); if (j >= 0) { U.P = U.D = U.awal = U.jangkar = U.ayatMulaiP = U.W[j].c0; } Q.dipilih = null; tandaiSemua(); }
    if (U.tebus) { Q.dipilih = null; tandaiSemua(); U.terkunci = true; U.yakin = true; ujiPetaTebus(); ujiTebusPita(); }
    if (U.lat) { U.terkunci = true; U.yakin = true; ujiLatPita(); }   // titik awal sudah pasti: ayat awal rentang
    ujiLukis(true);
    ujiLanjut(true);
  }
  async function ujiMik() {
    const U = Q.uji;
    if (U.s && U.s.stream && U.s.stream.active) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: U.tebus ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!U.ctx || U.ctx.state === 'closed') U.ctx = new AC();
    const ctx = U.ctx;
    const an = ctx.createAnalyser(); an.fftSize = 1024;
    const src = ctx.createMediaStreamSource(stream); src.connect(an);
    // ± 16 detik suara terakhir disimpan di memori (tidak dikirim ke mana pun) untuk didengar ulang pemeriksa di perangkat
    let ring = null;
    try {
      if (ctx.createScriptProcessor) {
        const sp = ctx.createScriptProcessor(2048, 1, 1), nol = ctx.createGain(); nol.gain.value = 0;
        ring = { buf: new Float32Array(Math.ceil(ctx.sampleRate * 26)), n: 0, sr: ctx.sampleRate, sp };
        sp.onaudioprocess = (e) => { const d = e.inputBuffer.getChannelData(0), b = ring.buf, L = b.length; for (let i = 0; i < d.length; i++) b[(ring.n + i) % L] = d[i]; ring.n += d.length; };
        src.connect(sp); sp.connect(nol); nol.connect(ctx.destination);
      }
    } catch (e) { ring = null; }
    U.s = { stream, ctx, an, ring, buf: new Float32Array(an.fftSize) };
  }
  function ujiLanjut(awal) {
    const U = Q.uji; if (!U.aktif) return;
    if (!U.sim) ujiSiapkanAudio();
    const go = async () => {
      if (!U.sim) {
        try { await ujiMik(); } catch (e) { return ujiStatus(ujiPesanMik(e), 6000); }
        if (U.s.ctx.state === 'suspended') {
          // jangan menunggu selamanya: bila browser masih menahan suara, hidupkan pada sentuhan berikutnya
          await Promise.race([U.s.ctx.resume().catch(() => {}), tunda(700)]);
          if (U.s.ctx.state === 'suspended') {
            const bangunkan = () => { if (Q && Q.uji && Q.uji.s) Q.uji.s.ctx.resume().catch(() => {}); };
            document.addEventListener('pointerdown', bangunkan, { once: true, capture: true });
          }
        }
      }
      U.finals = []; U.dengarAkhir = ''; U.kataLalu = null; U.kPakai = []; U.tundaSR = null;   // jeda → lanjut: hasil pengenal suara lama tidak dipakai lagi
      U.wTahan = null; U.wSesi = (U.wSesi || 0) + 1; U.wSibuk = false; U.wSuara = false; U.tWLalu = 0;
      U.jalan = true; U.tKataAkhir = performance.now(); U.suaraTanpaHasil = 0; U.aiDiamInfo = false; U.kalibrasi = U.floor ? 0.4 : 1.2; U.kal = []; U.diamMs = 1000; U.lev = 0; U.tLalu = performance.now();
      clearInterval(U.detak); U.detak = setInterval(ujiDetak, 50);
      U.tombol.dataset.st = 'cari'; U.tombol.classList.remove('pudar'); clearTimeout(U.tPudar);
      U.tombol.querySelector('.inti').innerHTML = ik('mik');
      ujiAiMulai(); U.netLalu = ujiNet();
      if (U.koreksi || U.aiStatus !== 'ai') ujiWSiapkan();
      if (U.tebus) { ujiTebusRekam(); if (awal) { ujiStatus('Bacakan ' + U.tebus.label + ' dari hafalan · jangan berhenti lebih dari 10 detik', 4200); return; } }
      ujiStatus(awal ? (U.aiStatus === 'ai' ? (U.koreksi ? 'Diam sebentar… lalu mulai membaca · koreksi bacaan aktif' : 'Diam sebentar… lalu mulai membaca') : 'Diam sebentar… lalu mulai membaca (internet putus · mengikuti suara)') : 'Dilanjutkan', 1800);
    };
    go();
  }
  function ujiJeda() {
    const U = Q.uji; U.jalan = false; clearInterval(U.detak); ujiAiBerhenti(); U.wTahan = null; U.wSesi = (U.wSesi || 0) + 1;
    // mikrofon dilepas, tetapi mesin suara hanya diistirahatkan (bukan ditutup) agar "Lanjut" tidak tertahan browser
    if (U.s) { try { U.s.stream.getTracks().forEach((t) => t.stop()); if (U.s.ring) { U.s.ring.sp.onaudioprocess = null; U.s.ring.sp.disconnect(); } U.s.ctx.suspend().catch(() => {}); } catch (e) {} U.s = null; }
    U.tombol.dataset.st = 'jeda'; U.tombol.style.setProperty('--lv', 0);
    U.tombol.querySelector('.inti').innerHTML = ik('jeda');
    ujiStatus('Dijeda · tekan lama tombol untuk lanjut', 2200);
  }
  function ujiSelesai(diam) {
    const U = Q.uji; if (!U) return;
    if (U.tebus && !U.tebus.selesai) { ujiTebusAkhir(false, 'batal'); return; }
    const dibaca = U.W.filter((w) => !w.end && w.c0 + w.L <= U.P + 0.01 && w.c0 + w.L > (U.awal || 0) && !ujiDiCelah(w)).length;
    const salah = U.jmlSalah || 0;
    if (U.jalan) ujiJeda();
    U.aktif = false; cancelAnimationFrame(U.raf); U.raf = 0;
    Q.el.classList.remove('uji', 'uji-samar');
    Q.el.querySelectorAll('.qk-k.uj').forEach((x) => { x.classList.remove('uj', 'ok', 'salah'); x.style.removeProperty('--b'); });
    U.W = []; delete U.tombol.dataset.st; U.tombol.querySelector('.inti').innerHTML = ik('mik'); ujiJadwalPudar();
    U.celah = []; U.salah = new Set(); U.tunggu = new Set(); U.ragu = new Set(); U.vSesi = (U.vSesi || 0) + 1; U.vAntre = 0; U.vLog = []; U.vJobs = []; U.jmlSalah = 0;
    if (U.lat) ujiLatBersih();
    if (!diam) ujiStatus(`Uji selesai · ${dibaca} kata dibaca` + (salah ? ` · ${salah} kata salah` : ''), salah ? 4200 : 2600);
  }

  /* ---------- lapisan 1: keras-pelan suara (tanpa AI) ---------- */
  const BATAS_TANPA_KATA = 30000;
  function ujiDetak() {
    const U = Q && Q.uji; if (!U || !U.jalan) return;
    const now = performance.now(), dt = Math.min(0.2, (now - U.tLalu) / 1000); U.tLalu = now;
    let rms = 0;
    if (U.sim) rms = U.simLevel || 0;
    else if (U.s) { const b = U.s.buf; U.s.an.getFloatTimeDomainData(b); let t = 0; for (let i = 0; i < b.length; i++) t += b[i] * b[i]; rms = Math.sqrt(t / b.length); }
    if (U.kalibrasi > 0) {
      U.kal.push(rms); U.kalibrasi -= dt;
      if (U.kalibrasi <= 0) { const s = U.kal.slice().sort((a, b) => a - b); U.floor = Math.max(0.0015, s[Math.floor(s.length * 0.6)] || 0.002); U.tombol.dataset.st = 'dengar'; }
      return;
    }
    U.lev = U.lev * 0.55 + rms * 0.45;
    const ambang = U.floor * 2.6 + 0.004;
    const suara = U.lev > ambang;
    if (suara) { U.diamMs = 0; U.suaraMs += dt * 1000; U.ayatSuara += dt; U.jedaDitangani = false; U.suaraTanpaHasil = (U.suaraTanpaHasil || 0) + dt * 1000; } else U.diamMs += dt * 1000;
    const bersuara = suara || U.diamMs < 170;
    // denyut tombol: 0 (diam) saat hening, membesar mengikuti kerasnya suara
    U.tombol.style.setProperty('--lv', Math.max(0, Math.min(1, (U.lev - ambang * 0.8) / (ambang * 4))).toFixed(2));
    // AI aktif: kata dibuka HANYA setelah dibaca & dikenali (ujiJangkar) — animasi tidak boleh mendahului pembaca.
    // Bila pengenal suara lama tak memberi hasil padahal ada suara (± 7 dtk), sementara beralih mengikuti suara.
    // pemeriksa di perangkat siap → tidak pernah beralih mengikuti suara: kata tetap dibuka setelah dikenali
    const wBisa = ujiWBisa();
    const aiIkut = U.aiStatus === 'ai' && ((U.suaraTanpaHasil || 0) < 7000 || wBisa);
    const kor = ujiKoreksiAktif();   // koreksi bacaan: penunjuk hanya maju oleh kata yang benar
    // 30 detik tanpa kata ayat yang dikenali (atau diam terus) → mikrofon diputus otomatis
    // (dengan AI hanya kata yang dikenali yang dihitung; tanpa AI/offline, suara bacaan = masih membaca)
    if (U.aiStatus !== 'ai' && suara) U.tKataAkhir = now;
    if (U.tebus && !U.tebus.selesai) {
      const T = U.tebus;
      if (suara) { T.bersuara = true; U.tKataAkhir = now; }   // masih membaca → mikrofon tidak diputus otomatis
      if (U.diamMs >= (T.bersuara ? TEBUS_DIAM : TEBUS_DIAM * 2)) { ujiTebusAkhir(false, 'diam'); return; }
      if (T.rekMulai && Date.now() - T.rekMulai > PB_MAKS * 1000) { ujiTebusAkhir(false, 'waktu'); return; }
      if (!T.mulaiBaca && T.bersuara && T.c0 != null && U.P > T.c0 + 1) { const w = U.W[ujiIndeksDi(U.P)]; if (w && T.ayat.includes(w.k)) T.mulaiBaca = true; }
      const z = U.W.findIndex((w) => w.end && w.k === T.akhir);
      if (z >= 0 && U.D >= U.W[z].c0 - 0.02 && !T.lulusNanti) { T.lulusNanti = true; ujiTebusAkhir(true, null, null, 900); return; }
    }
    if (U.lat && ujiLatDetak()) return;
    if (now - (U.tKataAkhir || now) >= BATAS_TANPA_KATA) {
      ujiSelesai(true);
      ujiStatus('Mikrofon dimatikan otomatis · 30 detik tanpa bacaan yang dikenali', 4200);
      return;
    }
    if (U.aiStatus === 'ai' && !aiIkut && !U.aiDiamInfo) { U.aiDiamInfo = true; ujiStatus(kor ? 'Bacaan belum dikenali · ulangi sedikit lebih jelas' : (ujiNet() === 'lemah' ? 'Internet lemah · sementara mengikuti suara' : 'Bacaan belum dikenali · sementara mengikuti suara'), 2600); }
    U.tombol.dataset.st = (aiIkut && !U.terkunci && U.suaraMs > 300) || U.wTahan ? 'cari' : 'dengar';
    if (wBisa && U.aiStatus === 'ai' && !U.wSibuk && !U.wTahan) {
      if (suara) U.wSuara = true;
      const lalu = now - (U.tWLalu || 0);
      // pemeriksa di perangkat satu-satunya pengenal: didengar saat jeda napas, atau tiap ± 2 detik saat terus membaca
      if (U.wSumber) { if (U.wSuara && ((!suara && U.diamMs >= 280) || lalu > 2200)) { U.wSuara = suara; ujiWAlir('alir'); } }
      // pengenal browser lama tak memberi hasil padahal ada suara → pemeriksa di perangkat mengejar
      else if ((U.suaraTanpaHasil || 0) > 2500 && lalu > 2500) ujiWAlir('kejar');
    }
    if (bersuara && !aiIkut && !kor) U.P = Math.min(U.total, U.P + U.rate * dt);
    if (!aiIkut && !kor && !suara && U.diamMs > 450 && !U.jedaDitangani) { U.jedaDitangani = true; ujiJedaAyat(); }
    // akhir halaman → lanjut ke halaman berikutnya (kecuali dikunci)
    if (U.D >= U.total - 0.05 && U.total > 0 && U.kunciHal && !U.akhirKunci) { U.akhirKunci = true; ujiStatus(Q.tampil.length > 1 ? 'Akhir 2 halaman yang dikunci' : 'Akhir halaman yang dikunci', 2600); }
    if (U.D < U.total - 1) U.akhirKunci = false;
    if (U.D >= U.total - 0.05 && U.total > 0 && !U.kunciHal && !U.pindahHal && !(U.lat && U.W.some((w) => w.k === U.lat.akhir)) && Q.tampil && Q.tampil[Q.tampil.length - 1] < TOTAL_HAL) {
      U.pindahHal = true; U.lanjutHal = true; U.awal = 0; U.awalHal = null;
      setTimeout(() => { if (Q && Q.uji && Q.uji.aktif) balik(1); setTimeout(() => { if (Q && Q.uji) Q.uji.pindahHal = false; }, 1500); }, 350);
    }
    if (U.P !== U.D) { if (U.raf && now - U.tGerak > 140) ujiLangkah(now); ujiGerak(); }
  }
  function ujiJedaAyat() {
    const U = Q.uji, ay = ujiAyatDi(Math.max(0, U.P - 0.01)); if (!ay) return;
    const isi = ay.akhir - ay.mulai; if (isi <= 0) return;
    const capai = (U.P - ay.mulai) / isi;
    if (capai >= 0.62 && capai < 1) {
      // jeda di akhir ayat: rapikan ke akhir ayat & pelajari tempo pembaca
      if (U.ayatSuara > 0.8) { const r = (ay.akhir - U.ayatMulaiP) / U.ayatSuara; if (r > 2 && r < 25) U.rate = Math.max(3, Math.min(18, U.rate * 0.65 + r * 0.35)); }
      U.P = ay.akhir; U.jangkar = Math.max(U.jangkar, ay.akhir); U.ayatMulaiP = ay.akhir; U.ayatSuara = 0; ujiGerak();
    } else if (capai >= 1) { U.ayatMulaiP = U.P; U.ayatSuara = 0; }
  }

  /* ---------- lapisan 2: pengenal suara browser (AI gratis) ---------- */
  function ujiAiStatus(st) {
    const U = Q.uji, lama = U.aiStatus, wLama = U.wSumber;
    if (st !== 'ai' && ujiWBisa()) { U.wSumber = true; st = 'ai'; }
    U.aiStatus = st;
    if (U.jalan && U.wSumber && !wLama) { ujiStatus('Pengenal bacaan di perangkat aktif · kata dibuka setelah dibaca', 2600); return; }
    if (lama && lama !== st && U.jalan) {
      if (st === 'tidak') ujiStatus('Pengenal bacaan tidak tersedia · kata dibuka mengikuti suara', 2600);
      else ujiNetBerubah();
    }
  }
  /** Jenis perangkat untuk pengenal suara: android | ios | laptop. */
  function srJenis() {
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'android';
    if (/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    return 'laptop';
  }
  /* ---------- panel diagnosa pengenal suara (aktif dengan ?diag=1, matikan dengan ?diag=0) ---------- */
  const SRD = { on: false, el: null, jenis: '', terus: true, sesi: 0, putus: 0, tPutus: 0, celahN: 0, celahJml: 0, celahAkhir: 0, hasil: 0, final: 0, galat: '-', teks: '' };
  try {
    const q = new URLSearchParams(location.search).get('diag');
    if (q === '1') localStorage.setItem('kekal-diag', '1'); else if (q === '0') localStorage.removeItem('kekal-diag');
    SRD.on = localStorage.getItem('kekal-diag') === '1';
  } catch (e) {}
  function srDiag(ev, x) {
    if (!SRD.on) return;
    const t = performance.now();
    if (ev === 'mulai') { SRD.sesi++; SRD.jenis = x.jenis; SRD.terus = x.terus; }
    else if (ev === 'dengar') { if (SRD.tPutus) { SRD.celahAkhir = Math.round(t - SRD.tPutus); SRD.celahJml += SRD.celahAkhir; SRD.celahN++; SRD.tPutus = 0; } }
    else if (ev === 'putus') { SRD.putus++; SRD.tPutus = t; }
    else if (ev === 'galat') SRD.galat = x;
    else if (ev === 'hasil') {
      SRD.hasil++;
      for (let i = x.resultIndex; i < x.results.length; i++) if (x.results[i].isFinal) SRD.final++;
      const r = x.results[x.results.length - 1]; if (r) SRD.teks = r[0].transcript.trim().slice(-48);
    }
    if (!SRD.el) {
      SRD.el = document.createElement('div');
      SRD.el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483000;max-width:calc(100vw - 12px);padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.78);color:#fff;font:11px/1.45 ui-monospace,Menlo,monospace;pointer-events:none;white-space:pre-wrap';
      document.body.appendChild(SRD.el);
    }
    const rata = SRD.celahN ? Math.round(SRD.celahJml / SRD.celahN) : 0;
    SRD.el.textContent = `Pengenal: ${SRD.jenis} · dengar terus: ${SRD.terus ? 'ya' : 'tidak'}\nSesi: ${SRD.sesi} · terputus: ${SRD.putus} · celah: ${SRD.celahAkhir} ms (rata ${rata})\nHasil: ${SRD.hasil} (final ${SRD.final}) · galat: ${SRD.galat}\n${SRD.teks}`;
  }
  /** Sesi pengenal berakhir sebelum kata terakhir dipastikan → kata itu tetap dipakai (tidak hilang di celah nyala ulang). */
  function ujiSrTutup(U, sr) {
    const e = sr._akhir; if (!e || !e.results || !e.results.length) return;
    const n = e.results.length, akhir = e.results[n - 1]; if (akhir.isFinal) return;
    let i0 = n - 1; while (i0 > 0 && !e.results[i0 - 1].isFinal) i0--;
    const hasil = [];
    for (let i = 0; i < n; i++) { const r = [{ transcript: e.results[i][0].transcript }]; r.isFinal = true; hasil.push(r); }
    const palsu = { resultIndex: i0, results: hasil };
    try {
      if (ujiKoreksiAktif()) { U.srAkhir = palsu; ujiKoreksiHasil(palsu); }
      else { for (let i = i0; i < n; i++) U.finals = U.finals.concat(hasil[i][0].transcript.split(/\s+/)).slice(-12); ujiDengar(U.finals.join(' ')); }
    } catch (x) {}
  }
  function ujiAiMulai(ulang) {
    const U = Q.uji;
    if (U.sim) { U.kPakai = []; U.simR = []; if (U.simAi !== false && navigator.onLine) U.wSumber = false; ujiAiStatus(U.simAi === false ? 'tidak' : navigator.onLine ? 'ai' : 'offline'); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return ujiAiStatus('tidak');
    if (!navigator.onLine) return ujiAiStatus('offline');
    if (U.sr) return;
    // Android: mode "dengar terus" mengulang kata yang sudah final di setiap hasil → dipakai per kalimat lalu langsung dinyalakan ulang
    const jenis = srJenis();
    const sr = new SR(); sr.lang = 'ar-SA'; sr.continuous = jenis !== 'android'; sr.interimResults = true; sr.maxAlternatives = 1;
    sr.onresult = (e) => { sr._akhir = e; srDiag('hasil', e); ujiHasilSR(e); };
    sr.onaudiostart = () => srDiag('dengar');
    sr.onerror = (e) => {
      srDiag('galat', e.error);
      if (e.error === 'network') { U.sr = null; ujiAiStatus('offline'); }
      else if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture' || e.error === 'language-not-supported') { U.srMati = true; ujiAiStatus('tidak'); }
    };
    sr.onend = () => {
      if (U.sr === sr) U.sr = null;
      srDiag('putus');
      // pengenal berhenti berkala (Android tiap kalimat, iPhone tiap jeda panjang) → kata terakhir dipakai, lalu langsung dinyalakan lagi
      if (Q && Q.uji === U && U.jalan && !U.srMati && navigator.onLine) {
        ujiSrTutup(U, sr);
        setTimeout(() => { if (Q && Q.uji === U && U.jalan && !U.sr) ujiAiMulai(true); }, 40);
      }
    };
    try {
      sr.start(); U.sr = sr; U.kPakai = []; U.kataLalu = null; U.wSumber = false; U.srCoba = 0; ujiAiStatus('ai');
      srDiag('mulai', { jenis, terus: sr.continuous });
    } catch (e) {
      // nyala ulang terlalu cepat bisa ditolak browser → dicoba lagi sebentar kemudian
      if (ulang && (U.srCoba = (U.srCoba || 0) + 1) <= 4) setTimeout(() => { if (Q && Q.uji === U && U.jalan && !U.sr) ujiAiMulai(true); }, 250 * U.srCoba);
      else ujiAiStatus('tidak');
    }
  }
  function ujiHasilSR(e) {
    const U = Q && Q.uji; if (!U || !U.jalan) return;
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) U.finals = U.finals.concat(t.split(/\s+/)).slice(-12); else interim += ' ' + t;
    }
    const sebelum = U.yakin; U.srAkhir = e;
    if (ujiKoreksiAktif()) return ujiKoreksiHasil(e);
    ujiDengar(U.finals.join(' ') + ' ' + interim);
    // titik awal baru ditemukan → kata yang sudah terdengar tidak dinilai ulang oleh koreksi
    if (U.koreksi && !sebelum && U.yakin) ujiTandaiTerpakai(e);
  }
  function ujiTandaiTerpakai(e) {
    const U = Q.uji; if (!e) return;
    for (let i = 0; i < e.results.length; i++) {
      const n = ujiPecahKata(e.results[i][0].transcript).length;
      U.kPakai[i] = e.results[i].isFinal ? n : Math.max(0, n - 1);
    }
  }

  /* ---------- koreksi bacaan: dicocokkan kata demi kata, tidak loncat ---------- */
  const ujiPecahKata = (t) => String(t).split(/\s+/).map(normAr).filter(Boolean);
  const PEMBUKA = new Set(['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم', 'بسم', 'الله', 'الرحمن', 'الرحيم', 'السميع', 'العليم'].map(normAr));
  // kemiripan 1 kata (0–1): awalan و / ف / ال dilepas karena pengenal suara sering menambah/menghilangkannya;
  // huruf awal sama + huruf kedua/akhir sama dihitung cukup mirip (0,7)
  const intiKata = (x) => { let t = x; if (t.length > 3 && /^[وف]/.test(t)) t = t.slice(1); if (t.length > 3 && t.startsWith('ال')) t = t.slice(2); return t; };
  function skK(x, y) {
    if (!x || !y) return 0;
    const a = intiKata(x), b = intiKata(y);
    let s = Math.max(mirip(x, y), mirip(a, b));
    if (s < 0.7 && a && b && Math.abs(a.length - b.length) <= 3) {
      const awal = a[0] === b[0], kedua = a.length > 1 && a[1] === b[1], ujung = a[a.length - 1] === b[b.length - 1];
      if ((awal && (kedua || ujung)) || (ujung && a.length > 2 && b.length > 2 && a[a.length - 2] === b[b.length - 2])) s = 0.7;
    }
    return s;
  }
  // koreksi baru menilai setelah posisi bacaan PASTI (≥ 4 kata berturut-turut cocok); sebelum itu sama persis dengan mode tanpa koreksi
  function ujiKoreksiAktif() { const U = Q.uji; return !!(U.koreksi && U.aiStatus === 'ai' && U.terkunci && U.yakin); }
  /** Masih mencari posisi bacaan (baru mulai / belum pasti) → boleh pindah tempat & halaman, belum ada yang disalahkan. */
  function ujiMasihMencari() { const U = Q.uji; return !U.terkunci || !U.yakin; }
  function ujiKoreksiHasil(e, dari) {
    const U = Q.uji; U.suaraTanpaHasil = 0; U.aiDiamInfo = false;
    for (let i = dari != null ? dari : e.resultIndex; i < e.results.length; i++) {
      // uji tebusan: akhir halaman tercapai, rentang belum selesai → tunggu halaman berikutnya tampil
      if (((U.tebus || U.lat) && U.harap == null) || U.wTahan) { U.tundaSR = { e, dari: U.tundaSR ? Math.min(U.tundaSR.dari, i) : i }; return; }
      const r = e.results[i], kata = ujiPecahKata(r[0].transcript); U.iKini = i;
      // hasil sementara: kata terakhir masih bisa berubah → ditunggu (kata dibuka hanya setelah benar-benar dibaca)
      let p = U.kPakai[i] || 0; const batas = r.isFinal ? kata.length : kata.length - 1;
      while (p < batas) { const h = ujiKoreksiKata(kata, p, r.isFinal); if (!h) break; p += h; }
      // kata yang sedang diucapkan langsung dibuka bila sudah jelas cocok (setempo dengan mode tanpa koreksi);
      // yang belum jelas tetap ditunggu — tidak pernah disalahkan dari hasil sementara
      if (!r.isFinal && p === kata.length - 1 && ujiKoreksiCepat(kata, p)) p++;
      U.kPakai[i] = Math.max(U.kPakai[i] || 0, p);
    }
  }
  /**
   * Koreksi bacaan — dinilai per pasangan 2 kata dan tetap di ayat yang sedang dibaca:
   * kata ini dibandingkan dengan kata yang ditunggu, bersama kata sebelum/sesudahnya (2 kata).
   * Loncat paling jauh 2 kata (kata terlewat). Bacaan ayat/surah lain ditolak & dianggap salah.
   * Hasil = jumlah kata terdengar yang dipakai (0 = tunggu hasil akhir).
   */
  function ujiKoreksiKata(kata, p, akhir) {
    const U = Q.uji, W = U.W, x = kata[p], h = U.harap;
    if (h == null || !W[h]) return U.tebus || U.lat ? 0 : 1;
    const xp = p > 0 ? kata[p - 1] : U.kataLalu, xn = p + 1 < kata.length ? kata[p + 1] : null;
    const hs = ujiKataSebelum(h - 1), h2 = ujiKataBerikut(h + 1);
    const pakai = (n, akhirKata) => { U.kataLalu = akhirKata || x; U.asing = 0; return n; };
    const s = skK(x, W[h].n);
    const pasL = xp && hs != null ? (skK(xp, W[hs].n) + s) / 2 : 0;     // (kata sebelumnya, kata ini)
    const pasD = xn && h2 != null ? (s + skK(xn, W[h2].n)) / 2 : 0;     // (kata ini, kata sesudahnya)
    if (s >= 0.75 || (s >= 0.45 && Math.max(pasL, pasD) >= 0.7)) {
      const tp = U.tKataAkhir; ujiKoreksiBenar(h);
      // diterima karena pasangan kata saja (kemiripan lemah) → dipastikan pemeriksa di latar
      if (s < 0.75 && ujiVBisa() && !U.tebus) ujiVJadwal({ jenis: 'lemah', cek: [h], sesudah: h2, tPrev: tp });
      return pakai(1);
    }
    if (h2 != null && skK(x, W[h].n + W[h2].n) >= 0.75) { ujiKoreksiBenar(h); ujiKoreksiBenar(h2); return pakai(1); }   // 2 kata terdengar menyatu
    if (xn && skK(x + xn, W[h].n) >= 0.75) { ujiKoreksiBenar(h); return pakai(2, xn); }                            // 1 kata terdengar terpecah
    // mengulang kata yang sudah dibaca (sampai ± 8 kata ke belakang, mis. mengulang potongan ayat) → bukan kesalahan
    for (let q = hs, d = 0; q != null && d < 8; q = ujiKataSebelum(q - 1), d++) if (skK(x, W[q].n) >= 0.75) return pakai(1);
    if (PEMBUKA.has(x) && (hs == null || W[hs].k !== W[h].k)) return pakai(1);                                     // ta'awudz / basmalah di awal ayat
    if (!akhir) return 0;
    if (x.length <= 1) return pakai(1);
    if (performance.now() - (U.tGalat || 0) < 1300) return pakai(1);                                               // gema bunyi peringatan
    // kata terlewat: paling jauh 2 kata ke depan, dan harus didukung pasangan 2 kata
    for (let d = 1, i = h2; d <= 2 && i != null; d++, i = ujiKataBerikut(i + 1)) {
      const si = skK(x, W[i].n), i2 = ujiKataBerikut(i + 1);
      const pas = xn && i2 != null ? (si + skK(xn, W[i2].n)) / 2 : si;
      if (si >= 0.8 && (d === 1 || pas >= 0.75)) {
        const lewat = []; for (let q = h; q != null && q < i; q = ujiKataBerikut(q + 1)) lewat.push(q);
        const tolak = () => { lewat.forEach((q) => ujiKoreksiSalah(q, 'lewat')); ujiKoreksiBenar(i); U.asing = 0; };
        // pemeriksa di perangkat siap → kata terlewat ditahan (tetap tertutup), bacaan jalan terus;
        // pemeriksa memverifikasi di latar; merah hanya bila suara terbukti tidak memuat kata itu
        if (ujiVBisa() && !U.tebus) { const tp = U.tKataAkhir; ujiVTunda(lewat); ujiKoreksiBenar(i); ujiVJadwal({ jenis: 'lewat', cek: lewat, sesudah: i, tPrev: tp }); return pakai(1); }
        if (ujiWBisa() && !U.tebus) return ujiWTahan({ cek: lewat, tolak, p, x, n: kata.length });
        // tanpa pemeriksa: kata pendek (مِن، فِي، مَا …) sering tidak ditangkap pengenal browser → tidak disalahkan
        if (lewat.every((q) => U.W[q].n.length <= 3)) { lewat.forEach((q) => ujiKoreksiBenar(q)); ujiKoreksiBenar(i); return pakai(1); }
        tolak(); return pakai(1);
      }
    }
    // kata asing: 1 kata saja (gema, kata terpecah, suara lain) diabaikan — kata berikutnya BELUM dianggap salah.
    // Baru dianggap salah bila desainer jelas mengucapkan sesuatu yang lain (≥ 2 kata asing berturut-turut).
    U.asing = (U.asing || 0) + 1; U.kataLalu = x;
    if (U.asing < 2) return 1;
    const sebab = ujiAyatLain(xp, x, xn, h);
    // "ayat lain" yang ternyata KELANJUTAN bacaan (penanda tertinggal karena pengenal browser melewatkan kata):
    // kata di antaranya ditahan & diverifikasi di latar, bacaan tetap berjalan; yang ditolak hanya loncat jauh / mundur
    if (sebab && ujiVBisa() && !U.tebus) {
      const j = ujiAyatLainI(xp, x, xn, h);
      const gap = []; if (j != null && j > h) for (let q = h; q != null && q < j; q = ujiKataBerikut(q + 1)) gap.push(q);
      if (j != null && j > h && gap.length && gap.length <= 12) {
        const tp = U.tKataAkhir; U.asing = 0; U.kataLalu = x;
        ujiVTunda(gap); ujiKoreksiBenar(j); ujiVJadwal({ jenis: 'lewat', cek: gap, sesudah: j, tPrev: tp });
        return 1;
      }
    }
    if (ujiVBisa() && !U.tebus && !sebab) {
      // pengenal browser salah dengar? → kata ditunggu diverifikasi di latar; tidak ada yang ditahan
      U.asing = 0;
      const kunci = W[h].k + '|' + W[h].pos;
      if (U.vAsing !== kunci) { U.vAsing = kunci; ujiVJadwal({ jenis: 'asing', cek: [h], sesudah: h2, sebab, tPrev: U.tKataAkhir }); }
      return 1;
    }
    if (ujiWBisa() && !U.tebus) return ujiWTahan({ cek: [h], tolak: () => { U.asing = 0; ujiKoreksiSalah(h, sebab); }, p, x, n: kata.length });
    U.asing = 0;
    ujiKoreksiSalah(h, sebab); return 1;
  }

  /* ---------- verifikasi paksa (1.0.25): "apakah kata yang seharusnya ini terucap?" ----------
   * Model dipaksa membaca teks mushaf di sekitar kata yang diperiksa:
   *   A = (… kata itu + kata sesudahnya) dibanding (… kata sesudahnya saja)   → peka terhadap kata yang dilewati
   *   B = (… kata itu) dibanding (… kata sesudahnya saja)                    → tidak terganggu bila ujung suara belum terekam
   * Terbaca bila A ≥ -2. Merah HANYA bila A ≤ -6 dan B < 5 (keduanya sepakat). Selain itu ragu (kuning, tidak disalahkan).
   * Berjalan di latar (pekerja), kata lain tetap terbuka mengikuti suara. */
  const V_BACA = -2, V_SALAH = -6, V_B = 5;
  const ujiVBisa = () => ujiWBisa() && !!(pbMesin && pbMesin.skor);
  const ujiVKunci = (q) => { const w = Q.uji.W[q]; return w.k + '|' + w.pos; };
  function ujiVEl(kunci) { const [k, pos] = kunci.split('|'); return Q.el.querySelector(`.qk-buka .qk-k[data-a="${k}"][data-w="${pos}"]`); }
  function ujiVTunda(daftar) {
    const U = Q.uji, sesi = U.vSesi, kunci = daftar.map(ujiVKunci);
    kunci.forEach((kk, i) => { U.tunggu.add(kk); U.W[daftar[i]].el.classList.add('tunggu'); });
    // bacaan tidak boleh terasa tersendat: paling lama 6 dtk tertutup, sesudah itu ditampilkan
    setTimeout(() => { if (Q && Q.uji === U && U.vSesi === sesi) kunci.forEach((kk) => { if (U.tunggu.has(kk)) ujiVLepas(kk); }); }, 6000);
  }
  function ujiVLepas(kunci, ragu) {
    const U = Q.uji; U.tunggu.delete(kunci);
    const el = ujiVEl(kunci); if (el) el.classList.remove('tunggu');
    if (ragu) { U.ragu.add(kunci); if (el) el.classList.add('ragu'); }
  }
  function ujiVJadwal(o) {
    const U = Q.uji;
    // tanpa kata sesudahnya perbandingan tidak adil (teks lebih pendek selalu menang) → tidak dinilai
    if (o.sesudah == null && o.jenis !== 'lewat') return;
    // antrean penuh → kata berkemiripan lemah tidak diperiksa (pemeriksa tidak boleh tertinggal jauh dari bacaan)
    if (o.jenis === 'lemah' && (U.vAntre || 0) >= 2) return;
    U.vAntre = (U.vAntre || 0) + 1;
    // disimpan sebagai kunci (ayat|kata) agar tetap berlaku walau halaman digambar ulang
    const W0 = U.W;
    o.sesi = U.vSesi; o.kunci = o.cek.map(ujiVKunci); o.t0 = performance.now();
    // kata sebelumnya (± 12) beserta tanda awal ayat: suara biasanya dimulai sesudah jeda di akhir ayat / waqaf
    const blk = [], awalAy = [];
    for (let q = ujiKataSebelum(o.cek[0] - 1); q != null && blk.length < 12; q = ujiKataSebelum(q - 1)) { blk.push(ujiVKunci(q)); awalAy.push(q === 0 || !!(W0[q - 1] && W0[q - 1].end)); }
    o.kBlk = blk; o.awalAy = awalAy; o.kSes = o.sesudah != null ? ujiVKunci(o.sesudah) : null;
    if (U.sim) U.vJobs = (U.vJobs || []).concat(o).slice(-6);   // hanya untuk pengujian
    // kata sesudahnya ikut terekam utuh (± 1 dtk); suara disalin mulai ± 2,5 dtk sebelum kata terakhir yang benar
    // (pembaca pelan/tartil: kata yang diperiksa tidak boleh tertinggal di luar potongan suara)
    setTimeout(() => { if (Q && Q.uji === U && U.vSesi === o.sesi) { o.audio = ujiVSuara(o); if (U.sim) o.audioSalin = o.audio && o.audio.slice(); ujiVJalan(o); } }, 1000);
  }
  /** Teks pembanding disusun saat diperiksa: kata yang sudah terbukti tidak dibaca tidak ikut (agar tidak mencemari kata lain). */
  function ujiVTeks(o) {
    const U = Q.uji, peta = new Map(); U.W.forEach((w) => { if (!w.end) peta.set(w.k + '|' + w.pos, w); });
    const t = (kk) => { const w = peta.get(kk); return w ? w.t : ''; };
    const cek = o.kunci.map(t).filter(Boolean), ses = o.kSes ? t(o.kSes) : '';
    if (!cek.length) return [];
    const pakai = o.kBlk.map((kk, i) => ({ kk, awal: o.awalAy[i] })).filter((x) => !U.salah.has(x.kk) && t(x.kk));
    const blk = pakai.map((x) => t(x.kk));
    const teks = [];
    // titik awal teks: 1–3 kata sebelumnya, ditambah paling banyak 2 awal ayat (sampai 12 kata ke belakang)
    const n0 = blk.length ? 1 : 0;
    let nAwal = 0;
    for (let n = n0; n <= blk.length; n++) {
      if (!n && n0) continue;
      if (n > 3) { if (!pakai[n - 1].awal || nAwal >= 2) continue; nAwal++; }
      const pre = blk.slice(0, n).reverse();
      const ada = pre.concat(cek, ses ? [ses] : []), tanpa = pre.concat(ses ? [ses] : []), depan = pre.concat(cek);
      if (tanpa.length) teks.push(ada.join(' '), tanpa.join(' '), depan.join(' '));
    }
    o.teks = teks;
    return teks;
  }
  const ujiVDetik = (o) => Math.max(6, Math.min(25, (performance.now() - (o.tPrev || performance.now() - 6000)) / 1000 + 2.5));
  /**
   * Potongan suara untuk diperiksa: dimulai pada jeda (diam ≥ 0,25 dtk) terakhir sebelum kata terakhir yang benar.
   * Pengenal browser sering mengirim kata berombongan (di akhir ayat), jadi waktu kata dibenarkan bisa jauh sesudah
   * kata itu diucapkan; jeda napas/akhir ayat adalah titik awal yang paling mudah dijelaskan teks.
   */
  function ujiVSuara(o, mundur) {
    const a = ujiWAudio(25); if (!a) return null;
    const fr = 480, nF = Math.floor(a.length / fr); if (nF < 10) return a;
    const e = new Float32Array(nF); for (let f = 0; f < nF; f++) { let t = 0; for (let i = f * fr; i < (f + 1) * fr; i++) t += a[i] * a[i]; e[f] = Math.sqrt(t / fr); }
    const srt = Array.from(e).sort((x, y) => x - y), ambang = Math.max(0.004, (srt[Math.floor(nF * 0.9)] || 0) * 0.12);
    const umur = (performance.now() - (o.tPrev || performance.now() - 6000)) / 1000;   // detik sejak kata terakhir yang benar
    const fPrev = Math.max(0, nF - Math.round(umur / 0.03)), batas = fPrev - Math.round(1.0 / 0.03);
    let potong = -1, ke = 0;
    for (let f = Math.min(batas, nF - 1); f > 0; f--) {
      if (e[f] >= ambang) continue;
      let g = f; while (g > 0 && e[g - 1] < ambang) g--;
      if ((f - g + 1) * 0.03 >= 0.25) { potong = Math.max(0, f - 3); if (ke++ >= (mundur || 0)) break; }
      f = g;
    }
    if (potong < 0) potong = Math.max(0, fPrev - Math.round(2.5 / 0.03));
    return a.subarray(potong * fr);
  }
  /** Satu per satu, berurutan: teks pembanding kata berikutnya baru disusun setelah kata sebelumnya diputuskan. */
  function ujiVJalan(o) {
    const U = Q.uji;
    U.vRantai = (U.vRantai || Promise.resolve()).then(() => ujiVNilai(o)).catch(() => {});
    return U.vRantai;
  }
  async function ujiVNilai(o) {
    const U = Q.uji;
    if (!Q || Q.uji !== U || U.vSesi !== o.sesi) return;
    let d = null;
    const teks = ujiVTeks(o);
    if (o.audio && o.audio.length >= 16000 * 0.5 && teks.length) {
      try {
        // potongan suara tidak cocok dengan teks mana pun (mis. dimulai sesudah kata yang diperiksa) → mundur ke jeda sebelumnya
        for (let mundur = 0; mundur <= 1; mundur++) {
          if (mundur) { const a2 = ujiVSuara(o, mundur); if (!a2 || a2.length <= o.audio.length + 8000) break; o.audio = a2; }
          const r = await pbMesin.skor(o.audio, teks), lp = r.map((x) => x[0]), nt = r.map((x) => x[1]);
          // berpasangan: titik awal teks dipilih yang paling menjelaskan awal suara, lalu "dengan" vs "tanpa" di titik itu
          let best = -1e9, bi = 0, bj = 0;
          for (let i = 0; i + 2 < lp.length; i += 3) for (let k = 0; k < 3; k++) if (lp[i + k] > best) { best = lp[i + k]; bi = i; bj = i + k; }
          o.yakin = best / Math.max(1, nt[bj]);   // rata-rata log-peluang per token teks terbaik
          if (o.yakin < -1.5) { d = null; if (o.yakin > -2.5) break; continue; }
          d = lp[bi] - lp[bi + 1]; o.dB = lp[bi + 2] - lp[bi + 1];
          break;
        }
      } catch (e) { d = null; }
    }
    if (!Q || Q.uji !== U || U.vSesi !== o.sesi) return;
    U.vAntre = Math.max(0, (U.vAntre || 0) - 1);
    if (!U.sim) o.audio = null;   // potongan suara tidak disimpan lebih lama dari perlu
    U.wCek = (U.wCek || 0) + 1; U.vLog = (U.vLog || []).concat({ jenis: o.jenis, kata: o.kunci.join(','), d: d == null ? null : +d.toFixed(1), b: o.dB == null ? null : +o.dB.toFixed(1), y: o.yakin == null ? null : +o.yakin.toFixed(2), ms: Math.round(performance.now() - o.t0), ulang: !!o.ulang }).slice(-30);
    // pemeriksa gagal / suara terlalu pendek → tidak disalahkan (lebih baik melewatkan satu kesalahan daripada menuduh)
    let hasil = d == null || d >= V_BACA ? 'baca' : d <= V_SALAH && o.dB < V_B ? 'salah' : 'ragu';
    // pemeriksaan ulang tidak bisa menilai (potongan suara meleset) → keputusan pemeriksaan pertama yang yakin dipakai
    if (o.ulang && d == null && o.hasil1) hasil = o.hasil1;
    // sebelum menyalahkan / meragukan: dengar ulang sekali lagi dengan suara yang lebih panjang (ujung kata pasti sudah terekam)
    if (hasil !== 'baca' && !o.ulang) {
      o.ulang = true; o.hasil1 = hasil; U.vAntre = (U.vAntre || 0) + 1;
      setTimeout(() => { if (Q && Q.uji === U && U.vSesi === o.sesi) { o.audio = ujiVSuara(o); if (U.sim) o.audioSalin = o.audio && o.audio.slice(); ujiVJalan(o); } }, 1500);
      return;
    }
    if (o.jenis === 'lewat') {
      o.kunci.forEach((kk) => {
        if (hasil === 'salah') { ujiVLepas(kk); const q = U.W.findIndex((w) => !w.end && w.k + '|' + w.pos === kk); if (q >= 0) ujiKoreksiSalah(q, 'lewat'); }
        else ujiVLepas(kk, hasil === 'ragu');
      });
      if (hasil !== 'salah') U.wBatal = (U.wBatal || 0) + 1;
      return;
    }
    if (o.jenis === 'lemah') {
      // kata sudah terbuka; merah hanya bila terbukti tidak terucap
      if (hasil === 'salah') { const q = U.W.findIndex((w) => !w.end && w.k + '|' + w.pos === o.kunci[0]); if (q >= 0) ujiKoreksiSalah(q, 'lewat'); }
      else if (hasil === 'ragu') { const kk = o.kunci[0]; U.ragu.add(kk); const el = ujiVEl(kk); if (el) el.classList.add('ragu'); }
      return;
    }
    // jenis 'asing': kata yang ditunggu belum dibuka
    if (U.vAsing === o.kunci[0]) U.vAsing = null;
    const h = U.harap; if (h == null || ujiVKunci(h) !== o.kunci[0] || !U.jalan) return;   // sudah diputuskan jalur lain
    if (hasil === 'salah') { ujiKoreksiSalah(h, o.sebab); return; }
    ujiKoreksiBenar(h); U.wBatal = (U.wBatal || 0) + 1;
    if (hasil === 'ragu') { const kk = ujiVKunci(h); U.ragu.add(kk); U.W[h].el.classList.add('ragu'); }
  }
  function ujiKoreksiCepat(kata, p) {
    const U = Q.uji, W = U.W, h = U.harap; if (h == null || !W[h]) return false;
    const x = kata[p], xp = p > 0 ? kata[p - 1] : U.kataLalu, hs = ujiKataSebelum(h - 1);
    const s = skK(x, W[h].n), pasL = xp && hs != null ? (skK(xp, W[hs].n) + s) / 2 : 0;
    if (s >= 0.75 || (s >= 0.6 && pasL >= 0.75)) { ujiKoreksiBenar(h); U.kataLalu = x; return true; }
    return false;
  }
  /** Seperti ujiAyatLain, tetapi indeks kata yang cocok (kata yang sedang diucapkan). */
  function ujiAyatLainI(xp, x, xn, h) {
    const W = Q.uji.W;
    for (let i = h + 1; i < W.length; i++) {   // hanya ke depan: kelanjutan bacaan
      if (W[i].end || W[i].k === W[h].k || skK(x, W[i].n) < 0.8) continue;
      const s = ujiKataSebelum(i - 1), b = ujiKataBerikut(i + 1);
      if ((xn && b != null && skK(xn, W[b].n) >= 0.8) || (xp && s != null && skK(xp, W[s].n) >= 0.8)) return i;
    }
    return null;
  }
  /** Pasangan 2 kata terakhir cocok dengan ayat lain di halaman yang tampil? → kunci ayat itu. */
  function ujiAyatLain(xp, x, xn, h) {
    const W = Q.uji.W;
    for (let i = 0; i < W.length; i++) {
      if (W[i].end || W[i].k === W[h].k || skK(x, W[i].n) < 0.8) continue;
      const s = ujiKataSebelum(i - 1), b = ujiKataBerikut(i + 1);
      if ((xn && b != null && skK(xn, W[b].n) >= 0.8) || (xp && s != null && skK(xp, W[s].n) >= 0.8)) return W[i].k;
    }
    return null;
  }
  function ujiKoreksiBenar(h) {
    const U = Q.uji, W = U.W; let P = W[h].c0 + W[h].L;
    const nx = W[h + 1]; if (nx && nx.end) P = nx.c0 + nx.L;
    if (P > U.P) U.P = P;
    U.jangkar = U.P; U.harap = ujiKataBerikut(h + 1); U.tKataAkhir = performance.now();
    U.tombol.dataset.st = 'dengar'; ujiGerak();
    const T = U.tebus;
    if (T && !T.selesai) {
      T.mulaiBaca = true;
      const hb = U.harap != null ? W[U.harap] : null;
      if (hb) T.lanjut = { k: hb.k, pos: hb.pos };
      else if (nx && nx.end) { const i = T.ayat.indexOf(W[h].k); if (i >= 0 && i + 1 < T.ayat.length) T.lanjut = { k: T.ayat[i + 1], pos: 1 }; }
      else T.lanjut = { k: W[h].k, pos: W[h].pos + 1 };
      ujiTebusPita();
      if (W[h].k === T.akhir && nx && nx.end && nx.k === T.akhir && !T.lulusNanti) { T.lulusNanti = true; ujiTebusAkhir(true, null, null, 900); }
    }
  }
  function ujiKoreksiSalah(h, sebab) {
    const U = Q.uji, w = U.W[h], kunci = w.k + '|' + w.pos;
    if (!U.salah.has(kunci)) { U.salah.add(kunci); U.jmlSalah++; }
    w.el.classList.add('salah');
    U.tKataAkhir = performance.now();
    const now = performance.now();
    if (now - (U.tGalat || 0) > 1500) {
      U.tGalat = now; ujiBunyiGalat();
      const pesan = sebab === 'lewat' ? 'Ada kata yang terlewat · lihat garis merah'
        : sebab ? `${labelAyat(sebab)} ditolak · lanjutkan ${labelAyat(w.k)}`
        : 'Bacaan kurang tepat · ulangi kata bergaris merah';
      ujiStatus(pesan, 3000, null, 'galat');
    }
    if (U.tebus) ujiTebusAkhir(false, sebab === 'lewat' ? 'lewat' : sebab ? 'loncat' : 'salah', { ayat: w.k, lain: sebab && sebab !== 'lewat' ? sebab : null }, 1400);
  }
  /* ---------- pemeriksa di perangkat (Whisper tiny Al-Qur'an): hakim koreksi & cadangan pengenal ---------- */
  const ujiWBisa = () => { const U = Q && Q.uji; return !!(U && pbMesin && (U.sim ? U.simAudio : pbMesin.pekerja && U.s && U.s.ring)); };
  function ujiWLabel() {
    const U = Q.uji;
    if (pbMesin) return 'Siap';
    if (U.wMuat != null) return U.wAda ? 'Memuat…' : 'Mengunduh ' + Math.round(U.wMuat * 100) + '%';
    return U.wAda ? 'Tersimpan · muat' : 'Unduh ± ' + PB_MB + ' MB';
  }
  function ujiWMenu() { const m = Q && Q.el.querySelector('.qk-at-menu:not(.keluar)'); if (m && m.isiUlang) m.isiUlang(); }
  /** Dimuat tanpa unduhan baru bila sudah tersimpan (paksa = pengguna menekan Unduh). */
  async function ujiWSiapkan(paksa) {
    const U = Q && Q.uji; if (!U || pbMesin || !pbDidukung() || U.wMuat != null) return;
    if (!paksa && !(U.wAda = await pbTersimpan())) return;
    U.wMuat = 0; U.wPc = -1; ujiWMenu();
    try {
      await pbMuat((l, j) => { const pc = Math.floor(l / j * 100); if (pc !== U.wPc) { U.wPc = pc; U.wMuat = l / j; ujiWMenu(); } });
    } catch (e) {
      U.wMuat = null; ujiWMenu();
      if (paksa && Q && Q.uji === U) ujiStatus('Pemeriksa gagal diunduh · periksa koneksi lalu coba lagi', 3600, null, 'galat');
      return;
    }
    U.wMuat = null; U.wAda = true; ujiWMenu();
    if (!Q || Q.uji !== U || !pbMesin.pekerja) return;
    if (U.jalan && U.aiStatus !== 'ai') ujiAiStatus(U.aiStatus);
    else if (U.koreksi || paksa) ujiStatus('Pemeriksa di perangkat siap · koreksi bacaan lebih teliti', 2400);
  }
  /** Suara ± detik terakhir dari mikrofon → Float32 16 kHz. */
  function ujiWAudio(detik) {
    const U = Q.uji;
    if (U.sim) return U.simAudio ? U.simAudio(detik) : null;
    const R = U.s && U.s.ring; if (!R || !R.n) return null;
    const sr = R.sr, L = R.buf.length, ambil = Math.min(R.n, L, Math.floor(detik * sr)), awal = R.n - ambil;
    const out = new Float32Array(Math.floor(ambil * 16000 / sr));
    for (let i = 0; i < out.length; i++) { const x = awal + i * sr / 16000, j = Math.floor(x), f = x - j; out[i] = R.buf[j % L] * (1 - f) + R.buf[Math.min(j + 1, R.n - 1) % L] * f; }
    return out;
  }
  /** null = gagal mendengar; undefined = sudah tidak berlaku (dijeda / dihentikan). */
  async function ujiWDengar(detik) {
    const U = Q.uji, sesi = U.wSesi, a = ujiWAudio(detik);
    if (!a || a.length < 16000 * 0.5) return null;
    let t; try { t = await pbMesin.dengar(a); } catch (e) { return null; }
    if (!Q || Q.uji !== U || !U.jalan || U.wSesi !== sesi) return undefined;
    U.wTeks = t; return ujiPecahKata(t);
  }
  /** Kata ayat di sekitar kata yang ditunggu: 10 kata ke belakang, 16 ke depan. */
  function ujiWJendela(h0) {
    const blk = []; for (let p = ujiKataSebelum(h0 - 1), d = 0; p != null && d < 10; p = ujiKataSebelum(p - 1), d++) blk.unshift(p);
    const dpn = []; for (let p = h0; p != null && dpn.length < 16; p = ujiKataBerikut(p + 1)) dpn.push(p);
    return blk.concat(dpn);
  }
  /** Penjajaran lokal kata ayat E dengan kata terdengar H → skor tiap kata E (null = di luar jangkauan, 0 = terlewat). */
  function ujiWJajar(E, H) {
    const n = E.length, m = H.length, S = [], B = [];
    for (let i = 0; i <= n; i++) { S.push(new Float64Array(m + 1)); B.push(new Array(m + 1).fill(null)); }
    let best = 0, bi = 0, bj = 0;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const s = pbMirip(E[i - 1], H[j - 1]);
      let v = 0, b = null;
      const c11 = S[i - 1][j - 1] + (s * 2 - 1); if (c11 > v) { v = c11; b = ['11', s]; }
      const cH = S[i - 1][j] - 0.8; if (cH > v) { v = cH; b = ['hapus']; }
      const cT = S[i][j - 1] - 0.5; if (cT > v) { v = cT; b = ['tambah']; }
      if (i >= 2) { const t = pbMirip(E[i - 2] + E[i - 1], H[j - 1]), c = S[i - 2][j - 1] + (t * 2 - 1) * 1.6 - 0.1; if (c > v) { v = c; b = ['21', t]; } }
      if (j >= 2) { const t = pbMirip(E[i - 1], H[j - 2] + H[j - 1]), c = S[i - 1][j - 2] + (t * 2 - 1) - 0.1; if (c > v) { v = c; b = ['12', t]; } }
      S[i][j] = v; B[i][j] = b;
      if (v > best) { best = v; bi = i; bj = j; }
    }
    const out = new Array(n).fill(null); let i = bi, j = bj;
    while (i > 0 && j > 0 && B[i][j]) {
      const b = B[i][j];
      if (b[0] === '11') { out[i - 1] = b[1]; i--; j--; }
      else if (b[0] === 'hapus') { out[i - 1] = 0; i--; }
      else if (b[0] === 'tambah') j--;
      else if (b[0] === '21') { out[i - 1] = out[i - 2] = b[1]; i -= 2; j--; }
      else { out[i - 1] = b[1]; i--; j -= 2; }
    }
    return { s: out, akhir: bi - 1 };
  }
  const ujiWOk = (r, k) => r.s[k] != null && r.s[k] >= 0.6;
  /** Kata pertama yang belum terbuka (mode tanpa koreksi). */
  function ujiWBerikut() { const U = Q.uji, W = U.W; let i = 0; while (i < W.length && (W[i].end || W[i].c0 + W[i].L <= U.P + 0.01)) i++; return i < W.length ? i : null; }
  /** Pengenal browser menilai kata salah/terlewat → kata itu didengar ulang dulu sebelum ditandai merah. */
  function ujiWTahan(o) {
    const U = Q.uji; o.i = U.iKini; U.wTahan = o;
    setTimeout(() => ujiWVerif(o), 350);   // ± 0,35 detik agar ujung kata ikut terekam
    return 0;
  }
  async function ujiWVerif(o) {
    const U = Q.uji;
    const H = await ujiWDengar(12);
    if (!Q || Q.uji !== U || U.wTahan !== o) return;
    U.wTahan = null; U.wCek = (U.wCek || 0) + 1;
    if (H === undefined) return;
    let benar = false;
    if (H === null) o.tolak();   // pemeriksa gagal → penilaian pengenal browser dipakai
    else if (H.length) {
      const idx = ujiWJendela(o.cek[0]), r = ujiWJajar(idx.map((q) => U.W[q].n), H);
      if (o.cek.every((q) => ujiWOk(r, idx.indexOf(q)))) { benar = true; U.asing = 0; U.wBatal = (U.wBatal || 0) + 1; ujiWMaju(idx, r, idx.indexOf(o.cek[0]), false); }
      else o.tolak();
    }
    // tidak terdengar bacaan apa pun → diabaikan (suara lain), kata belum dinilai.
    // Terbukti terbaca → sisa kata hasil pengenal browser itu (salah dengar dari suara yang sama) tidak dinilai lagi.
    if (o.i != null) U.kPakai[o.i] = Math.max(U.kPakai[o.i] || 0, benar ? o.n : o.p + 1);
    U.kataLalu = o.x;
    const z = U.tundaSR; U.tundaSR = null;
    const e = z ? z.e : U.srAkhir, dari = z ? Math.min(z.dari, o.i != null ? o.i : z.dari) : o.i;
    if (e && dari != null && U.jalan && ujiKoreksiAktif()) ujiKoreksiHasil(e, dari);
  }
  /**
   * Buka kata mulai indeks k0 (di jendela idx) yang benar-benar terdengar.
   * nilai = true (pemeriksa satu-satunya pengenal & koreksi aktif): kata yang tidak terbaca di antara kata yang terbaca ditandai salah.
   */
  function ujiWMaju(idx, r, k0, nilai) {
    const U = Q.uji, kor = ujiKoreksiAktif();
    if (k0 < 0 || r.akhir < k0) return 0;
    let pz = k0 - 1; while (pz + 1 <= r.akhir && ujiWOk(r, pz + 1)) pz++;          // kata cocok berturut-turut dari k0
    let z = pz;
    if (nilai || !kor) for (let k = r.akhir; k > pz; k--) if (ujiWOk(r, k) && ujiWOk(r, k - 1)) { z = k; break; }   // loncat: didukung ≥ 2 kata cocok
    if (z < k0) return 0;
    if (kor) {
      // kata yang tidak tertulis di antara kata yang cocok BELUM tentu salah (model menulis bebas sering melewatkan kata):
      // ditahan tertutup lalu diverifikasi di latar; merah hanya bila terbukti tidak terucap
      let lew = [];
      for (let k = k0; k <= z; k++) {
        const q = idx[k];
        if (!ujiWOk(r, k)) { lew.push(q); continue; }
        if (lew.length && ujiVBisa() && !U.tebus) { const tp = U.tKataAkhir; ujiVTunda(lew); ujiKoreksiBenar(q); ujiVJadwal({ jenis: 'lewat', cek: lew, sesudah: q, tPrev: tp }); }
        else { lew.forEach((x) => ujiKoreksiSalah(x, r.s[idx.indexOf(x)] === 0 ? 'lewat' : null)); ujiKoreksiBenar(q); }
        lew = [];
      }
      lew.forEach((x) => ujiKoreksiSalah(x, 'lewat'));
    } else {
      let a = z; while (a > 0 && ujiWOk(r, a - 1)) a--;
      ujiJangkar({ j: idx[z], n: z - a + 1, mulai: idx[a] });
    }
    U.tWMaju = performance.now(); U.suaraTanpaHasil = 0; U.aiDiamInfo = false;
    return z - k0 + 1;
  }
  /** kejar = pengenal browser macet; alir = pemeriksa di perangkat satu-satunya pengenal. */
  async function ujiWAlir(jenis) {
    const U = Q.uji; if (U.wSibuk || U.wTahan) return;
    // verifikasi sedang berjalan → pemeriksa dipakai untuk itu dulu (tidak berebut antrean)
    if ((U.vAntre || 0) > 0) return;
    U.wSibuk = true; U.tWLalu = performance.now();
    const H = await ujiWDengar(jenis === 'alir' ? 8 : 10);
    if (Q && Q.uji === U) { U.wSibuk = false; U.tWLalu = performance.now(); }
    if (!H || !H.length || !Q || Q.uji !== U || !U.jalan || U.wTahan) return;
    U.suaraTanpaHasil = 0; U.aiDiamInfo = false;
    if (ujiMasihMencari()) { ujiDengar(H.join(' ')); return; }   // posisi awal belum pasti → dicari seperti hasil pengenal browser
    const h0 = ujiKoreksiAktif() ? U.harap : ujiWBerikut(); if (h0 == null) return;
    const idx = ujiWJendela(h0), r = ujiWJajar(idx.map((q) => U.W[q].n), H);
    ujiWMaju(idx, r, idx.indexOf(h0), jenis === 'alir');
  }
  function ujiAiBerhenti() { const U = Q.uji; if (U.sr) { const s = U.sr; U.sr = null; try { s.onend = null; s.abort(); } catch (e) {} } }

  function ujiDengar(teks) {
    const U = Q.uji; if (!U.jalan) return;
    U.suaraTanpaHasil = 0; U.aiDiamInfo = false;
    const kata = String(teks).split(/\s+/).map(normAr).filter(Boolean);
    const ekor = kata.slice(-6), sidik = kata.slice(-10).join(' ');
    if (!ekor.length || sidik === U.dengarAkhir) return;
    U.dengarAkhir = sidik;
    const rapat = ekor.join('');
    // ta'awudz bukan ayat → selalu dianggap pembuka
    if (rapat.includes(TAAWUDZ) && rapat.endsWith(TAAWUDZ.slice(-6))) { if (!U.terkunci) ujiStatus("Ta'awudz ✓ · lanjutkan bacaan", 1600); return; }
    if (!U.terkunci && rapat.length < 14 && TAAWUDZ.startsWith(rapat)) return;
    // posisi awal: dicari dulu dengan 2–10 kata (surah, ayat & baris yang sedang dibaca); belum ditemukan = belum dinilai
    const hasil = ujiCocokLokal(U.terkunci ? ekor : kata.slice(-10));
    if (hasil) { U.gagal = 0; const awal = !U.terkunci; ujiJangkar(hasil); if (awal) ujiStatus('Ditemukan: ' + labelAyat(U.W[hasil.j].k), 1800); return; }
    // basmalah yang tidak ada di halaman = pembuka surah/bacaan
    if (rapat.endsWith(BASMALAH.slice(-8)) && rapat.includes('بسمالله')) { if (!U.terkunci) ujiStatus('Basmalah ✓ · lanjutkan bacaan', 1600); return; }
    U.gagal = (U.gagal || 0) + 1;
    if (!U.terkunci && U.gagal >= 6 && performance.now() - (U.tInfoCari || 0) > 6000) { U.tInfoCari = performance.now(); ujiStatus('Ayat yang dibaca belum ditemukan · teruskan membaca', 2400); }
    // baru mulai & posisi belum ditemukan di halaman ini → cari di seluruh Al-Qur'an dengan 2–10 kata terakhir
    // (juga saat dikunci: kunci berlaku setelah posisi awal ditemukan)
    // masih di tengah ta'awudz / basmalah (lafaznya juga ada di beberapa ayat) → tunggu kata ayat yang dibaca
    const ekorRapat = kata.slice(-2).join('');
    if (ujiMasihMencari()) { if (kata.length >= 2 && !(TAAWUDZ + BASMALAH).includes(ekorRapat)) ujiCariGlobal(kata.slice(-10), true); }
    else if (!U.kunciHal && ekor.length >= 4 && U.gagal >= 2) ujiCariGlobal(ekor);
  }
  function ujiCocokLokal(ekor) {
    const U = Q.uji, W = U.W; if (!W.length) return null;
    const kini = ujiIndeksDi(U.P);
    // seluruh kata di halaman yang tampil (2 muka saat landscape) ikut dicari: mundur ke surah/ayat sebelumnya
    // atau loncat ke ayat lain tetap dikenali, asalkan cukup banyak kata berturut-turut yang cocok
    const a = 0, z = W.length - 1;
    // posisi awal belum diketahui: minimal 2 kata berturut-turut & tempatnya harus satu-satunya di halaman
    const awalCari = !U.terkunci, semua = [];
    let terbaik = null;
    for (let lag = 0; lag <= 1; lag++) {
      const e = ekor.slice(0, ekor.length - lag); if (e.length < 1) continue;
      for (let j = a; j <= z; j++) {
        if (W[j].end) continue;
        let n = 0, skor = 0, i = j, mulai = j;
        for (let m = e.length - 1; m >= 0 && i >= 0; m--) {
          while (i >= 0 && W[i].end) i--;
          if (i < 0) break;
          const s = mirip(e[m], W[i].n); if (s < 0.6) break;
          n++; skor += s; mulai = i; i--;
        }
        // makin jauh ke belakang, makin banyak kata yang harus cocok (hindari salah loncat karena frasa umum)
        const jauhMundur = U.terkunci && j < kini - 40;
        const perlu = awalCari ? 2 : e.length === 1 ? 1 : jauhMundur ? 3 : 2;
        // 2 kata yang sangat mirip & hanya ada sekali di halaman yang tampil cukup untuk loncatan jauh (mis. ayat pendek)
        const duaUnik = n === 2 && skor / n >= 0.9 && ujiUnik2(e[e.length - 2], e[e.length - 1]);
        if (n < perlu && !(jauhMundur && duaUnik)) continue;
        if (n === 1 && (skor < 0.9 || jauhMundur)) continue;
        if (jauhMundur && skor / n < 0.8) continue;
        // maju: minimal 2 kata berturut-turut mirip (rata-rata ≥ 0.72) dan loncatan dibatasi —
        // 1 kata hanya untuk kata tepat berikutnya, 2 kata ≤ 6 kata ke depan, 3+ kata ≤ 25 kata
        if (U.terkunci && j >= kini) {
          const maju = j - kini;
          if (n === 1 && maju > 1) continue;
          if (n >= 2 && skor / n < 0.72) continue;
          if (n === 2 && maju > 6 && !duaUnik) continue;
          if (maju > 25 && !duaUnik && (n < 3 || skor / n < 0.8)) continue;   // loncat jauh ke depan: ≥ 3 kata sangat mirip
        }
        const jarak = Math.abs(W[j].c0 - U.P);
        const nilai = n * 10 + skor - jarak / 400 - lag * 0.5;
        if (awalCari) semua.push({ n, mulai });
        if (!terbaik || nilai > terbaik.nilai) terbaik = { j, n, nilai, mulai };
      }
      if (terbaik) break;
    }
    // lafaz yang sama ada di beberapa tempat (mis. "قل أعوذ برب") → jangan menebak, tunggu kata berikutnya
    if (awalCari && terbaik && terbaik.n < 6 && semua.some((c) => c.n >= terbaik.n && c.mulai !== terbaik.mulai)) return null;
    return terbaik;
  }
  function ujiUnik2(x1, x2) {
    const W = Q.uji.W; let c = 0;
    for (let i = 0; i < W.length; i++) {
      if (W[i].end || mirip(x2, W[i].n) < 0.8) continue;
      const s = ujiKataSebelum(i - 1);
      if (s != null && mirip(x1, W[s].n) >= 0.8 && ++c > 1) return false;
    }
    return c === 1;
  }
  function ujiJangkar(h) {
    const U = Q.uji, w = U.W[h.j]; U.tKataAkhir = performance.now();
    let P = w.c0 + w.L;
    const nx = U.W[h.j + 1]; if (nx && nx.end) P = nx.c0 + nx.L;   // akhir ayat ikut terbuka
    const pertama = !U.terkunci; U.terkunci = true; U.anchors++;
    if (!U.yakin && h.n >= 4) {
      U.yakin = true;   // 4+ kata berturut-turut cocok → posisi pasti
      if (U.koreksi && U.aiStatus === 'ai') setTimeout(() => { if (Q && Q.uji && Q.uji.jalan) ujiStatus('Koreksi bacaan dimulai · ' + labelAyat(w.k), 1800); }, 0);
    }
    U.tombol.dataset.st = 'dengar';
    if (pertama) {
      // posisi awal bacaan dipastikan AI (setelah ta'awudz / basmalah)
      const awalAyat = ujiAyatDi(w.c0);
      U.awal = awalAyat ? awalAyat.mulai : w.c0;
      U.P = P; U.jangkar = P; U.ayatMulaiP = awalAyat ? awalAyat.mulai : P; ujiHarapDari(); ujiGerak(); return;
    }
    const mundur = U.P - P, wm = U.W[h.mulai != null ? h.mulai : h.j];
    const ayLama = U.W[ujiIndeksDi(Math.max(0, U.P - 0.01))];
    let lewat = 0;
    for (let i = 0; i < U.W.length; i++) { const x = U.W[i]; if (!x.end && x.c0 >= U.P - 0.01 && x.c0 + x.L <= wm.c0 + 1e-6) lewat++; }
    if (P > U.P && lewat >= 4) {                                  // loncat ke ayat lain di depan: kata yang dilewati tetap tertutup
      U.celah.push({ a: U.P, z: wm.c0 });
      U.P = P; U.D = Math.max(U.D, wm.c0); U.ayatMulaiP = wm.c0; U.ayatSuara = 0;
      ujiStatus('Loncat ke ' + labelAyat(wm.k), 1800);
    } else if (P > U.P) U.P = P;                                  // tertinggal → kejar
    else if (mundur > U.rate * 2.2 + 4 && performance.now() - (U.tWMaju || 0) > 5000) {   // jauh di belakang = ayat/kata diulang
      U.P = P; U.ayatMulaiP = P; U.ayatSuara = 0;
      U.celah = U.celah.filter((g) => g.a < wm.c0).map((g) => ({ a: g.a, z: Math.min(g.z, wm.c0) }));
      if (mundur > 12) ujiStatus(ayLama && ayLama.k !== wm.k ? 'Mengulang ' + labelAyat(wm.k) : 'Mengulang · posisi disesuaikan', 1600);
    }
    U.jangkar = P; ujiHarapDari(); ujiGerak();
  }

  /* pindah surah/halaman: cari 4+ kata terakhir di seluruh Al-Qur'an */
  let indeksQuran = null, indeksJanji = null;
  function muatIndeksQuran() {
    if (indeksQuran) return Promise.resolve(indeksQuran);
    if (!indeksJanji) indeksJanji = ambilJson(`${API}/quran/verses/imlaei`, 60000).then(async (d) => {
      const kata = [], kunciKata = [], posKata = [];
      const napas = pembagiKerja();
      for (const v of d.verses) { String(v.text_imlaei).split(/\s+/).forEach((t, i) => { const n = normAr(t); if (!n) return; kata.push(n); kunciKata.push(v.verse_key); posKata.push(i + 1); }); await napas(); }
      indeksQuran = { kata, kunciKata, posKata }; return indeksQuran;
    }).catch((e) => { indeksJanji = null; throw e; });
    return indeksJanji;
  }
  async function ujiCariGlobal(ekor, awal) {
    const U = Q.uji; if (U.lat) return;   // uji hafalan saya: bacaan tidak dipindah ke luar rentang
    if (U.mencari) { U.cariLagi = [ekor, awal]; return; } U.mencari = true;
    try {
      if (awal && !U.terkunci && performance.now() - (U.tInfoCari || 0) > 6000) { U.tInfoCari = performance.now(); ujiStatus('Mencari ayat yang sedang dibaca…', 2400); }
      const ix = await muatIndeksQuran(); if (!U.jalan) return;
      if (awal && !ujiMasihMencari()) return;   // sementara itu posisi sudah pasti
      const e = ekor.slice(awal ? -10 : -5), akhir = e[e.length - 1];
      let maks = 0, calon = [];
      for (let i = e.length - 1; i < ix.kata.length; i++) {
        if (ix.kata[i][0] !== akhir[0] || mirip(akhir, ix.kata[i]) < 0.7) continue;
        let n = 1;
        for (let m = e.length - 2, t = i - 1; m >= 0 && t >= 0; m--, t--) { if (mirip(e[m], ix.kata[t]) < 0.65) break; n++; }
        if (n > maks) { maks = n; calon = [i]; } else if (n === maks) calon.push(i);
      }
      const ayatUnik = [...new Set(calon.map((i) => ix.kunciKata[i]))];
      if (maks < (awal ? 2 : 4)) return;
      // banyak tempat yang sama-sama cocok: utamakan yang ada di halaman ini, selain itu tunggu kata berikutnya
      const diSini = calon.filter((i) => U.W.some((w) => w.k === ix.kunciKata[i] && w.pos === ix.posKata[i]));
      if (diSini.length === 1 || (ayatUnik.length === 1 && diSini.length)) {
        const i = diSini[0], j = U.W.findIndex((w) => w.k === ix.kunciKata[i] && w.pos === ix.posKata[i]);
        if (j >= 0 && (awal ? ujiMasihMencari() : true)) {
          let mulai = j; for (let m = 1; m < maks; m++) { const p = ujiKataSebelum(mulai - 1); if (p == null) break; mulai = p; }
          U.gagal = 0; ujiJangkar({ j, n: maks, mulai });
          if (awal) { ujiStatus('Ditemukan: ' + labelAyat(ix.kunciKata[i]), 1800); if (U.koreksi) ujiTandaiTerpakai(U.srAkhir); }
        }
        return;
      }
      if (ayatUnik.length !== 1) { U.tombol.dataset.st = 'cari'; return; }
      const i = calon[0], k = ix.kunciKata[i];
      if (U.W.some((w) => w.k === k)) return;   // ayat itu ada di halaman ini (sudah ditangani lokal)
      const kembali = { hal: Q.hal, P: U.P, awal: U.awal };
      const awalHal = U.W.length ? ix.kunciKata.indexOf(U.W[0].k) : -1;
      const mengulang = awalHal > 0 && i < awalHal && awalHal - i < 400;   // ± 2 halaman sebelumnya
      U.lompat = { k, pos: ix.posKata[i] }; U.tKataAkhir = performance.now(); U.terkunci = true; U.awal = null; U.gagal = 0;
      if (maks >= 4) U.yakin = true;
      await keAyat(k); Q.dipilih = null; tandaiSemua();
      if (awal) { if (U.koreksi) ujiTandaiTerpakai(U.srAkhir); ujiStatus('Ditemukan: ' + labelAyat(k), 3000, { label: 'Kembali', fn: async () => { U.lanjutHal = false; await tampilkan(kembali.hal); U.terkunci = false; U.yakin = false; U.P = U.D = kembali.P; U.awal = kembali.awal; ujiLukis(true); } }); return; }
      ujiStatus((mengulang ? 'Mengulang ' : 'Pindah ke ') + labelAyat(k), mengulang ? 3000 : 5000, { label: 'Kembali', fn: async () => { U.lanjutHal = false; await tampilkan(kembali.hal); U.P = U.D = kembali.P; U.awal = kembali.awal; ujiLukis(true); } });
    } catch (e) { /* indeks gagal dimuat → tetap di halaman ini */ } finally {
      U.mencari = false;
      const lagi = U.cariLagi; U.cariLagi = null;
      if (lagi && U.jalan && (lagi[1] ? ujiMasihMencari() : true)) ujiCariGlobal(lagi[0], lagi[1]);
    }
  }
  function ujiKetuk(kata) {
    if (Q.uji.tebus) return;
    // saat menguji, mengetuk kata = memindah penunjuk ke kata itu (koreksi manual)
    const U = Q.uji, j = U.W.findIndex((w) => w.el === kata); if (j < 0) return;
    U.P = U.W[j].c0; U.jangkar = U.P; U.ayatMulaiP = U.P; U.ayatSuara = 0;
    if (U.awal > U.P) U.awal = U.P;
    U.celah = U.celah.filter((g) => g.a < U.P).map((g) => ({ a: g.a, z: Math.min(g.z, U.P) }));
    U.terkunci = true; U.yakin = true; ujiHarapDari(); ujiGerak();
  }

  /* ---------- uji hafalan saya (1.0.51) ----------
   * Latihan mandiri satu rentang ayat: ketuk ayat → "Mulai uji hafalan saya" → ketuk ayat akhir → pemberitahuan → mulai.
   * Hanya ayat dalam rentang yang ditutup; kata terbuka mengikuti bacaan. Tidak direkam & tidak dikirim. */
  function ujiPilihMulai(k) {
    if (Q.tw) return toast('Selesaikan latihan menulis dulu', 2400);
    if (Q.uji && Q.uji.tebus) return;
    tutupLembar(true); if (Q.putar) berhenti();
    if (Q.pilihAwal && !Q.rentang) { Q.pilihAwal = null; tulisSimpan(); }
    Q.ujiRentang = null; Q.ujiAwal = k; Q.dipilih = null; Q.posPil = null; tandaiSemua(); segarkanPemutar();
  }
  function ujiPilihBatal() { Q.ujiAwal = null; Q.ujiRentang = null; Q.posPil = null; tandaiSemua(); }
  function ujiPilihAkhir(k) {
    let a = Q.ujiAwal, z = k; if (!a) return; if (urut(z) < urut(a)) [a, z] = [z, a];
    Q.ujiAwal = null; Q.dipilih = null; Q.posPil = null; ujiLembar({ awal: a, akhir: z });
  }
  const ayatSesudah = (k) => { const p = pecah(k); return p.a < SURAH[p.s - 1].ayat ? kunci(p.s, p.a + 1) : p.s < 114 ? kunci(p.s + 1, 1) : null; };
  const ayatSebelum = (k) => { const p = pecah(k); return p.a > 1 ? kunci(p.s, p.a - 1) : p.s > 1 ? kunci(p.s - 1, SURAH[p.s - 2].ayat) : null; };
  const rentangDariJumlah = (awal, n) => { let z = awal; for (let i = 1; i < n; i++) { const b = ayatSesudah(z); if (!b) break; z = b; } return { awal, akhir: z }; };
  function ujiBingkai(label, isi) {
    tutupLembar(true);
    const latar = document.createElement('div'); latar.className = 'qk-latar';
    const L = document.createElement('div'); L.className = 'qk-lembaran'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-label', label);
    L.innerHTML = isi; Q.el.appendChild(latar); Q.el.appendChild(L);
    ujiTutupMenu(); Q.el.classList.add('uj-lembar');
    Q.lembaran = { L, latar, uji: true };
    latar.addEventListener('click', () => tutupLembar());
    return L;
  }
  function ujiLembar(r) {
    const L = ujiBingkai('Mulai uji hafalan saya', `<div class="pegangan"></div>
      <div class="kepala"><div class="lencana">${ik('matacoret')}</div>
        <div class="judul"><small>Uji hafalan saya</small><b data-uj="label"></b><span>Ayat ditutup, lalu terbuka saat Anda membacanya</span></div>
        <button class="tutup" data-uj="tutup" aria-label="Tutup">${ik('tutup')}</button></div>
      <div class="uj-atur"><button type="button" data-uj="kurang" aria-label="Kurangi satu ayat">${ik('perkecil')}</button><output data-uj="n"></output><button type="button" data-uj="tambah" aria-label="Tambah satu ayat">${ik('tambah')}</button></div>
      <div class="uj-cepat">${[1, 2, 3, 5, 10].map((n) => `<button type="button" data-uj-n="${n}">${n} ayat</button>`).join('')}</div>
      <div class="uj-info">${ik('awas')}<span><b>Lebih cocok digunakan di laptop</b>Bacaan lebih mudah dikenali lewat laptop. Jika Anda memakai HP, fitur ini terkadang tidak berfungsi.</span></div>
      <button type="button" class="setor" data-uj="mulai"><span class="bul">${ik('mik')}</span><span><b>Mulai uji hafalan</b><small>Ayat ditutup dan mikrofon dinyalakan</small></span>${ik('kanan')}</button>`);
    const atur = (b) => {
      r = b; Q.ujiRentang = r; const n = jumlahAyat(r);
      L.querySelector('[data-uj="label"]').textContent = labelRentang(r); L.querySelector('[data-uj="n"]').textContent = n + ' ayat';
      L.querySelector('[data-uj="kurang"]').disabled = n <= 1; L.querySelector('[data-uj="tambah"]').disabled = !ayatSesudah(r.akhir);
      L.querySelectorAll('[data-uj-n]').forEach((x) => x.classList.toggle('on', +x.dataset.ujN === n));
      tandaiSemua();
    };
    atur(r);
    L.addEventListener('click', (e) => {
      e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ujN) return atur(rentangDariJumlah(r.awal, +b.dataset.ujN));
      const a = b.dataset.uj;
      if (a === 'tutup') return tutupLembar();
      if (a === 'kurang') return atur({ awal: r.awal, akhir: ayatSebelum(r.akhir) });
      if (a === 'tambah') return atur({ awal: r.awal, akhir: ayatSesudah(r.akhir) });
      if (a === 'mulai') { tutupLembar(); ujiLatMulai(r); }
    });
  }
  async function ujiLatMulai(r) {
    const U = Q && Q.uji; if (!U || U.tebus || U.memulai) return;
    if (U.aktif) ujiSelesai(true);
    ujiTutupMenu(); tutupMenu(); Q.dipilih = null; Q.ujiAwal = Q.ujiRentang = null;
    if (!U.sim && window.isSecureContext) ujiSiapkanAudio();   // harus di dalam ketukan
    const ayat = daftarAyat(r.awal, r.akhir);
    const T = U.lat = { awal: ayat[0], akhir: ayat[ayat.length - 1], ayat, set: new Set(ayat), label: labelRentang(r), baca: new Set(), lewat: new Set(), simpan: { mode: U.mode, kunciHal: U.kunciHal } };
    U.mode = 'sembunyi'; U.kunciHal = false;
    if (!Q.el.querySelector(`.qk-buka .qk-k[data-a="${T.awal}"]`)) await keAyat(T.awal);
    if (!Q || Q.uji !== U || U.lat !== T) return;
    Q.dipilih = null; tandaiSemua();
    await ujiMulai();
    if (Q && Q.uji === U && U.lat === T && !U.aktif) { ujiLatBersih(); segarkanRentang(); }   // mikrofon ditolak / tidak ada
  }
  function ujiLatBersih() {
    const U = Q.uji, T = U.lat; if (!T) return; U.lat = null;
    if (U.mode === 'sembunyi') U.mode = T.simpan.mode;
    if (!U.kunciHal) U.kunciHal = T.simpan.kunciHal;
    Q.el.querySelectorAll('.qk-lat').forEach(tutupHalus); Q.el.classList.remove('uji-tebus');
    segarkanRentang();
  }
  /** kata yang sudah dibaca / terlewat pada halaman yang tampil dicatat (rentang bisa lebih dari satu halaman) */
  function ujiLatHitung() {
    const U = Q.uji, T = U.lat; if (!T) return;
    U.W.forEach((w) => {
      if (w.end || w.c0 + w.L > U.P + 0.01) return; const kk = w.k + '|' + w.pos;
      if (ujiDiCelah(w)) { if (!T.baca.has(kk)) T.lewat.add(kk); } else { T.baca.add(kk); T.lewat.delete(kk); }
    });
  }
  function ujiLatPita() {
    const U = Q.uji, T = U.lat; if (!T) return;
    let p = Q.el.querySelector('.qk-lat:not(.keluar)');
    if (!p) {
      p = document.createElement('div'); p.className = 'qk-tebus qk-lat';
      p.innerHTML = `${ik('matacoret')}<span class="lbl">Uji hafalan</span><b>${esc(T.label)}</b><span class="jejak"></span><button type="button">Selesai</button>`;
      p.addEventListener('pointerdown', (e) => e.stopPropagation());
      p.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('button') && Q.uji.aktif) ujiSelesai(); });
      Q.el.appendChild(p); Q.el.classList.add('uji-tebus');
    }
    const w = U.W[ujiIndeksDi(U.P)], i = w ? T.ayat.indexOf(w.k) : -1; if (i >= 0) T.ke = i + 1;
    const teks = `Ayat ${T.ke || 1}/${T.ayat.length}`, j = p.querySelector('.jejak'); if (j.textContent !== teks) j.textContent = teks;
  }
  /** → true bila uji berakhir (kata terakhir rentang sudah terbuka) */
  function ujiLatDetak() {
    const U = Q.uji, T = U.lat; ujiLatPita();
    let z = -1; for (let i = U.W.length - 1; i >= 0; i--) if (U.W[i].end && U.W[i].k === T.akhir) { z = i; break; }
    if (z < 0 || U.D < U.W[z].c0 - 0.02) { T.habis = 0; T.bolong = false; return false; }
    const now = performance.now(); if (!T.habis) T.habis = now;
    // kata yang masih diperiksa ditunggu sebentar agar hasilnya lengkap
    if (now - T.habis < (U.vAntre > 0 ? 5000 : 900)) return false;
    ujiLatHitung();
    if (T.lewat.size > (T.baca.size + T.lewat.size) * 0.3) {
      if (!T.bolong) { T.bolong = true; ujiStatus('Ada bagian yang terlewat · ulangi dari bagian yang masih tertutup, atau ketuk Selesai', 6000); }
      return false;
    }
    const h = { awal: T.awal, akhir: T.akhir, label: T.label, n: T.ayat.length, baca: T.baca.size, lewat: T.lewat.size, salah: U.jmlSalah || 0 };
    ujiSelesai(true); Q.el.querySelectorAll('.qk-at-status').forEach((x) => x.remove());
    ujiLatHasil(h); return true;
  }
  function ujiLatHasil(h) {
    const bersih = !h.salah && !h.lewat, lanjut = ayatSesudah(h.akhir);
    const L = ujiBingkai('Hasil uji hafalan', `<div class="pegangan"></div>
      <div class="kepala"><div class="lencana">${ik('centang')}</div>
        <div class="judul"><small>Uji hafalan selesai</small><b>${esc(h.label)}</b><span>${bersih ? 'Alhamdulillah, bacaan Anda lancar sampai akhir' : 'Alhamdulillah, selesai. Ulangi agar semakin lancar'}</span></div>
        <button class="tutup" data-uj="tutup" aria-label="Tutup">${ik('tutup')}</button></div>
      <div class="uj-hasil"><div><b>${h.baca}</b>kata dibaca</div><div class="${h.salah ? 'merah' : ''}"><b>${h.salah}</b>kata salah</div><div class="${h.lewat ? 'merah' : ''}"><b>${h.lewat}</b>terlewat</div></div>
      <button type="button" class="setor" data-uj="ulangi"><span class="bul">${ik('ulang')}</span><span><b>Ulangi uji ini</b><small>${esc(h.label)}</small></span>${ik('kanan')}</button>
      <div class="opsi" style="grid-template-columns:repeat(${lanjut ? 2 : 1},1fr)">${lanjut ? `<button type="button" data-uj="lanjut">${ik('kanan')}Ayat berikutnya</button>` : ''}<button type="button" data-uj="tutup">${ik('centang')}Selesai</button></div>`);
    L.addEventListener('click', (e) => {
      e.stopPropagation(); const b = e.target.closest('[data-uj]'); if (!b) return; const a = b.dataset.uj;
      if (a === 'tutup') return tutupLembar();
      if (a === 'ulangi') { tutupLembar(); ujiLatMulai({ awal: h.awal, akhir: h.akhir }); }
      if (a === 'lanjut') ujiLembar(rentangDariJumlah(lanjut, h.n));
    });
  }

  /* ---------- uji tebusan infaq (1.0.16) ----------
   * Murajaah satu rentang hafalan: kata tersembunyi, koreksi bacaan wajib, halaman ikut bacaan.
   * Gagal: kata salah/terlewat, membaca ayat lain, diam > 10 detik, bacaan tak dikenali 20 detik,
   * internet/pengenal suara putus, atau dibatalkan. Lulus: kata terakhir ayat akhir terbaca benar.
   * Bacaan direkam (32 kbps) agar admin dapat memeriksa ulang. */
  const TEBUS_DIAM = 10000, TEBUS_TAK_DIKENALI = 20000;
  function tebusMime() {
    if (!window.MediaRecorder) return null;
    const c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];
    return c.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  }
  function ujiTebusRekam() {
    const U = Q.uji, T = U.tebus; if (!T || T.rek || !U.s || !U.s.stream) return;
    const mime = tebusMime(); if (mime === null) return;
    try {
      T.potong = [];
      T.rek = new MediaRecorder(U.s.stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
      T.rek.ondataavailable = (e) => { if (e.data && e.data.size) T.potong.push(e.data); };
      T.rek.start(1000); T.rekMulai = Date.now();
    } catch (e) { T.rek = null; }
  }
  function tebusTutupRekam(T) {
    return new Promise((res) => {
      const r = T.rek; if (!r) return res(T.simBlob || null);
      let sudah = false;
      const jadi = () => { if (sudah) return; sudah = true; const tipe = (r.mimeType || 'audio/webm').split(';')[0]; res(T.potong && T.potong.length ? new Blob(T.potong, { type: tipe }) : null); };
      if (r.state === 'inactive') return jadi();
      r.onstop = jadi; setTimeout(jadi, 2500);
      try { r.stop(); } catch (e) { jadi(); }
    });
  }
  function ujiTebusPita() {
    const U = Q.uji, T = U.tebus; let p = Q.el.querySelector('.qk-tebus:not(.keluar)');
    if (!T) { if (p) tutupHalus(p); Q.el.classList.remove('uji-tebus'); return; }
    if (!p) {
      p = document.createElement('div'); p.className = 'qk-tebus';
      p.innerHTML = `${ik('mik')}<span class="lbl">Uji tebusan</span><b>${esc(T.label)}</b><span class="jejak"></span><button type="button">Batalkan</button>`;
      p.addEventListener('pointerdown', (e) => e.stopPropagation());
      p.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('button')) ujiTanyaBatalTebus(); });
      Q.el.appendChild(p); Q.el.classList.add('uji-tebus');
    }
    const w = U.W && U.harap != null ? U.W[U.harap] : null;
    const i = w ? T.ayat.indexOf(w.k) : -1;
    const ke = i >= 0 ? i + 1 : w && urut(w.k) > urut(T.akhir) ? T.ayat.length : 1;
    p.querySelector('.jejak').textContent = `Ayat ${ke}/${T.ayat.length}`;
  }
  /** Halaman yang tampil diselaraskan dengan kata yang sedang ditunggu (mis. mushaf sempat berpindah sendiri). */
  function ujiPetaTebus() {
    const U = Q.uji, T = U.tebus; if (!T || T.selesai || !T.lanjut) return;
    const W = U.W, j = W.findIndex((w) => !w.end && w.k === T.lanjut.k && w.pos === T.lanjut.pos);
    if (j < 0) {
      if ((T.cariHal = (T.cariHal || 0) + 1) <= 4) {
        const k = T.lanjut.k;
        setTimeout(async () => { if (!Q || Q.uji !== U || U.tebus !== T || T.selesai) return; await keAyat(k); if (Q) { Q.dipilih = null; tandaiSemua(); } }, 0);
      }
      return;
    }
    T.cariHal = 0;
    const c = W[j].c0; T.c0 = c;
    U.P = U.D = U.jangkar = U.ayatMulaiP = c; U.ayatSuara = 0; U.celah = [];
    U.awal = T.mulaiBaca && U.awal != null ? Math.min(U.awal, c) : c;
    ujiHarapDari();
  }
  function ujiTanyaBatalTebus() {
    const U = Q.uji; if (!U.tebus) return;
    ujiStatus('Batalkan uji tebusan? Utang belum tertebus.', 4500, { label: 'Ya, batalkan', fn: () => { if (Q && Q.uji && Q.uji.tebus) ujiTebusAkhir(false, 'batal'); } });
  }
  async function ujiTebusAkhir(lulus, sebab, info, jedaMs) {
    const U = Q && Q.uji, T = U && U.tebus; if (!T || T.selesai) return;
    if (!lulus && T.lulusNanti) return;
    T.selesai = true; U.tundaSR = null;
    // penilaian & pengenal suara berhenti saat itu juga; rekaman ditutup sebelum mikrofon dilepas
    if (!lulus) { U.jalan = false; clearInterval(U.detak); ujiAiBerhenti(); }
    if (jedaMs) await tunda(jedaMs);
    if (lulus) { U.jalan = false; clearInterval(U.detak); ujiAiBerhenti(); }
    const blob = await tebusTutupRekam(T);
    if (U.s) { try { U.s.stream.getTracks().forEach((t) => t.stop()); if (U.s.ring) { U.s.ring.sp.onaudioprocess = null; U.s.ring.sp.disconnect(); } U.s.ctx.suspend().catch(() => {}); } catch (e) {} U.s = null; }
    const detik = T.rekMulai ? Math.max(1, Math.round((Date.now() - T.rekMulai) / 1000)) : 0;
    const hasil = { lulus: !!lulus, sebab: lulus ? null : sebab || 'batal', info: info || null, blob: lulus ? blob : null, detik, awal: T.awal, akhir: T.akhir, label: T.label, sumber: 'langsung' };
    if (Q && Q.uji === U) {
      U.tebus = null;
      U.mode = T.simpan.mode; U.koreksi = T.simpan.koreksi; U.kunciHal = T.simpan.kunciHal;
      if (U.aktif) ujiSelesai(true);
      ujiTebusPita();
      if (lulus && !(T.periksa && blob)) ujiStatus('Lulus · ' + T.label + ' terbaca lancar', 3200);
    }
    if (lulus && T.periksa && blob && Q) {
      ujiStatus('Memeriksa bacaan…', 180000);
      const tulis = (t) => { const el = Q && Q.el.querySelector('.qk-at-status span'); if (el) el.textContent = t; };
      try {
        const v = await pbPeriksa({ blob, awal: T.awal, akhir: T.akhir, onTahap: tulis });
        hasil.periksa = v; hasil.lulus = v.lulus; hasil.simpan = v.lulus ? blob : null;
        if (!v.lulus) { hasil.sebab = 'periksa'; hasil.info = { ayat: v.posBuruk, skor: v.skor }; hasil.blob = null; hasil.ajukan = blob; }   // rekaman untuk "Tetap ajukan" ke admin
        const st = Q && Q.el.querySelector('.qk-at-status'); if (st) tutupHalus(st);
        if (Q) await pbTampilkan(v, { blob, label: T.label });
      } catch (e) {
        hasil.periksa = null; hasil.periksaGagal = String((e && e.message) || e);
        if (Q) ujiStatus('Pemeriksa bacaan tidak dapat dipakai · rekaman diperiksa admin', 4200);
      }
    }
    try { if (T.cb) T.cb(hasil); } catch (e) { console.warn('[quran] tebusan:', e); }
  }
  async function ujiTebusMulai(o) {
    o = o || {};
    const gagal = (sebab, pesan) => { try { if (o.onSelesai) o.onSelesai({ lulus: false, sebab, info: pesan ? { pesan } : null }); } catch (e) {} return false; };
    if (!Q || !Q.uji) return gagal('belumsiap', 'Mushaf belum siap.');
    const U = Q.uji;
    if (U.tebus) return gagal('berjalan');
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return gagal('mik', 'Mikrofon tidak dapat dipakai di halaman ini.');
    let ayat;
    try { ayat = daftarAyat(o.awal, o.akhir); } catch (e) { ayat = []; }
    if (!ayat.length) return gagal('rentang', 'Rentang ayat tidak valid.');
    if (U.aktif) ujiSelesai(true);
    ujiTutupMenu(); tutupMenu();
    U.tebus = { awal: ayat[0], akhir: ayat[ayat.length - 1], label: o.label || labelRentang({ awal: o.awal, akhir: o.akhir }), ayat, lanjut: { k: ayat[0], pos: 1 }, cb: o.onSelesai, simpan: { mode: U.mode, koreksi: U.koreksi, kunciHal: U.kunciHal }, selesai: false, periksa: !!o.periksa && pbDidukung() };
    if (U.tebus.periksa) pbMuat().catch(() => {});
    U.mode = 'sembunyi'; U.koreksi = false; U.kunciHal = false;
    await keAyat(U.tebus.awal);
    if (!Q || Q.uji !== U || !U.tebus) return false;
    ujiTebusPita();
    await ujiMulai();
    return true;
  }


  /* =====================================================================
   * PEMERIKSA BACAAN (1.0.18) — model suara khusus Al-Qur'an (Whisper tiny turunan Tarteel,
   * versi Mishkat, lisensi Apache-2.0) berjalan di perangkat lewat Transformers.js.
   * Diunduh sekali (± 43 MB) lalu tersimpan di Cache Storage browser; suara tidak dikirim ke server.
   * Rekaman dipotong di jeda diam (≤ 25 detik), didengar model, lalu dijajarkan kata demi kata
   * dengan teks ayat. Lulus: ≥ 85% kata cocok dan tidak ada 3 kata salah/terlewat berturut-turut.
   * ===================================================================== */
  const PB_MODEL = 'emadjumaah/mishkat-whisper-tiny-ar-quran-onnx', PB_DTYPE = 'int8', PB_MB = 43;
  const PB_TJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
  const PB_MAKS = 180, PB_LULUS = 0.85;
  let pbMesin = null, pbJanji = null;
  const pbPendengar = new Set();
  // model dijalankan di pekerja terpisah (web worker) agar tampilan & animasi kata tidak tertahan saat memeriksa
  const PB_KERJA = `import { pipeline, env, Tensor } from '${PB_TJS}';
env.allowLocalModels = false;
let asr = null, AWAL = null;
// log-peluang tiap teks bila model "dipaksa" membaca teks itu dari suara yang sama (encoder sekali, decoder sekaligus)
async function skorTeks(audio, teks) {
  if (!AWAL) AWAL = Array.from(asr.tokenizer.encode('<|startoftranscript|><|ar|><|transcribe|><|notimestamps|>', { add_special_tokens: false }));
  const f = (await asr.processor(audio)).input_features;
  const enc = (await asr.model.sessions.model.run({ input_features: f.ort_tensor })).last_hidden_state;
  const hasil = [];
  for (let k = 0; k < teks.length; k += 16) {
    const ids = teks.slice(k, k + 16).map((t) => AWAL.concat(Array.from(asr.tokenizer.encode(' ' + t, { add_special_tokens: false }))));
    const B = ids.length, L = Math.max(...ids.map((x) => x.length)), flat = new BigInt64Array(B * L);
    ids.forEach((x, b) => { for (let t = 0; t < L; t++) flat[b * L + t] = BigInt(t < x.length ? x[t] : 50257); });
    const E = enc.data, ed = new Float32Array(B * E.length); for (let b = 0; b < B; b++) ed.set(E, b * E.length);
    const out = await asr.model({ encoder_outputs: new Tensor('float32', ed, [B, enc.dims[1], enc.dims[2]]), decoder_input_ids: new Tensor('int64', flat, [B, L]) });
    const V = out.logits.dims[2], d = out.logits.data;
    ids.forEach((x, b) => {
      let lp = 0;
      for (let t = AWAL.length - 1; t < x.length - 1; t++) {
        const o = (b * L + t) * V; let mx = -1e9; for (let v = 0; v < V; v++) if (d[o + v] > mx) mx = d[o + v];
        let z = 0; for (let v = 0; v < V; v++) z += Math.exp(d[o + v] - mx);
        lp += d[o + x[t + 1]] - mx - Math.log(z);
      }
      hasil.push([lp, x.length - AWAL.length]);
    });
  }
  return hasil;
}
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.t === 'muat') {
      asr = await pipeline('automatic-speech-recognition', m.model, { dtype: m.dtype, device: 'wasm', progress_callback: (p) => { if (p && p.status === 'progress' && p.total) self.postMessage({ id: m.id, prog: [p.file, p.loaded, p.total] }); } });
      await asr(new Float32Array(16000), { language: 'arabic', task: 'transcribe' });
      self.postMessage({ id: m.id, ok: true });
    } else if (m.t === 'dengar') {
      const r = await asr(m.audio, { language: 'arabic', task: 'transcribe' });
      self.postMessage({ id: m.id, ok: true, teks: String((r && r.text) || '') });
    } else if (m.t === 'skor') {
      self.postMessage({ id: m.id, ok: true, lp: await skorTeks(m.audio, m.teks) });
    }
  } catch (er) { self.postMessage({ id: m.id, ok: false, galat: String((er && er.message) || er) }); }
};`;
  function pbProg(prog) {
    let L = 0, J = 0; Object.values(prog).forEach((x) => { L += x[0]; J += x[1]; });
    J = Math.max(J, PB_MB * 1e6 * 0.95);
    pbPendengar.forEach((f) => { try { f(L, J); } catch (e) {} });
  }
  function pbMesinPekerja(prog) {
    return new Promise((ok, no) => {
      let w;
      try { w = new Worker(URL.createObjectURL(new Blob([PB_KERJA], { type: 'text/javascript' })), { type: 'module' }); } catch (e) { return no(e); }
      const tunggu = new Map(); let id = 0, antre = Promise.resolve();
      w.onmessage = (e) => {
        const m = e.data, t = tunggu.get(m.id); if (!t) return;
        if (m.prog) { prog[m.prog[0]] = [m.prog[1], m.prog[2]]; pbProg(prog); return; }
        tunggu.delete(m.id); if (m.ok) t[0](m); else t[1](new Error(m.galat));
      };
      w.onerror = (e) => { tunggu.forEach((t) => t[1](new Error((e && e.message) || 'Pemeriksa gagal dijalankan'))); tunggu.clear(); };
      const kirim = (m, tr) => new Promise((a, b) => { const i = ++id; tunggu.set(i, [a, b]); w.postMessage(Object.assign({ id: i }, m), tr || []); });
      kirim({ t: 'muat', model: PB_MODEL, dtype: PB_DTYPE }).then(() => ok({
        pekerja: true,
        // satu per satu (antre) agar pemeriksaan tidak bertumpuk
        dengar: (a) => { const x = new Float32Array(a); const p = antre.then(() => kirim({ t: 'dengar', audio: x }, [x.buffer])).then((m) => m.teks); antre = p.catch(() => {}); return p; },
        skor: (a, teks) => { const x = new Float32Array(a); const p = antre.then(() => kirim({ t: 'skor', audio: x, teks }, [x.buffer])).then((m) => m.lp); antre = p.catch(() => {}); return p; }
      }), (e) => { try { w.terminate(); } catch (er) {} no(e); });
    });
  }
  // cadangan bila pekerja tidak bisa dibuat: model di halaman utama (hanya untuk memeriksa rekaman)
  function pbMesinUtama(prog) {
    return import(PB_TJS).then((T) => {
      T.env.allowLocalModels = false;
      return T.pipeline('automatic-speech-recognition', PB_MODEL, { dtype: PB_DTYPE, progress_callback: (p) => { if (!p || p.status !== 'progress' || !p.total) return; prog[p.file] = [p.loaded, p.total]; pbProg(prog); } });
    }).then((asr) => ({ pekerja: false, dengar: (a) => asr(a, { language: 'arabic', task: 'transcribe' }).then((r) => String((r && r.text) || '')) }));
  }
  const pbDidukung = () => typeof WebAssembly === 'object' && !!(window.AudioContext || window.webkitAudioContext);
  async function pbTersimpan() {
    if (pbMesin) return true;
    try {
      if (!window.caches) return false;
      const c = await caches.open('transformers-cache'), k = await c.keys();
      return k.some((r) => r.url.indexOf(PB_MODEL) >= 0 && /encoder_model/.test(r.url));
    } catch (e) { return false; }
  }
  function pbMuat(onProg) {
    if (pbMesin) return Promise.resolve(pbMesin);
    if (onProg) pbPendengar.add(onProg);
    if (!pbJanji) {
      const prog = {};
      pbJanji = (typeof Worker === 'function' ? pbMesinPekerja(prog).catch(() => pbMesinUtama(prog)) : pbMesinUtama(prog))
        .then((m) => { pbMesin = m; pbPendengar.clear(); return m; })
        .catch((e) => { pbJanji = null; pbPendengar.clear(); throw e; });
    }
    return pbJanji;
  }
  /** Berkas/blob audio → Float32 mono 16 kHz + durasi (detik). */
  async function pbDekode(blob) {
    const buf = await blob.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext, c = new AC();
    let a;
    try { a = await new Promise((ok, no) => { const p = c.decodeAudioData(buf.slice(0), ok, no); if (p && p.then) p.then(ok, no); }); }
    finally { try { c.close(); } catch (e) {} }
    const detik = a.duration;
    try {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const off = new OAC(1, Math.max(1, Math.ceil(detik * 16000)), 16000);
      const src = off.createBufferSource(); src.buffer = a; src.connect(off.destination); src.start(0);
      const r = await off.startRendering();
      return { data: r.getChannelData(0), detik };
    } catch (e) {
      // cadangan: campur kanal lalu turunkan laju sampel secara linear
      const n = a.numberOfChannels, sr = a.sampleRate, L = Math.floor(detik * 16000), out = new Float32Array(L);
      const ch = Array.from({ length: n }, (_, i) => a.getChannelData(i));
      for (let i = 0; i < L; i++) { const x = i * sr / 16000, j = Math.floor(x), f = x - j; let v = 0; for (const d of ch) v += (d[j] || 0) * (1 - f) + (d[j + 1] || 0) * f; out[i] = v / n; }
      return { data: out, detik };
    }
  }
  /** Potong di jeda diam; tiap potongan ≤ 25 detik (model membaca maks. 30 detik sekali jalan). */
  function pbPotong(a, maks) {
    const fr = 480, nF = Math.floor(a.length / fr), e = new Float32Array(nF);
    for (let f = 0; f < nF; f++) { let t = 0; for (let i = f * fr; i < (f + 1) * fr; i++) t += a[i] * a[i]; e[f] = Math.sqrt(t / fr); }
    const srt = Array.from(e).sort((x, y) => x - y), ambang = Math.max(0.004, (srt[Math.floor(nF * 0.9)] || 0) * 0.12);
    const diam = (f) => e[f] < ambang, maxF = Math.floor((maks || 25) / 0.03), out = [];
    let mulai = 0;
    while (mulai < nF) {
      if (nF - mulai <= maxF) { out.push([mulai, nF]); break; }
      let terbaik = -1, panjang = 0, f = mulai + Math.floor(maxF * 0.4);
      while (f < mulai + maxF) {
        if (diam(f)) { let g = f; while (g < mulai + maxF && diam(g)) g++; if (g - f >= panjang) { panjang = g - f; terbaik = Math.floor((f + g) / 2); } f = g; } else f++;
      }
      const akhir = terbaik > mulai ? terbaik : mulai + maxF;
      out.push([mulai, akhir]); mulai = akhir;
    }
    return out.map(([x, y]) => a.subarray(x * fr, Math.min(a.length, y * fr)));
  }
  async function pbDengarkan(a, onFrac) {
    const mesin = await pbMuat(), bag = pbPotong(a), teks = [];
    const total = bag.reduce((t, b) => t + b.length, 0) || 1; let sudah = 0;
    for (const b of bag) {
      if (b.length >= 16000 * 0.4) teks.push(String(await mesin.dengar(b)).trim());
      sudah += b.length; if (onFrac) onFrac(sudah / total);
      await tunda(0);
    }
    return teks.join(' ');
  }
  /** Kata-kata ayat (urut, sesuai posisi kata di mushaf). */
  async function pbKataAyat(daftar) {
    const res = await Promise.all(daftar.map((k) => ambilJsonCache(`${API}/verses/by_key/${k}?words=true&word_fields=text_imlaei`)));
    const out = [];
    res.forEach((d, i) => (d.verse.words || []).forEach((w) => {
      if (w.char_type_name !== 'word') return;
      const t = w.text_imlaei || w.text || '', n = normAr(t);
      if (n) out.push({ k: daftar[i], pos: w.position, t, n });
    }));
    return out;
  }
  function pbLev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[n];
  }
  function pbMirip(a, b) {
    if (!a && !b) return 1; if (!a || !b) return 0;
    let v = 1 - pbLev(a, b) / Math.max(a.length, b.length);
    const [p, q] = a.length <= b.length ? [a, b] : [b, a];
    if (p.length >= 3 && q.length - p.length <= 2 && (q.startsWith(p) || q.endsWith(p))) v = Math.max(v, 0.8);
    return v;
  }
  /** Penjajaran semi-global: kata tambahan di awal (ta'awudz, basmalah, kode) & di akhir tidak dihitung. */
  function pbJajar(E, H) {
    const n = E.length, m = H.length, D = [], B = [];
    for (let i = 0; i <= n; i++) { D.push(new Float64Array(m + 1).fill(1e9)); B.push(new Array(m + 1)); }
    for (let j = 0; j <= m; j++) { D[0][j] = 0; B[0][j] = ['awal']; }
    for (let i = 1; i <= n; i++) { D[i][0] = i; B[i][0] = ['hapus']; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const s11 = pbMirip(E[i - 1], H[j - 1]);
      let best = D[i - 1][j - 1] + (1 - s11) * 1.2, b = ['11', s11];
      const del = D[i - 1][j] + 1; if (del < best) { best = del; b = ['hapus']; }
      const ins = D[i][j - 1] + (i === n ? 0 : 0.8); if (ins < best) { best = ins; b = ['tambah']; }
      if (i >= 2) { const v = pbMirip(E[i - 2] + E[i - 1], H[j - 1]), c = D[i - 2][j - 1] + (1 - v) * 1.2 + 0.1; if (c < best) { best = c; b = ['21', v]; } }
      if (j >= 2) { const v = pbMirip(E[i - 1], H[j - 2] + H[j - 1]), c = D[i - 1][j - 2] + (1 - v) * 1.2 + 0.1; if (c < best) { best = c; b = ['12', v]; } }
      D[i][j] = best; B[i][j] = b;
    }
    const hasil = new Array(n); let i = n, j = m;
    while (i > 0) {
      const b = B[i][j];
      if (b[0] === 'hapus') { hasil[i - 1] = { s: 0, jenis: 'terlewat' }; i--; }
      else if (b[0] === 'tambah') j--;
      else if (b[0] === '11') { hasil[i - 1] = { s: b[1], h: H[j - 1], j: j - 1 }; i--; j--; }
      else if (b[0] === '21') { hasil[i - 1] = { s: b[1], h: H[j - 1], j: j - 1 }; hasil[i - 2] = { s: b[1], h: H[j - 1], j: j - 1 }; i -= 2; j--; }
      else if (b[0] === '12') { hasil[i - 1] = { s: b[1], h: H[j - 2] + ' ' + H[j - 1], j: j - 2, j2: j - 1 }; i--; j -= 2; }
      else break;
    }
    return hasil;
  }
  function pbNilai(kata, H) {
    const hs = pbJajar(kata.map((w) => w.n), H);
    let cocok = 0, ragu = 0, buruk = 0, deret = 0, deretMaks = 0, posBuruk = null, awalDeret = null;
    const out = kata.map((w, i) => {
      const r = hs[i] || { s: 0, jenis: 'terlewat' };
      const jenis = r.jenis || (r.s >= 0.75 ? 'cocok' : r.s >= 0.5 ? 'ragu' : 'salah');
      if (jenis === 'cocok') cocok++; else if (jenis === 'ragu') ragu++; else buruk++;
      if (jenis === 'salah' || jenis === 'terlewat') { if (!deret) awalDeret = w.k; deret++; if (deret > deretMaks) { deretMaks = deret; posBuruk = awalDeret; } } else deret = 0;
      return { k: w.k, pos: w.pos, t: w.t, jenis, h: r.h || '' };
    });
    const n = kata.length || 1, skor = (cocok + ragu * 0.5) / n;
    if (!posBuruk) { const x = out.find((w) => w.jenis === 'salah' || w.jenis === 'terlewat') || out.find((w) => w.jenis === 'ragu'); if (x) posBuruk = x.k; }
    return { kata: out, n: kata.length, cocok, ragu, buruk, skor, deretMaks, posBuruk, lulus: skor >= PB_LULUS && deretMaks < 3 };
  }
  /** Kode acak harus terdengar di bagian awal rekaman. */
  function pbCekKode(kodeKata, H) {
    if (!kodeKata.length) return true;
    const hs = pbJajar(kodeKata.map((w) => w.n), H.slice(0, kodeKata.length + 16));
    const ok = hs.filter((r) => r && !r.jenis && r.s >= 0.5).length;
    return ok >= Math.ceil(kodeKata.length * 0.7);
  }
  /** o: { blob | data+detik, awal, akhir, kode:[kunci ayat], onTahap(teks, 0..1) } */
  async function pbPeriksa(o) {
    const tahap = o.onTahap || (() => {});
    if (!pbDidukung()) throw new Error('Browser ini belum mendukung pemeriksa bacaan.');
    let data = o.data, detik = o.detik;
    if (!data) { tahap('Membaca rekaman…', 0); const d = await pbDekode(o.blob); data = d.data; detik = d.detik; }
    if (detik > PB_MAKS + 0.5) { const e = new Error('Rekaman lebih dari 3 menit.'); e.kode = 'durasi'; e.detik = detik; throw e; }
    const [kata, kodeKata] = await Promise.all([pbKataAyat(daftarAyat(o.awal, o.akhir)), o.kode && o.kode.length ? pbKataAyat(o.kode) : Promise.resolve(null)]);
    if (!pbMesin) tahap('Menyiapkan pemeriksa bacaan…', 0);
    await pbSiapkan(tahap, true);
    tahap('Memeriksa bacaan… 0%', 0);
    const teks = await pbDengarkan(data, (f) => tahap(`Memeriksa bacaan… ${Math.round(f * 100)}%`, f));
    const H = teks.split(/\s+/).map(normAr).filter(Boolean);
    const v = pbNilai(kata, H);
    v.kodeOk = kodeKata ? pbCekKode(kodeKata, H) : null;
    return Object.assign(v, { awal: o.awal, akhir: o.akhir, teks, detik, data });
  }
  /* ---------- ikuti rekaman setoran kata demi kata (pemeriksaan admin) ---------- */
  /** Kata ayat dengan teks Utsmani (tampilan) & imla'i (pemeriksa). */
  async function pbKataUtsmani(awal, akhir) {
    await muatSurah();
    const daftar = daftarAyat(awal, akhir);
    const res = await Promise.all(daftar.map((k) => ambilJsonCache(`${API}/verses/by_key/${k}?words=true&word_fields=text_imlaei,text_uthmani`)));
    const out = [];
    res.forEach((d, i) => (d.verse.words || []).forEach((w) => {
      if (w.char_type_name !== 'word') return;
      const t = w.text_imlaei || w.text || '', n = normAr(t);
      if (n) out.push({ k: daftar[i], pos: w.position, t, u: w.text_uthmani || t, n });
    }));
    return out;
  }
  /** Rentang bersuara (detik) di sepotong suara. */
  function pbBersuara(b) {
    const fr = 480, nF = Math.floor(b.length / fr); if (nF < 2) return [0, b.length / 16000];
    const e = new Float32Array(nF);
    for (let f = 0; f < nF; f++) { let t = 0; for (let i = f * fr; i < (f + 1) * fr; i++) t += b[i] * b[i]; e[f] = Math.sqrt(t / fr); }
    const srt = Array.from(e).sort((x, y) => x - y), ambang = Math.max(0.004, (srt[Math.floor(nF * 0.9)] || 0) * 0.15);
    let a = 0, z = nF - 1; while (a < z && e[a] < ambang) a++; while (z > a && e[z] < ambang) z--;
    return [a * 0.03, (z + 1) * 0.03];
  }
  /** o: { blob, awal, akhir, onTahap(teks, 0..1) } → { kata:[{ k, pos, t, u, jenis, mulai, akhir }], detik, cocok, ragu, buruk } */
  /** Muat pemeriksa; bila sudah tersimpan di perangkat, dibaca dari penyimpanan (tanpa kuota) — labelnya dibedakan. */
  async function pbSiapkan(tahap, porsi) {
    if (pbMesin) return pbMesin;
    const ada = await pbTersimpan();
    const m = await pbMuat((l, j) => tahap(ada ? `Membuka pemeriksa dari perangkat · ${Math.round(l / j * 100)}% (tanpa kuota)` : `Mengunduh pemeriksa bacaan (sekali saja) · ${(l / 1e6).toFixed(1)} dari ${Math.round(j / 1e6)} MB`, porsi ? l / j : 0));
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    return m;
  }
  async function pbIkuti(o) {
    const tahap = o.onTahap || (() => {});
    if (!pbDidukung()) throw new Error('Browser ini belum mendukung pemeriksa bacaan.');
    tahap('Membaca rekaman…', 0);
    const [{ data, detik }, kata] = await Promise.all([pbDekode(o.blob), pbKataUtsmani(o.awal, o.akhir)]);
    if (detik > PB_MAKS * 2 + 1) { const e = new Error('Rekaman terlalu panjang untuk diikuti.'); e.kode = 'durasi'; throw e; }
    const mesin = await pbSiapkan(tahap, false);
    // potongan pendek (≤ 8 dtk, dipotong di jeda) → kata hasil dengar beserta perkiraan waktunya
    const bag = pbPotong(data, 8), H = [], W = [], total = data.length || 1; let sudah = 0;
    for (const b of bag) {
      const t0 = (b.byteOffset - data.byteOffset) / 4 / 16000;
      if (b.length >= 16000 * 0.4) {
        const h = String(await mesin.dengar(b)).trim().split(/\s+/).map(normAr).filter(Boolean);
        const [v0, v1] = pbBersuara(b), a0 = t0 + v0, a1 = t0 + Math.max(v1, v0 + 0.2);
        const tot = h.reduce((x, w) => x + w.length + 1, 0) || 1; let c = 0;
        h.forEach((w) => { const m = a0 + (a1 - a0) * c / tot; c += w.length + 1; H.push(w); W.push([m, a0 + (a1 - a0) * c / tot]); });
      }
      sudah += b.length; tahap(`Mendengarkan bacaan… ${Math.round(sudah / total * 100)}%`, 0.75 * sudah / total);
      await tunda(0);
    }
    const v = pbNilai(kata, H), hs = pbJajar(kata.map((w) => w.n), H);
    const out = kata.map((w, i) => {
      const r = hs[i], ada = r && r.j != null && W[r.j];
      return { k: w.k, pos: w.pos, t: w.t, u: w.u, jenis: v.kata[i].jenis, h: v.kata[i].h,
        mulai: ada ? W[r.j][0] : null, akhir: ada ? W[r.j2 != null ? r.j2 : r.j][1] : null };
    });
    // bacaan ayat dimulai setelah lafaz pembuka yang terdengar (ta'awudz, basmalah, kode) — bukan dari detik 0
    const jAwal = hs.find((r) => r && r.j != null && W[r.j]), awalBaca = jAwal && jAwal.j > 0 ? W[jAwal.j - 1][1] : 0;
    // kata yang tidak terdengar: waktunya diisi di antara tetangganya (dibagi menurut panjang kata)
    for (let i = 0; i < out.length;) {
      if (out[i].mulai != null) { i++; continue; }
      let j = i; while (j < out.length && out[j].mulai == null) j++;
      const a = i ? out[i - 1].akhir : awalBaca, z = j < out.length ? out[j].mulai : detik;
      const pj = out.slice(i, j).map((w) => normAr(w.t).length + 1), tot = pj.reduce((x, y) => x + y, 0) || 1; let c = 0;
      for (let q = i; q < j; q++) { out[q].mulai = a + (z - a) * c / tot; c += pj[q - i]; out[q].akhir = a + (z - a) * c / tot; }
      i = j;
    }
    for (let i = 1; i < out.length; i++) if (out[i].mulai < out[i - 1].mulai) out[i].mulai = out[i - 1].mulai;
    // kata yang diragukan diperiksa ulang dengan verifikasi paksa (teks mushaf dengan vs tanpa kata itu)
    const bersih = (t) => String(t || '').replace(/[ؐ-ؚۖ-ۭ]/g, '');
    const cek = out.map((w, i) => i).filter((i) => out[i].jenis !== 'cocok').slice(0, 40);
    if (mesin.skor && cek.length) {
      for (let n = 0; n < cek.length; n++) {
        const i = cek[n], w = out[i];
        tahap(`Memeriksa ulang kata yang diragukan… ${n + 1}/${cek.length}`, 0.75 + 0.25 * n / cek.length);
        const t0 = Math.max(0, out[Math.max(0, i - 3)].mulai - 0.35), t1 = Math.min(detik, out[Math.min(out.length - 1, i + 2)].akhir + 0.5);
        if (t1 - t0 < 0.6 || t1 - t0 > 28) continue;
        const audio = data.slice(Math.floor(t0 * 16000), Math.floor(t1 * 16000));
        const ses = out.slice(i + 1, i + 3).map((x) => bersih(x.t)), teks = [];
        for (let p = 1; p <= 3 && i - p >= 0; p++) { const pre = out.slice(i - p, i).map((x) => bersih(x.t)); teks.push(pre.concat(bersih(w.t), ses).join(' '), pre.concat(ses).join(' ')); }
        if (!teks.length) teks.push([bersih(w.t)].concat(ses).join(' '), ses.join(' ') || '.');
        try {
          const r = await mesin.skor(audio, teks), lp = r.map((x) => x[0]), nt = r.map((x) => x[1]);
          let best = -1e9, bi = 0, bj = 0;
          for (let q = 0; q + 1 < lp.length; q += 2) for (let k = 0; k < 2; k++) if (lp[q + k] > best) { best = lp[q + k]; bi = q; bj = q + k; }
          if (best / Math.max(1, nt[bj]) < -1.5) { w.jenis = 'ragu'; continue; }
          const d = lp[bi] - lp[bi + 1];
          w.d = +d.toFixed(1);
          w.jenis = d >= -2 ? 'cocok' : d <= -6 ? (w.jenis === 'ragu' ? 'salah' : w.jenis) : 'ragu';
        } catch (e) { w.jenis = 'ragu'; }
        await tunda(0);
      }
    } else cek.forEach((i) => { if (out[i].jenis === 'salah' || out[i].jenis === 'terlewat') out[i].jenis = 'ragu'; });   // tanpa verifikasi: tidak menyalahkan
    tahap('Selesai', 1);
    const hit = (j) => out.filter((w) => w.jenis === j).length;
    return { kata: out, detik, cocok: hit('cocok'), ragu: hit('ragu'), buruk: hit('salah') + hit('terlewat') };
  }
  /** Kata yang perlu didengar admin (ringkas, untuk disimpan). */
  const pbRincian = (v) => v.kata.filter((w) => w.jenis !== 'cocok').slice(0, 40).map((w) => ({ k: w.k, p: w.pos, t: w.t, j: w.jenis, h: w.h }));
  /** Rekaman besar diperkecil (WAV 8 kHz 8-bit ≈ 1,4 MB per 3 menit) agar hemat penyimpanan. */
  function pbWav8(a) {
    const n = Math.floor(a.length / 2), buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const tulis = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    let maks = 0; for (let i = 0; i < a.length; i++) { const x = Math.abs(a[i]); if (x > maks) maks = x; }
    const g = maks > 0 ? Math.min(4, 0.95 / maks) : 1;
    tulis(0, 'RIFF'); v.setUint32(4, 36 + n, true); tulis(8, 'WAVE'); tulis(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tulis(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, (a[2 * i] + a[2 * i + 1]) * 0.5 * g)); v.setUint8(44 + i, Math.round((x + 1) * 127.5)); }
    return new Blob([buf], { type: 'audio/wav' });
  }
  const pbRingkas = (blob, data) => (blob && blob.size <= 1.6e6 ? blob : pbWav8(data));
  const pbMenit = (d) => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}`;

  /* ---------- hasil pemeriksaan di mushaf ---------- */
  async function pbTampilkan(v, o) {
    o = o || {};
    pbTutup();
    if (Q.uji && Q.uji.aktif) ujiSelesai(true);
    Q.periksaB = { v, peta: new Map(v.kata.map((w) => [w.k + '|' + w.pos, w.jenis])), uA: urut(v.awal), uZ: urut(v.akhir),
      label: o.label || labelRentang({ awal: v.awal, akhir: v.akhir }), blob: o.blob || null, lulus: o.lulus != null ? !!o.lulus : v.lulus, catatan: o.catatan || '' };
    const P = Q.periksaB;
    await keAyat(v.awal);
    if (!Q || Q.periksaB !== P) return;
    Q.dipilih = null; tandaiSemua();
    Q.el.classList.add('pb'); pbTandai(true); pbPita();
    const x = v.kata.find((w) => w.jenis !== 'cocok');
    ujiStatus(x ? 'Kata bertanda kuning ragu, merah salah atau terlewat' : 'Semua kata cocok', 3600);
  }
  function pbTandai(anim) {
    const P = Q && Q.periksaB; if (!P) return;
    const KELAS = { cocok: 'pb-ok', ragu: 'pb-ragu', salah: 'pb-salah', terlewat: 'pb-lewat' }, antre = [];
    Q.el.classList.add('pb');
    Q.el.querySelectorAll('.qk-buka .qk-k[data-a]').forEach((el) => {
      el.classList.remove('pbk', 'pb-ok', 'pb-ragu', 'pb-salah', 'pb-lewat', 'pb-luar', 'pb-tunda');
      const u = urut(el.dataset.a);
      if (u < P.uA || u > P.uZ) { el.classList.add('pb-luar'); return; }
      const j = el.classList.contains('end') ? 'cocok' : P.peta.get(el.dataset.a + '|' + el.dataset.w) || 'cocok';
      el.classList.add('pbk', KELAS[j] || 'pb-ok');
      if (anim && !kurangiGerak()) { el.classList.add('pb-tunda'); antre.push(el); }
    });
    const jeda = Math.min(45, 2600 / Math.max(1, antre.length));
    antre.forEach((el, n) => setTimeout(() => el.classList.remove('pb-tunda'), 150 + n * jeda));
  }
  function pbPita() {
    const P = Q && Q.periksaB; let p = Q && Q.el.querySelector('.qk-pbp:not(.keluar)');
    if (!P) { if (p) tutupHalus(p); return; }
    if (!p) {
      p = document.createElement('div'); p.className = 'qk-pbp';
      p.addEventListener('pointerdown', (e) => e.stopPropagation());
      p.addEventListener('click', (e) => {
        e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pb === 'tutup') pbTutup(); else if (b.dataset.pb === 'putar') pbPutar(b);
      });
      Q.el.appendChild(p);
    }
    const v = P.v, info = [v.buruk ? v.buruk + ' salah/terlewat' : '', v.ragu ? v.ragu + ' ragu' : ''].filter(Boolean).join(' · ') || v.n + ' kata cocok';
    p.innerHTML = `${ik('koreksi')}<span class="lbl">Hasil pemeriksaan</span><b>${esc(P.label)}</b><span class="nilai ${P.lulus ? 'lulus' : 'gagal'}">${P.catatan ? esc(P.catatan) : (P.lulus ? 'Lulus' : 'Belum lulus') + ' · ' + Math.round(v.skor * 100) + '%'}</span><span class="jejak">${esc(info)}</span>`
      + (P.blob ? `<button type="button" class="garis" data-pb="putar">${ik('putar')}<span>Putar</span></button>` : '') + `<button type="button" data-pb="tutup">Tutup</button>`;
  }
  function pbPutar(b) {
    const P = Q && Q.periksaB; if (!P || !P.blob) return;
    const label = (main) => { const x = Q && Q.el.querySelector('.qk-pbp [data-pb="putar"]'); if (x) x.innerHTML = ik(main ? 'jeda' : 'putar') + `<span>${main ? 'Jeda' : 'Putar'}</span>`; };
    if (!P.audio) { P.url = URL.createObjectURL(P.blob); P.audio = new Audio(P.url); P.audio.onended = () => label(false); }
    if (P.audio.paused) { berhenti(true); P.audio.play().then(() => label(true)).catch(() => label(false)); } else { P.audio.pause(); label(false); }
  }
  function pbTutup() {
    const P = Q && Q.periksaB; if (!P) return;
    Q.periksaB = null;
    if (P.audio) { try { P.audio.pause(); } catch (e) {} }
    if (P.url) URL.revokeObjectURL(P.url);
    Q.el.classList.remove('pb');
    Q.el.querySelectorAll('.qk-k.pbk,.qk-k.pb-luar').forEach((el) => el.classList.remove('pbk', 'pb-ok', 'pb-ragu', 'pb-salah', 'pb-lewat', 'pb-luar', 'pb-tunda'));
    pbPita();
  }

  /* ---------- jendela unggah rekaman (latihan & tebusan) ----------
   * o: { judul, awal, akhir, label, terkunci (rentang tetap), kode:[kunci ayat], berlaku (teks jam) }
   * Hasil (Promise): { lulus, sebab, info, periksa, blob, simpan, detik, sumber:'unggah' } */
  function pbBukaUnggah(o) {
    o = o || {};
    return new Promise((selesai) => {
      if (!Q) return selesai({ lulus: false, sebab: 'belumsiap' });
      try { ujiTutupMenu(); } catch (e) {}
      tutupMenu();
      const awalHal = () => { const el = Q.el.querySelector('.qk-buka .qk-k[data-a]'); return el ? el.dataset.a : '1:1'; };
      const r0 = o.awal ? { awal: o.awal, akhir: o.akhir || o.awal } : Q.rentang ? { awal: Q.rentang.awal, akhir: Q.rentang.akhir } : { awal: Q.dipilih || awalHal(), akhir: Q.dipilih || awalHal() };
      const A = pecah(r0.awal), B = pecah(r0.akhir), pasti = !!o.terkunci, label0 = o.label || labelRentang(r0);
      const t = document.createElement('div'); t.className = 'qk-tirai qk-pb-dlg';
      t.innerHTML = `<div class="qk-kotak"><h4><span>${ik('unggah')}${esc(o.judul || 'Periksa rekaman bacaan')}</span><button class="tutup" aria-label="Tutup">${ik('tutup')}</button></h4>
        ${pasti ? `<div class="qk-pb-target"><small>Hafalan yang diuji</small><b>${esc(label0)}</b></div>` : `<fieldset class="qk-set"><legend>Ayat yang dibaca di rekaman</legend>
          <div class="brs"><b>Dari</b><select data-u="s1">${opsiSurah(A.s)}</select><select data-u="a1">${opsiAyat(A.s, A.a)}</select></div>
          <div class="brs"><b>Sampai</b><select data-u="s2">${opsiSurah(B.s)}</select><select data-u="a2">${opsiAyat(B.s, B.a)}</select></div></fieldset>`}
        ${o.kode && o.kode.length ? `<div class="qk-pb-langkah"><b>1</b><span>Awali rekaman dengan membaca kode ini:</span></div>
          <div class="qk-pb-kode" data-u="kode"><small>Memuat kode…</small></div>
          <div class="qk-pb-langkah"><b>2</b><span>Lanjutkan dengan <b>${esc(label0)}</b> dari hafalan, tanpa melihat mushaf.</span></div>
          ${o.berlaku ? `<div class="qk-pb-ket">Kode ini hanya berlaku untuk rekaman yang dibuat sekarang, sampai pukul ${esc(o.berlaku)}.</div>` : ''}` : ''}
        <div class="qk-pb-ket">Rekam dengan aplikasi perekam suara di HP, dekatkan ke mulut, di tempat yang tenang. Panjang rekaman maksimal 3 menit.</div>
        <input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg,.oga,.opus,.webm,.aac,.flac" data-u="berkas" hidden>
        <button type="button" class="qk-pb-pilih" data-u="pilih">${ik('unggah')}<span>Pilih rekaman</span><small>m4a · mp3 · wav · ogg</small></button>
        <div class="qk-pb-status" data-u="status" hidden></div>
        <div class="qk-pb-bar" data-u="bar" hidden><i></i></div>
        <div class="qk-pb-ket" data-u="model" hidden></div>
        <div class="qk-aksi"><button class="qk-tb" data-u="batal">Batal</button><button class="qk-tb utama" data-u="periksa" disabled>${ik('koreksi')}Periksa bacaan</button></div></div>`;
      Q.el.appendChild(t);
      const v = (n) => t.querySelector(`[data-u="${n}"]`);
      t.querySelectorAll('select').forEach((x) => pilKan(x));
      let sel = null, sibuk = false, beres = false;
      const status = (teks, kelas) => { const el = v('status'); el.hidden = !teks; el.className = 'qk-pb-status' + (kelas ? ' ' + kelas : ''); el.textContent = teks || ''; };
      const bar = (f) => { const el = v('bar'); el.hidden = f == null; if (f != null) el.style.setProperty('--p', Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'); };
      const akhiri = (h) => { if (beres) return; beres = true; tutupHalus(t); selesai(h); };
      if (!pbDidukung()) { status('Browser ini belum mendukung pemeriksa bacaan. Gunakan Chrome, Edge, atau Safari terbaru.', 'galat'); v('pilih').disabled = true; }
      pbTersimpan().then((ada) => { if (ada || !t.isConnected) return; const m = v('model'); m.hidden = false; m.textContent = `Pemeriksa bacaan (± ${PB_MB} MB) diunduh sekali saat pertama memeriksa, lalu tersimpan di browser ini.`; });
      if (o.kode && o.kode.length) {
        Promise.all(o.kode.map((k) => ambilJsonCache(`${API}/verses/by_key/${k}?fields=text_uthmani`))).then((ds) => {
          const el = v('kode'); if (!el) return;
          el.innerHTML = ds.map((d, i) => `${esc(String(d.verse.text_uthmani || '').trim())} ﴿${angkaAr(pecah(o.kode[i]).a)}﴾`).join(' &nbsp;·&nbsp; ')
            + `<small>${o.kode.map((k) => esc(labelAyat(k))).join(', lalu ')}</small>`;
        }).catch(() => { const el = v('kode'); if (el) el.innerHTML = `<small>${o.kode.map((k) => esc(labelAyat(k))).join(', lalu ')}</small>`; });
      }
      t.addEventListener('change', async (e) => {
        const n = e.target.dataset.u;
        if (n === 's1') { v('a1').innerHTML = opsiAyat(+v('s1').value, 1); segarPil(v('a1')); }
        if (n === 's2') { v('a2').innerHTML = opsiAyat(+v('s2').value, SURAH[+v('s2').value - 1].ayat); segarPil(v('a2')); }
        if (n !== 'berkas') return;
        const f = e.target.files && e.target.files[0]; e.target.value = '';
        if (!f) return;
        sel = null; v('periksa').disabled = true; bar(null);
        v('pilih').querySelector('span').textContent = f.name;
        if (f.size > 40 * 1024 * 1024) return status('Berkas terlalu besar. Gunakan rekaman suara biasa dari HP (maksimal 3 menit).', 'galat');
        status('Membaca rekaman…');
        try {
          const d = await pbDekode(f);
          if (!t.isConnected) return;
          if (d.detik > PB_MAKS + 0.5) return status(`Rekaman ${pbMenit(d.detik)} melebihi batas 3:00. Rekam ulang lebih ringkas.`, 'galat');
          if (d.detik < 2) return status('Rekaman terlalu singkat.', 'galat');
          sel = { f, d }; v('periksa').disabled = false;
          status(`Durasi ${pbMenit(d.detik)} · siap diperiksa`, 'ok');
        } catch (er) { if (t.isConnected) status('Format rekaman tidak bisa dibaca. Gunakan m4a, mp3, atau wav.', 'galat'); }
      });
      t.addEventListener('click', async (e) => {
        if (sibuk) return;
        if (e.target === t || e.target.closest('.tutup') || e.target.closest('[data-u="batal"]')) return akhiri({ lulus: false, sebab: 'batal' });
        if (e.target.closest('[data-u="pilih"]')) return v('berkas').click();
        if (!e.target.closest('[data-u="periksa"]') || !sel) return;
        let awal = r0.awal, akhir = r0.akhir;
        if (!pasti) { awal = kunci(+v('s1').value, +v('a1').value); akhir = kunci(+v('s2').value, +v('a2').value); if (urut(akhir) < urut(awal)) [awal, akhir] = [akhir, awal]; }
        sibuk = true; v('periksa').disabled = true; v('pilih').disabled = true; v('batal').disabled = true; bar(0);
        try {
          const r = await pbPeriksa({ data: sel.d.data, detik: sel.d.detik, awal, akhir, kode: o.kode, onTahap: (s, f) => { status(s); bar(f); } });
          const label = pasti ? label0 : labelRentang({ awal, akhir });
          const kodeGagal = !!(o.kode && o.kode.length) && !r.kodeOk;
          const lulus = r.lulus && !kodeGagal;
          const h = { lulus, sebab: lulus ? null : kodeGagal ? 'kode' : 'periksa', info: { ayat: r.posBuruk, skor: r.skor }, periksa: r, blob: sel.f,
            simpan: lulus ? pbRingkas(sel.f, sel.d.data) : null, detik: Math.round(sel.d.detik), awal, akhir, label, sumber: 'unggah' };
          sibuk = false; akhiri(h);
          await pbTampilkan(r, { blob: sel.f, label, lulus, catatan: kodeGagal ? 'Kode tidak terdengar' : '' });
        } catch (er) {
          sibuk = false; v('pilih').disabled = false; v('batal').disabled = false; v('periksa').disabled = false; bar(null);
          status(er && er.kode === 'durasi' ? er.message : 'Pemeriksa bacaan gagal dimuat. Periksa koneksi internet lalu coba lagi.', 'galat');
          console.warn('[quran] pemeriksa bacaan:', er);
        }
      });
    });
  }

  /* ===================== API ===================== */

  /* =====================================================================
   * CARI AYAT (1.0.8) — pencarian kata di seluruh Al-Qur'an, berjalan di perangkat.
   * Indeks (teks Arab per kata + halaman/baris + terjemahan Kemenag) diunduh sekali
   * dari kekal-assets (quran-cari-1.0.0.json), disimpan di Cache Storage, lalu setiap
   * ketikan dicari secara lokal: cepat, tanpa menunggu server.
   * ===================================================================== */
  const CARI_VERSI_INDEKS = '1.0.0';
  const CARI_URL = () => (O && O.cariUrl) || (ASAL_SKRIP || 'https://kekaldesainer.github.io/kekal-assets/') + `quran-cari-${CARI_VERSI_INDEKS}.json`;
  const CARI_RIWAYAT = SIMPAN + '_cari';

  const TF_CSS = `
  .tf-tirai .qk-kotak{scrollbar-width:thin}
  .mh-ringkas{display:flex;flex-direction:column;gap:6px;margin:4px 0 6px;padding:12px 14px;border-radius:14px;background:#f7f0e2;font-size:12.5px;color:#6b5435}
  .mh-ringkas b{color:#3b2512}
  .mh-batang{height:8px;border-radius:999px;background:#eadfc8;overflow:hidden}.mh-batang i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#14857b,#0f766e);transition:width .45s cubic-bezier(.2,.9,.25,1)}
  .tf-ajak.mh-ajak{margin:0 0 6px}
  *:has(> .tf-tirai) > .qk-at{opacity:0!important;pointer-events:none!important}
  .qk-kotak.tf-panel{width:min(660px,100%);height:min(88%,820px);max-height:none;display:flex;flex-direction:column;padding:0;overflow:hidden}
  .tf-kepala{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid #efe5cf;flex:none}
  .tf-kepala .ik{width:38px;height:38px;border-radius:12px;background:#f3ebdb;color:#7a5428;display:grid;place-items:center;flex:none}.tf-kepala .ik .qk-ik{width:20px;height:20px}
  .tf-kepala .jdl{flex:1;min-width:0;display:flex;flex-direction:column}.tf-kepala .jdl b{font-size:16px;font-weight:800;color:#3b2512}.tf-kepala .jdl small{font-size:12px;font-weight:600;color:#9a8566}
  .tf-btn-bulat{width:38px;height:38px;border-radius:50%;border:0;background:#f3ebdb;color:#5a3b1c;display:grid;place-items:center;cursor:pointer;flex:none;min-height:0;transition:background .15s}
  .tf-btn-bulat:hover{background:#eadfc8}.tf-btn-bulat .qk-ik{width:18px;height:18px}
  .tf-gulir{flex:1;min-height:0;overflow:auto;padding:4px 16px 18px;-webkit-overflow-scrolling:touch}
  .tf-gulir.geser-kiri{animation:tf-dari-kanan .28s cubic-bezier(.2,.9,.25,1)}.tf-gulir.geser-kanan{animation:tf-dari-kiri .28s cubic-bezier(.2,.9,.25,1)}
  @keyframes tf-dari-kanan{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
  @keyframes tf-dari-kiri{from{opacity:0;transform:translateX(-26px)}to{opacity:1;transform:none}}
  .tf-ayat{padding:10px 0 6px}.tf-ayat .qk-ar{font-size:calc(25px * var(--tf-skala,1));margin-bottom:6px}
  .tf-tj{font-size:calc(13.5px * var(--tf-skala,1));line-height:1.7;color:#6b5a43}
  .tf-pk{margin-top:12px;border:1px solid #eadfc8;border-radius:14px;background:#fffdf8;overflow:hidden}
  .tf-pk.buka{border-color:#dcc9a3;box-shadow:0 10px 26px -20px rgba(70,45,10,.45)}
  .tf-pk-kepala{width:100%;display:flex;align-items:center;gap:9px;padding:10px 12px;border:0;background:none;font:inherit;text-align:left;cursor:pointer;color:#3b2512}
  .tf-pk-kepala>.qk-ik{width:17px;height:17px;color:#8a5a1c;flex:none}
  .tf-pk-kepala b{font-size:13.5px;font-weight:800}.tf-pk-kepala small{display:block;font-size:11.5px;font-weight:600;color:#9a8466;margin-top:1px}
  .tf-pk-kepala .chev{margin-left:auto;width:28px;height:28px;border-radius:50%;background:#f7f0e2;display:grid;place-items:center;color:#7a5428;transition:transform .28s cubic-bezier(.2,.9,.25,1);flex:none}
  .tf-pk-kepala .chev .qk-ik{width:16px;height:16px}.tf-pk.buka .chev{transform:rotate(180deg)}
  .tf-pk-badan{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.2,.9,.25,1)}
  .tf-pk.buka .tf-pk-badan{grid-template-rows:1fr}.tf-pk-badan>.dalam{min-height:0;overflow:hidden}
  .tf-pk-kata{display:flex;flex-wrap:wrap;direction:rtl;gap:7px;padding:2px 12px 12px}
  .tf-pk-kata .w{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:58px;max-width:48%;padding:5px 9px 7px;border-radius:11px;background:#fff;border:1px solid #f0e6d2}
  .tf-pk-kata .w .ar{font-family:'Amiri Quran','Amiri',serif;font-size:calc(21px * var(--tf-skala,1));line-height:1.75;color:#2b2118;direction:rtl}
  .tf-pk-kata .w .id{direction:ltr;font-size:calc(11.5px * var(--tf-skala,1));line-height:1.35;color:#6b5a43;text-align:center}
  .tf-pk-pesan{padding:4px 14px 12px;font-size:12.5px;color:#8a7458}
  .tf-pk-kaki{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 12px;border-top:1px dashed #eadfc8;font-size:11.5px;color:#8a7458}
  .tf-pk-kaki .qk-ik{width:14px;height:14px}.tf-pk-kaki .ok{display:inline-flex;align-items:center;gap:5px;color:#0f6e56;font-weight:700}
  .tf-pk-kaki .isi{flex:1;min-width:150px}
  .tf-pk-kaki button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:1px solid #dcc9a3;background:#fff;color:#6a4a26;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
  .tf-pk-kaki button.utama{background:#5b3a1a;border-color:#5b3a1a;color:#fff}
  .tf-pk-kaki button:disabled{opacity:.55;cursor:default}
  .tf-pk-kaki .jalur{flex-basis:100%;height:5px;border-radius:5px;background:#f1e7d3;overflow:hidden}.tf-pk-kaki .jalur i{display:block;height:100%;width:var(--p,0%);background:linear-gradient(90deg,#c29a62,#8a5a1c);transition:width .3s}
  .tf-pk-sumber{padding:0 12px 10px;font-size:10.5px;color:#a8977c}
  .tf-chips{display:flex;gap:6px;flex-wrap:wrap;padding:12px 0 4px;position:sticky;top:-4px;z-index:2;background:linear-gradient(#fffdf8 82%,rgba(255,253,248,0))}
  .tf-chip{display:inline-flex;align-items:center;gap:6px;height:32px;min-height:0;padding:0 12px 0 6px;border-radius:999px;border:1px solid #e3d5b8;background:#fff;color:#7a6446;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
  .tf-chip .bhs{font-size:10px;font-weight:800;padding:2px 5px;border-radius:6px;background:#f3ebdb;color:#8a6a3c}
  .tf-chip.on{background:#5a3b1c;border-color:#5a3b1c;color:#fff}.tf-chip.on .bhs{background:rgba(255,255,255,.18);color:#fff}
  .tf-chip.kelola{padding:0 12px;border-style:dashed;color:#8a5a1c}.tf-chip.kelola .qk-ik{width:15px;height:15px}
  .tf-kartu-wadah{display:flex;flex-direction:column;gap:10px;padding-top:8px}
  .tf-kartu{border:1px solid #eadfc8;border-radius:16px;background:#fff;overflow:hidden;transition:box-shadow .2s,border-color .2s}
  .tf-kartu.buka{border-color:#dcc9a3;box-shadow:0 12px 30px -20px rgba(70,45,10,.45)}
  .tf-k-kepala{width:100%;display:flex;align-items:center;gap:8px;padding:12px 14px;min-height:0;border:0;background:none;font:inherit;text-align:left;cursor:pointer;color:#3b2512}
  .tf-k-kepala b{font-size:14.5px;font-weight:800}
  .tf-k-kepala .ar,.tf-baris .ar{font-family:'Amiri',serif;font-size:16px;font-weight:400;color:#8a7458}
  .tf-k-kepala .bhs{font-size:10px;font-weight:800;padding:2px 6px;border-radius:6px;background:#e7f3ef;color:#0f6e56}.tf-k-kepala .bhs.ar{background:#f3ebdb;color:#8a6a3c}
  .tf-k-kepala .rentang{font-style:normal;font-size:11px;font-weight:700;color:#8a5a1c;background:#fbf3e3;border-radius:999px;padding:2px 8px}
  .tf-k-kepala .chev{margin-left:auto;width:28px;height:28px;border-radius:50%;background:#f7f0e2;display:grid;place-items:center;color:#7a5428;transition:transform .28s cubic-bezier(.2,.9,.25,1);flex:none}
  .tf-kartu.buka .chev{transform:rotate(180deg)}.tf-k-kepala .chev .qk-ik{width:16px;height:16px}
  .tf-k-badan{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.2,.9,.25,1)}
  .tf-kartu.buka .tf-k-badan{grid-template-rows:1fr}
  .tf-k-badan>.dalam{overflow:hidden;min-height:0}
  .tf-teks{padding:0 16px;color:#2f2619;user-select:text;-webkit-user-select:text}
  .tf-teks p{margin:0 0 .85em}
  .tf-teks.id{font-size:calc(15px * var(--tf-skala,1));line-height:1.8}
  .tf-teks.ar{font-family:'Amiri',serif;font-size:calc(20px * var(--tf-skala,1));line-height:2;text-align:right}
  .tf-catatan{font-size:12px!important;color:#8a5a1c;background:#fbf3e3;border-radius:10px;padding:6px 10px;font-family:inherit;direction:ltr;text-align:left}
  .tf-redup{color:#8a7458;font-size:13.5px;direction:ltr;text-align:left;font-family:inherit}
  .tf-k-kaki{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 16px 14px;border-top:1px dashed #efe5cf;margin-top:4px}
  .tf-k-kaki .sumber{font-size:11px;color:#9a8566}
  .tf-kerangka{display:grid;gap:9px;padding:6px 0 14px}.tf-kerangka i{height:12px;border-radius:6px;background:linear-gradient(90deg,#f3ebdb,#fbf6ec,#f3ebdb);background-size:200% 100%;animation:tf-kilau 1.2s linear infinite}
  .tf-kerangka i:nth-child(2){width:86%}.tf-kerangka i:nth-child(3){width:60%}.tf-kerangka.ar i{height:18px;margin-left:auto}
  @keyframes tf-kilau{to{background-position:-200% 0}}
  .tf-kosong{padding:18px;text-align:center;color:#8a7458;font-size:13.5px;border:1px dashed #e3d5b8;border-radius:14px}
  .tf-ajak{margin-top:12px;width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;min-height:0;border:1px dashed #d4bf96;border-radius:16px;background:#fffaf0;font:inherit;text-align:left;cursor:pointer;color:#3b2512}
  .tf-ajak:hover{background:#fbf3e3}.tf-ajak .ik{width:36px;height:36px;border-radius:50%;background:#5a3b1c;color:#fff;display:grid;place-items:center;flex:none}.tf-ajak .ik .qk-ik{width:18px;height:18px}
  .tf-ajak b{display:block;font-size:13.5px}.tf-ajak small{display:block;font-size:12px;color:#8a7458;margin-top:2px}.tf-ajak>.qk-ik{width:18px;height:18px;color:#8a7458;flex:none}
  .tf-kaki{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #efe5cf;flex:none;background:#fffdf8}
  .tf-kaki button{display:inline-flex;align-items:center;gap:6px;height:40px;min-height:0;padding:0 14px;border-radius:12px;border:1px solid #e3d5b8;background:#fff;color:#5a3b1c;font:inherit;font-size:13px;font-weight:800;cursor:pointer;max-width:42%}
  .tf-kaki button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tf-kaki button:hover{background:#f7efdf}.tf-kaki button:disabled{opacity:.35;cursor:default}.tf-kaki button .qk-ik{width:16px;height:16px;flex:none}
  .tf-kaki .pos{font-size:12px;font-weight:700;color:#9a8566;font-variant-numeric:tabular-nums}
  .qk-kotak.tf-kelola{width:min(560px,100%);display:flex;flex-direction:column;padding:0;overflow:hidden}
  .qk-kotak.tf-kelola .tf-kel-kepala{margin:0;padding:14px 16px 12px 18px;border-bottom:1px solid #efe5cf;flex:none;background:#fffdf8}
  .tf-kel-isi{flex:1;min-height:0;overflow:auto;padding:12px 18px 18px;-webkit-overflow-scrolling:touch}
  .tf-jdl{display:inline-flex;align-items:center;gap:8px}.tf-jdl .qk-ik{width:18px;height:18px;color:#7a5428}
  .tf-ket{margin:0 0 10px;font-size:12.5px;line-height:1.6;color:#7a6446}.tf-ket.kecil{font-size:11px;color:#a08a6a;margin-top:12px}
  .tf-sub{margin:14px 0 6px;font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#8a7458}
  .tf-daftar{border:1px solid #efe5cf;border-radius:14px;overflow:hidden;background:#fff}
  .tf-baris{display:flex;align-items:center;gap:12px;padding:11px 12px;border-top:1px solid #f3ebdb}.tf-baris:first-child{border-top:0}
  .tf-baris .nm{flex:1;min-width:0}.tf-baris .nm b{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;font-size:14px;font-weight:800;color:#3b2512}
  .tf-baris .nm small{display:block;font-size:11.5px;color:#8a7458;margin-top:1px}.tf-baris .nm small.uk{color:#a08a6a}
  .tf-slot{display:inline-flex;align-items:center;gap:8px;flex:none;justify-content:flex-end;text-align:right}
  .tf-unduh{display:inline-flex;align-items:center;gap:7px;height:36px;min-height:0;padding:0 14px 0 10px;border-radius:999px;border:1px solid #d4bf96;background:#fff;color:#5a3b1c;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;transition:background .15s,transform .1s}
  .tf-unduh.kecil{height:30px;padding:0 10px 0 8px;font-size:11.5px}.tf-unduh.kecil .qk-ik{width:14px;height:14px}
  .tf-unduh:hover{background:#f7efdf}.tf-unduh:active{transform:scale(.97)}.tf-unduh .qk-ik{width:17px;height:17px}
  .tf-status{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:800;color:#0f6e56;white-space:nowrap}.tf-status .qk-ik{width:15px;height:15px}
  .tf-status.muncul{animation:tf-muncul .35s ease .25s both}
  @keyframes tf-muncul{from{opacity:0;transform:translateX(6px)}to{opacity:1;transform:none}}
  .tf-hapus{width:32px;height:32px;min-height:0;border-radius:50%;border:0;background:#fbefec;color:#a32d2d;display:grid;place-items:center;cursor:pointer}.tf-hapus .qk-ik{width:15px;height:15px}
  .tf-mini{display:inline-flex;align-items:center;gap:5px;height:30px;min-height:0;padding:0 11px;border-radius:999px;border:1px solid #e3d5b8;background:#fff;color:#5a3b1c;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
  .tf-mini.merah{background:#a32d2d;border-color:#a32d2d;color:#fff}.tf-mini .qk-ik{width:14px;height:14px}
  .tf-tanya{font-size:12px;font-weight:700;color:#a32d2d}
  .tf-cincin{position:relative;width:40px;height:40px;min-height:0;border:0;padding:0;background:none;cursor:pointer;flex:none;display:grid;place-items:center;color:#5a3b1c}
  .tf-cincin svg{position:absolute;inset:0;width:40px;height:40px;transform:rotate(-90deg)}
  .tf-cincin circle{fill:none;stroke-width:3}.tf-cincin .jalur{stroke:#efe5cf}
  .tf-cincin .isi{stroke:#0f766e;stroke-linecap:round;stroke-dasharray:94.25;transition:stroke-dashoffset .45s cubic-bezier(.2,.9,.25,1)}
  .tf-cincin b,.qk-cari .tf-perlu .tf-cincin b{position:relative;display:inline;margin:0;font-size:9.5px;line-height:1;font-weight:800;letter-spacing:-.02em;color:#5a3b1c;font-variant-numeric:tabular-nums}
  .tf-cincin i{position:absolute;inset:0;display:grid;place-items:center;opacity:0;transition:opacity .15s}.tf-cincin i .qk-ik{width:15px;height:15px}
  .tf-cincin.jalan:hover b{opacity:0}.tf-cincin.jalan:hover i{opacity:1}
  .tf-cincin.jalan svg{animation:tf-napas 1.6s ease-in-out infinite}
  @keyframes tf-napas{50%{filter:drop-shadow(0 0 3px rgba(15,118,110,.35))}}
  .tf-cincin.galat .isi{stroke:#c2410c}.tf-cincin.galat i{opacity:1;color:#c2410c}
  .tf-cincin.selesai svg{transform:none}.tf-cincin.selesai .isi{stroke:#0f766e;transition:none}
  .tf-cincin.selesai{animation:tf-pantul .5s cubic-bezier(.3,1.6,.5,1)}
  .tf-cincin .cek{fill:none;stroke:#0f766e;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:20;stroke-dashoffset:20;animation:tf-cek .4s ease .12s forwards}
  @keyframes tf-cek{to{stroke-dashoffset:0}}
  @keyframes tf-pantul{0%{transform:scale(.85)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
  .tf-mb{font-size:11.5px;font-weight:700;color:#7a6446;font-variant-numeric:tabular-nums;white-space:nowrap}.tf-mb.salah{color:#c2410c;white-space:normal;max-width:170px}
  @media (max-width:640px){
    .qk-kotak.tf-panel{height:92%;border-radius:22px 22px 0 0;padding-bottom:0}
    .tf-kaki button{padding:0 10px;font-size:12.5px}
    .tf-baris{flex-wrap:wrap}.tf-slot{margin-left:auto;flex-wrap:wrap}
  }
  @media (prefers-reduced-motion:reduce){.tf-gulir.geser-kiri,.tf-gulir.geser-kanan,.tf-cincin.selesai{animation:none}.tf-k-badan{transition:none}}
  /* menu sumber di pencarian */
  .qk-cari .sumber-btn{flex:none;display:inline-flex;align-items:center;gap:6px;height:38px;max-width:46%;padding:0 10px 0 12px;border-radius:12px;border:1px solid #e9dcc3;background:#fbf7ee;color:#5a3b1c;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transition:background .15s}
  .qk-cari .sumber-btn:hover,.qk-cari .sumber-btn[aria-expanded="true"]{background:#f3ebdb}
  .qk-cari .sumber-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qk-cari .sumber-btn .qk-ik{width:16px;height:16px;flex:none;transition:transform .2s}
  .qk-cari .sumber-btn[aria-expanded="true"] .qk-ik{transform:rotate(180deg)}
  .qk-cari .kepala{position:relative}
  .qk-cari .sumber-menu{position:absolute;right:16px;top:calc(100% - 4px);z-index:5;width:min(330px,calc(100% - 32px));max-height:min(440px,60vh);overflow:auto;background:#fff;border:1px solid #e9dcc3;border-radius:16px;box-shadow:0 24px 50px -20px rgba(40,25,5,.45);padding:6px;animation:qk-muncul .16s ease}
  .qk-cari .sumber-menu[hidden]{display:none}
  .qk-cari .sumber-menu h6{margin:8px 10px 4px;font-size:10.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#a08a6a}
  .qk-cari .sumber-menu button{width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:10px;background:none;font:inherit;text-align:left;cursor:pointer;color:#3b2a17}
  .qk-cari .sumber-menu button:hover,.qk-cari .sumber-menu button.on{background:#f7f0e2}
  .qk-cari .sumber-menu button .nm{flex:1;min-width:0;display:flex;flex-direction:column}.qk-cari .sumber-menu button b{font-size:13.5px;font-weight:800}
  .qk-cari .sumber-menu button small{font-size:11.5px;color:#9a8566}.qk-cari .sumber-menu .ar{font-family:'Amiri',serif;font-size:15px;color:#8a7458;font-weight:400}
  .qk-cari .sumber-menu .cek{width:18px;height:18px;color:#0f766e;flex:none}.qk-cari .sumber-menu .uk{font-size:11px;font-weight:700;color:#8a5a1c;background:#fbf3e3;border-radius:999px;padding:2px 7px;white-space:nowrap}
  .qk-cari.tf-mode .mode{display:none}
  .qk-cari.tf-mode .badan{grid-template-columns:1fr}.qk-cari.tf-mode .sisi{display:none}
  .qk-cari .tf-perlu{max-width:520px;margin:28px auto;padding:20px;border:1px solid #efe5cf;border-radius:18px;background:#fff;text-align:center;color:#6a5236}
  .qk-cari .tf-perlu b{display:block;font-size:16px;color:#3b2512;margin:6px 0}.qk-cari .tf-perlu p{margin:0 0 14px;font-size:13.5px;line-height:1.6}
  .qk-cari .tf-perlu .tf-slot{justify-content:center}.qk-cari .tf-perlu .ik{width:46px;height:46px;border-radius:14px;margin:0 auto;background:#f3ebdb;color:#7a5428;display:grid;place-items:center}
  .qk-cari .tf-perlu .tf-status{display:none}
  .qk-cari .item .kutip{display:block;margin-top:6px;font-size:13.5px;line-height:1.75;color:#3b3226}
  .qk-cari .item .kutip.ar{font-family:'Amiri',serif;font-size:17px;line-height:2;direction:rtl;text-align:right}
  .qk-cari .item .kutip mark{background:#fde9b8;color:inherit;border-radius:3px;padding:0 1px}
  @media (max-width:640px){.qk-cari .sumber-btn{max-width:40%;padding:0 8px;font-size:12px}}
  `;

  const CARI_CSS = `
  .qk-cari{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;padding:4vh 14px 14px;background:rgba(24,17,8,.46);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:qk-cari-latar .22s ease both;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2118}
  .qk-cari *{box-sizing:border-box}
  .qk-cari.keluar{animation:qk-cari-latar-k .2s ease forwards}
  .qk-cari .panel{width:min(1000px,100%);height:min(780px,92vh);background:#fffdf8;border-radius:24px;box-shadow:0 40px 90px -30px rgba(30,18,4,.6),0 0 0 1px rgba(90,59,28,.08);display:flex;flex-direction:column;overflow:hidden;animation:qk-cari-masuk .32s cubic-bezier(.2,.9,.25,1.08) both}
  .qk-cari.keluar .panel{animation:qk-cari-keluar .2s ease forwards}
  .qk-cari .kepala{display:flex;align-items:center;gap:10px;padding:16px 16px 12px}
  .qk-cari .kotak{flex:1;min-width:0;display:flex;align-items:center;gap:10px;height:54px;padding:0 10px 0 16px;border-radius:16px;background:#fff;border:2px solid #e9dcc3;box-shadow:0 0 0 4px rgba(200,160,106,.12);transition:border-color .15s,box-shadow .15s}
  .qk-cari .kotak:focus-within{border-color:#b78a4e;box-shadow:0 0 0 5px rgba(200,160,106,.22)}
  .qk-cari .kotak>.qk-ik{width:22px;height:22px;color:#8a6a3c;flex:none}
  .qk-cari input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:17px;color:#2b2118}
  .qk-cari input::placeholder{color:#a8977c}
  .qk-cari .hapus,.qk-cari .tutup{flex:none;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;font:inherit}
  .qk-cari .hapus{width:30px;height:30px;border-radius:50%;background:#3b2a17;color:#fff}.qk-cari .hapus[hidden]{display:none}
  .qk-cari .hapus .qk-ik{width:15px;height:15px}
  .qk-cari .tutup{height:40px;padding:0 14px;border-radius:12px;background:#f3ebdb;color:#5a3b1c;font-size:13px;font-weight:800;gap:6px}
  .qk-cari .tutup:hover{background:#eadfc8}.qk-cari .tutup kbd{font:inherit;font-size:11px;opacity:.65}
  .qk-cari .mode{display:flex;gap:6px;padding:0 16px 10px;flex-wrap:wrap}
  .qk-cari .mode button{height:30px;padding:0 12px;border-radius:999px;border:1px solid #e9dcc3;background:#fff;color:#6a5236;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
  .qk-cari .mode button.on{background:#5a3b1c;border-color:#5a3b1c;color:#fff}
  .qk-cari .badan{flex:1;min-height:0;display:grid;grid-template-columns:230px 1fr;border-top:1px solid #efe5cf}
  .qk-cari .sisi{overflow:auto;padding:16px 14px 20px;border-right:1px solid #efe5cf;background:#fbf7ee}
  .qk-cari .sisi h5,.qk-cari .hasil h5{margin:0 0 8px;font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#8a7458}
  .qk-cari .sisi h5{margin-top:14px}.qk-cari .sisi h5:first-child{margin-top:0}
  .qk-cari .faset{display:flex;flex-direction:column;gap:2px}
  .qk-cari .faset label{display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:9px;font-size:13px;cursor:pointer;color:#3b2a17}
  .qk-cari .faset label:hover{background:#f3ebdb}
  .qk-cari .faset input{width:16px;height:16px;accent-color:#5a3b1c;flex:none}
  .qk-cari .faset span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .qk-cari .faset em{font-style:normal;font-size:12px;color:#a08a6a;font-variant-numeric:tabular-nums}
  .qk-cari .lagi{margin-top:4px;border:0;background:none;color:#8a5a1c;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;padding:4px 8px}
  .qk-cari .hasil{overflow:auto;padding:14px 18px 24px;scroll-behavior:smooth}
  .qk-cari .bagian{padding:4px 0 14px;margin-bottom:12px;border-bottom:1px solid #f1e8d6}
  .qk-cari .bagian:last-child{border-bottom:0}
  .qk-cari .saran button{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border:0;border-radius:10px;background:transparent;font:inherit;font-size:15px;color:#2b2118;cursor:pointer;text-align:left}
  .qk-cari .saran button:hover,.qk-cari .saran button.aktif{background:#f6efe1}
  .qk-cari .saran button .qk-ik{width:16px;height:16px;color:#a08a6a;flex:none}
  .qk-cari .saran button b{font-weight:800}
  .qk-cari .saran .ar{font-family:'Amiri Quran','Amiri','Scheherazade New',serif;font-size:20px;direction:rtl}
  .qk-cari .kepala-hasil{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
  .qk-cari .kepala-hasil small{font-size:12.5px;color:#8a7458;font-weight:600}
  .qk-cari .item{display:flex;gap:14px;width:100%;padding:12px;border:1px solid transparent;border-radius:16px;background:transparent;cursor:pointer;text-align:left;font:inherit;color:inherit;transition:background .15s,border-color .15s;animation:qk-cari-item .28s ease both}
  .qk-cari .item:hover,.qk-cari .item.aktif{background:#fbf5e9;border-color:#efe2c8}
  .qk-cari .lencana{flex:none;width:64px;height:64px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(140deg,#6b4423,#3b2410);color:#f6e7c8;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
  .qk-cari .lencana b{font-size:20px;line-height:1;font-weight:800}
  .qk-cari .lencana small{font-size:10px;font-weight:700;opacity:.75;margin-top:3px}
  .qk-cari .isi{flex:1;min-width:0}
  .qk-cari .judul{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
  .qk-cari .judul b{font-size:15.5px;font-weight:800;color:#2b1d0e}
  .qk-cari .judul span{font-size:12.5px;color:#8a7458;font-weight:600}
  .qk-cari .letak{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  .qk-cari .letak i{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:#f3ebdb;color:#6a5236}
  .qk-cari .letak i.utama{background:#5a3b1c;color:#fff}
  .qk-cari .arab{margin-top:8px;font-family:'Amiri Quran','Amiri','Scheherazade New',serif;font-size:21px;line-height:2;direction:rtl;text-align:right;color:#2b2118;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .qk-cari .arti{margin-top:4px;font-size:13.5px;line-height:1.6;color:#5c4a33;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .qk-cari mark{background:rgba(234,170,40,.38);color:inherit;border-radius:4px;padding:0 1px;box-shadow:0 0 0 1px rgba(234,170,40,.25)}
  .qk-cari .arab mark{background:rgba(234,170,40,.32);padding:0 3px}
  .qk-cari .semua{display:inline-flex;align-items:center;gap:6px;margin-top:10px;border:0;background:none;color:#8a5a1c;font:inherit;font-size:14.5px;font-weight:800;cursor:pointer;padding:6px 4px}
  .qk-cari .semua .qk-ik{width:16px;height:16px}
  .qk-cari .kosong{padding:40px 10px;text-align:center;color:#8a7458;font-size:14px;line-height:1.6}
  .qk-cari .kosong .qk-ik{width:34px;height:34px;color:#c8a06a;display:block;margin:0 auto 10px}
  .qk-cari .contoh{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}
  .qk-cari .contoh button{height:34px;padding:0 14px;border-radius:999px;border:1px solid #e9dcc3;background:#fff;color:#5a3b1c;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
  .qk-cari .contoh button.ar{font-family:'Amiri Quran','Amiri',serif;font-size:17px}
  .qk-cari .muat{padding:60px 10px;text-align:center;color:#8a7458;font-size:14px}
  .qk-cari .muat i{display:block;width:34px;height:34px;margin:0 auto 14px;border-radius:50%;border:3px solid #ecdfc6;border-top-color:#8a5a1c;animation:qk-putar .8s linear infinite}
  .qk-cari .muat .batang{width:min(260px,70%);height:6px;margin:12px auto 0;border-radius:99px;background:#efe5cf;overflow:hidden}
  .qk-cari .muat .batang b{display:block;height:100%;width:0;background:#8a5a1c;transition:width .2s}
  .qk-cari .kaki{display:flex;align-items:center;gap:14px;padding:9px 18px;border-top:1px solid #efe5cf;font-size:11.5px;color:#a08a6a;background:#fbf7ee}
  .qk-cari .kaki kbd{display:inline-block;min-width:20px;padding:1px 5px;border-radius:5px;border:1px solid #e3d5ba;background:#fff;font:inherit;font-size:11px;text-align:center;margin-right:3px;color:#6a5236}
  .qk-cari .kaki .sumber{margin-left:auto}
  .qk-cari .chip-faset{display:none}
  @keyframes qk-cari-latar{from{opacity:0}}
  @keyframes qk-cari-latar-k{to{opacity:0}}
  @keyframes qk-cari-masuk{from{opacity:0;transform:translateY(16px) scale(.97)}}
  @keyframes qk-cari-keluar{to{opacity:0;transform:translateY(10px) scale(.98)}}
  @keyframes qk-cari-item{from{opacity:0;transform:translateY(6px)}}
  @media (max-width:760px){
    .qk-cari{padding:0;align-items:stretch}
    .qk-cari .panel{height:100%;width:100%;border-radius:0}
    .qk-cari .kepala{padding:12px 12px 8px}
    .qk-cari .kotak{height:48px}
    .qk-cari .tutup kbd{display:none}
    .qk-cari .tutup{height:40px;padding:0 12px}
    .qk-cari .badan{grid-template-columns:1fr}
    .qk-cari .sisi{display:none}
    .qk-cari .chip-faset{display:flex;gap:6px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:none}
    .qk-cari .chip-faset::-webkit-scrollbar{display:none}
    .qk-cari .chip-faset button{flex:none;height:30px;padding:0 12px;border-radius:999px;border:1px solid #e9dcc3;background:#fff;color:#5a3b1c;font:inherit;font-size:12.5px;font-weight:700;white-space:nowrap}
    .qk-cari .chip-faset button.on{background:#5a3b1c;border-color:#5a3b1c;color:#fff}
    .qk-cari .chip-faset button em{font-style:normal;opacity:.6;margin-left:4px}
    .qk-cari .hasil{padding:10px 12px 20px}
    .qk-cari .lencana{width:50px;height:50px;border-radius:13px}.qk-cari .lencana b{font-size:17px}
    .qk-cari .arab{font-size:19px}
    .qk-cari .kaki{display:none}
  }
  @media (prefers-reduced-motion:reduce){.qk-cari,.qk-cari .panel,.qk-cari .item{animation:none!important}}
  `;
  const CR = { data: null, janji: null };   // indeks bersama (sekali per halaman web)
  const CARI_HARAKAT = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
  const cariNormAr = (t) => String(t || '').replace(CARI_HARAKAT, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const cariNormId = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'‘`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const cariAdaArab = (t) => /[؀-ۿ]/.test(t);
  const CARI_AWALAN = ['وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك', 'س'];
  /** Kecocokan satu kata Arab dengan token: 3 sama persis, 2.5 dengan awalan (و/ف/ب/ل/ال…), 1.5 diawali token, 1 memuat token. */
  function cocokKataAr(w, tok) {
    if (w === tok) return 3;
    for (const a of CARI_AWALAN) if (w.length > a.length && w.startsWith(a) && w.slice(a.length) === tok) return 2.5;
    const t0 = tok.startsWith('ال') ? tok.slice(2) : tok;
    if (t0 !== tok && w === t0 && t0.length >= 2) return 2.4;
    for (const a of CARI_AWALAN) if (w.startsWith(a) && w.slice(a.length) === t0 && t0.length >= 2) return 2.4;
    if (tok.length >= 2 && w.startsWith(tok)) return 1.5;
    // bentuk turunan: صبر → صبروا / بالصبر / فاصبر (kata dasar ≥ 3 huruf, setelah awalan dilepas)
    if (t0.length >= 3) {
      if (w.startsWith(t0)) return 1.3;
      for (const a of CARI_AWALAN) if (w.length > a.length && w.startsWith(a) && w.slice(a.length).startsWith(t0)) return 1.2;
      if (w.startsWith('ا' + t0) || w.startsWith('فا' + t0) || w.startsWith('وا' + t0)) return 1.1;   // perintah: اصبر / فاصبر / واصبروا
    }
    if (tok.length >= 3 && w.includes(tok)) return 1;
    return 0;
  }
  async function siapkanIndeks(raw) {
    const napas = pembagiKerja(), ayat = [];
    for (const [s, a, j, ar, id, seg] of raw.ayat) {
      const kata = ar.split(' ');
      const segs = seg.split(';').map((x) => { const [p, l, n] = x.split('.').map(Number); return { p, l, n }; });
      const idN = ' ' + cariNormId(id) + ' ';
      ayat.push({ s, a, j, ar, kata, arN: kata.map(cariNormAr), id, idN, segs, p: segs[0].p });
      if (ayat.length % 25 === 0) await napas();
    }
    // kosakata untuk saran (frekuensi)
    const vId = new Map(), vAr = new Map();
    for (const v of ayat) {
      v.idN.trim().split(' ').forEach((w) => { if (w.length > 2) vId.set(w, (vId.get(w) || 0) + 1); });
      v.arN.forEach((w, i) => { if (w.length > 1) { const e = vAr.get(w); if (e) e.n++; else vAr.set(w, { n: 1, asli: v.kata[i] }); } });
      await napas();
    }
    const peta = new Map(ayat.map((v) => [v.s + ':' + v.a, v]));
    return { ayat, peta, vId: [...vId].sort((a, b) => b[1] - a[1]), vAr: [...vAr].sort((a, b) => b[1].n - a[1].n), sumber: raw.sumber };
  }
  async function muatIndeks(kemajuan) {
    if (CR.data) return CR.data;
    if (CR.janji) return CR.janji;
    CR.janji = (async () => {
      const url = CARI_URL();
      let res = null, cache = null;
      try { if (window.caches) { cache = await caches.open('kekal-quran-cari'); res = await cache.match(url); } } catch (e) { cache = null; }
      if (!res) {
        res = await fetch(url, { cache: 'force-cache' });
        if (!res.ok) throw new Error('Indeks pencarian belum tersedia (' + res.status + ')');
        if (cache) { try { await cache.put(url, res.clone()); } catch (e) {} }
      }
      let teks;
      const total = +res.headers.get('content-length') || 0;
      if (res.body && res.body.getReader && kemajuan) {
        const r = res.body.getReader(), bagian = []; let n = 0;
        for (;;) { const { done, value } = await r.read(); if (done) break; bagian.push(value); n += value.length; kemajuan(total ? n / total : Math.min(.95, n / 2.6e6)); }
        teks = new TextDecoder().decode(bagian.length === 1 ? bagian[0] : (() => { const u = new Uint8Array(n); let o = 0; bagian.forEach((b) => { u.set(b, o); o += b.length; }); return u; })());
      } else teks = await res.text();
      CR.data = await siapkanIndeks(JSON.parse(teks));
      return CR.data;
    })();
    try { return await CR.janji; } catch (e) { CR.janji = null; throw e; }
  }
  /** Pencarian: semua kata harus cocok (bila kosong, jatuh ke "mendekati"). Hasil diurutkan menurut relevansi. */
  function jalankanCari(D, q, mode) {
    q = String(q || '').trim();
    if (!q) return null;
    // navigasi langsung: "2:255", "2 255", "al baqarah 255", "kahfi"
    const nav = [];
    const mk = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
    if (mk) { const s = +mk[1], a = +mk[2], su = SURAH[s - 1]; if (su && a >= 1 && a <= su.ayat) nav.push({ jenis: 'ayat', s, a }); }
    const qn = cariNormId(q);
    if (!cariAdaArab(q) && qn.length >= 3) {
      const m2 = qn.match(/^(.*?)\s*(\d{1,3})?$/), nm = (m2[1] || '').replace(/^(al|an|ar|as|at|ad|az|ash|asy|adh)\s+/, '').replace(/\s/g, '');
      if (nm.length >= 3) SURAH.forEach((su) => {
        const cocok = (nama) => { const n = cariNormId(nama || '').replace(/^(al|an|ar|as|at|ad|az|ash|asy|adh)\s+/, '').replace(/[\s-]/g, ''); return n && (n.startsWith(nm) || (nm.length >= 4 && n.includes(nm)) || (n.length >= 3 && nm.startsWith(n) && /^[aiueoh]{1,2}$/.test(nm.slice(n.length)))); };
        if (cocok(su.nama) || cocok(su.latin)) {
          const a = m2[2] ? +m2[2] : 0;
          if (a && a <= su.ayat) nav.unshift({ jenis: 'ayat', s: su.id, a }); else if (!a) nav.push({ jenis: 'surah', s: su.id });
        }
      });
    }
    const arab = cariAdaArab(q);
    const pakaiAr = arab || mode === 'ar', pakaiId = !arab && mode !== 'ar';
    const tok = mk ? [] : (arab ? cariNormAr(q) : qn).split(' ').filter((t) => t && (arab || t.length > 1 || /\d/.test(t)));
    const hasil = [];
    if (tok.length) {
      const frasaId = ' ' + tok.join(' ') + ' ';
      for (const v of D.ayat) {
        let skor = 0, cocok = 0, kataAr = [], idOk = false;
        for (const t of tok) {
          let terbaik = 0;
          if (pakaiAr) v.arN.forEach((w, i) => { const c = cocokKataAr(w, t); if (c) { if (c > terbaik) terbaik = c; kataAr.push(i); } });
          if (pakaiId) {
            const i1 = v.idN.indexOf(' ' + t + ' ');
            const c = i1 >= 0 ? 3 : v.idN.indexOf(' ' + t) >= 0 ? 1.8 : (t.length >= 4 && v.idN.indexOf(t) >= 0) ? 0.8 : 0;
            if (c) { idOk = true; if (c > terbaik) terbaik = c; }
          }
          if (terbaik) { cocok++; skor += terbaik; }
        }
        if (!cocok) continue;
        if (tok.length > 1) {
          if (pakaiId && v.idN.includes(frasaId)) skor += 4;
          if (pakaiAr) { const s2 = ' ' + v.arN.join(' ') + ' '; if (s2.includes(' ' + tok.join(' ') + ' ')) skor += 4; }
        }
        skor -= Math.min(1.2, (pakaiAr ? v.kata.length : v.idN.length / 6) / 60);   // ayat pendek sedikit didahulukan
        hasil.push({ v, skor, cocok, kataAr: [...new Set(kataAr)].sort((a, b) => a - b), idOk });
      }
    }
    let semua = hasil.filter((h) => h.cocok === tok.length), mendekati = false;
    if (!semua.length && tok.length > 1) { semua = hasil.filter((h) => h.cocok >= Math.ceil(tok.length / 2)); mendekati = true; }
    semua.sort((a, b) => b.skor - a.skor || a.v.s - b.v.s || a.v.a - b.v.a);
    // ayat yang disebut langsung (2:255, "al kahfi 10") tampil paling atas
    const langsung = nav.filter((n) => n.jenis === 'ayat').map((n) => D.peta.get(n.s + ':' + n.a)).filter(Boolean);
    if (langsung.length) { const ada = new Set(langsung); semua = langsung.map((v) => ({ v, skor: 999, cocok: 0, kataAr: [], idOk: false, langsung: true })).concat(semua.filter((h) => !ada.has(h.v))); mendekati = false; }
    return { q, tok, arab, nav: nav.slice(0, 4), hasil: semua, mendekati };
  }
  function letakHasil(h) {
    const v = h.v, segs = v.segs;
    const segKata = (i) => { let n = 0; for (const s of segs) { n += s.n; if (i < n) return s; } return segs[segs.length - 1]; };
    if (h.kataAr && h.kataAr.length) {
      const s = segKata(h.kataAr[0]), s2 = segKata(h.kataAr[h.kataAr.length - 1]);
      return { p: s.p, baris: s.p === s2.p && s.l !== s2.l ? `${s.l}–${s2.l}` : String(s.l), tepat: true };
    }
    const a = segs[0], z = segs[segs.length - 1];
    return { p: a.p, p2: z.p !== a.p ? z.p : 0, baris: a.p === z.p ? (a.l === z.l ? String(a.l) : `${a.l}–${z.l}`) : `${a.l} (hal. ${a.p}) – ${z.l} (hal. ${z.p})`, tepat: false };
  }
  function sorotAr(v, idx) {
    const set = new Set(idx);
    return v.kata.map((w, i) => set.has(i) ? `<mark>${esc(w)}</mark>` : esc(w)).join(' ');
  }
  function sorotId(teks, tok) {
    if (!tok.length) return esc(teks);
    const pola = new RegExp('(^|[^\\p{L}\\p{N}])(' + tok.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|') + ')([\\p{L}\\p{N}]*)', 'giu');
    let out = '', last = 0, m;
    const asli = teks;
    while ((m = pola.exec(asli))) {
      const mulai = m.index + m[1].length;
      out += esc(asli.slice(last, mulai)) + '<mark>' + esc(m[2] + m[3]) + '</mark>';
      last = mulai + m[2].length + m[3].length;
      if (pola.lastIndex === m.index) pola.lastIndex++;
    }
    return out + esc(asli.slice(last));
  }
  function saranKata(D, q) {
    const arab = cariAdaArab(q);
    const bag = (arab ? cariNormAr(q) : cariNormId(q)).split(' ').filter(Boolean);
    const akhir = bag.pop(); if (!akhir || akhir.length < 2) return [];
    const depan = bag.join(' ');
    const daftar = [];
    if (arab) { for (const [w, e] of D.vAr) { if (w !== akhir && w.startsWith(akhir)) { daftar.push({ teks: (depan ? depan + ' ' : '') + e.asli, tampil: e.asli, ar: true }); if (daftar.length >= 4) break; } } }
    else { for (const [w] of D.vId) { if (w !== akhir && w.startsWith(akhir)) { daftar.push({ teks: (depan ? depan + ' ' : '') + w, tampil: w, ar: false, awal: akhir }); if (daftar.length >= 4) break; } } }
    return daftar;
  }

  function bukaCari(awal) {
    if (document.querySelector('.qk-cari:not(.keluar)')) return;
    if (!document.getElementById('qk-cari-css')) { const st = document.createElement('style'); st.id = 'qk-cari-css'; st.textContent = CARI_CSS; document.head.appendChild(st); }
    const fokusLama = document.activeElement;
    const S = { q: awal || '', mode: 'semua', surah: new Set(), juz: new Set(), batas: 20, aktif: -1, lagiSurah: false, hasil: null, sumber: 'mushaf' };
    if (!document.getElementById('qk-tf-css')) { const st2 = document.createElement('style'); st2.id = 'qk-tf-css'; st2.textContent = TF_CSS; document.head.appendChild(st2); }
    tfMulai();
    { const p = tfPref(); if (p.cari && (p.cari === 'mushaf' || tfCari(p.cari))) S.sumber = p.cari; }
    const el = document.createElement('div'); el.className = 'qk-cari';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Cari ayat');
    el.innerHTML = `<div class="panel">
      <div class="kepala"><label class="kotak">${ik('cari')}<input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Cari kata dalam Al-Qur'an… (Arab / Indonesia)" aria-label="Kata yang dicari"><button type="button" class="hapus" hidden aria-label="Hapus kata">${ik('tutup')}</button><button type="button" class="sumber-btn" data-c="sumber" aria-haspopup="listbox" aria-expanded="false" title="Pilih tempat mencari"><span data-sumber-nama>Mushaf</span>${ik('bawah')}</button></label>
        <button type="button" class="tutup" data-c="tutup" aria-label="Tutup pencarian">Tutup <kbd>Esc</kbd></button>
        <div class="sumber-menu" role="listbox" aria-label="Cari di" hidden></div></div>
      <div class="mode" role="tablist">${[['semua', 'Arab & terjemahan'], ['ar', 'Teks Arab'], ['id', 'Terjemahan']].map(([k, n]) => `<button type="button" data-mode="${k}" class="${k === 'semua' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="chip-faset"></div>
      <div class="badan"><aside class="sisi"></aside><div class="hasil" aria-live="polite"></div></div>
      <div class="kaki"><span><kbd>↑</kbd><kbd>↓</kbd>pilih</span><span><kbd>Enter</kbd>buka ayat</span><span><kbd>Esc</kbd>tutup</span><span class="sumber">Terjemahan Kemenag RI · mushaf Madinah</span></div></div>`;
    (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(el);
    const inp = el.querySelector('input'), hasilEl = el.querySelector('.hasil'), sisi = el.querySelector('.sisi'), chip = el.querySelector('.chip-faset');
    const menuS = el.querySelector('.sumber-menu'), btnS = el.querySelector('.sumber-btn');
    const namaSumber = (id) => { const T = tfCari(id); return T ? `Tafsir ${T.nama}${T.bhs === 'ar' ? ' (Arab)' : ''}` : 'Mushaf'; };
    const aturSumberUI = () => {
      const T = tfCari(S.sumber);
      el.querySelector('[data-sumber-nama]').textContent = T ? `${T.nama} · ${T.bhs.toUpperCase()}` : 'Mushaf';
      el.classList.toggle('tf-mode', !!T);
      inp.placeholder = T ? `Cari kata dalam ${namaSumber(S.sumber)}…` : "Cari kata dalam Al-Qur'an… (Arab / Indonesia)";
      el.querySelector('.kaki .sumber').textContent = T ? T.sumber : 'Terjemahan Kemenag RI · mushaf Madinah';
    };
    const gambarMenuS = () => {
      const baris = (id, nama, kecil, kanan, ar) => `<button type="button" role="option" data-pilih-sumber="${id}" class="${S.sumber === id ? 'on' : ''}" aria-selected="${S.sumber === id}"><span class="nm"><b>${esc(nama)}${ar ? ` <span class="ar">${esc(ar)}</span>` : ''}</b><small>${esc(kecil)}</small></span>${S.sumber === id ? `<span class="cek">${ik('centang')}</span>` : kanan}</button>`;
      const ada = TAFSIR.filter((T) => TF.siap.has(T.id)), belum = TAFSIR.filter((T) => !TF.siap.has(T.id));
      menuS.innerHTML = `<h6>Al-Qur'an</h6>${baris('mushaf', 'Mushaf', 'Teks Arab & terjemahan Kemenag', '')}
        ${ada.length ? `<h6>Tafsir di perangkat</h6>${ada.map((T) => baris(T.id, `${T.nama} · ${T.bhs === 'id' ? 'Indonesia' : 'Arab'}`, T.oleh, '', T.ar)).join('')}` : ''}
        ${belum.length ? `<h6>Perlu diunduh dulu</h6>${belum.map((T) => baris(T.id, `${T.nama} · ${T.bhs === 'id' ? 'Indonesia' : 'Arab'}`, T.oleh, `<span class="uk">${tfMB(T.mb)} MB</span>`, T.ar)).join('')}` : ''}`;
    };
    const bukaMenuS = (mau) => { const b = mau == null ? menuS.hidden : mau; if (b) gambarMenuS(); menuS.hidden = !b; btnS.setAttribute('aria-expanded', b); };
    aturSumberUI();
    inp.value = S.q;
    let tunda = 0;
    const tutup = () => {
      if (el.classList.contains('keluar')) return;
      document.removeEventListener('keydown', tombol, true);
      el.classList.add('keluar'); setTimeout(() => el.remove(), 200);
      try { if (fokusLama && fokusLama.focus) fokusLama.focus({ preventScroll: true }); } catch (e) {}
    };
    const simpanRiwayat = (q) => { try { const r = JSON.parse(localStorage.getItem(CARI_RIWAYAT) || '[]').filter((x) => x !== q); r.unshift(q); localStorage.setItem(CARI_RIWAYAT, JSON.stringify(r.slice(0, 6))); } catch (e) {} };
    const riwayat = () => { try { return JSON.parse(localStorage.getItem(CARI_RIWAYAT) || '[]'); } catch (e) { return []; } };
    const buka = (s, a) => { if (S.q) simpanRiwayat(S.q); tutup(); if (Q) keAyat(`${s}:${a}`); };
    const namaS = (s) => (SURAH[s - 1] ? SURAH[s - 1].nama : 'Surah ' + s);

    const gambarKosong = () => {
      sisi.innerHTML = ''; chip.innerHTML = '';
      const r = riwayat();
      hasilEl.innerHTML = `<div class="kosong">${ik('cari')}Ketik kata dalam bahasa Indonesia atau Arab.<br>Hasil menyebut surah, ayat, halaman, dan baris.
        ${r.length ? `<div class="contoh">${r.map((x) => `<button type="button" data-isi="${esc(x)}" class="${cariAdaArab(x) ? 'ar' : ''}">${esc(x)}</button>`).join('')}</div><div style="margin-top:6px;font-size:12px">Pencarian terakhir</div>` : ''}
        <div class="contoh">${['sabar', 'orang-orang yang bertakwa', 'رحمة', 'الصبر', '2:255', 'al kahfi 10'].map((x) => `<button type="button" data-isi="${esc(x)}" class="${cariAdaArab(x) ? 'ar' : ''}">${esc(x)}</button>`).join('')}</div></div>`;
    };
    const gambarTafsir = () => {
      const T = tfCari(S.sumber); sisi.innerHTML = '';
      if (!TF.siap.has(T.id)) {
        chip.innerHTML = '';
        hasilEl.innerHTML = `<div class="tf-perlu"><div class="ik">${ik('tafsir')}</div><b>Unduh ${esc(namaSumber(T.id))} dulu</b><p>Untuk mencari di seluruh isi tafsir, ${esc(T.nama)} perlu disimpan sekali di perangkat ini (±${tfMB(T.mb)} MB). Setelah itu pencarian langsung berjalan, juga tanpa internet.</p>${tfSlot(T)}</div>`;
        return;
      }
      if (!S.q.trim()) {
        chip.innerHTML = '';
        const contoh = T.bhs === 'ar' ? ['الصبر', 'التوحيد', 'الصلاة', 'التقوى'] : ['sabar', 'tauhid', 'shalat', 'takwa'];
        hasilEl.innerHTML = `<div class="kosong">${ik('cari')}Ketik kata untuk dicari di seluruh ${esc(namaSumber(T.id))}.<br>${T.bhs === 'ar' ? 'Tafsir ini berbahasa Arab: ketik kata Arab, harakat boleh diabaikan.' : 'Hasil menampilkan ayat beserta potongan tafsirnya.'}<div class="contoh">${contoh.map((x) => `<button type="button" data-isi="${esc(x)}" class="${cariAdaArab(x) ? 'ar' : ''}">${esc(x)}</button>`).join('')}</div></div>`;
        return;
      }
      if (!TF.idx.has(T.id)) {
        hasilEl.innerHTML = `<div class="muat"><i></i>Menyiapkan pencarian ${esc(namaSumber(T.id))}…<div class="batang"><b></b></div></div>`;
        const bt = hasilEl.querySelector('.batang b'), id = T.id;
        tfIndeks(id, (f) => { if (bt) bt.style.width = Math.round(f * 100) + '%'; }).then(() => { if (el.isConnected && S.sumber === id) gambar(); })
          .catch(() => { if (el.isConnected) hasilEl.innerHTML = `<div class="kosong">${ik('awas')}Data tafsir di perangkat tidak lengkap. Hapus lalu unduh ulang di Kelola tafsir.</div>`; });
        return;
      }
      if (T.bhs === 'ar' && !cariAdaArab(S.q)) { chip.innerHTML = ''; hasilEl.innerHTML = `<div class="kosong">${ik('cari')}${esc(namaSumber(T.id))} berbahasa Arab.<br>Ketik kata dalam huruf Arab, misalnya الصبر.</div>`; return; }
      const R = tfJalankanCari(TF.idx.get(T.id), S.q, T.bhs);
      S.hasil = R;
      const hitS = new Map(); R.hasil.forEach((e) => hitS.set(e.s, (hitS.get(e.s) || 0) + 1));
      const tersaring = R.hasil.filter((e) => !S.surah.size || S.surah.has(e.s));
      chip.innerHTML = R.hasil.length ? [...hitS].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 20).map(([s2, n]) => `<button type="button" data-fs-c="${s2}" class="${S.surah.has(s2) ? 'on' : ''}">${esc(namaS(s2))}<em>${n}</em></button>`).join('') : '';
      let html = `<div class="bagian"><div class="kepala-hasil"><h5>Di ${esc(namaSumber(T.id))}</h5><small>${tersaring.length.toLocaleString('id-ID')} tempat${S.surah.size ? ` dari ${R.hasil.length.toLocaleString('id-ID')}` : ''}</small></div>`;
      if (!tersaring.length) html += `<div class="kosong">Tidak ada tafsir yang memuat “${esc(S.q)}”.<br>Coba kata lain atau ejaan lain.</div>`;
      html += tersaring.slice(0, S.batas).map((e, i) => `<button type="button" class="item" data-tf-buka="${e.s}:${e.a0}" data-i="${i}" style="animation-delay:${Math.min(i, 10) * 18}ms">
          <span class="lencana"><b>${e.s}:${e.a0}</b><small>Juz ${tfJuz(e.s, e.a0)}</small></span>
          <span class="isi"><span class="judul"><b>${esc(namaS(e.s))} · ayat ${e.a0}${e.a1 !== e.a0 ? '–' + e.a1 : ''}</b><span>${esc(SURAH[e.s - 1] ? SURAH[e.s - 1].arti || '' : '')}</span></span>
            <span class="kutip ${T.bhs}"${T.bhs === 'ar' ? ' dir="rtl" lang="ar"' : ''}>${tfPotongan(e, R.tok, T.bhs)}</span></span></button>`).join('');
      if (tersaring.length > S.batas) html += `<button type="button" class="semua" data-c="lagi">Tampilkan ${Math.min(20, tersaring.length - S.batas)} hasil lagi ${ik('kanan')}</button>`;
      hasilEl.innerHTML = html + '</div>';
      S.aktif = -1;
    };
    const gambar = () => {
      if (S.sumber !== 'mushaf') return gambarTafsir();
      const D = CR.data; if (!D) return;
      if (!S.q.trim()) { S.hasil = null; return gambarKosong(); }
      const R = S.hasil = jalankanCari(D, S.q, S.mode);
      const sar = saranKata(D, S.q);
      // faset dihitung dari hasil pencarian (sebelum disaring)
      const hitS = new Map(), hitJ = new Map();
      R.hasil.forEach((h) => { hitS.set(h.v.s, (hitS.get(h.v.s) || 0) + 1); hitJ.set(h.v.j, (hitJ.get(h.v.j) || 0) + 1); });
      const tersaring = R.hasil.filter((h) => (!S.surah.size || S.surah.has(h.v.s)) && (!S.juz.size || S.juz.has(h.v.j)));
      const dS = [...hitS].sort((a, b) => b[1] - a[1] || a[0] - b[0]), dJ = [...hitJ].sort((a, b) => a[0] - b[0]);
      const tampilS = S.lagiSurah ? dS : dS.slice(0, 8);
      sisi.innerHTML = R.hasil.length ? `<h5>Saring surah</h5><div class="faset">${tampilS.map(([s, n]) => `<label><input type="checkbox" data-fs="${s}"${S.surah.has(s) ? ' checked' : ''}><span>${s}. ${esc(namaS(s))}</span><em>${n}</em></label>`).join('')}</div>${dS.length > 8 ? `<button type="button" class="lagi" data-c="lagi-surah">${S.lagiSurah ? 'Lebih sedikit' : `Lihat ${dS.length - 8} surah lainnya`}</button>` : ''}
        <h5>Saring juz</h5><div class="faset">${dJ.map(([j, n]) => `<label><input type="checkbox" data-fj="${j}"${S.juz.has(j) ? ' checked' : ''}><span>Juz ${j}</span><em>${n}</em></label>`).join('')}</div>` : '';
      chip.innerHTML = R.hasil.length ? dS.slice(0, 20).map(([s, n]) => `<button type="button" data-fs-c="${s}" class="${S.surah.has(s) ? 'on' : ''}">${esc(namaS(s))}<em>${n}</em></button>`).join('') : '';
      let html = '';
      if (R.nav.length || sar.length) {
        html += `<div class="bagian saran"><h5>Saran</h5>${R.nav.map((n) => n.jenis === 'ayat'
          ? `<button type="button" data-buka="${n.s}:${n.a}">${ik('buku')}<span>Buka <b>${esc(namaS(n.s))} ayat ${n.a}</b></span></button>`
          : `<button type="button" data-buka="${n.s}:1">${ik('buku')}<span>Buka surah <b>${n.s}. ${esc(namaS(n.s))}</b> · ${SURAH[n.s - 1].ayat} ayat</span></button>`).join('')}
          ${sar.map((x) => `<button type="button" data-isi="${esc(x.teks)}">${ik('cari')}<span class="${x.ar ? 'ar' : ''}">${x.ar ? esc(x.tampil) : `<b>${esc(x.awal)}</b>${esc(x.tampil.slice(x.awal.length))}`}</span></button>`).join('')}</div>`;
      }
      html += `<div class="bagian"><div class="kepala-hasil"><h5>${R.mendekati ? 'Ayat yang mendekati' : 'Ayat'}</h5><small>${tersaring.length.toLocaleString('id-ID')} hasil${S.surah.size || S.juz.size ? ` dari ${R.hasil.length.toLocaleString('id-ID')}` : ''}</small></div>`;
      if (!tersaring.length) html += `<div class="kosong">Tidak ada ayat yang cocok dengan “${esc(S.q)}”.<br>Coba kata lain, ejaan lain, atau pilih “Teks Arab”.</div>`;
      html += tersaring.slice(0, S.batas).map((h, i) => {
        const v = h.v, L = letakHasil(h);
        return `<button type="button" class="item" data-buka="${v.s}:${v.a}" data-i="${i}" style="animation-delay:${Math.min(i, 10) * 18}ms">
          <span class="lencana"><b>${v.s}:${v.a}</b><small>Juz ${v.j}</small></span>
          <span class="isi"><span class="judul"><b>${esc(namaS(v.s))} · ayat ${v.a}</b><span>${esc(SURAH[v.s - 1] ? SURAH[v.s - 1].arti || '' : '')}</span></span>
            <span class="letak"><i class="utama">Hal. ${L.p}${L.p2 ? '–' + L.p2 : ''}</i><i>Baris ${esc(L.baris)}</i><i>Juz ${v.j}</i></span>
            <span class="arab" dir="rtl" lang="ar">${sorotAr(v, h.kataAr)}</span>
            <span class="arti">${R.arab ? esc(v.id) : sorotId(v.id, h.idOk ? R.tok : [])}</span></span></button>`;
      }).join('');
      if (tersaring.length > S.batas) html += `<button type="button" class="semua" data-c="lagi">Tampilkan ${Math.min(20, tersaring.length - S.batas)} hasil lagi ${ik('kanan')}</button>`;
      html += '</div>';
      hasilEl.innerHTML = html;
      S.aktif = -1;
    };
    const jadwal = () => { clearTimeout(tunda); tunda = setTimeout(() => { S.batas = 20; gambar(); hasilEl.scrollTop = 0; }, 70); };
    const pilihan = () => [...hasilEl.querySelectorAll('.saran button, .item')];
    const tandai = (i) => {
      const d = pilihan(); if (!d.length) return;
      S.aktif = (i + d.length) % d.length;
      d.forEach((x, k) => x.classList.toggle('aktif', k === S.aktif));
      d[S.aktif].scrollIntoView({ block: 'nearest' });
    };
    function tombol(e) {
      if (!el.isConnected) return document.removeEventListener('keydown', tombol, true);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!menuS.hidden) { bukaMenuS(false); btnS.focus(); return; } return tutup(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); return tandai(S.aktif + (e.key === 'ArrowDown' ? 1 : -1)); }
      if (e.key === 'Enter' && document.activeElement === inp) {
        e.preventDefault();
        const d = pilihan(); const t = S.aktif >= 0 ? d[S.aktif] : hasilEl.querySelector('.item, .saran [data-buka]');
        if (t) t.click();
      }
      e.stopPropagation();   // jangan sampai pintasan mushaf (panah = balik halaman) ikut jalan
    }
    document.addEventListener('keydown', tombol, true);
    inp.addEventListener('input', () => { S.q = inp.value; el.querySelector('.hapus').hidden = !S.q; S.surah.clear(); S.juz.clear(); jadwal(); });
    el.addEventListener('click', (e) => {
      if (e.target === el) return tutup();
      if (tfKlikSlot(e)) return;
      if (!menuS.hidden && !e.target.closest('.sumber-menu,.sumber-btn')) bukaMenuS(false);
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c === 'sumber') return bukaMenuS();
      if (b.dataset.pilihSumber) {
        S.sumber = b.dataset.pilihSumber; const p = tfPref(); p.cari = S.sumber; tfSimpanPref(p);
        bukaMenuS(false); S.surah.clear(); S.juz.clear(); S.batas = 20; aturSumberUI();
        if (S.sumber === 'mushaf' && !CR.data) { hasilEl.innerHTML = '<div class="muat"><i></i>Menyiapkan pencarian…</div>'; Promise.all([muatSurah(), muatIndeks()]).then(() => { if (el.isConnected) gambar(); }).catch(() => {}); }
        else gambar();
        return inp.focus();
      }
      if (b.dataset.tfBuka) { const k0 = b.dataset.tfBuka, id = S.sumber; if (S.q) simpanRiwayat(S.q); tutup(); if (Q) { Promise.resolve(keAyat(k0)).then(() => setTimeout(() => bukaTafsir(k0, { fokus: id }), 260)); } return; }
      if (b.classList.contains('hapus')) { inp.value = S.q = ''; b.hidden = true; inp.focus(); return gambar(); }
      if (b.dataset.c === 'tutup') return tutup();
      if (b.dataset.c === 'lagi') { S.batas += 20; const top = hasilEl.scrollTop; gambar(); hasilEl.scrollTop = top; return; }
      if (b.dataset.c === 'lagi-surah') { S.lagiSurah = !S.lagiSurah; return gambar(); }
      if (b.dataset.mode) { S.mode = b.dataset.mode; el.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b)); S.surah.clear(); S.juz.clear(); gambar(); return inp.focus(); }
      if (b.dataset.isi != null) { inp.value = S.q = b.dataset.isi; el.querySelector('.hapus').hidden = false; S.surah.clear(); S.juz.clear(); gambar(); return inp.focus(); }
      if (b.dataset.fsC) { const s = +b.dataset.fsC; if (S.surah.has(s)) S.surah.delete(s); else S.surah.add(s); S.batas = 20; return gambar(); }
      if (b.dataset.buka) { const [s, a] = b.dataset.buka.split(':').map(Number); return buka(s, a); }
    });
    sisi.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.fs) { const s = +t.dataset.fs; if (t.checked) S.surah.add(s); else S.surah.delete(s); }
      if (t.dataset.fj) { const j = +t.dataset.fj; if (t.checked) S.juz.add(j); else S.juz.delete(j); }
      S.batas = 20; const top = hasilEl.scrollTop; gambar(); hasilEl.scrollTop = Math.min(top, hasilEl.scrollHeight);
    });
    setTimeout(() => inp.focus({ preventScroll: true }), 60);
    { let siapLama = TF.siap.has(S.sumber); tfDengar(el, () => { tfSegarSlot(el); const now = TF.siap.has(S.sumber); if (now !== siapLama) { siapLama = now; if (S.sumber !== 'mushaf') setTimeout(() => { if (el.isConnected) gambar(); }, now ? 1300 : 0); } }); }
    tfMulai().then(() => { if (el.isConnected && S.sumber !== 'mushaf') gambar(); });
    if (S.sumber !== 'mushaf') { gambar(); muatSurah().catch(() => {}); return; }
    if (CR.data) { gambar(); return; }
    hasilEl.innerHTML = `<div class="muat"><i></i>Menyiapkan pencarian seluruh Al-Qur'an…<div class="batang"><b></b></div><div style="margin-top:8px;font-size:12px">Hanya sekali; berikutnya langsung siap, juga saat offline.</div></div>`;
    const bt = hasilEl.querySelector('.batang b');
    Promise.all([muatSurah(), muatIndeks((f) => { if (bt) bt.style.width = Math.round(f * 100) + '%'; })])
      .then(() => { if (el.isConnected) gambar(); })
      .catch((er) => { if (el.isConnected) hasilEl.innerHTML = `<div class="kosong">${ik('awas')}Pencarian belum bisa dimuat.<br>${esc(er.message || er)}<div class="contoh"><button type="button" data-c="ulangi-muat">Coba lagi</button></div></div>`; });
    hasilEl.addEventListener('click', (e) => { if (e.target.closest('[data-c="ulangi-muat"]')) { tutup(); setTimeout(() => bukaCari(S.q), 220); } });
  }
  // Ctrl/⌘ + K membuka pencarian selama mushaf terbuka
  document.addEventListener('keydown', (e) => {
    if (!Q || !(e.ctrlKey || e.metaKey) || (e.key || '').toLowerCase() !== 'k' || e.altKey || e.shiftKey) return;
    if (!Q.el || !Q.el.isConnected) return;
    e.preventDefault(); bukaCari();
  });

  window.KekalQuran = {
    cari: (q) => bukaCari(q),
    versi: VERSI,
    async buka(wadah, opsi) {
      pasangGaya();
      O = Object.assign({}, opsi || {});
      if (Q) this.tutup();
      const simpan = bacaSimpan();
      Q = { el: wadah, hal: simpan.hal || 1, qari: simpan.qari || QARI[0][0], terakhir: simpan.terakhir || null, ulang: simpan.ulang || null, rentang: simpan.rentang || null, warna: O.warna != null ? !!O.warna : !!simpan.warna, blok: simpan.blok || 'mati', warnaBlok: simpan.warnaBlok || 'biru', warnaKu: simpan.warnaKu || null, laju: LAJU.includes(+simpan.laju) ? +simpan.laju : 1, surahNow: 1, warnaAyat: simpan.warnaAyat || null };
      // merah muda (awal ayat) & kuning (akhir ayat) dapat dinyalakan/dimatikan sendiri-sendiri
      Q.warnaAw = O.warna != null || simpan.warnaAw == null ? Q.warna : !!simpan.warnaAw;
      Q.warnaAk = O.warna != null || simpan.warnaAk == null ? Q.warna : !!simpan.warnaAk;
      Q.warna = Q.warnaAw || Q.warnaAk;
      Q.tulisAkhir = twBacaAkhir();
      if (O.tinggi) wadah.style.setProperty('--qk-tinggi', O.tinggi);
      wadah.innerHTML = '<div class="qk-muat" style="position:static;padding:40px"><i></i> Menyiapkan mushaf…</div>';
      try { await muatSurah(); } catch (e) { wadah.innerHTML = `<div style="padding:24px;color:#b91c1c;font-weight:700">Gagal memuat daftar surah. Periksa koneksi internet lalu buka lagi.</div>`; return; }
      bangun();
      aturWarna();
      segarkanPemutar();
      await tampilkan(O.halaman || Q.hal);
      if (O.ayat) await keAyat(O.ayat);
      if (O.lanjut !== false) lanjutJadwal();
    },
    keAyat: (k) => Q && keAyat(k),
    rentang: () => (Q && Q.rentang ? Object.assign({}, Q.rentang) : null),
    terakhir: () => (Q && Q.terakhir ? Q.terakhir.k : null),
    aturTerakhir: (k, animasi, t) => Q && aturTerakhir(k, animasi, t),
    /** Latihan menulis: ayat terakhir yang ditulis (lokal / dari database), mulai menulis di ayat tertentu. */
    tulisTerakhir: () => (Q ? (Q.tulisAkhir ? Q.tulisAkhir.k : null) : ((twBacaAkhir() || {}).k || null)),
    aturTulis: (k, t) => Q && aturTulis(k, t),
    mulaiTulis: (k) => Q && twMulai(k),
    /** Gerbang alat berubah (masuk/keluar akun, pindah perangkat, dll.) → izin per ayat ditanyakan ulang. */
    gerbangAlatSegar: () => twGerbangSegar(),
    tutupLanjut: () => Q && lanjutTutup(),
    /** Untuk pengujian: nilai, topeng huruf & goresan buatan. */
    ujiTulis: {
      nilai: () => { if (!Q || !Q.tw) return null; const h = twNilai(); return { nilai: h.nilai, cak: +h.cak.toFixed(3), tep: +h.tep.toFixed(3) }; },
      topeng: () => { if (!Q || !Q.tw) return null; const isi = (Q.el.querySelector('.qk-buka .qk-k.tw-t') || Q.el.querySelector('.qk-buka .qk-isi')).closest('.qk-isi'), W = isi.offsetWidth, H = isi.offsetHeight, g = Math.min(2, 560 / W), gw = Math.round(W * g), gh = Math.round(H * g), m = twTopeng(isi, new Set(twTarget()), gw, gh); return { gw, gh, a: Array.from(m.a), p: isi.closest('.qk-hal').dataset.hal, pena: twPena(isi) }; },
      gores: (p, daftar) => { if (!Q || !Q.tw) return; (daftar || []).forEach((s) => { s.k = s.k || Q.tw.k; (Q.tw.gores[p] = Q.tw.gores[p] || []).push(s); Q.tw.urutan.push([String(p), s]); }); twSiapkan(false); },
      periksa: () => Q && Q.tw && twPeriksa()
    },
    /** Penguji hafalan: mulai/selesai dari aplikasi induk. */
    uji: { mulai: () => Q && Q.uji && !Q.uji.aktif && ujiMulai(), selesai: () => Q && Q.uji && Q.uji.aktif && ujiSelesai() },
    /** Uji tebusan infaq: { awal, akhir, label, onSelesai({ lulus, sebab, info, blob, detik }) } */
    ujiTebus: (o) => ujiTebusMulai(o),
    ujiTebusBerjalan: () => !!(Q && Q.uji && Q.uji.tebus),
    /** Unggah rekaman lalu periksa: { judul, awal, akhir, label, terkunci, kode:[kunci], berlaku } → Promise<hasil> */
    periksaRekaman: (o) => (Q ? pbBukaUnggah(o) : Promise.resolve({ lulus: false, sebab: 'belumsiap' })),
    /** Pemeriksa bacaan (model di browser). */
    pemeriksa: {
      didukung: () => pbDidukung(), tersimpan: () => pbTersimpan(), ukuranMB: PB_MB, maksDetik: PB_MAKS,
      muat: (f) => pbMuat(f), periksa: (o) => pbPeriksa(o), rincian: (v) => pbRincian(v),
      /** Ikuti rekaman setoran kata demi kata: { blob, awal, akhir, onTahap } */
      ikuti: (o) => pbIkuti(o),
      tampilkan: (v, o) => Q && pbTampilkan(v, o), tutup: () => Q && pbTutup()
    },
    /** Untuk pengujian tanpa mikrofon: level suara & teks pengenal suara buatan. */
    ujiSim: {
      pasang: (ai) => { if (Q && Q.uji) { Q.uji.sim = true; Q.uji.simAi = ai !== false; Q.uji.simLevel = 0; } },
      rekaman: (b) => { if (Q && Q.uji && Q.uji.tebus) Q.uji.tebus.simBlob = b; },
      level: (v) => { if (Q && Q.uji) Q.uji.simLevel = v; },
      /** f(detik) → Float32 16 kHz suara terakhir (pengganti mikrofon untuk pemeriksa di perangkat) */
      audio: (f) => { if (Q && Q.uji) Q.uji.simAudio = f; },
      verif: () => Q && Q.uji && { jobs: (Q.uji.vJobs || []).map((o) => ({ jenis: o.jenis, kunci: o.kunci, teks: o.teks, dtk: o.audio ? +(o.audio.length / 16000).toFixed(1) : null, audio: o.audioSalin || null })), bisa: ujiVBisa(), tunggu: [...(Q.uji.tunggu || [])], ragu: [...(Q.uji.ragu || [])], log: Q.uji.vLog || [] },
      pemeriksa: () => Q && Q.uji && { bisa: ujiWBisa(), sumber: !!Q.uji.wSumber, tahan: !!Q.uji.wTahan, sibuk: !!Q.uji.wSibuk, cek: Q.uji.wCek || 0, batal: Q.uji.wBatal || 0, teks: Q.uji.wTeks || '' },
      dengar: (t) => Q && Q.uji && ujiDengar(t),
      /** seperti pengenal suara asli: hasil sementara diganti, hasil akhir menutup satu potongan */
      hasil: (t, akhir) => {
        const U = Q && Q.uji; if (!U) return;
        const R = U.simR || (U.simR = []);
        const r = [{ transcript: t }]; r.isFinal = !!akhir;
        if (R.length && !R[R.length - 1].isFinal) R[R.length - 1] = r; else R.push(r);
        ujiHasilSR({ resultIndex: R.length - 1, results: R });
      },
      salah: () => Q && Q.uji && { jumlah: Q.uji.jmlSalah, kata: [...Q.uji.salah], harap: Q.uji.harap != null && Q.uji.W[Q.uji.harap] ? Q.uji.W[Q.uji.harap].k + ':' + Q.uji.W[Q.uji.harap].pos : null },
      keadaan: () => Q && Q.uji && { P: +Q.uji.P.toFixed(2), D: +Q.uji.D.toFixed(2), total: Q.uji.total, rate: +Q.uji.rate.toFixed(2), terkunci: Q.uji.terkunci, ai: Q.uji.aiStatus, hal: Q.hal, kata: (Q.uji.W[ujiIndeksDi(Q.uji.P)] || {}).k }
    },
    labelAyat: (k) => labelAyat(k),
    /** Kata-kata ayat (Utsmani) untuk rentang awal–akhir: [{ k, pos, t, u }] */
    kataAyat: (awal, akhir) => pbKataUtsmani(awal, akhir),
    /** Elemen tempat dialog aplikasi induk dipasang (mushaf sedang layar penuh → di dalam mushaf). */
    lapisan: () => (Q && Q.el.classList.contains('penuh') ? Q.el : null),
    layarPenuh: (mau) => Q && aturPenuh(mau),
    /** Hentikan murottal (mis. saat penjelasan visual dibuka). */
    hentikan: () => Q && berhenti(),
    tutup() {
      if (!Q) return;
      berhenti(true);
      cancelAnimationFrame(Q.eqRaf); clearInterval(Q.eqDetak);
      try { if (Q.ac) Q.ac.close(); } catch (e) {}
      clearInterval(Q.jadwalDenyut); clearTimeout(Q.tSembunyi); clearTimeout(Q.tLanjut); clearTimeout(Q.tLanjutTutup);
      if (Q.tw) twKeluar();
      if (Q.uji) { try { ujiSelesai(true); if (Q.uji.ctx) Q.uji.ctx.close(); } catch (e) {} clearTimeout(Q.uji.tPudar); window.removeEventListener('online', Q.uji.onOn); window.removeEventListener('offline', Q.uji.onOff); const kon = navigator.connection || navigator.mozConnection || navigator.webkitConnection; if (kon && kon.removeEventListener) kon.removeEventListener('change', Q.uji.onNet); }
      try { if (Q.el.classList.contains('penuh')) aturPenuh(false); } catch (e) {}
      document.removeEventListener('fullscreenchange', Q.ubahPenuh);
      document.removeEventListener('webkitfullscreenchange', Q.ubahPenuh);
      if (Q.ro) Q.ro.disconnect();
      document.removeEventListener('keydown', Q.tombolKey);
      PemilihWarna.tutup();
      Q = null;
    }
  };
})();
