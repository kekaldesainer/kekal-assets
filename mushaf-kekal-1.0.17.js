/*! KEKAL Mushaf v1.0.4 | Blog mushaf: tampilan mushaf penuh + setor hafalan (masuk Gmail + data diri).
 *  Data tersambung ke KEKAL Studio (Supabase yang sama). Semua aturan penting dijaga di server (sql-hafalan-biodata.sql). */
(function () {
  'use strict';
  if (window.KekalMushaf) return;
  const VERSI = '1.0.17';
  const ASAL = (() => { try { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, '') : ''; } catch (e) { return ''; } })();
  const C = Object.assign({
    supabaseUrl: 'https://btsqpddnilujfxnarvwn.supabase.co',
    supabaseKey: 'sb_publishable_YwWHi5DOT1ZEbeeWiQfJxA_Cs1rEdHn',
    gasUrl: 'https://script.google.com/macros/s/AKfycbw43dWEgVDODKcgRHOQ81KJPSPE8gkZee__sBJW36s6erB9mC91d4AdPnMU0rSkWOhb/exec',
    judul: '',
    situs: location.hostname,
    wadah: '#kekal-mushaf'
  }, window.KEKAL_MUSHAF || {});
  const SUMBER = [...new Set([ASAL, 'https://kekaldesainer.github.io/kekal-assets/', 'https://cdn.jsdelivr.net/gh/kekaldesainer/kekal-assets@main/'].filter(Boolean))];
  const VERSI_MODUL = Object.assign({ quran: '1.0.9', hafalan: '1.0.5', alat: '1.0.6', visual: '1.0.0' }, window.klAsetVersi || {});
  const TUNDA = 'km_setor_tunda';
  const BERANDA = (C.beranda || location.origin + '/').replace(/\/?$/, '/');
  const TARGET = ['1 ayat', '3 ayat', '5 ayat', '10 ayat', '½ halaman', '1 halaman'];
  const RIWAYAT = ['Belajar mandiri', 'TPQ / TPA', 'Tahsin / talaqqi dengan guru', 'Pesantren / rumah tahfidz', 'Kelas daring'];

  let sb = null, sesi = null, bio = null, el = null, admin = false;
  /** Peran akun: admin (dari tabel hafalan_admin / pemilik). Admin tidak menyetor. */
  async function cekPeran() {
    admin = false;
    if (!pengguna()) return false;
    try { const { data, error } = await sb.rpc('hf_peran'); if (!error && data) admin = !!data.admin; } catch (e) {}
    return admin;
  }

  /* ---------- util ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IKON = {
    bintang: '<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.91l5.16-.75a2.12 2.12 0 0 0 1.6-1.16z"/>',
    buku: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    pengguna: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    masuk: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    keluar: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    kartu: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/>',
    kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    perisai: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    surat: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    awas: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    centang: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    hati: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    mik: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    jam: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    dompet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>',
    kubus: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    pena: '<path d="M12 20h9"/><path d="M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.86.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.86z"/>',
    lonceng: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    lagi: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    dokumen: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h6"/><path d="M10 17h6"/><path d="M8 9h2"/>'
  };
  const ik = (n) => `<svg class="km-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n] || ''}</svg>`;
  const LOGO_G = '<svg class="km-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const lapisan = () => (window.KekalQuran && window.KekalQuran.lapisan && window.KekalQuran.lapisan()) || document.fullscreenElement || document.body;
  const gmail = (e) => /@gmail\.com$/i.test(String(e || ''));
  const inisial = (n) => (String(n || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('') || '?').toUpperCase();
  const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

  function pasangGaya() {
    if (document.getElementById('km-gaya')) return;
    const st = document.createElement('style'); st.id = 'km-gaya';
    st.textContent = `
  .km{--km-tinggi-atas:56px;min-height:100vh;min-height:100dvh;background:#f4efe4;font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#2b2118}
  .km-ik{width:18px;height:18px;flex:none}
  .km-atas{position:sticky;top:0;z-index:40;height:var(--km-tinggi-atas);display:flex;align-items:center;gap:10px;padding:0 14px;background:#fffdf8;border-bottom:1px solid #eadfc8}
  .km-merek{display:flex;align-items:center;gap:9px;min-width:0;flex:1 1 0;font-weight:800;font-size:15px;color:#3b2512}
  .km-merek .lambang{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;flex:none}
  .km-merek span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .km-pil{display:flex;gap:4px;padding:3px;border-radius:12px;background:#efe6d3}
  .km-pil button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:700;color:#6b5435;padding:7px 11px;border-radius:9px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;min-height:0;transition:background .15s,color .15s}
  .km-pil button{position:relative;white-space:nowrap}
  .km-angka{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:linear-gradient(135deg,#fb7185,#e11d48);color:#fff;font-size:10.5px;font-weight:800;line-height:18px;text-align:center;box-shadow:0 0 0 2px #fffdf8,0 4px 10px -2px rgba(225,29,72,.55);font-style:normal}
  .km-angka::after{content:'';position:absolute;inset:-3px;border-radius:inherit;border:2px solid rgba(244,63,94,.55);opacity:0;animation:km-denyut 1.9s ease-out 3}
  .km-angka.pop{animation:km-pop .5s cubic-bezier(.3,1.6,.5,1)}
  @keyframes km-pop{0%{transform:scale(0)}100%{transform:scale(1)}}
  @keyframes km-denyut{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.75);opacity:0}}
  @media (prefers-reduced-motion:reduce){.km-angka,.km-angka::after,.km-lonceng.ada .km-ik{animation:none}}
  .km-pil button.on{background:#fff;color:#0f766e;box-shadow:0 1px 3px rgba(60,40,10,.12)}
  .km-pil .km-ik{width:15px;height:15px}
  .km-legal{display:flex;align-items:center;gap:2px}
  .km-legal a{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 10px;border-radius:10px;color:#6b5435;font-size:12.5px;font-weight:700;text-decoration:none;white-space:nowrap;transition:background .15s,color .15s}
  .km-legal a:hover{background:#f3ead8;color:#0f766e}
  .km-legal .km-ik{width:15px;height:15px}
  .km-akun{border:1px solid #e3d5b8;background:#fff;color:#3b2512;font:inherit;font-size:13px;font-weight:700;height:38px;min-height:0;border-radius:12px;padding:0 12px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;transition:background .15s,border-color .15s}
  .km-lonceng,.km-lagi{position:relative;flex:none;width:38px;height:38px;min-height:0;padding:0;border-radius:12px;border:1px solid #e3d5b8;background:#fff;color:#6b5435;display:grid;place-items:center;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
  .km-lonceng:hover,.km-lagi:hover{background:#fbf6ec;border-color:#d4bf96;color:#0f766e}
  .km-lonceng.ada{color:#0f766e;border-color:#99d5cc}
  .km-lonceng.ada .km-ik{animation:km-goyang 1.2s ease-in-out 2;transform-origin:50% 10%}
  @keyframes km-goyang{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}75%{transform:rotate(2deg)}}
  .km-lonceng .km-angka{top:-7px;right:-7px}
  .km-ajak{position:fixed;left:50%;bottom:20px;z-index:10085;width:min(400px,calc(100vw - 24px));transform:translateX(-50%);display:flex;gap:12px;align-items:flex-start;padding:14px 12px 14px 14px;border-radius:18px;background:#fffdf8;border:1px solid #e3d5b8;box-shadow:0 24px 54px -20px rgba(40,25,5,.45);font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#2b2118;animation:km-ajak-masuk .42s cubic-bezier(.2,1.1,.3,1) both}
  .km-ajak.keluar{animation:km-ajak-keluar .22s ease forwards}
  @keyframes km-ajak-masuk{from{opacity:0;transform:translate(-50%,16px) scale(.97)}}
  @keyframes km-ajak-keluar{to{opacity:0;transform:translate(-50%,10px)}}
  .km-ajak .lambang{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;background:#ecfdf5;color:#0f766e}
  .km-ajak .isi{flex:1;min-width:0}
  .km-ajak b{display:block;font-size:14px;line-height:1.35;color:#2b2118}
  .km-ajak p{margin:3px 0 10px;font-size:12.5px;line-height:1.5;color:#6b5435}
  .km-ajak .aksi{display:flex;flex-wrap:wrap;gap:8px}
  .km-ajak .aksi button{font:inherit;font-size:12.5px;font-weight:700;height:34px;min-height:0;padding:0 12px;border-radius:10px;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
  .km-ajak .aksi .g{background:#fff;border:1px solid #dadce0;color:#3c4043}.km-ajak .aksi .g:hover{background:#f8f9fa}
  .km-ajak .aksi .g .km-g{width:16px;height:16px}
  .km-ajak .aksi .nanti{background:transparent;border:0;color:#8a7a62}.km-ajak .aksi .nanti:hover{color:#3b2512}
  .km-ajak .x{flex:none;width:28px;height:28px;min-height:0;padding:0;border:0;border-radius:8px;background:transparent;color:#8a7a62;display:grid;place-items:center;cursor:pointer}
  .km-ajak .x:hover{background:#f3ead8;color:#3b2512}.km-ajak .x .km-ik{width:16px;height:16px}
  .km-menu{font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
  .km-menu .kaki{display:flex;flex-wrap:wrap;align-items:center;gap:2px 5px;margin-top:6px;padding:9px 10px 4px;border-top:1px solid #f1e9d8;font-size:11.5px;line-height:1.5}
  .km-menu .kaki a{color:#8a7a62;text-decoration:none;font-weight:600}
  .km-menu .kaki a:hover{color:#0f766e;text-decoration:underline}
  .km-menu .kaki i{font-style:normal;color:#c9b894}
  .km-akun:hover{background:#fbf6ec;border-color:#d4bf96}
  .km-akun .bulat{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#0f766e;color:#fff;font-size:11px;font-weight:800;margin-left:-6px}
  .km-akun.ada{padding:0 10px 0 12px}
  .km-isi{--hf-saja-tinggi:calc(100vh - var(--km-tinggi-atas));--hf-saja-tinggi:calc(100dvh - var(--km-tinggi-atas));padding:0}
  .km-isi.program{padding:14px;max-width:1100px;margin:0 auto}
  .km-muat{display:flex;align-items:center;justify-content:center;gap:10px;height:calc(100dvh - var(--km-tinggi-atas));color:#8a6a3c;font-size:14px;font-weight:600}
  .km-muat i{width:18px;height:18px;border-radius:50%;border:2.5px solid #e3d5b8;border-top-color:#0f766e;animation:km-putar .8s linear infinite}
  @keyframes km-putar{to{transform:rotate(360deg)}}
  .km-menu{position:fixed;z-index:10060;min-width:240px;background:#fff;border:1px solid #eadfc8;border-radius:16px;box-shadow:0 22px 50px -18px rgba(40,25,5,.35);padding:8px;transform-origin:top right;animation:km-muncul .18s cubic-bezier(.2,.9,.25,1)}
  .km-menu .siapa{padding:8px 10px 10px;border-bottom:1px solid #f1e9d8;margin-bottom:6px}
  .km-menu .siapa b{display:block;font-size:14px;color:#2b2118}.km-menu .siapa small{display:flex;align-items:center;gap:5px;font-size:12px;color:#8a7a62;margin-top:2px}
  .km-menu .siapa small .km-ik{width:13px;height:13px;color:#0f766e}
  .km-menu button{width:100%;border:0;background:transparent;font:inherit;font-size:13.5px;font-weight:600;color:#3b2512;display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:pointer;text-align:left;min-height:0}
  .km-menu button:hover{background:#faf5ea}.km-menu button.merah{color:#be123c}
  @keyframes km-muncul{from{opacity:0;transform:translateY(-4px) scale(.97)}to{opacity:1;transform:none}}
  .km-tirai{position:fixed;inset:0;z-index:10080;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(30,22,10,.45);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:km-latar .22s ease both;font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#2b2118}
  .km-tirai.keluar{animation:km-latar-keluar .2s ease forwards}.km-tirai.keluar .km-kotak{animation:km-kotak-keluar .2s ease forwards}
  @keyframes km-latar{from{opacity:0}}@keyframes km-latar-keluar{to{opacity:0}}
  @keyframes km-kotak-masuk{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
  @keyframes km-kotak-keluar{to{opacity:0;transform:translateY(12px) scale(.98)}}
  .km-kotak{position:relative;width:min(420px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fffdf8;border-radius:22px;box-shadow:0 30px 70px -20px rgba(40,25,5,.55);animation:km-kotak-masuk .34s cubic-bezier(.2,.9,.25,1.08) both;overscroll-behavior:contain}
  .km-kotak.lebar{width:min(640px,100%)}
  .km-kotak .x{position:absolute;top:14px;right:14px;width:34px;height:34px;min-height:0;border-radius:50%;border:0;background:#f1e9d8;color:#5a3b1c;display:grid;place-items:center;cursor:pointer;z-index:2}
  .km-kotak .x .km-ik{width:16px;height:16px}
  .km-tengah{padding:28px 24px 22px;text-align:center}
  .km-lencana{width:60px;height:60px;margin:0 auto 14px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(135deg,#ecfdf5,#ccfbf1);color:#0f766e}
  .km-lencana.merah{background:linear-gradient(135deg,#fff1f2,#ffe4e6);color:#e11d48}.km-lencana.kuning{background:linear-gradient(135deg,#fffbeb,#fef3c7);color:#b45309}
  .km-lencana .km-ik{width:28px;height:28px}
  .km-tengah h3{margin:0;font-size:18px;font-weight:800;line-height:1.35}
  .km-tengah p{margin:8px 0 0;font-size:13.5px;line-height:1.65;color:#6b5a44}
  .km-aksi{display:flex;flex-direction:column;gap:9px;margin-top:20px}
  .km-aksi.baris{flex-direction:row}.km-aksi.baris>*{flex:1}
  .km-btn{height:46px;min-height:0;border-radius:14px;border:1px solid #e3d5b8;background:#fff;color:#3b2512;font:inherit;font-weight:800;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:0 16px;transition:transform .12s,background .15s,box-shadow .15s,opacity .15s}
  .km-btn:active{transform:scale(.98)}.km-btn:disabled{opacity:.55;cursor:not-allowed}
  .km-btn.utama{background:#0f766e;border-color:#0f766e;color:#fff;box-shadow:0 10px 22px -12px rgba(15,118,110,.8)}
  .km-btn.utama:hover:not(:disabled){background:#0d6660}
  .km-btn.google{background:#fff;border-color:#dadce0;color:#1f1f1f;box-shadow:0 1px 2px rgba(0,0,0,.06)}
  .km-btn.google:hover{background:#f8faff;border-color:#c6d4f5}
  .km-g{width:20px;height:20px}
  .km-btn.tipis{border-color:transparent;background:transparent;color:#8a6a3c;font-weight:700}
  .km-catat{display:flex;gap:9px;align-items:flex-start;text-align:left;margin-top:16px;padding:11px 12px;border-radius:13px;background:#f6f1e6;font-size:12.5px;line-height:1.55;color:#6b5a44}
  .km-catat .km-ik{width:16px;height:16px;color:#0f766e;margin-top:1px}
  .km-putar{width:16px;height:16px;border-radius:50%;border:2.4px solid rgba(255,255,255,.45);border-top-color:#fff;animation:km-putar .8s linear infinite}
  .km-btn:not(.utama) .km-putar{border-color:#e3d5b8;border-top-color:#0f766e}
  /* formulir data diri */
  .km-form-kepala{padding:24px 22px 14px;border-bottom:1px solid #f1e9d8;position:sticky;top:0;background:#fffdf8;z-index:1}
  .km-form-kepala h3{margin:0;font-size:18px;font-weight:800;padding-right:40px}
  .km-form-kepala p{margin:6px 0 0;font-size:13px;line-height:1.55;color:#6b5a44}
  .km-langkah{display:flex;gap:6px;margin-top:12px}.km-langkah i{flex:1;height:4px;border-radius:4px;background:#efe6d3;transition:background .3s}.km-langkah i.on{background:#0f766e}
  .km-form{padding:6px 22px 22px}
  .km-bag{margin-top:18px}
  .km-bag h4{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:13px;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:.04em}
  .km-bag h4 .km-ik{width:16px;height:16px}
  .km-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .km-grid .penuh{grid-column:1/-1}
  .km-f label,.km-f .lbl{display:block;font-size:12.5px;font-weight:700;color:#5a4630;margin-bottom:6px}
  .km-f label em,.km-f .lbl em{font-style:normal;color:#be123c}
  .km-f input,.km-f select,.km-f textarea{width:100%;box-sizing:border-box;border:1px solid #e3d5b8;background:#fff;border-radius:12px;padding:11px 12px;font:inherit;font-size:14px;color:#2b2118;outline:0;transition:border-color .15s,box-shadow .15s;min-height:0}
  .km-f textarea{resize:vertical;min-height:84px;line-height:1.55}
  .km-f input:focus,.km-f select:focus,.km-f textarea:focus{border-color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.14)}
  .km-f.salah input,.km-f.salah select,.km-f.salah textarea,.km-f.salah .km-opsi{border-color:#e11d48;box-shadow:0 0 0 3px rgba(225,29,72,.1)}
  .km-f .pesan{display:none;font-size:12px;color:#be123c;margin-top:5px;font-weight:600}.km-f.salah .pesan{display:block}
  .km-f .bantu{font-size:11.5px;color:#9a8566;margin-top:5px;line-height:1.5}
  .km-wa{display:flex;align-items:stretch}.km-wa span{display:flex;align-items:center;padding:0 11px;border:1px solid #e3d5b8;border-right:0;border-radius:12px 0 0 12px;background:#f6f1e6;font-weight:700;font-size:14px;color:#5a4630}
  .km-wa input{border-radius:0 12px 12px 0}
  .km-opsi{display:flex;flex-wrap:wrap;gap:8px;border-radius:12px}
  .km-opsi button{border:1px solid #e3d5b8;background:#fff;color:#5a4630;font:inherit;font-size:13px;font-weight:700;padding:9px 14px;border-radius:999px;cursor:pointer;min-height:0;transition:all .15s}
  .km-opsi button.on{background:#ecfdf5;border-color:#0f766e;color:#0f766e}
  .km-opsi button:disabled{opacity:.5;cursor:not-allowed}
  .km-akun-info{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:13px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:13px;color:#065f46}
  .km-akun-info b{color:#064e3b}.km-akun-info .km-ik{color:#059669}
  .km-aturan{margin:0;padding:0;list-style:none;display:grid;gap:8px}
  .km-aturan li{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.55;color:#4a3a26;padding:10px 12px;border-radius:12px;background:#faf6ee}
  .km-aturan .km-ik{width:16px;height:16px;color:#0f766e;margin-top:2px}
  .km-cek,.km-f .km-cek{display:flex;gap:10px;align-items:flex-start;margin:12px 0 0;padding:12px;border-radius:13px;border:1px solid #e3d5b8;background:#fff;cursor:pointer;font-size:13.5px;line-height:1.55;font-weight:600;color:#3b2512}
  .km-cek input,.km-f .km-cek input{width:18px;height:18px;margin:1px 0 0;accent-color:#0f766e;flex:none}
  .km-f.salah .km-cek{border-color:#e11d48}
  .km-form-kaki{position:sticky;bottom:0;background:linear-gradient(180deg,rgba(255,253,248,0),#fffdf8 30%);padding:16px 22px 20px;display:flex;gap:10px}
  .km-form-kaki .km-btn{flex:1}
  .km-galat{display:none;margin:12px 22px 0;padding:10px 12px;border-radius:12px;background:#fff1f2;color:#be123c;font-size:13px;font-weight:600;line-height:1.5}
  .km-galat.ada{display:flex;gap:8px}
  .km-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10090;background:#1f2937;color:#fff;font-size:13.5px;font-weight:600;padding:11px 16px;border-radius:14px;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);display:flex;align-items:center;gap:9px;animation:km-kotak-masuk .3s ease both;max-width:calc(100vw - 32px)}
  .km-toast .km-ik{color:#5eead4}
  @media (max-width:820px){.km-merek span{max-width:42vw}.km-pil{flex:none}.km-akun .teks{max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
  @media (max-width:640px){
    .km{--km-tinggi-atas:52px}
    .km-atas{padding:0 10px;gap:6px}
    .km-merek{font-size:14px}.km-merek .lambang{width:30px;height:30px;border-radius:10px}
    .km-pil button span{display:none}.km-pil button{padding:7px 9px}
    .km-legal a span{display:none}.km-legal a{width:34px;padding:0;justify-content:center}
    .km-akun .teks{display:none}.km-akun{padding:0 9px}.km-akun.ada{padding:0 6px}.km-akun .bulat{margin-left:0}
    .km-lonceng,.km-lagi{width:36px;height:36px}
    .km-menu{max-width:calc(100vw - 16px)}
    .km-grid{grid-template-columns:1fr}
    .km-tirai{padding:0;align-items:flex-end}
    .km-kotak{border-radius:22px 22px 0 0;max-height:94dvh;width:100%}
    .km-kotak.lebar{width:100%}
    .km-isi.program{padding:10px}
  }
  @media (prefers-reduced-motion:reduce){.km-tirai,.km-kotak,.km-menu,.km-toast,.km-ajak{animation:none!important}}`;
    document.head.appendChild(st);
  }

  /* ---------- komponen ---------- */
  function popup(html, o) {
    o = o || {};
    const t = document.createElement('div'); t.className = 'km-tirai';
    t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true');
    t.innerHTML = `<div class="km-kotak${o.lebar ? ' lebar' : ''}">${o.tanpaX ? '' : `<button type="button" class="x" aria-label="Tutup">${ik('tutup')}</button>`}${html}</div>`;
    let beres = false;
    const tutup = (v) => {
      if (beres) return; beres = true;
      document.removeEventListener('keydown', tombol, true);
      t.classList.add('keluar'); setTimeout(() => t.remove(), 210);
      if (o.onTutup) o.onTutup(v);
    };
    const tombol = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (o.bolehTutup !== false) tutup(false); } };
    t.addEventListener('click', (e) => { if ((e.target === t && o.bolehTutup !== false) || e.target.closest('.x')) tutup(false); });
    document.addEventListener('keydown', tombol, true);
    lapisan().appendChild(t);
    return { el: t, kotak: t.querySelector('.km-kotak'), tutup };
  }
  function pesan(judul, isi, jenis) {
    return new Promise((ok) => {
      const warna = jenis === 'error' ? 'merah' : jenis === 'warning' ? 'kuning' : '';
      const p = popup(`<div class="km-tengah"><div class="km-lencana ${warna}">${ik(jenis === 'error' || jenis === 'warning' ? 'awas' : jenis === 'success' ? 'centang' : 'info')}</div><h3>${esc(judul)}</h3><p>${esc(isi)}</p><div class="km-aksi"><button type="button" class="km-btn utama" data-ok>OK</button></div></div>`, { onTutup: () => ok() });
      p.el.querySelector('[data-ok]').addEventListener('click', () => p.tutup(true));
      setTimeout(() => p.el.querySelector('[data-ok]').focus({ preventScroll: true }), 40);
    });
  }
  function toast(teks) {
    document.querySelectorAll('.km-toast').forEach((x) => x.remove());
    const d = document.createElement('div'); d.className = 'km-toast'; d.innerHTML = ik('centang') + `<span>${esc(teks)}</span>`;
    lapisan().appendChild(d); setTimeout(() => d.remove(), 2800);
  }

  /* ---------- pemuat skrip ---------- */
  function muatSkrip(urls, cek) {
    if (cek && cek()) return Promise.resolve();
    return new Promise((ok, gagal) => {
      (function coba(i) {
        if (i >= urls.length) return gagal(new Error('Gagal memuat komponen. Periksa koneksi internet lalu muat ulang halaman.'));
        const s = document.createElement('script'); s.src = urls[i];
        s.onload = () => (!cek || cek() ? ok() : coba(i + 1));
        s.onerror = () => { s.remove(); coba(i + 1); };
        document.head.appendChild(s);
      })(0);
    });
  }
  const muatModul = (jenis, cek) => muatSkrip(SUMBER.map((b) => `${b}${jenis}-kekal-${VERSI_MODUL[jenis]}.js`), cek);
  const muatSupabase = () => muatSkrip(['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', 'https://unpkg.com/@supabase/supabase-js@2'], () => !!(window.supabase && window.supabase.createClient));

  /* ---------- akun ---------- */
  const pengguna = () => (sesi && sesi.user) || null;
  const namaTampil = () => (bio && bio.nama_lengkap) || (pengguna() && pengguna().user_metadata && (pengguna().user_metadata.full_name || pengguna().user_metadata.name)) || (pengguna() ? String(pengguna().email || '').split('@')[0] : '');
  async function ambilBio() {
    if (!pengguna()) { bio = null; return null; }
    const { data, error } = await sb.from('hafalan_biodata').select('*').eq('user_id', pengguna().id).maybeSingle();
    if (error) throw error;
    bio = data || null; return bio;
  }
  async function masukGoogle(rentang) {
    if (rentang) try { sessionStorage.setItem(TUNDA, JSON.stringify({ awal: rentang.awal, akhir: rentang.akhir, t: Date.now() })); } catch (e) {}
    const kembali = location.origin + location.pathname + (/[?&]m=1\b/.test(location.search) ? '?m=1' : '');
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: kembali, queryParams: { prompt: 'select_account' } } });
    if (error) throw error;
  }
  const MASUK_SETOR = { ikon: 'mik', judul: 'Masuk untuk menyetor hafalan', teks: 'Setoran direkam lalu diperiksa admin. Masuk memakai <b>akun Gmail aktif</b> Anda. Verifikasi langsung oleh Google, tanpa kata sandi baru.', catat: 'Data Anda hanya dapat dilihat oleh Anda dan admin program. Membaca mushaf tetap bisa tanpa masuk.' };
  const MASUK_VISUAL = { ikon: 'kubus', judul: 'Masuk untuk menonton visual', teks: 'Penjelasan visual gratis. Masuk dengan akun Gmail Anda agar visual yang selesai ditonton tercatat otomatis.', catat: 'Dari tontonan Anda, yang dicatat hanya nomor visual yang sudah selesai. Membaca mushaf tetap bisa tanpa masuk.' };
  function bukaMasuk(rentang, x) {
    x = x || MASUK_SETOR;
    return new Promise((ok) => {
      const p = popup(`<div class="km-tengah">
          <div class="km-lencana">${ik(x.ikon)}</div>
          <h3>${x.judul}</h3>
          <p>${x.teks}</p>
          <div class="km-aksi"><button type="button" class="km-btn google" data-g>${LOGO_G}Masuk dengan Google</button><button type="button" class="km-btn tipis" data-nanti>Nanti saja</button></div>
          <div class="km-catat">${ik('perisai')}<span>${x.catat}</span></div>
        </div>`, { onTutup: () => ok(false) });
      p.el.querySelector('[data-nanti]').addEventListener('click', () => p.tutup(false));
      p.el.querySelector('[data-g]').addEventListener('click', async (e) => {
        const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="km-putar"></span> Membuka Google…';
        try { await masukGoogle(rentang); } catch (er) { b.disabled = false; b.innerHTML = LOGO_G + 'Masuk dengan Google'; pesan('Gagal masuk', (er && er.message) || 'Coba lagi beberapa saat.', 'error'); }
      });
    });
  }
  async function keluar() {
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
    sesi = null; bio = null; admin = false;
    if (window.KekalHafalan && window.KekalHafalan.keluar) await window.KekalHafalan.keluar();
    visualAkun(); gambarAtas(); toast('Anda sudah keluar.');
  }

  /* ---------- formulir data diri ---------- */
  function normWa(v) {
    let d = String(v || '').replace(/\D/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    else if (d.startsWith('8')) d = '62' + d;
    return d;
  }
  async function ambilAturan() {
    try { const { data } = await sb.from('hafalan_pengaturan').select('*').eq('id', 1).maybeSingle(); return data || {}; } catch (e) { return {}; }
  }
  /** Hasil: Promise<boolean> — true bila data tersimpan & peserta aktif. */
  async function bukaBiodata(o) {
    o = o || {};
    const u = pengguna(); if (!u) return false;
    const cfg = await ambilAturan();
    const batas = String(cfg.batas_jam || '20:00').slice(0, 5).replace(':', '.');
    const utangDahulu = +cfg.utang_dahulu || 3, utangMaks = +cfg.utang_maks || 7;
    const simpan = cfg.simpan_rekaman_hari || 7;
    const b = bio || {};
    const ubah = !!bio;
    const pesertaLama = window.KekalHafalan && window.KekalHafalan.peserta && window.KekalHafalan.peserta();
    let gender = b.jenis_kelamin || '';
    const riwayatLama = String(b.riwayat_bacaan || '');
    const pilihR = new Set(RIWAYAT.filter((r) => riwayatLama.includes(r)));
    const detailR = riwayatLama.split(' — ').slice(1).join(' — ');
    const target = (pesertaLama && pesertaLama.target_harian) || '5 ayat';
    const waLama = b.no_wa ? String(b.no_wa).replace(/^62/, '') : '';
    const maksTgl = new Date(Date.now() - 5 * 365.25 * 864e5).toISOString().slice(0, 10);
    return new Promise((ok) => {
      let selesai = false;
      const p = popup(`
        <div class="km-form-kepala">
          <h3>${ubah ? 'Data diri' : 'Lengkapi data diri'}</h3>
          <p>${ubah ? 'Perbarui data Anda bila ada perubahan.' : 'Sekali saja sebelum setoran pertama. Data ini membantu admin membimbing hafalan Anda.'}</p>
          <div class="km-langkah"><i class="on"></i><i></i><i></i></div>
        </div>
        <div class="km-galat" data-galat>${ik('awas')}<span></span></div>
        <form class="km-form" novalidate>
          <div class="km-bag">
            <div class="km-akun-info">${ik('perisai')}<span>Gmail terverifikasi: <b>${esc(u.email)}</b></span></div>
          </div>
          <div class="km-bag" data-bag="1">
            <h4>${ik('kartu')}Data diri</h4>
            <div class="km-grid">
              <div class="km-f penuh" data-f="nama"><label for="km-nama">Nama lengkap <em>*</em></label><input id="km-nama" maxlength="80" autocomplete="name" value="${esc(b.nama_lengkap || namaTampil())}"><div class="pesan">Tulis nama lengkap (min. 3 huruf).</div></div>
              <div class="km-f" data-f="tempat"><label for="km-tempat">Tempat lahir <em>*</em></label><input id="km-tempat" maxlength="60" placeholder="Contoh: Bandung" value="${esc(b.tempat_lahir || '')}"><div class="pesan">Tempat lahir wajib diisi.</div></div>
              <div class="km-f" data-f="tgl"><label for="km-tgl">Tanggal lahir <em>*</em></label><input id="km-tgl" type="date" min="1920-01-01" max="${maksTgl}" value="${esc(b.tanggal_lahir || '')}"><div class="pesan">Pilih tanggal lahir yang benar.</div></div>
              <div class="km-f penuh" data-f="gender"><span class="lbl">Jenis kelamin <em>*</em></span><div class="km-opsi" data-gender>${[['pria', 'Laki-laki'], ['wanita', 'Perempuan']].map(([v, n]) => `<button type="button" data-v="${v}" class="${gender === v ? 'on' : ''}"${ubah && gender && gender !== v ? ' disabled' : ''}>${n}</button>`).join('')}</div><div class="bantu">${ubah ? 'Hanya admin yang dapat mengubah jenis kelamin.' : 'Menentukan grup setoran (program dipisah laki-laki dan perempuan).'}</div><div class="pesan">Pilih jenis kelamin.</div></div>
              <div class="km-f penuh" data-f="domisili"><label for="km-domisili">Domisili <em>*</em></label><input id="km-domisili" maxlength="120" placeholder="Kota/kabupaten, provinsi" value="${esc(b.domisili || '')}"><div class="pesan">Domisili wajib diisi.</div></div>
              <div class="km-f penuh" data-f="wa"><label for="km-wa">Nomor WhatsApp aktif <em>*</em></label><div class="km-wa"><span>+62</span><input id="km-wa" inputmode="tel" maxlength="16" placeholder="812 3456 7890" value="${esc(waLama)}"></div><div class="bantu">Dipakai admin untuk koreksi bacaan & informasi program.</div><div class="pesan">Nomor WhatsApp tidak valid.</div></div>
            </div>
          </div>
          <div class="km-bag" data-bag="2">
            <h4>${ik('buku')}Hafalan & bacaan</h4>
            <div class="km-grid">
              <div class="km-f" data-f="juz"><label for="km-juz">Sudah menghafal <em>*</em></label><select id="km-juz">${Array.from({ length: 31 }, (_, i) => `<option value="${i}"${+(b.juz_hafal || 0) === i ? ' selected' : ''}>${i === 0 ? 'Belum ada / kurang dari 1 juz' : i === 30 ? '30 juz (khatam)' : i + ' juz'}</option>`).join('')}</select></div>
              <div class="km-f" data-f="target"><label for="km-target">Target harian <em>*</em></label><select id="km-target">${TARGET.map((t) => `<option${t === target ? ' selected' : ''}>${t}</option>`).join('')}${TARGET.includes(target) ? '' : `<option selected>${esc(target)}</option>`}</select></div>
              <div class="km-f penuh" data-f="riwayat"><span class="lbl">Riwayat belajar membaca Al-Qur'an <em>*</em></span><div class="km-opsi" data-riwayat>${RIWAYAT.map((r) => `<button type="button" data-v="${esc(r)}" class="${pilihR.has(r) ? 'on' : ''}">${esc(r)}</button>`).join('')}</div>
                <input id="km-riwayat-detail" maxlength="200" style="margin-top:8px" placeholder="Keterangan (opsional): nama guru/lembaga, lama belajar" value="${esc(detailR)}"><div class="pesan">Pilih minimal satu riwayat belajar.</div></div>
              <div class="km-f penuh" data-f="motivasi"><label for="km-motivasi">Motivasi menghafal Al-Qur'an <em>*</em></label><textarea id="km-motivasi" maxlength="600" placeholder="Ceritakan singkat alasan Anda ingin menghafal">${esc(b.motivasi || '')}</textarea><div class="pesan">Tulis motivasi minimal 10 huruf.</div></div>
            </div>
          </div>
          <div class="km-bag" data-bag="3">
            <h4>${ik('hati')}Aturan & komitmen</h4>
            <ul class="km-aturan">
              <li>${ik('mik')}<span>Setoran wajib berupa <b>rekaman suara</b> bacaan dari hafalan, maksimal 3 menit, lalu diperiksa admin.</span></li>
              <li>${ik('jam')}<span>Batas setor setiap hari pukul <b>${esc(batas)} WIB</b>. Bila diminta ulang, perbaiki dan kirim ulang sebelum batas.</span></li>
              <li>${ik('buku')}<span>Hari tanpa setoran tepat waktu yang disetujui dicatat sebagai <b>satu utang murajaah</b>, tanpa denda uang. Utang wajib ditebus dengan membaca ulang hafalan yang sudah disetujui, atau satu setoran tambahan bila belum punya.</span></li>
              <li>${ik('centang')}<span>Bila utang mencapai <b>${utangDahulu}</b>, tebus satu utang dulu setiap hari sebelum setoran baru. Utang paling banyak <b>${utangMaks}</b>.</span></li>
              <li>${ik('hati')}<span>Berhalangan? Ajukan <b>uzur</b> sebelum batas agar hari itu bebas utang.</span></li>
              <li>${ik('perisai')}<span>Rekaman privat (hanya Anda & admin) dan dihapus otomatis setelah ${simpan} hari. Program dipisah laki-laki dan perempuan.</span></li>
            </ul>
            <div class="km-f" data-f="setuju"><label class="km-cek"><input type="checkbox" id="km-setuju"${b.setuju_aturan ? ' checked' : ''}><span>Saya siap mengikuti aturan program, menjaga adab, dan bersedia diverifikasi melalui Gmail serta WhatsApp yang saya isi.</span></label><div class="pesan">Centang untuk menyatakan kesiapan.</div></div>
          </div>
        </form>
        <div class="km-form-kaki"><button type="button" class="km-btn" data-batal>Batal</button><button type="button" class="km-btn utama" data-simpan>${o.lanjutRekam ? `Simpan & lanjut rekam ${ik('kanan')}` : 'Simpan data'}</button></div>`,
      { lebar: true, onTutup: () => { if (!selesai) ok(false); } });
      const f = p.el.querySelector('.km-form');
      const g = (id) => p.el.querySelector('#' + id);
      const kotakF = (k) => p.el.querySelector(`[data-f="${k}"]`);
      const tandai = (k, salah) => { const x = kotakF(k); if (x) x.classList.toggle('salah', !!salah); return !salah; };
      // penanda langkah mengikuti gulir
      const garis = p.el.querySelectorAll('.km-langkah i');
      p.kotak.addEventListener('scroll', () => {
        const top = p.kotak.scrollTop + 160;
        let n = 1; p.el.querySelectorAll('[data-bag]').forEach((x) => { if (x.offsetTop <= top) n = +x.dataset.bag; });
        if (p.kotak.scrollTop + p.kotak.clientHeight >= p.kotak.scrollHeight - 8) n = 3;
        garis.forEach((x, i) => x.classList.toggle('on', i < n));
      }, { passive: true });
      p.el.querySelector('[data-gender]').addEventListener('click', (e) => {
        const bt = e.target.closest('button'); if (!bt || bt.disabled) return;
        gender = bt.dataset.v; p.el.querySelectorAll('[data-gender] button').forEach((x) => x.classList.toggle('on', x === bt)); tandai('gender', false);
      });
      p.el.querySelector('[data-riwayat]').addEventListener('click', (e) => {
        const bt = e.target.closest('button'); if (!bt) return;
        bt.classList.toggle('on'); if (bt.classList.contains('on')) pilihR.add(bt.dataset.v); else pilihR.delete(bt.dataset.v); tandai('riwayat', false);
      });
      f.addEventListener('input', (e) => { const x = e.target.closest('[data-f]'); if (x) x.classList.remove('salah'); });
      f.addEventListener('submit', (e) => e.preventDefault());
      p.el.querySelector('[data-batal]').addEventListener('click', () => p.tutup(false));
      const galat = (t) => { const x = p.el.querySelector('[data-galat]'); x.classList.toggle('ada', !!t); x.querySelector('span').textContent = t || ''; if (t) p.kotak.scrollTo({ top: 0, behavior: 'smooth' }); };
      p.el.querySelector('[data-simpan]').addEventListener('click', async (e) => {
        const bt = e.currentTarget; galat('');
        const v = {
          nama: g('km-nama').value.trim().replace(/\s+/g, ' '), tempat: g('km-tempat').value.trim(), tgl: g('km-tgl').value,
          domisili: g('km-domisili').value.trim(), wa: normWa(g('km-wa').value), juz: +g('km-juz').value, target: g('km-target').value,
          detail: g('km-riwayat-detail').value.trim(), motivasi: g('km-motivasi').value.trim(), setuju: g('km-setuju').checked
        };
        const hasil = [
          tandai('nama', v.nama.length < 3), tandai('tempat', v.tempat.length < 2), tandai('tgl', !v.tgl || v.tgl > maksTgl || v.tgl < '1920-01-01'),
          tandai('gender', !gender), tandai('domisili', v.domisili.length < 3), tandai('wa', !/^62[0-9]{8,13}$/.test(v.wa)),
          tandai('riwayat', !pilihR.size), tandai('motivasi', v.motivasi.length < 10), tandai('setuju', !v.setuju)
        ];
        if (hasil.includes(false)) {
          const pertama = p.el.querySelector('.km-f.salah');
          if (pertama) pertama.scrollIntoView({ block: 'center', behavior: 'smooth' });
          return;
        }
        const asli = bt.innerHTML; bt.disabled = true; bt.innerHTML = '<span class="km-putar"></span> Menyimpan…';
        try {
          const riwayat = RIWAYAT.filter((r) => pilihR.has(r)).join(', ') + (v.detail ? ' — ' + v.detail : '');
          const baris = {
            user_id: u.id, nama_lengkap: v.nama, tempat_lahir: v.tempat, tanggal_lahir: v.tgl, jenis_kelamin: gender, domisili: v.domisili,
            no_wa: v.wa, juz_hafal: v.juz, riwayat_bacaan: riwayat.slice(0, 300), motivasi: v.motivasi, setuju_aturan: true, situs: String(C.situs || '').slice(0, 80)
          };
          const r1 = await sb.from('hafalan_biodata').upsert(baris, { onConflict: 'user_id' }).select().single();
          if (r1.error) throw r1.error;
          bio = r1.data;
          // ikut program hafalan (atau aktif kembali) dengan target yang dipilih
          const r2 = await sb.from('hafalan_peserta').select('user_id,aktif').eq('user_id', u.id).maybeSingle();
          if (r2.error) throw r2.error;
          const r3 = !r2.data
            ? await sb.from('hafalan_peserta').insert({ user_id: u.id, nama: v.nama, gender, target_harian: v.target })
            : await sb.from('hafalan_peserta').update({ aktif: true, nama: v.nama, target_harian: v.target }).eq('user_id', u.id);
          if (r3.error) throw r3.error;
          if (window.KekalHafalan && window.KekalHafalan.masuk) await window.KekalHafalan.masuk({ userId: u.id, namaSaya: v.nama });
          selesai = true; p.tutup(true); gambarAtas();
          toast(ubah ? 'Data diri diperbarui.' : 'Data tersimpan. Selamat bergabung.');
          ok(true);
        } catch (er) {
          bt.disabled = false; bt.innerHTML = asli;
          galat((er && er.message) || 'Data gagal disimpan. Periksa koneksi lalu coba lagi.');
        }
      });
      setTimeout(() => { const x = p.el.querySelector('#km-nama'); if (x && !x.value) x.focus({ preventScroll: true }); }, 60);
    });
  }

  /* ---------- kait sebelum rekam (dipanggil hafalan saat "Lanjut rekam") ---------- */
  async function sebelumRekam(rentang) {
    if (!pengguna()) { await bukaMasuk(rentang); return false; }
    if (!gmail(pengguna().email)) {
      await pesan('Gunakan akun Gmail', 'Setoran hanya bisa memakai akun Gmail yang aktif. Silakan keluar lalu masuk kembali dengan akun Gmail.', 'warning');
      return false;
    }
    if (admin) { await pesan('Akun admin', 'Akun admin tidak dapat menyetor hafalan. Gunakan akun Gmail lain bila ingin ikut program sebagai peserta.', 'info'); return false; }
    try { if (!bio) await ambilBio(); } catch (e) { await pesan('Gagal memeriksa data', (e && e.message) || 'Periksa koneksi internet.', 'error'); return false; }
    const ps = window.KekalHafalan && window.KekalHafalan.peserta && window.KekalHafalan.peserta();
    if (!bio || !(ps && ps.aktif)) return bukaBiodata({ lanjutRekam: true });
    return true;
  }

  /* ---------- bilah atas ---------- */
  function gambarAtas() {
    const atas = el && el.querySelector('.km-atas'); if (!atas) return;
    const u = pengguna();
    const ps = window.KekalHafalan && window.KekalHafalan.peserta && window.KekalHafalan.peserta();
    const modus = el.querySelector('.km-isi').classList.contains('program') ? 'program' : 'mushaf';
    atas.innerHTML = `<div class="km-merek"><div class="lambang">${ik('buku')}</div><span>${esc(C.judul || document.title || 'Mushaf')}</span></div>
      ${u && (admin || (ps && ps.aktif)) ? `<div class="km-pil" role="tablist"><button type="button" data-m="mushaf" class="${modus === 'mushaf' ? 'on' : ''}">${ik('buku')}<span>Mushaf</span></button><button type="button" data-m="program" class="${modus === 'program' ? 'on' : ''}">${ik(admin ? 'perisai' : 'kalender')}<span>${admin ? 'Dasbor admin' : 'Setoran saya'}</span></button></div>` : ''}
      ${u && (admin || (ps && ps.aktif)) ? tombolLonceng() : ''}
      ${u ? `<button type="button" class="km-akun ada" data-akun aria-label="Akun"><span class="teks">${esc(namaTampil().split(' ')[0])}</span><span class="bulat">${esc(inisial(namaTampil()))}</span></button>`
        : `<button type="button" class="km-lagi" data-lagi aria-label="Informasi lainnya" title="Tentang, Ulasan, Kebijakan Privasi, Ketentuan Layanan">${ik('lagi')}</button><button type="button" class="km-akun" data-masuk>${ik('masuk')}<span class="teks">Masuk</span></button>`}`;
    // nama akun untuk header halaman statis (Tentang, Ulasan, dll.)
    try { if (u) localStorage.setItem('kekal-akun-tampil', JSON.stringify({ nama: namaTampil() })); else localStorage.removeItem('kekal-akun-tampil'); } catch (e) {}
  }
  const teksAngka = (n) => (n > 99 ? '99+' : String(n));
  function tombolLonceng() {
    const n = angkaBaru();
    return `<button type="button" class="km-lonceng${n ? ' ada' : ''}" data-lonceng aria-label="${n ? n + ' notifikasi baru' : 'Notifikasi'}" title="${n ? n + ' notifikasi baru' : 'Tidak ada notifikasi baru'}">${ik('lonceng')}${n ? `<b class="km-angka">${teksAngka(n)}</b>` : ''}</button>`;
  }
  const angkaBaru = () => { try { return (window.KekalHafalan && window.KekalHafalan.jumlahBaru && window.KekalHafalan.jumlahBaru()) || 0; } catch (e) { return 0; } };
  // hasil pemeriksaan baru → lencana angka di tombol "Setoran saya"
  // hasil pemeriksaan / ajuan baru → lencana angka di lonceng (samping akun)
  window.addEventListener('kekal-hafalan-angka', (e) => {
    const b = el && el.querySelector('.km-atas [data-lonceng]'); if (!b) return;
    const n = (e.detail && e.detail.baru) || 0, a = b.querySelector('.km-angka');
    b.classList.toggle('ada', !!n);
    b.setAttribute('aria-label', n ? n + ' notifikasi baru' : 'Notifikasi');
    b.title = n ? n + ' notifikasi baru' : 'Tidak ada notifikasi baru';
    if (!n) { if (a) a.remove(); return; }
    const t = teksAngka(n);
    if (!a) b.insertAdjacentHTML('beforeend', `<b class="km-angka pop">${t}</b>`);
    else if (a.textContent !== t) { a.textContent = t; a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); }
  });
  function ubahModus(m) {
    const isi = el.querySelector('.km-isi');
    isi.classList.toggle('program', m === 'program');
    if (window.KekalHafalan && window.KekalHafalan.modus) window.KekalHafalan.modus(m);
    gambarAtas();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function bukaMenuAkun(tombol) {
    document.querySelectorAll('.km-menu').forEach((x) => x.remove());
    const u = pengguna();
    const r = tombol.getBoundingClientRect();
    const m = document.createElement('div'); m.className = 'km-menu';
    m.style.top = (r.bottom + 8) + 'px'; m.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    const kaki = `<nav class="kaki" aria-label="Informasi"><a href="${esc(BERANDA)}p/tentang.html">Tentang</a><i>·</i><a href="${esc(BERANDA)}p/ulasan.html">Ulasan</a><i>·</i><a href="${esc(BERANDA)}p/kebijakan-privasi.html">Kebijakan Privasi</a><i>·</i><a href="${esc(BERANDA)}p/ketentuan-layanan.html">Ketentuan Layanan</a></nav>`;
    m.innerHTML = u ? `<div class="siapa"><b>${esc(namaTampil())}</b><small>${ik('perisai')}${esc(u.email || '')}</small></div>
      ${admin ? `<button type="button" data-a="dasbor">${ik('perisai')}Dasbor admin</button>` : `<button type="button" data-a="bio">${ik('kartu')}${bio ? 'Data diri' : 'Lengkapi data diri'}</button>`}
      <button type="button" data-a="keluar" class="merah">${ik('keluar')}Keluar</button>${kaki}`
      : `<button type="button" data-a="masuk">${ik('masuk')}Masuk</button>${kaki}`;
    document.body.appendChild(m);
    const tutup = (e) => { if (e && m.contains(e.target)) return; m.remove(); document.removeEventListener('pointerdown', tutup, true); };
    setTimeout(() => document.addEventListener('pointerdown', tutup, true), 0);
    m.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      tutup();
      if (b.dataset.a === 'keluar') keluar();
      else if (b.dataset.a === 'dasbor') ubahModus('program');
      else if (b.dataset.a === 'masuk') bukaMasuk(null);
      else if (b.dataset.a === 'bio') { try { if (!bio) await ambilBio(); } catch (er) {} bukaBiodata({}); }
    });
  }

  /* ---------- ajakan masuk setelah latihan menulis (tidak memaksa) ----------
   * Pengunjung tetap bebas berlatih tanpa akun. Setelah nilai tulisan pertama muncul,
   * tampil kartu kecil sekali per kunjungan; "Nanti saja" = tidak muncul lagi 7 hari. */
  const AJAK = 'km_ajak_tulis', AJAK_JEDA = 7 * 864e5;
  let ajakSudah = false;
  function ajakMasukTulis(nilai) {
    if (ajakSudah || pengguna() || !sb) return;
    try { const t = +localStorage.getItem(AJAK) || 0; if (Date.now() - t < AJAK_JEDA) return; } catch (e) {}
    ajakSudah = true;
    setTimeout(() => {
      if (pengguna() || document.querySelector('.km-ajak')) return;
      const k = document.createElement('div'); k.className = 'km-ajak'; k.setAttribute('role', 'status');
      k.innerHTML = `<div class="lambang">${ik('pena')}</div>
        <div class="isi"><b>${nilai >= 90 ? 'Tulisan Anda bagus!' : 'Latihan menulis tersimpan di perangkat ini'}</b>
          <p>Masuk dengan Google agar ayat terakhir yang Anda tulis tersimpan dan bisa dilanjutkan di perangkat lain.</p>
          <div class="aksi"><button type="button" class="g" data-aj="g">${LOGO_G}Masuk dengan Google</button><button type="button" class="nanti" data-aj="nanti">Nanti saja</button></div></div>
        <button type="button" class="x" data-aj="x" aria-label="Tutup">${ik('tutup')}</button>`;
      const tutup = (ingat) => {
        if (ingat) { try { localStorage.setItem(AJAK, String(Date.now())); } catch (e) {} }
        k.classList.add('keluar'); setTimeout(() => k.remove(), 230);
      };
      k.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-aj]'); if (!b) return;
        if (b.dataset.aj !== 'g') return tutup(b.dataset.aj === 'nanti');
        b.disabled = true; b.innerHTML = '<span class="km-putar"></span> Membuka Google…';
        try { await masukGoogle(null); } catch (er) { b.disabled = false; b.innerHTML = `${LOGO_G}Masuk dengan Google`; toast((er && er.message) || 'Gagal membuka Google. Coba lagi.'); }
      });
      lapisan().appendChild(k);
    }, nilai >= 100 ? 2600 : 1400);
  }
  window.addEventListener('kekal-tulis-nilai', (e) => { const n = +((e.detail && e.detail.nilai) || 0); if (n >= 60) ajakMasukTulis(n); });

  /* ---------- alat tambahan latihan menulis: hanya dimuat bila saklar server menyala ---------- */
  async function muatAlatTulis() {
    try {
      const { data, error } = await sb.rpc('kekal_saklar_nyala', { p: 'alat_tulis' });
      if (error || data !== true) return;   // saklar mati / SQL belum ada → semua kuas & warna bebas
      await muatModul('alat', () => !!(window.KekalAlatTulis && window.KekalAlatTulis.pasang));
      window.KekalAlatTulis.pasang({
        sb, pengguna, toast, lapisan,
        masukGoogle: () => masukGoogle(null),
        segar: () => { if (window.KekalQuran && window.KekalQuran.gerbangAlatSegar) window.KekalQuran.gerbangAlatSegar(); }
      });
    } catch (e) { /* modul tidak tersedia → semua bebas */ }
  }

  /* ---------- penjelasan visual (daftar dari postingan blog) ---------- */
  async function muatVisual() {
    try {
      // jendela masuk dan pemberitahuan tampil di atas jendela visual
      const st = document.createElement('style'); st.textContent = '.kv~.km-tirai{z-index:2147483100}.kv~.km-toast,.kv-pop~.km-toast{z-index:2147483200}'; document.head.appendChild(st);
      await muatModul('visual', () => !!(window.KekalVisual && window.KekalVisual.pasang));
      await window.KekalVisual.pasang({
        sb, pengguna, toast,
        masuk: () => bukaMasuk(null, MASUK_VISUAL),
        hentikanSuara: () => { if (window.KekalQuran && window.KekalQuran.hentikan) window.KekalQuran.hentikan(); }
      });
    } catch (e) { /* modul tidak tersedia → menu visual tidak ditampilkan */ }
  }
  const visualAkun = () => { try { if (window.KekalVisual) window.KekalVisual.akunBerubah(); } catch (e) {} };

  /* ---------- mulai ---------- */
  async function mulai() {
    pasangGaya();
    const wadah = typeof C.wadah === 'string' ? document.querySelector(C.wadah) : C.wadah;
    if (!wadah) return;
    el = wadah;
    el.innerHTML = '<div class="km"><header class="km-atas"></header><main class="km-isi"><div class="km-muat"><i></i> Memuat mushaf…</div></main></div>';
    el = el.querySelector('.km');
    gambarAtas();
    el.querySelector('.km-atas').addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'); if (m) return ubahModus(m.dataset.m);
      if (e.target.closest('[data-masuk]')) return bukaMasuk(null);
      const a = e.target.closest('[data-akun], [data-lagi]'); if (a) return bukaMenuAkun(a);
      if (e.target.closest('[data-lonceng]')) return ubahModus('program');
    });
    try {
      await muatSupabase();
      sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'kekal-mushaf-auth' } });
      const { data } = await sb.auth.getSession();
      sesi = data && data.session;
      // rapikan alamat setelah kembali dari Google
      if (/[?&](code|error)=/.test(location.search)) {
        const q = new URLSearchParams(location.search); ['code', 'error', 'error_code', 'error_description', 'state'].forEach((k) => q.delete(k));
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      }
      if (sesi) { await cekPeran(); if (!admin) { try { await ambilBio(); } catch (e) {} } }
      await muatModul('hafalan', () => !!(window.KekalHafalan && window.KekalHafalan.buka && window.KekalHafalan.masuk));
      const isi = el.querySelector('.km-isi'); isi.innerHTML = '';
      const u = pengguna();
      await window.KekalHafalan.buka(isi, {
        sb, mushafSaja: true, isAdmin: admin, adminMurni: true,
        userId: u ? u.id : null,
        namaSaya: u ? namaTampil() : '',
        gasUrl: C.gasUrl,
        token: async () => { const { data: d } = await sb.auth.getSession(); return d && d.session && d.session.access_token; },
        muatQuran: () => muatModul('quran', () => !!(window.KekalQuran && window.KekalQuran.buka)),
        alert: (j, t, jenis) => pesan(j, t, jenis),
        sebelumRekam,
        beranda: BERANDA,
        keProgram: () => ubahModus('program')
      });
      gambarAtas();
      muatAlatTulis();
      muatVisual();
      // datang dari header halaman statis: #masuk → jendela masuk, #akun → menu akun
      if (location.hash === '#masuk' || location.hash === '#akun') {
        const h = location.hash; history.replaceState(null, '', location.pathname + location.search);
        setTimeout(() => { const b = el.querySelector(h === '#akun' && pengguna() ? '.km-atas [data-akun]' : '.km-atas [data-masuk]'); if (b) b.click(); }, 350);
      }
      sb.auth.onAuthStateChange((ev, s) => {
        const lama = sesi && sesi.user && sesi.user.id;
        sesi = s;
        if (ev === 'SIGNED_IN' && s && s.user && s.user.id !== lama) {
          visualAkun();
          cekPeran().then(() => (admin ? null : ambilBio().catch(() => {}))).then(() => window.KekalHafalan.masuk({ userId: s.user.id, namaSaya: namaTampil(), isAdmin: admin })).then(gambarAtas);
        }
      });
      // kembali dari Google dengan setoran yang tertunda → lanjutkan
      let tunda = null;
      try { tunda = JSON.parse(sessionStorage.getItem(TUNDA) || 'null'); sessionStorage.removeItem(TUNDA); } catch (e) {}
      if (u && !gmail(u.email)) {
        pesan('Gunakan akun Gmail', `Akun ${u.email} bukan Gmail. Silakan keluar lalu masuk kembali dengan akun Gmail yang aktif.`, 'warning');
      } else if (u && tunda && Date.now() - (tunda.t || 0) < 30 * 60 * 1000) {
        await tunggu(400);
        try { if (window.KekalQuran && window.KekalQuran.keAyat) window.KekalQuran.keAyat(tunda.awal); } catch (e) {}
        const ok = await sebelumRekam(tunda);
        if (ok) window.KekalHafalan.setor({ awal: tunda.awal, akhir: tunda.akhir }, 2);
      } else if (u && admin) {
        toast('Masuk sebagai admin. Buka Dasbor admin di bilah atas.');
      } else if (u && sesi && !bio) {
        toast('Berhasil masuk. Lengkapi data diri saat menyetor hafalan.');
      }
    } catch (e) {
      const isi = el.querySelector('.km-isi');
      isi.innerHTML = `<div class="km-muat" style="color:#be123c">${ik('awas')} ${esc((e && e.message) || 'Gagal memuat.')}</div>`;
    }
  }

  window.KekalMushaf = { versi: VERSI, mulai };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
