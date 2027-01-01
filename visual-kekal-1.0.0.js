/*! KEKAL Visual v1.0.0 | Penjelasan visual untuk mushaf: pop-up, daftar visual, dan catatan sudah ditonton.
 *  Daftar dibaca dari postingan blog (judul, label = kategori, baris "Nomor / Penulis / Berkas / Durasi / Ayat").
 *  Animasi = berkas visual-<nama>-<versi>.html di kekal-assets, dimuat hanya saat dibuka. */
(function () {
  'use strict';
  if (window.KekalVisual) return;
  const VERSI = '1.0.0';
  const C = Object.assign({ umpan: '/feeds/posts/default?alt=json&max-results=150', aset: 'https://kekaldesainer.github.io/kekal-assets/' }, window.KEKAL_VISUAL || {});
  const SIMPAN = 'kv_daftar_v1', TUNDA = 'kv_tunda', SEGAR = 10 * 60 * 1000;
  let O = {}, daftar = [], dimuat = 0, memuat = null, galat = null, tonton = new Set(), tontonUntuk = null, pop = null, jendela = null;

  /* ---------- util ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IKON = {
    cari: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    penuh: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    kecil: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    centang: '<path d="M20 6 9 17l-5-5"/>',
    putar: '<path d="M8 5.5v13l10.5-6.5z"/>',
    kubus: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    awas: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'
  };
  const ik = (n) => `<svg class="kv-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n]}</svg>`;
  const lapisan = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
  const pengguna = () => (O.pengguna && O.pengguna()) || null;
  const baca = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const polos = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019'`\u02bf\u02be]/g, '');

  /* ---------- daftar dari postingan ---------- */
  /** "2:158=7, 2:196-197=1" → [[surah, awal, akhir, bagian]] */
  function uraiAyat(t) {
    const h = []; String(t || '').replace(/(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-\u2013]\s*(\d{1,3}))?(?:\s*=\s*(\d{1,2}))?/g, (_, s, a, z, b) => {
      s = +s; a = +a; z = z ? +z : a; if (s >= 1 && s <= 114 && a >= 1 && z >= a && z <= 286) h.push([s, a, z, b ? +b : 0]); return '';
    }); return h;
  }
  function uraiPos(e) {
    const html = (e.content && e.content.$t) || (e.summary && e.summary.$t) || '';
    const d = new DOMParser().parseFromString(html.replace(/<(br|\/p|\/li|\/div|\/h\d|\/tr)\b[^>]*>/gi, '\n$&'), 'text/html');
    const data = {}, sisa = [];
    (d.body.textContent || '').split('\n').forEach((b) => {
      b = b.replace(/\u00a0/g, ' ').trim(); if (!b) return;
      const m = /^(nomor|penulis|berkas|durasi|ayat)\s*:\s*(.+)$/i.exec(b);
      if (m) { const k = m[1].toLowerCase(); data[k] = data[k] ? data[k] + ', ' + m[2].trim() : m[2].trim(); } else sisa.push(b);
    });
    const nomor = parseInt(data.nomor, 10);
    if (!(nomor >= 1 && nomor <= 2000) || !/^visual-[a-z0-9-]+-\d+\.\d+\.\d+\.html$/.test(data.berkas || '')) return null;
    const img = d.querySelector('img'), src = img && img.getAttribute('src'), tautan = (e.link || []).find((l) => l.rel === 'alternate');
    let jalur = ''; try { jalur = new URL(tautan.href).pathname; } catch (er) {}
    return { n: nomor, judul: (e.title && e.title.$t) || 'Visual ' + nomor, penulis: data.penulis || '', berkas: data.berkas, durasi: data.durasi || '', ayat: uraiAyat(data.ayat), label: (e.category || []).map((c) => c.term).filter(Boolean), ket: sisa.join(' ').slice(0, 220), sampul: /^https:\/\//.test(src || '') ? src : '', jalur };
  }
  async function ambil() {
    const semua = []; let mulai = 1;
    for (let i = 0; i < 8; i++) {
      const r = await fetch(C.umpan + (mulai > 1 ? '&start-index=' + mulai : '')); if (!r.ok) throw new Error('HTTP ' + r.status);
      const f = (await r.json()).feed || {}, e = f.entry || []; semua.push(...e); mulai += e.length;
      if (!e.length || mulai > +((f.openSearch$totalResults || {}).$t || 0)) break;
    }
    const ada = new Set();
    return semua.map(uraiPos).filter((v) => v && !ada.has(v.n) && ada.add(v.n)).sort((a, b) => a.n - b.n);
  }
  function muat(paksa) {
    if (memuat) return memuat;
    if (!paksa && dimuat && Date.now() - dimuat < SEGAR) return Promise.resolve(daftar);
    memuat = ambil().then((d) => { daftar = d; dimuat = Date.now(); galat = null; tulis(SIMPAN, { t: dimuat, d }); return d; }, (e) => { galat = e; return daftar; }).finally(() => { memuat = null; });
    return memuat;
  }
  const cocok = (v, k) => { const [s, a] = String(k).split(':').map(Number); return v.ayat.find((x) => x[0] === s && a >= x[1] && a <= x[2]) || null; };
  const untuk = (k) => daftar.filter((v) => cocok(v, k));

  /* ---------- catatan sudah ditonton: satu baris per pengguna ---------- */
  const kunciAntre = (u) => 'kv_antre_' + u.id;
  async function muatTonton() {
    const u = pengguna(); if (!u || !O.sb) { tonton = new Set(); tontonUntuk = null; return; }
    if (tontonUntuk === u.id) return;
    const { data, error } = await O.sb.from('visual_tontonan').select('nomor').maybeSingle(); if (error) throw error;
    tonton = new Set((data && data.nomor) || []); tontonUntuk = u.id;
    for (const n of baca(kunciAntre(u), [])) { if (tonton.has(n)) lepasAntre(u, n); else { tonton.add(n); kirimTanda(u, n); } }
  }
  const lepasAntre = (u, n) => tulis(kunciAntre(u), baca(kunciAntre(u), []).filter((x) => x !== n));
  async function kirimTanda(u, n) { try { const { error } = await O.sb.rpc('visual_tandai', { p_nomor: n }); if (!error) lepasAntre(u, n); } catch (e) { /* dicoba lagi pada kunjungan berikutnya */ } }
  function tandai(n) {
    const u = pengguna(); if (!u || tonton.has(n)) return;
    tonton.add(n); tulis(kunciAntre(u), [...new Set([...baca(kunciAntre(u), []), n])]); kirimTanda(u, n);
    if (jendela) jendela.gambar(); if (O.toast) O.toast('Visual ditandai sudah ditonton.');
  }

  /* ---------- gaya ---------- */
  const WARNA = [['#4a2468', '#241033'], ['#254a86', '#101f45'], ['#454b55', '#1b1e24'], ['#2c6b3d', '#0f2f19'], ['#6b4423', '#2f1b0b'], ['#7a2f3b', '#35111a'], ['#1f6267', '#0b2c30']];
  function pasangGaya() {
    if (document.getElementById('kv-css')) return;
    const st = document.createElement('style'); st.id = 'kv-css'; st.textContent = `
  .kv,.kv-pop{position:fixed;inset:0;z-index:2147483000;display:flex;justify-content:center;background:rgba(24,17,8,.46);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;color:#2b2118;animation:kv-latar .22s ease both}
  .kv{align-items:flex-start;padding:4vh 14px 14px}.kv-pop{align-items:center;padding:14px;background:rgba(15,10,4,.66)}
  .kv *,.kv-pop *{box-sizing:border-box}.kv.keluar,.kv-pop.keluar{opacity:0;transition:opacity .18s ease;pointer-events:none}
  .kv-ik{width:20px;height:20px;flex:none}
  .kv button,.kv-pop button{font:inherit;cursor:pointer;min-height:0}
  .kv button:focus-visible,.kv-pop button:focus-visible{outline:2px solid #c8a06a;outline-offset:2px}
  .kv .panel{width:min(1000px,100%);height:min(780px,92vh);background:#fffdf8;border-radius:24px;box-shadow:0 40px 90px -30px rgba(30,18,4,.6),0 0 0 1px rgba(90,59,28,.08);display:flex;flex-direction:column;overflow:hidden;animation:kv-masuk .32s cubic-bezier(.2,.9,.25,1.08) both}
  .kv .kepala{display:flex;align-items:center;gap:10px;padding:16px 16px 12px}
  .kv .kotak{flex:1;min-width:0;display:flex;align-items:center;gap:10px;height:54px;padding:0 10px 0 16px;border-radius:16px;background:#fff;border:2px solid #e9dcc3;box-shadow:0 0 0 4px rgba(200,160,106,.12)}
  .kv .kotak:focus-within{border-color:#b78a4e;box-shadow:0 0 0 5px rgba(200,160,106,.22)}.kv .kotak>.kv-ik{width:22px;height:22px;color:#8a6a3c}
  .kv input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:17px;color:#2b2118;-webkit-appearance:none;appearance:none}.kv input::-webkit-search-cancel-button{display:none}.kv input::placeholder{color:#8f7d61}
  .kv .hapus{width:30px;height:30px;border:0;border-radius:50%;background:#3b2a17;color:#fff;display:flex;align-items:center;justify-content:center}.kv .hapus[hidden]{display:none}.kv .hapus .kv-ik{width:15px;height:15px}
  .kv .tutup{height:40px;padding:0 14px;border:0;border-radius:12px;background:#f3ebdb;color:#5a3b1c;font-size:13px;font-weight:800}.kv .tutup:hover{background:#eadfc8}.kv .tutup kbd{font:inherit;font-size:11px;opacity:.7;margin-left:6px}
  .kv .mode{display:flex;gap:6px;padding:0 16px 10px;overflow-x:auto;scrollbar-width:none}.kv .mode::-webkit-scrollbar{display:none}
  .kv .mode button{flex:none;height:30px;padding:0 12px;border-radius:999px;border:1px solid #e9dcc3;background:#fff;color:#6a5236;font-size:12.5px;font-weight:700}.kv .mode button.on{background:#5a3b1c;border-color:#5a3b1c;color:#fff}
  .kv .mode.label{display:none}
  .kv .badan{flex:1;min-height:0;display:grid;grid-template-columns:230px 1fr;border-top:1px solid #efe5cf}
  .kv .sisi{overflow:auto;padding:16px 12px 20px;border-right:1px solid #efe5cf;background:#fbf7ee}.kv .sisi h5{margin:0 8px 8px;font-size:12px;font-weight:800;color:#7d684b}
  .kv .sisi button{display:flex;align-items:center;gap:9px;width:100%;padding:8px;border:0;border-radius:9px;background:none;font-size:13.5px;font-weight:600;color:#3b2a17;text-align:left}.kv .sisi button:hover{background:#f3ebdb}.kv .sisi button.on{background:#eadfc8;font-weight:800}
  .kv .sisi span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kv .sisi em{font-style:normal;font-size:12px;color:#7d684b;font-variant-numeric:tabular-nums}
  .kv .hasil{overflow:auto;padding:18px 20px 28px}
  .kv .rak{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 18px;align-items:start}
  .kv .kartu{display:block;width:100%;padding:0;border:0;background:none;text-align:left;color:inherit}
  .kv .sampul{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;aspect-ratio:3/4;padding:20px 14px;border-radius:10px;overflow:hidden;color:#f6e7c8;text-align:center;box-shadow:0 10px 22px -12px rgba(30,18,4,.6);transition:transform .18s ease,box-shadow .18s ease}
  .kv .sampul::before{content:'';position:absolute;inset:8px;border:1px solid rgba(246,231,200,.42);border-radius:5px}.kv .sampul.foto::before{display:none}
  .kv .sampul img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .kv .kartu:hover .sampul{transform:translateY(-3px);box-shadow:0 18px 28px -14px rgba(30,18,4,.65)}
  .kv .sampul small{font-size:11px;font-weight:600;opacity:.88}.kv .sampul b{font-size:16px;font-weight:800;line-height:1.25;text-wrap:balance}.kv .sampul i{width:26px;height:1px;background:currentColor;opacity:.5}
  .kv .sampul .cek{position:absolute;top:14px;right:14px;width:26px;height:26px;border-radius:50%;background:#16803c;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.85)}.kv .sampul .cek .kv-ik{width:14px;height:14px;stroke-width:3}
  .kv .kartu .jdl{display:block;margin-top:10px;font-size:14px;font-weight:800;line-height:1.35;color:#2b1d0e}.kv .kartu .pen{display:block;margin-top:3px;font-size:12.5px;line-height:1.4;color:#6f5b40}
  .kv .kartu .st{display:flex;align-items:center;gap:6px;margin-top:7px;font-size:12px;font-weight:700;color:#7d684b}.kv .kartu .st::before{content:'';width:7px;height:7px;border-radius:50%;background:#d8c7a6}.kv .kartu .st.sudah{color:#14662f}.kv .kartu .st.sudah::before{background:#16803c}
  .kv .kosong{padding:56px 16px;text-align:center;color:#6f5b40;font-size:14.5px;line-height:1.6}.kv .kosong .kv-ik{width:34px;height:34px;color:#c8a06a;display:block;margin:0 auto 12px}.kv .kosong button{margin-top:14px;height:38px;padding:0 16px;border:0;border-radius:11px;background:#5a3b1c;color:#fff;font-weight:800;font-size:13.5px}
  .kv-putar{display:block;width:34px;height:34px;margin:0 auto 14px;border-radius:50%;border:3px solid rgba(200,160,106,.3);border-top-color:#c8a06a;animation:kv-putar .8s linear infinite}
  .kv .kaki{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;border-top:1px solid #efe5cf;font-size:12px;color:#7d684b;background:#fbf7ee}
  .kv-pop .panel{position:relative;width:min(1280px,100%);height:min(820px,94vh);border-radius:20px;overflow:hidden;background:#17120c;color:#f3e6cc;display:flex;flex-direction:column;box-shadow:0 40px 100px -30px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.08);animation:kv-masuk .32s cubic-bezier(.2,.9,.25,1.08) both}
  .kv-pop header{display:flex;align-items:center;gap:6px;height:52px;flex:none;padding:0 8px 0 16px}.kv-pop header div{flex:1;min-width:0}.kv-pop header b,.kv-pop header small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kv-pop header b{font-size:14.5px;font-weight:800}.kv-pop header small{font-size:12px;color:#c9b894}
  .kv-pop header button{width:40px;height:40px;border:0;border-radius:11px;background:transparent;color:#f3e6cc;display:flex;align-items:center;justify-content:center;flex:none}.kv-pop header button:hover{background:rgba(255,255,255,.12)}
  .kv-pop .bingkai{position:relative;flex:1;min-height:0;background:#17120c}.kv-pop iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
  .kv-pop .tunggu{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;background:#17120c;font-size:14.5px;line-height:1.6;transition:opacity .25s ease}.kv-pop .tunggu.siap{opacity:0;pointer-events:none}.kv-pop .tunggu .kv-ik{width:32px;height:32px;color:#c8a06a;margin-bottom:10px}
  .kv-pop .tunggu button{margin-top:14px;height:40px;padding:0 18px;border:0;border-radius:11px;background:#c8a06a;color:#22160a;font-weight:800}
  .kv-pop.penuh{padding:0}.kv-pop.penuh .panel{width:100%;height:100%;border-radius:0}
  @media (max-width:720px),(max-height:520px){
    .kv{padding:0}.kv .panel{height:100%;border-radius:0;padding-top:env(safe-area-inset-top)}.kv .badan{grid-template-columns:1fr}.kv .sisi{display:none}.kv .mode.label{display:flex}.kv .kepala{padding:12px 12px 10px}.kv .mode{padding:0 12px 10px}.kv .kotak{height:48px}.kv input{font-size:16px}.kv .tutup kbd{display:none}.kv .hasil{padding:14px 14px 28px}.kv .rak{grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:18px 14px}
    .kv-pop{padding:0}.kv-pop .panel{width:100%;height:100%;border-radius:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}.kv-pop header{height:46px}.kv-pop.tanpa-penuh [data-p=penuh]{display:none}
  }
  @media (max-height:520px){.kv-pop header{height:40px}.kv-pop header small{display:none}.kv-pop header button{height:36px}}
  @keyframes kv-latar{from{opacity:0}}@keyframes kv-masuk{from{opacity:0;transform:translateY(16px) scale(.97)}}@keyframes kv-putar{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion:reduce){.kv,.kv .panel,.kv-pop,.kv-pop .panel{animation:none}.kv .sampul{transition:none}}`;
    document.head.appendChild(st);
  }
  /** Tab tetap berputar di dalam jendela. */
  function jagaTab(e, el) {
    const f = [...el.querySelectorAll('button:not([hidden]),input,iframe')].filter((x) => x.offsetParent !== null); if (!f.length) return;
    const a = document.activeElement, awal = f[0], akhir = f[f.length - 1];
    if (e.shiftKey && (a === awal || !el.contains(a))) { e.preventDefault(); akhir.focus(); } else if (!e.shiftKey && (a === akhir || !el.contains(a))) { e.preventDefault(); awal.focus(); }
  }

  /* ---------- pop-up visual ---------- */
  async function buka(v, bagian) {
    if (!v || pop) return;
    if (!pengguna()) {
      try { sessionStorage.setItem(TUNDA, JSON.stringify({ n: v.n, b: bagian || 0, t: Date.now() })); } catch (e) {}
      const jadi = O.masuk ? await O.masuk(v) : false;
      if (!jadi) { try { sessionStorage.removeItem(TUNDA); } catch (e) {} }
      return;
    }
    pasangGaya(); muatTonton().catch(() => {});
    if (O.hentikanSuara) O.hentikanSuara();
    const fokusLama = document.activeElement, el = document.createElement('div'); el.className = 'kv-pop';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', v.judul);
    el.innerHTML = `<div class="panel"><header><div><b>${esc(v.judul)}</b>${v.penulis ? `<small>${esc(v.penulis)}</small>` : ''}</div><button type="button" data-p="penuh" aria-label="Layar penuh" title="Layar penuh">${ik('penuh')}</button><button type="button" data-p="tutup" aria-label="Tutup" title="Tutup">${ik('tutup')}</button></header><div class="bingkai"><div class="tunggu" role="status"></div></div></div>`;
    lapisan().appendChild(el);
    if (!el.requestFullscreen && !el.webkitRequestFullscreen) el.classList.add('tanpa-penuh');
    const gulir = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const panel = el.querySelector('.panel'), bingkai = el.querySelector('.bingkai'), tunggu = el.querySelector('.tunggu'), tbP = el.querySelector('[data-p=penuh]');
    const alamat = new URL(v.berkas + (bagian ? '?bagian=' + bagian : ''), new URL(C.aset, location.href));
    let bk = null, tGagal = 0;
    const pasang = () => {
      if (bk) bk.remove(); clearTimeout(tGagal);
      tunggu.className = 'tunggu'; tunggu.innerHTML = '<i class="kv-putar"></i><span>Menyiapkan visual\u2026</span>';
      bk = document.createElement('iframe'); bk.title = v.judul; bk.allow = 'autoplay; fullscreen'; bk.allowFullscreen = true; bk.src = alamat.href; bingkai.appendChild(bk);
      const gagalMuat = () => { tunggu.innerHTML = `${ik('awas')}<span>Visual belum dapat dimuat. Periksa koneksi internet Anda.</span><button type="button" data-p="ulang">Coba lagi</button>`; };
      tGagal = setTimeout(gagalMuat, 30000);
      bk.addEventListener('load', () => { if (!tunggu.classList.contains('siap')) { clearTimeout(tGagal); tGagal = setTimeout(gagalMuat, 4000); } });
    };
    const diPenuh = () => !!(document.fullscreenElement || document.webkitFullscreenElement) && panel.contains(document.fullscreenElement || document.webkitFullscreenElement);
    const segarP = () => { if (diPenuh()) el.classList.remove('penuh'); const p = diPenuh() || el.classList.contains('penuh'); tbP.innerHTML = ik(p ? 'kecil' : 'penuh'); tbP.setAttribute('aria-label', p ? 'Keluar dari layar penuh' : 'Layar penuh'); tbP.title = tbP.getAttribute('aria-label'); };
    const semu = () => { el.classList.toggle('penuh'); segarP(); };
    const penuh = () => {
      if (diPenuh()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      const f = panel.requestFullscreen || panel.webkitRequestFullscreen; if (!f || el.classList.contains('penuh')) return semu();
      const j = f.call(panel); if (j && j.catch) j.catch(() => { if (!el.classList.contains('penuh')) semu(); });
      setTimeout(() => { if (pop === api && !diPenuh() && !el.classList.contains('penuh')) semu(); }, 900);   // peramban tidak menjawab
    };
    const tutup = () => {
      if (pop !== api) return; pop = null; clearTimeout(tGagal);
      if (diPenuh()) { const j = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (j && j.catch) j.catch(() => {}); }
      window.removeEventListener('message', dengar); document.removeEventListener('keydown', tombol, true); document.removeEventListener('fullscreenchange', segarP); document.removeEventListener('webkitfullscreenchange', segarP);
      bk.remove(); document.documentElement.style.overflow = gulir; el.classList.add('keluar'); setTimeout(() => el.remove(), 200);
      try { if (fokusLama && fokusLama.isConnected) fokusLama.focus({ preventScroll: true }); } catch (e) {}
    };
    const dengar = (e) => {
      if (!bk || e.source !== bk.contentWindow || e.origin !== alamat.origin || !e.data) return;
      const j = e.data.kekalVisual;
      if (j === 'siap') { clearTimeout(tGagal); tunggu.classList.add('siap'); try { bk.focus({ preventScroll: true }); } catch (er) {} }
      else if (j === 'selesai') tandai(v.n); else if (j === 'penuh') semu(); else if (j === 'tutup') tutup();
    };
    const tombol = (e) => { if (e.key === 'Escape' && !diPenuh()) { e.preventDefault(); e.stopImmediatePropagation(); if (el.classList.contains('penuh')) semu(); else tutup(); } else if (e.key === 'Tab') jagaTab(e, el); else if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); };
    const api = { tutup, el }; pop = api;
    window.addEventListener('message', dengar); document.addEventListener('keydown', tombol, true); document.addEventListener('fullscreenchange', segarP); document.addEventListener('webkitfullscreenchange', segarP);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) ({ tutup, penuh, ulang: pasang })[b.dataset.p](); else if (e.target === el) tutup(); });
    pasang(); el.querySelector('[data-p=tutup]').focus({ preventScroll: true });
  }

  /* ---------- daftar visual ---------- */
  function bukaDaftar(o) {
    if (jendela) return; o = o || {}; pasangGaya();
    const S = { q: '', label: '', status: 'semua', ayat: o.ayat || '' }, fokusLama = document.activeElement;
    const el = document.createElement('div'); el.className = 'kv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Daftar visual');
    el.innerHTML = `<div class="panel"><div class="kepala"><label class="kotak">${ik('cari')}<input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Cari judul atau penulis" aria-label="Cari visual"><button type="button" class="hapus" hidden aria-label="Hapus kata">${ik('tutup')}</button></label><button type="button" class="tutup" data-d="tutup" aria-label="Tutup daftar visual">Tutup<kbd>Esc</kbd></button></div>
      <div class="mode status"></div><div class="mode label"></div><div class="badan"><aside class="sisi"></aside><div class="hasil"></div></div><div class="kaki"><span class="jml" aria-live="polite"></span><span class="ket"></span></div></div>`;
    lapisan().appendChild(el);
    const inp = el.querySelector('input'), hasil = el.querySelector('.hasil'), hapus = el.querySelector('.hapus');
    const cariOk = (v) => { const t = polos([v.judul, v.penulis, v.ket, ...v.label].join(' ')); return polos(S.q).split(/\s+/).filter(Boolean).every((k) => t.includes(k)); };
    const statusOk = (v) => S.status === 'semua' || tonton.has(v.n) === (S.status === 'sudah');
    const gambar = () => {
      const dasar = daftar.filter((v) => cariOk(v) && statusOk(v) && (!S.ayat || cocok(v, S.ayat))), label = {};
      daftar.forEach((v) => v.label.forEach((l) => { label[l] = label[l] || 0; })); dasar.forEach((v) => v.label.forEach((l) => { label[l]++; }));
      const urut = Object.keys(label).sort((a, b) => a.localeCompare(b, 'id')), d = S.label ? dasar.filter((v) => v.label.includes(S.label)) : dasar, masuk = !!pengguna();
      const tb = (l, n, j) => `<button type="button" data-label="${esc(l)}" class="${S.label === l ? 'on' : ''}" aria-pressed="${S.label === l}"><span>${esc(n)}</span><em>${j}</em></button>`;
      el.querySelector('.sisi').innerHTML = `<h5>Kategori</h5>${tb('', 'Semua kategori', dasar.length)}${urut.map((l) => tb(l, l, label[l])).join('')}`;
      el.querySelector('.mode.label').innerHTML = urut.length ? [['', 'Semua kategori'], ...urut.map((l) => [l, l])].map(([l, n]) => `<button type="button" data-label="${esc(l)}" class="${S.label === l ? 'on' : ''}" aria-pressed="${S.label === l}">${esc(n)}</button>`).join('') : '';
      el.querySelector('.mode.status').innerHTML = (S.ayat ? `<button type="button" class="on" data-d="ayat" aria-label="Hapus saringan ayat">Ayat ${esc(S.ayat)} \u00d7</button>` : '') + [['semua', 'Semua'], ['belum', 'Belum ditonton'], ['sudah', 'Sudah ditonton']].map(([k, n]) => `<button type="button" data-status="${k}" class="${S.status === k ? 'on' : ''}" aria-pressed="${S.status === k}">${n}</button>`).join('');
      el.querySelector('.jml').textContent = d.length + ' visual'; el.querySelector('.ket').textContent = masuk ? tonton.size ? daftar.filter((v) => tonton.has(v.n)).length + ' sudah ditonton' : '' : 'Masuk untuk menonton dan mencatat';
      hapus.hidden = !S.q;
      if (!d.length) {
        hasil.innerHTML = memuat && !daftar.length ? '<div class="kosong"><i class="kv-putar"></i>Memuat daftar visual\u2026</div>'
          : galat && !daftar.length ? `<div class="kosong">${ik('awas')}Daftar visual belum dapat dimuat. Periksa koneksi internet Anda.<br><button type="button" data-d="ulang">Coba lagi</button></div>`
          : `<div class="kosong">${ik('kubus')}${daftar.length ? 'Tidak ada visual yang cocok. Ubah kata pencarian atau pilih kategori lain.' : 'Belum ada visual. Penjelasan baru akan tampil di sini.'}</div>`;
        return;
      }
      hasil.innerHTML = '<div class="rak">' + d.map((v) => { const w = WARNA[(v.n - 1) % WARNA.length], s = tonton.has(v.n); return `<button type="button" class="kartu" data-n="${v.n}"><span class="sampul${v.sampul ? ' foto' : ''}" style="background:linear-gradient(160deg,${w[0]},${w[1]})">${v.sampul ? `<img alt="" loading="lazy" src="${esc(v.sampul)}">` : `${v.label[0] ? `<small>${esc(v.label[0])}</small><i></i>` : ''}<b>${esc(v.judul)}</b>${v.durasi ? `<i></i><small>${esc(v.durasi)}</small>` : ''}`}${s ? `<span class="cek">${ik('centang')}</span>` : ''}</span><span class="jdl">${esc(v.judul)}</span>${v.penulis ? `<span class="pen">${esc(v.penulis)}</span>` : ''}<span class="st${s ? ' sudah' : ''}">${s ? 'Sudah ditonton' : 'Belum ditonton'}</span></button>`; }).join('') + '</div>';
    };
    const segar = (paksa) => { const p = Promise.all([muat(paksa), muatTonton().catch(() => {})]); gambar(); p.then(() => { if (jendela === api) gambar(); }); };
    const tutup = () => { if (jendela !== api) return; jendela = null; document.removeEventListener('keydown', tombol, true); el.classList.add('keluar'); setTimeout(() => el.remove(), 200); try { if (fokusLama && fokusLama.isConnected) fokusLama.focus({ preventScroll: true }); } catch (e) {} };
    const tombol = (e) => { if (pop || !el.isConnected || document.querySelector('.km-tirai:not(.keluar)')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tutup(); } else if (e.key === 'Tab') jagaTab(e, el); else if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); };
    const api = { gambar, tutup, el }; jendela = api; document.addEventListener('keydown', tombol, true);
    inp.addEventListener('input', () => { S.q = inp.value; gambar(); hasil.scrollTop = 0; });
    el.addEventListener('click', (e) => {
      if (e.target === el) return tutup(); const b = e.target.closest('button'); if (!b) return;
      if (b === hapus) { inp.value = S.q = ''; gambar(); inp.focus(); }
      else if (b.dataset.n) { const v = daftar.find((x) => x.n === +b.dataset.n), c = S.ayat && cocok(v, S.ayat); buka(v, c ? c[3] : 0); }
      else if (b.dataset.label != null) { S.label = b.dataset.label; gambar(); hasil.scrollTop = 0; }
      else if (b.dataset.status) { S.status = b.dataset.status; gambar(); hasil.scrollTop = 0; }
      else if (b.dataset.d === 'tutup') tutup(); else if (b.dataset.d === 'ulang') segar(true); else if (b.dataset.d === 'ayat') { S.ayat = ''; gambar(); }
    });
    segar(false); if (matchMedia('(pointer:fine)').matches) inp.focus({ preventScroll: true });
  }

  window.KekalVisual = {
    versi: VERSI,
    /** { sb, pengguna(), masuk(visual) → Promise, toast(teks), hentikanSuara() } */
    async pasang(o) {
      O = o || {}; tontonUntuk = null;
      const s = baca(SIMPAN, null); if (s && Array.isArray(s.d) && !daftar.length) { daftar = s.d; dimuat = s.t || 0; }
      await muat(false);
      // kembali dari masuk Google, atau datang dari alamat postingan visual
      let t = null; try { t = JSON.parse(sessionStorage.getItem(TUNDA) || 'null'); } catch (e) {}
      if (t && pengguna()) { try { sessionStorage.removeItem(TUNDA); } catch (e) {} if (Date.now() - t.t < 30 * 60 * 1000) return buka(daftar.find((v) => v.n === t.n), t.b); }
      const p = location.pathname.length > 1 && daftar.find((v) => v.jalur === location.pathname); if (p) buka(p, 0);
    },
    /** Akun berganti atau keluar → catatan dibaca ulang. */
    akunBerubah() { tonton = new Set(); tontonUntuk = null; if (!pengguna() && pop) pop.tutup(); if (jendela) muatTonton().catch(() => {}).then(() => jendela && jendela.gambar()); },
    untuk, jumlah: () => daftar.length,
    bukaAyat(k) { const d = untuk(k); if (d.length === 1) buka(d[0], cocok(d[0], k)[3]); else if (d.length) bukaDaftar({ ayat: k }); },
    daftar: () => bukaDaftar()
  };
})();
