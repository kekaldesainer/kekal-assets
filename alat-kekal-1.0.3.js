/*! KEKAL Alat Tulis v1.0.3
 *  Dimuat mushaf hanya bila saklar server 'alat_tulis' menyala (sql-alat-tulis-pro.sql).
 *  Kuas kaligrafi & tinta selain hitam khusus Pro (1 perangkat aktif): dipilih saat terkunci → layar berlangganan. */
(function () {
  'use strict';
  if (window.KekalAlatTulis) return;

  const KUNCI_PERANGKAT = 'kekal-perangkat';
  const perangkat = (() => {
    try {
      let d = localStorage.getItem(KUNCI_PERANGKAT);
      if (!d || d.length < 8 || d.length > 64) {
        d = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2));
        localStorage.setItem(KUNCI_PERANGKAT, d);
      }
      return d;
    } catch (e) { return 'sesi-' + Math.random().toString(36).slice(2, 14); }
  })();

  let O = null, st = { nyala: false }, kanal = null, uidKanal = null;
  const alasan = new Map();                 // ayat → hasil penolakan terakhir
  const terakhirTampil = {};                // jenis kartu → waktu tampil (agar tidak berulang-ulang)
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IK = {
    kunci: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    kuas: '<path d="M15.7 21.3a1 1 0 0 1-1.4 0l-1.6-1.6a1 1 0 0 1 0-1.4l5.6-5.6a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4z"/><path d="m18 13-1.4-6.9a1 1 0 0 0-.7-.8L3.2 2a1 1 0 0 0-1.2 1.2l3.3 12.7a1 1 0 0 0 .8.7L13 18"/><path d="m2.3 2.3 7.3 7.3"/><circle cx="11" cy="11" r="2"/>',
    perangkat: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    centang: '<path d="M20 6 9 17l-5-5"/>',
    qris: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M21 17v4h-4M14 21v.01"/>',
    jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    unduh: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    bintang: '<path d="M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z"/>'
  };
  const ik = (n) => `<svg class="ka-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n] || ''}</svg>`;
  const LOGO_G = '<svg class="ka-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  function pasangGaya() {
    if (document.getElementById('ka-gaya')) return;
    const s = document.createElement('style'); s.id = 'ka-gaya';
    s.textContent = `
  .ka-kartu{position:fixed;left:50%;bottom:20px;z-index:10086;width:min(420px,calc(100vw - 24px));transform:translateX(-50%);display:flex;gap:12px;align-items:flex-start;padding:15px 12px 15px 15px;border-radius:18px;background:#fffdf8;border:1px solid #e3d5b8;box-shadow:0 24px 54px -20px rgba(40,25,5,.45);font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#2b2118;animation:ka-masuk .42s cubic-bezier(.2,1.1,.3,1) both}
  .ka-kartu.keluar{animation:ka-keluar .22s ease forwards}
  @keyframes ka-masuk{from{opacity:0;transform:translate(-50%,16px) scale(.97)}}
  @keyframes ka-keluar{to{opacity:0;transform:translate(-50%,10px)}}
  .ka-ik{width:18px;height:18px;flex:none}
  .ka-kartu .lambang{width:40px;height:40px;flex:none;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#fef3c7,#fde68a);color:#92400e}
  .ka-kartu .lambang.hijau{background:#ecfdf5;color:#0f766e}
  .ka-kartu .isi{flex:1;min-width:0}
  .ka-kartu b.j{display:block;font-size:14.5px;line-height:1.35}
  .ka-kartu p{margin:4px 0 10px;font-size:12.8px;line-height:1.55;color:#6b5435}
  .ka-kartu ul{margin:0 0 10px;padding:0;list-style:none;display:grid;gap:5px}
  .ka-kartu li{display:flex;gap:7px;align-items:flex-start;font-size:12.5px;line-height:1.45;color:#4a3a26}
  .ka-kartu li .ka-ik{width:15px;height:15px;color:#0f766e;margin-top:1px}
  .ka-kartu small.syarat{display:block;margin:0 0 10px;font-size:11.5px;line-height:1.5;color:#8a7a62}
  .ka-kartu .aksi{display:flex;flex-wrap:wrap;gap:8px}
  .ka-kartu .aksi button{font:inherit;font-size:12.5px;font-weight:700;height:34px;min-height:0;padding:0 13px;border-radius:10px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;border:1px solid #e3d5b8;background:#fff;color:#3b2512}
  .ka-kartu .aksi button:hover{background:#fbf6ec}
  .ka-kartu .aksi .utama{background:#0f766e;border-color:#0f766e;color:#fff}.ka-kartu .aksi .utama:hover{background:#0d6660}
  .ka-kartu .aksi .tipis{border:0;background:transparent;color:#8a7a62}.ka-kartu .aksi .tipis:hover{color:#3b2512;background:transparent}
  .ka-kartu .aksi button:disabled{opacity:.6;cursor:default}
  .ka-g{width:16px;height:16px}
  .ka-kartu .x{flex:none;width:28px;height:28px;min-height:0;padding:0;border:0;border-radius:8px;background:transparent;color:#8a7a62;display:grid;place-items:center;cursor:pointer}
  .ka-kartu .x:hover{background:#f3ead8;color:#3b2512}.ka-kartu .x .ka-ik{width:16px;height:16px}
  .ka-tirai{position:fixed;inset:0;z-index:10090;display:grid;place-items:center;padding:16px;overflow:auto;background:rgba(38,28,18,.46);-webkit-backdrop-filter:blur(9px) saturate(1.05);backdrop-filter:blur(9px) saturate(1.05);animation:ka-tirai .32s ease both;font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#2b2118}
  .ka-bayar{position:relative;box-sizing:border-box;width:min(400px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;padding:22px 20px 20px;border-radius:20px;background:#fffdf8;border:1px solid #e3d5b8;box-shadow:0 30px 70px -20px rgba(40,25,5,.55);animation:ka-naik .42s cubic-bezier(.2,.9,.3,1) both}
  @keyframes ka-tirai{from{opacity:0}}
  .ka-tirai.keluar{opacity:0;transition:opacity .22s ease;pointer-events:none}
  @keyframes ka-naik{from{opacity:0;transform:translateY(18px) scale(.985)}}
  .ka-bayar:focus{outline:0}
  .ka-bayar .hias{margin:2px 0 14px}.ka-bayar .hias svg{display:block;width:150px;height:auto}
  .ka-bayar .harga{display:flex;align-items:baseline;gap:7px;margin:0 0 14px}
  .ka-bayar .harga b{font-size:25px;font-weight:800;line-height:1.2}.ka-bayar .harga span{font-size:13px;color:#6b5435}
  .ka-bayar .tombol.tegak{flex-direction:column;margin-bottom:14px}
  .ka-bayar .tombol.tegak button{flex:none;width:100%;min-height:46px}
  .ka-bayar .tombol .tipis{border-color:transparent;background:transparent;color:#6b5435}
  .ka-bayar .tombol .tipis:hover{background:#f8f1e2}
  .ka-bayar .google .putih{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:#fff}
  .ka-bayar button:focus-visible{outline:2px solid #0f766e;outline-offset:2px}
  .ka-bayar .syarat{margin-bottom:0!important}
  .ka-bayar *{box-sizing:border-box}
  .ka-bayar .x{position:absolute;top:12px;right:12px;width:36px;height:36px;min-height:0;padding:0;border:0;border-radius:10px;background:transparent;color:#8a7a62;display:grid;place-items:center;cursor:pointer}
  .ka-bayar .x:hover{background:#f3ead8;color:#3b2512}
  .ka-bayar h2{margin:0 40px 4px 0;font:inherit;font-size:18px;font-weight:800;line-height:1.3;color:#2b2118}
  .ka-bayar p{margin:0 0 14px;font-size:13px;line-height:1.55;color:#6b5435}
  .ka-bayar ul{margin:0 0 14px;padding:0;list-style:none;display:grid;gap:8px}
  .ka-bayar li{display:flex;gap:8px;margin:0;font-size:13px;line-height:1.5;color:#4a3a26}
  .ka-bayar li .ka-ik{width:16px;height:16px;margin-top:2px;color:#0f766e}
  .ka-bayar .akun{margin:0 0 14px;padding:10px 12px;border-radius:12px;background:#f8f1e2;font-size:12.8px;line-height:1.5;overflow-wrap:anywhere}
  .ka-bayar .akun b{display:block}
  .ka-bayar .syarat{font-size:11.8px;color:#75664f}
  .ka-bayar .galat{display:flex;gap:8px;padding:10px 12px;border-radius:12px;background:#fdecea;color:#9b1c1c}
  .ka-bayar .tombol{display:flex;gap:8px;flex-wrap:wrap}
  .ka-bayar .tombol button{flex:1;min-height:44px;padding:0 14px;border-radius:12px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid #e3d5b8;background:#fff;color:#3b2512}
  .ka-bayar .tombol .utama{background:#0f766e;border-color:#0f766e;color:#fff}
  .ka-bayar .tombol button:disabled{opacity:.6;cursor:default}
  .ka-bayar .kode{display:block;width:min(240px,100%);margin:4px auto 12px;padding:10px;border-radius:14px;background:#fff;border:1px solid #e3d5b8}
  .ka-bayar .kode img{display:block;width:100%;height:auto}
  .ka-bayar .kode.siap{position:relative;overflow:hidden}
  .ka-bayar .kode.siap svg{display:block;width:100%;height:auto}
  .ka-bayar .gelombang path{animation:ka-gelombang 1.6s ease-in-out infinite both}
  @keyframes ka-gelombang{0%,100%{opacity:.12}50%{opacity:.5}}
  .ka-bayar .pindai{position:absolute;left:0;right:0;top:0;height:34%;background:linear-gradient(to bottom,rgba(15,118,110,0),rgba(15,118,110,.2));border-bottom:2px solid #0f766e;animation:ka-pindai 2.2s cubic-bezier(.45,0,.55,1) infinite}
  @keyframes ka-pindai{from{transform:translateY(-105%)}to{transform:translateY(300%)}}
  .ka-bayar .maju{height:6px;margin:4px auto 14px;width:min(240px,100%);border-radius:6px;background:#efe5cf;overflow:hidden}
  .ka-bayar .maju i{display:block;height:100%;border-radius:6px;background:#0f766e;transform-origin:left;animation:ka-maju 18s linear both}
  @keyframes ka-maju{0%{transform:scaleX(.04)}8%{transform:scaleX(.34)}20%{transform:scaleX(.6)}45%{transform:scaleX(.8)}100%{transform:scaleX(.95)}}
  .ka-bayar .tahap{display:flex;align-items:center;justify-content:center;gap:9px;min-height:40px;margin:0;text-align:center}
  .ka-putar{flex:none;width:16px;height:16px;border-radius:50%;border:2.4px solid currentColor;border-right-color:transparent;animation:ka-putar .8s linear infinite}
  @keyframes ka-putar{to{transform:rotate(360deg)}}
  .ka-bayar .nominal{text-align:center;margin:0 0 10px}
  .ka-bayar .nominal b{display:block;font-size:26px;line-height:1.25;font-weight:800}
  .ka-bayar .nominal small{display:block;font-size:12px;line-height:1.5;color:#6b5435}
  .ka-bayar .sisa{display:flex;justify-content:center;gap:6px;align-items:center;margin:0 0 12px;font-size:12.8px;color:#6b5435}
  .ka-bayar .tunggu{margin:12px 0 0;text-align:center;font-size:12px}
  @media (prefers-reduced-motion:reduce){.ka-kartu,.ka-bayar,.ka-tirai,.ka-bayar .gelombang path{animation:none!important}.ka-bayar .gelombang path{opacity:.3}.ka-bayar .pindai{display:none}}`;
    document.head.appendChild(s);
  }

  const pengguna = () => (O && O.pengguna && O.pengguna()) || null;
  const segarQuran = () => { try { if (O && O.segar) O.segar(); } catch (e) {} };

  async function muatStatus() {
    try {
      const { data, error } = await O.sb.rpc('tulis_alat_status', { p_perangkat: perangkat });
      if (!error && data) st = data;
    } catch (e) { /* tetap pakai keadaan lama */ }
    return st;
  }

  /* ---------- gerbang untuk modul quran ---------- */
  const Gerbang = {
    aktif: () => !!st.nyala,
    bebas: () => !!(st.pro && st.perangkat_ok !== false),
    get ket() {
      if (!st.nyala) return '';
      if (st.pro) return st.perangkat_ok === false ? 'Pro aktif di perangkat lain' : '';
      return 'khusus Pro';
    },
    /** alat terkunci dipilih: langsung ke layar berlangganan (atau pindah perangkat bila sudah Pro) */
    buka(o) {
      if (st.pro && st.perangkat_ok === false) return tampilAlasan({ alasan: 'perangkat', pindah_sisa: st.pindah_sisa });
      tentangPro(o);
    },
    async izin(k) {
      try {
        const { data, error } = await O.sb.rpc('tulis_alat_pakai', { p_ayat: k, p_perangkat: perangkat });
        if (error) throw error;
        const d = data || {};
        if (typeof d.sisa === 'number') st.sisa = d.sisa;
        if (d.boleh) {
          if (d.pro) { st.pro = true; st.perangkat_ok = true; }
          return true;
        }
        alasan.set(k, d);
        return false;
      } catch (e) {
        alasan.set(k, { alasan: 'galat' });
        return false;
      }
    },
    ditolak(k) {
      const d = alasan.get(k) || {}; alasan.delete(k);
      tampilAlasan(d, k);
    }
  };

  /* ---------- kartu ---------- */
  function toast(teks) {
    if (O && O.toast) return O.toast(teks);
  }
  function kartu(html, o) {
    o = o || {};
    document.querySelectorAll('.ka-kartu').forEach((x) => x.remove());
    pasangGaya();
    const k = document.createElement('div'); k.className = 'ka-kartu'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-live', 'polite');
    k.innerHTML = `${html}<button type="button" class="x" data-ka="tutup" aria-label="Tutup">${ik('tutup')}</button>`;
    const tutup = () => { k.classList.add('keluar'); setTimeout(() => k.remove(), 230); };
    k.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ka]'); if (!b) return;
      if (b.dataset.ka === 'tutup') return tutup();
      if (o.aksi) o.aksi(b.dataset.ka, b, tutup);
    });
    ['pointerdown', 'touchstart'].forEach((t) => k.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    ((O && O.lapisan && O.lapisan()) || document.body).appendChild(k);
    return { el: k, tutup };
  }
  function jarang(jenis, ms) {
    const t = terakhirTampil[jenis] || 0;
    if (Date.now() - t < ms) return false;
    terakhirTampil[jenis] = Date.now(); return true;
  }

  function tampilAlasan(d, k) {
    const a = d.alasan;
    if (a === 'login' || a === 'habis') return tentangPro();
    if (a === 'perangkat') {
      st.pro = true; st.perangkat_ok = false;
      const sisa = typeof d.pindah_sisa === 'number' ? d.pindah_sisa : 3;
      if (!sisa) {
        return kartu(`<div class="lambang">${ik('perangkat')}</div><div class="isi">
            <b class="j">Pro sedang aktif di perangkat lain</b>
            <p>Batas pindah perangkat hari ini (3 kali) sudah habis. Di perangkat ini tinta hitam tetap bebas; coba pindahkan lagi besok.</p>
            <div class="aksi"><button type="button" class="tipis" data-ka="tutup">Mengerti</button></div></div>`);
      }
      return kartu(`<div class="lambang">${ik('perangkat')}</div><div class="isi">
          <b class="j">Pro sedang aktif di perangkat lain</b>
          <p>Satu akun Pro aktif di 1 perangkat dalam satu waktu. Pindahkan ke perangkat ini? Perangkat lain akan kembali ke tinta hitam. Sisa pindah hari ini: <b>${sisa} kali</b>.</p>
          <div class="aksi"><button type="button" class="utama" data-ka="pindah">${ik('perangkat')}Pindahkan ke sini</button><button type="button" class="tipis" data-ka="tutup">Nanti</button></div></div>`,
      { aksi: async (x, b, tutup) => {
        if (x !== 'pindah') return;
        b.disabled = true; b.textContent = 'Memindahkan…';
        try {
          const { data, error } = await O.sb.rpc('tulis_alat_pindah', { p_perangkat: perangkat });
          if (error) throw error;
          if (data && data.ok) { st.perangkat_ok = true; st.pro = true; tutup(); segarQuran(); toast('Pro aktif di perangkat ini. Silakan lanjut menulis.'); }
          else { tutup(); toast(data && data.alasan === 'batas' ? 'Batas pindah perangkat hari ini sudah habis.' : 'Tidak bisa memindahkan perangkat.'); }
        } catch (e) { b.disabled = false; b.innerHTML = `${ik('perangkat')}Pindahkan ke sini`; toast('Gagal memindahkan. Periksa koneksi internet.'); }
      } });
    }
    if (jarang('galat', 15000)) toast('Status Pro tidak bisa diperiksa (periksa koneksi). Sementara memakai tinta hitam.');
  }

  /* ---------- pembayaran QRIS (satu pintu dengan KEKALmindmap: Edge Function km-bayar, produk 'quran') ---------- */
  const HARGA = 19000, HARI = 30;
  const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  const tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const LANJUT = 'kekal-pro-lanjut';        // dibuka lagi setelah kembali dari login Google
  let jenis = '', layar = null, tagihan = null, tCek = 0, tHitung = 0, sibuk = false, proses = false, tProses = 0;

  async function panggil(isi) {
    const kirim = () => O.sb.functions.invoke('km-bayar', { body: Object.assign({ produk: 'quran' }, isi) });
    let { data, error } = await kirim();
    if (error && error.context && error.context.status === 401) {   // sesi tersimpan ditolak server: perbarui sekali, bila gagal → masuk lagi
      const s = await O.sb.auth.refreshSession();
      if (s.data && s.data.session) ({ data, error } = await kirim());
      else if (s.error && (s.error.name === 'AuthRetryableFetchError' || !s.error.status || s.error.status >= 500 || s.error.status === 429)) throw new Error('Login belum bisa diperiksa. Periksa koneksi internet, lalu coba lagi.');
      if (error && error.context && error.context.status === 401) {
        try { await O.sb.auth.signOut({ scope: 'local' }); } catch (e) {}
        await new Promise((r) => setTimeout(r, 50));   // beri waktu mushaf mencatat bahwa akun sudah keluar
        throw new Error('Sesi login Anda sudah berakhir. Masuk lagi untuk melanjutkan.');
      }
    }
    if (error) {
      let g = ''; try { g = (await error.context.json()).galat; } catch (e) {}
      throw new Error(g || 'Server tidak bisa dihubungi. Periksa koneksi internet, lalu coba lagi.');
    }
    return data || {};
  }
  function tutupLayar() { clearInterval(tHitung); if (layar) { const l = layar; layar = null; l.classList.add('keluar'); setTimeout(() => l.remove(), 240); } document.removeEventListener('keydown', tombolEsc, true); }
  function tombolEsc(e) { if (e.key === 'Escape' && layar) { e.stopPropagation(); tutupLayar(); } }

  /** Keterangan & pembelian Pro — syarat ditulis jelas sebelum membayar (akad ijarah). */
  async function tentangPro(o) {
    jenis = (o && o.jenis) || '';
    pasangGaya(); tutupLayar();
    document.querySelectorAll('.ka-kartu').forEach((x) => x.remove());
    layar = document.createElement('div'); layar.className = 'ka-tirai';
    layar.innerHTML = '<div class="ka-bayar" role="dialog" aria-modal="true" aria-label="KEKALQur\'an Pro" tabindex="-1"></div>';
    layar.addEventListener('click', klikLayar);
    ['pointerdown', 'touchstart'].forEach((t) => layar.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    document.addEventListener('keydown', tombolEsc, true);
    ((O && O.lapisan && O.lapisan()) || document.body).appendChild(layar);
    gambar(); layar.firstChild.focus({ preventScroll: true });
    if (!tagihan && !proses && pengguna()) {       // lanjutkan QR yang masih berlaku (mis. setelah halaman dimuat ulang)
      try { const j = await panggil({ aksi: 'cek' }); if (!tagihan && !proses && j.tagihan && j.tagihan.status === 'menunggu') { tagihan = j.tagihan; gambar(); cekBerkala(); } } catch (e) {}
    }
  }

  function gambar(pesan) {
    clearInterval(tHitung);
    if (!layar) return;
    const isi = layar.firstChild, tutup = `<button type="button" class="x" data-kb="tutup" aria-label="Tutup">${ik('tutup')}</button>`;
    const galat = pesan ? `<p class="galat" role="alert">${ik('info')}<span>${esc(pesan)}</span></p>` : '';
    const u = pengguna();
    if (proses) {
      isi.innerHTML = `${tutup}<h2>Menyiapkan QRIS</h2><p>KEKALQur'an Pro ${HARI} hari${u && u.email ? ' · ' + esc(u.email) : ''}</p>
        <div class="kode siap" aria-hidden="true">${QR_SIAP}<i class="pindai"></i></div>
        <div class="maju" role="progressbar" aria-label="Membuat kode QR"><i></i></div>
        <p class="tahap" role="status"><span class="ka-putar" aria-hidden="true"></span><span data-tahap></span></p>`;
      tahapProses(); return;
    }
    if (tagihan && tagihan.status === 'lunas') {
      isi.innerHTML = `${tutup}<h2>Pro sudah aktif</h2><p>Terima kasih. Kuas kaligrafi dan semua warna tinta terbuka${st.sampai ? ` sampai <b>${esc(tanggal(st.sampai))}</b>` : ''}.</p><div class="tombol"><button type="button" class="utama" data-kb="selesai">${ik('kuas')}Mulai menulis</button></div>`;
      return;
    }
    if (tagihan && tagihan.status === 'menunggu') {
      const t = tagihan;
      isi.innerHTML = `${tutup}<h2>Pindai QRIS</h2><p>KEKALQur'an Pro ${esc(t.hari)} hari${u && u.email ? ' · ' + esc(u.email) : ''}</p>
        <div class="kode"><img alt="QRIS pembayaran ${esc(rupiah(t.nominal))}" src="${esc(t.qr_url)}"></div>
        <div class="nominal"><b>${rupiah(t.nominal)}</b><small>${rupiah(t.harga)} dipotong kode unik ${rupiah(t.harga - t.nominal)} agar pembayaran Anda dikenali otomatis. Bayar persis sesuai nominal ini.</small></div>
        <div class="sisa">${ik('jam')}<span>Berlaku <b data-hitung>--:--</b></span></div>
        <p>Pindai dengan DANA, GoPay, OVO, ShopeePay, atau m-banking. Di HP yang sama: simpan QR, lalu pilih gambarnya dari galeri.</p>${galat}
        <div class="tombol"><button type="button" class="utama" data-kb="simpan">${ik('unduh')}Simpan QR</button><button type="button" data-kb="batal">Batalkan</button></div>
        <p class="tunggu">Menunggu pembayaran. Pro menyala otomatis setelah lunas.</p>`;
      const hitung = () => {
        const d = Math.max(0, new Date(t.kedaluwarsa) - Date.now()), x = isi.querySelector('[data-hitung]');
        if (x) x.textContent = String(Math.floor(d / 60000)).padStart(2, '0') + ':' + String(Math.floor(d / 1000) % 60).padStart(2, '0');
        if (!d) { clearInterval(tHitung); tagihan = null; gambar('QR sudah tidak berlaku. Buat QR baru bila belum membayar.'); }
      };
      tHitung = setInterval(hitung, 1000); hitung();
      return;
    }
    const on = !!st.pro;
    const judul = on ? 'KEKALQur\'an Pro' : jenis === 'kaligrafi' ? 'Buka kuas kaligrafi' : jenis === 'warna' ? 'Buka semua warna tinta' : 'KEKALQur\'an Pro';
    isi.innerHTML = `${tutup}<div class="hias" aria-hidden="true">${HIAS}</div>
      <h2>${judul}</h2><p>${on ? 'Terima kasih sudah berlangganan.' : u ? 'Kuas kaligrafi dan tinta berwarna tersedia untuk pelanggan Pro.' : 'Kuas kaligrafi dan tinta berwarna tersedia untuk pelanggan Pro. Masuk dulu, lalu lanjut berlangganan.'}</p>
      <div class="harga"><b>${rupiah(HARGA)}</b><span>untuk ${HARI} hari</span></div>
      <ul><li>${ik('centang')}<span>Kuas kaligrafi di semua ayat</span></li>
        <li>${ik('centang')}<span>Semua warna tinta, termasuk warna pilihan sendiri</span></li>
        <li>${ik('centang')}<span>Ikut menopang fitur gratis KEKALQur'an</span></li></ul>
      ${u ? `<div class="akun"><b>${esc(u.email || '')}</b>${on ? 'Pro aktif sampai ' + esc(tanggal(st.sampai)) : 'Belum berlangganan Pro'}</div>` : ''}${galat}
      <div class="tombol tegak">${u ? `<button type="button" class="utama" data-kb="bayar">${ik('qris')}${on ? `Perpanjang ${HARI} hari` : 'Berlangganan dengan QRIS'}</button>` : `<button type="button" class="utama google" data-kb="google"><span class="putih">${LOGO_G}</span>Masuk dengan Google</button>`}
        <button type="button" class="tipis" data-kb="tutup">${on ? 'Tutup' : 'Lanjut dengan tinta hitam'}</button></div>
      <p class="syarat">Prabayar, tanpa perpanjangan otomatis dan tanpa denda. 1 akun aktif di 1 perangkat; pindah perangkat maksimal 3 kali per hari. Terpisah dari langganan KEKALmindmap.</p>`;
  }
  /** kode QR contoh yang bergelombang selama QR asli dibuat (bukan kode yang bisa dipindai) */
  const QR_SIAP = (() => {
    const N = 21, sudut = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    let baris = '', n = 7;
    for (let y = 0; y < N; y++) {
      let d = '';
      for (let x = 0; x < N; x++) { n = (n * 73 + 41) % 1009; if (!sudut(x, y) && n % 100 < 48) d += `M${x} ${y}h1v1h-1z`; }
      baris += `<path d="${d}" style="animation-delay:${(y * 0.07).toFixed(2)}s"/>`;
    }
    const mata = (x, y) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
    return `<svg viewBox="0 0 21 21" fill="#2b2118" shape-rendering="crispEdges"><g class="gelombang">${baris}</g><g opacity=".5">${mata(0, 0)}${mata(14, 0)}${mata(0, 14)}</g></svg>`;
  })();
  let mulaiProses = 0;
  function tahapProses() {
    clearTimeout(tProses);
    const x = layar && layar.querySelector('[data-tahap]'); if (!x || !proses) return;
    const d = (Date.now() - mulaiProses) / 1000;
    x.textContent = d < 2 ? 'Menghubungi layanan pembayaran…' : d < 7 ? 'Membuat kode QR untuk Anda…' : d < 16 ? 'Hampir selesai, mohon tunggu…' : 'Koneksi agak lambat. Masih diproses, jangan tutup halaman.';
    tProses = setTimeout(tahapProses, 500);
  }
  const batasWaktu = (janji, ms, pesan) => Promise.race([janji, new Promise((ok, gagal) => setTimeout(() => gagal(new Error(pesan)), ms))]);
  /** tunggu gambar QR termuat agar kotaknya tidak kosong; bila gagal/lambat tetap lanjut */
  const muatGambar = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; setTimeout(ok, 8000); i.src = src; });
  async function buatTagihan() {
    if (proses) return;
    proses = true; mulaiProses = Date.now(); gambar();
    let galat = '';
    try {
      const t = (await batasWaktu(panggil({ aksi: 'buat' }), 45000, 'Server terlalu lama menjawab. Coba lagi.')).tagihan;
      if (!t || !t.qr_url) throw new Error('QRIS belum bisa dibuat. Coba lagi sebentar.');
      await muatGambar(t.qr_url); tagihan = t;
    } catch (x) { galat = (x && x.message) || 'Terjadi kesalahan. Coba lagi.'; }
    proses = false; clearTimeout(tProses);
    gambar(galat); cekBerkala();
  }

  /** goresan kaligrafi berwarna di kepala kartu */
  const HIAS = (() => {
    const g = (x, w) => `<path transform="translate(${x} 0)" fill="${w}" d="M3 41C1 27 9 11 23 5c3-1 6 1 5 4C21 15 14 24 13 35c0 6 5 7 11 3 2-1 4 1 2 3C18 50 5 51 3 41z"/>`;
    return `<svg viewBox="0 0 190 54">${g(0, '#141009')}${g(40, '#0f766e')}${g(80, '#c2742a')}${g(120, '#a8324a')}${g(160, '#3d5fa8')}</svg>`;
  })();

  function cekBerkala() {
    clearTimeout(tCek);
    if (!tagihan || tagihan.status !== 'menunggu') return;
    tCek = setTimeout(async () => {
      const id = tagihan && tagihan.id;
      if (!id) return;
      try {
        const j = await panggil({ aksi: 'cek', id });
        if (tagihan && tagihan.id === id && j.tagihan && j.tagihan.status !== 'menunggu') {
          if (j.tagihan.status === 'lunas') {
            tagihan = j.tagihan; st.pro = true; st.sampai = j.aktif_sampai;
            await segarSemua();
            if (layar) gambar(); else { tagihan = null; toast('Pembayaran diterima. Pro sudah aktif.'); }
          } else { tagihan = null; gambar('QR sudah tidak berlaku. Buat QR baru bila belum membayar.'); }
          return;
        }
      } catch (e) {}
      cekBerkala();
    }, document.hidden ? 15000 : 4000);
  }

  async function klikLayar(e) {
    if (e.target === layar) return tutupLayar();
    const b = e.target.closest('[data-kb]'); if (!b) return;
    const a = b.dataset.kb;
    if (a === 'tutup') { if (tagihan && tagihan.status === 'lunas') tagihan = null; return tutupLayar(); }
    if (a === 'selesai') { tagihan = null; return tutupLayar(); }
    if (a === 'simpan') return simpanQr();
    if (a === 'bayar') return buatTagihan();
    if (sibuk) return;
    sibuk = true; b.disabled = true;
    try {
      if (a === 'google') { b.innerHTML = '<span class="ka-putar" aria-hidden="true"></span>Membuka Google…'; try { sessionStorage.setItem(LANJUT, JSON.stringify({ t: Date.now(), jenis })); } catch (x) {} await O.masukGoogle(); }
      else if (a === 'batal') { const id = tagihan.id; tagihan = null; clearTimeout(tCek); gambar(); panggil({ aksi: 'batal', id }).catch(() => {}); }
    } catch (x) { gambar((x && x.message) || 'Terjadi kesalahan. Coba lagi.'); }
    finally { sibuk = false; b.disabled = false; }
  }
  async function simpanQr() {
    const t = tagihan; if (!t) return;
    const nama = 'QRIS-KEKALQuran-' + t.nominal + '.png';
    try {
      const blob = await (await fetch(t.qr_url, { mode: 'cors' })).blob();
      const f = new File([blob], nama, { type: blob.type || 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f] }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    } catch (e) { if (e && e.name === 'AbortError') return; window.open(t.qr_url, '_blank', 'noopener'); }
  }

  /** kembali dari login Google: langsung lanjut ke layar berlangganan */
  function lanjutkan() {
    const u = pengguna(); if (!u || !st.nyala) return;
    let d = null; try { d = JSON.parse(sessionStorage.getItem(LANJUT) || 'null'); if (d) sessionStorage.removeItem(LANJUT); } catch (e) {}
    if (!d || Date.now() - d.t > 15 * 6e4) return;
    if (st.pro) return toast('Pro sudah aktif di akun ini.');
    tentangPro({ jenis: d.jenis });
  }

  /** Pelanggan diingatkan sekali sehari mulai 3 hari sebelum masa aktif habis. */
  function ingatkanHabis() {
    if (!st.pro || !st.sampai || layar) return;
    const sisa = new Date(st.sampai) - Date.now(), hari = new Date().toDateString();
    if (sisa <= 0 || sisa > 3 * 864e5) return;
    try { if (localStorage.getItem('kekal-pro-ingat') === hari) return; localStorage.setItem('kekal-pro-ingat', hari); } catch (e) { return; }
    kartu(`<div class="lambang">${ik('jam')}</div><div class="isi"><b class="j">Pro berakhir ${esc(tanggal(st.sampai))}</b><p>Bila diperpanjang sekarang, sisa hari yang masih berjalan tidak hilang.</p>
        <div class="aksi"><button type="button" class="utama" data-ka="pro">${ik('qris')}Perpanjang</button><button type="button" class="tipis" data-ka="tutup">Nanti</button></div></div>`,
    { aksi: (x, b, tutup) => { if (x === 'pro') { tutup(); tentangPro(); } } });
  }

  /* ---------- realtime: Pro dipindahkan di perangkat lain ---------- */
  function pasangKanal() {
    const u = pengguna();
    const uid = u && st.pro ? u.id : null;
    if (uid === uidKanal) return;
    if (kanal) { try { O.sb.removeChannel(kanal); } catch (e) {} kanal = null; }
    uidKanal = uid;
    if (!uid || !O.sb.channel) return;
    kanal = O.sb.channel('alat-perangkat-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pro_perangkat', filter: 'user_id=eq.' + uid }, (p) => {
        const baru = p && p.new && p.new.perangkat;
        if (!baru) return;
        const ok = baru === perangkat;
        if (ok === (st.perangkat_ok !== false)) return;
        st.perangkat_ok = ok; segarQuran();
        if (!ok) toast('Pro dipindahkan ke perangkat lain. Di sini kembali ke tinta hitam.');
      })
      .subscribe();
  }

  async function segarSemua() {
    await muatStatus();
    segarQuran();
    pasangKanal();
    lanjutkan();
    ingatkanHabis();
  }

  function pasang(o) {
    O = o || {};
    if (!O.sb) return;
    window.KekalGerbangAlat = Gerbang;
    segarSemua();
    try { O.sb.auth.onAuthStateChange(() => { setTimeout(segarSemua, 0); }); } catch (e) {}
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st.nyala) segarSemua(); });
  }

  window.KekalAlatTulis = { versi: '1.0.3', pasang, tentangPro, status: () => Object.assign({}, st), perangkat: () => perangkat };
})();
