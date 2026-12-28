/*! KEKAL Hafalan v1.0.8 | Program hafalan Al-Qur'an: pendaftaran, setoran + rekaman, pemeriksaan admin, utang murajaah, uzur, rekap */
(function () {
  'use strict';
  const VERSI = '1.0.31';
  const BUCKET = 'hafalan-rekaman';
  const TZ = 'Asia/Jakarta';
  const API = 'https://api.quran.com/api/v4';
  const MAX_DETIK = 3 * 60, MIN_DETIK = 3, MAX_BYTE = 15 * 1024 * 1024;
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const JENIS_UZUR = { sakit: 'Sakit', safar: 'Safar / perjalanan', haid: 'Uzur syar’i (haid / nifas)', lainnya: 'Lainnya' };
  const SEBAB = { tidak_setor: 'Tidak setor', ditolak: 'Diminta ulang, tidak disetujui sebelum batas', terlambat: 'Setor setelah batas jam' };
  const ALASAN_CEPAT = ['Masih banyak kesalahan bacaan', 'Tajwid perlu diperbaiki', 'Hafalan belum lancar', 'Rekaman kurang jelas', 'Ayat yang dibaca tidak sesuai laporan'];
  const TARGET = ['1 ayat', '3 ayat', '5 ayat', '10 ayat', '½ halaman', '1 halaman'];

  let H = null, O = {}, SURAH = [];

  /* ---------- util ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  const IKON = {
    lonceng: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    pesan: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    kunci: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    buku: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    mik: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    henti: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
    jeda: '<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/>',
    putar: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>',
    ulang: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    kirim: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    centang: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    silang: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    jam: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    dompet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    perisai: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    pengguna: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    grafik: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    gerigi: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    riwayat: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    salin: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>',
    awas: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    tambah: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    sampah: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    penanda: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    pensil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
    mata: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    unduh: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    unggah: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    cari: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    piala: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    api: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    bintang: '<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.91l5.16-.75a2.12 2.12 0 0 0 1.6-1.16z"/>',
    simpan: '<path d="M22 12H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01"/><path d="M10 16h.01"/>',
    hati: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    kartu: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/>',
    verif: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    surat: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    topi: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    lokasi: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    mahkota: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
    urut: '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/>'
  };
  const ik = (n, c) => `<svg class="hf-ik${c ? ' ' + c : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n] || ''}</svg>`;

  function wib(d) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d || new Date());
    const g = (t) => (p.find((x) => x.type === t) || {}).value;
    return { tgl: `${g('year')}-${g('month')}-${g('day')}`, jam: (+g('hour')) % 24, menit: +g('minute'), detik: +g('second') };
  }
  const tglObj = (t) => new Date(t + 'T12:00:00+07:00');
  const dow = (t) => tglObj(t).getUTCDay();
  const tambahHari = (t, n) => { const d = tglObj(t); d.setUTCDate(d.getUTCDate() + n); return wib(d).tgl; };
  const labelTgl = (t, pendek) => tglObj(t).toLocaleDateString('id-ID', pendek ? { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
  const labelJam = (iso) => { const w = wib(new Date(iso)); return String(w.jam).padStart(2, '0') + '.' + String(w.menit).padStart(2, '0'); };
  const batasMenit = () => { const [j, m] = String((H.cfg && H.cfg.batas_jam) || '20:00').split(':'); return (+j) * 60 + (+m || 0); };
  const labelBatas = () => { const m = batasMenit(); return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  const sebelumBatas = () => { const w = wib(); return w.jam * 60 + w.menit < batasMenit(); };
  const durasi = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const hariLibur = (t) => ((H.cfg && H.cfg.hari_libur) || []).includes(dow(t));

  /* ---------- data surah ---------- */
  const NAMA_KEMENAG = "Al-Fatihah|Pembukaan;Al-Baqarah|Sapi Betina;Ali 'Imran|Keluarga Imran;An-Nisa'|Perempuan;Al-Ma'idah|Hidangan;Al-An'am|Binatang Ternak;Al-A'raf|Tempat Tertinggi;Al-Anfal|Harta Rampasan Perang;At-Taubah|Pengampunan;Yunus|Yunus;Hud|Hud;Yusuf|Yusuf;Ar-Ra'd|Guruh;Ibrahim|Ibrahim;Al-Hijr|Hijr;An-Nahl|Lebah;Al-Isra'|Perjalanan Malam;Al-Kahf|Gua;Maryam|Maryam;Taha|Taha;Al-Anbiya'|Para Nabi;Al-Hajj|Haji;Al-Mu'minun|Orang-Orang Mukmin;An-Nur|Cahaya;Al-Furqan|Pembeda;Asy-Syu'ara'|Para Penyair;An-Naml|Semut-Semut;Al-Qasas|Kisah-Kisah;Al-'Ankabut|Laba-Laba;Ar-Rum|Bangsa Romawi;Luqman|Luqman;As-Sajdah|Sajdah;Al-Ahzab|Golongan-Golongan yang Bersekutu;Saba'|Saba';Fatir|Pencipta;Yasin|Yasin;As-Saffat|Barisan-Barisan;Sad|Sad;Az-Zumar|Rombongan-Rombongan;Gafir|Yang Maha Pengampun;Fussilat|Yang Dijelaskan;Asy-Syura|Musyawarah;Az-Zukhruf|Perhiasan;Ad-Dukhan|Kabut;Al-Jasiyah|Yang Berlutut;Al-Ahqaf|Bukit-Bukit Pasir;Muhammad|Muhammad;Al-Fath|Kemenangan;Al-Hujurat|Kamar-Kamar;Qaf|Qaf;Az-Zariyat|Angin yang Menerbangkan;At-Tur|Bukit;An-Najm|Bintang;Al-Qamar|Bulan;Ar-Rahman|Yang Maha Pengasih;Al-Waqi'ah|Hari Kiamat;Al-Hadid|Besi;Al-Mujadilah|Gugatan;Al-Hasyr|Pengusiran;Al-Mumtahanah|Wanita yang Diuji;As-Saff|Barisan;Al-Jumu'ah|Jumat;Al-Munafiqun|Orang-Orang Munafik;At-Tagabun|Pengungkapan Kesalahan;At-Talaq|Talak;At-Tahrim|Pengharaman;Al-Mulk|Kerajaan;Al-Qalam|Pena;Al-Haqqah|Hari Kiamat;Al-Ma'arij|Tempat-Tempat Naik;Nuh|Nuh;Al-Jinn|Jin;Al-Muzzammil|Orang yang Berselimut;Al-Muddassir|Orang yang Berkemul;Al-Qiyamah|Hari Kiamat;Al-Insan|Manusia;Al-Mursalat|Malaikat-Malaikat yang Diutus;An-Naba'|Berita Besar;An-Nazi'at|Malaikat-Malaikat yang Mencabut;'Abasa|Ia Bermuka Masam;At-Takwir|Penggulungan;Al-Infitar|Terbelah;Al-Mutaffifin|Orang-Orang Curang;Al-Insyiqaq|Terbelah;Al-Buruj|Gugusan Bintang;At-Tariq|Yang Datang pada Malam Hari;Al-A'la|Yang Paling Tinggi;Al-Gasyiyah|Hari Pembalasan;Al-Fajr|Fajar;Al-Balad|Negeri;Asy-Syams|Matahari;Al-Lail|Malam;Ad-Duha|Duha;Asy-Syarh|Lapang;At-Tin|Buah Tin;Al-'Alaq|Segumpal Darah;Al-Qadr|Kemuliaan;Al-Bayyinah|Bukti Nyata;Az-Zalzalah|Guncangan;Al-'Adiyat|Kuda Perang yang Berlari Kencang;Al-Qari'ah|Hari Kiamat;At-Takasur|Bermegah-megahan;Al-'Asr|Masa;Al-Humazah|Pengumpat;Al-Fil|Gajah;Quraisy|Suku Quraisy;Al-Ma'un|Barang-Barang yang Berguna;Al-Kausar|Nikmat yang Berlimpah;Al-Kafirun|Orang-Orang Kafir;An-Nasr|Pertolongan;Al-Lahab|Gejolak Api;Al-Ikhlas|Ikhlas;Al-Falaq|Subuh;An-Nas|Manusia".split(';').map((x) => x.split('|'));
  function pakaiNamaKemenag() { SURAH.forEach((su, i) => { const k = NAMA_KEMENAG[i]; if (k) { su.nama = k[0]; su.arti = k[1]; } }); }
  async function muatSurah() {
    if (SURAH.length) return;
    try { const c = JSON.parse(localStorage.getItem('kl_quran_surah')); if (c && c.length === 114) { SURAH = c; pakaiNamaKemenag(); return; } } catch (e) {}
    const r = await fetch(`${API}/chapters?language=id`);
    if (!r.ok) throw new Error('Gagal memuat daftar surah');
    const d = await r.json();
    SURAH = d.chapters.map((c) => ({ id: c.id, ar: c.name_arabic, nama: c.name_simple, arti: c.translated_name && c.translated_name.name, ayat: c.verses_count, hal: c.pages }));
    try { localStorage.setItem('kl_quran_surah', JSON.stringify(SURAH)); } catch (e) {}
    pakaiNamaKemenag();
  }
  const pecah = (k) => { const [s, a] = String(k || '').split(':').map(Number); return { s, a }; };
  const namaSurah = (s) => (SURAH[s - 1] ? SURAH[s - 1].nama : 'Surah ' + s);
  const labelAyat = (k) => { const { s, a } = pecah(k); return s ? `${namaSurah(s)} ${a}` : '-'; };
  function labelRentang(awal, akhir) {
    const a = pecah(awal), b = pecah(akhir);
    if (a.s === b.s) return a.a === b.a ? `${namaSurah(a.s)} ${a.a}` : `${namaSurah(a.s)} ${a.a}–${b.a}`;
    return `${namaSurah(a.s)} ${a.a} – ${namaSurah(b.s)} ${b.a}`;
  }
  function jumlahAyat(awal, akhir) {
    const a = pecah(awal), b = pecah(akhir);
    if (a.s === b.s) return b.a - a.a + 1;
    let n = SURAH[a.s - 1].ayat - a.a + 1;
    for (let s = a.s + 1; s < b.s; s++) n += SURAH[s - 1].ayat;
    return n + b.a;
  }
  const urut = (k) => { const { s, a } = pecah(k); return s * 1000 + a; };
  function ayatBerikut(k) {
    const { s, a } = pecah(k);
    if (!s) return '1:1';
    if (a < SURAH[s - 1].ayat) return `${s}:${a + 1}`;
    return s < 114 ? `${s + 1}:1` : '114:6';
  }

  /* ---------- gaya ---------- */
  function pasangGaya() {
    if (document.getElementById('hf-gaya')) return;
    const st = document.createElement('style');
    st.id = 'hf-gaya';
    st.textContent = `
  .hf,.hf-tirai{--hf-hijau:#0f766e;--hf-hijau2:#115e59;--hf-muda:#ecfdf5;--hf-garis:#e2e8f0;--hf-teks:#0f172a;--hf-redup:#64748b;font-family:inherit;color:var(--hf-teks)}
  .hf *,.hf-tirai *{box-sizing:border-box}
  .hf-tirai{font-family:inherit;color:var(--hf-teks)}
  .hf-ik{width:18px;height:18px;flex:none;display:block}
  .hf-kepala{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:linear-gradient(120deg,#0f766e,#115e59 60%,#134e4a);color:#fff;border-radius:18px;padding:16px 18px;position:relative;overflow:hidden}
  .hf-kepala::after{content:'';position:absolute;right:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.14),transparent 70%)}
  .hf-kepala .lambang{width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}
  .hf-kepala .lambang .hf-ik{width:24px;height:24px}
  .hf-kepala h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.01em}
  .hf-kepala p{margin:2px 0 0;font-size:12.5px;opacity:.85}
  .hf-tab{display:flex;gap:4px;margin:12px 0;padding:4px;background:#f1f5f9;border-radius:12px;overflow-x:auto;scrollbar-width:none}
  .hf-tab::-webkit-scrollbar{display:none}
  .hf-tab button{flex:none;display:flex;align-items:center;gap:7px;padding:8px 13px;border:0;border-radius:9px;background:none;color:#475569;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}
  .hf-tab button .hf-ik{width:16px;height:16px}
  .hf-tab button.on{background:#fff;color:var(--hf-hijau);box-shadow:0 1px 3px rgba(15,23,42,.12)}
  .hf-tab .angka{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:10.5px;display:inline-flex;align-items:center;justify-content:center}
  .hf-kartu{background:#fff;border:1px solid var(--hf-garis);border-radius:16px;padding:16px;margin-bottom:12px}
  .hf-kartu h3{margin:0 0 10px;font-size:14.5px;font-weight:800;display:flex;align-items:center;gap:8px}
  .hf-kartu h3 .hf-ik{color:var(--hf-hijau)}
  .hf-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
  .hf-stat{border:1px solid var(--hf-garis);border-radius:14px;padding:12px 14px;background:#fff}
  .hf-lanjut{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));margin-bottom:12px}
  .hf-lanjut button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding:12px 14px;border:1px solid var(--hf-garis);border-radius:14px;background:#fff;font:inherit;color:inherit;text-align:left;cursor:pointer;transition:border-color .15s,box-shadow .15s}
  .hf-lanjut button:hover{border-color:#cbb68f;box-shadow:0 6px 16px -10px rgba(60,40,15,.45)}
  .hf-lanjut small{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#8a6d45}
  .hf-lanjut small .hf-ik{width:15px;height:15px}
  .hf-lanjut .tulis small{color:#2f6b4f}
  .hf-lanjut b{font-size:16px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hf-lanjut .bw{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;font-size:12px;color:#64748b}
  .hf-lanjut .tb{flex:none;padding:4px 11px;border-radius:999px;background:#5a3b1c;color:#fff;font-weight:800;font-size:12px}
  .hf-lanjut .tulis .tb{background:#2f6b4f}
  .hf-stat small{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--hf-redup)}
  .hf-stat small .hf-ik{width:14px;height:14px}
  .hf-stat b{display:block;margin-top:4px;font-size:17px;font-weight:800}
  .hf-stat span{font-size:11.5px;color:var(--hf-redup)}
  .hf-status{display:flex;gap:14px;align-items:flex-start;padding:14px;border-radius:14px;border:1px solid}
  .hf-status .bulat{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
  .hf-status .bulat .hf-ik{width:22px;height:22px}
  .hf-status>div>b{display:block;font-size:15px;font-weight:800}
  .hf-status p{margin:3px 0 0;font-size:12.5px;line-height:1.5}
  .hf-status.belum{background:#fffbeb;border-color:#fde68a;color:#78350f}.hf-status.belum .bulat{background:#fef3c7;color:#b45309}
  .hf-status.tunggu{background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a}.hf-status.tunggu .bulat{background:#dbeafe;color:#1d4ed8}
  .hf-status.ok{background:#ecfdf5;border-color:#a7f3d0;color:#064e3b}.hf-status.ok .bulat{background:#d1fae5;color:#047857}
  .hf-status.ulang{background:#fef2f2;border-color:#fecaca;color:#7f1d1d}.hf-status.ulang .bulat{background:#fee2e2;color:#b91c1c}
  .hf-status.netral{background:#f8fafc;border-color:#e2e8f0;color:#334155}.hf-status.netral .bulat{background:#e2e8f0;color:#475569}
  .hf-hitung{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.7);font-size:12px;font-weight:800}
  .hf-hitung .hf-ik{width:14px;height:14px}
  .hf-aksi{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
  .hf-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;padding:0 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;text-decoration:none}
  .hf-btn .hf-ik{width:16px;height:16px}
  .hf-btn:hover{background:#f8fafc}.hf-btn:disabled{opacity:.5;cursor:not-allowed}
  .hf-btn.utama{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff}.hf-btn.utama:hover{background:var(--hf-hijau2)}
  .hf-btn.merah{background:#fff;border-color:#fecaca;color:#b91c1c}.hf-btn.merah:hover{background:#fef2f2}
  .hf-btn.hijau{background:#059669;border-color:#059669;color:#fff}.hf-btn.hijau:hover{background:#047857}
  .hf-btn.wa{background:#16a34a;border-color:#16a34a;color:#fff}
  .hf-btn.kecil{height:30px;padding:0 10px;font-size:12px;border-radius:8px}
  .hf-btn.besar{height:46px;padding:0 20px;font-size:14px;border-radius:12px}
  .hf-label{display:block;font-size:12px;font-weight:700;color:#334155;margin:10px 0 5px}
  .hf-input,.hf-sel,.hf-area{width:100%;height:40px;border:1px solid #cbd5e1;border-radius:10px;padding:0 11px;font:inherit;font-size:13.5px;background:#fff;color:#0f172a}
  .hf-area{height:auto;min-height:76px;padding:9px 11px;resize:vertical}
  .hf-input:focus,.hf-sel:focus,.hf-area:focus{outline:0;border-color:var(--hf-hijau);box-shadow:0 0 0 3px rgba(15,118,110,.15)}
  .hf-dua{display:grid;grid-template-columns:1fr 110px;gap:8px}
  .hf-pilihan{display:flex;gap:8px;flex-wrap:wrap}
  .hf-pilihan button{flex:1;min-width:120px;height:44px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:13.5px;cursor:pointer;color:#334155}
  .hf-pilihan button.on{border-color:var(--hf-hijau);background:var(--hf-muda);color:var(--hf-hijau)}
  .hf-ket{font-size:12px;color:var(--hf-redup);line-height:1.6;margin-top:6px}
  .hf-aturan{list-style:none;margin:0;padding:0;display:grid;gap:8px}
  .hf-aturan li{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.55;color:#334155}
  .hf-aturan li .hf-ik{color:var(--hf-hijau);margin-top:2px}
  .hf-cek{display:flex;gap:9px;align-items:flex-start;font-size:13px;margin-top:12px;cursor:pointer}
  .hf-cek input{width:17px;height:17px;margin-top:1px;accent-color:var(--hf-hijau)}
  .hf-daftar{display:flex;flex-direction:column;gap:8px}
  .hf-baris{display:flex;gap:12px;align-items:center;padding:11px 12px;border:1px solid var(--hf-garis);border-radius:12px;background:#fff}
  .hf-baris{flex-wrap:wrap}
  .hf-baris .isi{flex:1;min-width:min(180px,60%)}
  .hf-baris .isi b{display:block;font-size:13.5px;font-weight:800}
  .hf-baris .isi small{display:block;font-size:12px;color:var(--hf-redup);margin-top:2px;line-height:1.5}
  .hf-chip{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap}
  .hf-chip .hf-ik{width:12px;height:12px}
  .hf-chip.ok{background:#d1fae5;color:#065f46}.hf-chip.tunggu{background:#dbeafe;color:#1e40af}.hf-chip.ulang{background:#fee2e2;color:#991b1b}
  .hf-chip.telat{background:#fef3c7;color:#92400e}.hf-chip.abu{background:#f1f5f9;color:#475569}.hf-chip.pria{background:#e0f2fe;color:#075985}.hf-chip.wanita{background:#fce7f3;color:#9d174d}
  .hf-kosong{padding:26px 12px;text-align:center;color:var(--hf-redup);font-size:13px}
  .hf-kosong .hf-ik{width:30px;height:30px;margin:0 auto 8px;color:#94a3b8}
  .hf-tebus{border:1px solid #e9dcc3;background:linear-gradient(135deg,#fffaf0,#fdf3df)}
  .hf-tebus .kepala-t{display:flex;align-items:center;gap:12px;margin-bottom:10px}
  .hf-tebus .lencana-t{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(140deg,#6b4423,#3b2410);color:#f6e7c8}
  .hf-tebus .lencana-t .hf-ik{width:22px;height:22px}
  .hf-tebus h3{margin:0 0 2px}
  .hf-tebus .sub{font-size:12.5px;color:#7a6040;line-height:1.5}
  .hf-tebus .target{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:#fff;border:1px dashed #d9c39b;margin:4px 0 10px;flex-wrap:wrap}
  .hf-tebus .target b{font-size:16px;color:#3b2410}
  .hf-tebus .target small{display:block;color:#8a7458;font-size:12px;margin-top:2px}
  .hf-tebus .urut{margin-left:auto;font-size:11.5px;font-weight:800;color:#6b4423;background:#f3e6cc;padding:4px 10px;border-radius:999px;white-space:nowrap}
  .hf-btn.coklat{background:#5a3b1c;border-color:#5a3b1c;color:#fff}.hf-btn.coklat:hover{background:#4a2f15;border-color:#4a2f15}
  .hf-chip.unggah{background:#fef3c7;color:#92400e}.hf-rinci-t{display:block;margin-top:3px;color:#9a3412!important}.hf-rinci-t span[lang=ar]{font-family:'Amiri Quran',Amiri,'Traditional Arabic',serif;font-size:15px}
  .hf-chip.tebus{background:#f3e6cc;color:#6b4423}.hf-chip.batal{background:#fee2e2;color:#991b1b}
  .hf-konf .rinci ul.hf-tebus-aturan{margin:0;padding-left:18px;text-align:left;line-height:1.6;font-size:13px}
  .hf-avatar{width:38px;height:38px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#fff;background:#0f766e}
  .hf-avatar.wanita{background:#be185d}
  .hf-periksa{border:1px solid var(--hf-garis);border-radius:14px;padding:14px;background:#fff}
  .hf-periksa .atas{display:flex;gap:12px;align-items:flex-start}
  .hf-periksa .atas .isi{flex:1;min-width:0}
  .hf-periksa .atas b{font-size:14px;font-weight:800}
  .hf-periksa .meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px;align-items:center;font-size:12px;color:var(--hf-redup)}
  .hf-periksa .ayat{margin-top:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;font-size:13.5px;font-weight:700}
  .hf-periksa audio{width:100%;margin-top:10px;height:40px}
  .hf-periksa .alasan{margin-top:10px}
  .hf-periksa .komentar{margin-top:10px;padding:12px;border-radius:14px;background:#f0fdfa;border:1px solid #ccfbf1}
  .hf-periksa .komentar .hf-ket{display:flex;align-items:center;gap:6px}.hf-periksa .komentar .hf-ket .hf-ik{width:14px;height:14px;flex:none}
  [data-hf-kom].on{border-color:#99f6e4;background:#f0fdfa;color:#0f766e}
  .hf-kom-tanda{display:flex!important;align-items:center;gap:5px;color:#0f766e!important;font-weight:700}.hf-kom-tanda .hf-ik{width:13px;height:13px}
  .hf-btn-kom{position:relative;border-color:#99f6e4!important;background:#f0fdfa!important;color:#0f766e!important}
  .hf-btn-kom .titik{position:absolute;top:-3px;right:-3px;width:10px;height:10px;border-radius:50%;background:#e11d48;border:2px solid #fff}
  .hf-kom-buka .kepala-k{display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .hf-kom-buka .kepala-k b{display:block;font-size:15px}.hf-kom-buka .kepala-k small{color:#64748b;font-weight:600;font-size:12.5px}
  .hf-kom-buka blockquote{margin:0 0 14px;padding:14px 16px;border-left:4px solid #14857a;border-radius:4px 14px 14px 4px;background:#f8fafc;font-size:15.5px;line-height:1.65;color:#0f172a;white-space:pre-wrap;overflow-wrap:anywhere}
  .hf-cepat{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .hf-cepat button{border:1px solid #fecaca;background:#fff;color:#991b1b;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer}
  .hf-saring{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center}
  .hf-saring button{height:30px;padding:0 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-weight:700;font-size:12px;cursor:pointer;color:#334155}
  .hf-notif-kartu{display:flex;gap:12px;align-items:flex-start;margin:0 0 12px;padding:14px;border-radius:16px;background:#f0fdfa;border:1px solid #99f6e4;color:#134e4a;animation:hf-ingat-masuk .4s ease}
  .hf-notif-kartu.keluar{animation:hf-ingat-keluar .26s ease forwards}
  .hf-notif-kartu .ik{width:38px;height:38px;border-radius:12px;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}.hf-notif-kartu .ik .hf-ik{width:19px;height:19px}
  .hf-notif-kartu .isi{flex:1;min-width:0}.hf-notif-kartu b{display:block;font-size:14px;font-weight:800}.hf-notif-kartu p{margin:3px 0 10px;font-size:12.5px;line-height:1.55;color:#115e59}
  .hf-notif-kartu .hf-aksi{margin:0}
  .hf-notif-kartu.tebus{background:#fffbeb;border-color:#fcd34d;color:#78350f}.hf-notif-kartu.tebus .ik{background:#92400e}.hf-notif-kartu.tebus p{color:#92400e}
  .hf-notif-kartu.mati{background:#f8fafc;border-color:#e2e8f0;color:#334155}.hf-notif-kartu.mati .ik{background:#94a3b8}.hf-notif-kartu.mati p{color:#64748b;margin-bottom:0}
  .hf-x-kecil{width:30px;height:30px;flex:none;border:0;border-radius:50%;background:#e2e8f0;color:#475569;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.hf-x-kecil .hf-ik{width:14px;height:14px}
  .hf-ava-wrap{position:relative;flex:none}
  .hf-titik{position:absolute;right:-1px;bottom:-1px;width:13px;height:13px;border-radius:50%;border:2.5px solid #fff;background:#cbd5e1;transition:background .3s}
  .hf-titik.aktif{background:#22c55e}.hf-titik.latar{background:#f59e0b}
  .hf-nama-baris{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .hf-hadir{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;margin-left:6px;border-radius:999px;background:#f1f5f9;color:#64748b;font-size:11px;font-weight:800;white-space:nowrap;vertical-align:middle;transition:background .3s,color .3s}
  .hf-nama-baris .hf-hadir{margin-left:0}
  .hf-hadir i{width:7px;height:7px;border-radius:50%;background:#94a3b8;flex:none}
  .hf-hadir.aktif{background:#dcfce7;color:#15803d}.hf-hadir.aktif i{background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.55);animation:hf-hadir-denyut 2s ease-out 3}
  .hf-hadir.latar{background:#fef3c7;color:#b45309}.hf-hadir.latar i{background:#f59e0b}
  @keyframes hf-hadir-denyut{0%{box-shadow:0 0 0 0 rgba(34,197,94,.55)}70%,100%{box-shadow:0 0 0 6px rgba(34,197,94,0)}}
  @media (prefers-reduced-motion:reduce){.hf-hadir.aktif i{animation:none}}
  .hf-saring button{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.hf-saring button .hf-ik{width:14px;height:14px}
  .hf-saran button .hf-avatar,.hf-calon .hf-avatar,.hf-saran button .hf-foto,.hf-calon .hf-foto{flex:none}
  .hf-calon small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hf-calon .hf-chip,.hf-saran .hf-chip{flex:none}
  .hf-x-merah{width:34px;height:34px;flex:none;border-radius:50%;border:1px solid #fecaca;background:#fef2f2;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background .15s,transform .1s}
  .hf-x-merah:hover{background:#fee2e2}.hf-x-merah:active{transform:scale(.94)}.hf-x-merah .hf-ik{width:16px;height:16px}
  .hf-ik-teks{display:inline-flex;vertical-align:-3px;margin:0 2px;color:var(--hf-hijau)}.hf-ik-teks .hf-ik{width:15px;height:15px;display:block}
  .hf-mundur{margin-top:12px;padding:12px 10px 10px;border-radius:16px;background:rgba(255,255,255,.78);border:1px solid #fde68a;text-align:center;transition:border-color .4s}
  .hf-mundur small{display:block;font-size:11.5px;font-weight:700;color:#92400e}
  .hf-mundur .angka{display:flex;justify-content:center;align-items:flex-start;gap:6px;margin-top:6px;color:#78350f;transition:color .4s}
  .hf-mundur .angka div{display:flex;flex-direction:column;align-items:center;min-width:2.3ch}
  .hf-mundur .angka span{display:block;font-size:clamp(36px,9vw,50px);font-weight:800;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  .hf-mundur .angka span.ganti{animation:hf-angka .5s cubic-bezier(.2,.8,.2,1)}
  .hf-mundur .angka em{font-style:normal;margin-top:5px;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b45309}
  .hf-mundur .angka i{font-style:normal;font-size:clamp(30px,7vw,42px);font-weight:700;line-height:1.05;opacity:.35;animation:hf-kedip 2s ease-in-out infinite}
  .hf-mundur.genting{border-color:#fecaca}.hf-mundur.genting .angka{color:#b91c1c}.hf-mundur.genting .angka em{color:#dc2626}
  @keyframes hf-angka{from{opacity:.15;transform:translateY(-28%)}to{opacity:1;transform:none}}
  @keyframes hf-kedip{50%{opacity:.12}}
  .hf-btn.hf-denyut{animation:hf-tepi 1.25s ease-out 4}
  @keyframes hf-tepi{0%{box-shadow:0 0 0 0 rgba(15,118,110,.38)}100%{box-shadow:0 0 0 7px rgba(15,118,110,0)}}
  .hf-ingat{display:flex;gap:12px;align-items:flex-start;margin:0 0 10px;padding:12px 10px 12px 12px;border-radius:14px;background:linear-gradient(135deg,#fff7ed,#ffedd5);border:1px solid #fdba74;color:#7c2d12;box-shadow:0 12px 26px -18px rgba(194,65,12,.6);animation:hf-ingat-masuk .45s cubic-bezier(.2,.9,.25,1)}
  .hf-ingat.keluar{animation:hf-ingat-keluar .26s ease forwards}
  .hf-ingat .ik{width:36px;height:36px;border-radius:50%;background:#f97316;color:#fff;display:flex;align-items:center;justify-content:center;flex:none;animation:hf-goyang .9s ease .35s 2}.hf-ingat .ik .hf-ik{width:18px;height:18px}
  .hf-ingat .isi{flex:1;min-width:0}.hf-ingat b{display:block;font-size:13.5px;font-weight:800}.hf-ingat p{margin:2px 0 0;font-size:12.5px;line-height:1.5}
  .hf-ingat button{width:30px;height:30px;flex:none;border:0;border-radius:50%;background:rgba(255,255,255,.6);color:#9a3412;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.hf-ingat button .hf-ik{width:15px;height:15px}
  @keyframes hf-ingat-masuk{from{opacity:0;transform:translateY(-10px) scale(.98)}to{opacity:1;transform:none}}
  @keyframes hf-ingat-keluar{to{opacity:0;transform:translateY(-8px)}}
  @keyframes hf-goyang{0%,100%{transform:rotate(0)}20%{transform:rotate(14deg)}40%{transform:rotate(-12deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}
  @media (prefers-reduced-motion:reduce){.hf-mundur .angka span.ganti,.hf-mundur .angka i,.hf-btn.hf-denyut,.hf-ingat,.hf-ingat .ik{animation:none}}
  .hf-saring button.on{background:#0f172a;border-color:#0f172a;color:#fff}
  .hf-tabel-wrap{overflow-x:auto;border:1px solid var(--hf-garis);border-radius:12px}
  .hf-tabel{width:100%;border-collapse:collapse;font-size:12.5px;min-width:720px}
  .hf-tabel th{background:#f8fafc;text-align:left;font-weight:800;color:#475569;padding:9px 10px;border-bottom:1px solid var(--hf-garis);white-space:nowrap}
  .hf-tabel td{padding:9px 10px;border-bottom:1px solid #f1f5f9;vertical-align:middle}
  .hf-tabel tr:last-child td{border-bottom:0}
  .hf-tabel .angka{text-align:right;font-variant-numeric:tabular-nums}
  .hf-tirai{position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:14px;animation:hf-muncul .16s ease}
  .hf-dialog{width:min(560px,100%);max-height:calc(100vh - 28px);overflow:auto;background:#fff;border-radius:18px;box-shadow:0 24px 60px -18px rgba(0,0,0,.45)}
  .hf-dialog .kepala{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--hf-garis)}
  .hf-dialog .kepala b{flex:1;font-size:15px;font-weight:800}
  .hf-dialog .tutup{width:32px;height:32px;border-radius:50%;border:0;background:#f1f5f9;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#334155}
  .hf-dialog .badan{padding:16px}
  .hf-dialog .kaki{position:sticky;bottom:0;background:#fff;display:flex;gap:8px;justify-content:flex-end;padding:12px 16px;border-top:1px solid var(--hf-garis)}
  .hf-langkah{display:flex;gap:6px;margin-bottom:14px}
  .hf-langkah span{flex:1;display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:800;color:#94a3b8}
  .hf-langkah span::before{content:'';height:4px;border-radius:99px;background:#e2e8f0}
  .hf-langkah span.on{color:var(--hf-hijau)}.hf-langkah span.on::before{background:var(--hf-hijau)}
  .hf-rekam{text-align:center;padding:10px 0 4px}
  .hf-rekam .tombol{width:84px;height:84px;border-radius:50%;border:0;background:#dc2626;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 10px 24px -8px rgba(220,38,38,.6);transition:transform .15s}
  .hf-rekam .tombol:hover{transform:scale(1.04)}
  .hf-rekam .tombol .hf-ik{width:34px;height:34px}
  .hf-rekam .tombol.aktif{animation:hf-denyut 1.4s ease-in-out infinite}
  .hf-rekam .waktu{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;margin-top:12px;letter-spacing:.02em}
  .hf-rekam .waktu small{font-size:13px;color:var(--hf-redup);font-weight:700}
  .hf-rekam canvas{width:100%;height:56px;margin-top:10px;border-radius:10px;background:#f8fafc}
  .hf-rekam audio{width:100%;margin-top:12px}
  .hf-ringkas{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px;padding:12px 14px;background:#f8fafc;border-radius:12px}
  .hf-ringkas dt{color:var(--hf-redup);font-weight:700}.hf-ringkas dd{margin:0;font-weight:700}
  .hf-pesan{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.55;margin-top:10px}
  .hf-pesan .hf-ik{margin-top:1px}
  .hf-pesan.info{background:#eff6ff;color:#1e3a8a}.hf-pesan.awas{background:#fffbeb;color:#78350f}.hf-pesan.salah{background:#fef2f2;color:#991b1b}.hf-pesan.ok{background:#ecfdf5;color:#065f46}
  .hf-sukses{text-align:center;padding:8px 0}
  .hf-sukses .bulat{width:64px;height:64px;border-radius:50%;background:#d1fae5;color:#047857;display:inline-flex;align-items:center;justify-content:center}
  .hf-sukses .bulat .hf-ik{width:34px;height:34px}
  .hf-sukses h4{margin:12px 0 4px;font-size:17px;font-weight:800}
  .hf-mushaf{height:min(78vh,880px);min-height:520px}
  .hf-saja{padding:0}.hf-saja .hf-isi:empty{display:none}.hf-saja .hf-mushaf{height:var(--hf-saja-tinggi,100vh);min-height:420px}
  .hf-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10060;display:flex;align-items:center;gap:8px;background:#0f172a;color:#fff;font-size:13px;font-weight:700;padding:10px 14px;border-radius:12px;box-shadow:0 12px 30px -10px rgba(0,0,0,.5);max-width:92vw;animation:hf-muncul .2s ease}
  .hf-toast .hf-ik{width:16px;height:16px;color:#34d399}
  .hf-muat{display:flex;align-items:center;gap:10px;padding:22px;color:var(--hf-redup);font-size:13px;font-weight:700}
  .hf-muat i{width:18px;height:18px;border-radius:50%;border:2.5px solid #cbd5e1;border-top-color:var(--hf-hijau);animation:hf-putar .8s linear infinite}
  .hf-libur{display:flex;gap:6px;flex-wrap:wrap}
  .hf-libur label{display:flex;align-items:center;gap:6px;padding:7px 11px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;font-weight:700;cursor:pointer}
  .hf-libur input{accent-color:var(--hf-hijau)}
  .hf-sakelar{position:relative;width:40px;height:22px;flex:none;border-radius:999px;border:0;background:#cbd5e1;cursor:pointer;transition:background .2s}
  .hf-sakelar::after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s}
  .hf-sakelar.on{background:var(--hf-hijau)}.hf-sakelar.on::after{left:21px}
  .hf-sorot{animation:hf-sorot 2.6s ease;border-radius:14px}
  @keyframes hf-sorot{0%,55%{box-shadow:0 0 0 3px #14b8a6,0 0 0 10px rgba(20,184,166,.16);background-color:#f0fdfa}100%{box-shadow:0 0 0 0 rgba(20,184,166,0)}}
  @keyframes hf-muncul{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
  .hf-toast{animation:none}
  @keyframes hf-putar{to{transform:rotate(360deg)}}
  @keyframes hf-denyut{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.45)}50%{box-shadow:0 0 0 14px rgba(220,38,38,0)}}
  /* 1.0.2: hitung mundur rekaman */
  .hf-rekam .waktu.mundur small{display:block;margin-top:2px}
  .hf-rekam .waktu.genting{color:#dc2626}
  .hf-rekam .waktu.genting b{display:inline-block;animation:hf-detak 1s ease-in-out infinite}
  @keyframes hf-detak{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
  .hf-sisa{height:6px;border-radius:99px;background:#e2e8f0;overflow:hidden;margin:10px auto 0;max-width:280px}
  .hf-sisa i{display:block;height:100%;width:100%;border-radius:inherit;background:linear-gradient(90deg,#0f766e,#14b8a6);transform-origin:0 50%;transition:transform .25s linear,background .3s}
  .hf-sisa.genting i{background:linear-gradient(90deg,#dc2626,#f97316)}
  /* 1.0.2: pop up konfirmasi */
  .hf-konf{position:fixed;inset:0;z-index:10070;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,42,.42);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:hf-konf-latar .22s ease both;font-family:inherit;color:#0f172a}
  .hf-konf .kotak{position:relative;width:min(400px,100%);background:#fff;border-radius:22px;padding:26px 22px 18px;text-align:center;box-shadow:0 30px 70px -20px rgba(15,23,42,.55),0 2px 8px rgba(15,23,42,.06);animation:hf-konf-masuk .34s cubic-bezier(.2,.9,.25,1.12) both}
  .hf-konf .lencana{width:58px;height:58px;margin:0 auto 14px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ecfdf5,#ccfbf1);color:#0f766e;animation:hf-konf-ikon .5s .08s cubic-bezier(.2,1.4,.4,1) both}
  .hf-konf.bahaya .lencana{background:linear-gradient(135deg,#fff1f2,#ffe4e6);color:#e11d48}
  .hf-konf .lencana .hf-ik{width:27px;height:27px}
  .hf-konf h4{margin:0;font-size:17px;font-weight:800;line-height:1.35}
  .hf-konf p{margin:8px 0 0;font-size:13.5px;line-height:1.6;color:#64748b}
  .hf-konf .rinci{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #eef2f7;font-size:12.5px;line-height:1.55;color:#475569;text-align:left}
  .hf-konf .aksi{display:flex;gap:10px;margin-top:20px}
  .hf-konf .aksi button{flex:1;height:44px;border-radius:13px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;transition:transform .15s,background .15s,box-shadow .15s;display:inline-flex;align-items:center;justify-content:center;gap:8px}
  .hf-konf .aksi button:active{transform:scale(.97)}
  .hf-konf .aksi .batal{border:1px solid #e2e8f0;background:#fff;color:#334155}.hf-konf .aksi .batal:hover{background:#f8fafc}
  .hf-konf .aksi .ya{border:0;background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;box-shadow:0 10px 22px -10px rgba(15,118,110,.8)}
  .hf-konf.bahaya .aksi .ya{background:linear-gradient(135deg,#e11d48,#be123c);box-shadow:0 10px 22px -10px rgba(225,29,72,.8)}
  .hf-konf .aksi .ya:hover{filter:brightness(1.05)}
  .hf-konf .aksi .ya .hf-ik{width:16px;height:16px}
  .hf-konf.keluar{animation:hf-konf-latar-k .2s ease forwards}
  .hf-konf.keluar .kotak{animation:hf-konf-keluar .2s ease forwards}
  @keyframes hf-konf-latar{from{opacity:0}}
  @keyframes hf-konf-latar-k{to{opacity:0}}
  @keyframes hf-konf-masuk{from{opacity:0;transform:translateY(14px) scale(.94)}}
  @keyframes hf-konf-keluar{to{opacity:0;transform:translateY(8px) scale(.97)}}
  @keyframes hf-konf-ikon{from{opacity:0;transform:scale(.4) rotate(-12deg)}}
  /* 1.0.2: pilih & hapus di "Baru diperiksa" */
  .hf-pilih-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:-2px 0 10px;padding:8px 10px;border-radius:12px;background:#f8fafc;border:1px solid var(--hf-garis)}
  .hf-pilih-bar label{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;user-select:none}
  .hf-pilih-bar .jml{font-size:12px;color:var(--hf-redup);font-weight:600}
  .hf-pilih-bar .hf-btn{margin-left:auto}
  .hf-pilih-bar .hf-btn + .hf-btn{margin-left:0}
  .hf-alat-p{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 10px}
  .hf-cari-p{flex:1;min-width:180px;display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;color:#64748b}
  .hf-cari-p .hf-ik{width:16px;height:16px;flex:none}.hf-cari-p input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:14px;color:#0f172a}
  .hf-tautan{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:left}.hf-tautan:hover b{color:#0f766e;text-decoration:underline}
  .hf-lencana-g{display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800}.hf-lencana-g.p{background:#e0f2fe;color:#0369a1}.hf-lencana-g.w{background:#fce7f3;color:#be185d}
  .hf-aksi-p{display:flex;gap:6px;justify-content:flex-end}
  .hf-ikon-btn{width:34px;height:34px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid #e2e8f0;border-radius:10px;background:#fff;color:#475569;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
  .hf-ikon-btn:hover{background:#f1f5f9;color:#0f766e;border-color:#cbd5e1}.hf-ikon-btn.merah:hover{background:#fff1f2;color:#be123c;border-color:#fecdd3}.hf-ikon-btn .hf-ik{width:16px;height:16px}
  .hf-pilih-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .hf-pilih-g button{height:42px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;font:inherit;font-weight:700;color:#334155;cursor:pointer}
  .hf-pilih-g button.on{border-color:#0f766e;background:#f0fdfa;color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.12)}
  .hf-grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .hf-cek-aktif{display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;border:1px solid #e2e8f0;border-radius:12px;font-weight:600;font-size:13.5px;cursor:pointer}
  .hf-cek-aktif input{width:17px;height:17px;accent-color:#0f766e}
  .hf-ringkas-p{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}
  .hf-ringkas-p>div{padding:10px 8px;border-radius:14px;background:#f8fafc;text-align:center}
  .hf-ringkas-p b{display:block;font-size:22px;color:#0f172a}.hf-ringkas-p span{font-size:11.5px;font-weight:700;color:#64748b}
  .hf-ringkas-p .ok b{color:#15803d}.hf-ringkas-p .tunggu b{color:#4f46e5}.hf-ringkas-p .ulang b{color:#be123c}
  .hf-rinci-p{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}
  .hf-rinci-p>div{padding:8px 0;border-bottom:1px solid #f1f5f9}.hf-rinci-p dt{font-size:11.5px;font-weight:700;color:#64748b}.hf-rinci-p dd{margin:2px 0 0;font-size:14px;font-weight:600;color:#0f172a;overflow-wrap:anywhere}
  .hf-rinci-p a{color:#0f766e;font-weight:800}
  .hf-sub-p{display:flex;align-items:center;gap:6px;margin:16px 0 8px;font-size:13px;color:#334155}.hf-sub-p .hf-ik{width:15px;height:15px}
  .hf-daftar-mini{display:flex;flex-direction:column;gap:6px}.hf-daftar-mini>div{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:10px;background:#f8fafc;font-size:13px;font-weight:600}
  .hf-daftar-mini small{color:#64748b;font-weight:600;white-space:nowrap}
  .hf-antre-admin .atas{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .hf-antre-admin .atas>div{display:flex;align-items:center;gap:8px;font-size:15px}.hf-antre-admin .atas .hf-ik{width:18px;height:18px;color:#0f766e}
  .hf-antre-admin .nama{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .hf-antre-admin .nama span{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border-radius:999px;background:#f1f5f9;font-size:12.5px;font-weight:700;color:#334155}
  .hf-antre-admin .nama span b{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:999px;background:#0f766e;color:#fff;font-size:11px}
  .hf-baris-tambah{display:flex;gap:8px}.hf-baris-tambah .hf-input{flex:1;min-width:0}
  .hf-daftar-admin{display:flex;flex-direction:column;gap:8px}
  .hf-daftar-admin .baris{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid #eef2f7;border-radius:14px;background:#fff}
  .hf-daftar-admin .bulat{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#14857a,#0d5f58);color:#fff;font-weight:800}
  .hf-daftar-admin .info{flex:1;min-width:0;display:flex;flex-direction:column}
  .hf-daftar-admin .info b{font-size:14.5px;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hf-daftar-admin .info b small{color:#0f766e;font-weight:700}
  .hf-daftar-admin .info span{font-size:12.5px;color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hf-daftar-admin .info>small{font-size:11.5px;color:#94a3b8;font-weight:600}
  .hf-daftar-admin .peran{padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;background:#f0fdfa;color:#0f766e}.hf-daftar-admin .peran.pemilik{background:#fef3c7;color:#92400e}
  @media (max-width:640px){.hf-rinci-p,.hf-grid2{grid-template-columns:1fr}.hf-ringkas-p{grid-template-columns:repeat(2,1fr)}.hf-tabel-p th:nth-child(4),.hf-tabel-p td:nth-child(4),.hf-tabel-p th:nth-child(5),.hf-tabel-p td:nth-child(5){display:none}.hf-alat-p .hf-btn{width:100%}}
  .hf-mode{display:inline-flex;gap:3px;padding:3px;border-radius:12px;background:#f1f5f9;margin-bottom:12px}
  .hf-mode button{height:32px;padding:0 14px;border:0;border-radius:9px;background:none;font:inherit;font-size:12.5px;font-weight:800;color:#475569;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  .hf-mode button.on{background:#fff;color:var(--hf-hijau);box-shadow:0 1px 4px rgba(15,23,42,.12)}
  .hf-mode .hf-ik{width:15px;height:15px}
  .hf-cari{position:relative;flex:1 1 220px;max-width:340px}
  .hf-cari .hf-ik{position:absolute;left:10px;top:50%;transform:translateY(-50%);width:16px;height:16px;color:#94a3b8}
  .hf-cari input{padding-left:34px;height:34px;font-size:13px}
  .hf-bio td.nm b{display:block;white-space:nowrap}.hf-bio td.nm small{display:block;color:var(--hf-redup);font-size:11.5px;margin-top:1px;white-space:nowrap}
  .hf-bio td.nw{white-space:nowrap}
  .hf-bio th:last-child,.hf-bio td:last-child{position:sticky;right:0;background:#fff;box-shadow:-8px 0 10px -8px rgba(15,23,42,.18)}
  .hf-bio th:last-child{background:#f8fafc}.hf-bio tr.pilih td:last-child{background:#f0fdfa}
  .hf-bio tr.pilih td{background:#f0fdfa}
  .hf-bio .aksi-ik{display:flex;gap:4px;justify-content:flex-end}
  .hf-ik-btn{width:30px;height:30px;display:inline-grid;place-items:center;border-radius:8px;border:1px solid #e2e8f0;background:#fff;color:#475569;cursor:pointer;text-decoration:none}
  .hf-ik-btn:hover{border-color:var(--hf-hijau);color:var(--hf-hijau)}.hf-ik-btn.merah:hover{border-color:#fca5a5;color:#b91c1c;background:#fef2f2}
  .hf-ik-btn .hf-ik{width:15px;height:15px}
  .hf-bio a.wa{color:#047857;font-weight:700;text-decoration:none;white-space:nowrap}.hf-bio a.wa:hover{text-decoration:underline}
  .hf-ringkas.lebar{grid-template-columns:150px 1fr}.hf-ringkas.lebar dd{font-weight:600;white-space:pre-wrap;word-break:break-word}
  .hf-form2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.hf-form2 .penuh{grid-column:1/-1}
  .hf-salah-isi{border-color:#f87171!important;box-shadow:0 0 0 3px rgba(248,113,113,.15)!important}
  .hf-salah-ket{color:#b91c1c;font-size:11.5px;margin-top:4px;font-weight:600}
  .hf-opsi-hapus{display:grid;gap:8px;text-align:left;margin-top:4px}
  .hf-opsi-hapus label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid #e2e8f0;border-radius:12px;cursor:pointer;font-size:13px;line-height:1.5}
  .hf-opsi-hapus label:has(input:checked){border-color:#f87171;background:#fef2f2}
  .hf-opsi-hapus input{margin-top:3px;accent-color:#b91c1c}
  .hf-opsi-hapus small{display:block;color:#64748b;font-size:12px}
  @media (max-width:640px){.hf-form2{grid-template-columns:1fr}.hf-ringkas.lebar{grid-template-columns:1fr}.hf-ringkas.lebar dt{margin-top:6px}.hf-cari{max-width:none}}
  .hf-cek{width:18px;height:18px;flex:none;accent-color:#0f766e;cursor:pointer}
  .hf-baris.terpilih{border-color:#99f6e4;background:#f0fdfa}
  .hf-btn.ikon{width:30px;padding:0}
  .hf-tab button{position:relative}
  .hf-tab .angka.baru{background:linear-gradient(135deg,#fb7185,#e11d48);box-shadow:0 0 0 2px #fff,0 4px 10px -2px rgba(225,29,72,.55);font-weight:800;position:relative}
  .hf-tab .angka.baru::after{content:'';position:absolute;inset:-3px;border-radius:inherit;border:2px solid rgba(244,63,94,.55);opacity:0;animation:hf-angka-denyut 1.9s ease-out 3}
  .hf-tab .angka.pop{animation:hf-pop .5s cubic-bezier(.3,1.6,.5,1)}
  @keyframes hf-pop{0%{transform:scale(0)}100%{transform:scale(1)}}
  @keyframes hf-angka-denyut{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.75);opacity:0}}
  .hf-label-baru{font-style:normal;display:inline-flex;margin-left:6px;padding:1px 7px;border-radius:999px;background:linear-gradient(135deg,#fb7185,#e11d48);color:#fff;font-size:10px;font-weight:800;vertical-align:2px;letter-spacing:.02em}
  .hf-baris.baru{border-color:#fecdd3;box-shadow:0 0 0 3px rgba(244,63,94,.08)}
  .hf-ringkasan{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:12px}
  .hf-angka-k{background:#fff;border:1px solid var(--hf-garis);border-radius:14px;padding:12px 14px 12px 16px;position:relative;overflow:hidden}
  .hf-angka-k::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:#94a3b8}
  .hf-angka-k.tunggu::before{background:#3b82f6}.hf-angka-k.ok::before{background:#10b981}.hf-angka-k.ulang::before{background:#f43f5e}
  .hf-angka-k small{display:block;font-size:11.5px;font-weight:700;color:var(--hf-redup)}
  .hf-angka-k b{display:block;font-size:22px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums}
  .hf-saring-r{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  .hf-saring-r button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;font:inherit;font-size:12px;font-weight:700;color:#475569;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
  .hf-saring-r button span{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#f1f5f9;font-size:10.5px;display:inline-flex;align-items:center;justify-content:center}
  .hf-saring-r button.on{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff}.hf-saring-r button.on span{background:rgba(255,255,255,.22)}
  .hf-linimasa{list-style:none;margin:0 0 12px;padding:0}
  .hf-linimasa li{display:flex;gap:12px;position:relative;padding-bottom:14px}
  .hf-linimasa li:last-child{padding-bottom:0}
  .hf-linimasa li:not(:last-child)::before{content:'';position:absolute;left:15px;top:34px;bottom:2px;width:2px;background:#e2e8f0}
  .hf-linimasa li>span{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;flex:none;background:#f1f5f9;color:#475569}
  .hf-linimasa li.ok>span{background:#d1fae5;color:#047857}.hf-linimasa li.tunggu>span{background:#dbeafe;color:#1d4ed8}.hf-linimasa li.ulang>span{background:#fee2e2;color:#b91c1c}
  .hf-linimasa li>span .hf-ik{width:16px;height:16px}
  .hf-linimasa b{display:block;font-size:13.5px}.hf-linimasa small{display:block;font-size:12px;color:var(--hf-redup);margin-top:2px}
  .hf-detail-judul{display:flex;align-items:flex-start;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}
  .hf-detail-judul b{font-size:16px;font-weight:800}.hf-detail-judul small{display:block;color:var(--hf-redup);font-size:12px;margin-top:2px}
  .hf-kapasitas .atas{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
  .hf-kapasitas .atas b{font-size:18px;font-weight:800}.hf-kapasitas .atas span{font-size:12px;color:var(--hf-redup)}
  .hf-kapasitas .atas em{margin-left:auto;font-style:normal;font-size:12px;font-weight:800}
  .hf-kapasitas .jalur{height:10px;border-radius:999px;background:#f1f5f9;margin-top:8px;overflow:hidden}
  .hf-kapasitas .jalur i{display:block;height:100%;width:0;border-radius:inherit;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
  .hf-kapasitas.hijau .jalur i{background:linear-gradient(90deg,#2dd4bf,#0f766e)}.hf-kapasitas.hijau em{color:#0f766e}
  .hf-kapasitas.kuning .jalur i{background:linear-gradient(90deg,#fcd34d,#d97706)}.hf-kapasitas.kuning em{color:#b45309}
  .hf-kapasitas.merah .jalur i{background:linear-gradient(90deg,#fb7185,#e11d48)}.hf-kapasitas.merah em{color:#be123c}
  .hf-jalan .hf-kapasitas .jalur i{width:var(--lebar)}
  .hf-simpan-k{border-width:1.5px;border-color:#99f6e4;background:linear-gradient(135deg,#f0fdfa,#fff 70%);box-shadow:0 10px 26px -20px rgba(15,118,110,.6)}
  .hf-simpan-k.kuning{border-color:#fcd34d;background:linear-gradient(135deg,#fffbeb,#fff 70%)}
  .hf-simpan-k.merah{border-color:#fda4af;background:linear-gradient(135deg,#fff1f2,#fff 70%)}
  .hf-sk-atas{display:flex;align-items:center;gap:11px;margin-bottom:10px}
  .hf-sk-atas .ikon{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(140deg,#14b8a6,#0f766e)}
  .hf-sk-atas .ikon .hf-ik{width:20px;height:20px}
  .hf-simpan-k.kuning .hf-sk-atas .ikon{background:linear-gradient(140deg,#fbbf24,#d97706)}.hf-simpan-k.merah .hf-sk-atas .ikon{background:linear-gradient(140deg,#fb7185,#e11d48)}
  .hf-sk-atas .jd{flex:1;min-width:0}.hf-sk-atas .jd b{display:block;font-size:15px;font-weight:800}.hf-sk-atas .jd small{display:block;font-size:11.5px;color:var(--hf-redup);line-height:1.4}
  .hf-sk-atas em{font-style:normal;font-size:22px;font-weight:800;color:#0f766e}
  .hf-simpan-k.kuning .hf-sk-atas em{color:#b45309}.hf-simpan-k.merah .hf-sk-atas em{color:#be123c}
  .hf-simpan-k .hf-kapasitas .atas em{display:none}.hf-simpan-k .hf-kapasitas .jalur{height:12px;background:rgba(148,163,184,.18)}
  .hf-simpan-k .hf-aksi{margin-top:10px}
  .hf-centang{display:flex;gap:9px;align-items:flex-start;font-size:12.5px;margin-top:12px;cursor:pointer;line-height:1.5;color:#334155}
  .hf-centang input{width:17px;height:17px;margin-top:1px;accent-color:var(--hf-hijau);flex:none}
  .hf-cap-atas{display:grid;grid-template-columns:minmax(220px,280px) 1fr;gap:12px;margin-bottom:12px}
  .hf-cincin-k{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;margin:0;background:linear-gradient(160deg,#f0fdfa,#fff 65%)}
  .hf-cincin-w{position:relative;width:150px;height:150px}
  .hf-cincin{width:100%;height:100%;display:block}
  .hf-cincin .dasar{fill:none;stroke:#e2e8f0;stroke-width:11}
  .hf-cincin .isi{fill:none;stroke-width:11;stroke-linecap:round;stroke-dasharray:var(--c);stroke-dashoffset:var(--c);transition:stroke-dashoffset 1.7s cubic-bezier(.3,.9,.3,1)}
  .hf-jalan .hf-cincin .isi{stroke-dashoffset:var(--akhir)}
  .hf-cincin-w .tengah{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .hf-cincin-w .tengah b{font-size:25px;font-weight:800;color:#0f766e;font-variant-numeric:tabular-nums}
  .hf-cincin-w .tengah small{font-size:11px;color:var(--hf-redup);font-weight:700}
  .hf-cincin-k p{margin:10px 0 0;font-size:12.5px;color:#334155}
  .hf-cap-stat{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
  .hf-cap-stat .hf-stat{display:flex;gap:12px;align-items:center}
  .hf-cap-stat .ikon{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none}
  .hf-cap-stat .ikon .hf-ik{width:21px;height:21px}
  .hf-cap-stat .ikon.teal{background:#ccfbf1;color:#0f766e}.hf-cap-stat .ikon.oranye{background:#ffedd5;color:#ea580c}.hf-cap-stat .ikon.biru{background:#dbeafe;color:#1d4ed8}.hf-cap-stat .ikon.ungu{background:#ede9fe;color:#6d28d9}
  .hf-cap-stat .hf-stat b{font-size:21px;margin-top:0;font-variant-numeric:tabular-nums}
  .hf-dua-kolom{display:grid;grid-template-columns:1.4fr 1fr;gap:12px}
  .hf-grafik-ket{font-size:11.5px;color:var(--hf-redup);margin:-4px 0 8px}
  .hf-batang,.hf-garis{width:100%;height:auto;display:block;overflow:visible}
  .hf-batang .bantu,.hf-garis .bantu{stroke:#e2e8f0;stroke-dasharray:3 4}
  .hf-batang .bt{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform .9s cubic-bezier(.2,.9,.25,1.12);transition-delay:calc(var(--i) * 70ms)}
  .hf-jalan .hf-batang .bt{transform:scaleY(1)}
  .hf-batang text{font-size:10px;text-anchor:middle;fill:#64748b;font-weight:700}
  .hf-batang text.kini{fill:#0f766e;font-weight:800}
  .hf-batang .nilai{fill:#0f172a;font-weight:800;opacity:0;transition:opacity .4s;transition-delay:calc(var(--i) * 70ms + .7s)}
  .hf-jalan .hf-batang .nilai{opacity:1}
  .hf-garis .jalur{fill:none;stroke:#0f766e;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.7s cubic-bezier(.4,0,.2,1)}
  .hf-garis .area{opacity:0;transition:opacity .9s .6s}
  .hf-garis .ujung{fill:#fff;stroke:#0f766e;stroke-width:2.5;opacity:0;transition:opacity .3s 1.6s}
  .hf-garis text{font-size:10px;fill:#64748b;font-weight:700}
  .hf-garis .nilai{fill:#0f766e;font-size:11px;font-weight:800;opacity:0;transition:opacity .4s 1.6s}
  .hf-jalan .hf-garis .jalur{stroke-dashoffset:0}.hf-jalan .hf-garis .area,.hf-jalan .hf-garis .ujung,.hf-jalan .hf-garis .nilai{opacity:1}
  .hf-donat-w{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
  .hf-donat{width:132px;height:132px;flex:none}
  .hf-donat .dasar{fill:none;stroke:#f1f5f9;stroke-width:14}
  .hf-donat .seg{fill:none;stroke-width:14;stroke-dasharray:0 400;transition:stroke-dasharray 1.1s cubic-bezier(.4,0,.2,1);transition-delay:calc(var(--i) * .2s)}
  .hf-jalan .hf-donat .seg{stroke-dasharray:var(--da)}
  .hf-donat .tot{font-size:22px;font-weight:800;text-anchor:middle;fill:#0f172a}.hf-donat .ket{font-size:9.5px;text-anchor:middle;fill:#64748b;font-weight:700}
  .hf-legenda{display:grid;gap:8px;font-size:12.5px;flex:1;min-width:140px}
  .hf-legenda div{display:flex;align-items:center;gap:8px}.hf-legenda i{width:10px;height:10px;border-radius:3px;flex:none}.hf-legenda b{margin-left:auto}
  .hf-peta-w{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}
  .hf-peta-hari{display:grid;grid-template-rows:repeat(7,16px);gap:4px;font-size:9.5px;color:#94a3b8;font-weight:700;flex:none}
  .hf-peta-hari span{line-height:16px}
  .hf-peta{display:flex;gap:4px}
  .hf-peta .kol{display:grid;grid-template-rows:repeat(7,16px);gap:4px}
  .hf-peta i{width:16px;height:16px;border-radius:4px;opacity:0;transform:scale(.4);transition:opacity .4s,transform .45s cubic-bezier(.3,1.5,.5,1);transition-delay:calc(var(--i) * 7ms)}
  .hf-jalan .hf-peta i{opacity:1;transform:none}
  .hf-pk{background:#f1f5f9}.hf-pk.ok{background:#10b981}.hf-pk.telat{background:#fbbf24}.hf-pk.ulang{background:#fb7185}.hf-pk.tunggu{background:#60a5fa}.hf-pk.uzur{background:#c4b5fd}.hf-pk.libur{background:#e2e8f0}.hf-pk.kosong{background:#fee2e2}
  .hf-pk.nanti,.hf-pk.sebelum{background:#f8fafc;box-shadow:inset 0 0 0 1px #e2e8f0}
  .hf-legenda-peta{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:11.5px;color:#475569}
  .hf-legenda-peta span{display:inline-flex;align-items:center;gap:6px}.hf-legenda-peta i{width:12px;height:12px;border-radius:3px}
  .hf-surah{display:grid;gap:10px}
  .hf-surah .baris{display:grid;grid-template-columns:minmax(110px,170px) 1fr auto;gap:10px;align-items:center;font-size:12.5px}
  .hf-surah .baris b{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hf-surah .baris span{font-size:11.5px;color:var(--hf-redup);font-weight:700;font-variant-numeric:tabular-nums}
  .hf-surah .jalur{height:8px;border-radius:999px;background:#f1f5f9;overflow:hidden}
  .hf-surah .jalur i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#5eead4,#0f766e);transition:width 1.2s cubic-bezier(.2,.8,.2,1);transition-delay:calc(var(--i) * 90ms)}
  .hf-surah .tuntas .jalur i{background:linear-gradient(90deg,#fcd34d,#f59e0b)}
  .hf-jalan .hf-surah .jalur i{width:var(--lebar)}
  .hf-lencana{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
  .hf-lencana .lc{border:1px solid var(--hf-garis);border-radius:14px;padding:12px;text-align:center;background:#fff;opacity:0;transform:translateY(10px) scale(.97);transition:opacity .5s,transform .5s cubic-bezier(.3,1.3,.5,1);transition-delay:calc(var(--i) * 65ms)}
  .hf-jalan .hf-lencana .lc{opacity:1;transform:none}
  .hf-lencana .medali{width:48px;height:48px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#fef3c7,#fcd34d);color:#92400e;box-shadow:0 6px 14px -6px rgba(217,119,6,.6)}
  .hf-lencana .medali .hf-ik{width:22px;height:22px}
  .hf-lencana .lc b{display:block;font-size:12.5px;font-weight:800}.hf-lencana .lc small{display:block;font-size:11px;color:var(--hf-redup);margin-top:2px;line-height:1.4}
  .hf-lencana .lc small.dapat{color:#b45309;font-weight:800;margin-top:6px}
  .hf-lencana .lc.kunci{background:#f8fafc}.hf-lencana .lc.kunci .medali{background:#e2e8f0;color:#94a3b8;box-shadow:none}
  .hf-lencana .mini{height:5px;border-radius:999px;background:#e2e8f0;margin-top:8px;overflow:hidden}.hf-lencana .mini i{display:block;height:100%;background:#94a3b8;width:var(--lebar)}
  .hf-bintang{display:flex;align-items:center;gap:2px;margin:2px 0 4px;flex-wrap:wrap}
  .hf-bintang button{width:40px;height:40px;border:0;background:none;padding:4px;cursor:pointer;color:#cbd5e1;transition:transform .15s,color .15s;border-radius:10px}
  .hf-bintang button .hf-ik{width:30px;height:30px}
  .hf-bintang button.on{color:#f59e0b}.hf-bintang button.on .hf-ik{fill:currentColor}
  .hf-bintang button:hover{transform:scale(1.12)}
  .hf-bintang button.tekan{animation:hf-pop .45s cubic-bezier(.3,1.6,.5,1) var(--d,0ms) both}
  .hf-bintang span{margin-left:8px;font-size:12.5px;font-weight:800;color:#92400e}
  .hf-hitung-huruf{float:right;font-weight:600;color:#94a3b8}
  .hf-ulasan-item{border:1px solid var(--hf-garis);border-radius:12px;padding:12px}
  .hf-ulasan-item .atas{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .hf-ulasan-item .atas small{margin-left:auto;color:var(--hf-redup);font-size:11.5px}
  .hf-ulasan-item p{margin:8px 0 0;font-size:13px;line-height:1.6;white-space:pre-wrap}
  .hf-ulasan-item .saran{margin-top:8px;padding:8px 10px;border-radius:10px;background:#fffbeb;color:#78350f;font-size:12.5px;line-height:1.55;white-space:pre-wrap}
  .hf-bintang-kecil{display:inline-flex;gap:1px;color:#f59e0b}.hf-bintang-kecil .hf-ik{width:13px;height:13px;fill:currentColor}.hf-bintang-kecil .hf-ik.mati{color:#e2e8f0}
  .hf-kabar{position:fixed;top:18px;right:18px;z-index:10065;width:min(380px,calc(100vw - 24px));display:flex;align-items:center;gap:12px;padding:12px 10px 14px 12px;border-radius:16px;background:#fff;box-shadow:0 22px 50px -12px rgba(15,23,42,.38),0 0 0 1px rgba(15,23,42,.06);overflow:hidden;font-family:inherit;color:#0f172a;animation:hf-kabar-masuk .55s cubic-bezier(.2,1.2,.3,1)}
  .hf-kabar.keluar{animation:hf-kabar-keluar .26s ease-in forwards}
  .hf-kabar .bulat{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none}
  .hf-kabar.ok .bulat{background:#d1fae5;color:#047857}.hf-kabar.ulang .bulat{background:#fee2e2;color:#b91c1c}
  .hf-kabar .isi{flex:1;min-width:0}.hf-kabar .isi b{display:block;font-size:13.5px}.hf-kabar .isi b span{font-size:11px;color:#64748b}
  .hf-kabar .isi small{display:block;font-size:12px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hf-kabar .lihat{height:30px;padding:0 12px;border-radius:9px;border:0;background:#0f766e;color:#fff;font:inherit;font-size:12px;font-weight:800;cursor:pointer;flex:none}
  .hf-kabar.ulang .lihat{background:#e11d48}
  .hf-kabar .x{width:28px;height:28px;border:0;background:none;color:#94a3b8;cursor:pointer;display:grid;place-items:center;border-radius:8px;flex:none}.hf-kabar .x .hf-ik{width:15px;height:15px}
  .hf-kabar .garis{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:left;animation:hf-kabar-waktu 8s linear forwards}
  .hf-kabar.tahan .garis{animation-play-state:paused}
  .hf-kabar.ok .garis{background:#10b981}.hf-kabar.ulang .garis{background:#f43f5e}
  @keyframes hf-kabar-masuk{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}
  @keyframes hf-kabar-keluar{to{opacity:0;transform:translateY(-10px) scale(.97)}}
  @keyframes hf-kabar-waktu{from{transform:scaleX(1)}to{transform:scaleX(0)}}
  @media (max-width:640px){.hf-ringkasan{grid-template-columns:repeat(2,1fr)}.hf-cap-atas,.hf-dua-kolom{grid-template-columns:1fr}.hf-kabar{top:auto;bottom:16px;right:12px}.hf-surah .baris{grid-template-columns:100px 1fr auto}.hf-cap-stat .hf-stat{padding:10px}.hf-cap-stat .ikon{width:36px;height:36px}}
  @media (prefers-reduced-motion:reduce){.hf-batang .bt,.hf-garis .jalur,.hf-garis .area,.hf-garis .ujung,.hf-garis .nilai,.hf-batang .nilai,.hf-donat .seg,.hf-cincin .isi,.hf-peta i,.hf-surah .jalur i,.hf-kapasitas .jalur i,.hf-lencana .lc,.hf-kabar,.hf-tab .angka,.hf-tab .angka::after,.hf-bintang button{transition:none!important;animation:none!important}}
  .hf-antre{display:flex;gap:16px;align-items:center;padding:16px;border-radius:16px;background:linear-gradient(135deg,#eff6ff,#fff);border:1px solid #bfdbfe;margin-bottom:12px}
  .hf-antre .nomor{width:92px;height:92px;border-radius:22px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;box-shadow:0 10px 24px -12px rgba(29,78,216,.45),inset 0 0 0 1px #dbeafe}
  .hf-antre .nomor small{font-size:10.5px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:.04em}
  .hf-antre .nomor b{font-size:38px;line-height:1.05;font-weight:800;color:#1d4ed8;font-variant-numeric:tabular-nums}
  .hf-antre .nomor b.pop{animation:hf-pop .55s cubic-bezier(.3,1.6,.5,1)}
  .hf-antre .judul{display:block;font-size:15px;font-weight:800;color:#0f172a}
  .hf-antre p{margin:4px 0 0;font-size:12.5px;line-height:1.55;color:#475569}
  .hf-antre.giliran{background:linear-gradient(135deg,#ecfdf5,#fff);border-color:#a7f3d0}.hf-antre.giliran .nomor b{color:#047857}
  .hf-antre.calon{background:#f8fafc;border-color:#e2e8f0}.hf-antre.calon .nomor b{color:#94a3b8}
  @media (max-width:640px){.hf-antre{padding:12px;gap:12px}.hf-antre .nomor{width:76px;height:76px}.hf-antre .nomor b{font-size:30px}}
  @media (prefers-reduced-motion:reduce){.hf-konf,.hf-konf .kotak,.hf-konf .lencana,.hf-rekam .waktu.genting b{animation:none!important}}
  @media (max-width:640px){
    .hf-kepala{padding:14px}.hf-kepala h2{font-size:16px}
    .hf-tirai{padding:0;align-items:flex-end}
    .hf-dialog{border-radius:18px 18px 0 0;max-height:94vh}
    .hf-dua{grid-template-columns:1fr 92px}
    .hf-mushaf{height:calc(100vh - 92px);height:calc(100svh - 92px);min-height:480px}
    .hf-saja .hf-mushaf{height:var(--hf-saja-tinggi,100svh);min-height:420px}
    .hf-kartu{padding:14px}
  }
  /* 1.0.13: pemutar rekaman */
  .hf-pemutar{display:flex;align-items:center;gap:12px;width:100%;margin-top:10px;padding:10px 12px 10px 10px;border-radius:18px;background:linear-gradient(135deg,#f0fdfa,#ecfeff 55%,#f8fafc);border:1px solid #ccfbf1;box-shadow:0 8px 22px -16px rgba(15,118,110,.55);box-sizing:border-box;text-align:left}
  .hf-pemutar audio{display:none}
  .hf-pm-putar{position:relative;flex:none;width:48px;height:48px;border:0;border-radius:50%;padding:0;background:linear-gradient(140deg,#14b8a6,#0f766e);color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 8px 18px -8px rgba(15,118,110,.8);transition:transform .15s}
  .hf-pm-putar:hover{transform:scale(1.05)}.hf-pm-putar:active{transform:scale(.96)}
  .hf-pm-putar svg.cincin{position:absolute;inset:-5px;width:58px;height:58px;transform:rotate(-90deg);pointer-events:none}
  .hf-pm-putar svg.cincin circle{fill:none;stroke-width:3;stroke-linecap:round}
  .hf-pm-putar svg.cincin .jalur{stroke:rgba(15,118,110,.14)}
  .hf-pm-putar svg.cincin .isi{stroke:url(#hf-pm-grad);stroke-dasharray:163.4;stroke-dashoffset:163.4}
  .hf-pm-putar .hf-ik{width:20px;height:20px}
  .hf-pm-putar.main::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 3px rgba(20,184,166,.45);opacity:0;animation:hf-pm-denyut 1.6s ease-out 3}
  @keyframes hf-pm-denyut{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.4)}}
  .hf-pm-tengah{flex:1;min-width:0;container-type:inline-size}
  @container (max-width:230px){.hf-pm-gel{gap:1.5px}.hf-pm-gel i:nth-of-type(even){display:none}}
  .hf-pm-laju{flex:none}
  .hf-pm-gel{position:relative;height:44px;display:flex;align-items:center;gap:2px;overflow:hidden;cursor:pointer;touch-action:none;outline:none}
  .hf-pm-gel i{flex:1;min-width:2px;height:calc(var(--h,.2) * 100%);border-radius:3px;background:#cbd5e1;transition:height .5s cubic-bezier(.2,.9,.3,1.2),background .2s,transform .2s;transform-origin:center}
  .hf-pm-gel.muat i{animation:hf-pm-muat 1.1s ease-in-out infinite;animation-delay:calc(var(--j) * 25ms)}
  @keyframes hf-pm-muat{0%,100%{opacity:.35}50%{opacity:.9}}
  .hf-pm-gel i.lalu{background:linear-gradient(180deg,#2dd4bf,#0f766e)}
  .hf-pm-gel i.kini{background:#f59e0b;transform:scaleY(1.18);box-shadow:0 0 10px rgba(245,158,11,.7)}
  .hf-pemutar.main .hf-pm-gel i.dekat{transform:scaleY(1.1)}
  .hf-pm-gel .pm-kepala{position:absolute;top:2px;bottom:2px;width:2px;left:0;border-radius:2px;background:#0f172a;opacity:0;transition:opacity .2s;pointer-events:none}
  .hf-pemutar.main .hf-pm-gel .pm-kepala,.hf-pm-gel:hover .pm-kepala{opacity:.55}
  .hf-pm-gel:focus-visible{box-shadow:0 0 0 3px rgba(20,184,166,.35);border-radius:8px}
  .hf-pm-waktu{display:flex;justify-content:space-between;margin-top:3px;font-size:11.5px;font-weight:800;color:#0f766e;font-variant-numeric:tabular-nums}
  .hf-pm-waktu .total{color:var(--hf-redup)}
  .hf-pm-laju{flex:none;min-width:40px;height:30px;padding:0 8px;border-radius:999px;border:1px solid #99f6e4;background:#fff;color:#0f766e;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
  .hf-pm-laju:hover{background:#f0fdfa}
  .hf-pemutar.selesai .hf-pm-putar{animation:hf-pm-tuntas .6s ease}
  @keyframes hf-pm-tuntas{40%{transform:scale(1.14)}}
  .hf-periksa .hf-pemutar,.hf-rekam .hf-pemutar{margin-top:12px}
  /* 1.0.13: tombol rekam mengikuti suara */
  .hf-rekam .tombol{position:relative;--lv:0;isolation:isolate}
  .hf-rekam .tombol .gema{position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:-1}
  .hf-rekam .tombol .gema b{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(248,113,113,.0) 55%,rgba(239,68,68,.35) 70%,rgba(239,68,68,0) 72%);transform:scale(calc(1 + var(--lv) * .3));transition:transform .09s linear;opacity:calc(.25 + var(--lv) * .9)}
  .hf-rekam .tombol .gema b+b{background:rgba(239,68,68,.12);transform:scale(calc(1.04 + var(--lv) * .5));transition:transform .16s ease-out;opacity:calc(var(--lv) * .9)}
  .hf-rekam .tombol .riak{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(239,68,68,.55);pointer-events:none;z-index:-1;animation:hf-riak 1.25s cubic-bezier(.2,.7,.3,1) forwards}
  @keyframes hf-riak{from{transform:scale(1);opacity:.85}to{transform:scale(1.75);opacity:0}}
  .hf-rekam .tombol.aktif{animation:none;transform:scale(calc(1 + var(--lv) * .1));transition:transform .08s linear;background:radial-gradient(circle at 35% 30%,#f87171,#dc2626 60%,#b91c1c)}
  .hf-rekam .tombol.aktif.diam{animation:hf-napas 2.4s ease-in-out infinite}
  @keyframes hf-napas{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
  .hf-rekam .tombol.aktif .hf-ik{transform:scale(calc(1 + var(--lv) * .15))}
  /* 1.0.13: lencana dapat diketuk → kartu 3D */
  .hf-lencana .lc{cursor:pointer;font:inherit;color:inherit;width:100%}
  .hf-lencana .lc:hover{border-color:#fcd34d;box-shadow:0 10px 24px -16px rgba(180,83,9,.6)}
  .hf-lencana .lc:hover .medali{transform:rotateY(18deg) scale(1.06)}
  .hf-lencana .medali{transition:transform .35s cubic-bezier(.2,.9,.3,1.3)}
  .hf-lencana .lc:focus-visible{outline:3px solid rgba(245,158,11,.45);outline-offset:2px}
  .hf-medali-layar{position:fixed;inset:0;z-index:10090;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px 18px;background:radial-gradient(120% 80% at 50% 30%,#1f2937 0%,#0b1120 60%,#020617 100%);color:#f8fafc;overflow-y:auto;animation:hf-ml-masuk .35s ease both;font-family:inherit}
  .hf-medali-layar.keluar{animation:hf-ml-keluar .25s ease both}
  @keyframes hf-ml-masuk{from{opacity:0}}@keyframes hf-ml-keluar{to{opacity:0}}
  .hf-medali-layar canvas.konfeti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
  .hf-medali-layar .tutup{position:absolute;top:14px;right:14px;z-index:3;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer}
  .hf-medali-layar .tutup:hover{background:rgba(255,255,255,.2)}
  .hf-medali-layar .panggung{position:relative;perspective:1000px;width:min(280px,60vw);aspect-ratio:240/276;flex:none;cursor:grab;touch-action:none;margin:26px 0 22px}
  .hf-medali-layar .cahaya{position:absolute;inset:-38%;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,var(--w1) 0%,rgba(0,0,0,0) 72%);opacity:.5;filter:blur(14px);animation:hf-ml-cahaya 4.5s ease-in-out infinite}
  .hf-medali-layar .cahaya::before{content:'';position:absolute;inset:6%;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,236,170,.22) 0deg 7deg,rgba(255,236,170,0) 7deg 22deg);-webkit-mask:radial-gradient(closest-side,#000 25%,transparent 100%);mask:radial-gradient(closest-side,#000 25%,transparent 100%);animation:hf-ml-sinar 40s linear infinite}
  @keyframes hf-ml-cahaya{0%,100%{opacity:.42;transform:scale(1)}50%{opacity:.6;transform:scale(1.06)}}
  @keyframes hf-ml-sinar{to{transform:rotate(360deg)}}
  .hf-medali-layar .bayang{position:absolute;left:14%;right:14%;bottom:-16%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,0));filter:blur(3px);pointer-events:none;animation:hf-ml-bayang 6s ease-in-out infinite}
  @keyframes hf-ml-bayang{0%,100%{transform:scaleX(.92)}50%{transform:scaleX(1.04)}}
  .hf-medali-layar .tepi{position:absolute;inset:0;-webkit-mask:var(--hex) center/100% 100% no-repeat;mask:var(--hex) center/100% 100% no-repeat}
  .hf-medali-layar .tepi.d{-webkit-mask-image:var(--hexd);mask-image:var(--hexd)}
  .hf-medali-layar .panggung:active{cursor:grabbing}
  .hf-medali-layar .putaran{position:relative;width:100%;height:100%;transform-style:preserve-3d;animation:hf-ml-putar 1.9s cubic-bezier(.15,.75,.25,1) both}
  .hf-medali-layar .putaran.goyang{animation:hf-ml-goyang 6s ease-in-out infinite}
  @keyframes hf-ml-putar{0%{transform:translateZ(-400px) rotateY(-900deg) scale(.4);opacity:0}25%{opacity:1}100%{transform:none}}
  @keyframes hf-ml-goyang{0%,100%{transform:rotateY(-14deg) rotateX(4deg)}50%{transform:rotateY(14deg) rotateX(-3deg)}}
  .hf-medali-layar .muka{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:translateZ(6px)}
  .hf-medali-layar .muka.kubah{transform:translateZ(9px)}
  .hf-medali-layar .muka svg{width:100%;height:100%;display:block}
  .hf-medali-layar .muka.belakang{transform:rotateY(180deg) translateZ(6px)}
  .hf-medali-layar .muka.kubah.belakang{transform:rotateY(180deg) translateZ(9px)}
  .hf-medali-layar.kunci .muka,.hf-medali-layar.kunci .tepi{filter:grayscale(1) brightness(.72)}
  .hf-medali-layar.kunci .cahaya{opacity:.18;animation:none}
  .hf-medali-layar .teks{position:relative;z-index:3;text-align:center;max-width:440px;margin-top:6px;opacity:0;animation:hf-ml-teks .6s ease 1.2s forwards}
  @keyframes hf-ml-teks{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  .hf-medali-layar .teks em{display:block;font-style:normal;font-family:'Amiri Quran',Amiri,'Traditional Arabic',serif;font-size:30px;line-height:1.5;color:#fcd34d;direction:rtl}
  .hf-medali-layar .teks h2{margin:2px 0 6px;font-size:26px;font-weight:800;letter-spacing:-.01em}
  .hf-medali-layar .teks p{margin:0;font-size:15px;line-height:1.55;color:#cbd5e1}
  .hf-medali-layar .teks p b{color:#fff}
  .hf-medali-layar .teks .progres{width:220px;height:8px;margin:12px auto 4px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
  .hf-medali-layar .teks .progres i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#fbbf24,#f59e0b)}
  .hf-medali-layar .aksi{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:10px;opacity:0;animation:hf-ml-teks .6s ease 1.5s forwards}
  .hf-medali-layar .bagi{display:inline-flex;align-items:center;gap:10px;padding:15px 30px;border:0;border-radius:999px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font:inherit;font-size:16.5px;font-weight:800;cursor:pointer;box-shadow:0 14px 32px -10px rgba(34,197,94,.75),inset 0 1px 0 rgba(255,255,255,.3);animation:hf-ml-ajak 2.2s ease-in-out 2.4s infinite}
  .hf-medali-layar .bagi .hf-ik{width:22px;height:22px}
  .hf-medali-layar .bagi:hover{filter:brightness(1.06)}.hf-medali-layar .bagi:disabled{opacity:.7;cursor:wait;animation:none}
  @keyframes hf-ml-ajak{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
  .hf-medali-layar .aksi small{font-size:12.5px;color:#94a3b8}
  @media (prefers-reduced-motion:reduce){.hf-medali-layar .putaran,.hf-medali-layar .bagi,.hf-pm-putar.main::after,.hf-rekam .tombol.aktif.diam{animation:none!important}.hf-medali-layar .teks,.hf-medali-layar .aksi{animation:none;opacity:1}}
  .hf-ikuti{position:relative;margin-top:10px;border:1px solid #d9ece6;border-radius:16px;background:#fffdf8}
  .hf-ikuti .kp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 12px;border-bottom:1px solid #f1e9d9;font-size:12.5px;color:#475569}
  .hf-ikuti .kp>svg{width:16px;height:16px;color:#0f766e}.hf-ikuti .kp b{color:#0f172a;font-size:13px}
  .hf-ikuti .kp .st{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#0f766e;text-align:right}
  .hf-ikuti .kp .st.awas{color:#b45309}.hf-ikuti .kp .st.merah{color:#b91c1c}.hf-ikuti .kp .st .hf-muat{padding:0}
  .hf-ikuti .kp .st button{margin-left:4px}
  .hf-ikuti .tk{direction:rtl;text-align:justify;text-align-last:center;padding:16px 14px 8px;font-family:'Amiri Quran','Amiri',serif;font-size:25px;line-height:2.3;color:#1f2937;word-spacing:.04em}
  .hf-w{position:relative;padding:0 .1em;border-radius:.32em;cursor:pointer;transition:background .25s,color .25s,box-shadow .25s}
  .hf-w:hover{background:#f1f5f9}
  .hf-w.lalu{color:#0f766e}
  .hf-w.kini{background:#bbf7d0;color:#14532d;box-shadow:0 0 0 2px #86efac}
  .hf-titik-daftar li .hf-qari-btn{margin-left:auto;align-self:center;flex:none;white-space:nowrap}
  .hf-titik-daftar li .hf-qari-btn.aktif{background:#ecfdf5;border-color:#34d399;color:#065f46}
  .hf-w.ragu{text-decoration:underline dotted #d97706 2px;text-underline-offset:.4em}
  .hf-w.salah{color:#b91c1c;text-decoration:underline wavy #ef4444 1.5px;text-underline-offset:.4em}
  .hf-w.kini.salah{color:#991b1b}
  .hf-w.aktif{background:#fee2e2;box-shadow:0 0 0 2px #fca5a5}
  .hf-no-ay{font-size:.68em;color:#a16207;margin:0 .12em}
  .hf-pin{position:absolute;top:.28em;left:50%;transform:translateX(-50%);min-width:18px;height:18px;padding:0 4px;border-radius:9px 9px 9px 2px;background:#dc2626;color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(220,38,38,.4);direction:ltr;pointer-events:none;box-sizing:border-box}
  .hf-ikuti .lg{display:flex;gap:6px 14px;flex-wrap:wrap;padding:0 14px 10px;font-size:11.5px;color:#64748b}
  .hf-ikuti .lg span{display:inline-flex;align-items:center;gap:5px}.hf-ikuti .lg i{width:12px;height:12px;border-radius:3px}.hf-ikuti .lg svg{width:13px;height:13px}
  .hf-pop{position:absolute;z-index:6;width:min(310px,calc(100% - 16px));background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 20px 44px -18px rgba(15,23,42,.4);padding:10px 12px;direction:ltr;animation:hf-pop-masuk .16s ease}
  @keyframes hf-pop-masuk{from{opacity:0;transform:translateY(-4px)}}
  .hf-pop .kt{font-family:'Amiri Quran','Amiri',serif;font-size:22px;direction:rtl;text-align:center;line-height:1.7}
  .hf-pop small{display:block;text-align:center;color:#64748b;font-size:11.5px;margin-bottom:6px}
  .hf-pop .hf-area{min-height:64px;margin:0}.hf-pop p{margin:4px 0 0;font-size:13.5px;color:#334155}
  .hf-pop .hf-aksi{margin-top:8px}
  .hf-pop .x{position:absolute;top:8px;right:8px;width:30px;height:30px;border:0;border-radius:50%;background:#f1f5f9;color:#475569;display:grid;place-items:center;cursor:pointer;padding:0}
  .hf-pop .x:hover{background:#e2e8f0;color:#0f172a}.hf-pop .x .hf-ik{width:16px;height:16px}
  .hf-pop .kt{padding:0 30px}
  .hf-titik-daftar{list-style:none;margin:0;padding:0 14px 12px;display:grid;gap:6px}
  .hf-titik-daftar:empty{display:none}
  .hf-titik-daftar li{display:flex;gap:9px;align-items:flex-start;font-size:13px;color:#334155;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:7px 10px;cursor:pointer}
  .hf-titik-daftar li.aktif{border-color:#ef4444;box-shadow:0 0 0 2px rgba(239,68,68,.2)}
  .hf-titik-daftar li b.n{flex:0 0 auto;min-width:20px;height:20px;border-radius:10px 10px 10px 2px;background:#dc2626;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
  .hf-titik-daftar li .ar{font-family:'Amiri Quran','Amiri',serif;font-size:18px;line-height:1.5}
  .hf-titik-daftar li small{color:#64748b}
  .hf-koreksi .tk{border:1px solid #f1e9d9;border-radius:14px;background:#fffdf8}
  @media (max-width:640px){.hf-ikuti .tk{font-size:22px;padding:14px 10px 6px}}
  @media (max-width:640px){.hf-pemutar{gap:9px;padding:8px 10px 8px 8px}.hf-pm-putar{width:42px;height:42px}.hf-pm-putar svg.cincin{width:52px;height:52px}.hf-medali-layar .teks h2{font-size:22px}}
  /* 1.0.16: cari, saring, urutkan & paginasi */
  .hf-sr{margin:0 0 10px}
  .hf-sr-atas{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .hf-sr-cari{flex:1 1 220px;min-width:0;display:flex;align-items:center;gap:8px;height:40px;padding:0 6px 0 12px;border:1px solid var(--hf-garis);border-radius:12px;background:#fff;color:#64748b;transition:border-color .15s,box-shadow .15s}
  .hf-sr-cari:focus-within{border-color:#14b8a6;box-shadow:0 0 0 3px rgba(20,184,166,.16)}
  .hf-sr-cari .hf-ik{width:16px;height:16px;flex:none}
  .hf-sr-cari input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:14px;color:#0f172a}
  .hf-sr-cari input::-webkit-search-cancel-button{display:none}
  .hf-sr-cari .hapus{width:28px;height:28px;flex:none;border:0;border-radius:8px;background:transparent;color:#94a3b8;display:grid;place-items:center;cursor:pointer;transition:background .15s,color .15s}
  .hf-sr-cari .hapus[hidden]{display:none}.hf-sr-cari .hapus:hover{background:#f1f5f9;color:#0f172a}.hf-sr-cari .hapus .hf-ik{width:14px;height:14px}
  .hf-sr-tombol,.hf-sr-urut{height:40px;display:inline-flex;align-items:center;gap:7px;padding:0 12px;border:1px solid var(--hf-garis);border-radius:12px;background:#fff;font:inherit;font-size:13px;font-weight:700;color:#334155;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
  .hf-sr-tombol:hover,.hf-sr-urut:hover{border-color:#cbd5e1;background:#f8fafc}
  .hf-sr-tombol .hf-ik,.hf-sr-urut .hf-ik{width:16px;height:16px;color:#64748b;flex:none}
  .hf-sr-tombol.aktif{border-color:var(--hf-hijau);background:var(--hf-muda);color:var(--hf-hijau)}.hf-sr-tombol.aktif .hf-ik{color:var(--hf-hijau)}
  .hf-sr-urut{padding-right:6px}
  .hf-sr-urut select{border:0;outline:0;background:transparent;font:inherit;font-weight:700;color:inherit;cursor:pointer;max-width:200px;height:100%}
  .hf-sr-tgl{margin-top:8px;padding:10px;border:1px solid var(--hf-garis);border-radius:12px;background:#f8fafc;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;animation:hf-sr-buka .2s ease}
  .hf-sr-tgl[hidden]{display:none}
  .hf-sr-tgl .cepat{display:flex;gap:6px;flex-wrap:wrap}
  .hf-sr-tgl .cepat button{height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--hf-garis);background:#fff;font:inherit;font-size:12px;font-weight:700;color:#475569;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
  .hf-sr-tgl .cepat button.on{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff}
  .hf-sr-tgl .rentang{display:flex;align-items:center;gap:6px;font-size:12px;color:#64748b;flex-wrap:wrap}
  .hf-sr-tgl input[type=date],.hf-rentang-p input[type=date]{height:32px;padding:0 8px;border:1px solid var(--hf-garis);border-radius:8px;font:inherit;font-size:12.5px;background:#fff;color:#0f172a}
  .hf-rentang-p{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#64748b;animation:hf-sr-buka .2s ease}
  .hf-sr-chips{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;align-items:center}
  .hf-sr-chips:empty{display:none}
  .hf-sr-grup{display:flex;gap:6px;flex-wrap:wrap}
  .hf-sr-grup button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--hf-garis);background:#fff;font:inherit;font-size:12px;font-weight:700;color:#475569;cursor:pointer;transition:background .18s,color .18s,border-color .18s}
  .hf-sr-grup button:hover:not(.on){border-color:#cbd5e1;background:#f8fafc}
  .hf-sr-grup button span{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#f1f5f9;font-size:10.5px;display:inline-flex;align-items:center;justify-content:center;transition:background .18s}
  .hf-sr-grup button.on{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff}.hf-sr-grup button.on span{background:rgba(255,255,255,.22)}
  .hf-sr-reset{border:0;background:none;color:var(--hf-hijau);font:inherit;font-size:12px;font-weight:800;cursor:pointer;padding:4px 2px;display:inline-flex;gap:4px;align-items:center}
  .hf-sr-reset .hf-ik{width:13px;height:13px}
  .hf-sr-badan.ganti{animation:hf-sr-ganti .24s ease}
  @keyframes hf-sr-ganti{from{opacity:.3;transform:translateY(6px)}to{opacity:1;transform:none}}
  @keyframes hf-sr-buka{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
  .hf-sr-kaki{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;margin:12px 0 2px;font-size:12.5px;color:#64748b}
  .hf-sr-kaki .info b{color:#0f172a}
  .hf-sr-hal{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
  .hf-sr-hal button{min-width:34px;height:34px;padding:0 9px;border-radius:10px;border:1px solid var(--hf-garis);background:#fff;font:inherit;font-size:13px;font-weight:700;color:#334155;cursor:pointer;display:grid;place-items:center;transition:background .18s,color .18s,border-color .18s,box-shadow .18s}
  .hf-sr-hal button:hover:not(:disabled):not(.on){background:#f1f5f9;border-color:#cbd5e1}
  .hf-sr-hal button.on{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff;box-shadow:0 4px 12px -4px rgba(15,118,110,.6)}
  .hf-sr-hal button:disabled{opacity:.4;cursor:default}
  .hf-sr-hal button .hf-ik{width:16px;height:16px}
  .hf-sr-hal .elip{padding:0 3px;color:#94a3b8}
  .hf-sr-per select{height:34px;border:1px solid var(--hf-garis);border-radius:10px;background:#fff;font:inherit;font-size:12.5px;font-weight:700;color:#334155;padding:0 8px;cursor:pointer}
  @media (max-width:640px){.hf-sr-atas>.hf-sr-cari{flex-basis:100%}.hf-sr-urut select{max-width:150px}.hf-sr-kaki{justify-content:center}.hf-sr-kaki .info{width:100%;text-align:center}.hf-sr-hal button{min-width:32px;height:32px}}
  @media (prefers-reduced-motion:reduce){.hf-sr-badan.ganti,.hf-sr-tgl,.hf-rentang-p{animation:none}}

  /* 1.0.17: admin utama, undangan, biodata pemeriksa, tim pemeriksa, prioritas */
  .hf-kepala-btn{position:relative;z-index:1;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;transition:background .15s}
  .hf-kepala-btn:hover{background:rgba(255,255,255,.22)}.hf-kepala-btn .hf-ik{width:16px;height:16px}
  .hf-undangan-bar{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:12px 14px;border-radius:14px;background:linear-gradient(120deg,#fffbeb,#fef3c7);border:1px solid #fcd34d;animation:hf-sr-buka .25s ease}
  .hf-undangan-bar .ik{width:38px;height:38px;border-radius:12px;background:#f59e0b;color:#fff;display:grid;place-items:center;flex:none}.hf-undangan-bar .ik .hf-ik{width:20px;height:20px}
  .hf-undangan-bar div{flex:1;min-width:0}.hf-undangan-bar b{display:block;font-size:14px}.hf-undangan-bar small{color:#92400e;font-size:12px}
  .hf-undang-kepala{display:flex;gap:12px;align-items:center;margin-bottom:12px}.hf-undang-kepala .ik{width:46px;height:46px;border-radius:14px;background:var(--hf-muda);color:var(--hf-hijau);display:grid;place-items:center;flex:none}
  .hf-undang-kepala b{display:block;font-size:15px}.hf-undang-kepala small{color:#64748b;font-size:12px}
  .hf-undang-pesan{margin:0 0 12px;padding:10px 12px;border-left:3px solid var(--hf-hijau);background:#f8fafc;border-radius:0 10px 10px 0;font-size:13px;color:#334155;white-space:pre-line}
  .hf-izin-daftar{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:8px}
  .hf-izin-daftar li{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border:1px solid var(--hf-garis);border-radius:12px}
  .hf-izin-daftar li>.hf-ik{width:18px;height:18px;color:var(--hf-hijau);flex:none;margin-top:1px}.hf-izin-daftar b{display:block;font-size:13px}.hf-izin-daftar small{color:#64748b;font-size:12px}
  .hf-dialog.lebar{width:min(780px,100%)}
  .hf-bp{border:1px solid var(--hf-garis);border-radius:14px;padding:12px 14px;margin:0 0 12px}
  .hf-bp>h4{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:14px}.hf-bp>h4 .hf-ik{width:17px;height:17px;color:var(--hf-hijau)}
  .hf-bp>.ket{margin:0 0 8px;font-size:12px;color:#64748b}
  .hf-bp-nama{display:grid;grid-template-columns:1fr 2fr 1.4fr;gap:10px}
  .hf-bp label>span,.hf-bp .lbl{display:block;font-size:12px;font-weight:700;color:#334155;margin:10px 0 5px}
  .hf-bp .privat{display:inline-flex;align-items:center;gap:3px;margin-left:4px;color:#94a3b8;font-weight:600}.hf-bp .privat .hf-ik{width:12px;height:12px}
  .hf-bp-pratinjau{margin-top:8px;font-size:12.5px;color:#64748b}.hf-bp-pratinjau b{color:#0f172a}
  .hf-r{display:grid;gap:8px}
  .hf-r-baris{display:grid;grid-template-columns:repeat(var(--k,4),minmax(0,1fr)) 36px;gap:8px;align-items:end;padding:10px;border-radius:12px;background:#f8fafc;animation:hf-sr-buka .2s ease}
  .hf-r-baris label>span{margin:0 0 4px!important;font-size:11.5px!important}
  .hf-r-baris .hf-ikon-btn{height:40px}
  .hf-r-baris.jam{grid-template-columns:minmax(0,2.4fr) minmax(0,1fr) minmax(0,1fr) 36px}
  .hf-hari{display:flex;gap:4px;flex-wrap:wrap}
  .hf-hari button{min-width:38px;height:40px;padding:0 6px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font:inherit;font-size:12px;font-weight:700;color:#475569;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
  .hf-hari button.on{background:var(--hf-hijau);border-color:var(--hf-hijau);color:#fff}
  .hf-r-tambah{display:inline-flex;align-items:center;gap:6px;margin-top:8px;border:1px dashed #94a3b8;background:#fff;border-radius:10px;height:36px;padding:0 12px;font:inherit;font-size:12.5px;font-weight:700;color:var(--hf-hijau);cursor:pointer}
  .hf-r-tambah:hover{border-color:var(--hf-hijau);background:var(--hf-muda)}.hf-r-tambah .hf-ik{width:15px;height:15px}
  .hf-bp-setuju{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#f0fdfa;border:1px solid #99f6e4;font-size:13px;color:#134e4a;cursor:pointer}
  .hf-bp-setuju input{width:18px;height:18px;margin-top:2px;accent-color:#0f766e;flex:none}
  .hf-bp-setuju ul{margin:6px 0 0;padding-left:18px;font-size:12.5px}
  .hf-cek-baris{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;cursor:pointer}.hf-cek-baris input{width:17px;height:17px;accent-color:#0f766e}
  .hf-hitung{display:block;text-align:right;font-size:11px;color:#94a3b8;margin-top:3px}
  @media (max-width:640px){.hf-bp-nama{grid-template-columns:1fr}.hf-r-baris,.hf-r-baris.jam{grid-template-columns:1fr 1fr}.hf-r-baris .hf-ikon-btn{grid-column:1/-1;width:100%}.hf-r-baris.jam .hf-hari{grid-column:1/-1}}
  .hf-foto{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:none;background:#e2e8f0}
  .hf-foto.besar,.hf-avatar.besar{width:56px;height:56px;font-size:19px}
  .hf-profil{border:1px solid var(--hf-garis);border-radius:16px;background:#fff;overflow:hidden;transition:box-shadow .2s}
  .hf-profil[open]{box-shadow:0 10px 30px -18px rgba(15,23,42,.35)}
  .hf-profil>summary{list-style:none;display:flex;gap:12px;align-items:center;padding:14px;cursor:pointer}
  .hf-profil>summary::-webkit-details-marker{display:none}
  .hf-profil>summary .buka{margin-left:auto;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#f1f5f9;color:#475569;flex:none;transition:transform .2s}
  .hf-profil[open]>summary .buka{transform:rotate(90deg)}.hf-profil>summary .buka .hf-ik{width:16px;height:16px}
  .hf-profil .nm{min-width:0}.hf-profil .nm b{font-size:15px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .hf-profil .nm small{display:flex;gap:6px 10px;flex-wrap:wrap;color:#64748b;font-size:12px;margin-top:3px}
  .hf-profil .nm small span{display:inline-flex;align-items:center;gap:4px}.hf-profil .nm small .hf-ik{width:13px;height:13px}
  .hf-verif{display:inline-flex;color:#0284c7}.hf-verif .hf-ik{width:17px;height:17px}
  .hf-profil-isi{padding:0 14px 14px;display:grid;gap:12px;animation:hf-sr-buka .2s ease}
  .hf-profil-isi h5{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:12px;letter-spacing:.02em;text-transform:uppercase;color:#64748b}.hf-profil-isi h5 .hf-ik{width:14px;height:14px}
  .hf-profil-isi ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}
  .hf-profil-isi li{font-size:13px;padding:8px 10px;border-radius:10px;background:#f8fafc}.hf-profil-isi li small{display:block;color:#64748b;font-size:12px}
  .hf-profil-isi p{margin:0;font-size:13px;color:#334155;white-space:pre-line}
  .hf-profil-isi .dua{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  @media (max-width:640px){.hf-profil-isi .dua{grid-template-columns:1fr}}
  .hf-chip.prio{background:#fef3c7;color:#92400e}.hf-chip.utama{background:#ede9fe;color:#5b21b6}
  .hf-cari-akun{position:relative}
  .hf-saran{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:30;background:#fff;border:1px solid var(--hf-garis);border-radius:14px;box-shadow:0 18px 40px -18px rgba(15,23,42,.4);padding:6px;max-height:340px;overflow:auto;animation:hf-sr-buka .16s ease}
  .hf-saran[hidden]{display:none}
  .hf-saran button{width:100%;display:flex;align-items:center;gap:10px;padding:8px 10px;border:0;border-radius:10px;background:none;font:inherit;text-align:left;cursor:pointer;color:#0f172a}
  .hf-saran button.on,.hf-saran button:hover{background:#f0fdfa}
  .hf-saran button div{flex:1;min-width:0}.hf-saran b{display:block;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hf-saran small{display:block;color:#64748b;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hf-saran mark{background:#ccfbf1;color:inherit;border-radius:3px;padding:0 1px}
  .hf-saran .kosong{padding:12px;font-size:12.5px;color:#64748b;text-align:center}
  .hf-calon{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:14px;border:1px solid #99f6e4;background:#f0fdfa;animation:hf-sr-buka .2s ease}
  .hf-calon div{flex:1;min-width:0}.hf-calon b{display:block;font-size:14px}.hf-calon small{color:#64748b;font-size:12px}
  .hf-izin-pilih{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .hf-izin-k{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--hf-garis);border-radius:12px;cursor:pointer;transition:border-color .15s,background .15s}
  .hf-izin-k:has(input:checked){border-color:var(--hf-hijau);background:#f0fdfa}
  .hf-izin-k input{width:17px;height:17px;margin-top:2px;accent-color:#0f766e;flex:none}
  .hf-izin-k .hf-ik{width:17px;height:17px;color:var(--hf-hijau);flex:none;margin-top:1px}.hf-izin-k b{display:block;font-size:13px}.hf-izin-k small{color:#64748b;font-size:11.5px}
  @media (max-width:640px){.hf-izin-pilih{grid-template-columns:1fr}}
  .hf-izin-chip{display:inline-flex;align-items:center;gap:3px;height:20px;padding:0 7px;border-radius:999px;background:#f1f5f9;color:#475569;font-size:10.5px;font-weight:700;margin:3px 4px 0 0}.hf-izin-chip .hf-ik{width:11px;height:11px}
  .hf-daftar-admin .peran.utama{background:#ede9fe;color:#5b21b6}
  .hf-daftar-admin .info .hf-izin-chip{font-size:10.5px;color:#475569;white-space:nowrap}.hf-daftar-admin .info .hf-verif{margin-left:4px;vertical-align:-3px}
  .hf-daftar-admin .info .hf-izin-chip .hf-ik{width:11px;height:11px}.hf-daftar-admin .baris{flex-wrap:wrap}
  .hf-sakelar:disabled{opacity:.45;cursor:not-allowed}
  .hf-daftar-admin .aksi-a{display:flex;gap:4px}
  .hf-belum-bio{display:inline-flex;align-items:center;gap:4px;color:#b45309;font-weight:700;font-style:normal}.hf-belum-bio .hf-ik{width:12px;height:12px}
  .hf-sakelar-baris{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--hf-garis);border-radius:14px}
  .hf-sakelar-baris div{flex:1}.hf-sakelar-baris b{display:block;font-size:13.5px}.hf-sakelar-baris small{color:#64748b;font-size:12px}
  .hf-prio-kepala{background:linear-gradient(120deg,#78350f,#b45309);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:12px}
  .hf-prio-kepala h3{margin:0 0 4px;display:flex;align-items:center;gap:8px;color:#fff}.hf-prio-kepala p{margin:0;font-size:13px;opacity:.9}
  .hf-tarif{display:inline-flex;align-items:baseline;gap:4px;font-weight:800;color:#92400e}.hf-tarif small{font-weight:600;color:#a16207}
`;
    document.head.appendChild(st);
  }

  /* ---------- komponen kecil ---------- */
  // saat mushaf layar penuh, dialog & notifikasi dipasang di dalam mushaf agar tetap terlihat
  const lapisan = () => (window.KekalQuran && window.KekalQuran.lapisan && window.KekalQuran.lapisan()) || document.fullscreenElement || document.webkitFullscreenElement || document.body;
  function toast(t) {
    document.querySelectorAll('.hf-toast').forEach((x) => x.remove());
    const d = document.createElement('div'); d.className = 'hf-toast';
    d.innerHTML = ik('centang') + `<span>${esc(t)}</span>`;
    lapisan().appendChild(d);
    setTimeout(() => d.remove(), 2800);
  }
  async function peringatan(judul, pesan, jenis) {
    if (O.alert && lapisan() === document.body) return O.alert(judul, pesan, jenis || 'warning');
    if (lapisan() !== document.body) {
      return new Promise((ok) => { const d = dialog(judul, `<p style="margin:0;line-height:1.6">${esc(pesan)}</p>`, '<button class="hf-btn utama" data-tutup>OK</button>', { onTutup: () => { ok(); } }); void d; });
    }
    window.alert(judul + '\n\n' + pesan);
  }
  function dialog(judul, badan, kaki, opsi) {
    const t = document.createElement('div'); t.className = 'hf-tirai';
    t.innerHTML = `<div class="hf-dialog" role="dialog" aria-label="${esc(judul)}"><div class="kepala"><b>${esc(judul)}</b><button class="tutup" data-tutup aria-label="Tutup">${ik('tutup')}</button></div><div class="badan"></div>${kaki != null ? '<div class="kaki"></div>' : ''}</div>`;
    t.querySelector('.badan').innerHTML = badan;
    if (kaki != null) t.querySelector('.kaki').innerHTML = kaki;
    const diam = () => t.querySelectorAll('audio').forEach((a) => { try { a.pause(); } catch (e) {} });
    const tutup = () => { if (opsi && opsi.onTutup && opsi.onTutup() === false) return; diam(); t.remove(); document.removeEventListener('keydown', esc_); };
    const esc_ = (e) => { if (e.key === 'Escape') tutup(); };
    t.addEventListener('click', (e) => { if (e.target === t || e.target.closest('[data-tutup]')) tutup(); });
    document.addEventListener('keydown', esc_);
    lapisan().appendChild(t);
    return { el: t, badan: t.querySelector('.badan'), kaki: t.querySelector('.kaki'), tutup, paksaTutup: () => { diam(); t.remove(); document.removeEventListener('keydown', esc_); } };
  }
  /** Pop up konfirmasi (pengganti window.confirm). Hasil: Promise<boolean>. */
  function konfirmasi(o) {
    return new Promise((ok) => {
      const t = document.createElement('div');
      t.className = 'hf-konf' + (o.bahaya ? ' bahaya' : '');
      t.setAttribute('role', 'alertdialog'); t.setAttribute('aria-modal', 'true');
      t.innerHTML = `<div class="kotak"><div class="lencana">${ik(o.ikon || (o.bahaya ? 'sampah' : 'info'))}</div>
        <h4>${esc(o.judul)}</h4>${o.pesan ? `<p>${esc(o.pesan)}</p>` : ''}${o.rinci ? `<div class="rinci">${o.rinci}</div>` : ''}
        <div class="aksi"><button type="button" class="batal">${esc(o.batal || 'Batal')}</button><button type="button" class="ya">${o.ikonYa ? ik(o.ikonYa) : ''}${esc(o.ya || 'Ya, lanjutkan')}</button></div></div>`;
      t.querySelector('h4').id = 'hf-konf-' + Date.now(); t.setAttribute('aria-labelledby', t.querySelector('h4').id);
      let beres = false;
      const akhiri = (v) => {
        if (beres) return; beres = true;
        document.removeEventListener('keydown', tombol, true);
        t.classList.add('keluar');
        setTimeout(() => t.remove(), 200);
        ok(v);
      };
      const tombol = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); akhiri(false); }
        else if (e.key === 'Enter' && document.activeElement && t.contains(document.activeElement)) { e.preventDefault(); e.stopPropagation(); akhiri(document.activeElement.classList.contains('ya')); }
      };
      t.addEventListener('click', (e) => { if (e.target === t) akhiri(false); });
      t.querySelector('.batal').addEventListener('click', () => akhiri(false));
      t.querySelector('.ya').addEventListener('click', () => akhiri(true));
      document.addEventListener('keydown', tombol, true);
      (document.fullscreenElement || document.body).appendChild(t);
      setTimeout(() => { const b = t.querySelector(o.bahaya ? '.batal' : '.ya'); if (b) b.focus({ preventScroll: true }); }, 30);
    });
  }
  const chipStatus = (s) => s.status === 'disetujui' ? `<span class="hf-chip ok">${ik('centang')}Disetujui</span>`
    : s.status === 'ulangi' ? `<span class="hf-chip ulang">${ik('ulang')}Perlu diulang</span>` : `<span class="hf-chip tunggu">${ik('jam')}Menunggu</span>`;
  const chipTambahan = (s) => (s.untuk_utang ? `<span class="hf-chip tebus">${ik('buku')}Menebus utang</span>` : '');
  const chipWaktu = (s) => (s.tepat_waktu ? '' : `<span class="hf-chip telat">${ik('jam')}Setelah ${labelBatas()}</span>`) + chipTambahan(s);
  const chipGender = (g) => `<span class="hf-chip ${g === 'wanita' ? 'wanita' : 'pria'}">${g === 'wanita' ? 'Wanita' : 'Pria'}</span>`;
  const inisial = (n) => (String(n || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('') || '?').toUpperCase();

  /* ---------- Apps Script (Telegram) ---------- */
  async function kirimGas(action, extra) {
    try {
      if (!O.gasUrl || !O.token) return null;
      const token = await O.token();
      if (!token) return null;
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => ctrl.abort(), 25000) : 0;
      const r = await fetch(O.gasUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, access_token: token }, extra || {})), signal: ctrl ? ctrl.signal : undefined });
      if (tm) clearTimeout(tm);
      return await r.json();
    } catch (e) { return null; }
  }

  /* ---------- muat data ---------- */
  const sb = () => O.sb;
  async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
  function pesanGalat(e) {
    const m = (e && (e.message || e.error_description || e.error)) || String(e || '');
    if (/relation .*hafalan|does not exist|schema cache/i.test(m)) return 'Fitur hafalan belum aktif di database. Admin perlu menjalankan sql-hafalan-quran.sql di Supabase.';
    if (/bucket not found/i.test(m)) return 'Penyimpanan rekaman belum dibuat. Admin perlu menjalankan sql-hafalan-quran.sql di Supabase.';
    return m.replace('Tidak ada infaq yang perlu ditebus', 'Tidak ada utang murajaah yang perlu ditebus').replace('infaq yang belum lunas', 'utang murajaah').replace('Rekap & infaq', 'Rekap & utang') || 'Terjadi kesalahan.';
  }

  /* ---------- utang murajaah (1.0.31): hari bolos ditebus dengan murajaah, bukan uang ----------
   * Tabelnya tetap hafalan_infaq agar riwayat lama tersimpan; aturan dijaga server (sql-hafalan-utang-murajaah.sql). */
  const maksUtang = () => +(H && H.cfg && H.cfg.utang_maks) || 7;
  const dahuluUtang = () => +(H && H.cfg && H.cfg.utang_dahulu) || 3;
  const daftarUtang = () => ((H && H.infaq) || []).filter((i) => !i.lunas);
  const punyaHafalan = () => H.setoran.some((x) => x.status === 'disetujui') || !!(H.tebus && H.tebus.total > 0);
  const warnaUtang = (n) => (n ? '#b91c1c' : '#047857');
  const chipUtang = (i) => (i.ditebus ? `<span class="hf-chip tebus">${ik('buku')}Ditebus</span>`
    : i.diringankan ? '<span class="hf-chip abu">Diringankan</span>'
    : i.lunas ? `<span class="hf-chip ok">${ik('centang')}${i.nominal > 0 ? 'Infaq lunas' : 'Selesai'}</span>` : '<span class="hf-chip telat">Belum ditebus</span>');
  /** Utang sudah mencapai batas "didahulukan": satu utang ditebus dulu sebelum setoran baru hari ini. */
  function harusTebusDulu() {
    if (!aktif() || !H.tebusAktif || !('utang_dahulu' in (H.cfg || {}))) return false;
    if (daftarUtang().length < dahuluUtang() || !punyaHafalan()) return false;
    const hari = wib().tgl;
    if (H.setoran.some((x) => x.tanggal === hari && !x.untuk_utang && x.status === 'ulangi')) return false;
    return !(H.tebusan || []).some((t) => t.status === 'menunggu' || (t.status === 'sah' && wib(new Date(t.dibuat)).tgl === hari));
  }
  /** Peserta berutang yang belum punya hafalan disetujui: boleh satu setoran tambahan di hari yang sama. */
  function bolehTambahan() {
    if (!aktif() || !('utang_maks' in (H.cfg || {})) || !daftarUtang().length || punyaHafalan()) return false;
    const s = statusHariIni();
    return s.sudahSetor && !H.setoran.some((x) => x.tanggal === s.hari && x.untuk_utang && x.status !== 'ulangi');
  }

  const CFG_BAWAAN = { batas_jam: '20:00', utang_maks: 7, utang_dahulu: 3, hari_libur: [], simpan_rekaman_hari: 7 };
  async function muatSaya() {
    if (!O.userId) { H.cfg = H.cfg || CFG_BAWAAN; H.peserta = null; H.setoran = []; H.uzur = []; H.infaq = []; return; }
    const [cfg, peserta] = await Promise.all([
      q(sb().from('hafalan_pengaturan').select('*').eq('id', 1).maybeSingle()),
      q(sb().from('hafalan_peserta').select('*').eq('user_id', O.userId).maybeSingle())
    ]);
    H.cfg = cfg || CFG_BAWAAN;
    H.peserta = peserta || null;
    if (H.peserta) {
      try { await sb().rpc('hf_sinkron_infaq', {}); } catch (e) {}
      const [st, uz, inf] = await Promise.all([
        q(sb().from('hafalan_setoran').select('*').eq('user_id', O.userId).order('dikirim_pada', { ascending: false }).limit(400)),
        q(sb().from('hafalan_uzur').select('*').eq('user_id', O.userId).order('tanggal', { ascending: false }).limit(80)),
        q(sb().from('hafalan_infaq').select('*').eq('user_id', O.userId).order('tanggal', { ascending: false }).limit(200))
      ]);
      H.setoran = st || []; H.uzur = uz || []; H.infaq = inf || [];
      await muatTebus();
      await muatKomentar();
      await muatTitik();
      await muatAntrean();
    } else { H.setoran = []; H.uzur = []; H.infaq = []; H.tebus = null; H.tebusan = []; }
  }

  /* ---------- tebusan utang dengan uji murajaah (1.0.9) ---------- */
  async function muatTebus() {
    try {
      const [b, t] = await Promise.all([
        sb().rpc('hf_tebus_berikut'),
        sb().from('hafalan_tebusan').select('*').eq('user_id', O.userId).order('dibuat', { ascending: false }).limit(60)
      ]);
      if (!H) return;
      H.tebusAktif = !b.error;
      H.tebus = b.error ? null : b.data || null;
      H.tebusan = t.error ? [] : t.data || [];
    } catch (e) { if (H) { H.tebusAktif = false; H.tebus = null; H.tebusan = []; } }
  }

  /** Komentar admin yang belum dibuka (hanya id setoran; isinya diambil saat dibuka). */
  async function muatKomentar() {
    H.komentar = new Set();
    try { const { data, error } = await sb().rpc('hf_komentar_ada'); if (!error) (data || []).forEach((x) => H.komentar.add(String(typeof x === 'object' && x ? Object.values(x)[0] : x))); } catch (e) {}
  }
  const adaKomentar = (id) => !!(H && H.komentar && H.komentar.has(String(id)));
  const tombolKomentar = (id, besar) => (adaKomentar(id) ? `<button class="hf-btn ${besar ? '' : 'kecil '}hf-btn-kom" data-hf="komentar" data-id="${id}">${ik('pesan')}Komentar admin<i class="titik" aria-hidden="true"></i></button>` : '');
  async function bukaKomentar(id, btn) {
    if (btn) btn.disabled = true;
    let r = null;
    try { const { data, error } = await sb().rpc('hf_komentar_buka', { p_setoran: Number(id) || id }); if (error) throw error; r = data; }
    catch (er) { if (btn) btn.disabled = false; return peringatan('Gagal membuka komentar', pesanGalat(er), 'error'); }
    if (H.komentar) H.komentar.delete(String(id));
    const s = H.setoran.find((x) => String(x.id) === String(id));
    if (!r) { peringatan('Komentar tidak tersedia', 'Komentar ini sudah pernah dibuka sehingga telah dihapus.', 'info'); }
    else {
      const d = dialog('Komentar admin', `<div class="hf-kom-buka">
          <div class="kepala-k"><div class="hf-avatar">${esc(inisial(r.admin_nama || 'Admin'))}</div><div><b>${esc(r.admin_nama || 'Admin')}</b><small>${s ? esc(s.label) + ' · ' : ''}${esc(jamLengkap(r.dibuat))}</small></div></div>
          <blockquote>${esc(r.isi)}</blockquote>
          <div class="hf-pesan info" style="margin:0">${ik('info')}<span>Komentar ini sudah dihapus dari server setelah Anda membukanya, jadi hanya dapat dibaca sekali. Salin bila ingin menyimpannya.</span></div></div>`,
        `<button class="hf-btn" data-salin>${ik('salin')}Salin</button><button class="hf-btn utama" data-tutup>Tutup</button>`);
      d.kaki.querySelector('[data-salin]').addEventListener('click', async (e) => {
        try { await navigator.clipboard.writeText(r.isi); toast('Komentar disalin'); e.currentTarget.innerHTML = ik('centang') + 'Disalin'; } catch (er) { toast('Tidak dapat menyalin'); }
      });
    }
    H.el.querySelectorAll(`[data-hf="komentar"][data-id="${id}"]`).forEach((b) => b.remove());
    perbaruiAngkaTab();
  }

  /* ---------- 1.0.21: ikuti rekaman kata demi kata + titik koreksi ---------- */
  const angkaArab = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  async function siapQuran() {
    if (!(window.KekalQuran && window.KekalQuran.kataAyat) && O.muatQuran) { try { await O.muatQuran(); } catch (e) {} }
    return window.KekalQuran && window.KekalQuran.kataAyat ? window.KekalQuran : null;
  }
  const galatTitik = (er) => (/relation|does not exist|schema cache|PGRST|function/i.test(String(er && (er.message || er.code))) ? 'Jalankan sql-hafalan-titik-koreksi.sql di Supabase SQL Editor lebih dulu.' : pesanGalat(er));
  /** Teks ayat per kata; peta: 'k|pos' → nomor titik. */
  function htmlKata(kata, peta) {
    let h = '', ay = null;
    kata.forEach((w, i) => {
      if (ay && ay !== w.k) h += `<span class="hf-no-ay">﴿${angkaArab(pecah(ay).a)}﴾</span> `;
      ay = w.k;
      const n = peta && peta.get(w.k + '|' + w.pos);
      h += `<span class="hf-w" data-i="${i}">${esc(w.u)}${n ? `<b class="hf-pin" aria-label="Titik koreksi ${n}">${n}</b>` : ''}</span> `;
    });
    if (ay) h += `<span class="hf-no-ay">﴿${angkaArab(pecah(ay).a)}﴾</span>`;
    return h;
  }
  /** Titik diurutkan menurut letak kata → [{ t, i, n }] */
  function urutTitik(kata, titik) {
    return titik.map((t) => ({ t, i: kata.findIndex((w) => w.k === t.k && w.pos === +t.p) })).filter((x) => x.i >= 0)
      .sort((a, b) => a.i - b.i).map((x, n) => Object.assign(x, { n: n + 1 }));
  }
  /** Admin: teks ayat di bawah pemutar; kata menyala hijau mengikuti rekaman, pemeriksa menandai kata, ketuk kata untuk titik koreksi. */
  /** Jeda sebelum kata menyala: sorotan baru pindah setelah awal kata benar-benar terdengar. */
  const tahanKata = (w) => Math.min(0.35, Math.max(0.15, ((+w[1] || 0) - (+w[0] || 0)) * 0.4));
  async function pasangIkuti(s, pm, url, o) {
    o = o || {};   // o.baca: hanya dengar (tebusan) — tanpa titik koreksi; ketuk kata memutar dari situ
    const box = document.createElement('div'); box.className = 'hf-ikuti';
    box.innerHTML = `<div class="kp">${ik('buku')}<b>${esc(s.label)}</b><span class="st"><span class="hf-muat"><i></i></span><span class="tx">Menyiapkan teks ayat…</span></span></div>
      <div class="tk" lang="ar"></div>
      <div class="lg"><span><i style="background:#bbf7d0"></i>Sedang dibaca</span><span><i style="background:#fde68a"></i>Perlu dicek</span><span><i style="background:#fecaca"></i>Kemungkinan salah/terlewat</span><span>${o.baca ? ik('putar') + 'Ketuk kata untuk memutar dari situ' : ik('pesan') + 'Ketuk kata untuk titik koreksi'}</span></div>
      <ol class="hf-titik-daftar"></ol>`;
    if (o.baca) { box.style.flex = '1 0 100%'; box.style.margin = '4px 0'; }
    pm.after(box);
    const st = box.querySelector('.st'), tk = box.querySelector('.tk'), daftar = box.querySelector('.hf-titik-daftar'), audio = pm.querySelector('audio');
    const status = (t, kelas, muat, tombol) => {
      st.className = 'st' + (kelas ? ' ' + kelas : '');
      st.innerHTML = `${muat ? '<span class="hf-muat"><i></i></span>' : ''}<span class="tx">${esc(t)}</span>${tombol || ''}`;
    };
    const KQ = await siapQuran();
    if (!KQ) return status('Teks ayat belum tersedia. Perbarui modul mushaf.', 'awas');
    let kata;
    try { kata = await KQ.kataAyat(s.awal, s.akhir); } catch (e) { return status('Gagal memuat teks ayat. Periksa koneksi.', 'awas'); }
    if (!kata.length) return status('Teks ayat tidak ditemukan.', 'awas');
    const S = { kata, waktu: null, jenis: null, titik: [], kini: -2, boleh: !o.baca && s.user_id !== O.userId, el: [] };
    // tebusan: tanda kata dari hasil pemeriksa saat peserta menguji (tampil seketika, diperbarui setelah analisis)
    if (Array.isArray(o.rincian) && o.rincian.length) S.jenis = kata.map((w) => { const r = o.rincian.find((x) => x.k === w.k && +x.p === w.pos); return r ? r.j : 'cocok'; });
    if (!o.baca) try { const { data, error } = await sb().from('hafalan_titik').select('*').eq('setoran_id', s.id).order('id'); if (!error) S.titik = data || []; } catch (e) {}
    // perkiraan awal (sebelum pemeriksa selesai): merata menurut panjang kata
    const perkiraan = () => {
      const D = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (s.audio_durasi || 0);
      if (!D) return null;
      const pj = kata.map((w) => w.u.length + 2), tot = pj.reduce((a, b) => a + b, 0); let c = 0;
      return kata.map((w, i) => { const a = 0.4 + (D - 0.8) * c / tot; c += pj[i]; return [a, 0.4 + (D - 0.8) * c / tot]; });
    };
    const ikutiWaktu = (paksa) => {
      const W = S.waktu; if (!W) return;   // tanpa pemeriksa kata tidak bergerak (awal rekaman bisa berisi ta'awudz/basmalah)
      const t = audio.currentTime || 0; let i = -1;
      for (let q = 0; q < W.length; q++) { if (W[q][0] + tahanKata(W[q]) <= t) i = q; else if (W[q][0] > t) break; }
      if (i >= 0 && t > W[i][1] + 0.6 && (i + 1 >= W.length || t < W[i + 1][0])) i = -i - 3;   // jeda di antara kata
      if (i === S.kini && !paksa) return;
      S.kini = i; const aktif = i >= 0 ? i : -i - 3, jeda = i < -1;
      S.el.forEach((e, q) => { e.classList.toggle('lalu', q < aktif || (jeda && q === aktif)); e.classList.toggle('kini', q === aktif && !jeda && t > 0); });
    };
    let raf = 0;
    const putaran = () => { ikutiWaktu(); if (!audio.paused) raf = requestAnimationFrame(putaran); };
    audio.addEventListener('play', () => { cancelAnimationFrame(raf); putaran(); });
    audio.addEventListener('pause', () => ikutiWaktu(true));
    audio.addEventListener('seeked', () => ikutiWaktu(true));
    audio.addEventListener('loadedmetadata', () => { S.kira = null; });
    audio.addEventListener('durationchange', () => { S.kira = null; });
    audio.addEventListener('ended', () => { S.el.forEach((e) => { e.classList.remove('kini'); e.classList.add('lalu'); }); });
    const lukis = () => {
      const u = urutTitik(kata, S.titik), peta = new Map(u.map((x) => [x.t.k + '|' + x.t.p, x.n]));
      tk.innerHTML = htmlKata(kata, peta);
      S.el = Array.from(tk.querySelectorAll('.hf-w'));
      if (S.jenis) S.el.forEach((e, q) => { const j = S.jenis[q]; e.classList.toggle('ragu', j === 'ragu'); e.classList.toggle('salah', j === 'salah' || j === 'terlewat'); });
      daftar.innerHTML = u.map((x) => `<li data-i="${x.i}"><b class="n">${x.n}</b><div><span class="ar" lang="ar">${esc(kata[x.i].u)}</span> <small>· ${esc(labelAyat(x.t.k))}</small><br>${esc(x.t.isi)}</div></li>`).join('');
      ikutiWaktu(true);
    };
    lukis();
    // ---- titik koreksi ----
    let pop = null;
    const tutupPop = () => { if (pop) { pop.remove(); pop = null; } S.el.forEach((e) => e.classList.remove('aktif')); };
    const bukaPop = (i) => {
      tutupPop();
      const w = kata[i], el = S.el[i]; if (!w || !el) return;
      const ada = S.titik.find((t) => t.k === w.k && +t.p === w.pos), j = S.jenis && S.jenis[i];
      el.classList.add('aktif');
      pop = document.createElement('div'); pop.className = 'hf-pop';
      pop.innerHTML = `<button type="button" class="x" data-p="tutup" aria-label="Tutup">${ik('tutup')}</button><div class="kt" lang="ar">${esc(w.u)}</div><small>${esc(labelAyat(w.k))} · kata ke-${w.pos}${j && j !== 'cocok' ? ` · pemeriksa: ${j === 'ragu' ? 'perlu dicek' : 'kemungkinan salah/terlewat'}` : ''}</small>
        ${S.boleh ? `<textarea class="hf-area" maxlength="300" placeholder="Tulis koreksi untuk kata ini">${ada ? esc(ada.isi) : ''}</textarea>` : ada ? `<p>${esc(ada.isi)}</p>` : ''}
        <div class="hf-aksi"><button type="button" class="hf-btn kecil" data-p="putar">${ik('putar')}Putar dari sini</button>${S.boleh ? `<button type="button" class="hf-btn kecil utama" data-p="simpan">${ik('centang')}${ada ? 'Perbarui' : 'Simpan titik'}</button>` : ''}${ada && S.boleh ? `<button type="button" class="hf-btn kecil merah" data-p="hapus">${ik('sampah')}Hapus</button>` : ''}</div>`;
      box.appendChild(pop);
      const kb = box.getBoundingClientRect(), eb = el.getBoundingClientRect();
      const lebar = pop.offsetWidth;
      pop.style.left = Math.max(8, Math.min(eb.left - kb.left + eb.width / 2 - lebar / 2, kb.width - lebar - 8)) + 'px';
      pop.style.top = (eb.bottom - kb.top + 6) + 'px';
      const ta = pop.querySelector('textarea'); if (ta) ta.focus({ preventScroll: true });
      pop.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        const k = b.dataset.p;
        if (k === 'tutup') return tutupPop();
        if (k === 'putar') { const W = S.waktu || S.kira || perkiraan(); if (W && W[i]) { audio.currentTime = Math.max(0, W[i][0] - 0.25); const p = audio.play(); if (p && p.catch) p.catch(() => {}); } return; }
        b.disabled = true;
        try {
          if (k === 'hapus') {
            const { error } = await sb().from('hafalan_titik').delete().eq('id', ada.id); if (error) throw error;
            S.titik = S.titik.filter((t) => t.id !== ada.id); toast('Titik koreksi dihapus');
          } else {
            const isi = ta.value.trim(); if (!isi) { b.disabled = false; ta.focus(); return; }
            if (ada) { const { error } = await sb().from('hafalan_titik').update({ isi: isi.slice(0, 300), admin_nama: O.namaSaya || 'Admin' }).eq('id', ada.id); if (error) throw error; ada.isi = isi; }
            else {
              const { data, error } = await sb().from('hafalan_titik').insert({ setoran_id: s.id, user_id: s.user_id, k: w.k, p: w.pos, isi: isi.slice(0, 300), admin_nama: O.namaSaya || 'Admin' }).select().single();
              if (error) throw error; S.titik.push(data);
            }
            toast('Titik koreksi disimpan · terlihat peserta setelah setoran diputuskan');
          }
          tutupPop(); lukis();
        } catch (er) { b.disabled = false; peringatan('Titik koreksi gagal disimpan', galatTitik(er), 'error'); }
      });
    };
    tk.addEventListener('click', (e) => {
      const w = e.target.closest('.hf-w'); if (!w) return;
      if (!o.baca) return bukaPop(+w.dataset.i);
      const W = S.waktu || S.kira || perkiraan(), i = +w.dataset.i;
      if (W && W[i]) { audio.currentTime = Math.max(0, W[i][0] - (S.waktu ? 0.25 : 1.5)); const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
    });
    daftar.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) bukaPop(+li.dataset.i); });
    // ---- pemeriksa: waktu per kata & tanda kata ----
    const P = KQ.pemeriksa;
    const kunciHasil = 'hf-ikuti:' + s.id + ':' + (s.audio_path || '');
    const terapkan = (h) => {
      S.waktu = h.w; S.jenis = h.j; lukis();
      status(h.b || h.r ? [h.b ? `${h.b} kemungkinan salah/terlewat` : '', h.r ? `${h.r} perlu dicek` : ''].filter(Boolean).join(' · ') : 'Pemeriksa: semua kata cocok', h.b ? 'merah' : h.r ? 'awas' : '');
    };
    const simpanHasil = (h) => {
      try {
        const IDX = 'hf-ikuti-daftar', d = JSON.parse(localStorage.getItem(IDX) || '[]').filter((k) => k !== kunciHasil);
        d.push(kunciHasil); while (d.length > 40) localStorage.removeItem(d.shift());
        localStorage.setItem(kunciHasil, JSON.stringify(h)); localStorage.setItem(IDX, JSON.stringify(d));
      } catch (e) {}
    };
    let lama = null; try { lama = JSON.parse(localStorage.getItem(kunciHasil) || 'null'); } catch (e) {}
    if (lama && Array.isArray(lama.j) && lama.j.length === kata.length && Array.isArray(lama.w)) return terapkan(lama);
    const jalankan = async () => {
      status('Menganalisis bacaan…', '', true);
      try {
        const blob = await (await fetch(url)).blob();
        const r = await P.ikuti({ blob, awal: s.awal, akhir: s.akhir, onTahap: (t) => { if (box.isConnected) status(t, '', true); } });
        const h = { w: r.kata.map((w) => [+(+w.mulai).toFixed(2), +(+w.akhir).toFixed(2)]), j: r.kata.map((w) => w.jenis), b: r.buruk || 0, r: r.ragu || 0 };
        simpanHasil(h);
        if (box.isConnected) terapkan(h);
      } catch (er) { if (box.isConnected) status('Pemeriksa gagal; kata belum bisa menyala mengikuti bacaan.', 'awas'); }
    };
    if (!P || !P.ikuti || !P.didukung()) { status('Kata tidak menyala: pemeriksa bacaan tidak didukung browser ini.', 'awas'); return; }
    let simpan = false; try { simpan = await P.tersimpan(); } catch (e) {}
    if (simpan) return jalankan();
    status(`Kata menyala setelah pemeriksa aktif.`, 'awas', false, `<button type="button" class="hf-btn kecil" data-aktif>${ik('unduh')}Aktifkan pemeriksa (${P.ukuranMB || 43} MB)</button>`);
    st.addEventListener('click', (e) => { if (e.target.closest('[data-aktif]')) jalankan(); });
  }

  /* ---------- peserta: titik koreksi admin (terhapus saat ditutup) ---------- */
  async function muatTitik() {
    H.titikAda = new Map();
    try { const { data, error } = await sb().rpc('hf_titik_ada'); if (!error) (data || []).forEach((x) => H.titikAda.set(String(x.setoran_id), +x.jumlah || 1)); } catch (e) {}
  }
  const adaTitik = (id) => !!(H && H.titikAda && H.titikAda.get(String(id)));
  const tombolTitik = (id, besar) => (adaTitik(id) ? `<button class="hf-btn ${besar ? '' : 'kecil '}hf-btn-kom" data-hf="titik" data-id="${id}">${ik('pesan')}Koreksi admin (${H.titikAda.get(String(id))})<i class="titik" aria-hidden="true"></i></button>` : '');
  function lepasTitik(id) {
    if (H && H.titikAda) H.titikAda.delete(String(id));
    if (H) H.el.querySelectorAll(`[data-hf="titik"][data-id="${id}"]`).forEach((b) => { const p = b.closest('.hf-pesan[data-titik-info]'); if (p) p.remove(); else b.remove(); });
  }
  async function bukaTitik(id, btn) {
    const s = H.setoran.find((x) => String(x.id) === String(id)); if (!s) return;
    if (btn) btn.disabled = true;
    let rows;
    try { const { data, error } = await sb().rpc('hf_titik_daftar', { p_setoran: Number(id) || id }); if (error) throw error; rows = Array.isArray(data) ? data : []; }
    catch (er) { if (btn) btn.disabled = false; return peringatan('Gagal membuka koreksi', galatTitik(er), 'error'); }
    if (btn) btn.disabled = false;
    if (!rows.length) { lepasTitik(id); return peringatan('Koreksi tidak tersedia', 'Koreksi ini sudah ditutup sehingga telah dihapus.', 'info'); }
    const KQ = await siapQuran();
    let kata = null; try { kata = KQ ? await KQ.kataAyat(s.awal, s.akhir) : null; } catch (e) {}
    const u = kata ? urutTitik(kata, rows) : rows.map((t, n) => ({ t, i: -1, n: n + 1 }));
    const peta = new Map(u.map((x) => [x.t.k + '|' + x.t.p, x.n]));
    const admin = rows[0].admin_nama || 'Admin';
    const badan = `<div class="hf-kom-buka hf-koreksi">
        <div class="kepala-k"><div class="hf-avatar">${esc(inisial(admin))}</div><div><b>${esc(admin)}</b><small>${esc(s.label)} · ${u.length} titik koreksi</small></div></div>
        ${kata ? `<div class="hf-ikuti" style="margin:10px 0"><div class="tk" lang="ar">${htmlKata(kata, peta)}</div></div>` : ''}
        <ol class="hf-titik-daftar" style="padding:0">${u.map((x) => `<li data-i="${x.i}"><b class="n">${x.n}</b><div>${x.i >= 0 ? `<span class="ar" lang="ar">${esc(kata[x.i].u)}</span> ` : ''}<small>· ${esc(labelAyat(x.t.k))}${x.i < 0 ? ' kata ke-' + x.t.p : ''}</small><br>${esc(x.t.isi)}</div>${x.i >= 0 ? `<button type="button" class="hf-btn kecil hf-qari-btn" data-qari="${x.i}" title="Dengarkan contoh bacaan Syaikh Mahmud Khalil Al-Hushari di bagian ini">${ik('putar')}Al-Hushari</button>` : ''}</li>`).join('')}</ol>
        <div class="hf-pesan info" style="margin:10px 0 0">${ik('info')}<span>Koreksi ini <b>dihapus dari server</b> saat Anda menutup jendela ini. Perhatikan kata bertitik merah, lalu ulangi hafalannya.</span></div></div>`;
    const adaRek = !!(s.audio_path && !s.audio_dihapus);
    let audio = null, waktuK = null, kira = null, kiniK = -2;
    const d = dialog('Koreksi dari admin', badan, `${adaRek ? `<button class="hf-btn" data-dengar>${ik('putar')}Dengarkan rekaman</button>` : ''}<button class="hf-btn utama" data-tutup>${ik('centang')}Sudah dipahami, tutup</button>`, {
      onTutup: () => { if (audio) { try { audio.pause(); } catch (e) {} } hentiQari(); sb().rpc('hf_titik_tutup', { p_setoran: Number(id) || id }).then(() => {}, () => {}); lepasTitik(id); perbaruiAngkaTab(); }
    });
    const pilih = (i) => {
      d.el.querySelectorAll('.hf-w.aktif, .hf-titik-daftar li.aktif').forEach((e) => e.classList.remove('aktif'));
      const w = d.el.querySelector(`.hf-w[data-i="${i}"]`), li = d.el.querySelector(`.hf-titik-daftar li[data-i="${i}"]`);
      if (w) w.classList.add('aktif'); if (li) { li.classList.add('aktif'); li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    };
    // ---- dengarkan rekaman sambil melihat letak koreksi ----
    const KET_KIRA = 'Kata menyala setelah rekaman diselaraskan pemeriksa bacaan. Ketuk kata atau titik koreksi untuk memutar dari bagian itu.';
    const elK = () => Array.from(d.el.querySelectorAll('.hf-koreksi .tk .hf-w'));
    const perkiraanK = () => {
      const D = audio && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (s.audio_durasi || 0);
      if (!D || !kata) return null;
      const pj = kata.map((w) => w.u.length + 2), tot = pj.reduce((a, b) => a + b, 0); let c = 0;
      return kata.map((w, i) => { const a = 0.4 + (D - 0.8) * c / tot; c += pj[i]; return [a, 0.4 + (D - 0.8) * c / tot]; });
    };
    const jadwal = () => waktuK || kira || (kira = perkiraanK());
    // sama dengan "Dengarkan & koreksi" admin: waktu tiap kata dari pemeriksa bacaan
    const sorot = (paksa) => {
      if (!audio || !kata) return; const T = waktuK; if (!T) return;   // tanpa pemeriksa kata tidak bergerak
      const t = audio.currentTime || 0; let i = -1;
      for (let q = 0; q < T.length; q++) { if (T[q][0] + tahanKata(T[q]) <= t) i = q; else if (T[q][0] > t) break; }
      if (i >= 0 && t > T[i][1] + 0.6 && (i + 1 >= T.length || t < T[i + 1][0])) i = -i - 3;   // jeda di antara kata
      if (i === kiniK && !paksa) return;
      const ganti = i !== kiniK; kiniK = i; const ak = i >= 0 ? i : -i - 3, jeda = i < -1, els = elK();
      els.forEach((e, q) => { e.classList.toggle('lalu', q < ak || (jeda && q === ak)); e.classList.toggle('kini', q === ak && !jeda && t > 0); });
      if (ganti && !jeda && t > 0 && !audio.paused && els[ak]) els[ak].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const putarDari = (i) => {
      if (!audio) return; const T = jadwal(); if (!T || !T[i]) return;
      audio.currentTime = Math.max(0, T[i][0] - (waktuK ? 0.25 : 1.5));
      const p = audio.play(); if (p && p.catch) p.catch(() => {});
    };
    const KET_TEPAT = 'Kata menyala mengikuti suara rekaman. Ketuk kata atau titik koreksi untuk memutar dari bagian itu.';
    const kunciIkuti = 'hf-ikuti:' + s.id + ':' + (s.audio_path || '');
    const simpanIkuti = (h) => {
      try {
        const IDX = 'hf-ikuti-daftar', dd = JSON.parse(localStorage.getItem(IDX) || '[]').filter((k) => k !== kunciIkuti);
        dd.push(kunciIkuti); while (dd.length > 40) localStorage.removeItem(dd.shift());
        localStorage.setItem(kunciIkuti, JSON.stringify(h)); localStorage.setItem(IDX, JSON.stringify(dd));
      } catch (e) {}
    };
    const jalankanIkuti = async (url, ket, P, tombol) => {
      ket.textContent = 'Menyelaraskan sorotan dengan suara rekaman…';
      try {
        const blob = await (await fetch(url)).blob();
        const r = await P.ikuti({ blob, awal: s.awal, akhir: s.akhir, onTahap: (t) => { if (d.el.isConnected) ket.textContent = t; } });
        if (!(r && Array.isArray(r.kata) && r.kata.length === kata.length)) throw new Error('Rekaman tidak dapat diselaraskan');
        const h = { w: r.kata.map((w) => [+(+w.mulai).toFixed(2), +(+w.akhir).toFixed(2)]), j: r.kata.map((w) => w.jenis), b: r.buruk || 0, r: r.ragu || 0 };
        simpanIkuti(h);
        if (!d.el.isConnected) return;
        if (tombol) tombol.remove();
        waktuK = h.w; sorot(true); ket.textContent = KET_TEPAT;
      } catch (er) {
        if (!d.el.isConnected) return;
        ket.textContent = 'Penyelarasan gagal; kata belum bisa menyala mengikuti bacaan.';
        if (tombol) { tombol.disabled = false; tombol.innerHTML = `${ik('ulang')}Coba selaraskan lagi`; }
      }
    };
    const selaraskan = async (url, ket) => {
      let h = null; try { h = JSON.parse(localStorage.getItem(kunciIkuti) || 'null'); } catch (e) {}
      if (h && Array.isArray(h.w) && h.w.length === kata.length) { waktuK = h.w; sorot(true); ket.textContent = KET_TEPAT; return; }
      let P = null; try { const KQ2 = await siapQuran(); P = KQ2 && KQ2.pemeriksa; } catch (e) {}
      if (!d.el.isConnected) return;
      if (!P || !P.ikuti || !P.didukung()) { ket.textContent = 'Kata tidak menyala: pemeriksa bacaan tidak didukung browser ini. Ketuk kata untuk memutar dari perkiraan letaknya.'; return; }
      let ada = false; try { ada = await P.tersimpan(); } catch (e) {}
      if (!d.el.isConnected) return;
      if (ada) return jalankanIkuti(url, ket, P, null);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hf-btn kecil'; b.style.marginTop = '6px';
      b.innerHTML = `${ik('unduh')}Aktifkan pemeriksa agar sorotan tepat (± ${P.ukuranMB || 43} MB, sekali saja)`;
      ket.after(b);
      b.addEventListener('click', () => { b.disabled = true; b.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Menyiapkan pemeriksa…'; jalankanIkuti(url, ket, P, b); });
    };
    const dengarkan = async (b) => {
      b.disabled = true; b.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Memuat…';
      try {
        const { data, error } = await sb().storage.from(BUCKET).createSignedUrl(s.audio_path, 900);
        if (error || !data || !data.signedUrl) throw error || new Error('Rekaman tidak ditemukan');
        if (!d.el.isConnected) return;
        const pm = pemutarAudio(data.signedUrl, { detik: s.audio_durasi });
        const ket = document.createElement('div'); ket.className = 'hf-ket'; ket.style.margin = '6px 2px 0'; ket.textContent = kata ? KET_KIRA : '';
        const wadah = document.createElement('div'); wadah.className = 'hf-koreksi-rek'; wadah.style.margin = '12px 0 0'; wadah.append(pm, ket);
        const kp = d.el.querySelector('.hf-koreksi .kepala-k'); if (kp) kp.after(wadah); else d.badan.prepend(wadah);
        audio = pm.querySelector('audio');
        let raf = 0; const putaran = () => { sorot(); if (audio && !audio.paused) raf = requestAnimationFrame(putaran); };
        audio.addEventListener('play', () => { hentiQari(); cancelAnimationFrame(raf); putaran(); });
        audio.addEventListener('pause', () => sorot(true));
        audio.addEventListener('seeked', () => sorot(true));
        audio.addEventListener('loadedmetadata', () => { kira = null; });
        audio.addEventListener('durationchange', () => { kira = null; });
        audio.addEventListener('ended', () => { kiniK = -2; elK().forEach((e) => { e.classList.remove('kini'); e.classList.add('lalu'); }); });
        b.remove();
        const p = audio.play(); if (p && p.catch) p.catch(() => {});
        if (kata) selaraskan(data.signedUrl, ket);
      } catch (er) {
        b.disabled = false; b.innerHTML = ik('putar') + 'Dengarkan rekaman';
        peringatan('Rekaman tidak bisa diputar', pesanGalat(er), 'error');
      }
    };
    // ---- pembanding: Syaikh Mahmud Khalil Al-Hushari (quran.com, waktu per kata) ----
    let qa = null, qaHenti = 0, qaBtn = null;
    const hentiQari = () => {
      clearTimeout(qaHenti);
      if (qa) { try { qa.pause(); } catch (e) {} }
      if (qaBtn) { qaBtn.classList.remove('aktif'); qaBtn.innerHTML = ik('putar') + 'Al-Hushari'; qaBtn = null; }
    };
    const dataHushari = async (k) => {
      const [su, ay] = String(k).split(':').map(Number);
      let url = `https://everyayah.com/data/Husary_128kbps/${String(su).padStart(3, '0')}${String(ay).padStart(3, '0')}.mp3`, seg = null;
      try {
        const j = await (await fetch(`${API}/recitations/6/by_ayah/${k}?fields=segments`)).json();
        const f = j && j.audio_files && j.audio_files[0];
        if (f && f.url) {
          url = /^https?:/.test(f.url) ? f.url : f.url.indexOf('//') === 0 ? 'https:' + f.url : 'https://verses.quran.com/' + f.url.replace(/^\//, '');
          seg = (f.segments || []).map((x) => (x.length >= 4 ? [+x[1], +x[2], +x[3]] : [+x[0], +x[1], +x[2]])).filter((x) => x[0] > 0 && isFinite(x[1]));
          if (!seg.length) seg = null;
        }
      } catch (e) { /* tanpa waktu per kata: ayat diputar utuh */ }
      return { url, seg };
    };
    const putarQari = async (b, i) => {
      if (qaBtn === b) return hentiQari();
      hentiQari(); if (audio && !audio.paused) audio.pause();
      const w = kata && kata[i]; if (!w) return;
      qaBtn = b; b.classList.add('aktif'); b.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Memuat…';
      pilih(i);
      const dt = await dataHushari(w.k); if (qaBtn !== b || !d.el.isConnected) return;
      let mulai = 0, akhir = null;
      if (dt.seg) {   // kata yang dikoreksi beserta satu kata sebelum & sesudahnya
        const g = (p) => dt.seg.find((x) => x[0] === p);
        const a = g(w.pos - 1) || g(w.pos), z = g(w.pos + 1) || g(w.pos);
        if (a) mulai = Math.max(0, a[1] / 1000 - 0.15);
        if (z && isFinite(z[2])) akhir = z[2] / 1000 + 0.35;
      }
      qa = qa || new Audio(); qa.preload = 'auto';
      qa.onended = () => hentiQari();
      qa.onerror = () => { if (qaBtn === b) { hentiQari(); toast('Suara Al-Hushari tidak dapat dimuat. Periksa koneksi.'); } };
      qa.addEventListener('loadedmetadata', () => {
        if (qaBtn !== b) return;
        try { qa.currentTime = mulai; } catch (e) {}
        const p = qa.play(); if (p && p.catch) p.catch(() => hentiQari());
        b.innerHTML = ik('henti') + 'Hentikan';
        if (akhir) { const cek = () => { if (qaBtn !== b) return; if (qa.currentTime >= akhir) hentiQari(); else qaHenti = setTimeout(cek, 60); }; cek(); }
      }, { once: true });
      qa.src = dt.url;
    };
    d.el.addEventListener('click', (e) => {
      const bq = e.target.closest('[data-qari]'); if (bq) return putarQari(bq, +bq.dataset.qari);
      const bd = e.target.closest('[data-dengar]'); if (bd) return dengarkan(bd);
      const w = e.target.closest('.hf-w, .hf-titik-daftar li');
      if (w && w.dataset.i != null && +w.dataset.i >= 0) { pilih(+w.dataset.i); putarDari(+w.dataset.i); }
    });
  }

  async function bersihkanRekamanTebus() {
    try {
      const { data, error } = await sb().rpc('hf_tebus_rekaman_kedaluwarsa');
      if (error || !data || !data.length) return;
      const paths = data.map((x) => x.audio_path).filter(Boolean);
      if (paths.length) await sb().storage.from(BUCKET).remove(paths);
      await sb().rpc('hf_tebus_rekaman_dihapus', { p_ids: data.map((x) => x.id) });
    } catch (e) { /* dicoba lagi berikutnya */ }
  }
  async function bersihkanRekaman() {
    bersihkanRekamanTebus();
    try {
      const { data } = await sb().rpc('hf_rekaman_kedaluwarsa');
      if (!data || !data.length) return;
      const paths = data.map((x) => x.audio_path).filter(Boolean);
      if (paths.length) await sb().storage.from(BUCKET).remove(paths);
      await sb().rpc('hf_tandai_rekaman_dihapus', { p_ids: data.map((x) => x.id) });
    } catch (e) { /* dicoba lagi saat tab dibuka berikutnya */ }
  }

  /* =====================================================================
   * KERANGKA
   * ===================================================================== */
  const aktif = () => !!(H.peserta && H.peserta.aktif);
  /** Blog: akun admin murni pengelola (tidak boleh menjadi peserta). */
  const adminMurni = () => !!(H && H.adalahAdmin && O.adminMurni);
  const TAB_ADMIN = [['periksa', 'perisai', 'Periksa setoran'], ['rekap', 'grafik', 'Rekap & utang'], ['peserta', 'pengguna', 'Peserta'], ['ulasan', 'bintang', 'Ulasan'], ['atur', 'gerigi', 'Pengaturan'], ['admin', 'kunci', 'Admin']];
  /* ---------- 1.0.17: peran admin & izin ---------- */
  const IZIN = [['periksa', 'perisai', 'Periksa setoran', 'Menyetujui atau meminta ulang setoran, memberi komentar, menghapus setoran'],
    ['infaq', 'buku', 'Rekap & utang', 'Melihat rekap, menandai utang murajaah selesai, memaafkan utang, membatalkan tebusan'],
    ['peserta', 'pengguna', 'Kelola peserta', 'Menambah, mengubah, menghentikan peserta dan data diri pendaftar'],
    ['ulasan', 'bintang', 'Moderasi ulasan', 'Menampilkan, menyembunyikan, dan menghapus ulasan peserta'],
    ['pengaturan', 'gerigi', 'Pengaturan program', 'Mengubah batas jam, aturan utang murajaah, hari libur, kuota, dan masa simpan rekaman']];
  const IZIN_PENDEK = { periksa: 'Periksa', infaq: 'Utang', peserta: 'Peserta', ulasan: 'Ulasan', pengaturan: 'Pengaturan' };
  const IZIN_TAB = { periksa: 'periksa', rekap: 'infaq', peserta: 'peserta', ulasan: 'ulasan', atur: 'pengaturan' };
  const punyaIzin = (k) => !H || !H.adalahAdmin || !H.peran || !!H.peran.utama || (H.peran.izin || []).includes(k);
  const bolehTab = (t) => (t === 'admin' ? !!(H.peran && H.peran.utama) : !IZIN_TAB[t] || punyaIzin(IZIN_TAB[t]));
  const prioritasTampil = () => !!(H && H.cfg && H.cfg.prioritas_tampil);
  async function muatPeran() {
    if (!H) return;
    if (!H.adalahAdmin || !O.userId) { H.peran = null; return; }
    try {
      const { data, error } = await sb().rpc('hf_peran'); if (error) throw error;
      // SQL lama (tanpa admin utama) → semua admin tetap berwenang penuh seperti sebelumnya
      H.peran = data && data.utama !== undefined ? data : Object.assign({}, data || {}, { utama: true, izin: [], lama: true });
    } catch (e) { H.peran = { admin: true, utama: true, izin: [], lama: true }; }
  }
  function daftarTab() {
    if (adminMurni()) return TAB_ADMIN.filter((x) => bolehTab(x[0])).concat(H.peran && !H.peran.lama ? [['profil', 'kartu', 'Biodata saya']] : []);
    const t = [];
    if (aktif()) t.push(['hari', 'kalender', 'Hari ini'], ...(O.mushafSaja ? [] : [['mushaf', 'buku', 'Mushaf']]), ['riwayat', 'riwayat', 'Riwayat & utang'], ['capaian', 'piala', 'Pencapaian'], ['ulasan', 'bintang', 'Ulasan']);
    else t.push(['hari', 'kalender', H.adalahAdmin ? 'Hafalan saya' : 'Daftar program']);
    if (aktif() && !H.adalahAdmin && prioritasTampil()) t.push(['prioritas', 'mahkota', 'Prioritas']);
    if (H.adalahAdmin) t.push(...[['periksa', 'perisai', 'Periksa setoran'], ['rekap', 'grafik', 'Rekap & utang'], ['peserta', 'pengguna', 'Peserta'], ['atur', 'gerigi', 'Pengaturan']].filter((x) => bolehTab(x[0])));
    if (H.adalahAdmin && !aktif() && bolehTab('ulasan')) t.push(['ulasan', 'bintang', 'Ulasan']);
    return t;
  }
  const mushafSaja = () => !!(O.mushafSaja && H && H.modus !== 'program');
  function gambarKerangka() {
    const simpanMushaf = H.el.querySelector('.hf-mushaf-tetap');
    if (simpanMushaf) simpanMushaf.remove();   // mushaf dipindah utuh, tidak dimuat ulang
    const pasangLagi = () => { if (simpanMushaf) H.el.querySelector('.hf').appendChild(simpanMushaf); };
    if (mushafSaja()) {
      H.tab = 'mushaf';
      H.el.innerHTML = '<div class="hf hf-saja"><div class="hf-isi"></div></div>';
      pasangLagi(); gambarIsi(); return;
    }
    const tabs = daftarTab();
    if (!tabs.some((x) => x[0] === H.tab)) H.tab = tabs[0][0];
    H.el.innerHTML = `<div class="hf">
      <div class="hf-kepala"><div class="lambang">${ik('buku')}</div><div style="flex:1;min-width:0;position:relative;z-index:1"><h2>Program Hafalan Al-Qur’an</h2><p>Setor hafalan harian dengan rekaman suara · batas ${labelBatas()} WIB</p></div><button type="button" class="hf-kepala-btn" data-hf-tim>${ik('pengguna')}<span>Tim pemeriksa</span></button></div>
      <div data-undangan-bar>${htmlUndangan()}</div>
      <div class="hf-tab" role="tablist">${tabs.map(([k, i, n]) => `<button data-hf-tab="${k}" class="${H.tab === k ? 'on' : ''}" role="tab">${ik(i)}<span>${n}</span>${htmlAngka(angkaTab(k), k)}</button>`).join('')}</div>
      <div class="hf-isi"></div>
    </div>`;
    pasangLagi();
    H.el.querySelector('.hf-tab').addEventListener('click', (e) => {
      const b = e.target.closest('[data-hf-tab]'); if (!b) return;
      H.tab = b.dataset.hfTab;
      H.el.querySelectorAll('[data-hf-tab]').forEach((x) => x.classList.toggle('on', x === b));
      gambarIsi();
    });
    gambarIsi();
  }
  function isiEl() { return H.el.querySelector('.hf-isi'); }
  function gambarIsi() {
    clearInterval(H.detak);
    const t = H.tab;
    const isi = isiEl();
    if (isi) isi.classList.remove('hf-jalan');
    if (t !== 'mushaf') { const m = H.el.querySelector('.hf-mushaf-tetap'); if (m) m.style.display = 'none'; }
    if (t === 'hari') return aktif() ? gambarHariIni() : gambarDaftar();
    if (t === 'mushaf') return gambarMushaf();
    if (t === 'riwayat') return gambarRiwayat();
    if (t === 'capaian') return gambarCapaian();
    if (t === 'ulasan') return gambarUlasan();
    isi.innerHTML = '<div class="hf-muat"><i></i> Memuat…</div>';
    if (t === 'periksa') return gambarPeriksa();
    if (t === 'rekap') return gambarRekap();
    if (t === 'peserta') return gambarPeserta();
    if (t === 'atur') return gambarAtur();
    if (t === 'admin') return gambarAdmin();
    if (t === 'profil') return gambarProfilSaya();
    if (t === 'prioritas') return gambarPrioritas();
  }

  /* =====================================================================
   * 1.0.16: CARI, SARING, URUTKAN & PAGINASI (dipakai semua daftar)
   * Data sudah di memori → menyaring & pindah halaman instan, tanpa muat ulang.
   * ===================================================================== */
  const SR = {};
  const normalCari = (v) => String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘'`]/g, '');
  const bandingTeks = (a, b) => String(a || '').localeCompare(String(b || ''), 'id', { sensitivity: 'base', numeric: true });
  const waktuMs = (x) => Date.parse(x) || 0;
  const tglWib = (iso) => (iso ? wib(new Date(iso)).tgl : '');
  const idxAyat = (k) => { try { return k ? indeksAyat(k) : -1; } catch (e) { return -1; } };
  const urutNama = (f) => [['nama', 'Nama A–Z', (a, b) => bandingTeks(f(a), f(b))], ['nama-z', 'Nama Z–A', (a, b) => bandingTeks(f(b), f(a))]];
  const chipGenderSr = (f) => ({ k: 'g', opsi: [['semua', 'Semua'], ['pria', 'Pria', (x) => f(x) === 'pria'], ['wanita', 'Wanita', (x) => f(x) === 'wanita']] });
  function srKeadaan(k) {
    H.sr = H.sr || {};
    if (!H.sr[k]) {
      const c = SR[k] || {}, chip = {};
      (c.chip || []).forEach((g) => { chip[g.k] = g.awal || 'semua'; });
      H.sr[k] = { q: '', urut: (c.urut && c.urut[0] && c.urut[0][0]) || '', hal: 1, per: c.per || 10, dari: '', sampai: '', chip, tglBuka: false };
    }
    return H.sr[k];
  }
  function srSaring(k, kecuali) {
    const c = SR[k], s = srKeadaan(k);
    let d = (c.data() || []).slice();
    const kata = normalCari(s.q).trim().split(/\s+/).filter(Boolean);
    if (kata.length && c.cari) d = d.filter((x) => { const t = normalCari(c.cari(x)); return kata.every((w) => t.includes(w)); });
    (c.chip || []).forEach((g) => { if (g.k === kecuali) return; const o = g.opsi.find((x) => x[0] === s.chip[g.k]); if (o && o[2]) d = d.filter(o[2]); });
    if (c.tgl && (s.dari || s.sampai)) d = d.filter((x) => { const t = String(c.tgl(x) || '').slice(0, 10); return !!t && (!s.dari || t >= s.dari) && (!s.sampai || t <= s.sampai); });
    return d;
  }
  function srHasil(k) {
    const c = SR[k], s = srKeadaan(k), d = srSaring(k);
    const u = (c.urut || []).find((o) => o[0] === s.urut) || (c.urut || [])[0];
    return u ? d.sort(u[2]) : d;
  }
  function srAdaSaring(k) {
    const c = SR[k], s = srKeadaan(k);
    return !!(s.q.trim() || s.dari || s.sampai || (c.chip || []).some((g) => s.chip[g.k] !== (g.awal || 'semua')));
  }
  function srCepat() {
    const h = wib().tgl;
    return [['hari', 'Hari ini', h, h], ['7', '7 hari', tambahHari(h, -6), h], ['30', '30 hari', tambahHari(h, -29), h], ['bulan', 'Bulan ini', h.slice(0, 7) + '-01', h]];
  }
  function srLabelTgl(s) {
    if (!s.dari && !s.sampai) return 'Tanggal';
    const c = srCepat().find((x) => x[2] === s.dari && x[3] === s.sampai); if (c) return c[1];
    if (s.dari && s.sampai) return s.dari === s.sampai ? labelTgl(s.dari, true) : `${labelPendek(s.dari)} – ${labelPendek(s.sampai)}`;
    return s.dari ? 'Sejak ' + labelPendek(s.dari) : 'Sampai ' + labelPendek(s.sampai);
  }
  function srChips(k) {
    const c = SR[k], s = srKeadaan(k);
    const grup = (c.chip || []).map((g) => { const basis = srSaring(k, g.k); return `<div class="hf-sr-grup" role="group">${g.opsi.map(([v, n, f]) => `<button type="button" data-sr-c="${g.k}" data-v="${v}" class="${s.chip[g.k] === v ? 'on' : ''}" aria-pressed="${s.chip[g.k] === v}">${esc(n)}<span>${f ? basis.filter(f).length : basis.length}</span></button>`).join('')}</div>`; }).join('');
    return grup + (srAdaSaring(k) ? `<button type="button" class="hf-sr-reset" data-sr-reset>${ik('tutup')}Hapus filter</button>` : '');
  }
  function srPanelTgl(k) {
    const s = srKeadaan(k), h = wib().tgl;
    return `<div class="cepat">${srCepat().map(([v, n, a, b]) => `<button type="button" data-sr-cepat="${v}" class="${s.dari === a && s.sampai === b ? 'on' : ''}">${n}</button>`).join('')}<button type="button" data-sr-cepat="semua" class="${!s.dari && !s.sampai ? 'on' : ''}">Semua</button></div>
      <div class="rentang"><span>Dari</span><input type="date" data-sr-dari value="${esc(s.dari)}" max="${h}" aria-label="Dari tanggal"><span>sampai</span><input type="date" data-sr-sampai value="${esc(s.sampai)}" max="${h}" aria-label="Sampai tanggal"></div>`;
  }
  function srAlat(k) {
    const c = SR[k], s = srKeadaan(k), adaTgl = !!(s.dari || s.sampai);
    return `<div class="hf-sr" data-sr="${k}">
      <div class="hf-sr-atas">
        ${c.cari ? `<label class="hf-sr-cari">${ik('cari')}<input type="search" data-sr-q value="${esc(s.q)}" placeholder="${esc(c.placeholder || 'Cari…')}" aria-label="${esc(c.placeholder || 'Cari')}" autocomplete="off" enterkeyhint="search"><button type="button" class="hapus" data-sr-x${s.q ? '' : ' hidden'} aria-label="Hapus pencarian">${ik('tutup')}</button></label>` : ''}
        ${c.tgl ? `<button type="button" class="hf-sr-tombol${adaTgl ? ' aktif' : ''}" data-sr-tgl aria-expanded="${s.tglBuka}">${ik('kalender')}<span>${esc(srLabelTgl(s))}</span></button>` : ''}
        ${(c.urut || []).length > 1 ? `<label class="hf-sr-urut" title="Urutkan">${ik('urut')}<select data-sr-urut aria-label="Urutkan">${c.urut.map(([v, n]) => `<option value="${v}"${v === s.urut ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}
        ${c.aksi || ''}
      </div>
      ${c.tgl ? `<div class="hf-sr-tgl" data-sr-panel${s.tglBuka ? '' : ' hidden'}>${srPanelTgl(k)}</div>` : ''}
      <div class="hf-sr-chips" data-sr-chips>${srChips(k)}</div>
    </div>`;
  }
  function srNomor(h, t) {
    if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
    let a = Math.max(2, h - 1), b = Math.min(t - 1, h + 1);
    if (h <= 3) { a = 2; b = 4; } if (h >= t - 2) { a = t - 3; b = t - 1; }
    const r = [1]; if (a > 2) r.push('…'); for (let i = a; i <= b; i++) r.push(i); if (b < t - 1) r.push('…'); r.push(t); return r;
  }
  function srPager(k, n) {
    const c = SR[k], s = srKeadaan(k), opsi = c.perOpsi || [10, 20, 50];
    if (!n) return '';
    if (n <= opsi[0]) return `<div class="hf-sr-kaki"><span class="info"><b>${n}</b> data</span></div>`;
    const t = Math.max(1, Math.ceil(n / s.per)), a = (s.hal - 1) * s.per + 1, b = Math.min(n, s.hal * s.per);
    return `<nav class="hf-sr-kaki" aria-label="Halaman"><span class="info"><b>${a}–${b}</b> dari <b>${n}</b></span>
      ${t > 1 ? `<div class="hf-sr-hal"><button type="button" data-sr-hal="${s.hal - 1}"${s.hal <= 1 ? ' disabled' : ''} aria-label="Halaman sebelumnya">${ik('kiri')}</button>${srNomor(s.hal, t).map((x) => x === '…' ? '<span class="elip">…</span>' : `<button type="button" data-sr-hal="${x}" class="${x === s.hal ? 'on' : ''}"${x === s.hal ? ' aria-current="page"' : ''} aria-label="Halaman ${x}">${x}</button>`).join('')}<button type="button" data-sr-hal="${s.hal + 1}"${s.hal >= t ? ' disabled' : ''} aria-label="Halaman berikutnya">${ik('kanan')}</button></div>` : ''}
      <label class="hf-sr-per"><select data-sr-per aria-label="Jumlah per halaman">${opsi.map((v) => `<option value="${v}"${v === s.per ? ' selected' : ''}>${v} / halaman</option>`).join('')}</select></label></nav>`;
  }
  function srBadanHtml(k) {
    const c = SR[k], s = srKeadaan(k), d = srHasil(k), n = d.length;
    const t = Math.max(1, Math.ceil(n / s.per)); if (s.hal > t) s.hal = t; if (s.hal < 1) s.hal = 1;
    const a = (s.hal - 1) * s.per;
    const kosong = !n && (c.data() || []).length && srAdaSaring(k)
      ? `<div class="hf-kosong">${ik('cari')}Tidak ada yang cocok dengan pencarian atau filter. <button type="button" class="hf-sr-reset" data-sr-reset style="display:inline-flex">Hapus filter</button></div>`
      : (c.kosong || '<div class="hf-kosong">Belum ada data.</div>');
    return c.baris(d.slice(a, a + s.per), kosong, d) + srPager(k, n);
  }
  /** Daftarkan daftar k lalu kembalikan HTML alat + isi. */
  function srHtml(k, cfg) {
    SR[k] = cfg;
    return srAlat(k) + `<div class="hf-sr-badan" data-sr-badan="${k}">${srBadanHtml(k)}</div>`;
  }
  /** Gambar ulang isi daftar k saja (alat & kotak cari tetap, fokus tidak hilang). */
  function srSegar(k, gulir) {
    if (!H || !SR[k]) return;
    const b = document.querySelector(`[data-sr-badan="${k}"]`); if (!b) return;
    const w = document.querySelector(`[data-sr="${k}"]`), s = srKeadaan(k);
    b.innerHTML = srBadanHtml(k);
    b.classList.remove('ganti'); void b.offsetWidth; b.classList.add('ganti');
    if (w) {
      const ch = w.querySelector('[data-sr-chips]'); if (ch) ch.innerHTML = srChips(k);
      const x = w.querySelector('[data-sr-x]'); if (x) x.hidden = !s.q;
      const q = w.querySelector('[data-sr-q]'); if (q && q.value !== s.q) q.value = s.q;
      const tb = w.querySelector('[data-sr-tgl]'); if (tb) { tb.classList.toggle('aktif', !!(s.dari || s.sampai)); tb.querySelector('span').textContent = srLabelTgl(s); tb.setAttribute('aria-expanded', s.tglBuka); }
      const pn = w.querySelector('[data-sr-panel]'); if (pn) { pn.hidden = !s.tglBuka; if (!pn.contains(document.activeElement)) pn.innerHTML = srPanelTgl(k); }
    }
    if (SR[k].setelah) try { SR[k].setelah(b); } catch (e) {}
    if (gulir && w) { const r = w.getBoundingClientRect(); if (r.top < 0) w.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  function srKunci(t) {
    const w = t.closest('[data-sr]'), b = t.closest('[data-sr-badan]');
    const k = w ? w.dataset.sr : b ? b.dataset.srBadan : null;
    return k && SR[k] && H ? k : null;
  }
  function pasangSr() {
    if (pasangSr.ok) return; pasangSr.ok = true;
    document.addEventListener('input', (e) => {
      const t = e.target; if (!t || !t.matches || !t.matches('[data-sr-q]')) return;
      const k = srKunci(t); if (!k) return;
      const s = srKeadaan(k); s.q = t.value; s.hal = 1;
      const x = t.parentNode.querySelector('[data-sr-x]'); if (x) x.hidden = !t.value;
      clearTimeout(pasangSr.t); pasangSr.t = setTimeout(() => srSegar(k), 120);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.matches && e.target.matches('[data-sr-q]') && e.target.value) { e.preventDefault(); const k = srKunci(e.target); if (!k) return; srKeadaan(k).q = ''; srKeadaan(k).hal = 1; srSegar(k); } });
    document.addEventListener('change', (e) => {
      const t = e.target; if (!t || !t.closest) return;
      if (!t.matches('[data-sr-urut],[data-sr-per],[data-sr-dari],[data-sr-sampai]')) return;
      const k = srKunci(t); if (!k) return;
      const s = srKeadaan(k);
      if (t.matches('[data-sr-urut]')) { s.urut = t.value; s.hal = 1; return srSegar(k); }
      if (t.matches('[data-sr-per]')) { s.per = +t.value || 10; s.hal = 1; return srSegar(k, true); }
      if (t.matches('[data-sr-dari]')) s.dari = t.value; else s.sampai = t.value;
      if (s.dari && s.sampai && s.dari > s.sampai) { const x = s.dari; s.dari = s.sampai; s.sampai = x; }
      s.hal = 1; srSegar(k);
    });
    document.addEventListener('click', (e) => {
      const g = e.target && e.target.closest && e.target.closest('[data-hf-tim],[data-hf-undangan]');
      if (g && H && H.el.contains(g)) { if (g.matches('[data-hf-tim]')) bukaTim(); else bukaUndangan(); return; }
    });
    document.addEventListener('click', (e) => {
      const t = e.target && e.target.closest && e.target.closest('[data-sr-c],[data-sr-hal],[data-sr-tgl],[data-sr-cepat],[data-sr-reset],[data-sr-x]'); if (!t) return;
      const k = srKunci(t); if (!k) return;
      const s = srKeadaan(k), c = SR[k];
      if (t.matches('[data-sr-hal]')) { if (t.disabled) return; s.hal = +t.dataset.srHal; return srSegar(k, true); }
      if (t.matches('[data-sr-c]')) { s.chip[t.dataset.srC] = t.dataset.v; s.hal = 1; return srSegar(k); }
      if (t.matches('[data-sr-tgl]')) { s.tglBuka = !s.tglBuka; return srSegar(k); }
      if (t.matches('[data-sr-cepat]')) { const v = srCepat().find((x) => x[0] === t.dataset.srCepat); s.dari = v ? v[2] : ''; s.sampai = v ? v[3] : ''; s.hal = 1; return srSegar(k); }
      if (t.matches('[data-sr-x]')) { s.q = ''; s.hal = 1; srSegar(k); const q = document.querySelector(`[data-sr="${k}"] [data-sr-q]`); if (q) q.focus(); return; }
      if (t.matches('[data-sr-reset]')) { s.q = ''; s.dari = ''; s.sampai = ''; s.hal = 1; (c.chip || []).forEach((g) => { s.chip[g.k] = g.awal || 'semua'; }); return srSegar(k); }
    });
    // pembaruan realtime yang tertunda karena admin sedang mengetik → jalankan setelah kotak ditinggalkan
    document.addEventListener('focusout', () => {
      setTimeout(() => { if (H && H.tundaGambar && bolehGambarUlang()) { const f = H.tundaGambar; H.tundaGambar = null; f(); } }, 250);
    });
  }

  /* =====================================================================
   * PENDAFTARAN (opt-in)
   * ===================================================================== */
  function gambarDaftar() {
    const isi = isiEl();
    const lama = H.peserta && !H.peserta.aktif ? H.peserta : null;
    let gender = lama ? lama.gender : '', target = lama ? lama.target_harian : '5 ayat';
    isi.innerHTML = `<div class="hf-kartu">
        <h3>${ik('info')}Tentang program</h3>
        <ul class="hf-aturan">
          <li>${ik('mik')}<span>Setiap hari, <b>rekam bacaan hafalan</b> langsung di halaman ini lalu kirim laporan setoran. Setoran dibatasi <b>1 kali sehari</b> (kecuali diminta ulang admin).</span></li>
          <li>${ik('jam')}<span>Batas setor pukul <b>${labelBatas()} WIB</b>. Bila admin meminta ulang, Anda masih bisa memperbaiki dan mengirim ulang sebelum ${labelBatas()}.</span></li>
          <li>${ik('buku')}<span>Hari tanpa setoran tepat waktu yang disetujui dihitung bolos dan dicatat sebagai <b>satu utang murajaah</b>. Tidak ada denda uang.</span></li>
          <li>${ik('ulang')}<span>Utang <b>wajib ditebus</b> dengan membaca ulang hafalan yang sudah disetujui tanpa melihat mushaf, direkam atau diunggah (maks. 3 menit). Belum punya hafalan yang disetujui? Tebus dengan satu setoran tambahan.</span></li>
          <li>${ik('jam')}<span>Bila utang mencapai <b>${dahuluUtang()}</b>, tebus satu utang dulu setiap hari sebelum menyetor hafalan baru. Utang paling banyak <b>${maksUtang()}</b>, tidak bertambah lagi setelah itu.</span></li>
          <li>${ik('hati')}<span>Berhalangan? Ajukan <b>uzur</b> (sakit, safar, dll.) sebelum ${labelBatas()} agar hari itu bebas utang.</span></li>
          <li>${ik('perisai')}<span>Rekaman bersifat privat (hanya Anda dan admin) dan <b>dihapus otomatis setelah ${H.cfg.simpan_rekaman_hari || 7} hari</b>. Program dipisah untuk peserta pria dan wanita.</span></li>
        </ul>
      </div>
      <div class="hf-kartu">
        <h3>${ik('pengguna')}${lama ? 'Bergabung kembali' : 'Daftar program'}</h3>
        <span class="hf-label">Jenis kelamin</span>
        <div class="hf-pilihan" data-g>${[['pria', 'Pria'], ['wanita', 'Wanita']].map(([v, n]) => `<button type="button" data-v="${v}" class="${gender === v ? 'on' : ''}"${lama && gender !== v ? ' disabled' : ''}>${n}</button>`).join('')}</div>
        <div class="hf-ket">Menentukan grup laporan & pemeriksa. Hanya admin yang dapat mengubahnya nanti.</div>
        <label class="hf-label" for="hf-target">Target harian</label>
        <select id="hf-target" class="hf-sel">${TARGET.map((t) => `<option${t === target ? ' selected' : ''}>${t}</option>`).join('')}<option value="__lain"${TARGET.includes(target) ? '' : ' selected'}>Lainnya…</option></select>
        <input id="hf-target-lain" class="hf-input" style="${TARGET.includes(target) ? 'display:none;' : ''}margin-top:8px" maxlength="60" placeholder="Contoh: 2 halaman per pekan" value="${TARGET.includes(target) ? '' : esc(target)}">
        <label class="hf-cek"><input type="checkbox" id="hf-setuju"><span>Saya memahami aturan setoran, batas ${labelBatas()} WIB, dan siap menebus hari bolos dengan murajaah.</span></label>
        <div class="hf-aksi"><button class="hf-btn utama besar" id="hf-daftar" disabled>${ik('centang')}${lama ? 'Bergabung kembali' : 'Ikut program hafalan'}</button></div>
      </div>`;
    const cek = () => { isi.querySelector('#hf-daftar').disabled = !(gender && isi.querySelector('#hf-setuju').checked); };
    isi.querySelector('[data-g]').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      gender = b.dataset.v; isi.querySelectorAll('[data-g] button').forEach((x) => x.classList.toggle('on', x === b)); cek();
    });
    const sel = isi.querySelector('#hf-target'), lain = isi.querySelector('#hf-target-lain');
    sel.addEventListener('change', () => { lain.style.display = sel.value === '__lain' ? '' : 'none'; if (sel.value === '__lain') lain.focus(); });
    isi.querySelector('#hf-setuju').addEventListener('change', cek);
    isi.querySelector('#hf-daftar').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      target = sel.value === '__lain' ? lain.value.trim() : sel.value;
      if (!target) return peringatan('Target belum diisi', 'Mohon tulis target harian Anda.');
      btn.disabled = true; btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Mendaftar…';
      try {
        H.peserta = lama
          ? await q(sb().from('hafalan_peserta').update({ aktif: true, nama: O.namaSaya || lama.nama || '', target_harian: target }).eq('user_id', O.userId).select().single())
          : await q(sb().from('hafalan_peserta').insert({ user_id: O.userId, nama: O.namaSaya || '', gender, target_harian: target }).select().single());
        if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Desainer'} mendaftar program hafalan Al-Qur'an`); } catch (er) {}
        H.tab = 'hari'; toast('Selamat bergabung. Semoga Allah mudahkan hafalan Anda.');
        await muatSaya(); gambarKerangka();
      } catch (er) { btn.disabled = false; btn.innerHTML = ik('centang') + (lama ? 'Bergabung kembali' : 'Ikut program hafalan'); peringatan('Gagal mendaftar', pesanGalat(er), 'error'); }
    });
  }

  /* =====================================================================
   * HARI INI (peserta)
   * ===================================================================== */
  function statusHariIni() {
    const hari = wib().tgl;
    const uz = H.uzur.find((u) => u.tanggal === hari);
    const st = H.setoran.filter((s) => s.tanggal === hari && !s.untuk_utang);   // setoran tambahan (menebus utang) tidak menggantikan setoran harian
    const tepatOk = st.find((s) => s.tepat_waktu && s.status === 'disetujui');
    const tunggu = st.find((s) => s.status === 'menunggu');
    const akhir = st[0];
    // setoran dibatasi 1 kali sehari; yang diminta ulang admin tidak dihitung (boleh diperbaiki & dikirim ulang)
    const sudahSetor = st.some((x) => x.status !== 'ulangi');
    return { hari, uz, st, tepatOk, tunggu, akhir, sudahSetor, libur: hariLibur(hari) };
  }
  function sisaWaktu() {
    const w = wib(); const sisa = batasMenit() * 60 - (w.jam * 3600 + w.menit * 60 + w.detik);
    if (sisa <= 0) return null;
    const j = Math.floor(sisa / 3600), m = Math.floor((sisa % 3600) / 60);
    return j ? `${j} jam ${m} menit` : m ? `${m} menit` : `${sisa} detik`;
  }
  function gabungSetelahBatas() {
    const b = H && H.peserta && H.peserta.bergabung;
    if (!b) return false;
    const g = wib(new Date(b));
    return g.tgl === wib().tgl && g.jam * 60 + g.menit >= batasMenit();
  }
  /** Akibat hari ini pada utang: bertambah satu, atau diringankan karena sudah mencapai batas maksimal. */
  function utangHariIni() {
    const i = H.infaq.find((x) => String(x.tanggal).slice(0, 10) === wib().tgl);
    return !i || i.ditebus ? '' : i.diringankan ? `, tetapi utang tidak bertambah karena sudah mencapai batas ${maksUtang()}` : ' dan tercatat sebagai satu utang murajaah';
  }
  function kotakStatus() {
    const s = statusHariIni();
    const baru = gabungSetelahBatas();
    const sisa = sisaWaktu();
    const hitung = sisa ? `<span class="hf-hitung">${ik('jam')}Sisa ${sisa} sampai ${labelBatas()} WIB</span>` : '';
    let k, ikon, judul, teks;
    if (s.tepatOk) { k = 'ok'; ikon = 'centang'; judul = 'Setoran hari ini disetujui'; teks = `${esc(s.tepatOk.label)} · diperiksa ${esc(s.tepatOk.diperiksa_nama || 'admin')}. Barakallahu fiik.${adaTitik(s.tepatOk.id) ? `<br><button class="hf-btn kecil hf-btn-kom" data-hf="titik" data-id="${s.tepatOk.id}" style="margin-top:8px">${ik('pesan')}Lihat koreksi admin<i class="titik" aria-hidden="true"></i></button>` : ''}${adaKomentar(s.tepatOk.id) ? `<br><button class="hf-btn kecil hf-btn-kom" data-hf="komentar" data-id="${s.tepatOk.id}" style="margin-top:8px">${ik('pesan')}Buka komentar admin<i class="titik" aria-hidden="true"></i></button>` : ''}`; }
    else if (s.uz) { k = 'netral'; ikon = 'hati'; judul = 'Uzur hari ini'; teks = `${esc(JENIS_UZUR[s.uz.jenis] || s.uz.jenis)}${s.uz.keterangan ? ' · ' + esc(s.uz.keterangan) : ''}. Hari ini bebas utang.`; }
    else if (s.tunggu) { k = 'tunggu'; ikon = 'jam'; judul = 'Menunggu pemeriksaan admin'; teks = `${esc(s.tunggu.label)} · dikirim ${labelJam(s.tunggu.dikirim_pada)} WIB${s.tunggu.tepat_waktu ? '' : ' (setelah batas)'}.`; }
    else if (dalamAntrean() && H.antre.boleh) { k = 'ok'; ikon = 'mik'; judul = `Giliran Anda tiba · nomor antrean ${H.antre.posisi}`; teks = 'Silakan rekam dan kirim setoran sekarang sebelum slot diambil peserta berikutnya.'; }
    else if (dalamAntrean()) { k = 'tunggu'; ikon = 'jam'; judul = `Nomor antrean Anda: ${H.antre.posisi}`; teks = `${H.antre.didepan ? H.antre.didepan + ' peserta di depan Anda' : 'Anda berikutnya'} · ${H.antre.menunggu} setoran menunggu pemeriksaan admin. Bila sampai ${labelBatas()} WIB belum mendapat giliran, hari ini tidak dicatat sebagai utang.`; }
    else if (s.akhir && s.akhir.status === 'ulangi') { k = 'ulang'; ikon = 'ulang'; judul = 'Admin meminta setoran diulang'; teks = `<b>Catatan admin:</b> ${esc(s.akhir.alasan || '-')}<br>${sisa ? `Perbaiki lalu kirim ulang sebelum ${labelBatas()} WIB agar tetap bebas utang.` : 'Batas jam hari ini sudah lewat; tetap kirim ulang agar hafalan tercatat.'}`; }
    else if (baru && !sisa && !s.libur) return '';   // baru bergabung setelah batas: tanpa peringatan
    else if (s.akhir && s.akhir.status === 'disetujui') { k = 'ok'; ikon = 'centang'; judul = 'Setoran disetujui (setelah batas jam)'; teks = `${esc(s.akhir.label)} tercatat. Karena dikirim setelah ${labelBatas()}, hari ini tetap dihitung bolos${utangHariIni()}.`; }
    else if (H.antre && !H.antre.boleh && !s.libur) { k = 'tunggu'; ikon = 'jam'; judul = 'Antrean setoran sedang penuh'; teks = `Ada ${H.antre.menunggu} setoran menunggu pemeriksaan admin${H.antre.antrean ? ` dan ${H.antre.antrean} peserta mengantre` : ''}. Tekan <b>Ambil nomor antrean</b>; hari ini tidak dicatat sebagai utang bila sampai ${labelBatas()} WIB belum mendapat giliran.`; }
    else if (s.libur) { k = 'netral'; ikon = 'kalender'; judul = 'Hari libur setoran'; teks = 'Tidak ada kewajiban setor hari ini. Anda tetap boleh menyetor.'; }
    else if (sisa) { k = 'belum'; ikon = 'mik'; judul = 'Belum setor hari ini'; teks = `Target harian Anda: <b>${esc(H.peserta.target_harian)}</b>. Rekam bacaan lalu kirim sebelum ${labelBatas()} WIB.`; }
    else if (!(H.infaq || []).some((i) => String(i.tanggal).slice(0, 10) === wib().tgl)) return '';
    else { k = 'ulang'; ikon = 'awas'; judul = 'Batas setor hari ini sudah lewat'; teks = `Hari ini dihitung bolos${utangHariIni()}. Anda tetap bisa menyetor agar hafalan tercatat.`; }
    const mundur = `<div class="hf-mundur" data-hf-mundur><small>Sisa waktu setoran · batas ${labelBatas()} WIB</small><div class="angka">${[['j', 'jam'], ['m', 'menit'], ['d', 'detik']].map(([x, n], i) => `${i ? '<i>:</i>' : ''}<div><span data-u="${x}">--</span><em>${n}</em></div>`).join('')}</div></div>`;
    return `<div class="hf-status ${k}"><div class="bulat">${ik(ikon)}</div><div style="flex:1;min-width:0"><b>${judul}</b><p>${teks}</p>${!s.tepatOk && !s.uz && !s.tunggu && !(H.antre && !H.antre.boleh) ? (k === 'belum' ? mundur : hitung) : ''}</div></div>`;
  }
  function gambarHariIni() {
    const isi = isiEl();
    const s = statusHariIni();
    const nUtang = daftarUtang().length, tahan = harusTebusDulu(), tambahan = bolehTambahan();
    const bulanIni = wib().tgl.slice(0, 7);
    const okBulan = new Set(H.setoran.filter((x) => x.status === 'disetujui' && x.tepat_waktu && !x.untuk_utang && x.tanggal.startsWith(bulanIni)).map((x) => x.tanggal)).size;
    const uzurDepan = H.uzur.filter((u) => u.tanggal >= s.hari).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    const bisaSetor = !s.tunggu && !s.sudahSetor;
    isi.innerHTML = `<div class="hf-kartu">
        <h3>${ik('kalender')}${esc(labelTgl(s.hari))}</h3>
        <div data-hf-status>${kotakStatus()}</div>
        ${tahan && !s.sudahSetor && !s.uz ? `<div class="hf-pesan awas" data-utang-dulu style="margin:10px 0 0">${ik('buku')}<span>Anda memiliki <b>${nUtang} utang murajaah</b>. Tebus satu utang dulu hari ini, lalu setorkan hafalan baru.</span></div>` : ''}
        <div class="hf-aksi">
          ${tahan && !s.sudahSetor ? `<button class="hf-btn coklat besar" data-hf="tebus">${ik('mik')}Tebus satu utang</button>` : ''}
          ${tambahan ? `<button class="hf-btn coklat besar" data-hf="setor-tambahan">${ik('mik')}Setoran tambahan</button>` : ''}
          ${s.sudahSetor || tahan ? '' : `<button class="hf-btn utama besar${bisaSetor && /hf-status belum/.test(kotakStatus()) ? ' hf-denyut' : ''}" data-hf="setor"${bisaSetor ? '' : ' disabled'}>${ik('mik')}${H.antre && !H.antre.boleh ? (dalamAntrean() ? 'Lihat antrean' : 'Ambil nomor antrean') : s.akhir && s.akhir.status === 'ulangi' ? 'Kirim ulang setoran' : 'Setor hafalan'}</button>`}
          ${s.akhir ? `<button class="hf-btn wa besar" data-hf="wa" data-id="${s.akhir.id}">${ik('wa')}Kirim ke WhatsApp</button>` : ''}
          ${!s.tepatOk && !s.uz ? `<button class="hf-btn besar" data-hf="uzur">${ik('hati')}Ajukan uzur</button>` : ''}
        </div>
        ${tambahan ? `<div class="hf-ket"><b>Setoran tambahan</b> menebus satu utang murajaah setelah disetujui admin.</div>` : s.sudahSetor ? `<div class="hf-ket">Setoran dibatasi 1 kali sehari · setoran berikutnya bisa dikirim besok${s.tunggu ? '. Bila admin meminta ulang, Anda bisa memperbaiki & mengirim ulang hari ini' : ''}.</div>` : ''}
      </div>
      <div data-hf-lanjut>${htmlLanjut()}</div>
      ${kartuNotif()}
      <div class="hf-grid" style="margin-bottom:12px">
        <div class="hf-stat"><small>${ik('buku')}Hafalan terakhir disetujui</small><b>${H.peserta.posisi_akhir ? esc(labelAyat(H.peserta.posisi_akhir)) : '-'}</b><span>Target: ${esc(H.peserta.target_harian)}</span></div>
        <div class="hf-stat"><small>${ik('centang')}Setor tepat waktu bulan ini</small><b>${okBulan} hari</b><span>Disetujui & sebelum ${labelBatas()}</span></div>
        <div class="hf-stat"><small>${ik('buku')}Utang murajaah</small><b style="color:${warnaUtang(nUtang)}">${nUtang} utang</b><span>${nUtang ? 'Tebus dengan murajaah' : 'Alhamdulillah, tidak ada utang'}</span></div>
      </div>
      ${kartuTebus()}
      ${H.setoran.length ? `<div class="hf-kartu"><h3>${ik('riwayat')}Setoran terbaru</h3><div class="hf-daftar">${H.setoran.slice(0, 3).map((x) => `<div class="hf-baris"><div class="isi"><b>${esc(x.label)} <span style="font-weight:600;color:#64748b">· ${x.jumlah_ayat} ayat</span></b><small>${esc(labelTgl(x.tanggal, true))} · ${labelJam(x.dikirim_pada)} WIB</small></div>${chipStatus(x)}${tombolKomentar(x.id)}<button class="hf-btn kecil" data-hf="detail" data-id="${x.id}">${ik('mata')}Detail</button></div>`).join('')}</div><div class="hf-aksi"><button class="hf-btn kecil" data-hf="ke-riwayat">Lihat semua riwayat${ik('kanan')}</button></div></div>` : ''}
      ${uzurDepan.length ? `<div class="hf-kartu"><h3>${ik('hati')}Uzur yang diajukan</h3><div class="hf-daftar">${uzurDepan.map((u) => `<div class="hf-baris"><div class="isi"><b>${esc(labelTgl(u.tanggal))}</b><small>${esc(JENIS_UZUR[u.jenis] || u.jenis)}${u.keterangan ? ' · ' + esc(u.keterangan) : ''}</small></div>${u.tanggal > s.hari ? `<button class="hf-btn kecil merah" data-hf="hapus-uzur" data-id="${u.id}">${ik('sampah')}Batalkan</button>` : ''}</div>`).join('')}</div></div>` : ''}
      <div class="hf-kartu"><h3>${ik('info')}Cara setor</h3><ul class="hf-aturan">
        <li>${ik('buku')}<span>Pilih ayat yang disetor: dari menu <b>Setor hafalan</b>, atau tandai ayat awal & akhir di ${O.mushafSaja ? 'menu' : 'tab'} <b>Mushaf</b> lalu pilih <b>Setor hafalan ini</b>.</span></li>
        <li>${ik('mik')}<span>Rekam bacaan hafalan Anda (tanpa melihat mushaf). Dengarkan ulang sebelum mengirim.</span></li>
        <li>${ik('kirim')}<span>Kirim laporan. Laporan otomatis masuk grup Telegram, lalu tekan <b>Kirim ke WhatsApp</b> bila diperlukan.</span></li>
      </ul></div>`;
    isi.onclick = klikHariIni;
    if (H.penandaBaris === undefined) muatLanjut();
    if (H.rekaman) cekBatasSekali(); else muatRekaman().then(() => { if (H && H.tab === 'hari') cekBatasSekali(); });
    clearInterval(H.detak); clearInterval(H.detak1);
    const kotakS = isi.querySelector('[data-hf-status]'); if (kotakS) kotakS._h = kotakStatus();
    H.detak = setInterval(() => { const b = isi.querySelector('[data-hf-status]'); if (!b) return clearInterval(H.detak); const h = kotakStatus(); if (b._h !== h) { b.innerHTML = h; b._h = h; detikMundur(isi, true); } }, 30000);
    detikMundur(isi, true);
    H.detak1 = setInterval(() => { if (!isi.isConnected || H.tab !== 'hari' || !isi.querySelector('[data-hf-status]')) return clearInterval(H.detak1); detikMundur(isi); }, 1000);
  }
  /** jam mundur (jam:menit:detik) + pengingat tiap jam selama belum setor hari ini */
  function detikMundur(isi, awal) {
    const m = isi.querySelector('[data-hf-mundur]');
    if (!m) { const n = isi.querySelector('.hf-ingat'); if (n) n.remove(); return; }
    const w = wib(), sisa = batasMenit() * 60 - (w.jam * 3600 + w.menit * 60 + w.detik);
    if (sisa <= 0) { const b = isi.querySelector('[data-hf-status]'); if (b) { b.innerHTML = kotakStatus(); b._h = b.innerHTML; } return; }
    const nilai = { j: Math.floor(sisa / 3600), m: Math.floor((sisa % 3600) / 60), d: sisa % 60 };
    m.classList.toggle('genting', sisa < 1800);
    for (const k of ['j', 'm', 'd']) {
      const el = m.querySelector(`[data-u="${k}"]`), t = String(nilai[k]).padStart(2, '0');
      if (el && el.textContent !== t) { el.textContent = t; if (!awal) { el.classList.remove('ganti'); void el.offsetWidth; el.classList.add('ganti'); } }
    }
    // pengingat: muncul saat dibuka dan setiap pergantian jam, satu kali per jam
    const kunciIngat = `hf-ingat-${(H.peserta && (H.peserta.user_id || H.peserta.id)) || ''}`, jamIni = `${w.tgl}|${w.jam}`;
    let lalu = ''; try { lalu = localStorage.getItem(kunciIngat) || ''; } catch (e) {}
    if (lalu === jamIni) return;
    try { localStorage.setItem(kunciIngat, jamIni); } catch (e) {}
    const kartu = isi.querySelector('[data-hf-status]'); if (!kartu) return;
    const lama = isi.querySelector('.hf-ingat'); if (lama) lama.remove();
    const teks = `Anda belum menyetor hafalan hari ini. Sisa waktu ${sisaWaktu()} sebelum ${labelBatas()} WIB.`;
    const n = document.createElement('div'); n.className = 'hf-ingat'; n.setAttribute('role', 'status');
    n.innerHTML = `<span class="ik">${ik('lonceng')}</span><div class="isi"><b>Pengingat setoran · pukul ${String(w.jam).padStart(2, '0')}.00</b><p>${esc(teks)}</p></div><button type="button" aria-label="Tutup pengingat">${ik('tutup')}</button>`;
    n.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); n.classList.add('keluar'); setTimeout(() => n.remove(), 260); });
    kartu.parentNode.insertBefore(n, kartu);
    notifSistem('Pengingat setoran hafalan', teks, null, 'kekal-ingat-setor'); if (document.visibilityState !== 'visible') bunyi('disetujui');
  }
  async function klikHariIni(e) {
    const b = e.target.closest('[data-hf]'); if (!b || H.tab !== 'hari') return;
    const a = b.dataset.hf;
    if (a === 'lj-baca' || a === 'lj-tulis') return keMushafAyat(b.dataset.k, a === 'lj-tulis');
    if (a === 'notif-izin') {
      b.disabled = true;
      let r = 'default'; try { r = await Notification.requestPermission(); } catch (er) {}
      const k = b.closest('.hf-notif-kartu');
      if (r === 'granted') { if (k) { k.classList.add('keluar'); setTimeout(() => k.remove(), 260); } toast('Notifikasi aktif. Anda akan dikabari meski membuka tab lain.'); try { bunyi('disetujui'); } catch (er) {} }
      else if (k) k.outerHTML = kartuNotif();
      return;
    }
    if (a === 'notif-nanti') { try { localStorage.setItem('hf-notif-tutup', Notification.permission); } catch (er) {} const k = b.closest('.hf-notif-kartu'); if (k) { k.classList.add('keluar'); setTimeout(() => k.remove(), 260); } return; }
    if (a === 'setor') { const ak = statusHariIni().akhir; return bukaSetor(ak && ak.status === 'ulangi' ? rentangDari(ak) : undefined); }
    if (a === 'setor-tambahan') return bukaSetor(undefined);
    if (a === 'uzur') return bukaUzur();
    if (a === 'tebus') return mulaiTebus();
    if (a === 'tebus-unggah') return mulaiTebusUnggah();
    if (a === 'detail') return lihatSetoran(b.dataset.id);
    if (a === 'komentar') return bukaKomentar(b.dataset.id, b);
    if (a === 'titik') return bukaTitik(b.dataset.id, b);
    if (a === 'ke-riwayat') return pindahTab('riwayat');
    if (a === 'wa') { const s = H.setoran.find((x) => String(x.id) === b.dataset.id); if (s) bukaWa(s); return; }
    if (a === 'hapus-uzur') {
      if (!await konfirmasi({ bahaya: true, judul: 'Batalkan uzur ini?', pesan: 'Hari tersebut kembali menjadi hari wajib setor.', ya: 'Ya, batalkan' })) return;
      try { await q(sb().from('hafalan_uzur').delete().eq('id', b.dataset.id)); await muatSaya(); gambarIsi(); toast('Uzur dibatalkan'); }
      catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
    }
  }

  const infoTebus = (t) => t.sumber === 'setoran' ? ' · setoran tambahan' : ` · ${t.sumber === 'unggah' ? 'unggahan' : 'rekam langsung'}${t.skor != null ? ' · cocok ' + Math.round(t.skor * 100) + '%' : ' · tanpa pemeriksa'}`;
  /* ---------- tebusan utang: uji murajaah ---------- */
  function kartuTebus() {
    if (!H || !H.tebusAktif || !aktif()) return '';
    const belum = daftarUtang();
    if (!belum.length) return '';
    const b = H.tebus;
    const kepala = `<div class="kepala-t"><div class="lencana-t">${ik('buku')}</div><div><h3>Tebus utang murajaah</h3><div class="sub">${belum.length} utang dari hari bolos. Satu murajaah yang lulus menebus satu utang.</div></div></div>`;
    if (!b || !b.setoran_id) return `<div class="hf-kartu hf-tebus">${kepala}<div class="hf-ket">Anda belum punya hafalan yang disetujui. Setelah menyetor hari ini, kirim satu <b>setoran tambahan</b> untuk menebus satu utang, atau tebus dengan murajaah setelah setoran pertama disetujui admin.</div></div>`;
    return `<div class="hf-kartu hf-tebus">${kepala}
      <div class="target"><div><b>${esc(b.label)}</b><small>${b.jumlah_ayat} ayat · disetor ${esc(labelTgl(b.tanggal, true))}</small></div><span class="urut">Hafalan ${b.urutan} dari ${b.total}${b.putaran > 1 ? ' · putaran ' + b.putaran : ''}</span></div>
      <div class="hf-ket">Bila lulus, utang <b>${esc(labelTgl(b.infaq_tanggal, true))}</b> tercatat ditebus. Bacaan maksimal 3 menit dan diperiksa kata demi kata oleh pemeriksa bacaan.</div>
      <div class="hf-aksi"><button class="hf-btn coklat besar" data-hf="tebus">${ik('mik')}Rekam langsung</button><button class="hf-btn besar" data-hf="tebus-unggah">${ik('unggah')}Unggah rekaman</button></div></div>`;
  }
  /** Pindah ke mushaf (blog: tombol "Mushaf" di bilah atas; Kekal Studio: tab Mushaf) lalu tunggu penguji siap. */
  async function keMushafTebus() {
    if (!mushafSaja() && H.tab !== 'mushaf') {
      if (O.mushafSaja) { const t = document.querySelector('.km-pil [data-m="mushaf"]'); if (t) t.click(); else window.KekalHafalan.modus('mushaf'); }
      else pindahTab('mushaf');
    }
    for (let i = 0; i < 120; i++) {
      if (!H) return false;
      if (window.KekalQuran && window.KekalQuran.ujiTebus && H.el.querySelector('.hf-mushaf-tetap .qk-at')) return true;
      await new Promise((r) => setTimeout(r, 150));
    }
    return false;
  }
  /** Pemeriksaan bersama sebelum menebus (rekam langsung maupun unggah). Hasil: data hafalan berikutnya atau null. */
  async function siapTebus() {
    if (!H || !aktif()) return null;
    if (H.tebusJalan || (window.KekalQuran && window.KekalQuran.ujiTebusBerjalan && window.KekalQuran.ujiTebusBerjalan())) return null;
    await muatTebus();
    if (!H) return null;
    const b = H.tebus;
    const tunggu = (H.tebusan || []).find((t) => t.status === 'menunggu');
    if (tunggu) { peringatan('Menunggu keputusan admin', `Tebusan ${tunggu.label} yang Anda ajukan sedang diperiksa admin. Uji tebusan berikutnya bisa dimulai setelah admin memutuskan.`, 'info'); return null; }
    if (!H.tebusAktif) { peringatan('Fitur belum aktif', 'Tebusan murajaah belum diaktifkan admin di database (sql-hafalan-tebusan.sql).', 'info'); return null; }
    if (!b || !b.setoran_id) { peringatan('Belum bisa menebus', 'Belum ada hafalan disetujui yang bisa diuji.', 'info'); return null; }
    if (!b.sisa_infaq) { segarkanLayar(); peringatan('Tidak ada utang', 'Alhamdulillah, tidak ada utang murajaah yang perlu ditebus.', 'info'); return null; }
    if (typeof WebAssembly !== 'object') { peringatan('Browser belum mendukung', 'Pemeriksa bacaan membutuhkan browser terbaru (Chrome, Edge, atau Safari).', 'error'); return null; }
    const r = await muatRekaman();
    if (r && !r.galat && r.total >= BATAS_REKAMAN) { await peringatanPenuh(); return null; }
    return b;
  }
  async function catatanModel() {
    try { const P = window.KekalQuran && window.KekalQuran.pemeriksa; if (P && await P.tersimpan()) return ''; } catch (e) {}
    return `<li>Pemeriksa bacaan (± 43 MB) diunduh sekali, lalu tersimpan di browser ini.</li>`;
  }
  async function mulaiTebus(langsung) {
    const b = await siapTebus(); if (!b) return;
    if (!langsung) {
      const ok = await konfirmasi({ ikon: 'buku', ikonYa: 'mik', judul: 'Uji tebusan: ' + b.label,
        pesan: `Bacakan ${b.label} (${b.jumlah_ayat} ayat) dari hafalan. Bila lulus, utang ${labelTgl(b.infaq_tanggal, true)} tercatat ditebus.`,
        rinci: `<ul class="hf-tebus-aturan"><li>Teks ayat disembunyikan dan terbuka mengikuti bacaan Anda. Boleh diawali ta'awudz dan basmalah.</li><li>Maksimal 3 menit. Berhenti lebih dari 10 detik dianggap belum lancar.</li><li>Setelah ayat terakhir, rekaman diperiksa kata demi kata. Lulus bila minimal 85% kata cocok dan tidak ada 3 kata salah berturut-turut.</li><li>Rekaman disimpan dan dapat diperiksa admin.</li>${await catatanModel()}</ul>`,
        ya: 'Mulai uji', batal: 'Nanti' });
      if (!ok || !H) return;
    }
    if (!await keMushafTebus()) return peringatan('Mushaf belum siap', 'Mushaf belum selesai dimuat. Tunggu sebentar lalu coba lagi.', 'error');
    H.tebusJalan = b;
    window.KekalQuran.ujiTebus({ awal: b.awal, akhir: b.akhir, label: b.label, periksa: true, onSelesai: (h) => hasilTebus(h, b, 'langsung') });
  }
  /** Unggah rekaman: kode acak dari server dibaca di awal rekaman, lalu hafalan. */
  async function mulaiTebusUnggah() {
    const b = await siapTebus(); if (!b) return;
    let kd;
    try {
      const { data, error } = await sb().rpc('hf_tebus_kode', { p_setoran: b.setoran_id });
      if (error) throw error;
      kd = data;
    } catch (er) {
      const m = String((er && er.message) || er);
      return peringatan('Belum bisa mengunggah', /hf_tebus_kode|does not exist|schema cache|Could not find/i.test(m) ? 'Fitur unggah rekaman belum diaktifkan admin di database (sql-hafalan-tebusan-2.sql).' : pesanGalat(er), 'error');
    }
    if (!await keMushafTebus() || !window.KekalQuran.periksaRekaman) return peringatan('Mushaf belum siap', 'Mushaf belum selesai dimuat. Tunggu sebentar lalu coba lagi.', 'error');
    H.tebusJalan = b;
    const h = await window.KekalQuran.periksaRekaman({ judul: 'Tebusan · unggah rekaman', awal: b.awal, akhir: b.akhir, label: b.label, terkunci: true,
      kode: kd && kd.kode, berlaku: kd && kd.berlaku_sampai ? labelJam(kd.berlaku_sampai) + ' WIB' : '' });
    hasilTebus(h, b, 'unggah');
  }
  function teksGagalTebus(h) {
    const i = h.info || {}, ay = i.ayat ? labelAyat(i.ayat) : '';
    switch (h.sebab) {
      case 'salah': return `Ada kata yang kurang tepat${ay ? ' di ' + ay : ''}.`;
      case 'lewat': return `Ada kata yang terlewat${ay ? ' di ' + ay : ''}.`;
      case 'loncat': return `Bacaan berpindah ke ${i.lain ? labelAyat(i.lain) : 'ayat lain'}${ay ? ', padahal seharusnya ' + ay : ''}.`;
      case 'diam': return 'Bacaan berhenti lebih dari 10 detik.';
      case 'tidakdikenali': return 'Bacaan tidak dikenali selama 20 detik. Baca lebih jelas dan dekatkan mikrofon.';
      case 'internet': return 'Koneksi internet terputus. Penilaian bacaan membutuhkan internet yang stabil.';
      case 'pengenal': return 'Pengenal bacaan tidak tersedia di browser ini. Gunakan Google Chrome terbaru.';
      case 'mik': return i.pesan || 'Mikrofon tidak dapat dipakai.';
      case 'periksa': return `Pemeriksa bacaan menemukan bagian yang belum tepat${ay ? ' mulai ' + ay : ''}${i.skor != null ? ' (kecocokan ' + Math.round(i.skor * 100) + '%)' : ''}. Kata bertanda merah dan kuning terlihat di mushaf.`;
      case 'kode': return 'Kode di awal rekaman tidak terdengar. Bacakan dua ayat kode di awal rekaman, lalu lanjutkan dengan hafalan Anda.';
      case 'waktu': return 'Bacaan melebihi batas 3 menit.';
      case 'durasi': return 'Rekaman lebih dari 3 menit.';
      default: return i.pesan || 'Uji tidak dapat diselesaikan.';
    }
  }
  function hasilTebus(h, b, sumber) {
    if (!H) return;
    H.tebusJalan = null;
    if (!h || h.sebab === 'berjalan') return;
    if (!h.lulus) {
      if (h.sebab === 'batal') { toast('Uji tebusan dibatalkan'); return; }
      const unggah = sumber === 'unggah';
      const rek = h.sebab === 'periksa' ? (h.ajukan || (unggah ? h.blob : null)) : null;
      const d = dialog('Tebusan belum berhasil', `<div class="hf-pesan salah">${ik('awas')}<span>${esc(teksGagalTebus(h))}</span></div>
        <p class="hf-ket" style="margin:10px 0 0">Utang belum tertebus. ${unggah ? `Rekam ulang <b>${esc(b.label)}</b> lalu unggah lagi.` : `Ulangi uji <b>${esc(b.label)}</b> dari ayat pertama.`}</p>
        ${rek ? `<div class="hf-pesan info" style="margin:10px 0 0">${ik('info')}<span>Yakin bacaan Anda sudah benar? Tekan <b>Tetap ajukan</b>. Admin mendengarkan rekaman lalu memutuskan; utang tercatat ditebus bila admin menerima.</span></div>` : ''}`,
        `<button class="hf-btn" data-tutup>Nanti</button>${rek ? `<button class="hf-btn" data-ajukan>${ik('kirim')}Tetap ajukan</button>` : ''}<button class="hf-btn coklat" data-ulang>${ik(unggah ? 'unggah' : 'ulang')}${unggah ? 'Unggah lagi' : 'Ulangi uji'}</button>`);
      d.kaki.querySelector('[data-ulang]').addEventListener('click', () => { d.paksaTutup(); if (unggah) mulaiTebusUnggah(); else mulaiTebus(true); });
      const aj = d.kaki.querySelector('[data-ajukan]'); if (aj) aj.addEventListener('click', () => { d.paksaTutup(); ajukanTebus(h, b, sumber, rek); });
      return;
    }
    simpanTebus(h, b, sumber);
  }
  /** Pemeriksa belum meluluskan, tetapi peserta yakin bacaannya benar: rekaman diajukan, admin yang memutuskan. */
  async function ajukanTebus(h, b, sumber, rek) {
    if (!rek || !rek.size) return;
    if (rek.size > 10 * 1024 * 1024) return peringatan('Rekaman terlalu besar', 'Ukuran rekaman lebih dari 10 MB sehingga tidak bisa diajukan. Rekam ulang dengan durasi lebih pendek.', 'error');
    let sibuk = true, path = null;
    const d = dialog('Mengajukan tebusan', '<div class="hf-muat"><i></i> Mengunggah rekaman untuk diperiksa admin…</div>', null, { onTutup: () => !sibuk });
    try {
      const ext = extAudio(String(rek.type || '') + ' ' + String(rek.name || '').toLowerCase());
      const tipe = { m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac' }[ext] || rek.type || 'audio/webm';
      path = `${O.userId}/tebus-${wib().tgl}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const up = await sb().storage.from(BUCKET).upload(path, rek, { contentType: tipe, upsert: false, cacheControl: '3600' });
      if (up.error) throw up.error;
      const P = h.periksa, KQ = window.KekalQuran;
      const { data, error } = await sb().rpc('hf_tebus_ajukan', { p_setoran: b.setoran_id, p_audio: path, p_durasi: h.detik || null, p_sumber: sumber || 'langsung',
        p_skor: P ? Math.round(P.skor * 1000) / 1000 : null, p_rincian: P && KQ && KQ.pemeriksa ? KQ.pemeriksa.rincian(P) : null });
      if (error) throw error;
      if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Peserta'} mengajukan tebusan murajaah ${b.label} untuk diperiksa admin`); } catch (e) {}
      if (H) H.rekaman = null;
      await muatSaya();
      sibuk = false;
      if (!H) { d.paksaTutup(); return; }
      d.el.querySelector('.kepala b').textContent = 'Tebusan diajukan';
      d.badan.innerHTML = `<div class="hf-sukses"><div class="bulat">${ik('jam')}</div><h4>Menunggu keputusan admin</h4>
        <div class="hf-ket">Rekaman <b>${esc(b.label)}</b> sudah dikirim. Admin mendengarkannya lalu memutuskan. Bila diterima, utang ${esc(labelTgl(data && data.infaq_tanggal || b.infaq_tanggal))} tercatat ditebus.</div></div>`;
      const kaki = document.createElement('div'); kaki.className = 'kaki';
      kaki.innerHTML = `<button class="hf-btn utama" data-tutup>${ik('centang')}Selesai</button>`;
      d.el.querySelector('.hf-dialog').appendChild(kaki);
      segarkanLayar();
    } catch (er) {
      sibuk = false;
      if (path) { try { await sb().storage.from(BUCKET).remove([path]); } catch (e) {} }
      d.paksaTutup();
      const m = String((er && er.message) || er);
      peringatan('Belum bisa mengajukan', /hf_tebus_ajukan|Could not find|schema cache|does not exist/i.test(m) ? 'Fitur pengajuan tebusan belum diaktifkan admin di database (sql-hafalan-tebus-ajukan.sql).' : pesanGalat(er), 'error');
    }
  }
  const extAudio = (t) => (/wav/.test(t) ? 'wav' : /mpeg|mp3/.test(t) ? 'mp3' : /ogg|opus/.test(t) ? 'ogg' : /mp4|aac|m4a/.test(t) ? 'm4a' : /flac/.test(t) ? 'flac' : 'webm');
  async function simpanTebus(h, b, sumber) {
    let sibuk = true;
    const d = dialog('Menyimpan tebusan', '<div class="hf-muat"><i></i> Mengunggah rekaman dan mencatat tebusan…</div>', null, { onTutup: () => !sibuk });
    let path = null;
    try {
      const rek = h.simpan || h.blob;
      if (rek && rek.size) {
        const ext = extAudio(String(rek.type || '') + ' ' + String(rek.name || '').toLowerCase());
        const tipe = { m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac' }[ext] || rek.type || 'audio/webm';
        path = `${O.userId}/tebus-${wib().tgl}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const up = await sb().storage.from(BUCKET).upload(path, rek, { contentType: tipe, upsert: false, cacheControl: '3600' });
        if (up.error) throw up.error;
      }
      const P = h.periksa, KQ = window.KekalQuran;
      const arg = { p_setoran: b.setoran_id, p_audio: path, p_durasi: h.detik || null, p_sumber: sumber || 'langsung',
        p_skor: P ? Math.round(P.skor * 1000) / 1000 : null, p_rincian: P && KQ && KQ.pemeriksa ? KQ.pemeriksa.rincian(P) : null };
      let { data, error } = await sb().rpc('hf_tebus_simpan', arg);
      // database lama (belum menjalankan sql-hafalan-tebusan-2.sql): rekam langsung tetap bisa disimpan
      if (error && arg.p_sumber === 'langsung' && /hf_tebus_simpan|Could not find|schema cache|does not exist/i.test(String(error.message || ''))) {
        ({ data, error } = await sb().rpc('hf_tebus_simpan', { p_setoran: arg.p_setoran, p_audio: arg.p_audio, p_durasi: arg.p_durasi }));
      }
      if (error) throw error;
      if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Peserta'} menebus utang ${data.infaq_tanggal} dengan murajaah ${b.label}`); } catch (e) {}
      if (H) H.rekaman = null;
      await muatSaya();
      sibuk = false;
      if (!H) { d.paksaTutup(); return; }
      const n = H.tebus, sisa = n ? n.sisa_infaq : 0;
      d.el.querySelector('.kepala b').textContent = 'Utang tertebus';
      d.badan.innerHTML = `<div class="hf-sukses"><div class="bulat">${ik('centang')}</div><h4>Lulus, utang tertebus</h4>${h.periksa ? `<div class="hf-ket">Kecocokan bacaan ${Math.round(h.periksa.skor * 100)}% (${h.periksa.cocok} dari ${h.periksa.n} kata cocok${h.periksa.ragu ? ', ' + h.periksa.ragu + ' ragu' : ''}).</div>` : ''}
          <div class="hf-ket">Utang ${esc(labelTgl(data.infaq_tanggal))} ditebus dengan murajaah <b>${esc(b.label)}</b>.</div></div>
        ${sisa && n && n.setoran_id ? `<div class="hf-pesan info">${ik('info')}<span>Masih ada ${sisa} utang murajaah. Hafalan berikutnya untuk tebusan: <b>${esc(n.label)}</b>.</span></div>`
          : `<div class="hf-pesan ok">${ik('centang')}<span>Alhamdulillah, tidak ada lagi utang murajaah.</span></div>`}`;
      const kaki = document.createElement('div'); kaki.className = 'kaki';
      kaki.innerHTML = `<button class="hf-btn" data-tutup>Selesai</button>${sisa && n && n.setoran_id ? `<button class="hf-btn coklat" data-lagi>${ik(sumber === 'unggah' ? 'unggah' : 'mik')}Uji berikutnya</button>` : ''}`;
      d.el.querySelector('.hf-dialog').appendChild(kaki);
      const lagi = kaki.querySelector('[data-lagi]'); if (lagi) lagi.addEventListener('click', () => { d.paksaTutup(); if (sumber === 'unggah') mulaiTebusUnggah(); else mulaiTebus(); });
      segarkanLayar();
    } catch (er) {
      sibuk = false;
      if (path) { try { await sb().storage.from(BUCKET).remove([path]); } catch (e) {} }
      d.paksaTutup();
      const e2 = dialog('Tebusan belum tersimpan', `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div><p class="hf-ket" style="margin:10px 0 0">Uji Anda sudah lulus. Periksa koneksi internet lalu tekan Coba lagi agar tebusan tercatat.</p>`,
        `<button class="hf-btn" data-tutup>Tutup</button><button class="hf-btn coklat" data-lagi>${ik('ulang')}Coba lagi</button>`);
      e2.kaki.querySelector('[data-lagi]').addEventListener('click', () => { e2.paksaTutup(); simpanTebus(h, b, sumber); });
    }
  }

  /* ---------- WhatsApp ---------- */
  function teksWa(s) {
    return [
      '*Setoran Hafalan Al-Qur’an*',
      `Nama: ${H.peserta.nama || O.namaSaya || '-'}`,
      `Hari/tanggal: ${labelTgl(s.tanggal)}`,
      `Hafalan: ${s.label} (${s.jumlah_ayat} ayat)`,
      `Target harian: ${H.peserta.target_harian}`,
      `Dikirim: ${labelJam(s.dikirim_pada)} WIB${s.tepat_waktu ? '' : ' (setelah batas ' + labelBatas() + ')'}`,
      `Status: ${s.status === 'disetujui' ? 'Disetujui' : s.status === 'ulangi' ? 'Diminta ulang' : 'Menunggu pemeriksaan admin'}`,
      s.catatan ? `Catatan: ${s.catatan}` : ''
    ].filter(Boolean).join('\n');
  }
  function bukaWa(s) { window.open('https://wa.me/?text=' + encodeURIComponent(teksWa(s)), '_blank', 'noopener'); }

  /* ---------- uzur ---------- */
  function bukaUzur() {
    const hari = wib().tgl;
    const pilihTgl = [];
    for (let i = sebelumBatas() ? 0 : 1; pilihTgl.length < 14; i++) pilihTgl.push(tambahHari(hari, i));
    const jenis = Object.entries(JENIS_UZUR).filter(([k]) => k !== 'haid' || H.peserta.gender === 'wanita');
    const d = dialog('Ajukan uzur', `
      <div class="hf-pesan info">${ik('info')}<span>Hari uzur bebas utang. Uzur untuk hari ini hanya bisa diajukan sebelum ${labelBatas()} WIB.</span></div>
      <label class="hf-label" for="hf-uz-tgl">Tanggal</label>
      <select id="hf-uz-tgl" class="hf-sel">${pilihTgl.map((t) => `<option value="${t}">${esc(labelTgl(t))}${t === hari ? ' (hari ini)' : ''}</option>`).join('')}</select>
      <label class="hf-label" for="hf-uz-jenis">Jenis uzur</label>
      <select id="hf-uz-jenis" class="hf-sel">${jenis.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
      <label class="hf-label" for="hf-uz-ket">Keterangan (opsional)</label>
      <textarea id="hf-uz-ket" class="hf-area" maxlength="300" placeholder="Boleh dikosongkan"></textarea>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-ok>${ik('centang')}Ajukan uzur</button>`);
    d.kaki.querySelector('[data-ok]').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        await q(sb().from('hafalan_uzur').insert({ user_id: O.userId, tanggal: d.badan.querySelector('#hf-uz-tgl').value, jenis: d.badan.querySelector('#hf-uz-jenis').value, keterangan: d.badan.querySelector('#hf-uz-ket').value.trim() || null }));
        d.paksaTutup(); await muatSaya(); gambarIsi(); toast('Uzur tercatat');
      } catch (er) {
        btn.disabled = false;
        const m = pesanGalat(er);
        peringatan('Uzur tidak tersimpan', /duplicate|unique/i.test(m) ? 'Tanggal itu sudah tercatat uzur.' : m, 'error');
      }
    });
  }

  /* =====================================================================
   * SETOR: pilih ayat → rekam → laporan → terkirim
   * ===================================================================== */
  function bukaSetor(rentang, sudahCek, langkah, lewatAntre) {
    if (adminMurni()) { peringatan('Akun admin', 'Akun admin tidak dapat menyetor hafalan. Gunakan akun Gmail lain bila ingin ikut program sebagai peserta.', 'info'); return; }
    const tambahan = bolehTambahan();
    if (!tambahan && statusHariIni().tunggu) {
      // data di layar bisa tertinggal: tanyakan status terbaru ke server dulu
      if (!sudahCek) return muatSaya().catch(() => {}).then(() => { if (!H) return; segarkanLayar(); bukaSetor(rentang, true, langkah); });
      return peringatan('Masih menunggu', 'Setoran sebelumnya masih menunggu pemeriksaan admin.');
    }
    if (!tambahan && statusHariIni().sudahSetor) {
      if (!sudahCek) return muatSaya().catch(() => {}).then(() => { if (!H) return; segarkanLayar(); bukaSetor(rentang, true, langkah); });
      return peringatan('Sudah setor hari ini', 'Setoran dibatasi 1 kali sehari. Setoran berikutnya bisa dikirim besok; bila admin meminta setoran hari ini diulang, Anda bisa memperbaiki dan mengirim ulang hari ini.', 'info');
    }
    if (harusTebusDulu()) {
      if (!sudahCek) return muatSaya().catch(() => {}).then(() => { if (!H) return; segarkanLayar(); bukaSetor(rentang, true, langkah); });
      return konfirmasi({ ikon: 'buku', ikonYa: 'mik', judul: 'Tebus satu utang dulu', pesan: `Anda memiliki ${daftarUtang().length} utang murajaah. Tebus satu utang hari ini, lalu setorkan hafalan baru.`, ya: 'Tebus sekarang', batal: 'Nanti' })
        .then((ya) => { if (ya && H) mulaiTebus(); });
    }
    if (!lewatAntre) { gerbangAntrean().then((ok) => { if (ok && H) bukaSetor(rentang, true, langkah, true); }); return; }
    const lalu = tambahan && statusHariIni().akhir;
    const awalDefault = rentang ? rentang.awal : ayatBerikut((lalu && lalu.akhir) || (H.peserta && H.peserta.posisi_akhir) || '');
    const W = { tambahan, langkah: langkah === 2 ? 2 : 1, awal: awalDefault, akhir: rentang ? rentang.akhir : awalDefault, blob: null, url: null, detik: 0, rek: null, catatan: '' };
    const d = dialog(tambahan ? 'Setoran tambahan' : 'Setor hafalan', '', '', {
      onTutup: () => {
        const rekam = !!(W.rek && W.rek.state === 'recording'), buang = !!(W.blob && W.langkah < 4);
        if ((rekam || buang) && !W.tutupYa) {
          konfirmasi({ bahaya: true, ikon: rekam ? 'mik' : 'sampah', ikonYa: 'silang', judul: rekam ? 'Hentikan rekaman?' : 'Buang rekaman?',
            pesan: rekam ? 'Rekaman sedang berjalan. Rekaman dihentikan dan jendela setor ditutup.' : 'Rekaman belum dikirim. Bila ditutup, rekaman ini dibuang.',
            ya: rekam ? 'Hentikan & tutup' : 'Buang & tutup', batal: rekam ? 'Lanjut merekam' : 'Kembali' })
            .then((ya) => { if (ya && W.d) { W.tutupYa = true; W.d.tutup(); } });
          return false;
        }
        hentikanRekam(W, true); if (W.url) URL.revokeObjectURL(W.url);
        return true;
      }
    });
    W.d = d;
    gambarLangkah(W);
  }
  const langkahBar = (n) => `<div class="hf-langkah">${['Pilih ayat', 'Rekam bacaan', 'Kirim laporan'].map((t, i) => `<span class="${i < n ? 'on' : ''}">${i + 1}. ${t}</span>`).join('')}</div>`;
  function opsiSurah(pilih) { return SURAH.map((s) => `<option value="${s.id}"${s.id === pilih ? ' selected' : ''}>${s.id}. ${esc(s.nama)}</option>`).join(''); }
  function opsiAyat(s, pilih) { const n = SURAH[s - 1] ? SURAH[s - 1].ayat : 1; let h = ''; for (let i = 1; i <= n; i++) h += `<option value="${i}"${i === pilih ? ' selected' : ''}>${i}</option>`; return h; }

  function gambarLangkah(W) {
    const d = W.d;
    if (W.langkah === 1) {
      const a = pecah(W.awal), b = pecah(W.akhir);
      d.badan.innerHTML = `${langkahBar(1)}
        <span class="hf-label">Ayat awal</span>
        <div class="hf-dua"><select class="hf-sel" data-p="sa">${opsiSurah(a.s)}</select><select class="hf-sel" data-p="aa">${opsiAyat(a.s, a.a)}</select></div>
        <span class="hf-label">Ayat akhir</span>
        <div class="hf-dua"><select class="hf-sel" data-p="sb">${opsiSurah(b.s)}</select><select class="hf-sel" data-p="ab">${opsiAyat(b.s, b.a)}</select></div>
        <div class="hf-pesan ok" data-p="ring">${ik('buku')}<span></span></div>
        ${H.peserta && H.peserta.posisi_akhir ? `<div class="hf-ket">Hafalan terakhir disetujui: <b>${esc(labelAyat(H.peserta.posisi_akhir))}</b>. Target harian: <b>${esc(H.peserta.target_harian)}</b>.</div>` : ''}
        <div class="hf-ket">Bisa juga memilih langsung dari ${O.mushafSaja ? 'menu' : 'tab'} <b>Mushaf</b>: ketuk ayat → Tandai ayat awal → ketuk ayat akhir → <b>Setor hafalan ini</b>.</div>`;
      d.kaki.innerHTML = `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-lanjut>Lanjut rekam ${ik('kanan')}</button>`;
      const g = (k) => d.badan.querySelector(`[data-p="${k}"]`);
      const segarkan = () => {
        W.awal = `${g('sa').value}:${g('aa').value}`; W.akhir = `${g('sb').value}:${g('ab').value}`;
        const salah = urut(W.akhir) < urut(W.awal);
        const r = g('ring'); r.className = 'hf-pesan ' + (salah ? 'salah' : 'ok');
        r.querySelector('span').innerHTML = salah ? 'Ayat akhir harus sesudah ayat awal.' : `<b>${esc(labelRentang(W.awal, W.akhir))}</b> · ${jumlahAyat(W.awal, W.akhir)} ayat`;
        d.kaki.querySelector('[data-lanjut]').disabled = salah;
      };
      g('sa').addEventListener('change', () => { g('aa').innerHTML = opsiAyat(+g('sa').value, 1); if (+g('sb').value < +g('sa').value) { g('sb').value = g('sa').value; g('ab').innerHTML = opsiAyat(+g('sb').value, 1); } segarkan(); });
      g('sb').addEventListener('change', () => { g('ab').innerHTML = opsiAyat(+g('sb').value, SURAH[+g('sb').value - 1].ayat); segarkan(); });
      g('aa').addEventListener('change', segarkan); g('ab').addEventListener('change', segarkan);
      segarkan();
      d.kaki.querySelector('[data-lanjut]').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        if (O.sebelumRekam) {
          // blog mushaf: masuk Gmail + data diri lengkap dulu sebelum merekam
          const asli = btn.innerHTML;
          btn.disabled = true; btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Memeriksa…';
          let ok = false;
          try { ok = await O.sebelumRekam({ awal: W.awal, akhir: W.akhir }); } catch (er) { ok = false; }
          if (!btn.isConnected) return;
          btn.disabled = false; btn.innerHTML = asli;
          if (!ok || !H) return;
          if (!aktif()) return peringatan('Belum terdaftar', 'Data peserta belum lengkap. Silakan coba lagi.');
          if (!W.tambahan && statusHariIni().tunggu) return peringatan('Masih menunggu', 'Setoran sebelumnya masih menunggu pemeriksaan admin.');
        }
        W.langkah = 2; gambarLangkah(W);
      });
      return;
    }
    if (W.langkah === 2) {
      d.badan.innerHTML = `${langkahBar(2)}
        <div class="hf-pesan info">${ik('buku')}<span>Bacakan dari hafalan: <b>${esc(labelRentang(W.awal, W.akhir))}</b> (${jumlahAyat(W.awal, W.akhir)} ayat).</span></div>
        <div class="hf-rekam">
          <button class="tombol" data-r="tombol" aria-label="Mulai rekam">${ik('mik')}</button>
          <div class="waktu mundur" data-r="waktu"><b>${durasi(MAX_DETIK)}</b> <small>batas waktu rekaman</small></div>
          <div class="hf-sisa" data-r="sisa"><i></i></div>
          <div class="hf-ket" data-r="ket">Tekan tombol merah untuk mulai merekam. Maksimal ${MAX_DETIK / 60} menit. Cari tempat yang tenang.</div>
          <canvas data-r="gelombang" width="600" height="112"></canvas>
          <div data-r="hasil"></div>
        </div>`;
      d.kaki.innerHTML = `<button class="hf-btn" data-kembali>${ik('kiri')}Kembali</button><span style="flex:1"></span><button class="hf-btn utama" data-lanjut disabled>Lanjut ${ik('kanan')}</button>`;
      const lanjut = d.kaki.querySelector('[data-lanjut]');
      const gambarHasil = () => {
        const h = d.badan.querySelector('[data-r="hasil"]');
        if (!W.blob) { h.innerHTML = ''; lanjut.disabled = true; return; }
        h.innerHTML = `<div data-r="pemutar"></div><div class="hf-aksi" style="justify-content:center"><button class="hf-btn" data-r="ulang">${ik('ulang')}Rekam ulang</button></div>`;
        h.querySelector('[data-r="pemutar"]').replaceWith(pemutarAudio(W.url, { detik: W.detik }));
        lanjut.disabled = false;
        h.querySelector('[data-r="ulang"]').addEventListener('click', async () => { if (!await konfirmasi({ bahaya: true, ikon: 'ulang', ikonYa: 'ulang', judul: 'Rekam ulang?', pesan: 'Rekaman ini dihapus, lalu Anda bisa merekam lagi dari awal.', ya: 'Hapus & rekam ulang', batal: 'Simpan rekaman' }) || !H || !W.blob) return; if (W.url) URL.revokeObjectURL(W.url); W.blob = null; W.url = null; W.detik = 0; gambarLangkah(W); });
      };
      d.badan.querySelector('[data-r="tombol"]').addEventListener('click', () => (W.rek && W.rek.state === 'recording' ? hentikanRekam(W) : mulaiRekam(W, gambarHasil)));
      if (W.blob) { d.badan.querySelector('[data-r="waktu"]').innerHTML = `<b>${durasi(W.detik)}</b> <small>direkam</small>`; d.badan.querySelector('[data-r="sisa"]').hidden = true; d.badan.querySelector('[data-r="ket"]').textContent = 'Dengarkan ulang rekaman Anda. Bila sudah sesuai, tekan Lanjut.'; }
      gambarHasil();
      d.kaki.querySelector('[data-kembali]').addEventListener('click', () => { if (W.rek && W.rek.state === 'recording') return; W.langkah = 1; gambarLangkah(W); });
      lanjut.addEventListener('click', () => { if (W.rek && W.rek.state === 'recording') return; W.langkah = 3; gambarLangkah(W); });
      return;
    }
    if (W.langkah === 3) {
      const tepat = sebelumBatas();
      d.badan.innerHTML = `${langkahBar(3)}
        <dl class="hf-ringkas">
          <dt>Nama</dt><dd>${esc(H.peserta.nama || O.namaSaya || '-')}</dd>
          <dt>Tanggal</dt><dd>${esc(labelTgl(wib().tgl))}</dd>
          <dt>Hafalan</dt><dd>${esc(labelRentang(W.awal, W.akhir))}</dd>
          <dt>Jumlah</dt><dd>${jumlahAyat(W.awal, W.akhir)} ayat</dd>
          <dt>Rekaman</dt><dd>${durasi(W.detik)} menit</dd>
        </dl>
        <label class="hf-label" for="hf-catatan">Catatan untuk admin (opsional)</label>
        <textarea id="hf-catatan" class="hf-area" maxlength="500" placeholder="Mis. bagian yang masih ragu">${esc(W.catatan)}</textarea>
        ${W.tambahan ? `<div class="hf-pesan info">${ik('buku')}<span>Bila disetujui admin, setoran tambahan ini menebus satu utang murajaah.</span></div>` : tepat ? `<div class="hf-pesan ok">${ik('jam')}<span>Dikirim sebelum ${labelBatas()} WIB. Bila disetujui, hari ini bebas utang.</span></div>`
          : `<div class="hf-pesan awas">${ik('awas')}<span>Sudah lewat ${labelBatas()} WIB. Setoran tetap tercatat, tetapi hari ini dihitung bolos.</span></div>`}`;
      d.kaki.innerHTML = `<button class="hf-btn" data-kembali>${ik('kiri')}Kembali</button><span style="flex:1"></span><button class="hf-btn utama" data-kirim>${ik('kirim')}Kirim setoran</button>`;
      d.badan.querySelector('#hf-catatan').addEventListener('input', (e) => { W.catatan = e.target.value; });
      d.kaki.querySelector('[data-kembali]').addEventListener('click', () => { W.langkah = 2; gambarLangkah(W); });
      d.kaki.querySelector('[data-kirim]').addEventListener('click', (e) => kirimSetoran(W, e.currentTarget));
      return;
    }
    // langkah 4: terkirim
    const s = W.hasil;
    d.badan.innerHTML = `<div class="hf-sukses"><div class="bulat">${ik('centang')}</div><h4>Setoran terkirim</h4>
        <div class="hf-ket">${esc(s.label)} · ${s.jumlah_ayat} ayat · ${labelJam(s.dikirim_pada)} WIB<br>Admin akan memeriksa rekaman Anda.</div></div>
      <div class="hf-pesan ${W.tg === 'ok' ? 'ok' : W.tg === 'tunggu' ? 'info' : 'awas'}" data-tg>${ik(W.tg === 'ok' ? 'centang' : 'info')}<span>${W.tg === 'ok' ? 'Laporan sudah masuk grup Telegram.' : W.tg === 'tunggu' ? 'Mengirim laporan ke grup Telegram…' : 'Laporan Telegram belum terkirim otomatis. Setoran tetap tersimpan dan terlihat oleh admin.'}</span></div>
      <div class="hf-pesan info">${ik('wa')}<span>Kirim juga ke grup WhatsApp. Pesan sudah disiapkan, tinggal pilih grupnya.</span></div>`;
    d.kaki.innerHTML = `<button class="hf-btn" data-tutup>Selesai</button><button class="hf-btn wa" data-wa>${ik('wa')}Kirim ke WhatsApp</button>`;
    d.kaki.querySelector('[data-wa]').addEventListener('click', () => bukaWa(s));
  }

  /* ---------- perekam ---------- */
  const OLAH_PENGUAT = 1.2;   // penguat setelah perata volume
  function pilihMime() {
    if (!window.MediaRecorder) return null;
    const c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];
    return c.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  }
  /** Rapikan suara sebelum direkam (di perangkat, termasuk iPhone): buang dengung rendah < 80 Hz,
   *  ratakan volume bacaan pelan/keras, dan cegah suara pecah. Gagal di perangkat mana pun → suara asli. */
  async function olahSuara(W) {
    W.olah = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !AC.prototype.createMediaStreamDestination) return W.stream;
      const ac = W.ac = new AC();
      if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 800))]);
      if (ac.state !== 'running') throw new Error('audio belum berjalan');
      const sumber = ac.createMediaStreamSource(W.stream);
      const dengung = ac.createBiquadFilter(); dengung.type = 'highpass'; dengung.frequency.value = 80; dengung.Q.value = 0.7;
      const rata = ac.createDynamicsCompressor();
      rata.threshold.value = -28; rata.knee.value = 14; rata.ratio.value = 2.5; rata.attack.value = 0.01; rata.release.value = 0.35;
      const kuat = ac.createGain(); kuat.gain.value = OLAH_PENGUAT;
      const batas = ac.createDynamicsCompressor();
      batas.threshold.value = -3; batas.knee.value = 0; batas.ratio.value = 20; batas.attack.value = 0.002; batas.release.value = 0.12;
      const tujuan = ac.createMediaStreamDestination(); try { tujuan.channelCount = 1; } catch (e) {}
      sumber.connect(dengung); dengung.connect(rata); rata.connect(kuat); kuat.connect(batas); batas.connect(tujuan);
      W.olah = batas;
      return tujuan.stream;
    } catch (e) {
      try { if (W.ac) W.ac.close(); } catch (x) {}
      W.ac = null; W.olah = null;
      return W.stream;
    }
  }
  async function mulaiRekam(W, selesai) {
    const d = W.d, el = (k) => d.badan.querySelector(`[data-r="${k}"]`);
    const mime = pilihMime();
    if (mime === null || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return peringatan('Browser tidak mendukung', 'Perekaman suara tidak didukung di browser ini. Gunakan Chrome, Edge, Firefox, atau Safari terbaru.', 'error');
    }
    try {
      const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      // iPhone: pemrosesan suara bawaan memakai mode telepon (suara pecah/sempit); rekam apa adanya
      W.stream = await navigator.mediaDevices.getUserMedia({ audio: iOS ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } : { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      return peringatan('Mikrofon tidak bisa dipakai', /denied|not allowed|permission/i.test(e && (e.name + ' ' + e.message)) ? 'Izin mikrofon ditolak. Buka pengaturan situs di browser (ikon gembok di samping alamat), izinkan Mikrofon, lalu coba lagi.' : 'Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.', 'error');
    }
    const potong = [];
    const bitrate = /mp4|aac/.test(mime) ? 48000 : 32000;
    const opsiRek = mime ? { mimeType: mime, audioBitsPerSecond: bitrate } : undefined;
    const rapi = await olahSuara(W);
    try { W.rek = new MediaRecorder(rapi, opsiRek); }
    catch (e) {   // perangkat menolak suara olahan → rekam suara asli
      try { if (W.ac) W.ac.close(); } catch (x) {}
      W.ac = null; W.olah = null;
      W.rek = new MediaRecorder(W.stream, opsiRek);
    }
    W.rek.ondataavailable = (e) => { if (e.data && e.data.size) potong.push(e.data); };
    W.rek.onstop = () => {
      const tipe = (W.rek.mimeType || mime || 'audio/webm').split(';')[0];
      W.blob = new Blob(potong, { type: tipe });
      if (W.url) URL.revokeObjectURL(W.url);
      W.url = URL.createObjectURL(W.blob);
      if (W.batal) return;
      const tombol = el('tombol'); if (!tombol) return;
      tombol.classList.remove('aktif'); tombol.innerHTML = ik('mik'); tombol.setAttribute('aria-label', 'Rekam ulang');
      if (W.detik < MIN_DETIK) { W.blob = null; el('ket').textContent = 'Rekaman terlalu singkat. Silakan rekam lagi.'; selesai(); return; }
      if (W.blob.size > MAX_BYTE) { W.blob = null; el('ket').textContent = 'Rekaman terlalu besar. Mohon bagi setoran menjadi beberapa bagian.'; selesai(); return; }
      const wk = el('waktu'); wk.classList.remove('genting'); wk.innerHTML = `<b>${durasi(W.detik)}</b> <small>direkam</small>`;
      const bs = el('sisa'); if (bs) bs.hidden = true;
      el('ket').textContent = (W.batasTercapai ? `Batas ${MAX_DETIK / 60} menit tercapai, rekaman berhenti otomatis. ` : '') + 'Dengarkan ulang rekaman Anda. Bila sudah sesuai, tekan Lanjut.';
      selesai();
    };
    W.batal = false; W.detik = 0; W.blob = null;
    W.rek.start(1000);
    W.mulai = Date.now();
    const tombol = el('tombol'); tombol.classList.add('aktif', 'diam'); tombol.innerHTML = `<span class="gema" aria-hidden="true"><b></b><b></b></span>${ik('henti')}`; tombol.setAttribute('aria-label', 'Berhenti merekam');
    el('ket').textContent = 'Sedang merekam… tekan tombol untuk berhenti.';
    el('hasil').innerHTML = '';
    d.kaki.querySelector('[data-lanjut]').disabled = true;
    // gelombang suara
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      W.ac = W.ac || new AC(); const src = W.olah || W.ac.createMediaStreamSource(W.stream); const an = W.ac.createAnalyser(); an.fftSize = 512; src.connect(an);
      const buf = new Uint8Array(an.fftSize); const cv = el('gelombang'); const cx = cv.getContext('2d'); const riwayat = [];
      const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round((cv.clientWidth || 600) * dpr); cv.height = Math.round((cv.clientHeight || 56) * dpr);
      let lv = 0, puncak = 0, tRiak = 0, langkahG = 0;
      const tb = el('tombol');
      const gambar = () => {
        if (!W.rek || W.rek.state !== 'recording') { if (tb) tb.style.setProperty('--lv', 0); return; }
        an.getByteTimeDomainData(buf); let m = 0, e = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; m = Math.max(m, Math.abs(v)); e += v * v; }
        const rms = Math.sqrt(e / buf.length), target = Math.min(1, rms * 7);
        lv += (target - lv) * (target > lv ? 0.55 : 0.12);   // naik cepat, turun pelan
        if (tb) {
          tb.style.setProperty('--lv', lv.toFixed(3));
          tb.classList.toggle('diam', lv < 0.08);
          // riak baru saat suara menguat (suku kata / ayat dibaca)
          const now = performance.now();
          if (target > 0.18 && target > puncak * 1.15 && now - tRiak > 260) {
            tRiak = now; const r = document.createElement('span'); r.className = 'riak'; r.style.borderWidth = (1.5 + target * 3).toFixed(1) + 'px';
            r.addEventListener('animationend', () => r.remove()); tb.appendChild(r);
          }
          puncak = Math.max(target, puncak * 0.92);
        }
        if (++langkahG % 2 === 0) { riwayat.push(Math.min(1, m * 2.2)); if (riwayat.length > 90) riwayat.shift(); }
        const Wc = cv.width, Hc = cv.height, lebar = Wc / 90, gr = cx.createLinearGradient(0, 0, Wc, 0);
        gr.addColorStop(0, 'rgba(20,184,166,.25)'); gr.addColorStop(0.7, '#14b8a6'); gr.addColorStop(1, '#f59e0b');
        cx.clearRect(0, 0, Wc, Hc); cx.fillStyle = gr;
        const awal = 90 - riwayat.length;
        riwayat.forEach((v, i) => {
          const h = Math.max(3 * dpr, v * Hc * 0.88), x = (awal + i) * lebar + lebar * 0.2, w = Math.max(1, lebar * 0.6), y = (Hc - h) / 2, r = Math.min(w / 2, h / 2);
          cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); cx.fill();
        });
        W.raf = requestAnimationFrame(gambar);
      };
      gambar();
    } catch (e) {}
    // hitung mundur: sisa waktu (menit:detik) menuju batas MAX_DETIK; berhenti otomatis di 0:00
    const tampilSisa = () => {
      const lewat = Date.now() - W.mulai;
      W.detik = Math.floor(lewat / 1000);
      const sisa = Math.max(0, Math.ceil((MAX_DETIK * 1000 - lewat) / 1000));
      const genting = sisa <= 30;
      const w = el('waktu');
      if (w) { w.classList.toggle('genting', genting); w.innerHTML = `<b>${durasi(sisa)}</b> <small>sisa waktu · direkam ${durasi(W.detik)}</small>`; }
      const bar = el('sisa');
      if (bar) { bar.classList.toggle('genting', genting); bar.firstElementChild.style.transform = `scaleX(${Math.max(0, 1 - lewat / (MAX_DETIK * 1000))})`; }
      if (lewat >= MAX_DETIK * 1000) { W.batasTercapai = true; W.detik = MAX_DETIK; hentikanRekam(W); }
    };
    W.batasTercapai = false;
    tampilSisa();
    W.detakRek = setInterval(tampilSisa, 200);
  }
  function hentikanRekam(W, batal) {
    if (batal) W.batal = true;
    clearInterval(W.detakRek); cancelAnimationFrame(W.raf);
    if (W.mulai && W.rek && W.rek.state === 'recording') W.detik = Math.min(MAX_DETIK, Math.floor((Date.now() - W.mulai) / 1000));
    try { if (W.rek && W.rek.state !== 'inactive') W.rek.stop(); } catch (e) {}
    try { if (W.stream) W.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    try { if (W.ac) W.ac.close(); } catch (e) {}
    W.stream = null; W.ac = null;
  }

  async function kirimSetoran(W, btn) {
    btn.disabled = true; btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Mengunggah rekaman…';
    const kembali = d_ => { btn.disabled = false; btn.innerHTML = ik('kirim') + 'Kirim setoran'; };
    btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Memeriksa penyimpanan…';
    if (!(await bolehUnggah(W.blob.size))) return kembali();
    btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Mengunggah rekaman…';
    const ext = /mp4|aac|m4a/.test(W.blob.type) ? 'm4a' : /ogg/.test(W.blob.type) ? 'ogg' : /mpeg/.test(W.blob.type) ? 'mp3' : 'webm';
    const tipe = ext === 'm4a' ? 'audio/mp4' : W.blob.type || 'audio/webm';
    const path = `${O.userId}/${wib().tgl}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;
    try {
      const up = await sb().storage.from(BUCKET).upload(path, W.blob, { contentType: tipe, upsert: false, cacheControl: '3600' });
      if (up.error) throw up.error;
    } catch (er) { kembali(); return peringatan('Rekaman gagal diunggah', pesanGalat(er) + ' Periksa koneksi internet lalu coba lagi.', 'error'); }
    if (H) H.rekaman = null;
    btn.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Mengirim laporan…';
    let row;
    try {
      row = await q(sb().from('hafalan_setoran').insert({
        user_id: O.userId, awal: W.awal, akhir: W.akhir, label: labelRentang(W.awal, W.akhir), jumlah_ayat: jumlahAyat(W.awal, W.akhir),
        catatan: (W.catatan || '').trim() || null, audio_path: path, audio_durasi: W.detik
      }).select().single());
    } catch (er) {
      try { await sb().storage.from(BUCKET).remove([path]); } catch (e) {}
      kembali();
      if (/antrean|giliran/i.test(String((er && er.message) || ''))) { await muatAntrean(); if (H && H.antre && !H.antre.boleh) { W.d.paksaTutup(); return bukaAntrean(); } }
      return peringatan('Setoran gagal dikirim', pesanGalat(er), 'error');
    }
    if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Desainer'} menyetor hafalan ${row.label} (${row.jumlah_ayat} ayat)`); } catch (e) {}
    W.hasil = row; W.langkah = 4; W.tg = 'tunggu'; W.blob = null;
    gambarLangkah(W);
    muatSaya().then(() => { if (H && H.tab === 'hari') gambarIsi(); });
    const r = await kirimGas('hafalan_lapor', { setoran_id: row.id });
    W.tg = r && r.status === 'success' && r.terkirim ? 'ok' : 'gagal';
    const box = W.d.badan.querySelector('[data-tg]');
    if (box && box.isConnected) {
      box.className = 'hf-pesan ' + (W.tg === 'ok' ? 'ok' : 'awas');
      box.innerHTML = ik(W.tg === 'ok' ? 'centang' : 'info') + `<span>${W.tg === 'ok' ? 'Laporan sudah masuk grup Telegram.' : 'Laporan Telegram belum terkirim otomatis' + (r && r.message ? ' (' + esc(r.message) + ')' : '') + '. Setoran tetap tersimpan dan terlihat oleh admin.'}</span>`;
    }
  }

  /* =====================================================================
   * MUSHAF
   * ===================================================================== */
  /* gulir halus (ease-in-out) sampai mushaf tepat di tengah layar */
  function wadahGulir(el) {
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if (/(auto|scroll)/.test(o) && p.scrollHeight > p.clientHeight + 2) return p;
    }
    return null;
  }
  function keTengahMushaf() {
    const tetap = H && H.el.querySelector('.hf-mushaf-tetap');
    if (!tetap || tetap.style.display === 'none') return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const w = wadahGulir(tetap);
      const r = tetap.getBoundingClientRect();
      const atasW = w ? w.getBoundingClientRect().top : 0, tinggiW = w ? w.clientHeight : window.innerHeight;
      const dari = w ? w.scrollTop : window.scrollY;
      const maks = (w ? w.scrollHeight - w.clientHeight : document.documentElement.scrollHeight - window.innerHeight);
      const ke = Math.max(0, Math.min(maks, dari + (r.top - atasW) - (tinggiW - r.height) / 2));
      if (Math.abs(ke - dari) < 2) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { if (w) w.scrollTop = ke; else window.scrollTo(0, ke); return; }
      const lama = Math.min(1100, 520 + Math.abs(ke - dari) * .35), mulai = performance.now();
      const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      let batal = false;
      const henti = () => { batal = true; };
      window.addEventListener('wheel', henti, { once: true, passive: true });
      window.addEventListener('touchstart', henti, { once: true, passive: true });
      const langkah = (n) => {
        if (batal) return;
        const t = Math.min(1, (n - mulai) / lama), y = dari + (ke - dari) * ease(t);
        if (w) w.scrollTop = y; else window.scrollTo(0, y);
        if (t < 1) requestAnimationFrame(langkah);
        else { window.removeEventListener('wheel', henti); window.removeEventListener('touchstart', henti); }
      };
      requestAnimationFrame(langkah);
    }));
  }
  async function gambarMushaf() {
    const isi = isiEl();
    let tetap = H.el.querySelector('.hf-mushaf-tetap');
    isi.innerHTML = mushafSaja() ? '' : `<div class="hf-pesan info" style="margin:0 0 10px">${ik('info')}<span>Ketuk ayat → <b>Tandai ayat awal hafalan</b> → ketuk ayat akhir → pilih <b>Setor hafalan ini</b> pada jendela yang muncul.</span></div>`;
    if (tetap) { tetap.style.display = ''; if (!mushafSaja()) keTengahMushaf(); terapkanTunda(); return; }
    tetap = document.createElement('div'); tetap.className = 'hf-mushaf-tetap';
    tetap.innerHTML = '<div class="hf-mushaf"><div class="hf-mushaf-isi" style="height:100%"><div class="hf-muat"><i></i> Memuat mushaf…</div></div></div>';
    H.el.querySelector('.hf').appendChild(tetap);
    if (!mushafSaja()) keTengahMushaf();
    try {
      if (!window.KekalQuran && O.muatQuran) await O.muatQuran();
      if (!window.KekalQuran) throw new Error('Modul mushaf tidak tersedia.');
      await window.KekalQuran.buka(tetap.querySelector('.hf-mushaf-isi'), {
        tinggi: '100%',
        ayat: H.peserta && H.peserta.posisi_akhir ? ayatBerikut(H.peserta.posisi_akhir) : undefined,
        onRentang: (r) => { if (!aktif() && !O.sebelumRekam) return peringatan('Belum terdaftar', 'Daftar program hafalan dulu di tab Hafalan saya.'); bukaSetor(r); },
        onTerakhir: simpanPenanda,
        onTulis: simpanTulis,
        lanjut: !H.tundaMushaf
      });
      muatPenanda();
      terapkanTunda();
      if (H && H.tab === 'mushaf' && !mushafSaja()) keTengahMushaf();
    } catch (e) {
      tetap.querySelector('.hf-mushaf').innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(e.message || 'Mushaf gagal dimuat.')}</span></div>`;
      tetap.remove();
    }
  }

  /* ---------- penanda "terakhir dibaca": 1 baris per pengguna di quran_penanda ----------
   * Memindah penanda = baris yang sama diubah (upsert), tidak menambah baris.
   * Menghapus penanda = baris dihapus. Penyimpanan ditunda 700 md agar pindah-pindah cepat
   * hanya menghasilkan satu tulisan ke database. */
  let tPenanda = 0, penandaDb = undefined, tTulis = 0, tulisDb = undefined;
  // 1.0.25: baris yang sama juga menyimpan ayat terakhir yang ditulis (latihan menulis) — hanya nomor ayat
  async function ambilPenanda() {
    let r = null;
    try { r = await q(sb().from('quran_penanda').select('ayat, diubah, ayat_tulis, diubah_tulis').eq('user_id', O.userId).maybeSingle()); H.kolomTulis = true; }
    catch (e) { H.kolomTulis = false; r = await q(sb().from('quran_penanda').select('ayat, diubah').eq('user_id', O.userId).maybeSingle()); }   // SQL tambahan belum dijalankan
    H.penandaBaris = r || null;
    return r;
  }
  async function muatPenanda() {
    if (!sb() || !O.userId || !window.KekalQuran) return;
    try {
      const r = await ambilPenanda();
      penandaDb = r ? r.ayat || null : null;
      tulisDb = r ? r.ayat_tulis || null : null;
      const KQ = window.KekalQuran;
      if (penandaDb) KQ.aturTerakhir(penandaDb, false, r.diubah ? Date.parse(r.diubah) : 0);
      else { const lokal = KQ.terakhir(); if (lokal) simpanPenanda(lokal); }   // pindahkan penanda lama di perangkat ini ke database
      if (KQ.aturTulis) {
        if (tulisDb) KQ.aturTulis(tulisDb, r.diubah_tulis ? Date.parse(r.diubah_tulis) : 0);
        else if (H.kolomTulis) { const lokal = KQ.tulisTerakhir(); if (lokal) simpanTulis(lokal); }
      }
    } catch (e) { console.warn('[hafalan] penanda belum bisa dimuat:', e && e.message); }
  }
  function simpanTulis(k) {
    if (!sb() || !O.userId || !k || H.kolomTulis === false) return;
    clearTimeout(tTulis);
    tTulis = setTimeout(async () => {
      if (k === tulisDb) return;
      const kini = new Date().toISOString();
      try {
        await q(sb().from('quran_penanda').upsert({ user_id: O.userId, ayat_tulis: k, diubah_tulis: kini }, { onConflict: 'user_id' }));
        tulisDb = k; if (H) H.penandaBaris = Object.assign({}, H.penandaBaris, { ayat_tulis: k, diubah_tulis: kini });
      } catch (e) { console.warn('[hafalan] posisi tulis gagal disimpan:', e && e.message); }
    }, 700);
  }
  async function muatLanjut() {
    if (!sb() || !O.userId) return;
    H.penandaBaris = null;
    try { await ambilPenanda(); } catch (e) { return; }
    const el = H && H.tab === 'hari' && H.el.querySelector('[data-hf-lanjut]'); if (el) el.innerHTML = htmlLanjut();
  }
  function waktuLalu(t) {
    const d = (Date.now() - Date.parse(t)) / 1000; if (!t || !(d >= 0)) return '';
    if (d < 60) return 'Baru saja'; if (d < 3600) return Math.floor(d / 60) + ' menit lalu'; if (d < 86400) return Math.floor(d / 3600) + ' jam lalu';
    const h = Math.floor(d / 86400); return h === 1 ? 'Kemarin' : h + ' hari lalu';
  }
  /** Kartu "Lanjutkan" di tab Hari ini: ayat terakhir dibaca & ditulis */
  function htmlLanjut() {
    const r = H.penandaBaris; if (!r) return '';
    const kartu = [];
    if (r.ayat) kartu.push(['baca', 'penanda', 'Terakhir dibaca', r.ayat, r.diubah]);
    if (r.ayat_tulis) kartu.push(['tulis', 'pensil', 'Terakhir ditulis', r.ayat_tulis, r.diubah_tulis]);
    if (!kartu.length) return '';
    return `<div class="hf-lanjut">${kartu.map(([j, i, n, k, t]) => { const { a } = pecah(k); return `<button type="button" class="${j}" data-hf="lj-${j}" data-k="${esc(k)}"><small>${ik(i)}${n}</small><b>${esc(namaSurah(pecah(k).s))} · ayat ${a}</b><span class="bw"><span>${esc(waktuLalu(t))}</span><span class="tb">${j === 'tulis' ? 'Lanjut tulis' : 'Lanjut baca'}</span></span></button>`; }).join('')}</div>`;
  }
  function keMushafAyat(k, tulis) {
    H.tundaMushaf = { k, tulis };
    if (H.tab === 'mushaf') return terapkanTunda();
    pindahTab('mushaf');
  }
  function terapkanTunda() {
    const t = H && H.tundaMushaf, KQ = window.KekalQuran; if (!t || !KQ) return;
    H.tundaMushaf = null;
    if (KQ.tutupLanjut) KQ.tutupLanjut();
    if (t.tulis && KQ.mulaiTulis) KQ.mulaiTulis(t.k); else KQ.keAyat(t.k);
  }
  function simpanPenanda(k) {
    if (!sb() || !O.userId) return;
    clearTimeout(tPenanda);
    tPenanda = setTimeout(async () => {
      if (k === penandaDb) return;
      try {
        // penanda dihapus = kolom ayat dikosongkan (baris tetap, karena juga menyimpan posisi tulis)
        const kini = new Date().toISOString();
        await q(sb().from('quran_penanda').upsert({ user_id: O.userId, ayat: k || null, diubah: kini }, { onConflict: 'user_id' }));
        penandaDb = k || null; if (H) H.penandaBaris = Object.assign({}, H.penandaBaris, { ayat: k || null, diubah: kini });
      } catch (e) { console.warn('[hafalan] penanda gagal disimpan:', e && e.message); }
    }, 700);
  }

  /* =====================================================================
   * RIWAYAT & UTANG MURAJAAH (peserta)
   * ===================================================================== */
  const SARING_R = [['semua', 'Semua'], ['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ulangi', 'Perlu diulang']];
  function gambarRiwayat() {
    const isi = isiEl();
    const baru = new Set(setoranBaru().map((s) => String(s.id)));
    const hit = (st) => H.setoran.filter((s) => s.status === st).length;
    const belum = daftarUtang().length, bulan = wib().tgl.slice(0, 7);
    const bolosBulan = H.infaq.filter((i) => String(i.tanggal).startsWith(bulan)).length;
    isi.innerHTML = `${kartuRekaman()}<div class="hf-ringkasan">
        <div class="hf-angka-k"><small>Total setoran</small><b data-hitung="${H.setoran.length}">0</b></div>
        <div class="hf-angka-k tunggu"><small>Menunggu</small><b data-hitung="${hit('menunggu')}">0</b></div>
        <div class="hf-angka-k ok"><small>Disetujui</small><b data-hitung="${hit('disetujui')}">0</b></div>
        <div class="hf-angka-k ulang"><small>Perlu diulang</small><b data-hitung="${hit('ulangi')}">0</b></div>
      </div>
      <div class="hf-kartu"><h3>${ik('riwayat')}Riwayat setoran</h3>
        ${srHtml('riwayat', { data: () => H.setoran, placeholder: 'Cari surah, catatan, atau pemeriksa', tgl: (s) => s.tanggal, per: 10, perOpsi: [10, 20, 50],
          cari: (s) => [s.label, s.catatan, s.alasan, s.diperiksa_nama].join(' '),
          chip: [{ k: 'st', awal: H.saringR || 'semua', opsi: SARING_R.map(([k, n]) => [k, n, k === 'semua' ? null : (s) => s.status === k]) }, { k: 'w', opsi: [['semua', 'Semua waktu'], ['tepat', 'Tepat waktu', (s) => s.tepat_waktu], ['telat', 'Terlambat', (s) => !s.tepat_waktu]] }],
          urut: [['baru', 'Terbaru', (a, b) => waktuMs(b.dikirim_pada) - waktuMs(a.dikirim_pada)], ['lama', 'Terlama', (a, b) => waktuMs(a.dikirim_pada) - waktuMs(b.dikirim_pada)], ['mushaf', 'Urutan mushaf', (a, b) => idxAyat(a.awal) - idxAyat(b.awal) || waktuMs(b.dikirim_pada) - waktuMs(a.dikirim_pada)], ['ayat', 'Ayat terbanyak', (a, b) => b.jumlah_ayat - a.jumlah_ayat]],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar">${d.map((s) => barisSetoranSaya(s, baru.has(String(s.id)))).join('')}</div>` : kosong),
          kosong: `<div class="hf-kosong">${ik('mik')}Belum ada setoran.</div>` })}
        <div class="hf-ket">Setoran yang masih <b>menunggu</b> bisa dibatalkan selama belum diperiksa admin. Rekaman disimpan ${H.cfg.simpan_rekaman_hari || 7} hari lalu dihapus otomatis.</div></div>
      ${kartuTebus()}
      <div class="hf-kartu"><h3>${ik('buku')}Utang murajaah</h3>
        <div class="hf-grid" style="margin-bottom:10px"><div class="hf-stat"><small>Belum ditebus</small><b style="color:${warnaUtang(belum)}">${belum} utang</b></div><div class="hf-stat"><small>Sudah ditebus</small><b>${H.infaq.filter((i) => i.ditebus).length}</b></div><div class="hf-stat"><small>Bolos bulan ini</small><b>${bolosBulan} hari</b></div></div>
        ${H.infaq.length ? srHtml('infaqku', { data: () => H.infaq, tgl: (i) => i.tanggal, per: 10, perOpsi: [10, 20, 50],
          chip: [{ k: 'st', opsi: [['semua', 'Semua'], ['belum', 'Belum ditebus', (i) => !i.lunas], ['tebus', 'Ditebus', (i) => !!i.ditebus], ['lunas', 'Selesai lainnya', (i) => i.lunas && !i.ditebus]] }],
          urut: [['baru', 'Terbaru', (a, b) => String(b.tanggal).localeCompare(String(a.tanggal))], ['lama', 'Terlama', (a, b) => String(a.tanggal).localeCompare(String(b.tanggal))]],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar">${d.map((i) => `<div class="hf-baris"><div class="isi"><b>${esc(labelTgl(i.tanggal))}</b><small>${esc(SEBAB[i.sebab] || i.sebab)}</small></div>${chipUtang(i)}</div>`).join('')}</div>` : kosong) }) : `<div class="hf-kosong">${ik('hati')}Alhamdulillah, belum ada utang murajaah.</div>`}
      </div>
      ${(H.tebusan || []).length ? `<div class="hf-kartu"><h3>${ik('buku')}Riwayat tebusan murajaah</h3>${srHtml('tebusanku', { data: () => H.tebusan || [], cari: (t) => t.label, placeholder: 'Cari surah', tgl: (t) => tglWib(t.dibuat), per: 5, perOpsi: [5, 10, 20],
          chip: [{ k: 'st', opsi: [['semua', 'Semua'], ['sah', 'Ditebus', (t) => t.status === 'sah'], ['tunggu', 'Menunggu admin', (t) => t.status === 'menunggu'], ['batal', 'Dibatalkan / ditolak', (t) => t.status === 'dibatalkan' || t.status === 'ditolak']] }],
          urut: [['baru', 'Terbaru', (a, b) => waktuMs(b.dibuat) - waktuMs(a.dibuat)], ['lama', 'Terlama', (a, b) => waktuMs(a.dibuat) - waktuMs(b.dibuat)]],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar">${d.map((t) => `<div class="hf-baris"><div class="isi"><b>${esc(t.label)}</b><small>${t.status === 'menunggu' || t.status === 'ditolak' ? 'Diajukan untuk utang' : 'Menebus utang'} ${esc(labelTgl(t.infaq_tanggal, true))} · ${esc(labelTgl(wib(new Date(t.dibuat)).tgl, true))} ${labelJam(t.dibuat)} WIB${infoTebus(t)}${(t.status === 'dibatalkan' || t.status === 'ditolak') && t.alasan_batal ? ' · ' + esc(t.alasan_batal) : ''}</small></div>${chipTebus(t, true)}</div>`).join('')}</div>` : kosong) })}</div>` : ''}
      <div class="hf-kartu"><h3>${ik('pengguna')}Data peserta</h3>
        <dl class="hf-ringkas"><dt>Nama</dt><dd>${esc(H.peserta.nama || O.namaSaya || '-')}</dd><dt>Program</dt><dd>${H.peserta.gender === 'wanita' ? 'Wanita' : 'Pria'}</dd><dt>Mulai</dt><dd>${esc(labelTgl(H.peserta.mulai))}</dd></dl>
        <label class="hf-label" for="hf-t2">Target harian</label>
        <div style="display:flex;gap:8px"><input id="hf-t2" class="hf-input" maxlength="60" value="${esc(H.peserta.target_harian)}"><button class="hf-btn" data-hf="simpan-target">Simpan</button></div>
        <div class="hf-aksi"><button class="hf-btn merah kecil" data-hf="berhenti">Berhenti dari program</button></div>
      </div>`;
    animasiAngka(isi);
    jalankan(isi.querySelector('[data-rekaman]'));
    tandaiDilihat();
    isi.onclick = klikRiwayat;
    muatRekaman().then(() => {
      if (!H || H.tab !== 'riwayat') return;
      const k = isi.querySelector('[data-rekaman]');
      if (k) { k.outerHTML = kartuRekaman(); jalankan(isi.querySelector('[data-rekaman]')); }
      cekBatasSekali();
    });
  }
  async function klikRiwayat(e) {
    const isi = isiEl();
    const b = e.target.closest('[data-hf]'); if (!b || H.tab !== 'riwayat') return;
    const a = b.dataset.hf;
    if (a === 'detail') return lihatSetoran(b.dataset.id);
    if (a === 'komentar') return bukaKomentar(b.dataset.id, b);
    if (a === 'titik') return bukaTitik(b.dataset.id, b);
    if (a === 'dengar') return dengarPopup(b);
    if (a === 'kelola-rekaman') return kelolaRekaman();
    if (a === 'tebus') return mulaiTebus();
    if (a === 'tebus-unggah') return mulaiTebusUnggah();
    if (a === 'wa') { const s = H.setoran.find((x) => String(x.id) === b.dataset.id); if (s) bukaWa(s); return; }
    if (a === 'setor-ulang') { const s = H.setoran.find((x) => String(x.id) === b.dataset.id); if (s) bukaSetor(rentangDari(s)); return; }
    if (a === 'batal-setor') return batalSetoran(b.dataset.id);
    if (a === 'simpan-target') {
      const v = isi.querySelector('#hf-t2').value.trim(); if (!v) return;
      try { H.peserta = await q(sb().from('hafalan_peserta').update({ target_harian: v }).eq('user_id', O.userId).select().single()); toast('Target disimpan'); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
      return;
    }
    if (a === 'berhenti') {
      const ok = await konfirmasi({ bahaya: true, ikon: 'awas', judul: 'Berhenti dari program?', pesan: 'Utang murajaah yang sudah tercatat tetap ada. Anda bisa bergabung lagi kapan saja.', ya: 'Ya, berhenti' });
      if (!ok) return;
      try { await q(sb().from('hafalan_peserta').update({ aktif: false }).eq('user_id', O.userId)); await muatSaya(); H.tab = 'hari'; gambarKerangka(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
    }
  }
  const rentangDari = (s) => ({ awal: s.awal, akhir: s.akhir, label: s.label });
  /** Setoran yang diminta ulang & belum disusul setoran baru untuk ayat yang sama → bisa dikoreksi. */
  function bisaSetorUlang(s) {
    if (s.status !== 'ulangi' || !aktif()) return false;
    const t = Date.parse(s.dikirim_pada) || 0;
    return !H.setoran.some((x) => x.id !== s.id && x.awal === s.awal && x.akhir === s.akhir && (Date.parse(x.dikirim_pada) || 0) > t);
  }
  function barisSetoranSaya(s, baru) {
    return `<div class="hf-baris${baru ? ' baru' : ''}" data-setoran="${s.id}" style="align-items:flex-start"><div class="isi"><b>${esc(s.label)} <span style="font-weight:600;color:#64748b">· ${s.jumlah_ayat} ayat</span>${baru ? '<em class="hf-label-baru">Baru</em>' : ''}</b>
      <small>${esc(labelTgl(s.tanggal, true))} · ${labelJam(s.dikirim_pada)} WIB${s.diperiksa_nama ? ' · diperiksa ' + esc(s.diperiksa_nama) : ''}</small>
      ${s.alasan ? `<small style="color:${s.status === 'ulangi' ? '#b91c1c' : '#334155'}"><b>Catatan admin:</b> ${esc(s.alasan)}</small>` : ''}
      <div class="hf-aksi" style="margin-top:6px">${tombolTitik(s.id)}${tombolKomentar(s.id)}<button class="hf-btn kecil" data-hf="detail" data-id="${s.id}">${ik('mata')}Detail</button>
      ${s.audio_path && !s.audio_dihapus ? `<button class="hf-btn kecil" data-hf="dengar" data-id="${s.id}" data-path="${esc(s.audio_path)}">${ik('putar')}Dengarkan</button>` : '<span class="hf-ket" style="margin:0;align-self:center">Rekaman sudah dihapus</span>'}
      ${bisaSetorUlang(s) ? `<button class="hf-btn utama kecil" data-hf="setor-ulang" data-id="${s.id}">${ik('mik')}Perbaiki &amp; setor ulang</button>` : ''}
      <button class="hf-btn kecil" data-hf="wa" data-id="${s.id}">${ik('wa')}WhatsApp</button>
      ${s.status === 'menunggu' ? `<button class="hf-btn kecil merah" data-hf="batal-setor" data-id="${s.id}">${ik('sampah')}Batalkan</button>` : ''}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">${chipStatus(s)}${chipWaktu(s)}</div></div>`;
  }
  /** Batalkan setoran milik sendiri; hanya selama status masih menunggu. */
  async function batalSetoran(id) {
    const s = H.setoran.find((x) => String(x.id) === String(id)); if (!s) return false;
    if (s.status !== 'menunggu') { peringatan('Tidak bisa dibatalkan', 'Setoran ini sudah diperiksa admin.', 'warning'); return false; }
    const ok = await konfirmasi({ bahaya: true, judul: 'Batalkan setoran ini?', pesan: `${s.label} (${s.jumlah_ayat} ayat) akan dihapus beserta rekamannya. Anda bisa menyetor lagi setelahnya.`, ya: 'Ya, batalkan', ikonYa: 'sampah' });
    if (!ok || !H) return false;
    try {
      const { data, error } = await sb().from('hafalan_setoran').delete().eq('id', s.id).eq('status', 'menunggu').select('id');
      if (error) throw error;
      if (!data || !data.length) {
        await muatSaya(); gambarIsi();
        peringatan('Tidak bisa dibatalkan', 'Setoran ini baru saja diperiksa admin, jadi tidak bisa dibatalkan lagi.', 'warning');
        return false;
      }
      if (s.audio_path) { try { await sb().storage.from(BUCKET).remove([s.audio_path]); } catch (e) {} }
      H.rekaman = null;
      await muatSaya(); gambarIsi(); toast('Setoran dibatalkan');
      return true;
    } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); return false; }
  }
  const jamLengkap = (iso) => (iso ? `${labelTgl(wib(new Date(iso)).tgl, true)} · ${labelJam(iso)} WIB` : '-');
  function lihatSetoran(id) {
    const s = H.setoran.find((x) => String(x.id) === String(id)); if (!s) return;
    const langkah = [{ k: 'ok', i: 'kirim', t: 'Dikirim', d: jamLengkap(s.dikirim_pada) + (s.tepat_waktu ? ' · tepat waktu' : ' · setelah batas ' + labelBatas()) }];
    if (s.status === 'menunggu') langkah.push({ k: 'tunggu', i: 'jam', t: 'Menunggu pemeriksaan admin', d: 'Masih bisa dibatalkan selama belum diperiksa' });
    else langkah.push({ k: s.status === 'disetujui' ? 'ok' : 'ulang', i: s.status === 'disetujui' ? 'centang' : 'ulang', t: s.status === 'disetujui' ? 'Disetujui' : 'Diminta mengulang', d: jamLengkap(s.diperiksa_pada) + (s.diperiksa_nama ? ' · oleh ' + esc(s.diperiksa_nama) : '') });
    const inf = H.infaq.find((i) => i.tanggal === s.tanggal);
    const rek = H.rekaman && H.rekaman.files.find((f) => f.path === s.audio_path);
    const badan = `<div class="hf-detail-judul"><div><b>${esc(s.label)}</b><small>${s.jumlah_ayat} ayat · ${esc(labelTgl(s.tanggal))}</small></div><div style="display:flex;gap:4px;flex-wrap:wrap">${chipStatus(s)}${chipWaktu(s)}</div></div>
      <ol class="hf-linimasa">${langkah.map((l) => `<li class="${l.k}"><span>${ik(l.i)}</span><div><b>${l.t}</b><small>${l.d}</small></div></li>`).join('')}</ol>
      <dl class="hf-ringkas lebar">
        <dt>Ayat awal</dt><dd>${esc(labelAyat(s.awal))}</dd><dt>Ayat akhir</dt><dd>${esc(labelAyat(s.akhir))}</dd>
        <dt>Durasi rekaman</dt><dd>${s.audio_durasi ? durasi(s.audio_durasi) : '-'}${rek ? ' · ' + ukuran(rek.size) : ''}</dd>
        ${s.catatan ? `<dt>Catatan Anda</dt><dd>${esc(s.catatan)}</dd>` : ''}
        ${s.alasan ? `<dt>Catatan admin</dt><dd style="color:${s.status === 'ulangi' ? '#b91c1c' : 'inherit'}">${esc(s.alasan)}</dd>` : ''}
        ${s.untuk_utang ? '<dt>Jenis</dt><dd>Setoran tambahan untuk menebus utang</dd>' : `<dt>Utang hari itu</dt><dd>${inf ? chipUtang(inf) : 'Tidak ada'}</dd>`}
      </dl>
      ${adaTitik(s.id) ? `<div class="hf-pesan info" data-titik-info style="margin:0 0 10px;align-items:center">${ik('pesan')}<span style="flex:1">Admin menandai ${H.titikAda.get(String(s.id))} kata yang perlu diperbaiki. Koreksi terhapus setelah ditutup.</span><button class="hf-btn kecil hf-btn-kom" data-hf="titik" data-id="${s.id}">Lihat<i class="titik" aria-hidden="true"></i></button></div>` : ''}
      ${adaKomentar(s.id) ? `<div class="hf-pesan info" style="margin:0 0 10px;align-items:center">${ik('pesan')}<span style="flex:1">Admin meninggalkan komentar untuk setoran ini. Hanya dapat dibuka sekali.</span><button class="hf-btn kecil hf-btn-kom" data-hf="komentar" data-id="${s.id}">Buka<i class="titik" aria-hidden="true"></i></button></div>` : ''}
      <div class="hf-aksi">${s.audio_path && !s.audio_dihapus ? `<button class="hf-btn kecil" data-hf="dengar" data-path="${esc(s.audio_path)}">${ik('putar')}Dengarkan rekaman</button>` : '<span class="hf-ket" style="margin:0">Rekaman sudah dihapus.</span>'}</div>`;
    const kaki = `${s.status === 'menunggu' ? `<button class="hf-btn merah" data-d="batal">${ik('sampah')}Batalkan setoran</button>` : ''}${bisaSetorUlang(s) ? `<button class="hf-btn utama" data-d="ulang">${ik('mik')}Setor ulang</button>` : ''}<button class="hf-btn" data-d="wa">${ik('wa')}WhatsApp</button><button class="hf-btn" data-tutup>Tutup</button>`;
    const d = dialog('Detail setoran', badan, kaki);
    d.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-d],[data-hf="dengar"],[data-hf="komentar"],[data-hf="titik"]'); if (!b) return;
      if (b.dataset.hf === 'titik') return bukaTitik(b.dataset.id, b);
      if (b.dataset.hf === 'komentar') { const p = b.closest('.hf-pesan'); await bukaKomentar(b.dataset.id, b); if (p) p.remove(); return; }
      if (b.dataset.hf === 'dengar') return putarRekaman(b);
      if (b.dataset.d === 'wa') return bukaWa(s);
      if (b.dataset.d === 'ulang') { d.paksaTutup(); return bukaSetor(rentangDari(s)); }
      if (b.dataset.d === 'batal') { if (await batalSetoran(s.id)) d.paksaTutup(); }
    });
  }
  function pindahTab(k) {
    H.tab = k;
    H.el.querySelectorAll('[data-hf-tab]').forEach((x) => x.classList.toggle('on', x.dataset.hfTab === k));
    gambarIsi();
    const t = H.el.querySelector('.hf-tab'); if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  /** Rekaman diputar di pop up (tombol silang di pojok), tidak membuat daftar riwayat bergeser. */
  async function dengarPopup(b) {
    const s = H.setoran.find((x) => String(x.id) === String(b.dataset.id));
    b.disabled = true;
    try {
      const { data, error } = await sb().storage.from(BUCKET).createSignedUrl(b.dataset.path, 900);
      if (error || !data) throw error || new Error('Rekaman tidak ditemukan');
      const d = dialog(s ? s.label : 'Rekaman setoran', `<div class="hf-ket" style="margin:0 0 4px">${s ? `${esc(labelTgl(s.tanggal, true))} · ${s.jumlah_ayat} ayat${s.diperiksa_nama ? ' · diperiksa ' + esc(s.diperiksa_nama) : ''}` : ''}</div><div data-pm></div>`, null);
      d.badan.querySelector('[data-pm]').appendChild(pemutarAudio(data.signedUrl, { otomatis: true, detik: s && s.audio_durasi }));
    } catch (er) { peringatan('Rekaman tidak bisa diputar', /not.?found|404/i.test(pesanGalat(er)) ? 'Rekaman sudah dihapus.' : pesanGalat(er), 'error'); }
    b.disabled = false;
  }
  async function putarRekaman(b) {
    const path = b.dataset.path;
    b.disabled = true;
    try {
      const { data, error } = await sb().storage.from(BUCKET).createSignedUrl(path, 900);
      if (error || !data) throw error || new Error('Rekaman tidak ditemukan');
      const pm = pemutarAudio(data.signedUrl, { otomatis: true });
      const baris = b.closest('.hf-baris[data-setoran]');
      if (baris) { b.remove(); pm.style.flex = '1 0 100%'; pm.style.marginTop = '2px'; baris.appendChild(pm); }
      else b.replaceWith(pm);
      const sI = b.dataset.hfIkuti && H.kartuS && H.kartuS.get(String(b.dataset.hfIkuti));
      if (sI) pasangIkuti(sI, pm, data.signedUrl);
      // tebusan: ayat beserta kata yang berjalan mengikuti suara, seperti di Periksa setoran
      const tI = b.dataset.hfIkutiT && (H.tebusanAdmin || []).find((x) => String(x.id) === String(b.dataset.hfIkutiT));
      if (tI && tI.awal && tI.akhir) {
        const baris = pm.closest('.hf-baris'); if (baris) { baris.style.flexWrap = 'wrap'; pm.style.flex = '1 0 100%'; }
        pasangIkuti({ id: 'tb' + tI.id, awal: tI.awal, akhir: tI.akhir, label: tI.label, audio_path: tI.audio_path, audio_durasi: tI.audio_durasi, user_id: tI.user_id }, pm, data.signedUrl, { baca: true, rincian: tI.rincian });
      }
    } catch (er) { b.disabled = false; peringatan('Rekaman tidak bisa diputar', /not.?found|404/i.test(pesanGalat(er)) ? 'Rekaman sudah dihapus.' : pesanGalat(er), 'error'); }
  }


  /* =====================================================================
   * DASHBOARD PESERTA: notifikasi angka + suara, rekaman (batas 3 MB),
   * pencapaian (grafik animasi), ulasan & saran
   * ===================================================================== */
  const BATAS_REKAMAN = 3 * 1024 * 1024, LABEL_BATAS = '3 MB';
  const TOTAL_AYAT = 6236;
  const SUARA = {   // suara notifikasi yang sama dengan fitur setoran (disetujui / ditolak)
    disetujui: 'https://ia601403.us.archive.org/23/items/mixkit-page-forward-single-chime-1107/mixkit-page-forward-single-chime-1107.wav',
    ulangi: 'https://ia600708.us.archive.org/26/items/upload-drive/mixkit-software-interface-back-2575.wav'
  };
  const ukuran = (b) => (b >= 1048576 ? (b / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' MB' : Math.max(b ? 1 : 0, Math.round(b / 1024)).toLocaleString('id-ID') + ' KB');
  const halaman = (p) => String(O.beranda || 'https://www.kekalquran.com/').replace(/\/?$/, '/') + 'p/' + p + '.html';
  const kurangGerak = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);


  /* =====================================================================
   * Pemutar rekaman: gelombang suara asli, progres berjalan, geser untuk mencari
   * ===================================================================== */
  const PM_BATANG = 56;
  const pmPuncak = new Map();
  async function pmHitungPuncak(src) {
    if (pmPuncak.has(src)) return pmPuncak.get(src);
    const janji = (async () => {
      const buf = await (await fetch(src)).arrayBuffer();
      const AC = window.AudioContext || window.webkitAudioContext, c = new AC();
      let a;
      try { a = await new Promise((ok, no) => { const p = c.decodeAudioData(buf, ok, no); if (p && p.then) p.then(ok, no); }); }
      finally { try { c.close(); } catch (e) {} }
      const d = a.getChannelData(0), per = Math.max(1, Math.floor(d.length / PM_BATANG)), v = [];
      for (let b = 0; b < PM_BATANG; b++) { let t = 0; for (let i = b * per; i < (b + 1) * per && i < d.length; i += 4) t += d[i] * d[i]; v.push(Math.sqrt(t / (per / 4))); }
      const m = Math.max(...v) || 1;
      return { h: v.map((x) => Math.max(0.12, Math.min(1, Math.pow(x / m, 0.7)))), detik: a.duration };
    })();
    pmPuncak.set(src, janji);
    janji.catch(() => pmPuncak.delete(src));
    return janji;
  }
  /** o: { detik (durasi cadangan), otomatis (langsung diputar) } */
  function pemutarAudio(src, o) {
    o = o || {};
    const el = document.createElement('div'); el.className = 'hf-pemutar';
    el.innerHTML = `<button type="button" class="hf-pm-putar" aria-label="Putar rekaman"><svg class="cincin" viewBox="0 0 58 58" aria-hidden="true"><defs><linearGradient id="hf-pm-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><circle class="jalur" cx="29" cy="29" r="26"/><circle class="isi" cx="29" cy="29" r="26"/></svg><span class="ikon">${ik('putar')}</span></button>
      <div class="hf-pm-tengah"><div class="hf-pm-gel muat" role="slider" tabindex="0" aria-label="Posisi rekaman" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${Array.from({ length: PM_BATANG }, (_, j) => `<i style="--j:${j};--h:${(0.18 + 0.1 * Math.abs(Math.sin(j * 0.7))).toFixed(2)}"></i>`).join('')}<span class="pm-kepala"></span></div>
      <div class="hf-pm-waktu"><span class="kini">0:00</span><span class="total">${o.detik ? durasi(o.detik) : '–:––'}</span></div></div>
      <button type="button" class="hf-pm-laju" title="Kecepatan putar">1×</button>
      <audio preload="metadata"></audio>`;
    const a = el.querySelector('audio'), bt = el.querySelector('.hf-pm-putar'), gel = el.querySelector('.hf-pm-gel');
    const bar = Array.from(gel.querySelectorAll('i')), kepala = gel.querySelector('.pm-kepala'), cincin = el.querySelector('.cincin .isi');
    const kini = el.querySelector('.kini'), total = el.querySelector('.total'), laju = el.querySelector('.hf-pm-laju');
    let dur = o.detik || 0, raf = 0, terakhir = -1;
    const durasiAsli = () => (isFinite(a.duration) && a.duration > 0 ? a.duration : dur);
    const lukis = () => {
      const D = durasiAsli(), p = D ? Math.min(1, a.currentTime / D) : 0, n = Math.floor(p * PM_BATANG);
      if (n !== terakhir) {
        bar.forEach((b, i) => { b.classList.toggle('lalu', i < n); b.classList.toggle('kini', i === n && p > 0 && p < 1); b.classList.toggle('dekat', Math.abs(i - n) <= 2); });
        terakhir = n;
      }
      kepala.style.left = (p * 100).toFixed(2) + '%';
      cincin.style.strokeDashoffset = (163.4 * (1 - p)).toFixed(1);
      kini.textContent = durasi(a.currentTime || 0);
      gel.setAttribute('aria-valuenow', Math.round(p * 100));
    };
    let tLukis = 0;   // ±20 kali/detik cukup halus dan jauh lebih hemat daya daripada tiap bingkai
    const putaran = (t) => { if (!t || t - tLukis > 48) { tLukis = t || 0; lukis(); } if (!a.paused) raf = requestAnimationFrame(putaran); };
    const ikon = () => { bt.querySelector('.ikon').innerHTML = ik(a.paused ? 'putar' : 'jeda'); bt.setAttribute('aria-label', a.paused ? 'Putar rekaman' : 'Jeda'); el.classList.toggle('main', !a.paused); bt.classList.toggle('main', !a.paused); };
    a.addEventListener('play', () => { el.classList.remove('selesai'); ikon(); cancelAnimationFrame(raf); putaran(); });
    a.addEventListener('pause', () => { ikon(); lukis(); });
    a.addEventListener('ended', () => { ikon(); lukis(); el.classList.add('selesai'); });
    a.addEventListener('seeked', lukis);
    // rekaman MediaRecorder (webm) sering tanpa durasi → minta browser menghitungnya
    a.addEventListener('loadedmetadata', () => {
      if (a.duration === Infinity) { const kembali = () => { if (isFinite(a.duration)) { a.removeEventListener('durationchange', kembali); a.currentTime = 0; total.textContent = durasi(a.duration); } }; a.addEventListener('durationchange', kembali); a.currentTime = 1e101; }
      else if (isFinite(a.duration)) total.textContent = durasi(a.duration);
    });
    bt.addEventListener('click', () => { if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } else a.pause(); });
    const LAJU = [1, 1.25, 1.5, 0.75];
    laju.addEventListener('click', () => { const i = (LAJU.indexOf(a.playbackRate) + 1) % LAJU.length; a.playbackRate = LAJU[i]; laju.textContent = String(LAJU[i]).replace('.', ',') + '×'; });
    const keRasio = (x) => { const r = gel.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (x - r.left) / r.width)); const D = durasiAsli(); if (D) { a.currentTime = p * D; lukis(); } };
    gel.addEventListener('pointerdown', (e) => { keRasio(e.clientX); try { gel.setPointerCapture(e.pointerId); } catch (er) {} const gerak = (ev) => keRasio(ev.clientX); const lepas = () => { gel.removeEventListener('pointermove', gerak); gel.removeEventListener('pointerup', lepas); gel.removeEventListener('pointercancel', lepas); }; gel.addEventListener('pointermove', gerak); gel.addEventListener('pointerup', lepas); gel.addEventListener('pointercancel', lepas); });
    gel.addEventListener('keydown', (e) => { const D = durasiAsli(); if (!D) return; if (e.key === 'ArrowRight') { a.currentTime = Math.min(D, a.currentTime + 5); e.preventDefault(); } else if (e.key === 'ArrowLeft') { a.currentTime = Math.max(0, a.currentTime - 5); e.preventDefault(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); bt.click(); } });
    a.src = src;
    pmHitungPuncak(src).then((r) => {
      if (!dur && r.detik) { dur = r.detik; if (!isFinite(a.duration)) total.textContent = durasi(dur); }
      gel.classList.remove('muat');
      requestAnimationFrame(() => bar.forEach((b, i) => b.style.setProperty('--h', r.h[i].toFixed(3))));
    }).catch(() => { gel.classList.remove('muat'); bar.forEach((b, i) => b.style.setProperty('--h', (0.3 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45))).toFixed(2))); });
    if (o.otomatis) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }
    return el;
  }

  /* =====================================================================
   * Lencana: kartu 3D, confetti, bagikan
   * ===================================================================== */
  const WARNA_LENCANA = {
    mik: ['#fb7185', '#be123c'], centang: ['#34d399', '#047857'], api: ['#fb923c', '#c2410c'],
    buku: ['#2dd4bf', '#0f766e'], bintang: ['#fcd34d', '#b45309'], piala: ['#a78bfa', '#6d28d9']
  };
  /** Ornamen geometris bintang-6 (seamless) — petak 60 × 103,92. */
  function polaOrnamen(id, warna, tebal, alfa) {
    const w = 60, h = 60 * Math.sqrt(3), titik = [], jalur = [];
    for (let y = -1; y <= 2; y++) for (let x = -1; x <= 2; x++) { titik.push([x * w, y * h]); titik.push([x * w + w / 2, y * h + h / 2]); }
    const f = (n) => n.toFixed(2);
    titik.forEach(([cx, cy]) => {
      // bintang 6 (12 titik)
      let d = '';
      for (let k = 0; k < 12; k++) { const r = k % 2 ? 10.4 : 18, t = Math.PI / 6 * k; d += (k ? 'L' : 'M') + f(cx + r * Math.cos(t)) + ' ' + f(cy + r * Math.sin(t)); }
      jalur.push(d + 'Z');
      // garis penghubung ujung bintang ke bintang tetangga
      for (let k = 0; k < 6; k++) { const t = Math.PI / 3 * k, c = Math.cos(t), sn = Math.sin(t); jalur.push(`M${f(cx + 18 * c)} ${f(cy + 18 * sn)}L${f(cx + 30 * c)} ${f(cy + 30 * sn)}`); }
      // segi enam kecil di pusat segitiga
      for (let k = 0; k < 2; k++) {
        const t0 = Math.PI / 6 + Math.PI * k, px = cx + 34.64 * Math.cos(t0), py = cy + 34.64 * Math.sin(t0);
        let e = ''; for (let q = 0; q < 6; q++) { const t = Math.PI / 3 * q; e += (q ? 'L' : 'M') + f(px + 8 * Math.cos(t)) + ' ' + f(py + 8 * Math.sin(t)); }
        jalur.push(e + 'Z');
      }
    });
    return `<pattern id="${id}" width="${w}" height="${f(h)}" patternUnits="userSpaceOnUse"><path d="${jalur.join('')}" fill="none" stroke="${warna}" stroke-width="${tebal}" stroke-opacity="${alfa}" stroke-linejoin="round"/></pattern>`;
  }
  /** Segi enam sama sisi (ujung di atas) dengan sudut membulat. */
  function hexBulat(cx, cy, R, rc) {
    const v = Array.from({ length: 6 }, (_, k) => { const t = Math.PI / 3 * k - Math.PI / 2; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
    const f = (p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2);
    let d = '';
    v.forEach((p, i) => {
      const a = v[(i + 5) % 6], b = v[(i + 1) % 6], u = rc / R;   // panjang sisi = R
      d += (i ? 'L' : 'M') + f([p[0] + (a[0] - p[0]) * u, p[1] + (a[1] - p[1]) * u]) + 'Q' + f(p) + ' ' + f([p[0] + (b[0] - p[0]) * u, p[1] + (b[1] - p[1]) * u]);
    });
    return d + 'Z';
  }
  const MD = { w: 240, h: 276, cx: 120, cy: 138, luar: 134, alur: 127, dalam: 121 };
  const hexMasker = (R, rc) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MD.w} ${MD.h}"><path d="${hexBulat(MD.cx, MD.cy, R, rc)}"/></svg>`)}")`;
  /** Teks yang dipastikan muat di dalam medali (dipadatkan bila terlalu panjang). */
  function teksMuat(t, y, uk, maks, atr) {
    const lebar = String(t).length * uk * 0.56;
    return `<text x="${MD.cx}" y="${y}" text-anchor="middle" font-size="${uk}"${lebar > maks ? ` textLength="${maks}" lengthAdjust="spacingAndGlyphs"` : ''} ${atr}>${esc(t)}</text>`;
  }
  /** belakang: sisi belakang; bagian 'dalam': hanya bidang tengah (lapisan kubah 3D). */
  function svgMedali(l, belakang, bagian) {
    const [w1, w2] = WARNA_LENCANA[l.i] || WARNA_LENCANA.bintang, id = 'm' + Math.random().toString(36).slice(2, 7);
    const { cx, cy } = MD, P = (R, rc) => hexBulat(cx, cy, R, rc);
    const ikon = IKON[l.i] || '';
    const huruf = "system-ui,-apple-system,'Segoe UI',sans-serif";
    const isi = belakang
      ? `${teksMuat('LENCANA DIRAIH', 98, 8.5, 120, `font-family="${huruf}" font-weight="800" letter-spacing="2" fill="#f1f5f9" fill-opacity=".8"`)}
         <text x="${cx}" y="134" text-anchor="middle" font-family="Amiri,'Amiri Quran','Traditional Arabic',serif" font-size="25" fill="#fde68a">بارك الله فيكم</text>
         ${teksMuat(l.n, 163, Math.min(17, 260 / Math.max(1, l.n.length)), 150, `font-family="${huruf}" font-weight="800" fill="#ffffff"`)}
         ${teksMuat(l.k, 182, Math.min(10.5, 250 / Math.max(1, l.k.length)), 150, `font-family="${huruf}" fill="#e2e8f0" fill-opacity=".9"`)}
         <path d="M${cx - 26} 194H${cx + 26}" stroke="#fde68a" stroke-opacity=".55" stroke-width=".8"/>
         ${teksMuat('PROGRAM HAFALAN', 208, 7.5, 110, `font-family="${huruf}" font-weight="700" letter-spacing="1.6" fill="#f1f5f9" fill-opacity=".7"`)}`
      : `<circle cx="${cx}" cy="${cy}" r="50" fill="url(#${id}k)" stroke="#fef3c7" stroke-opacity=".75" stroke-width="2"/>
         <circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1" stroke-dasharray="2 4"/>
         <g transform="translate(${cx - 28} ${cy - 28}) scale(2.33)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ikon}</g>`;
    const bidang = belakang
      ? `<linearGradient id="${id}i" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#b4bac4"/><stop offset=".55" stop-color="#7b828e"/><stop offset="1" stop-color="#4b515b"/></linearGradient>`
      : `<radialGradient id="${id}i" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></radialGradient>`;
    const dalam = `<g>
        <path d="${P(MD.dalam, 17)}" fill="url(#${id}i)"/>
        <g clip-path="url(#${id}c)"><rect width="${MD.w}" height="${MD.h}" fill="url(#${id}p)"/>
          <path d="${P(MD.dalam, 17)}" fill="url(#${id}d)"/>
          <rect x="-140" y="0" width="110" height="${MD.h}" fill="url(#${id}s)" transform="rotate(18 ${cx} ${cy})"><animate attributeName="x" values="-170;320" dur="3.8s" repeatCount="indefinite"/></rect></g>
        <path d="${P(MD.dalam - 4, 14)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>
        ${isi}</g>`;
    const defs = `<defs>
      <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset=".22" stop-color="#e9c46a"/><stop offset=".5" stop-color="#9a6c16"/><stop offset=".78" stop-color="#f5d78a"/><stop offset="1" stop-color="#7a4f0c"/></linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3b2408" stop-opacity=".6"/></linearGradient>
      ${bidang}
      <radialGradient id="${id}d" cx=".38" cy=".22" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".38" stop-color="#fff" stop-opacity=".06"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
      <radialGradient id="${id}k" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="${w2}" stop-opacity=".55"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      ${polaOrnamen(id + 'p', belakang ? '#ffffff' : '#fff7d6', 0.8, belakang ? 0.13 : 0.26)}
      <clipPath id="${id}c"><path d="${P(MD.dalam, 17)}"/></clipPath></defs>`;
    if (bagian === 'dalam') return `<svg viewBox="0 0 ${MD.w} ${MD.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${dalam}</svg>`;
    return `<svg viewBox="0 0 ${MD.w} ${MD.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
      <path d="${P(MD.luar, 24)}" fill="url(#${id}r)" stroke="#4a2f06" stroke-width="1"/>
      <path d="${P(MD.luar - 1.5, 23)}" fill="none" stroke="url(#${id}b)" stroke-width="1.6"/>
      <path d="${P(MD.alur, 20)}" fill="#2a1a05" fill-opacity=".7"/>
      <path d="${P(MD.alur - 1.5, 19)}" fill="none" stroke="#fff3c4" stroke-opacity=".55" stroke-width="1"/>
      ${dalam}</svg>`;
  }
  /** Medali 3D: tebal (lapisan tepi), bidang tengah cembung (kubah), dua sisi berbeda. */
  function htmlMedali3D(l) {
    const tepi = [], warnaTepi = ['#f6dc94', '#e6c36d', '#cfa64e', '#b88a35', '#a37626', '#94681d', '#94681d', '#a37626', '#b88a35', '#cfa64e', '#e6c36d', '#f6dc94'];
    for (let i = 0; i < 12; i++) tepi.push(`<i class="tepi" style="transform:translateZ(${(-5.5 + i).toFixed(1)}px);background:${warnaTepi[i]}"></i>`);
    const [, w2] = WARNA_LENCANA[l.i] || WARNA_LENCANA.bintang;
    [6.8, 7.6, 8.4].forEach((z, j) => {
      tepi.push(`<i class="tepi d" style="transform:translateZ(${z}px);background:${w2};filter:brightness(${0.75 + j * 0.12})"></i>`);
      tepi.push(`<i class="tepi d" style="transform:translateZ(${-z}px);background:#5b616b;filter:brightness(${0.75 + j * 0.12})"></i>`);
    });
    return `<div class="putaran">${tepi.join('')}<div class="muka depan">${svgMedali(l)}</div><div class="muka kubah depan">${svgMedali(l, false, 'dalam')}</div><div class="muka belakang">${svgMedali(l, true)}</div><div class="muka kubah belakang">${svgMedali(l, true, 'dalam')}</div></div>`;
  }
  function konfeti(kanvas) {
    if (kurangGerak()) return;
    const c = kanvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const ukur = () => { kanvas.width = innerWidth * dpr; kanvas.height = innerHeight * dpr; };
    ukur();
    const W = ['#fbbf24', '#f59e0b', '#2dd4bf', '#10b981', '#f472b6', '#60a5fa', '#fde68a', '#ffffff'];
    const P = [];
    const semprot = (x, arah, n) => { for (let i = 0; i < n; i++) P.push({ x, y: innerHeight * 0.62, vx: arah * (4 + Math.random() * 9), vy: -(10 + Math.random() * 11), r: 4 + Math.random() * 5, w: W[i % W.length], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.35, bentuk: i % 3, hidup: 0 }); };
    semprot(innerWidth * 0.1, 1, 90); semprot(innerWidth * 0.9, -1, 90);
    setTimeout(() => { for (let i = 0; i < 70; i++) P.push({ x: Math.random() * innerWidth, y: -20, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, r: 3 + Math.random() * 4, w: W[i % W.length], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, bentuk: i % 3, hidup: 0 }); }, 600);
    const mulai = performance.now();
    const langkah = (t) => {
      if (!kanvas.isConnected) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va; p.hidup++;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.w; c.globalAlpha = Math.max(0, 1 - (t - mulai - 3200) / 1200);
        if (p.bentuk === 0) c.fillRect(-p.r, -p.r / 2.5, p.r * 2, p.r / 1.25);
        else if (p.bentuk === 1) { c.beginPath(); c.arc(0, 0, p.r / 1.6, 0, Math.PI * 2); c.fill(); }
        else { c.scale(1, Math.abs(Math.cos(p.a * 2))); c.fillRect(-p.r / 2, -p.r, p.r, p.r * 2); }
        c.restore();
      });
      if (t - mulai < 4400) requestAnimationFrame(langkah); else c.clearRect(0, 0, innerWidth, innerHeight);
    };
    requestAnimationFrame(langkah);
  }
  const svgKeGambar = (svg, w, h) => new Promise((ok, no) => {
    const im = new Image(); im.onload = () => ok(im); im.onerror = no;
    im.width = w; im.height = h;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${w}" height="${h}" `));
  });
  /** Kartu 1080 × 1920 (pas untuk dibagikan di WhatsApp). */
  async function gambarKartuLencana(l) {
    const W = 1080, Hh = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const c = cv.getContext('2d');
    const huruf = (getComputedStyle(H.el).fontFamily || 'system-ui, sans-serif');
    try { await Promise.all([document.fonts.load('64px Amiri'), document.fonts.load(`800 64px ${huruf}`)]); } catch (e) {}
    const [w1, w2] = WARNA_LENCANA[l.i] || WARNA_LENCANA.bintang;
    const g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#0b3b36'); g.addColorStop(0.55, '#0f2a2a'); g.addColorStop(1, '#14100a');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    const cahaya = c.createRadialGradient(W / 2, 760, 40, W / 2, 760, 700); cahaya.addColorStop(0, w1 + '55'); cahaya.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = cahaya; c.fillRect(0, 0, W, Hh);
    // ornamen seamless di seluruh latar
    const pola = await svgKeGambar(`<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg"><defs>${polaOrnamen('p', '#e9c46a', 1.6, 0.16)}<radialGradient id="m" cx=".5" cy=".42" r=".7"><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="k"><rect width="${W}" height="${Hh}" fill="url(#m)"/></mask></defs><g transform="scale(1.8)"><rect width="${W}" height="${Hh}" fill="url(#p)" mask="url(#k)"/></g></svg>`, W, Hh);
    c.drawImage(pola, 0, 0, W, Hh);
    // bingkai emas ganda
    c.strokeStyle = 'rgba(233,196,106,.85)'; c.lineWidth = 4; c.strokeRect(54, 54, W - 108, Hh - 108);
    c.strokeStyle = 'rgba(233,196,106,.45)'; c.lineWidth = 2; c.strokeRect(72, 72, W - 144, Hh - 144);
    [[54, 54], [W - 54, 54], [54, Hh - 54], [W - 54, Hh - 54]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = '#e9c46a'; c.fillRect(-13, -13, 26, 26); c.fillStyle = '#0f2a2a'; c.fillRect(-6, -6, 12, 12); c.restore(); });
    c.textAlign = 'center';
    c.fillStyle = '#fcd34d'; c.font = '700 92px Amiri, "Amiri Quran", "Traditional Arabic", serif'; c.direction = 'rtl'; c.fillText('بَارَكَ اللّٰهُ فِيكُمْ', W / 2, 222); c.direction = 'ltr';
    c.fillStyle = 'rgba(253,230,138,.85)'; c.font = `700 30px ${huruf}`; c.fillText('B A A R A K A L L A H U   F I I K U M', W / 2, 342);
    const medali = await svgKeGambar(svgMedali(l), 580, 667);
    // cahaya di belakang medali + bayangan lonjong di bawahnya (tanpa shadowBlur: di HP bayangannya ikut kotak gambar)
    const pusatY = 410 + 667 / 2, sinar = c.createRadialGradient(W / 2, pusatY, 60, W / 2, pusatY, 420);
    sinar.addColorStop(0, w1 + '70'); sinar.addColorStop(0.55, w1 + '22'); sinar.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sinar; c.fillRect(0, pusatY - 440, W, 880);
    c.save(); c.translate(W / 2, 1112); c.scale(1, 0.16);
    const lantai = c.createRadialGradient(0, 0, 0, 0, 0, 250); lantai.addColorStop(0, 'rgba(0,0,0,.7)'); lantai.addColorStop(0.6, 'rgba(0,0,0,.3)'); lantai.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = lantai; c.beginPath(); c.arc(0, 0, 250, 0, Math.PI * 2); c.fill(); c.restore();
    c.drawImage(medali, (W - 580) / 2, 410, 580, 667);
    c.fillStyle = '#fde68a'; c.font = `800 30px ${huruf}`; c.fillText('L E N C A N A   D I R A I H', W / 2, 1220);
    c.fillStyle = '#ffffff'; c.font = `800 84px ${huruf}`; c.fillText(l.n, W / 2, 1320);
    c.fillStyle = 'rgba(226,232,240,.9)'; c.font = `500 40px ${huruf}`; c.fillText(l.k, W / 2, 1390);
    const nama = (H.peserta && H.peserta.nama) || O.namaSaya || '';
    if (nama) { c.fillStyle = '#fcd34d'; c.font = `700 44px ${huruf}`; c.fillText(nama, W / 2, 1500); }
    c.strokeStyle = 'rgba(233,196,106,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 160, 1580); c.lineTo(W / 2 + 160, 1580); c.stroke();
    c.fillStyle = 'rgba(226,232,240,.85)'; c.font = `600 34px ${huruf}`; c.fillText('Program Hafalan Al-Qur’an', W / 2, 1650);
    const situs = String(O.beranda || 'https://www.kekalquran.com/').replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');
    c.fillStyle = '#e9c46a'; c.font = `800 38px ${huruf}`; c.fillText(situs, W / 2, 1710);
    return new Promise((ok) => cv.toBlob(ok, 'image/png'));
  }
  async function bagikanLencana(l, tombol) {
    const asal = tombol.innerHTML;
    tombol.disabled = true; tombol.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Menyiapkan kartu…';
    const situs = String(O.beranda || 'https://www.kekalquran.com/');
    const teks = `Alhamdulillah, saya meraih lencana "${l.n}" (${l.k}) di Program Hafalan Al-Qur’an. Yuk ikut menghafal bersama: ${situs}`;
    try {
      const blob = await gambarKartuLencana(l);
      const berkas = new File([blob], `lencana-${l.n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [berkas] })) {
        try { await navigator.share({ files: [berkas], text: teks }); } catch (e) { if (e && e.name !== 'AbortError') throw e; }
      } else {
        // komputer: kartu diunduh, lalu WhatsApp dibuka dengan teks ucapan
        const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = berkas.name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4000);
        window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank', 'noopener');
        toast('Kartu lencana tersimpan · lampirkan gambarnya di WhatsApp');
      }
    } catch (e) { peringatan('Kartu belum bisa dibagikan', pesanGalat(e), 'error'); }
    tombol.disabled = false; tombol.innerHTML = asal;
  }
  function bukaLencana(l) {
    const ok = l.v >= l.t;
    const m = document.createElement('div'); m.className = 'hf-medali-layar' + (ok ? '' : ' kunci');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Lencana ' + l.n);
    m.innerHTML = `${ok ? '<canvas class="konfeti"></canvas>' : ''}<button type="button" class="tutup" aria-label="Tutup">${ik('tutup')}</button>
      <div class="panggung" style="--w1:${(WARNA_LENCANA[l.i] || WARNA_LENCANA.bintang)[0]}"><div class="cahaya"></div><div class="bayang"></div>${htmlMedali3D(l)}</div>
      <div class="teks">${ok ? `<em>بَارَكَ اللّٰهُ فِيكُمْ</em><h2>Baarakallahu fiikum!</h2><p>Selamat, Anda meraih lencana <b>${esc(l.n)}</b>. ${esc(l.k)}. Semoga Allah mudahkan menjaga hafalan hingga khatam.</p>`
        : `<h2>${esc(l.n)}</h2><p>${esc(l.k)}. Sedikit lagi, teruskan setoran harian Anda.</p><div class="progres"><i style="width:${Math.min(100, l.v / l.t * 100).toFixed(0)}%"></i></div><p><b>${Math.min(l.v, l.t)} / ${l.t}</b></p>`}</div>
      ${ok ? `<div class="aksi"><button type="button" class="bagi">${ik('wa')}Bagikan ke WhatsApp</button><small>Kartu lencana dibuat sebagai gambar untuk dibagikan</small></div>` : ''}`;
    (lapisan() || document.body).appendChild(m);
    const tutup = () => { m.classList.add('keluar'); document.removeEventListener('keydown', esc_); setTimeout(() => m.remove(), 240); };
    const esc_ = (e) => { if (e.key === 'Escape') tutup(); };
    document.addEventListener('keydown', esc_);
    m.querySelector('.tutup').addEventListener('click', tutup);
    m.addEventListener('click', (e) => { if (e.target === m) tutup(); });
    const pt = m.querySelector('.putaran');
    pt.style.setProperty('--hex', hexMasker(MD.luar, 24)); pt.style.setProperty('--hexd', hexMasker(MD.dalam, 17));
    pt.addEventListener('animationend', (e) => { if (e.animationName === 'hf-ml-putar') pt.classList.add('goyang'); });
    // seret untuk memutar medali
    const pg = m.querySelector('.panggung'); let x0 = 0, sudut = 0, seret = false;
    pg.addEventListener('pointerdown', (e) => { seret = true; x0 = e.clientX; pt.classList.remove('goyang'); pt.style.animation = 'none'; pt.style.transition = 'none'; try { pg.setPointerCapture(e.pointerId); } catch (er) {} });
    pg.addEventListener('pointermove', (e) => { if (!seret) return; sudut = (e.clientX - x0) * 0.8; pt.style.transform = `rotateY(${sudut}deg)`; });
    const lepas = () => { if (!seret) return; seret = false; const ke = Math.round(sudut / 360) * 360; pt.style.transition = 'transform .9s cubic-bezier(.2,.9,.3,1.2)'; pt.style.transform = `rotateY(${ke}deg)`; setTimeout(() => { pt.style.transition = ''; pt.style.transform = ''; pt.style.animation = ''; pt.classList.add('goyang'); }, 950); };
    pg.addEventListener('pointerup', lepas); pg.addEventListener('pointercancel', lepas);
    if (ok) { konfeti(m.querySelector('.konfeti')); try { bunyi('disetujui'); } catch (e) {} }
    const b = m.querySelector('.bagi'); if (b) b.addEventListener('click', () => bagikanLencana(l, b));
    m.querySelector('.tutup').focus();
  }

  /* ---------- animasi ---------- */
  function jalankan(el) {
    if (!el) return;
    el.classList.remove('hf-jalan'); void el.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('hf-jalan')));
  }
  function animasiAngka(root) {
    const kurang = kurangGerak();
    root.querySelectorAll('[data-hitung]').forEach((el) => {
      const akhir = parseFloat(el.dataset.hitung) || 0, des = +(el.dataset.des || 0), akh = el.dataset.akhiran || '';
      const tulis = (v) => { el.textContent = v.toLocaleString('id-ID', { minimumFractionDigits: des, maximumFractionDigits: des }) + akh; };
      if (kurang || !akhir) return tulis(akhir);
      const t0 = performance.now(), lama = 1200;
      const langkah = (t) => { const p = Math.min(1, (t - t0) / lama); tulis(akhir * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(langkah); };
      tulis(0); requestAnimationFrame(langkah);
    });
  }

  /* ---------- suara ---------- */
  const suaraCache = {};
  let suaraTerakhir = 0;
  const audioSuara = (src) => suaraCache[src] || (suaraCache[src] = Object.assign(new Audio(src), { preload: 'auto' }));
  function bunyi(jenis) {
    if (O.bunyi) { try { O.bunyi(jenis); } catch (e) {} return; }
    if (!O.mushafSaja) return;   // di Kekal Studio suara sudah dibunyikan lonceng notifikasi
    if (Date.now() - suaraTerakhir < 1500) return;
    suaraTerakhir = Date.now();
    try {
      const a = audioSuara(SUARA[jenis] || SUARA.disetujui);
      a.pause(); a.currentTime = 0; a.muted = false; a.volume = 0.9;
      const p = a.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  /** Browser hanya mengizinkan suara setelah ada interaksi; siapkan audio pada sentuhan pertama. */
  function bukaKunciSuara() {
    if (window.__hfSuaraSiap) return; window.__hfSuaraSiap = true;
    const buka = () => {
      document.removeEventListener('pointerdown', buka, true); document.removeEventListener('keydown', buka, true);
      Object.values(SUARA).forEach((src) => {
        try { const a = audioSuara(src); a.muted = true; const p = a.play(); if (p && p.then) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; }); } catch (e) {}
      });
    };
    document.addEventListener('pointerdown', buka, true); document.addEventListener('keydown', buka, true);
  }

  /* ---------- hasil pemeriksaan yang belum dilihat ---------- */
  const kunciDilihat = () => 'hf_dilihat_' + O.userId;
  function bacaDilihat() { try { return JSON.parse(localStorage.getItem(kunciDilihat()) || 'null'); } catch (e) { return null; } }
  function simpanDilihat(m) { try { localStorage.setItem(kunciDilihat(), JSON.stringify(m)); } catch (e) {} }
  const sudahDiperiksa = (s) => s.status === 'disetujui' || s.status === 'ulangi';
  function setoranBaru() {
    if (!H || !O.userId || !H.peserta) return [];
    let m = bacaDilihat();
    if (!m) {   // pertama kali di perangkat ini: anggap semua yang lama sudah dilihat
      m = {}; H.setoran.forEach((s) => { if (sudahDiperiksa(s)) m[s.id] = s.status; }); simpanDilihat(m); return [];
    }
    return H.setoran.filter((s) => sudahDiperiksa(s) && m[s.id] !== s.status);
  }
  function tandaiDilihat() {
    if (!H || !O.userId) return;
    const m = {};
    H.setoran.forEach((s) => { if (sudahDiperiksa(s)) m[s.id] = s.status; });
    simpanDilihat(m);
    perbaruiAngkaTab();
  }
  function angkaTab(k) {
    if (k === 'periksa') return H.jmlTunggu || 0;
    if (k === 'rekap') return H.jmlTebusTunggu || 0;
    if (k === 'riwayat') return setoranBaru().length;
    if (k === 'ulasan' && H.adalahAdmin) return H.jmlUlasan || 0;
    return 0;
  }
  const htmlAngka = (n, k, pop) => (n ? `<span class="angka${k === 'riwayat' ? ' baru' : ''}${pop ? ' pop' : ''}">${n > 99 ? '99+' : n}</span>` : '');
  function perbaruiAngkaTab() {
    if (!H) return;
    H.el.querySelectorAll('[data-hf-tab]').forEach((b) => {
      const k = b.dataset.hfTab, n = angkaTab(k), a = b.querySelector('.angka');
      if (!n) { if (a) a.remove(); return; }
      const t = n > 99 ? '99+' : String(n);
      if (!a) b.insertAdjacentHTML('beforeend', htmlAngka(n, k, true));
      else if (a.textContent !== t) { a.textContent = t; a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); }
    });
    const baru = adminMurni() ? (H.jmlTunggu || 0) + (H.jmlTebusTunggu || 0) : setoranBaru().length;
    if (H.jmlBaruLama !== baru) {
      H.jmlBaruLama = baru;
      try { window.dispatchEvent(new CustomEvent('kekal-hafalan-angka', { detail: { baru } })); } catch (e) {}
    }
  }
  /** Dipanggil setelah data dimuat ulang: setoran yang berubah dari menunggu → diperiksa diumumkan. */
  function umumkanHasil(lama) {
    if (!H) return;
    const hasil = H.setoran.filter((s) => lama[s.id] === 'menunggu' && sudahDiperiksa(s));
    perbaruiAngkaTab();
    if (!hasil.length) return;
    const ul = hasil.find((s) => s.status === 'ulangi');
    bunyi(ul ? 'ulangi' : 'disetujui');
    kabar(ul || hasil[0], hasil.length);
  }
  function tampilKabar(kelas, ikon, judul, teks, labelLihat, aksi) {
    document.querySelectorAll('.hf-kabar').forEach((x) => x.remove());
    const d = document.createElement('div');
    d.className = 'hf-kabar ' + kelas; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="bulat">${ik(ikon)}</div><div class="isi"><b>${judul}</b><small>${teks}</small></div><button type="button" class="lihat">${esc(labelLihat)}</button><button type="button" class="x" aria-label="Tutup">${ik('tutup')}</button><i class="garis"></i>`;
    lapisan().appendChild(d);
    let habis = setTimeout(() => tutup(), 8000);
    const tutup = () => { clearTimeout(habis); d.classList.add('keluar'); setTimeout(() => d.remove(), 260); };
    d.addEventListener('mouseenter', () => { clearTimeout(habis); d.classList.add('tahan'); });
    d.addEventListener('mouseleave', () => { d.classList.remove('tahan'); habis = setTimeout(() => tutup(), 3000); });
    d.querySelector('.x').onclick = tutup;
    d.querySelector('.lihat').onclick = () => { tutup(); aksi(); };
  }
  /** notifikasi sistem (pojok layar / panel HP) saat kekalquran.com terbuka tapi tidak sedang dilihat */
  function notifSistem(judul, teks, aksi, tag) {
    try {
      if (!window.Notification || Notification.permission !== 'granted') return;
      if (document.visibilityState === 'visible' && document.hasFocus && document.hasFocus()) return;
      const n = new Notification(judul, { body: teks, tag: tag || 'kekal-hafalan', renotify: true, icon: 'https://kekaldesainer.github.io/kekal-assets/kekalquran-ikon-192.png', badge: 'https://kekaldesainer.github.io/kekal-assets/kekalquran-ikon-48.png' });
      n.onclick = () => { try { window.focus(); } catch (e) {} n.close(); if (aksi) setTimeout(aksi, 150); };
    } catch (e) {}
  }
  function kartuNotif() {
    if (!window.Notification || H.adalahAdmin) return '';
    const izin = Notification.permission;
    let tutup = ''; try { tutup = localStorage.getItem('hf-notif-tutup') || ''; } catch (e) {}
    if (izin === 'granted' || tutup === izin) return '';
    if (izin === 'denied') return `<div class="hf-notif-kartu mati"><span class="ik">${ik('lonceng')}</span><div class="isi"><b>Notifikasi diblokir browser</b><p>Untuk menerima kabar hasil setoran saat membuka tab lain, izinkan notifikasi lewat ikon gembok di samping alamat kekalquran.com, lalu muat ulang halaman.</p></div><button type="button" class="hf-x-kecil" data-hf="notif-nanti" aria-label="Tutup">${ik('tutup')}</button></div>`;
    return `<div class="hf-notif-kartu"><span class="ik">${ik('lonceng')}</span><div class="isi"><b>Aktifkan notifikasi</b><p>Dapatkan pemberitahuan lengkap dengan suara saat setoran diperiksa, ada komentar admin, giliran antrean tiba, atau batas setor hampir habis, meski Anda sedang membuka tab lain.</p>
      <div class="hf-aksi"><button type="button" class="hf-btn utama kecil" data-hf="notif-izin">${ik('lonceng')}Aktifkan</button><button type="button" class="hf-btn kecil" data-hf="notif-nanti">Nanti saja</button></div></div></div>`;
  }
  function kabar(s, n) {
    const ok = s.status === 'disetujui';
    notifSistem(ok ? 'Setoran disetujui' + (n > 1 ? ` (+${n - 1})` : '') : 'Setoran perlu diulang', s.label + (!ok && s.alasan ? ' · ' + s.alasan : ok ? (adaKomentar(s.id) ? ' · Ada komentar dari admin' : ' · Barakallahu fiik') : ''), () => bukaRiwayat(s.id), 'kekal-hasil');
    tampilKabar(ok ? 'ok' : 'ulang', ok ? 'centang' : 'ulang', (ok ? 'Setoran disetujui' : 'Setoran perlu diulang') + (n > 1 ? ` <span>+${n - 1}</span>` : ''),
      esc(s.label) + (!ok && s.alasan ? ' · ' + esc(s.alasan) : ok ? (adaKomentar(s.id) ? ' · Ada komentar dari admin' : ' · Barakallahu fiik') : ''), ok && adaKomentar(s.id) ? 'Buka komentar' : 'Lihat', () => (ok && adaKomentar(s.id) ? bukaKomentar(s.id) : bukaRiwayat(s.id)));
  }
  function bukaRiwayat(id) {
    if (!H) return;
    if (mushafSaja()) { if (!O.keProgram) return; O.keProgram(); }
    fokusSetoran(id, 'hafalan_status');
  }

  /* ---------- rekaman: kapasitas & hapus ---------- */
  async function muatRekaman() {
    if (!H || !O.userId) return null;
    try {
      const { data, error } = await sb().storage.from(BUCKET).list(O.userId, { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
      if (error) throw error;
      if (!H) return null;
      const peta = {}; H.setoran.forEach((s) => { if (s.audio_path) peta[s.audio_path] = s; });
      const petaT = {}; (H.tebusan || []).forEach((t) => { if (t.audio_path) petaT[t.audio_path] = t; });
      const files = (data || []).filter((f) => f && f.name && f.id !== null && f.name[0] !== '.').map((f) => {
        const path = O.userId + '/' + f.name;
        return { path, name: f.name, size: Number((f.metadata && f.metadata.size) || 0), waktu: f.created_at || f.updated_at || '', setoran: peta[path] || null, tebus: petaT[path] || (/^tebus-/.test(f.name) ? { label: '' } : null) };
      });
      H.rekaman = { files, total: files.reduce((a, f) => a + f.size, 0), galat: null };
    } catch (e) { if (H) H.rekaman = { files: [], total: 0, galat: pesanGalat(e) }; }
    return H && H.rekaman;
  }
  const warnaRek = (p) => (p >= 0.9 ? 'merah' : p >= 0.7 ? 'kuning' : 'hijau');
  function htmlKapasitas(r) {
    const p = r.total / BATAS_REKAMAN;
    return `<div class="hf-kapasitas ${warnaRek(p)}"><div class="atas"><b>${ukuran(r.total)}</b><span>dari ${LABEL_BATAS} · ${r.files.length} rekaman</span><em>${Math.round(p * 100)}%</em></div>
      <div class="jalur"><i style="--lebar:${Math.min(100, p * 100).toFixed(1)}%"></i></div></div>`;
  }
  function kartuRekaman() {
    const r = H.rekaman, kepala = (p) => `<div class="hf-sk-atas"><span class="ikon">${ik('simpan')}</span><div class="jd"><b>Penyimpanan rekaman</b><small>Batas ${LABEL_BATAS} per peserta · terhapus otomatis setelah ${H.cfg.simpan_rekaman_hari || 7} hari</small></div>${p == null ? '' : `<em>${Math.round(p * 100)}%</em>`}</div>`;
    if (!r) return `<div class="hf-kartu hf-simpan-k" data-rekaman>${kepala()}<div class="hf-muat" style="padding:6px 0"><i></i> Menghitung pemakaian…</div></div>`;
    if (r.galat) return `<div class="hf-kartu hf-simpan-k" data-rekaman>${kepala()}<div class="hf-pesan awas">${ik('info')}<span>Pemakaian belum bisa dihitung: ${esc(r.galat)}</span></div></div>`;
    const p = r.total / BATAS_REKAMAN;
    return `<div class="hf-kartu hf-simpan-k ${warnaRek(p)}" data-rekaman>${kepala(p)}${htmlKapasitas(r)}
      ${p >= 1 ? `<div class="hf-pesan salah">${ik('awas')}<span>Rekaman Anda melebihi batas ${LABEL_BATAS}. Hapus rekaman setoran yang sudah diperiksa agar bisa menyetor lagi.</span></div>`
        : p >= 0.7 ? `<div class="hf-pesan awas">${ik('info')}<span>Penyimpanan hampir penuh. Hapus rekaman lama yang sudah diperiksa.</span></div>` : ''}
      <div class="hf-aksi"><button class="hf-btn kecil" data-hf="kelola-rekaman">${ik('simpan')}Kelola rekaman</button></div></div>`;
  }
  async function kelolaRekaman() {
    const d = dialog('Kelola rekaman', '<div class="hf-muat"><i></i> Memuat rekaman…</div>', '<button class="hf-btn" data-tutup>Tutup</button>', {
      onTutup: () => { setTimeout(() => { if (H && H.perluGambarRiwayat && H.tab === 'riwayat') { H.perluGambarRiwayat = false; gambarIsi(); } }, 0); } });
    const pilih = new Set();
    const boleh = (f) => !f.tebus && (!f.setoran || f.setoran.status !== 'menunggu');
    const baris = (f) => {
      const s = f.setoran, b = boleh(f);
      return `<div class="hf-baris${pilih.has(f.path) ? ' terpilih' : ''}" data-baris="${esc(f.path)}"><input type="checkbox" class="hf-cek" data-k="pilih" data-path="${esc(f.path)}"${b ? '' : ' disabled'}${pilih.has(f.path) ? ' checked' : ''} aria-label="Pilih rekaman">
        <div class="isi"><b>${s ? esc(s.label) : f.tebus ? 'Uji tebusan' + (f.tebus.label ? ' · ' + esc(f.tebus.label) : '') : 'Rekaman tanpa setoran'}</b><small>${s ? esc(labelTgl(s.tanggal, true)) + ' · ' : ''}${ukuran(f.size)}${s && s.audio_durasi ? ' · ' + durasi(s.audio_durasi) : ''}${b ? '' : f.tebus ? ` · terhapus otomatis setelah ${H.cfg.simpan_rekaman_hari || 7} hari` : ' · batalkan setoran untuk menghapus'}</small></div>
        ${s ? chipStatus(s) : f.tebus ? '<span class="hf-chip tebus">Uji tebusan</span>' : '<span class="hf-chip abu">Tidak terpakai</span>'}
        <button class="hf-ik-btn" data-hf="dengar" data-path="${esc(f.path)}" title="Dengarkan">${ik('putar')}</button>
        <button class="hf-ik-btn" data-k="unduh" data-path="${esc(f.path)}" title="Unduh rekaman ke perangkat" aria-label="Unduh rekaman">${ik('unduh')}</button>
        <button class="hf-ik-btn merah" data-k="hapus1" data-path="${esc(f.path)}" title="${b ? 'Hapus rekaman' : f.tebus ? 'Bukti uji tebusan, terhapus otomatis' : 'Masih menunggu pemeriksaan'}"${b ? '' : ' disabled'}>${ik('sampah')}</button></div>`;
    };
    const kaki = () => { d.kaki.innerHTML = `<button class="hf-btn merah" data-k="hapus"${pilih.size ? '' : ' disabled'}>${ik('sampah')}Hapus terpilih${pilih.size ? ` (${pilih.size})` : ''}</button><button class="hf-btn" data-tutup>Tutup</button>`; };
    const gambar = () => {
      const r = H && H.rekaman; if (!r || !d.el.isConnected) return;
      if (r.galat) { d.badan.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(r.galat)}</span></div>`; return; }
      const bisa = r.files.filter(boleh);
      d.badan.innerHTML = `<div data-kap>${htmlKapasitas(r)}</div>
        <p class="hf-ket">Rekaman setoran yang <b>sudah diperiksa</b> boleh dihapus. Status, catatan, dan riwayat setoran tetap tersimpan. Rekaman setoran yang masih menunggu hanya bisa dihapus dengan membatalkan setorannya.</p>
        ${r.files.length ? `${bisa.length ? `<label class="hf-centang" style="margin:4px 0 10px"><input type="checkbox" data-k="semua"${bisa.length && bisa.every((f) => pilih.has(f.path)) ? ' checked' : ''}><span>Pilih semua yang bisa dihapus (${bisa.length})</span></label>` : ''}<div class="hf-daftar">${r.files.map(baris).join('')}</div>`
          : `<div class="hf-kosong">${ik('mik')}Tidak ada rekaman tersimpan.</div>`}`;
      kaki(); jalankan(d.badan.querySelector('[data-kap]'));
    };
    d.el.addEventListener('change', (e) => {
      const c = e.target;
      if (c.dataset.k === 'semua') { H.rekaman.files.filter(boleh).forEach((f) => (c.checked ? pilih.add(f.path) : pilih.delete(f.path))); d.badan.querySelectorAll('[data-k="pilih"]:not(:disabled)').forEach((x) => { x.checked = c.checked; x.closest('.hf-baris').classList.toggle('terpilih', c.checked); }); return kaki(); }
      if (c.dataset.k === 'pilih') { if (c.checked) pilih.add(c.dataset.path); else pilih.delete(c.dataset.path); c.closest('.hf-baris').classList.toggle('terpilih', c.checked); kaki(); }
    });
    d.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-k],[data-hf="dengar"]'); if (!b || b.tagName === 'INPUT') return;
      if (b.dataset.hf === 'dengar') return putarRekaman(b);
      if (b.dataset.k === 'unduh') return unduhRekaman(b);
      if (b.dataset.k === 'hapus1') { if (await hapusRekaman([b.dataset.path])) { pilih.delete(b.dataset.path); gambar(); } return; }
      if (b.dataset.k === 'hapus') { if (await hapusRekaman([...pilih])) { pilih.clear(); gambar(); } }
    });
    await muatRekaman(); gambar();
  }
  /** Unduh rekaman milik sendiri ke perangkat (sebelum terhapus otomatis). */
  async function unduhRekaman(b) {
    const f = ((H.rekaman && H.rekaman.files) || []).find((x) => x.path === b.dataset.path); if (!f) return;
    const s = f.setoran, ext = (f.name.match(/\.(\w+)$/) || [0, 'webm'])[1];
    const dasar = s ? `setoran ${s.label} ${s.tanggal || ''}` : f.tebus ? `uji tebusan ${String(f.waktu || '').slice(0, 10)}` : f.name.replace(/\.\w+$/, '');
    const nama = (dasar.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '') || 'rekaman') + '.' + ext;
    b.disabled = true;
    try {
      const { data, error } = await sb().storage.from(BUCKET).createSignedUrl(f.path, 300, { download: nama });
      if (error || !data || !data.signedUrl) throw error || new Error('Rekaman tidak ditemukan');
      const a = document.createElement('a'); a.href = data.signedUrl; a.download = nama; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Mengunduh ' + nama);
    } catch (er) { peringatan('Rekaman gagal diunduh', pesanGalat(er), 'error'); }
    b.disabled = false;
  }
  async function hapusRekaman(paths) {
    const files = ((H.rekaman && H.rekaman.files) || []).filter((f) => paths.includes(f.path) && !f.tebus && (!f.setoran || f.setoran.status !== 'menunggu'));
    if (!files.length) return false;
    const bytes = files.reduce((a, f) => a + f.size, 0);
    const ok = await konfirmasi({ bahaya: true, judul: files.length > 1 ? `Hapus ${files.length} rekaman?` : 'Hapus rekaman ini?',
      pesan: `Rekaman yang dihapus tidak bisa dikembalikan dan tidak bisa diputar lagi oleh Anda maupun admin. Status dan riwayat setoran tetap tersimpan. Ruang yang dibebaskan: ${ukuran(bytes)}.`,
      ya: 'Ya, hapus', ikonYa: 'sampah' });
    if (!ok || !H) return false;
    const ids = files.filter((f) => f.setoran).map((f) => f.setoran.id);
    try {
      if (ids.length) { const { error } = await sb().rpc('hf_hapus_rekaman_saya', { p_ids: ids }); if (error) throw error; }
      const { error: e2 } = await sb().storage.from(BUCKET).remove(files.map((f) => f.path)); if (e2) throw e2;
    } catch (er) {
      const m = String((er && er.message) || er || '');
      peringatan('Rekaman gagal dihapus', /hf_hapus_rekaman_saya|could not find the function|schema cache/i.test(m) ? 'Fitur hapus rekaman belum aktif. Admin perlu menjalankan sql-hafalan-dashboard-peserta.sql di Supabase.' : pesanGalat(er), 'error');
      return false;
    }
    await muatSaya(); await muatRekaman();
    toast(files.length > 1 ? `${files.length} rekaman dihapus` : 'Rekaman dihapus');
    segarkanKartuRekaman();
    if (H && H.tab === 'riwayat') H.perluGambarRiwayat = true;
    if (H && H.tab === 'riwayat' && bolehGambarUlang()) { H.perluGambarRiwayat = false; gambarIsi(); }
    return true;
  }
  function segarkanKartuRekaman() {
    if (!H || !H.el) return;
    H.el.querySelectorAll('[data-rekaman]').forEach((k) => {
      const t = document.createElement('div'); t.innerHTML = kartuRekaman(); const baru = t.firstElementChild;
      k.replaceWith(baru); jalankan(baru);
    });
  }
  async function peringatanPenuh() {
    const r = H.rekaman; if (!r) return;
    const ok = await konfirmasi({ bahaya: true, ikon: 'simpan', judul: 'Penyimpanan rekaman penuh',
      pesan: `Rekaman Anda memakai ${ukuran(r.total)} dari batas ${LABEL_BATAS} per peserta. Hapus rekaman setoran yang sudah diperiksa agar bisa menyetor lagi.`,
      ya: 'Kelola rekaman', ikonYa: 'simpan', batal: 'Nanti' });
    if (ok) kelolaRekaman();
  }
  function cekBatasSekali() {
    const r = H && H.rekaman;
    if (!r || r.galat || r.total < BATAS_REKAMAN || H.batasDiingatkan || document.querySelector('.hf-konf,.hf-tirai')) return;
    H.batasDiingatkan = true;
    peringatanPenuh();
  }
  /** Sebelum mengunggah: tolak bila sudah penuh, ingatkan bila rekaman baru membuatnya melebihi batas. */
  async function bolehUnggah(ukuranBaru) {
    const r = await muatRekaman();
    if (!r || r.galat) return true;
    if (r.total >= BATAS_REKAMAN) { await peringatanPenuh(); return false; }
    if (r.total + ukuranBaru > BATAS_REKAMAN) {
      return konfirmasi({ ikon: 'simpan', judul: `Penyimpanan akan melebihi ${LABEL_BATAS}`,
        pesan: `Terpakai ${ukuran(r.total)} + rekaman ini ${ukuran(ukuranBaru)} = ${ukuran(r.total + ukuranBaru)}. Setoran tetap bisa dikirim, tetapi sebelum setoran berikutnya Anda perlu menghapus rekaman lama yang sudah diperiksa.`,
        ya: 'Tetap kirim', ikonYa: 'kirim', batal: 'Batal' });
    }
    return true;
  }

  /* ---------- pencapaian ---------- */
  let KUM = null;
  function indeksAyat(k) {
    if (!KUM || KUM.length !== SURAH.length + 1) { KUM = [0]; SURAH.forEach((s, i) => { KUM[i + 1] = KUM[i] + s.ayat; }); }
    const { s, a } = pecah(k); return s && KUM[s - 1] != null ? KUM[s - 1] + a : 0;
  }
  function surahDari(i) { let lo = 1, hi = SURAH.length; while (lo < hi) { const m = (lo + hi) >> 1; if (KUM[m] < i) lo = m + 1; else hi = m; } return lo; }
  const senin = (t) => tambahHari(t, -((dow(t) + 6) % 7));
  const labelPendek = (t) => `${+t.slice(8, 10)}/${+t.slice(5, 7)}`;
  function hitungCapaian() {
    const hari = wib().tgl, mulai = String(H.peserta.mulai || hari).slice(0, 10);
    const ok = H.setoran.filter((s) => s.status === 'disetujui');
    const unik = new Set();
    ok.forEach((s) => { const a = indeksAyat(s.awal), b = indeksAyat(s.akhir); if (a && b >= a) for (let i = a; i <= b && i - a < 7000; i++) unik.add(i); });
    const perSurah = {}; unik.forEach((i) => { const s = surahDari(i); perSurah[s] = (perSurah[s] || 0) + 1; });
    const surah = Object.keys(perSurah).map((s) => { const n = perSurah[s], tot = SURAH[s - 1].ayat; return { s: +s, n, tot, p: n / tot }; });
    const tuntas = surah.filter((x) => x.n >= x.tot);
    const rank = { ok: 4, telat: 3, tunggu: 2, ulang: 1 }, status = {};
    H.setoran.forEach((s) => {
      const v = s.status === 'disetujui' ? (s.tepat_waktu ? 'ok' : 'telat') : s.status === 'ulangi' ? 'ulang' : 'tunggu';
      if (!status[s.tanggal] || rank[v] > rank[status[s.tanggal]]) status[s.tanggal] = v;
    });
    const uzur = new Set(H.uzur.map((u) => u.tanggal));
    const bebas = (t) => uzur.has(t) || hariLibur(t);   // hari uzur & libur tidak memutus rangkaian
    let beruntun = 0;
    for (let t = status[hari] === 'ok' ? hari : tambahHari(hari, -1), i = 0; i < 500 && t >= mulai; i++, t = tambahHari(t, -1)) {
      if (status[t] === 'ok') beruntun++; else if (!bebas(t)) break;
    }
    let terpanjang = 0, jalan = 0;
    for (let t = mulai, i = 0; t <= hari && i < 1000; i++, t = tambahHari(t, 1)) {
      if (status[t] === 'ok') { jalan++; terpanjang = Math.max(terpanjang, jalan); } else if (!bebas(t) && t !== hari) jalan = 0;
    }
    const jml = (arr) => arr.reduce((x, s) => x + (s.jumlah_ayat || 0), 0);
    const pekanIni = senin(hari), pekan = [];
    for (let w = 7; w >= 0; w--) { const a = tambahHari(pekanIni, -7 * w), b = tambahHari(a, 6); pekan.push({ label: w ? labelPendek(a) : 'Kini', nilai: jml(ok.filter((s) => s.tanggal >= a && s.tanggal <= b)) }); }
    const awal30 = tambahHari(hari, -29), kum = [];
    let jalanAyat = jml(ok.filter((s) => s.tanggal < awal30));
    for (let i = 0; i < 30; i++) { const t = tambahHari(awal30, i); jalanAyat += jml(ok.filter((s) => s.tanggal === t)); kum.push(jalanAyat); }
    const juzAmma = SURAH.length >= 114 && SURAH.slice(77).every((x) => (perSurah[x.id] || 0) >= x.ayat);
    return { hari, mulai, ok, unik: unik.size, surah, tuntas, status, uzur, beruntun, terpanjang, okTepat: ok.filter((s) => s.tepat_waktu).length, pekan, kum, awal30, juzAmma,
      hit: { disetujui: ok.length, ulangi: H.setoran.filter((s) => s.status === 'ulangi').length, menunggu: H.setoran.filter((s) => s.status === 'menunggu').length } };
  }
  function svgCincin(p) {
    const r = 54, C = 2 * Math.PI * r, off = C * (1 - Math.min(1, Math.max(p, p > 0 ? 0.006 : 0)));
    return `<svg class="hf-cincin" viewBox="0 0 136 136" aria-hidden="true"><defs><linearGradient id="hf-gr-cin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0f766e"/></linearGradient></defs>
      <circle cx="68" cy="68" r="${r}" class="dasar"/><circle cx="68" cy="68" r="${r}" class="isi" stroke="url(#hf-gr-cin)" style="--c:${C.toFixed(2)};--akhir:${off.toFixed(2)}" transform="rotate(-90 68 68)"/></svg>`;
  }
  function svgBatang(data, W) {
    W = W || 340; const T = 190, k = 6, bawah = 22, atas = 18, n = data.length, lebar = (W - k * 2) / n, maks = Math.max(1, ...data.map((d) => d.nilai)), tinggi = T - bawah - atas;
    let s = `<svg class="hf-batang" viewBox="0 0 ${W} ${T}" role="img" aria-label="Ayat disetujui per pekan"><defs><linearGradient id="hf-gr-bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#14b8a6"/></linearGradient><linearGradient id="hf-gr-bt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset="1" stop-color="#0f766e"/></linearGradient></defs>`;
    [0, 0.5, 1].forEach((f) => { const y = (atas + tinggi * (1 - f)).toFixed(1); s += `<line class="bantu" x1="${k}" x2="${W - k}" y1="${y}" y2="${y}"/>`; });
    data.forEach((d, i) => {
      const h = d.nilai ? Math.max(4, tinggi * d.nilai / maks) : 0, w = Math.min(46, lebar * 0.64), x = k + i * lebar + (lebar - w) / 2, y = atas + tinggi - h, cx = (x + w / 2).toFixed(1);
      s += `<g style="--i:${i}">${h ? `<rect class="bt" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="url(#${i === n - 1 ? 'hf-gr-bt2' : 'hf-gr-bt'})"/><text class="nilai" x="${cx}" y="${(y - 5).toFixed(1)}">${d.nilai}</text>` : ''}<text class="lbl${i === n - 1 ? ' kini' : ''}" x="${cx}" y="${T - 6}">${esc(d.label)}</text></g>`;
    });
    return s + '</svg>';
  }
  function svgGaris(nilai, label, W) {
    W = W || 340; const T = 170, k = 12, atas = 18, bawah = 22, n = nilai.length, maks = Math.max(1, ...nilai), dasar = T - bawah;
    const X = (i) => k + (W - 2 * k) * i / (n - 1), Y = (v) => atas + (dasar - atas) * (1 - v / maks);
    const pt = nilai.map((v, i) => [X(i), Y(v)]);
    let d = `M${pt[0][0].toFixed(1)} ${pt[0][1].toFixed(1)}`;
    for (let i = 1; i < n; i++) { const [x0, y0] = pt[i - 1], [x1, y1] = pt[i], mx = ((x0 + x1) / 2).toFixed(1); d += ` C${mx} ${y0.toFixed(1)} ${mx} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
    const [ux, uy] = pt[n - 1];
    return `<svg class="hf-garis" viewBox="0 0 ${W} ${T}" role="img" aria-label="Perkembangan ayat 30 hari"><defs><linearGradient id="hf-gr-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14b8a6" stop-opacity=".32"/><stop offset="1" stop-color="#14b8a6" stop-opacity="0"/></linearGradient></defs>
      ${[0, 0.5, 1].map((f) => { const y = (atas + (dasar - atas) * f).toFixed(1); return `<line class="bantu" x1="${k}" x2="${W - k}" y1="${y}" y2="${y}"/>`; }).join('')}
      <path class="area" d="${d} L${ux.toFixed(1)} ${dasar} L${pt[0][0].toFixed(1)} ${dasar} Z" fill="url(#hf-gr-area)"/><path class="jalur" d="${d}" pathLength="1"/>
      <circle class="ujung" cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="4.5"/>
      <text class="nilai" x="${(ux - 8).toFixed(1)}" y="${Math.max(12, uy - 9).toFixed(1)}" text-anchor="end">${nilai[n - 1].toLocaleString('id-ID')} ayat</text>
      <text x="${k}" y="${T - 6}">${esc(label[0])}</text><text x="${W - k}" y="${T - 6}" text-anchor="end">${esc(label[1])}</text></svg>`;
  }
  function svgDonat(bag) {
    const r = 46, C = 2 * Math.PI * r, total = bag.reduce((a, b) => a + b.v, 0), isi = bag.filter((b) => b.v).length;
    let pos = 0, s = `<svg class="hf-donat" viewBox="0 0 120 120" role="img" aria-label="Komposisi status setoran"><circle cx="60" cy="60" r="${r}" class="dasar"/>`;
    bag.forEach((b, i) => {
      if (!b.v) return;
      const len = C * b.v / total, gap = isi > 1 ? 2.5 : 0;
      s += `<circle class="seg" cx="60" cy="60" r="${r}" stroke="${b.w}" style="--da:${Math.max(0.1, len - gap).toFixed(2)} ${C.toFixed(2)};--i:${i};stroke-dashoffset:${(-pos).toFixed(2)}" transform="rotate(-90 60 60)"/>`;
      pos += len;
    });
    return s + `<text x="60" y="62" class="tot">${total}</text><text x="60" y="77" class="ket">setoran</text></svg>`;
  }
  const NAMA_PETA = { ok: 'Disetujui tepat waktu', telat: 'Disetujui, setelah batas', ulang: 'Diminta ulang', tunggu: 'Menunggu', uzur: 'Uzur', libur: 'Hari libur', kosong: 'Tidak setor', nanti: '', sebelum: 'Belum bergabung' };
  function petaKonsistensi(c) {
    const awal = tambahHari(senin(c.hari), -77);
    let h = '<div class="hf-peta-w"><div class="hf-peta-hari"><span>Sen</span><span></span><span>Rab</span><span></span><span>Jum</span><span></span><span>Ahd</span></div><div class="hf-peta">';
    for (let w = 0; w < 12; w++) {
      h += '<div class="kol">';
      for (let d = 0; d < 7; d++) {
        const t = tambahHari(awal, w * 7 + d);
        const k = c.status[t] || (t >= c.hari ? 'nanti' : t < c.mulai ? 'sebelum' : c.uzur.has(t) ? 'uzur' : hariLibur(t) ? 'libur' : 'kosong');
        h += `<i class="hf-pk ${k}" style="--i:${w * 7 + d}" title="${esc(labelTgl(t, true))}${NAMA_PETA[k] ? ' · ' + NAMA_PETA[k] : ''}"></i>`;
      }
      h += '</div>';
    }
    return h + '</div></div>';
  }
  const statCap = (w, i, judul, n, ket, akh) => `<div class="hf-stat"><div class="ikon ${w}">${ik(i)}</div><div style="min-width:0"><small>${judul}</small><b data-hitung="${n}"${akh ? ` data-akhiran="${akh}"` : ''}>0</b><span>${esc(ket)}</span></div></div>`;
  function gambarCapaian() {
    const isi = isiEl();
    const c = hitungCapaian();
    const lebar = isi.clientWidth || 700, sempit = window.innerWidth <= 640;
    const wBatang = Math.max(300, Math.min(1000, lebar - 34)), wGaris = sempit ? wBatang : Math.max(300, Math.round((lebar - 12) * 1.4 / 2.4) - 34);
    const p = c.unik / TOTAL_AYAT;
    const persenTepat = c.ok.length ? Math.round(c.okTepat / c.ok.length * 100) : 0;
    const lencana = [
      ['mik', 'Langkah pertama', 'Mengirim setoran pertama', H.setoran.length, 1],
      ['centang', 'Disetujui', 'Setoran pertama disetujui', c.ok.length, 1],
      ['api', 'Istiqamah 7 hari', 'Tepat waktu 7 hari beruntun', c.terpanjang, 7],
      ['api', 'Istiqamah 30 hari', 'Tepat waktu 30 hari beruntun', c.terpanjang, 30],
      ['buku', '100 ayat', 'Hafalan disetujui 100 ayat', c.unik, 100],
      ['buku', '500 ayat', 'Hafalan disetujui 500 ayat', c.unik, 500],
      ['bintang', 'Surah tuntas', 'Menuntaskan satu surah penuh', c.tuntas.length, 1],
      ['piala', 'Juz ‘Amma', 'Menuntaskan An-Naba’ sampai An-Nas', c.juzAmma ? 1 : 0, 1]
    ];
    const dapat = lencana.filter((l) => l[3] >= l[4]).length;
    const bag = [{ n: 'Disetujui', v: c.hit.disetujui, w: '#10b981' }, { n: 'Perlu diulang', v: c.hit.ulangi, w: '#f43f5e' }, { n: 'Menunggu', v: c.hit.menunggu, w: '#3b82f6' }];
    const surahTop = c.surah.slice().sort((a, b) => b.p - a.p || a.s - b.s).slice(0, 8);
    isi.innerHTML = `${!c.ok.length ? `<div class="hf-pesan info" style="margin:0 0 12px">${ik('info')}<span>Grafik akan terisi setelah setoran Anda disetujui admin. Teruslah menyetor setiap hari.</span></div>` : ''}
      <div class="hf-cap-atas">
        <div class="hf-kartu hf-cincin-k"><div class="hf-cincin-w">${svgCincin(p)}<div class="tengah"><b data-hitung="${(p * 100).toFixed(2)}" data-des="${p && p < 0.1 ? 2 : 1}" data-akhiran="%">0%</b><small>dari Al-Qur’an</small></div></div><p><b data-hitung="${c.unik}">0</b> dari 6.236 ayat telah disetujui</p></div>
        <div class="hf-cap-stat">
          ${statCap('teal', 'buku', 'Ayat dihafal', c.unik, 'ayat berbeda yang disetujui')}
          ${statCap('oranye', 'api', 'Hari beruntun', c.beruntun, `Terpanjang ${c.terpanjang} hari`)}
          ${statCap('biru', 'jam', 'Tepat waktu', persenTepat, `${c.okTepat} dari ${c.ok.length} setoran disetujui`, '%')}
          ${statCap('ungu', 'piala', 'Lencana', dapat, `dari ${lencana.length} lencana`)}
        </div>
      </div>
      <div class="hf-kartu"><h3>${ik('grafik')}Ayat disetujui per pekan</h3><p class="hf-grafik-ket">8 pekan terakhir · pekan dimulai hari Senin</p>${svgBatang(c.pekan, wBatang)}</div>
      <div class="hf-dua-kolom">
        <div class="hf-kartu"><h3>${ik('grafik')}Perkembangan 30 hari</h3><p class="hf-grafik-ket">Total ayat disetujui (bertambah dari hari ke hari)</p>${svgGaris(c.kum, [labelPendek(c.awal30), 'Hari ini'], wGaris)}</div>
        <div class="hf-kartu"><h3>${ik('centang')}Status setoran</h3><div class="hf-donat-w">${svgDonat(bag)}<div class="hf-legenda">${bag.map((b) => `<div><i style="background:${b.w}"></i>${b.n}<b>${b.v}</b></div>`).join('')}</div></div></div>
      </div>
      <div class="hf-kartu"><h3>${ik('kalender')}Konsistensi 12 pekan</h3>${petaKonsistensi(c)}
        <div class="hf-legenda-peta">${['ok', 'telat', 'ulang', 'tunggu', 'uzur', 'kosong'].map((k) => `<span><i class="hf-pk ${k}"></i>${NAMA_PETA[k]}</span>`).join('')}</div></div>
      <div class="hf-kartu"><h3>${ik('buku')}Progres per surah</h3>${surahTop.length ? `<div class="hf-surah">${surahTop.map((x, i) => `<div class="baris${x.n >= x.tot ? ' tuntas' : ''}" style="--i:${i}"><b>${x.s}. ${esc(namaSurah(x.s))}</b><div class="jalur"><i style="--lebar:${(x.p * 100).toFixed(1)}%"></i></div><span>${x.n}/${x.tot}</span></div>`).join('')}</div>` : `<div class="hf-kosong">${ik('buku')}Belum ada surah yang tercatat.</div>`}</div>
      <div class="hf-kartu"><h3>${ik('piala')}Lencana</h3><div class="hf-lencana">${lencana.map(([i, n, k, v, t], j) => { const ok = v >= t; return `<button type="button" class="lc${ok ? '' : ' kunci'}" data-lencana="${j}" style="--i:${j}" aria-label="Lencana ${esc(n)}${ok ? ', diraih' : ''}"><div class="medali">${ik(i)}</div><b>${n}</b><small>${k}</small>${ok ? '<small class="dapat">Diraih</small>' : `<div class="mini"><i style="--lebar:${Math.min(100, v / t * 100).toFixed(0)}%"></i></div><small>${Math.min(v, t)} / ${t}</small>`}</button>`; }).join('')}</div></div>`;
    animasiAngka(isi); jalankan(isi);
    isi.querySelectorAll('[data-lencana]').forEach((b) => b.addEventListener('click', () => { const [i, n, k, v, t] = lencana[+b.dataset.lencana]; bukaLencana({ i, n, k, v, t }); }));
  }

  /* ---------- ulasan & saran ---------- */
  const STATUS_ULASAN = { menunggu: ['tunggu', 'jam', 'Menunggu tinjauan admin'], tampil: ['ok', 'centang', 'Tampil di halaman Ulasan'], sembunyi: ['abu', 'mata', 'Tidak ditampilkan'] };
  const LABEL_BINTANG = ['Pilih bintang', 'Kurang', 'Cukup', 'Baik', 'Sangat baik', 'Luar biasa'];
  const bintangHtml = (n) => `<span class="hf-bintang-kecil" aria-label="${n} dari 5 bintang">${[1, 2, 3, 4, 5].map((i) => ik('bintang', i <= n ? '' : 'mati')).join('')}</span>`;
  const galatUlasan = (e) => (/hafalan_ulasan/i.test(String((e && e.message) || '')) ? 'Fitur ulasan belum aktif. Admin perlu menjalankan sql-hafalan-dashboard-peserta.sql di Supabase.' : pesanGalat(e));
  async function gambarUlasan() {
    const isi = isiEl();
    isi.innerHTML = '<div class="hf-muat"><i></i> Memuat ulasan…</div>';
    let saya = null, galat = null;
    if (aktif()) { try { saya = await q(sb().from('hafalan_ulasan').select('*').eq('user_id', O.userId).maybeSingle()); } catch (e) { galat = e; } }
    if (!H || H.tab !== 'ulasan') return;
    let html = '';
    if (galat) html += `<div class="hf-kartu"><div class="hf-pesan awas" style="margin:0">${ik('info')}<span>${esc(galatUlasan(galat))}</span></div></div>`;
    else if (aktif()) html += formUlasan(saya);
    if (H.adalahAdmin && punyaIzin('ulasan')) html += '<div data-moderasi><div class="hf-muat"><i></i> Memuat ulasan peserta…</div></div>';
    isi.innerHTML = html;
    pasangFormUlasan(isi, saya);
    if (H.adalahAdmin && punyaIzin('ulasan')) gambarModerasi(isi.querySelector('[data-moderasi]'));
  }
  function formUlasan(u) {
    const r = u ? u.rating : 0, st = u && STATUS_ULASAN[u.status];
    return `<div class="hf-kartu hf-ulasan-k"><h3>${ik('bintang')}${u ? 'Ulasan Anda' : 'Beri ulasan & saran'}</h3>
      <p class="hf-ket" style="margin:0 0 10px">Bagikan pengalaman Anda mengikuti program hafalan. Ulasan yang disetujui admin akan tampil di halaman <a href="${esc(halaman('ulasan'))}" target="_blank" rel="noopener">Ulasan</a>. Saran hanya dibaca pengelola.</p>
      ${st ? `<div style="margin-bottom:8px"><span class="hf-chip ${st[0]}">${ik(st[1])}${st[2]}</span></div>` : ''}
      <div class="hf-bintang" role="radiogroup" aria-label="Penilaian">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" data-n="${n}" aria-checked="${n === r}" aria-label="${n} bintang" class="${n <= r ? 'on' : ''}">${ik('bintang')}</button>`).join('')}<span data-lbl>${LABEL_BINTANG[r]}</span></div>
      <label class="hf-label" for="hf-ul-isi">Ulasan <span class="hf-hitung-huruf" data-hh></span></label>
      <textarea id="hf-ul-isi" class="hf-area" maxlength="600" placeholder="Contoh: Program ini membantu saya konsisten menghafal setiap hari…">${esc(u ? u.ulasan : '')}</textarea>
      <label class="hf-label" for="hf-ul-saran">Saran untuk pengelola <small style="font-weight:600;color:#64748b">(opsional, tidak ditampilkan)</small></label>
      <textarea id="hf-ul-saran" class="hf-area" maxlength="1000" placeholder="Fitur atau perbaikan yang Anda harapkan…">${esc(u ? u.saran : '')}</textarea>
      <label class="hf-centang"><input type="checkbox" id="hf-ul-nama"${!u || u.tampil_nama ? ' checked' : ''}><span>Tampilkan nama depan saya (jika tidak dicentang, tampil sebagai “Peserta program”)</span></label>
      <div data-salah></div>
      <div class="hf-aksi"><button class="hf-btn utama" data-ul="kirim">${ik('kirim')}${u ? 'Perbarui ulasan' : 'Kirim ulasan'}</button>${u ? `<button class="hf-btn merah" data-ul="hapus">${ik('sampah')}Hapus</button>` : ''}<a class="hf-btn" href="${esc(halaman('ulasan'))}" target="_blank" rel="noopener">${ik('mata')}Halaman Ulasan</a></div>
      ${u ? '<div class="hf-ket">Mengubah ulasan membuatnya ditinjau ulang oleh admin.</div>' : ''}</div>`;
  }
  function pasangFormUlasan(isi, u) {
    const k = isi.querySelector('.hf-ulasan-k'); if (!k) return;
    let nilai = u ? u.rating : 0;
    const bintang = k.querySelectorAll('.hf-bintang button'), lbl = k.querySelector('[data-lbl]');
    const tandai = (n) => { bintang.forEach((b) => b.classList.toggle('on', +b.dataset.n <= n)); lbl.textContent = LABEL_BINTANG[n]; };
    bintang.forEach((b) => {
      b.addEventListener('mouseenter', () => tandai(+b.dataset.n));
      b.addEventListener('click', () => {
        nilai = +b.dataset.n;
        bintang.forEach((x) => { x.setAttribute('aria-checked', String(+x.dataset.n === nilai)); if (+x.dataset.n <= nilai) { x.classList.remove('tekan'); void x.offsetWidth; x.style.setProperty('--d', (+x.dataset.n * 45) + 'ms'); x.classList.add('tekan'); } });
        tandai(nilai);
      });
    });
    k.querySelector('.hf-bintang').addEventListener('mouseleave', () => tandai(nilai));
    const ta = k.querySelector('#hf-ul-isi'), hh = k.querySelector('[data-hh]');
    const hitung = () => { hh.textContent = `${ta.value.trim().length}/600`; }; ta.addEventListener('input', hitung); hitung();
    k.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-ul]'); if (!b) return;
      if (b.dataset.ul === 'hapus') {
        if (!await konfirmasi({ bahaya: true, judul: 'Hapus ulasan Anda?', pesan: 'Ulasan dan saran Anda dihapus dan tidak tampil lagi di halaman Ulasan.', ya: 'Ya, hapus', ikonYa: 'sampah' })) return;
        try { await q(sb().from('hafalan_ulasan').delete().eq('user_id', O.userId)); toast('Ulasan dihapus'); gambarUlasan(); } catch (er) { peringatan('Gagal', galatUlasan(er), 'error'); }
        return;
      }
      const teks = ta.value.trim(), saran = k.querySelector('#hf-ul-saran').value.trim(), salah = k.querySelector('[data-salah]');
      const err = !nilai ? 'Pilih penilaian bintang terlebih dahulu.' : teks.length < 10 ? 'Tulis ulasan minimal 10 huruf.' : '';
      if (err) { salah.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${err}</span></div>`; return; }
      salah.innerHTML = ''; b.disabled = true; const asli = b.innerHTML; b.innerHTML = '<span class="hf-muat" style="padding:0"><i></i></span> Menyimpan…';
      try {
        await q(sb().from('hafalan_ulasan').upsert({ user_id: O.userId, rating: nilai, ulasan: teks, saran, tampil_nama: k.querySelector('#hf-ul-nama').checked }, { onConflict: 'user_id' }));
        if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Peserta'} ${u ? 'memperbarui' : 'mengirim'} ulasan (${nilai} bintang)`); } catch (e2) {}
        toast(u ? 'Ulasan diperbarui, menunggu tinjauan admin' : 'Terima kasih! Ulasan terkirim');
        gambarUlasan();
      } catch (er) { b.disabled = false; b.innerHTML = asli; peringatan('Ulasan gagal dikirim', galatUlasan(er), 'error'); }
    });
  }
  async function hitungUlasan() {
    if (!H || !H.adalahAdmin) return;
    try { const { count, error } = await sb().from('hafalan_ulasan').select('user_id', { count: 'exact', head: true }).eq('status', 'menunggu'); if (!error) H.jmlUlasan = count || 0; } catch (e) {}
    perbaruiAngkaTab();
  }
  async function gambarModerasi(box) {
    if (!box) return;
    let data;
    try { data = await q(sb().from('hafalan_ulasan').select('*').order('diubah', { ascending: false }).limit(300)); }
    catch (e) { box.innerHTML = `<div class="hf-kartu"><div class="hf-pesan awas" style="margin:0">${ik('info')}<span>${esc(galatUlasan(e))}</span></div></div>`; return; }
    if (!H || !box.isConnected) return;
    data = data || [];
    H.ulasanAdmin = data;
    H.jmlUlasan = data.filter((x) => x.status === 'menunggu').length; perbaruiAngkaTab();
    box.innerHTML = `<div class="hf-kartu"><h3>${ik('perisai')}Moderasi ulasan peserta</h3>
      ${srHtml('ulasan', { data: () => H.ulasanAdmin || [], cari: (u) => [namaPeserta(u.user_id), u.ulasan, u.saran].join(' '), placeholder: 'Cari nama atau isi ulasan', tgl: (u) => tglWib(u.diubah), per: 10, perOpsi: [10, 20, 50],
        chip: [{ k: 'st', awal: H.saringUl || 'menunggu', opsi: [['menunggu', 'Menunggu', (u) => u.status === 'menunggu'], ['tampil', 'Ditampilkan', (u) => u.status === 'tampil'], ['sembunyi', 'Disembunyikan', (u) => u.status === 'sembunyi'], ['semua', 'Semua']] }, { k: 'bt', opsi: [['semua', 'Semua bintang'], ...[5, 4, 3, 2, 1].map((n) => [String(n), n + ' bintang', (u) => +u.rating === n])] }],
        urut: [['baru', 'Terbaru', (a, b) => waktuMs(b.diubah) - waktuMs(a.diubah)], ['lama', 'Terlama', (a, b) => waktuMs(a.diubah) - waktuMs(b.diubah)], ['tinggi', 'Bintang tertinggi', (a, b) => b.rating - a.rating || waktuMs(b.diubah) - waktuMs(a.diubah)], ['rendah', 'Bintang terendah', (a, b) => a.rating - b.rating || waktuMs(b.diubah) - waktuMs(a.diubah)], ...urutNama((u) => namaPeserta(u.user_id))],
        kosong: `<div class="hf-kosong">${ik('bintang')}Tidak ada ulasan di sini.</div>`,
        baris: (tampil, kosong) => (tampil.length ? `<div class="hf-daftar">${tampil.map((u) => { const st = STATUS_ULASAN[u.status] || STATUS_ULASAN.menunggu; return `<div class="hf-ulasan-item"><div class="atas"><b>${esc(namaPeserta(u.user_id))}</b>${bintangHtml(u.rating)}<span class="hf-chip ${st[0]}">${st[2]}</span><small>${esc(jamLengkap(u.diubah))}</small></div>
        <p>${esc(u.ulasan)}</p>${u.saran ? `<div class="saran"><b>Saran:</b> ${esc(u.saran)}</div>` : ''}${u.tampil_nama ? '' : '<div class="hf-ket">Peserta meminta namanya tidak ditampilkan.</div>'}
        <div class="hf-aksi">${u.status !== 'tampil' ? `<button class="hf-btn kecil hijau" data-m="tampil" data-id="${u.user_id}">${ik('centang')}Tampilkan</button>` : ''}${u.status !== 'sembunyi' ? `<button class="hf-btn kecil" data-m="sembunyi" data-id="${u.user_id}">${ik('mata')}Sembunyikan</button>` : ''}<button class="hf-btn kecil merah" data-m="hapus" data-id="${u.user_id}">${ik('sampah')}Hapus</button></div></div>`; }).join('')}</div>` : kosong) })}</div>`;
    box.onclick = async (e) => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      try {
        if (b.dataset.m === 'hapus') {
          if (!await konfirmasi({ bahaya: true, judul: 'Hapus ulasan ini?', pesan: 'Ulasan dan saran peserta ini dihapus permanen.', ya: 'Ya, hapus', ikonYa: 'sampah' })) return;
          await q(sb().from('hafalan_ulasan').delete().eq('user_id', b.dataset.id)); toast('Ulasan dihapus');
        } else { b.disabled = true; await q(sb().from('hafalan_ulasan').update({ status: b.dataset.m }).eq('user_id', b.dataset.id)); toast(b.dataset.m === 'tampil' ? 'Ulasan ditampilkan' : 'Ulasan disembunyikan'); }
        gambarModerasi(box);
      } catch (er) { b.disabled = false; peringatan('Gagal', galatUlasan(er), 'error'); }
    };
  }

  /* ---------- antrean setoran (kuota setoran menunggu pemeriksaan) ---------- */
  async function muatAntrean() {
    if (!H || !O.userId || !aktif()) { if (H) H.antre = null; return null; }
    try {
      const { data, error } = await sb().rpc('hf_antrean_status');
      if (error) throw error;
      if (H) H.antre = data || null;
    } catch (e) { if (H) H.antre = null; }   // SQL antrean belum dijalankan → antrean tidak aktif
    return H && H.antre;
  }
  const dalamAntrean = () => !!(H && H.antre && H.antre.posisi);
  /** Dipanggil sebelum membuka perekam. true = boleh merekam sekarang. */
  async function gerbangAntrean() {
    const a = await muatAntrean();
    if (!H) return false;
    if (!a || a.boleh) return true;
    return new Promise((selesai) => bukaAntrean(selesai));
  }
  function htmlAntrean(a) {
    const isi = Math.min(100, a.kuota ? (a.menunggu / a.kuota) * 100 : 100);
    const meter = `<div data-kap><div class="hf-kapasitas ${isi >= 100 ? 'merah' : 'kuning'}"><div class="atas"><b>${a.menunggu}</b><span>setoran menunggu pemeriksaan admin · kuota ${a.kuota}</span></div><div class="jalur"><i style="--lebar:${isi.toFixed(1)}%"></i></div></div></div>`;
    const bebasUtang = `<div class="hf-pesan ok">${ik('hati')}<span>Bila sampai pukul ${labelBatas()} WIB Anda belum mendapat giliran, hari ini <b>tidak dicatat sebagai utang</b> karena Anda sudah mengantre.</span></div>`;
    if (a.boleh && a.posisi) {
      return `<div class="hf-antre giliran"><div class="nomor"><small>Nomor antrean</small><b>${a.posisi}</b></div><div><b class="judul">Giliran Anda tiba</b><p>Silakan rekam dan kirim setoran sekarang sebelum slot diambil peserta berikutnya.</p></div></div>
        <div class="hf-aksi"><button class="hf-btn utama besar" data-a="rekam">${ik('mik')}Mulai rekam</button></div>`;
    }
    if (a.posisi) {
      return `<div class="hf-antre"><div class="nomor"><small>Nomor antrean</small><b data-a-nomor>${a.posisi}</b></div><div><b class="judul">${a.didepan ? `${a.didepan} peserta di depan Anda` : 'Anda berikutnya'}</b><p>Nomor maju otomatis setiap kali admin memeriksa setoran. Halaman ini diperbarui sendiri dan akan berbunyi saat giliran Anda tiba.</p></div></div>
        ${meter}${bebasUtang}
        <div class="hf-aksi"><button class="hf-btn" data-a="segar">${ik('ulang')}Perbarui</button><button class="hf-btn merah kecil" data-a="keluar">Keluar dari antrean</button></div>`;
    }
    return `<div class="hf-pesan awas" style="margin-top:0">${ik('jam')}<span><b>Antrean setoran sedang penuh.</b> Belum bisa merekam dan menyetor karena masih ada <b>${a.menunggu} setoran</b> yang menunggu pemeriksaan admin${a.antrean ? ` dan <b>${a.antrean} peserta</b> sedang mengantre` : ''}.</span></div>
      ${meter}
      <div class="hf-antre calon"><div class="nomor"><small>Nomor Anda</small><b>${(a.antrean || 0) + 1}</b></div><div><b class="judul">Ambil nomor antrean</b><p>Saat slot pemeriksaan kosong, nomor terkecil mendapat giliran lebih dulu.</p></div></div>
      ${bebasUtang}
      <div class="hf-aksi"><button class="hf-btn utama" data-a="ambil">${ik('tambah')}Ambil nomor antrean</button></div>`;
  }
  function bukaAntrean(selesai) {
    let hasil = false, beres = false, lama = H.antre;
    const akhiri = () => { if (beres) return; beres = true; clearInterval(t); if (H) H.gambarAntre = null; if (selesai) selesai(hasil); if (!hasil) setTimeout(segarkanLayar, 350); };
    const d = dialog('Antrean setoran', '', '<button class="hf-btn" data-tutup>Tutup</button>', { onTutup: () => { akhiri(); return true; } });
    const gambar = () => {
      if (!H || !d.el.isConnected) return akhiri();
      const a = H.antre;
      if (!a) { hasil = true; d.paksaTutup(); return akhiri(); }   // antrean tidak aktif lagi
      if (!a.posisi && a.boleh) { hasil = true; d.paksaTutup(); return akhiri(); }   // slot kosong tanpa perlu antre
      d.badan.innerHTML = htmlAntrean(a);
      jalankan(d.badan.querySelector('[data-kap]'));
      if (lama && lama.posisi && a.posisi && a.posisi !== lama.posisi) { const n = d.badan.querySelector('[data-a-nomor]'); if (n) { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); } }
      lama = a;
    };
    if (H) H.gambarAntre = gambar;
    const segar = async () => { const sebelum = H && H.antre; await muatAntrean(); if (!H) return akhiri(); cekGiliranBaru(sebelum); gambar(); };
    const t = setInterval(() => { if (document.visibilityState === 'visible') segar(); }, 15000);
    d.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const aksi = b.dataset.a;
      if (aksi === 'rekam') { hasil = true; d.paksaTutup(); return akhiri(); }
      if (aksi === 'segar') { b.disabled = true; await segar(); return; }
      b.disabled = true;
      try {
        const { data, error } = await sb().rpc(aksi === 'ambil' ? 'hf_antrean_ambil' : 'hf_antrean_keluar');
        if (error) throw error;
        H.antre = data || null;
        toast(aksi === 'ambil' ? `Nomor antrean Anda: ${data && data.posisi}` : 'Anda keluar dari antrean');
        if (aksi === 'keluar') { d.paksaTutup(); akhiri(); segarkanLayar(); return; }
        if (data && data.boleh) bunyi('disetujui');
        gambar(); segarkanLayar();
      } catch (er) { b.disabled = false; peringatan('Gagal', pesanGalat(er), 'error'); }
    });
    gambar();
  }
  /** Giliran baru saja tiba → bunyi + kabar. */
  function cekGiliranBaru(sebelum) {
    const a = H && H.antre;
    if (!a || !a.posisi || !a.boleh || (sebelum && sebelum.boleh) || !(sebelum && sebelum.posisi)) return;
    bunyi('disetujui');
    notifSistem('Giliran Anda tiba', `Nomor antrean ${a.posisi} · silakan rekam setoran sekarang`, () => bukaSetor(), 'kekal-antre');
    if (!H.gambarAntre) tampilKabar('ok', 'mik', 'Giliran Anda tiba', `Nomor antrean ${a.posisi} · silakan rekam setoran sekarang`, 'Rekam', () => bukaSetor());
  }
  async function cekAntreanBerkala() {
    if (!H || !dalamAntrean() || H.antre.boleh || document.visibilityState !== 'visible') return;
    const sebelum = H.antre, tanda = JSON.stringify(sebelum);
    await muatAntrean();
    if (!H) return;
    cekGiliranBaru(sebelum);
    if (JSON.stringify(H.antre) !== tanda) { if (H.gambarAntre) H.gambarAntre(); else segarkanLayar(); }
  }

  /* =====================================================================
   * ADMIN: PERIKSA SETORAN
   * ===================================================================== */
  async function muatAdminDasar() {
    const ps = await q(sb().from('hafalan_peserta').select('*').order('nama'));
    H.semuaPeserta = ps || [];
    H.petaPeserta = Object.fromEntries(H.semuaPeserta.map((p) => [p.user_id, p]));
  }
  const namaPeserta = (id) => (H.petaPeserta[id] && H.petaPeserta[id].nama) || (O.nama && O.nama(id)) || 'Peserta';
  async function hitungTunggu() {
    try { const { count } = await sb().from('hafalan_setoran').select('id', { count: 'exact', head: true }).eq('status', 'menunggu'); H.jmlTunggu = count || 0; } catch (e) { H.jmlTunggu = 0; }
    perbaruiAngkaTab();
    hitungUlasan();
    if (O.onTunggu) try { O.onTunggu(H.jmlTunggu + (H.jmlTebusTunggu || 0)); } catch (e) {}
    hitungTebusTunggu(false);
  }
  /** Tebusan murajaah yang diajukan peserta & menunggu keputusan admin (izin Rekap & utang). */
  async function hitungTebusTunggu(beri) {
    if (!H || !H.adalahAdmin || !bolehTab('rekap')) return;
    let n = 0;
    try { const { count, error } = await sb().from('hafalan_tebusan').select('id', { count: 'exact', head: true }).eq('status', 'menunggu'); if (error) return; n = count || 0; } catch (e) { return; }
    if (!H) return;
    const lama = H.jmlTebusTunggu || 0; H.jmlTebusTunggu = n;
    if (!H.klikTebus) { H.klikTebus = true; H.el.addEventListener('click', (e) => { if (e.target.closest('[data-hf-lihat-tebus]')) lihatTebusTunggu(); }); }
    perbaruiAngkaTab();
    const k = H.el.querySelector('[data-tebus-tunggu]');
    if (k) { const baru = kartuTebusTunggu(); if (baru) k.outerHTML = baru; else { k.classList.add('keluar'); setTimeout(() => k.remove(), 260); } }
    else if (n && H.tab === 'periksa') { const isi = isiEl(); if (isi && isi.firstElementChild) isi.insertAdjacentHTML('afterbegin', kartuTebusTunggu()); }
    if (beri && n > lama) {
      toast(`Tebusan murajaah baru menunggu keputusan Anda (${n})`);
      notifSistem('Tebusan murajaah menunggu keputusan', `${n} pengajuan tebusan perlu didengarkan lalu diterima atau ditolak.`, lihatTebusTunggu, 'kekal-tebus');
      if (document.visibilityState !== 'visible') bunyi('disetujui');
    }
    if (H.tab === 'rekap' && beri && n !== lama && bolehGambarUlang()) gambarRekap();
  }
  const kartuTebusTunggu = () => (H && H.jmlTebusTunggu ? `<div class="hf-notif-kartu tebus" data-tebus-tunggu><span class="ik">${ik('buku')}</span><div class="isi"><b>${H.jmlTebusTunggu} tebusan murajaah menunggu keputusan</b><p>Pemeriksa bacaan belum meluluskan, tetapi peserta yakin bacaannya benar. Dengarkan rekamannya, lalu Terima atau Tolak.</p>
    <div class="hf-aksi"><button type="button" class="hf-btn kecil coklat" data-hf-lihat-tebus>${ik('putar')}Lihat tebusan</button></div></div></div>` : '');
  async function lihatTebusTunggu() {
    if (!H) return;
    if (H.tab !== 'rekap') pindahTab('rekap');
    for (let i = 0; i < 40; i++) {
      const k = H && H.el.querySelector('[data-tebusan-admin] .hf-daftar');
      if (k) { k.closest('[data-tebusan-admin]').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  async function gambarPeriksa() {
    const isi = isiEl();
    try {
      await muatAdminDasar();
      const [tunggu, baru] = await Promise.all([
        q(sb().from('hafalan_setoran').select('*').eq('status', 'menunggu').order('dikirim_pada', { ascending: true }).limit(100)),
        q(sb().from('hafalan_setoran').select('*').neq('status', 'menunggu').order('diperiksa_pada', { ascending: false }).limit(300))
      ]);
      H.antre = tunggu || []; H.baruDiperiksa = baru || [];
      H.komAdmin = new Set();
      if (H.baruDiperiksa.length) { try { const { data } = await sb().from('hafalan_komentar').select('setoran_id').in('setoran_id', H.baruDiperiksa.map((x) => x.id)); (data || []).forEach((x) => H.komAdmin.add(String(x.setoran_id))); } catch (e) {} }
      try { H.antreHariIni = await q(sb().from('hafalan_antrean').select('user_id,masuk,giliran').eq('tanggal', wib().tgl).is('selesai', null).order('masuk', { ascending: true })); } catch (e) { H.antreHariIni = null; }
      H.jmlTunggu = H.antre.length; perbaruiAngkaTab();
    } catch (er) { isi.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div>`; return; }
    if (H.tab !== 'periksa') return;
    const gP = (s) => (H.petaPeserta[s.user_id] || {}).gender;
    const cariS = (s) => [namaPeserta(s.user_id), s.label, s.catatan, s.alasan, s.diperiksa_nama].join(' ');
    const namaS = (s) => namaPeserta(s.user_id);
    isi.innerHTML = `${kartuTebusTunggu()}${htmlAntreAdmin()}
      <div class="hf-kartu"><h3>${ik('perisai')}Menunggu pemeriksaan</h3>
        ${srHtml('periksa', { data: () => H.antre, cari: cariS, placeholder: 'Cari nama peserta atau surah', tgl: (s) => s.tanggal, per: 5, perOpsi: [5, 10, 20],
          chip: [chipGenderSr(gP), { k: 'w', opsi: [['semua', 'Semua waktu'], ['tepat', 'Tepat waktu', (s) => s.tepat_waktu], ['telat', 'Terlambat', (s) => !s.tepat_waktu]] }],
          urut: [['lama', 'Terlama dulu (antrean)', (a, b) => waktuMs(a.dikirim_pada) - waktuMs(b.dikirim_pada)], ['baru', 'Terbaru dulu', (a, b) => waktuMs(b.dikirim_pada) - waktuMs(a.dikirim_pada)], ...urutNama(namaS), ['ayat', 'Ayat terbanyak', (a, b) => b.jumlah_ayat - a.jumlah_ayat], ['durasi', 'Rekaman terpanjang', (a, b) => (b.audio_durasi || 0) - (a.audio_durasi || 0)]],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar" style="gap:12px">${d.map(kartuPeriksa).join('')}</div>` : kosong),
          kosong: `<div class="hf-kosong">${ik('centang')}Semua setoran sudah diperiksa.</div>` })}
      </div>
      <div class="hf-kartu"><h3>${ik('riwayat')}Baru diperiksa</h3>
        ${srHtml('diperiksa', { data: () => H.baruDiperiksa, cari: cariS, placeholder: 'Cari nama, surah, atau pemeriksa', tgl: (s) => s.tanggal, per: 10, perOpsi: [10, 20, 50],
          chip: [chipGenderSr(gP), { k: 'st', opsi: [['semua', 'Semua hasil'], ['disetujui', 'Disetujui', (s) => s.status === 'disetujui'], ['ulangi', 'Perlu diulang', (s) => s.status === 'ulangi']] }],
          urut: [['baru', 'Terbaru diperiksa', (a, b) => waktuMs(b.diperiksa_pada) - waktuMs(a.diperiksa_pada)], ['lama', 'Terlama diperiksa', (a, b) => waktuMs(a.diperiksa_pada) - waktuMs(b.diperiksa_pada)], ...urutNama(namaS)],
          baris: (d, kosong) => (d.length ? baruHtml(d) : kosong), kosong: '<div class="hf-kosong">Belum ada.</div>', setelah: () => segarkanPilihan() })}
      </div>`;
    isi.onclick = klikPeriksa;
    isi.onchange = ubahPilihan;
    segarkanPilihan();
  }
  /* ---------- 1.0.2: daftar "Baru diperiksa" bisa dipilih & dihapus ---------- */
  function baruHtml(daftar) {
    if (!H.pilihBaru) H.pilihBaru = new Set();
    const ada = new Set((H.baruDiperiksa || []).map((s) => String(s.id)));
    [...H.pilihBaru].forEach((id) => { if (!ada.has(id)) H.pilihBaru.delete(id); });
    if (!daftar.length) return '<div class="hf-kosong">Belum ada.</div>';
    return `<div class="hf-pilih-bar"><label><input type="checkbox" class="hf-cek" data-hf-semua aria-label="Pilih semua di halaman ini">Pilih semua di halaman ini</label><span class="jml" data-hf-jml></span>
        <button class="hf-btn kecil merah" data-hf-hapus-pilih disabled>${ik('sampah')}Hapus terpilih</button></div>
      <div class="hf-daftar">${daftar.map((s) => { const on = H.pilihBaru.has(String(s.id)); return `<div class="hf-baris${on ? ' terpilih' : ''}" data-setoran="${s.id}"><input type="checkbox" class="hf-cek" data-hf-pilih="${s.id}" aria-label="Pilih setoran ${esc(namaPeserta(s.user_id))}"${on ? ' checked' : ''}><div class="hf-avatar ${(H.petaPeserta[s.user_id] || {}).gender === 'wanita' ? 'wanita' : ''}">${esc(inisial(namaPeserta(s.user_id)))}</div><div class="isi"><b>${esc(namaPeserta(s.user_id))}</b><small>${esc(s.label)} · ${esc(labelTgl(s.tanggal, true))} · oleh ${esc(s.diperiksa_nama || 'admin')}${s.alasan ? ' · ' + esc(s.alasan) : ''}</small>${H.komAdmin && H.komAdmin.has(String(s.id)) ? `<small class="hf-kom-tanda">${ik('pesan')}Komentar belum dibaca peserta</small>` : ''}</div>${chipStatus(s)}${s.user_id !== O.userId ? `<button class="hf-btn kecil" data-hf-ubah="${s.id}" title="Ubah keputusan">Ubah</button>` : ''}<button class="hf-btn kecil merah ikon" data-hf-hapus="${s.id}" title="Hapus setoran" aria-label="Hapus setoran">${ik('sampah')}</button></div>`; }).join('')}</div>`;
  }
  function segarkanPilihan() {
    const isi = isiEl(); if (!isi) return;
    const kotak = [...isi.querySelectorAll('[data-hf-pilih]')];
    const n = kotak.filter((k) => k.checked).length, total = H.pilihBaru ? H.pilihBaru.size : n;
    kotak.forEach((k) => k.closest('.hf-baris').classList.toggle('terpilih', k.checked));
    const semua = isi.querySelector('[data-hf-semua]');
    if (semua) { semua.checked = n > 0 && n === kotak.length; semua.indeterminate = n > 0 && n < kotak.length; }
    const jml = isi.querySelector('[data-hf-jml]'); if (jml) jml.textContent = total ? `${total} dipilih` : '';
    const b = isi.querySelector('[data-hf-hapus-pilih]');
    if (b) { b.disabled = !total; b.innerHTML = `${ik('sampah')}Hapus terpilih${total ? ` (${total})` : ''}`; }
  }
  function ubahPilihan(e) {
    const t = e.target;
    if (t.matches('[data-hf-semua]')) {
      t.closest('.hf-kartu').querySelectorAll('[data-hf-pilih]').forEach((k) => { k.checked = t.checked; if (t.checked) H.pilihBaru.add(k.dataset.hfPilih); else H.pilihBaru.delete(k.dataset.hfPilih); });
      return segarkanPilihan();
    }
    if (t.matches('[data-hf-pilih]')) {
      if (t.checked) H.pilihBaru.add(t.dataset.hfPilih); else H.pilihBaru.delete(t.dataset.hfPilih);
      return segarkanPilihan();
    }
  }
  async function hapusSetoran(ids, btn) {
    const daftar = H.baruDiperiksa.filter((s) => ids.includes(String(s.id)));
    if (!daftar.length) return;
    const satu = daftar.length === 1 ? daftar[0] : null;
    const ya = await konfirmasi({
      bahaya: true, ikon: 'sampah', ikonYa: 'sampah',
      judul: satu ? 'Hapus setoran ini?' : `Hapus ${daftar.length} setoran terpilih?`,
      pesan: 'Setoran dan rekamannya dihapus permanen dan tidak bisa dikembalikan.',
      rinci: (satu ? `<b>${esc(namaPeserta(satu.user_id))}</b> · ${esc(satu.label)} · ${esc(labelTgl(satu.tanggal, true))}<br>` : '')
        + 'Tanggal setoran yang dihapus ditandai <b>dimaafkan</b>, sehingga tidak menimbulkan utang.',
      ya: satu ? 'Hapus' : `Hapus ${daftar.length} setoran`
    });
    if (!ya) return;
    if (btn) btn.disabled = true;
    try {
      const terhapus = await q(sb().from('hafalan_setoran').delete().in('id', daftar.map((s) => s.id)).select('id'));
      const idTerhapus = new Set((terhapus || []).map((x) => String(x.id)));
      if (!idTerhapus.size) throw new Error('Setoran tidak terhapus. Pastikan akun Anda admin.');
      const path = daftar.filter((s) => idTerhapus.has(String(s.id)) && s.audio_path && !s.audio_dihapus).map((s) => s.audio_path);
      if (path.length) { try { await sb().storage.from(BUCKET).remove(path); } catch (e) { /* berkas yang tertinggal dibersihkan manual */ } }
      idTerhapus.forEach((id) => H.pilihBaru.delete(id));
      H.baruDiperiksa = H.baruDiperiksa.filter((s) => !idTerhapus.has(String(s.id)));
      if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Admin'} menghapus ${idTerhapus.size} setoran hafalan (${daftar.filter((s) => idTerhapus.has(String(s.id))).map((s) => namaPeserta(s.user_id) + ' ' + s.label).join(', ')})`); } catch (e) {}
      toast(idTerhapus.size === 1 ? 'Setoran dihapus' : `${idTerhapus.size} setoran dihapus`);
      gambarPeriksa();
    } catch (er) { if (btn) btn.disabled = false; peringatan('Gagal menghapus', pesanGalat(er), 'error'); }
  }
  function kartuPeriksa(s) {
    (H.kartuS || (H.kartuS = new Map())).set(String(s.id), s);
    const p = H.petaPeserta[s.user_id] || {};
    const milikSendiri = s.user_id === O.userId;
    return `<div class="hf-periksa" data-kartu="${s.id}">
      <div class="atas"><div class="hf-ava-wrap"><div class="hf-avatar ${p.gender === 'wanita' ? 'wanita' : ''}">${esc(inisial(namaPeserta(s.user_id)))}</div><i class="hf-titik ${hadirKelas(s.user_id)}" data-hadir-t="${s.user_id}"></i></div>
        <div class="isi"><div class="hf-nama-baris"><b>${esc(namaPeserta(s.user_id))}</b>${hadirHtml(s.user_id)}</div>
          <div class="meta">${chipGender(p.gender)}<span>${esc(labelTgl(s.tanggal, true))} · ${labelJam(s.dikirim_pada)} WIB</span>${s.tepat_waktu ? `<span class="hf-chip ok">Sebelum ${labelBatas()}</span>${chipTambahan(s)}` : chipWaktu(s)}${s.audio_durasi ? `<span class="hf-chip abu">${durasi(s.audio_durasi)}</span>` : ''}</div></div></div>
      <div class="ayat">${esc(s.label)} <span style="font-weight:600;color:#64748b">· ${s.jumlah_ayat} ayat · target ${esc(p.target_harian || '-')}</span></div>
      ${s.catatan ? `<div class="hf-ket"><b>Catatan peserta:</b> ${esc(s.catatan)}</div>` : ''}
      ${s.audio_path && !s.audio_dihapus ? `<button class="hf-btn" style="margin-top:10px;width:100%" data-hf-dengar="${esc(s.audio_path)}" data-hf-ikuti="${s.id}">${ik('putar')}Dengarkan & periksa per kata</button>` : '<div class="hf-pesan awas">' + ik('awas') + '<span>Rekaman tidak tersedia.</span></div>'}
      ${milikSendiri ? `<div class="hf-pesan info">${ik('info')}<span>Ini setoran Anda sendiri. Setoran admin diperiksa oleh admin lain.</span></div>` : `
      <div class="alasan" data-alasan hidden><label class="hf-label">Alasan diminta ulang (wajib)</label><textarea class="hf-area" maxlength="500" placeholder="Tuliskan bagian yang perlu diperbaiki"></textarea>
        <div class="hf-cepat">${ALASAN_CEPAT.map((a) => `<button type="button" data-cepat="${esc(a)}">${esc(a)}</button>`).join('')}</div></div>
      <div class="komentar" data-komentar hidden><label class="hf-label" for="hf-kom-${s.id}">Komentar untuk peserta <span style="font-weight:600;color:#64748b">(opsional)</span></label><textarea id="hf-kom-${s.id}" class="hf-area" maxlength="500" placeholder="Contoh: Bacaan sudah lancar, pertahankan. Perhatikan mad di ayat 3."></textarea>
        <div class="hf-ket" style="margin:6px 0 0">${ik('info')}Dikirim bersama persetujuan. Komentar terhapus otomatis setelah dibuka peserta.</div></div>
      <div class="hf-aksi"><button class="hf-btn hijau" data-hf-ok="${s.id}">${ik('centang')}Setujui</button><button class="hf-btn" data-hf-kom="${s.id}">${ik('pesan')}Tambah komentar</button><button class="hf-btn merah" data-hf-ulang="${s.id}">${ik('ulang')}Minta ulang</button></div>`}
    </div>`;
  }
  async function klikPeriksa(e) {
    const hp = e.target.closest('[data-hf-hapus-pilih]');
    if (hp) return hapusSetoran([...H.pilihBaru], hp);
    const h1 = e.target.closest('[data-hf-hapus]');
    if (h1) return hapusSetoran([h1.dataset.hfHapus], h1);
    const g = e.target.closest('[data-hf-g]');
    if (g) { H.saringG = g.dataset.hfG; return gambarPeriksa(); }
    const dg = e.target.closest('[data-hf-dengar]');
    if (dg) { dg.dataset.path = dg.dataset.hfDengar; return putarRekaman(dg); }
    const cp = e.target.closest('[data-cepat]');
    if (cp) { const ta = cp.closest('[data-alasan]').querySelector('textarea'); ta.value = ta.value ? ta.value.replace(/\s*$/, '. ') + cp.dataset.cepat : cp.dataset.cepat; ta.focus(); return; }
    const km = e.target.closest('[data-hf-kom]');
    if (km) {
      const box = km.closest('.hf-periksa').querySelector('[data-komentar]');
      box.hidden = !box.hidden;
      km.classList.toggle('on', !box.hidden);
      km.innerHTML = box.hidden ? ik('pesan') + 'Tambah komentar' : ik('tutup') + 'Tanpa komentar';
      if (box.hidden) box.querySelector('textarea').value = ''; else box.querySelector('textarea').focus();
      return;
    }
    const ok = e.target.closest('[data-hf-ok]');
    if (ok) {
      const box = ok.closest('.hf-periksa').querySelector('[data-komentar]');
      const kom = box && !box.hidden ? box.querySelector('textarea').value.trim() : '';
      return putuskan(ok.dataset.hfOk, 'disetujui', null, ok, kom);
    }
    const ul = e.target.closest('[data-hf-ulang]');
    if (ul) {
      const kartu = ul.closest('.hf-periksa'), box = kartu.querySelector('[data-alasan]');
      if (box.hidden) { box.hidden = false; box.querySelector('textarea').focus(); ul.innerHTML = ik('kirim') + 'Kirim permintaan ulang'; return; }
      const alasan = box.querySelector('textarea').value.trim();
      if (!alasan) { box.querySelector('textarea').focus(); return peringatan('Alasan wajib diisi', 'Tuliskan alasan agar peserta tahu bagian yang perlu diperbaiki.'); }
      return putuskan(ul.dataset.hfUlang, 'ulangi', alasan, ul);
    }
    const ub = e.target.closest('[data-hf-ubah]');
    if (ub) {
      const s = H.baruDiperiksa.find((x) => String(x.id) === ub.dataset.hfUbah); if (!s) return;
      const ya = await konfirmasi({ ikon: 'ulang', ikonYa: 'ulang', judul: 'Ubah keputusan?',
        pesan: 'Setoran ini dikembalikan ke antrean "Menunggu pemeriksaan" agar bisa diperiksa ulang.',
        rinci: `<b>${esc(namaPeserta(s.user_id))}</b> · ${esc(s.label)} · ${esc(labelTgl(s.tanggal, true))}`, ya: 'Kembalikan ke antrean' });
      if (!ya) return;
      try { await q(sb().from('hafalan_setoran').update({ status: 'menunggu', alasan: null, diperiksa_nama: null }).eq('id', s.id)); try { await sb().from('hafalan_komentar').delete().eq('setoran_id', s.id); } catch (e) {} gambarPeriksa(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
    }
  }
  async function putuskan(id, status, alasan, btn, komentar) {
    btn.disabled = true;
    try {
      const row = await q(sb().from('hafalan_setoran').update({ status, alasan, diperiksa_nama: O.namaSaya || 'Admin' }).eq('id', id).select().single());
      if (komentar && status === 'disetujui') {
        try {
          const { error } = await sb().from('hafalan_komentar').upsert({ setoran_id: row.id, user_id: row.user_id, isi: komentar.slice(0, 500), admin_nama: O.namaSaya || 'Admin', dibuat: new Date().toISOString() }, { onConflict: 'setoran_id' });
          if (error) throw error;
        } catch (er) { peringatan('Setoran disetujui, komentar gagal terkirim', /relation|does not exist|schema cache|PGRST/i.test(String(er && (er.message || er.code))) ? 'Jalankan sql-hafalan-komentar.sql di Supabase SQL Editor lebih dulu.' : pesanGalat(er), 'warning'); }
      }
      if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Admin'} ${status === 'disetujui' ? 'menyetujui' : 'meminta ulang'} setoran ${namaPeserta(row.user_id)} (${row.label})`); } catch (e) {}
      toast(status === 'disetujui' ? (komentar ? 'Setoran disetujui · komentar terkirim' : 'Setoran disetujui') : 'Permintaan ulang terkirim');
      kirimGas('hafalan_keputusan', { setoran_id: row.id });
      const kartu = H.el.querySelector(`[data-kartu="${id}"]`); if (kartu) kartu.style.opacity = '.4';
      gambarPeriksa();
    } catch (er) { btn.disabled = false; peringatan('Gagal menyimpan', pesanGalat(er), 'error'); }
  }

  /* =====================================================================
   * ADMIN: REKAP & UTANG MURAJAAH
   * ===================================================================== */
  function rentangPeriode(k) {
    const hari = wib().tgl; const [y, m] = hari.split('-').map(Number);
    if (k === 'lalu') { const a = new Date(Date.UTC(y, m - 2, 1)), b = new Date(Date.UTC(y, m - 1, 0)); return [a.toISOString().slice(0, 10), b.toISOString().slice(0, 10)]; }
    if (k === '30') return [tambahHari(hari, -29), hari];
    if (k === 'kustom' && H.periodeKustom) return H.periodeKustom.slice();
    return [`${hari.slice(0, 7)}-01`, hari];
  }
  const rasioPatuh = (b) => (b.wajib ? Math.min(1, b.ok / b.wajib) : -1);
  async function gambarRekap(diam) {
    const isi = isiEl();
    const per = H.periode || 'ini';
    const [dari, sampai] = rentangPeriode(per);
    let st, uz, inf;
    try {
      if (!diam) { try { await sb().rpc('hf_sinkron_infaq', {}); } catch (e) {} }
      await muatAdminDasar();
      [st, uz, inf] = await Promise.all([
        q(sb().from('hafalan_setoran').select('id,user_id,tanggal,status,tepat_waktu,jumlah_ayat').gte('tanggal', dari).lte('tanggal', sampai).limit(5000)),
        q(sb().from('hafalan_uzur').select('user_id,tanggal').gte('tanggal', dari).lte('tanggal', sampai).limit(5000)),
        q(sb().from('hafalan_infaq').select('*').order('tanggal', { ascending: false }).limit(5000))
      ]);
    } catch (er) { isi.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div>`; return; }
    if (H.tab !== 'rekap') return;
    const hari = wib().tgl, akhirFinal = sebelumBatas() ? tambahHari(hari, -1) : hari;
    const saring = H.saringG || 'semua';
    const baris = H.semuaPeserta.filter((p) => saring === 'semua' || p.gender === saring).map((p) => {
      const uzSet = new Set(uz.filter((u) => u.user_id === p.user_id).map((u) => u.tanggal));
      let wajib = 0;
      for (let t = dari > p.mulai ? dari : p.mulai; t <= (sampai < akhirFinal ? sampai : akhirFinal); t = tambahHari(t, 1)) { if (!hariLibur(t) && !uzSet.has(t)) wajib++; }
      const sp = st.filter((s) => s.user_id === p.user_id);
      const ok = new Set(sp.filter((s) => s.status === 'disetujui' && s.tepat_waktu).map((s) => s.tanggal)).size;
      const ayat = sp.filter((s) => s.status === 'disetujui').reduce((a, s) => a + s.jumlah_ayat, 0);
      const ip = inf.filter((i) => i.user_id === p.user_id && i.tanggal >= dari && i.tanggal <= sampai);
      const semuaBelum = inf.filter((i) => i.user_id === p.user_id && !i.lunas);
      return { p, wajib, ok, ayat, uzur: uzSet.size, bolos: ip.length, belum: semuaBelum.length, belumIds: semuaBelum.map((i) => i.id), daftarBelum: semuaBelum };
    });
    H.rekapBaris = baris; H.rekapPeriode = [dari, sampai];
    const totalBelum = baris.reduce((a, b) => a + b.belum, 0);
    isi.innerHTML = `<div class="hf-saring">
        ${[['ini', 'Bulan ini'], ['lalu', 'Bulan lalu'], ['30', '30 hari terakhir'], ['kustom', 'Rentang tanggal']].map(([k, n]) => `<button data-hf-per="${k}" class="${per === k ? 'on' : ''}">${k === 'kustom' ? ik('kalender') : ''}${n}</button>`).join('')}
        ${per === 'kustom' ? `<span class="hf-rentang-p"><input type="date" data-hf-kd value="${dari}" max="${hari}" aria-label="Dari tanggal"><span>–</span><input type="date" data-hf-ks value="${sampai}" max="${hari}" aria-label="Sampai tanggal"></span>` : ''}
        <span style="width:8px"></span>
        ${[['semua', 'Semua'], ['pria', 'Pria'], ['wanita', 'Wanita']].map(([k, n]) => `<button data-hf-g="${k}" class="${saring === k ? 'on' : ''}">${n}</button>`).join('')}
        <span style="flex:1"></span><button class="hf-btn kecil" data-hf-salin>${ik('salin')}Salin rekap</button></div>
      <div class="hf-grid" style="margin-bottom:12px">
        <div class="hf-stat"><small>${ik('pengguna')}Peserta aktif</small><b>${baris.filter((b) => b.p.aktif).length}</b><span>${esc(labelTgl(dari, true))} – ${esc(labelTgl(sampai, true))}</span></div>
        <div class="hf-stat"><small>${ik('centang')}Setor tepat waktu</small><b>${baris.reduce((a, b) => a + b.ok, 0)} hari</b><span>dari ${baris.reduce((a, b) => a + b.wajib, 0)} hari wajib</span></div>
        <div class="hf-stat"><small>${ik('buku')}Utang murajaah</small><b style="color:${warnaUtang(totalBelum)}">${totalBelum} utang</b><span>belum ditebus, semua periode</span></div>
      </div>
      ${srHtml('rekap', { data: () => H.rekapBaris || [], cari: (b) => b.p.nama || namaPeserta(b.p.user_id), placeholder: 'Cari nama peserta', per: 20, perOpsi: [10, 20, 50],
        chip: [{ k: 'inf', opsi: [['semua', 'Semua peserta'], ['belum', 'Punya utang', (b) => b.belum > 0], ['lunas', 'Tanpa utang', (b) => !b.belum]] }, { k: 'akt', opsi: [['semua', 'Semua status'], ['aktif', 'Aktif', (b) => b.p.aktif], ['henti', 'Berhenti', (b) => !b.p.aktif]] }],
        urut: [...urutNama((b) => b.p.nama || namaPeserta(b.p.user_id)), ['patuh', 'Kepatuhan tertinggi', (a, b) => rasioPatuh(b) - rasioPatuh(a)], ['patuh-r', 'Kepatuhan terendah', (a, b) => rasioPatuh(a) - rasioPatuh(b)], ['belum', 'Utang terbanyak', (a, b) => b.belum - a.belum], ['ayat', 'Ayat disetujui terbanyak', (a, b) => b.ayat - a.ayat], ['infaq', 'Bolos terbanyak', (a, b) => b.bolos - a.bolos]],
        baris: (d, kosong) => `<div class="hf-kartu" style="padding:0;overflow:hidden"><div class="hf-tabel-wrap" style="border:0;border-radius:0"><table class="hf-tabel"><thead><tr>
        <th>Peserta</th><th class="angka">Hari wajib</th><th class="angka">Tepat waktu</th><th class="angka">Kepatuhan</th><th class="angka">Ayat disetujui</th><th class="angka">Uzur</th><th class="angka">Hari bolos</th><th class="angka">Utang murajaah</th><th></th></tr></thead><tbody>
        ${d.length ? d.map((b) => `<tr><td><div style="display:flex;align-items:center;gap:8px"><b>${esc(b.p.nama || namaPeserta(b.p.user_id))}</b>${chipGender(b.p.gender)}${b.p.aktif ? '' : '<span class="hf-chip abu">Berhenti</span>'}</div></td>
          <td class="angka">${b.wajib}</td><td class="angka">${b.ok}</td><td class="angka">${b.wajib ? Math.round(Math.min(1, b.ok / b.wajib) * 100) + '%' : '-'}</td><td class="angka">${b.ayat}</td><td class="angka">${b.uzur}</td>
          <td class="angka">${b.bolos || '-'}</td>
          <td class="angka" style="color:${warnaUtang(b.belum)};font-weight:800">${b.belum}</td>
          <td style="white-space:nowrap">${b.belum ? `<button class="hf-btn kecil" data-hf-detail="${b.p.user_id}">Rincian</button> <button class="hf-btn kecil hijau" data-hf-lunas="${b.p.user_id}">Tandai selesai</button>` : ''}</td></tr>`).join('') : `<tr><td colspan="9">${kosong}</td></tr>`}
      </tbody></table></div></div>`, kosong: '<div class="hf-kosong">Belum ada peserta.</div>' })}
      <div class="hf-ket">Hari wajib dihitung sejak tanggal mulai peserta, tidak termasuk hari libur, uzur, dan hari ini sebelum ${labelBatas()} WIB.</div>
      <div class="hf-kartu" data-tebusan-admin style="margin-top:12px"><h3>${ik('buku')}Tebusan murajaah terbaru</h3><div class="isi-t"><div class="hf-muat"><i></i> Memuat…</div></div>
        <div class="hf-ket">Murajaah yang lulus otomatis menebus satu utang. Dengarkan rekaman bila perlu; tebusan yang tidak sah dapat dibatalkan sehingga utangnya kembali. Tebusan yang <b>diajukan</b> peserta (pemeriksa belum meluluskan) menunggu keputusan Anda: dengarkan rekamannya lalu Terima atau Tolak.</div></div>`;
    isi.onclick = klikRekap;
    isi.onchange = (e) => {
      const t = e.target; if (!t.matches('[data-hf-kd],[data-hf-ks]')) return;
      let a = isi.querySelector('[data-hf-kd]').value || dari, b = isi.querySelector('[data-hf-ks]').value || sampai;
      if (a > b) [a, b] = [b, a];
      H.periodeKustom = [a, b]; gambarRekap(true);
    };
    muatTebusanAdmin(isi);
  }
  const chipTebus = (t, saya) => (t.status === 'menunggu' ? `<span class="hf-chip tunggu">${ik('jam')}${saya ? 'Menunggu admin' : 'Menunggu keputusan'}</span>`
    : t.status === 'ditolak' ? `<span class="hf-chip batal">${saya ? 'Ditolak admin' : 'Ditolak'}</span>`
    : t.status === 'dibatalkan' ? `<span class="hf-chip batal">${saya ? 'Dibatalkan admin' : 'Dibatalkan'}</span>` : `<span class="hf-chip tebus">${ik('centang')}Ditebus</span>`);
  const barisTebusanAdmin = (t) => `<div class="hf-baris"><div class="isi"><b>${esc(namaPeserta(t.user_id))} · ${esc(t.label)}</b><small>${t.status === 'menunggu' || t.status === 'ditolak' ? 'Diajukan peserta (pemeriksa belum meluluskan) untuk utang' : 'Menebus utang'} ${esc(labelTgl(t.infaq_tanggal, true))} · ${esc(labelTgl(wib(new Date(t.dibuat)).tgl, true))} ${labelJam(t.dibuat)} WIB${t.audio_durasi ? ' · ' + durasi(t.audio_durasi) : ''}${infoTebus(t)}${t.status === 'dibatalkan' || t.status === 'ditolak' ? ' · ' + (t.status === 'ditolak' ? 'ditolak ' : 'dibatalkan ') + esc(t.dibatalkan_oleh || '') + (t.alasan_batal ? ': ' + esc(t.alasan_batal) : '') : ''}</small>${Array.isArray(t.kode) && t.kode.length ? `<small>Kode di awal rekaman: ${t.kode.map((k) => esc(labelAyat(k))).join(', lalu ')}</small>` : ''}${Array.isArray(t.rincian) && t.rincian.length ? `<small class="hf-rinci-t">Perlu didengar: ${t.rincian.slice(0, 8).map((r) => `${esc(labelAyat(r.k))} <span lang="ar">${esc(r.t)}</span> (${r.j === 'ragu' ? 'ragu' : r.j === 'terlewat' ? 'terlewat' : 'salah'})`).join(' · ')}${t.rincian.length > 8 ? ' · …' : ''}</small>` : ''}</div>
      ${t.sumber === 'unggah' ? `<span class="hf-chip unggah">${ik('unggah')}Unggahan</span>` : ''}
      ${chipTebus(t)}
      ${t.audio_path && !t.rekaman_dihapus ? `<button class="hf-btn kecil" data-hf-dengar-t data-hf-ikuti-t="${t.id}" data-path="${esc(t.audio_path)}">${ik('putar')}Dengarkan</button>` : ''}
      ${t.status === 'menunggu' ? `<button class="hf-btn kecil hijau" data-hf-terima-t="${t.id}">${ik('centang')}Terima</button><button class="hf-btn kecil merah" data-hf-tolak-t="${t.id}">${ik('silang')}Tolak</button>` : ''}
      ${t.status === 'sah' ? `<button class="hf-btn kecil merah" data-hf-batal-t="${t.id}">Batalkan</button>` : ''}</div>`;
  async function muatTebusanAdmin(isi) {
    const k = isi.querySelector('[data-tebusan-admin]'); if (!k) return;
    let rows;
    try { rows = await q(sb().from('hafalan_tebusan').select('*').order('dibuat', { ascending: false }).limit(300)); }
    catch (er) {
      if (!k.isConnected) return;
      const m = pesanGalat(er);
      k.querySelector('.isi-t').innerHTML = /hafalan_tebusan|does not exist|schema cache/i.test(String((er && er.message) || '')) ? `<div class="hf-pesan awas">${ik('info')}<span>Fitur tebusan belum aktif. Jalankan sql-hafalan-tebusan.sql di Supabase.</span></div>` : `<div class="hf-pesan salah">${ik('awas')}<span>${esc(m)}</span></div>`;
      return;
    }
    if (!H || H.tab !== 'rekap' || !k.isConnected) return;
    H.tebusanAdmin = (rows || []).slice().sort((a, b) => (b.status === 'menunggu') - (a.status === 'menunggu'));
    const nTunggu = H.tebusanAdmin.filter((t) => t.status === 'menunggu').length, h3 = k.querySelector('h3');
    if (h3) h3.innerHTML = `${ik('buku')}Tebusan murajaah terbaru${nTunggu ? ` <span class="hf-chip tunggu" style="margin-left:6px">${ik('jam')}${nTunggu} menunggu keputusan</span>` : ''}`;
    k.querySelector('.isi-t').innerHTML = H.tebusanAdmin.length ? srHtml('tebusan', { data: () => H.tebusanAdmin, cari: (t) => [namaPeserta(t.user_id), t.label, t.alasan_batal, t.dibatalkan_oleh].join(' '), placeholder: 'Cari nama peserta atau surah', tgl: (t) => tglWib(t.dibuat), per: 5, perOpsi: [5, 10, 20],
        chip: [{ k: 'st', opsi: [['semua', 'Semua'], ['tunggu', 'Menunggu keputusan', (t) => t.status === 'menunggu'], ['sah', 'Ditebus', (t) => t.status === 'sah'], ['batal', 'Dibatalkan / ditolak', (t) => t.status === 'dibatalkan' || t.status === 'ditolak']] }, { k: 'sb', opsi: [['semua', 'Semua sumber'], ['rekam', 'Rekam langsung', (t) => t.sumber !== 'unggah'], ['unggah', 'Unggahan', (t) => t.sumber === 'unggah']] }],
        urut: [['baru', 'Terbaru', (a, b) => waktuMs(b.dibuat) - waktuMs(a.dibuat)], ['lama', 'Terlama', (a, b) => waktuMs(a.dibuat) - waktuMs(b.dibuat)], ...urutNama((t) => namaPeserta(t.user_id))],
        baris: (d, kosong) => (d.length ? `<div class="hf-daftar">${d.map(barisTebusanAdmin).join('')}</div>` : kosong) }) : `<div class="hf-kosong">${ik('buku')}Belum ada tebusan.</div>`;
  }
  function batalTebusan(id) {
    const d = dialog('Batalkan tebusan?', `<p class="hf-ket" style="margin:0 0 8px">Utang yang ditebus kembali tercatat <b>belum ditebus</b>. Peserta dapat menebusnya lagi dengan hafalan berikutnya.</p>
      <label class="hf-label" for="hf-alasan-t">Alasan (dilihat peserta)</label><textarea id="hf-alasan-t" class="hf-area" maxlength="200" placeholder="Mis. bacaan pada rekaman tidak sesuai"></textarea>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn merah" data-ok>${ik('silang')}Batalkan tebusan</button>`);
    d.kaki.querySelector('[data-ok]').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const { error } = await sb().rpc('hf_tebus_batal', { p_id: Number(id), p_alasan: d.badan.querySelector('#hf-alasan-t').value.trim() || null });
        if (error) throw error;
        d.paksaTutup(); toast('Tebusan dibatalkan'); gambarRekap();
      } catch (er) { btn.disabled = false; peringatan('Gagal membatalkan', pesanGalat(er), 'error'); }
    });
  }
  async function terimaTebusan(id, btn) {
    const t = (H.tebusanAdmin || []).find((x) => String(x.id) === String(id));
    if (!await konfirmasi({ ikon: 'centang', ikonYa: 'centang', judul: 'Terima tebusan?', pesan: `Bacaan ${t ? t.label : ''} dinyatakan sah. Satu utang murajaah ${t ? namaPeserta(t.user_id) : 'peserta'} tercatat ditebus.`, ya: 'Ya, terima' })) return;
    if (btn) btn.disabled = true;
    try {
      const { error } = await sb().rpc('hf_tebus_terima', { p_id: Number(id) }); if (error) throw error;
      if (O.log && t) try { O.log('HAFALAN', `${O.namaSaya || 'Admin'} menerima tebusan murajaah ${namaPeserta(t.user_id)} (${t.label})`); } catch (e) {}
      toast('Tebusan diterima · satu utang ditebus'); gambarRekap(); hitungTebusTunggu(false);
    } catch (er) { if (btn) btn.disabled = false; peringatan('Gagal menerima', pesanGalat(er), 'error'); }
  }
  function tolakTebusan(id) {
    const d = dialog('Tolak tebusan?', `<p class="hf-ket" style="margin:0 0 8px">Utang tetap <b>belum ditebus</b>. Peserta dapat menguji ulang hafalan ini.</p>
      <label class="hf-label" for="hf-alasan-tt">Alasan (dilihat peserta)</label><textarea id="hf-alasan-tt" class="hf-area" maxlength="200" placeholder="Mis. ada ayat yang terlewat pada rekaman"></textarea>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn merah" data-ok>${ik('silang')}Tolak tebusan</button>`);
    d.kaki.querySelector('[data-ok]').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const { error } = await sb().rpc('hf_tebus_tolak', { p_id: Number(id), p_alasan: d.badan.querySelector('#hf-alasan-tt').value.trim() || null });
        if (error) throw error;
        d.paksaTutup(); toast('Tebusan ditolak'); gambarRekap(); hitungTebusTunggu(false);
      } catch (er) { btn.disabled = false; peringatan('Gagal menolak', pesanGalat(er), 'error'); }
    });
  }
  async function klikRekap(e) {
    const dt = e.target.closest('[data-hf-dengar-t]'); if (dt) return putarRekaman(dt);
    const tt = e.target.closest('[data-hf-terima-t]'); if (tt) return terimaTebusan(tt.dataset.hfTerimaT, tt);
    const tl = e.target.closest('[data-hf-tolak-t]'); if (tl) return tolakTebusan(tl.dataset.hfTolakT);
    const bt = e.target.closest('[data-hf-batal-t]'); if (bt) return batalTebusan(bt.dataset.hfBatalT);
    const per = e.target.closest('[data-hf-per]'); if (per) { H.periode = per.dataset.hfPer; if (H.periode === 'kustom' && !H.periodeKustom) H.periodeKustom = H.rekapPeriode ? H.rekapPeriode.slice() : rentangPeriode('ini'); return gambarRekap(true); }
    const g = e.target.closest('[data-hf-g]'); if (g) { H.saringG = g.dataset.hfG; return gambarRekap(); }
    if (e.target.closest('[data-hf-salin]')) {
      const [a, b] = H.rekapPeriode;
      const t = [`*Rekap Hafalan Al-Qur’an KEKAL*`, `${labelTgl(a)} – ${labelTgl(b)}`, ''].concat(srHasil('rekap').map((r, i) => `${i + 1}. ${r.p.nama || namaPeserta(r.p.user_id)} (${r.p.gender === 'wanita' ? 'W' : 'P'}): ${r.ok}/${r.wajib} hari tepat waktu, ${r.ayat} ayat${r.belum ? ', ' + r.belum + ' utang murajaah' : ''}`)).join('\n');
      try { await navigator.clipboard.writeText(t); toast('Rekap disalin. Tempel di WhatsApp atau Telegram.'); } catch (er) { window.prompt('Salin rekap berikut:', t); }
      return;
    }
    const det = e.target.closest('[data-hf-detail]');
    if (det) {
      const r = H.rekapBaris.find((x) => x.p.user_id === det.dataset.hfDetail); if (!r) return;
      const d = dialog('Utang murajaah · ' + (r.p.nama || ''), `<div class="hf-daftar">${r.daftarBelum.map((i) => `<label class="hf-baris" style="cursor:pointer"><input type="checkbox" value="${i.id}" style="width:17px;height:17px;accent-color:#0f766e"><div class="isi"><b>${esc(labelTgl(i.tanggal))}</b><small>${esc(SEBAB[i.sebab] || i.sebab)}</small></div></label>`).join('')}</div>`,
        `<button class="hf-btn merah" data-hapus>${ik('sampah')}Hapus (maafkan)</button><span style="flex:1"></span><button class="hf-btn hijau" data-ok>${ik('centang')}Tandai selesai</button>`);
      const pilih = () => [...d.badan.querySelectorAll('input:checked')].map((x) => +x.value);
      d.kaki.querySelector('[data-ok]').addEventListener('click', async () => { const ids = pilih(); if (!ids.length) return; try { await q(sb().from('hafalan_infaq').update({ lunas: true, nominal: 0 }).in('id', ids)); d.paksaTutup(); toast('Utang ditandai selesai'); gambarRekap(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); } });
      d.kaki.querySelector('[data-hapus]').addEventListener('click', async () => { const ids = pilih(); if (!ids.length) return; const ya = await konfirmasi({ bahaya: true, ikon: 'sampah', ikonYa: 'sampah', judul: `Maafkan ${ids.length} utang murajaah?`, pesan: 'Utang terpilih dihapus permanen dan tanggalnya tidak dihitung lagi.', rinci: `<b>${esc(r.p.nama || 'Peserta')}</b> · ${ids.length} hari`, ya: 'Hapus (maafkan)' }); if (!ya) return; try { const hapus = await q(sb().from('hafalan_infaq').delete().in('id', ids).select('id')); if (!hapus || !hapus.length) throw new Error('Catatan utang tidak terhapus. Pastikan akun Anda admin.'); if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Admin'} memaafkan ${hapus.length} utang murajaah ${r.p.nama || ''}`); } catch (er2) {} d.paksaTutup(); toast(`${hapus.length} utang murajaah dimaafkan`); gambarRekap(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); } });
      return;
    }
    const ln = e.target.closest('[data-hf-lunas]');
    if (ln) {
      const r = H.rekapBaris.find((x) => x.p.user_id === ln.dataset.hfLunas); if (!r || !r.belumIds.length) return;
      if (!await konfirmasi({ ikon: 'centang', judul: 'Tandai utang selesai?', pesan: `${r.belum} utang murajaah ${r.p.nama || 'peserta'} ditandai selesai. Gunakan bila murajaahnya sudah Anda simak langsung.`, ya: 'Ya, tandai selesai' })) return;
      ln.disabled = true;
      try { await q(sb().from('hafalan_infaq').update({ lunas: true, nominal: 0 }).in('id', r.belumIds)); if (O.log) try { O.log('HAFALAN', `${O.namaSaya || 'Admin'} menandai selesai ${r.belum} utang murajaah ${r.p.nama}`); } catch (er2) {} toast('Utang ditandai selesai'); gambarRekap(); }
      catch (er) { ln.disabled = false; peringatan('Gagal', pesanGalat(er), 'error'); }
    }
  }

  /* =====================================================================
   * ADMIN: PESERTA
   * ===================================================================== */
  const tombolMode = () => `<div class="hf-mode" role="tablist"><button type="button" data-hf-mode="program" class="${H.modeP !== 'biodata' ? 'on' : ''}">${ik('pengguna')}Peserta program</button><button type="button" data-hf-mode="biodata" class="${H.modeP === 'biodata' ? 'on' : ''}">${ik('buku')}Data diri pendaftar${H.jmlBio != null ? ` (${H.jmlBio})` : ''}</button></div>`;
  async function gambarPeserta() {
    if (H.modeP === 'biodata') return gambarBiodata();
    const isi = isiEl();
    try { await muatAdminDasar(); } catch (er) { isi.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div>`; return; }
    if (H.tab !== 'peserta') return;
    const jAktif = H.semuaPeserta.filter((p) => p.aktif).length;
    const namaP = (p) => p.nama || namaPeserta(p.user_id);
    isi.innerHTML = tombolMode() + `<div class="hf-ket" style="margin:0 0 10px">${H.semuaPeserta.length} peserta terdaftar · ${jAktif} aktif. Ketuk nama untuk melihat rincian.</div>
      ${srHtml('peserta', { data: () => H.semuaPeserta, cari: (p) => [p.nama, p.target_harian, p.posisi_akhir ? labelAyat(p.posisi_akhir) : ''].join(' '), placeholder: 'Cari nama, target, atau hafalan terakhir', tgl: (p) => p.mulai, per: 20, perOpsi: [10, 20, 50],
        aksi: `<button type="button" class="hf-btn utama" data-p="tambah">${ik('tambah')}Tambah peserta</button>`,
        chip: [chipGenderSr((p) => p.gender), { k: 'akt', opsi: [['semua', 'Semua status'], ['aktif', 'Aktif', (p) => p.aktif], ['henti', 'Berhenti', (p) => !p.aktif]] }],
        urut: [...urutNama(namaP), ['mulai-baru', 'Mulai terbaru', (a, b) => String(b.mulai || '').localeCompare(String(a.mulai || ''))], ['mulai-lama', 'Mulai terlama', (a, b) => String(a.mulai || '').localeCompare(String(b.mulai || ''))], ['hafalan', 'Hafalan terjauh', (a, b) => idxAyat(b.posisi_akhir) - idxAyat(a.posisi_akhir)]],
        baris: (d, kosong) => `<div class="hf-kartu" style="padding:0;overflow:hidden"><div class="hf-tabel-wrap" style="border:0;border-radius:0"><table class="hf-tabel hf-tabel-p"><thead><tr><th>Nama</th><th>Program</th><th>Target harian</th><th>Mulai</th><th>Hafalan terakhir</th><th>Aktif</th><th style="text-align:right">Aksi</th></tr></thead><tbody>
      ${d.length ? d.map((p) => `<tr data-p-baris="${p.user_id}" data-nama="${esc((p.nama || '').toLowerCase())}">
        <td><button type="button" class="hf-tautan" data-p="detail" data-id="${p.user_id}"><b>${esc(p.nama || namaPeserta(p.user_id))}</b></button>${hadirHtml(p.user_id)}</td>
        <td><span class="hf-lencana-g ${p.gender === 'wanita' ? 'w' : 'p'}">${p.gender === 'wanita' ? 'Perempuan' : 'Laki-laki'}</span></td>
        <td>${esc(p.target_harian)}</td><td>${esc(labelTgl(p.mulai, true))}</td><td>${p.posisi_akhir ? esc(labelAyat(p.posisi_akhir)) : '-'}</td>
        <td><button class="hf-sakelar${p.aktif ? ' on' : ''}" data-hf-aktif="${p.user_id}" aria-label="${p.aktif ? 'Aktif' : 'Berhenti'}" title="${p.aktif ? 'Aktif' : 'Berhenti'}"></button></td>
        <td><div class="hf-aksi-p"><button type="button" class="hf-ikon-btn" data-p="detail" data-id="${p.user_id}" title="Rincian" aria-label="Rincian ${esc(p.nama || '')}">${ik('mata')}</button><button type="button" class="hf-ikon-btn" data-p="ubah" data-id="${p.user_id}" title="Ubah" aria-label="Ubah ${esc(p.nama || '')}">${ik('pensil')}</button><button type="button" class="hf-ikon-btn merah" data-p="hapus" data-id="${p.user_id}" title="Hapus" aria-label="Hapus ${esc(p.nama || '')}">${ik('sampah')}</button></div></td></tr>`).join('')
        : `<tr><td colspan="7">${kosong}</td></tr>`}
      </tbody></table></div></div>`, kosong: `<div class="hf-kosong">${ik('pengguna')}Belum ada peserta. Peserta mendaftar sendiri dari kekalquran.com, atau tekan <b>Tambah peserta</b>.</div>` })}`;
    isi.oninput = null; isi.onchange = null;
    isi.onclick = async (e) => {
      const md = e.target.closest('[data-hf-mode]'); if (md) { H.modeP = md.dataset.hfMode; return gambarPeserta(); }
      const g = e.target.closest('[data-hf-g]'); if (g) { H.saringG = g.dataset.hfG; return gambarPeserta(); }
      const b = e.target.closest('[data-p]');
      if (b) {
        const p = b.dataset.id ? H.petaPeserta[b.dataset.id] : null;
        if (b.dataset.p === 'tambah') return formPeserta(null);
        if (!p) return;
        if (b.dataset.p === 'detail') return detailPeserta(p);
        if (b.dataset.p === 'ubah') return formPeserta(p);
        if (b.dataset.p === 'hapus') return hapusPeserta(p);
        return;
      }
      const a = e.target.closest('[data-hf-aktif]');
      if (a) {
        const p = H.petaPeserta[a.dataset.hfAktif]; if (!p) return;
        const ya = await konfirmasi(p.aktif
          ? { bahaya: true, ikon: 'awas', judul: `Hentikan ${p.nama || 'peserta'}?`, pesan: 'Utang murajaah tidak bertambah lagi sejak hari ini. Riwayat setoran tetap tersimpan.', ya: 'Ya, hentikan' }
          : { ikon: 'centang', judul: `Aktifkan kembali ${p.nama || 'peserta'}?`, pesan: 'Kewajiban setor mulai hari ini.', ya: 'Ya, aktifkan' });
        if (!ya) return;
        try { await q(sb().from('hafalan_peserta').update({ aktif: !p.aktif }).eq('user_id', p.user_id)); toast(p.aktif ? 'Peserta dihentikan' : 'Peserta diaktifkan'); gambarPeserta(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
      }
    };
  }
  /** Form tambah (p = null) atau ubah peserta. */
  function formPeserta(p) {
    const ubah = !!p;
    const target = p ? p.target_harian : '5 ayat', lain = !TARGET.includes(target);
    const d = dialog(ubah ? 'Ubah data peserta' : 'Tambah peserta', `
      ${ubah ? '' : `<div class="hf-pesan info" style="margin:0 0 12px">${ik('info')}<span>Peserta harus sudah pernah <b>masuk ke kekalquran.com</b> dengan akun Gmail-nya. Masukkan email Gmail tersebut.</span></div>
      <label class="hf-label" for="hf-p-email">Email Gmail peserta</label><input id="hf-p-email" class="hf-input" type="email" inputmode="email" autocomplete="off" placeholder="nama@gmail.com">`}
      <label class="hf-label" for="hf-p-nama" style="margin-top:12px">Nama peserta</label><input id="hf-p-nama" class="hf-input" maxlength="80" value="${esc(p ? p.nama || '' : '')}" placeholder="${ubah ? '' : 'Kosongkan untuk memakai nama akun Google'}">
      <span class="hf-label" style="margin-top:12px">Program</span>
      <div class="hf-pilih-g" role="radiogroup">${[['pria', 'Laki-laki'], ['wanita', 'Perempuan']].map(([v, n]) => `<button type="button" role="radio" data-g="${v}" class="${p && p.gender === v ? 'on' : ''}" aria-checked="${p && p.gender === v}">${n}</button>`).join('')}</div>
      <label class="hf-label" for="hf-p-target" style="margin-top:12px">Target harian</label>
      <select id="hf-p-target" class="hf-sel">${TARGET.map((t) => `<option${t === target ? ' selected' : ''}>${t}</option>`).join('')}<option value="__lain"${lain ? ' selected' : ''}>Lainnya…</option></select>
      <input id="hf-p-target-lain" class="hf-input" style="${lain ? '' : 'display:none;'}margin-top:8px" maxlength="60" placeholder="Contoh: 2 halaman per pekan" value="${lain ? esc(target) : ''}">
      ${ubah ? `<div class="hf-grid2" style="margin-top:12px"><div><label class="hf-label" for="hf-p-mulai">Tanggal mulai</label><input id="hf-p-mulai" class="hf-input" type="date" value="${esc(String(p.mulai || '').slice(0, 10))}"></div>
        <div><span class="hf-label">Status</span><label class="hf-cek-aktif"><input type="checkbox" id="hf-p-aktif"${p.aktif ? ' checked' : ''}><span>Aktif mengikuti program</span></label></div></div>
        <div class="hf-ket">Tanggal mulai menentukan sejak kapan kewajiban setor dihitung.</div>` : ''}
      <div class="hf-pesan salah" data-galat style="display:none;margin:12px 0 0"></div>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-simpan>${ik(ubah ? 'simpan' : 'tambah')}${ubah ? 'Simpan perubahan' : 'Tambah peserta'}</button>`);
    let gender = p ? p.gender : '';
    const galat = (t) => { const g = d.badan.querySelector('[data-galat]'); g.style.display = t ? '' : 'none'; g.innerHTML = t ? `${ik('awas')}<span>${esc(t)}</span>` : ''; };
    d.badan.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) return; gender = b.dataset.g; d.badan.querySelectorAll('[data-g]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
    d.badan.querySelector('#hf-p-target').addEventListener('change', (e) => { const l = d.badan.querySelector('#hf-p-target-lain'); l.style.display = e.target.value === '__lain' ? '' : 'none'; if (e.target.value === '__lain') l.focus(); });
    const fokus = d.badan.querySelector(ubah ? '#hf-p-nama' : '#hf-p-email'); setTimeout(() => fokus.focus(), 60);
    d.kaki.querySelector('[data-simpan]').addEventListener('click', async (e) => {
      const tb = e.currentTarget;
      const nama = d.badan.querySelector('#hf-p-nama').value.trim();
      const sel = d.badan.querySelector('#hf-p-target').value;
      const tgt = sel === '__lain' ? d.badan.querySelector('#hf-p-target-lain').value.trim() : sel;
      if (!gender) return galat('Pilih program laki-laki atau perempuan.');
      if (!tgt) return galat('Isi target harian.');
      galat(''); tb.disabled = true;
      try {
        if (ubah) {
          if (!nama) { tb.disabled = false; return galat('Nama tidak boleh kosong.'); }
          const mulai = d.badan.querySelector('#hf-p-mulai').value || p.mulai;
          const aktifBaru = d.badan.querySelector('#hf-p-aktif').checked;
          await q(sb().from('hafalan_peserta').update({ nama, gender, target_harian: tgt, mulai, aktif: aktifBaru }).eq('user_id', p.user_id));
          toast('Data peserta disimpan');
        } else {
          const email = d.badan.querySelector('#hf-p-email').value.trim();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { tb.disabled = false; return galat('Masukkan email yang benar.'); }
          const { error } = await sb().rpc('hf_peserta_tambah', { p_email: email, p_nama: nama, p_gender: gender, p_target: tgt });
          if (error) throw error;
          toast('Peserta ditambahkan');
        }
        d.paksaTutup(); gambarPeserta();
      } catch (er) { tb.disabled = false; galat(galatAdmin(er)); }
    });
  }
  /** Pesan galat ramah bila SQL dasbor admin belum dijalankan. */
  function galatAdmin(er) {
    const m = pesanGalat(er);
    return /function|schema cache|does not exist|PGRST202/i.test(String((er && (er.message || er.code)) || m))
      ? 'Fitur ini butuh SQL terbaru. Jalankan sql-hafalan-admin.sql di Supabase SQL Editor, lalu coba lagi.' : m;
  }
  async function detailPeserta(p) {
    const d = dialog(p.nama || 'Peserta', '<div class="hf-muat"><i></i> Memuat rincian…</div>', `<button class="hf-btn merah" data-hapus>${ik('sampah')}Hapus</button><button class="hf-btn" data-ubah>${ik('pensil')}Ubah</button><button class="hf-btn utama" data-tutup>Tutup</button>`);
    d.kaki.querySelector('[data-ubah]').addEventListener('click', () => { d.paksaTutup(); formPeserta(p); });
    d.kaki.querySelector('[data-hapus]').addEventListener('click', () => { d.paksaTutup(); hapusPeserta(p); });
    try {
      const [st, inf, bio, ant] = await Promise.all([
        q(sb().from('hafalan_setoran').select('id,status,tepat_waktu,tanggal,dikirim_pada,awal,akhir,audio_path').eq('user_id', p.user_id).order('dikirim_pada', { ascending: false }).limit(1000)),
        q(sb().from('hafalan_infaq').select('ditebus,lunas,tanggal').eq('user_id', p.user_id).limit(2000)),
        sb().from('hafalan_biodata').select('*').eq('user_id', p.user_id).maybeSingle().then((r) => r.data).catch(() => null),
        sb().from('hafalan_antrean').select('masuk,giliran,selesai').eq('user_id', p.user_id).eq('tanggal', wib().tgl).maybeSingle().then((r) => r.data).catch(() => null)
      ]);
      const S = st || [], I = inf || [];
      const hit = (k) => S.filter((x) => x.status === k).length;
      const bln = wib().tgl.slice(0, 7);
      const tepat = new Set(S.filter((x) => x.status === 'disetujui' && x.tepat_waktu && String(x.tanggal).slice(0, 7) === bln).map((x) => x.tanggal)).size;
      const belum = I.filter((x) => !x.lunas).length, tebus = I.filter((x) => x.ditebus).length;
      const rek = S.filter((x) => x.audio_path).length;
      const wa = bio && (bio.no_wa || bio.wa) ? String(bio.no_wa || bio.wa).replace(/\D/g, '') : '';
      const baris = (l, v) => `<div><dt>${l}</dt><dd>${v}</dd></div>`;
      d.badan.innerHTML = `<div class="hf-ringkas-p">
          <div><b>${S.length}</b><span>Total setoran</span></div><div class="ok"><b>${hit('disetujui')}</b><span>Disetujui</span></div>
          <div class="tunggu"><b>${hit('menunggu')}</b><span>Menunggu</span></div><div class="ulang"><b>${hit('ulangi')}</b><span>Perlu diulang</span></div></div>
        <dl class="hf-rinci-p">
          ${baris('Program', p.gender === 'wanita' ? 'Perempuan' : 'Laki-laki')}
          ${baris('Status', p.aktif ? '<span style="color:#15803d;font-weight:800">Aktif</span>' : '<span style="color:#b45309;font-weight:800">Berhenti</span>')}
          ${baris('Target harian', esc(p.target_harian || '-'))}
          ${baris('Mulai', esc(labelTgl(p.mulai, true)))}
          ${p.bergabung ? baris('Bergabung', esc(new Date(p.bergabung).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' WIB') : ''}
          ${baris('Hafalan terakhir disetujui', p.posisi_akhir ? esc(labelAyat(p.posisi_akhir)) : '-')}
          ${baris('Tepat waktu bulan ini', tepat + ' hari')}
          ${baris('Utang murajaah', `<b style="color:${belum ? '#be123c' : '#15803d'}">${belum}</b>`)}
          ${baris('Utang sudah ditebus', tebus)}
          ${baris('Rekaman tersimpan', rek + ' berkas')}
          ${baris('Antrean hari ini', ant ? (ant.selesai ? 'Sudah setor' : ant.giliran ? 'Giliran tiba' : 'Sedang mengantre sejak ' + esc(labelJam(ant.masuk)) + ' WIB') : '-')}
          ${bio ? baris('Email', esc(bio.email || '-')) : ''}
          ${bio ? baris('WhatsApp', wa ? `<a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${esc(waTampil(wa))}</a>` : '-') : ''}
          ${bio && (bio.domisili || bio.kota) ? baris('Domisili', esc(bio.domisili || bio.kota)) : ''}
        </dl>
        ${bio ? '' : `<div class="hf-ket">Peserta belum mengisi data diri.</div>`}
        ${S.length ? `<h4 class="hf-sub-p">${ik('riwayat')}Setoran terakhir</h4><div class="hf-daftar-mini">${S.slice(0, 6).map((x) => `<div><span>${esc(x.awal === x.akhir ? labelAyat(x.awal) : labelAyat(x.awal) + ' – ' + labelAyat(x.akhir))}</span><small>${esc(labelTgl(x.tanggal, true))} · ${x.status === 'disetujui' ? 'Disetujui' : x.status === 'menunggu' ? 'Menunggu' : 'Perlu diulang'}</small></div>`).join('')}</div>` : ''}`;
    } catch (er) { d.badan.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div>`; }
  }
  async function hapusPeserta(p) {
    const ya = await konfirmasi({ bahaya: true, ikon: 'sampah', ikonYa: 'sampah', judul: `Hapus ${p.nama || 'peserta'}?`,
      pesan: 'Semua data peserta ini dihapus permanen dan tidak dapat dikembalikan.',
      rinci: '<ul style="margin:0;padding-left:18px;text-align:left"><li>Seluruh setoran & rekaman suara</li><li>Catatan utang murajaah & uzur</li><li>Data diri, ulasan & antrean</li></ul>', ya: 'Ya, hapus permanen' });
    if (!ya) return;
    toast('Menghapus data peserta…');
    try {
      // berkas rekaman dihapus lewat Storage API (tidak bisa dari SQL)
      try {
        const { data } = await sb().storage.from(BUCKET).list(p.user_id, { limit: 1000 });
        const paths = (data || []).filter((x) => x.name && x.id).map((x) => p.user_id + '/' + x.name);
        for (let i = 0; i < paths.length; i += 100) await sb().storage.from(BUCKET).remove(paths.slice(i, i + 100));
      } catch (e) { /* berkas yang tertinggal tidak menghalangi penghapusan data */ }
      const { error } = await sb().rpc('hf_peserta_hapus', { p_user: p.user_id });
      if (error) throw error;
      toast(`${p.nama || 'Peserta'} dihapus`);
      gambarPeserta(); hitungTunggu();
    } catch (er) { peringatan('Gagal menghapus', galatAdmin(er), 'error'); }
  }
  /** Ringkasan antrean hari ini di tab Periksa. */
  function htmlAntreAdmin() {
    const a = H.antreHariIni, kuota = (H.cfg && H.cfg.kuota_menunggu) || 50, tunggu = (H.antre || []).length;
    if (!a) return '';
    const isi = Math.min(100, (tunggu / kuota) * 100);
    return `<div class="hf-kartu hf-antre-admin"><div class="atas"><div>${ik('jam')}<b>Antrean hari ini</b></div><span>${a.length ? `<b>${a.length}</b> peserta menunggu giliran` : 'Tidak ada yang mengantre'}</span></div>
      <div class="hf-kapasitas ${isi >= 100 ? 'merah' : isi >= 80 ? 'kuning' : ''}" style="margin:10px 0 0"><div class="atas"><b>${tunggu}</b><span>setoran menunggu pemeriksaan · kuota ${kuota}</span></div><div class="jalur"><i style="--lebar:${isi.toFixed(1)}%;width:${isi.toFixed(1)}%"></i></div></div>
      ${a.length ? `<div class="nama">${a.slice(0, 12).map((x, i) => `<span><b>${i + 1}</b>${esc(namaPeserta(x.user_id))}${x.giliran ? ' · giliran' : ''}</span>`).join('')}${a.length > 12 ? `<span>+${a.length - 12} lainnya</span>` : ''}</div>` : ''}
      <div class="hf-ket" style="margin:8px 0 0">Setiap setoran yang Anda periksa membuka satu slot untuk peserta berikutnya. Kuota diatur di tab Pengaturan.</div></div>`;
  }

  /* =====================================================================
   * 1.0.17: UNDANGAN ADMIN, BIODATA PEMERIKSA, TIM PEMERIKSA, PRIORITAS
   * ===================================================================== */
  const HARI_P = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const HARI_PANJANG = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'];
  const namaGelar = (p) => { const n = [p.gelar_depan, p.nama || p.nama_ktp].filter(Boolean).join(' '); return p.gelar_belakang ? `${n}, ${p.gelar_belakang}` : n; };
  const fotoHtml = (p, kelas) => (p.foto ? `<img class="hf-foto ${kelas || ''}" src="${esc(p.foto)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : `<div class="hf-avatar ${p.jenis_kelamin === 'wanita' ? 'wanita' : ''} ${kelas || ''}">${esc(inisial(p.nama || p.nama_ktp || p.email || '?'))}</div>`);
  const jamTampil = (t) => String(t || '').slice(0, 5).replace(':', '.');
  function ringkasHari(h) {
    const d = [...new Set(h || [])].map(Number).filter((x) => x >= 1 && x <= 7).sort((a, b) => a - b);
    if (d.length === 7) return 'Setiap hari';
    const bag = []; let a = 0;
    for (let i = 1; i <= d.length; i++) { if (i === d.length || d[i] !== d[i - 1] + 1) { const x = d.slice(a, i); bag.push(x.length >= 3 ? `${HARI_PANJANG[x[0] - 1]}–${HARI_PANJANG[x[x.length - 1] - 1]}` : x.map((y) => HARI_PANJANG[y - 1]).join(', ')); a = i; } }
    return bag.join(', ');
  }
  const ringkasJam = (j) => (j || []).map((x) => `${ringkasHari(x.hari)} · ${jamTampil(x.mulai)}–${jamTampil(x.selesai)} WIB`);
  const tahunLulus = (x) => (x ? ` · ${x}` : '');
  /** Kartu profil pemeriksa: ringkas di summary, lengkap saat dibuka. privat = tampilkan WA & usia (khusus admin). */
  function htmlProfil(p, o) {
    o = o || {};
    const verif = p.terverifikasi ? `<span class="hf-verif" title="Terverifikasi admin utama">${ik('verif')}</span>` : '';
    const daftar = (judul, ikon, isi) => (isi && isi.length ? `<div><h5>${ik(ikon)}${judul}</h5><ul>${isi.join('')}</ul></div>` : '');
    const pend = (p.pendidikan || []).map((x) => `<li><b>${esc(x.jenjang || '')}${x.jurusan ? ' · ' + esc(x.jurusan) : ''}</b><small>${esc(x.lembaga || '')}${esc(tahunLulus(x.lulus))}</small></li>`);
    const ser = (p.sertifikasi || []).map((x) => `<li><b>${esc(x.nama || '')}</b><small>${esc(x.penerbit || '')}${esc(tahunLulus(x.tahun))}</small></li>`);
    const san = (p.sanad || []).map((x) => `<li><b>${esc(x.riwayat || '')}${x.cakupan ? ' · ' + esc(x.cakupan) : ''}</b><small>Dari ${esc(x.guru || '-')}${esc(tahunLulus(x.tahun))}</small></li>`);
    const pgl = (p.pengalaman || []).map((x) => `<li><b>${esc(x.peran || 'Pengajar')}</b><small>${esc(x.lembaga || '')} · ${esc(x.mulai || '')}–${esc(x.selesai || 'sekarang')}</small></li>`);
    const jam = ringkasJam(p.jam_aktif).map((x) => `<li>${esc(x)}</li>`);
    const isi = `<div class="hf-profil-isi">
        ${p.profil ? `<p>${esc(p.profil)}</p>` : ''}
        <div class="dua">${daftar('Riwayat pendidikan', 'topi', pend)}${daftar('Jam aktif', 'jam', jam)}</div>
        <div class="dua">${daftar('Sanad bacaan', 'buku', san)}${daftar('Sertifikasi', 'verif', ser)}</div>
        ${daftar('Pengalaman mengajar', 'riwayat', pgl)}
        ${p.metode || p.bahasa ? `<div class="dua">${p.metode ? `<div><h5>${ik('pesan')}Metode</h5><p>${esc(p.metode)}</p></div>` : ''}${p.bahasa ? `<div><h5>${ik('pesan')}Bahasa</h5><p>${esc(p.bahasa)}</p></div>` : ''}</div>` : ''}
        ${p.prioritas && p.tarif_sesi != null ? `<div><h5>${ik('mahkota')}Program Prioritas</h5><p><span class="hf-tarif">${rupiah(p.tarif_sesi)}<small>/ sesi ${esc(p.durasi_sesi || 30)} menit</small></span></p></div>` : ''}
        ${o.privat ? `<div class="dua"><div><h5>${ik('kunci')}No. WhatsApp (privat)</h5><p>${p.no_wa ? `<a href="https://wa.me/${esc(p.no_wa)}" target="_blank" rel="noopener">${esc(waTampil(p.no_wa))}</a>` : '-'}</p></div><div><h5>${ik('kunci')}Tanggal lahir (privat)</h5><p>${p.tanggal_lahir ? esc(tglPanjang(p.tanggal_lahir)) + ' · ' + usiaDari(p.tanggal_lahir) : '-'}</p></div></div>` : ''}
      </div>`;
    return `<details class="hf-profil"${o.buka ? ' open' : ''}><summary>${fotoHtml(p, 'besar')}<div class="nm"><b>${esc(namaGelar(p))}${verif}</b>
        <small>${p.peran ? `<span class="hf-chip ${p.urut === '2' ? 'abu' : 'utama'}">${esc(p.peran)}</span>` : ''}${p.prioritas ? `<span class="hf-chip prio">${ik('mahkota')}Prioritas</span>` : ''}<span>${ik('lokasi')}${esc(p.domisili || '-')}</span><span>${ik('buku')}${esc(p.juz_hafal || 0)} juz</span>${(p.sanad || [])[0] ? `<span>${ik('verif')}${esc(p.sanad[0].riwayat)}</span>` : ''}</small></div><span class="buka">${ik('kanan')}</span></summary>${isi}</details>`;
  }

  /* ---------- tim pemeriksa (dilihat peserta) ---------- */
  async function muatTim() {
    const { data, error } = await sb().rpc('hf_tim_pemeriksa'); if (error) throw error;
    return Array.isArray(data) ? data : [];
  }
  async function bukaTim() {
    const d = dialog('Tim pemeriksa', '<div class="hf-muat"><i></i> Memuat…</div>', null);
    d.el.querySelector('.hf-dialog').classList.add('lebar');
    let tim;
    try { tim = await muatTim(); } catch (er) { d.badan.innerHTML = `<div class="hf-pesan awas">${ik('info')}<span>${/hf_tim_pemeriksa|function|schema cache/i.test(String(er && er.message)) ? 'Profil tim pemeriksa belum tersedia.' : esc(pesanGalat(er))}</span></div>`; return; }
    H.tim = tim;
    d.badan.innerHTML = `<p class="hf-ket" style="margin:0 0 10px">Para pemeriksa yang mendengarkan dan menilai setoran hafalan Anda. Tanda <span class="hf-ik-teks">${ik('verif')}</span> berarti identitas dan sanadnya sudah diperiksa admin utama.</p>
      ${tim.length ? srHtml('tim', { data: () => H.tim || [], cari: (p) => [namaGelar(p), p.domisili, (p.sanad || []).map((x) => x.riwayat + ' ' + x.guru).join(' '), (p.pendidikan || []).map((x) => x.lembaga).join(' ')].join(' '), placeholder: 'Cari nama, kota, sanad, atau lembaga', per: 10, perOpsi: [10, 20],
        chip: [{ k: 'g', opsi: [['semua', 'Semua'], ['pria', 'Ustadz', (p) => p.jenis_kelamin === 'pria'], ['wanita', 'Ustadzah', (p) => p.jenis_kelamin === 'wanita']] }, { k: 'v', opsi: [['semua', 'Semua'], ['verif', 'Terverifikasi', (p) => p.terverifikasi], ['prio', 'Prioritas', (p) => p.prioritas]] }],
        urut: [['peran', 'Peran', (a, b) => String(a.urut).localeCompare(String(b.urut)) || bandingTeks(a.nama, b.nama)], ...urutNama((p) => p.nama), ['juz', 'Hafalan terbanyak', (a, b) => (b.juz_hafal || 0) - (a.juz_hafal || 0)]],
        baris: (x, kosong) => (x.length ? `<div class="hf-daftar" style="gap:10px">${x.map((p) => htmlProfil(p)).join('')}</div>` : kosong) }) : `<div class="hf-kosong">${ik('pengguna')}Profil tim pemeriksa sedang dilengkapi.</div>`}`;
  }

  /* ---------- tab Prioritas (peserta; tampil bila dinyalakan admin utama) ---------- */
  async function gambarPrioritas() {
    const isi = isiEl();
    isi.innerHTML = '<div class="hf-muat"><i></i> Memuat…</div>';
    let tim = [];
    try { tim = (await muatTim()).filter((p) => p.prioritas); } catch (e) {}
    if (!H || H.tab !== 'prioritas') return;
    H.timPrio = tim;
    isi.innerHTML = `<div class="hf-prio-kepala"><h3>${ik('mahkota')}Program Prioritas</h3><p>Talaqqi personal bersama pemeriksa terverifikasi: jadwal sesuai kesepakatan, koreksi bacaan langsung per ayat, dan pendampingan target hafalan. Program ini berbayar per sesi.</p></div>
      <div class="hf-pesan info">${ik('info')}<span>Pendaftaran sesi Prioritas segera dibuka. Sementara ini Anda dapat melihat pengajar dan tarifnya.</span></div>
      <div class="hf-kartu"><h3>${ik('pengguna')}Pengajar Prioritas</h3>
      ${tim.length ? srHtml('prioritas', { data: () => H.timPrio || [], cari: (p) => [namaGelar(p), p.domisili, (p.sanad || []).map((x) => x.riwayat).join(' ')].join(' '), placeholder: 'Cari pengajar', per: 10, perOpsi: [10, 20],
        chip: [{ k: 'g', opsi: [['semua', 'Semua'], ['pria', 'Ustadz', (p) => p.jenis_kelamin === 'pria'], ['wanita', 'Ustadzah', (p) => p.jenis_kelamin === 'wanita']] }],
        urut: [['murah', 'Tarif termurah', (a, b) => (a.tarif_sesi || 0) - (b.tarif_sesi || 0)], ['mahal', 'Tarif tertinggi', (a, b) => (b.tarif_sesi || 0) - (a.tarif_sesi || 0)], ...urutNama((p) => p.nama), ['juz', 'Hafalan terbanyak', (a, b) => (b.juz_hafal || 0) - (a.juz_hafal || 0)]],
        baris: (x, kosong) => (x.length ? `<div class="hf-daftar" style="gap:10px">${x.map((p) => htmlProfil(p)).join('')}</div>` : kosong) }) : `<div class="hf-kosong">${ik('mahkota')}Belum ada pengajar Prioritas.</div>`}</div>`;
  }

  /* ---------- undangan untuk calon admin ---------- */
  function htmlUndangan() {
    const u = H && !H.adalahAdmin && H.undangan; if (!u) return '';
    return `<div class="hf-undangan-bar"><span class="ik">${ik('surat')}</span><div><b>Anda diundang menjadi ${u.tingkat === 'utama' ? 'Admin utama' : 'Admin'}</b><small>dari ${esc(u.oleh_nama || 'Admin utama')} · berlaku sampai ${esc(jamLengkap(u.kedaluwarsa))}</small></div><button type="button" class="hf-btn utama kecil" data-hf-undangan>Lihat undangan</button></div>`;
  }
  function segarBarUndangan() { const b = H && H.el.querySelector('[data-undangan-bar]'); if (b) b.innerHTML = htmlUndangan(); }
  async function cekUndangan() {
    if (!H) return;
    if (!O.userId || H.adalahAdmin) { H.undangan = null; segarBarUndangan(); return; }
    let u = null;
    try { const { data, error } = await sb().rpc('hf_undangan_saya'); if (!error) u = (Array.isArray(data) ? data[0] : data) || null; } catch (e) {}
    if (!H) return;
    const lama = H.undangan && H.undangan.id;
    H.undangan = u; segarBarUndangan();
    if (u && u.id !== lama) {
      let sudah = false; try { sudah = sessionStorage.getItem('hf-undangan-' + u.id) === '1'; sessionStorage.setItem('hf-undangan-' + u.id, '1'); } catch (e) {}
      if (!sudah && !document.querySelector('.hf-tirai')) bukaUndangan();
    }
  }
  function bukaUndangan() {
    const u = H && H.undangan; if (!u) return;
    const utama = u.tingkat === 'utama';
    const izin = utama ? IZIN : IZIN.filter((z) => (u.izin || []).includes(z[0]));
    const d = dialog('Undangan admin', `<div class="hf-undang-kepala"><div class="ik">${ik('surat')}</div><div><b>${esc(u.oleh_nama || 'Admin utama')} mengundang Anda menjadi ${utama ? 'Admin utama' : 'Admin'}</b><small>Program Hafalan Al-Qur’an · berlaku sampai ${esc(jamLengkap(u.kedaluwarsa))}</small></div></div>
      ${u.pesan ? `<blockquote class="hf-undang-pesan">${esc(u.pesan)}</blockquote>` : ''}
      <h4 class="hf-sub-p">${ik('kunci')}${utama ? 'Wewenang penuh' : 'Izin yang diberikan'}</h4>
      <ul class="hf-izin-daftar">${izin.map(([, i, n, t]) => `<li>${ik(i)}<div><b>${n}</b><small>${t}</small></div></li>`).join('')}${utama ? `<li>${ik('mahkota')}<div><b>Kelola admin</b><small>Mengundang, mengubah izin, memverifikasi, dan mencabut admin</small></div></li>` : ''}</ul>
      <div class="hf-pesan info" style="margin:0">${ik('info')}<span>Untuk menerima, lengkapi <b>biodata pemeriksa</b>: nama sesuai KTP, pendidikan, jam aktif, dan lainnya. Sebagian biodata ditampilkan kepada peserta agar mereka lebih percaya. ${aktif() ? '<b>Akun admin tidak dapat menyetor hafalan</b>, sehingga keikutsertaan Anda sebagai peserta dihentikan (riwayat tetap tersimpan).' : 'Akun admin tidak dapat menyetor hafalan.'}</span></div>`,
      `<button class="hf-btn merah" data-tolak>${ik('silang')}Tolak</button><span style="flex:1"></span><button class="hf-btn" data-tutup>Nanti</button><button class="hf-btn utama" data-terima>${ik('centang')}Terima &amp; isi biodata</button>`);
    d.kaki.querySelector('[data-terima]').onclick = () => { d.paksaTutup(); formProfil({ undangan: u }); };
    d.kaki.querySelector('[data-tolak]').onclick = async () => {
      const ya = await konfirmasi({ bahaya: true, ikon: 'silang', ikonYa: 'silang', judul: 'Tolak undangan admin?', pesan: 'Admin utama akan melihat bahwa undangan ini Anda tolak.', ya: 'Ya, tolak' }); if (!ya) return;
      try { const { error } = await sb().rpc('hf_jawab_undangan', { p_id: u.id, p_terima: false, p_alasan: null }); if (error) throw error; d.paksaTutup(); H.undangan = null; segarBarUndangan(); toast('Undangan ditolak'); }
      catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
    };
  }

  /* ---------- formulir biodata pemeriksa ---------- */
  const TAHUN_INI = new Date().getFullYear();
  const KOLOM_R = {
    pendidikan: { wajib: ['jenjang', 'lembaga', 'lulus'], tambah: 'Tambah pendidikan', kol: [['jenjang', 'Jenjang', 'pilih', ['SD / MI', 'SMP / MTs', 'SMA / MA / SMK', 'Pesantren', 'Rumah tahfizh / Ma’had', 'D3', 'S1', 'S2', 'S3', 'Lainnya']], ['lembaga', 'Nama lembaga', 'teks'], ['jurusan', 'Jurusan / program', 'teks'], ['lulus', 'Tahun lulus', 'tahun']] },
    sertifikasi: { wajib: ['nama'], tambah: 'Tambah sertifikasi', kol: [['nama', 'Nama sertifikat', 'teks'], ['penerbit', 'Lembaga penerbit', 'teks'], ['tahun', 'Tahun', 'tahun']] },
    sanad: { wajib: ['riwayat', 'guru'], tambah: 'Tambah sanad', kol: [['riwayat', 'Riwayat bacaan', 'daftar'], ['guru', 'Nama guru / syekh', 'teks'], ['cakupan', 'Cakupan', 'pilih', ['30 juz', 'Sebagian juz', 'Juz ‘Amma']], ['tahun', 'Tahun ijazah', 'tahun']] },
    pengalaman: { wajib: ['lembaga', 'mulai'], tambah: 'Tambah pengalaman', kol: [['lembaga', 'Lembaga', 'teks'], ['peran', 'Peran', 'teks'], ['mulai', 'Tahun mulai', 'tahun'], ['selesai', 'Tahun selesai', 'tahun']] }
  };
  const RIWAYAT_Q = ['Hafs ‘an ‘Ashim', 'Syu‘bah ‘an ‘Ashim', 'Warsy ‘an Nafi‘', 'Qalun ‘an Nafi‘', 'Qira’at Sab‘ah', 'Qira’at ‘Asyrah'];
  function htmlBarisR(k, v) {
    v = v || {};
    const c = KOLOM_R[k];
    return `<div class="hf-r-baris" data-r-baris style="--k:${c.kol.length}">${c.kol.map(([f, n, j, o]) => `<label><span>${n}${c.wajib.includes(f) ? ' *' : ''}</span>${j === 'pilih'
      ? `<select class="hf-sel" data-rf="${f}"><option value="">Pilih</option>${o.map((x) => `<option${v[f] === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`
      : `<input class="hf-input" data-rf="${f}"${j === 'tahun' ? ` type="number" inputmode="numeric" min="1950" max="${TAHUN_INI + 1}"${f === 'selesai' ? ' placeholder="kosong = sekarang"' : ''}` : ' maxlength="120"'}${j === 'daftar' ? ' list="hf-dl-riwayat"' : ''} value="${esc(v[f] == null ? '' : v[f])}">`}</label>`).join('')}<button type="button" class="hf-ikon-btn merah" data-r-hapus title="Hapus baris" aria-label="Hapus baris">${ik('sampah')}</button></div>`;
  }
  const htmlBarisJam = (v) => { v = v || {}; const h = new Set(v.hari || []); return `<div class="hf-r-baris jam" data-r-baris><div><span class="lbl" style="margin:0 0 4px;font-size:11.5px">Hari *</span><div class="hf-hari">${HARI_P.map((n, i) => `<button type="button" data-hari="${i + 1}" class="${h.has(i + 1) ? 'on' : ''}" aria-pressed="${h.has(i + 1)}">${n}</button>`).join('')}</div></div><label><span>Mulai *</span><input class="hf-input" type="time" data-rf="mulai" value="${esc(v.mulai || '')}"></label><label><span>Selesai *</span><input class="hf-input" type="time" data-rf="selesai" value="${esc(v.selesai || '')}"></label><button type="button" class="hf-ikon-btn merah" data-r-hapus title="Hapus baris" aria-label="Hapus baris">${ik('sampah')}</button></div>`; };
  const htmlRepeater = (k, isi, min) => `<div class="hf-r" data-r="${k}">${(isi && isi.length ? isi : Array(min || 0).fill({})).map((v) => (k === 'jam_aktif' ? htmlBarisJam(v) : htmlBarisR(k, v))).join('')}</div><button type="button" class="hf-r-tambah" data-r-tambah="${k}">${ik('tambah')}${k === 'jam_aktif' ? 'Tambah jam aktif' : KOLOM_R[k].tambah}</button>`;
  function bacaR(root, k) {
    return [...root.querySelectorAll(`[data-r="${k}"] [data-r-baris]`)].map((b) => {
      const o = {};
      b.querySelectorAll('[data-rf]').forEach((x) => { const v = x.value.trim(); if (v) o[x.dataset.rf] = x.type === 'number' ? +v : v; });
      if (k === 'jam_aktif') o.hari = [...b.querySelectorAll('[data-hari].on')].map((x) => +x.dataset.hari);
      return o;
    }).filter((o) => Object.keys(o).some((x) => (x === 'hari' ? o.hari.length : true)));
  }
  async function formProfil(opsi) {
    opsi = opsi || {};
    let p = null;
    try { p = await q(sb().from('hafalan_admin_profil').select('*').eq('user_id', O.userId).maybeSingle()); } catch (e) {}
    p = p || { nama_ktp: O.namaSaya || '', pendidikan: [], jam_aktif: [] };
    const kunci = `<span class="privat">${ik('kunci')}privat</span>`;
    const d = dialog(opsi.undangan ? 'Lengkapi biodata pemeriksa' : 'Biodata pemeriksa', `
      <div class="hf-pesan info" style="margin:0 0 12px">${ik('info')}<span>Isian bertanda * wajib diisi. Bagian bertanda <b>privat</b> hanya dilihat admin utama, tidak ditampilkan kepada peserta.</span></div>
      <datalist id="hf-dl-riwayat">${RIWAYAT_Q.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
      <section class="hf-bp"><h4>${ik('kartu')}Identitas</h4>
        <div class="hf-bp-nama"><label><span>Gelar depan</span><input class="hf-input" data-f="gelar_depan" maxlength="40" placeholder="Ust., Dr., H." value="${esc(p.gelar_depan || '')}"></label>
          <label><span>Nama lengkap sesuai KTP *</span><input class="hf-input" data-f="nama_ktp" maxlength="100" value="${esc(p.nama_ktp || '')}"></label>
          <label><span>Gelar belakang</span><input class="hf-input" data-f="gelar_belakang" maxlength="60" placeholder="S.Pd., Lc., M.A., Al-Hafizh" value="${esc(p.gelar_belakang || '')}"></label></div>
        <div class="hf-bp-pratinjau">Tampil kepada peserta sebagai: <b data-pratinjau>${esc(namaGelar(p) || '-')}</b></div>
        <span class="lbl">Jenis kelamin *</span><div class="hf-pilih-g" role="radiogroup" data-jk>${[['pria', 'Laki-laki'], ['wanita', 'Perempuan']].map(([v, n]) => `<button type="button" role="radio" data-g="${v}" class="${p.jenis_kelamin === v ? 'on' : ''}" aria-checked="${p.jenis_kelamin === v}">${n}</button>`).join('')}</div>
        <div class="hf-grid2"><label><span>Tanggal lahir * ${kunci}</span><input class="hf-input" type="date" data-f="tanggal_lahir" max="${wib().tgl}" value="${esc(p.tanggal_lahir || '')}"></label>
          <label><span>Domisili (kota/kabupaten) *</span><input class="hf-input" data-f="domisili" maxlength="80" placeholder="Contoh: Kota Bandung" value="${esc(p.domisili || '')}"></label></div>
        <div class="hf-grid2"><label><span>No. WhatsApp * ${kunci}</span><input class="hf-input" data-f="no_wa" inputmode="tel" placeholder="08xx atau 628xx" value="${esc(p.no_wa ? '0' + String(p.no_wa).replace(/^62/, '') : '')}"></label>
          <label><span>Jumlah hafalan (juz) *</span><input class="hf-input" type="number" min="0" max="30" data-f="juz_hafal" value="${esc(p.juz_hafal == null ? '' : p.juz_hafal)}"></label></div>
      </section>
      <section class="hf-bp"><h4>${ik('topi')}Riwayat pendidikan *</h4><p class="ket">Formal maupun pesantren. Tambahkan sebanyak yang perlu.</p>${htmlRepeater('pendidikan', p.pendidikan, 1)}</section>
      <section class="hf-bp"><h4>${ik('buku')}Sanad bacaan <small style="font-weight:600;color:#64748b">(bila ada)</small></h4><p class="ket">Riwayat bacaan dan guru tempat Anda mendapat ijazah/sanad.</p>${htmlRepeater('sanad', p.sanad, 0)}</section>
      <section class="hf-bp"><h4>${ik('verif')}Sertifikasi <small style="font-weight:600;color:#64748b">(bila ada)</small></h4><p class="ket">Misalnya sertifikat tahsin, syahadah tahfizh, atau sertifikasi metode mengajar.</p>${htmlRepeater('sertifikasi', p.sertifikasi, 0)}</section>
      <section class="hf-bp"><h4>${ik('riwayat')}Pengalaman mengajar <small style="font-weight:600;color:#64748b">(bila ada)</small></h4>${htmlRepeater('pengalaman', p.pengalaman, 0)}</section>
      <section class="hf-bp"><h4>${ik('jam')}Jam aktif di kekalquran.com *</h4><p class="ket">Waktu Anda biasanya memeriksa setoran (WIB). Peserta melihatnya agar tahu kapan setoran diperiksa.</p>${htmlRepeater('jam_aktif', p.jam_aktif, 1)}</section>
      <section class="hf-bp"><h4>${ik('pesan')}Tentang Anda</h4>
        <div class="hf-grid2"><label><span>Metode yang dikuasai</span><input class="hf-input" data-f="metode" maxlength="160" placeholder="Talaqqi, Tilawati, Ummi, Qira’ati…" value="${esc(p.metode || '')}"></label>
          <label><span>Bahasa</span><input class="hf-input" data-f="bahasa" maxlength="120" placeholder="Indonesia, Arab, Sunda…" value="${esc(p.bahasa || '')}"></label></div>
        <label><span>Profil singkat</span><textarea class="hf-area" data-f="profil" maxlength="400" placeholder="Perkenalan singkat untuk peserta: latar belakang, fokus bimbingan, motivasi.">${esc(p.profil || '')}</textarea><small class="hf-hitung" data-hitung-p>${(p.profil || '').length}/400</small></label>
      </section>
      <section class="hf-bp"><h4>${ik('mahkota')}Program Prioritas <small style="font-weight:600;color:#64748b">(opsional)</small></h4>
        <p class="ket">Talaqqi personal berbayar untuk peserta yang ingin bimbingan lebih. Hanya admin <b>terverifikasi</b> yang dapat diaktifkan admin utama sebagai pengajar Prioritas.</p>
        <label class="hf-cek-baris"><input type="checkbox" data-f="bersedia_prioritas"${p.bersedia_prioritas ? ' checked' : ''}>Saya bersedia mengajar program Prioritas</label>
        <div class="hf-grid2" data-prio${p.bersedia_prioritas ? '' : ' hidden'}><label><span>Tarif per sesi (Rp)</span><input class="hf-input" type="number" min="0" step="5000" data-f="tarif_sesi" value="${esc(p.tarif_sesi || '')}" placeholder="Contoh: 50000"></label>
          <label><span>Durasi per sesi (menit)</span><input class="hf-input" type="number" min="10" max="180" step="5" data-f="durasi_sesi" value="${esc(p.durasi_sesi || 30)}"></label></div>
      </section>
      <label class="hf-bp-setuju"><input type="checkbox" data-f="setuju_kode_etik"${p.setuju_kode_etik ? ' checked' : ''}><span><b>Saya bersedia menjaga amanah sebagai pemeriksa *</b>
        <ul><li>Memeriksa setoran dengan adil, teliti, dan tepat waktu.</li><li>Menjaga kerahasiaan rekaman suara dan data peserta.</li><li>Berkomunikasi dengan adab; tidak berkomunikasi pribadi dengan lawan jenis di luar keperluan program.</li><li>Biodata yang saya isi benar dan dapat dipertanggungjawabkan.</li></ul></span></label>
      <div class="hf-pesan salah" data-galat hidden style="margin:12px 0 0"></div>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-simpan>${ik(opsi.undangan ? 'centang' : 'simpan')}${opsi.undangan ? 'Simpan &amp; terima undangan' : 'Simpan biodata'}</button>`);
    d.el.querySelector('.hf-dialog').classList.add('lebar');
    const B = d.badan, f = (k) => B.querySelector(`[data-f="${k}"]`);
    let jk = p.jenis_kelamin || '';
    const pratinjau = () => { B.querySelector('[data-pratinjau]').textContent = namaGelar({ gelar_depan: f('gelar_depan').value.trim(), nama: f('nama_ktp').value.trim(), gelar_belakang: f('gelar_belakang').value.trim() }) || '-'; };
    B.addEventListener('input', (e) => {
      if (e.target.matches('[data-f="gelar_depan"],[data-f="nama_ktp"],[data-f="gelar_belakang"]')) pratinjau();
      if (e.target.matches('[data-f="profil"]')) B.querySelector('[data-hitung-p]').textContent = e.target.value.length + '/400';
    });
    B.addEventListener('change', (e) => { if (e.target.matches('[data-f="bersedia_prioritas"]')) B.querySelector('[data-prio]').hidden = !e.target.checked; });
    B.addEventListener('click', (e) => {
      const g = e.target.closest('[data-g]'); if (g) { jk = g.dataset.g; B.querySelectorAll('[data-jk] [data-g]').forEach((x) => { x.classList.toggle('on', x === g); x.setAttribute('aria-checked', x === g); }); return; }
      const h = e.target.closest('[data-hari]'); if (h) { h.classList.toggle('on'); h.setAttribute('aria-pressed', h.classList.contains('on')); return; }
      const t = e.target.closest('[data-r-tambah]');
      if (t) { const k = t.dataset.rTambah, w = B.querySelector(`[data-r="${k}"]`); w.insertAdjacentHTML('beforeend', k === 'jam_aktif' ? htmlBarisJam() : htmlBarisR(k)); const x = w.lastElementChild.querySelector('input,select'); if (x) x.focus(); return; }
      const r = e.target.closest('[data-r-hapus]'); if (r) { const b = r.closest('[data-r-baris]'); b.style.transition = 'opacity .15s'; b.style.opacity = '0'; setTimeout(() => b.remove(), 150); }
    });
    const galat = (t, el) => { const g = B.querySelector('[data-galat]'); g.hidden = !t; g.innerHTML = t ? `${ik('awas')}<span>${esc(t)}</span>` : ''; if (t) { (el || g).scrollIntoView({ block: 'center', behavior: 'smooth' }); if (el && el.focus) setTimeout(() => el.focus(), 250); } };
    d.kaki.querySelector('[data-simpan]').addEventListener('click', async (e) => {
      const tb = e.currentTarget;
      const nama = f('nama_ktp').value.trim().replace(/\s+/g, ' ');
      const wa = normalWa(f('no_wa').value), juz = f('juz_hafal').value === '' ? NaN : +f('juz_hafal').value;
      const pend = bacaR(B, 'pendidikan'), jam = bacaR(B, 'jam_aktif');
      const tanpaWajib = (k) => bacaR(B, k).find((o) => KOLOM_R[k].wajib.some((w) => !o[w]));
      if (nama.length < 3) return galat('Isi nama lengkap sesuai KTP.', f('nama_ktp'));
      if (!jk) return galat('Pilih jenis kelamin.', B.querySelector('[data-jk]'));
      if (!f('tanggal_lahir').value) return galat('Isi tanggal lahir.', f('tanggal_lahir'));
      if (f('domisili').value.trim().length < 3) return galat('Isi domisili (kota/kabupaten).', f('domisili'));
      if (!/^62[0-9]{8,13}$/.test(wa)) return galat('Nomor WhatsApp belum benar. Contoh: 081234567890.', f('no_wa'));
      if (!(juz >= 0 && juz <= 30)) return galat('Isi jumlah hafalan antara 0 sampai 30 juz.', f('juz_hafal'));
      if (!pend.length) return galat('Tambahkan minimal satu riwayat pendidikan.', B.querySelector('[data-r="pendidikan"]'));
      for (const k of ['pendidikan', 'sanad', 'sertifikasi', 'pengalaman']) if (tanpaWajib(k)) return galat(`Lengkapi isian bertanda * pada bagian ${k === 'pendidikan' ? 'riwayat pendidikan' : k === 'sanad' ? 'sanad bacaan' : k}, atau hapus barisnya.`, B.querySelector(`[data-r="${k}"]`));
      if (!jam.length) return galat('Tambahkan minimal satu jam aktif.', B.querySelector('[data-r="jam_aktif"]'));
      const jamSalah = jam.find((x) => !x.hari.length || !x.mulai || !x.selesai || x.mulai >= x.selesai);
      if (jamSalah) return galat('Setiap jam aktif perlu hari, jam mulai, dan jam selesai (selesai setelah mulai).', B.querySelector('[data-r="jam_aktif"]'));
      const prio = f('bersedia_prioritas').checked;
      if (prio && !(+f('tarif_sesi').value > 0)) return galat('Isi tarif per sesi untuk program Prioritas.', f('tarif_sesi'));
      if (!f('setuju_kode_etik').checked) return galat('Centang pernyataan amanah pemeriksa.', f('setuju_kode_etik'));
      galat(''); tb.disabled = true;
      const row = { user_id: O.userId, gelar_depan: f('gelar_depan').value.trim(), nama_ktp: nama, gelar_belakang: f('gelar_belakang').value.trim(), jenis_kelamin: jk,
        tanggal_lahir: f('tanggal_lahir').value, domisili: f('domisili').value.trim(), no_wa: wa, juz_hafal: juz, pendidikan: pend, sertifikasi: bacaR(B, 'sertifikasi'), sanad: bacaR(B, 'sanad'),
        pengalaman: bacaR(B, 'pengalaman'), jam_aktif: jam, metode: f('metode').value.trim(), bahasa: f('bahasa').value.trim(), profil: f('profil').value.trim(), setuju_kode_etik: true,
        bersedia_prioritas: prio, tarif_sesi: prio ? Math.round(+f('tarif_sesi').value) : 0, durasi_sesi: Math.max(10, Math.min(180, +f('durasi_sesi').value || 30)) };
      try {
        const { error } = await sb().from('hafalan_admin_profil').upsert(row, { onConflict: 'user_id' }); if (error) throw error;
        if (opsi.undangan) {
          const { error: e2 } = await sb().rpc('hf_jawab_undangan', { p_id: opsi.undangan.id, p_terima: true, p_alasan: null }); if (e2) throw e2;
          d.paksaTutup(); H.undangan = null; segarBarUndangan();
          toast('Undangan diterima. Membuka dasbor admin…');
          setTimeout(() => location.reload(), 1400);
          return;
        }
        d.paksaTutup(); toast('Biodata disimpan');
        if (H && H.tab === 'profil') gambarProfilSaya();
        if (opsi.selesai) opsi.selesai();
      } catch (er) { tb.disabled = false; galat(/hafalan_admin_profil|schema cache|does not exist/i.test(String(er && er.message)) ? 'Fitur biodata pemeriksa belum aktif. Jalankan sql-hafalan-admin-utama.sql di Supabase.' : pesanGalat(er)); }
    });
  }

  /* ---------- tab "Biodata saya" (semua admin) ---------- */
  async function gambarProfilSaya() {
    const isi = isiEl();
    let p = null, tim = [];
    try { [p, tim] = await Promise.all([q(sb().from('hafalan_admin_profil').select('*').eq('user_id', O.userId).maybeSingle()), muatTim().catch(() => [])]); }
    catch (er) { if (H && H.tab === 'profil') isi.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(galatAdmin(er))}</span></div>`; return; }
    if (!H || H.tab !== 'profil') return;
    const pr = H.peran || {}, publik = tim.find((x) => x.id === O.userId) || {};
    const izin = pr.utama ? IZIN : IZIN.filter((z) => (pr.izin || []).includes(z[0]));
    isi.innerHTML = `<div class="hf-kartu"><h3>${ik('kunci')}Peran Anda</h3>
        <p style="margin:0 0 8px"><span class="hf-chip ${pr.utama ? 'utama' : 'abu'}">${pr.pemilik ? 'Pemilik program' : pr.utama ? 'Admin utama' : 'Admin'}</span> ${publik.terverifikasi || pr.pemilik ? `<span class="hf-chip ok">${ik('verif')}Terverifikasi</span>` : '<span class="hf-chip telat">Belum diverifikasi</span>'} ${publik.prioritas ? `<span class="hf-chip prio">${ik('mahkota')}Pengajar Prioritas</span>` : ''}</p>
        <div>${izin.map(([k, i]) => `<span class="hf-izin-chip">${ik(i)}${IZIN_PENDEK[k]}</span>`).join('')}${pr.utama ? `<span class="hf-izin-chip">${ik('mahkota')}Kelola admin</span>` : ''}</div>
        ${p && p.bersedia_prioritas && !publik.prioritas ? `<div class="hf-ket" style="margin-top:8px">Anda bersedia mengajar Prioritas. ${publik.terverifikasi ? 'Menunggu admin utama mengaktifkan Anda sebagai pengajar Prioritas.' : 'Admin utama perlu memverifikasi biodata Anda lebih dulu.'}</div>` : ''}</div>
      <div class="hf-kartu"><h3>${ik('kartu')}Biodata pemeriksa</h3>
        ${p ? `<p class="hf-ket" style="margin:0 0 10px">Beginilah peserta melihat profil Anda di <b>Tim pemeriksa</b>. Nomor WhatsApp dan tanggal lahir tidak ditampilkan kepada peserta.</p>${htmlProfil(Object.assign({}, p, { nama: p.nama_ktp, foto: publik.foto, terverifikasi: publik.terverifikasi, prioritas: publik.prioritas, peran: publik.peran, urut: publik.urut }), { buka: true, privat: true })}
          <div class="hf-aksi"><button type="button" class="hf-btn utama" data-ubah-bio>${ik('pensil')}Ubah biodata</button></div>`
        : `<div class="hf-kosong">${ik('kartu')}Anda belum mengisi biodata pemeriksa. Biodata membantu peserta mengenal dan mempercayai pemeriksa setorannya.<div class="hf-aksi" style="justify-content:center"><button type="button" class="hf-btn utama" data-ubah-bio>${ik('tambah')}Isi biodata</button></div></div>`}</div>`;
    isi.onclick = (e) => { if (e.target.closest('[data-ubah-bio]')) formProfil({}); };
  }

  /* =====================================================================
   * ADMIN: KELOLA ADMIN (khusus admin utama)
   * ===================================================================== */
  const labelTingkat = (a) => (a.peran === 'pemilik' ? 'Pemilik' : a.tingkat === 'utama' ? 'Admin utama' : 'Admin');
  const bolehKelola = (a) => a.peran !== 'pemilik' && a.user_id !== O.userId && (a.tingkat !== 'utama' || (H.peran && H.peran.pemilik));
  const statusUndangan = (u) => (u.status === 'menunggu' && waktuMs(u.kedaluwarsa) < Date.now() ? 'kedaluwarsa' : u.status);
  const CHIP_UND = { menunggu: ['tunggu', 'Menunggu jawaban'], diterima: ['ok', 'Diterima'], ditolak: ['telat', 'Ditolak'], ditarik: ['abu', 'Ditarik'], kedaluwarsa: ['abu', 'Kedaluwarsa'] };
  const htmlIzinPilih = (izin, tingkat) => `<div data-a-izin${tingkat === 'utama' ? ' hidden' : ''}><span class="hf-label">Izin</span><div class="hf-izin-pilih">${IZIN.map(([k, i, n, t]) => `<label class="hf-izin-k"><input type="checkbox" value="${k}"${(izin || []).includes(k) ? ' checked' : ''}>${ik(i)}<div><b>${n}</b><small>${t}</small></div></label>`).join('')}</div></div>`;
  const htmlTingkatPilih = (t) => `<span class="hf-label">Tingkat</span><div class="hf-pilih-g" role="radiogroup" data-a-tingkat><button type="button" role="radio" data-t="admin" class="${t !== 'utama' ? 'on' : ''}" aria-checked="${t !== 'utama'}">Admin</button><button type="button" role="radio" data-t="utama" class="${t === 'utama' ? 'on' : ''}" aria-checked="${t === 'utama'}"${H.peran && H.peran.pemilik ? '' : ' disabled title="Hanya pemilik program"'}>${ik('mahkota')}Admin utama</button></div>
    <div class="hf-ket" style="margin:6px 0 0">Admin utama memegang wewenang penuh termasuk mengelola admin.${H.peran && H.peran.pemilik ? '' : ' Hanya pemilik program yang dapat mengangkat admin utama.'}</div>`;
  function pasangTingkat(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a-tingkat] [data-t]'); if (!b || b.disabled) return;
      root.querySelectorAll('[data-a-tingkat] [data-t]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      const iz = root.querySelector('[data-a-izin]'); if (iz) iz.hidden = b.dataset.t === 'utama';
    });
  }
  const bacaTingkat = (root) => (root.querySelector('[data-a-tingkat] .on') || {}).dataset?.t || 'admin';
  const bacaIzin = (root) => [...root.querySelectorAll('[data-a-izin] input:checked')].map((x) => x.value);
  const tandaiCocok = (t, k) => { const s = esc(t || ''); if (!k) return s; const i = s.toLowerCase().indexOf(esc(k).toLowerCase()); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + esc(k).length) + '</mark>' + s.slice(i + esc(k).length); };
  function barisAdmin(a) {
    const izin = a.peran === 'pemilik' || a.tingkat === 'utama' ? [] : IZIN.filter((z) => (a.izin || []).includes(z[0]));
    return `<div class="baris">${a.foto ? `<img class="hf-foto" src="${esc(a.foto)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : `<div class="bulat">${esc(((a.nama || a.email || '?').trim()[0] || '?').toUpperCase())}</div>`}
      <div class="info"><b>${esc(a.nama || a.email)}${a.terverifikasi && a.peran !== 'pemilik' ? `<span class="hf-verif" title="Terverifikasi">${ik('verif')}</span>` : ''}${a.user_id === O.userId ? ' <small>(Anda)</small>' : ''}</b><span>${esc(a.email || '')}</span>
        <small>${a.peran === 'pemilik' ? 'Pemilik program' : `Bergabung ${esc(labelTgl(tglWib(a.dibuat), true))}${a.oleh ? ' · diundang ' + esc(a.oleh) : ''}`}${a.profil === false ? ` · <em class="hf-belum-bio">${ik('awas')}Biodata belum diisi</em>` : ''}</small>
        ${izin.length ? `<div>${izin.map(([k, i]) => `<span class="hf-izin-chip">${ik(i)}${IZIN_PENDEK[k]}</span>`).join('')}</div>` : ''}${a.prioritas ? `<div><span class="hf-izin-chip" style="background:#fef3c7;color:#92400e">${ik('mahkota')}Pengajar Prioritas</span></div>` : ''}</div>
      <span class="peran ${a.peran === 'pemilik' ? 'pemilik' : a.tingkat === 'utama' ? 'utama' : 'admin'}">${labelTingkat(a)}</span>
      <div class="aksi-a">${a.profil ? `<button type="button" class="hf-ikon-btn" data-a="bio" data-id="${a.user_id}" title="Lihat biodata" aria-label="Lihat biodata ${esc(a.nama || '')}">${ik('mata')}</button>` : ''}${bolehKelola(a) ? `<button type="button" class="hf-ikon-btn" data-a="ubah" data-id="${a.user_id}" title="Ubah izin" aria-label="Ubah izin ${esc(a.nama || '')}">${ik('pensil')}</button><button type="button" class="hf-ikon-btn merah" data-a="hapus" data-id="${a.user_id}" title="Cabut akses" aria-label="Cabut akses ${esc(a.nama || '')}">${ik('sampah')}</button>` : ''}</div></div>`;
  }
  function barisUndangan(u) {
    const st = statusUndangan(u), c = CHIP_UND[st] || CHIP_UND.ditarik;
    return `<div class="hf-baris"><div class="hf-avatar">${esc(inisial(u.nama || u.email || '?'))}</div><div class="isi"><b>${esc(u.nama || u.email)}</b><small>${esc(u.email || '')} · ${u.tingkat === 'utama' ? 'Admin utama' : 'Admin'} · oleh ${esc(u.oleh_nama || '-')} · ${esc(jamLengkap(u.dibuat))}</small>
      <small>${st === 'menunggu' ? 'Berlaku sampai ' + esc(jamLengkap(u.kedaluwarsa)) : u.dijawab ? 'Dijawab ' + esc(jamLengkap(u.dijawab)) : ''}${u.alasan ? ' · ' + esc(u.alasan) : ''}</small></div>
      <span class="hf-chip ${c[0]}">${c[1]}</span>${st === 'menunggu' ? `<button type="button" class="hf-btn kecil" data-a="salin" data-id="${u.id}" title="Salin pesan pemberitahuan">${ik('salin')}Kabari</button><button type="button" class="hf-btn kecil merah" data-a="tarik" data-id="${u.id}">Tarik</button>` : ''}</div>`;
  }
  const pesanUndangan = (u) => `Assalamu’alaikum ${u.nama || ''}. Anda diundang menjadi ${u.tingkat === 'utama' ? 'Admin utama' : 'Admin'} Program Hafalan Al-Qur’an KEKALQur’an.\n\nSilakan masuk ke https://www.kekalquran.com dengan akun Gmail ${u.email}, buka Program hafalan, lalu tekan "Lihat undangan" untuk menerima dan melengkapi biodata. Undangan berlaku sampai ${jamLengkap(u.kedaluwarsa)}.`;
  function kabariUndangan(u) {
    const t = pesanUndangan(u);
    const d = dialog('Kabari calon admin', `<p class="hf-ket" style="margin:0 0 8px">Undangan juga muncul otomatis saat ${esc(u.nama || 'calon admin')} masuk ke kekalquran.com. Kirim pesan ini agar ia segera membukanya.</p><textarea class="hf-area" rows="7" readonly>${esc(t)}</textarea>`,
      `<button class="hf-btn" data-salin>${ik('salin')}Salin</button><a class="hf-btn hijau" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${ik('wa')}Kirim lewat WhatsApp</a>`);
    d.kaki.querySelector('[data-salin]').onclick = async () => { try { await navigator.clipboard.writeText(t); toast('Pesan disalin'); } catch (e) { d.badan.querySelector('textarea').select(); } };
  }
  async function gambarAdmin() {
    const isi = isiEl();
    let daftar, undangan = [];
    try {
      const { data, error } = await sb().rpc('hf_admin_daftar'); if (error) throw error; daftar = data || [];
      if (H.peran && !H.peran.lama) { const r = await sb().rpc('hf_undangan_daftar'); if (!r.error) undangan = r.data || []; }
    } catch (er) { if (H.tab === 'admin') isi.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(galatAdmin(er))}</span></div>`; return; }
    if (H.tab !== 'admin') return;
    H.daftarAdmin = daftar; H.undanganAdmin = undangan;
    const lama = !H.peran || H.peran.lama;
    const ketik = isi.querySelector('[data-a-cari]');
    const simpanKetik = ketik && document.activeElement === ketik ? ketik.value : null;
    isi.innerHTML = `${lama ? `<div class="hf-pesan awas">${ik('info')}<span>Fitur admin utama, izin, undangan, dan biodata pemeriksa belum aktif. Jalankan <b>sql-hafalan-admin-utama.sql</b> di Supabase SQL Editor.</span></div>` : ''}
      <div class="hf-kartu"><h3>${ik('surat')}Undang admin</h3>
        <p class="hf-ket" style="margin:0 0 10px">Ketik nama atau email akun yang sudah pernah masuk ke kekalquran.com. Calon admin menerima atau menolak undangan, dan wajib melengkapi biodata sebelum aktif. <b>Akun admin tidak dapat menyetor hafalan.</b></p>
        <div class="hf-cari-akun"><label class="hf-sr-cari">${ik('cari')}<input type="search" data-a-cari placeholder="Ketik nama atau email calon admin" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hf-saran-akun" aria-autocomplete="list"${lama ? ' disabled' : ''}></label>
          <div class="hf-saran" id="hf-saran-akun" role="listbox" hidden></div></div>
        <div data-a-calon></div></div>
      ${!lama ? `<div class="hf-kartu"><h3>${ik('mahkota')}Program Prioritas</h3>
        <div class="hf-sakelar-baris"><div><b>Tampilkan tab Prioritas kepada peserta</b><small>${prioritasTampil() ? 'Sedang tampil di dasbor peserta.' : 'Masih tersembunyi. Nyalakan bila pengajar dan tarif sudah siap.'} Pengajar Prioritas harus admin terverifikasi.</small></div><button type="button" class="hf-sakelar${prioritasTampil() ? ' on' : ''}" data-a="prio-tampil" aria-label="Tampilkan tab Prioritas" aria-pressed="${prioritasTampil()}"></button></div></div>` : ''}
      ${undangan.length ? `<div class="hf-kartu"><h3>${ik('surat')}Undangan terkirim</h3>${srHtml('undangan', { data: () => H.undanganAdmin || [], cari: (u) => [u.nama, u.email, u.oleh_nama].join(' '), placeholder: 'Cari nama atau email', tgl: (u) => tglWib(u.dibuat), per: 5, perOpsi: [5, 10, 20],
          chip: [{ k: 'st', opsi: [['semua', 'Semua'], ...Object.keys(CHIP_UND).map((k) => [k, CHIP_UND[k][1].replace(' jawaban', ''), (u) => statusUndangan(u) === k])] }],
          urut: [['baru', 'Terbaru', (a, b) => waktuMs(b.dibuat) - waktuMs(a.dibuat)], ['lama', 'Terlama', (a, b) => waktuMs(a.dibuat) - waktuMs(b.dibuat)], ...urutNama((u) => u.nama || u.email)],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar">${d.map(barisUndangan).join('')}</div>` : kosong) })}</div>` : ''}
      <div class="hf-kartu"><h3>${ik('kunci')}Daftar admin (${daftar.length})</h3>
        ${srHtml('admin', { data: () => H.daftarAdmin || [], cari: (a) => [a.nama, a.email, a.oleh].join(' '), placeholder: 'Cari nama atau email admin', tgl: (a) => tglWib(a.dibuat), per: 10, perOpsi: [10, 20, 50],
          chip: [{ k: 'peran', opsi: [['semua', 'Semua'], ['utama', 'Pemilik & utama', (a) => a.peran === 'pemilik' || a.tingkat === 'utama'], ['admin', 'Admin', (a) => a.peran !== 'pemilik' && a.tingkat !== 'utama']] }, { k: 'v', opsi: [['semua', 'Semua'], ['verif', 'Terverifikasi', (a) => a.terverifikasi], ['belum', 'Belum diverifikasi', (a) => !a.terverifikasi], ['bio', 'Biodata belum diisi', (a) => a.profil === false], ['prio', 'Prioritas', (a) => a.prioritas]] }],
          urut: [['peran', 'Pemilik & utama dulu', (a, b) => (a.peran === 'pemilik' ? 0 : a.tingkat === 'utama' ? 1 : 2) - (b.peran === 'pemilik' ? 0 : b.tingkat === 'utama' ? 1 : 2) || bandingTeks(a.nama || a.email, b.nama || b.email)], ...urutNama((a) => a.nama || a.email), ['baru', 'Terbaru bergabung', (a, b) => waktuMs(b.dibuat) - waktuMs(a.dibuat)], ['lama', 'Terlama bergabung', (a, b) => waktuMs(a.dibuat) - waktuMs(b.dibuat)]],
          baris: (d, kosong) => (d.length ? `<div class="hf-daftar-admin">${d.map(barisAdmin).join('')}</div>` : kosong) })}</div>`;
    pasangCariAkun(isi);
    if (H.calon) gambarCalon(isi);
    if (simpanKetik != null) { const k = isi.querySelector('[data-a-cari]'); k.value = simpanKetik; k.focus(); }
    isi.onclick = async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = H.daftarAdmin.find((x) => x.user_id === b.dataset.id);
      const u = H.undanganAdmin.find((x) => String(x.id) === b.dataset.id);
      try {
        if (b.dataset.a === 'prio-tampil') {
          const ya = !prioritasTampil();
          if (!await konfirmasi({ ikon: 'mahkota', judul: ya ? 'Tampilkan tab Prioritas?' : 'Sembunyikan tab Prioritas?', pesan: ya ? 'Semua peserta akan melihat tab Prioritas beserta pengajar dan tarifnya.' : 'Tab Prioritas disembunyikan dari dasbor peserta.', ya: ya ? 'Ya, tampilkan' : 'Ya, sembunyikan' })) return;
          const { error } = await sb().rpc('hf_prioritas_tampil', { p_ya: ya }); if (error) throw error;
          H.cfg = Object.assign({}, H.cfg, { prioritas_tampil: ya }); toast(ya ? 'Tab Prioritas ditampilkan' : 'Tab Prioritas disembunyikan'); return gambarAdmin();
        }
        if (b.dataset.a === 'tarik' && u) {
          if (!await konfirmasi({ bahaya: true, ikon: 'silang', judul: 'Tarik undangan?', pesan: `${u.nama || u.email} tidak dapat lagi menerima undangan ini.`, ya: 'Ya, tarik' })) return;
          const { error } = await sb().rpc('hf_tarik_undangan', { p_id: u.id }); if (error) throw error; toast('Undangan ditarik'); return gambarAdmin();
        }
        if (b.dataset.a === 'salin' && u) return kabariUndangan(u);
        if (!a) return;
        if (b.dataset.a === 'bio') return lihatBioAdmin(a);
        if (b.dataset.a === 'ubah') return ubahAdmin(a);
        if (b.dataset.a === 'hapus') {
          if (!await konfirmasi({ bahaya: true, ikon: 'kunci', judul: `Cabut akses ${a.nama || a.email}?`, pesan: 'Akun ini tidak lagi dapat membuka dasbor admin. Data program dan biodatanya tidak terhapus.', ya: 'Ya, cabut akses' })) return;
          b.disabled = true;
          const { error } = await sb().rpc('hf_admin_hapus', { p_user: a.user_id }); if (error) throw error; toast('Akses admin dicabut'); return gambarAdmin();
        }
      } catch (er) { b.disabled = false; peringatan('Gagal', galatAdmin(er), 'error'); }
    };
  }
  function pasangCariAkun(isi) {
    const inp = isi.querySelector('[data-a-cari]'), box = isi.querySelector('#hf-saran-akun'); if (!inp || !box) return;
    let hasil = [], aktifI = -1, no = 0, t;
    const tutup = () => { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); aktifI = -1; };
    const lukis = (k) => {
      box.hidden = false; inp.setAttribute('aria-expanded', 'true');
      box.innerHTML = hasil.length ? hasil.map((a, i) => `<button type="button" role="option" id="hf-akun-${i}" data-akun="${i}" class="${i === aktifI ? 'on' : ''}" aria-selected="${i === aktifI}">${a.foto ? `<img class="hf-foto" src="${esc(a.foto)}" alt="" referrerpolicy="no-referrer">` : `<div class="hf-avatar">${esc(inisial(a.nama || a.email))}</div>`}<div><b>${tandaiCocok(a.nama, k)}</b><small>${tandaiCocok(a.email, k)}</small></div>${a.diundang ? '<span class="hf-chip tunggu">Sudah diundang</span>' : a.peserta ? '<span class="hf-chip abu">Peserta aktif</span>' : ''}</button>`).join('')
        : `<div class="kosong">Tidak ada akun yang cocok. Pastikan orang tersebut sudah pernah masuk ke kekalquran.com dengan Gmail-nya.</div>`;
      if (aktifI >= 0) inp.setAttribute('aria-activedescendant', 'hf-akun-' + aktifI); else inp.removeAttribute('aria-activedescendant');
    };
    const pilih = (i) => { const a = hasil[i]; if (!a) return; H.calon = a; inp.value = ''; tutup(); gambarCalon(isi); };
    inp.addEventListener('input', () => {
      const k = inp.value.trim(); clearTimeout(t);
      if (k.length < 2) { tutup(); return; }
      box.hidden = false; box.innerHTML = '<div class="kosong"><span class="hf-muat" style="padding:0;display:inline-flex"><i></i></span> Mencari…</div>';
      t = setTimeout(async () => {
        const saya = ++no;
        try { const { data, error } = await sb().rpc('hf_cari_akun', { p_q: k }); if (error) throw error; if (saya !== no) return; hasil = data || []; aktifI = hasil.length ? 0 : -1; lukis(k); }
        catch (er) { if (saya === no) box.innerHTML = `<div class="kosong">${esc(galatAdmin(er))}</div>`; }
      }, 220);
    });
    inp.addEventListener('keydown', (e) => {
      if (box.hidden || !hasil.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); aktifI = (aktifI + (e.key === 'ArrowDown' ? 1 : -1) + hasil.length) % hasil.length; lukis(inp.value.trim()); }
      else if (e.key === 'Enter') { e.preventDefault(); pilih(Math.max(0, aktifI)); }
      else if (e.key === 'Escape') { e.preventDefault(); tutup(); }
    });
    box.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-akun]'); if (b) { e.preventDefault(); pilih(+b.dataset.akun); } });
    inp.addEventListener('blur', () => setTimeout(tutup, 120));
  }
  function gambarCalon(isi) {
    const w = isi.querySelector('[data-a-calon]'), a = H.calon; if (!w) return;
    if (!a) { w.innerHTML = ''; return; }
    w.innerHTML = `<div class="hf-calon">${a.foto ? `<img class="hf-foto" src="${esc(a.foto)}" alt="" referrerpolicy="no-referrer">` : `<div class="hf-avatar">${esc(inisial(a.nama || a.email))}</div>`}<div><b>${esc(a.nama || a.email)}</b><small>${esc(a.email)}</small></div>${a.peserta ? '<span class="hf-chip abu">Peserta aktif</span>' : ''}<button type="button" class="hf-x-merah" data-calon-ganti aria-label="Batalkan pilihan akun" title="Batalkan pilihan">${ik('tutup')}</button></div>
      ${a.diundang ? `<div class="hf-pesan awas" style="margin:10px 0 0">${ik('info')}<span>Akun ini sudah punya undangan yang belum dijawab. Mengirim lagi akan menggantikan undangan lama.</span></div>` : ''}
      ${a.peserta ? `<div class="hf-pesan awas" style="margin:10px 0 0">${ik('awas')}<span>Akun ini peserta aktif. Bila menerima undangan, keikutsertaannya sebagai peserta dihentikan (riwayat tetap tersimpan).</span></div>` : ''}
      ${htmlTingkatPilih('admin')}${htmlIzinPilih(['periksa'], 'admin')}
      <label class="hf-label" for="hf-a-pesan">Pesan untuk calon admin <span style="font-weight:600;color:#64748b">(opsional)</span></label><textarea id="hf-a-pesan" class="hf-area" maxlength="300" data-a-pesan placeholder="Contoh: Ustadzah, kami ingin mengajak Anda memeriksa setoran peserta wanita setiap pagi."></textarea>
      <div class="hf-aksi"><button type="button" class="hf-btn" data-calon-ganti>Batal</button><button type="button" class="hf-btn utama" data-calon-kirim>${ik('kirim')}Kirim undangan</button></div>`;
    if (!w.dataset.pasang) {
      w.dataset.pasang = '1'; pasangTingkat(w);
      w.addEventListener('click', async (e) => {
        if (e.target.closest('[data-calon-ganti]')) { H.calon = null; gambarCalon(isi); const k = isi.querySelector('[data-a-cari]'); if (k) k.focus(); return; }
        const kb = e.target.closest('[data-calon-kirim]'); if (!kb || !H.calon) return;
        const tingkat = bacaTingkat(w), izin = bacaIzin(w);
        if (tingkat === 'admin' && !izin.length) return peringatan('Pilih izin', 'Centang minimal satu izin untuk admin ini.', 'warning');
        kb.disabled = true;
        try {
          const { data, error } = await sb().rpc('hf_undang_admin', { p_user: H.calon.user_id, p_tingkat: tingkat, p_izin: tingkat === 'utama' ? [] : izin, p_pesan: (w.querySelector('[data-a-pesan]').value || '').trim() || null });
          if (error) throw error;
          H.calon = null; toast('Undangan terkirim');
          await gambarAdmin();
          if (data) kabariUndangan(data);
        } catch (er) { kb.disabled = false; peringatan('Gagal mengirim undangan', galatAdmin(er), 'error'); }
      });
    }
  }
  function ubahAdmin(a) {
    const d = dialog('Ubah admin · ' + (a.nama || a.email), `${htmlTingkatPilih(a.tingkat)}${htmlIzinPilih(a.izin, a.tingkat)}
      <span class="hf-label">Verifikasi &amp; Prioritas</span>
      <div class="hf-sakelar-baris" style="margin-bottom:8px"><div><b>Terverifikasi</b><small>Identitas, pendidikan, dan sanad sudah Anda periksa. Tampil sebagai tanda centang biru bagi peserta.</small></div><button type="button" class="hf-sakelar${a.terverifikasi ? ' on' : ''}" data-v aria-pressed="${!!a.terverifikasi}" aria-label="Terverifikasi"></button></div>
      <div class="hf-sakelar-baris"><div><b>Pengajar Prioritas</b><small>${a.bersedia_prioritas ? 'Admin ini bersedia mengajar talaqqi personal berbayar. Hanya bisa dinyalakan bila terverifikasi.' : 'Admin ini belum menyatakan bersedia mengajar Prioritas di biodatanya.'}</small></div><button type="button" class="hf-sakelar${a.prioritas ? ' on' : ''}" data-p aria-pressed="${!!a.prioritas}" aria-label="Pengajar Prioritas"${a.bersedia_prioritas ? '' : ' disabled'}></button></div>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-simpan>${ik('simpan')}Simpan</button>`);
    pasangTingkat(d.badan);
    const v = d.badan.querySelector('[data-v]'), p = d.badan.querySelector('[data-p]');
    v.onclick = () => { v.classList.toggle('on'); v.setAttribute('aria-pressed', v.classList.contains('on')); if (!v.classList.contains('on')) { p.classList.remove('on'); p.setAttribute('aria-pressed', false); } };
    p.onclick = () => { if (p.disabled) return; if (!v.classList.contains('on')) return peringatan('Belum terverifikasi', 'Verifikasi admin ini lebih dulu. Hanya admin terverifikasi yang dapat mengajar program Prioritas.', 'warning'); p.classList.toggle('on'); p.setAttribute('aria-pressed', p.classList.contains('on')); };
    d.kaki.querySelector('[data-simpan]').onclick = async (e) => {
      const tb = e.currentTarget, tingkat = bacaTingkat(d.badan), izin = bacaIzin(d.badan);
      if (tingkat === 'admin' && !izin.length) return peringatan('Pilih izin', 'Centang minimal satu izin.', 'warning');
      tb.disabled = true;
      try {
        let r = await sb().rpc('hf_admin_ubah', { p_user: a.user_id, p_tingkat: tingkat, p_izin: tingkat === 'utama' ? [] : izin }); if (r.error) throw r.error;
        const vb = v.classList.contains('on'), pb = p.classList.contains('on');
        if (vb !== !!a.terverifikasi) { r = await sb().rpc('hf_admin_verifikasi', { p_user: a.user_id, p_ya: vb }); if (r.error) throw r.error; }
        if (pb !== !!a.prioritas) { r = await sb().rpc('hf_admin_prioritas', { p_user: a.user_id, p_ya: pb }); if (r.error) throw r.error; }
        d.paksaTutup(); toast('Perubahan disimpan'); gambarAdmin();
      } catch (er) { tb.disabled = false; peringatan('Gagal', galatAdmin(er), 'error'); }
    };
  }
  async function lihatBioAdmin(a) {
    const d = dialog('Biodata · ' + (a.nama || a.email), '<div class="hf-muat"><i></i> Memuat…</div>', `${bolehKelola(a) ? `<button class="hf-btn" data-ubah>${ik('pensil')}Ubah izin &amp; verifikasi</button>` : ''}<button class="hf-btn utama" data-tutup>Tutup</button>`);
    d.el.querySelector('.hf-dialog').classList.add('lebar');
    const ub = d.kaki.querySelector('[data-ubah]'); if (ub) ub.onclick = () => { d.paksaTutup(); ubahAdmin(a); };
    try {
      const p = await q(sb().from('hafalan_admin_profil').select('*').eq('user_id', a.user_id).maybeSingle());
      d.badan.innerHTML = p ? htmlProfil(Object.assign({}, p, { nama: p.nama_ktp, foto: a.foto, terverifikasi: a.terverifikasi || a.peran === 'pemilik', prioritas: a.prioritas, peran: labelTingkat(a), urut: a.peran === 'pemilik' || a.tingkat === 'utama' ? '1' : '2' }), { buka: true, privat: true })
        + `<div class="hf-ket">Diperbarui ${esc(jamLengkap(p.diubah))}.</div>` : `<div class="hf-kosong">${ik('kartu')}Admin ini belum mengisi biodata.</div>`;
    } catch (er) { d.badan.innerHTML = `<div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(er))}</span></div>`; }
  }

  /* =====================================================================
   * ADMIN: DATA DIRI PENDAFTAR (lihat, cari, ubah, hapus satuan & masal)
   * ===================================================================== */
  const RIW_BIO = ['Belajar mandiri', 'TPQ / TPA', 'Tahsin / talaqqi dengan guru', 'Pesantren / rumah tahfidz', 'Kelas daring'];
  const usiaDari = (t) => { if (!t) return '-'; const l = new Date(t + 'T00:00:00'), n = new Date(); let u = n.getFullYear() - l.getFullYear(); if (n.getMonth() < l.getMonth() || (n.getMonth() === l.getMonth() && n.getDate() < l.getDate())) u--; return u + ' th'; };
  const tglPanjang = (t) => { if (!t) return '-'; const d = new Date(String(t).length <= 10 ? t + 'T00:00:00' : t); return isNaN(d) ? String(t) : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const waTampil = (n) => { const s = String(n || ''); return s ? '+' + s.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4') : '-'; };
  const normalWa = (v) => { let s = String(v || '').replace(/[^\d+]/g, ''); if (s.startsWith('+')) s = s.slice(1); if (s.startsWith('0')) s = '62' + s.slice(1); else if (s.startsWith('8')) s = '62' + s; return s; };
  function statusBio(b) {
    const p = H.petaPeserta && H.petaPeserta[b.user_id];
    if (!p) return '<span class="hf-chip abu">Belum ikut</span>';
    return p.aktif ? '<span class="hf-chip ok">Aktif</span>' : '<span class="hf-chip telat">Berhenti</span>';
  }
  async function muatBiodata() {
    const [bio] = await Promise.all([q(sb().from('hafalan_biodata').select('*').order('dibuat', { ascending: false })), muatAdminDasar()]);
    H.biodata = bio || [];
    H.jmlBio = H.biodata.length;
    H.petaBio = Object.fromEntries(H.biodata.map((b) => [b.user_id, b]));
    if (!H.pilihBio) H.pilihBio = new Set();
    for (const id of [...H.pilihBio]) if (!H.petaBio[id]) H.pilihBio.delete(id);
  }
  function cfgBio() {
    const st = (b) => { const p = H.petaPeserta && H.petaPeserta[b.user_id]; return !p ? 'belum' : p.aktif ? 'aktif' : 'henti'; };
    return { data: () => H.biodata || [], cari: (b) => [b.nama_lengkap, b.email, b.domisili, b.no_wa, b.tempat_lahir, b.riwayat_bacaan].join(' '), placeholder: 'Cari nama, email, domisili, WA…', tgl: (b) => String(b.dibuat || '').slice(0, 10), per: 20, perOpsi: [10, 20, 50],
      chip: [chipGenderSr((b) => b.jenis_kelamin), { k: 'st', opsi: [['semua', 'Semua status'], ['aktif', 'Aktif', (b) => st(b) === 'aktif'], ['henti', 'Berhenti', (b) => st(b) === 'henti'], ['belum', 'Belum ikut', (b) => st(b) === 'belum']] }],
      urut: [['baru', 'Daftar terbaru', (a, b) => waktuMs(b.dibuat) - waktuMs(a.dibuat)], ['lama', 'Daftar terlama', (a, b) => waktuMs(a.dibuat) - waktuMs(b.dibuat)], ...urutNama((b) => b.nama_lengkap), ['muda', 'Usia termuda', (a, b) => String(b.tanggal_lahir || '').localeCompare(String(a.tanggal_lahir || ''))], ['tua', 'Usia tertua', (a, b) => String(a.tanggal_lahir || '').localeCompare(String(b.tanggal_lahir || ''))], ['juz', 'Juz terbanyak', (a, b) => (b.juz_hafal || 0) - (a.juz_hafal || 0)]],
      baris: barisBio, kosong: `<div class="hf-kosong">${ik('pengguna')}Belum ada pendaftar dari blog mushaf.</div>` };
  }
  function saringBio() { if (!SR.bio) SR.bio = cfgBio(); return srHasil('bio'); }
  function barisBio(d, kosong, semua) {
    const nPilih = H.pilihBio.size, semuaTerpilih = semua.length > 0 && semua.every((b) => H.pilihBio.has(b.user_id));
    return `<div class="hf-pilih-bar"><label><input type="checkbox" class="hf-cek" data-hf-pilih-semua${semuaTerpilih ? ' checked' : ''}${semua.length ? '' : ' disabled'}>Pilih semua hasil (${semua.length})</label>
        <span class="jml">${nPilih ? `${nPilih} dipilih` : `${semua.length} data`}</span>
        <button class="hf-btn kecil" data-hf-ekspor>${ik('unduh')}${nPilih ? 'Ekspor terpilih' : 'Ekspor CSV'}</button>
        <button class="hf-btn kecil merah" data-hf-hapus-masal${nPilih ? '' : ' disabled'}>${ik('sampah')}Hapus${nPilih ? ` (${nPilih})` : ''}</button></div>
      <div class="hf-kartu" style="padding:0;overflow:hidden"><div class="hf-tabel-wrap" style="border:0;border-radius:0"><table class="hf-tabel hf-bio"><thead><tr><th style="width:34px"></th><th>Nama</th><th>Program</th><th>Usia</th><th>Domisili</th><th>WhatsApp</th><th>Juz</th><th>Status</th><th>Daftar</th><th></th></tr></thead><tbody>
      ${d.length ? d.map((b) => `<tr class="${H.pilihBio.has(b.user_id) ? 'pilih' : ''}"><td><input type="checkbox" class="hf-cek" data-hf-pilih="${b.user_id}"${H.pilihBio.has(b.user_id) ? ' checked' : ''} aria-label="Pilih ${esc(b.nama_lengkap)}"></td>
        <td class="nm"><b>${esc(b.nama_lengkap)}</b><small>${esc(b.email || '-')}</small></td><td>${chipGender(b.jenis_kelamin)}</td><td class="nw">${usiaDari(b.tanggal_lahir)}</td><td>${esc(b.domisili)}</td>
        <td><a class="wa" href="https://wa.me/${esc(b.no_wa)}" target="_blank" rel="noopener">${esc(waTampil(b.no_wa))}</a></td><td>${esc(b.juz_hafal)}</td><td>${statusBio(b)}</td><td class="nw">${esc(labelTgl(String(b.dibuat).slice(0, 10), true))}</td>
        <td><div class="aksi-ik"><button class="hf-ik-btn" data-hf-lihat="${b.user_id}" title="Lihat" aria-label="Lihat">${ik('mata')}</button><button class="hf-ik-btn" data-hf-ubah="${b.user_id}" title="Ubah" aria-label="Ubah">${ik('pensil')}</button><button class="hf-ik-btn merah" data-hf-hapus="${b.user_id}" title="Hapus" aria-label="Hapus">${ik('sampah')}</button></div></td></tr>`).join('')
        : `<tr><td colspan="10">${kosong}</td></tr>`}
      </tbody></table></div></div>`;
  }
  async function gambarBiodata(tanpaMuat) {
    const isi = isiEl();
    if (!tanpaMuat) {
      isi.innerHTML = tombolMode() + '<div class="hf-muat"><i></i>Memuat data diri…</div>';
      try { await muatBiodata(); } catch (er) { isi.innerHTML = tombolMode() + `<div class="hf-pesan salah">${ik('awas')}<span>${esc(/hafalan_biodata/.test(pesanGalat(er)) ? 'Tabel data diri belum dibuat. Jalankan sql-hafalan-biodata.sql di Supabase.' : pesanGalat(er))}</span></div>`; pasangBio(isi); return; }
      if (H.tab !== 'peserta' || H.modeP !== 'biodata') return;
    }
    isi.innerHTML = tombolMode() + srHtml('bio', cfgBio()) + `
      <div class="hf-ket">Data diri diisi peserta saat mendaftar lewat blog mushaf. Anggota KEKAL Studio tidak mengisi formulir ini, jadi tidak muncul di sini.</div>`;
    pasangBio(isi);
  }
  function pasangBio(isi) {
    isi.onchange = (e) => {
      const c = e.target.closest('[data-hf-pilih]');
      if (c) { c.checked ? H.pilihBio.add(c.dataset.hfPilih) : H.pilihBio.delete(c.dataset.hfPilih); return srSegar('bio'); }
      const s = e.target.closest('[data-hf-pilih-semua]');
      if (s) { saringBio().forEach((b) => (s.checked ? H.pilihBio.add(b.user_id) : H.pilihBio.delete(b.user_id))); return srSegar('bio'); }
    };
    isi.oninput = null;
    isi.onclick = async (e) => {
      const md = e.target.closest('[data-hf-mode]'); if (md) { H.modeP = md.dataset.hfMode; return gambarPeserta(); }
      const l = e.target.closest('[data-hf-lihat]'); if (l) return lihatBio(H.petaBio[l.dataset.hfLihat]);
      const u = e.target.closest('[data-hf-ubah]'); if (u) return ubahBio(H.petaBio[u.dataset.hfUbah]);
      const h = e.target.closest('[data-hf-hapus]'); if (h) return hapusBio([h.dataset.hfHapus]);
      if (e.target.closest('[data-hf-hapus-masal]')) return H.pilihBio.size && hapusBio([...H.pilihBio]);
      if (e.target.closest('[data-hf-ekspor]')) return eksporBio();
    };
  }
  function lihatBio(b) {
    if (!b) return;
    const p = H.petaPeserta[b.user_id];
    const baris = [['Nama lengkap', b.nama_lengkap], ['Email', b.email], ['Jenis kelamin', b.jenis_kelamin === 'wanita' ? 'Wanita' : 'Pria'], ['Tempat, tanggal lahir', `${b.tempat_lahir}, ${tglPanjang(b.tanggal_lahir)} (${usiaDari(b.tanggal_lahir)})`],
      ['Domisili', b.domisili], ['WhatsApp', waTampil(b.no_wa)], ['Juz yang dihafal', b.juz_hafal + ' juz'], ['Riwayat bacaan', b.riwayat_bacaan], ['Motivasi', b.motivasi],
      ['Status program', p ? (p.aktif ? 'Aktif' : 'Berhenti') + ` · target ${p.target_harian || '-'}` : 'Belum ikut program'], ['Setuju aturan', b.setuju_aturan ? 'Ya, ' + tglPanjang(b.setuju_pada) : 'Tidak'],
      ['Daftar dari', b.situs || '-'], ['Terdaftar', tglPanjang(b.dibuat)], ['Terakhir diubah', tglPanjang(b.diubah)]];
    const d = dialog('Data diri peserta', `<dl class="hf-ringkas lebar">${baris.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v == null || v === '' ? '-' : v)}</dd>`).join('')}</dl>`,
      `<button class="hf-btn merah" data-x="hapus">${ik('sampah')}Hapus</button><a class="hf-btn" href="https://wa.me/${esc(b.no_wa)}" target="_blank" rel="noopener">${ik('wa')}WhatsApp</a><button class="hf-btn utama" data-x="ubah">${ik('pensil')}Ubah</button>`);
    d.kaki.onclick = (e) => { const x = e.target.closest('[data-x]'); if (!x) return; d.paksaTutup(); x.dataset.x === 'ubah' ? ubahBio(b) : hapusBio([b.user_id]); };
  }
  function ubahBio(b) {
    if (!b) return;
    const v = (x) => esc(x == null ? '' : x);
    const d = dialog('Ubah data diri', `<form class="hf-form2" novalidate>
      <div class="penuh"><label class="hf-label">Nama lengkap</label><input class="hf-input" name="nama_lengkap" maxlength="80" value="${v(b.nama_lengkap)}"></div>
      <div><label class="hf-label">Tempat lahir</label><input class="hf-input" name="tempat_lahir" maxlength="60" value="${v(b.tempat_lahir)}"></div>
      <div><label class="hf-label">Tanggal lahir</label><input class="hf-input" type="date" name="tanggal_lahir" value="${v(b.tanggal_lahir)}"></div>
      <div><label class="hf-label">Jenis kelamin</label><select class="hf-sel" name="jenis_kelamin"><option value="pria"${b.jenis_kelamin === 'pria' ? ' selected' : ''}>Pria</option><option value="wanita"${b.jenis_kelamin === 'wanita' ? ' selected' : ''}>Wanita</option></select></div>
      <div><label class="hf-label">Juz yang dihafal</label><input class="hf-input" type="number" name="juz_hafal" min="0" max="30" value="${v(b.juz_hafal)}"></div>
      <div class="penuh"><label class="hf-label">Domisili</label><input class="hf-input" name="domisili" maxlength="120" value="${v(b.domisili)}"></div>
      <div class="penuh"><label class="hf-label">Nomor WhatsApp</label><input class="hf-input" name="no_wa" inputmode="tel" maxlength="20" value="${v(b.no_wa)}"></div>
      <div class="penuh"><label class="hf-label">Riwayat bacaan</label><input class="hf-input" name="riwayat_bacaan" maxlength="300" list="hf-riw-bio" value="${v(b.riwayat_bacaan)}"><datalist id="hf-riw-bio">${RIW_BIO.map((r) => `<option value="${esc(r)}">`).join('')}</datalist></div>
      <div class="penuh"><label class="hf-label">Motivasi</label><textarea class="hf-area" name="motivasi" maxlength="600">${v(b.motivasi)}</textarea></div>
      <div class="penuh hf-ket">Email (${v(b.email)}) mengikuti akun Google peserta dan tidak bisa diubah. Perubahan nama dan jenis kelamin ikut diterapkan ke data program peserta.</div></form>`,
      `<button class="hf-btn" data-tutup>Batal</button><button class="hf-btn utama" data-x="simpan">${ik('centang')}Simpan</button>`);
    const f = d.badan.querySelector('form');
    f.addEventListener('submit', (e) => { e.preventDefault(); simpan(); });
    d.kaki.querySelector('[data-x="simpan"]').onclick = simpan;
    async function simpan() {
      f.querySelectorAll('.hf-salah-ket').forEach((x) => x.remove()); f.querySelectorAll('.hf-salah-isi').forEach((x) => x.classList.remove('hf-salah-isi'));
      const nilai = Object.fromEntries(new FormData(f).entries());
      const data = { nama_lengkap: String(nilai.nama_lengkap).trim().replace(/\s+/g, ' '), tempat_lahir: String(nilai.tempat_lahir).trim(), tanggal_lahir: nilai.tanggal_lahir, jenis_kelamin: nilai.jenis_kelamin,
        juz_hafal: Number(nilai.juz_hafal), domisili: String(nilai.domisili).trim(), no_wa: normalWa(nilai.no_wa), riwayat_bacaan: String(nilai.riwayat_bacaan).trim(), motivasi: String(nilai.motivasi).trim() };
      const salah = {};
      if (data.nama_lengkap.length < 3) salah.nama_lengkap = 'Minimal 3 huruf.';
      if (data.tempat_lahir.length < 2) salah.tempat_lahir = 'Wajib diisi.';
      const tl = data.tanggal_lahir ? new Date(data.tanggal_lahir + 'T00:00:00') : null, batas = new Date(); batas.setFullYear(batas.getFullYear() - 5);
      if (!tl || isNaN(tl) || tl > batas || tl < new Date('1920-01-01T00:00:00')) salah.tanggal_lahir = 'Tanggal lahir tidak valid.';
      if (!(Number.isInteger(data.juz_hafal) && data.juz_hafal >= 0 && data.juz_hafal <= 30)) salah.juz_hafal = 'Isi 0–30.';
      if (data.domisili.length < 3) salah.domisili = 'Minimal 3 huruf.';
      if (!/^62[0-9]{8,13}$/.test(data.no_wa)) salah.no_wa = 'Contoh: 0812xxxxxxx atau 62812xxxxxxx.';
      if (data.riwayat_bacaan.length < 3) salah.riwayat_bacaan = 'Minimal 3 huruf.';
      if (data.motivasi.length < 10) salah.motivasi = 'Minimal 10 huruf.';
      const kunci = Object.keys(salah);
      if (kunci.length) {
        kunci.forEach((k) => { const el = f.elements[k]; el.classList.add('hf-salah-isi'); el.insertAdjacentHTML('afterend', `<div class="hf-salah-ket">${esc(salah[k])}</div>`); });
        f.elements[kunci[0]].focus(); return;
      }
      const tb = d.kaki.querySelector('[data-x="simpan"]'); tb.disabled = true; tb.textContent = 'Menyimpan…';
      try {
        await q(sb().from('hafalan_biodata').update(data).eq('user_id', b.user_id));
        const p = H.petaPeserta[b.user_id];
        if (p && (p.nama !== data.nama_lengkap || p.gender !== data.jenis_kelamin)) await q(sb().from('hafalan_peserta').update({ nama: data.nama_lengkap, gender: data.jenis_kelamin }).eq('user_id', b.user_id));
        d.paksaTutup(); toast('Data diri disimpan'); gambarBiodata();
      } catch (er) { tb.disabled = false; tb.innerHTML = ik('centang') + 'Simpan'; peringatan('Gagal menyimpan', pesanGalat(er), 'error'); }
    }
  }
  async function hapusBio(ids) {
    ids = ids.filter((id) => H.petaBio[id]); if (!ids.length) return;
    const nama = ids.length === 1 ? H.petaBio[ids[0]].nama_lengkap : `${ids.length} pendaftar`;
    const adaProgram = ids.some((id) => H.petaPeserta[id]);
    let mode = 'biodata';
    const janji = konfirmasi({ bahaya: true, judul: `Hapus data ${nama}?`, ya: 'Hapus', ikonYa: 'sampah',
      rinci: `<div class="hf-opsi-hapus"><label><input type="radio" name="hf-mode-hapus" value="biodata" checked><span><b>Hapus data diri saja</b><small>Riwayat setoran tetap ada. Peserta diminta mengisi formulir lagi saat menyetor berikutnya.</small></span></label>
        ${adaProgram ? `<label><input type="radio" name="hf-mode-hapus" value="semua"><span><b>Hapus data diri + keluarkan dari program</b><small>Ikut terhapus permanen: status peserta, semua setoran dan rekaman, uzur, serta catatan utang murajaah.</small></span></label>` : ''}</div>` });
    const kotak = [...document.querySelectorAll('.hf-konf')].pop();
    if (kotak) kotak.addEventListener('change', (e) => { if (e.target.name === 'hf-mode-hapus') mode = e.target.value; });
    if (!(await janji)) return;
    try {
      if (mode === 'semua') {
        const ps = ids.filter((id) => H.petaPeserta[id]);
        if (ps.length) {
          const st = await q(sb().from('hafalan_setoran').select('audio_path').in('user_id', ps).not('audio_path', 'is', null));
          const paths = (st || []).map((x) => x.audio_path).filter(Boolean);
          for (let i = 0; i < paths.length; i += 100) { try { await sb().storage.from(BUCKET).remove(paths.slice(i, i + 100)); } catch (x) { /* berkas tertinggal dihapus otomatis */ } }
          await q(sb().from('hafalan_peserta').delete().in('user_id', ps));
        }
      }
      await q(sb().from('hafalan_biodata').delete().in('user_id', ids));
      ids.forEach((id) => H.pilihBio.delete(id));
      toast(mode === 'semua' ? `${nama} dihapus dari program` : `Data diri ${nama} dihapus`);
      gambarBiodata();
    } catch (er) { peringatan('Gagal menghapus', pesanGalat(er), 'error'); gambarBiodata(); }
  }
  function eksporBio() {
    const sumber = H.pilihBio.size ? H.biodata.filter((b) => H.pilihBio.has(b.user_id)) : saringBio();
    if (!sumber.length) return;
    const kol = [['Nama lengkap', 'nama_lengkap'], ['Email', 'email'], ['Jenis kelamin', 'jenis_kelamin'], ['Tempat lahir', 'tempat_lahir'], ['Tanggal lahir', 'tanggal_lahir'], ['Domisili', 'domisili'], ['WhatsApp', 'no_wa'], ['Juz hafal', 'juz_hafal'], ['Riwayat bacaan', 'riwayat_bacaan'], ['Motivasi', 'motivasi']];
    const sel = (x) => { const t = String(x == null ? '' : x); return /[",\n;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const baris = [kol.map((k) => k[0]).concat(['Status', 'Terdaftar']).join(',')].concat(sumber.map((b) => {
      const p = H.petaPeserta[b.user_id];
      return kol.map((k) => sel(k[1] === 'no_wa' ? "'" + b.no_wa : b[k[1]])).concat([p ? (p.aktif ? 'Aktif' : 'Berhenti') : 'Belum ikut', String(b.dibuat).slice(0, 10)]).join(',');
    }));
    const url = URL.createObjectURL(new Blob(['﻿' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `data-diri-peserta-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* =====================================================================
   * ADMIN: PENGATURAN
   * ===================================================================== */
  function gambarAtur() {
    const isi = isiEl(); const c = H.cfg;
    isi.innerHTML = `<div class="hf-kartu"><h3>${ik('gerigi')}Aturan setoran</h3>
        <div class="hf-grid">
          <div><label class="hf-label" for="hf-a-jam">Batas setor (WIB)</label><input id="hf-a-jam" type="time" class="hf-input" value="${esc(String(c.batas_jam || '20:00').slice(0, 5))}"></div>
          <div><label class="hf-label" for="hf-a-rek">Simpan rekaman (hari)</label><input id="hf-a-rek" type="number" min="1" max="60" class="hf-input" value="${c.simpan_rekaman_hari || 7}"></div>
          ${'kuota_menunggu' in c ? `<div><label class="hf-label" for="hf-a-kuota">Kuota setoran menunggu</label><input id="hf-a-kuota" type="number" min="1" max="1000" class="hf-input" value="${c.kuota_menunggu || 50}"></div>` : ''}
        </div>
        ${'utang_maks' in c ? `<div class="hf-grid" style="margin-top:10px">
          <div><label class="hf-label" for="hf-a-dahulu">Utang didahulukan mulai</label><input id="hf-a-dahulu" type="number" min="1" max="60" class="hf-input" value="${c.utang_dahulu}"></div>
          <div><label class="hf-label" for="hf-a-maks">Utang paling banyak</label><input id="hf-a-maks" type="number" min="1" max="60" class="hf-input" value="${c.utang_maks}"></div>
        </div>
        <div class="hf-ket">Bolos satu hari = satu utang murajaah. Bila utang mencapai angka pertama, peserta menebus satu utang dulu setiap hari sebelum setoran baru. Bila mencapai angka kedua, utang tidak bertambah lagi.</div>` : '<div class="hf-pesan awas">' + ik('info') + '<span>Aturan utang murajaah belum aktif. Jalankan sql-hafalan-utang-murajaah.sql di Supabase.</span></div>'}
        ${'kuota_menunggu' in c ? '<div class="hf-ket">Bila setoran yang menunggu pemeriksaan mencapai kuota, peserta berikutnya mengambil nomor antrean. Peserta yang belum mendapat giliran sampai batas jam tidak mendapat utang hari itu.</div>' : ''}
        <span class="hf-label">Hari libur setoran (tanpa kewajiban & tanpa utang)</span>
        <div class="hf-libur">${HARI.map((h, i) => `<label><input type="checkbox" value="${i}"${(c.hari_libur || []).includes(i) ? ' checked' : ''}>${h}</label>`).join('')}</div>
        <div class="hf-aksi"><button class="hf-btn utama" data-hf-simpan>${ik('centang')}Simpan pengaturan</button></div>
      </div>
      <div class="hf-kartu"><h3>${ik('kirim')}Laporan Telegram</h3>
        <div class="hf-ket" style="margin:0">Setiap setoran otomatis dikirim (beserta rekamannya) ke grup Telegram sesuai program: <b>Pria</b> atau <b>Wanita</b>. ID grup diatur di Apps Script (file <code>hafalan.gs</code>, bagian <code>HAFALAN_TELEGRAM</code>).</div>
        <div class="hf-aksi"><button class="hf-btn" data-hf-uji="pria">${ik('kirim')}Uji kirim ke grup Pria</button><button class="hf-btn" data-hf-uji="wanita">${ik('kirim')}Uji kirim ke grup Wanita</button></div>
      </div>`;
    isi.onclick = async (e) => {
      if (e.target.closest('[data-hf-simpan]')) {
        const val = {
          batas_jam: isi.querySelector('#hf-a-jam').value || '20:00',
          simpan_rekaman_hari: Math.min(60, Math.max(1, +isi.querySelector('#hf-a-rek').value || 7)),
          hari_libur: [...isi.querySelectorAll('.hf-libur input:checked')].map((x) => +x.value),
          ...(isi.querySelector('#hf-a-kuota') ? { kuota_menunggu: Math.min(1000, Math.max(1, +isi.querySelector('#hf-a-kuota').value || 50)) } : {}),
          updated_at: new Date().toISOString()
        };
        if (isi.querySelector('#hf-a-maks')) {
          val.utang_maks = Math.min(60, Math.max(1, Math.round(+isi.querySelector('#hf-a-maks').value) || 7));
          val.utang_dahulu = Math.min(60, Math.max(1, Math.round(+isi.querySelector('#hf-a-dahulu').value) || 3));
          if (val.utang_dahulu > val.utang_maks) return peringatan('Periksa angka utang', 'Angka "Utang didahulukan mulai" tidak boleh lebih besar dari "Utang paling banyak".', 'warning');
        }
        try { H.cfg = await q(sb().from('hafalan_pengaturan').update(val).eq('id', 1).select().single()); toast('Pengaturan disimpan'); gambarKerangka(); } catch (er) { peringatan('Gagal', pesanGalat(er), 'error'); }
        return;
      }
      const u = e.target.closest('[data-hf-uji]');
      if (u) {
        u.disabled = true;
        const r = await kirimGas('hafalan_uji', { gender: u.dataset.hfUji });
        u.disabled = false;
        if (r && r.status === 'success') toast('Pesan uji terkirim ke grup ' + (u.dataset.hfUji === 'wanita' ? 'Wanita' : 'Pria'));
        else peringatan('Belum terkirim', (r && r.message) || 'Apps Script belum diperbarui atau ID grup Telegram belum diisi.', 'warning');
      }
    };
  }

  /* =====================================================================
   * REALTIME (admin): setoran baru langsung muncul
   * ===================================================================== */
  /* ---------- data selalu terbaru: realtime + saat tab dibuka lagi + berkala ---------- */
  const tandaData = () => (H ? (H.antre ? [H.antre.posisi, H.antre.boleh, H.antre.menunggu, H.antre.antrean].join(',') : '-') + '#' + H.setoran.map((s) => s.id + s.status + (s.diperiksa_pada || '') + (s.alasan || '')).join('|') + '#' + H.infaq.map((i) => i.id + (i.lunas ? 1 : 0)).join(',') + '#' + (H.peserta ? H.peserta.aktif + (H.peserta.posisi_akhir || '') : '') : '');
  function bolehGambarUlang() {
    if (!H || document.querySelector('.hf-tirai')) return false;
    const a = document.activeElement;
    if (a && H.el.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return false;
    if ([...H.el.querySelectorAll('audio')].some((x) => !x.paused)) return false;
    return true;
  }
  function segarkanLayar() { if (H && !mushafSaja() && (H.tab === 'hari' || H.tab === 'riwayat' || H.tab === 'capaian')) { if (bolehGambarUlang()) gambarIsi(); else H.tundaGambar = segarkanLayar; } }
  async function segarkan() {
    if (!H || !H.siap || H.segarSibuk) return;
    H.segarSibuk = true;
    try {
      const lama = tandaData();
      const statusLama = {}; H.setoran.forEach((x) => { statusLama[x.id] = x.status; });
      const antreLama = H.antre;
      await muatSaya();
      if (H) umumkanHasil(statusLama);
      if (H) cekGiliranBaru(antreLama);
      if (H && H.gambarAntre) H.gambarAntre();
      if (H && tandaData() !== lama) segarkanLayar();
      if (H && !mushafSaja() && H.el.querySelector('.hf-tab') && !H.adalahAdmin && !!H.el.querySelector('[data-hf-tab="prioritas"]') !== prioritasTampil() && bolehGambarUlang()) gambarKerangka();
      if (H && H.adalahAdmin) hitungTunggu();
    } catch (e) {} finally { if (H) H.segarSibuk = false; }
  }
  function pasangPenyegar() {
    if (H.penyegar) return;
    const terlihat = () => H && document.visibilityState === 'visible' && H.el.offsetParent !== null;
    H.saatTampak = () => { if (terlihat()) segarkan(); };
    document.addEventListener('visibilitychange', H.saatTampak);
    window.addEventListener('focus', H.saatTampak);
    window.addEventListener('online', H.saatTampak);
    H.penyegar = setInterval(() => { if (terlihat()) segarkan(); }, 45000);
    H.penyegarAntre = setInterval(() => { if (H && document.visibilityState === 'visible') cekAntreanBerkala(); }, 20000);
  }
  /** Buka tab & baris setoran yang dimaksud notifikasi, lalu sorot sebentar. */
  async function fokusSetoran(id, jenis) {
    if (!H) return;
    id = String(id || '');
    if (jenis === 'hafalan_ulasan' && H.adalahAdmin) { H.tab = 'ulasan'; H.saringUl = 'menunggu'; if (H.sr) delete H.sr.ulasan; gambarKerangka(); return; }
    const keAdmin = H.adalahAdmin && jenis === 'hafalan_setoran';
    try { await muatSaya(); } catch (e) {}
    if (!H) return;
    H.tab = keAdmin ? 'periksa' : aktif() ? 'riwayat' : 'hari';
    gambarKerangka();
    if (!id) return;
    for (let i = 0; i < 40 && H; i++) {
      const el = H.el.querySelector(`[data-kartu="${id}"]`) || H.el.querySelector(`[data-setoran="${id}"]`);
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el.classList.remove('hf-sorot'); void el.offsetWidth; el.classList.add('hf-sorot');
        setTimeout(() => el.classList.remove('hf-sorot'), 2800);
        return;
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    if (H) toast(keAdmin ? 'Setoran ini sudah tidak ada di antrean.' : 'Setoran tidak ditemukan (mungkin sudah dibatalkan).');
  }

  function pasangRealtime() {
    if (!sb().channel || H.kanal) return;
    try {
      H.kanal = sb().channel('hf-setoran-' + Math.random().toString(36).slice(2, 7))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'hafalan_setoran' }, (p) => {
          if (!H) return;
          const row = p.new && p.new.id ? p.new : p.old;
          if (H.adalahAdmin) { clearTimeout(H.tundaRt); H.tundaRt = setTimeout(() => { if (!H) return; hitungTunggu(); if (H.tab === 'periksa' && !H.el.querySelector('[data-alasan]:not([hidden])') && !H.el.querySelector('.hf-periksa audio')) { if (bolehGambarUlang()) gambarPeriksa(); else H.tundaGambar = () => { if (H && H.tab === 'periksa') gambarPeriksa(); }; } }, 600); }
          if (row && (row.user_id === O.userId || !row.user_id)) segarkan();
        })
        .subscribe();
    } catch (e) { H.kanal = null; }
    // 1.0.16: tabel lain di kanal terpisah (bila satu tabel belum masuk publikasi realtime, kanal setoran tetap jalan)
    try {
      const ch = sb().channel('hf-data-' + Math.random().toString(36).slice(2, 7));
      TABEL_RT.forEach((t) => ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => {
        if (!H) return;
        if (t === 'hafalan_tebusan' && H.adalahAdmin) { clearTimeout(H.tundaTb); H.tundaTb = setTimeout(() => hitungTebusTunggu(true), 500); }
        (H.rtAntre = H.rtAntre || new Set()).add(t);
        clearTimeout(H.tundaRt2); H.tundaRt2 = setTimeout(segarRealtime, 700);
      }));
      H.kanal2 = ch.subscribe();
    } catch (e) { H.kanal2 = null; }
    // 1.0.17: undangan, biodata pemeriksa & pengaturan (kanal sendiri: aman bila SQL admin utama belum dijalankan)
    try {
      const ch3 = sb().channel('hf-admin-' + Math.random().toString(36).slice(2, 7));
      ['hafalan_admin_undangan', 'hafalan_admin_profil', 'hafalan_pengaturan'].forEach((t) => ch3.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => {
        if (!H) return;
        if (t === 'hafalan_pengaturan') { clearTimeout(H.tundaCfg); H.tundaCfg = setTimeout(segarkan, 600); return; }
        if (!H.adalahAdmin) { clearTimeout(H.tundaUnd); H.tundaUnd = setTimeout(cekUndangan, 400); return; }
        (H.rtAntre = H.rtAntre || new Set()).add('hafalan_admin');
        clearTimeout(H.tundaRt2); H.tundaRt2 = setTimeout(segarRealtime, 700);
      }));
      H.kanal3 = ch3.subscribe();
    } catch (e) { H.kanal3 = null; }
    // 1.0.20: status online/offline peserta (Realtime Presence, tanpa tabel & tanpa simpan data)
    try {
      const kh = sb().channel('hf-hadir', { config: { presence: { key: String(O.userId) } } });
      const lacak = () => { try { kh.track({ s: document.visibilityState === 'visible' ? 'aktif' : 'latar' }); } catch (e) {} };
      kh.on('presence', { event: 'sync' }, () => {
        if (!H || !H.adalahAdmin) return;
        const st = kh.presenceState(), baru = new Map();
        Object.keys(st).forEach((uid) => baru.set(uid, (st[uid] || []).some((x) => x.s === 'aktif') ? 'aktif' : 'latar'));
        (H.hadir || new Map()).forEach((_, uid) => { if (!baru.has(uid)) (H.pernah = H.pernah || new Map()).set(uid, Date.now()); });
        H.hadir = baru; segarHadir();
      });
      kh.subscribe((st) => { if (st === 'SUBSCRIBED') lacak(); });
      H.lacakHadir = lacak; document.addEventListener('visibilitychange', lacak);
      H.kanal4 = kh;
      clearInterval(H.detakHadir); H.detakHadir = setInterval(() => { if (H && H.adalahAdmin) segarHadir(); }, 60000);
    } catch (e) { H.kanal4 = null; }
  }
  /** status hadir peserta: aktif (sedang membuka web) · latar (web terbuka di tab lain) · offline */
  const hadirStatus = (uid) => (H && H.hadir && H.hadir.get(String(uid))) || '';
  const hadirKelas = (uid) => hadirStatus(uid) || 'mati';
  function hadirTeks(uid) {
    const st = hadirStatus(uid);
    if (st === 'aktif') return 'Online';
    if (st === 'latar') return 'Online · tab lain';
    const t = H && H.pernah && H.pernah.get(String(uid));
    if (!t) return 'Offline';
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    return `Offline · ${m < 60 ? m + ' mnt' : Math.floor(m / 60) + ' jam'} lalu`;
  }
  const hadirHtml = (uid) => (H && H.adalahAdmin ? `<span class="hf-hadir ${hadirKelas(uid)}" data-hadir-l="${esc(String(uid))}"><i></i><span>${hadirTeks(uid)}</span></span>` : '');
  function segarHadir() {
    if (!H || !H.el) return;
    H.el.querySelectorAll('[data-hadir-l]').forEach((el) => { const u = el.dataset.hadirL, k = hadirKelas(u); el.className = 'hf-hadir ' + k; const t = el.querySelector('span'), x = hadirTeks(u); if (t.textContent !== x) t.textContent = x; });
    H.el.querySelectorAll('[data-hadir-t]').forEach((el) => { el.className = 'hf-titik ' + hadirKelas(el.dataset.hadirT); });
  }
  const TABEL_RT = ['hafalan_peserta', 'hafalan_infaq', 'hafalan_tebusan', 'hafalan_ulasan', 'hafalan_biodata', 'hafalan_admin', 'hafalan_antrean'];
  const TAB_RT = { periksa: ['hafalan_peserta', 'hafalan_antrean'], rekap: ['hafalan_peserta', 'hafalan_infaq', 'hafalan_tebusan'], peserta: ['hafalan_peserta', 'hafalan_biodata'], ulasan: ['hafalan_ulasan'], admin: ['hafalan_admin'] };
  function segarRealtime() {
    if (!H) return;
    const ubah = H.rtAntre || new Set(); H.rtAntre = new Set();
    if (H.adalahAdmin && ubah.has('hafalan_admin') && H.peran && !H.peran.lama) {
      // izin akun ini bisa berubah / dicabut admin utama → susun ulang tab
      const sebelum = JSON.stringify(daftarTab());
      muatPeran().then(() => {
        if (!H) return;
        if (H.peran && H.peran.admin === false) { toast('Akses admin Anda telah dicabut.'); setTimeout(() => location.reload(), 1500); return; }
        if (JSON.stringify(daftarTab()) !== sebelum && bolehGambarUlang()) gambarKerangka();
      });
    }
    if (H.adalahAdmin) {
      if (ubah.has('hafalan_ulasan')) hitungUlasan();
      const t = H.tab;
      if ((TAB_RT[t] || []).some((x) => ubah.has(x))) {
        const f = () => {
          if (!H || H.tab !== t) return;
          if (t === 'periksa') return gambarPeriksa();
          if (t === 'rekap') return gambarRekap(true);
          if (t === 'peserta') return H.modeP === 'biodata' ? muatBiodata().then(() => { if (H && H.tab === 'peserta' && H.modeP === 'biodata') gambarBiodata(true); }).catch(() => {}) : gambarPeserta();
          if (t === 'ulasan') { const b = H.el.querySelector('[data-moderasi]'); return b ? gambarModerasi(b) : null; }
          if (t === 'admin') return gambarAdmin();
        };
        if (bolehGambarUlang()) f(); else H.tundaGambar = f;
      }
    }
    if (['hafalan_infaq', 'hafalan_tebusan', 'hafalan_peserta', 'hafalan_ulasan'].some((x) => ubah.has(x))) segarkan();
  }

  /* =====================================================================
   * API
   * ===================================================================== */
  window.KekalHafalan = {
    versi: VERSI,
    async buka(wadah, opsi) {
      pasangGaya(); pasangSr();
      O = Object.assign({}, opsi || {});
      if (H && H.el === wadah && H.siap) {
        if (O.keMushaf && aktif() && H.tab !== 'mushaf') { H.tab = 'mushaf'; H.el.querySelectorAll('[data-hf-tab]').forEach((x) => x.classList.toggle('on', x.dataset.hfTab === 'mushaf')); }
        if (!H.el.querySelector('.hf')) gambarKerangka(); else gambarIsi(); hitungTunggu(); segarkan(); return;
      }
      if (H) this.tutup();
      H = { el: wadah, tab: 'hari', modus: 'mushaf', adalahAdmin: !!O.isAdmin, setoran: [], uzur: [], infaq: [], semuaPeserta: [], petaPeserta: {}, jmlTunggu: 0 };
      wadah.innerHTML = '<div class="hf"><div class="hf-muat"><i></i> Memuat program hafalan…</div></div>';
      try {
        await Promise.all([muatSurah(), muatSaya()]);
      } catch (e) {
        wadah.innerHTML = `<div class="hf"><div class="hf-pesan salah">${ik('awas')}<span>${esc(pesanGalat(e))}</span></div></div>`;
        H = null; return;
      }
      if (H.adalahAdmin) { await muatPeran(); try { await muatAdminDasar(); } catch (e) {} if (!aktif()) H.tab = 'periksa'; }
      if (O.keMushaf && aktif()) H.tab = 'mushaf';
      H.siap = true;
      cekUndangan();
      gambarKerangka();
      perbaruiAngkaTab();
      bukaKunciSuara();
      if (H.adalahAdmin) hitungTunggu();
      if (O.userId) { bersihkanRekaman(); pasangRealtime(); }
      pasangPenyegar();
    },
    /** blog mushaf: pengguna baru masuk / data diri baru disimpan → muat datanya */
    async masuk(o) {
      if (!H) return;
      Object.assign(O, o || {});
      H.adalahAdmin = !!O.isAdmin;
      await muatSaya();
      if (!H) return;
      await muatPeran();
      if (H.adalahAdmin) { try { await muatAdminDasar(); } catch (e) {} hitungTunggu(); if (adminMurni()) H.tab = 'periksa'; }
      cekUndangan();
      H.rekaman = null; H.batasDiingatkan = false; H.jmlBaruLama = undefined;
      if (O.userId) { bersihkanRekaman(); pasangRealtime(); muatPenanda(); }
      if (!mushafSaja()) gambarKerangka();
      perbaruiAngkaTab();
    },
    async keluar() {
      if (!H) return;
      O.userId = null; O.namaSaya = ''; O.isAdmin = false; H.adalahAdmin = false; H.jmlTunggu = 0;
      try { if (H.kanal && sb().removeChannel) sb().removeChannel(H.kanal); } catch (e) {} try { if (H.kanal2 && sb().removeChannel) sb().removeChannel(H.kanal2); } catch (e) {} try { if (H.kanal3 && sb().removeChannel) sb().removeChannel(H.kanal3); } catch (e) {} try { if (H.kanal4 && sb().removeChannel) sb().removeChannel(H.kanal4); } catch (e) {} try { if (H.lacakHadir) document.removeEventListener('visibilitychange', H.lacakHadir); clearInterval(H.detakHadir); } catch (e) {} H.kanal4 = null;
      H.kanal = null; H.modus = 'mushaf'; H.rekaman = null; H.batasDiingatkan = false;
      await muatSaya(); gambarKerangka();
      H.jmlBaruLama = undefined; perbaruiAngkaTab();
    },
    /** 'mushaf' = hanya mushaf; 'program' = tampilan program (hari ini, riwayat & utang) */
    modus(m) {
      if (!H) return; H.modus = m === 'program' ? 'program' : 'mushaf';
      if (H.modus === 'program') H.tab = adminMurni() ? (TAB_ADMIN.some((x) => x[0] === H.tab) ? H.tab : 'periksa') : aktif() && setoranBaru().length ? 'riwayat' : 'hari';
      gambarKerangka();
    },
    setor: (rentang, langkah) => { if (H) bukaSetor(rentang, false, langkah); },
    peserta: () => (H ? H.peserta : null),
    fokus: (id, jenis) => fokusSetoran(id, jenis),
    segarkan: () => segarkan(),
    jumlahMenunggu: () => (H ? H.jmlTunggu : 0),
    jumlahBaru: () => (H ? (adminMurni() ? H.jmlTunggu || 0 : setoranBaru().length) : 0),
    tutup() {
      if (!H) return;
      clearInterval(H.detak);
      clearInterval(H.penyegar); clearInterval(H.penyegarAntre);
      if (H.saatTampak) { document.removeEventListener('visibilitychange', H.saatTampak); window.removeEventListener('focus', H.saatTampak); window.removeEventListener('online', H.saatTampak); }
      try { if (H.kanal && sb().removeChannel) sb().removeChannel(H.kanal); } catch (e) {} try { if (H.kanal2 && sb().removeChannel) sb().removeChannel(H.kanal2); } catch (e) {} try { if (H.kanal3 && sb().removeChannel) sb().removeChannel(H.kanal3); } catch (e) {} try { if (H.kanal4 && sb().removeChannel) sb().removeChannel(H.kanal4); } catch (e) {} try { if (H.lacakHadir) document.removeEventListener('visibilitychange', H.lacakHadir); clearInterval(H.detakHadir); } catch (e) {} H.kanal4 = null;
      try { if (window.KekalQuran && H.el.querySelector('.hf-mushaf-tetap')) window.KekalQuran.tutup(); } catch (e) {}
      H = null;
    }
  };
})();
