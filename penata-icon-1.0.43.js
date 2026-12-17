/*! KEKAL Studio - Penata Icon v1.0.43 | dimuat saat tombol Penata Icon diklik */
  /* ==========================================================================
   * PENATA IKON (KEKAL DESIGNER) — modal untuk Admin Control Panel
   * Pemakaian: KekalArranger.open({ id, folderUrl, count, title, designer, judul, keyword, adobeInfo, onAdobeUpload })
   * Membaca SVG dari folder Drive proyek lewat Apps Script (aksi "list_svg").
   * ========================================================================== */
  window.KekalArranger = (function () {
    'use strict';

    /* =====================================================================
     * 1. KONSTANTA
     * ===================================================================== */
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const XLINK_NS = 'http://www.w3.org/1999/xlink';
    const XML_NS = 'http://www.w3.org/XML/1998/namespace';

    const COUNT_OPTIONS = [
      { count: 3, grid: '1 baris' },
      { count: 6, grid: '2 baris' },
      { count: 9, grid: '3 baris' },
      { count: 12, grid: '3 × 4' }
    ];
    const SETTING_LIMITS = { width: [10, 5000], gap: [0, 5000], padding: [0, 5000] };
    const EXPORT_SCALES = [1, 2, 4, 5, 10];
    const STOCK_MP = { min: 4, target: 4.2, max: 25 }; // syarat artwork Shutterstock (megapiksel)
    const OPACITY_DECL = /(?:^|[\s;{])(?:fill-|stroke-)?opacity\s*:\s*([\d.]+%?)/gi;
    const WARN = {
      text: 'mengandung teks — ubah ke outline',
      image: 'mengandung gambar raster — tidak didukung EPS 10',
      gradient: 'memakai gradient — ganti dengan warna solid agar aman untuk EPS 10',
      opacity: 'memakai transparansi (opacity) — EPS 10 tidak mendukung transparansi',
      effect: 'memakai mask/filter — tidak didukung EPS 10'
    };
    const STRIP_TAGS = new Set(['script', 'foreignObject', 'metadata', 'title', 'desc']);
    const ROOT_ATTR_SKIP = new Set(['width', 'height', 'viewBox', 'x', 'y', 'id', 'version',
      'baseProfile', 'preserveAspectRatio', 'enable-background', 'overflow']);

    const ICONS = {
      squares: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
      upload: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5',
      download: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3',
      trash: 'M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0',
      close: 'M6 18L18 6M6 6l12 12',
      chat: 'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
      refresh: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
      adjust: 'M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75',
      eye: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
      cursor: 'M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59',
      warning: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
      check: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      plus: 'M12 4.5v15m7.5-7.5h-15',
      lasso: 'M12 4.5c4.556 0 8.25 2.183 8.25 4.875S16.556 14.25 12 14.25c-1.27 0-2.473-.17-3.548-.473M7.5 13.6C5.25 12.75 3.75 11.15 3.75 9.375 3.75 6.683 7.444 4.5 12 4.5M7.5 13.6a1.5 1.5 0 10-.001 3 1.5 1.5 0 00.001-3zm0 3c0 1.8 1.05 3 3 3.9',
      shuffle: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
      folder: 'M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z',
      search: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z',
      crop: 'M6.75 2.25v13.5a1.5 1.5 0 001.5 1.5h13.5M2.25 6.75h13.5a1.5 1.5 0 011.5 1.5v13.5',
      outline: 'M4.5 4.5h15v15h-15zM8 8h8v8H8z',
      anchors: 'M3.75 3.75h3v3h-3zM17.25 3.75h3v3h-3zM3.75 17.25h3v3h-3zM17.25 17.25h3v3h-3zM6.75 5.25h10.5M6.75 18.75h10.5M5.25 6.75v10.5M18.75 6.75v10.5',
      minus: 'M19.5 12h-15',
      eyedropper: 'M14.25 6.75l3 3M16.5 3.75a2.121 2.121 0 013 3l-2.25 2.25-3-3 2.25-2.25zM14.25 6.75l-8.5 8.5-.75 3.75 3.75-.75 8.5-8.5',
      chevronLeft: 'M15.75 19.5L8.25 12l7.5-7.5',
      chevronRight: 'M8.25 4.5l7.5 7.5-7.5 7.5',
      chevronDown: 'M19.5 8.25l-7.5 7.5-7.5-7.5',
      undo: 'M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3',
      shapes: 'M3.75 3.75h10.5v10.5H3.75zM9.75 9.75h10.5v10.5H9.75z',
      fsIn: 'M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15',
      fsOut: 'M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25',
      sidebar: 'M3.75 5.25A1.5 1.5 0 015.25 3.75h13.5a1.5 1.5 0 011.5 1.5v13.5a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5V5.25zM9 3.75v16.5',
      pen: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z',
      redo: 'M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3',
      swatch: 'M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z',
      external: 'M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25',
      eyeSlash: 'M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88',
      copy: 'M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75',
      group: 'M3 3h4M3 3v4M21 3h-4M21 3v4M3 21h4M3 21v-4M21 21h-4M21 21v-4M7.5 7.5h6v6h-6zM10.5 10.5h6v6h-6z',
      marquee: 'M4 4h3M10 4h4M17 4h3v3M20 10v4M20 17v3h-3M14 20h-4M7 20H4v-3M4 14v-4M4 7V4',
    };

    const STYLES = `
      #kd-modal .kd-sec-title { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: #31353B; }
      #kd-modal .kd-sec-chev svg { transition: transform .15s; }
      #kd-modal .kd-sec.kd-collapsed .kd-sec-body { display: none; }
      #kd-modal .kd-sec.kd-collapsed .kd-sec-chev svg { transform: rotate(-90deg); }
      #kd-modal .kd-lbl { font-size: 11px; font-weight: 600; color: #6D7588; margin-bottom: 6px; }
      #kd-modal .kd-info { display: inline-grid; place-items: center; width: 13px; height: 13px; border-radius: 50%; border: 1px solid #BFC9D9; font: 700 9px/1 sans-serif; color: #6D7588; vertical-align: 1px; cursor: help; }
      #kd-modal .kd-nav-btn { flex-direction: column; align-items: center; gap: 2px; padding: 7px 2px; border-radius: 10px; color: #6D7588; font-size: 10px; font-weight: 600; line-height: 1.1; }
      #kd-modal .kd-nav-btn:hover { background: #F3F4F5; color: #31353B; }
      #kd-modal .kd-nav-btn[aria-current="true"] { background: #EFF6FF; color: #1D4ED8; }
      #kd-modal .kd-hint-line { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
      #kd-modal .kd-pal-strip { display: flex; height: 30px; border-radius: 10px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
      #kd-modal .kd-pal-sw { flex: 1; min-width: 0; border: 0; cursor: grab; transition: flex-grow .12s, transform .12s; position: relative; }
      #kd-modal .kd-pal-sw:hover { flex-grow: 1.35; }
      #kd-modal .kd-pal-sw[aria-pressed="true"] { flex-grow: 1.5; box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #2563EB; }
      #kd-modal .kd-pal-sw.kd-drag-from { opacity: .35; }
      #kd-modal .kd-pal-sw.kd-drag-over { transform: scaleY(1.12); box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #31353B; }
      #kd-modal .kd-var-tabs { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid #E4E7EB; margin-bottom: 6px; }
      #kd-modal .kd-var-tabs::-webkit-scrollbar { display: none; }
      #kd-modal .kd-var-tab { flex: none; padding: 4px 7px 5px; font-size: 11px; font-weight: 600; color: #6D7588; border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; }
      #kd-modal .kd-var-tab:hover { color: #31353B; }
      #kd-modal .kd-var-tab[aria-selected="true"] { color: #1D4ED8; border-bottom-color: #2563EB; }
      #kd-modal .kd-var-grid { display: grid; grid-template-columns: 50px repeat(5, minmax(0, 1fr)); border-radius: 10px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
      #kd-modal .kd-var-lbl { display: flex; align-items: center; justify-content: flex-end; padding-right: 5px; height: 22px; font-size: 9.5px; font-weight: 700; color: #6D7588; background: #F8FAFC; border: 0; white-space: nowrap; overflow: hidden; }
      #kd-modal button.kd-var-lbl:hover { color: #1D4ED8; background: #EFF6FF; }
      #kd-modal .kd-var-lbl.base { color: #31353B; }
      #kd-modal .kd-var-cell { height: 22px; border: 0; padding: 0; font: 600 9px/22px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: -.2px; text-align: center; overflow: hidden; white-space: nowrap; color: transparent; }
      #kd-modal .kd-var-cell:hover, #kd-modal .kd-var-cell.on, #kd-modal .kd-var-row-base .kd-var-cell { color: var(--kd-var-ink); }
      #kd-modal button.kd-var-cell { cursor: pointer; }
      #kd-modal button.kd-var-cell:hover { position: relative; z-index: 1; box-shadow: inset 0 0 0 2px #fff, 0 0 0 2px #31353B; }
      #kd-modal .kd-var-cell.on { position: relative; box-shadow: inset 0 0 0 2px #fff, inset 0 0 0 4px #2563EB; }
      #kd-modal .kd-var-row-base > * { border-top: 1px solid rgba(255,255,255,.9); border-bottom: 1px solid rgba(255,255,255,.9); }
      #kd-modal [data-color-row].kd-drop-ok, #kd-modal [data-item-row].kd-drop-ok { outline: 2px dashed #2563EB; outline-offset: 1px; }
      #kd-modal .kd-cs[draggable="true"] { cursor: grab; }
      #kd-modal .kd-cs.kd-drag-from { opacity: .35; }
      #kd-modal .kd-cs.kd-drag-over { flex-grow: 1.6; box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #31353B; }
      #kd-modal .kd-gaya { display: inline-flex; flex: none; }
      #kd-modal .kd-gaya i { width: 16px; height: 16px; flex: none; border-radius: 50%; box-shadow: 0 0 0 2px #fff, inset 0 0 0 1px rgba(0,0,0,.12); margin-left: -4px; }
      #kd-modal .kd-gaya i:first-child { margin-left: 0; }
      #kd-modal .kd-cs.dim { opacity: .28; }
      #kd-modal .kd-cs.dim:hover { opacity: .7; }
      #kd-modal .kd-cstrip { display: flex; flex-wrap: wrap; min-height: 30px; border-radius: 10px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
      #kd-modal .kd-cs { flex: 1 1 26px; min-width: 26px; height: 30px; border: 0; cursor: pointer; position: relative; transition: flex-grow .12s; box-shadow: inset 0 0 0 .5px rgba(0,0,0,.08); }
      #kd-modal .kd-cs:hover { flex-grow: 1.35; }
      #kd-modal .kd-cs.on { flex-grow: 1.6; box-shadow: inset 0 0 0 3px #fff, inset 0 0 0 5px #2563EB; }
      #kd-modal .kd-cs i { position: absolute; top: 4px; right: 4px; width: 6px; height: 6px; border-radius: 50%; background: #2563EB; box-shadow: 0 0 0 1.5px #fff; }
      #kd-inspect .kd-info { display: inline-grid; place-items: center; width: 13px; height: 13px; border-radius: 50%; border: 1px solid #BFC9D9; font: 700 9px/1 sans-serif; color: #6D7588; vertical-align: 1px; cursor: help; }
      #kd-inspect .kd-info-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: #6D7588; cursor: help; }
      #kd-inspect #kd-ins-pickhint { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      @media (min-width: 640px) { #kd-inspect.kd-ins-dockmin #kd-ins-panel { display: none !important; } }
      #kd-ins-view.kd-ins-drawing, #kd-ins-view.kd-ins-drawing svg { cursor: crosshair; }
      #kd-modal.kd-fs { padding: 0 !important; background: #0F172A; -webkit-backdrop-filter: none; backdrop-filter: none; }
      #kd-modal.kd-fs > [role="dialog"] { max-width: none !important; height: 100% !important; border-radius: 0 !important; box-shadow: none !important; }
      #kd-modal.kd-fs #kd-inspect { padding: 0 !important; }
      #kd-modal.kd-fs #kd-inspect > [role="dialog"] { max-width: none !important; height: 100% !important; border-radius: 0 !important; }
      #kd-modal [data-fs][aria-pressed="true"] { color: #2563EB; background: #EFF6FF; }
      @media (min-width: 1024px) {
        #kd-modal .kd-stage .kd-canvas { width: 100%; height: 100%; max-height: none; }
        #kd-modal.kd-ui-min [data-ui-panel] { display: none !important; }
      }
      #kd-modal .kd-canvas { display: block; width: 100%; height: auto; max-height: 60vh; touch-action: pan-y; user-select: none; overflow: visible; }
      #kd-modal .kd-item, #kd-modal .kd-rotate-handle, #kd-modal .kd-rotate-reset, #kd-modal .kd-flip-h, #kd-modal .kd-flip-v { touch-action: none; }
      @media (max-width: 639px) {
        #kd-modal .kd-canvas { max-height: 70vh; }
        #kd-modal input[type=text], #kd-modal input[type=number], #kd-modal select { font-size: 16px; } /* cegah zoom otomatis iOS */
      }
      #kd-modal .kd-rotate-handle { cursor: grab; }
      #kd-modal .kd-rotate-handle:active { cursor: grabbing; }
      #kd-modal .kd-rotate-reset { cursor: pointer; }
      #kd-modal .kd-flip-h, #kd-modal .kd-flip-v { cursor: pointer; }
      #kd-modal .kd-item.is-rotating { transition: none; }
      #kd-modal .kd-item { cursor: grab; transition: transform .28s cubic-bezier(.2, .8, .2, 1); }
      #kd-modal .kd-item:hover > rect:first-child { fill: rgba(37, 99, 235, 0.06); }
      #kd-modal svg [stroke="#2563EB"][stroke-dasharray], #kd-modal svg [stroke="#2563EB"][fill-opacity] { filter: drop-shadow(0 0 1px rgba(255, 255, 255, .95)); }
      #kd-modal .kd-item.is-dragging { cursor: grabbing; transition: none; filter: drop-shadow(0 6px 10px rgba(49, 53, 59, .25)); }
      #kd-modal .kd-static .kd-item { transition: none; }
      /* Mode outline (seperti Outline di Illustrator): hanya garis tipis, tanpa isi warna */
      #kd-modal .kd-outline .kd-item > g, #kd-modal .kd-outline .kd-item > g *,
      #kd-modal .kd-outline .kd-ins-art, #kd-modal .kd-outline .kd-ins-art * {
        fill: none !important; stroke: var(--kd-outline, #31353B) !important; stroke-width: 1px !important;
        stroke-dasharray: none !important; opacity: 1 !important; stroke-opacity: 1 !important;
        vector-effect: non-scaling-stroke !important; clip-path: none !important; mask: none !important; filter: none !important;
      }
      #kd-modal .kd-pal-picking [data-color-row] { cursor: copy; transition: box-shadow .15s; }
      #kd-modal .kd-pal-picking [data-color-row] *, #kd-modal .kd-pal-picking [data-item-row] * { pointer-events: none; }
      #kd-modal .kd-pal-picking [data-color-row] [data-action] { pointer-events: auto; }
      #kd-modal .kd-pal-picking [data-color-row]:hover { box-shadow: 0 0 0 2px #2563EB; }
      #kd-modal .kd-pipette .kd-item, #kd-modal .kd-pipette .kd-item * { cursor: crosshair !important; }
      #kd-modal #kd-ins-view { touch-action: none; cursor: grab; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
      #kd-modal #kd-ins-view.is-panning { cursor: grabbing; }
      #kd-modal #kd-ins-view.kd-ins-picking, #kd-modal #kd-ins-view.kd-ins-picking.is-panning { cursor: crosshair; }
      #kd-modal .kd-sb-region { fill: transparent; stroke: #2563EB; stroke-width: 1px; vector-effect: non-scaling-stroke; pointer-events: all; cursor: pointer; }
      #kd-modal .kd-sb-region:hover { fill: rgba(37, 99, 235, 0.22); stroke-width: 2px; }
      #kd-modal .kd-sb-region.kd-sb-on { fill: rgba(37, 99, 235, 0.4); stroke-width: 2px; }
      #kd-modal .kd-sb-del .kd-sb-region:hover { fill: rgba(239, 20, 74, 0.22); stroke: #EF144A; }
      #kd-modal .kd-sb-del .kd-sb-region.kd-sb-on { fill: rgba(239, 20, 74, 0.4); stroke: #EF144A; stroke-dasharray: 4 3; }
      #kd-modal #kd-ins-view svg { display: block; width: 100%; height: 100%; }
      #kd-modal .kd-checker {
        background-color: #fff;
        background-image: linear-gradient(45deg, #EEF0F2 25%, transparent 25%), linear-gradient(-45deg, #EEF0F2 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, #EEF0F2 75%), linear-gradient(-45deg, transparent 75%, #EEF0F2 75%);
        background-size: 12px 12px;
        background-position: 0 0, 0 6px, 6px -6px, -6px 0;
      }
      #kd-modal input[type=number]::-webkit-outer-spin-button,
      #kd-modal input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
      #kd-modal input[type=number] { -moz-appearance: textfield; }
      #kd-modal .kd-bar-indeterminate { position: relative; overflow: hidden; }
      #kd-modal .kd-bar-indeterminate::after {
        content: ''; position: absolute; top: 0; bottom: 0; left: 0; width: 40%; border-radius: inherit; background: #2563EB;
        animation: kd-slide 1.1s ease-in-out infinite;
      }
      @keyframes kd-slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
      @media (prefers-reduced-motion: reduce) { #kd-modal .kd-bar-indeterminate::after { animation: none; } }
      #kd-modal .kd-rename-todo { background: #F59E0B; color: #fff; border: 1px solid #D97706; animation: kd-rename-pulse 1.4s ease-in-out infinite; }
      #kd-modal .kd-rename-todo:hover { background: #D97706; }
      #kd-modal .kd-rename-todo .kd-rename-tag { background: #fff; color: #B45309; }
      #kd-modal .kd-rename-done { background: #ECFDF5; color: #047857; border: 1px solid #6EE7B7; }
      #kd-modal .kd-rename-done:hover { background: #D1FAE5; }
      #kd-modal .kd-rename-done .kd-rename-tag { background: #10B981; color: #fff; }
      #kd-modal .kd-rename-todo:disabled, #kd-modal .kd-rename-done:disabled { opacity: .5; cursor: not-allowed; animation: none; }
      @keyframes kd-rename-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, .75); } 50% { box-shadow: 0 0 0 7px rgba(245, 158, 11, 0); } }
      #kd-modal .kd-send-flash { animation: kd-send-flash .8s ease-in-out 3; }
      @keyframes kd-send-flash { 0%, 100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, .7); } 50% { box-shadow: 0 0 0 8px rgba(37, 99, 235, 0); } }
      @media (prefers-reduced-motion: reduce) { #kd-modal .kd-rename-todo, #kd-modal .kd-send-flash { animation: none; } }
      /* ===== Tema gelap (kelas kl-dark di <html>, diatur dashboard). Pratinjau icon (.kd-checker, kanvas) tetap terang. ===== */
      @media screen {
        html.kl-dark:not(.kl-guest) #kd-modal .kd-sec-title { color: #e2e8f0; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-lbl, html.kl-dark:not(.kl-guest) #kd-modal .kd-info, html.kl-dark:not(.kl-guest) #kd-inspect .kd-info, html.kl-dark:not(.kl-guest) #kd-inspect .kd-info-chip { color: #94a3b8; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-info, html.kl-dark:not(.kl-guest) #kd-inspect .kd-info { border-color: #475569; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-nav-btn { color: #94a3b8; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-nav-btn:hover { background: #1c2a40; color: #f1f5f9; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-nav-btn[aria-current="true"] { background: rgba(59,130,246,.2); color: #93c5fd; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-tabs { border-bottom-color: #26344b; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-tab { color: #94a3b8; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-tab:hover { color: #f1f5f9; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-tab[aria-selected="true"] { color: #93c5fd; border-bottom-color: #60a5fa; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-lbl { background: #0f1829; color: #94a3b8; }
        html.kl-dark:not(.kl-guest) #kd-modal button.kd-var-lbl:hover { background: rgba(59,130,246,.2); color: #93c5fd; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-var-lbl.base { color: #e2e8f0; }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-gaya i { box-shadow: 0 0 0 2px #131d30, inset 0 0 0 1px rgba(255,255,255,.15); }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-pal-strip, html.kl-dark:not(.kl-guest) #kd-modal .kd-cstrip, html.kl-dark:not(.kl-guest) #kd-modal .kd-var-grid { box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-rename-done { background: rgba(16,185,129,.15); color: #6ee7b7; border-color: rgba(16,185,129,.45); }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-rename-done:hover { background: rgba(16,185,129,.25); }
        html.kl-dark:not(.kl-guest) #kd-modal [data-fs][aria-pressed="true"] { color: #93c5fd; background: rgba(59,130,246,.2); }
        html.kl-dark:not(.kl-guest) #kd-modal .kd-checker { box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); }
        html.kl-dark:not(.kl-guest) #kd-modal input[type=number], html.kl-dark:not(.kl-guest) #kd-modal input[type=text], html.kl-dark:not(.kl-guest) #kd-modal input[type=search], html.kl-dark:not(.kl-guest) #kd-modal select, html.kl-dark:not(.kl-guest) #kd-modal textarea { background-color: #0f1829; color: #e2e8f0; }
        html.kl-dark:not(.kl-guest) #kd-cpop { background: #131d30 !important; border-color: #26344b !important; color: #e2e8f0 !important; box-shadow: 0 16px 40px rgba(0,0,0,.55) !important; }
        html.kl-dark:not(.kl-guest) #kd-cpop .cp-pip, html.kl-dark:not(.kl-guest) #kd-cpop input { background: #0f1829 !important; border-color: #26344b !important; color: #e2e8f0 !important; }
        html.kl-dark:not(.kl-guest) #kd-cpop .cp-pip:hover { background: #1c2a40 !important; }
        html.kl-dark:not(.kl-guest) #kd-cpop .cp-s i { background: #131d30 !important; border-color: #26344b !important; color: #e2e8f0 !important; }
      }
    `;

    const CLS = {
      card: 'bg-white rounded-2xl shadow-kd-card p-4 sm:p-5',
      cardTitle: 'flex items-center gap-2 text-[15px] font-bold text-kd-ink',
      step: 'w-6 h-6 shrink-0 rounded-full bg-kd-brand text-white text-xs font-bold grid place-items-center',
      btnPrimary: 'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-kd-brand text-white font-bold text-sm hover:bg-kd-brand-dark disabled:bg-[#BFC9D9] disabled:cursor-not-allowed transition-colors',
      btnOutline: 'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-kd-brand text-kd-brand font-bold text-sm hover:bg-kd-brand-light disabled:border-[#BFC9D9] disabled:text-[#BFC9D9] disabled:cursor-not-allowed transition-colors',
      input: 'w-full h-10 rounded-lg border border-kd-line pl-3 pr-9 text-sm font-semibold text-kd-ink outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20 transition',
      chip: 'inline-flex items-center gap-1 rounded-full bg-kd-surface px-2.5 py-1 text-xs font-semibold text-kd-muted'
    };

    /* =====================================================================
     * 2. STATE
     * ===================================================================== */
    const state = {
      count: 6,
      settings: { width: 100, gap: 50, padding: 50, trim: true, scale: 'auto' },
      items: [],       // aset SVG yang dimuat (urutan array = urutan slot)
      layout: null,    // hasil Layout.compute() untuk urutan saat ini
      project: null,   // { id, folderUrl, title, designer } dari baris tabel
      selectedId: null, // ikon yang sedang dipilih untuk dirotasi
      multi: [],        // ikon terpilih sekaligus (≥ 2) lewat "Pilih beberapa" / Shift+klik
      multiMode: false, // mode "Pilih beberapa": klik ikon = tambah / kurangi pilihan
      drive: { status: 'idle' },
      mode: 'admin',          // 'admin' = ekspor microstock, 'designer' = kirim ke Drive
      background: 'checker',  // warna latar pratinjau (hanya tampilan, tidak ikut file)
      bgExport: false,        // admin: latar pratinjau (warna) ikut ke file ekspor SVG/EPS
      dz: { namedOrder: null, sending: false, revising: null, progress: null, open: false }, // status kirim ke Drive (desainer; admin lewat kartu lipat)
      outline: false,         // mode outline di kanvas pratinjau (hanya tampilan)
      colors: {}              // warna yang diubah: { '#asli': '#baru' } — berlaku ke semua ikon
    };

    const activeItems = () => state.items.slice(0, state.count);
    /** Id ikon terpilih: beberapa (Pilih beberapa) atau satu ikon (klik biasa). */
    const selectedIds = () => {
      const ids = new Set(activeItems().map((it) => it.id));
      const multi = (state.multi || []).filter((id) => ids.has(id));
      if (multi.length) return multi;
      return ids.has(state.selectedId) ? [state.selectedId] : [];
    };
    const inactiveItems = () => state.items.slice(state.count);

    /* =====================================================================
     * 3. UTILITAS
     * ===================================================================== */
    const $ = (selector, ctx = document) => ctx.querySelector(selector);
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const round = (n, digits = 3) => {
      const f = Math.pow(10, digits);
      return Math.round(n * f) / f;
    };
    const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
    const slug = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'kekal-designer';
    const fileBase = () => `${slug(state.project && state.project.title)}-${state.count}-ikon`;
    const hasDriveFolder = (url) => /^https?:\/\//i.test(url || '') && /[-\w]{25,}/.test(url);

    /** Sudut dibulatkan ke derajat bulat dalam rentang -179..180. */
    const normalizeAngle = (angle) => {
      const a = Math.round((((angle % 360) + 540) % 360) - 180);
      return a === -180 ? 180 : a + 0;
    };
    /** Shift = kelipatan 15°; tanpa Shift menempel ke 0/90/180 bila selisihnya ≤ 3°. */
    const snapAngle = (angle, coarse) => {
      const a = normalizeAngle(angle);
      if (coarse) return normalizeAngle(Math.round(a / 15) * 15);
      const right = Math.round(a / 90) * 90;
      return Math.abs(a - right) <= 3 ? normalizeAngle(right) : a;
    };

    /** Dialog konfirmasi milik template (dinaikkan di atas modal), cadangan: window.confirm. */
    async function confirmDialog(title, message) {
      if (typeof showModalConfirm !== 'function') return window.confirm(`${title}\n\n${message}`);
      const dialog = document.getElementById('modal-custom-dialog');
      const previousZ = dialog ? dialog.style.zIndex : '';
      if (dialog) dialog.style.zIndex = '90';
      try {
        return await showModalConfirm(title, message);
      } finally {
        if (dialog) dialog.style.zIndex = previousZ;
      }
    }

    /** Jumlah paket dari kolom Nilai: pakai jika valid (3/6/9/12), jika tidak ambil opsi terdekat di bawahnya. */
    const pickCount = (target) => {
      const options = COUNT_OPTIONS.map((o) => o.count);
      if (options.includes(target)) return target;
      const below = options.filter((c) => c <= target);
      return below.length ? below[below.length - 1] : options[0];
    };

    /** Salinan array dengan elemen di `from` dipindah ke `to` (elemen lain bergeser). */
    const moveIndex = (arr, from, to) => {
      const copy = arr.slice();
      copy.splice(to, 0, copy.splice(from, 1)[0]);
      return copy;
    };
    /** Fisher–Yates: salinan array dengan urutan acak. */
    const shuffled = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const icon = (name, cls = 'w-5 h-5') =>
      `<svg class="${cls}" xmlns="${SVG_NS}" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${ICONS[name]}"/></svg>`;

    /** Warna garis outline yang kontras dengan latar (putih di latar gelap). */
    function outlineInk(bg) {
      const m = /^#([0-9a-f]{6})$/i.exec(bg || '');
      if (!m) return '#31353B';
      const n = parseInt(m[1], 16);
      const lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
      return lum < 110 ? '#FFFFFF' : '#31353B';
    }

    function svgEl(doc, tag, attrs = {}) {
      const el = doc.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      return el;
    }

    /* =====================================================================
     * 4. SVG ASSET — baca, bersihkan, dan isolasi file SVG
     * ===================================================================== */
    const SvgAsset = (() => {
      let sequence = 0;

      function parseViewBox(root) {
        const vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) {
          return { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
        }
        const w = parseFloat(root.getAttribute('width'));
        const h = parseFloat(root.getAttribute('height'));
        return { x: 0, y: 0, w: w > 0 ? w : 100, h: h > 0 ? h : 100 };
      }

      const toOpacity = (v) => (String(v).trim().endsWith('%') ? parseFloat(v) / 100 : parseFloat(v));

      /** Deteksi opacity < 1 pada atribut, style inline, maupun blok <style>. */
      function hasTransparency(el) {
        const below1 = (v) => Number.isFinite(toOpacity(v)) && toOpacity(v) < 1;
        if (['opacity', 'fill-opacity', 'stroke-opacity'].some((a) => el.hasAttribute(a) && below1(el.getAttribute(a)))) return true;
        const css = (el.getAttribute('style') || '') + (el.localName === 'style' ? el.textContent : '');
        return [...css.matchAll(OPACITY_DECL)].some((m) => below1(m[1]));
      }

      /** Buang elemen/atribut non-standar (Inkscape, Illustrator, script, event). */
      function sanitize(root) {
        const warnings = new Set();
        [root, ...root.querySelectorAll('*')].forEach((el) => {
          if (el !== root && (el.namespaceURI !== SVG_NS || STRIP_TAGS.has(el.localName))) {
            el.remove();
            return;
          }
          [...el.attributes].forEach((attr) => {
            const ns = attr.namespaceURI;
            const isForeign = ns && ns !== XLINK_NS && ns !== XML_NS;
            const isEvent = /^on/i.test(attr.localName);
            const isScriptLink = attr.localName === 'href' && /^\s*javascript:/i.test(attr.value);
            if (isForeign || isEvent || isScriptLink) el.removeAttributeNode(attr);
          });
          if (el.localName === 'text') warnings.add(WARN.text);
          if (el.localName === 'image') warnings.add(WARN.image);
          if (/Gradient$/.test(el.localName)) warnings.add(WARN.gradient);
          if (el.localName === 'mask' || el.localName === 'filter') warnings.add(WARN.effect);
          if (hasTransparency(el)) warnings.add(WARN.opacity);
        });
        return [...warnings];
      }

      /** Beri prefix unik pada id & class agar gradient/clipPath antar ikon tidak bentrok. */
      function scopeIdentifiers(root, prefix) {
        const all = [root, ...root.querySelectorAll('*')];
        const ids = new Map();
        const classes = new Set();

        all.forEach((el) => {
          const id = el.getAttribute('id');
          if (id) {
            ids.set(id, prefix + id);
            el.setAttribute('id', prefix + id);
          }
          const cls = el.getAttribute('class');
          if (cls) {
            const tokens = cls.split(/\s+/).filter(Boolean);
            tokens.forEach((t) => classes.add(t));
            el.setAttribute('class', tokens.map((t) => prefix + t).join(' '));
          }
        });

        const scopeUrl = (value) => value.replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g,
          (match, quote, id) => (ids.has(id) ? `url(#${ids.get(id)})` : match));
        const scopeCss = (css) => css.replace(/([#.])(-?[A-Za-z_][\w-]*)/g, (match, sym, name) => {
          if (sym === '#' && ids.has(name)) return '#' + ids.get(name);
          if (sym === '.' && classes.has(name)) return '.' + prefix + name;
          return match;
        });

        all.forEach((el) => {
          [...el.attributes].forEach((attr) => {
            let value = attr.value;
            if (attr.localName === 'href' && value.startsWith('#') && ids.has(value.slice(1))) {
              value = '#' + ids.get(value.slice(1));
            } else if (value.includes('url(')) {
              value = scopeUrl(value);
            }
            if (value !== attr.value) el.setAttributeNS(attr.namespaceURI, attr.name, value);
          });
          if (el.localName === 'style') el.textContent = scopeCss(el.textContent);
        });
      }

      /** Convex hull (monotone chain) — cukup titik terluar untuk menghitung bbox setelah rotasi. */
      function convexHull(points) {
        const pts = points.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        if (pts.length < 3) return pts;
        const cross = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
        const half = (list) => {
          const out = [];
          list.forEach((pt) => {
            while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], pt) <= 0) out.pop();
            out.push(pt);
          });
          out.pop();
          return out;
        };
        return half(pts).concat(half(pts.reverse()));
      }

      /** Titik-titik sampel di sepanjang garis tepi semua bentuk (koordinat isi ikon). */
      function sampleOutline(root) {
        const points = [];
        const shapes = [...root.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon')]
          .filter((el) => !el.closest('defs, clipPath, mask, symbol, pattern, marker'));
        const steps = Math.max(16, Math.min(160, Math.floor(6000 / Math.max(1, shapes.length))));

        shapes.forEach((el) => {
          try {
            const length = el.getTotalLength();
            const m = el.getCTM();
            if (!m || !(length > 0)) return;
            for (let k = 0; k <= steps; k++) {
              const p = el.getPointAtLength((length * k) / steps).matrixTransform(m);
              points.push([p.x, p.y]);
            }
            // Titik sudut persis (ujung tiap segmen) agar sudut tajam tidak terlewat sampel
            (PathGeometry.fromElement(el) || []).forEach((seg) => {
              if (seg.length < 3) return;
              const p = new DOMPoint(seg[seg.length - 2], seg[seg.length - 1]).matrixTransform(m);
              points.push([p.x, p.y]);
            });
          } catch (err) { /* bentuk tanpa geometri: lewati */ }
        });

        // Elemen tanpa garis tepi (use/text/image): pakai sudut kotak batasnya
        root.querySelectorAll('use, text, image').forEach((el) => {
          try {
            const b = el.getBBox();
            const m = el.getCTM();
            [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(([x, y]) => {
              const p = new DOMPoint(x, y).matrixTransform(m);
              points.push([p.x, p.y]);
            });
          } catch (err) { /* lewati */ }
        });
        return points;
      }

      /**
       * Batas rapat untuk isi yang berisi bentuk diputar/miring (mis. elips berotasi dari Figma).
       * getBBox() grup memakai sudut kotak tiap anak yang ikut diputar sehingga batasnya terlalu besar.
       * Mengembalikan null bila tidak ada bentuk diputar (perilaku lama dipakai apa adanya).
       */
      function tightRotatedBBox(root, old) {
        const EPS = 1e-6;
        const base = root.getCTM();
        if (!base || root.querySelector('svg, foreignObject')) return null;
        const inv = base.inverse();
        const hidden = (el) => {
          for (let n = el; n && n !== root; n = n.parentNode) {
            if (n.nodeType === 1 && getComputedStyle(n).display === 'none') return true;
          }
          return false;
        };
        const leaves = [...root.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon, use, text, image')]
          .filter((el) => !el.closest('defs, clipPath, mask, symbol, pattern, marker') && !hidden(el));
        let rotated = false;
        const mats = leaves.map((el) => {
          const c = el.getCTM();
          if (!c) return null;
          const m = inv.multiply(c);
          if (Math.abs(m.b) > EPS || Math.abs(m.c) > EPS) rotated = true;
          return m;
        });
        if (!rotated) return null;

        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const add = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
        // Titik ekstrem kurva kubik pada satu sumbu (akar turunan di 0 < t < 1)
        const cubicExtrema = (a, b, c, d) => {
          const A = -a + 3 * b - 3 * c + d, B = 2 * (a - 2 * b + c), C = b - a, ts = [];
          if (Math.abs(A) < 1e-12) { if (Math.abs(B) > 1e-12) ts.push(-C / B); }
          else {
            const disc = B * B - 4 * A * C;
            if (disc >= 0) { const r = Math.sqrt(disc); ts.push((-B + r) / (2 * A), (-B - r) / (2 * A)); }
          }
          return ts.filter((t) => t > 0 && t < 1);
        };
        const cubicAt = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

        for (let k = 0; k < leaves.length; k++) {
          const el = leaves[k], m = mats[k];
          if (!m) continue;
          const T = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
          let segs = null;
          try { segs = PathGeometry.fromElement(el); } catch (err) { segs = null; }
          if (!segs) {
            let b;
            try { b = el.getBBox(); } catch (err) { continue; }
            if (!(b.width > 0 || b.height > 0)) continue;
            [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(([x, y]) => add(...T(x, y)));
            continue;
          }
          let px = 0, py = 0;
          segs.forEach((sg) => {
            if (sg[0] === 'M' || sg[0] === 'L') { [px, py] = T(sg[1], sg[2]); add(px, py); }
            else if (sg[0] === 'C') {
              const [ax, ay] = T(sg[1], sg[2]), [bx, by] = T(sg[3], sg[4]), [cx, cy] = T(sg[5], sg[6]);
              add(cx, cy);
              cubicExtrema(px, ax, bx, cx).forEach((t) => add(cubicAt(px, ax, bx, cx, t), cubicAt(py, ay, by, cy, t)));
              cubicExtrema(py, ay, by, cy).forEach((t) => add(cubicAt(px, ax, bx, cx, t), cubicAt(py, ay, by, cy, t)));
              px = cx; py = cy;
            }
          });
        }
        if (!(x1 > x0 && y1 > y0)) return null;
        // Pengaman: batas baru harus berada di dalam batas lama
        const tol = 1e-3 * Math.max(old.w, old.h);
        if (x0 < old.x - tol || y0 < old.y - tol || x1 > old.x + old.w + tol || y1 > old.y + old.h + tol) return null;
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      }

      /** Ukur batas objek sebenarnya (tanpa ruang kosong viewBox) + hull untuk rotasi. */
      function measureGeometry(node) {
        const host = svgEl(document, 'svg', {
          style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden'
        });
        const clone = document.importNode(node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        try {
          const b = clone.getBBox();
          let bbox = b.width > 0 && b.height > 0 ? { x: b.x, y: b.y, w: b.width, h: b.height } : null;
          if (bbox) {
            let tight = null;
            try { tight = tightRotatedBBox(clone, bbox); } catch (err) { tight = null; }
            if (tight) bbox = tight;
          }
          return {
            bbox,
            hull: convexHull(sampleOutline(clone))
          };
        } catch (err) {
          return { bbox: null, hull: null };
        } finally {
          host.remove();
        }
      }

      async function fromFile(file) {
        return fromText(await file.text(), file.name);
      }

      function fromText(text, name) {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const root = doc.documentElement;
        if (doc.getElementsByTagName('parsererror').length || root.localName !== 'svg') {
          throw new Error(`${name} bukan file SVG yang valid`);
        }

        const id = ++sequence;
        const warnings = sanitize(root);
        scopeIdentifiers(root, `kd${id}-`);
        const viewBox = parseViewBox(root);

        // Pindahkan isi <svg> ke <g>, sertakan atribut gaya milik root (fill, stroke, dll.)
        const node = doc.createElementNS(SVG_NS, 'g');
        [...root.attributes]
          .filter((attr) => !attr.namespaceURI && !ROOT_ATTR_SKIP.has(attr.localName))
          .forEach((attr) => node.setAttribute(attr.name, attr.value));
        while (root.firstChild) node.appendChild(root.firstChild);

        const { bbox, hull } = measureGeometry(node);
        return {
          id,
          name,
          thumb: URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })),
          node,
          viewBox,
          bbox,
          hull,
          rotation: 0,
          flipX: false,
          flipY: false,
          warnings,
          text
        };
      }

      /** Ukur ulang batas objek setelah bentuk ikon diubah. */
      function remeasure(item) {
        const { bbox, hull } = measureGeometry(item.node);
        item.bbox = bbox;
        item.hull = hull;
      }

      return { fromFile, fromText, remeasure };
    })();

    /* =====================================================================
     * 5. LAYOUT — hitung ukuran frame & posisi rapi tiap ikon
     * ===================================================================== */
    const Layout = {
      gridFor(count) {
        const cols = count === 12 ? 4 : 3;
        return { cols, rows: count / cols };
      },

      boxOf(item, trim) {
        return trim && item.bbox ? item.bbox : item.viewBox;
      },

      /**
       * Ukuran ikon di frame. Ikon yang diputar diskalakan ulang agar LEBAR bentuk
       * miringnya tetap = width; tingginya mengikuti, sehingga aturan jarak tetap berlaku.
       * `rotate` berisi sudut + flip (sx/sy = -1 bila dibalik) terhadap titik tengah ikon.
       */
      sizeOf(item, width, trim) {
        const box = this.boxOf(item, trim);
        const angle = item.rotation || 0;
        const cx = box.x + box.w / 2;
        const cy = box.y + box.h / 2;
        const sx = item.flipX ? -1 : 1;
        const sy = item.flipY ? -1 : 1;
        const flipped = sx < 0 || sy < 0;
        if (!angle) {
          const scale = width / box.w;
          return { w: width, h: box.h * scale, scale, box, rotate: flipped ? { angle: 0, cx, cy, sx, sy } : null };
        }

        const rad = (angle * Math.PI) / 180;
        const cos = Math.cos(rad), sin = Math.sin(rad);
        const points = trim && item.hull && item.hull.length > 2 ? item.hull
          : [[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]];

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        points.forEach(([px, py]) => {
          const x = cx + (px - cx) * sx; // flip dulu, baru diputar
          const y = cy + (py - cy) * sy;
          const rx = cx + (x - cx) * cos - (y - cy) * sin;
          const ry = cy + (x - cx) * sin + (y - cy) * cos;
          minX = Math.min(minX, rx); maxX = Math.max(maxX, rx);
          minY = Math.min(minY, ry); maxY = Math.max(maxY, ry);
        });
        const rotated = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
        const scale = width / rotated.w;
        return { w: width, h: rotated.h * scale, scale, box: rotated, rotate: { angle, cx, cy, sx, sy } };
      },

      /**
       * Aturan:
       *  - semua ikon lebarnya sama (width), tinggi mengikuti proporsi
       *  - jarak horizontal antar ikon = gap, tepi kiri/kanan = padding
       *  - tinggi baris = ikon tertinggi di baris itu; jarak antar baris = gap
       *  - tepi atas/bawah = padding dari ikon tertinggi baris pertama/terakhir
       *  - ikon diratakan tengah secara vertikal di dalam barisnya
       */
      compute(items, count, { width, gap, padding, trim }) {
        const { cols, rows } = this.gridFor(count);

        const sizes = Array.from({ length: count }, (_, i) => {
          const item = items[i];
          if (!item) return { w: width, h: width, scale: 1, box: null, rotate: null };
          return this.sizeOf(item, width, trim);
        });

        const rowHeights = Array.from({ length: rows }, (_, r) =>
          Math.max(...sizes.slice(r * cols, (r + 1) * cols).map((s) => s.h)));

        const frameW = padding * 2 + cols * width + (cols - 1) * gap;
        const frameH = padding * 2 + rowHeights.reduce((sum, h) => sum + h, 0) + (rows - 1) * gap;

        const slots = [];
        let top = padding;
        rowHeights.forEach((rowH, r) => {
          for (let c = 0; c < cols; c++) {
            const size = sizes[r * cols + c];
            slots.push({ ...size, x: padding + c * (width + gap), y: top + (rowH - size.h) / 2 });
          }
          top += rowH + gap;
        });

        return { cols, rows, frameW, frameH, slots };
      }
    };

    /** Transform artwork: flip & putar di titik tengah ikon, geser ke pojok kiri-atas, lalu skalakan. */
    function artworkTransform(slot) {
      const base = `scale(${round(slot.scale, 6)}) translate(${round(-slot.box.x)} ${round(-slot.box.y)})`;
      const r = slot.rotate;
      if (!r) return base;
      const cx = round(r.cx), cy = round(r.cy);
      const rotation = r.angle ? ` rotate(${r.angle} ${cx} ${cy})` : '';
      const flip = r.sx < 0 || r.sy < 0 ? ` translate(${cx} ${cy}) scale(${r.sx || 1} ${r.sy || 1}) translate(${-cx} ${-cy})` : '';
      return `${base}${rotation}${flip}`;
    }

    /** Bangun grup artwork ikon (dipakai pratinjau & ekspor agar hasil identik). */
    function buildArtwork(doc, item, slot) {
      const g = svgEl(doc, 'g', { transform: artworkTransform(slot) });
      g.appendChild(doc.importNode(item.node, true));
      return g;
    }

    /* =====================================================================
     * 6. EKSPOR
     * ===================================================================== */

    /** Ukuran ekspor. Shutterstock: artwork (bukan artboard) minimal 4 MP, maksimal 25 MP. */
    const ExportSize = {
      artwork() {
        const { frameW, frameH } = state.layout;
        const p = state.settings.padding;
        return { w: frameW - p * 2, h: frameH - p * 2 };
      },

      scale() {
        if (state.settings.scale !== 'auto') return state.settings.scale;
        const { w, h } = this.artwork();
        const needed = Math.sqrt((STOCK_MP.target * 1e6) / (w * h));
        return Math.max(1, Math.ceil(needed * 100) / 100);
      },

      summary() {
        const scale = this.scale();
        const art = this.artwork();
        const artMp = (art.w * scale * art.h * scale) / 1e6;
        return {
          scale,
          frameW: round(state.layout.frameW * scale, 2),
          frameH: round(state.layout.frameH * scale, 2),
          artW: Math.round(art.w * scale),
          artH: Math.round(art.h * scale),
          artMp,
          status: artMp < STOCK_MP.min ? 'small' : artMp > STOCK_MP.max ? 'large' : 'ok'
        };
      }
    };

    function downloadFile(content, type, filename) {
      const url = URL.createObjectURL(new Blob([content], { type }));
      const link = Object.assign(document.createElement('a'), { href: url, download: filename });
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /** Warna latar yang ikut file ekspor admin, atau null (transparan). */
    function exportBackground() {
      if (state.mode === 'designer' || !state.bgExport || !state.background || state.background === 'checker') return null;
      return /^#[0-9a-f]{3,8}$/i.test(state.background) ? state.background.toUpperCase() : null;
    }

    /** SVG bersih, latar transparan, tanpa elemen bantu (Adobe Stock). */
    const SvgExporter = {
      /** Dokumen SVG hasil susunan; dipakai juga sebagai sumber konversi EPS. */
      buildDocument(scale) {
        const { frameW, frameH, slots } = state.layout;
        const doc = document.implementation.createDocument(SVG_NS, 'svg', null);
        const root = doc.documentElement;

        root.setAttribute('version', '1.1');
        root.setAttribute('width', round(frameW * scale));
        root.setAttribute('height', round(frameH * scale));
        root.setAttribute('viewBox', `0 0 ${round(frameW)} ${round(frameH)}`);
        const bg = exportBackground();
        if (bg) root.appendChild(svgEl(doc, 'rect', { id: 'background', x: 0, y: 0, width: round(frameW), height: round(frameH), fill: bg }));

        activeItems().forEach((item, i) => {
          const g = svgEl(doc, 'g', {
            id: `icon-${i + 1}`,
            transform: `translate(${round(slots[i].x)} ${round(slots[i].y)})`
          });
          g.appendChild(buildArtwork(doc, item, slots[i]));
          root.appendChild(g);
        });
        // Penanda internal stiker tidak ikut file hasil
        root.querySelectorAll('[data-kd-sticker]').forEach((el) => { el.removeAttribute('data-kd-sticker'); el.removeAttribute('data-kd-vb'); });
        root.querySelectorAll('[data-kd-net]').forEach((el) => { el.removeAttribute('data-kd-net'); el.removeAttribute('data-kd-net-sig'); });
        return doc;
      },

      download() {
        const doc = this.buildDocument(ExportSize.scale());
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(doc);
        downloadFile(xml, 'image/svg+xml', `${fileBase()}.svg`);
      }
    };

    /** Ubah data path SVG (semua perintah, termasuk relatif & arc) menjadi M/L/C/Z absolut. */
    const PathGeometry = (() => {
      const NUMBER = /[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/y;
      const KAPPA = 0.5522847498;

      function parse(d) {
        const out = [];
        let i = 0;
        let cmd = '';
        let x = 0, y = 0, startX = 0, startY = 0;
        let prevCubic = null, prevQuad = null;

        const skip = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
        const hasNumber = () => { skip(); return i < d.length && /[-+.\d]/.test(d[i]); };
        const num = () => {
          skip();
          NUMBER.lastIndex = i;
          const m = NUMBER.exec(d);
          if (!m) throw new Error('Path tidak valid');
          i = NUMBER.lastIndex;
          return parseFloat(m[0]);
        };
        const flag = () => {
          skip();
          const c = d[i++];
          if (c !== '0' && c !== '1') throw new Error('Flag arc tidak valid');
          return c === '1';
        };

        while (true) {
          skip();
          if (i >= d.length) break;
          if (/[a-zA-Z]/.test(d[i])) cmd = d[i++];
          else if (!cmd) throw new Error('Path tidak valid');

          const rel = cmd !== cmd.toUpperCase();
          const C = cmd.toUpperCase();

          if (C === 'Z') {
            out.push(['Z']);
            x = startX; y = startY;
            prevCubic = prevQuad = null;
            continue;
          }

          do {
            const ox2 = rel ? x : 0;
            const oy2 = rel ? y : 0;
            let cubic = null, quad = null;

            if (C === 'M') {
              x = num() + ox2; y = num() + oy2;
              startX = x; startY = y;
              out.push(['M', x, y]);
              cmd = rel ? 'l' : 'L'; // pasangan berikutnya = lineto implisit
            } else if (C === 'L') {
              x = num() + ox2; y = num() + oy2;
              out.push(['L', x, y]);
            } else if (C === 'H') {
              x = num() + ox2;
              out.push(['L', x, y]);
            } else if (C === 'V') {
              y = num() + oy2;
              out.push(['L', x, y]);
            } else if (C === 'C' || C === 'S') {
              let x1, y1;
              if (C === 'C') { x1 = num() + ox2; y1 = num() + oy2; }
              else { x1 = prevCubic ? 2 * x - prevCubic[0] : x; y1 = prevCubic ? 2 * y - prevCubic[1] : y; }
              const x2 = num() + ox2, y2 = num() + oy2;
              const ex = num() + ox2, ey = num() + oy2;
              out.push(['C', x1, y1, x2, y2, ex, ey]);
              cubic = [x2, y2];
              x = ex; y = ey;
            } else if (C === 'Q' || C === 'T') {
              let qx, qy;
              if (C === 'Q') { qx = num() + ox2; qy = num() + oy2; }
              else { qx = prevQuad ? 2 * x - prevQuad[0] : x; qy = prevQuad ? 2 * y - prevQuad[1] : y; }
              const ex = num() + ox2, ey = num() + oy2;
              out.push(['C', x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y),
                ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey]);
              quad = [qx, qy];
              x = ex; y = ey;
            } else if (C === 'A') {
              const rx = num(), ry = num(), rot = num();
              const large = flag(), sweep = flag();
              const ex = num() + ox2, ey = num() + oy2;
              arcToCubics(x, y, rx, ry, rot, large, sweep, ex, ey).forEach((seg) => out.push(seg));
              x = ex; y = ey;
            } else {
              throw new Error(`Perintah path "${cmd}" tidak dikenal`);
            }
            prevCubic = cubic;
            prevQuad = quad;
          } while (hasNumber());
        }
        return out;
      }

      /** Konversi arc elips ke kurva Bézier (SVG 1.1, lampiran F.6). */
      function arcToCubics(x1, y1, rx, ry, angle, largeArc, sweep, x2, y2) {
        if (x1 === x2 && y1 === y2) return [];
        rx = Math.abs(rx); ry = Math.abs(ry);
        if (!rx || !ry) return [['L', x2, y2]];

        const phi = (angle * Math.PI) / 180;
        const cos = Math.cos(phi), sin = Math.sin(phi);
        const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
        const x1p = cos * dx + sin * dy;
        const y1p = -sin * dx + cos * dy;

        const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
        if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }

        const rx2 = rx * rx, ry2 = ry * ry;
        const num = Math.max(0, rx2 * ry2 - rx2 * y1p * y1p - ry2 * x1p * x1p);
        let coef = Math.sqrt(num / (rx2 * y1p * y1p + ry2 * x1p * x1p));
        if (largeArc === sweep) coef = -coef;
        const cxp = (coef * rx * y1p) / ry;
        const cyp = (-coef * ry * x1p) / rx;
        const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
        const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;

        const angleBetween = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
        const ux = (x1p - cxp) / rx, uy = (y1p - cyp) / ry;
        const theta1 = angleBetween(1, 0, ux, uy);
        let delta = angleBetween(ux, uy, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
        if (!sweep && delta > 0) delta -= 2 * Math.PI;
        if (sweep && delta < 0) delta += 2 * Math.PI;

        const count = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2)));
        const step = delta / count;
        const t = (4 / 3) * Math.tan(step / 4);
        const map = (px, py) => [cx + rx * px * cos - ry * py * sin, cy + rx * px * sin + ry * py * cos];

        const segments = [];
        let th = theta1;
        for (let k = 0; k < count; k++) {
          const c1 = Math.cos(th), s1 = Math.sin(th);
          const c2 = Math.cos(th + step), s2 = Math.sin(th + step);
          segments.push(['C', ...map(c1 - t * s1, s1 + t * c1), ...map(c2 + t * s2, s2 - t * c2), ...map(c2, s2)]);
          th += step;
        }
        return segments;
      }

      function ellipse(cx, cy, rx, ry) {
        const kx = rx * KAPPA, ky = ry * KAPPA;
        return [
          ['M', cx + rx, cy],
          ['C', cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
          ['C', cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
          ['C', cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
          ['C', cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
          ['Z']
        ];
      }

      function rect(x, y, w, h, rx, ry) {
        if (w <= 0 || h <= 0) return null;
        if (!rx && !ry) return [['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']];
        rx = Math.min(rx || ry, w / 2);
        ry = Math.min(ry || rx, h / 2);
        const kx = rx * KAPPA, ky = ry * KAPPA;
        return [
          ['M', x + rx, y], ['L', x + w - rx, y],
          ['C', x + w - rx + kx, y, x + w, y + ry - ky, x + w, y + ry], ['L', x + w, y + h - ry],
          ['C', x + w, y + h - ry + ky, x + w - rx + kx, y + h, x + w - rx, y + h], ['L', x + rx, y + h],
          ['C', x + rx - kx, y + h, x, y + h - ry + ky, x, y + h - ry], ['L', x, y + ry],
          ['C', x, y + ry - ky, x + rx - kx, y, x + rx, y], ['Z']
        ];
      }

      /** Geometri elemen bentuk dalam koordinat lokalnya (null jika bukan bentuk). */
      function fromElement(el) {
        const len = (name) => (el[name] && el[name].baseVal ? el[name].baseVal.value : 0);
        switch (el.localName) {
          case 'path': return parse(el.getAttribute('d') || '');
          case 'rect': return rect(len('x'), len('y'), len('width'), len('height'), len('rx'), len('ry'));
          case 'circle': return len('r') > 0 ? ellipse(len('cx'), len('cy'), len('r'), len('r')) : null;
          case 'ellipse': return len('rx') > 0 && len('ry') > 0 ? ellipse(len('cx'), len('cy'), len('rx'), len('ry')) : null;
          case 'line': return [['M', len('x1'), len('y1')], ['L', len('x2'), len('y2')]];
          case 'polyline':
          case 'polygon': {
            const pts = [...el.points].map((p, k) => [k ? 'L' : 'M', p.x, p.y]);
            if (pts.length && el.localName === 'polygon') pts.push(['Z']);
            return pts.length ? pts : null;
          }
          default: return null;
        }
      }

      return { fromElement };
    })();

    /**
     * EPS (PostScript Level 2, EPSF-3.0) untuk Shutterstock & microstock lain.
     * Semua bentuk menjadi path vektor yang bisa diedit di Illustrator.
     * Gradient diganti warna rata-rata, transparansi diabaikan — keduanya dilaporkan.
     */
    const EpsExporter = (() => {
      const SKIP = new Set(['defs', 'clipPath', 'mask', 'symbol', 'linearGradient', 'radialGradient',
        'pattern', 'marker', 'style', 'filter', 'title', 'desc', 'metadata']);
      const CONTAINERS = new Set(['svg', 'g', 'a', 'switch']);
      const CAPS = { butt: 0, round: 1, square: 2 };
      const JOINS = { miter: 0, round: 1, bevel: 2 };

      const n = (v) => {
        const r = Math.round(v * 1000) / 1000;
        return Object.is(r, -0) ? '0' : String(r);
      };

      function pathOps(segments, matrix) {
        const p = (x, y) => (matrix ? `${n(matrix.a * x + matrix.c * y + matrix.e)} ${n(matrix.b * x + matrix.d * y + matrix.f)}` : `${n(x)} ${n(y)}`);
        return segments.map((s) => {
          if (s[0] === 'M') return `${p(s[1], s[2])} m`;
          if (s[0] === 'L') return `${p(s[1], s[2])} l`;
          if (s[0] === 'C') return `${p(s[1], s[2])} ${p(s[3], s[4])} ${p(s[5], s[6])} c`;
          return 'h';
        }).join('\n');
      }

      function parseColor(value) {
        const m = /rgba?\(([^)]+)\)/.exec(value || '');
        if (!m) return null;
        const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
        return { r: r / 255, g: g / 255, b: b / 255, a };
      }

      /** Isolasi SVG ekspor di DOM tersembunyi agar style/CSS & transform bisa dibaca browser. */
      function mountHidden(doc) {
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:-100000px;top:0;opacity:0;pointer-events:none';
        const root = document.importNode(doc.documentElement, true);
        const vb = root.viewBox.baseVal;
        root.setAttribute('width', vb.width);
        root.setAttribute('height', vb.height);
        host.appendChild(root);
        document.body.appendChild(host);
        return { host, root };
      }

      /** Ganti <use> dengan salinan elemen yang dirujuk agar bisa dikonversi. */
      function expandUses(root) {
        for (let pass = 0; pass < 5; pass++) {
          const uses = [...root.querySelectorAll('use')];
          if (!uses.length) return;
          uses.forEach((use) => {
            const href = use.getAttribute('href') || use.getAttributeNS(XLINK_NS, 'href') || '';
            const ref = href.startsWith('#') ? root.querySelector(`[id="${CSS.escape(href.slice(1))}"]`) : null;
            const g = document.createElementNS(SVG_NS, 'g');
            [...use.attributes].forEach((a) => {
              if (!['href', 'x', 'y', 'width', 'height', 'transform'].includes(a.localName)) g.setAttribute(a.name, a.value);
            });
            const x = use.x.baseVal.value, y = use.y.baseVal.value;
            g.setAttribute('transform', `${use.getAttribute('transform') || ''} translate(${x} ${y})`);
            if (ref) {
              const clone = ref.cloneNode(true);
              clone.removeAttribute('id');
              if (clone.localName === 'symbol') {
                while (clone.firstChild) g.appendChild(clone.firstChild);
              } else {
                g.appendChild(clone);
              }
            }
            use.replaceWith(g);
          });
        }
      }

      function create(issues) {
        const summary = ExportSize.summary();
        const { scale } = summary;
        const { frameW, frameH } = state.layout;
        const doc = SvgExporter.buildDocument(1);
        const { host, root } = mountHidden(doc);
        const body = [];

        const byId = (id) => root.querySelector(`[id="${CSS.escape(id)}"]`);
        const refId = (value) => {
          const m = /url\(\s*["']?#([^"')]+)["']?\s*\)/.exec(value || '');
          return m ? m[1] : null;
        };

        /** Warna rata-rata stop gradient (mengikuti href antar gradient). */
        function gradientFallback(grad) {
          let stopsOwner = grad;
          for (let k = 0; k < 5 && stopsOwner && !stopsOwner.querySelector('stop'); k++) {
            const href = stopsOwner.getAttribute('href') || stopsOwner.getAttributeNS(XLINK_NS, 'href');
            stopsOwner = href ? byId(href.slice(1)) : null;
          }
          const colors = stopsOwner ? [...stopsOwner.querySelectorAll('stop')]
            .map((s) => parseColor(getComputedStyle(s).stopColor)).filter(Boolean) : [];
          if (!colors.length) return null;
          const avg = (k) => colors.reduce((sum, c) => sum + c[k], 0) / colors.length;
          return { r: avg('r'), g: avg('g'), b: avg('b'), a: 1 };
        }

        function paint(value, opacity, iconNo) {
          if (!value || value === 'none') return null;
          const id = refId(value);
          if (id) {
            const target = byId(id);
            if (target && /Gradient$/.test(target.localName)) {
              issues.add(`Ikon ${iconNo}: gradient diganti warna solid rata-rata`);
              return gradientFallback(target);
            }
            issues.add(`Ikon ${iconNo}: pola (pattern) tidak didukung EPS 10`);
            return null;
          }
          const color = parseColor(value);
          if (!color || color.a === 0 || opacity === 0) return null;
          if (color.a < 1 || opacity < 1) issues.add(`Ikon ${iconNo}: transparansi diabaikan (EPS 10 tidak mendukung)`);
          return color;
        }

        function clipOps(el, style, iconNo) {
          const id = refId(style.clipPath);
          const clip = id && byId(id);
          if (!clip || clip.localName !== 'clipPath') return '';
          if (clip.getAttribute('clipPathUnits') === 'objectBoundingBox') {
            issues.add(`Ikon ${iconNo}: clip path objectBoundingBox diabaikan`);
            return '';
          }
          const base = el.getCTM();
          const parts = [...clip.children].map((child) => {
            const segs = PathGeometry.fromElement(child);
            if (!segs) return '';
            const local = child.transform ? child.transform.baseVal.consolidate() : null;
            return pathOps(segs, local ? base.multiply(local.matrix) : base);
          }).filter(Boolean);
          if (!parts.length) return '';
          const rule = getComputedStyle(clip.firstElementChild || clip).clipRule === 'evenodd' ? 'W*' : 'W';
          return `n\n${parts.join('\n')}\n${rule} n`;
        }

        function walk(el, inheritedOpacity, iconNo) {
          if (SKIP.has(el.localName)) return;
          const style = getComputedStyle(el);
          if (style.display === 'none') return;
          const opacity = inheritedOpacity * parseFloat(style.opacity || '1');
          if (el.parentNode === root && el.id) iconNo = el.id.replace('icon-', '');

          if (style.mask && style.mask !== 'none') issues.add(`Ikon ${iconNo}: mask diabaikan`);
          if (style.filter && style.filter !== 'none') issues.add(`Ikon ${iconNo}: efek filter diabaikan`);
          const clip = clipOps(el, style, iconNo);
          if (clip) body.push('q', clip);

          if (CONTAINERS.has(el.localName)) {
            [...el.children].forEach((child) => walk(child, opacity, iconNo));
          } else if (el.localName === 'text') {
            issues.add(`Ikon ${iconNo}: teks dilewati — ubah ke outline`);
          } else if (el.localName === 'image') {
            issues.add(`Ikon ${iconNo}: gambar raster dilewati`);
          } else if (style.visibility !== 'hidden') {
            drawShape(el, style, opacity, iconNo);
          }

          if (clip) body.push('Q');
        }

        function drawShape(el, style, opacity, iconNo) {
          const segs = PathGeometry.fromElement(el);
          if (!segs || !segs.length) return;
          const fill = paint(style.fill, opacity * parseFloat(style.fillOpacity || '1'), iconNo);
          const strokeWidth = parseFloat(style.strokeWidth) || 0;
          const stroke = strokeWidth > 0 ? paint(style.stroke, opacity * parseFloat(style.strokeOpacity || '1'), iconNo) : null;
          if (!fill && !stroke) return;

          const m = el.getCTM();
          const path = pathOps(segs);
          body.push('q', `[${[m.a, m.b, m.c, m.d, m.e, m.f].map(n).join(' ')}] cm`);
          if (fill) {
            body.push(`${n(fill.r)} ${n(fill.g)} ${n(fill.b)} rg`, path, style.fillRule === 'evenodd' ? 'f*' : 'f');
          }
          if (stroke) {
            const dash = style.strokeDasharray && style.strokeDasharray !== 'none'
              ? style.strokeDasharray.split(/[\s,]+/).map(parseFloat).filter((v) => v >= 0) : [];
            body.push(
              `${n(stroke.r)} ${n(stroke.g)} ${n(stroke.b)} rg`,
              `${n(strokeWidth)} w ${CAPS[style.strokeLinecap] || 0} J ${JOINS[style.strokeLinejoin] || 0} j ${n(parseFloat(style.strokeMiterlimit) || 4)} M`,
              `[${dash.map(n).join(' ')}] ${n(parseFloat(style.strokeDashoffset) || 0)} d`,
              path,
              'S'
            );
          }
          body.push('Q');
        }

        try {
          expandUses(root);
          walk(root, 1, '?');
        } finally {
          host.remove();
        }

        const W = frameW * scale;
        const H = frameH * scale;
        return [
          '%!PS-Adobe-3.0 EPSF-3.0',
          '%%Creator: Kekal Designer',
          `%%Title: ${fileBase()}`,
          `%%CreationDate: ${new Date().toISOString()}`,
          `%%BoundingBox: 0 0 ${Math.ceil(W)} ${Math.ceil(H)}`,
          `%%HiResBoundingBox: 0 0 ${n(W)} ${n(H)}`,
          '%%LanguageLevel: 2',
          '%%DocumentData: Clean7Bit',
          '%%Pages: 1',
          '%%EndComments',
          '%%BeginProlog',
          '/KekalDict 40 dict def KekalDict begin',
          '/q {gsave} bind def /Q {grestore} bind def /cm {concat} bind def',
          '/m {moveto} bind def /l {lineto} bind def /c {curveto} bind def /h {closepath} bind def',
          '/n {newpath} bind def /rg {setrgbcolor} bind def',
          '/f {fill} bind def /f* {eofill} bind def /S {stroke} bind def',
          '/W {clip} bind def /W* {eoclip} bind def',
          '/w {setlinewidth} bind def /J {setlinecap} bind def /j {setlinejoin} bind def',
          '/M {setmiterlimit} bind def /d {setdash} bind def',
          'end',
          '%%EndProlog',
          '%%Page: 1 1',
          'KekalDict begin',
          'q',
          `[${n(scale)} 0 0 ${n(-scale)} 0 ${n(H)}] cm`,
          ...body,
          'Q',
          'end',
          'showpage',
          '%%EOF',
          ''
        ].join('\n');
      }

      async function download() {
        const issues = new Set();
        const eps = create(issues);
        if (issues.size) {
          const list = [...issues].map((t) => `• ${t}`).join('\n');
          const proceed = await confirmDialog('Ekspor EPS 10',
            `Beberapa bagian tidak didukung EPS 10:\n\n${list}\n\nSebaiknya perbaiki file SVG-nya dulu. Tetap ekspor EPS?`);
          if (!proceed) return false;
        }
        downloadFile(eps, 'application/postscript', `${fileBase()}.eps`);
        return true;
      }

      return { create, download };
    })();

    /* =====================================================================
     * 7. PRATINJAU — render frame & drag untuk menukar urutan ikon
     *    Ikon yang diseret menempati slot tujuan, ikon lain bergeser, dan
     *    tata letak dihitung ulang sehingga aturan jarak selalu terjaga.
     * ===================================================================== */
    const Preview = (() => {
      const BRAND = '#2563EB';
      const DRAG_THRESHOLD = 4; // px layar sebelum klik dianggap seret
      let stage = null;
      let svg = null;
      let layers = null;
      let signature = '';
      let drag = null;   // seret untuk menukar urutan
      let rotate = null; // seret bulatan untuk memutar
      const nodes = new Map(); // item.id -> { g, hit, art }
      const DOUBLE_MS = 450;    // jeda maksimal klik dua kali
      let lastTap = null;       // { id, t, x, y } klik terakhir (untuk klik dua kali)
      let lastOpenAt = 0;

      /** Klik dua kali ikon = pilih ikon itu lalu buka Periksa detail. */
      function openInspect(id) {
        lastOpenAt = Date.now();
        lastTap = null;
        if (state.selectedId !== id && !state.multiMode) App.select(id);
        Inspect.open(id);
      }

      function mount(el) {
        stage = el;
        stage.addEventListener('pointerdown', onPointerDown);
        stage.addEventListener('pointermove', onPointerMove);
        stage.addEventListener('pointerup', onPointerUp);
        stage.addEventListener('pointercancel', onPointerUp);
        stage.addEventListener('dblclick', (e) => {
          const node = e.target.closest && e.target.closest('.kd-item');
          if (node && Date.now() - lastOpenAt > 600) openInspect(Number(node.getAttribute('data-id')));
        });
      }

      /** Bangun ulang hanya jika isi/ukuran ikon berubah; urutan & rotasi cukup diperbarui. */
      function sync() {
        const items = activeItems();
        const { count, settings } = state;
        const next = [count, settings.width, settings.trim, items.map((it) => it.id).sort((a, b) => a - b)].join('|');
        if (next !== signature || !svg) {
          signature = next;
          build(items);
        }
        applyLayout(state.layout, items);
        layers.background.setAttribute('fill', state.background === 'checker' ? 'url(#kd-checker)' : state.background);
        stage.classList.toggle('kd-outline', !!state.outline);
        stage.style.setProperty('--kd-outline', outlineInk(state.background));
      }

      function build(items) {
        svg = svgEl(document, 'svg', { class: 'kd-canvas kd-static', role: 'img', 'aria-label': 'Pratinjau frame ikon' });
        const pattern = svgEl(document, 'pattern', { id: 'kd-checker', patternUnits: 'userSpaceOnUse' });
        const defs = svgEl(document, 'defs');
        defs.appendChild(pattern);

        layers = {
          pattern,
          background: svgEl(document, 'rect', { fill: 'url(#kd-checker)' }),
          placeholders: svgEl(document, 'g', { 'pointer-events': 'none' }),
          target: svgEl(document, 'rect', {
            fill: BRAND, 'fill-opacity': 0.08, stroke: BRAND, 'stroke-width': 1.5,
            'stroke-dasharray': '5 4', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none', display: 'none'
          }),
          items: svgEl(document, 'g'),
          frame: svgEl(document, 'rect', {
            fill: 'none', stroke: BRAND, 'stroke-width': 1.5, 'stroke-dasharray': '6 4',
            'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none'
          }),
          selection: svgEl(document, 'g', { display: 'none' })
        };
        svg.append(defs, layers.background, layers.placeholders, layers.target, layers.items, layers.frame, layers.selection);

        nodes.clear();
        items.forEach((item, i) => {
          const slot = state.layout.slots[i];
          const g = svgEl(document, 'g', { class: 'kd-item', 'data-id': item.id });
          const hit = svgEl(document, 'rect', { width: slot.w, height: slot.h, fill: 'transparent' });
          const art = buildArtwork(document, item, slot);
          g.append(hit, art);
          layers.items.appendChild(g);
          nodes.set(item.id, { g, hit, art });
        });

        stage.replaceChildren(svg);
        // Posisi awal tanpa animasi, perubahan berikutnya baru dianimasikan
        requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('kd-static')));
      }

      /** Terapkan tata letak ke kanvas. `skipId` = ikon yang sedang dipegang pointer. */
      function applyLayout(layout, items, skipId) {
        const { frameW, frameH, slots } = layout;
        const unit = Math.max(frameW, frameH) / 60;

        svg.setAttribute('viewBox', `0 0 ${frameW} ${frameH}`);
        [layers.background, layers.frame].forEach((r) => {
          r.setAttribute('width', frameW);
          r.setAttribute('height', frameH);
        });
        layers.pattern.setAttribute('width', unit * 2);
        layers.pattern.setAttribute('height', unit * 2);
        layers.pattern.replaceChildren(
          svgEl(document, 'rect', { width: unit * 2, height: unit * 2, fill: '#FFFFFF' }),
          svgEl(document, 'rect', { width: unit, height: unit, fill: '#EEF0F2' }),
          svgEl(document, 'rect', { x: unit, y: unit, width: unit, height: unit, fill: '#EEF0F2' })
        );

        items.forEach((item, i) => {
          const ref = nodes.get(item.id);
          if (!ref) return;
          const slot = slots[i];
          ref.hit.setAttribute('width', slot.w);
          ref.hit.setAttribute('height', slot.h);
          ref.art.setAttribute('transform', artworkTransform(slot));
          if (item.id !== skipId) place(ref.g, slot.x, slot.y);
        });
        layers.placeholders.replaceChildren(...slots.slice(items.length).map(placeholderNode));
        drawSelection(layout, items);
      }

      function place(node, x, y) {
        node.style.transform = `translate(${x}px, ${y}px)`;
      }

      function placeholderNode(slot) {
        const g = svgEl(document, 'g');
        g.append(
          svgEl(document, 'rect', {
            x: slot.x, y: slot.y, width: slot.w, height: slot.h, rx: slot.w * 0.08,
            fill: '#FFFFFF', 'fill-opacity': 0.7, stroke: '#BFC9D9', 'stroke-width': 1.5,
            'stroke-dasharray': '5 4', 'vector-effect': 'non-scaling-stroke'
          }),
          svgEl(document, 'path', {
            d: `M${slot.x + slot.w / 2} ${slot.y + slot.h * 0.38}v${slot.h * 0.24}M${slot.x + slot.w * 0.38} ${slot.y + slot.h / 2}h${slot.w * 0.24}`,
            stroke: '#BFC9D9', 'stroke-width': 2, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke'
          })
        );
        return g;
      }

      /** Bingkai ikon terpilih + bulatan rotasi + label derajat (tidak ikut diekspor). */
      function drawSelection(layout, items) {
        const sel = layers.selection;
        const multi = (state.multi || []).filter((id) => items.some((it) => it.id === id));
        if (multi.length) {
          if (drag && drag.moved) { sel.setAttribute('display', 'none'); return; }
          const unit = selectionUnit(layout);
          const pad = unit * 0.4;
          const kids = [];
          multi.forEach((id) => {
            const i = items.findIndex((it) => it.id === id);
            const s = layout.slots[i];
            const x = s.x - pad, y = s.y - pad, w = s.w + pad * 2, h = s.h + pad * 2;
            const r = unit * 0.95;
            kids.push(
              svgEl(document, 'rect', { x, y, width: w, height: h, rx: pad, fill: BRAND, 'fill-opacity': 0.06, stroke: BRAND, 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }),
              svgEl(document, 'circle', { cx: x + w, cy: y, r, fill: BRAND, stroke: '#FFFFFF', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }),
              svgEl(document, 'path', { d: `M${x + w - r * 0.45} ${y + r * 0.02} l${r * 0.3} ${r * 0.3} l${r * 0.55} ${-r * 0.6}`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' })
            );
          });
          sel.replaceChildren(...kids);
          sel.removeAttribute('display');
          return;
        }
        const index = items.findIndex((it) => it.id === state.selectedId);
        if (index < 0 || (drag && drag.moved)) {
          sel.setAttribute('display', 'none');
          return;
        }

        const slot = layout.slots[index];
        const unit = selectionUnit(layout);
        const pad = unit * 0.4;
        const x = slot.x - pad, y = slot.y - pad, w = slot.w + pad * 2, h = slot.h + pad * 2;
        const hx = x + w / 2, hy = y - unit * 2.4;
        const angle = items[index].rotation || 0;
        const label = `${angle}°`;
        const fontSize = unit * 0.95;
        const badgeW = fontSize * (0.62 * label.length + 1.1);
        const badgeH = fontSize * 1.7;
        const stroke = { stroke: BRAND, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' };
        // Tombol flip di kiri bulatan; pindah ke kanan label derajat bila tidak muat (ikon paling kiri)
        const flipLeft = hx - unit * 5.4 >= 0;
        const flipX1 = flipLeft ? hx - unit * 2.3 : hx + unit * 2.3 + badgeW;
        const flipX2 = flipLeft ? hx - unit * 4.4 : flipX1 + unit * 2.1;

        const badge = svgEl(document, 'g', { class: 'kd-rotate-reset' });
        badge.append(
          svgEl(document, 'rect', { x: hx + unit * 0.9, y: hy - badgeH / 2, width: badgeW, height: badgeH, rx: badgeH / 2, fill: angle ? BRAND : '#6D7588' }),
          Object.assign(svgEl(document, 'text', {
            x: hx + unit * 0.9 + badgeW / 2, y: hy, fill: '#FFFFFF', 'font-size': fontSize, 'font-weight': 700,
            'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'system-ui, sans-serif'
          }), { textContent: label })
        );
        const title = svgEl(document, 'title');
        title.textContent = angle ? 'Klik untuk kembali ke 0°' : 'Kemiringan ikon';
        badge.appendChild(title);

        sel.replaceChildren(
          svgEl(document, 'rect', { class: 'kd-sel-box', x, y, width: w, height: h, rx: pad, fill: 'none', 'stroke-dasharray': '4 3', 'pointer-events': 'none', ...stroke }),
          svgEl(document, 'line', { x1: hx, y1: y, x2: hx, y2: hy, 'pointer-events': 'none', ...stroke }),
          svgEl(document, 'circle', { class: 'kd-rotate-handle', cx: hx, cy: hy, r: unit * 0.75, fill: '#FFFFFF', ...stroke }),
          badge,
          flipButton('kd-flip-h', flipX1, hy, unit, items[index].flipX, 0, 'Balik horizontal (H)'),
          flipButton('kd-flip-v', flipX2, hy, unit, items[index].flipY, 90, 'Balik vertikal (V)')
        );
        sel.removeAttribute('display');
      }

      /** Ukuran kontrol seleksi: proporsional frame, tapi tidak lebih kecil dari batas nyaman disentuh di layar. */
      function selectionUnit(layout) {
        const base = Math.max(layout.frameW, layout.frameH) / 60;
        const shown = svg ? svg.getBoundingClientRect().width : 0;
        if (!shown) return base;
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        return Math.max(base, ((coarse ? 16 : 10) * layout.frameW) / shown);
      }

      /** Tombol bulat flip: ikon dua segitiga cermin (diputar 90° untuk vertikal). Hijau penuh = aktif. */
      function flipButton(className, cx, cy, unit, active, turn, label) {
        const g = svgEl(document, 'g', { class: className });
        const glyph = svgEl(document, 'g', { transform: `translate(${cx} ${cy}) rotate(${turn}) scale(${unit / 12})`, 'pointer-events': 'none' });
        glyph.append(
          svgEl(document, 'path', { d: 'M0 -7V7', stroke: active ? '#FFFFFF' : BRAND, 'stroke-width': 1.6, 'stroke-dasharray': '2 2' }),
          svgEl(document, 'path', { d: 'M-2.5 -5L-8 5H-2.5Z', fill: active ? '#FFFFFF' : BRAND }),
          svgEl(document, 'path', { d: 'M2.5 -5L8 5H2.5Z', fill: 'none', stroke: active ? '#FFFFFF' : BRAND, 'stroke-width': 1.4, 'stroke-linejoin': 'round' })
        );
        const title = svgEl(document, 'title');
        title.textContent = label;
        g.append(
          svgEl(document, 'circle', {
            cx, cy, r: unit * 0.95, fill: active ? BRAND : '#FFFFFF',
            stroke: BRAND, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke'
          }),
          glyph,
          title
        );
        return g;
      }

      function showTarget(slot) {
        const pad = Math.max(state.layout.frameW, state.layout.frameH) / 150;
        const t = layers.target;
        t.setAttribute('x', slot.x - pad);
        t.setAttribute('y', slot.y - pad);
        t.setAttribute('width', slot.w + pad * 2);
        t.setAttribute('height', slot.h + pad * 2);
        t.setAttribute('rx', pad * 2);
        t.removeAttribute('display');
      }

      function toFramePoint(e) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      }

      /** Indeks slot terisi yang pusatnya paling dekat dengan pointer. */
      function nearestSlot(slots, filled, p) {
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < filled; i++) {
          const s = slots[i];
          const d = Math.hypot(s.x + s.w / 2 - p.x, s.y + s.h / 2 - p.y);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        }
        return best;
      }

      const pointerAngle = (e, cx, cy) => (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;

      function onPointerDown(e) {
        if (!svg || !e.target.closest) return;

        if (Colors.pipetteActive()) {
          e.preventDefault();
          const hex = Colors.sampleCanvas(e.target);
          if (hex) Colors.pipetteApply(hex);
          else View.toast('Klik tepat pada bentuk ikon untuk mengambil warnanya.', 'error');
          return;
        }

        const flip = e.target.closest('.kd-flip-h, .kd-flip-v');
        if (flip) {
          e.preventDefault();
          App.flipItem(state.selectedId, flip.classList.contains('kd-flip-h') ? 'x' : 'y');
          return;
        }

        if (e.target.closest('.kd-rotate-reset')) {
          e.preventDefault();
          App.rotateItem(state.selectedId, 0);
          return;
        }

        if (e.target.closest('.kd-rotate-handle')) {
          e.preventDefault();
          const box = layers.selection.querySelector('.kd-sel-box').getBoundingClientRect();
          const cx = box.left + box.width / 2;
          const cy = box.top + box.height / 2;
          const item = activeItems().find((it) => it.id === state.selectedId);
          rotate = { id: state.selectedId, cx, cy, start: pointerAngle(e, cx, cy), base: item.rotation || 0 };
          const ref = nodes.get(rotate.id);
          if (ref) ref.g.classList.add('is-rotating');
          stage.setPointerCapture(e.pointerId);
          return;
        }

        const node = e.target.closest('.kd-item');
        if (!node) {
          if (!state.multiMode) App.select(null);
          return;
        }
        e.preventDefault();
        // Lepas fokus tombol/kolom sebelumnya agar Enter = buka Periksa detail ikon ini
        const ae = document.activeElement;
        if (ae && ae !== document.body && ae.blur && !stage.contains(ae)) ae.blur();
        const id = Number(node.getAttribute('data-id'));
        const from = activeItems().findIndex((it) => it.id === id);
        const slot = state.layout.slots[from];
        const p = toFramePoint(e);
        drag = {
          id, node, from, to: from, layout: state.layout, moved: false,
          add: e.shiftKey || e.ctrlKey || e.metaKey,
          startX: e.clientX, startY: e.clientY, dx: p.x - slot.x, dy: p.y - slot.y
        };
        stage.setPointerCapture(e.pointerId);
      }

      function onPointerMove(e) {
        if (rotate) {
          const delta = pointerAngle(e, rotate.cx, rotate.cy) - rotate.start;
          App.rotateItem(rotate.id, snapAngle(rotate.base + delta, e.shiftKey), { live: true });
          return;
        }
        if (!drag) return;

        if (!drag.moved) {
          if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < DRAG_THRESHOLD) return;
          drag.moved = true;
          drag.node.classList.add('is-dragging');
          layers.items.appendChild(drag.node); // tampil di atas ikon lain
          layers.selection.setAttribute('display', 'none');
          showTarget(drag.layout.slots[drag.from]);
        }

        const p = toFramePoint(e);
        place(drag.node, p.x - drag.dx, p.y - drag.dy);

        const items = activeItems();
        const to = nearestSlot(drag.layout.slots, items.length, p);
        if (to === drag.to) return;

        // Pratinjau urutan baru secara langsung: ikon lain bergeser, jarak dihitung ulang
        const order = moveIndex(items, drag.from, to);
        drag.to = to;
        drag.layout = Layout.compute(order, state.count, state.settings);
        applyLayout(drag.layout, order, drag.id);
        showTarget(drag.layout.slots[to]);
      }

      function onPointerUp() {
        if (rotate) {
          const ref = nodes.get(rotate.id);
          if (ref) ref.g.classList.remove('is-rotating');
          const item = activeItems().find((it) => it.id === rotate.id);
          rotate = null;
          App.rotateItem(item ? item.id : null, item ? item.rotation : 0);
          return;
        }
        if (!drag) return;
        const { id, node, from, to, moved, add, startX, startY } = drag;
        drag = null;
        if (!moved) {
          // Klik dua kali (kanvas menangkap pointer, jadi event dblclick bawaan tidak selalu sampai)
          const now = Date.now();
          if (!add && lastTap && lastTap.id === id && now - lastTap.t < DOUBLE_MS
            && Math.hypot(startX - lastTap.x, startY - lastTap.y) < 12) return openInspect(id);
          lastTap = { id, t: now, x: startX, y: startY };
          if (state.multiMode || add) return App.toggleMulti(id); // pilih beberapa ikon
          App.select(state.selectedId === id ? null : id); // klik sekali = pilih / batal pilih
          return;
        }
        node.classList.remove('is-dragging');
        layers.target.setAttribute('display', 'none');
        App.reorder(from, to);
      }

      /** Ganti isi artwork satu ikon (mis. setelah warna diubah) tanpa membangun ulang pratinjau. */
      function refreshArtwork(item) {
        const ref = nodes.get(item.id);
        if (ref) ref.art.replaceChildren(document.importNode(item.node, true));
      }

      return { mount, sync, refreshArtwork };
    })();

    /* =====================================================================
     * 8. SUMBER GOOGLE DRIVE — lewat Google Apps Script (aksi "list_svg")
     * ===================================================================== */
    const DriveSource = {
      endpoint() {
        if (window.KEKAL_ARRANGER_ENDPOINT) return window.KEKAL_ARRANGER_ENDPOINT;
        return typeof GOOGLE_APPS_SCRIPT_URL !== 'undefined' ? GOOGLE_APPS_SCRIPT_URL : '';
      },

      async list(folderUrl) {
        const endpoint = this.endpoint();
        if (!endpoint) throw new Error('URL Google Apps Script belum diatur.');

        let response;
        try {
          response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'list_svg', drive_folder_url: folderUrl })
          });
        } catch (err) {
          throw new Error('Gagal terhubung ke Google Apps Script.');
        }

        const data = await response.json().catch(() => null);
        if (!data) throw new Error('Respons Apps Script tidak valid.');
        if (data.status !== 'success') throw new Error(data.message || 'Gagal membaca folder Drive.');
        if (!Array.isArray(data.files)) throw new Error('Apps Script belum diperbarui: aksi list_svg belum di-deploy.');
        return data;
      },

      /** Kirim satu aksi ke Apps Script; error bila status bukan "success". */
      async post(body) {
        const endpoint = this.endpoint();
        if (!endpoint) throw new Error('URL Google Apps Script belum diatur.');

        let response;
        try {
          response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(body)
          });
        } catch (err) {
          throw new Error('Gagal terhubung ke Google Apps Script.');
        }

        const data = await response.json().catch(() => null);
        if (!data) throw new Error('Respons Apps Script tidak valid.');
        // Apps Script lama meneruskan aksi tak dikenal ke cabang laporan Telegram
        if (/Laporan berhasil dikirim/i.test(data.message || '')) throw new Error('Apps Script belum diperbarui: aksi mode desainer belum di-deploy.');
        if (data.status !== 'success') throw new Error(data.message || 'Permintaan ke Drive gagal.');
        return data;
      }
    };

    /* =====================================================================
     * 8b. ADOBE STOCK — kirim judul & keyword ke plugin "KEKAL Adobe Stock Helper"
     *     Data dikirim lewat URL, localStorage, dan postMessage (dibaca plugin).
     * ===================================================================== */
    const AdobeBridge = {
      UPLOAD_URL: 'https://contributor.stock.adobe.com/en/uploads',
      MESSAGE_TYPE: 'KEKAL_ADOBE_AUTOFILL',
      LIMITS: { title: 200, keywordsMin: 5, keywordsMax: 49 },

      /** Keyword unik (tanpa beda huruf besar/kecil), maksimal 49 sesuai aturan Adobe Stock. */
      keywords(raw) {
        const seen = new Set();
        return String(raw || '').split(',').map((k) => k.trim()).filter((k) => {
          const key = k.toLowerCase();
          if (!k || k === '-' || seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      },

      payload(project) {
        const all = this.keywords(project.keyword);
        return {
          title: String(project.judul || '').trim().slice(0, this.LIMITS.title),
          keywords: all.slice(0, this.LIMITS.keywordsMax),
          droppedKeywords: Math.max(0, all.length - this.LIMITS.keywordsMax),
          project: project.title,
          savedAt: Date.now()
        };
      },

      open(payload) {
        try {
          localStorage.setItem('kekal_adobe_autofill', JSON.stringify(payload));
        } catch (err) { /* penyimpanan diblokir: URL & postMessage tetap jalan */ }
        window.postMessage({ type: this.MESSAGE_TYPE, payload }, window.location.origin);

        const params = new URLSearchParams({ kekal_title: payload.title, kekal_keyword: payload.keywords.join(', ') });
        return window.open(`${this.UPLOAD_URL}?${params}`, '_blank', 'noopener');
      }
    };

    /* =====================================================================
     * 8d. WARNA IKON — deteksi otomatis semua warna (seperti "Selection colors"
     *     di Figma) lalu ubah sekaligus di semua ikon. Warna dibaca dari gaya
     *     yang benar-benar tampil (atribut, style, class CSS, warisan, default hitam).
     * ===================================================================== */
    const Colors = (() => {
      const SHAPES = 'path, rect, circle, ellipse, line, polyline, polygon, text, tspan, use';
      const NO_PAINT = 'defs, clipPath, mask, symbol, pattern, marker';
      const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
      let frame = 0;
      let pending = null;

      /** "rgb(1, 2, 3)" / "rgba(...)" → "#010203"; selain itu null (none, url(), transparan penuh). */
      function toHex(value) {
        const m = String(value || '').match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i);
        if (!m) return null;
        if (m[4] !== undefined && parseFloat(m[4]) === 0) return null;
        return '#' + [m[1], m[2], m[3]].map((v) => Math.round(Number(v)).toString(16).padStart(2, '0')).join('');
      }
      const normalize = (value) => {
        const m = String(value || '').trim().match(HEX);
        if (!m) return null;
        const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
        return '#' + h.toLowerCase();
      };
      const scope = () => (state.mode === 'designer' ? state.items : activeItems());
      /** Warna yang tampil: diatur khusus ikon ini > diubah untuk semua ikon > warna asli. */
      function effective(item, hex) {
        const own = item.colorOverrides && item.colorOverrides[hex];
        return own || state.colors[hex] || hex;
      }
      const elementsOf = (node) => [node, ...node.querySelectorAll('*')];

      /** Deklarasi di atribut style ditulis manual agar hasil ekspor tetap hex biasa (#ff6600). */
      const declsOf = (el) => (el.getAttribute('style') || '').split(';').map((d) => d.trim()).filter(Boolean);
      const declName = (d) => d.split(':')[0].trim().toLowerCase();
      function inlineValue(el, prop) {
        const decl = declsOf(el).find((d) => declName(d) === prop);
        return decl ? decl.slice(decl.indexOf(':') + 1).trim() : '';
      }
      function setInline(el, prop, value) {
        const decls = declsOf(el).filter((d) => declName(d) !== prop);
        if (value) decls.push(`${prop}:${value}`);
        if (decls.length) el.setAttribute('style', decls.join(';'));
        else el.removeAttribute('style');
      }

      /** Catat warna asli tiap elemen (sekali per ikon, sebelum ada perubahan warna). */
      function analyze(item) {
        if (item.paints) return;
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        const paints = [];
        try {
          const original = elementsOf(item.node);
          elementsOf(clone).forEach((el, i) => {
            const props = el.localName === 'stop' ? ['stop-color']
              : el.matches(SHAPES) && !el.closest(NO_PAINT) ? ['fill', 'stroke'] : [];
            if (!props.length) return;
            const computed = getComputedStyle(el);
            props.forEach((prop) => {
              const hex = toHex(computed.getPropertyValue(prop));
              if (!hex || !original[i]) return;
              paints.push({ i, prop, hex, inline: inlineValue(original[i], prop) });
            });
          });
        } finally {
          host.remove();
        }
        item.paints = paints;
      }

      /** Terapkan peta warna (asli → baru) ke ikon; warna yang tidak diubah dikembalikan seperti semula. */
      function apply(item) {
        analyze(item);
        const els = elementsOf(item.node);
        item.paints.forEach((p) => {
          if (!els[p.i]) return;
          const to = effective(item, p.hex);
          setInline(els[p.i], p.prop, to !== p.hex ? to : p.inline);
        });
      }

      /** Ringkasan perubahan warna yang mengenai ikon ini ('' = warna asli). */
      function keyOf(item) {
        if (!item.paints) return '';
        const used = [...new Set(item.paints.map((p) => p.hex))].sort();
        return used.filter((hex) => effective(item, hex) !== hex)
          .map((hex) => `${hex}>${effective(item, hex)}`).join(',');
      }

      /** SVG mandiri dengan warna baru, ukuran & viewBox sama seperti file asli. */
      function serialize(item) {
        const vb = item.viewBox;
        const doc = document.implementation.createDocument(SVG_NS, 'svg', null);
        const root = doc.documentElement;
        root.setAttribute('version', '1.1');
        root.setAttribute('width', round(vb.w));
        root.setAttribute('height', round(vb.h));
        root.setAttribute('viewBox', `${round(vb.x)} ${round(vb.y)} ${round(vb.w)} ${round(vb.h)}`);
        root.appendChild(doc.importNode(item.node, true));
        root.querySelectorAll('[data-kd-net]').forEach((el) => { el.removeAttribute('data-kd-net'); el.removeAttribute('data-kd-net-sig'); }); // data bantu Paint tidak ikut file
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(doc);
      }

      function refreshThumb(item) {
        const text = keyOf(item) ? serialize(item) : item.text;
        URL.revokeObjectURL(item.thumb);
        item.thumb = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
      }

      /** Ikon baru: catat warna aslinya lalu ikutkan perubahan warna yang sedang berlaku. */
      function sync() {
        state.items.forEach((item) => {
          if (item.paints) return;
          apply(item);
          if (keyOf(item)) refreshThumb(item);
        });
      }

      /**
       * Daftar warna dikelompokkan menurut warna yang SEDANG dipakai (seperti Figma):
       * dua warna asli yang disamakan menjadi satu baris. Urut dari yang paling banyak dipakai.
       */
      function palette() {
        const items = scope();
        const map = new Map();
        items.forEach((item) => {
          analyze(item);
          item.paints.forEach((p) => {
            const key = effective(item, p.hex);
            if (!map.has(key)) map.set(key, { key, origins: new Set(), items: new Set(), pins: new Set(), uses: 0 });
            const entry = map.get(key);
            entry.origins.add(p.hex);
            if (item.colorOverrides && item.colorOverrides[p.hex]) entry.pins.add(item.id);
            entry.items.add(item.id);
            entry.uses++;
          });
        });
        return { total: items.length, list: [...map.values()].sort((a, b) => b.items.size - a.items.size || b.uses - a.uses) };
      }

      /**
       * Semua yang saat ini tampil sebagai `key`: warna asli yang diubah bersama (origins)
       * dan warna yang diatur khusus per ikon (pins: [ikon, warna asli]).
       */
      function targetsOf(key) {
        const origins = new Set();
        const pins = [];
        state.items.forEach((item) => (item.paints || []).forEach((p) => {
          if (effective(item, p.hex) !== key) return;
          if (item.colorOverrides && item.colorOverrides[p.hex]) pins.push([item, p.hex]);
          else origins.add(p.hex);
        }));
        return { origins: [...origins], pins };
      }

      function assign(targets, hex) {
        targets.origins.forEach((origin) => {
          if (hex === origin) delete state.colors[origin];
          else state.colors[origin] = hex;
        });
        targets.pins.forEach(([item, origin]) => {
          if (hex === (state.colors[origin] || origin)) delete item.colorOverrides[origin];
          else item.colorOverrides[origin] = hex;
        });
      }

      const hasOwnColors = (item) => !!(item.colorOverrides && Object.keys(item.colorOverrides).length);

      function render() {
        const box = $('#kd-colors');
        if (!box) return;
        const { total, list } = palette();
        const changed = Object.keys(state.colors).some((hex) => state.colors[hex] !== hex) || state.items.some(hasOwnColors);
        const uniform = total > 1 && list.length > 0 && list.every((c) => c.items.size === total);

        $('#kd-colors-count').textContent = `${list.length} warna`;
        $('#kd-colors-reset').classList.toggle('hidden', !changed);
        const note = $('#kd-colors-note');
        note.className = `text-[11px] min-w-0 flex-1 truncate ${!total || !list.length ? 'text-kd-muted' : uniform ? 'text-kd-brand-dark font-semibold' : 'text-[#AA5A00] font-semibold'}`;
        note.title = !total ? 'Muat ikon untuk melihat warnanya.'
          : !list.length ? 'Tidak ada warna solid yang terdeteksi.'
          : uniform ? `Semua ${total} ikon memakai warna yang seragam. Ubah satu warna, semua ikon ikut berubah.`
          : 'Warna belum seragam antar ikon. Ubah warna di bawah untuk menyamakan — berlaku ke semua ikon yang memakainya.';
        note.textContent = !total ? 'Muat ikon dulu.'
          : !list.length ? 'Tidak ada warna solid.'
          : uniform ? `✓ Seragam di ${total} ikon` : '⚠ Belum seragam antar ikon';

        Palette.render();
        renderItem();
      }

      /**
       * Ubah satu baris warna (semua warna asli di dalamnya) di semua ikon.
       * `live` = sedang menggeser color picker: daftar tidak dirender ulang agar picker tetap terbuka,
       * dan kelompok warna asli dikunci selama sesi geser itu.
       */
      let session = null;
      let selKey = null; // warna ikon yang sedang dibuka detailnya
      function set(key, to, { live = false } = {}) {
        const hex = normalize(to);
        if (!hex) return View.toast('Kode warna tidak valid. Contoh: #9FD0EE', 'error');
        if (!live && selKey === key) selKey = hex;
        const targets = session && session.key === key ? session.targets : targetsOf(key);
        assign(targets, hex);

        if (live) {
          session = { key, targets };
          pending = { key, hex };
          if (!frame) {
            frame = requestAnimationFrame(() => {
              frame = 0;
              state.items.forEach((item) => {
                apply(item);
                Preview.refreshArtwork(item);
              });
              document.querySelectorAll(`[data-color-row="${pending.key}"]`).forEach((row) => {
                const lab = row.querySelector('label');
                if (lab) lab.style.background = pending.hex;
                const hx = row.querySelector('[data-color-hex]');
                if (hx) hx.value = pending.hex.toUpperCase();
                if (row.hasAttribute('data-color-sel')) row.style.background = pending.hex;
              });
            });
          }
          return;
        }
        session = null;
        commit();
      }

      /** Kembalikan satu baris (dipisah lagi ke warna asli masing-masing) atau semuanya. */
      function reset(key) {
        if (key) {
          const targets = targetsOf(key);
          targets.origins.forEach((origin) => delete state.colors[origin]);
          targets.pins.forEach(([item, origin]) => delete item.colorOverrides[origin]);
        } else {
          state.colors = {};
          state.items.forEach((item) => { item.colorOverrides = {}; });
        }
        session = null;
        commit();
      }

      /** Terapkan ke semua ikon, perbarui thumbnail, lalu render ulang semua bagian. */
      function commit() {
        History.colorsCommitted();
        state.items.forEach((item) => {
          apply(item);
          refreshThumb(item);
        });
        App.refresh();
        state.items.forEach((item) => Preview.refreshArtwork(item));
      }

      /** Kembalikan gaya asli ikon & lupakan catatan warnanya (dianalisis ulang nanti). */
      function forget(item) {
        if (!item.paints) return;
        const els = elementsOf(item.node);
        item.paints.forEach((p) => { if (els[p.i]) setInline(els[p.i], p.prop, p.inline); });
        item.paints = null;
      }

      /** Ganti beberapa baris sekaligus; kelompok warna asli dihitung dulu agar tidak saling tertukar. */
      function setMany(pairs) {
        pairs.map(([key, to]) => [targetsOf(key), normalize(to)])
          .filter(([, hex]) => hex)
          .forEach(([targets, hex]) => assign(targets, hex));
        session = null;
        commit();
      }

      const rows = () => palette().list;

      /* ---------- warna per ikon (ikon yang sedang dipilih) ---------- */

      let pipette = null;     // { id, key }: warna di ikon aktif yang menunggu warna dari pipet
      let itemSession = null; // kunci kelompok warna selama menggeser color picker
      const activeItem = () => activeItems().find((it) => it.id === state.selectedId) || null;
      const itemById = (id) => state.items.find((it) => it.id === Number(id));

      function itemRows(item) {
        analyze(item);
        const map = new Map();
        item.paints.forEach((p) => {
          const key = effective(item, p.hex);
          if (!map.has(key)) map.set(key, { key, origins: new Set(), own: false, uses: 0 });
          const entry = map.get(key);
          entry.origins.add(p.hex);
          entry.uses++;
          if (item.colorOverrides && item.colorOverrides[p.hex]) entry.own = true;
        });
        return [...map.values()].sort((a, b) => b.uses - a.uses);
      }

      /** Ubah satu warna HANYA di ikon `id`. */
      function setItem(id, key, to, opts) { return setItems([id], key, to, opts); }

      /** Ubah satu warna HANYA di ikon-ikon `ids` (ikon terpilih). */
      function setItems(ids, key, to, { live = false } = {}) {
        const list = ids.map(itemById).filter(Boolean);
        if (!list.length) return;
        const hex = normalize(to);
        if (!hex) return View.toast('Kode warna tidak valid. Contoh: #9FD0EE', 'error');
        const tag = list.map((it) => it.id).join(',');
        const sess = itemSession && itemSession.tag === tag && itemSession.key === key ? itemSession : null;
        const map = new Map();
        list.forEach((item) => {
          analyze(item);
          const origins = sess ? (sess.map.get(item.id) || [])
            : [...new Set(item.paints.filter((p) => effective(item, p.hex) === key).map((p) => p.hex))];
          map.set(item.id, origins);
          item.colorOverrides = item.colorOverrides || {};
          origins.forEach((origin) => {
            if (hex === (state.colors[origin] || origin)) delete item.colorOverrides[origin];
            else item.colorOverrides[origin] = hex;
          });
        });
        if (live) {
          itemSession = { tag, key, map };
          list.forEach((item) => { apply(item); Preview.refreshArtwork(item); });
          document.querySelectorAll(`[data-item-row="${key}"]`).forEach((row) => {
            const lab = row.querySelector('label');
            if (lab) lab.style.background = hex;
            const hx = row.querySelector('[data-item-hex]');
            if (hx) hx.value = hex.toUpperCase();
            if (row.hasAttribute('data-item-sel')) row.style.background = hex;
          });
          return;
        }
        if (itemSelKey === key) itemSelKey = hex;
        itemSession = null;
        noteStyle(ids, [hex]);
        commit();
      }

      /** Ganti beberapa warna sekaligus HANYA di ikon-ikon `ids`; satu langkah undo. */
      function setItemsMany(ids, pairs, { record = true } = {}) {
        const list = ids.map(itemById).filter(Boolean);
        if (!list.length) return;
        const plan = [];
        pairs.forEach(([key, to]) => {
          const hex = normalize(to);
          if (!hex) return;
          list.forEach((item) => {
            analyze(item);
            const origins = [...new Set(item.paints.filter((p) => effective(item, p.hex) === key).map((p) => p.hex))];
            plan.push([item, origins, hex]);
          });
        });
        plan.forEach(([item, origins, hex]) => {
          item.colorOverrides = item.colorOverrides || {};
          origins.forEach((origin) => {
            if (hex === (state.colors[origin] || origin)) delete item.colorOverrides[origin];
            else item.colorOverrides[origin] = hex;
          });
        });
        itemSession = null;
        itemSelKey = null;
        if (record) noteStyle(ids, pairs.map(([, to]) => normalize(to)).filter(Boolean));
        commit();
      }

      /* ---------- gaya terakhir: kombinasi warna ikon yang terakhir diedit ---------- */
      const GAYA_KEY = 'kd-gaya-terakhir';
      const isNeutralHex = (hex) => {
        const n = parseInt(String(hex).slice(1), 16);
        const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const l = (max + min) / 2;
        const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
        return sat < 0.12 || l < 0.08 || l > 0.96;
      };
      let usedTick = 0;
      const usedAt = new Map(); // hex → urutan terakhir dipakai
      let lastStyle = null;
      function loadStyle() {
        if (lastStyle) return lastStyle;
        try { const v = JSON.parse(localStorage.getItem(GAYA_KEY) || '[]'); lastStyle = Array.isArray(v) ? v.filter((h) => /^#[0-9a-f]{6}$/i.test(h)).slice(0, 5) : []; } catch (e) { lastStyle = []; }
        return lastStyle;
      }
      /** Catat warna yang baru dipakai & simpan kombinasi (maks. 5) dari ikon yang diedit. */
      function noteStyle(ids, hexes) {
        hexes.forEach((h) => usedAt.set(String(h).toLowerCase(), ++usedTick));
        const item = itemById(ids[0]);
        if (!item) return;
        const rows = itemRows(item).filter((r) => !isNeutralHex(r.key));
        if (!rows.length) return;
        const pick = rows.slice().sort((a, b) => (usedAt.get(b.key) || 0) - (usedAt.get(a.key) || 0) || b.uses - a.uses).slice(0, 5);
        pick.sort((a, b) => b.uses - a.uses); // urut dominan agar bagian utama ↔ bagian utama
        lastStyle = pick.map((r) => r.key);
        try { localStorage.setItem(GAYA_KEY, JSON.stringify(lastStyle)); } catch (e) { /* abaikan */ }
      }
      const styleColors = () => loadStyle().slice();

      /** Terapkan gaya terakhir ke ikon terpilih: warna dominan ← gaya ke-1, dst. */
      function applyStyle() {
        const ids = selectedIds();
        const style = loadStyle();
        if (!ids.length || !style.length) return;
        const rows = selectionRows(ids).list.filter((r) => !isNeutralHex(r.key));
        if (!rows.length) return View.toast('Ikon terpilih tidak punya warna (selain hitam/putih/abu-abu) untuk diganti.', 'error');
        setItemsMany(ids, rows.slice(0, style.length).map((r, i) => [r.key, style[i]]), { record: false });
        View.toast(`Gaya terakhir (${style.length} warna) diterapkan ke ${ids.length > 1 ? `${ids.length} ikon terpilih` : 'ikon ini'}. Seret blok warna untuk menukar bila perlu.`);
      }

      /** Acak posisi warna di ikon terpilih (hitam/putih/abu-abu tetap). */
      function shuffleItems() {
        const ids = selectedIds();
        const keys = selectionRows(ids).list.map((r) => r.key).filter((k) => !isNeutralHex(k));
        if (keys.length < 2) return View.toast('Butuh minimal 2 warna (selain hitam/putih/abu-abu) untuk diacak.', 'error');
        let order;
        do {
          order = keys.slice();
          for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        } while (order.every((k, i) => k === keys[i]));
        setItemsMany(ids, keys.map((k, i) => [k, order[i]]));
        View.toast('Warna diacak. Klik Acak lagi untuk kombinasi lain · Ctrl/Cmd+Z untuk batal.');
      }

      /** Tukar dua warna (hasil seret blok strip). */
      function swapColors(a, b, sel) {
        if (!a || !b || a === b) return;
        if (sel) {
          const ids = selectedIds();
          if (!ids.length) return;
          setItemsMany(ids, [[a, b], [b, a]]);
          itemSelKey = b;
          renderItem();
        } else {
          selKey = b;
          setMany([[a, b], [b, a]]);
        }
        View.toast(`Warna ${a.toUpperCase()} ↔ ${b.toUpperCase()} ditukar${sel ? ' di ikon terpilih' : ' di semua ikon'}.`);
      }

      /** Ikon sasaran palet: ikon terpilih (mode "Ikon terpilih"), atau [] = semua ikon. */
      function scopeIds() {
        const ids = selectedIds();
        return ids.length && colorScope === 'sel' ? ids : [];
      }
      /** Warna-warna di sasaran palet (ikon terpilih / semua ikon). */
      function scopeRows() {
        const ids = scopeIds();
        return ids.length ? selectionRows(ids).list : palette().list;
      }

      function resetItems(ids) {
        const list = ids.map(itemById).filter(Boolean);
        if (!list.length) return;
        list.forEach((item) => { item.colorOverrides = {}; });
        pipette = null;
        commit();
      }

      function resetItem(id) {
        const item = itemById(id);
        if (!item) return;
        item.colorOverrides = {};
        pipette = null;
        commit();
      }

      function togglePipette(key) {
        const item = activeItem();
        if (!item) return;
        pipette = pipette && pipette.key === key ? null : { id: item.id, key };
        renderItem();
        Palette.render();
      }

      const pipetteActive = () => !!pipette;

      /** Pakai warna hasil pipet. false = pipet tidak aktif. */
      function pipetteApply(value) {
        if (!pipette) return false;
        const hex = normalize(value);
        if (!hex) return false;
        const { id, key } = pipette;
        pipette = null;
        setItem(id, key, hex);
        View.toast(key === hex ? 'Warnanya sudah sama.' : `Warna ${key.toUpperCase()} di ikon ini diganti ${hex.toUpperCase()}.`);
        return true;
      }

      function pipetteCancel() {
        if (!pipette) return false;
        pipette = null;
        renderItem();
        Palette.render();
        return true;
      }

      /** Warna dari bentuk yang diklik di kanvas (dibaca dari data warna, aman saat mode outline). */
      function sampleCanvas(target) {
        const node = target && target.closest && target.closest('.kd-item');
        if (!node) return null;
        const item = itemById(node.getAttribute('data-id'));
        const art = node.children[1];
        const root = art && art.firstElementChild;
        if (!item || !root) return null;
        const i = elementsOf(root).indexOf(target);
        if (i < 0) return null;
        analyze(item);
        const paints = item.paints.filter((p) => p.i === i);
        const paint = paints.find((p) => p.prop === 'fill') || paints[0];
        return paint ? effective(item, paint.hex) : null;
      }

      /* ---------- strip warna gabungan: semua ikon / ikon terpilih ---------- */
      let colorScope = 'sel';   // 'sel' = ubah di ikon terpilih saja, 'all' = semua ikon
      let scopeSig = '';        // pilihan ikon terakhir (pilihan baru → kembali ke 'sel')
      let itemSelKey = null;    // warna terbuka di mode ikon terpilih

      /** Gabungan warna ikon-ikon terpilih (urut: dipakai di paling banyak ikon). */
      function selectionRows(ids) {
        const items = ids.map(itemById).filter(Boolean);
        const map = new Map();
        items.forEach((item) => itemRows(item).forEach((r) => {
          if (!map.has(r.key)) map.set(r.key, { key: r.key, origins: new Set(), own: false, uses: 0, icons: 0 });
          const e = map.get(r.key);
          r.origins.forEach((o) => e.origins.add(o));
          e.own = e.own || r.own;
          e.uses += r.uses;
          e.icons++;
        }));
        return { items, list: [...map.values()].sort((a, b) => b.icons - a.icons || b.uses - a.uses) };
      }

      function setScope(scope) {
        colorScope = scope === 'all' ? 'all' : 'sel';
        if (pipette && colorScope === 'all') pipette = null;
        renderItem();
        Palette.render();
      }

      /** Dipanggil saat pilihan ikon / warna berubah: strip mengikuti ikon terpilih. */
      function renderItem() {
        const old = $('#kd-item-colors');
        if (old) { old.classList.add('hidden'); old.innerHTML = ''; }
        const ids = selectedIds();
        const sig = ids.join(',');
        if (sig !== scopeSig) { scopeSig = sig; colorScope = 'sel'; itemSelKey = null; }
        const single = ids.length === 1 ? activeItem() : null;
        if (pipette && (!single || pipette.id !== single.id || colorScope !== 'sel')) {
          pipette = null;
          Palette.render();
        }
        $('#kd-stage').classList.toggle('kd-pipette', !!pipette);
        renderStrip(ids);
        Palette.renderTarget();
      }

      function renderStrip(ids) {
        const box = $('#kd-colors');
        if (!box) return;
        const { total, list } = palette();
        const selMode = ids.length > 0 && colorScope === 'sel';
        const selInfo = ids.length ? selectionRows(ids) : null;
        const usedBySel = new Set(selInfo ? selInfo.list.map((r) => r.key) : []);
        const nums = ids.map((id) => activeItems().findIndex((it) => it.id === id) + 1).sort((a, b) => a - b);
        const label = ids.length === 1 ? `ikon ${nums[0]}` : `${ids.length} ikon`;

        // Sakelar cakupan (hanya saat ada ikon terpilih)
        const scopeBar = ids.length ? `
          <div class="flex items-center gap-1.5 mb-1.5">
            <span class="text-[11px] text-kd-muted shrink-0">Ubah untuk:</span>
            <div class="grid grid-cols-2 gap-0.5 p-0.5 rounded-lg bg-kd-surface flex-1 min-w-0">
              <button type="button" data-action="color-scope" data-scope="sel" aria-pressed="${selMode}" class="h-6 rounded-md text-[11px] font-bold truncate ${selMode ? 'bg-white text-kd-brand shadow-sm' : 'text-kd-muted hover:text-kd-ink'}" title="Perubahan warna hanya untuk ${label} terpilih (ikon ${nums.join(', ')})">Ikon terpilih (${ids.length})</button>
              <button type="button" data-action="color-scope" data-scope="all" aria-pressed="${!selMode}" class="h-6 rounded-md text-[11px] font-bold truncate ${!selMode ? 'bg-white text-kd-brand shadow-sm' : 'text-kd-muted hover:text-kd-ink'}" title="Perubahan warna berlaku ke semua ikon yang memakai warna itu">Semua ikon</button>
            </div>
          </div>` : '';

        // Acak + gaya terakhir (mode ikon terpilih)
        const tools = () => {
          const style = loadStyle();
          const tb = 'h-7 shrink-0 rounded-md text-[11px] font-bold inline-flex items-center gap-1 px-2';
          return `
          <div class="flex items-center gap-1.5 mt-1.5">
            <button type="button" data-action="item-shuffle" class="${tb} border border-kd-line bg-white text-kd-ink hover:border-kd-brand hover:text-kd-brand" title="Acak posisi warna di ${label} (hitam/putih/abu-abu tetap). Seret blok warna untuk menukar manual.">${icon('shuffle', 'w-3.5 h-3.5')}Acak</button>
            <span class="flex-1"></span>
            ${style.length ? `
            <span class="text-[11px] text-kd-muted shrink-0">Gaya terakhir</span>
            <span class="kd-gaya" title="Gaya terakhir: ${style.map((h) => h.toUpperCase()).join(', ')}">${style.map((h) => `<i style="background:${h}"></i>`).join('')}</span>
            <button type="button" data-action="item-style" class="${tb} bg-kd-brand text-white hover:bg-kd-brand-dark" title="Timpa warna ${label} dengan ${style.length} warna gaya terakhir (warna dominan ← gaya ke-1, dst.; warna selebihnya tetap)">Terapkan</button>`
            : '<span class="text-[11px] text-kd-muted truncate cursor-help" title="Edit warna satu ikon dulu — kombinasinya tersimpan sebagai gaya terakhir, lalu bisa diterapkan ke ikon lain sekali klik.">Gaya terakhir: belum ada</span>'}
          </div>`;
        };

        if (selMode) {
          const rowsSel = selInfo.list;
          const items = selInfo.items;
          if (!rowsSel.some((r) => r.key === itemSelKey)) itemSelKey = rowsSel.length ? rowsSel[0].key : null;
          const sel = rowsSel.find((r) => r.key === itemSelKey);
          const anyOwn = items.some(hasOwnColors);
          const detail = (r) => {
            const origins = [...r.origins].sort().map((hex) => hex.toUpperCase()).join(', ');
            const active = pipette && pipette.key === r.key;
            return `
            <div class="mt-2 flex items-center gap-2 rounded-lg border ${active ? 'border-kd-brand ring-2 ring-kd-brand/30' : r.own ? 'border-kd-brand bg-kd-brand-light/40' : 'border-kd-line'} px-1.5 py-1" data-item-row="${r.key}">
              <label class="relative w-7 h-7 shrink-0 rounded-md border border-kd-line cursor-pointer overflow-hidden" style="background:${r.key}" title="Ubah warna ini di ${label} terpilih saja">
                <input type="color" data-item-color="${r.key}" value="${r.key}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Ubah warna ${r.key} di ikon terpilih">
              </label>
              <input type="text" data-item-hex="${r.key}" value="${r.key.toUpperCase()}" maxlength="7" spellcheck="false" aria-label="Kode warna ikon terpilih"
                class="w-[84px] h-7 shrink-0 rounded-md border border-kd-line px-2 text-xs font-mono font-semibold text-kd-ink uppercase outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20">
              <span class="min-w-0 flex-1 text-[11px] leading-tight text-kd-muted">
                <span class="block ${r.icons === items.length ? 'text-kd-brand-dark font-semibold' : ''}">${items.length > 1 ? `${r.icons}/${items.length} ikon terpilih` : `${r.uses} bagian`}</span>
                ${r.own ? `<span class="block truncate" title="Warna asli: ${origins}">diatur sendiri · asli ${origins}</span>` : ''}
              </span>
              ${items.length === 1 ? `<button type="button" data-action="item-pipette" data-hex="${r.key}" aria-pressed="${!!active}"
                class="w-7 h-7 shrink-0 rounded-md border grid place-items-center ${active ? 'border-kd-brand bg-kd-brand text-white' : 'border-kd-line text-kd-muted hover:text-kd-brand hover:border-kd-brand'}"
                title="Pipet: klik bentuk di ikon lain pada kanvas (atau warna palet / strip) untuk menyamakan warnanya" aria-label="Pipet untuk warna ${r.key.toUpperCase()}">${icon('eyedropper', 'w-4 h-4')}</button>` : ''}
              ${anyOwn ? `<button type="button" data-action="item-colors-reset" class="w-7 h-7 shrink-0 rounded-md grid place-items-center text-kd-muted hover:text-kd-brand hover:bg-white" title="Kembalikan warna ${items.length === 1 ? 'ikon ini' : 'ikon terpilih'}" aria-label="Kembalikan warna ikon terpilih">${icon('refresh', 'w-4 h-4')}</button>` : ''}
            </div>
            ${pipette ? `<p class="mt-1 text-[11px] text-kd-brand-dark font-semibold">Pipet aktif untuk ${pipette.key.toUpperCase()} — klik bentuk pada ikon lain di kanvas, warna palet, atau warna di strip. Esc untuk batal.</p>` : ''}`;
          };
          box.innerHTML = scopeBar + (rowsSel.length ? `
          <div class="kd-cstrip" role="listbox" aria-label="Warna ikon terpilih">
            ${rowsSel.map((r) => `<button type="button" draggable="true" role="option" aria-selected="${r.key === itemSelKey}" data-item-row="${r.key}" data-item-sel="${r.key}" class="kd-cs${r.key === itemSelKey ? ' on' : ''}" style="background:${r.key}" title="${r.key.toUpperCase()}${items.length > 1 ? ` · ${r.icons}/${items.length} ikon terpilih` : ''}${r.own ? ' · diatur sendiri' : ''}" aria-label="Warna ${r.key.toUpperCase()}">${r.own ? '<i></i>' : ''}</button>`).join('')}
          </div>
          ${tools()}
          ${sel ? detail(sel) : ''}` : '<p class="text-xs text-kd-muted">Tidak ada warna solid di ikon terpilih.</p>');
        } else {
          // Semua ikon (warna yang dipakai ikon terpilih ditandai, lainnya diredupkan)
          if (!list.some((c) => c.key === selKey)) selKey = (ids.length && list.find((c) => usedBySel.has(c.key)) || list[0] || {}).key || null;
          const sel = list.find((c) => c.key === selKey);
          const detail = (c) => {
            const key = c.key;
            const origins = [...c.origins].sort();
            const isChanged = origins.some((hex) => hex !== key);
            const originText = origins.map((hex) => hex.toUpperCase()).join(', ');
            return `
            <div class="mt-2 flex items-center gap-2 rounded-lg border ${isChanged ? 'border-kd-brand bg-kd-brand-light/40' : 'border-kd-line'} px-1.5 py-1" data-color-row="${key}">
              <label class="relative w-7 h-7 shrink-0 rounded-md border border-kd-line cursor-pointer overflow-hidden" style="background:${key}" title="Klik untuk mengubah warna (semua ikon)">
                <input type="color" data-color-from="${key}" value="${key}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Ubah warna ${key}">
              </label>
              <input type="text" data-color-hex="${key}" value="${key.toUpperCase()}" maxlength="7" spellcheck="false" aria-label="Kode warna"
                class="w-[84px] h-7 shrink-0 rounded-md border border-kd-line px-2 text-xs font-mono font-semibold text-kd-ink uppercase outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20">
              <span class="min-w-0 flex-1 text-[11px] leading-tight text-kd-muted">
                <span class="block ${c.items.size === total ? 'text-kd-brand-dark font-semibold' : ''}">${c.items.size}/${total} ikon</span>
                ${isChanged ? `<span class="block truncate" title="Warna asli: ${originText}">asli ${originText}</span>` : ''}
                ${c.pins.size ? `<span class="block truncate text-kd-brand-dark" title="Warna ini diatur khusus di ${c.pins.size} ikon">${c.pins.size} ikon diatur sendiri</span>` : ''}
              </span>
              ${isChanged ? `<button type="button" data-action="color-reset" data-hex="${key}" class="w-7 h-7 shrink-0 rounded-md grid place-items-center text-kd-muted hover:text-kd-brand hover:bg-white" title="${origins.length > 1 ? 'Pisahkan lagi ke warna asli masing-masing' : 'Kembalikan warna asli'}" aria-label="Kembalikan warna asli">${icon('refresh', 'w-4 h-4')}</button>` : ''}
            </div>`;
          };
          box.innerHTML = scopeBar + (list.length ? `
          <div class="kd-cstrip" role="listbox" aria-label="Warna ikon">
            ${list.map((c) => {
              const changed = [...c.origins].some((hex) => hex !== c.key);
              const dim = ids.length && !usedBySel.has(c.key);
              return `<button type="button" draggable="true" role="option" aria-selected="${c.key === selKey}" data-color-row="${c.key}" data-color-sel="${c.key}" class="kd-cs${c.key === selKey ? ' on' : ''}${dim ? ' dim' : ''}" style="background:${c.key}" title="${c.key.toUpperCase()} · ${c.items.size}/${total} ikon${changed ? ' · diubah' : ''}${ids.length && !dim ? ' · dipakai ikon terpilih' : ''}" aria-label="Warna ${c.key.toUpperCase()}, ${c.items.size} dari ${total} ikon">${changed ? '<i></i>' : ''}</button>`;
            }).join('')}
          </div>
          ${sel ? detail(sel) : ''}` : '');
        }
        if (!box.dataset.dragBound) {
          box.dataset.dragBound = '1';
          let from = null; // { key, sel }
          const pick = (e) => e.target.closest && e.target.closest('.kd-cstrip [data-item-sel], .kd-cstrip [data-color-sel]');
          const clear = () => box.querySelectorAll('.kd-cs.kd-drag-from, .kd-cs.kd-drag-over').forEach((n) => n.classList.remove('kd-drag-from', 'kd-drag-over'));
          box.addEventListener('dragstart', (e) => {
            const b = pick(e);
            if (!b) return;
            from = { key: b.dataset.itemSel || b.dataset.colorSel, sel: !!b.dataset.itemSel };
            b.classList.add('kd-drag-from');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', from.key);
          });
          box.addEventListener('dragover', (e) => {
            const b = pick(e);
            if (!b || !from) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            box.querySelectorAll('.kd-cs.kd-drag-over').forEach((n) => n !== b && n.classList.remove('kd-drag-over'));
            b.classList.add('kd-drag-over');
          });
          box.addEventListener('drop', (e) => {
            const b = pick(e);
            if (!b || !from) return;
            e.preventDefault();
            e.stopPropagation();
            const f = from;
            from = null;
            clear();
            swapColors(f.key, b.dataset.itemSel || b.dataset.colorSel, f.sel);
          });
          box.addEventListener('dragend', () => { from = null; clear(); });
        }
        if (!box.dataset.selBound) {
          box.dataset.selBound = '1';
          box.addEventListener('click', (e) => {
            const a = e.target.closest('[data-color-sel]');
            const b = e.target.closest('[data-item-sel]');
            if (a && box.contains(a)) { selKey = a.dataset.colorSel; renderItem(); }
            else if (b && box.contains(b)) {
              if (pipette && pipetteApply(b.dataset.itemSel)) return;
              itemSelKey = b.dataset.itemSel; renderItem();
            }
          });
        }
      }

      /** Warna yang dipakai ikon-ikon (hex + jumlah ikon), untuk pop-up warna. */
      function paletteHex() {
        try { return palette().list.map((e) => ({ hex: String(e.key).toLowerCase(), n: e.items.size })).filter((c) => /^#[0-9a-f]{6}$/.test(c.hex)); } catch (e) { return []; }
      }
      return {
        setItems, resetItems, paletteHex, setItemsMany, scopeIds, scopeRows, styleColors, applyStyle, shuffleItems, swapColors,
        sync, render, set, reset, keyOf, serialize, forget, setInline, setMany, rows, commit,
        renderItem, setItem, resetItem, togglePipette, pipetteActive, pipetteApply, pipetteCancel, sampleCanvas, setScope
      };
    })();

    /* =====================================================================
     * 8e. HILANGKAN TRANSPARANSI — bagian transparan (opacity, fill/stroke-opacity,
     *     rgba, #RRGGBBAA) diganti warna solid yang tampak sama di atas latar putih.
     *     Bagian yang transparan penuh dibuat "none". Atribut opacity lalu dihapus.
     * ===================================================================== */
    const Alpha = (() => {
      const SHAPES = 'path, rect, circle, ellipse, line, polyline, polygon, text, tspan, use';
      const OPACITY_ATTRS = ['opacity', 'fill-opacity', 'stroke-opacity', 'stop-opacity'];
      const OPACITY_CSS = /(^|[\s;{])(?:fill-|stroke-|stop-)?opacity\s*:[^;}]*;?/gi;
      const elementsOf = (node) => [node, ...node.querySelectorAll('*')];

      /** "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" → {r, g, b, a}; selain itu null. */
      function parse(value) {
        const m = String(value || '').match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+)(%?))?\s*\)$/i);
        if (!m) return null;
        const a = m[4] === undefined ? 1 : parseFloat(m[4]) / (m[5] ? 100 : 1);
        return { r: +m[1], g: +m[2], b: +m[3], a };
      }
      const num = (v, fallback = 1) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : fallback);
      /** Warna yang tampak di atas putih dengan tingkat kepekatan `a`. */
      const blend = (c, a) => '#' + [c.r, c.g, c.b]
        .map((v) => Math.round(v * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join('');

      /** Ikon ini memakai transparansi? (deteksi yang sama dengan peringatan). */
      const has = (item) => item.warnings.includes(WARN.opacity) || Designer.hasAlphaColor(item.text);

      function flatten(item) {
        Colors.forget(item); // kerjakan di warna asli; perubahan warna diterapkan lagi sesudahnya
        History.touch(item);
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        const original = elementsOf(item.node);
        const updates = [];
        try {
          const groupAlpha = (el) => {
            let a = 1;
            for (let n = el; n && n !== host; n = n.parentNode) a *= num(getComputedStyle(n).opacity);
            return a;
          };
          elementsOf(clone).forEach((el, i) => {
            const cs = getComputedStyle(el);
            const paints = el.localName === 'stop' ? [['stop-color', num(cs.getPropertyValue('stop-opacity'))]]
              : el.matches(SHAPES) ? [['fill', num(cs.getPropertyValue('fill-opacity'))], ['stroke', num(cs.getPropertyValue('stroke-opacity'))]]
                .map(([prop, a]) => [prop, a * groupAlpha(el)]) : [];
            paints.forEach(([prop, extra]) => {
              const c = parse(cs.getPropertyValue(prop));
              if (!c) return; // none / url(gradient)
              const a = Math.max(0, Math.min(1, c.a * extra));
              if (a >= 0.999 && c.a >= 0.999) return;
              updates.push([original[i], prop, a <= 0.001 && prop !== 'stop-color' ? 'none' : blend(c, a)]);
            });
          });
        } finally {
          host.remove();
        }
        updates.forEach(([el, prop, value]) => {
          if (!el) return;
          el.removeAttribute(prop);
          Colors.setInline(el, prop, value);
        });
        original.forEach((el) => {
          OPACITY_ATTRS.forEach((attr) => {
            el.removeAttribute(attr);
            Colors.setInline(el, attr, '');
          });
          if (el.localName === 'style') el.textContent = el.textContent.replace(OPACITY_CSS, '$1');
        });

        // Jadikan versi tanpa transparansi sebagai "file asli" ikon ini (id kembali tanpa prefix kdN-).
        item.text = Colors.serialize(item).split(`kd${item.id}-`).join('');
        item.hash = null;
        item.split = undefined;
        item.alphaFixed = true;
        item.warnings = item.warnings.filter((w) => w !== WARN.opacity);
        URL.revokeObjectURL(item.thumb);
        item.thumb = URL.createObjectURL(new Blob([item.text], { type: 'image/svg+xml' }));
      }

      /** id = satu ikon; tanpa id = semua ikon yang memakai transparansi. */
      function fix(id) {
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : has(it)));
        if (!targets.length) return;
        if (Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        History.label('Hilangkan transparansi');
        targets.forEach(flatten);
        App.refresh(); // warna dianalisis ulang & perubahan warna yang berlaku diterapkan lagi
        targets.forEach((it) => Preview.refreshArtwork(it));
        View.toast(targets.length > 1
          ? `Transparansi dihilangkan dari ${targets.length} ikon.`
          : `Transparansi ikon ${state.items.indexOf(targets[0]) + 1} dihilangkan.`);
      }

      /** Tombol perbaikan untuk daftar peringatan (admin & desainer). */
      const button = (id, label = 'Hilangkan transparansi') => `<button type="button" data-action="alpha-fix" ${id ? `data-id="${id}"` : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap"
        title="Ganti bagian transparan dengan warna solid yang tampak sama di atas latar putih">${icon('check', 'w-3.5 h-3.5')}${label}</button>`;

      return { has, fix, button };
    })();

    /* =====================================================================
     * 8g. GENERATOR PALET WARNA — 5 warna per klik "Generate"; skema berganti
     *     bergiliran (Monochromatic → Analogous → Complementary → Triad →
     *     Split-Complementary → Tetradic). Dihitung di browser, tanpa AI/internet.
     * ===================================================================== */
    const Palette = (() => {
      // [geser hue (°), pengali saturasi, lightness] untuk tiap warna
      const SCHEMES = [
        { name: 'Monochromatic', rule: 'satu warna, 5 tingkat terang–gelap',
          tones: [[0, 1, 0.30], [0, 1, 0.42], [0, 1, 0.54], [0, 0.9, 0.68], [0, 0.8, 0.82]] },
        { name: 'Analogous', rule: '5 warna bersebelahan (jarak 30°)',
          tones: [[-60, 1, 0.50], [-30, 1, 0.56], [0, 1, 0.50], [30, 1, 0.56], [60, 1, 0.50]] },
        { name: 'Complementary', rule: 'warna dasar + seberangnya (180°)',
          tones: [[0, 1, 0.38], [0, 1, 0.56], [0, 0.7, 0.80], [180, 1, 0.46], [180, 0.9, 0.66]] },
        { name: 'Triad', rule: '3 warna berjarak 120°',
          tones: [[0, 1, 0.50], [120, 1, 0.50], [240, 1, 0.50], [0, 0.8, 0.76], [240, 1, 0.32]] },
        { name: 'Split-Complementary', rule: 'warna dasar + kiri & kanan seberangnya (150° & 210°)',
          tones: [[0, 1, 0.50], [150, 1, 0.50], [210, 1, 0.50], [0, 0.8, 0.76], [150, 1, 0.32]] },
        { name: 'Tetradic', rule: '4 warna membentuk persegi panjang (0°, 60°, 180°, 240°)',
          tones: [[0, 1, 0.50], [60, 1, 0.50], [180, 1, 0.50], [240, 1, 0.50], [0, 0.8, 0.78]] }
      ];
      const HISTORY_MAX = 30;
      let current = null; // { scheme, colors }
      let history = [];
      let picked = null;
      let bound = false;

      function hslToHex(h, s, l) {
        const f = (n) => {
          const k = (n + h / 30) % 12;
          const a = s * Math.min(l, 1 - l);
          const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
          return Math.round(c * 255).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
      }

      /** #rrggbb → { s, l } (0..1) untuk mengenali hitam/putih/abu-abu. */
      function satLight(hex) {
        const n = parseInt(hex.slice(1), 16);
        const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const l = (max + min) / 2;
        const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
        return { s, l };
      }
      const isNeutral = (hex) => {
        const { s, l } = satLight(hex);
        return s < 0.12 || l < 0.08 || l > 0.96;
      };

      /* ---------- Variasi warna: hue, suhu, terang, saturasi, gradien, buta warna ---------- */
      const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
      const hexOf = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
      function hslOf(hex) {
        const [r, g, b] = rgbOf(hex).map((v) => v / 255);
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        const l = (max + min) / 2;
        const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
        let h = 0;
        if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [(h * 60 + 360) % 360, s, l];
      }
      const mix = (a, b, t) => { const x = rgbOf(a), y = rgbOf(b); return hexOf(...x.map((v, i) => v + (y[i] - v) * t)); };
      const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
      // Simulasi buta warna (Machado dkk. 2009, tingkat penuh) pada RGB linear
      const CVD = {
        protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
        deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
        tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]]
      };
      function simulate(hex, type) {
        const c = rgbOf(hex).map(lin);
        if (type === 'achro') { const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return hexOf(gam(y), gam(y), gam(y)); }
        const m = CVD[type];
        return hexOf(...m.map((row) => gam(clamp(row[0] * c[0] + row[1] * c[1] + row[2] * c[2], 0, 1))));
      }
      function lab(hex) {
        const [r, g, b] = rgbOf(hex).map(lin);
        const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
        const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
        return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
      }
      const dist = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
      const STEPS = [4, 3, 2, 1, 0, -1, -2, -3, -4];
      const sign = (n, unit) => (n > 0 ? `+${n}${unit}` : n < 0 ? `−${-n}${unit}` : 'Asal');
      const VAR_TABS = [
        { id: 'hue', name: 'Hue', hint: 'Geser rona warna sedikit demi sedikit (±10° per baris).',
          rows: STEPS.map((k) => ({ label: sign(k * 10, '°'), k, fn: (hex) => { const [h, sa, l] = hslOf(hex); return hslToHex((h + k * 10 + 360) % 360, sa, l); } })) },
        { id: 'temp', name: 'Suhu', hint: 'Lebih hangat (kekuningan/kemerahan) di atas, lebih dingin (kebiruan) di bawah.',
          rows: STEPS.map((k) => ({ label: k > 0 ? `Hangat ${k}` : k < 0 ? `Dingin ${-k}` : 'Asal', k, fn: (hex) => { const [r, g, b] = rgbOf(hex); return hexOf(r + k * 11, g + k * 3, b - k * 11); } })) },
        { id: 'lum', name: 'Terang', hint: 'Lebih terang (tint) di atas, lebih gelap (shade) di bawah — tiap baris 15% lebih dekat ke putih / hitam, tidak pernah jadi putih/hitam penuh.',
          rows: STEPS.map((k) => ({ label: sign(k * 15, '%'), k, fn: (hex) => { const [h, sa, l] = hslOf(hex); return hslToHex(h, sa, k > 0 ? l + (0.97 - l) * 0.15 * k : l - (l - 0.04) * 0.15 * -k); } })) },
        { id: 'sat', name: 'Saturasi', hint: 'Lebih pekat di atas, lebih pudar di bawah — tiap baris 15% lebih dekat ke pekat penuh / abu-abu.',
          rows: STEPS.map((k) => ({ label: sign(k * 15, '%'), k, fn: (hex) => { const [h, sa, l] = hslOf(hex); return hslToHex(h, k > 0 ? sa + (1 - sa) * 0.15 * k : sa * (1 - 0.15 * -k), l); } })) },
        { id: 'grad', name: 'Gradien', hint: 'Campuran dengan warna palet di sebelahnya: ke atas menuju warna berikutnya, ke bawah menuju warna sebelumnya.',
          rows: STEPS.map((k) => ({ label: k > 0 ? `→${k * 12}%` : k < 0 ? `←${-k * 12}%` : 'Asal', k, fn: (hex, i, all) => (k ? mix(hex, all[(i + (k > 0 ? 1 : all.length - 1)) % all.length], Math.abs(k) * 0.12) : hex) })) },
        { id: 'blind', name: 'Buta warna', hint: 'Pratinjau saja: cara palet terlihat oleh penderita buta warna. Tidak mengubah warna.', preview: true,
          rows: [['Normal', null], ['Protan', 'protan'], ['Deutan', 'deutan'], ['Tritan', 'tritan'], ['Akromat', 'achro']].map(([label, type]) => ({ label, k: type ? 1 : 0, type, fn: (hex) => (type ? simulate(hex, type) : hex) })) }
      ];
      const CVD_NAME = { protan: 'protanopia', deutan: 'deuteranopia', tritan: 'tritanopia' };
      let varOpen = false, varTab = 'lum', varBase = null, varFor = null;
      let varOn = null; // { tab, rows: [baris terpilih per kolom] } — sorotan kotak yang terakhir dipakai

      /** Pasangan warna palet yang jadi sulit dibedakan bagi penderita buta warna. */
      function blindWarnings(colors) {
        const out = [];
        Object.keys(CVD).forEach((type) => {
          for (let i = 0; i < colors.length; i++) {
            for (let j = i + 1; j < colors.length; j++) {
              if (dist(colors[i], colors[j]) >= 15 && dist(simulate(colors[i], type), simulate(colors[j], type)) < 12) {
                out.push(`Warna ${i + 1} & ${j + 1} sulit dibedakan (${CVD_NAME[type]})`);
              }
            }
          }
        });
        return out;
      }

      /** Ganti warna palet dari panel variasi; warna ikon yang sama dengan warna palet lama ikut berubah. */
      function applyVariation(colors, what, on) {
        const old = current.colors;
        if (colors.every((c, i) => c === old[i])) return;
        markBefore();
        varOn = on || null;
        history.push(current);
        if (history.length > HISTORY_MAX) history.shift();
        current = { ...current, colors };
        varFor = current;
        picked = null;
        const ids = Colors.scopeIds();
        const synced = syncIcons(old);
        palBefore = null;
        if (!synced) {
          render();
          return View.toast(`${what} diterapkan ke palet saja — palet belum tersambung ke ikon. Klik "Ambil dari ikon" untuk mengubah warna ikon ini, atau "Terapkan otomatis".`);
        }
        render();
        View.toast(`${what} diterapkan ke palet & ${ids.length ? `${ids.length} ikon terpilih` : 'semua ikon'}. Ctrl/Cmd+Z untuk membatalkan.`);
      }

      function varPick(i, hex, r) {
        const tab = VAR_TABS.find((t) => t.id === varTab);
        if (!tab || tab.preview || !current) return;
        const colors = current.colors.slice();
        colors[Number(i)] = hex;
        const rows = varOn && varOn.tab === tab.id ? varOn.rows.slice() : current.colors.map(() => null);
        rows[Number(i)] = Number(r);
        applyVariation(colors, `Warna ke-${Number(i) + 1} → ${hex.toUpperCase()}`, { tab: tab.id, rows });
      }
      function varRow(r) {
        const tab = VAR_TABS.find((t) => t.id === varTab);
        if (!tab || tab.preview || !current || !varBase) return;
        const row = tab.rows[Number(r)];
        if (!row) return;
        applyVariation(varBase.map((hex, i, all) => row.fn(hex, i, all)), `${tab.name} ${row.label}`, { tab: tab.id, rows: varBase.map(() => Number(r)) });
      }
      function varToggle() { varOpen = !varOpen; render(); }
      function varSetTab(id) { varTab = id; render(); }

      function varPanel() {
        if (!varOpen) return '';
        if (current !== varFor) { varBase = current.colors.slice(); varFor = current; varOn = null; }
        const tab = VAR_TABS.find((t) => t.id === varTab) || VAR_TABS[0];
        const ink = (hex) => (satLight(hex).l > 0.6 ? 'rgba(0,0,0,.62)' : 'rgba(255,255,255,.9)');
        const rows = tab.rows.map((row, r) => {
          const lbl = tab.preview
            ? `<span class="kd-var-lbl${row.k ? '' : ' base'}">${row.label}</span>`
            : `<button type="button" data-action="pal-var-row" data-row="${r}" class="kd-var-lbl${row.k ? '' : ' base'}" title="Terapkan baris ${escapeHtml(row.label)} ke ke-5 warna palet">${row.label}</button>`;
          const cells = varBase.map((hex, i, all) => {
            const v = row.fn(hex, i, all);
            const on = !tab.preview && (varOn && varOn.tab === tab.id ? varOn.rows[i] === r : !row.k && current.colors[i] === v);
            return tab.preview
              ? `<span class="kd-var-cell" style="background:${v};--kd-var-ink:${ink(v)}" title="${v.toUpperCase()}">${v.slice(1).toUpperCase()}</span>`
              : `<button type="button" data-action="pal-var" data-var-i="${i}" data-row="${r}" data-hex="${v}" class="kd-var-cell${on ? ' on' : ''}" style="background:${v};--kd-var-ink:${ink(v)}" title="${v.toUpperCase()} — klik untuk mengganti warna ke-${i + 1}" aria-label="Pakai ${v.toUpperCase()} untuk warna palet ke-${i + 1}">${v.slice(1).toUpperCase()}</button>`;
          }).join('');
          return `<div class="contents${row.k ? '' : ' kd-var-row-base'}">${lbl}${cells}</div>`;
        }).join('');
        let foot = '';
        if (tab.preview) {
          const warn = blindWarnings(current.colors);
          foot = warn.length
            ? `<ul class="mt-1.5 space-y-0.5 text-[11px] font-semibold text-[#AA5A00]">${warn.slice(0, 4).map((w) => `<li>⚠ ${escapeHtml(w)}</li>`).join('')}${warn.length > 4 ? `<li class="text-kd-muted font-normal">+${warn.length - 4} lainnya</li>` : ''}</ul><p class="mt-0.5 text-[10.5px] text-kd-muted">Perbaiki lewat tab Terang atau Hue (bedakan terang-gelapnya).</p>`
            : '<p class="mt-1.5 text-[11px] font-semibold text-kd-brand-dark">✓ Semua warna palet tetap bisa dibedakan.</p>';
        }
        return `
          <div class="mt-2 rounded-xl border border-kd-line bg-white p-2" id="kd-pal-var">
            <div class="kd-var-tabs" role="tablist">
              ${VAR_TABS.map((t) => `<button type="button" role="tab" data-action="pal-var-tab" data-tab="${t.id}" aria-selected="${t.id === tab.id}" class="kd-var-tab" title="${escapeHtml(t.hint)}">${t.name}</button>`).join('')}
            </div>
            <div class="kd-var-grid">${rows}</div>
            ${foot || `<p class="mt-1 text-[10.5px] text-kd-muted kd-hint-line" title="${escapeHtml(tab.hint)}">Klik kotak = ganti 1 warna · klik label baris = ganti ke-5 warna</p>`}
          </div>`;
      }

      /** Label sasaran palet (ikon terpilih / semua ikon) — dipanggil saat pilihan ikon berubah. */
      function targetText() {
        const n = Colors.scopeIds().length;
        const who = n ? `${n} ikon` : 'semua ikon';
        return linkActive() ? `🔗 Sinkron · ${who}` : `→ ${who}`;
      }
      function renderTarget() {
        const el = $('#kd-pal-target');
        if (!el) return;
        const n = Colors.scopeIds().length;
        el.textContent = targetText();
        el.classList.toggle('text-kd-brand-dark', !!n || linkActive());
        const ub = $('#kd-palette [data-action="pal-unlink"]');
        if (ub) ub.classList.toggle('hidden', !linkActive());
        const btn = $('#kd-palette [data-action="pal-apply"]');
        if (btn) btn.disabled = !Colors.scopeRows().some((r) => !isNeutral(r.key));
      }

      function make(scheme) {
        const base = Math.random() * 360;
        const sat = 0.55 + Math.random() * 0.25;
        const shift = (Math.random() - 0.5) * 0.08; // variasi kecil terang-gelap
        const colors = SCHEMES[scheme].tones.map(([dh, ds, l]) =>
          hslToHex((base + dh + 360) % 360, clamp(sat * ds, 0, 1), clamp(l + shift, 0.12, 0.9)));
        return { scheme, colors };
      }

      function generate() {
        if (current) {
          history.push(current);
          if (history.length > HISTORY_MAX) history.shift();
        }
        const old = current ? current.colors : null;
        markBefore();
        current = make(current ? (current.scheme + 1) % SCHEMES.length : 0);
        picked = null;
        const synced = old && linkActive() && syncIcons(old);
        palBefore = null;
        if (synced) return View.toast(`Palet ${SCHEMES[current.scheme].name} — ikon yang tersambung ikut berubah. Ctrl/Cmd+Z untuk membatalkan.`);
        render();
      }

      function previous() {
        if (!history.length) return;
        const old = current ? current.colors : null;
        markBefore();
        current = history.pop();
        picked = null;
        const synced = old && linkActive() && syncIcons(old);
        palBefore = null;
        if (synced) return;
        render();
      }

      /** Balik urutan 5 warna palet (warna ke-1 jadi ke-5, dst.). */
      function flip() {
        if (!current) return;
        const old = current.colors;
        markBefore();
        const keep = varBase && varFor === current;
        current = { ...current, colors: current.colors.slice().reverse() };
        if (keep) { varBase = varBase.slice().reverse(); varFor = current; if (varOn) varOn = { ...varOn, rows: varOn.rows.slice().reverse() }; }
        const n = syncIcons(old);
        palBefore = null;
        if (!n) render();
        View.toast(`Urutan warna palet dibalik${n ? ' — ikon ikut berubah' : ''}.`);
      }

      /* ---------- sambungan palet ↔ warna ikon ----------
       * Setelah "Terapkan otomatis" / "Ambil dari ikon", tiap slot palet tersambung ke satu warna di ikon
       * sasaran. Perubahan palet (variasi, seret tukar, balik, Generate) langsung mengubah warna ikon itu. */
      let link = null; // { sig, hex: [warna ikon per slot] }
      const scopeSig = () => Colors.scopeIds().join(',');
      const linkActive = () => !!(link && link.sig === scopeSig());
      function setLink(colors) { link = { sig: scopeSig(), hex: colors.map((h) => String(h).toLowerCase()) }; }
      function unlink() { link = null; render(); View.toast('Palet tidak lagi tersambung ke ikon.'); }

      /** Geser 1 tingkat RGB bila warna kembar, agar bagian ikon tidak melebur jadi satu warna. */
      function distinct(colors, reserved) {
        const used = new Set(reserved);
        return colors.map((c) => {
          let x = String(c).toLowerCase();
          for (let n = 1; used.has(x) && n < 60; n++) {
            const [r, g, b] = rgbOf(String(c).toLowerCase());
            const d = (n % 2 ? 1 : -1) * Math.ceil(n / 2);
            x = hexOf(r + d, g + d, b + d);
          }
          used.add(x);
          return x;
        });
      }

      /* ---------- urungkan / ulangi ikut memulihkan palet ---------- */
      let palBefore = null;
      function snapshot() {
        return {
          current, history: history.slice(),
          link: link ? { sig: link.sig, hex: link.hex.slice() } : null,
          varBase: varBase ? varBase.slice() : null, varFor,
          varOn: varOn ? { tab: varOn.tab, rows: varOn.rows.slice() } : null
        };
      }
      function markBefore() { if (!palBefore) palBefore = snapshot(); }
      /** Keadaan palet sebelum perubahan warna yang sedang dicatat riwayat. */
      function before() { return palBefore || snapshot(); }
      function restore(snap) {
        if (!snap) return;
        current = snap.current;
        history = snap.history.slice();
        link = snap.link ? { sig: snap.link.sig, hex: snap.link.hex.slice() } : null;
        varBase = snap.varBase ? snap.varBase.slice() : null;
        varFor = snap.varFor;
        varOn = snap.varOn ? { tab: snap.varOn.tab, rows: snap.varOn.rows.slice() } : null;
        picked = null;
      }

      /** Terapkan perubahan palet ke ikon sasaran. Kembalikan jumlah warna ikon yang diganti. */
      function syncIcons(old) {
        if (!current) return 0;
        const from = linkActive() ? link.hex : old.map((h) => h.toLowerCase());
        const keys = new Set(Colors.scopeRows().map((r) => String(r.key).toLowerCase()));
        // Warna palet dibuat unik & tidak sama dengan warna ikon lain yang tidak tersambung
        const reserved = [...keys].filter((k) => !from.includes(k));
        current.colors = distinct(current.colors, reserved);
        const seen = new Set();
        const pairs = [];
        from.forEach((hex, i) => {
          const to = String(current.colors[i] || '').toLowerCase();
          if (!to || hex === to || seen.has(hex) || !keys.has(hex)) return;
          seen.add(hex);
          pairs.push([hex, to]);
        });
        if (!pairs.length) {
          if (linkActive()) {
            // Warna ikon sudah tidak memakai warna sambungan (mis. setelah undo) → putuskan
            if (!link.hex.some((h) => keys.has(h))) link = null;
            else link.hex = current.colors.map((h) => h.toLowerCase());
          }
          return 0;
        }
        setLink(current.colors);
        const ids = Colors.scopeIds();
        if (ids.length) Colors.setItemsMany(ids, pairs);
        else Colors.setMany(pairs);
        return pairs.length;
      }

      /** Ambil warna ikon sasaran (dominan dulu, maks. 5) menjadi palet; palet & ikon tersambung. */
      function takeFromIcons() {
        const rows = Colors.scopeRows().filter((r) => !isNeutral(r.key)).slice(0, 5);
        if (!rows.length) return View.toast('Tidak ada warna ikon (selain hitam/putih/abu-abu) untuk diambil.', 'error');
        const colors = rows.map((r) => String(r.key).toLowerCase());
        // Slot kosong diisi tint/shade dari warna dominan (tidak tersambung ke ikon)
        const [h0, s0, l0] = hslOf(colors[0]);
        for (let k = 1; colors.length < 5; k++) {
          colors.push(hslToHex(h0, s0, clamp(l0 < 0.5 ? l0 + (0.95 - l0) * 0.28 * k : l0 - (l0 - 0.08) * 0.28 * k, 0.05, 0.95)));
        }
        if (current) {
          history.push(current);
          if (history.length > HISTORY_MAX) history.shift();
        }
        current = { ...(current || make(0)), colors, fromIcons: true };
        picked = null;
        setLink(colors);
        render();
        const n = Colors.scopeIds().length;
        View.toast(`${rows.length} warna ${n ? `${n} ikon terpilih` : 'ikon'} diambil ke palet. Ubah palet (Variasi, seret, balik) — ikon ikut berubah.`);
      }

      function pick(hex) {
        if (Colors.pipetteApply(hex)) return; // pipet aktif: warna palet dipakai untuk ikon aktif
        picked = picked === hex ? null : hex;
        render();
      }

      /** Esc: batalkan pilihan warna palet. true = ada yang dibatalkan. */
      function cancel() {
        if (!picked) return false;
        picked = null;
        render();
        return true;
      }

      async function copy(hex) {
        const text = hex.toUpperCase();
        let ok = false;
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch (err) {
          // Cadangan untuk browser yang menolak Clipboard API
          const area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
          $('#kd-modal').appendChild(area);
          area.select();
          try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          area.remove();
        }
        View.toast(ok ? `Kode ${text} disalin.` : `Tidak bisa menyalin otomatis. Kode: ${text}`, ok ? 'info' : 'error');
      }

      /** Klik baris "Warna ikon" saat warna palet dipilih → ganti dengan warna palet. */
      function onRowClick(e) {
        const pip = Colors.pipetteActive();
        if (!picked && !pip) return;
        const row = e.target.closest('[data-color-row], [data-item-row]');
        if (!row || e.target.closest('[data-action]')) return;
        e.preventDefault();
        e.stopPropagation();
        const rowKey = row.dataset.colorRow || row.dataset.itemRow;
        if (pip) {
          Colors.pipetteApply(rowKey);
          return;
        }
        if (row.dataset.itemRow) Colors.setItems(selectedIds(), rowKey, picked);
        else Colors.set(rowKey, picked);
        View.toast(`Warna diganti ke ${picked.toUpperCase()}. Klik baris lain atau Esc untuk selesai.`);
      }

      /** Warna ikon terbanyak → warna palet ke-1, dst. Hitam/putih/abu-abu dilewati. */
      function applyAll() {
        const ids = Colors.scopeIds();
        const all = Colors.scopeRows();
        const rows = all.filter((r) => !isNeutral(r.key));
        if (!rows.length) return View.toast('Tidak ada warna ikon (selain hitam/putih/abu-abu) untuk diganti.', 'error');
        const pairs = rows.map((r, i) => [r.key, current.colors[i % current.colors.length]]);
        picked = null;
        markBefore();
        setLink(current.colors);
        if (ids.length) Colors.setItemsMany(ids, pairs);
        else Colors.setMany(pairs);
        palBefore = null;
        const skipped = all.filter((r) => isNeutral(r.key)).length;
        View.toast(`Palet ${SCHEMES[current.scheme].name} diterapkan ke ${rows.length} warna${ids.length ? ` di ${ids.length} ikon terpilih` : ''}${skipped ? ' — hitam/putih/abu-abu tidak diubah' : ''}.`);
      }

      function render() {
        const box = $('#kd-palette');
        if (!box) return;
        if (!bound) {
          $('#kd-colors').addEventListener('click', onRowClick, true);
          bound = true;
        }
        if (!current) current = make(0);
        const scheme = SCHEMES[current.scheme];
        const hasColors = Colors.scopeRows().some((r) => !isNeutral(r.key));
        const nTarget = Colors.scopeIds().length;
        $('#kd-colors').classList.toggle('kd-pal-picking', !!picked || Colors.pipetteActive());

        const ib = 'w-7 h-7 shrink-0 rounded-md border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand disabled:opacity-40 disabled:cursor-not-allowed';
        box.innerHTML = `
          <div class="flex items-center gap-1.5 mb-1.5">
            <b class="text-xs text-kd-ink">Palet</b>
            <span class="min-w-0 truncate inline-flex items-center rounded-full bg-kd-surface px-2 py-0.5 text-[10.5px] font-bold text-kd-brand-dark cursor-help" title="${current.fromIcons ? 'Diambil dari warna ikon' : `${escapeHtml(scheme.rule)} · skema ${current.scheme + 1}/${SCHEMES.length}`}">${current.fromIcons ? 'Dari ikon' : scheme.name}</span>
            <span class="flex-1"></span>
            <button type="button" data-action="pal-prev" ${history.length ? '' : 'disabled'} class="${ib}" title="Palet sebelumnya" aria-label="Palet sebelumnya">${icon('undo', 'w-3.5 h-3.5')}</button>
            <button type="button" data-action="pal-flip" class="${ib}" title="Balik urutan warna palet (ke-1 jadi ke-5)" aria-label="Balik urutan palet">${icon('shuffle', 'w-3.5 h-3.5')}</button>
            <button type="button" data-action="pal-var-toggle" aria-pressed="${varOpen}" class="${ib}${varOpen ? ' !border-kd-brand !text-kd-brand !bg-kd-brand-light' : ''}" title="Variasi warna: hue, suhu, terang, saturasi, gradien, buta warna" aria-label="Variasi warna">${icon('adjust', 'w-3.5 h-3.5')}</button>
            <button type="button" data-action="pal-generate" class="h-7 px-2 shrink-0 rounded-md bg-kd-brand text-white text-[11px] font-bold inline-flex items-center gap-1 hover:bg-kd-brand-dark" title="Palet baru dengan skema berikutnya">${icon('refresh', 'w-3.5 h-3.5')}Generate</button>
          </div>
          <div class="kd-pal-strip" title="Klik = pilih lalu klik warna ikon · seret = tukar posisi, atau seret ke warna ikon untuk mengganti">
            ${current.colors.map((hex, i) => `<button type="button" draggable="true" data-action="pal-pick" data-pal-i="${i}" data-hex="${hex}" aria-pressed="${picked === hex}" class="kd-pal-sw" style="background:${hex}" title="${hex.toUpperCase()} — klik pilih · seret untuk menukar / ke warna ikon" aria-label="Warna palet ${hex.toUpperCase()}"></button>`).join('')}
          </div>
          <div class="grid grid-cols-5 mt-0.5">
            ${current.colors.map((hex) => `<button type="button" data-action="pal-copy" data-hex="${hex}" class="block w-full text-[9.5px] font-mono font-semibold text-kd-muted hover:text-kd-brand truncate" title="Salin ${hex.toUpperCase()}">${hex.toUpperCase()}</button>`).join('')}
          </div>
          <div class="flex items-center gap-2 mt-1.5">
            <p class="min-w-0 flex-1 flex items-center overflow-hidden text-[11px] whitespace-nowrap ${picked ? 'text-kd-brand-dark font-semibold' : 'text-kd-muted'}">${picked ? `${picked.toUpperCase()} dipilih — klik warna ikon. Esc batal.` : `<span id="kd-pal-target" class="min-w-0 truncate font-semibold${nTarget || linkActive() ? ' text-kd-brand-dark' : ''}" title="${linkActive() ? 'Palet tersambung: perubahan palet (Variasi, seret, balik, Generate) langsung mengubah warna ikon ini.' : 'Palet (Terapkan otomatis & Variasi) hanya mengubah ikon ini. Atur lewat &quot;Ubah untuk&quot; di bawah.'}">${targetText()}</span><button type="button" data-action="pal-unlink" class="${linkActive() ? '' : 'hidden '}ml-1 shrink-0 text-kd-muted hover:text-kd-danger font-bold" title="Putuskan sambungan palet dengan ikon" aria-label="Putuskan sambungan">×</button>`}</p>
            <button type="button" data-action="pal-take" ${Colors.scopeRows().some((r) => !isNeutral(r.key)) ? '' : 'disabled'} class="h-7 px-2 rounded-md border border-kd-line bg-white text-[11px] font-bold text-kd-ink hover:border-kd-brand hover:text-kd-brand disabled:opacity-40 disabled:cursor-not-allowed"
              title="Ambil warna ikon ${nTarget ? 'terpilih' : ''} ke palet. Setelah itu Variasi, seret, dan balik palet langsung mengubah warna ikon.">Ambil dari ikon</button>
            <button type="button" data-action="pal-apply" ${hasColors ? '' : 'disabled'} class="h-7 px-2 rounded-md border border-kd-brand bg-white text-[11px] font-bold text-kd-brand hover:bg-kd-brand-light disabled:opacity-40 disabled:cursor-not-allowed"
              title="Warna ikon terbanyak mendapat warna palet ke-1, dst. Hitam, putih, dan abu-abu tidak diubah.">Terapkan otomatis</button>
          </div>${varPanel()}`;
        bindDrag(box);
      }

      /** Seret warna palet: ke warna palet lain = tukar posisi; ke baris warna ikon = ganti warna itu. */
      let dragBound = false, dragFrom = null;
      function bindDrag(box) {
        if (dragBound) return;
        dragBound = true;
        const clear = () => {
          box.querySelectorAll('.kd-drag-from, .kd-drag-over').forEach((n) => n.classList.remove('kd-drag-from', 'kd-drag-over'));
          document.querySelectorAll('#kd-colors .kd-drop-ok').forEach((n) => n.classList.remove('kd-drop-ok'));
        };
        box.addEventListener('dragstart', (e) => {
          const sw = e.target.closest && e.target.closest('[data-pal-i]');
          if (!sw) return;
          dragFrom = Number(sw.dataset.palI);
          sw.classList.add('kd-drag-from');
          e.dataTransfer.effectAllowed = 'copyMove';
          e.dataTransfer.setData('text/plain', sw.dataset.hex);
        });
        box.addEventListener('dragover', (e) => {
          const sw = e.target.closest && e.target.closest('[data-pal-i]');
          if (!sw || dragFrom === null) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          box.querySelectorAll('.kd-drag-over').forEach((n) => n !== sw && n.classList.remove('kd-drag-over'));
          sw.classList.add('kd-drag-over');
        });
        box.addEventListener('drop', (e) => {
          const sw = e.target.closest && e.target.closest('[data-pal-i]');
          if (!sw || dragFrom === null) return;
          e.preventDefault();
          const to = Number(sw.dataset.palI), from = dragFrom;
          dragFrom = null;
          clear();
          if (to === from || !current) return;
          const colors = current.colors.slice();
          [colors[from], colors[to]] = [colors[to], colors[from]];
          const old = current.colors;
          markBefore();
          const keep = varBase && varFor === current;
          current = { ...current, colors };
          if (keep) {
            const sw = (a) => { const x = a.slice(); [x[from], x[to]] = [x[to], x[from]]; return x; };
            varBase = sw(varBase);
            varFor = current;
            if (varOn) varOn = { ...varOn, rows: sw(varOn.rows) };
          }
          const n = syncIcons(old);
          palBefore = null;
          if (!n) render();
          View.toast(`Warna palet ke-${from + 1} dan ke-${to + 1} ditukar${n ? ' — ikon ikut berubah' : ''}.`);
        });
        box.addEventListener('dragend', () => { dragFrom = null; clear(); });
        const list = $('#kd-colors');
        if (!list) return;
        list.addEventListener('dragover', (e) => {
          const row = e.target.closest && e.target.closest('[data-color-row], [data-item-row]');
          if (!row || dragFrom === null) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          list.querySelectorAll('.kd-drop-ok').forEach((n) => n !== row && n.classList.remove('kd-drop-ok'));
          row.classList.add('kd-drop-ok');
        });
        list.addEventListener('dragleave', (e) => {
          const row = e.target.closest && e.target.closest('[data-color-row], [data-item-row]');
          if (row && !row.contains(e.relatedTarget)) row.classList.remove('kd-drop-ok');
        });
        list.addEventListener('drop', (e) => {
          const row = e.target.closest && e.target.closest('[data-color-row], [data-item-row]');
          if (!row || dragFrom === null || !current) return;
          e.preventDefault();
          const hex = current.colors[dragFrom];
          dragFrom = null;
          clear();
          if (!hex) return;
          const rowKey = row.dataset.colorRow || row.dataset.itemRow;
          if (row.dataset.itemRow) Colors.setItems(selectedIds(), rowKey, hex);
          else Colors.set(rowKey, hex);
          View.toast(`Warna ${rowKey.toUpperCase()} diganti ke ${hex.toUpperCase()}${row.dataset.itemRow ? ' di ikon terpilih' : ''}.`);
        });
      }

      return { render, generate, previous, flip, pick, copy, applyAll, cancel, renderTarget, varToggle, varSetTab, varPick, varRow, takeFromIcons, unlink, snapshot, before, restore };
    })();

    /* =====================================================================
     * 8f. PERIKSA DETAIL — zoom per ikon, mode outline & titik anchor.
     *     Hanya tampilan: tidak mengubah file, urutan, maupun hasil ekspor.
     * ===================================================================== */
    const Inspect = (() => {
      const LATAR = [
        { value: 'checker', label: 'Transparan' },
        { value: '#FFFFFF', label: 'Putih' },
        { value: '#000000', label: 'Hitam' },
        { value: '#FF00FF', label: 'Magenta' },
        { value: '#00FF00', label: 'Hijau' }
      ];
      const PAINTED = 'path, rect, circle, ellipse, line, polyline, polygon';
      const HIDDEN = 'defs, clipPath, mask, symbol, pattern, marker, [data-kd-backgroup]';
      const MAX_ANCHORS = 20000;
      const opts = { outline: false, anchors: false, bg: 'checker', pick: false, stk: false, multi: false, pcolor: false, edit: false, sb: false, tf: false, draw: false };
      const selecting = () => opts.pick || opts.stk || opts.tf;
      let panelOpen = true;
      const picked = new Set(); // "index:sub" bagian yang dipilih untuk dihapus
      let hits = null;    // lapisan tak terlihat untuk klik per bagian
      let marks = null;   // sorotan pilihan + penanda titik liar
      let parts = [];
      let down = null;
      let el = null;
      let view = null;
      let svg = null;
      let dots = null;
      let v = null; // { id, w, h, s, cx, cy, fit, fitted, anchors, shapes }
      const pointers = new Map();
      let gesture = null;

      const isOpen = () => !!(el && !el.classList.contains('hidden'));
      const list = () => state.items;
      const btn = 'inline-flex items-center justify-center gap-1 h-8 min-w-[32px] px-2 rounded-lg border text-xs font-bold transition-colors';
      const off = 'border-kd-line text-kd-ink bg-white hover:border-kd-brand hover:text-kd-brand';
      const on = 'border-kd-brand text-kd-brand-dark bg-kd-brand-light';

      function mount() {
        if (el) return;
        el = document.createElement('div');
        el.id = 'kd-inspect';
        el.className = 'fixed inset-0 z-[75] hidden flex items-center justify-center bg-slate-900/70 p-0 sm:p-4';
        try { if (localStorage.getItem('kd-ins-dock') === '1') el.classList.add('kd-ins-dockmin'); } catch (e) { /* abaikan */ }
        el.innerHTML = `
          <div class="bg-white w-full h-full sm:h-[92vh] sm:max-w-6xl sm:rounded-2xl shadow-xl flex flex-col overflow-hidden" role="dialog" aria-modal="true" aria-label="Periksa detail ikon">
            <div class="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-kd-line">
              <button type="button" data-ins="prev" class="${btn} ${off}" title="Ikon sebelumnya (←)" aria-label="Ikon sebelumnya">${icon('chevronLeft', 'w-4 h-4')}</button>
              <div class="min-w-0 flex-1 text-center">
                <b id="kd-ins-title" class="block text-sm text-kd-ink truncate"></b>
                <span id="kd-ins-sub" class="block text-[11px] text-kd-muted truncate"></span>
              </div>
              <button type="button" data-ins="next" class="${btn} ${off}" title="Ikon berikutnya (→)" aria-label="Ikon berikutnya">${icon('chevronRight', 'w-4 h-4')}</button>
              ${window.klTema ? `<button type="button" data-kl-tema class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:bg-kd-surface hover:text-kd-ink transition-colors" title="${window.klTema.gelap() ? 'Mode terang' : 'Mode gelap'}" aria-label="${window.klTema.gelap() ? 'Mode terang' : 'Mode gelap'}" aria-pressed="${window.klTema.gelap()}"><i class="fa-solid ${window.klTema.gelap() ? 'fa-sun text-amber-400' : 'fa-moon'}"></i></button>` : ''}
              ${Fullscreen.button()}
              <button type="button" data-ins="dock" class="max-sm:hidden w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface" title="Sembunyikan / tampilkan panel kanan (Ctrl/Cmd + \\)" aria-label="Sembunyikan / tampilkan panel kanan">${icon('sidebar', 'w-5 h-5')}</button>
              <button type="button" data-ins="close" class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface" title="Tutup (Esc)" aria-label="Tutup">${icon('close')}</button>
            </div>
            <div class="flex flex-nowrap items-center gap-1.5 px-3 sm:px-4 py-2 border-b border-kd-line overflow-x-auto [&>*]:shrink-0" style="scrollbar-width:thin">
              <div class="inline-flex items-center gap-1">
                <button type="button" data-ins="zoom-out" class="${btn} ${off}" title="Perkecil (−)" aria-label="Perkecil">${icon('minus', 'w-4 h-4')}</button>
                <span id="kd-ins-pct" class="w-14 text-center text-xs font-bold text-kd-ink tabular-nums"></span>
                <button type="button" data-ins="zoom-in" class="${btn} ${off}" title="Perbesar (+)" aria-label="Perbesar">${icon('plus', 'w-4 h-4')}</button>
                <button type="button" data-ins="fit" class="${btn} ${off}" title="Pas layar (0)">Pas</button>
                <button type="button" data-ins="actual" class="${btn} ${off}" title="Ukuran asli file (1)">100%</button>
                <button type="button" data-ins="undo" data-hist="undo" class="${btn} ${off}" aria-label="Urungkan">${icon('undo', 'w-4 h-4')}</button>
                <button type="button" data-ins="redo" data-hist="redo" class="${btn} ${off}" aria-label="Ulangi">${icon('redo', 'w-4 h-4')}</button>
              </div>
              <span class="w-px h-6 bg-kd-line mx-1 max-sm:hidden"></span>
              <button type="button" data-ins="layers" class="${btn} ${off} max-sm:hidden" title="Panel Layer: daftar semua bentuk (depan → belakang), pilih, seret untuk ubah urutan, sembunyikan / kunci sementara (Shift+L)"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5" opacity=".5"/></svg>Layer</button>
              <button type="button" data-ins="outline" class="${btn} ${off}" title="Tampilkan garis bentuk saja (O)">${icon('outline', 'w-4 h-4')}Outline</button>
              <button type="button" data-ins="anchors" class="${btn} ${off}" title="Tampilkan titik anchor path (A)">${icon('anchors', 'w-4 h-4')}Titik anchor</button>
              <button type="button" data-ins="tf" class="${btn} ${off}" title="Transform: pindah, ubah ukuran, putar, flip, urutan layer, duplikat (V)">${icon('cursor', 'w-4 h-4')}Transform</button>
              <button type="button" data-ins="pick" class="${btn} ${off}" title="Pilih bagian ikon untuk dihapus, diganti warna, diberi garis, atau garis → fill (P)">${icon('cursor', 'w-4 h-4')}Pilih</button>
              <button type="button" data-ins="edit" class="${btn} ${off}" title="Edit titik anchor: pindah (menempel ke titik lain), tambah, hapus (E)">${icon('pen', 'w-4 h-4')}Edit titik</button>
              <button type="button" data-ins="sb" class="${btn} ${off}" title="Shape builder: klik / seret area untuk menggabung, tahan Alt / Option untuk menghapus (B)">${icon('shapes', 'w-4 h-4')}Shape builder</button>
              <button type="button" data-ins="draw" class="${btn} ${off}" title="Gambar bentuk baru: persegi, garis, panah, elips, poligon, bintang, pena, pensil (D)"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19.5 19 12l3 3-7 7z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/></svg>Gambar</button>
              <button type="button" data-ins="stk" class="${btn} ${off}" title="Ubah tebal, warna, gaya, ujung &amp; sudut garis (G)">${icon('adjust', 'w-4 h-4')}Garis</button>
              <button type="button" data-ins="komen" class="${btn} ${off} relative" title="Komentar pin: admin klik titik pada ikon untuk memberi catatan perbaikan; desainer membalas di bubble chat">${icon('chat', 'w-4 h-4')}Komentar<span data-km-jml class="hidden ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold leading-[18px] text-center"></span></button>
              <button type="button" data-ins="clean" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Buang titik anchor yang tidak terlihat"></button>
              <button type="button" data-ins="cleanl" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Buang garis terbuka tanpa garis tepi (ditandai merah putus-putus)"></button>
              <button type="button" data-ins="cjoin" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Sambung otomatis: titik bertumpuk dilebur, ujung garis terbuka yang berdekatan (≤ 1% ukuran ikon) disambung / ditutup. Garis tepi (stroke) yang sengaja terbuka tidak diubah."></button>
              <button type="button" data-ins="stroke" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Ubah garis (stroke) jadi bentuk berisi (fill); warna &amp; tebal tetap sama. Di mode Outline, garis ditandai oranye."></button>
              <button type="button" data-ins="flat" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Ubah mask / clip jadi bentuk biasa (seperti Flatten di Figma); tampilan tetap sama">${icon('shapes', 'w-4 h-4')}Flatten</button>
              <button type="button" data-ins="frame" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7]" title="Frame (viewBox) jauh lebih besar dari gambar — pangkas ke batas gambar; bentuk tidak berubah">${icon('crop', 'w-4 h-4')}Pangkas frame</button>
              <span class="w-px h-6 bg-kd-line mx-1 max-sm:hidden"></span>
              <div id="kd-ins-bg" class="inline-flex items-center gap-1"></div>
            </div>
            <div class="flex-1 min-h-0 flex flex-col sm:flex-row">
            <aside id="kd-ins-layers" class="hidden max-sm:!hidden shrink-0 w-[240px] flex flex-col bg-white border-r border-kd-line min-h-0">
              <div class="flex items-center gap-1.5 px-3 py-2 border-b border-kd-line">
                <b class="flex-1 text-xs text-kd-ink">Layer</b>
                <span id="kd-lay-count" class="text-[10px] text-kd-muted"></span>
                <button type="button" data-ins="layers" class="w-6 h-6 rounded grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface" title="Tutup panel Layer (Shift+L)" aria-label="Tutup panel Layer">${icon('close', 'w-3.5 h-3.5')}</button>
              </div>
              <p class="px-3 py-1.5 text-[10px] text-kd-muted border-b border-kd-line">Atas = paling depan. Klik untuk memilih · seret untuk ubah urutan · 👁 sembunyikan · 🔒 kunci (sementara, tidak mengubah file).</p>
              <div id="kd-lay-list" class="flex-1 min-h-0 overflow-y-auto py-1 text-xs select-none" role="tree" aria-label="Daftar layer"></div>
            </aside>
            <div id="kd-ins-view" class="relative flex-1 min-h-0 overflow-hidden"></div>
            <aside id="kd-ins-panel" class="hidden shrink-0 flex flex-col bg-white border-t sm:border-t-0 sm:border-l border-kd-line sm:w-[300px] max-sm:max-h-[45vh]">
              <button type="button" data-ins="panel" class="sm:hidden flex items-center justify-center gap-1 py-1 text-[11px] font-semibold text-kd-muted border-b border-kd-line" aria-expanded="true">${icon('chevronDown', 'w-4 h-4')}<span>Sembunyikan panel</span></button>
              <div id="kd-ins-panelbody" class="min-h-0 flex-1 overflow-y-auto">
            <div id="kd-ins-tfbar" class="hidden px-3 py-2.5 border-b border-kd-line bg-blue-50/40"></div>
            <div id="kd-ins-selbar" class="hidden flex flex-wrap items-center gap-1.5 px-3 sm:px-4 py-2 border-b border-kd-line bg-rose-50/60">
              <button type="button" data-ins="multi" class="${btn} ${off}" title="Aktif: setiap ketukan menambah / mengurangi pilihan (sama seperti Shift+klik)">${icon('squares', 'w-4 h-4')}Pilih banyak</button>
              <button type="button" data-ins="all" class="${btn} ${off}" title="Pilih semua bagian ikon">Semua</button>
              <button type="button" data-ins="none" class="${btn} ${off}" title="Kosongkan pilihan (Esc)">Batal pilih</button>
              <button type="button" data-ins="mq" class="${btn} ${off}" title="Seleksi kotak (M): seret kotak untuk memilih semua bentuk di dalamnya, termasuk yang tertutup bentuk lain. Tahan Alt / Option saat melepas = pilih yang tersentuh kotak; Shift = tambah ke pilihan" aria-pressed="false">${icon('marquee', 'w-4 h-4')}Seleksi kotak</button>
              <button type="button" data-ins="lasso" class="${btn} ${off}" title="Seleksi lasso (L): gambar area bebas di kanvas — hanya potongan di dalam area lasso yang terpilih (bisa sebagian dari bentuk gabungan). Alt / Option saat melepas = yang tersentuh; Shift = tambah ke pilihan" aria-pressed="false"><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 2.5"><path d="M5 9c0-3 3.5-5 7.5-5S20 6 20 9.5 16.5 15 12 15c-2 0-3.5-.4-4.5-1"/><path d="M7.5 14c-1.5 1-2 2.5-1 4 .8 1.2 2.5 1.5 3.5.5" stroke-dasharray="none"/></svg>Lasso</button>
              <span id="kd-ins-mqmode" class="hidden inline-flex items-center gap-1">
                <button type="button" data-ins="mqdalam" class="${btn} ${off}" title="Di dalam kotak / lasso (biru): hanya potongan yang utuh di dalam area yang terpilih"><span style="display:inline-block;width:14px;height:10px;border:1.5px dashed #2563EB;background:rgba(37,99,235,0.08);border-radius:2px"></span><span data-mqlabel>Di dalam kotak</span></button>
                <button type="button" data-ins="mqsentuh" class="${btn} ${off}" title="Tersentuh (merah): semua bentuk yang tersentuh kotak ikut terpilih, walau hanya sebagian"><span style="display:inline-block;width:14px;height:10px;border:1.5px dashed #EF144A;background:rgba(239,20,74,0.08);border-radius:2px"></span>Tersentuh</button>
              </span>
              <button type="button" data-ins="grp" class="${btn} ${off} disabled:opacity-40" title="Jadikan grup (Ctrl/Cmd+G): klik satu anggota = semua anggota ikut terpilih, lalu bisa digeser / diduplikat / diputar bersama">${icon('group', 'w-4 h-4')}Grup</button>
              <button type="button" data-ins="ungrp" class="hidden ${btn} ${off}" title="Lepas grup (Ctrl/Cmd+Shift+G)">${icon('group', 'w-4 h-4')}Lepas grup</button>
              <span id="kd-ins-pickhint" class="min-w-0 basis-full text-[11px] text-kd-ink"></span>
              <span class="kd-info-chip" title="Bentuk tertutup: Alt / Option+klik (mode Pilih; klik lagi di titik yang sama = makin ke belakang) · klik kanan = daftar bentuk di titik itu · Alt+[ / Alt+] = bentuk di belakang / depan · Tab / Shift+Tab = bentuk berikutnya."><span class="kd-info">i</span>Pintasan</span>
            </div>
            <div id="kd-ins-pickbar" class="hidden px-3 sm:px-4 py-2 border-b border-kd-line bg-rose-50/30 space-y-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" data-ins="pcolor" class="${btn} ${off} disabled:opacity-40" title="Ganti warna bagian terpilih">${icon('swatch', 'w-4 h-4')}Warna</button>
                <button type="button" data-ins="pstroke" class="${btn} ${off} disabled:opacity-40" title="Tambah / ubah garis bagian terpilih">${icon('adjust', 'w-4 h-4')}Garis</button>
                <button type="button" data-ins="pfilloff" class="${btn} ${off} disabled:opacity-40" title="Matikan / nyalakan isi (fill) bentuk terpilih. Warnanya disimpan, jadi bisa dinyalakan lagi" disabled>${icon('eyeSlash', 'w-4 h-4')}<span>Matikan isi</span></button>
                <button type="button" data-ins="pstrokeoff" class="${btn} ${off} disabled:opacity-40" title="Matikan / nyalakan garis (stroke) bentuk terpilih. Warna & tebalnya disimpan, jadi bisa dinyalakan lagi" disabled>${icon('eyeSlash', 'w-4 h-4')}<span>Matikan garis</span></button>
                <button type="button" data-ins="pdup" class="${btn} ${off} disabled:opacity-40" title="Duplikat bagian terpilih tepat di tempatnya (Ctrl/Cmd+D); salinannya langsung terpilih" disabled>${icon('copy', 'w-4 h-4')}Duplikat</button>
                <button type="button" data-ins="pfill" class="hidden ${btn} border-[#FFB766] bg-[#FFF5E6] text-[#AA5A00] hover:bg-[#FFE7C7] disabled:opacity-40" title="Ubah garis bagian terpilih jadi bentuk berisi (fill)">${icon('outline', 'w-4 h-4')}<span>Garis → fill</span></button>
                <button type="button" data-ins="delete" class="${btn} border-kd-danger bg-kd-danger text-white hover:bg-rose-600 disabled:opacity-40" title="Hapus bagian terpilih (Delete)">${icon('trash', 'w-4 h-4')}<span>Hapus</span></button>
              </div>
              <div id="kd-ins-offrow" class="hidden"></div>
              <div id="kd-ins-pcolor" class="hidden"></div>
            </div>
            <div id="kd-ins-editbar" class="hidden px-3 py-2.5 border-b border-kd-line bg-blue-50/60 space-y-2.5">
              <div>
                <p class="text-[11px] font-bold text-kd-muted mb-1">Alat</p>
                <div class="grid grid-cols-3 gap-1.5">
                  <button type="button" data-ins="esnap" class="${btn} ${off}" title="Menempel ke titik anchor lain, garis bentuk mana pun & garis sejajar (tahan Alt untuk lepas sementara). Pilih 2 titik lalu seret salah satunya sambil menahan Alt / Option = titik lainnya bergeser berlawanan arah (saling mendekat / menjauh), tetap menempel bila Snap aktif">${icon('anchors', 'w-4 h-4')}Snap</button>
                  <button type="button" data-ins="eadd" class="${btn} ${off}" title="Ketuk garis bentuk untuk menambah titik (atau klik dua kali di garis)">${icon('plus', 'w-4 h-4')}Titik</button>
                  <button type="button" data-ins="elasso" class="${btn} ${off}" title="Lasso (Q): gambar bebas mengelilingi titik untuk memilihnya · Shift = tambah, Alt / Option = kurangi">${icon('lasso', 'w-4 h-4')}Lasso</button>
                </div>
              </div>
              <div>
                <p class="text-[11px] font-bold text-kd-muted mb-1">Pilih titik</p>
                <div class="grid grid-cols-[1.5fr_1fr_1fr] gap-1.5">
                  <button type="button" data-ins="emulti" class="${btn} ${off}" title="Setiap ketukan menambah / mengurangi titik terpilih (sama seperti Shift+klik)">${icon('squares', 'w-4 h-4')}Pilih banyak</button>
                  <button type="button" data-ins="eall" class="${btn} ${off} disabled:opacity-40" title="Pilih semua titik bentuk ini (Ctrl/Cmd+A)">Semua</button>
                  <button type="button" data-ins="enone" class="${btn} ${off} disabled:opacity-40" title="Kosongkan pilihan titik (Esc)">Batal</button>
                </div>
                <button type="button" data-ins="edel" class="${btn} w-full mt-1.5 border-kd-danger bg-kd-danger text-white hover:bg-rose-600 disabled:opacity-40" title="Hapus titik terpilih (Delete)">${icon('trash', 'w-4 h-4')}<span>Hapus titik</span></button>
                <button type="button" data-ins="ejoin" class="${btn} ${off} w-full mt-1.5 disabled:opacity-40" title="Sambung titik (Ctrl/Cmd+J): 2 titik ujung = disambung (dilebur bila bertumpuk), 1 titik ujung = tutup garis ke titik awalnya">${icon('plus', 'w-4 h-4')}<span>Sambung titik</span></button>
              </div>
              <p id="kd-ins-edithint" class="text-[11px] text-kd-ink"></p>
              <div id="kd-ins-editopts" class="hidden space-y-2.5 pt-2.5 border-t border-blue-100"></div>
            </div>
            <div id="kd-ins-offbar" class="hidden px-3 py-2.5 border-b border-kd-line bg-white"></div>
            <div id="kd-ins-sbbar" class="hidden flex flex-wrap items-center gap-1.5 px-3 sm:px-4 py-2 border-b border-kd-line bg-blue-50/60">
              <div class="inline-flex rounded-lg border border-kd-line bg-white p-0.5" role="group" aria-label="Mode Shape builder">
                <button type="button" data-ins="sbmerge" class="${btn} ${off}" title="Klik / seret area untuk menggabung jadi satu bentuk">${icon('plus', 'w-4 h-4')}Gabung</button>
                <button type="button" data-ins="sbdel" class="${btn} ${off}" title="Klik / seret area untuk menghapusnya (sama seperti menahan Alt / Option)">${icon('minus', 'w-4 h-4')}Hapus</button>
              </div>
              <span id="kd-ins-sbhint" class="min-w-0 basis-full text-[11px] text-kd-ink"></span>
              <button type="button" data-ins="sbpick" class="${btn} ${off}" title="Kembali ke Pilih untuk memilih bentuk yang ingin dipotong, lalu buka Shape builder lagi">${icon('cursor', 'w-4 h-4')}Ganti pilihan</button>
              <button type="button" data-ins="sb" class="${btn} ${off}" title="Keluar dari Shape builder (Esc)">Selesai</button>
            </div>
            <div id="kd-ins-drawbar" class="hidden px-3 py-2.5 border-b border-kd-line bg-emerald-50/50"></div>
            <div id="kd-ins-stkbar" class="hidden px-3 py-2.5 border-b border-kd-line bg-kd-surface/70"></div>
              </div>
            </aside>
            </div>
            <p class="max-sm:hidden px-3 sm:px-4 py-2 text-[11px] text-kd-muted border-t border-kd-line">
              Scroll / cubit untuk zoom · seret untuk menggeser · klik dua kali untuk memperbesar (Shift = perkecil) · ← → pindah ikon · Esc tutup
            </p>
          </div>`;
        $('#kd-modal').appendChild(el);
        Fullscreen.sync();
        view = $('#kd-ins-view', el);
        layMount();
        tfStyleMount();
        floatMount();

        el.addEventListener('click', (e) => {
          if (e.target === el) return close();
          const b = e.target.closest('[data-ins]');
          if (!b) return;
          const act = b.dataset.ins;
          if (act === 'close') close();
          else if (act === 'layers') layToggle();
          else if (act === 'prev') step(-1);
          else if (act === 'next') step(1);
          else if (act === 'zoom-in') zoomAt(2);
          else if (act === 'zoom-out') zoomAt(0.5);
          else if (act === 'fit') fit();
          else if (act === 'actual') setScale(1);
          else if (act === 'outline') toggle('outline');
          else if (act === 'anchors') toggle('anchors');
          else if (act === 'pick') togglePick();
          else if (act === 'stk') toggleStroke();
          else if (act === 'komen') Komen.tombol();
          else if (act === 'edit') toggleEdit();
          else if (act === 'sb') toggleSb();
          else if (act === 'draw') dwToggle();
          else if (act === 'tf') toggleTf();
          else if (act === 'tflock') { tf.lock = !tf.lock; paintTf(); }
          else if (act === 'tfflipx' || act === 'tfflipy') tfFlip(act === 'tfflipx');
          else if (act === 'tfdup') tfDuplicate();
          else if (act === 'tfbreak') tfBreakApart();
          else if (act === 'psep') separatePicked();
          else if (act === 'fl') floatAct(b.dataset.fl, b);
          else if (act === 'tffillsw') colorPicked(b.dataset.hex, 'fill');
          else if (act === 'tffilloff') togglePaint('fill');
          else if (act === 'tfstrokeoff') togglePaint('stroke');
          else if (act === 'tffilladd') colorPicked((shapeColors(currentItem())[pickedIndices()[0]] || {}).stroke || '#2563EB', 'fill');
          else if (act === 'tfcombine') tfCombine();
          else if (act === 'tfalign') tfAlign(b.dataset.where);
          else if (act === 'tfalignby') { tf.alignBy = b.dataset.value === 'bagian' ? 'bagian' : 'bentuk'; paintTf(); }
          else if (act === 'tfdisth' || act === 'tfdistv') tfDistribute(act === 'tfdisth');
          else if (act === 'tftidy') tfTidy();
          else if (act === 'tftop' || act === 'tfup' || act === 'tfdown' || act === 'tfbottom') tfOrder(act.slice(2));
          else if (act === 'dock') toggleDock();
          else if (act === 'panel') {
            panelOpen = !panelOpen;
            $('#kd-ins-panelbody', el).classList.toggle('hidden', !panelOpen);
            b.setAttribute('aria-expanded', String(panelOpen));
            b.lastElementChild.textContent = panelOpen ? 'Sembunyikan panel' : 'Tampilkan panel';
            b.firstElementChild.classList.toggle('rotate-180', !panelOpen);
          }
          else if (act === 'sbpick') sbPickAgain();
          else if (act === 'sbmerge' || act === 'sbdel') { sb.mode = act === 'sbdel' ? 'delete' : 'merge'; paintSbbar(); sbRender(); }
          else if (act === 'esnap') { ed.snap = !ed.snap; paintEditbar(); }
          else if (act === 'eadd') { ed.add = !ed.add; paintEditbar(); }
          else if (act === 'emulti') { opts.multi = !opts.multi; paintEditbar(); paintPickbar(); }
          else if (act === 'edel') editDelete();
          else if (act === 'elasso') { ed.lasso = !ed.lasso; paintEditbar(); }
          else if (act === 'eall') editSelectAll();
          else if (act === 'enone') { endRadius(); ed.sel.clear(); drawEdit(); paintEditbar(); }
          else if (act === 'offtoggle') offToggle();
          else if (act === 'offjoin') { offv.join = b.dataset.value; paintOffbar(); }
          else if (act === 'offapply') offApply();
          else if (act === 'emirror') applyMirror(b.dataset.mode);
          else if (act === 'delete') deletePicked();
          else if (act === 'undo') History.undo();
          else if (act === 'redo') History.redo();
          else if (act === 'multi') { opts.multi = !opts.multi; paintChrome(); drawMarks(); }
          else if (act === 'all') { parts.forEach((part) => picked.add(part.key)); drawMarks(); }
          else if (act === 'none') { picked.clear(); opts.pcolor = false; drawMarks(); }
          else if (act === 'pcolor') { opts.pcolor = !opts.pcolor; drawMarks(); }
          else if (act === 'pstroke') { if (!opts.stk) toggleStroke(); }
          else if (act === 'pfill') fillPicked();
          else if (act === 'pfilloff') togglePaint('fill');
          else if (act === 'pstrokeoff') togglePaint('stroke');
          else if (act === 'ppurge') purgeOff();
          else if (act === 'pstrokedel') removeStrokePicked();
          else if (act === 'pdup') tfDuplicate();
          else if (act === 'mq') toggleMarquee('kotak');
          else if (act === 'lasso') toggleMarquee('lasso');
          else if (act === 'mqdalam') setMarqueeMode('dalam');
          else if (act === 'mqsentuh') setMarqueeMode('sentuh');
          else if (act === 'grp') groupPicked();
          else if (act === 'ungrp') ungroupPicked();
          else if (act === 'swatch') colorPicked(b.dataset.hex);
          else if (act === 'clean') Cleanup.fix(v && v.id);
          else if (act === 'cleanl') Cleanup.fixLines(v && v.id);
          else if (act === 'cjoin') autoJoin();
          else if (act === 'ejoin') editJoin();
          else if (act === 'stroke') Outline.fix(v && v.id);
          else if (act === 'frame') Frame.fix(v && v.id);
          else if (act === 'flat') Flatten.fix(v && v.id);
          else if (act === 'bg') { opts.bg = b.dataset.bg; paintChrome(); }
        });

        el.addEventListener('change', (e) => {
          if (e.target.matches('[data-pcolor]') || e.target.matches('[data-phex]')) colorPicked(e.target.value);
          if (e.target.matches('[data-tf]')) tfSet(e.target.dataset.tf, e.target.value);
          if (e.target.matches('[data-tfguides]')) { tf.guides = e.target.checked; tf.sig = null; }
          if (e.target.matches('[data-erad], [data-erad-num]')) {
            if (!startRadius()) return;
            ed.radius.live = false;
            applyRadius(e.target.value);
            ed.sel.clear(); // urutan titik berubah; sesi radius tetap aktif sampai memilih titik / bentuk lain
            editSave('Corner radius');
          }
        });
        el.addEventListener('input', (e) => {
          if (!e.target.matches('[data-erad]') || !startRadius()) return;
          ed.radius.live = true;
          applyRadius(e.target.value);
          const num = $('[data-erad-num]', el);
          if (num) num.value = round(ed.radius.value, 2);
          editPreview();
        });

        // Pratinjau warna bagian terpilih secara realtime (disimpan saat pop-up warna ditutup)
        el.addEventListener('input', (e) => {
          if (e.target.matches('[data-pcolor]')) colorLive(e.target.value);
        });

        el.addEventListener('input', (e) => {
          const key = e.target.dataset && e.target.dataset.off;
          if (key !== 'range' && key !== 'value') return;
          const other = $(`[data-off="${key === 'range' ? 'value' : 'range'}"]`, el);
          if (other) other.value = e.target.value;
          offSet(e.target.value);
        });
        el.addEventListener('change', (e) => {
          if (e.target.matches('[data-off="keep"]')) { offv.keep = e.target.checked; offv.sig = null; paintOffbar(); }
        });
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && e.target.matches('[data-off="value"]')) { e.preventDefault(); offSet(e.target.value); offApply(); }
        });

        view.addEventListener('wheel', (e) => {
          e.preventDefault();
          const k = e.ctrlKey ? 0.01 : 0.0015; // ctrl = pinch di trackpad
          zoomAt(Math.exp(-e.deltaY * k), e.clientX, e.clientY);
        }, { passive: false });
        view.addEventListener('dblclick', (e) => {
          if (opts.edit && ed.subs && editInsertAt(viewPoint(e))) return; // klik dua kali di garis = tambah titik
          // Klik dua kali bentuk gabungan / grup = masuk mode isolasi (edit satu potongan)
          if (selecting() && !e.shiftKey) {
            const part = partUnder(e.clientX, e.clientY);
            if (part && !inIso(part) && enterIso(part)) return;
            if (part) return enterEdit(part.index); // bentuk tunggal (atau di dalam isolasi) → edit titik
          }
          zoomAt(e.shiftKey ? 0.5 : 2, e.clientX, e.clientY);
        });
        view.addEventListener('pointerdown', onDown);
        view.addEventListener('contextmenu', (e) => {
          if (!selecting() || !v) return;
          e.preventDefault();
          openStackMenu(e.clientX, e.clientY);
        });
        view.addEventListener('pointermove', onMove);
        view.addEventListener('pointerup', onUp);
        view.addEventListener('pointercancel', onUp);
        if (window.ResizeObserver) new ResizeObserver(() => { if (isOpen() && v) (v.fitted ? fit() : update()); }).observe(view);

        const altHint = (e) => {
          if (opts.sb && sb.layer && e.key === 'Alt') sb.layer.classList.toggle('kd-sb-del', e.type === 'keydown' || sb.mode === 'delete');
          if (e.key === 'Alt' && e.type === 'keyup' && tf.measure) tfMeasureAt(null); // lepas Alt = ukuran jarak hilang
          if (e.key === 'Alt' && opts.edit && ed.subs) { const was = ed.symAlt; ed.symAlt = e.type === 'keydown'; if (was !== ed.symAlt && ed.symHot) drawEdit(); }
        };
        document.addEventListener('keyup', altHint);
        document.addEventListener('keydown', altHint);
        document.addEventListener('keydown', (e) => {
          if (isOpen() && (e.ctrlKey || e.metaKey) && (e.code === 'Backslash' || e.key === '\\')) { e.preventDefault(); e.stopPropagation(); return toggleDock(); }
          if (menu && e.key === 'Escape' && isOpen()) { e.preventDefault(); e.stopPropagation(); return closeMenu(); }
          if (!isOpen() || (e.target.closest && e.target.closest('input, textarea, select'))) return;
          if (offv.fl && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return offFloatClose(); }
          if (offv.fl && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); return offFloatApply(); }
          if (History.key(e)) return;
          if (opts.tf && e.altKey && picked.size) {
            const ctrl = e.ctrlKey || e.metaKey;
            const alignKeys = { KeyA: 'left', KeyH: 'hcenter', KeyD: 'right', KeyW: 'top', KeyV: 'vcenter', KeyS: 'bottom' };
            const run = ctrl
              ? ({ KeyH: () => tfDistribute(true), KeyV: () => tfDistribute(false), KeyT: tfTidy })[e.code]
              : alignKeys[e.code] && (() => tfAlign(alignKeys[e.code]));
            if (run) { e.preventDefault(); e.stopPropagation(); return run(); }
          }
          if (opts.tf && (e.ctrlKey || e.metaKey) && !e.altKey && picked.size) {
            // Ctrl/Cmd+] [ = urutan layer (+Shift = paling depan / belakang); Ctrl/Cmd+D = duplikat
            if (e.code === 'KeyK') { e.preventDefault(); e.stopPropagation(); return e.shiftKey ? tfBreakApart() : tfCombine(); }
            const act = e.code === 'BracketRight' ? (e.shiftKey ? 'top' : 'up') : e.code === 'BracketLeft' ? (e.shiftKey ? 'bottom' : 'down') : e.code === 'KeyD' ? 'dup' : null;
            if (act) {
              e.preventDefault(); e.stopPropagation();
              return act === 'dup' ? tfDuplicate() : tfOrder(act);
            }
          }
          if (opts.edit && ed.subs && (e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyA') { e.preventDefault(); e.stopPropagation(); return editSelectAll(); }
          if (opts.edit && ed.subs && (e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyJ') { e.preventDefault(); e.stopPropagation(); return editJoin(); }
          if (selecting() && e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'BracketLeft' || e.code === 'BracketRight')) {
            // Alt+[ = bentuk di belakang pilihan (di titik yang sama), Alt+] = di depannya; + Shift = tambah ke pilihan
            e.preventDefault(); e.stopPropagation();
            return behindKey(e.code === 'BracketLeft' ? 1 : -1, e.shiftKey);
          }
          if (selecting() && (e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyG') {
            e.preventDefault(); e.stopPropagation();
            return e.shiftKey ? ungroupPicked() : groupPicked();
          }
          if (opts.pick && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === 'KeyD' && picked.size) {
            e.preventDefault(); e.stopPropagation();
            return tfDuplicate();
          }
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (opts.edit && (e.key === 'q' || e.key === 'Q')) { e.preventDefault(); e.stopPropagation(); ed.lasso = !ed.lasso; return paintEditbar(); }
          if (opts.tf && picked.size) {
            const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            if (arrows[e.key]) { e.preventDefault(); e.stopPropagation(); const k = e.shiftKey ? 10 : 1; return tfNudge(arrows[e.key][0] * k, arrows[e.key][1] * k); }
            if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); return deletePicked(); }
            if (e.shiftKey && (e.key === 'H' || e.key === 'V')) { e.preventDefault(); e.stopPropagation(); return tfFlip(e.key === 'H'); }
          }
          if (opts.sb && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return toggleSb(); }
          if (opts.edit) {
            const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            if ((e.key === 'Delete' || e.key === 'Backspace') && ed.sel.size) { e.preventDefault(); e.stopPropagation(); return editDelete(); }
            if (arrows[e.key] && ed.sel.size) {
              e.preventDefault(); e.stopPropagation();
              const k = e.shiftKey ? 10 : 1;
              return editNudge(arrows[e.key][0] * k, arrows[e.key][1] * k);
            }
            if (e.key === 'Escape' && (ed.sel.size || ed.subs || ed.fromTf)) {
              e.preventDefault(); e.stopPropagation();
              endRadius();
              if (ed.sel.size) ed.sel.clear();
              else if (ed.fromTf) return exitEdit(); // masuk dari Enter / klik dua kali → kembali ke alat pilih
              else { ed.index = null; ed.subs = null; }
              drawEdit(); return paintEditbar();
            }
          }
          if (opts.pick && (e.key === 'Delete' || e.key === 'Backspace')) {
            e.preventDefault();
            e.stopPropagation();
            return deletePicked();
          }
          if (e.key === 'Escape' && iso) {
            e.preventDefault();
            e.stopPropagation();
            return exitIso();
          }
          if (e.key === 'Enter' && selecting() && picked.size && !e.ctrlKey && !e.metaKey && !e.altKey
            && !(e.target.closest && e.target.closest('button, a, [role="button"]'))) {
            // Seperti Figma: bentuk gabungan / grup → masuk isolasi dulu; bentuk tunggal → langsung edit titik
            if (!iso) {
              const first = parts.find((p) => picked.has(p.key) && p.sub !== null && bodyCount(p.index) > 1)
                || parts.find((p) => picked.has(p.key) && artNodes()[p.index] && artNodes()[p.index].getAttribute(GRP));
              if (first) { e.preventDefault(); e.stopPropagation(); return enterIso(first, 'clear'); }
            }
            const one = pickedIndices();
            if (one.length === 1) { e.preventDefault(); e.stopPropagation(); return enterEdit(one[0]); }
          }
          if (e.key === 'Escape' && selecting() && picked.size) {
            e.preventDefault();
            e.stopPropagation();
            picked.clear();
            return drawMarks();
          }
          if (selecting() && e.key === 'Tab' && (e.target === document.body || e.target === document.documentElement || (view && view.contains(e.target)))) {
            e.preventDefault(); e.stopPropagation();
            return tabPick(e.shiftKey ? -1 : 1);
          }
          if (selecting() && (e.key === 'm' || e.key === 'M')) { e.preventDefault(); e.stopPropagation(); return toggleMarquee('kotak'); }
          if (e.shiftKey && e.code === 'KeyL' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); return layToggle(); }
          if (selecting() && (e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); return toggleMarquee('lasso'); }
          const keys = {
            Escape: close, ArrowLeft: () => step(-1), ArrowRight: () => step(1),
            '+': () => zoomAt(2), '=': () => zoomAt(2), '-': () => zoomAt(0.5), _: () => zoomAt(0.5),
            0: fit, 1: () => setScale(1), o: () => toggle('outline'), O: () => toggle('outline'),
            a: () => toggle('anchors'), A: () => toggle('anchors'), p: togglePick, P: togglePick, g: toggleStroke, G: toggleStroke, e: toggleEdit, E: toggleEdit, b: toggleSb, B: toggleSb, v: toggleTf, d: dwToggle, D: dwToggle
          };
          if (!keys[e.key]) return;
          e.preventDefault();
          e.stopPropagation();
          keys[e.key]();
        });
      }

      function open(id) {
        if (!list().length) return View.toast('Belum ada ikon untuk diperiksa.', 'error');
        mount();
        opts.outline = !!state.outline; // ikut mode outline kanvas saat dibuka
        opts.pick = false;
        opts.stk = false;
        opts.edit = false;
        opts.sb = false;
        opts.draw = false; dwCancel(); if (el) dwPaint2();
        opts.tf = true; // alat bawaan seperti Figma: klik pilih, seret geser, handle ukuran / putar
        sb.scope = null; sb.regions = [];
        ed.index = null; ed.subs = null; ed.sel.clear(); ed.add = false; ed.fromTf = false;
        picked.clear();
        el.classList.remove('hidden');
        show(list().some((it) => it.id === id) ? id : (state.selectedId || list()[0].id));
        if (hits) hits.style.display = '';
        paintChrome();
        requestAnimationFrame(() => { if (v && v.fitted) fit(); });
      }

      function close() {
        if (!el) return;
        StrokeEdit.commit();
        el.classList.add('hidden');
        pointers.clear();
        gesture = null;
        if (svg) svg.remove();
        svg = null;
        v = null;
        Komen.tutupInspeksi();
      }

      function step(delta) {
        const items = list();
        if (!v || items.length < 2) return;
        const i = items.findIndex((it) => it.id === v.id);
        StrokeEdit.commit();
        picked.clear();
        ed.index = null; ed.subs = null; ed.sel.clear();
        sb.scope = null;
        show(items[(i + delta + items.length) % items.length].id);
      }

      /** Tampilkan ikon persis seperti hasil akhirnya (ikut rotasi, flip, dan warna). */
      function show(id) {
        if (!v || v.id !== id) iso = null;
        styleVer++;
        const items = list();
        const index = items.findIndex((it) => it.id === id);
        const item = items[index];
        const trim = state.settings.trim;
        const width = 1 / Layout.sizeOf(item, 1, trim).scale; // ukuran asli file
        const slot = Layout.sizeOf(item, width, trim);

        svg = svgEl(document, 'svg', { 'aria-label': `Detail ${item.name}` });
        const border = svgEl(document, 'rect', {
          x: 0, y: 0, width: slot.w, height: slot.h, fill: 'none', stroke: '#2563EB', 'stroke-width': 1,
          'stroke-dasharray': '4 3', 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none', opacity: 0.6
        });
        const art = buildArtwork(document, item, slot);
        art.setAttribute('class', 'kd-ins-art');
        dots = svgEl(document, 'path', { fill: '#FFFFFF', stroke: '#2563EB', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' });
        hits = svgEl(document, 'g', { class: 'kd-ins-hits' });
        marks = svgEl(document, 'g', { 'pointer-events': 'none' });
        ed.layer = svgEl(document, 'g', { 'pointer-events': 'none' });
        sb.layer = svgEl(document, 'g', { class: 'kd-sb' });
        tf.layer = svgEl(document, 'g', { 'pointer-events': 'none' });
        offv.layer = svgEl(document, 'g', { 'pointer-events': 'none' });
        offv.sig = null;
        svg.append(border, art, hits, dots, marks, offv.layer, ed.layer, sb.layer, tf.layer);
        view.replaceChildren(svg);
        if (floatEl) view.appendChild(floatEl); // toolbar mengambang tetap ada setelah kanvas digambar ulang

        v = { id, w: slot.w, h: slot.h, s: 1, cx: slot.w / 2, cy: slot.h / 2, fit: 1, fitted: true, anchors: null, shapes: 0, strays: [], lines: new Set() };
        v.art = art;
        fit();
        collectAnchors(art);
        collectParts(art, item);
        if (opts.edit && ed.index !== null) editLoad(ed.index, true);
        else drawEdit();
        if (opts.sb && window.paper && !sb.busy) { sbCompute(); sbRender(); paintSbbar(); }
        $('#kd-ins-title', el).textContent = `Ikon ${index + 1} dari ${items.length}${index >= state.count ? ' (tidak dipakai)' : ''}`;
        $('#kd-ins-sub', el).textContent = `${item.name} · ${round(slot.w, 1)} × ${round(slot.h, 1)} · ${v.shapes} bentuk · ${v.anchors.length.toLocaleString('id-ID')} titik anchor${v.strays.length ? ` · ${v.strays.length} titik liar` : ''}${Cleanup.countLines(item) ? ` · ${Cleanup.countLines(item)} garis liar` : ''}${v.lines.size ? ` · ${v.lines.size} garis belum di-outline` : ''}`;
        paintChrome();
        layRender();
        Komen.gambar(view, v, item, index);
        if (state.selectedId !== null && state.selectedId !== id && index < state.count) App.select(id);
      }

      /* ---------- zoom & geser ---------- */

      function fit() {
        if (!v) return;
        const vw = view.clientWidth || 1, vh = view.clientHeight || 1;
        v.fit = Math.min(vw / v.w, vh / v.h) * 0.88;
        v.s = v.fit;
        v.cx = v.w / 2;
        v.cy = v.h / 2;
        v.fitted = true;
        update();
      }

      const limits = () => [v.fit / 4, Math.max(v.fit * 64, 64)];

      function setScale(s) {
        if (!v) return;
        const [min, max] = limits();
        v.s = clamp(s, min, max);
        v.fitted = false;
        update();
      }

      /** Zoom dengan titik di bawah kursor tetap di tempat. */
      function zoomAt(factor, clientX, clientY) {
        if (!v) return;
        const r = view.getBoundingClientRect();
        const x = clientX === undefined ? r.width / 2 : clientX - r.left;
        const y = clientY === undefined ? r.height / 2 : clientY - r.top;
        const px = v.cx + (x - r.width / 2) / v.s;
        const py = v.cy + (y - r.height / 2) / v.s;
        const [min, max] = limits();
        v.s = clamp(v.s * factor, min, max);
        v.cx = px - (x - r.width / 2) / v.s;
        v.cy = py - (y - r.height / 2) / v.s;
        v.fitted = false;
        update();
      }

      function update() {
        if (!v || !svg) return;
        const vw = view.clientWidth || 1, vh = view.clientHeight || 1;
        svg.setAttribute('viewBox', `${v.cx - vw / 2 / v.s} ${v.cy - vh / 2 / v.s} ${vw / v.s} ${vh / v.s}`);
        $('#kd-ins-pct', el).textContent = `${v.s * 100 >= 100 ? Math.round(v.s * 100) : round(v.s * 100, 1)}%`;
        drawAnchors();
        drawMarks();
        drawEdit();
        drawTf();
        Komen.posisi();
      }

      /* Tekan lama di kanvas (layar sentuh) = daftar bentuk bertumpuk di titik itu, seperti klik kanan di desktop. */
      let lp = null;
      function lpCancel() { if (lp) clearTimeout(lp.t); lp = null; }
      function lpStart(e) {
        const had = !!lp;
        lpCancel();
        if (had || e.pointerType === 'mouse' || !selecting() || opts.edit || mq.on || pointers.size) return; // jari kedua = cubit, bukan tekan lama
        const id = e.pointerId, x = e.clientX, y = e.clientY;
        lp = { id, x, y, fired: false, t: setTimeout(() => {
          if (!lp || lp.id !== id) return;
          if (tf.drag && tf.drag.id === id && tf.drag.moved) return lpCancel(); // sudah menggeser bentuk
          if (!stackAt(x, y).length) return lpCancel();
          lp.fired = true;
          if (tf.drag && tf.drag.id === id) { tf.drag = null; drawTf(); }
          pointers.delete(id);
          down = null;
          view.classList.remove('is-panning');
          lastPt = { x, y };
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* tidak didukung */ }
          openStackMenu(x, y);
        }, 480) };
      }

      function onDown(e) {
        if (!v) return;
        if (menu) closeMenu();
        if (padEnd) padEnd(); // seret tombol Geser yang tertinggal ditutup sebelum aksi baru di kanvas
        lpStart(e);
        if (e.button === 2 && selecting()) return; // klik kanan = daftar bentuk di titik itu (menu), bukan pilih / geser
        if (opts.edit && ed.tool && edToolDown(e)) return; // Bend / Cut / Erase / Paint
        if (opts.edit && editDown(e)) return; // menyeret titik anchor / handle
        if (opts.edit && lassoDown(e)) return; // lasso: gambar bebas untuk memilih titik
        if (opts.sb && sbDown(e)) return;    // klik / seret area shape builder
        // Seleksi kotak / lasso aktif: seret dari mana saja (juga di atas bentuk) = menggambar area;
        // handle ukuran / putar & seret bentuk yang sudah terpilih tetap Transform
        if (mq.on && selecting() && !(opts.tf && lassoLetsTf(e)) && mqDown(e)) return;
        if (opts.tf && tfDown(e)) return;    // pindah / ubah ukuran / putar bentuk
        if (mq.on && selecting() && mqDown(e)) return; // seleksi kotak
        view.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        down = pointers.size === 1 ? { x: e.clientX, y: e.clientY, shift: e.shiftKey || e.metaKey || e.ctrlKey, alt: e.altKey } : null;
        gesture = null;
        view.classList.add('is-panning');
      }

      function onMove(e) {
        if (lp && e.pointerId === lp.id && !lp.fired && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 8) lpCancel();
        if (lp && lp.fired && e.pointerId === lp.id) return;
        if (mq.drag) return mqMove(e);
        if (ed.toolDrag) return edToolMove(e);
        if (ed.drag) return editMove(e);
        if (ed.lassoDrag) return lassoMove(e);
        if (sb.drag) return sbMove(e);
        if (tf.drag) return tfMove(e);
        if (opts.tf && !pointers.size && e.pointerType === 'mouse') {
          const h = tfHit(e);
          view.style.cursor = !h ? '' : h.type === 'scale' ? h.cursor : h.type === 'rotate' ? 'alias' : h.type === 'skew' ? (h.axis === 'x' ? 'ew-resize' : 'ns-resize') : h.type === 'pivot' ? 'crosshair' : 'move';
          if (e.altKey || tf.measure) tfMeasureAt(e);
        }
        if (opts.edit && ed.subs && !pointers.size && e.pointerType === 'mouse') symHover(e);
        if (opts.edit && ed.subs && !pointers.size && !coarse()) {
          // Kursor dekat segmen → tampilkan titik tengah bayangan (seperti Figma)
          const p = viewPoint(e);
          let best = null, bd = 10 / v.s;
          segments().forEach((g) => {
            for (let st = 0; st <= 24; st++) {
              const q = toView(bezAt(g.a, g.b, st / 24));
              const d = Math.hypot(q.x - p.x, q.y - p.y);
              if (d < bd) { bd = d; best = { si: g.si, k: g.k }; }
            }
          });
          const changed = (best && (!ed.hover || ed.hover.si !== best.si || ed.hover.k !== best.k)) || (!best && ed.hover);
          ed.hover = best;
          if (changed) drawEdit();
        }
        if (!v || !pointers.has(e.pointerId)) return;
        const prev = [...pointers.values()];
        const before = pointers.get(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) {
          v.cx -= (e.clientX - before.x) / v.s;
          v.cy -= (e.clientY - before.y) / v.s;
          v.fitted = false;
          update();
          return;
        }
        // Dua jari: cubit untuk zoom + geser
        const [a, b] = [...pointers.values()];
        const [a0, b0] = prev;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const dist0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || dist;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        v.cx -= (mx - (a0.x + b0.x) / 2) / v.s;
        v.cy -= (my - (a0.y + b0.y) / 2) / v.s;
        zoomAt(dist / dist0, mx, my);
      }

      function onUp(e) {
        if (lp && e.pointerId === lp.id) {
          const fired = lp.fired;
          lpCancel();
          if (fired) { pointers.delete(e.pointerId); return; } // jari dilepas sesudah daftar terbuka: jangan pilih / geser apa pun
        }
        if (mq.drag && mqUp(e)) return;
        if (ed.toolDrag && edToolUp(e)) return;
        if (ed.drag && editUp(e)) return;
        if (ed.lassoDrag && lassoUp(e)) return;
        if (sb.drag && sbUp(e)) return;
        if (tf.drag && tfUp(e)) return;
        // Mode pilih: klik tanpa menggeser = pilih bagian di bawah kursor
        if (selecting() && down && pointers.size === 1 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) {
          lastPt = { x: e.clientX, y: e.clientY };
          if (down.alt && !opts.tf) behindAt(e.clientX, e.clientY, down.shift || opts.multi);
          else pickAt(e.clientX, e.clientY, down.shift || opts.multi);
        } else if (opts.edit && down && pointers.size === 1 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) {
          editClick(e);
        }
        down = null;
        pointers.delete(e.pointerId);
        if (!pointers.size) view.classList.remove('is-panning');
      }

      /* ---------- titik anchor ---------- */

      const ARGS = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7 };
      const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;

      /** Titik ujung tiap segmen path (anchor), dalam koordinat lokal path. */
      function pathAnchors(d) {
        const src = String(d || '');
        const pts = [];
        let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '';
        const skip = () => { while (i < src.length && /[\s,]/.test(src[i])) i++; };
        const num = () => {
          skip();
          NUM.lastIndex = i;
          const m = NUM.exec(src);
          if (!m) return null;
          i = NUM.lastIndex;
          return Number(m[0]);
        };
        const flag = () => {
          skip();
          return src[i] === '0' || src[i] === '1' ? Number(src[i++]) : null;
        };
        while (i < src.length) {
          skip();
          if (i >= src.length) break;
          if (/[a-z]/i.test(src[i])) {
            cmd = src[i++];
            if (cmd === 'z' || cmd === 'Z') { x = sx; y = sy; continue; }
          } else if (!cmd || cmd === 'z' || cmd === 'Z') break;
          const C = cmd.toUpperCase();
          const rel = cmd !== C;
          const n = ARGS[C];
          if (!n) break;
          const val = [];
          for (let k = 0; k < n; k++) {
            const next = C === 'A' && (k === 3 || k === 4) ? flag() : num();
            if (next === null) return pts;
            val.push(next);
          }
          if (C === 'H') x = rel ? x + val[0] : val[0];
          else if (C === 'V') y = rel ? y + val[0] : val[0];
          else {
            x = rel ? x + val[n - 2] : val[n - 2];
            y = rel ? y + val[n - 1] : val[n - 1];
          }
          pts.push([x, y]);
          if (C === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
        }
        return pts;
      }

      function shapeAnchors(node) {
        const len = (name) => (node[name] && node[name].baseVal ? node[name].baseVal.value : 0);
        switch (node.localName) {
          case 'path': return pathAnchors(node.getAttribute('d'));
          case 'rect': {
            const x = len('x'), y = len('y'), w = len('width'), h = len('height');
            return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
          }
          case 'circle': case 'ellipse': {
            const cx = len('cx'), cy = len('cy');
            const rx = node.localName === 'circle' ? len('r') : len('rx');
            const ry = node.localName === 'circle' ? len('r') : len('ry');
            return [[cx + rx, cy], [cx, cy + ry], [cx - rx, cy], [cx, cy - ry]];
          }
          case 'line': return [[len('x1'), len('y1')], [len('x2'), len('y2')]];
          default: return node.points ? [...node.points].map((p) => [p.x, p.y]) : [];
        }
      }

      /** Kumpulkan semua anchor dalam koordinat tampilan (sudah ikut rotasi/flip/skala). */
      function collectAnchors(art) {
        const all = [];
        let shapes = 0;
        const inv = svg.getScreenCTM() ? svg.getScreenCTM().inverse() : null;
        art.querySelectorAll(PAINTED).forEach((node) => {
          if (node.closest(HIDDEN)) return;
          shapes++;
          const ctm = node.getScreenCTM();
          if (!inv || !ctm) return;
          const m = inv.multiply(ctm);
          shapeAnchors(node).forEach(([x, y]) => all.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]));
        });
        v.anchors = all;
        v.shapes = shapes;
        drawAnchors();
      }

      function drawAnchors() {
        if (!dots || !v || !v.anchors) return;
        if (!opts.anchors) return dots.setAttribute('d', '');
        const h = 2.5 / v.s; // kotak 5 px di layar
        const w = round(h * 2, 6);
        dots.setAttribute('d', v.anchors.slice(0, MAX_ANCHORS)
          .map(([x, y]) => `M${round(x - h, 4)} ${round(y - h, 4)}h${w}v${w}h${-w}z`).join(''));
      }

      /* ---------- pilih & hapus bagian ---------- */

      const GEOM = ['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points'];
      const matrixOf = (m) => `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`;

      /** Satu bagian = satu subpath (path) atau satu bentuk; dipetakan ke urutan bentuk di file ikon. */
      function collectParts(art, item) {
        parts = [];
        hits.replaceChildren();
        const inner = art.firstElementChild;
        const inv = svg.getScreenCTM() ? svg.getScreenCTM().inverse() : null;
        if (!inner || !inv) return;
        const srcList = Cleanup.shapesOf(item.node);
        Cleanup.shapesOf(inner).forEach((node, index) => {
          // Panel Layer: disembunyikan = tidak tampil di kanvas; dikunci / disembunyikan = tidak bisa dipilih
          const src = srcList[index];
          if (src && lay.hidden.has(src)) node.style.visibility = 'hidden';
          if (src && (lay.hidden.has(src) || lay.locked.has(src))) return;
          const ctm = node.getScreenCTM();
          if (!ctm) return;
          const m = inv.multiply(ctm);
          const map = (pts) => pts.map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
          const d = node.localName === 'path' ? node.getAttribute('d') : null;
          const subs = d ? Cleanup.subpaths(d) : [];
          const add = (sub, geom, pts) => {
            const key = `${index}:${sub === null ? '' : sub}`;
            const hit = svgEl(document, node.localName === 'path' || sub !== null ? 'path' : node.localName, {
              transform: matrixOf(m), fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'stroke-linecap': 'round',
              'vector-effect': 'non-scaling-stroke', style: 'pointer-events:all', 'data-part': key
            });
            Object.entries(geom).forEach(([k, val]) => hit.setAttribute(k, val));
            hits.appendChild(hit);
            parts.push({ key, index, sub, hit, pts: map(pts) });
          };
          if (subs.length > 1) subs.forEach((sp, k) => add(k, { d: Cleanup.piece(d, sp) }, sp.pts));
          else {
            const geom = {};
            GEOM.forEach((a) => { if (node.hasAttribute(a)) geom[a] = node.getAttribute(a); });
            add(null, geom, subs.length ? subs[0].pts : shapeAnchors(node));
          }
        });
        // Titik liar: diberi lingkaran merah agar mudah dilihat
        const shapes = Cleanup.shapesOf(inner);
        v.strays = Cleanup.strays(item).map((r) => {
          const node = shapes[r.index];
          const ctm = node && node.getScreenCTM();
          if (!ctm) return null;
          const m = inv.multiply(ctm);
          return [m.a * r.at[0] + m.c * r.at[1] + m.e, m.b * r.at[0] + m.d * r.at[1] + m.f];
        }).filter(Boolean);
        // Bentuk yang masih bergaris (stroke): ditandai oranye di mode Outline
        v.lines = new Set(Outline.scan(item).map((x) => x.index));
        // Garis liar: ditandai merah putus-putus
        v.loose = new Set(Cleanup.slivers(item).map((r) => `${r.index}:${r.sub === null ? '' : r.sub}`));
        hits.style.display = selecting() || opts.edit ? '' : 'none';
        drawMarks();
      }

      /** Bagian di bawah kursor: titik kecil terdekat dulu, lalu bentuk teratas, lalu anchor terdekat. */
      function pickAt(clientX, clientY, additive) {
        if (!v || !svg) return;
        const p = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
        const near = (limitPx, onlyTiny) => {
          let best = null, bestD = limitPx / v.s;
          parts.forEach((part) => {
            if (onlyTiny) {
              const xs = part.pts.map((q) => q[0]), ys = part.pts.map((q) => q[1]);
              if (!xs.length || Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * v.s > 6) return;
            }
            part.pts.forEach(([x, y]) => {
              const dd = Math.hypot(x - p.x, y - p.y);
              if (dd < bestD) { bestD = dd; best = part.key; }
            });
          });
          return best;
        };
        let key = near(10, true);
        if (!key) {
          const part = partUnder(clientX, clientY);
          key = part ? part.key : near(10, false);
        }
        // Bentuk di dalam grup: semua anggota grup ikut (tanpa grup = persis seperti sebelumnya)
        const keysOf = (k) => {
          const part0 = parts.find((part) => part.key === k);
          const all = part0 ? withGroup([part0]) : [];
          return all.length > 1 ? all.map((part) => part.key) : [k];
        };
        if (!key) {
          if (!additive) picked.clear();
        } else if (additive) {
          if (picked.has(key)) keysOf(key).forEach((k) => picked.delete(k));
          else keysOf(key).forEach((k) => picked.add(k));
        } else {
          picked.clear();
          keysOf(key).forEach((k) => picked.add(k));
        }
        cyc = null;
        drawMarks();
      }

      function drawMarks() {
        if (!marks || !v) return;
        const r = 7 / v.s;
        const ring = (x, y) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
        const html = [];
        const mqCol = mq.on ? MQ_COLOR[mq.last || mq.mode].line : null;
        parts.filter((part) => picked.has(part.key)).forEach((part) => {
          const c = part.hit.cloneNode(false);
          c.removeAttribute('style');
          c.removeAttribute('data-part');
          c.setAttribute('fill', mqCol || '#EF144A');
          c.setAttribute('fill-opacity', '0.18');
          c.setAttribute('stroke', mqCol || '#EF144A');
          c.setAttribute('stroke-width', '2');
          if (mqCol) c.setAttribute('stroke-dasharray', '5 3');
          html.push(c.outerHTML);
          const xs = part.pts.map((q) => q[0]), ys = part.pts.map((q) => q[1]);
          if (xs.length && Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * v.s < 8) {
            html.push(`<path d="${ring(xs[0], ys[0])}" fill="#EF144A" fill-opacity="0.35" stroke="#EF144A" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
          }
        });
        if (v.loose && v.loose.size) {
          parts.filter((part) => v.loose.has(part.key) || (part.sub !== null && v.loose.has(`${part.index}:`))).forEach((part) => {
            const c = part.hit.cloneNode(false);
            c.removeAttribute('style');
            c.removeAttribute('data-part');
            c.setAttribute('fill', 'none');
            c.setAttribute('stroke', '#EF144A');
            c.setAttribute('stroke-width', '2.5');
            c.setAttribute('stroke-dasharray', '5 3');
            html.push(c.outerHTML);
          });
        }
        const whole = new Set(parts.filter((part) => picked.has(part.key) && part.sub !== null).map((part) => part.index));
        parts.filter((part) => whole.has(part.index) && !picked.has(part.key)).forEach((part) => {
          const c = part.hit.cloneNode(false);
          c.removeAttribute('style');
          c.removeAttribute('data-part');
          c.setAttribute('fill', 'none');
          c.setAttribute('stroke', '#EF144A');
          c.setAttribute('stroke-width', '1.5');
          c.setAttribute('stroke-dasharray', '4 3');
          html.push(c.outerHTML);
        });
        if (v.strays.length) {
          html.push(`<path d="${v.strays.map(([x, y]) => ring(x, y)).join('')}" fill="none" stroke="#EF144A" stroke-width="2" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`);
        }
        if (opts.outline && v.lines.size) {
          parts.filter((part) => v.lines.has(part.index)).forEach((part) => {
            const c = part.hit.cloneNode(false);
            c.removeAttribute('style');
            c.removeAttribute('data-part');
            c.setAttribute('fill', 'none');
            c.setAttribute('stroke', '#F97316');
            c.setAttribute('stroke-width', '2.5');
            html.push(c.outerHTML);
          });
        }
        marks.innerHTML = html.join('');
        paintPickbar();
        laySelSync();
        paintFloat();
      }

      function togglePick() {
        opts.pick = !opts.pick;
        if (opts.pick) if (opts.tf) opts.tf = false;
        if (opts.pick) if (opts.sb) { opts.sb = false; sb.regions = []; sb.scope = null; sbRender(); paintSbbar(); }
        if (opts.pick && opts.edit) { opts.edit = false; ed.index = null; ed.subs = null; ed.sel.clear(); drawEdit(); paintEditbar(); }
        opts.pcolor = false;
        if (opts.pick && opts.stk) opts.stk = false;
        if (!selecting()) picked.clear();
        if (hits) hits.style.display = selecting() ? '' : 'none';
        paintChrome();
        drawMarks();
      }

      /** Panel Garis: klik bentuk untuk memilih garis yang diedit (tanpa pilihan = semua garis ikon). */
      function toggleStroke() {
        opts.stk = !opts.stk;
        if (opts.stk) if (opts.tf) opts.tf = false;
        if (opts.stk) if (opts.sb) { opts.sb = false; sb.regions = []; sb.scope = null; sbRender(); paintSbbar(); }
        if (opts.stk && opts.edit) { opts.edit = false; ed.index = null; ed.subs = null; ed.sel.clear(); drawEdit(); paintEditbar(); }
        if (opts.stk && opts.pick) opts.pick = false;
        if (!opts.stk) StrokeEdit.commit();
        if (!selecting()) picked.clear();
        if (hits) hits.style.display = selecting() ? '' : 'none';
        paintChrome();
        drawMarks();
      }

      const currentItem = () => (v ? list().find((it) => it.id === v.id) : null);

      /** Jarak (px layar) dari pointer ke garis bentuk sebuah bagian. */
      function edgeDistance(part, x, y) {
        const h = part.hit;
        if (!h.getTotalLength) return Infinity;
        const m = h.getScreenCTM();
        let L = 0;
        try { L = h.getTotalLength(); } catch (e) { return Infinity; }
        if (!m || !L) return Infinity;
        const n = Math.min(240, Math.max(24, Math.ceil(L * v.s / 5)));
        let best = Infinity;
        for (let i = 0; i <= n; i++) {
          const q = h.getPointAtLength(L * i / n);
          best = Math.min(best, Math.hypot(m.a * q.x + m.c * q.y + m.e - x, m.b * q.x + m.d * q.y + m.f - y));
        }
        return best;
      }

      /**
       * Bagian di bawah pointer. Garis yang dekat (≤ 10 px) menang atas isi bentuk besar yang menutupinya,
       * jadi garis tipis di dalam badan ikon bisa langsung dipilih. Jauh dari garis mana pun → bentuk teratas.
       */
      /**
       * Apakah bagian ini benar-benar berwarna (isi / garis tampak) di titik layar (x, y)?
       * Lubang pada bentuk gabungan (mis. lingkaran bolong di tudung jamur) = tidak berwarna.
       */
      function paintsAt(part, x, y, nodes) {
        const node = nodes[part.index];
        if (!node || !node.isPointInFill) return true;
        try {
          const cs = getComputedStyle(node);
          if (!(parseFloat(cs.opacity || '1') > 0)) return false;
          const ctm = node.getScreenCTM();
          if (!ctm) return true;
          const pt = new DOMPoint(x, y).matrixTransform(ctm.inverse());
          const fillOn = !!Outline.paintOf(cs.fill) && parseFloat(cs.fillOpacity || '1') > 0;
          if (fillOn && node.isPointInFill(pt)) {
            if (part.sub === null) return true;
            const hm = part.hit.getScreenCTM();
            if (!hm) return true;
            const hp = new DOMPoint(x, y).matrixTransform(hm.inverse());
            if (part.hit.isPointInFill(hp)) return true;
          }
          const sw = parseFloat(cs.strokeWidth || '0');
          const strokeOn = !!Outline.paintOf(cs.stroke) && parseFloat(cs.strokeOpacity || '1') > 0 && sw > 0;
          if (strokeOn && node.isPointInStroke && node.isPointInStroke(pt)) {
            if (part.sub === null) return true;
            const half = sw * Math.hypot(ctm.a, ctm.b) / 2;
            if (edgeDistance(part, x, y) <= half + 2) return true;
          }
          return false;
        } catch (err) { return true; }
      }

      /**
       * Bagian lubang / mask: subpath dari bentuk gabungan yang di dalamnya tidak berwarna
       * (mis. lingkaran bolong di tudung jamur). Lubang bukan objek → tidak ikut seleksi kotak.
       */
      function isHole(part) {
        if (part.sub === null) return false;
        if (part.hole !== undefined) return part.hole;
        let hole = false;
        try {
          const node = artNodes()[part.index];
          const h = part.hit;
          if (node && node.isPointInFill && h.isPointInFill) {
            const b = h.getBBox();
            let inside = 0, filled = 0;
            const N = 9;
            for (let i = 1; i < N; i++) {
              for (let j = 1; j < N; j++) {
                const q = new DOMPoint(b.x + b.width * i / N, b.y + b.height * j / N);
                if (!h.isPointInFill(q)) continue;
                inside++;
                if (node.isPointInFill(q)) filled++;
              }
            }
            hole = inside > 0 && filled === 0;
          }
        } catch (err) { hole = false; }
        part.hole = hole;
        return hole;
      }

      /** Titik berada di dalam bentuk bagian ini (geometri), tanpa melihat warnanya. */
      function insideGeom(part, x, y) {
        try {
          const hm = part.hit.getScreenCTM();
          if (!hm || !part.hit.isPointInFill) return false;
          return part.hit.isPointInFill(new DOMPoint(x, y).matrixTransform(hm.inverse()));
        } catch (err) { return false; }
      }

      function partUnder(x, y) {
        const inner = v && v.art && v.art.firstElementChild;
        const nodes = inner ? Cleanup.shapesOf(inner) : [];
        // Hanya bagian yang benar-benar tampak di titik ini (area kosong / bolong tidak ikut)
        const under = document.elementsFromPoint(x, y)
          .filter((n) => n.dataset && n.dataset.part && hits.contains(n))
          .map((n) => parts.find((part) => part.key === n.dataset.part))
          .filter(Boolean)
          .filter((part) => paintsAt(part, x, y, nodes));
        // Kandidat: bagian yang kotak batasnya (diperluas 10 px) memuat pointer — cepat walau bagiannya banyak.
        // Titik di dalam lubang sebuah bagian (geometri memuat titik tapi tidak berwarna) → bagian itu bukan kandidat.
        const near = parts.filter((part) => {
          const b = part.hit.getBoundingClientRect();
          if (!(x >= b.left - 10 && x <= b.right + 10 && y >= b.top - 10 && y <= b.bottom + 10)) return false;
          return !insideGeom(part, x, y) || paintsAt(part, x, y, nodes);
        });
        // Bentuk berisi teratas di bawah pointer: tepi bentuk di bawahnya tertutup, hanya menang bila ditunjuk tepat (≤ 3 px)
        const cover = under.find((part) => {
          const node = nodes[part.index];
          if (!node) return false;
          const cs = getComputedStyle(node);
          return !!Outline.paintOf(cs.fill) && parseFloat(cs.fillOpacity || '1') > 0 && parseFloat(cs.opacity || '1') > 0;
        });
        let best = null, bestD = 10;
        near.forEach((part) => {
          const d = edgeDistance(part, x, y);
          const limit = cover && part.index < cover.index ? Math.min(bestD, 3) : bestD;
          if (d < limit) { bestD = d; best = part; }
        });
        return best || under[0] || null;
      }

      function deletePicked() {
        const item = currentItem();
        if ((!opts.pick && !opts.tf) || !item || !picked.size) return;
        if (Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        const chosen = parts.filter((part) => picked.has(part.key)).map((part) => ({ index: part.index, sub: part.sub }));
        if (chosen.length >= parts.length) return View.toast('Tidak bisa menghapus semua bagian ikon.', 'error');
        const n = chosen.length;
        picked.clear();
        History.label(`Hapus ${n} bagian`);
        Cleanup.remove(item, chosen);
        Cleanup.commit([item]);
        refresh();
        View.toast(`${n} bagian dihapus. Ctrl+Z / tombol Urungkan untuk membatalkan.`);
      }

      /** Warna tampil (fill / garis) tiap bentuk ikon ini, dibaca di wadah tersembunyi. */
      function shapeColors(item) {
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        try {
          return Cleanup.shapesOf(clone).map((node) => {
            const cs = getComputedStyle(node);
            const fill = Outline.paintOf(cs.fill);
            const stroke = Outline.paintOf(cs.stroke);
            return { fill: fill && /^#/.test(fill.paint) ? fill.paint : null, stroke: stroke && /^#/.test(stroke.paint) ? stroke.paint : null, hasFill: !!fill };
          });
        } finally {
          host.remove();
        }
      }

      const pickedIndices = () => [...new Set(parts.filter((part) => picked.has(part.key)).map((part) => part.index))];

      /** Warna yang dipakai ikon LAIN (rekomendasi menyeragamkan), urut dari yang paling banyak ikon. Disimpan per ikon yang dibuka. */
      let lainCache = null;
      function warnaIkonLain(item) {
        const semua = list();
        if (lainCache && lainCache.id === item.id && lainCache.n === semua.length) return lainCache.warna;
        const hit = new Map();
        semua.forEach((it) => {
          if (it === item || !it.node) return;
          let info;
          try { info = shapeColors(it); } catch (e) { return; }
          new Set(info.flatMap((x) => [x.fill, x.stroke]).filter(Boolean).map((h) => h.toLowerCase())).forEach((h) => hit.set(h, (hit.get(h) || 0) + 1));
        });
        const warna = [...hit].sort((a, b) => b[1] - a[1]).map(([hex, n]) => ({ hex, n }));
        lainCache = { id: item.id, n: semua.length, warna };
        return warna;
      }

      /** Pratinjau langsung di kanvas inspector saja (belum masuk riwayat); colorPicked() yang menyimpan. */
      let liveInfo = null;
      function colorLive(value) {
        const item = currentItem();
        const m = String(value || '').trim().match(/^#?([0-9a-f]{6})$/i);
        if (!item || !picked.size || !m || !v || !v.art) return;
        const hex = '#' + m[1].toLowerCase();
        if (!liveInfo || liveInfo.id !== item.id || liveInfo.node !== item.node) liveInfo = { id: item.id, node: item.node, info: shapeColors(item) };
        const nodes = artNodes();
        const partIdx = new Set(tfSelection().filter((x) => x.subs).map((x) => x.index)); // potongan: dipratinjau saat disimpan
        pickedIndices().forEach((i) => {
          const node = nodes[i];
          if (node && !partIdx.has(i)) node.style.setProperty(liveInfo.info[i] && !liveInfo.info[i].hasFill ? 'stroke' : 'fill', hex);
        });
      }

      /** Sumber warna untuk pop-up warna: warna ikon yang sedang dibuka + rekomendasi dari ikon lain. */
      function colorSources() {
        const item = v ? currentItem() : null;
        if (!item) return null;
        let ini = [];
        try { ini = [...new Set(shapeColors(item).flatMap((x) => [x.fill, x.stroke]).filter(Boolean).map((h) => h.toLowerCase()))]; } catch (e) { ini = []; }
        const sini = new Set(ini);
        let lain = [];
        try { lain = warnaIkonLain(item).filter((c) => !sini.has(c.hex)).slice(0, 24); } catch (e) { lain = []; }
        return { ini, lain };
      }

      /** Ganti warna bagian terpilih: isi (fill); bentuk tanpa isi → warna garisnya. */
      function colorPicked(value, kind) {
        const item = currentItem();
        const m = String(value || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (!item || !picked.size) return;
        if (!m) return View.toast('Kode warna tidak valid. Contoh: #F95858', 'error');
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const hex = '#' + (m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]).toLowerCase();
        const idx = pickedIndices();
        const info = shapeColors(item);
        const sel = tfSelection();
        const partial = sel.some((x) => x.subs);
        let made = [];
        History.label(`Ganti warna ${idx.length} bentuk → ${hex.toUpperCase()}`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          // Potongan dari bentuk gabungan (mode isolasi) dipisah dulu agar warnanya bisa berbeda
          const targets = partial ? splitPieces(els, sel) : idx.map((i) => ({ i, node: els[i] }));
          made = targets.map((t) => t.node).filter(Boolean);
          targets.forEach(({ i, node }) => {
            if (!node) return;
            const prop = kind || (info[i] && !info[i].hasFill ? 'stroke' : 'fill');
            if (prop === 'fill' && node.hasAttribute(OFF_FILL)) node.removeAttribute(OFF_FILL); // isi yang dimatikan ikut menyala lagi
            node.style.setProperty(prop, hex);
            if (prop === 'stroke') {
              const back = StrokeEdit.backOf(node);
              if (back) back.style.setProperty('stroke', hex);
            }
          });
        });
        Cleanup.commit([item]);
        refresh();
        if (partial) { tfReselect(made); View.toast('Potongan terpilih dipisah jadi bentuk sendiri lalu diberi warna baru.'); }
      }

      /**
       * Pisahkan potongan terpilih dari bentuk gabungannya (dipanggil di dalam Cleanup.edit).
       * Kembalikan [{ i: indeks bentuk asal, node: bentuk yang diedit }] — bentuk utuh tetap dirinya sendiri.
       */
      function splitPieces(els, sel) {
        const out = [];
        sel.forEach(({ index, subs }) => {
          const node = els[index];
          if (!node) return;
          if (!subs || node.localName !== 'path') { out.push({ i: index, node }); return; }
          const all = parsePath(node.getAttribute('d'));
          const mine = all.filter((_, si) => subs.has(si));
          const rest = all.filter((_, si) => !subs.has(si));
          if (!mine.length) return;
          if (!rest.length) { out.push({ i: index, node }); return; }
          const piece = sbAsPath(cloneShape(node, true));
          piece.setAttribute('d', pathOf(mine));
          node.setAttribute('d', pathOf(rest));
          const back = StrokeEdit.backOf(node);
          if (back) sbAsPath(back).setAttribute('d', pathOf(rest));
          node.parentNode.insertBefore(piece, node.nextSibling);
          out.push({ i: index, node: piece });
        });
        return out;
      }

      /** Tombol "Pisahkan potongan": potongan terpilih jadi bentuk sendiri (agar garisnya bisa diatur sendiri). */
      function separatePicked() {
        const item = currentItem();
        const sel = tfSelection();
        if (!item || !sel.some((x) => x.subs)) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        let made = [];
        History.label('Pisahkan potongan');
        Cleanup.edit(item, () => { made = splitPieces(Cleanup.shapesOf(item.node), sel).map((t) => t.node); });
        Cleanup.commit([item]);
        refresh();
        tfReselect(made);
        View.toast(`${made.length} potongan dipisah jadi bentuk sendiri — sekarang garisnya bisa diatur sendiri.`);
      }

      /** Garis → fill khusus bentuk terpilih. */
      function fillPicked() {
        const item = currentItem();
        if (!item || !picked.size) return;
        const idx = pickedIndices();
        picked.clear();
        Outline.fix(item.id, idx);
      }


      /* ---------- isi & garis: matikan / nyalakan / hapus permanen ---------- */

      const OFF_FILL = 'data-kd-fill-off';
      const OFF_STROKE = 'data-kd-stroke-off';
      const GRP = 'data-kd-grp';
      const STROKE_ATTRS = ['stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset'];

      /** Keadaan isi & garis bentuk-bentuk ini (dibaca di wadah tersembunyi). */
      function paintStates(item, idx) {
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        try {
          const els = Cleanup.shapesOf(clone);
          return idx.map((i) => {
            const n = els[i];
            if (!n) return null;
            const cs = getComputedStyle(n);
            const back = StrokeEdit.backOf(n);
            const ss = back ? getComputedStyle(back) : cs;
            const op = (x) => parseFloat(x === '' ? '1' : x);
            const fill = !!Outline.paintOf(cs.fill) && op(cs.fillOpacity) > 0;
            const stroke = !!Outline.paintOf(ss.stroke) && parseFloat(ss.strokeWidth) > 0 && op(ss.strokeOpacity) > 0;
            return { i, fill, stroke, fillOff: n.hasAttribute(OFF_FILL), strokeOff: n.hasAttribute(OFF_STROKE) };
          }).filter(Boolean);
        } finally {
          host.remove();
        }
      }

      const saveStyle = (n, prop) => JSON.stringify([n.style.getPropertyValue(prop), n.style.getPropertyPriority(prop)]);
      function loadStyle(n, prop, json) {
        let v2 = [];
        try { v2 = JSON.parse(json) || []; } catch (err) { v2 = []; }
        if (v2[0]) n.style.setProperty(prop, v2[0], v2[1] || '');
        else n.style.removeProperty(prop);
      }

      /** Matikan isi / garis: nilai inline lama disimpan di atribut, lalu diganti "none". */
      function paintOff(n, kind) {
        const attr = kind === 'fill' ? OFF_FILL : OFF_STROKE;
        if (n.hasAttribute(attr)) return;
        n.setAttribute(attr, saveStyle(n, kind));
        n.style.setProperty(kind, 'none');
        if (kind !== 'stroke') return;
        const back = StrokeEdit.backOf(n); // garis di lapisan belakang ikut dimatikan
        if (back && !back.hasAttribute(attr)) {
          back.setAttribute(attr, saveStyle(back, 'stroke'));
          back.style.setProperty('stroke', 'none');
        }
      }

      function paintOn(n, kind) {
        const attr = kind === 'fill' ? OFF_FILL : OFF_STROKE;
        if (!n.hasAttribute(attr)) return;
        loadStyle(n, kind, n.getAttribute(attr));
        n.removeAttribute(attr);
        if (kind !== 'stroke') return;
        const back = StrokeEdit.backOf(n);
        if (back && back.hasAttribute(attr)) {
          loadStyle(back, 'stroke', back.getAttribute(attr));
          back.removeAttribute(attr);
        }
      }

      /** Buang garis sebuah bentuk untuk selamanya (termasuk salinan lapisan belakang & posisi dalam/luar). */
      function stripStroke(item, n) {
        const back = StrokeEdit.backOf(n);
        if (back) {
          const g = back.parentNode;
          back.remove();
          if (g && !g.firstElementChild) g.remove();
        }
        n.removeAttribute('data-kd-back');
        n.removeAttribute('data-kd-layer');
        StrokeEdit.clearPos(item, n);
        n.removeAttribute(OFF_STROKE);
        STROKE_ATTRS.forEach((a) => { n.removeAttribute(a); n.style.removeProperty(a); });
        n.setAttribute('stroke', 'none');
        n.style.setProperty('stroke', 'none');
      }

      const busyNow = () => Designer.busy() || Outline.busy();
      const ghostNote = (item, idx) => {
        const st = paintStates(item, idx).filter((x) => !x.fill && !x.stroke);
        return st.length ? ` ${st.length} bentuk kini tidak terlihat (tanpa isi & garis) — tekan Hapus bila memang tidak dipakai.` : '';
      };

      /** Tombol "Matikan isi / garis": ada yang menyala → semua dimatikan; semuanya mati → dinyalakan lagi. */
      function togglePaint(kind) {
        const item = currentItem();
        if (!item || !picked.size) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        if (kind === 'stroke') StrokeEdit.commit();
        const idx = pickedIndices();
        const st = paintStates(item, idx);
        const word = kind === 'fill' ? 'isi' : 'garis';
        const lit = st.filter((x) => x[kind] && !x[kind + 'Off']);
        const dark = st.filter((x) => x[kind + 'Off']);
        if (!lit.length && !dark.length) return View.toast(`Bentuk terpilih tidak punya ${word}.`, 'error');
        const turnOff = lit.length > 0;
        const list = turnOff ? lit : dark;
        History.label(`${turnOff ? 'Matikan' : 'Nyalakan'} ${word} ${list.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          list.forEach(({ i }) => { if (els[i]) (turnOff ? paintOff : paintOn)(els[i], kind); });
        });
        Cleanup.commit([item]);
        refresh();
        const now = currentItem() || item;
        View.toast(turnOff
          ? `${word === 'isi' ? 'Isi' : 'Garis'} ${list.length} bentuk dimatikan (warnanya disimpan; klik "Nyalakan ${word}" untuk mengembalikan).${ghostNote(now, idx)}`
          : `${word === 'isi' ? 'Isi' : 'Garis'} ${list.length} bentuk dinyalakan lagi.`);
      }

      /** Hapus permanen isi / garis yang sedang dimatikan pada bentuk terpilih. */
      function purgeOff() {
        const item = currentItem();
        if (!item || !picked.size) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const st = paintStates(item, pickedIndices()).filter((x) => x.fillOff || x.strokeOff);
        if (!st.length) return;
        History.label(`Hapus permanen isi / garis ${st.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          st.forEach(({ i, fillOff, strokeOff }) => {
            const n = els[i];
            if (!n) return;
            if (fillOff) {
              n.removeAttribute(OFF_FILL);
              n.setAttribute('fill', 'none');
              n.style.setProperty('fill', 'none');
            }
            if (strokeOff) stripStroke(item, n);
          });
        });
        Cleanup.commit([item]);
        refresh();
        View.toast(`Isi / garis yang dimatikan di ${st.length} bentuk dihapus permanen. Ctrl+Z / tombol Urungkan untuk membatalkan.`);
      }

      /** Panel Garis: hapus garis bentuk terpilih (menyala maupun dimatikan). */
      function removeStrokePicked() {
        const item = currentItem();
        const idx = pickedIndices();
        if (!item || !idx.length) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        StrokeEdit.commit();
        const st = paintStates(item, idx).filter((x) => x.stroke || x.strokeOff);
        if (!st.length) return View.toast('Bentuk terpilih tidak punya garis.', 'error');
        History.label(`Hapus garis ${st.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          st.forEach(({ i }) => { if (els[i]) stripStroke(item, els[i]); });
        });
        Cleanup.commit([item]);
        refresh();
        View.toast(`Garis ${st.length} bentuk dihapus. Ctrl+Z / tombol Urungkan untuk membatalkan.${ghostNote(currentItem() || item, idx)}`);
      }

      function paintStrokeDel(box, chosen) {
        const item = currentItem();
        if (!box || !item || !chosen.length || box.querySelector('[data-ins="pstrokedel"]')) return;
        const n = paintStates(item, chosen).filter((x) => x.stroke || x.strokeOff).length;
        if (!n) return;
        box.insertAdjacentHTML('beforeend', `<button type="button" data-ins="pstrokedel" class="${btn} mt-3 w-full border-kd-line bg-white text-kd-danger hover:bg-rose-50" title="Buang garis bentuk terpilih dari file (bisa diurungkan)">${icon('trash', 'w-4 h-4')}Hapus garis (${n} bentuk)</button>`);
      }

      /* ---------- grup, bentuk di belakang, seleksi kotak, Tab ---------- */

      const mq = { on: false, drag: null, box: null, lasso: null, shape: 'kotak', mode: (() => { try { return localStorage.getItem('kd-mq-mode') === 'sentuh' ? 'sentuh' : 'dalam'; } catch (e) { return 'dalam'; } })() };
      // Warna seleksi kotak: biru = di dalam kotak, merah = tersentuh
      const MQ_COLOR = { dalam: { line: '#2563EB', bg: 'rgba(37,99,235,0.08)' }, sentuh: { line: '#EF144A', bg: 'rgba(239,20,74,0.08)' } };
      const mqTouch = (alt) => (mq.mode === 'sentuh') !== !!alt; // Alt = pindah sementara ke mode lainnya

      function setMarqueeMode(mode) {
        mq.mode = mode === 'sentuh' ? 'sentuh' : 'dalam';
        try { localStorage.setItem('kd-mq-mode', mq.mode); } catch (e) { /* abaikan */ }
        if (!mq.on) mq.on = true;
        drawMarks();
        hint(mq.mode === 'sentuh'
          ? 'Mode Tersentuh (kotak merah): semua bentuk yang tersentuh kotak ikut terpilih, walau hanya sebagian. Alt saat melepas = sementara mode Di dalam kotak.'
          : 'Mode Di dalam kotak (kotak biru): hanya bentuk yang utuh di dalam kotak yang terpilih. Alt saat melepas = sementara mode Tersentuh.');
      }
      let cyc = null;    // { x, y, pos } siklus Alt+klik / Alt+[ di satu titik
      let lastPt = null; // titik klik terakhir di kanvas
      let menu = null;   // menu klik kanan "Bentuk di titik ini"

      const artNodes = () => (v && v.art && v.art.firstElementChild ? Cleanup.shapesOf(v.art.firstElementChild) : []);

      /**
       * Mode isolasi (seperti Illustrator): klik biasa memilih bentuk gabungan / grup secara utuh;
       * klik dua kali atau Enter = "masuk" ke dalamnya sehingga tiap potongan / anggota bisa dipilih sendiri.
       * iso = { id, index } (bentuk gabungan) atau { id, grp } (grup). Esc / klik bentuk lain = keluar.
       */
      let iso = null;
      const inIso = (p) => {
        if (!iso || !v || iso.id !== v.id) return false;
        if (iso.index !== undefined) return p.index === iso.index;
        const n = artNodes()[p.index];
        return !!(n && n.getAttribute(GRP) === iso.grp);
      };
      /** Jumlah potongan terpisah (badan, lubang tidak dihitung) di sebuah bentuk. */
      const bodyCount = (index) => parts.filter((p) => p.index === index && p.sub !== null && !isHole(p)).length;

      /** Enter / klik dua kali pada bentuk = langsung edit titik (seperti Figma). Esc = kembali. */
      function enterEdit(index) {
        if (index === null || index === undefined) return;
        if (!opts.edit) toggleEdit();
        ed.fromTf = true;
        editLoad(index);
        paintEditbar();
        hint('');
        View.toast('Edit titik — seret titik untuk mengubah bentuk. Esc untuk kembali memilih bentuk.');
      }

      function exitEdit() {
        const index = ed.index;
        if (opts.edit) toggleEdit();
        if (!opts.tf) toggleTf();
        if (index !== null && index !== undefined) parts.filter((p) => p.index === index && (!iso || inIso(p) || p.sub === null)).forEach((p) => picked.add(p.key));
        drawMarks();
        paintTf();
      }

      function exitIso(silent) {
        if (!iso) return false;
        iso = null;
        hint('');
        if (opts.tf && !silent) paintTf();
        if (!silent) View.toast('Keluar dari mode isolasi — klik kembali memilih bentuk gabungan / grup secara utuh.');
        return true;
      }

      /** Masuk ke bentuk gabungan / grup dari bagian ini; bagian itu saja yang terpilih. */
      function enterIso(part, keepPicked) {
        if (!part || !v) return false;
        const node = artNodes()[part.index];
        const grp = node && node.getAttribute(GRP);
        if (bodyCount(part.index) > 1) iso = { id: v.id, index: part.index };
        else if (grp) iso = { id: v.id, grp };
        else return false;
        if (keepPicked === 'clear') picked.clear(); // Enter: masuk isolasi tanpa pilihan (seperti Illustrator)
        else if (!keepPicked) {
          picked.clear();
          withGroup([part]).forEach((p) => picked.add(p.key));
        }
        cyc = null;
        drawMarks();
        if (opts.tf) paintTf();
        const what = iso.index !== undefined ? `bentuk gabungan (${bodyCount(part.index)} potongan)` : 'grup';
        hint(`Mode isolasi: ${what} — klik satu potongan untuk diedit sendiri (transform, warna isi & garis). Esc untuk keluar.`);
        View.toast(`Masuk ke ${what}. Klik satu potongan untuk mengeditnya sendiri · Esc untuk keluar.`);
        return true;
      }

      /** Bagian dari bentuk gabungan → seluruh bentuknya (kecuali bentuk yang sedang diisolasi). */
      function withWhole(list) {
        if (!selecting()) return list;
        if (iso && list.length && !list.some(inIso)) exitIso(true); // klik bentuk lain = keluar isolasi
        const out = new Set(list);
        const idx = new Set(list.filter((p) => p.sub !== null && !inIso(p)).map((p) => p.index));
        if (idx.size) parts.forEach((q) => { if (idx.has(q.index)) out.add(q); });
        return [...out];
      }

      /** Bagian-bagian + semua bagian anggota grup mereka (bentuk tanpa grup tidak berubah). */
      function withGroup(list, pieces) {
        if (!pieces) list = withWhole(list);
        const nodes = artNodes();
        const groups = new Set(list.filter((p) => !inIso(p)).map((p) => nodes[p.index] && nodes[p.index].getAttribute(GRP)).filter(Boolean));
        if (!groups.size) return withIslands(list);
        const idx = new Set();
        nodes.forEach((n, i) => { if (groups.has(n.getAttribute(GRP))) idx.add(i); });
        const grouped = [...new Set([...list, ...parts.filter((p) => idx.has(p.index))])];
        return withIslands(pieces ? grouped : withWhole(grouped));
      }

      /** Bagian luar (badan) yang memuat sebuah lubang di bentuk yang sama — yang terkecil bila bertingkat. */
      function holeHost(hole) {
        if (hole.host !== undefined) return hole.host;
        let host = null;
        try {
          const len = hole.hit.getTotalLength ? hole.hit.getTotalLength() : 0;
          const probes = [0, 0.25, 0.5, 0.75].map((t) => hole.hit.getPointAtLength(len * t));
          let best = Infinity;
          parts.forEach((q) => {
            if (q === hole || q.index !== hole.index || q.sub === null || isHole(q) || !q.hit.isPointInFill) return;
            if (!probes.every((pt) => q.hit.isPointInFill(pt))) return;
            const b = q.hit.getBBox();
            if (b.width * b.height < best) { best = b.width * b.height; host = q; }
          });
        } catch (err) { host = null; }
        hole.host = host;
        return host;
      }

      /**
       * Mode Transform: lubang selalu ikut badan bentuknya (seperti compound path di Illustrator) —
       * klik lubang = pilih badannya; pilih badan = lubang-lubangnya ikut. Mode Pilih (hapus bagian) tidak berubah.
       */
      function withIslands(list) {
        if (!opts.tf) return list;
        const out = new Set(list);
        list.forEach((p) => {
          if (p.sub === null) return;
          const host = isHole(p) ? holeHost(p) : p;
          if (!host) return;
          out.add(host);
          parts.forEach((q) => { if (q.index === host.index && q !== host && isHole(q) && holeHost(q) === host) out.add(q); });
        });
        return [...out];
      }

      function newGroupId(els, taken) {
        const used = new Set([...els.map((n) => n.getAttribute(GRP)).filter(Boolean), ...(taken || [])]);
        let k = 1;
        while (used.has(`g${k}`)) k++;
        return `g${k}`;
      }

      function hint(text) {
        const h = el && $('#kd-ins-pickhint', el);
        if (h) h.textContent = text;
      }

      const selectShape = (index) => parts.filter((p) => p.index === index).forEach((p) => picked.add(p.key));
      const shapePicked = (index) => parts.some((p) => p.index === index && picked.has(p.key));

      function groupPicked() {
        const item = currentItem();
        const idx = pickedIndices();
        if (!item) return;
        if (idx.length < 2) return View.toast('Pilih minimal 2 bentuk untuk dijadikan grup.', 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        History.label(`Grup ${idx.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          const id = newGroupId(els.filter((n, i) => !idx.includes(i)));
          idx.forEach((i) => { if (els[i]) els[i].setAttribute(GRP, id); });
        });
        Cleanup.commit([item]);
        refresh();
        idx.forEach(selectShape);
        drawMarks();
        View.toast(`${idx.length} bentuk dijadikan grup. Klik salah satunya = semua ikut terpilih; Alt+klik / klik kanan untuk satu bentuk saja. Ctrl/Cmd+Shift+G untuk melepas.`);
      }

      function ungroupPicked() {
        const item = currentItem();
        if (!item || !picked.size) return;
        const nodes = artNodes();
        const groups = new Set(pickedIndices().map((i) => nodes[i] && nodes[i].getAttribute(GRP)).filter(Boolean));
        if (!groups.size) return View.toast('Bentuk terpilih tidak ada di dalam grup.', 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        History.label('Lepas grup');
        Cleanup.edit(item, () => {
          Cleanup.shapesOf(item.node).forEach((n) => { if (groups.has(n.getAttribute(GRP))) n.removeAttribute(GRP); });
        });
        Cleanup.commit([item]);
        refresh();
        View.toast(`${groups.size > 1 ? `${groups.size} grup` : 'Grup'} dilepas. Pilihan tetap; klik bentuk sekarang memilih satu bentuk saja.`);
      }

      /** Bentuk di bawah titik layar, paling atas dulu (satu bagian per bentuk). */
      function stackAt(x, y) {
        const seen = new Map();
        if (!hits) return [];
        document.elementsFromPoint(x, y).forEach((n) => {
          if (!(n.dataset && n.dataset.part && hits.contains(n))) return;
          const part = parts.find((p) => p.key === n.dataset.part);
          if (part && !seen.has(part.index)) seen.set(part.index, part);
        });
        return [...seen.values()].sort((a, b) => b.index - a.index);
      }

      /** Alt+klik / Alt+[ ]: pilih bentuk berikutnya ke belakang (dir 1) / depan (dir -1) di titik ini, abaikan grup. */
      function behindAt(x, y, additive, dir = 1) {
        const stack = stackAt(x, y);
        if (!stack.length) {
          if (!additive) { picked.clear(); drawMarks(); }
          return;
        }
        let pos;
        if (cyc && Math.hypot(cyc.x - x, cyc.y - y) < 6 && cyc.n === stack.length) pos = (cyc.pos + dir + stack.length) % stack.length;
        else {
          const cur = stack.findIndex((p) => shapePicked(p.index));
          pos = cur >= 0 ? (cur + dir + stack.length) % stack.length : (dir > 0 ? 0 : stack.length - 1);
        }
        cyc = { x, y, pos, n: stack.length };
        const part = stack[pos];
        if (!additive) picked.clear();
        selectShape(part.index);
        drawMarks();
        hint(`Bentuk ${part.index + 1} terpilih — lapisan ${pos + 1} dari ${stack.length} di titik ini (1 = paling atas). Alt+klik lagi / Alt+[ = lebih ke belakang, Alt+] = ke depan.`);
      }

      function behindKey(dir, additive) {
        let pt = cyc ? { x: cyc.x, y: cyc.y } : lastPt;
        // Titik terakhir tidak mengenai pilihan sekarang (mis. sesudah Tab) → pakai tengah bentuk terpilih paling atas
        const top = parts.filter((p) => picked.has(p.key)).sort((a, b) => b.index - a.index)[0];
        if (!pt || !stackAt(pt.x, pt.y).some((p) => !top || shapePicked(p.index))) {
          if (!top) return View.toast('Klik dulu area yang ingin dipilih, lalu tekan Alt+[ untuk memilih bentuk di belakangnya.');
          const r = top.hit.getBoundingClientRect();
          pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }
        behindAt(pt.x, pt.y, additive, dir);
      }

      /** Tab = bentuk berikutnya ke belakang, Shift+Tab = ke depan (berputar). */
      function tabPick(dir) {
        const idx = [...new Set(parts.map((p) => p.index))].sort((a, b) => a - b);
        if (!idx.length) return;
        const cur = pickedIndices();
        let next;
        if (!cur.length) next = dir > 0 ? idx[idx.length - 1] : idx[0];
        else {
          const k = idx.indexOf(dir > 0 ? Math.min(...cur) : Math.max(...cur));
          next = dir > 0 ? idx[(k - 1 + idx.length) % idx.length] : idx[(k + 1) % idx.length];
        }
        picked.clear();
        selectShape(next);
        cyc = null;
        drawMarks();
        hint(`Bentuk ${next + 1} dari ${idx.length} terpilih (1 = paling belakang). Tab = ke belakang, Shift+Tab = ke depan.`);
      }

      /* seleksi kotak */
      function toggleMarquee(shape) {
        shape = shape === 'lasso' ? 'lasso' : 'kotak';
        mq.on = !(mq.on && mq.shape === shape); // klik alat lain = pindah alat, klik alat yang sama = matikan
        mq.shape = shape;
        mq.last = null;
        drawMarks();
        if (mq.on && shape === 'lasso') {
          return hint(`Seleksi lasso aktif (${mq.mode === 'sentuh' ? 'Tersentuh — garis merah' : 'Di dalam lasso — garis biru'}): gambar area bebas di kanvas; hanya potongan di dalamnya yang terpilih (Alt saat melepas = mode lainnya; Shift = tambah). Tekan L untuk mematikan.`);
        }
        hint(mq.on ? `Seleksi kotak aktif (${mq.mode === 'sentuh' ? 'Tersentuh — kotak merah' : 'Di dalam kotak — kotak biru'}): seret kotak di kanvas untuk memilih (Alt saat melepas = mode lainnya; Shift = tambah). Kanvas tidak bisa digeser dengan seret selama aktif — tekan M untuk mematikan.` : 'Seleksi kotak dimatikan.');
      }

      function mqDown(e) {
        if (pointers.size || e.button !== 0) return false;
        mq.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY, moved: false, shift: e.shiftKey || e.metaKey || e.ctrlKey, alt: e.altKey,
          pts: mq.shape === 'lasso' ? [[e.clientX, e.clientY]] : null };
        view.setPointerCapture(e.pointerId);
        return true;
      }

      function mqDraw() {
        const d = mq.drag;
        if (d.pts) {
          const col = MQ_COLOR[mqTouch(d.alt) ? 'sentuh' : 'dalam'];
          if (!mq.lasso) {
            mq.lasso = document.createElementNS(SVG_NS, 'svg');
            mq.lasso.setAttribute('style', 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:80;pointer-events:none;overflow:visible');
            mq.lasso.innerHTML = '<polygon stroke-width="1.5" stroke-dasharray="5 4" stroke-linejoin="round"/>';
          }
          if (!mq.lasso.isConnected) el.appendChild(mq.lasso);
          mq.lasso.style.display = 'block';
          const poly = mq.lasso.firstElementChild;
          poly.setAttribute('points', d.pts.map((q) => q.join(',')).join(' '));
          poly.setAttribute('stroke', col.line);
          poly.setAttribute('fill', col.bg);
          return;
        }
        if (!mq.box) {
          mq.box = document.createElement('div');
          mq.box.setAttribute('style', 'position:fixed;z-index:80;pointer-events:none;border:1.5px dashed #2563EB;background:rgba(37,99,235,0.08);border-radius:2px');
        }
        const col = MQ_COLOR[mqTouch(d.alt) ? 'sentuh' : 'dalam'];
        mq.box.style.borderColor = col.line;
        mq.box.style.background = col.bg;
        if (!mq.box.isConnected) el.appendChild(mq.box);
        Object.assign(mq.box.style, {
          display: 'block', left: `${Math.min(d.x0, d.x1)}px`, top: `${Math.min(d.y0, d.y1)}px`,
          width: `${Math.abs(d.x1 - d.x0)}px`, height: `${Math.abs(d.y1 - d.y0)}px`
        });
      }

      function mqMove(e) {
        const d = mq.drag;
        if (e.pointerId !== d.id) return;
        d.x1 = e.clientX;
        d.y1 = e.clientY;
        d.alt = e.altKey;
        if (d.pts) {
          const last = d.pts[d.pts.length - 1];
          if (Math.hypot(d.x1 - last[0], d.y1 - last[1]) >= 3) d.pts.push([d.x1, d.y1]);
        }
        if (!d.moved && Math.hypot(d.x1 - d.x0, d.y1 - d.y0) < 5) return;
        d.moved = true;
        mqDraw();
      }

      function mqUp(e) {
        const d = mq.drag;
        if (!d || e.pointerId !== d.id) return false;
        mq.drag = null;
        if (mq.box) mq.box.style.display = 'none';
        if (mq.lasso) mq.lasso.style.display = 'none';
        const additive = d.shift || opts.multi;
        if (!d.moved) {
          lastPt = { x: e.clientX, y: e.clientY };
          if (d.alt && !opts.tf) behindAt(e.clientX, e.clientY, additive);
          else pickAt(e.clientX, e.clientY, additive);
          return true;
        }
        const touch = mqTouch(e.altKey);
        mq.last = touch ? 'sentuh' : 'dalam';
        const lasso = d.pts && d.pts.length >= 3 ? d.pts : null;
        const area = lasso ? 'lasso' : 'kotak';
        let inBox;
        if (lasso) {
          inBox = parts.filter((p) => {
            if (isHole(p)) return false; // lubang / mask bukan objek
            const pts = partScreenPoints(p);
            if (!pts.length) return false;
            if (!touch) return pts.every((q) => inPoly(q, lasso));
            if (pts.some((q) => inPoly(q, lasso))) return true;
            return lassoHitsPart(p, lasso);
          });
        } else {
          const x0 = Math.min(d.x0, d.x1), x1 = Math.max(d.x0, d.x1), y0 = Math.min(d.y0, d.y1), y1 = Math.max(d.y0, d.y1);
          inBox = parts.filter((p) => {
            if (isHole(p)) return false; // lubang / mask bukan objek
            const r = p.hit.getBoundingClientRect();
            return touch
              ? r.right >= x0 && r.left <= x1 && r.bottom >= y0 && r.top <= y1
              : r.left >= x0 && r.right <= x1 && r.top >= y0 && r.bottom <= y1;
          });
        }
        inBox = areaPackages(inBox, touch);
        if (!additive) picked.clear();
        // Bentuk gabungan = satu paket (lihat areaPackages); grup tetap utuh
        withGroup(inBox, true).forEach((p) => picked.add(p.key));
        cyc = null;
        drawMarks();
        hint(inBox.length
          ? `${new Set(inBox.map((p) => p.index)).size} bentuk ${touch ? 'tersentuh' : 'di dalam'} ${area} ikut terpilih${iso ? ' (mode isolasi: per potongan)' : ''}.`
          : `Tidak ada bentuk ${touch ? 'yang tersentuh' : 'utuh di dalam'} ${area}.${touch ? '' : ' Bentuk gabungan (mis. garis putus-putus) hanya terpilih bila seluruh potongannya di dalam area — klik dua kali / Enter untuk memilih per potongan, atau pakai mode Tersentuh.'}`);
        return true;
      }

      /**
       * Seleksi kotak / lasso terhadap bentuk gabungan (mis. garis putus-putus dalam satu path):
       * Di dalam = terpilih hanya bila SEMUA potongannya di dalam area; Tersentuh = satu potongan tersentuh → seluruh paket.
       * Mode isolasi (klik dua kali / Enter): hanya potongan bentuk yang sedang diisolasi, satu per satu.
       */
      function areaPackages(list, touch) {
        if (iso) return list.filter(inIso);
        const byIndex = new Map();
        list.forEach((p) => {
          if (!byIndex.has(p.index)) byIndex.set(p.index, []);
          byIndex.get(p.index).push(p);
        });
        const out = [];
        byIndex.forEach((got, index) => {
          const all = parts.filter((q) => q.index === index);
          if (all.length < 2 || got.some((q) => q.sub === null)) { out.push(...got); return; }
          const bodies = all.filter((q) => !isHole(q));
          const inside = new Set(got.map((q) => q.key));
          if (touch || bodies.every((q) => inside.has(q.key))) out.push(...all.filter((q) => !isHole(q) || opts.tf));
        });
        return out;
      }

      /** Mode lasso + Transform: handle ukuran / putar, atau seret bentuk yang sudah terpilih = tetap Transform. */
      function lassoLetsTf(e) {
        if (!picked.size) return false;
        const h = tfHit(e);
        if (!h) return false;
        if (h.type !== 'move') return true;
        const u = partUnder(e.clientX, e.clientY);
        return !!(u && picked.has(u.key));
      }

      /** Titik di dalam poligon (koordinat layar). */
      function inPoly([x, y], poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const [xi, yi] = poly[i], [xj, yj] = poly[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
      }

      /** Sampel titik sepanjang garis tepi sebuah bagian (koordinat layar). */
      function partScreenPoints(p) {
        try {
          const h = p.hit;
          const m = h.getScreenCTM();
          if (!m) return [];
          const len = h.getTotalLength ? h.getTotalLength() : 0;
          const out = [];
          if (len > 0) {
            const n = Math.max(12, Math.min(64, Math.ceil(len * Math.hypot(m.a, m.b) / 6)));
            for (let k = 0; k < n; k++) {
              const q = h.getPointAtLength(len * k / n);
              out.push([m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]);
            }
          } else {
            const r = h.getBoundingClientRect();
            out.push([r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]);
          }
          return out;
        } catch (err) { return []; }
      }

      /** Lasso yang seluruhnya di dalam bentuk besar tetap dianggap menyentuh bentuk itu. */
      function lassoHitsPart(p, lasso) {
        try {
          const h = p.hit;
          const inv = h.getScreenCTM() && h.getScreenCTM().inverse();
          if (!inv || !h.isPointInFill) return false;
          return lasso.some(([x, y]) => h.isPointInFill(new DOMPoint(x, y).matrixTransform(inv)));
        } catch (err) { return false; }
      }

      /* menu klik kanan */
      /* ---------- alat edit titik lanjutan: Bend, Cut, Erase, Paint (seperti Figma) ---------- */

      const ED_TOOL_HINT = {
        bend: 'Bend: seret garis bentuk untuk melengkungkannya.',
        cut: 'Cut: klik garis bentuk untuk memotong path di titik itu.',
        erase: 'Erase: seret melewati garis untuk menghapus segmen (merah = akan dihapus).',
        paint: 'Paint: klik area di dalam bentuk — area kosong jadi berisi, area berisi jadi kosong.'
      };

      /** Mode mirroring tombol Bend: ketuk titik = terapkan; titik yang sudah terpilih langsung ikut. */
      function setMirTool(mode) {
        ed.tool = null; ed.toolDrag = null; ed.lasso = false; ed.add = false;
        view.style.cursor = '';
        ed.mirTool = mode;
        const names = { none: 'Tanpa mirroring — handle bebas', full: 'Mirror simetris — sudut & panjang sama', angle: 'Mirror sudut — segaris, panjang boleh beda' };
        if (ed.sel.size) applyMirror(mode); else { drawEdit(); paintEditbar(); }
        View.toast(`${names[mode]}: ketuk titik untuk menerapkan${ed.sel.size ? ' (titik terpilih sudah diterapkan)' : ''}.`);
      }

      function setEdTool(tool) {
        ed.mirTool = null;
        ed.tool = ed.tool === tool ? null : tool;
        if (ed.tool) { ed.lasso = false; ed.add = false; ed.sel.clear(); }
        ed.toolDrag = null;
        view.style.cursor = ed.tool ? 'crosshair' : '';
        drawEdit();
        paintEditbar();
        if (ed.tool) View.toast(ED_TOOL_HINT[ed.tool]);
      }

      /** Segmen terdekat dari titik tampilan p: { si, k, t, d }. */
      function nearestSeg(p, tolPx) {
        let best = null, bestD = (tolPx || 10) / v.s;
        segments().forEach((g) => {
          for (let st = 0; st <= 48; st++) {
            const t = st / 48;
            const q = toView(bezAt(g.a, g.b, t));
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d < bestD) { bestD = d; best = { si: g.si, k: g.k, t, d }; }
          }
        });
        return best;
      }

      const NET = 'data-kd-net';        // garis batas area Paint (koordinat lokal bentuk)
      const NET_SIG = 'data-kd-net-sig'; // sidik path saat disimpan; beda = bentuk sudah diubah → jaringan diabaikan
      const netSig = (d) => { let h = 0; const str = String(d); for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return `${str.length}:${h}`; };

      /** Tanda merah segmen yang akan dihapus (Erase). */
      function drawToolOverlay() {
        const dr = ed.toolDrag;
        if (!ed.layer || !dr || dr.tool !== 'erase' || !dr.marked.size) return;
        const d = [];
        dr.marked.forEach((key) => {
          const [si, k] = key.split(':').map(Number);
          const n = ed.subs[si] && ed.subs[si].nodes;
          if (!n) return;
          const a = n[k], b = n[(k + 1) % n.length];
          const A = toView(a), B = toView(b), C1 = toView(a.ho || a), C2 = toView(b.hi || b);
          d.push(`M${A.x} ${A.y}C${C1.x} ${C1.y} ${C2.x} ${C2.y} ${B.x} ${B.y}`);
        });
        ed.layer.insertAdjacentHTML('beforeend', `<path d="${d.join('')}" fill="none" stroke="#EF144A" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="0.85"/>`);
      }

      function edToolDown(e) {
        if (pointers.size || e.button !== 0 || !ed.subs) return false;
        const p = viewPoint(e);
        if (ed.tool === 'paint') { edPaintAt(p); return true; }
        if (ed.tool === 'cut') {
          const hit = nearestSeg(p, 10);
          if (!hit) { View.toast('Klik tepat di garis bentuk untuk memotong.', 'error'); return true; }
          edCutAt(hit);
          return true;
        }
        if (ed.tool === 'bend') {
          const hit = nearestSeg(p, 10);
          if (!hit) return true;
          const n = ed.subs[hit.si].nodes, a = n[hit.k], b = n[(hit.k + 1) % n.length];
          const t = Math.max(0.15, Math.min(0.85, hit.t));
          // Segmen lurus → handle di 1/3 & 2/3 dulu agar bisa dilengkungkan
          const p1 = a.ho ? { ...a.ho } : { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 };
          const p2 = b.hi ? { ...b.hi } : { x: a.x + (b.x - a.x) * 2 / 3, y: a.y + (b.y - a.y) * 2 / 3 };
          ed.toolDrag = { tool: 'bend', id: e.pointerId, si: hit.si, k: hit.k, t, p1, p2, start: toLocal(p), moved: false };
          view.setPointerCapture(e.pointerId);
          return true;
        }
        if (ed.tool === 'erase') {
          ed.toolDrag = { tool: 'erase', id: e.pointerId, marked: new Set() };
          view.setPointerCapture(e.pointerId);
          edEraseMark(p);
          return true;
        }
        return false;
      }

      function edEraseMark(p) {
        const hit = nearestSeg(p, 8);
        if (hit && !ed.toolDrag.marked.has(`${hit.si}:${hit.k}`)) {
          ed.toolDrag.marked.add(`${hit.si}:${hit.k}`);
          drawEdit();
          drawToolOverlay();
        }
      }

      function edToolMove(e) {
        const dr = ed.toolDrag;
        if (!dr || e.pointerId !== dr.id) return;
        const p = viewPoint(e);
        if (dr.tool === 'erase') return edEraseMark(p);
        if (dr.tool === 'bend') {
          const q = toLocal(p);
          const dx = q.x - dr.start.x, dy = q.y - dr.start.y;
          // Titik kurva di t ikut kursor: B(t) bergeser k·d·3t(1−t) bila kedua handle digeser d·k
          const w = 1 / (3 * dr.t * (1 - dr.t));
          const n = ed.subs[dr.si].nodes, a = n[dr.k], b = n[(dr.k + 1) % n.length];
          a.ho = { x: dr.p1.x + dx * w, y: dr.p1.y + dy * w };
          b.hi = { x: dr.p2.x + dx * w, y: dr.p2.y + dy * w };
          dr.moved = true;
          editPreview();
        }
      }

      function edToolUp(e) {
        const dr = ed.toolDrag;
        if (!dr || e.pointerId !== dr.id) return false;
        ed.toolDrag = null;
        if (dr.tool === 'bend') { if (dr.moved) editSave('Bend garis'); else drawEdit(); return true; }
        if (dr.tool === 'erase') { if (dr.marked.size) edEraseApply(dr.marked); else drawEdit(); return true; }
        return true;
      }

      /** Cut: belah segmen di t lalu putus path di titik itu. */
      function edCutAt(hit) {
        const ni = splitSeg(hit.si, hit.k, Math.max(0.001, Math.min(0.999, hit.t)));
        const sp = ed.subs[hit.si];
        const n = sp.nodes;
        const cut = n[ni];
        const copy = (x) => ({ x: x.x, y: x.y, hi: x.hi ? { ...x.hi } : null, ho: x.ho ? { ...x.ho } : null });
        if (sp.closed) {
          const order = n.slice(ni).concat(n.slice(0, ni)).map(copy);
          const end = copy(cut);
          order[0].hi = null;
          end.ho = null;
          order.push(end);
          ed.subs[hit.si] = { closed: false, nodes: order };
        } else {
          const first = n.slice(0, ni + 1).map(copy);
          const second = n.slice(ni).map(copy);
          first[first.length - 1].ho = null;
          second[0].hi = null;
          ed.subs.splice(hit.si, 1, { closed: false, nodes: first }, { closed: false, nodes: second });
        }
        ed.sel.clear();
        editSave('Potong path');
      }

      /** Erase: buang segmen yang ditandai; sisa segmen jadi path terbuka. */
      function edEraseApply(marked) {
        const out = [];
        ed.subs.forEach((sp, si) => {
          const n = sp.nodes;
          const count = sp.closed ? n.length : n.length - 1;
          const gone = new Set([...marked].filter((k) => k.startsWith(`${si}:`)).map((k) => Number(k.split(':')[1])));
          if (!gone.size) { out.push(sp); return; }
          if (gone.size >= count) return;
          const copy = (x) => ({ x: x.x, y: x.y, hi: x.hi ? { ...x.hi } : null, ho: x.ho ? { ...x.ho } : null });
          // Mulai tepat setelah segmen yang dihapus (path tertutup) atau dari titik pertama (terbuka)
          let startK = 0;
          if (sp.closed) { startK = [...gone][0] + 1; }
          let run = null;
          for (let j = 0; j < count; j++) {
            const k = (startK + j) % (sp.closed ? count : count + 1);
            if (k >= count) break;
            if (gone.has(k)) {
              if (run && run.length > 1) out.push({ closed: false, nodes: run });
              run = null;
              continue;
            }
            const a = copy(n[k]), b = copy(n[(k + 1) % n.length]);
            if (!run) { a.hi = null; run = [a]; }
            run.push(b);
          }
          if (run && run.length > 1) out.push({ closed: false, nodes: run });
        });
        out.forEach((sp) => { const nn = sp.nodes; if (!sp.closed && nn.length) { nn[nn.length - 1].ho = null; } });
        if (!out.length) { drawEdit(); return View.toast('Semua garis akan terhapus — hapus bentuknya saja lewat alat pilih (Delete).', 'error'); }
        ed.subs = out;
        ed.sel.clear();
        editSave(`Hapus ${marked.size} segmen`);
      }

      /**
       * Paint: area-area yang dibentuk subpath bentuk ini (seperti jaringan vektor Figma).
       * Klik area kosong = diisi; klik area berisi = dikosongkan.
       */
      async function edPaintAt(p) {
        try { await Outline.ready(); } catch (err) { return View.toast('Gagal memuat pustaka vektor. Periksa koneksi internet lalu coba lagi.', 'error'); }
        const P = window.paper;
        if (!P || !ed.subs) return;
        // Jaringan garis: subpath sekarang + garis batas area yang pernah di-Paint (disimpan di bentuk,
        // hanya berlaku selama bentuknya belum diubah alat lain) — area yang sudah diisi tetap bisa dikosongkan lagi
        const srcNode = sourceShape();
        const curD = pathOf(ed.subs);
        let netSubs = [];
        if (srcNode && srcNode.getAttribute(NET) && srcNode.getAttribute(NET_SIG) === netSig(curD)) {
          try { netSubs = parsePath(srcNode.getAttribute(NET)).filter((sp) => sp.nodes.length > 2); } catch (err) { netSubs = []; }
        }
        const closedSubs = ed.subs.filter((sp) => sp.nodes.length > 2).concat(netSubs);
        if (closedSubs.length > 120) return View.toast('Bentuk terlalu rumit untuk Paint (maks. 120 garis batas).', 'error');
        P.activate && P.activate();
        const q = toLocal(p);
        const pt = new P.Point(q.x, q.y);
        const loops = closedSubs.map((sp) => {
          const path = P.PathItem.create(pathOf([{ closed: true, nodes: sp.nodes }]));
          if (path.remove) path.remove();
          return path;
        });
        const node = artShape();
        const evenodd = node && getComputedStyle(node).fillRule === 'evenodd';
        const whole = P.PathItem.create(pathOf(ed.subs.map((sp) => ({ ...sp, closed: true }))));
        if (whole.remove) whole.remove();
        whole.fillRule = evenodd ? 'evenodd' : 'nonzero';
        // Area terkecil yang memuat titik klik: irisan semua loop yang memuat titik, dikurangi loop yang tidak
        const inside = loops.filter((l) => l.contains(pt));
        if (!inside.length) return View.toast('Klik di dalam area yang dibatasi garis bentuk ini.', 'error');
        let face = inside.reduce((a, b) => a.intersect(b, { insert: false }));
        loops.filter((l) => !l.contains(pt)).forEach((l) => {
          const cut = face.subtract(l, { insert: false });
          if (cut && Math.abs(cut.area) > 1e-9) face = cut;
        });
        if (!face || Math.abs(face.area) < 1e-9) return;
        const filled = whole.contains(pt);
        let res;
        try { res = filled ? whole.subtract(face, { insert: false }) : whole.unite(face, { insert: false }); } catch (err) { res = null; }
        if (!res || !res.pathData) return View.toast('Area ini tidak bisa diubah.', 'error');
        const subs = parsePath(res.pathData).filter((sp) => sp.nodes.length > 1);
        if (!subs.length) return View.toast('Hasilnya kosong — tidak ada yang diubah.', 'error');
        ed.subs = subs;
        ed.sel.clear();
        // Garis batas semua area disimpan agar klik berikutnya tetap mengenali area yang sama
        const seen = new Set();
        const net = closedSubs.map((sp) => ({ closed: true, nodes: sp.nodes })).filter((sp) => {
          const key = pathOf([sp]);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        const netD = pathOf(net);
        const newD = pathOf(subs);
        // Hasil paper.js memakai arah putaran (nonzero) — disimpan dalam satu langkah urungkan
        editSave(filled ? 'Paint: kosongkan area' : 'Paint: isi area', (n2) => {
          n2.style.setProperty('fill-rule', 'nonzero');
          if (netD.length < 200000) { n2.setAttribute(NET, netD); n2.setAttribute(NET_SIG, netSig(newD)); }
        });
      }

      /* ---------- toolbar mengambang di bawah kanvas (seperti Figma) ---------- */

      let floatEl = null;

      function floatMount() {
        floatEl = document.createElement('div');
        floatEl.id = 'kd-ins-float';
        floatEl.className = 'hidden absolute left-1/2 bottom-3 -translate-x-1/2 z-10 max-w-[calc(100%-24px)] flex items-center gap-0.5 p-1 rounded-xl bg-white border border-kd-line shadow-lg overflow-x-auto';
        floatEl.style.scrollbarWidth = 'none';
        // klik di toolbar tidak boleh memilih / menggeser bentuk di kanvas
        ['pointerdown', 'pointerup', 'dblclick', 'wheel', 'contextmenu'].forEach((t) => floatEl.addEventListener(t, (e) => e.stopPropagation(), t === 'wheel' ? { passive: true } : false));
        floatEl.addEventListener('input', (e) => {
          const k = e.target.dataset && e.target.dataset.offf;
          if (!k) return;
          const other = floatEl.querySelector(`[data-offf="${k === 'range' ? 'value' : 'range'}"]`);
          if (other) other.value = e.target.value;
          offSet(e.target.value);
        });
        floatEl.addEventListener('keydown', (e) => {
          if (!offv.fl) return;
          if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (e.target.dataset && e.target.dataset.offf) offSet(e.target.value); offFloatApply(); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); offFloatClose(); }
        });
        floatEl.addEventListener('pointerdown', (e) => {
          const pad = e.target.closest && e.target.closest('[data-fl="pad"]');
          if (pad && !pad.disabled && e.button < 1) padDown(e);
        });
        view.appendChild(floatEl);
      }

      /** Tombol Geser (✥): seret tombolnya = bentuk terpilih ikut bergeser sejauh seretan, tanpa menyentuh bentuk. */
      function padDown(e) {
        if (padEnd) padEnd(); // sesi seret sebelumnya belum tertutup → selesaikan dulu
        if (!opts.tf || !picked.size || tf.drag || !v || !v.art || pointers.size) return;
        const box = tfBounds(tfGeometry());
        if (!box) return;
        e.preventDefault();
        if (menu) closeMenu();
        tf.measure = null;
        tf.drag = { type: 'move', box, fresh: true, pad: true, id: e.pointerId, start: rootPoint(e), c: { x: box.x + box.w / 2, y: box.y + box.h / 2 },
          geo: tfGeometry(), T: null, from: { x: e.clientX, y: e.clientY }, moved: false, angle: 0,
          targets: tf.guides ? tfGuideTargets(new Set(tfSelection().map((x) => x.index))) : null };
        // Gerak & lepas didengar di tingkat jendela: pointerup di atas toolbar tidak pernah sampai ke kanvas,
        // sehingga tanpa ini sesi seret bisa tertinggal (kotak & label jarak membeku di tempat lama).
        const id = e.pointerId;
        const mv = (ev) => { if (ev.pointerId === id) tfMove(ev); };
        const up = (ev) => {
          if (ev.pointerId !== id) return;
          window.removeEventListener('pointermove', mv, true);
          window.removeEventListener('pointerup', up, true);
          window.removeEventListener('pointercancel', up, true);
          padEnd = null;
          if (tf.drag && tf.drag.id === id) tfUp(ev);
        };
        padEnd = () => up({ pointerId: id });
        window.addEventListener('pointermove', mv, true);
        window.addEventListener('pointerup', up, true);
        window.addEventListener('pointercancel', up, true);
      }
      let padEnd = null; // penutup sesi seret tombol Geser (cadangan bila pointerup hilang)

      /** Menu cepat urutan layer di atas tombol Layer pada toolbar mengambang. */
      let layerMenuSkip = false;
      function openLayerMenu(anchor) {
        closeMenu();
        if (!picked.size) return;
        const rows = [['top', '⤒', 'Paling depan', 'Ctrl/Cmd+Shift+]'], ['up', '↑', 'Maju satu lapis', 'Ctrl/Cmd+]'],
          ['down', '↓', 'Mundur satu lapis', 'Ctrl/Cmd+['], ['bottom', '⤓', 'Paling belakang', 'Ctrl/Cmd+Shift+[']];
        menu = document.createElement('div');
        menu.setAttribute('role', 'menu');
        menu.dataset.kind = 'layer';
        menu.className = 'fixed z-[90] rounded-xl border border-kd-line bg-white shadow-xl p-1.5 text-xs';
        menu.style.width = '250px'; // lebar tetap (inline) agar posisi di atas tombol langsung tepat
        menu.innerHTML = `<p class="px-1.5 pt-0.5 pb-1 text-[11px] font-bold text-kd-muted">Urutan layer</p>${rows.map(([k, ic, t, kb]) => `
          <button type="button" role="menuitem" data-lorder="${k}" class="w-full flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-left hover:bg-kd-surface">
            <span class="w-5 text-center text-sm font-bold text-kd-brand">${ic}</span><span class="flex-1 font-bold text-kd-ink" style="white-space:nowrap">${t}</span><span class="text-[10px] text-kd-muted" style="white-space:nowrap">${kb}</span>
          </button>`).join('')}`;
        el.appendChild(menu);
        const a = anchor.getBoundingClientRect(), r = menu.getBoundingClientRect();
        menu.style.left = `${Math.max(8, Math.min(a.left + a.width / 2 - r.width / 2, window.innerWidth - r.width - 8))}px`;
        menu.style.top = `${a.top - r.height - 8 >= 8 ? a.top - r.height - 8 : Math.min(a.bottom + 8, window.innerHeight - r.height - 8)}px`;
        menu.addEventListener('click', (e) => {
          const b = e.target.closest('[data-lorder]');
          if (b) tfOrder(b.dataset.lorder); // menu tetap terbuka: bisa ditekan berulang (mis. Maju 2×)
        });
        setTimeout(() => { if (menu) document.addEventListener('pointerdown', menuOutside, true); }, 0);
      }

      const FL_ICONS = {
        dup: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
        union: '<path d="M4 4h10v6h6v10H10v-6H4z"/>',
        subtract: '<path d="M4 4h10v6h-4v4H4z"/><path d="M10 10h10v10H10z" stroke-dasharray="2.5 2"/>',
        intersect: '<path d="M4 4h10v10H4z" stroke-dasharray="2.5 2"/><path d="M10 10h10v10H10z" stroke-dasharray="2.5 2"/><path d="M10 10h4v4h-4z" fill="currentColor"/>',
        exclude: '<path d="M4 4h10v6h-4v4H4zM14 10h6v10H10v-6h4z" fill="currentColor" fill-opacity=".25"/><path d="M4 4h10v10H4zM10 10h10v10H10z"/>',
        combine: '<circle cx="9" cy="9" r="5"/><rect x="11" y="11" width="9" height="9" rx="1"/>',
        breakk: '<circle cx="7" cy="7" r="4"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M14 4l6 6M20 4l-6 6"/>',
        group: '<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 2.5"/><rect x="7" y="7" width="5" height="5"/><rect x="12" y="12" width="5" height="5"/>',
        ungroup: '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>',
        edit: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
        move: '<path d="M5 3l14 8-6 2-2 6z"/>',
        lasso: '<path d="M5 9c0-3 3.5-5 7.5-5S20 6 20 9.5 16.5 15 12 15c-2 0-3.5-.4-4.5-1" stroke-dasharray="2.5 2.5"/><path d="M7.5 14c-1.5 1-2 2.5-1 4 .8 1.2 2.5 1.5 3.5.5"/>',
        add: '<path d="M4 18L18 4"/><circle cx="11" cy="11" r="2.5" fill="currentColor"/><path d="M18 14v6M15 17h6"/>',
        snap: '<circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="7" r="2.5"/><path d="M9 15l6-6" stroke-dasharray="2 2"/>',
        join: '<path d="M4 12h6M14 12h6"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
        sb: '<circle cx="9" cy="10" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 11v2" stroke-width="3"/>',
        delpt: '<circle cx="12" cy="12" r="3"/><path d="M5 19L19 5"/>',
        done: '<path d="M5 12l5 5 9-10"/>',
        bend: '<path d="M4 18C8 6 16 6 20 18"/><circle cx="12" cy="9" r="1.8" fill="currentColor"/>',
        cut: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 16L18 4M16 16L6 4"/>',
        erase: '<path d="M8 20l-4-4 10-10 6 6-8 8H8z"/><path d="M8 20h12"/>',
        paint: '<path d="M5 13l7-7 6 6-7 7z"/><path d="M18 14c1 1.5 2 2.7 2 3.8a2 2 0 0 1-4 0c0-1.1 1-2.3 2-3.8z" fill="currentColor"/>',
        layers: '<path d="M13 3l8 4-8 4-8-4z"/><path d="M21 11.5l-8 4-8-4" opacity=".9"/><path d="M21 16l-8 4-3-1.5"/><path d="M4 21v-7M1.8 16.2L4 14l2.2 2.2"/>',
        pad: '<path d="M12 3v18M3 12h18"/><path d="M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5"/>',
        sym: '<path d="M3 12h18"/><path d="M6 9l-3 3 3 3M18 9l3 3-3 3"/><circle cx="9" cy="12" r="1.8" fill="currentColor"/><circle cx="15" cy="12" r="1.8" fill="currentColor"/>',
        mnone: '<path d="M4 20C7 13 17 13 20 20" opacity=".4"/><path d="M12 10L4 6M12 10l7 5"/><circle cx="12" cy="10" r="1.9" fill="currentColor"/><circle cx="4" cy="6" r="1.5"/><circle cx="19" cy="15" r="1.5"/>',
        mfull: '<path d="M4 20C7 13 17 13 20 20" opacity=".4"/><path d="M3 10h18"/><circle cx="12" cy="10" r="1.9" fill="currentColor"/><circle cx="3" cy="10" r="1.5"/><circle cx="21" cy="10" r="1.5"/>',
        mangle: '<path d="M4 20C7 13 17 13 20 20" opacity=".4"/><path d="M2 10h15"/><circle cx="12" cy="10" r="1.9" fill="currentColor"/><circle cx="2" cy="10" r="1.5"/><circle cx="17" cy="10" r="1.5"/>',
        multi: '<path d="M4 3l7 16 2-6.5L19.5 10z"/><path d="M17 15v6M14 18h6"/>',
        offset: '<path d="M4 20A16 16 0 0 1 20 4" stroke-dasharray="2.5 2.5"/><path d="M9 20a11 11 0 0 1 6.5-10"/><path d="M12.5 9.5l3.2.4-.6 3.2"/>',
        jmiter: '<path d="M6 19V6h13" stroke-linejoin="miter"/><path d="M10 19v-9h9" stroke-dasharray="2 2" opacity=".55"/>',
        jround: '<path d="M6 19v-7a6 6 0 0 1 6-6h7"/><path d="M10 19v-5a4 4 0 0 1 4-4h5" stroke-dasharray="2 2" opacity=".55"/>',
        jbevel: '<path d="M6 19v-9l4-4h9"/><path d="M10 19v-6l3-3h6" stroke-dasharray="2 2" opacity=".55"/>',
        stack: '<rect x="3" y="3" width="11" height="11" rx="1.5"/><rect x="7" y="7" width="11" height="11" rx="1.5" fill="currentColor" fill-opacity=".15"/><path d="M15 19.5l2.5 2.5 4.5-5"/>'
      };

      function paintFloat() {
        if (!floatEl || !v) return;
        const labels = opts.edit && view.clientWidth >= 760; // edit titik: ikon + label bila kanvas cukup lebar; selain itu ikon saja, nama di tooltip
        const fb = (key, ic, label, title, active, disabled) => `<button type="button" data-ins="fl" data-fl="${key}" title="${label} — ${title}" aria-label="${label}" ${active !== undefined ? `aria-pressed="${!!active}"` : ''} ${disabled ? 'disabled' : ''} ${key === 'pad' ? 'style="touch-action:none;cursor:move"' : ''}
          class="inline-flex items-center justify-center gap-1 h-8 ${labels ? 'px-2' : 'w-8'} rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 disabled:opacity-30 disabled:cursor-not-allowed ${active ? 'bg-kd-brand text-white' : 'text-kd-ink hover:bg-kd-surface'}"><svg viewBox="0 0 24 24" style="width:16px;height:16px" class="shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${FL_ICONS[ic]}</svg>${labels ? `<span class="max-md:hidden">${label}</span>` : ''}</button>`;
        const sep = '<span class="w-px h-5 bg-kd-line mx-0.5 shrink-0"></span>';
        let html = '';
        if (offv.fl && !(opts.tf && picked.size && !opts.edit)) offFloatClose(true); // pilihan hilang / ganti alat = batal
        if (offv.fl) {
          const item = currentItem();
          const vb = item ? item.viewBox : { w: 24, h: 24 };
          const maxV = Math.max(5, Math.ceil(Math.max(vb.w, vb.h) / 8));
          const wide = view.clientWidth >= 560;
          const jb = (j, ic, label) => `<button type="button" data-ins="fl" data-fl="offj" data-value="${j}" aria-pressed="${offv.join === j}" title="Sudut ${label}" aria-label="Sudut ${label}"
            class="inline-flex items-center justify-center gap-1 h-7 ${wide ? 'px-2' : 'w-7'} rounded-md text-[11px] font-bold shrink-0 ${offv.join === j ? 'bg-white text-kd-brand-dark shadow-sm' : 'text-kd-muted hover:text-kd-ink'}"><svg viewBox="0 0 24 24" style="width:16px;height:16px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${FL_ICONS[ic]}</svg>${wide ? label : ''}</button>`;
          html = `${wide ? `<span class="px-1.5 text-[11px] font-extrabold text-kd-ink shrink-0">Offset</span>${sep}` : ''}
            <input type="number" data-offf="value" step="0.5" aria-label="Jarak offset (positif = keluar, negatif = ke dalam)" title="Positif = melebar keluar, negatif = menyusut ke dalam"
              class="${wide ? 'w-14' : 'w-12'} h-8 shrink-0 rounded-md border border-kd-line px-1.5 text-xs font-bold text-kd-ink bg-white outline-none focus:border-kd-brand">
            <input type="range" data-offf="range" min="${-maxV}" max="${maxV}" step="0.5" aria-label="Jarak offset" style="touch-action:none" class="${wide ? 'w-32' : 'w-16'} shrink-0 accent-[#2563EB]">
            <span class="inline-flex shrink-0 rounded-lg bg-kd-surface p-0.5 gap-0.5" role="group" aria-label="Sudut offset">${jb('miter', 'jmiter', 'Runcing')}${jb('round', 'jround', 'Bulat')}${jb('bevel', 'jbevel', 'Potong')}</span>${sep}
            <button type="button" data-ins="fl" data-fl="offcancel" class="h-8 ${wide ? 'px-2.5' : 'px-1.5'} shrink-0 rounded-lg border border-kd-line text-[11px] font-bold text-kd-ink hover:bg-kd-surface" title="Batal (Esc)">Batal</button>
            <button type="button" data-ins="fl" data-fl="offok" class="w-8 h-8 shrink-0 rounded-lg bg-kd-brand text-white grid place-items-center hover:opacity-90" title="Terapkan offset (Enter)" aria-label="Terapkan offset"><svg viewBox="0 0 24 24" style="width:16px;height:16px" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${FL_ICONS.done}</svg></button>`;
        } else if (opts.edit && ed.subs) {
          html = [
            fb('emove', 'move', 'Move', 'Seret titik / handle (alat bawaan)', !ed.lasso && !ed.add && !ed.tool && !ed.mirTool),
            fb('elasso', 'lasso', 'Lasso', 'Lasso (Q): gambar bebas mengelilingi titik untuk memilihnya', ed.lasso),
            fb('eadd', 'add', 'Tambah titik', 'Ketuk garis bentuk untuk menambah titik (atau klik dua kali di garis)', ed.add),
            (() => {
              // Satu tombol, 4 mode bergantian (ketuk lagi = mode berikutnya); ikon & nama ikut berubah
              const NEXT = ' · ketuk lagi = ';
              if (ed.mirTool === 'none') return fb('ebend', 'mnone', 'Tanpa mirroring', `Ketuk titik: handle bebas (efek mirroring hilang)${NEXT}Mirror simetris`, true);
              if (ed.mirTool === 'full') return fb('ebend', 'mfull', 'Mirror simetris', `Ketuk titik: handle segaris & sama panjang (sudut & panjang)${NEXT}Mirror sudut`, true);
              if (ed.mirTool === 'angle') return fb('ebend', 'mangle', 'Mirror sudut', `Ketuk titik: handle segaris, panjang boleh beda${NEXT}Bend`, true);
              return fb('ebend', 'bend', 'Bend', `Seret garis untuk melengkungkannya${ed.tool === 'bend' ? `${NEXT}Tanpa mirroring` : ''}`, ed.tool === 'bend');
            })(),
            fb('ecut', 'cut', 'Cut', 'Klik garis untuk memotong path di titik itu', ed.tool === 'cut'),
            fb('eerase', 'erase', 'Erase', 'Seret melewati garis untuk menghapus segmen yang dilewati', ed.tool === 'erase'),
            fb('epaint', 'paint', 'Paint', 'Klik area di dalam bentuk: area kosong jadi berisi, area berisi jadi kosong', ed.tool === 'paint'),
            fb('emulti', 'multi', 'Pilih banyak', 'Setiap ketukan titik menambah / mengurangi pilihan (sama seperti Shift+klik) — untuk memilih 2 titik di HP', opts.multi),
            fb('esym', 'sym', 'Simetris', 'Pilih 2 titik lalu seret salah satunya: titik lainnya bergeser berlawanan arah, terkunci di garis yang menghubungkan keduanya (di desktop: tahan Alt / Option)', !!ed.sym),
            fb('esnap', 'snap', 'Snap', 'Menempel ke titik anchor & garis lain (Alt = lepas sementara; 2 titik terpilih + Alt / Option seret = bergeser berlawanan arah, snap tetap jalan)', ed.snap),
            sep,
            fb('ejoin', 'join', 'Sambung', 'Sambung titik (Ctrl/Cmd+J)', undefined, ed.sel.size < 1),
            fb('edel', 'delpt', 'Hapus titik', 'Hapus titik terpilih (Delete)', undefined, !ed.sel.size),
            sep,
            fb('sb', 'sb', 'Shape builder', 'Shape builder: klik / seret area untuk menggabung, Alt / Option untuk menghapus (B)'),
            sep,
            fb('edone', 'done', 'Selesai', 'Selesai edit titik (Esc)')
          ].join('');
        } else if (selecting() && picked.size) {
          const idx = pickedIndices();
          const nodes = artNodes();
          const inGroup = idx.some((i) => nodes[i] && nodes[i].getAttribute(GRP));
          const many = idx.length > 1;
          const compound = idx.some((i) => bodyCount(i) > 1);
          html = [
            fb('dup', 'dup', 'Duplikat', 'Duplikat di tempat (Ctrl/Cmd+D)'),
            fb('edit', 'edit', 'Edit titik', 'Edit titik bentuk ini (Enter / klik dua kali)', undefined, many),
            fb('offset', 'offset', 'Offset vector', 'Lebarkan / susutkan garis bentuk terpilih (seperti Figma) — atur jarak & sudut, lalu ✓', undefined, !opts.tf),
            sep,
            fb('layers', 'layers', 'Urutan layer', 'Pindah posisi layer dengan cepat: paling depan / maju / mundur / paling belakang'),
            fb('pad', 'pad', 'Geser', 'Seret tombol ini untuk menggeser bentuk terpilih tanpa menyentuh bentuknya (Shift = lurus, Ctrl / Cmd = lepas snap)', undefined, !opts.tf),
            fb('multi', 'multi', 'Pilih banyak', opts.multi
              ? 'Aktif: setiap ketukan menambah bentuk ke pilihan, ketuk bentuk terpilih untuk mengurangi — klik untuk mematikan'
              : 'Pilih banyak: setiap ketukan menambah / mengurangi pilihan (sama seperti Shift+klik)', opts.multi),
            fb('stack', 'stack', 'Bentuk bertumpuk', 'Daftar bentuk yang bertumpuk di titik terakhir yang diketuk (atas → bawah): centang untuk memilih beberapa sekaligus · di HP: tekan lama di kanvas'),
            sep,
            fb('union', 'union', 'Gabung', 'Union: satukan area semua bentuk terpilih (warna bentuk paling atas)', undefined, !many),
            fb('subtract', 'subtract', 'Kurangi', 'Subtract: bentuk paling bawah dikurangi bentuk di atasnya', undefined, !many),
            fb('intersect', 'intersect', 'Irisan', 'Intersect: sisakan area yang tumpang tindih saja', undefined, !many),
            fb('exclude', 'exclude', 'Exclude', 'Exclude: buang area yang tumpang tindih', undefined, !many),
            sep,
            fb('combine', 'combine', 'Satukan', 'Satukan jadi satu path tanpa mengubah bentuk (Ctrl/Cmd+K)', undefined, !many),
            fb('breakk', 'breakk', 'Pecah', 'Pecah bentuk gabungan per potongan (Shift+Ctrl/Cmd+K)', undefined, !compound),
            inGroup ? fb('ungroup', 'ungroup', 'Lepas grup', 'Lepas grup (Ctrl/Cmd+Shift+G)') : fb('group', 'group', 'Grup', 'Jadikan grup (Ctrl/Cmd+G)', undefined, !many),
            sep,
            fb('del', 'trash', 'Hapus', 'Hapus bentuk terpilih (Delete)')
          ].join('');
        }
        floatEl.classList.toggle('hidden', !html);
        if (floatEl.dataset.sig !== html) { floatEl.innerHTML = html; floatEl.dataset.sig = html; }
        if (offv.fl) floatEl.querySelectorAll('[data-offf]').forEach((inp) => { if (inp !== document.activeElement) inp.value = round(offv.value, 2); });
        if (floatEl.parentNode !== view) view.appendChild(floatEl);
      }

      function floatAct(key, b) {
        const bools = { union: 'union', subtract: 'subtract', intersect: 'intersect', exclude: 'exclude' };
        if (bools[key]) return tfBoolean(bools[key]);
        if (key === 'dup') return tfDuplicate();
        if (key === 'offset') return offFloatOpen();
        if (key === 'offj') { offv.join = b.dataset.value; offv.sig = null; paintFloat(); paintOffbar(); return offPreview(); }
        if (key === 'offcancel') return offFloatClose();
        if (key === 'offok') return offFloatApply();
        if (key === 'layers') {
          if (layerMenuSkip) { layerMenuSkip = false; return; }
          return b && openLayerMenu(b);
        }
        if (key === 'pad') return View.toast('Seret tombol ✥ Geser untuk menggeser bentuk terpilih tanpa menyentuhnya.');
        if (key === 'emulti') { opts.multi = !opts.multi; paintEditbar(); paintPickbar(); return; }
        if (key === 'esym') {
          ed.sym = !ed.sym;
          paintEditbar(); drawEdit();
          return View.toast(!ed.sym ? 'Mode simetris dimatikan.'
            : ed.sel.size === 2 ? 'Mode simetris aktif — seret salah satu dari 2 titik terpilih.'
              : 'Mode simetris aktif — pilih 2 titik dulu (ketuk titik pertama, aktifkan Pilih banyak / Lasso untuk titik kedua), lalu seret salah satunya.');
        }
        if (key === 'multi') {
          opts.multi = !opts.multi;
          paintChrome(); drawMarks(); paintFloat();
          return View.toast(opts.multi ? 'Pilih banyak aktif — ketuk bentuk lain untuk menambah, ketuk bentuk terpilih untuk mengurangi.' : 'Pilih banyak dimatikan.');
        }
        if (key === 'stack') return openStackAtLast(b);
        if (key === 'edit') { const one = pickedIndices(); return one.length === 1 && enterEdit(one[0]); }
        if (key === 'combine') return tfCombine();
        if (key === 'breakk') return tfBreakApart();
        if (key === 'group') return groupPicked();
        if (key === 'ungroup') return ungroupPicked();
        if (key === 'del') return deletePicked();
        if (/^e(move|lasso|add)$/.test(key)) ed.mirTool = null; // alat lain dipilih = mode mirroring tombol Bend selesai
        if (key === 'emove') { ed.lasso = false; ed.add = false; return setEdTool(null); }
        if (key === 'elasso') { ed.lasso = !ed.lasso; if (ed.lasso) { ed.add = false; ed.tool = null; } return paintEditbar(); }
        if (key === 'eadd') { ed.add = !ed.add; if (ed.add) { ed.lasso = false; ed.tool = null; } return paintEditbar(); }
        if (key === 'ebend') {
          const order = { none: 'full', full: 'angle', angle: null };
          if (ed.tool === 'bend') return setMirTool('none');
          if (ed.mirTool) { const nx = order[ed.mirTool]; return nx ? setMirTool(nx) : (ed.mirTool = null, setEdTool('bend')); }
          return setEdTool('bend');
        }
        if (key === 'ecut' || key === 'eerase' || key === 'epaint') return setEdTool(key.slice(1));
        if (key === 'esnap') { ed.snap = !ed.snap; return paintEditbar(); }
        if (key === 'ejoin') return editJoin();
        if (key === 'edel') return editDelete();
        if (key === 'sb') return toggleSb();
        if (key === 'edone') return ed.fromTf ? exitEdit() : toggleEdit();
      }

      /**
       * Operasi boolean seperti Figma (paper.js): hasil jadi satu bentuk.
       * Gabung / Irisan / Exclude memakai warna bentuk paling atas; Kurangi memakai bentuk paling bawah.
       */
      async function tfBoolean(op) {
        const item = currentItem();
        const idx = tfPickedIndices();
        const names = { union: 'Gabung', subtract: 'Kurangi', intersect: 'Irisan', exclude: 'Exclude' };
        if (!item) return;
        if (idx.length < 2) return View.toast(`Pilih minimal 2 bentuk untuk ${names[op]}.`, 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        try { await Outline.ready(); } catch (err) { return View.toast('Gagal memuat pustaka vektor. Periksa koneksi internet lalu coba lagi.', 'error'); }
        const P = window.paper;
        const geo = tfGeometry(idx.map((index) => ({ index, subs: null })));
        if (geo.length < 2 || !P) return;
        const toPaper = (g) => {
          const pth = P.PathItem.create(pathOf(g.all));
          if (pth.remove) pth.remove();
          pth.transform(new P.Matrix(g.m.a, g.m.b, g.m.c, g.m.d, g.m.e, g.m.f));
          if (g.all.every((sp) => sp.closed) && pth.reorient) pth.reorient(getComputedStyle(g.clone).fillRule !== 'evenodd', true);
          return pth;
        };
        let res = null;
        try {
          const ps = geo.map(toPaper);
          if (op === 'subtract') {
            const rest = ps.slice(1).reduce((a, b2) => a.unite(b2, { insert: false }));
            res = ps[0].subtract(rest, { insert: false });
          } else {
            res = ps.reduce((a, b2) => a[op === 'union' ? 'unite' : op](b2, { insert: false }));
          }
        } catch (err) { res = null; }
        const keepG = op === 'subtract' ? geo[0] : geo[geo.length - 1];
        let subs = null;
        if (res && res.pathData) {
          const inv = keepG.m.inverse();
          res.transform(new P.Matrix(inv.a, inv.b, inv.c, inv.d, inv.e, inv.f));
          subs = parsePath(res.pathData).filter((sp) => sp.nodes.length > 1);
        }
        if (!subs || !subs.length) return View.toast(op === 'intersect' ? 'Bentuk terpilih tidak saling tumpang tindih — hasil irisan kosong.' : 'Hasilnya kosong — tidak ada yang diubah.', 'error');
        let result = null;
        exitIso(true);
        History.label(`${names[op]} ${geo.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          const keep = els[keepG.index];
          if (!keep) return;
          const others = geo.filter((g) => g !== keepG).map((g) => els[g.index]).filter(Boolean);
          result = sbAsPath(keep);
          result.setAttribute('d', pathOf(subs));
          result.style.setProperty('fill-rule', 'nonzero');
          const back = StrokeEdit.backOf(result);
          if (back) { sbAsPath(back).setAttribute('d', pathOf(subs)); back.style.setProperty('fill-rule', 'nonzero'); }
          others.forEach(tfRemoveShape);
        });
        Cleanup.commit([item]);
        refresh();
        if (result) tfReselect([result]);
        if (opts.tf) paintTf();
        View.toast(`${names[op]}: ${geo.length} bentuk jadi 1 bentuk. Ctrl/Cmd+Z untuk membatalkan.`);
      }

      /* ---------- panel kanan ala Figma: Tampilan, Isi, Garis, Warna dalam pilihan ---------- */

      let styleVer = 0;
      let styleSig = '';
      const OP_KEY = 'opacity';

      /** Opasitas bentuk (0–100) dari kanvas. */
      function shapeOpacity(i) {
        const n = artNodes()[i];
        if (!n) return 100;
        const o = parseFloat(n.style.opacity || n.getAttribute('opacity') || '1');
        return Math.round((isNaN(o) ? 1 : o) * 100);
      }

      function paintTfStyle(force) {
        const box = el && $('#kd-ins-tfstyle', el);
        if (!box) return;
        if (!opts.tf || !picked.size || !v) { if (box.firstElementChild) box.innerHTML = ''; styleSig = ''; return; }
        const item = currentItem();
        if (!item || StrokeEdit.live()) return;
        const idx = pickedIndices();
        const sig = [v.id, idx.join(','), styleVer].join('|');
        if (sig === styleSig && box.firstElementChild && !force) return;
        if (box.contains(document.activeElement) && document.activeElement.matches('input') && sig === styleSig) return;
        styleSig = sig;
        const info = shapeColors(item);
        const st = paintStates(item, idx);
        const fills = [...new Set(idx.map((i) => info[i] && info[i].hasFill && info[i].fill).filter(Boolean))];
        const fillOff = st.some((x) => x.fillOff);
        const hasFill = st.some((x) => x.fill || x.fillOff);
        const ops = [...new Set(idx.map(shapeOpacity))];
        const op = ops.length === 1 ? ops[0] : null;
        const used = [...new Set(info.flatMap((x) => [x.fill, x.stroke]).filter(Boolean))];
        const sec = (title, right = '') => `<div class="flex items-center gap-1 mt-3 mb-1.5 pt-2.5 border-t border-kd-line/70"><b class="flex-1 text-[11px] text-kd-ink">${title}</b>${right}</div>`;
        const mini = 'w-7 h-7 rounded-md grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface';
        const field = 'h-8 rounded-md border border-kd-line bg-kd-surface/60 px-2 text-xs font-semibold text-kd-ink outline-none focus:border-kd-brand focus:bg-white';
        const swatch = (hex, attr, label) => `<label class="relative w-6 h-6 shrink-0 rounded border border-kd-line cursor-pointer overflow-hidden ${hex ? '' : 'kd-checker'}" style="${hex ? `background:${hex}` : ''}" title="${label}"><input type="color" ${attr} value="${hex || '#000000'}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="${label}"></label>`;
        // Warna dalam pilihan: semua warna isi & garis di bentuk terpilih
        const selCols = new Map();
        idx.forEach((i) => {
          const c = info[i];
          if (!c) return;
          if (c.hasFill && c.fill) selCols.set(c.fill.toLowerCase(), (selCols.get(c.fill.toLowerCase()) || 0) + 1);
          if (c.stroke && st.some((x) => x.i === i && x.stroke)) selCols.set(c.stroke.toLowerCase(), (selCols.get(c.stroke.toLowerCase()) || 0) + 1);
        });
        box.innerHTML = `
          ${sec('Tampilan')}
          <div class="flex items-center gap-2">
            <span class="text-[11px] text-kd-muted w-14 shrink-0">Opasitas</span>
            <input type="range" min="0" max="100" step="1" data-tfop="range" value="${op === null ? 100 : op}" class="min-w-0 flex-1 accent-[#2563EB]" aria-label="Opasitas">
            <label class="relative"><input type="number" min="0" max="100" data-tfop="value" value="${op === null ? '' : op}" placeholder="Campur" class="${field} w-[64px] pr-5"><span class="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-kd-muted">%</span></label>
          </div>
          ${sec('Isi', `<button type="button" data-ins="tffilloff" class="${mini}" title="${fillOff ? 'Nyalakan isi' : 'Sembunyikan isi (warnanya disimpan)'}" aria-label="Sembunyikan / tampilkan isi" ${hasFill ? '' : 'disabled'}>${fillOff ? '🙈' : '👁'}</button>`)}
          ${hasFill || fills.length ? `<div class="flex items-center gap-1.5 ${fillOff ? 'opacity-50' : ''}">
            ${swatch(fills.length === 1 ? fills[0] : null, 'data-tffill', 'Warna isi')}
            <input type="text" data-tffillhex value="${fills.length === 1 ? fills[0].toUpperCase() : ''}" placeholder="${fills.length > 1 ? 'Campur' : 'Tidak ada'}" maxlength="7" spellcheck="false" aria-label="Kode warna isi" class="${field} min-w-0 flex-1 font-mono uppercase">
          </div>
          <div class="flex flex-wrap gap-1 mt-1.5">${used.map((h) => `<button type="button" data-ins="tffillsw" data-hex="${h}" class="w-5 h-5 rounded-full border-2 ${fills.length === 1 && fills[0] === h ? 'border-kd-brand' : 'border-kd-line'}" style="background:${h}" title="Isi: ${h.toUpperCase()}" aria-label="Isi ${h.toUpperCase()}"></button>`).join('')}</div>`
          : `<button type="button" data-ins="tffilladd" class="${btn} ${off} w-full">＋ Tambah isi</button>`}
          <div id="kd-ins-tfstroke" class="mt-3 pt-2.5 border-t border-kd-line/70"></div>
          ${selCols.size ? `${sec('Warna dalam pilihan')}
          <div class="space-y-1">${[...selCols].map(([h, n]) => `<div class="flex items-center gap-1.5">
            ${swatch(h, `data-tfselc="${h}"`, `Ganti ${h.toUpperCase()} di bentuk terpilih`)}
            <input type="text" data-tfselhex="${h}" value="${h.toUpperCase()}" maxlength="7" spellcheck="false" aria-label="Ganti warna ${h.toUpperCase()}" class="${field} min-w-0 flex-1 font-mono uppercase">
            <span class="text-[10px] text-kd-muted w-12 text-right">${n} bentuk</span></div>`).join('')}</div>
          <p class="mt-1 text-[10px] text-kd-muted">Ubah satu warna = semua bentuk terpilih yang memakai warna itu ikut berubah.</p>` : ''}`;
        const sb2 = $('#kd-ins-tfstroke', box);
        StrokeEdit.renderInspect(sb2, item, idx);
        const strokeOff = st.some((x) => x.strokeOff);
        const hasStroke = st.some((x) => x.stroke || x.strokeOff);
        if (hasStroke) sb2.insertAdjacentHTML('afterbegin', `<div class="flex justify-end -mb-6 relative z-[1]"><button type="button" data-ins="tfstrokeoff" class="${mini}" title="${strokeOff ? 'Nyalakan garis' : 'Sembunyikan garis (pengaturannya disimpan)'}" aria-label="Sembunyikan / tampilkan garis">${strokeOff ? '🙈' : '👁'}</button></div>`);
        paintStrokeDel(sb2, idx);
        if (tfSelection().some((x) => x.subs)) {
          sb2.insertAdjacentHTML('beforeend', `<div class="mt-2 rounded-md bg-amber-50 border border-amber-200 px-2 py-1.5 text-[11px] text-amber-800">Yang terpilih <b>potongan</b> dari bentuk gabungan — isi ikut dipisah otomatis, garis berlaku ke seluruh bentuk. <button type="button" data-ins="psep" class="mt-1 w-full h-7 rounded-md bg-white border border-amber-300 font-bold text-amber-800 hover:bg-amber-100">Pisahkan potongan</button></div>`);
        }
      }

      /** Simpan opasitas bentuk terpilih (0–100). */
      function opacitySet(val) {
        const item = currentItem();
        const n = Math.max(0, Math.min(100, Math.round(Number(val))));
        if (!item || !picked.size || isNaN(n)) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const idx = pickedIndices();
        History.label(`Opasitas ${n}%`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          idx.forEach((i) => {
            const node = els[i];
            if (!node) return;
            node.removeAttribute('opacity');
            if (n >= 100) node.style.removeProperty(OP_KEY); else node.style.setProperty(OP_KEY, String(n / 100));
            const back = StrokeEdit.backOf(node);
            if (back) { if (n >= 100) back.style.removeProperty(OP_KEY); else back.style.setProperty(OP_KEY, String(n / 100)); }
          });
        });
        Cleanup.commit([item]);
        refresh();
      }

      /** Ganti satu warna (isi / garis) di bentuk terpilih saja. */
      function selColorReplace(oldHex, value) {
        const item = currentItem();
        const m = String(value || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (!item || !picked.size) return;
        if (!m) return View.toast('Kode warna tidak valid. Contoh: #F95858', 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const hex = '#' + (m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]).toLowerCase();
        if (hex === oldHex) return;
        const idx = pickedIndices();
        const info = shapeColors(item);
        History.label(`Ganti ${oldHex.toUpperCase()} → ${hex.toUpperCase()}`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          idx.forEach((i) => {
            const node = els[i], c = info[i];
            if (!node || !c) return;
            if (c.hasFill && c.fill && c.fill.toLowerCase() === oldHex) node.style.setProperty('fill', hex);
            if (c.stroke && c.stroke.toLowerCase() === oldHex) {
              node.style.setProperty('stroke', hex);
              const back = StrokeEdit.backOf(node);
              if (back) back.style.setProperty('stroke', hex);
            }
          });
        });
        Cleanup.commit([item]);
        refresh();
      }

      function tfStyleMount() {
        el.addEventListener('input', (e) => {
          const t = e.target;
          if (t.matches('[data-tfop]')) {
            const val = Number(t.value);
            const other = $(`[data-tfop="${t.dataset.tfop === 'range' ? 'value' : 'range'}"]`, el);
            if (other && !isNaN(val)) other.value = val;
            pickedIndices().forEach((i) => { const n = artNodes()[i]; if (n && !isNaN(val)) n.style.opacity = String(Math.max(0, Math.min(100, val)) / 100); });
          } else if (t.matches('[data-tffill]')) {
            const n2 = $('[data-tffillhex]', el);
            if (n2) n2.value = t.value.toUpperCase();
            pickedIndices().forEach((i) => { const n = artNodes()[i]; if (n) n.style.fill = t.value; });
          }
        });
        el.addEventListener('change', (e) => {
          const t = e.target;
          if (t.matches('[data-tfop]')) opacitySet(t.value);
          else if (t.matches('[data-tffill]') || t.matches('[data-tffillhex]')) colorPicked(t.value, 'fill');
          else if (t.matches('[data-tfselc]')) selColorReplace(t.dataset.tfselc, t.value);
          else if (t.matches('[data-tfselhex]')) selColorReplace(t.dataset.tfselhex, t.value);
        });
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && e.target.matches('[data-tffillhex], [data-tfselhex], [data-tfop="value"]')) { e.preventDefault(); e.target.blur(); }
        });
      }

      /* ---------- panel Layer (seperti Figma) ---------- */

      const lay = {
        open: (() => { try { return localStorage.getItem('kd-ins-layers') === '1'; } catch (e) { return false; } })(),
        hidden: new WeakSet(), // sementara: hanya di kanvas, tidak mengubah file / ekspor
        locked: new WeakSet(),
        expanded: new Set(),
        drag: null
      };

      const layAside = () => el && $('#kd-ins-layers', el);
      const layList = () => el && $('#kd-lay-list', el);

      function layToggle(force) {
        lay.open = typeof force === 'boolean' ? force : !lay.open;
        try { localStorage.setItem('kd-ins-layers', lay.open ? '1' : '0'); } catch (e) { /* abaikan */ }
        layRender();
        if (v) requestAnimationFrame(() => { if (v && v.fitted) fit(); else update(); });
      }

      /** Gambar kecil bentuk (dari kanvas, tanpa transform sendiri). */
      function layThumb(node) {
        try {
          const b = node.getBBox();
          if (!b || !(b.width || b.height)) return '';
          const pad = Math.max(b.width, b.height) * 0.08 || 1;
          const c = node.cloneNode(false);
          ['transform', 'id', 'class', 'clip-path', 'mask', 'filter', 'data-kd-grp'].forEach((a) => c.removeAttribute(a));
          const cs = getComputedStyle(node);
          c.setAttribute('style', `fill:${cs.fill};fill-opacity:${cs.fillOpacity};fill-rule:${cs.fillRule};stroke:${cs.stroke};stroke-width:${cs.strokeWidth};vector-effect:non-scaling-stroke`);
          return `<svg viewBox="${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}" class="w-6 h-6 shrink-0 rounded kd-checker border border-kd-line" preserveAspectRatio="xMidYMid meet">${c.outerHTML}</svg>`;
        } catch (err) { return ''; }
      }

      const layEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

      /** Susun ulang daftar layer (dipanggil setiap ikon digambar ulang). */
      function layRender() {
        const aside = layAside();
        if (!aside) return;
        aside.classList.toggle('hidden', !lay.open);
        el.querySelectorAll('[data-ins="layers"]').forEach((b) => { if (!b.closest('#kd-ins-layers')) { b.className = `${btn} ${lay.open ? on : off} max-sm:hidden`; b.setAttribute('aria-pressed', String(lay.open)); } });
        if (!lay.open || !v) return;
        const item = currentItem();
        if (!item) return;
        const src = Cleanup.shapesOf(item.node);
        const art = artNodes();
        const n = src.length;
        const groups = new Map();
        src.forEach((node, i) => { const g = node.getAttribute(GRP); if (g) { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); } });
        const thumbs = n <= 400;
        const rowCls = 'kd-lay-row group flex items-center gap-1.5 h-8 pr-1.5 cursor-pointer hover:bg-kd-surface border-y border-transparent';
        const iconBtn = 'w-6 h-6 shrink-0 rounded grid place-items-center text-[12px] leading-none hover:bg-white';
        const shapeRow = (i, depth) => {
          const node = src[i], cnode = art[i];
          const bodies = bodyCount(i);
          const hid = lay.hidden.has(node), lock = lay.locked.has(node);
          const open = lay.expanded.has(`c${i}`);
          const name = `Bentuk ${i + 1}${bodies > 1 ? ` · gabungan (${bodies})` : ''}`;
          let html = `<div class="${rowCls} ${hid ? 'opacity-50' : ''}" data-lrow="s:${i}" draggable="true" style="padding-left:${6 + depth * 14}px" title="${layEsc(name)} — seret untuk ubah urutan">
            ${bodies > 1 ? `<button type="button" data-lexp="c${i}" class="w-4 h-4 shrink-0 text-kd-muted text-[10px]" aria-label="Buka potongan">${open ? '▾' : '▸'}</button>` : '<span class="w-4 shrink-0"></span>'}
            ${thumbs && cnode ? layThumb(cnode) : '<span class="w-6 h-6 shrink-0 rounded border border-kd-line"></span>'}
            <span class="min-w-0 flex-1 truncate">${layEsc(name)}</span>
            <button type="button" data-lhide="${i}" class="${iconBtn} ${hid ? '' : 'opacity-0 group-hover:opacity-100'}" title="${hid ? 'Tampilkan' : 'Sembunyikan sementara'}" aria-label="${hid ? 'Tampilkan' : 'Sembunyikan'}">${hid ? '🙈' : '👁'}</button>
            <button type="button" data-llock="${i}" class="${iconBtn} ${lock ? '' : 'opacity-0 group-hover:opacity-100'}" title="${lock ? 'Buka kunci' : 'Kunci (tidak bisa dipilih / digeser)'}" aria-label="${lock ? 'Buka kunci' : 'Kunci'}">${lock ? '🔒' : '🔓'}</button>
          </div>`;
          if (bodies > 1 && open) {
            parts.filter((p) => p.index === i && p.sub !== null && !isHole(p)).forEach((p, k) => {
              html += `<div class="${rowCls}" data-lrow="p:${i}:${p.sub}" style="padding-left:${26 + depth * 14}px" title="Potongan ${k + 1} — klik untuk memilih (mode isolasi)">
                <span class="w-2 h-2 shrink-0 rounded-full" style="background:${cnode ? getComputedStyle(cnode).fill : '#ccc'}"></span>
                <span class="min-w-0 flex-1 truncate text-kd-muted">Potongan ${k + 1}</span></div>`;
            });
          }
          return html;
        };
        const out = [];
        const seenGrp = new Set();
        for (let i = n - 1; i >= 0; i--) {
          const g = src[i].getAttribute(GRP);
          if (g && groups.get(g).length > 1) {
            if (seenGrp.has(g)) continue;
            seenGrp.add(g);
            const members = [...groups.get(g)].sort((a, b) => b - a);
            const open = lay.expanded.has(`g${g}`);
            out.push(`<div class="${rowCls}" data-lrow="g:${layEsc(g)}" draggable="true" style="padding-left:6px" title="Grup — seret untuk ubah urutan">
              <button type="button" data-lexp="g${layEsc(g)}" class="w-4 h-4 shrink-0 text-kd-muted text-[10px]" aria-label="Buka grup">${open ? '▾' : '▸'}</button>
              <span class="w-6 h-6 shrink-0 rounded border border-kd-line grid place-items-center text-[10px] text-kd-muted">⧉</span>
              <span class="min-w-0 flex-1 truncate font-semibold">Grup (${members.length} bentuk)</span></div>`);
            if (open) members.forEach((m) => out.push(shapeRow(m, 1)));
            continue;
          }
          out.push(shapeRow(i, 0));
        }
        layList().innerHTML = out.join('') || '<p class="px-3 py-4 text-kd-muted">Tidak ada bentuk.</p>';
        $('#kd-lay-count', el).textContent = `${n} bentuk`;
        laySelSync();
      }

      /** Tandai baris yang sedang terpilih di kanvas. */
      function laySelSync() {
        const list = layList();
        if (!lay.open || !list || !list.firstElementChild) return;
        const idx = new Set(pickedIndices());
        const src = currentItem() ? Cleanup.shapesOf(currentItem().node) : [];
        list.querySelectorAll('[data-lrow]').forEach((r) => {
          const [kind, a, b] = r.dataset.lrow.split(':');
          let sel = false;
          if (kind === 's') sel = idx.has(Number(a));
          else if (kind === 'p') sel = picked.has(`${a}:${b}`);
          else if (kind === 'g') sel = src.some((node, i) => node.getAttribute(GRP) === a && idx.has(i));
          r.classList.toggle('bg-kd-brand-light', sel);
          r.classList.toggle('text-kd-brand-dark', sel);
        });
      }

      /** Indeks bentuk yang diwakili sebuah baris. */
      function layIndices(key) {
        const [kind, a] = key.split(':');
        if (kind === 's' || kind === 'p') return [Number(a)];
        const src = Cleanup.shapesOf(currentItem().node);
        return src.map((node, i) => (node.getAttribute(GRP) === a ? i : -1)).filter((i) => i >= 0);
      }

      function layPick(key, additive) {
        if (!selecting()) toggleTf();
        const [kind, a, b] = key.split(':');
        const idx = layIndices(key);
        let keys;
        if (kind === 'p') {
          if (!iso || iso.index !== Number(a)) iso = { id: v.id, index: Number(a) };
          const part = parts.find((p) => p.key === `${a}:${b}`);
          keys = part ? withIslands([part]).map((p) => p.key) : [];
          hint('Mode isolasi: potongan dipilih dari panel Layer. Esc untuk keluar.');
        } else {
          if (iso) exitIso(true);
          keys = parts.filter((p) => idx.includes(p.index)).map((p) => p.key);
          if (!keys.length) return View.toast('Bentuk ini dikunci / disembunyikan — buka kuncinya dulu untuk memilih.', 'error');
        }
        if (!additive) picked.clear();
        const allIn = keys.length && keys.every((k) => picked.has(k));
        keys.forEach((k) => (additive && allIn ? picked.delete(k) : picked.add(k)));
        cyc = null;
        drawMarks();
        if (opts.tf) paintTf();
      }

      function layPeek(key) {
        if (!svg) return;
        if (!key) return peek(null);
        const idx = layIndices(key);
        peek(idx[0]);
        const g = svg.querySelector(':scope > g[data-kd-peek]');
        if (g && idx.length > 1) idx.slice(1).forEach((i) => parts.filter((p) => p.index === i).forEach((p) => {
          const c = p.hit.cloneNode(false);
          c.removeAttribute('style'); c.removeAttribute('data-part');
          c.setAttribute('fill', '#2563EB'); c.setAttribute('fill-opacity', '0.22'); c.setAttribute('stroke', '#2563EB'); c.setAttribute('stroke-width', '2.5');
          g.appendChild(c);
        }));
      }

      /** Seret baris: pindahkan bentuk tepat di depan ('up') / di belakang ('down') baris tujuan. */
      function layMove(fromKey, toKey, side) {
        const item = currentItem();
        if (!item || fromKey === toKey) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const fromIdx = layIndices(fromKey);
        const toIdx = layIndices(toKey);
        if (!fromIdx.length || !toIdx.length || toIdx.some((i) => fromIdx.includes(i))) return;
        let nodes = [];
        let changed = false;
        History.label('Ubah urutan layer');
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          nodes = fromIdx.map((i) => els[i]).filter(Boolean);
          // tujuan: di depan baris = di atas bentuk terdepan grup itu; di belakang = di bawah bentuk terbelakang
          const target = els[side === 'up' ? Math.max(...toIdx) : Math.min(...toIdx)];
          const before = Cleanup.shapesOf(item.node);
          Layers.placeMany(item.node, nodes, target, side);
          const after = Cleanup.shapesOf(item.node);
          changed = before.some((nd, i) => nd !== after[i]);
        });
        Cleanup.commit([item]);
        refresh();
        tfReselect(nodes);
        if (opts.tf) paintTf();
        if (!changed) View.toast('Urutan tidak berubah.');
      }

      function layMount() {
        const list = layList();
        if (!list) return;
        list.addEventListener('click', (e) => {
          const exp = e.target.closest('[data-lexp]');
          if (exp) { e.stopPropagation(); const k = exp.dataset.lexp; lay.expanded.has(k) ? lay.expanded.delete(k) : lay.expanded.add(k); return layRender(); }
          const item = currentItem();
          const src = item ? Cleanup.shapesOf(item.node) : [];
          const hb = e.target.closest('[data-lhide]');
          const lb = e.target.closest('[data-llock]');
          if (hb || lb) {
            e.stopPropagation();
            const node = src[Number((hb || lb).dataset[hb ? 'lhide' : 'llock'])];
            if (!node) return;
            const set = hb ? lay.hidden : lay.locked;
            set.has(node) ? set.delete(node) : set.add(node);
            const i = src.indexOf(node);
            parts.filter((p) => p.index === i).forEach((p) => picked.delete(p.key));
            return refresh();
          }
          const row = e.target.closest('[data-lrow]');
          if (row) layPick(row.dataset.lrow, e.shiftKey || e.ctrlKey || e.metaKey || opts.multi);
        });
        list.addEventListener('pointerover', (e) => {
          const row = e.target.closest('[data-lrow]');
          layPeek(row ? row.dataset.lrow : null);
        });
        list.addEventListener('pointerleave', () => layPeek(null));
        const mark = (row, side) => {
          list.querySelectorAll('.kd-lay-drop-up, .kd-lay-drop-down').forEach((r) => { r.classList.remove('kd-lay-drop-up', 'kd-lay-drop-down'); r.style.borderTopColor = ''; r.style.borderBottomColor = ''; });
          if (!row) return;
          row.classList.add(side === 'up' ? 'kd-lay-drop-up' : 'kd-lay-drop-down');
          row.style[side === 'up' ? 'borderTopColor' : 'borderBottomColor'] = '#2563EB';
        };
        list.addEventListener('dragstart', (e) => {
          const row = e.target.closest('[data-lrow]');
          if (!row || row.dataset.lrow.startsWith('p:')) { e.preventDefault(); return; }
          lay.drag = { key: row.dataset.lrow };
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/plain', row.dataset.lrow); } catch (err) { /* abaikan */ }
          row.style.opacity = '0.4';
        });
        list.addEventListener('dragover', (e) => {
          if (!lay.drag) return;
          const row = e.target.closest('[data-lrow]');
          if (!row || row.dataset.lrow.startsWith('p:')) return mark(null);
          e.preventDefault();
          const r = row.getBoundingClientRect();
          lay.drag.to = row.dataset.lrow;
          lay.drag.side = e.clientY < r.top + r.height / 2 ? 'up' : 'down';
          mark(row, lay.drag.side);
        });
        list.addEventListener('drop', (e) => {
          if (!lay.drag) return;
          e.preventDefault();
          const d = lay.drag;
          lay.drag = null;
          mark(null);
          if (d.to) layMove(d.key, d.to, d.side);
        });
        list.addEventListener('dragend', () => {
          lay.drag = null;
          mark(null);
          list.querySelectorAll('[data-lrow]').forEach((r) => { r.style.opacity = ''; });
        });
      }

      function peek(index) {
        if (!svg) return;
        let g = svg.querySelector(':scope > g[data-kd-peek]');
        if (!g) {
          g = svgEl(document, 'g', { 'pointer-events': 'none', 'data-kd-peek': '1' });
          svg.appendChild(g);
        }
        g.replaceChildren();
        if (index === null || index === undefined) return;
        parts.filter((p) => p.index === index).forEach((p) => {
          const c = p.hit.cloneNode(false);
          c.removeAttribute('style');
          c.removeAttribute('data-part');
          c.setAttribute('fill', '#2563EB');
          c.setAttribute('fill-opacity', '0.22');
          c.setAttribute('stroke', '#2563EB');
          c.setAttribute('stroke-width', '2.5');
          g.appendChild(c);
        });
      }

      function menuOutside(e) {
        if (menu && !menu.contains(e.target)) {
          layerMenuSkip = menu.dataset.kind === 'layer' && !!(e.target.closest && e.target.closest('[data-fl="layers"]'));
          closeMenu();
        }
      }

      function closeMenu() {
        if (menu) menu.remove();
        menu = null;
        document.removeEventListener('pointerdown', menuOutside, true);
        peek(null);
      }

      /** Tombol Bentuk bertumpuk: daftar di titik ketuk terakhir, atau di tengah bentuk terpilih paling atas. */
      function openStackAtLast() {
        let pt = lastPt;
        if (!pt || !stackAt(pt.x, pt.y).length) {
          const top = parts.filter((p) => picked.has(p.key)).sort((a, b) => b.index - a.index)[0];
          if (top) { const r = top.hit.getBoundingClientRect(); pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
        }
        if (!pt || !stackAt(pt.x, pt.y).length) return View.toast('Ketuk dulu area yang bertumpuk, lalu tekan tombol ini (atau tekan lama di kanvas).');
        openStackMenu(pt.x, pt.y);
      }

      function openStackMenu(x, y) {
        closeMenu();
        const stack = stackAt(x, y);
        if (!stack.length) return;
        const item = currentItem();
        const info = item ? shapeColors(item) : [];
        const nodes = artNodes();
        const rows = stack.map((p, k) => {
          const c = info[p.index] || {};
          const sw = c.fill || c.stroke || '';
          const g = nodes[p.index] && nodes[p.index].getAttribute(GRP);
          const whole = parts.filter((q) => q.index === p.index).every((q) => picked.has(q.key));
          const tag = [k === 0 ? 'paling atas' : k === stack.length - 1 && k ? 'paling bawah' : '', g ? 'grup' : ''].filter(Boolean).join(' · ');
          return `<div class="flex items-center gap-1.5 rounded-lg px-1.5 py-1 hover:bg-kd-surface" data-mi="${p.index}">
              <input type="checkbox" data-mchk="${p.index}" ${whole ? 'checked' : ''} class="w-5 h-5 shrink-0 accent-[#2563EB] cursor-pointer" aria-label="Tambah / kurangi Bentuk ${p.index + 1} dari pilihan" title="Tambah / kurangi dari pilihan">
              <button type="button" data-mpick="${p.index}" class="flex-1 min-w-0 flex items-center gap-2 text-left">
                <span class="w-4 h-4 rounded border border-kd-line shrink-0 ${sw ? '' : 'kd-checker'}" style="${sw ? `background:${sw}` : ''}"></span>
                <span class="truncate font-bold text-kd-ink">Bentuk ${p.index + 1}</span>
                ${tag ? `<span class="ml-auto shrink-0 text-[10px] text-kd-muted">${tag}</span>` : ''}
              </button>
            </div>`;
        }).join('');
        menu = document.createElement('div');
        menu.setAttribute('role', 'menu');
        menu.className = 'fixed z-[90] w-[250px] max-h-[60vh] overflow-y-auto rounded-xl border border-kd-line bg-white shadow-xl p-1.5 text-xs';
        menu.innerHTML = `<p class="px-1.5 pt-0.5 pb-1 text-[11px] font-bold text-kd-muted">${stack.length} bentuk di titik ini (atas → bawah)</p>${rows}
          <p class="px-1.5 pt-1 text-[10px] text-kd-muted">${opts.multi ? 'Pilih banyak aktif: ketuk nama / centang = tambah / kurangi' : 'Ketuk nama = pilih itu saja · centang = tambah ke pilihan (pilih beberapa sekaligus)'} · Esc / ketuk di luar = tutup</p>`;
        el.appendChild(menu);
        const r = menu.getBoundingClientRect();
        menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - r.width - 8))}px`;
        menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - r.height - 8))}px`;
        menu.addEventListener('pointerover', (e) => { const row = e.target.closest('[data-mi]'); peek(row ? Number(row.dataset.mi) : null); });
        menu.addEventListener('pointerleave', () => peek(null));
        menu.addEventListener('click', (e) => {
          const pk = e.target.closest('[data-mpick]');
          if (!pk) return;
          if (opts.multi) {
            const i2 = Number(pk.dataset.mpick);
            const all = parts.filter((q) => q.index === i2);
            const was = all.every((q) => picked.has(q.key));
            all.forEach((q) => (was ? picked.delete(q.key) : picked.add(q.key)));
            const c2 = menu.querySelector(`[data-mchk="${i2}"]`);
            if (c2) c2.checked = !was;
            return drawMarks();
          }
          picked.clear();
          selectShape(Number(pk.dataset.mpick));
          cyc = null;
          closeMenu();
          drawMarks();
        });
        menu.addEventListener('change', (e) => {
          const c = e.target.closest('[data-mchk]');
          if (!c) return;
          parts.filter((q) => q.index === Number(c.dataset.mchk)).forEach((q) => (c.checked ? picked.add(q.key) : picked.delete(q.key)));
          drawMarks();
        });
        setTimeout(() => { if (menu) document.addEventListener('pointerdown', menuOutside, true); }, 0);
      }

      /** Bar pilih: tombol isi / garis / duplikat / grup / seleksi kotak sesuai pilihan sekarang. */
      function paintSelExtras(item) {
        if (!el) return;
        const idx = pickedIndices();
        const mqb = $('[data-ins="mq"]', el);
        if (mqb) { mqb.className = `${btn} ${mq.on && mq.shape === 'kotak' ? on : off}`; mqb.setAttribute('aria-pressed', String(mq.on && mq.shape === 'kotak')); }
        const lab = $('[data-ins="lasso"]', el);
        if (lab) { lab.className = `${btn} ${mq.on && mq.shape === 'lasso' ? on : off}`; lab.setAttribute('aria-pressed', String(mq.on && mq.shape === 'lasso')); }
        const ml = $('[data-mqlabel]', el);
        if (ml) ml.textContent = mq.shape === 'lasso' ? 'Di dalam lasso' : 'Di dalam kotak';
        const mqm = $('#kd-ins-mqmode', el);
        if (mqm) {
          mqm.classList.toggle('hidden', !mq.on);
          [['mqdalam', 'dalam'], ['mqsentuh', 'sentuh']].forEach(([k, m]) => {
            const b2 = $(`[data-ins="${k}"]`, mqm);
            if (b2) { b2.className = `${btn} ${mq.mode === m ? on : off}`; b2.setAttribute('aria-pressed', String(mq.mode === m)); }
          });
        }
        const nodes = artNodes();
        const gb = $('[data-ins="grp"]', el);
        if (gb) gb.disabled = idx.length < 2;
        const ub = $('[data-ins="ungrp"]', el);
        if (ub) ub.classList.toggle('hidden', !idx.some((i) => nodes[i] && nodes[i].hasAttribute(GRP)));
        const fb = $('[data-ins="pfilloff"]', el), sbtn = $('[data-ins="pstrokeoff"]', el), dup = $('[data-ins="pdup"]', el), row = $('#kd-ins-offrow', el);
        if (!fb || !sbtn || !dup || !row) return;
        dup.disabled = !picked.size;
        const st = opts.pick && item && idx.length ? paintStates(item, idx) : [];
        const set = (b, kind, word) => {
          const lit = st.filter((x) => x[kind] && !x[kind + 'Off']).length, dark = st.filter((x) => x[kind + 'Off']).length;
          b.disabled = !lit && !dark;
          const offMode = lit || !dark;
          b.innerHTML = `${icon(offMode ? 'eyeSlash' : 'eye', 'w-4 h-4')}<span>${offMode ? 'Matikan' : 'Nyalakan'} ${word}</span>`;
        };
        set(fb, 'fill', 'isi');
        set(sbtn, 'stroke', 'garis');
        const offN = st.filter((x) => x.fillOff || x.strokeOff).length;
        row.classList.toggle('hidden', !offN);
        row.innerHTML = offN ? `<div class="flex flex-wrap items-center gap-1.5 text-[11px] text-kd-muted">
            <span class="min-w-0 flex-1">${offN} bentuk terpilih punya isi / garis yang dimatikan — warnanya tersimpan & bisa dinyalakan lagi.</span>
            <button type="button" data-ins="ppurge" class="${btn} border-kd-line bg-white text-kd-danger hover:bg-rose-50" title="Buang isi / garis yang dimatikan dari file (bisa diurungkan dengan Ctrl+Z)">${icon('trash', 'w-4 h-4')}Hapus permanen</button>
          </div>` : '';
      }

      /** Gambar ulang ikon yang sedang dibuka, zoom & posisi dipertahankan. */
      function refresh() {
        if (!isOpen() || !v) return;
        const keep = { s: v.s, cx: v.cx, cy: v.cy, fitted: v.fitted };
        if (!list().some((it) => it.id === v.id)) return close();
        show(v.id);
        if (!keep.fitted) {
          Object.assign(v, keep);
          update();
        }
      }

      function paintPickbar() {
        if (!el) return;
        $('#kd-ins-selbar', el).classList.toggle('hidden', !selecting());
        $('#kd-ins-pickbar', el).classList.toggle('hidden', !opts.pick);
        paintTfStyle();
        const multi = $('[data-ins="multi"]', el);
        multi.className = `${btn} ${opts.multi ? on : off}`;
        multi.setAttribute('aria-pressed', String(opts.multi));
        const stkbar = $('#kd-ins-stkbar', el);
        stkbar.classList.toggle('hidden', !opts.stk);
        if (opts.stk) {
          const chosen = [...new Set(parts.filter((part) => picked.has(part.key)).map((part) => part.index))];
          StrokeEdit.renderInspect(stkbar, currentItem(), chosen);
          paintStrokeDel(stkbar, chosen);
          if (tfSelection().some((x) => x.subs) && !stkbar.querySelector('[data-ins="psep"]')) {
            stkbar.insertAdjacentHTML('afterbegin', `<div class="mb-2 rounded-md bg-amber-50 border border-amber-200 px-2 py-1.5 text-[11px] text-amber-800">Yang terpilih adalah <b>potongan</b> dari bentuk gabungan — pengaturan garis berlaku ke seluruh bentuknya. <button type="button" data-ins="psep" class="mt-1 w-full h-7 rounded-md bg-white border border-amber-300 font-bold text-amber-800 hover:bg-amber-100">Pisahkan potongan agar garisnya sendiri</button></div>`);
          }
        }
        const item = currentItem();
        const del = $('[data-ins="delete"]', el);
        del.disabled = !picked.size;
        del.lastElementChild.textContent = picked.size > 1 ? `Hapus ${picked.size}` : 'Hapus';
        $('[data-ins="pcolor"]', el).disabled = !picked.size;
        $('[data-ins="pstroke"]', el).disabled = !picked.size;
        paintSelExtras(item);
        const idx = pickedIndices();
        const strokeIdx = item ? new Set(Outline.scan(item).filter((x) => !x.marker).map((x) => x.index)) : new Set();
        const fillable = idx.filter((i) => strokeIdx.has(i)).length;
        const pfill = $('[data-ins="pfill"]', el);
        pfill.classList.toggle('hidden', !fillable);
        pfill.lastElementChild.textContent = `Garis → fill (${fillable})`;
        pfill.disabled = Outline.busy();
        // Panel warna bagian terpilih
        const pc = $('#kd-ins-pcolor', el);
        const showColor = opts.pick && opts.pcolor && picked.size && item;
        pc.classList.toggle('hidden', !showColor);
        setOnEl($('[data-ins="pcolor"]', el), !!showColor);
        if (showColor) {
          const info = shapeColors(item);
          const used = [...new Set(info.flatMap((x) => [x.fill, x.stroke]).filter(Boolean))];
          const cur = [...new Set(idx.map((i) => info[i] && (info[i].hasFill ? info[i].fill : info[i].stroke)).filter(Boolean))];
          const now = cur.length === 1 ? cur[0] : '#000000';
          pc.innerHTML = `
            <div class="flex flex-wrap items-center gap-1.5">
              <label class="relative w-8 h-8 shrink-0 rounded-lg border border-kd-line cursor-pointer overflow-hidden ${cur.length === 1 ? '' : 'kd-checker'}" style="${cur.length === 1 ? `background:${now}` : ''}" title="Pilih warna">
                <input type="color" data-pcolor value="${now}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Warna bagian terpilih">
              </label>
              <input type="text" data-phex value="${cur.length === 1 ? now.toUpperCase() : ''}" placeholder="Campur" maxlength="7" spellcheck="false" aria-label="Kode warna" class="w-[92px] h-8 rounded-md border border-kd-line px-2 text-xs font-mono font-semibold uppercase outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20">
              <span class="text-[11px] text-kd-muted">Warna di ikon ini:</span>
              ${used.map((h) => `<button type="button" data-ins="swatch" data-hex="${h}" class="w-7 h-7 rounded-full border-2 ${cur.length === 1 && cur[0] === h ? 'border-kd-brand' : 'border-kd-line'}" style="background:${h}" title="${h.toUpperCase()}" aria-label="Pakai ${h.toUpperCase()}"></button>`).join('')}
            </div>
            ${(() => {
              const sini = new Set(used.map((h) => h.toLowerCase()));
              const lain = warnaIkonLain(item).filter((c) => !sini.has(c.hex)).slice(0, 24);
              return lain.length ? `
            <div class="mt-2 pt-2 border-t border-kd-line/70">
              <div class="text-[11px] text-kd-muted mb-1">Warna di ikon lain <span class="font-semibold">(rekomendasi agar seragam)</span>:</div>
              <div class="flex flex-wrap items-center gap-1.5">
                ${lain.map((c) => `<button type="button" data-ins="swatch" data-hex="${c.hex}" class="relative w-7 h-7 rounded-full border-2 ${cur.length === 1 && cur[0].toLowerCase() === c.hex ? 'border-kd-brand' : 'border-kd-line'}" style="background:${c.hex}" title="${c.hex.toUpperCase()} · dipakai di ${c.n} ikon lain" aria-label="Pakai ${c.hex.toUpperCase()} (dipakai di ${c.n} ikon lain)"><span class="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-white border border-kd-line text-[8px] leading-[12px] font-bold text-kd-ink text-center">${c.n}</span></button>`).join('')}
              </div>
            </div>` : '';
            })()}
            <p class="mt-1 text-[11px] text-kd-muted" title="Warna berlaku ke seluruh bentuk (garis putus merah = bagian lain dari bentuk yang sama). Bentuk tanpa isi diganti warna garisnya."><span class="kd-info">i</span> Berlaku ke seluruh bentuk</p>`;
        }
        const tip = 'Ketuk bagian ikon untuk memilih. Aktifkan "Pilih banyak" untuk memilih beberapa (di laptop bisa Shift+klik). Pilih 2+ bentuk lalu buka Shape builder untuk memotong bentuk itu saja.';
        $('#kd-ins-pickhint', el).title = $('#kd-ins-pickhint', el).textContent = picked.size
          ? `${picked.size} bagian dipilih (merah).${opts.multi ? ' Ketuk lagi untuk menambah / mengurangi.' : ' Aktifkan "Pilih banyak" untuk menambah.'}`
          : (opts.pick ? tip + ' Titik kecil bisa diketuk langsung.' : tip);
        const clean = $('[data-ins="clean"]', el);
        const n = item ? Cleanup.count(item) : 0;
        clean.classList.toggle('hidden', !n);
        clean.innerHTML = n ? `${icon('check', 'w-4 h-4')}Bersihkan ${n} titik liar` : '';
        const cleanl = $('[data-ins="cleanl"]', el);
        const nl = item ? Cleanup.countLines(item) : 0;
        cleanl.classList.toggle('hidden', !nl);
        cleanl.innerHTML = nl ? `${icon('check', 'w-4 h-4')}Bersihkan ${nl} garis liar` : '';
        const cjoin = $('[data-ins="cjoin"]', el);
        const jp = item ? joinPlan(item) : null;
        const gaps = jp ? jp.joins + jp.closes : 0;
        cjoin.classList.toggle('hidden', !jp || !jp.changes.length);
        cjoin.innerHTML = jp && jp.changes.length ? `${icon('check', 'w-4 h-4')}${gaps ? `Sambung ${gaps} garis terbuka` : `Rapikan ${jp.dups} titik bertumpuk`}` : '';
        const stroke = $('[data-ins="stroke"]', el);
        const lines = item ? Outline.count(item) : 0;
        stroke.classList.toggle('hidden', !lines);
        stroke.innerHTML = lines ? `${icon('outline', 'w-4 h-4')}Garis → fill (${lines})` : '';
        stroke.disabled = Outline.busy();
        stroke.classList.toggle('opacity-50', Outline.busy());
        $('[data-ins="frame"]', el).classList.toggle('hidden', !(item && Frame.oversized(item)));
        $('[data-ins="flat"]', el).classList.toggle('hidden', !(item && Flatten.needs(item)));
        paintTf();
        paintPanel();
      }

      /* ---------- edit titik anchor: pindah (dengan snapping), tambah, hapus ---------- */

      const EDIT_GEOM = ['x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points', 'pathLength'];
      const ed = {
        index: null,     // urutan bentuk yang diedit (Cleanup.shapesOf)
        subs: null,      // [{ nodes: [{ x, y, hi, ho }], closed }] koordinat lokal bentuk
        sel: new Set(),  // "sub:node" titik terpilih
        m: null,         // matriks lokal bentuk → koordinat tampilan
        inv: null,
        layer: null,
        snap: true,
        add: false,
        lasso: false,     // alat lasso aktif (Q)
        lassoDrag: null,  // { id, pts: [[x, y]], mode: new | add | sub } koordinat tampilan
        drag: null,
        guides: null,
        hover: null,      // segmen di bawah kursor (titik tengah bayangan)
        modes: new Map(), // mirroring yang dipilih per titik ("sub:node" → none | angle | full)
        radius: null,     // sesi corner radius: { base, keys, value, max }
        tool: null,       // alat lanjutan: bend | cut | erase | paint (seperti Figma)
        toolDrag: null
      };
      const coarse = () => !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
      const bezAt = (a, b, t) => {
        const p0 = a, p1 = a.ho || a, p2 = b.hi || b, p3 = b, u = 1 - t;
        return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y };
      };
      /** Segmen bentuk yang diedit: [{ si, k, a, b }] (termasuk segmen penutup). */
      function segments() {
        const out = [];
        (ed.subs || []).forEach((sp, si) => {
          const n = sp.nodes;
          const count = sp.closed ? n.length : n.length - 1;
          for (let k = 0; k < count; k++) out.push({ si, k, a: n[k], b: n[(k + 1) % n.length] });
        });
        return out;
      }
      /** Belah segmen k di t tanpa mengubah bentuk; kembalikan urutan titik baru. */
      function splitSeg(si, k, t) {
        const n = ed.subs[si].nodes, a = n[k], b = n[(k + 1) % n.length];
        const lerp = (p, q) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
        let mid;
        if (a.ho || b.hi) {
          const p0 = a, p1 = a.ho || a, p2 = b.hi || b, p3 = b;
          const p01 = lerp(p0, p1), p12 = lerp(p1, p2), p23 = lerp(p2, p3), p012 = lerp(p01, p12), p123 = lerp(p12, p23), m = lerp(p012, p123);
          a.ho = p01; b.hi = p23;
          mid = { x: m.x, y: m.y, hi: p012, ho: p123 };
        } else {
          mid = { ...lerp(a, b), hi: null, ho: null };
        }
        n.splice(k + 1, 0, mid);
        return k + 1;
      }
      /** Titik tengah bayangan yang tampil: hover (laptop) atau semua segmen panjang (HP). */
      function ghosts() {
        if (!ed.subs || !v) return [];
        const list = coarse() ? segments() : (ed.hover ? segments().filter((g) => g.si === ed.hover.si && g.k === ed.hover.k) : []);
        return list.map((g) => {
          const m = toView(bezAt(g.a, g.b, 0.5));
          const pa = toView(g.a), pb = toView(g.b);
          return { ...g, m, len: Math.hypot(pa.x - pb.x, pa.y - pb.y) * v.s };
        }).filter((g) => g.len >= 24);
      }
      /** Mirroring titik: none (bebas) | angle (segaris) | full (segaris & sama panjang). */
      function mirrorOf(key) {
        if (ed.modes.has(key)) return ed.modes.get(key);
        const [si, ni] = key.split(':').map(Number);
        const n = ed.subs && ed.subs[si] && ed.subs[si].nodes[ni];
        if (!n || !n.hi || !n.ho) return 'none';
        const ax = n.hi.x - n.x, ay = n.hi.y - n.y, bx = n.ho.x - n.x, by = n.ho.y - n.y;
        const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
        if (!la || !lb) return 'none';
        const cross = Math.abs(ax * by - ay * bx) / (la * lb), dot = (ax * bx + ay * by) / (la * lb);
        if (cross > 0.01 || dot > 0) return 'none';
        return Math.abs(la - lb) / Math.max(la, lb) < 0.01 ? 'full' : 'angle';
      }

      /** Path SVG → simpul anchor + handle (busur & kuadratik diubah jadi kubik yang setara). */
      function parsePath(d) {
        const src = String(d || '');
        const NUMRE = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
        const ARGN = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
        const subs = [];
        let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '', cur = null, lastC = null, lastQ = null;
        const skip = () => { while (i < src.length && /[\s,]/.test(src[i])) i++; };
        const num = () => { skip(); NUMRE.lastIndex = i; const m = NUMRE.exec(src); if (!m) return null; i = NUMRE.lastIndex; return Number(m[0]); };
        const flag = () => { skip(); return src[i] === '0' || src[i] === '1' ? Number(src[i++]) : null; };
        const start = (px, py) => { cur = { nodes: [{ x: px, y: py, hi: null, ho: null }], closed: false }; subs.push(cur); };
        const ensure = () => { if (!cur || cur.closed) start(x, y); };
        const line = (px, py) => { ensure(); cur.nodes.push({ x: px, y: py, hi: null, ho: null }); };
        const cubic = (c1x, c1y, c2x, c2y, px, py) => {
          ensure();
          cur.nodes[cur.nodes.length - 1].ho = { x: c1x, y: c1y };
          cur.nodes.push({ x: px, y: py, hi: { x: c2x, y: c2y }, ho: null });
        };
        while (i < src.length) {
          skip();
          if (i >= src.length) break;
          let explicit = false;
          if (/[a-z]/i.test(src[i])) { cmd = src[i++]; explicit = true; } else if (!cmd) break;
          const C = cmd.toUpperCase(), rel = cmd !== C;
          if (C === 'Z') {
            if (!explicit) break;
            if (cur && !cur.closed) {
              const n = cur.nodes, a = n[n.length - 1], b = n[0];
              if (n.length > 1 && Math.hypot(a.x - b.x, a.y - b.y) < 1e-6) { b.hi = a.hi; n.pop(); }
              cur.closed = true;
            }
            x = sx; y = sy; lastC = lastQ = null;
            continue;
          }
          const n = ARGN[C];
          if (n === undefined) break;
          const val = [];
          for (let k = 0; k < n; k++) {
            const next = C === 'A' && (k === 3 || k === 4) ? flag() : num();
            if (next === null) break;
            val.push(next);
          }
          if (val.length < n) break;
          const ox = rel ? x : 0, oy = rel ? y : 0;
          if (C === 'M') {
            x = ox + val[0]; y = oy + val[1]; sx = x; sy = y;
            start(x, y);
            cmd = rel ? 'l' : 'L';
            lastC = lastQ = null;
            continue;
          }
          if (C === 'L' || C === 'H' || C === 'V') {
            if (C === 'L') { x = ox + val[0]; y = oy + val[1]; } else if (C === 'H') x = (rel ? x : 0) + val[0]; else y = (rel ? y : 0) + val[0];
            line(x, y);
            lastC = lastQ = null;
          } else if (C === 'C' || C === 'S') {
            let c1x, c1y;
            if (C === 'C') { c1x = ox + val[0]; c1y = oy + val[1]; } else { c1x = lastC ? 2 * x - lastC[0] : x; c1y = lastC ? 2 * y - lastC[1] : y; }
            const o = C === 'C' ? 2 : 0;
            const c2x = ox + val[o], c2y = oy + val[o + 1], px = ox + val[o + 2], py = oy + val[o + 3];
            cubic(c1x, c1y, c2x, c2y, px, py);
            lastC = [c2x, c2y]; lastQ = null; x = px; y = py;
          } else if (C === 'Q' || C === 'T') {
            let qx, qy;
            if (C === 'Q') { qx = ox + val[0]; qy = oy + val[1]; } else { qx = lastQ ? 2 * x - lastQ[0] : x; qy = lastQ ? 2 * y - lastQ[1] : y; }
            const o = C === 'Q' ? 2 : 0;
            const px = ox + val[o], py = oy + val[o + 1];
            cubic(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), px + 2 / 3 * (qx - px), py + 2 / 3 * (qy - py), px, py);
            lastQ = [qx, qy]; lastC = null; x = px; y = py;
          } else if (C === 'A') {
            const px = ox + val[5], py = oy + val[6];
            arcToCubic(x, y, val[0], val[1], val[2], val[3], val[4], px, py).forEach((c) => cubic(...c));
            if (!arcToCubic.used) line(px, py);
            x = px; y = py; lastC = lastQ = null;
          }
        }
        return subs;
      }

      /** Busur SVG → daftar kurva kubik [c1x, c1y, c2x, c2y, x, y] (rumus implementasi SVG F.6). */
      function arcToCubic(x1, y1, rx, ry, angle, large, sweep, x2, y2) {
        arcToCubic.used = false;
        rx = Math.abs(rx); ry = Math.abs(ry);
        if (!rx || !ry || (x1 === x2 && y1 === y2)) return [];
        arcToCubic.used = true;
        const phi = angle * Math.PI / 180, cos = Math.cos(phi), sin = Math.sin(phi);
        const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
        const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
        const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
        if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
        const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
        const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
        let k = Math.sqrt(Math.max(0, num / den));
        if (large === sweep) k = -k;
        const cxp = k * rx * y1p / ry, cyp = -k * ry * x1p / rx;
        const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
        const ang = (ux, uy, vx, vy) => {
          const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
          return a;
        };
        const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
        let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
        if (!sweep && dt > 0) dt -= 2 * Math.PI;
        if (sweep && dt < 0) dt += 2 * Math.PI;
        const segs = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2)));
        const step = dt / segs, kappa = 4 / 3 * Math.tan(step / 4);
        const pt = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
        const dv = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
        const out = [];
        for (let s = 0; s < segs; s++) {
          const a = t1 + s * step, b = a + step;
          const p0 = pt(a), p1 = s === segs - 1 ? [x2, y2] : pt(b), d0 = dv(a), d1 = dv(b);
          out.push([p0[0] + kappa * d0[0], p0[1] + kappa * d0[1], p1[0] - kappa * d1[0], p1[1] - kappa * d1[1], p1[0], p1[1]]);
        }
        return out;
      }

      /** Simpul → path SVG (absolut, garis lurus & kubik). */
      function pathOf(subs) {
        const f = (n) => round(n, 3);
        const pt = (p) => `${f(p.x)} ${f(p.y)}`;
        const seg = (a, b) => (a.ho || b.hi ? `C${pt(a.ho || a)} ${pt(b.hi || b)} ${pt(b)}` : `L${pt(b)}`);
        return subs.map((sp) => {
          const n = sp.nodes;
          let s = `M${pt(n[0])}`;
          for (let k = 1; k < n.length; k++) s += seg(n[k - 1], n[k]);
          if (sp.closed) {
            if (n.length > 1 && (n[n.length - 1].ho || n[0].hi)) s += seg(n[n.length - 1], n[0]);
            s += 'Z';
          }
          return s;
        }).join('');
      }

      const edKey = (si, ni) => `${si}:${ni}`;
      const toView = (p) => { const q = new DOMPoint(p.x, p.y).matrixTransform(ed.m); return { x: q.x, y: q.y }; };
      const toLocal = (p) => { const q = new DOMPoint(p.x, p.y).matrixTransform(ed.inv); return { x: q.x, y: q.y }; };
      const viewPoint = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const sourceShape = () => { const item = currentItem(); return item && ed.index !== null ? Cleanup.shapesOf(item.node)[ed.index] : null; };
      const artShape = () => { const inner = v && v.art && v.art.firstElementChild; return inner && ed.index !== null ? Cleanup.shapesOf(inner)[ed.index] : null; };

      /** Mulai / muat ulang edit bentuk ke-index (setelah simpan, urungkan, atau pindah zoom). */
      function editLoad(index, keepSel) {
        const prevIndex = ed.index;
        ed.index = index;
        if (prevIndex !== index) { endRadius(); ed.modes.clear(); }
        const src = sourceShape();
        const node = artShape();
        if (!src || !node || !svg.getScreenCTM() || !node.getScreenCTM()) { ed.index = null; ed.subs = null; ed.sel.clear(); return drawEdit(); }
        const shape = (subs) => (subs ? subs.map((sp) => sp.nodes.length).join(',') : '');
        const before = keepSel && prevIndex === index ? shape(ed.subs) : null;
        ed.subs = parsePath(src.localName === 'path' ? src.getAttribute('d') : Outline.geometry(src));
        if (before !== null && before !== shape(ed.subs)) { keepSel = false; ed.modes.clear(); } // jumlah titik berubah (mis. diurungkan) → pilihan lama tidak berlaku
        ed.m = svg.getScreenCTM().inverse().multiply(node.getScreenCTM());
        ed.inv = ed.m.inverse();
        if (!keepSel) ed.sel.clear();
        [...ed.sel].forEach((k) => { const [si, ni] = k.split(':').map(Number); if (!ed.subs[si] || !ed.subs[si].nodes[ni]) ed.sel.delete(k); });
        drawEdit();
      }

      /** Gambar garis bentuk, titik anchor, handle kurva titik terpilih, tanda snap & garis bantu. */
      function drawEdit() {
        if (!ed.layer) return;
        if (!opts.edit || !ed.subs || !v) return ed.layer.replaceChildren();
        const r = 4.5 / v.s, hr = 3.5 / v.s;
        const out = [`<path d="${pathOf(ed.subs)}" transform="matrix(${ed.m.a} ${ed.m.b} ${ed.m.c} ${ed.m.d} ${ed.m.e} ${ed.m.f})" fill="none" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`];
        const handles = [];
        const boxes = [];
        const lz = ed.lassoDrag && ed.lassoDrag.moved ? ed.lassoDrag : null;
        const pending = lz ? new Set(lassoKeys(lz.pts)) : null;
        if (lz) out.push(`<path d="M${lz.pts.map((q) => `${q[0]} ${q[1]}`).join('L')}Z" fill="#2563EB" fill-opacity="0.08" stroke="#2563EB" stroke-width="1.25" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`);
        ed.subs.forEach((sp, si) => sp.nodes.forEach((n, ni) => {
          const p = toView(n);
          const key = edKey(si, ni);
          const on = !pending ? ed.sel.has(key)
            : lz.mode === 'sub' ? ed.sel.has(key) && !pending.has(key)
              : pending.has(key) || (lz.mode === 'add' && ed.sel.has(key));
          if (on) ['hi', 'ho'].forEach((h) => {
            if (!n[h]) return;
            const q = toView(n[h]);
            handles.push(`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#2563EB" stroke-width="1" vector-effect="non-scaling-stroke"/><circle cx="${q.x}" cy="${q.y}" r="${hr}" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
          });
          boxes.push(`<rect x="${p.x - r}" y="${p.y - r}" width="${2 * r}" height="${2 * r}" fill="${on ? '#2563EB' : '#FFFFFF'}" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
        }));
        ghosts().forEach((g) => {
          boxes.unshift(`<circle cx="${g.m.x}" cy="${g.m.y}" r="${3.5 / v.s}" fill="#FFFFFF" fill-opacity="0.85" stroke="#2563EB" stroke-width="1.25" stroke-dasharray="2 1.5" vector-effect="non-scaling-stroke"/>`);
        });
        if (ed.guides) {
          const big = 1e5;
          ed.guides.lines.forEach((g) => out.push(g.axis === 'x'
            ? `<line x1="${g.v}" y1="${-big}" x2="${g.v}" y2="${big}" stroke="#E11D84" stroke-width="1" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`
            : `<line x1="${-big}" y1="${g.v}" x2="${big}" y2="${g.v}" stroke="#E11D84" stroke-width="1" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`));
          if (ed.guides.point) out.push(`<circle cx="${ed.guides.point.x}" cy="${ed.guides.point.y}" r="${8 / v.s}" fill="none" stroke="#E11D84" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
        }
        ed.layer.innerHTML = out.join('') + handles.join('') + boxes.join('') + symArrows();
      }

      /** Kursor di atas salah satu dari 2 titik terpilih (untuk petunjuk panah Alt / Option). */
      function symHover(e) {
        const prevHot = ed.symHot, prevAlt = ed.symAlt;
        ed.symAlt = e.altKey;
        let hot = null;
        if (ed.sel.size === 2 && !ed.drag) {
          const h = editHit(viewPoint(e));
          if (h && h.type === 'anchor' && ed.sel.has(h.key)) hot = h.key;
        }
        ed.symHot = hot;
        if (prevHot !== hot || (hot && prevAlt !== ed.symAlt)) drawEdit();
      }

      /** Panah dua arah di kedua titik (searah garis penghubung): tanda geser simetris. */
      function symArrows() {
        const active = ed.sel.size === 2 && ((ed.drag && ed.drag.sym) || (!ed.drag && (ed.sym || (ed.symHot && ed.symAlt && ed.sel.has(ed.symHot)))));
        if (!active) return '';
        const pts = [...ed.sel].map((k) => { const [si, ni] = k.split(':').map(Number); const n = ed.subs[si] && ed.subs[si].nodes[ni]; return n ? toView(n) : null; });
        if (pts.some((q) => !q)) return '';
        const [a, b] = pts;
        let ux = b.x - a.x, uy = b.y - a.y;
        const l = Math.hypot(ux, uy);
        if (l < 1e-9) { ux = 1; uy = 0; } else { ux /= l; uy /= l; }
        const k = 1 / v.s, ang = Math.atan2(uy, ux) * 180 / Math.PI;
        const DOUBLE = 'M-10 0L-5 -5L-5 -2L5 -2L5 -5L10 0L5 5L5 2L-5 2L-5 5Z';
        const guide = ed.drag && ed.drag.sym
          ? `<line x1="${a.x - ux * 1e4}" y1="${a.y - uy * 1e4}" x2="${b.x + ux * 1e4}" y2="${b.y + uy * 1e4}" stroke="#2563EB" stroke-width="1" stroke-dasharray="5 4" opacity=".6" vector-effect="non-scaling-stroke"/>` : '';
        return guide + [[a, -1], [b, 1]].map(([q, sgn]) => {
          const o = { x: q.x + ux * sgn * 20 * k, y: q.y + uy * sgn * 20 * k };
          return `<g transform="translate(${o.x} ${o.y}) rotate(${ang}) scale(${k})"><path d="${DOUBLE}" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/></g>`;
        }).join('');
      }

      /** Bagian ikon (lapisan klik) di bawah pointer. */
      function partAt(x, y) {
        return partUnder(x, y);
      }

      /** Titik anchor / handle terdekat dari pointer (dalam radius 12 px layar). */
      function editHit(p) {
        if (!ed.subs) return null;
        const lim = 12 / v.s;
        let best = null, bestD = lim;
        ed.subs.forEach((sp, si) => sp.nodes.forEach((n, ni) => {
          const key = edKey(si, ni);
          const test = (q, type) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bestD) { bestD = d; best = { type, si, ni, key }; } };
          if (ed.sel.has(key)) ['hi', 'ho'].forEach((h) => { if (n[h]) test(toView(n[h]), h); });
          test(toView(n), 'anchor');
        }));
        if (!best) {
          let bd = 10 / v.s;
          ghosts().forEach((g) => { const d = Math.hypot(g.m.x - p.x, g.m.y - p.y); if (d < bd) { bd = d; best = { type: 'mid', si: g.si, k: g.k }; } });
        }
        return best;
      }

      /** Snap posisi tampilan: anchor lain (8 px) lalu garis sejajar (5 px). */
      function snapPoint(p, skip) {
        ed.guides = null;
        if (!ed.snap || (ed.drag && ed.drag.alt)) return p;
        const cand = ed.drag.cands;
        const lim = 8 / v.s;
        let best = null, bestD = lim;
        cand.forEach((q) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bestD) { bestD = d; best = q; } });
        if (best) {
          ed.guides = { point: { x: best[0], y: best[1] }, lines: [] };
          return { x: best[0], y: best[1] };
        }
        // Lalu garis bentuk mana pun (6 px): titik menempel tepat di garis / kurva terdekat
        const onLine = snapToSegments(p, ed.drag.segs, 6 / v.s);
        if (onLine) {
          ed.guides = { point: onLine, lines: [] };
          return onLine;
        }
        const al = 5 / v.s;
        let gx = null, gy = null, dx = al, dy = al;
        cand.forEach((q) => {
          if (Math.abs(q[0] - p.x) < dx) { dx = Math.abs(q[0] - p.x); gx = q[0]; }
          if (Math.abs(q[1] - p.y) < dy) { dy = Math.abs(q[1] - p.y); gy = q[1]; }
        });
        const lines = [];
        const out = { x: p.x, y: p.y };
        if (gx !== null) { out.x = gx; lines.push({ axis: 'x', v: gx }); }
        if (gy !== null) { out.y = gy; lines.push({ axis: 'y', v: gy }); }
        if (lines.length) ed.guides = { point: null, lines };
        return out;
      }

      /**
       * Segmen garis semua bentuk (koordinat tampilan) untuk snap ke garis. Bentuk yang sedang diedit memakai
       * titik terbarunya; segmen yang ikut bergeser (menempel ke titik yang diseret) tidak dihitung.
       */
      function snapSegments(own) {
        const segs = [];
        const add = (subs, map, skip) => subs.forEach((sp, si) => {
          const n = sp.nodes;
          const count = sp.closed ? n.length : n.length - 1;
          for (let k = 0; k < count; k++) {
            const k2 = (k + 1) % n.length;
            if (skip && skip(si, k, k2)) continue;
            const a = n[k], b = n[k2];
            const P = [map(a), map(a.ho || a), map(b.hi || b), map(b)];
            const xs = P.map((q) => q.x), ys = P.map((q) => q.y);
            segs.push({ P, line: !a.ho && !b.hi, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
          }
        });
        if (ed.subs) add(ed.subs, toView, (si, k, k2) => own.has(edKey(si, k)) || own.has(edKey(si, k2)));
        const inner = v && v.art && v.art.firstElementChild;
        const inv = svg.getScreenCTM() ? svg.getScreenCTM().inverse() : null;
        if (!inner || !inv) return segs;
        Cleanup.shapesOf(inner).forEach((node, index) => {
          if (index === ed.index) return;
          const ctm = node.getScreenCTM();
          if (!ctm) return;
          let subs = null;
          try { subs = parsePath(node.localName === 'path' ? node.getAttribute('d') : Outline.geometry(node)); } catch (err) { return; }
          if (!subs || !subs.length) return;
          const m = inv.multiply(ctm);
          add(subs, (q) => ({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }));
        });
        return segs;
      }

      /** Titik terdekat pada segmen-segmen (dalam batas lim, koordinat tampilan); null bila tidak ada. */
      function snapToSegments(p, segs, lim) {
        if (!segs || !segs.length) return null;
        let best = null, bestD = lim;
        const at = (P, t) => {
          const u = 1 - t;
          return { x: u * u * u * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t * t * t * P[3].x, y: u * u * u * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t * t * t * P[3].y };
        };
        segs.forEach((s) => {
          if (p.x < s.x0 - bestD || p.x > s.x1 + bestD || p.y < s.y0 - bestD || p.y > s.y1 + bestD) return;
          let q;
          if (s.line) {
            const a = s.P[0], b = s.P[3], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
            const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
            q = { x: a.x + dx * t, y: a.y + dy * t };
          } else {
            let bt = 0, bd = Infinity;
            for (let i = 0; i <= 24; i++) { const c = at(s.P, i / 24); const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; bt = i / 24; } }
            let step = 1 / 24;
            for (let r = 0; r < 12; r++) {
              step /= 2;
              [bt - step, bt + step].forEach((t) => { if (t < 0 || t > 1) return; const c = at(s.P, t); const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; bt = t; } });
            }
            q = at(s.P, bt);
          }
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < bestD) { bestD = d; best = q; }
        });
        return best;
      }

      /** Perbarui gambar bentuk di kanvas Periksa detail selama menyeret (belum disimpan). */
      function editPreview() {
        let node = artShape();
        if (!node) return;
        if (node.localName !== 'path') {
          const p = node.ownerDocument.createElementNS(SVG_NS, 'path');
          [...node.attributes].forEach((a) => { if (!EDIT_GEOM.includes(a.name)) p.setAttribute(a.name, a.value); });
          node.replaceWith(p);
          node = p;
        }
        node.setAttribute('d', pathOf(ed.subs));
        drawEdit();
      }

      function editDown(e) {
        if (pointers.size || !ed.subs) return false;
        const p = viewPoint(e);
        let hit = editHit(p);
        if (!hit) return false;
        endRadius();
        let inserted = false;
        if (hit.type === 'mid') {
          const ni = splitSeg(hit.si, hit.k, 0.5);
          ed.sel.clear();
          hit = { type: 'anchor', si: hit.si, ni, key: edKey(hit.si, ni) };
          ed.sel.add(hit.key);
          ed.hover = null;
          inserted = true;
        }
        const additive = !inserted && (e.shiftKey || opts.multi);
        let toggleOff = null; // dilepas dari pilihan saat pointerup bila tidak jadi diseret
        if (hit.type === 'anchor') {
          if (additive) { if (ed.sel.has(hit.key)) toggleOff = hit.key; else ed.sel.add(hit.key); }
          else if (!ed.sel.has(hit.key)) { ed.sel.clear(); ed.sel.add(hit.key); }
        }
        const node = ed.subs[hit.si].nodes[hit.ni];
        const own = new Set();
        if (hit.type === 'anchor') ed.sel.forEach((k) => own.add(k));
        // Kandidat snap: semua anchor ikon (koordinat tampilan), kecuali titik yang sedang digeser
        const moving = [...own].map((k) => { const [si, ni] = k.split(':').map(Number); return toView(ed.subs[si].nodes[ni]); });
        const cands = (v.anchors || []).filter((q) => !moving.some((m) => Math.hypot(m.x - q[0], m.y - q[1]) < 1e-6));
        ed.subs.forEach((sp, si) => sp.nodes.forEach((n, ni) => { if (!own.has(edKey(si, ni))) { const q = toView(n); cands.push([q.x, q.y]); } }));
        const segs = hit.type === 'anchor' && ed.snap ? snapSegments(own) : [];
        const start = new Map();
        own.forEach((k) => { const [si, ni] = k.split(':').map(Number); const n = ed.subs[si].nodes[ni]; start.set(k, JSON.parse(JSON.stringify(n))); });
        const mode = ed.mirTool || mirrorOf(edKey(hit.si, hit.ni));
        const grab = hit.type === 'anchor' ? toView(node) : toView(node[hit.type]);
        ed.drag = { toggleOff, hit, start, cands, segs, mode, inserted, grab, off: { x: grab.x - p.x, y: grab.y - p.y }, from: { x: e.clientX, y: e.clientY }, moved: false, alt: e.altKey, id: e.pointerId };
        view.setPointerCapture(e.pointerId);
        drawEdit();
        return true;
      }

      /* ---------- lasso: pilih titik anchor dengan menggambar bebas (Q) ---------- */

      /** Mulai lasso (tombol Lasso aktif, pointer tidak di titik / handle). Shift / Pilih banyak = tambah, Alt = kurangi. */
      function lassoDown(e) {
        if (!ed.lasso || !ed.subs || pointers.size || e.button > 0) return false;
        endRadius();
        const p = viewPoint(e);
        const mode = e.altKey ? 'sub' : (e.shiftKey || opts.multi) ? 'add' : 'new';
        ed.lassoDrag = { id: e.pointerId, pts: [[p.x, p.y]], from: { x: e.clientX, y: e.clientY }, moved: false, mode };
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* pointer sudah dilepas */ }
        return true;
      }

      function lassoMove(e) {
        const dr = ed.lassoDrag;
        if (!dr || e.pointerId !== dr.id) return;
        if (!dr.moved && Math.hypot(e.clientX - dr.from.x, e.clientY - dr.from.y) < 4) return;
        dr.moved = true;
        const p = viewPoint(e);
        const last = dr.pts[dr.pts.length - 1];
        if (Math.hypot(p.x - last[0], p.y - last[1]) * v.s < 2) return; // cukup tiap 2 px layar
        dr.pts.push([p.x, p.y]);
        drawEdit();
      }

      /** Titik (koordinat tampilan) di dalam poligon lasso? (ray casting) */
      function inLasso(x, y, poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const [xi, yi] = poly[i], [xj, yj] = poly[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
      }

      /** Kunci titik di dalam lasso yang sedang digambar. */
      function lassoKeys(poly) {
        const out = [];
        ed.subs.forEach((sp, si) => sp.nodes.forEach((n, ni) => { const q = toView(n); if (inLasso(q.x, q.y, poly)) out.push(edKey(si, ni)); }));
        return out;
      }

      function lassoUp(e) {
        const dr = ed.lassoDrag;
        if (!dr || e.pointerId !== dr.id) return false;
        ed.lassoDrag = null;
        if (!dr.moved || dr.pts.length < 3) { editClick(e); return true; } // ketuk biasa = pilih bentuk / kosongkan
        if (dr.mode === 'new') ed.sel.clear();
        lassoKeys(dr.pts).forEach((k) => (dr.mode === 'sub' ? ed.sel.delete(k) : ed.sel.add(k)));
        drawEdit();
        paintEditbar();
        return true;
      }

      /** Pilih semua titik bentuk yang sedang diedit. */
      function editSelectAll() {
        if (!ed.subs) return;
        endRadius();
        ed.subs.forEach((sp, si) => sp.nodes.forEach((_, ni) => ed.sel.add(edKey(si, ni))));
        drawEdit();
        paintEditbar();
      }

      function editMove(e) {
        const dr = ed.drag;
        if (!dr || e.pointerId !== dr.id) return;
        if (!dr.moved && Math.hypot(e.clientX - dr.from.x, e.clientY - dr.from.y) < 3) return;
        dr.moved = true;
        const { hit } = dr;
        // 2 titik terpilih + tahan Alt / Option = titik lain bergeser berlawanan arah (saling mendekat / menjauh)
        // (di HP: tombol Simetris di toolbar). Arah terkunci di garis yang menghubungkan kedua titik.
        dr.sym = hit.type === 'anchor' && (e.altKey || ed.sym) && dr.start.size === 2 && dr.start.has(hit.key);
        dr.alt = e.altKey && !dr.sym; // Alt biasa = lepas snap sementara; mode simetris tetap memakai snap bila aktif
        const p = viewPoint(e);
        let target;
        if (dr.sym) {
          // Sumbu = garis dari titik lain ke titik yang diseret (posisi awal); titik hanya boleh bergeser di sumbu ini
          const otherKey = [...dr.start.keys()].find((k) => k !== hit.key);
          const o = toView(dr.start.get(otherKey));
          let ux = dr.grab.x - o.x, uy = dr.grab.y - o.y;
          const l = Math.hypot(ux, uy);
          if (l < 1e-9) { ux = 1; uy = 0; } else { ux /= l; uy /= l; } // titik berimpit: sumbu horizontal
          const onAxis = (q) => { const t = (q.x - dr.grab.x) * ux + (q.y - dr.grab.y) * uy; return { x: dr.grab.x + ux * t, y: dr.grab.y + uy * t }; };
          // Proyeksi ke sumbu → snap (bila aktif) → proyeksi lagi agar hasil snap tetap di sumbu
          target = onAxis(snapPoint(onAxis({ x: p.x + dr.off.x, y: p.y + dr.off.y })));
        } else {
          target = snapPoint({ x: p.x + dr.off.x, y: p.y + dr.off.y });
        }
        const node = ed.subs[hit.si].nodes[hit.ni];
        if (hit.type === 'anchor') {
          const a = toLocal(dr.grab), b = toLocal(target);
          const dx = b.x - a.x, dy = b.y - a.y;
          dr.start.forEach((s, k) => {
            const [si, ni] = k.split(':').map(Number);
            const n = ed.subs[si].nodes[ni];
            const f = dr.sym && k !== hit.key ? -1 : 1;
            n.x = s.x + dx * f; n.y = s.y + dy * f;
            n.hi = s.hi ? { x: s.hi.x + dx * f, y: s.hi.y + dy * f } : null;
            n.ho = s.ho ? { x: s.ho.x + dx * f, y: s.ho.y + dy * f } : null;
          });
        } else {
          const q = toLocal(target);
          node[hit.type] = q;
          const other = hit.type === 'hi' ? 'ho' : 'hi';
          // Mirroring: segaris (panjang sendiri) atau simetris penuh; Alt = lepas sementara
          if (dr.mode !== 'none' && !e.altKey) {
            const vx = node.x - q.x, vy = node.y - q.y, l = Math.hypot(vx, vy) || 1;
            const len = dr.mode === 'full' ? l : (node[other] ? Math.hypot(node[other].x - node.x, node[other].y - node.y) : l);
            node[other] = { x: node.x + vx / l * len, y: node.y + vy / l * len };
          }
        }
        editPreview();
      }

      function editUp(e) {
        const dr = ed.drag;
        if (!dr || e.pointerId !== dr.id) return false;
        ed.drag = null;
        ed.guides = null;
        if (dr.inserted) editSave('Tambah titik anchor');
        else if (dr.moved) editSave(dr.sym ? 'Geser 2 titik simetris' : 'Pindah titik anchor');
        else if (ed.mirTool && dr.hit.type === 'anchor' && !dr.toggleOff) applyMirror(ed.mirTool);
        else { if (dr.toggleOff) ed.sel.delete(dr.toggleOff); drawEdit(); paintEditbar(); }
        return true;
      }

      /** Klik tanpa menyeret: pilih bentuk / tambah titik / kosongkan pilihan titik. */
      function editClick(e) {
        const p = viewPoint(e);
        endRadius();
        if (ed.subs && ed.add && editInsertAt(p)) return;
        const part = partAt(e.clientX, e.clientY);
        if (part && part.index !== ed.index) {
          editLoad(part.index);
          paintEditbar();
          return;
        }
        if (!part && !(e.shiftKey || opts.multi)) ed.sel.clear();
        drawEdit();
        paintEditbar();
      }

      /** Sisipkan titik di garis bentuk terdekat (kurva dibelah tanpa mengubah bentuk). */
      function editInsertAt(p) {
        if (!ed.subs) return false;
        let best = null, bestD = 12 / v.s;
        segments().forEach((g) => {
          for (let st = 1; st < 64; st++) {
            const t = st / 64;
            const q = toView(bezAt(g.a, g.b, t));
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d < bestD) { bestD = d; best = { si: g.si, k: g.k, t }; }
          }
        });
        if (!best) return false;
        endRadius();
        const ni = splitSeg(best.si, best.k, best.t);
        ed.sel.clear();
        ed.sel.add(edKey(best.si, ni));
        editSave('Tambah titik anchor');
        return true;
      }

      /* ---------- mirroring ---------- */

      function applyMirror(mode) {
        if (!ed.subs || !ed.sel.size) return;
        let changed = false;
        ed.sel.forEach((key) => {
          ed.modes.set(key, mode);
          if (mode === 'none') return;
          const [si, ni] = key.split(':').map(Number);
          const sp = ed.subs[si], n = sp.nodes, node = n[ni];
          const prev = ni > 0 ? n[ni - 1] : sp.closed ? n[n.length - 1] : null;
          const next = ni < n.length - 1 ? n[ni + 1] : sp.closed ? n[0] : null;
          if (!prev || !next || n.length < 3 && !sp.closed) return; // ujung path terbuka: tidak ada dua sisi
          let dx, dy, li, lo;
          if (node.hi && node.ho) {
            dx = node.ho.x - node.hi.x; dy = node.ho.y - node.hi.y;
            li = Math.hypot(node.hi.x - node.x, node.hi.y - node.y);
            lo = Math.hypot(node.ho.x - node.x, node.ho.y - node.y);
          } else {
            // Titik sudut → handle searah lengkungan alami (dari titik sebelum ke sesudahnya)
            dx = next.x - prev.x; dy = next.y - prev.y;
            li = Math.hypot(prev.x - node.x, prev.y - node.y) / 3;
            lo = Math.hypot(next.x - node.x, next.y - node.y) / 3;
          }
          const l = Math.hypot(dx, dy);
          if (!l) return;
          dx /= l; dy /= l;
          if (mode === 'full') li = lo = (li + lo) / 2;
          node.hi = { x: node.x - dx * li, y: node.y - dy * li };
          node.ho = { x: node.x + dx * lo, y: node.y + dy * lo };
          changed = true;
        });
        if (changed) editSave(mode === 'full' ? 'Mirror sudut & panjang' : 'Mirror sudut');
        else { drawEdit(); paintEditbar(); }
      }

      /* ---------- corner radius ---------- */

      /** Sudut yang bisa dibulatkan: titik dengan dua tetangga dan arah keluar-masuk tidak segaris. */
      function cornerInfo(subs, si, ni) {
        const sp = subs[si], n = sp.nodes, P = n[ni];
        const A = ni > 0 ? n[ni - 1] : sp.closed ? n[n.length - 1] : null;
        const B = ni < n.length - 1 ? n[ni + 1] : sp.closed ? n[0] : null;
        if (!A || !B) return null;
        // Arah keluar dari sudut: handle sendiri, lalu handle tetangga, lalu titik tetangga (yang tidak bertumpuk)
        const dirTo = (from, ...cands) => {
          for (const q of cands) {
            if (!q) continue;
            const x = q.x - from.x, y = q.y - from.y, l = Math.hypot(x, y);
            if (l > 1e-6) return { x: x / l, y: y / l };
          }
          return null;
        };
        const u1 = dirTo(P, P.hi, A.ho, A), u2 = dirTo(P, P.ho, B.hi, B);
        if (!u1 || !u2) return null;
        const cos = Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y));
        const theta = Math.acos(cos);
        if (theta > Math.PI - 0.02 || theta < 0.02) return null;
        const len1 = Math.hypot(A.x - P.x, A.y - P.y), len2 = Math.hypot(B.x - P.x, B.y - P.y);
        return { A, B, P, u1, u2, theta, maxR: Math.min(len1, len2) / 2 * Math.tan(theta / 2) };
      }

      function startRadius() {
        if (ed.radius || !ed.subs) return ed.radius;
        const keys = [...ed.sel].filter((k) => { const [si, ni] = k.split(':').map(Number); return cornerInfo(ed.subs, si, ni); });
        if (!keys.length) return null;
        const max = Math.min(...keys.map((k) => { const [si, ni] = k.split(':').map(Number); return cornerInfo(ed.subs, si, ni).maxR; }));
        ed.radius = { base: JSON.parse(JSON.stringify(ed.subs)), keys, value: 0, max };
        return ed.radius;
      }

      function endRadius() { ed.radius = null; }

      /** Bulatkan sudut terpilih dengan radius r (dihitung ulang dari bentuk sebelum dibulatkan). */
      function applyRadius(r) {
        const R = ed.radius;
        if (!R) return;
        R.value = Math.max(0, Math.min(Number(r) || 0, R.max));
        const subs = JSON.parse(JSON.stringify(R.base));
        const bySub = new Map();
        R.keys.forEach((k) => { const [si, ni] = k.split(':').map(Number); if (!bySub.has(si)) bySub.set(si, []); bySub.get(si).push(ni); });
        if (R.value > 0) bySub.forEach((list, si) => {
          list.sort((a, b) => b - a).forEach((ni) => {
            const c = cornerInfo(subs, si, ni);
            if (!c) return;
            const d = R.value / Math.tan(c.theta / 2);
            const h = 4 / 3 * Math.tan((Math.PI - c.theta) / 4) * R.value;
            const n = subs[si].nodes;
            // Titik di garis masuk & keluar sejauh d dari sudut, lalu lengkungan (busur kubik) di antaranya
            const cut = (from, to, t) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
            const len1 = Math.hypot(c.A.x - c.P.x, c.A.y - c.P.y), len2 = Math.hypot(c.B.x - c.P.x, c.B.y - c.P.y);
            const q1 = { ...cut(c.P, c.A, Math.min(1, d / len1)), hi: null, ho: null };
            const q2 = { ...cut(c.P, c.B, Math.min(1, d / len2)), hi: null, ho: null };
            if (c.P.hi) { const t = Math.min(1, d / len1); q1.hi = cut(q1, c.A.ho || c.A, t); }
            if (c.P.ho) { const t = Math.min(1, d / len2); q2.ho = cut(q2, c.B.hi || c.B, t); }
            q1.ho = { x: q1.x - c.u1.x * h, y: q1.y - c.u1.y * h };
            q2.hi = { x: q2.x - c.u2.x * h, y: q2.y - c.u2.y * h };
            n.splice(ni, 1, q1, q2);
          });
        });
        ed.subs = subs;
      }

      function editDelete() {
        if (!ed.subs || !ed.sel.size) return;
        endRadius();
        const bySub = new Map();
        ed.sel.forEach((k) => { const [si, ni] = k.split(':').map(Number); if (!bySub.has(si)) bySub.set(si, new Set()); bySub.get(si).add(ni); });
        // Subpath yang tersisa < 2 titik (mis. semua titiknya dipilih) dibuang utuh
        const drop = new Set();
        bySub.forEach((set, si) => { if (ed.subs[si].nodes.length - set.size < 2) drop.add(si); });
        const n = ed.sel.size;
        if (drop.size >= ed.subs.length) {
          // Semua titik bentuk ini terpilih → hapus bentuknya
          const item = currentItem();
          if (!item) return;
          if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
          if (Cleanup.shapesOf(item.node).length <= 1) return View.toast('Tidak bisa menghapus satu-satunya bentuk di ikon ini.', 'error');
          const index = ed.index;
          ed.sel.clear();
          ed.index = null;
          ed.subs = null;
          History.label('Hapus bentuk');
          Cleanup.remove(item, [{ index, sub: null }]);
          Cleanup.commit([item]);
          refresh();
          drawEdit();
          paintEditbar();
          return View.toast('Semua titiknya terpilih, jadi bentuk ini dihapus. Ctrl+Z / Urungkan untuk membatalkan.');
        }
        ed.subs = ed.subs
          .map((sub, si) => (drop.has(si) ? null : bySub.has(si) ? { ...sub, nodes: sub.nodes.filter((_, ni) => !bySub.get(si).has(ni)) } : sub))
          .filter(Boolean);
        ed.sel.clear();
        editSave(drop.size ? `Hapus ${n} titik (${drop.size} bagian utuh)` : `Hapus ${n} titik anchor`);
      }

      /** Geser titik terpilih dengan tombol panah (1 satuan; Shift = 10). */
      function editNudge(dx, dy) {
        if (!ed.subs || !ed.sel.size) return;
        const a = toLocal({ x: 0, y: 0 }), b = toLocal({ x: dx, y: dy });
        const lx = b.x - a.x, ly = b.y - a.y;
        ed.sel.forEach((k) => {
          const [si, ni] = k.split(':').map(Number);
          const n = ed.subs[si].nodes[ni];
          n.x += lx; n.y += ly;
          if (n.hi) { n.hi.x += lx; n.hi.y += ly; }
          if (n.ho) { n.ho.x += lx; n.ho.y += ly; }
        });
        editSave('Geser titik anchor');
      }

      /* ---------- sambung titik: lebur titik bertumpuk, sambung / tutup garis terbuka ---------- */

      const jnDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const jnCopy = (n) => ({ x: n.x, y: n.y, hi: n.hi ? { ...n.hi } : null, ho: n.ho ? { ...n.ho } : null });
      /** Balik arah subpath (handle masuk ↔ keluar ikut ditukar). */
      const jnReverse = (sp) => ({ ...sp, nodes: sp.nodes.slice().reverse().map((n) => ({ x: n.x, y: n.y, hi: n.ho ? { ...n.ho } : null, ho: n.hi ? { ...n.hi } : null })) });
      /** Sambung P (ujung akhir) ke Q (ujung awal): dilebur bila bertumpuk, selain itu garis lurus. */
      function jnConcat(P, Q, merge) {
        const a = P.nodes.map(jnCopy), b = Q.nodes.map(jnCopy);
        const last = a[a.length - 1], first = b[0];
        if (merge) {
          a[a.length - 1] = { x: last.x, y: last.y, hi: last.hi, ho: first.ho };
          return { ...P, nodes: a.concat(b.slice(1)), closed: false };
        }
        last.ho = null; first.hi = null;
        return { ...P, nodes: a.concat(b), closed: false };
      }
      /** Tutup subpath terbuka: ujung akhir dilebur ke titik awal bila bertumpuk, selain itu garis lurus. */
      function jnClose(sp, merge) {
        const n = sp.nodes.map(jnCopy);
        const first = n[0], last = n[n.length - 1];
        if (merge && n.length > 2) { n[0] = { x: first.x, y: first.y, hi: last.hi, ho: first.ho }; n.pop(); }
        else { first.hi = null; last.ho = null; }
        return { ...sp, nodes: n, closed: true };
      }
      /** Lebur titik berurutan yang bertumpuk (≤ eps, segmen di antaranya juga tanpa lengkungan). */
      function jnDedupe(sp, eps) {
        const out = [];
        let n = 0;
        const flat = (a, b) => (!a.ho || jnDist(a.ho, a) <= eps) && (!b.hi || jnDist(b.hi, b) <= eps);
        sp.nodes.forEach((q) => {
          const last = out[out.length - 1];
          if (last && jnDist(q, last) <= eps && flat(last, q)) { out[out.length - 1] = { x: last.x, y: last.y, hi: last.hi, ho: q.ho }; n++; }
          else out.push(jnCopy(q));
        });
        if (sp.closed && out.length > 2) {
          const a = out[0], z = out[out.length - 1];
          if (jnDist(a, z) <= eps && flat(z, a)) { out[0] = { x: a.x, y: a.y, hi: z.hi, ho: a.ho }; out.pop(); n++; }
        }
        return { sp: { ...sp, nodes: out }, n };
      }
      /**
       * Rapikan satu bentuk: lebur titik bertumpuk, lalu sambung ujung garis terbuka yang berdekatan (≤ tol),
       * pasangan terdekat lebih dulu (ke subpath lain atau menutup dirinya sendiri).
       */
      function jnShape(subs, eps, tol) {
        let dups = 0, joins = 0, closes = 0;
        let list = subs.map((sp) => { const r = jnDedupe(sp, eps); dups += r.n; return r.sp; }).filter((sp) => sp.nodes.length);
        for (let guard = 0; guard < 500; guard++) {
          let best = null, bestD = tol;
          list.forEach((A, i) => {
            if (A.closed || A.nodes.length < 2) return;
            const a0 = A.nodes[0], a1 = A.nodes[A.nodes.length - 1];
            if (A.nodes.length > 2) { const d = jnDist(a0, a1); if (d <= bestD) { bestD = d; best = { self: i }; } }
            list.forEach((B, j) => {
              if (j <= i || B.closed || B.nodes.length < 2) return;
              const b0 = B.nodes[0], b1 = B.nodes[B.nodes.length - 1];
              [[a1, b0, false, false], [a1, b1, false, true], [a0, b0, true, false], [a0, b1, true, true]].forEach(([p, q, ra, rb]) => {
                const d = jnDist(p, q);
                if (d < bestD) { bestD = d; best = { i, j, ra, rb }; }
              });
            });
          });
          if (!best) break;
          if (best.self !== undefined) {
            const merge = bestD <= eps;
            list[best.self] = jnClose(list[best.self], merge);
            if (merge) dups++; else closes++;
          } else {
            const A = list[best.i], B = list[best.j];
            // Ujung yang bertemu: akhir P ke awal Q
            const P = best.ra ? jnReverse(A) : A, Q = best.rb ? jnReverse(B) : B;
            list[best.i] = jnConcat(P, Q, bestD <= eps);
            list.splice(best.j, 1);
            joins++;
          }
        }
        return { subs: list, dups, joins, closes };
      }

      /** Rencana sambung otomatis untuk ikon yang sedang dibuka (disimpan per isi file). */
      function joinPlan(item) {
        if (item.joinPlan && item.joinFor === item.text && item.joinArt === (v && v.art)) return item.joinPlan;
        const plan = { changes: [], dups: 0, joins: 0, closes: 0 };
        const inner = v && v.id === item.id && v.art && v.art.firstElementChild;
        if (!inner || !inner.getCTM()) return plan;
        const size = Math.max(item.viewBox.w, item.viewBox.h) || 1;
        const live = Cleanup.shapesOf(inner);
        const visible = (paint, width, alpha) => paint && paint !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(paint) && width > 0 && alpha > 0;
        Cleanup.shapesOf(item.node).forEach((el, index) => {
          const node = live[index];
          if (el.localName !== 'path' || el.hasAttribute('data-kd-back') || !node || !node.getCTM()) return;
          const cs = getComputedStyle(node);
          const stroked = visible(cs.stroke, parseFloat(cs.strokeWidth), parseFloat(cs.strokeOpacity || 1));
          const filled = visible(cs.fill, 1, parseFloat(cs.fillOpacity || 1));
          if (!stroked && !filled) return; // garis liar tak terlihat: ditangani "Bersihkan garis liar"
          const m = inner.getCTM().inverse().multiply(node.getCTM());
          const scale = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
          const eps = size * 0.001 / scale;
          // Bentuk bergaris tepi: hanya ujung yang benar-benar bertumpuk (garis terbuka bisa disengaja)
          const tol = stroked ? eps : size * 0.01 / scale;
          const subs = parsePath(el.getAttribute('d'));
          if (!subs.length) return;
          const r = jnShape(subs, eps, tol);
          if (!r.dups && !r.joins && !r.closes) return;
          plan.changes.push({ index, d: pathOf(r.subs) });
          plan.dups += r.dups; plan.joins += r.joins; plan.closes += r.closes;
        });
        item.joinPlan = plan;
        item.joinFor = item.text;
        item.joinArt = v.art;
        return plan;
      }

      /** Tombol "Sambung otomatis": terapkan rencana ke file ikon (satu langkah urungkan). */
      function autoJoin() {
        const item = currentItem();
        if (!item) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const plan = joinPlan(item);
        if (!plan.changes.length) return View.toast('Tidak ada titik bertumpuk atau garis terbuka yang perlu disambung.');
        History.label('Sambung otomatis');
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          plan.changes.forEach((c) => { const node = els[c.index]; if (node && node.localName === 'path') node.setAttribute('d', c.d); });
        });
        Cleanup.commit([item]);
        item.joinPlan = null;
        refresh();
        if (opts.edit && ed.index !== null) editLoad(ed.index, false);
        const said = [];
        if (plan.joins + plan.closes) said.push(`${plan.joins + plan.closes} garis terbuka disambung`);
        if (plan.dups) said.push(`${plan.dups} titik bertumpuk dirapikan`);
        View.toast(`${said.join(', ')}. Ctrl+Z / Urungkan untuk membatalkan.`);
      }

      /**
       * Sambung titik (Ctrl/Cmd+J) di bentuk yang sedang diedit:
       * 2 titik ujung = disambung (dilebur bila bertumpuk), 1 titik ujung / kedua ujung garis yang sama = ditutup,
       * 2 titik bersebelahan yang bertumpuk = dilebur jadi satu.
       */
      function editJoin() {
        if (!ed.subs || !ed.sel.size) return;
        const keys = [...ed.sel].map((k) => k.split(':').map(Number));
        if (keys.length > 2) return View.toast('Pilih 1 atau 2 titik ujung untuk disambung.', 'error');
        endRadius();
        const near = (a, b) => { const p = toView(a), q = toView(b); return Math.hypot(p.x - q.x, p.y - q.y) * v.s <= 3; };
        const isEnd = ([si, ni]) => { const sp = ed.subs[si]; return !!sp && !sp.closed && sp.nodes.length >= 2 && (ni === 0 || ni === sp.nodes.length - 1); };
        const done = (label) => { ed.sel.clear(); editSave(label); };
        if (keys.length === 1 || (keys[0][0] === keys[1][0] && keys.every(isEnd) && keys[0][1] !== keys[1][1] && ed.subs[keys[0][0]].nodes.length > 2)) {
          const [si] = keys[0];
          const sp = ed.subs[si];
          if (keys.length === 1 && !isEnd(keys[0])) return View.toast('Titik ini bukan ujung garis terbuka. Pilih titik ujung, atau 2 titik yang ingin disambung.', 'error');
          if (sp.nodes.length < 3) return View.toast('Garis ini hanya punya 2 titik, tidak bisa ditutup. Pilih juga titik ujung garis lain.', 'error');
          const n = sp.nodes;
          ed.subs = ed.subs.map((x, i) => (i === si ? jnClose(x, near(n[0], n[n.length - 1])) : x));
          return done('Sambung titik: tutup garis');
        }
        const [[si1, ni1], [si2, ni2]] = keys;
        if (si1 === si2) {
          const sp = ed.subs[si1];
          const a = Math.min(ni1, ni2), b = Math.max(ni1, ni2), last = sp.nodes.length - 1;
          const adjacent = b - a === 1 || (sp.closed && a === 0 && b === last);
          if (!adjacent || !near(sp.nodes[a], sp.nodes[b])) return View.toast('Dua titik di garis yang sama hanya bisa dilebur bila bersebelahan & bertumpuk.', 'error');
          const first = b - a === 1 ? a : b, second = b - a === 1 ? b : a;
          const p = sp.nodes[first], q = sp.nodes[second];
          const merged = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, hi: p.hi, ho: q.ho };
          const nodes = sp.nodes.map(jnCopy);
          nodes[first] = merged;
          nodes.splice(second, 1);
          ed.subs = ed.subs.map((x, i) => (i === si1 ? { ...x, nodes } : x));
          return done('Sambung titik: lebur titik bertumpuk');
        }
        if (!isEnd([si1, ni1]) || !isEnd([si2, ni2])) return View.toast('Untuk menyambung dua garis, pilih titik ujung masing-masing garis terbuka.', 'error');
        const A = ed.subs[si1], B = ed.subs[si2];
        const P = ni1 === 0 ? jnReverse(A) : A;                       // ujung terpilih A di akhir
        const Q = ni2 === B.nodes.length - 1 ? jnReverse(B) : B;      // ujung terpilih B di awal
        const joined = jnConcat(P, Q, near(P.nodes[P.nodes.length - 1], Q.nodes[0]));
        const at = Math.min(si1, si2);
        ed.subs = ed.subs.map((x, i) => (i === at ? joined : x)).filter((_, i) => i === at || (i !== si1 && i !== si2));
        return done('Sambung titik: sambung garis');
      }

      /** Simpan bentuk hasil edit ke file ikon (satu langkah urungkan). */
      function editSave(label, after) {
        const item = currentItem();
        if (!item || !ed.subs) return;
        if (Designer.busy() || Outline.busy()) { View.toast('Tunggu proses yang sedang berjalan selesai.', 'error'); return editLoad(ed.index, true); }
        const d = pathOf(ed.subs);
        const index = ed.index;
        History.label(label);
        Cleanup.edit(item, () => {
          let node = Cleanup.shapesOf(item.node)[index];
          if (!node) return;
          const asPath = (n) => {
            if (n.localName === 'path') return n;
            const p = n.ownerDocument.createElementNS(SVG_NS, 'path');
            [...n.attributes].forEach((a) => { if (!EDIT_GEOM.includes(a.name)) p.setAttribute(a.name, a.value); });
            n.replaceWith(p);
            return p;
          };
          const back = StrokeEdit.backOf(node);
          node = asPath(node);
          if (back) asPath(back);
          node.setAttribute('d', d);
          if (after) after(node, back);
        });
        Cleanup.commit([item]);
        refresh();
        editLoad(index, true);
        paintEditbar();
      }

      function toggleEdit() {
        opts.edit = !opts.edit;
        if (opts.edit) if (opts.tf) opts.tf = false;
        if (opts.edit) if (opts.sb) { opts.sb = false; sb.regions = []; sb.scope = null; sbRender(); paintSbbar(); }
        endRadius();
        ed.modes.clear();
        if (opts.edit) { opts.pick = false; opts.stk = false; picked.clear(); }
        ed.sel.clear();
        ed.add = false;
        ed.lasso = false;
        ed.lassoDrag = null;
        if (!opts.edit) { ed.index = null; ed.subs = null; ed.fromTf = false; ed.tool = null; ed.toolDrag = null; view.style.cursor = ''; }
        if (hits) hits.style.display = selecting() || opts.edit ? '' : 'none';
        paintChrome();
        drawMarks();
        drawEdit();
        paintEditbar();
      }

      function paintEditbar() {
        if (!el) return;
        paintFloat();
        const bar = $('#kd-ins-editbar', el);
        bar.classList.toggle('hidden', !opts.edit);
        paintPanel();
        if (!opts.edit) return;
        const set = (sel, active) => { const b = $(sel, el); b.className = `${btn} ${active ? on : off} disabled:opacity-40`; b.setAttribute('aria-pressed', String(active)); };
        set('[data-ins="esnap"]', ed.snap);
        set('[data-ins="eadd"]', ed.add);
        set('[data-ins="emulti"]', opts.multi);
        set('[data-ins="elasso"]', ed.lasso);
        $('[data-ins="eall"]', el).disabled = !ed.subs;
        $('[data-ins="enone"]', el).disabled = !ed.sel.size;
        view.style.cursor = ed.lasso && ed.subs ? 'crosshair' : '';
        const del = $('[data-ins="edel"]', el);
        del.disabled = !ed.sel.size;
        del.className = `${btn} w-full mt-1.5 border-kd-danger bg-kd-danger text-white hover:bg-rose-600 disabled:opacity-40`;
        del.lastElementChild.textContent = ed.sel.size > 1 ? `Hapus ${ed.sel.size} titik` : 'Hapus titik';
        const join = $('[data-ins="ejoin"]', el);
        join.disabled = !ed.subs || !ed.sel.size || ed.sel.size > 2;
        // Mirroring & corner radius untuk titik terpilih (tidak dirender ulang saat slider radius digeser)
        const optsBox = $('#kd-ins-editopts', el);
        const showOpts = !!ed.subs && (ed.sel.size > 0 || !!ed.radius);
        optsBox.classList.toggle('hidden', !showOpts);
        if (showOpts && !(ed.radius && ed.radius.live)) {
          const modes = [...new Set([...ed.sel].map(mirrorOf))];
          const cur = modes.length === 1 ? modes[0] : null;
          const R = ed.radius || (() => {
            const keys = [...ed.sel].filter((k) => { const [si, ni] = k.split(':').map(Number); return cornerInfo(ed.subs, si, ni); });
            return keys.length ? { value: 0, max: Math.min(...keys.map((k) => { const [si, ni] = k.split(':').map(Number); return cornerInfo(ed.subs, si, ni).maxR; })) } : null;
          })();
          const glyph = (d) => `<svg viewBox="0 0 28 16" class="w-6 h-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 14 C7 6 21 6 25 14" opacity=".45"/><path d="${d}"/><circle cx="14" cy="6" r="1.8" fill="currentColor"/></svg>`;
          const MIR = [
            ['none', 'Tanpa mirroring: handle bebas', 'M14 6 L5 4 M14 6 L22 9'],
            ['angle', 'Mirror sudut: handle segaris, panjang bisa beda', 'M14 6 L4 6 M14 6 L20 6'],
            ['full', 'Mirror sudut & panjang: simetris', 'M14 6 L5 6 M14 6 L23 6']
          ];
          const maxR = R ? Math.max(0.01, round(R.max, 2)) : 0;
          optsBox.innerHTML = `
            ${ed.sel.size ? `<div>
              <p class="text-[11px] font-bold text-kd-muted mb-1">Mirroring</p>
              <div class="flex w-full rounded-lg border border-kd-line bg-white p-0.5" role="group">
                ${MIR.map(([m, t, d]) => `<button type="button" data-ins="emirror" data-mode="${m}" title="${t}" aria-label="${t}" aria-pressed="${cur === m}" class="flex-1 inline-flex justify-center h-7 px-1.5 rounded-md ${cur === m ? 'bg-kd-brand-light text-kd-brand-dark' : 'text-kd-ink hover:text-kd-brand'}">${glyph(d)}</button>`).join('')}
              </div>
            </div>` : ''}
            <div class="${R ? '' : 'opacity-40'}" title="${R ? 'Bulatkan sudut titik terpilih' : 'Pilih titik sudut (bukan titik ujung / kurva halus)'}">
              <p class="text-[11px] font-bold text-kd-muted mb-1">Corner radius</p>
              <div class="flex items-center gap-2">
                <svg viewBox="0 0 16 16" class="w-4 h-4 shrink-0 text-kd-muted" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 14V8a5 5 0 015-5h6"/></svg>
                <input type="range" data-erad min="0" max="${maxR}" step="${round(maxR / 100, 4) || 0.01}" value="${R ? round(R.value, 3) : 0}" ${R ? '' : 'disabled'} class="min-w-0 flex-1 accent-[#2563EB]" aria-label="Corner radius">
                <input type="number" data-erad-num min="0" max="${maxR}" step="0.5" value="${R ? round(R.value, 2) : 0}" ${R ? '' : 'disabled'} class="w-16 shrink-0 h-8 rounded-md border border-kd-line px-2 text-xs font-semibold outline-none focus:border-kd-brand" aria-label="Corner radius (angka)">
              </div>
            </div>`;
        }
        $('#kd-ins-edithint', el).textContent = !ed.subs
          ? 'Ketuk bentuk yang ingin diedit titik anchor-nya.'
          : ed.add
            ? 'Ketuk garis bentuk (biru) untuk menambah titik di situ.'
            : ed.lasso && !ed.sel.size
              ? 'Lasso aktif: seret melingkari titik untuk memilihnya (Shift = tambah, Alt / Option = kurangi). Matikan Lasso untuk menggeser kanvas.'
            : ed.sel.size
              ? `${ed.sel.size} titik dipilih. Seret untuk memindah (menempel ke titik / garis lain${ed.snap ? '' : ' — snap mati'}), panah untuk geser halus, Delete untuk hapus, Ctrl/Cmd+J untuk sambung titik ujung.`
              : 'Seret titik untuk memindah · klik dua kali di garis untuk menambah titik · ketuk bentuk lain untuk ganti bentuk.';
      }

      /* ---------- shape builder: gabung area (default) / hapus area (Alt / Option) ---------- */

      const SB_MAX_SHAPES = 16;
      const SB_MAX_REGIONS = 400;
      const sb = {
        shapes: [],        // [{ el, idx, path (Paper, koordinat ikon), m (lokal → ikon) }] urut z-order
        regions: [],       // [{ path, owners: [idx...] }]
        marked: new Set(), // urutan region yang ditandai selama klik / seret
        scope: null,       // elemen bentuk yang dipakai (null = semua bentuk berisi)
        layer: null,
        mode: 'merge',     // tombol Gabung / Hapus (untuk HP); Alt / Option = hapus sementara
        drag: null,
        busy: false,
        flat: false,       // area dihitung dengan versi aman (kurva dipecah) karena operasi kurva gagal
        tol: 0.1
      };

      /** Satu bentuk SVG → Paper path di koordinat ikon (ikut transform grup & bentuk). */
      function sbPathOf(node, cloneNode, inner) {
        const P = window.paper;
        const d = node.localName === 'path' ? node.getAttribute('d') : Outline.geometry(node);
        if (!d || !cloneNode.getCTM() || !inner.getCTM()) return null;
        const path = P.PathItem.create(d);
        if (path.remove) path.remove();
        const m = inner.getCTM().inverse().multiply(cloneNode.getCTM());
        path.transform(new P.Matrix(m.a, m.b, m.c, m.d, m.e, m.f));
        const evenodd = getComputedStyle(cloneNode).fillRule === 'evenodd';
        path.fillRule = evenodd ? 'evenodd' : 'nonzero';
        try {
          // Isi (fill) selalu digambar tertutup, jadi subpath tanpa Z ikut ditutup
          if (path.children) path.children.forEach((k) => { k.closed = true; });
          else path.closed = true;
          if (path.reorient) path.reorient(!evenodd, true);
        } catch (err) { /* biarkan apa adanya */ }
        return { path, m };
      }

      /** Pecah region gabungan jadi pulau-pulau terpisah (lubang ikut pulau yang memuatnya). */
      function sbIslands(path) {
        const kids = path.children ? path.children.filter((k) => k.segments && k.segments.length > 1) : [path];
        if (kids.length < 2) return [path];
        const outerSign = Math.sign(path.area) || 1;
        const outers = kids.filter((k) => Math.sign(k.area) === outerSign);
        const holes = kids.filter((k) => Math.sign(k.area) !== outerSign);
        if (outers.length < 2) return [path];
        const P = window.paper;
        return outers.map((o) => new P.CompoundPath({
          children: [o.clone({ insert: false }), ...holes.filter((h) => o.contains(h.interiorPoint)).map((h) => h.clone({ insert: false }))],
          fillRule: 'nonzero',
          insert: false
        }));
      }

      /** Hitung area: setiap bentuk memotong area yang sudah ada (irisan / sisa). */
      function sbCompute() {
        sb.shapes = [];
        sb.regions = [];
        sb.marked.clear();
        const item = currentItem();
        const inner = v && v.art && v.art.firstElementChild;
        if (!item || !inner || !window.paper) return;
        const srcEls = Cleanup.shapesOf(item.node);
        const cloneEls = Cleanup.shapesOf(inner);
        const filled = shapeColors(item);
        let idxs = srcEls.map((_, i) => i).filter((i) => filled[i] && filled[i].hasFill);
        if (sb.scope) {
          const chosen = sb.scope.map((n) => srcEls.indexOf(n)).filter((i) => i >= 0);
          if (chosen.length === sb.scope.length && chosen.length) idxs = chosen.sort((a, b) => a - b);
          else sb.scope = null; // bentuk lama sudah tidak ada (mis. diurungkan) → pakai semua bentuk berisi
        }
        if (idxs.length > SB_MAX_SHAPES) {
          View.toast(`Terlalu banyak bentuk (${idxs.length}). Pilih maks. ${SB_MAX_SHAPES} bentuk dulu lewat Pilih, lalu buka Shape builder.`, 'error');
          return;
        }
        window.paper.activate();
        idxs.forEach((idx) => {
          const got = sbPathOf(srcEls[idx], cloneEls[idx], inner);
          if (got && Math.abs(got.path.area) > 1e-6) sb.shapes.push({ el: srcEls[idx], idx, ...got });
        });
        const box = sb.shapes.reduce((b, s) => (b ? b.unite(s.path.bounds) : s.path.bounds), null);
        const eps = box ? box.width * box.height * 1e-6 : 0;
        const tol = box ? Math.max(box.width, box.height) / 2000 : 0.1;
        let flatMode = false;
        // Serpihan sangat tipis dari tepi yang berimpit (lebar < ±0,05% ukuran ikon) tidak dihitung sebagai area;
        // sisa kecil yang nyata (mis. ujung pita yang menonjol keluar badan) tetap jadi area yang bisa diklik
        const solid = (p) => p && Math.abs(p.area) > eps && Math.abs(p.area) / Math.max(p.length, 1e-9) > tol * 0.5;
        const area = (p) => (p ? Math.abs(p.area) : 0);
        // Toleransi cek luas: 0,2% luas bentuk (+ eps untuk area kecil)
        const near = (a, b, ref) => Math.abs(a - b) <= Math.max(eps * 10, ref * 2e-3);
        /**
         * Susun area: tiap bentuk memotong area yang sudah ada. strict = cek luas tiap potongan
         * (irisan + sisa harus = asal); gagal → null, supaya dihitung ulang dengan versi aman.
         */
        const build = (strict) => {
          let regions = [];
          for (const s of sb.shapes) {
            const next = [];
            let rest = s.path.clone({ insert: false });
            let taken = 0;
            for (const r of regions) {
              const inter = r.path.intersect(s.path, { insert: false });
              const diff = r.path.subtract(s.path, { insert: false });
              if (strict && !near(area(inter) + area(diff), area(r.path), area(r.path))) return null;
              if (solid(inter)) next.push({ path: inter, owners: [...r.owners, s.idx] });
              if (solid(diff)) next.push({ path: diff, owners: r.owners });
              taken += area(inter);
              rest = rest.subtract(r.path, { insert: false });
            }
            if (strict && !near(area(rest), Math.max(0, area(s.path) - taken), area(s.path))) return null;
            if (solid(rest)) next.push({ path: rest, owners: [s.idx] });
            regions = next;
            if (regions.length > SB_MAX_REGIONS) return 'big';
          }
          return regions;
        };
        let regions = build(true);
        if (regions === null) {
          // Operasi kurva Paper.js kadang gagal diam-diam (area hilang). Versi aman: kurva dipecah jadi
          // garis pendek yang sangat rapat (tampilan sama), dipakai juga saat menerapkan hasil.
          flatMode = true;
          sb.shapes.forEach((sh) => { sh.path = sh.path.clone({ insert: false }); sh.path.flatten(tol); });
          regions = build(false);
        }
        if (regions === 'big') {
          View.toast('Bentuk terlalu rumit untuk Shape builder. Pilih lebih sedikit bentuk lewat Pilih.', 'error');
          sb.regions = [];
          return;
        }
        sb.flat = flatMode;
        sb.tol = tol;
        regions.forEach((r) => sbIslands(r.path).forEach((p) => { if (solid(p)) sb.regions.push({ path: p, owners: r.owners }); }));
      }

      /** Gambar area sebagai lapisan klik (hover = sorot; ditandai = biru gabung / merah hapus). */
      function sbRender() {
        if (!sb.layer) return;
        const inner = v && v.art && v.art.firstElementChild;
        if (!opts.sb || !inner || !sb.regions.length || !svg.getScreenCTM() || !inner.getScreenCTM()) return sb.layer.replaceChildren();
        const m = svg.getScreenCTM().inverse().multiply(inner.getScreenCTM());
        const del = sb.drag ? sb.drag.del : sb.mode === 'delete';
        sb.layer.setAttribute('class', `kd-sb ${del ? 'kd-sb-del' : ''}`);
        sb.layer.innerHTML = `<g transform="matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})">${sb.regions.map((r, i) =>
          `<path class="kd-sb-region${sb.marked.has(i) ? ' kd-sb-on' : ''}" data-sb="${i}" fill-rule="evenodd" d="${r.path.getPathData(null, 3)}"/>`).join('')}</g>`;
      }

      const sbRegionAt = (x, y) => {
        const hit = document.elementsFromPoint(x, y).find((n) => n.dataset && n.dataset.sb !== undefined && sb.layer.contains(n));
        return hit ? Number(hit.dataset.sb) : null;
      };

      function sbMark(i) {
        if (i === null || sb.marked.has(i)) return;
        sb.marked.add(i);
        const node = sb.layer.querySelector(`[data-sb="${i}"]`);
        if (node) node.classList.add('kd-sb-on');
      }

      function sbDown(e) {
        if (pointers.size || sb.busy) return false;
        const i = sbRegionAt(e.clientX, e.clientY);
        if (i === null) return false;
        sb.drag = { id: e.pointerId, del: e.altKey || sb.mode === 'delete' };
        sb.marked.clear();
        sbRender();
        sbMark(i);
        view.setPointerCapture(e.pointerId);
        return true;
      }

      function sbMove(e) {
        if (sb.drag && e.pointerId === sb.drag.id) sbMark(sbRegionAt(e.clientX, e.clientY));
      }

      function sbUp(e) {
        if (!sb.drag || e.pointerId !== sb.drag.id) return false;
        const del = sb.drag.del;
        sb.drag = null;
        sbApply(del);
        return true;
      }

      /** Bentuk SVG → path (rect, circle, dst. diubah dulu; tampilan sama). */
      function sbAsPath(n) {
        if (n.localName === 'path') return n;
        const p = n.ownerDocument.createElementNS(SVG_NS, 'path');
        [...n.attributes].forEach((a) => { if (!EDIT_GEOM.includes(a.name)) p.setAttribute(a.name, a.value); });
        n.replaceWith(p);
        return p;
      }

      /**
       * Garis-garis pendek (hasil versi aman) → kurva lagi, sudut tajam tetap tajam:
       * dipotong di setiap sudut (belokan > 28°), tiap ruas halus di-simplify sendiri, lalu disambung.
       */
      function sbSmooth(k, tol) {
        const P = window.paper;
        const pts = k.segments ? k.segments.map((sg) => sg.point) : [];
        const n = pts.length;
        if (n < 9 || !k.closed) return;
        const isCorner = (i) => {
          const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
          const v1 = b.subtract(a), v2 = c.subtract(b);
          return v1.length > 0 && v2.length > 0 && Math.abs(v1.getDirectedAngle(v2)) > 28;
        };
        const corners = pts.map((_, i) => i).filter(isCorner);
        if (!corners.length) { k.simplify(tol); return; }
        const out = [];
        let carry = null; // handle masuk untuk sudut berikutnya (dari ujung ruas sebelumnya)
        corners.forEach((c0, j) => {
          const c1 = corners[(j + 1) % corners.length];
          const run = [pts[c0]];
          for (let i = (c0 + 1) % n; ; i = (i + 1) % n) { run.push(pts[i]); if (i === c1) break; }
          const part = new P.Path({ segments: run, insert: false });
          if (run.length > 3) part.simplify(tol);
          const list = part.segments;
          list.slice(0, -1).forEach((sg, idx) => out.push(new P.Segment(sg.point, idx ? sg.handleIn : carry, sg.handleOut)));
          carry = list[list.length - 1].handleIn;
        });
        if (out.length) out[0].handleIn = carry; // sudut pertama menerima handle dari ruas terakhir
        k.removeSegments();
        k.addSegments(out);
        k.closed = true;
      }

      /** Tulis geometri (koordinat ikon) ke bentuk dalam koordinat lokalnya. */
      function sbWrite(node, path, m) {
        const P = window.paper;
        const local = path.clone({ insert: false });
        // Hasil versi aman berupa garis-garis pendek → dijadikan kurva lagi agar titik anchor tidak membengkak
        if (sb.flat) (local.children || [local]).forEach((k) => sbSmooth(k, sb.tol));
        const inv = m.inverse();
        local.transform(new P.Matrix(inv.a, inv.b, inv.c, inv.d, inv.e, inv.f));
        const back = StrokeEdit.backOf(node);
        const el = sbAsPath(node);
        if (back) sbAsPath(back);
        el.setAttribute('d', local.getPathData(null, 3));
        return el;
      }

      /** Gabung: area ditandai jadi satu bentuk (warna area pertama). Hapus: area ditandai dibuang. */
      function sbApply(del) {
        const item = currentItem();
        const marked = [...sb.marked].map((i) => sb.regions[i]).filter(Boolean);
        if (!item || !marked.length) return sbRender();
        if (Designer.busy() || Outline.busy()) { View.toast('Tunggu proses yang sedang berjalan selesai.', 'error'); return sbRender(); }
        const eps = 1e-6 * Math.max(1, ...sb.shapes.map((x) => Math.abs(x.path.area)));
        if (!del && marked.length === 1 && marked[0].owners.length === 1) {
          const only = sb.shapes.find((x) => x.idx === marked[0].owners[0]);
          if (only && Math.abs(Math.abs(only.path.area) - Math.abs(marked[0].path.area)) < eps) {
            sb.marked.clear();
            return sbRender(); // satu bentuk utuh tanpa tumpang-tindih: tidak ada yang berubah
          }
        }
        let union = marked[0].path;
        for (let k = 1; k < marked.length; k++) union = union.unite(marked[k].path, { insert: false });
        const ownerIdx = Math.max(...marked[0].owners); // bentuk teratas di area pertama = warna hasil
        const owner = sb.shapes.find((s) => s.idx === ownerIdx);
        const keep = [];
        History.label(del ? 'Shape builder: hapus area' : 'Shape builder: gabung area');
        Cleanup.edit(item, () => {
          if (!del && owner) {
            const merged = owner.el.cloneNode(false);
            ['id', 'data-kd-back', 'data-kd-layer', 'data-kd-clip', 'data-kd-clip-prev', 'data-kd-pos'].forEach((a) => merged.removeAttribute(a));
            owner.el.parentNode.insertBefore(merged, owner.el.nextSibling);
            keep.push(sbWrite(merged, union, owner.m));
          }
          sb.shapes.forEach((sh) => {
            if (!sh.path.bounds.intersects(union.bounds)) return keep.push(sh.el);
            let rest = sh.path.subtract(union, { insert: false });
            // Cek luas: sisa + irisan harus = bentuk asal; bila tidak, hitung ulang versi garis (bentuk tidak ikut terhapus)
            const inter = sh.path.intersect(union, { insert: false });
            const full = Math.abs(sh.path.area);
            if (Math.abs(Math.abs(rest.area) + Math.abs(inter.area) - full) > Math.max(eps * 10, full * 2e-3)) {
              const tol = Math.max(sh.path.bounds.width, sh.path.bounds.height) / 2000;
              const a = sh.path.clone({ insert: false }); a.flatten(tol);
              const b = union.clone({ insert: false }); b.flatten(tol);
              rest = a.subtract(b, { insert: false });
            }
            if (Math.abs(Math.abs(rest.area) - Math.abs(sh.path.area)) < eps) return keep.push(sh.el); // tidak tersentuh
            if (Math.abs(rest.area) < eps) {
              const back = StrokeEdit.backOf(sh.el);
              if (back) back.remove();
              return sh.el.remove();
            }
            keep.push(sbWrite(sh.el, rest, sh.m));
          });
        });
        if (sb.scope) sb.scope = keep;
        sb.marked.clear();
        Cleanup.commit([item]);
        refresh(); // show() menghitung ulang area dari bentuk hasil
        View.toast(del ? `${marked.length} area dihapus.` : `${marked.length} area digabung jadi satu bentuk.`);
      }

      async function toggleSb() {
        if (sb.busy) return;
        if (opts.sb) {
          opts.sb = false;
          sb.regions = [];
          sb.scope = null;
          sbRender();
          paintChrome();
          return paintSbbar();
        }
        // Bentuk yang sedang dipilih (Pilih) dipakai bila ≥ 2; selain itu semua bentuk berisi
        const item = currentItem();
        const chosen = item ? [...new Set(parts.filter((part) => picked.has(part.key)).map((part) => part.index))] : [];
        const els = item ? Cleanup.shapesOf(item.node) : [];
        sb.scope = chosen.length >= 2 ? chosen.map((i) => els[i]).filter(Boolean) : null;
        opts.pick = false; opts.stk = false; opts.pcolor = false; opts.tf = false;
        if (opts.edit) { opts.edit = false; ed.index = null; ed.subs = null; ed.sel.clear(); drawEdit(); paintEditbar(); }
        picked.clear();
        opts.sb = true;
        sb.busy = true;
        paintChrome();
        paintSbbar('Menyiapkan Shape builder…');
        try {
          await Outline.ready();
        } catch (err) {
          sb.busy = false;
          opts.sb = false;
          paintChrome();
          paintSbbar();
          return View.toast('Alat Shape builder gagal dimuat. Periksa koneksi internet lalu coba lagi.', 'error');
        }
        sb.busy = false;
        if (!opts.sb) return;
        sbCompute();
        sbRender();
        drawMarks();
        paintSbbar();
      }

      /** Ganti pilihan: keluar dari Shape builder ke Pilih, bentuk yang sedang dipakai tetap terpilih. */
      function sbPickAgain() {
        if (sb.busy) return;
        const item = currentItem();
        const els = item ? Cleanup.shapesOf(item.node) : [];
        const keep = sb.scope ? sb.scope.map((n) => els.indexOf(n)).filter((i) => i >= 0) : [];
        togglePick(); // menutup Shape builder & menyalakan Pilih
        if (!opts.pick) togglePick();
        if (keep.length) {
          parts.filter((part) => keep.includes(part.index)).forEach((part) => picked.add(part.key));
        }
        paintChrome();
        drawMarks();
      }

      function paintSbbar(note) {
        if (!el) return;
        const bar = $('#kd-ins-sbbar', el);
        bar.classList.toggle('hidden', !opts.sb);
        paintPanel();
        if (!opts.sb) return;
        const set = (sel, active) => { const b = $(sel, el); b.className = `${btn} ${active ? on : off}`; b.setAttribute('aria-pressed', String(active)); };
        set('[data-ins="sbmerge"]', sb.mode === 'merge');
        set('[data-ins="sbdel"]', sb.mode === 'delete');
        $('#kd-ins-sbhint', el).textContent = note || (!sb.regions.length
          ? 'Tidak ada bentuk berisi yang bisa diolah di ikon ini.'
          : `${sb.regions.length} area dari ${sb.shapes.length} bentuk${sb.scope ? ' terpilih' : ' (semua bentuk berisi; tekan Ganti pilihan untuk memilih bentuk tertentu)'}. Klik / seret melewati area untuk ${sb.mode === 'delete' ? 'menghapus' : 'menggabung'}${sb.mode === 'delete' ? '' : ' · tahan Alt / Option untuk menghapus'}.`);
      }

      /* ---------- transform: pindah, resize, putar, flip, urutan layer, duplikat ---------- */

      const tf = {
        layer: null,
        lock: false,  // kunci rasio (tombol gembok; Shift = kunci sementara)
        guides: true, // smart guide saat memindah (tahan Ctrl / Cmd untuk lepas sementara)
        drag: null,   // { type: 'move' | 'scale' | 'rotate', ... }
        hover: null,
        measure: null, // garis jarak Alt + arahkan kursor
        rot: false,       // mode putar / miring (seperti Inkscape): klik bentuk terpilih sekali lagi untuk ganti
        rotKey: '',       // pilihan saat mode putar aktif; pilihan berubah = kembali ke mode ukuran
        pivot: null,      // titik pusat putar / miring (koordinat ikon); null = tengah kotak
        alignBy: 'bentuk' // acuan Ratakan / Jarak / Tidy up: 'bentuk' (utuh) | 'bagian' (titik / potongan di dalam bentuk)
      };
      // SVGMatrix → DOMMatrix (SVGMatrix.multiply hanya menerima SVGMatrix)
      const dm = (m) => new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]);
      const TF_HANDLES = [
        ['nw', 0, 0, 'nwse-resize'], ['n', 0.5, 0, 'ns-resize'], ['ne', 1, 0, 'nesw-resize'], ['e', 1, 0.5, 'ew-resize'],
        ['se', 1, 1, 'nwse-resize'], ['s', 0.5, 1, 'ns-resize'], ['sw', 0, 1, 'nesw-resize'], ['w', 0, 0.5, 'ew-resize']
      ];

      /** Pilihan sekarang dikelompokkan per bentuk: [{ index, subs: Set | null (null = seluruh bentuk) }]. */
      function tfSelection() {
        const by = new Map();
        parts.filter((part) => picked.has(part.key)).forEach((part) => {
          if (!by.has(part.index)) by.set(part.index, new Set());
          by.get(part.index).add(part.sub);
        });
        return [...by.entries()].map(([index, set]) => {
          const all = parts.filter((part) => part.index === index);
          const whole = set.has(null) || all.every((part) => set.has(part.sub));
          return { index, subs: whole ? null : set };
        });
      }

      /** Geometri bentuk terpilih (koordinat lokal) + matriks lokal → koordinat ikon, dari kanvas Periksa detail. */
      function tfGeometry(sel) {
        const item = currentItem();
        const inner = v && v.art && v.art.firstElementChild;
        if (!item || !inner || !inner.getCTM()) return [];
        const src = Cleanup.shapesOf(item.node);
        const clones = Cleanup.shapesOf(inner);
        const toRoot = inner.getCTM().inverse();
        return (sel || tfSelection()).map(({ index, subs }) => {
          const node = src[index], clone = clones[index];
          if (!node || !clone || !clone.getCTM()) return null;
          const m = dm(toRoot.multiply(clone.getCTM()));
          const all = parsePath(node.localName === 'path' ? node.getAttribute('d') : Outline.geometry(node));
          return { index, subs, m, all, clone };
        }).filter(Boolean);
      }

      /** Kotak batas (koordinat ikon) dari geometri terpilih; kurva diambil sampelnya agar pas. */
      function tfBounds(geo) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        geo.forEach((g) => g.all.forEach((sp, si) => {
          if (g.subs && !g.subs.has(si)) return; // potongan lain dari bentuk ini tidak ikut
          const n = sp.nodes;
          const add = (p) => {
            const q = new DOMPoint(p.x, p.y).matrixTransform(g.m);
            x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
          };
          n.forEach(add);
          const count = sp.closed ? n.length : n.length - 1;
          for (let k = 0; k < count; k++) {
            const a = n[k], b = n[(k + 1) % n.length];
            if (a.ho || b.hi) for (let t = 1; t < 12; t++) add(bezAt(a, b, t / 12));
          }
        }));
        return x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      }

      /** Terapkan matriks T (koordinat ikon) ke simpul subpath terpilih; kembalikan subpath baru (lokal). */
      function tfTransformed(g, T) {
        const L = g.m.inverse().multiply(T).multiply(g.m);
        const map = (p) => (p ? (({ x, y }) => ({ x, y }))(new DOMPoint(p.x, p.y).matrixTransform(L)) : null);
        return g.all.map((sp, si) => (g.subs && !g.subs.has(si)
          ? sp
          : { closed: sp.closed, nodes: sp.nodes.map((n) => ({ ...map(n), hi: map(n.hi), ho: map(n.ho) })) }));
      }

      /** Pratinjau saat menyeret: hanya bentuk terpilih di kanvas Periksa detail yang digambar ulang. */
      function tfPreview(T) {
        tf.drag.geo.forEach((g) => {
          let node = g.clone;
          if (node.localName !== 'path') {
            const p = node.ownerDocument.createElementNS(SVG_NS, 'path');
            [...node.attributes].forEach((a) => { if (!EDIT_GEOM.includes(a.name)) p.setAttribute(a.name, a.value); });
            node.replaceWith(p);
            node = g.clone = p;
          }
          node.setAttribute('d', pathOf(tfTransformed(g, T)));
        });
        tf.drag.T = T;
        drawTf();
      }

      /** Simpan transform ke file ikon (satu langkah urungkan); geometri "dibakar" ke koordinat path. */
      function tfCommit(T, label, geo = tfGeometry()) {
        const item = currentItem();
        if (!item || !geo.length) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        History.label(label);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          geo.forEach((g) => {
            const node = els[g.index];
            if (!node) return;
            const back = StrokeEdit.backOf(node);
            const el = sbAsPath(node);
            if (back) sbAsPath(back);
            el.setAttribute('d', pathOf(tfTransformed(g, T)));
          });
        });
        Cleanup.commit([item]);
        refresh();
      }

      const tfAbout = (cx, cy, m) => new DOMMatrix().translate(cx, cy).multiply(m).translate(-cx, -cy);
      const tfPickKey = () => [...picked].sort().join(',');
      /** Mode putar / miring masih berlaku untuk pilihan sekarang? */
      function tfRotOn() {
        if (tf.rot && tf.rotKey !== tfPickKey()) { tf.rot = false; tf.pivot = null; }
        return tf.rot;
      }
      const tfPivotOf = (box) => tf.pivot || { x: box.x + box.w / 2, y: box.y + box.h / 2 };
      // Posisi panah (sudut = putar, tepi = miring), relatif kotak
      const TF_ROT = [['nw', 0, 0], ['ne', 1, 0], ['se', 1, 1], ['sw', 0, 1]];
      const TF_SKEW = [['n', 0.5, 0, 'x'], ['s', 0.5, 1, 'x'], ['w', 0, 0.5, 'y'], ['e', 1, 0.5, 'y']];

      /** Garis jarak merah + label angka (satuan ikon). eq = jarak sama sedang aktif (label ditandai =). */
      function tfDistSvg(lines, V, eq) {
        if (!lines || !lines.length) return '';
        const vp = (x, y) => new DOMPoint(x, y).matrixTransform(V);
        const fs = 10 / v.s, cap = 3 / v.s;
        return lines.map((l) => {
          const a = vp(l.x1, l.y1), b2 = vp(l.x2, l.y2);
          const horiz = Math.abs(l.y2 - l.y1) < Math.abs(l.x2 - l.x1);
          const same = eq && (horiz ? eq.x : eq.y);
          const txt = `${same ? '= ' : ''}${round(l.v, 2)}`;
          const w = txt.length * fs * 0.62 + 8 / v.s, h = 15 / v.s;
          const mx = (a.x + b2.x) / 2, my = (a.y + b2.y) / 2;
          const ends = horiz
            ? `M${a.x} ${a.y - cap}V${a.y + cap}M${b2.x} ${b2.y - cap}V${b2.y + cap}`
            : `M${a.x - cap} ${a.y}H${a.x + cap}M${b2.x - cap} ${b2.y}H${b2.x + cap}`;
          const lx = horiz ? mx - w / 2 : mx + 4 / v.s, ly = horiz ? my + 4 / v.s : my - h / 2;
          return `<line x1="${a.x}" y1="${a.y}" x2="${b2.x}" y2="${b2.y}" stroke="#F24822" stroke-width="1" vector-effect="non-scaling-stroke"/>`
            + `<path d="${ends}" stroke="#F24822" stroke-width="1" vector-effect="non-scaling-stroke"/>`
            + `<rect x="${lx}" y="${ly}" width="${w}" height="${h}" rx="${3 / v.s}" fill="#F24822"/>`
            + `<text x="${lx + w / 2}" y="${ly + h * 0.72}" text-anchor="middle" font-size="${fs}" font-family="system-ui, sans-serif" font-weight="700" fill="#FFFFFF">${txt}</text>`;
        }).join('');
      }

      /** Alt / Option + arahkan kursor (bentuk terpilih ada): ukur jarak ke bentuk di bawah kursor, atau ke artboard. */
      function tfMeasureAt(e) {
        const prev = tf.measure;
        tf.measure = null;
        if (opts.tf && e && e.altKey && picked.size && v && v.art && !tf.drag) {
          const box = tfBounds(tfGeometry());
          if (box) {
            const part = partUnder(e.clientX, e.clientY);
            let o = null;
            if (part && !picked.has(part.key)) {
              const geo = tfGeometry([{ index: part.index, subs: null }]);
              o = tfBounds(geo);
            }
            if (!o) o = currentItem().viewBox;
            tf.measure = tfMeasureLines(box, o, tfPx() * 0.5);
          }
        }
        if (prev || tf.measure) drawTf();
      }

      /** Kotak, 8 handle, handle putar (untuk layar sentuh) & label ukuran — koordinat tampilan. */
      function drawTf() {
        if (!tf.layer) return;
        if (!opts.tf || !picked.size || !v || !v.art) return tf.layer.replaceChildren();
        const inner = v.art.firstElementChild;
        if (!inner.getScreenCTM()) return;
        const V = dm(svg.getScreenCTM().inverse().multiply(inner.getScreenCTM()));
        const box = tf.drag ? tf.drag.box : tfBounds(tfGeometry());
        if (!box) return tf.layer.replaceChildren();
        const T = tf.drag && tf.drag.T ? tf.drag.T : new DOMMatrix();
        const M = V.multiply(T);
        const pt = (x, y) => new DOMPoint(x, y).matrixTransform(M);
        const c = [pt(box.x, box.y), pt(box.x + box.w, box.y), pt(box.x + box.w, box.y + box.h), pt(box.x, box.y + box.h)];
        const r = 4 / v.s;
        const out = [`<path d="M${c.map((q) => `${q.x} ${q.y}`).join('L')}Z" fill="none" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`];
        const rotMode = tfRotOn();
        if (rotMode && (!tf.drag || tf.drag.type === 'move' || tf.drag.type === 'pivot')) {
          // Mode putar / miring: panah melengkung di sudut, panah dua arah di tepi, titik pusat bisa digeser
          const ctr = pt(box.x + box.w / 2, box.y + box.h / 2);
          const k = 1 / v.s;
          const glyph = (q, ang, d) => `<g transform="translate(${q.x} ${q.y}) rotate(${ang}) scale(${k})"><path d="${d}" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/></g>`;
          const CURVE = 'M-7 3A10 10 0 0 1 3 -7L3 -10.5L9 -5L3 0.5L3 -3A6 6 0 0 0 -3 3L0.5 3L-5 9L-10.5 3Z';
          const DOUBLE = 'M-10 0L-5 -5L-5 -2L5 -2L5 -5L10 0L5 5L5 2L-5 2L-5 5Z';
          TF_ROT.forEach(([, fx, fy]) => {
            const q = pt(box.x + box.w * fx, box.y + box.h * fy);
            const dx = q.x - ctr.x, dy = q.y - ctr.y, l = Math.hypot(dx, dy) || 1;
            const o = { x: q.x + dx / l * 13 * k, y: q.y + dy / l * 13 * k };
            out.push(glyph(o, Math.atan2(dy, dx) * 180 / Math.PI + 135, CURVE));
          });
          TF_SKEW.forEach(([, fx, fy]) => {
            const q = pt(box.x + box.w * fx, box.y + box.h * fy);
            const dx = q.x - ctr.x, dy = q.y - ctr.y, l = Math.hypot(dx, dy) || 1;
            const o = { x: q.x + dx / l * 13 * k, y: q.y + dy / l * 13 * k };
            out.push(glyph(o, Math.atan2(dy, dx) * 180 / Math.PI + 90, DOUBLE));
          });
          const pv = tfPivotOf(box);
          const pq = pt(pv.x, pv.y);
          out.push(`<g transform="translate(${pq.x} ${pq.y}) scale(${k})"><circle r="7" fill="none" stroke="#FFFFFF" stroke-width="3"/><circle r="7" fill="none" stroke="#2563EB" stroke-width="1.5"/><circle r="1.8" fill="#2563EB"/><path d="M0 -12V-7M0 7V12M-12 0H-7M7 0H12" stroke="#2563EB" stroke-width="1.5"/></g>`);
        } else if (rotMode && tf.drag && (tf.drag.type === 'rotate' || tf.drag.type === 'skew')) {
          const pv = tfPivotOf(box);
          const pq = new DOMPoint(pv.x, pv.y).matrixTransform(V);
          out.push(`<g transform="translate(${pq.x} ${pq.y}) scale(${1 / v.s})"><circle r="1.8" fill="#2563EB"/><path d="M0 -12V-7M0 7V12M-12 0H-7M7 0H12" stroke="#2563EB" stroke-width="1.5"/></g>`);
        } else if (!tf.drag || tf.drag.type !== 'rotate') {
          const top = pt(box.x + box.w / 2, box.y);
          const up = new DOMPoint(box.x + box.w / 2, box.y).matrixTransform(V);
          out.push(`<line x1="${top.x}" y1="${top.y}" x2="${up.x}" y2="${up.y - 22 / v.s}" stroke="#2563EB" stroke-width="1" vector-effect="non-scaling-stroke"/>`
            + `<circle cx="${up.x}" cy="${up.y - 22 / v.s}" r="${5 / v.s}" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
          TF_HANDLES.forEach(([, fx, fy]) => {
            const q = pt(box.x + box.w * fx, box.y + box.h * fy);
            out.push(`<rect x="${q.x - r}" y="${q.y - r}" width="${2 * r}" height="${2 * r}" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
          });
        }
        if (tf.drag && tf.drag.guides) {
          const g = tf.drag.guides;
          const vp = (x, y) => new DOMPoint(x, y).matrixTransform(V);
          const xm = 3 / v.s;
          g.lines.forEach((l) => {
            const a = vp(l.x1, l.y1), b2 = vp(l.x2, l.y2);
            out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b2.x}" y2="${b2.y}" stroke="#E11D84" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
            [a, b2].forEach((q) => out.push(`<path d="M${q.x - xm} ${q.y - xm}L${q.x + xm} ${q.y + xm}M${q.x + xm} ${q.y - xm}L${q.x - xm} ${q.y + xm}" stroke="#E11D84" stroke-width="1" vector-effect="non-scaling-stroke"/>`));
          });
          out.push(tfDistSvg(g.dist, V, g.eq));
        }
        if (!tf.drag && tf.measure) out.push(tfDistSvg(tf.measure, V));
        const bottom = pt(box.x + box.w / 2, box.y + box.h);
        const size = tf.drag && (tf.drag.type === 'rotate' || tf.drag.type === 'skew') ? `${tf.drag.type === 'skew' ? 'miring ' : ''}${round(tf.drag.angle || 0, 1)}°`
          : (() => { const b2 = tf.drag && tf.drag.T ? tfBoundsAfter() : box; return `${round(b2.w, 2)} × ${round(b2.h, 2)}`; })();
        const fs = 11 / v.s;
        out.push(`<g transform="translate(${bottom.x} ${bottom.y + 10 / v.s})"><rect x="${-size.length * fs * 0.32 - 6 / v.s}" y="0" width="${size.length * fs * 0.64 + 12 / v.s}" height="${18 / v.s}" rx="${4 / v.s}" fill="#2563EB"/><text x="0" y="${13 / v.s}" text-anchor="middle" font-size="${fs}" font-family="system-ui, sans-serif" font-weight="700" fill="#FFFFFF">${size}</text></g>`);
        tf.layer.innerHTML = out.join('');
      }

      function tfBoundsAfter() {
        const geo = tf.drag.geo.map((g) => ({ ...g, all: tfTransformed(g, tf.drag.T), subs: g.subs }));
        return tfBounds(geo) || tf.drag.box;
      }

      /** Bagian kotak transform di bawah pointer: handle resize, zona / handle putar, atau isi kotak. */
      function tfHit(e) {
        if (!opts.tf || !picked.size || !v || !v.art) return null;
        const inner = v.art.firstElementChild;
        const box = tfBounds(tfGeometry());
        if (!box || !inner.getScreenCTM()) return null;
        const S = inner.getScreenCTM();
        const sp = (x, y) => new DOMPoint(x, y).matrixTransform(S);
        const p = { x: e.clientX, y: e.clientY };
        if (tfRotOn()) {
          const pv = tfPivotOf(box);
          const pq = sp(pv.x, pv.y);
          if (Math.hypot(pq.x - p.x, pq.y - p.y) < 11) return { type: 'pivot', box };
          const ctr = sp(box.x + box.w / 2, box.y + box.h / 2);
          const at = (fx, fy) => { const q = sp(box.x + box.w * fx, box.y + box.h * fy); const dx = q.x - ctr.x, dy = q.y - ctr.y, l = Math.hypot(dx, dy) || 1; return { x: q.x + dx / l * 13, y: q.y + dy / l * 13 }; };
          for (const [name, fx, fy] of TF_ROT) { const o = at(fx, fy); if (Math.hypot(o.x - p.x, o.y - p.y) < 13) return { type: 'rotate', handle: name, box }; }
          for (const [name, fx, fy, axis] of TF_SKEW) { const o = at(fx, fy); if (Math.hypot(o.x - p.x, o.y - p.y) < 12) return { type: 'skew', handle: name, fx, fy, axis, box }; }
          const a2 = sp(box.x, box.y), b2 = sp(box.x + box.w, box.y + box.h);
          const inside2 = p.x >= Math.min(a2.x, b2.x) && p.x <= Math.max(a2.x, b2.x) && p.y >= Math.min(a2.y, b2.y) && p.y <= Math.max(a2.y, b2.y);
          if (inside2) { const under = partUnder(p.x, p.y); if (!under || picked.has(under.key)) return { type: 'move', box }; }
          return null;
        }
        const top = sp(box.x + box.w / 2, box.y);
        if (Math.hypot(top.x - p.x, top.y - 22 - p.y) < 12) return { type: 'rotate', box };
        for (const [name, fx, fy, cursor] of TF_HANDLES) {
          const q = sp(box.x + box.w * fx, box.y + box.h * fy);
          if (Math.hypot(q.x - p.x, q.y - p.y) < 10) return { type: 'scale', handle: name, fx, fy, cursor, box };
        }
        const a = sp(box.x, box.y), b = sp(box.x + box.w, box.y + box.h);
        const inside = p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x) && p.y >= Math.min(a.y, b.y) && p.y <= Math.max(a.y, b.y);
        if (inside) {
          // Area kosong / bolong di dalam kotak: jangan ikut menggeser; bentuk lain yang tampak di situ yang dipilih
          const under = partUnder(p.x, p.y);
          if (!under || picked.has(under.key)) return { type: 'move', box };
          return null;
        }
        // Sedikit di luar sudut = putar (seperti Figma)
        for (const [name, fx, fy] of TF_HANDLES) {
          if (name.length !== 2) continue;
          const q = sp(box.x + box.w * fx, box.y + box.h * fy);
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d >= 10 && d < 26) return { type: 'rotate', box };
        }
        return null;
      }

      const rootPoint = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(v.art.firstElementChild.getScreenCTM().inverse());

      function tfDown(e) {
        if (pointers.size) return false;
        tf.measure = null;
        lastPt = { x: e.clientX, y: e.clientY }; // titik untuk tombol Bentuk bertumpuk
        let hit = tfHit(e);
        let fresh = false;
        // Klik bentuk yang belum terpilih lalu langsung seret = pilih + pindah (seperti Figma)
        if (!hit) {
          fresh = true;
          const part = partUnder(e.clientX, e.clientY);
          if (!part) return false;
          if (!picked.has(part.key)) {
            if (!(e.shiftKey || opts.multi)) picked.clear();
            withGroup(parts.filter((p2) => p2.index === part.index && (part.sub === null || p2.key === part.key))).forEach((p2) => picked.add(p2.key));
            drawMarks();
          }
          hit = { type: 'move', box: tfBounds(tfGeometry()) };
          if (!hit.box) return false;
        }
        if (hit.type === 'move' && e.altKey) {
          tfDuplicate(true);  // Alt / Option + seret = duplikat lalu pindahkan salinannya
          hit = { type: 'move', box: tfBounds(tfGeometry()) };
        }
        const start = rootPoint(e);
        const c = tfRotOn() && (hit.type === 'rotate' || hit.type === 'skew') ? tfPivotOf(hit.box) : { x: hit.box.x + hit.box.w / 2, y: hit.box.y + hit.box.h / 2 };
        tf.drag = { ...hit, fresh, shift: e.shiftKey, id: e.pointerId, start, c, geo: tfGeometry(), T: null, from: { x: e.clientX, y: e.clientY }, moved: false, angle: 0,
          targets: hit.type === 'move' && tf.guides ? tfGuideTargets(new Set(tfSelection().map((x) => x.index))) : null };
        view.setPointerCapture(e.pointerId);
        return true;
      }

      /** Gerakan pointer digabung per frame layar (requestAnimationFrame) agar seret terasa mulus, tidak alot. */
      let tfPending = null, tfRaf = 0;
      function tfMove(e) {
        const dr = tf.drag;
        if (!dr || e.pointerId !== dr.id) return;
        tfPending = { pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey };
        if (!tfRaf) tfRaf = requestAnimationFrame(tfFlush);
      }
      function tfFlush() {
        if (tfRaf) cancelAnimationFrame(tfRaf);
        tfRaf = 0;
        const ev = tfPending;
        tfPending = null;
        if (ev && tf.drag) tfMoveNow(ev);
      }

      function tfMoveNow(e) {
        const dr = tf.drag;
        if (!dr || e.pointerId !== dr.id) return;
        // Ambang mulai seret: mouse 1 px (langsung ikut), sentuh 3 px (hindari geser tak sengaja)
        if (!dr.moved && Math.hypot(e.clientX - dr.from.x, e.clientY - dr.from.y) < (e.pointerType === 'mouse' ? 1 : 3)) return;
        dr.moved = true;
        const p = rootPoint(e);
        const box = dr.box;
        let T;
        if (dr.type === 'move') {
          let dx = p.x - dr.start.x, dy = p.y - dr.start.y;
          if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
          [dx, dy] = tfSnapMove(dr, dx, dy, !(e.ctrlKey || e.metaKey));
          T = new DOMMatrix().translate(dx, dy);
        } else if (dr.type === 'pivot') {
          tf.pivot = { x: p.x, y: p.y };
          return drawTf();
        } else if (dr.type === 'skew') {
          // Miring terhadap titik pusat: tepi atas / bawah = miring horizontal, kiri / kanan = vertikal
          if (dr.axis === 'x') {
            const hy = box.y + box.h * dr.fy;
            let a = Math.atan((p.x - dr.start.x) / ((hy - dr.c.y) || 1e-9)) * 180 / Math.PI; // tepi digeser dx → miring searah tarikan
            if (e.shiftKey) a = Math.round(a / 15) * 15;
            a = Math.max(-80, Math.min(80, a));
            dr.angle = a;
            T = tfAbout(dr.c.x, dr.c.y, new DOMMatrix().skewX(a));
          } else {
            const hx = box.x + box.w * dr.fx;
            let a = Math.atan((p.y - dr.start.y) / ((hx - dr.c.x) || 1e-9)) * 180 / Math.PI;
            if (e.shiftKey) a = Math.round(a / 15) * 15;
            a = Math.max(-80, Math.min(80, a));
            dr.angle = a;
            T = tfAbout(dr.c.x, dr.c.y, new DOMMatrix().skewY(a));
          }
        } else if (dr.type === 'rotate') {
          let a = (Math.atan2(p.y - dr.c.y, p.x - dr.c.x) - Math.atan2(dr.start.y - dr.c.y, dr.start.x - dr.c.x)) * 180 / Math.PI;
          if (e.shiftKey) a = Math.round(a / 15) * 15;
          dr.angle = ((a + 540) % 360) - 180;
          T = tfAbout(dr.c.x, dr.c.y, new DOMMatrix().rotate(dr.angle));
        } else {
          // Titik tetap: sisi / sudut seberang, atau tengah bila Alt / Option
          const center = e.altKey;
          const ax = center ? dr.c.x : box.x + box.w * (1 - dr.fx), ay = center ? dr.c.y : box.y + box.h * (1 - dr.fy);
          const hx = box.x + box.w * dr.fx, hy = box.y + box.h * dr.fy;
          let sx = dr.fx === 0.5 ? 1 : (p.x - ax) / ((hx - ax) || 1e-9);
          let sy = dr.fy === 0.5 ? 1 : (p.y - ay) / ((hy - ay) || 1e-9);
          if (e.shiftKey || tf.lock) {
            const s = dr.fx === 0.5 ? sy : dr.fy === 0.5 ? sx : (Math.abs(sx) > Math.abs(sy) ? sx : sy);
            sx = Math.sign(sx || 1) * Math.abs(s);
            sy = Math.sign(sy || 1) * Math.abs(s);
            if (dr.fx === 0.5) sx = Math.abs(s);
            if (dr.fy === 0.5) sy = Math.abs(s);
          }
          const tiny = 1e-3;
          if (Math.abs(sx) < tiny) sx = tiny * Math.sign(sx || 1);
          if (Math.abs(sy) < tiny) sy = tiny * Math.sign(sy || 1);
          T = tfAbout(ax, ay, new DOMMatrix().scale(sx, sy));
        }
        tfPreview(T);
      }

      function tfUp(e) {
        const dr = tf.drag;
        if (!dr || e.pointerId !== dr.id) return false;
        if (tfPending) tfFlush(); // gerakan terakhir yang belum tergambar ikut disimpan
        tf.drag = null;
        if (dr.type === 'pivot') { drawTf(); return true; }
        if (dr.moved && dr.T) {
          const label = dr.type === 'move' ? 'Pindah bentuk' : dr.type === 'rotate' ? 'Putar bentuk' : dr.type === 'skew' ? 'Miringkan bentuk' : 'Ubah ukuran bentuk';
          if (dr.type === 'move' && tf.pivot) tf.pivot = { x: tf.pivot.x + dr.T.e, y: tf.pivot.y + dr.T.f }; // titik pusat ikut digeser
          tfCommit(dr.T, label, dr.geo);
        } else {
          if (dr.pad) View.toast('Seret tombol ✥ Geser untuk menggeser bentuk terpilih tanpa menyentuhnya.');
          // Pilih banyak / Shift: ketuk bentuk yang sudah terpilih = keluarkan dari pilihan
          if (dr.type === 'move' && !dr.fresh && !dr.moved && !dr.pad && (opts.multi || dr.shift)) {
            const part = partUnder(dr.from.x, dr.from.y);
            if (part && picked.has(part.key)) {
              withGroup(parts.filter((p2) => p2.index === part.index)).forEach((p2) => picked.delete(p2.key));
              drawMarks();
              paintTf();
              return true;
            }
          }
          // Klik sekali lagi pada bentuk yang sudah terpilih = ganti handle ukuran ↔ putar / miring (seperti Inkscape)
          if (dr.type === 'move' && !dr.fresh && !dr.moved) {
            tf.rot = !tfRotOn();
            tf.rotKey = tfPickKey();
            if (!tf.rot) tf.pivot = null;
          }
          drawTf();
        }
        paintTf();
        return true;
      }

      function tfFlip(horizontal) {
        const box = tfBounds(tfGeometry());
        if (!box) return;
        tfCommit(tfAbout(box.x + box.w / 2, box.y + box.h / 2, new DOMMatrix().scale(horizontal ? -1 : 1, horizontal ? 1 : -1)), horizontal ? 'Flip horizontal' : 'Flip vertikal');
      }

      function tfNudge(dx, dy) {
        tfCommit(new DOMMatrix().translate(dx, dy), 'Geser bentuk');
      }

      /** Ubah lewat angka di panel: X / Y (posisi), W / H (ukuran, dari kiri-atas), sudut. */
      function tfSet(key, value) {
        const box = tfBounds(tfGeometry());
        const n = Number(value);
        if (!box || !Number.isFinite(n)) return;
        let T;
        if (key === 'x') T = new DOMMatrix().translate(n - box.x, 0);
        else if (key === 'y') T = new DOMMatrix().translate(0, n - box.y);
        else if (key === 'r') T = tfAbout(box.x + box.w / 2, box.y + box.h / 2, new DOMMatrix().rotate(n));
        else {
          if (n <= 0) return;
          let sx = key === 'w' ? n / (box.w || 1) : 1, sy = key === 'h' ? n / (box.h || 1) : 1;
          if (tf.lock) { if (key === 'w') sy = sx; else sx = sy; }
          T = tfAbout(box.x, box.y, new DOMMatrix().scale(sx, sy));
        }
        tfCommit(T, key === 'r' ? 'Putar bentuk' : key === 'x' || key === 'y' ? 'Pindah bentuk' : 'Ubah ukuran bentuk');
      }

      /** Pilih ulang bentuk setelah urutan / jumlah bentuk berubah. */
      function tfReselect(nodes) {
        const item = currentItem();
        if (!item) return;
        const els = Cleanup.shapesOf(item.node);
        const idx = new Set(nodes.map((n) => els.indexOf(n)).filter((i) => i >= 0));
        picked.clear();
        parts.filter((part) => idx.has(part.index)).forEach((part) => picked.add(part.key));
        drawMarks();
      }

      const isShapeEl = (n) => n && n.nodeType === 1 && n.localName !== 'defs' && !n.hasAttribute('data-kd-backgroup');

      /** Urutan layer: maju / mundur satu lapis, atau paling depan / belakang (urutan tampil seluruh ikon). */
      function tfOrder(dir) {
        const item = currentItem();
        const sel = tfSelection();
        if (!item || !sel.length) return;
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const labels = { up: 'Maju satu lapis', down: 'Mundur satu lapis', top: 'Paling depan', bottom: 'Paling belakang' };
        let nodes = [];
        let changed = false;
        History.label(labels[dir]);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          nodes = [...new Set(sel.map((s) => els[s.index]).filter(Boolean))];
          const before = Cleanup.shapesOf(item.node);
          changed = Layers.reorder(item.node, nodes, dir);
          const after = Cleanup.shapesOf(item.node);
          changed = changed && (before.length !== after.length || before.some((n, i) => n !== after[i]));
        });
        Cleanup.commit([item]);
        refresh();
        tfReselect(nodes);
        if (!changed) View.toast(dir === 'up' || dir === 'top' ? 'Bentuk ini sudah paling depan.' : 'Bentuk ini sudah paling belakang.');
      }

      /** Duplikat bentuk / potongan terpilih tepat di tempatnya; salinan langsung terpilih. */
      function tfDuplicate(silent) {
        const item = currentItem();
        const sel = tfSelection();
        if (!item || !sel.length) return;
        const copies = [];
        History.label('Duplikat bentuk');
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          const gAll = new Map(), gSel = new Map(), gNew = new Map();
          els.forEach((n) => { const g = n.getAttribute(GRP); if (g) gAll.set(g, (gAll.get(g) || 0) + 1); });
          sel.forEach(({ index, subs }) => { const g = !subs && els[index] && els[index].getAttribute(GRP); if (g) gSel.set(g, (gSel.get(g) || 0) + 1); });
          sel.forEach(({ index, subs }) => {
            const node = els[index];
            if (!node) return;
            const copy = cloneShape(node, !subs);
            const g = copy.getAttribute(GRP);
            if (g && !subs && gSel.get(g) === gAll.get(g)) {
              if (!gNew.has(g)) gNew.set(g, newGroupId(els, [...gNew.values()]));
              copy.setAttribute(GRP, gNew.get(g));
            } else if (g) copy.removeAttribute(GRP);
            let out = copy;
            if (subs) {
              out = sbAsPath(copy);
              const all = parsePath(node.localName === 'path' ? node.getAttribute('d') : Outline.geometry(node));
              out.setAttribute('d', pathOf(all.filter((_, si) => subs.has(si))));
            }
            node.parentNode.insertBefore(out, node.nextSibling);
            copies.push(out);
          });
        });
        Cleanup.commit([item]);
        refresh();
        tfReselect(copies);
        if (!silent) View.toast(`${copies.length} bentuk diduplikat di tempat. Seret untuk memindahkan salinannya.`);
      }

      function toggleTf() {
        opts.tf = !opts.tf;
        if (opts.tf) {
          if (opts.edit) { opts.edit = false; ed.index = null; ed.subs = null; ed.sel.clear(); drawEdit(); paintEditbar(); }
          if (opts.sb) { opts.sb = false; sb.regions = []; sb.scope = null; sbRender(); paintSbbar(); }
          opts.pick = false; opts.stk = false; opts.pcolor = false;
        }
        if (!selecting()) picked.clear();
        if (hits) hits.style.display = selecting() || opts.edit ? '' : 'none';
        paintChrome();
        drawMarks();
      }

      /** Panel Transform: angka X / Y / W / H / sudut, kunci rasio, flip, urutan layer, duplikat. */
      function paintTf() {
        if (!el) return;
        const bar = $('#kd-ins-tfbar', el);
        bar.classList.toggle('hidden', !opts.tf);
        drawTf();
        if (!opts.tf || tf.drag) return;
        const box = picked.size ? tfBounds(tfGeometry()) : null;
        // Render ulang hanya bila isinya berubah (geser / zoom kanvas tidak mengganggu yang sedang diketik)
        const sig = [v && v.id, [...picked].sort().join(','), box ? [box.x, box.y, box.w, box.h].map((n) => round(n, 2)).join(',') : '', tf.lock, tf.alignBy, iso ? 1 : 0].join('|');
        if (sig === tf.sig && bar.firstElementChild) return;
        if (bar.contains(document.activeElement) && document.activeElement.matches('input') && sig.split('|')[1] === String(tf.sig || '').split('|')[1]) return;
        tf.sig = sig;
        const alignSets = box ? tfAlignSets() : { more: false, bagian: false, islands: [] };
        const compInfo = box ? tfCompoundInfo() : { shapes: 0, compound: 0, pieces: 0 };
        const f = 'w-full h-8 rounded-md border border-kd-line px-2 text-xs font-semibold text-kd-ink bg-white outline-none focus:border-kd-brand disabled:opacity-40';
        const num = (k, label, val) => `<label class="flex items-center gap-1 text-[11px] text-kd-muted"><span class="w-4 shrink-0 font-bold">${label}</span><input type="number" step="0.5" data-tf="${k}" value="${box ? round(val, 2) : ''}" ${box ? '' : 'disabled'} class="${f}"></label>`;
        const b = (act, ic, label, title) => `<button type="button" data-ins="${act}" class="${btn} ${off} disabled:opacity-40" title="${title}" ${box ? '' : 'disabled'}>${ic ? icon(ic, 'w-4 h-4') : ''}${label}</button>`;
        bar.innerHTML = `
          <p class="text-[11px] text-kd-ink mb-2" title="${box
            ? 'Seret untuk pindah · handle untuk ubah ukuran (Shift = kunci rasio, Alt / Option = dari tengah) · di luar sudut / bulatan atas untuk putar (Shift = 15°).'
            : 'Ketuk bentuk untuk memilih (Pilih banyak / Shift untuk beberapa), lalu seret untuk memindah.'}">${box ? `<b>${tfSelection().length} bentuk dipilih</b>` : 'Ketuk bentuk untuk memilih'} <span class="kd-info">i</span></p>
          ${alignSets.more ? `<div class="flex w-full rounded-lg border border-kd-line bg-white p-0.5 mt-1" role="group" aria-label="Acuan ratakan">
            ${[['bentuk', 'Bentuk utuh', 'Ratakan bentuk secara utuh (bila sudah rata, otomatis per bagian)'], ['bagian', `Bagian (${alignSets.islands.length})`, 'Ratakan tiap potongan di dalam bentuk, mis. titik-titik pada satu deretan']]
              .map(([k, t, tt]) => `<button type="button" data-ins="tfalignby" data-value="${k}" aria-pressed="${tf.alignBy === k}" title="${tt}" class="flex-1 min-w-0 h-7 px-2 rounded-md text-[11px] font-bold truncate ${tf.alignBy === k ? 'bg-kd-brand-light text-kd-brand-dark' : 'text-kd-ink hover:text-kd-brand'}">${t}</button>`).join('')}
          </div>` : ''}
          <p class="text-[11px] font-bold text-kd-ink ${alignSets.more ? 'mt-1.5' : 'mt-1'} mb-1">Ratakan ${alignSets.bagian ? 'antarbagian' : tfSelection().length > 1 ? 'antarbentuk' : 'ke batas ikon'}</p>
          <div class="flex flex-wrap gap-1">
            ${[['left', 'Kiri (Alt+A)', 'M4 3v18M8 8h12M8 16h7'], ['hcenter', 'Tengah horizontal (Alt+H)', 'M12 3v18M5 8h14M8 16h8'], ['right', 'Kanan (Alt+D)', 'M20 3v18M4 8h12M9 16h7'],
               ['top', 'Atas (Alt+W)', 'M3 4h18M8 8v12M16 8v7'], ['vcenter', 'Tengah vertikal (Alt+V)', 'M3 12h18M8 5v14M16 8v8'], ['bottom', 'Bawah (Alt+S)', 'M3 20h18M8 4v12M16 9v7']]
              .map(([w, t, d]) => `<button type="button" data-ins="tfalign" data-where="${w}" class="${btn} ${off} disabled:opacity-40" title="Ratakan ${t}" aria-label="Ratakan ${t}" ${box ? '' : 'disabled'}><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${d}"/></svg></button>`).join('')}
          </div>
          <div class="flex flex-wrap gap-1.5 mt-1.5">
            ${b('tfdisth', null, '⇿ Jarak horizontal', 'Samakan jarak horizontal (Ctrl+Alt+H) — min. 3 bentuk')}${b('tfdistv', null, '↕ Jarak vertikal', 'Samakan jarak vertikal (Ctrl+Alt+V) — min. 3 bentuk')}
            ${b('tftidy', null, '▦ Tidy up', 'Susun rapi dengan jarak seragam (Ctrl+Alt+T)')}
          </div>
          <p class="text-[11px] font-bold text-kd-ink mt-3 mb-1.5 pt-2.5 border-t border-kd-line/70">Posisi &amp; ukuran</p>
          <div class="grid grid-cols-2 gap-1.5">
            ${num('x', 'X', box && box.x)}${num('y', 'Y', box && box.y)}
            ${num('w', 'W', box && box.w)}${num('h', 'H', box && box.h)}
            ${num('r', '°', 0)}
            <button type="button" data-ins="tflock" aria-pressed="${tf.lock}" class="${btn} ${tf.lock ? on : off}" title="Kunci rasio saat mengubah ukuran">${tf.lock ? '🔒' : '🔓'} Kunci rasio</button>
          </div>
          <div class="flex flex-wrap gap-1.5 mt-1.5">
            ${b('tfflipx', null, '⇋ Flip H', 'Balik horizontal (Shift+H)')}${b('tfflipy', null, '⇵ Flip V', 'Balik vertikal (Shift+V)')}
          </div>
          <label class="flex items-center gap-2 mt-2 text-[11px] text-kd-ink cursor-pointer">
            <input type="checkbox" data-tfguides ${tf.guides ? 'checked' : ''} class="accent-[#2563EB]">Smart guide & jarak saat memindah (tahan Ctrl / Cmd untuk lepas snap · Alt / Option + arahkan kursor = ukur jarak)
          </label>
          <div id="kd-ins-tfstyle"></div>
          <p class="text-[11px] font-bold text-kd-ink mt-3 mb-1.5 pt-2.5 border-t border-kd-line/70">Bentuk</p>
          <div class="flex flex-wrap gap-1.5">
            ${b('tfdup', 'squares', 'Duplikat', 'Duplikat di tempat (Ctrl/Cmd+D) · Alt / Option + seret')}
            <button type="button" data-ins="tfbreak" class="${btn} ${off} disabled:opacity-40" title="Pecah bentuk gabungan jadi bentuk terpisah per potongan; lubang tetap ikut badannya (Shift+Ctrl/Cmd+K)" ${compInfo.compound ? '' : 'disabled'}><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="7" cy="7" r="4"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M14 4l6 6M20 4l-6 6" stroke-linecap="round"/></svg>Pecah</button>
            <button type="button" data-ins="tfcombine" class="${btn} ${off} disabled:opacity-40" title="Gabung bentuk terpilih jadi satu bentuk; warna mengikuti bentuk paling atas (Ctrl/Cmd+K)" ${compInfo.shapes > 1 ? '' : 'disabled'}><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="9" r="5"/><rect x="11" y="11" width="9" height="9" rx="1"/></svg>Gabung</button>
          </div>
          ${compInfo.compound ? `<p class="mt-1.5 rounded-md bg-amber-50 border border-amber-200 px-2 py-1 text-[11px] text-amber-800"><b>${compInfo.compound > 1 ? `${compInfo.compound} bentuk gabungan` : '1 bentuk gabungan'} · ${compInfo.pieces} potongan</b> — ${iso ? 'mode isolasi: klik satu potongan untuk diedit sendiri, Esc untuk keluar.' : 'klik memilih seluruh bentuk. <b>Klik dua kali / Enter</b> untuk mengedit satu potongan, atau <b>Pecah</b> agar tiap potongan jadi bentuk sendiri.'}</p>` : ''}
          <p class="text-[11px] font-bold text-kd-ink mt-3 mb-1.5 pt-2.5 border-t border-kd-line/70">Urutan layer</p>
          <div class="flex flex-wrap gap-1.5">
            ${b('tftop', null, '⤒ Paling depan', 'Ctrl/Cmd+Shift+]')}${b('tfup', null, '↑ Maju', 'Ctrl/Cmd+]')}
            ${b('tfdown', null, '↓ Mundur', 'Ctrl/Cmd+[')}${b('tfbottom', null, '⤓ Paling belakang', 'Ctrl/Cmd+Shift+[')}
          </div>`;
        paintTfStyle(true);
      }

      /* ---------- offset vector (seperti Figma): garis bentuk dilebarkan keluar / disusutkan ke dalam ---------- */

      const offv = { open: false, value: 2, join: 'miter', keep: true, sig: null, layer: null, timer: 0 };
      const OFF_JOINS = [['miter', 'Runcing'], ['round', 'Bulat'], ['bevel', 'Potong']];

      /** Bentuk sasaran: Transform = bentuk terpilih; Edit titik = bentuk yang sedang diedit. */
      function offTargets() {
        if (opts.tf && picked.size) return tfGeometry();
        if (opts.edit && ed.subs && ed.index !== null) return tfGeometry([{ index: ed.index, subs: null }]);
        return [];
      }

      /** Offset satu bentuk (jarak dalam satuan ikon) → subpath di koordinat lokal bentuk, atau null bila habis. */
      function offsetSubs(g, dist, join) {
        const P = window.paper, PO = window.paperjsOffset;
        const subs = g.subs ? g.all.filter((_, si) => g.subs.has(si)) : g.all;
        if (!P || !PO || !subs.length) return null;
        const src = P.PathItem.create(pathOf(subs));
        if (src.remove) src.remove();
        src.transform(new P.Matrix(g.m.a, g.m.b, g.m.c, g.m.d, g.m.e, g.m.f));
        // Arah subpath diseragamkan dulu agar lubang ikut melebar / menyempit dengan benar
        if (subs.every((sp) => sp.closed) && src.reorient) src.reorient(getComputedStyle(g.clone).fillRule !== 'evenodd', true);
        let out = null;
        try { out = PO.offset(src, dist, { join, limit: 10, insert: false }); } catch (err) { out = null; }
        if (!out || !out.pathData) return null;
        const inv = g.m.inverse();
        out.transform(new P.Matrix(inv.a, inv.b, inv.c, inv.d, inv.e, inv.f));
        const res = parsePath(out.pathData).filter((sp) => sp.nodes.length > 1);
        if (out.remove) out.remove();
        return res.length ? res : null;
      }

      /** Pratinjau hasil offset di kanvas (magenta putus-putus), ditunda sedikit agar ringan saat slider digeser. */
      function offPreview() {
        clearTimeout(offv.timer);
        offv.timer = setTimeout(() => {
          if (!offv.layer || !v || !v.art) return;
          const geo = offv.open && Number(offv.value) ? offTargets() : [];
          const inner = v.art.firstElementChild;
          if (!geo.length || !window.paper || !inner.getScreenCTM()) return offv.layer.replaceChildren();
          const V = dm(svg.getScreenCTM().inverse().multiply(inner.getScreenCTM()));
          offv.layer.innerHTML = geo.map((g) => {
            const res = offsetSubs(g, Number(offv.value), offv.join);
            if (!res) return '';
            const M = V.multiply(g.m);
            return `<path d="${pathOf(res)}" transform="matrix(${M.a} ${M.b} ${M.c} ${M.d} ${M.e} ${M.f})" fill="#E11D84" fill-opacity="0.08" stroke="#E11D84" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`;
          }).join('');
        }, 50);
      }

      /** Tahap 1 → 2: tombol Offset vector di toolbar membuka bar pengaturan offset (pratinjau langsung di kanvas). */
      function offFloatOpen() {
        if (!opts.tf || !picked.size) return View.toast('Pilih bentuk dulu, lalu tekan Offset vector.', 'error');
        offv.prevOpen = offv.open;
        offv.fl = true;
        offv.open = true;
        if (!Number(offv.value)) offv.value = 2;
        offv.sig = null;
        paintFloat();
        paintOffbar();
        Outline.ready().then(offPreview).catch(() => View.toast('Gagal memuat pustaka offset. Periksa koneksi internet lalu coba lagi.', 'error'));
        const inp = floatEl && floatEl.querySelector('[data-offf="value"]');
        if (inp && !coarse()) { inp.focus(); inp.select(); }
      }

      /** Tutup bar offset (Batal / Esc / pilihan hilang); pratinjau dihapus, toolbar kembali. */
      function offFloatClose(silent) {
        if (!offv.fl) return;
        offv.fl = false;
        offv.open = !!offv.prevOpen;
        offv.sig = null;
        clearTimeout(offv.timer);
        if (offv.layer) offv.layer.replaceChildren();
        if (silent) return;
        paintFloat();
        paintOffbar();
      }

      async function offFloatApply() {
        const item = currentItem();
        const before = item && item.text;
        await offApply();
        const after = currentItem();
        if (after && after.text !== before) offFloatClose(); // berhasil → toolbar kembali; gagal → bar tetap terbuka
      }

      /** Buka / tutup bagian Offset vector (pustaka Paper.js dimuat saat pertama dibuka). */
      function offToggle() {
        offv.open = !offv.open;
        paintOffbar();
        if (offv.open) Outline.ready().then(offPreview).catch(() => View.toast('Gagal memuat pustaka offset. Periksa koneksi internet lalu coba lagi.', 'error'));
      }

      function offSet(value) {
        const n = parseFloat(value);
        offv.value = Number.isFinite(n) ? n : 0;
        offPreview();
      }

      /** Salinan bentuk tanpa atribut khusus lapisan / posisi garis (gaya garis "belakang" dibawa ke salinannya). */
      function cloneShape(node, deep) {
        const copy = node.cloneNode(deep);
        const back = StrokeEdit.backOf(node);
        ['id', 'data-kd-back', 'data-kd-layer', 'data-kd-clip', 'data-kd-clip-prev', 'data-kd-pos'].forEach((a) => copy.removeAttribute(a));
        if (back) ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray'].forEach((p) => {
          const val = back.style.getPropertyValue(p);
          if (val) copy.style.setProperty(p, val);
        });
        if (copy.hasAttribute('clip-path') && node.getAttribute('data-kd-clip')) copy.removeAttribute('clip-path');
        return copy;
      }

      /** Terapkan offset (satu langkah urungkan). Simpan bentuk asli = hasil jadi bentuk baru. */
      async function offApply() {
        const item = currentItem();
        const dist = Number(offv.value);
        if (!item || !offTargets().length) return;
        if (!dist) return View.toast('Isi jarak offset selain 0 (positif = keluar, negatif = ke dalam).', 'error');
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        try { await Outline.ready(); } catch (err) { return View.toast('Gagal memuat pustaka offset. Periksa koneksi internet lalu coba lagi.', 'error'); }
        const results = offTargets().map((g) => ({ g, subs: offsetSubs(g, dist, offv.join) })).filter((r) => r.subs);
        if (!results.length) return View.toast('Offset ke dalam terlalu besar — bentuknya habis. Kecilkan nilainya.', 'error');
        const made = [];
        History.label(`Offset vector ${dist > 0 ? '+' : ''}${round(dist, 2)}`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          results.forEach(({ g, subs }) => {
            const node = els[g.index];
            if (!node) return;
            if (offv.keep) {
              const out = sbAsPath(cloneShape(node, true));
              out.setAttribute('d', pathOf(subs));
              // Melebar → di belakang aslinya (seperti outline stiker); menyusut → di depan agar terlihat
              node.parentNode.insertBefore(out, dist > 0 ? node : node.nextSibling);
              made.push(out);
            } else {
              const back = StrokeEdit.backOf(node);
              const out = sbAsPath(node);
              if (back) sbAsPath(back);
              const rest = g.subs ? g.all.filter((_, si) => !g.subs.has(si)) : [];
              out.setAttribute('d', pathOf(rest.concat(subs)));
              made.push(out);
            }
          });
        });
        Cleanup.commit([item]);
        refresh();
        if (opts.tf) tfReselect(made);
        else if (opts.edit) {
          const idx = Cleanup.shapesOf(item.node).indexOf(made[0]);
          if (idx >= 0) editLoad(idx);
          paintEditbar();
        }
        offv.sig = null;
        paintOffbar();
        View.toast(`Offset ${dist > 0 ? '+' : ''}${round(dist, 2)} diterapkan ke ${made.length} bentuk${offv.keep ? ' (bentuk asli disimpan)' : ''}.`);
      }

      /** Bagian Offset vector di panel samping (tampil di mode Transform dengan pilihan, atau Edit titik dengan bentuk aktif). */
      function paintOffbar() {
        if (!el) return;
        const bar = $('#kd-ins-offbar', el);
        const geo = (opts.tf && picked.size) || (opts.edit && ed.subs);
        bar.classList.toggle('hidden', !geo);
        if (!geo) {
          offv.sig = null;
          clearTimeout(offv.timer);
          if (offv.layer) offv.layer.replaceChildren();
          return;
        }
        const item = currentItem();
        const target = opts.tf ? `t${[...picked].sort().join(',')}` : `e${ed.index}`;
        const sig = [offv.open, offv.join, offv.keep, target, item && item.text].join('|');
        if (sig === offv.sig && bar.firstElementChild) return;
        offv.sig = sig;
        const count = opts.tf ? tfSelection().length : 1;
        const vb = item ? item.viewBox : { w: 24, h: 24 };
        const maxV = Math.max(5, Math.ceil(Math.max(vb.w, vb.h) / 8));
        const val = Math.max(-maxV, Math.min(maxV, offv.value));
        const field = 'h-8 rounded-md border border-kd-line px-2 text-xs font-semibold text-kd-ink bg-white outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20';
        const head = (t) => `<p class="text-[11px] font-bold text-kd-muted mb-1">${t}</p>`;
        bar.innerHTML = `
          <button type="button" data-ins="offtoggle" aria-expanded="${offv.open}" class="w-full flex items-center gap-2 text-left">
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-kd-brand" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 8h8v8H8z"/><path d="M4 4h16v16H4z" stroke-dasharray="3 2.5"/></svg>
            <span class="flex-1 text-[11px] font-bold text-kd-ink">Offset vector</span>
            <span class="text-[10px] text-kd-muted">${opts.tf ? `${count} bentuk` : 'bentuk aktif'}</span>
            ${icon('chevronDown', `w-4 h-4 text-kd-muted transition-transform ${offv.open ? 'rotate-180' : ''}`)}
          </button>
          ${offv.open ? `<div class="space-y-3 mt-2.5 text-xs">
            <p class="text-[11px] text-kd-muted">Positif = melebar keluar, negatif = menyusut ke dalam (satuan ikon). Pratinjau: garis magenta putus-putus.</p>
            <div>
              ${head('Jarak')}
              <div class="flex items-center gap-2">
                <input type="range" data-off="range" min="${-maxV}" max="${maxV}" step="0.5" value="${val}" aria-label="Jarak offset" class="min-w-0 flex-1 accent-[#2563EB]">
                <input type="number" data-off="value" step="0.5" value="${round(offv.value, 2)}" aria-label="Jarak offset (angka)" class="${field} w-16 shrink-0">
              </div>
            </div>
            <div>
              ${head('Sudut')}
              <div class="flex w-full rounded-lg border border-kd-line bg-white p-0.5" role="group" aria-label="Sudut offset">
                ${OFF_JOINS.map(([j, label]) => `<button type="button" data-ins="offjoin" data-value="${j}" aria-pressed="${offv.join === j}" class="inline-flex flex-1 min-w-0 items-center justify-center gap-1 h-7 px-2 rounded-md text-[11px] font-bold ${offv.join === j ? 'bg-kd-brand-light text-kd-brand-dark' : 'text-kd-ink hover:text-kd-brand'}"><svg viewBox="0 0 20 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="${j}"><path d="M4 18L12 6l8 12"/></svg><span class="truncate">${label}</span></button>`).join('')}
              </div>
            </div>
            <label class="flex items-start gap-2 text-[11px] text-kd-ink cursor-pointer">
              <input type="checkbox" data-off="keep" ${offv.keep ? 'checked' : ''} class="mt-0.5 accent-[#2563EB]">
              <span>Simpan bentuk asli — hasil offset jadi bentuk baru (melebar: di belakang, menyusut: di depan)</span>
            </label>
            <button type="button" data-ins="offapply" class="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-kd-brand text-white text-xs font-bold hover:opacity-90">${icon('check', 'w-4 h-4')}Terapkan offset</button>
          </div>` : ''}`;
        offPreview();
      }

      /* ---------- alignment, distribute, tidy up, smart guide ---------- */

      /** Simpan geser berbeda per bentuk: [{ g, dx, dy }] (satu langkah urungkan). */
      function tfCommitEach(moves, label) {
        const item = currentItem();
        const list = moves.filter((mv) => Math.abs(mv.dx) > 1e-6 || Math.abs(mv.dy) > 1e-6);
        if (!item) return;
        if (!list.length) return View.toast('Sudah rata — tidak ada yang berubah.');
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        History.label(label);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          // Beberapa bagian dari bentuk yang sama digeser berantai agar tidak saling menimpa
          const byIndex = new Map();
          list.forEach((mv) => {
            if (!byIndex.has(mv.g.index)) byIndex.set(mv.g.index, []);
            byIndex.get(mv.g.index).push(mv);
          });
          byIndex.forEach((mvs, index) => {
            const node = els[index];
            if (!node) return;
            const back = StrokeEdit.backOf(node);
            const el = sbAsPath(node);
            if (back) sbAsPath(back);
            let subs = mvs[0].g.all;
            mvs.forEach(({ g, dx, dy }) => { subs = tfTransformed({ ...g, all: subs }, new DOMMatrix().translate(dx, dy)); });
            el.setAttribute('d', pathOf(subs));
          });
        });
        Cleanup.commit([item]);
        refresh();
      }

      /** Bentuk terpilih + kotak batas masing-masing (koordinat ikon). */
      const tfBoxesOf = (geo) => geo.map((g) => ({ g, b: tfBounds([g]) })).filter((x) => x.b);
      const tfBoxes = () => tfBoxesOf(tfGeometry());

      /**
       * Bagian di dalam bentuk terpilih: tiap potongan terpisah (mis. satu titik dari deretan titik
       * yang tergabung dalam satu path) + lubang-lubangnya. Bentuk dengan 1 potongan tetap utuh.
       */
      function tfIslands(geo) {
        const out = [];
        (geo || tfGeometry()).forEach((g) => {
          const own = parts.filter((p) => p.index === g.index && p.sub !== null && (!g.subs || g.subs.has(p.sub)));
          const bodies = own.filter((p) => !isHole(p));
          if (bodies.length < 2) { out.push(g); return; }
          bodies.forEach((bp) => {
            const set = new Set([bp.sub]);
            own.forEach((q) => { if (isHole(q) && holeHost(q) === bp) set.add(q.sub); });
            out.push({ ...g, subs: set });
          });
        });
        return out;
      }

      /** Pasangan acuan: { shapes, islands, bagian } — bagian = mode per bagian dipilih & tersedia. */
      function tfAlignSets() {
        const geo = tfGeometry();
        const shapes = tfBoxesOf(geo);
        const islands = tfBoxesOf(tfIslands(geo));
        return { shapes, islands, more: islands.length > shapes.length, bagian: tf.alignBy === 'bagian' && islands.length > shapes.length };
      }

      const tfMoved = (moves) => moves.some((mv) => Math.abs(mv.dx) > 1e-6 || Math.abs(mv.dy) > 1e-6);

      function tfAlignMoves(items, where) {
        const R = items.length > 1 ? tfBounds(items.map((x) => x.g)) : currentItem().viewBox;
        return items.map(({ g, b }) => {
          let dx = 0, dy = 0;
          if (where === 'left') dx = R.x - b.x;
          else if (where === 'hcenter') dx = R.x + R.w / 2 - (b.x + b.w / 2);
          else if (where === 'right') dx = R.x + R.w - (b.x + b.w);
          else if (where === 'top') dy = R.y - b.y;
          else if (where === 'vcenter') dy = R.y + R.h / 2 - (b.y + b.h / 2);
          else if (where === 'bottom') dy = R.y + R.h - (b.y + b.h);
          return { g, dx, dy };
        });
      }

      /**
       * Jalankan perataan dengan acuan bentuk utuh; bila tidak ada yang berubah / bentuknya kurang
       * dan bentuk terpilih berisi beberapa potongan → otomatis per bagian (titik-titik ikut rata).
       */
      function tfRunAligned(compute, minCount, label) {
        const item = currentItem();
        if (!item) return;
        const { shapes, islands, more, bagian } = tfAlignSets();
        if (!shapes.length) return;
        let moves = null, perPart = bagian;
        if (!perPart && shapes.length >= minCount) moves = compute(shapes);
        if (more && (!moves || !tfMoved(moves)) && islands.length >= minCount) { moves = compute(islands); perPart = true; }
        if (!moves) {
          return View.toast(minCount >= 3
            ? 'Pilih minimal 3 bentuk (atau bentuk berisi minimal 3 potongan, mis. deretan titik) untuk meratakan jaraknya.'
            : 'Pilih minimal 2 bentuk (atau bentuk berisi beberapa potongan) untuk dirapikan.', 'error');
        }
        const changed = tfMoved(moves);
        tfCommitEach(moves, perPart ? `${label} (per bagian)` : label);
        if (changed && perPart && !bagian) View.toast(`Diratakan per bagian — ${islands.length} potongan di dalam bentuk ikut dirapikan.`);
      }

      /* ---------- Pecah (break apart) & Gabung (combine) ---------- */

      /** Indeks bentuk utuh yang tersentuh pilihan (urut layer). */
      const tfPickedIndices = () => [...new Set(tfSelection().map((x) => x.index))].sort((a, b) => a - b);

      /** Jumlah potongan terpisah (badan, lubang tidak dihitung) di sebuah bentuk. */
      const tfBodyCount = bodyCount;

      /** Ringkasan pilihan: berapa bentuk gabungan & total potongannya. */
      function tfCompoundInfo() {
        const idx = tfPickedIndices();
        let compound = 0, pieces = 0;
        idx.forEach((i) => { const n = tfBodyCount(i); if (n > 1) { compound++; pieces += n; } });
        return { shapes: idx.length, compound, pieces };
      }

      /** Buang lapisan garis belakang sebuah bentuk (bila ada) lalu bentuknya sendiri. */
      function tfRemoveShape(node) {
        const back = StrokeEdit.backOf(node);
        if (back) {
          const g = back.parentNode;
          back.remove();
          if (g && !g.firstElementChild) g.remove();
        }
        const parent = node.parentNode;
        node.remove();
        if (parent && parent.localName === 'g' && !parent.firstElementChild) parent.remove();
      }

      /**
       * Pecah: bentuk gabungan → satu bentuk per potongan. Lubang tetap ikut badannya
       * (seperti "Split Path" di Inkscape), warna / garis / urutan layer sama.
       */
      function tfBreakApart() {
        const item = currentItem();
        if (!item || !picked.size) return;
        const idx = tfPickedIndices().filter((i) => tfBodyCount(i) > 1);
        if (!idx.length) return View.toast('Bentuk terpilih sudah terpisah — tidak ada bentuk gabungan untuk dipecah.', 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const geo = tfGeometry(idx.map((index) => ({ index, subs: null })));
        const plan = geo.map((g) => ({ index: g.index, all: g.all, sets: tfIslands([g]).map((x) => x.subs) }))
          .filter((x) => x.sets.length > 1 && x.sets.every(Boolean));
        if (!plan.length) return View.toast('Bentuk ini tidak bisa dipecah.', 'error');
        const made = [];
        let pieces = 0;
        exitIso(true);
        History.label('Pecah bentuk');
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          plan.forEach(({ index, all, sets }) => {
            const node = els[index];
            if (!node || !node.parentNode) return;
            // Subpath yang bukan badan / lubang terdeteksi (jarang) ikut potongan pertama agar tidak hilang
            const used = new Set(sets.flatMap((set) => [...set]));
            const rest = all.map((_, si) => si).filter((si) => !used.has(si));
            sets.forEach((set, k) => {
              const keep = new Set([...set, ...(k === 0 ? rest : [])]);
              const out = sbAsPath(cloneShape(node, true));
              out.setAttribute('d', pathOf(all.filter((_, si) => keep.has(si))));
              node.parentNode.insertBefore(out, node);
              made.push(out);
              pieces++;
            });
            tfRemoveShape(node);
          });
        });
        Cleanup.commit([item]);
        refresh();
        tfReselect(made);
        paintTf();
        View.toast(`${plan.length > 1 ? `${plan.length} bentuk gabungan` : 'Bentuk gabungan'} dipecah jadi ${pieces} bentuk terpisah. Ctrl/Cmd+Z untuk membatalkan.`);
      }

      /** Gabung: beberapa bentuk → satu path (warna & garis dari bentuk paling atas). */
      function tfCombine() {
        const item = currentItem();
        if (!item || !picked.size) return;
        const idx = tfPickedIndices();
        if (idx.length < 2) return View.toast('Pilih minimal 2 bentuk untuk digabung jadi satu bentuk.', 'error');
        if (busyNow()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const geo = tfGeometry(idx.map((index) => ({ index, subs: null })));
        if (geo.length < 2) return;
        const top = geo[geo.length - 1];
        const toTop = top.m.inverse();
        const mapPt = (M) => (q) => (q ? (({ x, y }) => ({ x, y }))(new DOMPoint(q.x, q.y).matrixTransform(M)) : null);
        const subs = [];
        geo.forEach((g) => {
          const f = mapPt(toTop.multiply(g.m));
          g.all.forEach((sp) => subs.push({ closed: sp.closed, nodes: sp.nodes.map((n) => ({ ...f(n), hi: f(n.hi), ho: f(n.ho) })) }));
        });
        let result = null;
        exitIso(true);
        History.label(`Gabung ${geo.length} bentuk`);
        Cleanup.edit(item, () => {
          const els = Cleanup.shapesOf(item.node);
          const keep = els[top.index];
          if (!keep) return;
          const others = geo.slice(0, -1).map((g) => els[g.index]).filter(Boolean);
          result = sbAsPath(keep);
          const back = StrokeEdit.backOf(result);
          result.setAttribute('d', pathOf(subs));
          if (back) sbAsPath(back).setAttribute('d', pathOf(subs));
          others.forEach(tfRemoveShape);
        });
        Cleanup.commit([item]);
        refresh();
        if (result) tfReselect([result]);
        paintTf();
        View.toast(`${geo.length} bentuk digabung jadi 1 bentuk (${subs.length} potongan). Warna mengikuti bentuk paling atas.`);
      }

      /** Ratakan: kiri / tengah / kanan / atas / tengah / bawah. 1 bentuk → acuan batas ikon. */
      function tfAlign(where) {
        const names = { left: 'kiri', hcenter: 'tengah horizontal', right: 'kanan', top: 'atas', vcenter: 'tengah vertikal', bottom: 'bawah' };
        tfRunAligned((items) => tfAlignMoves(items, where), 1, `Ratakan ${names[where]}`);
      }

      function tfDistributeMoves(items, horizontal) {
        const pos = horizontal ? 'x' : 'y', size = horizontal ? 'w' : 'h';
        items = [...items].sort((a, b) => a.b[pos] + a.b[size] / 2 - (b.b[pos] + b.b[size] / 2));
        const first = items[0].b, last = items[items.length - 1].b;
        const total = last[pos] + last[size] - first[pos];
        const gap = (total - items.reduce((s, x) => s + x.b[size], 0)) / (items.length - 1);
        let cursor = first[pos];
        return items.map(({ g, b }) => {
          const d = cursor - b[pos];
          cursor += b[size] + gap;
          return { g, dx: horizontal ? d : 0, dy: horizontal ? 0 : d };
        });
      }

      /** Jarak antarbentuk dibuat sama (bentuk paling luar tetap di tempat). Minimal 3 bentuk / bagian. */
      function tfDistribute(horizontal) {
        tfRunAligned((items) => tfDistributeMoves(items, horizontal), 3, horizontal ? 'Ratakan jarak horizontal' : 'Ratakan jarak vertikal');
      }

      function tfTidyMoves(items) {
        const avgH = items.reduce((s, x) => s + x.b.h, 0) / items.length;
        const rows = [];
        [...items].sort((a, b) => a.b.y + a.b.h / 2 - (b.b.y + b.b.h / 2)).forEach((x) => {
          const cy = x.b.y + x.b.h / 2;
          const row = rows[rows.length - 1];
          if (row && cy - row.cy < avgH / 2) row.items.push(x);
          else rows.push({ cy, items: [x] });
        });
        rows.forEach((r) => r.items.sort((a, b) => a.b.x - b.b.x));
        const gapsX = [], gapsY = [];
        rows.forEach((r) => r.items.forEach((x, i) => { if (i) gapsX.push(x.b.x - (r.items[i - 1].b.x + r.items[i - 1].b.w)); }));
        rows.forEach((r, i) => {
          if (!i) return;
          const prevBottom = Math.max(...rows[i - 1].items.map((x) => x.b.y + x.b.h));
          gapsY.push(Math.min(...r.items.map((x) => x.b.y)) - prevBottom);
        });
        const avg = (list) => (list.length ? Math.max(0, list.reduce((s, n) => s + n, 0) / list.length) : 0);
        const gx = avg(gapsX), gy = avg(gapsY);
        const left = Math.min(...items.map((x) => x.b.x));
        let top = Math.min(...items.map((x) => x.b.y));
        const moves = [];
        rows.forEach((r) => {
          let cursor = left;
          const rowH = Math.max(...r.items.map((x) => x.b.h));
          r.items.forEach(({ g, b }) => {
            moves.push({ g, dx: cursor - b.x, dy: top - b.y });
            cursor += b.w + gx;
          });
          top += rowH + gy;
        });
        return moves;
      }

      /** Tidy up: susun jadi baris rapi dengan jarak seragam (baris dikenali dari posisi tengah). */
      function tfTidy() {
        tfRunAligned(tfTidyMoves, 2, 'Tidy up');
      }

      /** Kandidat smart guide (koordinat ikon): tepi & tengah bentuk lain + batas ikon. */
      function tfGuideTargets(skip) {
        const item = currentItem();
        const inner = v.art.firstElementChild;
        const toRoot = inner.getCTM().inverse();
        const xs = [], ys = [], boxes = [];
        const add = (b, shape) => {
          xs.push({ v: b.x, b }, { v: b.x + b.w / 2, b }, { v: b.x + b.w, b });
          ys.push({ v: b.y, b }, { v: b.y + b.h / 2, b }, { v: b.y + b.h, b });
          if (shape) boxes.push(b);
        };
        add(item.viewBox, false);
        Cleanup.shapesOf(inner).forEach((node, i) => {
          if (skip.has(i) || !node.getCTM()) return;
          let bb;
          try { bb = node.getBBox(); } catch (e) { return; }
          if (!(bb.width || bb.height)) return;
          const m = toRoot.multiply(node.getCTM());
          const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]
            .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
          const x0 = Math.min(...pts.map((p) => p.x)), y0 = Math.min(...pts.map((p) => p.y));
          add({ x: x0, y: y0, w: Math.max(...pts.map((p) => p.x)) - x0, h: Math.max(...pts.map((p) => p.y)) - y0 }, true);
        });
        return { xs, ys, boxes };
      }

      /** Satu satuan layar (px) dalam satuan ikon. */
      const tfPx = () => { const S = v.art.firstElementChild.getScreenCTM(); return 1 / (Math.hypot(S.a, S.b) || 1); };

      /** Tetangga terdekat kotak m di tiap sisi (hanya yang sejajar / bertumpuk di sumbu lain). */
      function tfNeighbors(m, boxes, eps) {
        const out = {};
        boxes.forEach((b) => {
          const ovY = b.y < m.y + m.h - eps && b.y + b.h > m.y + eps;
          const ovX = b.x < m.x + m.w - eps && b.x + b.w > m.x + eps;
          if (ovY && b.x + b.w <= m.x + eps && (!out.l || b.x + b.w > out.l.x + out.l.w)) out.l = b;
          if (ovY && b.x >= m.x + m.w - eps && (!out.r || b.x < out.r.x)) out.r = b;
          if (ovX && b.y + b.h <= m.y + eps && (!out.t || b.y + b.h > out.t.y + out.t.h)) out.t = b;
          if (ovX && b.y >= m.y + m.h - eps && (!out.b || b.y < out.b.y)) out.b = b;
        });
        return out;
      }

      /** Garis jarak (merah, berangka) dari kotak m ke tetangga terdekatnya — seperti Figma. */
      function tfDistLines(m, boxes, eps) {
        const n = tfNeighbors(m, boxes, eps);
        const lines = [];
        const midY = (b) => (Math.max(m.y, b.y) + Math.min(m.y + m.h, b.y + b.h)) / 2;
        const midX = (b) => (Math.max(m.x, b.x) + Math.min(m.x + m.w, b.x + b.w)) / 2;
        if (n.l) lines.push({ x1: n.l.x + n.l.w, y1: midY(n.l), x2: m.x, y2: midY(n.l) });
        if (n.r) lines.push({ x1: m.x + m.w, y1: midY(n.r), x2: n.r.x, y2: midY(n.r) });
        if (n.t) lines.push({ x1: midX(n.t), y1: n.t.y + n.t.h, x2: midX(n.t), y2: m.y });
        if (n.b) lines.push({ x1: midX(n.b), y1: m.y + m.h, x2: midX(n.b), y2: n.b.y });
        return lines.map((l) => ({ ...l, v: Math.hypot(l.x2 - l.x1, l.y2 - l.y1) })).filter((l) => l.v > eps);
      }

      /** Alt + arahkan kursor: jarak kotak terpilih s ke kotak lain o (di luar = celah; di dalam = jarak ke tiap tepi). */
      function tfMeasureLines(s, o, eps) {
        const lines = [];
        const cy = s.y + s.h / 2, cx = s.x + s.w / 2;
        const yMid = Math.max(s.y, o.y) < Math.min(s.y + s.h, o.y + o.h) ? (Math.max(s.y, o.y) + Math.min(s.y + s.h, o.y + o.h)) / 2 : cy;
        const xMid = Math.max(s.x, o.x) < Math.min(s.x + s.w, o.x + o.w) ? (Math.max(s.x, o.x) + Math.min(s.x + s.w, o.x + o.w)) / 2 : cx;
        if (o.x + o.w <= s.x) lines.push({ x1: o.x + o.w, y1: yMid, x2: s.x, y2: yMid });
        else if (o.x >= s.x + s.w) lines.push({ x1: s.x + s.w, y1: yMid, x2: o.x, y2: yMid });
        else {
          lines.push({ x1: Math.min(o.x, s.x), y1: cy, x2: Math.max(o.x, s.x), y2: cy });
          lines.push({ x1: Math.min(o.x + o.w, s.x + s.w), y1: cy, x2: Math.max(o.x + o.w, s.x + s.w), y2: cy });
        }
        if (o.y + o.h <= s.y) lines.push({ x1: xMid, y1: o.y + o.h, x2: xMid, y2: s.y });
        else if (o.y >= s.y + s.h) lines.push({ x1: xMid, y1: s.y + s.h, x2: xMid, y2: o.y });
        else {
          lines.push({ x1: cx, y1: Math.min(o.y, s.y), x2: cx, y2: Math.max(o.y, s.y) });
          lines.push({ x1: cx, y1: Math.min(o.y + o.h, s.y + s.h), x2: cx, y2: Math.max(o.y + o.h, s.y + s.h) });
        }
        return lines.map((l) => ({ ...l, v: Math.hypot(l.x2 - l.x1, l.y2 - l.y1) })).filter((l) => l.v > eps);
      }

      /**
       * Geser (dx, dy) dikoreksi agar tepi / tengah kotak menempel ke kandidat terdekat (≤ 4 px layar),
       * atau ke posisi berjarak sama dengan tetangga kiri-kanan / atas-bawah. Jarak ke tetangga selalu ditampilkan.
       */
      function tfSnapMove(dr, dx, dy, snap = true) {
        dr.guides = null;
        if (!tf.guides || !dr.targets) return [dx, dy];
        const px = tfPx(), th = 4 * px, eps = px * 0.5;
        const b = dr.box, T = dr.targets;
        let gx = null, gy = null;
        if (snap) {
          const pick = (vals, cands) => {
            let best = null;
            vals.forEach((val) => cands.forEach((c) => {
              const d = c.v - val;
              if (Math.abs(d) <= th && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at: c.v, kind: 'align' };
            }));
            return best;
          };
          gx = pick([b.x + dx, b.x + b.w / 2 + dx, b.x + b.w + dx], T.xs);
          gy = pick([b.y + dy, b.y + b.h / 2 + dy, b.y + b.h + dy], T.ys);
          // Jarak sama: celah kiri = celah kanan (atau atas = bawah)
          const m0 = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h };
          const n = tfNeighbors(m0, T.boxes, eps);
          if (n.l && n.r) {
            const d = ((n.r.x - (m0.x + m0.w)) - (m0.x - (n.l.x + n.l.w))) / 2;
            if (Math.abs(d) <= th && (!gx || Math.abs(d) < Math.abs(gx.d) - eps)) gx = { d, kind: 'gap' };
          }
          if (n.t && n.b) {
            const d = ((n.b.y - (m0.y + m0.h)) - (m0.y - (n.t.y + n.t.h))) / 2;
            if (Math.abs(d) <= th && (!gy || Math.abs(d) < Math.abs(gy.d) - eps)) gy = { d, kind: 'gap' };
          }
          if (gx) dx += gx.d;
          if (gy) dy += gy.d;
        }
        const m = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h };
        // Garis pemandu perataan: hanya sepanjang kotak terpilih sampai bentuk yang sejajar
        const lines = [];
        const guide = (g, cands, vert) => {
          if (!g || g.kind !== 'align') return;
          const hit = cands.filter((c) => Math.abs(c.v - g.at) <= eps).map((c) => c.b);
          const lo = Math.min(vert ? m.y : m.x, ...hit.map((h) => (vert ? h.y : h.x)));
          const hi = Math.max(vert ? m.y + m.h : m.x + m.w, ...hit.map((h) => (vert ? h.y + h.h : h.x + h.w)));
          lines.push(vert ? { x1: g.at, y1: lo, x2: g.at, y2: hi } : { x1: lo, y1: g.at, x2: hi, y2: g.at });
        };
        guide(gx, T.xs, true);
        guide(gy, T.ys, false);
        const dist = tfDistLines(m, T.boxes, eps);
        dr.guides = { lines, dist, eq: { x: !!(gx && gx.kind === 'gap'), y: !!(gy && gy.kind === 'gap') } };
        return [dx, dy];
      }

      /** Panel kanan diciutkan (desktop) agar kanvas lebih lebar; disimpan untuk kunjungan berikutnya. */
      function toggleDock(force) {
        if (!el) return;
        const min = typeof force === 'boolean' ? force : !el.classList.contains('kd-ins-dockmin');
        el.classList.toggle('kd-ins-dockmin', min);
        const b = $('[data-ins="dock"]', el);
        if (b) b.setAttribute('aria-pressed', String(min));
        try { localStorage.setItem('kd-ins-dock', min ? '1' : '0'); } catch (e) { /* abaikan */ }
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }

      /** Panel samping / lembar bawah hanya tampil bila ada pengaturan mode yang aktif. */
      function paintPanel() {
        if (!el) return;
        paintOffbar();
        const ids = ['#kd-ins-tfbar', '#kd-ins-selbar', '#kd-ins-pickbar', '#kd-ins-editbar', '#kd-ins-offbar', '#kd-ins-sbbar', '#kd-ins-stkbar', '#kd-ins-drawbar'];
        const any = ids.some((id) => !$(id, el).classList.contains('hidden'));
        $('#kd-ins-panel', el).classList.toggle('hidden', !any);
      }

      const setOnEl = (b, active) => {
        if (!b) return;
        b.className = `${btn} ${active ? on : off} disabled:opacity-40`;
        b.setAttribute('aria-pressed', String(active));
      };

      /* ---------- tombol ---------- */

      function toggle(key) {
        opts[key] = !opts[key];
        paintChrome();
        drawAnchors();
        drawMarks();
      }

      /* ---------- Gambar: tambah bentuk baru (seperti Figma) ----------
       * Persegi, garis, panah, elips, poligon, bintang, pena (klik titik / seret = lengkung), pensil (bebas).
       * Koordinat dihitung di ruang ikon asli, hasilnya <path> biasa di depan semua bentuk,
       * jadi langsung bisa di-Transform / Edit titik / diberi garis seperti bentuk lain. */
      const DW_TOOLS = [
        ['rect', 'Persegi', 'R', '<rect x="4" y="4" width="16" height="16" rx="1.5"/>'],
        ['line', 'Garis', 'L', '<path d="M5 19 19 5"/>'],
        ['arrow', 'Panah', 'Shift+L', '<path d="M5 19 19 5M10 5h9v9"/>'],
        ['ellipse', 'Elips', 'O', '<circle cx="12" cy="12" r="8"/>'],
        ['polygon', 'Poligon', 'Y', '<path d="M12 4 20.5 19h-17z"/>'],
        ['star', 'Bintang', 'S', '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'],
        ['pen', 'Pena', 'P', '<path d="M12 3 7 11l2 8h6l2-8z"/><path d="M12 3v7"/><circle cx="12" cy="11.5" r="1.3"/>'],
        ['pencil', 'Pensil', 'Shift+P', '<path d="M4 20c3-1 4-6 7-6s3 4 6 3 2-6 3-9"/>']
      ];
      const DW_LINES = new Set(['line', 'arrow', 'pencil']);
      const dw = {
        tool: 'rect', bound: false, keep: false, snap: true,
        fillOn: true, fill: '#2563EB', strokeOn: false, stroke: '#111827', sw: null, radius: 0, sides: 3, points: 5, inner: 0.4,
        drag: null, pen: null, g: null, prev: null, guide: null
      };
      try {
        const s = JSON.parse(localStorage.getItem('kd-gambar') || '{}');
        ['tool', 'keep', 'snap', 'fillOn', 'fill', 'strokeOn', 'stroke', 'radius', 'sides', 'points', 'inner'].forEach((k) => { if (s[k] !== undefined) dw[k] = s[k]; });
      } catch (e) { /* abaikan */ }
      const dwSave = () => {
        try {
          const o = {};
          ['tool', 'keep', 'snap', 'fillOn', 'fill', 'strokeOn', 'stroke', 'radius', 'sides', 'points', 'inner'].forEach((k) => { o[k] = dw[k]; });
          localStorage.setItem('kd-gambar', JSON.stringify(o));
        } catch (e) { /* abaikan */ }
      };
      const dwR = (n) => Math.round(n * 1000) / 1000;
      const dwIco = (inner, cls = 'w-4 h-4') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

      /** Ukuran ikon (unit file) untuk tebal garis bawaan. */
      function dwIconSize() {
        const item = currentItem();
        const vb = item && item.node && item.node.viewBox && item.node.viewBox.baseVal;
        if (vb && vb.width) return Math.max(vb.width, vb.height);
        const w = parseFloat(item && item.node && item.node.getAttribute('width'));
        return w > 0 ? w : 100;
      }
      const dwSw = () => (dw.sw > 0 ? dw.sw : dwR(Math.max(dwIconSize() / 80, 0.1)));

      /** Grup pratinjau di dalam salinan ikon → koordinat sama persis dengan file ikon. */
      function dwLayer() {
        const inner = v && v.art && v.art.firstElementChild;
        if (!inner) return null;
        if (!dw.g) {
          dw.g = svgEl(document, 'g', { 'pointer-events': 'none', 'data-kd-draw': '1' });
          dw.prev = svgEl(document, 'path', {});
          dw.guide = svgEl(document, 'path', { fill: 'none', stroke: '#2563EB', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' });
          dw.g.append(dw.prev, dw.guide);
        }
        if (dw.g.parentNode !== inner) inner.appendChild(dw.g);
        return dw.g;
      }
      function dwClear() {
        if (dw.g) dw.g.remove();
        dw.g = null; dw.prev = null; dw.guide = null;
      }

      /** Titik layar → koordinat ikon; menempel ke titik anchor terdekat (≤ 8 px) bila Snap aktif. */
      function dwPoint(e, noSnap) {
        const g = dwLayer();
        const m = g && g.getScreenCTM();
        if (!m) return null;
        let cx = e.clientX, cy = e.clientY, snapped = false;
        if (dw.snap && !noSnap && !e.altKey && v.anchors && svg.getScreenCTM()) {
          const sm = svg.getScreenCTM();
          let best = 8;
          for (let i = 0; i < v.anchors.length && i < 20000; i++) {
            const [x, y] = v.anchors[i];
            const sx = sm.a * x + sm.c * y + sm.e, sy = sm.b * x + sm.d * y + sm.f;
            const d = Math.hypot(sx - e.clientX, sy - e.clientY);
            if (d < best) { best = d; cx = sx; cy = sy; snapped = true; }
          }
        }
        const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
        return { x: p.x, y: p.y, snapped };
      }
      const dwPx = () => { const m = dw.g && dw.g.getScreenCTM(); return m ? 1 / Math.hypot(m.a, m.b) : 1; }; // 1 px layar dalam unit ikon

      /* ---- geometri ---- */
      function dwBox(a, b, shift, alt) {
        let dx = b.x - a.x, dy = b.y - a.y;
        if (shift) { const s = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * s; dy = Math.sign(dy || 1) * s; }
        if (alt) return { x: a.x - Math.abs(dx), y: a.y - Math.abs(dy), w: Math.abs(dx) * 2, h: Math.abs(dy) * 2 };
        return { x: Math.min(a.x, a.x + dx), y: Math.min(a.y, a.y + dy), w: Math.abs(dx), h: Math.abs(dy) };
      }
      function dwLineEnd(a, b, shift) {
        if (!shift) return b;
        const ang = Math.round(Math.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) * (Math.PI / 4);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        return { x: a.x + Math.cos(ang) * len, y: a.y + Math.sin(ang) * len };
      }
      const P = (x, y) => `${dwR(x)} ${dwR(y)}`;
      function dwRectD({ x, y, w, h }) {
        const r = Math.min(Math.max(+dw.radius || 0, 0), w / 2, h / 2);
        if (!r) return `M${P(x, y)}H${dwR(x + w)}V${dwR(y + h)}H${dwR(x)}Z`;
        const k = r * 0.5523;
        return `M${P(x + r, y)}H${dwR(x + w - r)}C${P(x + w - r + k, y)} ${P(x + w, y + r - k)} ${P(x + w, y + r)}V${dwR(y + h - r)}`
          + `C${P(x + w, y + h - r + k)} ${P(x + w - r + k, y + h)} ${P(x + w - r, y + h)}H${dwR(x + r)}`
          + `C${P(x + r - k, y + h)} ${P(x, y + h - r + k)} ${P(x, y + h - r)}V${dwR(y + r)}C${P(x, y + r - k)} ${P(x + r - k, y)} ${P(x + r, y)}Z`;
      }
      function dwEllipseD({ x, y, w, h }) {
        const rx = w / 2, ry = h / 2, cx = x + rx, cy = y + ry, kx = rx * 0.5523, ky = ry * 0.5523;
        return `M${P(cx, y)}C${P(cx + kx, y)} ${P(x + w, cy - ky)} ${P(x + w, cy)}C${P(x + w, cy + ky)} ${P(cx + kx, y + h)} ${P(cx, y + h)}`
          + `C${P(cx - kx, y + h)} ${P(x, cy + ky)} ${P(x, cy)}C${P(x, cy - ky)} ${P(cx - kx, y)} ${P(cx, y)}Z`;
      }
      function dwStarD({ x, y, w, h }, star) {
        const n = star ? Math.max(3, Math.min(40, Math.round(+dw.points || 5))) : Math.max(3, Math.min(40, Math.round(+dw.sides || 3)));
        const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
        const pts = [];
        const total = star ? n * 2 : n;
        for (let i = 0; i < total; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / total;
          const k = star && i % 2 ? Math.min(Math.max(+dw.inner || 0.4, 0.05), 0.95) : 1;
          pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
        }
        // Rapatkan ke kotak seretan (poligon ganjil tidak simetris atas-bawah)
        const ys = pts.map((p) => p[1]), minY = Math.min(...ys), maxY = Math.max(...ys);
        const sy = maxY - minY > 0 ? h / (maxY - minY) : 1;
        return `M${pts.map(([px, py]) => P(px, y + (py - minY) * sy)).join('L')}Z`;
      }
      function dwArrowD(a, b) {
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const head = Math.min(Math.max(dwSw() * 4, len * 0.12), len * 0.6);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const h1 = { x: b.x - head * Math.cos(ang - Math.PI / 6), y: b.y - head * Math.sin(ang - Math.PI / 6) };
        const h2 = { x: b.x - head * Math.cos(ang + Math.PI / 6), y: b.y - head * Math.sin(ang + Math.PI / 6) };
        return `M${P(a.x, a.y)}L${P(b.x, b.y)}M${P(h1.x, h1.y)}L${P(b.x, b.y)}L${P(h2.x, h2.y)}`;
      }
      /** Sederhanakan titik pensil (Ramer–Douglas–Peucker) lalu haluskan jadi kurva Catmull-Rom. */
      function dwSimplify(pts, tol) {
        if (pts.length < 3) return pts;
        const keep = new Array(pts.length).fill(false);
        keep[0] = keep[pts.length - 1] = true;
        const stack = [[0, pts.length - 1]];
        while (stack.length) {
          const [s, t] = stack.pop();
          const [ax, ay] = pts[s], [bx, by] = pts[t];
          const L = Math.hypot(bx - ax, by - ay) || 1e-9;
          let md = -1, mi = -1;
          for (let i = s + 1; i < t; i++) {
            const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L;
            if (d > md) { md = d; mi = i; }
          }
          if (md > tol) { keep[mi] = true; stack.push([s, mi], [mi, t]); }
        }
        return pts.filter((_, i) => keep[i]);
      }
      function dwSmoothD(pts, closed) {
        if (pts.length < 2) return '';
        if (pts.length === 2) return `M${P(...pts[0])}L${P(...pts[1])}`;
        const at = (i) => pts[closed ? (i + pts.length) % pts.length : Math.max(0, Math.min(pts.length - 1, i))];
        let d = `M${P(...pts[0])}`;
        const last = closed ? pts.length : pts.length - 1;
        for (let i = 0; i < last; i++) {
          const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
          d += `C${P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P(p2[0], p2[1])}`;
        }
        return closed ? `${d}Z` : d;
      }
      /** Pena: tiap titik { x, y, hx, hy } (hx/hy = handle keluar; handle masuk = cerminannya). */
      function dwPenD(nodes, closed, hover) {
        const list = hover ? [...nodes, { x: hover.x, y: hover.y }] : nodes;
        if (!list.length) return '';
        let d = `M${P(list[0].x, list[0].y)}`;
        const seg = (a, b) => {
          const o1 = a.hx !== undefined ? [a.hx, a.hy] : [a.x, a.y];
          const i2 = b.hx !== undefined ? [2 * b.x - b.hx, 2 * b.y - b.hy] : [b.x, b.y];
          if (o1[0] === a.x && o1[1] === a.y && i2[0] === b.x && i2[1] === b.y) return `L${P(b.x, b.y)}`;
          return `C${P(o1[0], o1[1])} ${P(i2[0], i2[1])} ${P(b.x, b.y)}`;
        };
        for (let i = 1; i < list.length; i++) d += seg(list[i - 1], list[i]);
        if (closed && list.length > 2) d += `${seg(list[list.length - 1], list[0])}Z`;
        return d;
      }

      /** Atribut cat untuk bentuk baru. Garis / panah / pensil selalu berupa garis (stroke). */
      function dwPaint(tool, closedPen) {
        const line = DW_LINES.has(tool) || (tool === 'pen' && !closedPen);
        const fillOn = !line && dw.fillOn;
        const strokeOn = line || dw.strokeOn || !fillOn;
        const a = { fill: fillOn ? dw.fill : 'none' };
        if (strokeOn) Object.assign(a, { stroke: line || dw.strokeOn ? dw.stroke : dw.fill, 'stroke-width': dwSw(), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        return a;
      }
      function dwPreview(d, tool, closedPen) {
        if (!dwLayer()) return;
        const a = dwPaint(tool, closedPen);
        ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach((k) => {
          if (a[k] === undefined) dw.prev.removeAttribute(k); else dw.prev.setAttribute(k, a[k]);
        });
        dw.prev.setAttribute('opacity', '0.85');
        dw.prev.setAttribute('d', d || '');
      }
      function dwGuide(d) { if (dwLayer()) dw.guide.setAttribute('d', d || ''); }

      /** Masukkan bentuk baru ke file ikon (paling depan), lalu pilih dengan Transform. */
      function dwCommit(d, tool, closedPen) {
        const item = currentItem();
        dwClear();
        if (!item || !d) return;
        if (typeof Designer !== 'undefined' && Designer.busy && Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        const label = (DW_TOOLS.find((t) => t[0] === tool) || [0, 'Bentuk'])[1];
        let node = null;
        History.label(`Gambar ${label.toLowerCase()}`);
        Cleanup.edit(item, () => {
          node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          node.setAttribute('d', d);
          const a = dwPaint(tool, closedPen);
          Object.keys(a).forEach((k) => node.setAttribute(k, a[k]));
          item.node.appendChild(node);
        });
        Cleanup.commit([item]);
        refresh();
        if (dw.keep) {
          View.toast(`${label} ditambahkan. Gambar lagi, atau Esc untuk selesai.`);
          return;
        }
        dwSetActive(false);
        if (!opts.tf) toggleTf();
        tfReselect([node]);
        View.toast(`${label} ditambahkan dan terpilih — seret untuk memindah, atau ubah warna / garis di panel.`);
      }

      /* ---- pointer ---- */
      let dwSpace = false;
      function dwDown(e) {
        if (!opts.draw || !v || dwSpace || e.button !== 0 || pointers.size) return;
        if (e.target.closest && e.target.closest('button, input, [data-km-pin], .kd-km-pin')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        const p = dwPoint(e);
        if (!p) return;
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* pointer sudah lepas */ }
        if (dw.tool === 'pen') {
          if (!dw.pen) dw.pen = { nodes: [] };
          const first = dw.pen.nodes[0];
          if (first && dw.pen.nodes.length > 2) {
            const m = dw.g.getScreenCTM();
            const fx = m.a * first.x + m.c * first.y + m.e, fy = m.b * first.x + m.d * first.y + m.f;
            if (Math.hypot(fx - e.clientX, fy - e.clientY) < 10) return dwPenFinish(true);
          }
          dw.pen.nodes.push({ x: p.x, y: p.y });
          dw.drag = { id: e.pointerId, pen: true, start: p };
          dwPenPaint();
          return;
        }
        dw.drag = { id: e.pointerId, start: p, pts: [[p.x, p.y]], moved: false };
      }
      function dwMove(e) {
        if (!opts.draw || !v) return;
        if (dw.drag && e.pointerId !== dw.drag.id) return;
        if (!dw.drag) {
          if (dw.pen && e.pointerType === 'mouse' && !pointers.size) { e.stopImmediatePropagation(); dwPenPaint(dwPoint(e)); }
          return;
        }
        e.preventDefault(); e.stopImmediatePropagation();
        const raw = dwPoint(e, dw.tool === 'pencil');
        if (!raw) return;
        if (dw.drag.pen) {
          const n = dw.pen.nodes[dw.pen.nodes.length - 1];
          if (Math.hypot(raw.x - n.x, raw.y - n.y) / dwPx() > 3) { n.hx = raw.x; n.hy = raw.y; }
          return dwPenPaint();
        }
        dw.drag.moved = dw.drag.moved || Math.hypot(raw.x - dw.drag.start.x, raw.y - dw.drag.start.y) / dwPx() > 3;
        const d = dwShapeD(dw.drag.start, raw, e);
        dwPreview(d, dw.tool);
        dwGuide(raw.snapped ? dwDot(raw) : '');
      }
      function dwUp(e) {
        if (!dw.drag || e.pointerId !== dw.drag.id) return;
        e.preventDefault(); e.stopImmediatePropagation();
        const drag = dw.drag;
        dw.drag = null;
        if (drag.pen) return dwPenPaint();
        const end = dwPoint(e, dw.tool === 'pencil') || drag.start;
        if (!drag.moved) {
          // klik tanpa seret = ukuran bawaan (seperti Figma: 100 px; di sini ± 1/5 ikon)
          if (dw.tool === 'pencil') return dwClear();
          const s = dwIconSize() / 5;
          const b = DW_LINES.has(dw.tool) ? { x: drag.start.x + s, y: drag.start.y } : { x: drag.start.x + s, y: drag.start.y + s };
          return dwCommit(dwShapeD(drag.start, b, {}), dw.tool);
        }
        if (dw.tool === 'pencil') { drag.pts.push([end.x, end.y]); return dwCommit(dwShapeD(drag.start, end, { pts: drag.pts }), 'pencil'); }
        return dwCommit(dwShapeD(drag.start, end, e), dw.tool);
      }
      function dwShapeD(a, b, e) {
        const t = dw.tool;
        if (t === 'pencil') {
          const pts = (e && e.pts) || (dw.drag ? dw.drag.pts : []);
          if (dw.drag && !(e && e.pts)) dw.drag.pts.push([b.x, b.y]);
          return pts.length > 1 ? dwSmoothD(dwSimplify(pts, dwPx() * 1.5), false) : '';
        }
        if (t === 'line') { const c = dwLineEnd(a, b, e.shiftKey); return `M${P(a.x, a.y)}L${P(c.x, c.y)}`; }
        if (t === 'arrow') return dwArrowD(a, dwLineEnd(a, b, e.shiftKey));
        const box = dwBox(a, b, e.shiftKey, e.altKey);
        if (box.w <= 0 || box.h <= 0) return '';
        if (t === 'rect') return dwRectD(box);
        if (t === 'ellipse') return dwEllipseD(box);
        return dwStarD(box, t === 'star');
      }
      const dwDot = (p) => { const r = dwPx() * 5; return `M${P(p.x - r, p.y)}a${dwR(r)} ${dwR(r)} 0 1 0 ${dwR(r * 2)} 0a${dwR(r)} ${dwR(r)} 0 1 0 ${dwR(-r * 2)} 0`; };
      function dwPenPaint(hover) {
        if (!dw.pen) return;
        const nodes = dw.pen.nodes;
        dwPreview(dwPenD(nodes, false, hover && !dw.drag ? hover : null), 'pen', false);
        // titik & handle pena
        const r = dwPx() * 3.5;
        let g = nodes.map((n) => `M${P(n.x - r, n.y - r)}h${dwR(r * 2)}v${dwR(r * 2)}h${dwR(-r * 2)}z`).join('');
        nodes.forEach((n) => { if (n.hx !== undefined) g += `M${P(2 * n.x - n.hx, 2 * n.y - n.hy)}L${P(n.hx, n.hy)}${dwDot({ x: n.hx, y: n.hy })}`; });
        if (hover && hover.snapped) g += dwDot(hover);
        dwGuide(g);
      }
      function dwPenFinish(closed) {
        const pen = dw.pen;
        dw.pen = null; dw.drag = null;
        // buang titik kembar (klik ganda di tempat yang sama)
        const nodes = pen ? pen.nodes.filter((n, i, a) => !i || Math.hypot(n.x - a[i - 1].x, n.y - a[i - 1].y) / dwPx() >= 2 || n.hx !== undefined) : [];
        if (nodes.length < 2) { dwClear(); return; }
        pen.nodes = nodes;
        closed = closed && nodes.length > 2;
        dwCommit(dwPenD(pen.nodes, closed), 'pen', closed);
      }
      function dwCancel() {
        const had = !!(dw.pen || dw.drag);
        dw.pen = null; dw.drag = null;
        dwClear();
        return had;
      }

      /* ---- mode & panel ---- */
      function dwSetActive(on) {
        if (on) {
          if (opts.edit) { opts.edit = false; ed.index = null; ed.subs = null; ed.sel.clear(); drawEdit(); paintEditbar(); }
          if (opts.sb) { opts.sb = false; sb.regions = []; sb.scope = null; sbRender(); paintSbbar(); }
          if (opts.stk) StrokeEdit.commit();
          opts.tf = false; opts.pick = false; opts.stk = false; opts.pcolor = false;
          if (mq.on) { mq.on = false; mq.last = null; }
          picked.clear();
          if (hits) hits.style.display = 'none';
        } else dwCancel();
        opts.draw = !!on;
        dwBind();
        paintChrome();
        drawMarks();
        dwPaint2();
      }
      function dwToggle() {
        if (!opts.draw && !currentItem()) return;
        dwSetActive(!opts.draw);
        if (opts.draw) View.toast('Gambar: pilih alat lalu seret di kanvas. Shift = proporsional / 45°, Alt / Option = dari tengah. Esc untuk selesai.');
      }
      function dwSetTool(t) {
        if (!DW_TOOLS.some((x) => x[0] === t)) return;
        if (dw.pen && t !== 'pen') dwPenFinish(false);
        dw.tool = t; dwSave();
        if (!opts.draw) dwSetActive(true); else dwPaint2();
      }
      function dwSwatches() {
        const seen = new Map();
        artNodes().forEach((n) => {
          const cs = getComputedStyle(n);
          [cs.fill, cs.stroke].forEach((c) => {
            const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c || '');
            if (!m || (m[4] !== undefined && +m[4] === 0)) return;
            const hex = '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('').toUpperCase();
            seen.set(hex, (seen.get(hex) || 0) + 1);
          });
        });
        return [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map((x) => x[0]);
      }
      function dwPaint2() {
        if (!el) return;
        const bar = $('#kd-ins-drawbar', el);
        if (!bar) return;
        bar.classList.toggle('hidden', !opts.draw);
        if (opts.draw) {
          const t = dw.tool, line = DW_LINES.has(t);
          const tb = (x) => `<button type="button" data-dw="tool" data-tool="${x[0]}" title="${x[1]} (${x[2]})" aria-label="${x[1]}" aria-pressed="${t === x[0]}"
            class="flex flex-col items-center justify-center gap-0.5 h-12 rounded-lg border text-[10px] font-bold transition-colors ${t === x[0] ? on : off}">${dwIco(x[3], 'w-5 h-5')}<span>${x[1]}</span></button>`;
          const sw = dwSwatches();
          const chips = (kind, cur) => sw.map((h) => `<button type="button" data-dw="sw" data-kind="${kind}" data-hex="${h}" title="${h}" aria-label="Warna ${h}"
            class="w-5 h-5 rounded-full border ${h === String(cur).toUpperCase() ? 'ring-2 ring-kd-brand ring-offset-1 border-white' : 'border-kd-line'}" style="background:${h}"></button>`).join('');
          const num = (key, val, label, step, min, max) => `<label class="flex items-center justify-between gap-2 text-[11px] text-kd-ink"><span>${label}</span>
            <input type="number" data-dwn="${key}" value="${val}" step="${step}" min="${min}" ${max !== undefined ? `max="${max}"` : ''} class="w-20 h-7 px-2 rounded-md border border-kd-line text-xs text-right tabular-nums"></label>`;
          const tip = t === 'pen'
            ? 'Klik untuk menaruh titik, seret untuk membuat lengkung. Klik titik pertama untuk menutup. Enter / klik dua kali = selesai, Backspace = hapus titik terakhir.'
            : t === 'pencil' ? 'Seret bebas di kanvas; garis otomatis dihaluskan.'
              : line ? 'Seret dari titik awal ke titik akhir. Shift = kunci 45°. Ujung menempel ke titik anchor (Alt / Option = lepas).'
                : 'Seret untuk menggambar. Shift = sama sisi, Alt / Option = dari tengah. Klik saja = ukuran bawaan.';
          bar.innerHTML = `
            <p class="text-[11px] font-bold text-kd-muted mb-1">Alat gambar</p>
            <div class="grid grid-cols-4 gap-1.5">${DW_TOOLS.map(tb).join('')}</div>
            <p class="text-[11px] text-kd-ink mt-2">${tip}</p>
            <div class="mt-2.5 pt-2.5 border-t border-kd-line space-y-2">
              ${line ? '' : `<div class="space-y-1.5">
                <label class="flex items-center gap-2 text-[11px] font-bold text-kd-ink"><input type="checkbox" data-dwc="fillOn" ${dw.fillOn ? 'checked' : ''}>Isi (fill)${t === 'pen' ? ' <span class="font-normal text-kd-muted">— bila ditutup</span>' : ''}
                  <input type="color" data-dwcol="fill" value="${dw.fill}" class="ml-auto w-8 h-6 rounded border border-kd-line p-0" aria-label="Warna isi"></label>
                ${sw.length ? `<div class="flex flex-wrap gap-1">${chips('fill', dw.fill)}</div>` : ''}</div>`}
              <div class="space-y-1.5">
                <label class="flex items-center gap-2 text-[11px] font-bold text-kd-ink">${line ? '' : `<input type="checkbox" data-dwc="strokeOn" ${dw.strokeOn ? 'checked' : ''}>`}Garis (stroke)
                  <input type="color" data-dwcol="stroke" value="${dw.stroke}" class="ml-auto w-8 h-6 rounded border border-kd-line p-0" aria-label="Warna garis"></label>
                ${sw.length ? `<div class="flex flex-wrap gap-1">${chips('stroke', dw.stroke)}</div>` : ''}
                ${num('sw', dwSw(), 'Tebal garis', 'any', 0)}
              </div>
              ${t === 'rect' ? num('radius', dw.radius, 'Sudut membulat', 'any', 0) : ''}
              ${t === 'polygon' ? num('sides', dw.sides, 'Jumlah sisi', 1, 3, 40) : ''}
              ${t === 'star' ? `${num('points', dw.points, 'Jumlah sudut', 1, 3, 40)}${num('inner', dw.inner, 'Rasio dalam (0–1)', 0.05, 0.05, 0.95)}` : ''}
            </div>
            <div class="mt-2.5 pt-2.5 border-t border-kd-line space-y-1.5">
              <label class="flex items-center gap-2 text-[11px] text-kd-ink"><input type="checkbox" data-dwc="snap" ${dw.snap ? 'checked' : ''}>Menempel ke titik anchor</label>
              <label class="flex items-center gap-2 text-[11px] text-kd-ink"><input type="checkbox" data-dwc="keep" ${dw.keep ? 'checked' : ''}>Tetap di alat gambar setelah selesai</label>
            </div>
            <button type="button" data-dw="done" class="${btn} ${off} w-full mt-2.5">Selesai menggambar</button>`;
        }
        paintPanel();
      }
      function dwBind() {
        if (dw.bound || !el || !view) return;
        dw.bound = true;
        view.addEventListener('pointerdown', dwDown, true);
        view.addEventListener('pointermove', dwMove, true);
        view.addEventListener('pointerup', dwUp, true);
        view.addEventListener('pointercancel', (e) => { if (dw.drag && e.pointerId === dw.drag.id) { dw.drag = null; if (!dw.pen) dwClear(); } }, true);
        view.addEventListener('dblclick', (e) => {
          if (!opts.draw) return;
          e.preventDefault(); e.stopImmediatePropagation();
          if (dw.pen) {
            // klik dua kali menambah titik kembar dari 2 klik terakhir → buang
            const n = dw.pen.nodes;
            if (n.length > 1 && Math.hypot(n[n.length - 1].x - n[n.length - 2].x, n[n.length - 1].y - n[n.length - 2].y) / dwPx() < 4) n.pop();
            dwPenFinish(false);
          }
        }, true);
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-dw]');
          if (!b) return;
          const a = b.dataset.dw;
          if (a === 'tool') dwSetTool(b.dataset.tool);
          else if (a === 'done') { dwSetActive(false); if (!opts.tf) toggleTf(); }
          else if (a === 'sw') { dw[b.dataset.kind] = b.dataset.hex; if (b.dataset.kind === 'stroke') dw.strokeOn = true; else dw.fillOn = true; dwSave(); dwPaint2(); }
        });
        el.addEventListener('change', (e) => {
          const t = e.target;
          if (t.dataset.dwc) { dw[t.dataset.dwc] = t.checked; dwSave(); dwPaint2(); }
          else if (t.dataset.dwcol) { dw[t.dataset.dwcol] = t.value.toUpperCase(); dw[t.dataset.dwcol === 'fill' ? 'fillOn' : 'strokeOn'] = true; dwSave(); dwPaint2(); }
          else if (t.dataset.dwn) {
            const n = parseFloat(t.value);
            if (!Number.isFinite(n) || n < 0) return dwPaint2();
            dw[t.dataset.dwn] = n; dwSave(); dwPaint2();
          }
        });
        document.addEventListener('keydown', (e) => {
          if (e.code === 'Space' && !(e.target.closest && e.target.closest('input, textarea, select'))) dwSpace = true;
          if (!opts.draw || !isOpen() || (e.target.closest && e.target.closest('input, textarea, select'))) return;
          if (e.ctrlKey || e.metaKey) return; // Ctrl/Cmd+Z dll. tetap jalan
          const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
          if (e.key === 'Escape') { stop(); if (dw.pen && dw.pen.nodes.length > 1) return dwPenFinish(false); if (dwCancel()) return; dwSetActive(false); if (!opts.tf) toggleTf(); return; }
          if (e.key === 'Enter' && dw.pen) { stop(); return dwPenFinish(false); }
          if ((e.key === 'Backspace' || e.key === 'Delete') && dw.pen) { stop(); dw.pen.nodes.pop(); if (!dw.pen.nodes.length) return dwCancel(); return dwPenPaint(); }
          const map = { r: 'rect', o: 'ellipse', y: 'polygon', s: 'star', l: e.shiftKey ? 'arrow' : 'line', p: e.shiftKey ? 'pencil' : 'pen' };
          const k = map[(e.key || '').toLowerCase()];
          if (k && !e.altKey) { stop(); return dwSetTool(k); }
          if (e.key === 'd' || e.key === 'D') { stop(); return dwToggle(); }
        }, true);
        document.addEventListener('keyup', (e) => { if (e.code === 'Space') dwSpace = false; }, true);
      }

      function paintChrome() {
        if (!el) return;
        if (opts.draw && (opts.tf || opts.pick || opts.edit || opts.sb || opts.stk)) { opts.draw = false; dwCancel(); dwPaint2(); }
        const setOn = (b, active) => {
          b.className = `${btn} ${active ? on : off}`;
          b.setAttribute('aria-pressed', String(active));
        };
        setOn($('[data-ins="outline"]', el), opts.outline);
        setOn($('[data-ins="anchors"]', el), opts.anchors);
        setOn($('[data-ins="pick"]', el), opts.pick);
        setOn($('[data-ins="stk"]', el), opts.stk);
        setOn($('[data-ins="edit"]', el), opts.edit);
        setOn($('[data-ins="sb"]', el), opts.sb);
        setOn($('[data-ins="tf"]', el), opts.tf);
        setOn($('[data-ins="draw"]', el), opts.draw);
        view.classList.toggle('kd-ins-drawing', opts.draw);
        History.render();
        view.classList.toggle('kd-ins-picking', selecting() || opts.edit || opts.sb);
        const card = el.firstElementChild;
        card.classList.toggle('kd-outline', opts.outline);
        card.style.setProperty('--kd-outline', outlineInk(opts.bg));
        view.classList.toggle('kd-checker', opts.bg === 'checker');
        view.style.background = opts.bg === 'checker' ? '' : opts.bg;
        $('#kd-ins-bg', el).innerHTML = LATAR.map((b) => `
          <button type="button" data-ins="bg" data-bg="${b.value}" title="Latar ${b.label}" aria-label="Latar ${b.label}" aria-pressed="${opts.bg === b.value}"
            class="w-7 h-7 rounded-full border-2 grid place-items-center ${opts.bg === b.value ? 'border-kd-brand' : 'border-transparent hover:border-kd-line'}">
            <span class="w-5 h-5 rounded-full border border-kd-line ${b.value === 'checker' ? 'kd-checker' : ''}" ${b.value === 'checker' ? '' : `style="background:${b.value}"`}></span>
          </button>`).join('');
        const many = list().length > 1;
        el.querySelectorAll('[data-ins="prev"], [data-ins="next"]').forEach((b) => { b.disabled = !many; b.classList.toggle('opacity-40', !many); });
      }

      return { open, close, isOpen, refresh, colorSources };
    })();

    /* =====================================================================
     * 8g9. IMPOR PDF — isi vektor PDF (path, warna, garis, transparansi)
     *      disusun ulang jadi SVG. 1 halaman = 1 file; halaman berisi banyak
     *      ikon dipecah lewat "Pisahkan layer". Teks & gambar raster dilewati.
     * ===================================================================== */
    const PdfImport = (() => {
      const SOURCES = [
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/',
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/'
      ];
      let loading = null;
      const isPdf = (f) => /\.pdf$/i.test(f.name || '') || f.type === 'application/pdf';
      const r3 = (v) => Math.round(v * 1000) / 1000;
      const hex = (c) => {
        if (typeof c === 'string') return /^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : '#000000';
        return '#' + [0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(Number(c[i]) || 0))).toString(16).padStart(2, '0')).join('').toUpperCase();
      };

      function load(src) {
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = resolve;
          s.onerror = () => { s.remove(); reject(new Error(`Gagal memuat ${src}`)); };
          document.head.appendChild(s);
        });
      }

      /** Muat pdf.js sekali saja (cadangan: sumber kedua). */
      function ready() {
        if (window.pdfjsLib && window.pdfjsLib.getDocument) return Promise.resolve(window.pdfjsLib);
        if (!loading) {
          loading = (async () => {
            for (const base of SOURCES) {
              try {
                await load(base + 'pdf.min.js');
                if (window.pdfjsLib && window.pdfjsLib.getDocument) {
                  window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
                  return window.pdfjsLib;
                }
              } catch (err) { /* coba sumber berikutnya */ }
            }
            throw new Error('Pustaka PDF gagal dimuat. Periksa koneksi internet lalu coba lagi.');
          })().catch((err) => { loading = null; throw err; });
        }
        return loading;
      }

      /** Satu halaman PDF → { text, count, warn } (SVG berisi 1 <path> per bentuk yang dicat). */
      async function pageToSvg(page, OPS) {
        const vp = page.getViewport({ scale: 1 });
        const ol = await page.getOperatorList();
        const warn = { text: 0, image: 0, shading: 0 };
        const els = [];
        const defs = [];
        let clipSeq = 0;
        let all = null; // kotak batas semua bentuk
        const stack = [];
        let st = { m: new DOMMatrix(vp.transform), fill: '#000000', stroke: '#000000', fa: 1, sa: 1, lw: 1, cap: 0, join: 0, ml: 10, dash: null, clip: null };
        let d = '';
        let box = null;
        let cx = 0, cy = 0;
        let pendingClip = null;
        const pt = (x, y) => {
          const p = st.m.transformPoint({ x, y });
          if (!box) box = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
          else { box.x0 = Math.min(box.x0, p.x); box.y0 = Math.min(box.y0, p.y); box.x1 = Math.max(box.x1, p.x); box.y1 = Math.max(box.y1, p.y); }
          return `${r3(p.x)} ${r3(p.y)}`;
        };
        const scaleOf = () => Math.sqrt(Math.abs(st.m.a * st.m.d - st.m.b * st.m.c)) || 1;
        const coversPage = (b) => b && b.x0 <= 1 && b.y0 <= 1 && b.x1 >= vp.width - 1 && b.y1 >= vp.height - 1;
        const reset = () => { d = ''; box = null; };

        function takeClip() {
          if (!pendingClip) return;
          if (d && box && !coversPage(box)) st.clip = { d, rule: pendingClip, parent: st.clip, id: null };
          pendingClip = null;
        }

        function paint(fill, stroke, rule) {
          takeClip();
          if (!d || !box) return reset();
          const sw = stroke ? Math.max(st.lw * scaleOf(), 0.25) : 0;
          const visibleFill = fill && st.fa > 0;
          const visibleStroke = stroke && st.sa > 0;
          if (!visibleFill && !visibleStroke) return reset();
          // Latar putih / persegi penuh seukuran halaman (umum di ekspor PDF) tidak ikut
          if (visibleFill && !visibleStroke && !els.length && coversPage(box)) return reset();
          const a = [`d="${d}"`];
          a.push(visibleFill ? `fill="${st.fill}"` : 'fill="none"');
          if (visibleFill && st.fa < 1) a.push(`fill-opacity="${r3(st.fa)}"`);
          if (visibleFill && rule === 'evenodd') a.push('fill-rule="evenodd"');
          if (visibleStroke) {
            a.push(`stroke="${st.stroke}"`, `stroke-width="${r3(sw)}"`);
            if (st.sa < 1) a.push(`stroke-opacity="${r3(st.sa)}"`);
            if (st.cap === 1) a.push('stroke-linecap="round"'); else if (st.cap === 2) a.push('stroke-linecap="square"');
            if (st.join === 1) a.push('stroke-linejoin="round"'); else if (st.join === 2) a.push('stroke-linejoin="bevel"');
            else if (st.ml !== 4) a.push(`stroke-miterlimit="${r3(st.ml)}"`);
            if (st.dash && st.dash[0] && st.dash[0].length) {
              const k = scaleOf();
              a.push(`stroke-dasharray="${st.dash[0].map((v) => r3(v * k)).join(' ')}"`);
              if (st.dash[1]) a.push(`stroke-dashoffset="${r3(st.dash[1] * k)}"`);
            }
          }
          let el = `<path ${a.join(' ')}/>`;
          for (let c = st.clip; c; c = c.parent) {
            if (!c.id) {
              c.id = `kdpc${++clipSeq}`;
              defs.push(`<clipPath id="${c.id}"><path d="${c.d}"${c.rule === 'evenodd' ? ' clip-rule="evenodd"' : ''}/></clipPath>`);
            }
            el = `<g clip-path="url(#${c.id})">${el}</g>`;
          }
          els.push(el);
          const h = sw / 2;
          const b = { x0: box.x0 - h, y0: box.y0 - h, x1: box.x1 + h, y1: box.y1 + h };
          all = all ? { x0: Math.min(all.x0, b.x0), y0: Math.min(all.y0, b.y0), x1: Math.max(all.x1, b.x1), y1: Math.max(all.y1, b.y1) } : b;
          reset();
        }

        const { fnArray, argsArray } = ol;
        for (let i = 0; i < fnArray.length; i++) {
          const fn = fnArray[i];
          const args = argsArray[i] || [];
          switch (fn) {
            case OPS.save: case OPS.beginGroup: stack.push({ ...st }); break;
            case OPS.restore: case OPS.endGroup: if (stack.length) st = stack.pop(); break;
            case OPS.paintFormXObjectBegin:
              stack.push({ ...st });
              if (Array.isArray(args[0]) && args[0].length === 6) st.m = st.m.multiply(new DOMMatrix(args[0]));
              else if (args[0] && args[0].length === 6) st.m = st.m.multiply(new DOMMatrix([...args[0]]));
              break;
            case OPS.paintFormXObjectEnd: if (stack.length) st = stack.pop(); break;
            case OPS.transform: st.m = st.m.multiply(new DOMMatrix([...args])); break;
            case OPS.setFillRGBColor: st.fill = hex(args.length === 1 ? args[0] : args); break;
            case OPS.setStrokeRGBColor: st.stroke = hex(args.length === 1 ? args[0] : args); break;
            case OPS.setFillColorN: case OPS.setFillColor: warn.shading++; break;
            case OPS.setLineWidth: st.lw = Number(args[0]) || 0; break;
            case OPS.setLineCap: st.cap = Number(args[0]) || 0; break;
            case OPS.setLineJoin: st.join = Number(args[0]) || 0; break;
            case OPS.setMiterLimit: st.ml = Number(args[0]) || 10; break;
            case OPS.setDash: st.dash = [Array.from(args[0] || []), Number(args[1]) || 0]; break;
            case OPS.setGState:
              (args[0] || []).forEach(([k, v]) => {
                if (k === 'LW') st.lw = Number(v) || 0;
                else if (k === 'LC') st.cap = Number(v) || 0;
                else if (k === 'LJ') st.join = Number(v) || 0;
                else if (k === 'ML') st.ml = Number(v) || 10;
                else if (k === 'D' && Array.isArray(v)) st.dash = [Array.from(v[0] || []), Number(v[1]) || 0];
                else if (k === 'ca') st.fa = Number(v);
                else if (k === 'CA') st.sa = Number(v);
              });
              break;
            case OPS.constructPath: {
              const ops = args[0] || [], a = args[1] || [];
              let j = 0;
              for (const op of ops) {
                if (op === OPS.rectangle) {
                  const [x, y, w, h] = [a[j], a[j + 1], a[j + 2], a[j + 3]]; j += 4;
                  d += `M${pt(x, y)}L${pt(x + w, y)}L${pt(x + w, y + h)}L${pt(x, y + h)}Z`;
                  cx = x; cy = y;
                } else if (op === OPS.moveTo) {
                  cx = a[j]; cy = a[j + 1]; j += 2; d += `M${pt(cx, cy)}`;
                } else if (op === OPS.lineTo) {
                  cx = a[j]; cy = a[j + 1]; j += 2; d += `L${pt(cx, cy)}`;
                } else if (op === OPS.curveTo) {
                  d += `C${pt(a[j], a[j + 1])} ${pt(a[j + 2], a[j + 3])} ${pt(a[j + 4], a[j + 5])}`;
                  cx = a[j + 4]; cy = a[j + 5]; j += 6;
                } else if (op === OPS.curveTo2) {
                  d += `C${pt(cx, cy)} ${pt(a[j], a[j + 1])} ${pt(a[j + 2], a[j + 3])}`;
                  cx = a[j + 2]; cy = a[j + 3]; j += 4;
                } else if (op === OPS.curveTo3) {
                  d += `C${pt(a[j], a[j + 1])} ${pt(a[j + 2], a[j + 3])} ${pt(a[j + 2], a[j + 3])}`;
                  cx = a[j + 2]; cy = a[j + 3]; j += 4;
                } else if (op === OPS.closePath) {
                  d += 'Z';
                }
              }
              break;
            }
            case OPS.clip: pendingClip = 'nonzero'; break;
            case OPS.eoClip: pendingClip = 'evenodd'; break;
            case OPS.fill: paint(true, false, 'nonzero'); break;
            case OPS.eoFill: paint(true, false, 'evenodd'); break;
            case OPS.stroke: paint(false, true); break;
            case OPS.closeStroke: d += 'Z'; paint(false, true); break;
            case OPS.fillStroke: paint(true, true, 'nonzero'); break;
            case OPS.eoFillStroke: paint(true, true, 'evenodd'); break;
            case OPS.closeFillStroke: d += 'Z'; paint(true, true, 'nonzero'); break;
            case OPS.closeEOFillStroke: d += 'Z'; paint(true, true, 'evenodd'); break;
            case OPS.endPath: takeClip(); reset(); break;
            case OPS.showText: case OPS.showSpacedText: case OPS.nextLineShowText: case OPS.nextLineSetSpacingShowText: warn.text++; break;
            case OPS.paintImageXObject: case OPS.paintInlineImageXObject: case OPS.paintImageMaskXObject: case OPS.paintJpegXObject:
            case OPS.paintImageXObjectRepeat: case OPS.paintImageMaskXObjectRepeat: case OPS.paintSolidColorImageMask: case OPS.paintImageMaskXObjectGroup:
            case OPS.paintInlineImageXObjectGroup:
              warn.image++; break;
            case OPS.shadingFill: warn.shading++; break;
            default: break;
          }
        }
        if (!els.length || !all) return { text: null, count: 0, warn };
        const pad = Math.max(all.x1 - all.x0, all.y1 - all.y0) * 0.002;
        const vb = [all.x0 - pad, all.y0 - pad, all.x1 - all.x0 + pad * 2, all.y1 - all.y0 + pad * 2].map(r3);
        const text = '<?xml version="1.0" encoding="UTF-8"?>\n'
          + `<svg xmlns="${SVG_NS}" version="1.1" width="${vb[2]}" height="${vb[3]}" viewBox="${vb.join(' ')}">`
          + (defs.length ? `<defs>${defs.join('')}</defs>` : '')
          + `<g>${els.join('')}</g></svg>`;
        return { text, count: els.length, warn };
      }

      /** File PDF → [{ text, name }] (1 per halaman berisi vektor) + catatan yang dilewati. */
      async function convert(file) {
        const lib = await ready();
        const data = new Uint8Array(await file.arrayBuffer());
        let pdf;
        try {
          pdf = await lib.getDocument({ data, isEvalSupported: false }).promise;
        } catch (err) {
          throw new Error(`${file.name} tidak bisa dibuka${/password/i.test(err && err.name || '') ? ' (dilindungi kata sandi)' : ''}`);
        }
        const base = String(file.name || 'ikon').replace(/\.pdf$/i, '');
        const pages = [];
        const warn = { text: 0, image: 0, shading: 0, empty: 0 };
        try {
          for (let n = 1; n <= pdf.numPages; n++) {
            const page = await pdf.getPage(n);
            const r = await pageToSvg(page, lib.OPS);
            Object.keys(r.warn).forEach((k) => { warn[k] += r.warn[k]; });
            if (!r.text) { warn.empty++; continue; }
            pages.push({ text: r.text, name: pdf.numPages > 1 ? `${base} ${n}.svg` : `${base}.svg` });
          }
        } finally {
          try { pdf.destroy(); } catch (err) { /* abaikan */ }
        }
        if (!pages.length) throw new Error(`${file.name}: tidak ada bentuk vektor di dalamnya${warn.image ? ' (isinya gambar raster)' : warn.text ? ' (isinya teks — ubah jadi outline dulu)' : ''}`);
        return { pages, warn };
      }

      /** Ringkasan bagian PDF yang tidak ikut (untuk notifikasi). */
      function noteOf(warn) {
        const out = [];
        if (warn.text) out.push('teks belum di-outline (ubah jadi outline / Create Outlines dulu)');
        if (warn.image) out.push(`${warn.image} gambar raster`);
        if (warn.shading) out.push('gradasi / pola');
        return out.length ? `Tidak ikut dari PDF: ${out.join(', ')}.` : '';
      }

      return { isPdf, convert, noteOf, ready };
    })();

    /* =====================================================================
     * 8g10. TRACING PNG / JPG — latar putih/transparan dibuang otomatis,
     *       kontur sub-piksel + kurva Bezier (sudut tajam dipertahankan).
     *       Dihitung di Web Worker; hasil 1 file SVG per gambar.
     * ===================================================================== */
    const RasterTrace = (() => {
      function kdTraceCore(inp) {
        'use strict';
        const t0 = Date.now();
        const W = inp.w, H = inp.h, px = inp.data, opt = inp.opt || {};
        const N = W * H;
        const scale = opt.scale || 1;                       // piksel kerja per piksel asli
        const detail = Math.max(0, Math.min(100, opt.detail == null ? 85 : opt.detail)) / 100;
        const warn = [];

        /* ---------- 1. Latar: transparan atau warna polos (biasanya putih) ---------- */
        let transp = 0;
        for (let i = 0; i < N; i++) if (px[i * 4 + 3] < 250) transp++;
        const hasAlpha = transp > N * 0.003;
        const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N);
        for (let i = 0; i < N; i++) { R[i] = px[i * 4]; G[i] = px[i * 4 + 1]; B[i] = px[i * 4 + 2]; }
        const cov = new Float32Array(N);
        let bg = [255, 255, 255];
        if (hasAlpha) {
          for (let i = 0; i < N; i++) cov[i] = px[i * 4 + 3] / 255;
        } else {
          // warna latar = median pinggiran gambar
          const br = [], bgg = [], bb = [];
          const take = (i) => { br.push(R[i]); bgg.push(G[i]); bb.push(B[i]); };
          for (let x = 0; x < W; x++) { take(x); take((H - 1) * W + x); take(W + x); take((H - 2) * W + x); }
          for (let y = 0; y < H; y++) { take(y * W); take(y * W + W - 1); take(y * W + 1); take(y * W + W - 2); }
          const med = (a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
          bg = [med(br), med(bgg), med(bb)];
          // pinggiran didominasi objek: anggap latar putih
          const lum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];
          if (lum < 200) bg = [255, 255, 255];
          const d = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            const dr = R[i] - bg[0], dg = G[i] - bg[1], db = B[i] - bg[2];
            d[i] = Math.sqrt(dr * dr + dg * dg + db * db) / 441.7;
          }
          // derau latar (JPG): persentil 98 jarak warna di pinggiran
          const bd = [];
          for (let x = 0; x < W; x += 1) { bd.push(d[x], d[(H - 1) * W + x]); }
          for (let y = 0; y < H; y += 1) { bd.push(d[y * W], d[y * W + W - 1]); }
          // ikon bisa menempel di tepi: hanya piksel pinggir yang mirip latar yang dihitung derau
          const calm = bd.filter((v) => v < 0.2).sort((p, q) => p - q);
          const noise = calm.length ? calm[Math.floor(calm.length * 0.9)] : 0;
          const lo = Math.max(0.035, noise * 1.6);
          if (noise > 0.08) warn.push('Latar tidak polos (bergradasi/bermotif) — hasil bisa kurang bersih.');
          // cakupan relatif terhadap "tinta" terdekat (maks lokal), agar warna muda pun utuh
          const rad = Math.max(2, Math.round(1.5 * Math.max(1, scale)));
          const mx = maxFilter(d, W, H, rad);
          for (let i = 0; i < N; i++) {
            const top = mx[i];
            if (top < lo * 1.5) { cov[i] = 0; continue; }
            // tanpa geser ambang: 50% tinta tetap = 50% cakupan (tepi tidak menipis); derau di bawah 'lo' diredam halus
            const v = d[i], c = v >= lo ? v / top : (v / top) * (v / lo) * (v / lo);
            cov[i] = c > 1 ? 1 : c;
          }
          // warna asli piksel tepi: lepas campuran dengan latar
          for (let i = 0; i < N; i++) {
            const c = cov[i];
            if (c > 0.25 && c < 0.999) {
              R[i] = clamp255((R[i] - (1 - c) * bg[0]) / c);
              G[i] = clamp255((G[i] - (1 - c) * bg[1]) / c);
              B[i] = clamp255((B[i] - (1 - c) * bg[2]) / c);
            }
          }
        }

        /* ---------- 2. Penghalusan ringan (JPG / tepi bergerigi) ---------- */
        const sigma = (0.35 + (1 - detail) * 1.6 + (opt.jpeg ? 0.35 : 0)) * Math.max(1, scale) / Math.max(1, Math.sqrt(scale));
        const field = gaussian(cov, W, H, sigma);

        let fgCount = 0;
        for (let i = 0; i < N; i++) if (field[i] >= 0.5) fgCount++;
        if (!fgCount) return { error: 'Tidak ada objek yang terdeteksi — gambar kosong atau seluruhnya latar.' };

        /* ---------- 3. Warna ---------- */
        const wantColors = opt.colors || 'auto';            // 'auto' | 1..12
        const lab = (r, g, b) => {
          const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
          const rl = f(r), gl = f(g), bl = f(b);
          let x = (rl * 0.4124 + gl * 0.3576 + bl * 0.1805) / 0.95047;
          let y = rl * 0.2126 + gl * 0.7152 + bl * 0.0722;
          let z = (rl * 0.0193 + gl * 0.1192 + bl * 0.9505) / 1.08883;
          const g3 = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
          x = g3(x); y = g3(y); z = g3(z);
          return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
        };
        // piksel inti (tidak di tepi warna) untuk melatih warna
        const core = [];
        for (let y = 1; y < H - 1; y++) {
          for (let x = 1; x < W - 1; x++) {
            const i = y * W + x;
            if (cov[i] < 0.98) continue;
            let ok = true;
            for (const j of [i - 1, i + 1, i - W, i + W]) {
              if (cov[j] < 0.9 || Math.abs(R[j] - R[i]) + Math.abs(G[j] - G[i]) + Math.abs(B[j] - B[i]) > 24) { ok = false; break; }
            }
            if (ok) core.push(i);
          }
        }
        const sample = [];
        const step = Math.max(1, Math.floor(core.length / 60000));
        for (let k = 0; k < core.length; k += step) { const i = core[k]; sample.push(lab(R[i], G[i], B[i])); }
        if (!sample.length) {
          // garis sangat tipis: pakai semua piksel tertutup
          for (let i = 0; i < N; i += Math.max(1, Math.floor(fgCount / 30000))) if (cov[i] > 0.6) sample.push(lab(R[i], G[i], B[i]));
        }

        let centers = [];
        if (wantColors === 1 || sample.length < 8) {
          centers = [meanOf(sample.length ? sample : [[0, 0, 0]])];
        } else {
          const k0 = wantColors === 'auto' ? 10 : Math.min(16, wantColors);
          centers = kmeans(sample, k0);
          if (wantColors === 'auto') {
            // gabung warna yang mirip (ΔE < 12), buang kelompok sangat kecil
            centers = mergeClose(sample, centers, 12, 0.004);
          } else {
            centers = mergeClose(sample, centers, 2.5, 0.0005);
          }
        }
        const K = centers.length;
        if (wantColors === 'auto' && K > 8) warn.push('Banyak gradasi warna terdeteksi — gambar terlihat seperti foto; hasil vektor bisa berat.');

        // label tiap piksel yang tertutup: warna inti terdekat
        const label = new Int16Array(N).fill(-1);
        const counts = new Float64Array(K);
        const sums = centers.map(() => [0, 0, 0]);
        for (let i = 0; i < N; i++) {
          if (cov[i] < 0.02 && field[i] < 0.02) continue;
          let best = 0;
          if (K > 1) {
            const c = lab(R[i], G[i], B[i]);
            let bd = Infinity;
            for (let k = 0; k < K; k++) {
              const e = centers[k];
              const dd = (c[0] - e[0]) ** 2 + (c[1] - e[1]) ** 2 + (c[2] - e[2]) ** 2;
              if (dd < bd) { bd = dd; best = k; }
            }
          }
          label[i] = best;
          if (cov[i] > 0.9) { counts[best]++; sums[best][0] += R[i]; sums[best][1] += G[i]; sums[best][2] += B[i]; }
        }
        // piksel tepi tipis (cakupan rendah): ikut label tetangga yang paling tertutup
        for (let pass = 0; pass < 2; pass++) {
          for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
              const i = y * W + x;
              if (cov[i] > 0.6) continue;
              let bj = -1, bc = cov[i];
              for (const j of [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) if (cov[j] > bc && label[j] >= 0) { bc = cov[j]; bj = j; }
              if (bj >= 0) label[i] = label[bj];
            }
          }
        }
        const fills = centers.map((_, k) => {
          if (!counts[k]) return labToHex(centers[k]);
          return rgbHex(sums[k][0] / counts[k], sums[k][1] / counts[k], sums[k][2] / counts[k]);
        });
        // urutan tumpuk: yang terluas di bawah
        const order = [...Array(K).keys()].sort((a, b) => counts[b] - counts[a]);
        const rank = new Int16Array(K);
        order.forEach((k, r) => { rank[k] = r; });

        /* ---------- 4. Area putih di dalam objek (opsional) ---------- */
        let whiteField = null;
        if (opt.keepWhite) {
          const outside = new Uint8Array(N);
          const q = new Int32Array(N);
          let qh = 0, qt = 0;
          const push = (i) => { if (!outside[i] && field[i] < 0.5) { outside[i] = 1; q[qt++] = i; } };
          for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
          for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
          while (qh < qt) {
            const i = q[qh++], x = i % W;
            if (x > 0) push(i - 1);
            if (x < W - 1) push(i + 1);
            if (i >= W) push(i - W);
            if (i < N - W) push(i + W);
          }
          const inner = new Float32Array(N);
          let any = 0;
          for (let i = 0; i < N; i++) if (field[i] < 0.5 && !outside[i]) { inner[i] = 1; any++; }
          if (any) {
            const grow = maxFilter(inner, W, H, Math.max(2, Math.round(2 * Math.max(1, scale))));
            whiteField = gaussian(grow, W, H, Math.max(0.6, sigma));
          }
        }

        /* ---------- 5. Kontur + kurva per lapisan warna ---------- */
        const speck = Math.PI * Math.pow(Math.max(0, opt.speck == null ? 2 : opt.speck) * scale / 2, 2);
        const tol = (0.28 + (1 - detail) * 1.2) * Math.max(1, Math.sqrt(scale));
        const cornerOn = opt.corners !== false;
        const out = [];
        let nodes = 0;
        const bbox = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
        const layerJobs = [];
        if (whiteField) layerJobs.push({ f: whiteField, fill: rgbHex(bg[0], bg[1], bg[2]) === '#000000' ? '#FFFFFF' : rgbHex(bg[0], bg[1], bg[2]) });
        for (let r = 0; r < K; r++) {
          let f;
          if (r === 0) f = field;
          else {
            const m = new Float32Array(N);
            for (let i = 0; i < N; i++) if (label[i] >= 0 && rank[label[i]] >= r) m[i] = 1;
            const sm = gaussian(m, W, H, Math.max(0.7, sigma));
            f = new Float32Array(N);
            for (let i = 0; i < N; i++) f[i] = Math.min(field[i], sm[i]);
          }
          layerJobs.push({ f, fill: fills[order[r]] });
        }
        const dec = opt.decimals == null ? 2 : opt.decimals;
        const fmt = (v) => { const s = (v / scale).toFixed(dec); return s.indexOf('.') >= 0 ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
        for (const job of layerJobs) {
          const loops = marching(job.f, W, H, 0.5).filter((l) => Math.abs(l.area) >= Math.max(speck, 0.5) && l.pts.length >= 6);
          if (!loops.length) continue;
          const shapes = nest(loops);
          const ds = [];
          for (const sh of shapes) {
            let d = '';
            for (const lp of sh) {
              const segs = fitLoop(lp.pts, tol, cornerOn);
              nodes += segs.length;
              d += 'M' + fmt(segs[0][0][0]) + ' ' + fmt(segs[0][0][1]);
              for (const s of segs) {
                if (s.length === 2) d += 'L' + fmt(s[1][0]) + ' ' + fmt(s[1][1]);
                else d += 'C' + fmt(s[1][0]) + ' ' + fmt(s[1][1]) + ' ' + fmt(s[2][0]) + ' ' + fmt(s[2][1]) + ' ' + fmt(s[3][0]) + ' ' + fmt(s[3][1]);
              }
              d += 'Z';
              bbox.x1 = Math.min(bbox.x1, lp.x1); bbox.y1 = Math.min(bbox.y1, lp.y1);
              bbox.x2 = Math.max(bbox.x2, lp.x2); bbox.y2 = Math.max(bbox.y2, lp.y2);
            }
            ds.push(d);
          }
          out.push({ fill: job.fill, ds });
        }
        if (!out.length) return { error: 'Semua bentuk lebih kecil dari batas "Abaikan bintik". Kecilkan nilainya.' };
        let shapesCount = 0;
        out.forEach((l) => { shapesCount += l.ds.length; });
        if (shapesCount > 4000) warn.push(`Hasilnya ${shapesCount} bentuk — gambar mungkin bertekstur/berderau. Naikkan "Abaikan bintik" atau geser ke Halus.`);

        // viewBox pas dengan isi (+ sedikit ruang)
        const pad = 0.01 * Math.max(bbox.x2 - bbox.x1, bbox.y2 - bbox.y1);
        const vb = [bbox.x1 - pad, bbox.y1 - pad, bbox.x2 - bbox.x1 + 2 * pad, bbox.y2 - bbox.y1 + 2 * pad].map((v) => +(v / scale).toFixed(3));
        const body = out.map((l) => l.ds.map((d) => `<path fill="${l.fill}" fill-rule="evenodd" d="${d}"/>`).join('\n')).join('\n');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}">\n${body}\n</svg>`;
        return {
          svg, warn,
          stats: { shapes: shapesCount, nodes, colors: out.length, ms: Date.now() - t0, alpha: hasAlpha, bytes: svg.length }
        };

        /* ===================== bantuan ===================== */
        function clamp255(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
        function rgbHex(r, g, b) { return '#' + [r, g, b].map((v) => Math.round(clamp255(v)).toString(16).padStart(2, '0')).join('').toUpperCase(); }
        function labToHex(c) {
          const fy = (c[0] + 16) / 116, fx = fy + c[1] / 500, fz = fy - c[2] / 200;
          const inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
          const x = inv(fx) * 0.95047, y = inv(fy), z = inv(fz) * 1.08883;
          const g = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
          return rgbHex(g(x * 3.2406 - y * 1.5372 - z * 0.4986), g(-x * 0.9689 + y * 1.8758 + z * 0.0415), g(x * 0.0557 - y * 0.204 + z * 1.057));
        }
        function meanOf(a) { const m = [0, 0, 0]; a.forEach((c) => { m[0] += c[0]; m[1] += c[1]; m[2] += c[2]; }); return m.map((v) => v / a.length); }
        function kmeans(pts, k) {
          let seed = 12345;
          const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
          const n = pts.length;
          const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
          const cs = [pts[Math.floor(rnd() * n)].slice()];
          const dist = new Float64Array(n).fill(Infinity);
          while (cs.length < k) {
            let sum = 0;
            const last = cs[cs.length - 1];
            for (let i = 0; i < n; i++) { const v = d2(pts[i], last); if (v < dist[i]) dist[i] = v; sum += dist[i]; }
            if (!sum) break;
            let r = rnd() * sum, i = 0;
            for (; i < n - 1; i++) { r -= dist[i]; if (r <= 0) break; }
            cs.push(pts[i].slice());
          }
          const asg = new Int16Array(n);
          for (let it = 0; it < 20; it++) {
            const acc = cs.map(() => [0, 0, 0, 0]);
            let moved = 0;
            for (let i = 0; i < n; i++) {
              let b = 0, bd = Infinity;
              for (let c = 0; c < cs.length; c++) { const v = d2(pts[i], cs[c]); if (v < bd) { bd = v; b = c; } }
              if (asg[i] !== b) moved++;
              asg[i] = b;
              const a = acc[b]; a[0] += pts[i][0]; a[1] += pts[i][1]; a[2] += pts[i][2]; a[3]++;
            }
            acc.forEach((a, c) => { if (a[3]) cs[c] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
            if (it > 2 && moved < n * 0.001) break;
          }
          return cs;
        }
        function mergeClose(pts, cs, dE, minFrac) {
          const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
          let list = cs.map((c) => ({ c, n: 0 }));
          const assign = () => {
            list.forEach((g) => { g.n = 0; g.acc = [0, 0, 0]; });
            for (const p of pts) {
              let b = list[0], bd = Infinity;
              for (const g of list) { const v = d2(p, g.c); if (v < bd) { bd = v; b = g; } }
              b.n++; b.acc[0] += p[0]; b.acc[1] += p[1]; b.acc[2] += p[2];
            }
            list = list.filter((g) => g.n);
            list.forEach((g) => { g.c = g.acc.map((v) => v / g.n); });
          };
          assign();
          for (let guard = 0; guard < 40; guard++) {
            let bi = -1, bj = -1, bd = dE * dE;
            for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const v = d2(list[i].c, list[j].c); if (v < bd) { bd = v; bi = i; bj = j; } }
            const small = list.findIndex((g) => g.n < pts.length * minFrac);
            if (bi < 0 && (small < 0 || list.length < 2)) break;
            if (bi >= 0) {
              const a = list[bi], b = list[bj];
              a.c = a.c.map((v, t) => (v * a.n + b.c[t] * b.n) / (a.n + b.n));
              list.splice(bj, 1);
            } else list.splice(small, 1);
            assign();
          }
          return list.map((g) => g.c);
        }
        function maxFilter(src, w, h, r) {
          const tmp = new Float32Array(w * h), dst = new Float32Array(w * h);
          for (let y = 0; y < h; y++) {
            const o = y * w;
            for (let x = 0; x < w; x++) {
              let m = 0;
              const a = Math.max(0, x - r), b = Math.min(w - 1, x + r);
              for (let k = a; k <= b; k++) if (src[o + k] > m) m = src[o + k];
              tmp[o + x] = m;
            }
          }
          for (let x = 0; x < w; x++) {
            for (let y = 0; y < h; y++) {
              let m = 0;
              const a = Math.max(0, y - r), b = Math.min(h - 1, y + r);
              for (let k = a; k <= b; k++) if (tmp[k * w + x] > m) m = tmp[k * w + x];
              dst[y * w + x] = m;
            }
          }
          return dst;
        }
        function gaussian(src, w, h, s) {
          if (!(s > 0.15)) return Float32Array.from(src);
          const r = Math.ceil(s * 3);
          const k = new Float32Array(2 * r + 1);
          let sum = 0;
          for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * s * s)); sum += k[i + r]; }
          for (let i = 0; i < k.length; i++) k[i] /= sum;
          const tmp = new Float32Array(w * h), dst = new Float32Array(w * h);
          for (let y = 0; y < h; y++) {
            const o = y * w;
            for (let x = 0; x < w; x++) {
              let v = 0;
              for (let j = -r; j <= r; j++) { const xx = x + j < 0 ? 0 : x + j >= w ? w - 1 : x + j; v += src[o + xx] * k[j + r]; }
              tmp[o + x] = v;
            }
          }
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              let v = 0;
              for (let j = -r; j <= r; j++) { const yy = y + j < 0 ? 0 : y + j >= h ? h - 1 : y + j; v += tmp[yy * w + x] * k[j + r]; }
              dst[y * w + x] = v;
            }
          }
          return dst;
        }

        /** Marching squares sub-piksel (iso) → loop tertutup. Grid diberi bingkai 0 agar semua loop tertutup. */
        function marching(f, w, h, iso) {
          const gw = w + 2, gh = h + 2;
          const v = (x, y) => (x <= 0 || y <= 0 || x > w || y > h ? 0 : f[(y - 1) * w + (x - 1)]);
          const nbA = new Map(), nbB = new Map(), pos = new Map();
          const link = (a, b) => {
            if (nbA.has(a)) nbB.set(a, b); else nbA.set(a, b);
            if (nbA.has(b)) nbB.set(b, a); else nbA.set(b, a);
          };
          for (let y = 0; y < gh - 1; y++) {
            for (let x = 0; x < gw - 1; x++) {
              const tl = v(x, y), tr = v(x + 1, y), br = v(x + 1, y + 1), bl = v(x, y + 1);
              const c = (tl >= iso ? 8 : 0) | (tr >= iso ? 4 : 0) | (br >= iso ? 2 : 0) | (bl >= iso ? 1 : 0);
              if (c === 0 || c === 15) continue;
              const T = 2 * (y * gw + x), Bm = 2 * ((y + 1) * gw + x), L = 2 * (y * gw + x) + 1, Rt = 2 * (y * gw + x + 1) + 1;
              const P = (id, px1, py1) => { if (!pos.has(id)) pos.set(id, [px1 - 0.5, py1 - 0.5]); };
              const tp = () => P(T, x + (iso - tl) / (tr - tl), y);
              const bp = () => P(Bm, x + (iso - bl) / (br - bl), y + 1);
              const lp = () => P(L, x, y + (iso - tl) / (bl - tl));
              const rp = () => P(Rt, x + 1, y + (iso - tr) / (br - tr));
              const seg = (a, b) => link(a, b);
              const centre = (tl + tr + br + bl) / 4 >= iso;
              switch (c) {
                case 1: case 14: lp(); bp(); seg(L, Bm); break;
                case 2: case 13: bp(); rp(); seg(Bm, Rt); break;
                case 3: case 12: lp(); rp(); seg(L, Rt); break;
                case 4: case 11: tp(); rp(); seg(T, Rt); break;
                case 6: case 9: tp(); bp(); seg(T, Bm); break;
                case 7: case 8: tp(); lp(); seg(T, L); break;
                case 5: tp(); lp(); bp(); rp();
                  if (centre) { seg(T, L); seg(Bm, Rt); } else { seg(T, Rt); seg(L, Bm); } break;
                case 10: tp(); lp(); bp(); rp();
                  if (centre) { seg(T, Rt); seg(L, Bm); } else { seg(T, L); seg(Bm, Rt); } break;
              }
            }
          }
          const seen = new Set();
          const loops = [];
          for (const start of nbA.keys()) {
            if (seen.has(start)) continue;
            const pts = [];
            let prev = -1, cur = start, guard = 0;
            while (guard++ < 5e6) {
              seen.add(cur);
              pts.push(pos.get(cur));
              const a = nbA.get(cur), b = nbB.get(cur);
              const nx = a !== prev ? a : b;
              if (nx === undefined || nx === start) break;
              prev = cur;
              cur = nx;
            }
            // buang titik kembar berurutan
            const clean = [];
            for (const p of pts) { const q = clean[clean.length - 1]; if (!q || Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) > 1e-4) clean.push(p); }
            if (clean.length < 3) continue;
            let area = 0, x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
            for (let i = 0, n = clean.length; i < n; i++) {
              const p = clean[i], q = clean[(i + 1) % n];
              area += p[0] * q[1] - q[0] * p[1];
              if (p[0] < x1) x1 = p[0]; if (p[0] > x2) x2 = p[0];
              if (p[1] < y1) y1 = p[1]; if (p[1] > y2) y2 = p[1];
            }
            loops.push({ pts: clean, area: area / 2, x1, y1, x2, y2 });
          }
          return loops;
        }

        /** Susun loop: kedalaman genap = bentuk, ganjil = lubang di induknya. → [[outer, hole, …], …] */
        function nest(loops) {
          loops.sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
          const inside = (p, l) => {
            let c = false;
            const q = l.pts;
            for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
              if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
            }
            return c;
          };
          loops.forEach((l, i) => {
            l.parent = -1; l.depth = 0;
            const p = l.pts[0];
            for (let j = i - 1; j >= 0; j--) {
              const o = loops[j];
              if (p[0] < o.x1 || p[0] > o.x2 || p[1] < o.y1 || p[1] > o.y2) continue;
              if (inside(p, o)) { l.parent = j; l.depth = o.depth + 1; break; }
            }
          });
          const groups = new Map();
          loops.forEach((l, i) => {
            if (l.depth % 2 === 0) groups.set(i, [l]);
          });
          loops.forEach((l) => { if (l.depth % 2 === 1 && groups.has(l.parent)) groups.get(l.parent).push(l); });
          return [...groups.values()];
        }

        /* ---------- Pencocokan kurva Bezier (Schneider) dengan sudut tajam ---------- */
        function fitLoop(raw, tol, cornerOn) {
          const n = raw.length;
          const corners = cornerOn ? findCorners(raw) : [];
          // haluskan riak interpolasi (1 lintasan 1-2-1), titik sudut tidak digeser
          const keep = new Uint8Array(n);
          corners.forEach((c) => { keep[c] = 1; keep[(c + 1) % n] = 1; keep[(c - 1 + n) % n] = 1; });
          const pts = raw.map((p, i) => {
            if (keep[i]) return p;
            const a = raw[(i - 1 + n) % n], b = raw[(i + 1) % n];
            return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
          });
          const segs = [];
          if (!corners.length) {
            const P = pts.concat([pts[0]]);
            const t = norm(sub(pts[1], pts[n - 1]));
            fitCubic(P, 0, n, t, neg(t), tol, segs);
            return segs;
          }
          const c0 = corners[0];
          const P = pts.slice(c0).concat(pts.slice(0, c0 + 1));
          const cs = corners.map((c) => (c - c0 + n) % n).concat([n]);
          for (let k = 0; k < cs.length - 1; k++) {
            const a = cs[k], b = cs[k + 1];
            if (b - a < 2) { segs.push([P[a], P[b]]); continue; }
            if (isLine(P, a, b, Math.max(0.25, tol * 0.6))) { segs.push([P[a], P[b]]); continue; }
            fitCubic(P, a, b, endTan(P, a, b, 1), endTan(P, b, a, -1), tol, segs);
          }
          return segs;
        }
        function isLine(P, a, b, e) {
          const A = P[a], Bp = P[b];
          const dx = Bp[0] - A[0], dy = Bp[1] - A[1];
          const L = Math.hypot(dx, dy);
          if (L < 2) return false;
          for (let i = a + 1; i < b; i++) {
            const dd = Math.abs((P[i][0] - A[0]) * dy - (P[i][1] - A[1]) * dx) / L;
            if (dd > e) return false;
          }
          return true;
        }
        /** Garis singgung di ujung ruas (satu sisi), dirata-rata ±2 px. */
        function endTan(P, from, to, dir) {
          let acc = 0, i = from;
          const target = 2.0;
          while (i !== to) {
            const j = i + dir;
            acc += Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]);
            i = j;
            if (acc >= target) break;
          }
          const t = sub(P[i], P[from]);
          return Math.hypot(t[0], t[1]) < 1e-9 ? norm(sub(P[to], P[from])) : norm(t);
        }
        function findCorners(pts) {
          const n = pts.length;
          if (n < 12) return [];
          const Rr = 2.6;
          const cosv = new Float32Array(n);
          for (let i = 0; i < n; i++) {
            let acc = 0, j = i;
            while (acc < Rr) { const k = (j + 1) % n; acc += Math.hypot(pts[k][0] - pts[j][0], pts[k][1] - pts[j][1]); j = k; if (j === i) break; }
            let acc2 = 0, m = i;
            while (acc2 < Rr) { const k = (m - 1 + n) % n; acc2 += Math.hypot(pts[k][0] - pts[m][0], pts[k][1] - pts[m][1]); m = k; if (m === i) break; }
            const a = sub(pts[j], pts[i]), b = sub(pts[m], pts[i]);
            const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
            cosv[i] = la && lb ? (a[0] * b[0] + a[1] * b[1]) / (la * lb) : -1;
          }
          const thr = -0.80; // sudut < ~143°
          const out = [];
          for (let i = 0; i < n; i++) {
            if (cosv[i] < thr) continue;
            let isMax = true;
            for (let d = 1; d <= 4 && isMax; d++) {
              if (cosv[(i + d) % n] > cosv[i] || cosv[(i - d + n) % n] >= cosv[i]) isMax = false;
            }
            if (isMax) out.push(i);
          }
          // jarak minimal antar sudut
          return out.filter((c, k) => k === 0 || c - out[k - 1] > 2);
        }
        function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
        function neg(a) { return [-a[0], -a[1]]; }
        function norm(a) { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }
        function fitCubic(P, first, last, t1, t2, err, outSegs, depth) {
          depth = depth || 0;
          const nPts = last - first + 1;
          if (nPts === 2) {
            const dist = Math.hypot(P[last][0] - P[first][0], P[last][1] - P[first][1]) / 3;
            outSegs.push([P[first], [P[first][0] + t1[0] * dist, P[first][1] + t1[1] * dist], [P[last][0] + t2[0] * dist, P[last][1] + t2[1] * dist], P[last]]);
            return;
          }
          let u = chordParam(P, first, last);
          let bz = genBezier(P, first, last, u, t1, t2);
          let [maxE, split] = maxError(P, first, last, bz, u);
          const e2 = err * err;
          if (maxE < e2) { outSegs.push(bz); return; }
          if (maxE < e2 * 16) {
            for (let it = 0; it < 12; it++) {
              const u2 = reparam(P, first, last, u, bz);
              if (!u2) break;
              u = u2;
              bz = genBezier(P, first, last, u, t1, t2);
              [maxE, split] = maxError(P, first, last, bz, u);
              if (maxE < e2) { outSegs.push(bz); return; }
            }
          }
          if (depth > 60 || split <= first || split >= last) { outSegs.push(bz); return; }
          const k = Math.min(2, split - first, last - split);
          const tc = norm(sub(P[split - k], P[split + k]));
          fitCubic(P, first, split, t1, tc, err, outSegs, depth + 1);
          fitCubic(P, split, last, neg(tc), t2, err, outSegs, depth + 1);
        }
        function chordParam(P, first, last) {
          const u = [0];
          for (let i = first + 1; i <= last; i++) u.push(u[u.length - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
          const L = u[u.length - 1] || 1;
          return u.map((v) => v / L);
        }
        function genBezier(P, first, last, u, t1, t2) {
          const p0 = P[first], p3 = P[last];
          const C = [[0, 0], [0, 0]], X = [0, 0];
          for (let i = 0; i < u.length; i++) {
            const t = u[i], mt = 1 - t;
            const b0 = mt * mt * mt, b1 = 3 * t * mt * mt, b2 = 3 * t * t * mt, b3 = t * t * t;
            const a1 = [t1[0] * b1, t1[1] * b1], a2 = [t2[0] * b2, t2[1] * b2];
            C[0][0] += a1[0] * a1[0] + a1[1] * a1[1];
            C[0][1] += a1[0] * a2[0] + a1[1] * a2[1];
            C[1][1] += a2[0] * a2[0] + a2[1] * a2[1];
            const pt = P[first + i];
            const tmp = [pt[0] - (p0[0] * (b0 + b1) + p3[0] * (b2 + b3)), pt[1] - (p0[1] * (b0 + b1) + p3[1] * (b2 + b3))];
            X[0] += a1[0] * tmp[0] + a1[1] * tmp[1];
            X[1] += a2[0] * tmp[0] + a2[1] * tmp[1];
          }
          C[1][0] = C[0][1];
          const det = C[0][0] * C[1][1] - C[1][0] * C[0][1];
          let al = 0, ar = 0;
          if (Math.abs(det) > 1e-12) {
            al = (X[0] * C[1][1] - X[1] * C[0][1]) / det;
            ar = (C[0][0] * X[1] - C[1][0] * X[0]) / det;
          }
          const segLen = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]);
          const eps = 1e-6 * segLen;
          if (al < eps || ar < eps || al > segLen * 3 || ar > segLen * 3) { al = ar = segLen / 3; }
          return [p0, [p0[0] + t1[0] * al, p0[1] + t1[1] * al], [p3[0] + t2[0] * ar, p3[1] + t2[1] * ar], p3];
        }
        function bez(b, t) {
          const mt = 1 - t;
          const a = mt * mt * mt, c = 3 * t * mt * mt, d = 3 * t * t * mt, e = t * t * t;
          return [a * b[0][0] + c * b[1][0] + d * b[2][0] + e * b[3][0], a * b[0][1] + c * b[1][1] + d * b[2][1] + e * b[3][1]];
        }
        function maxError(P, first, last, b, u) {
          let mx = 0, split = Math.floor((first + last) / 2);
          for (let i = 1; i < u.length - 1; i++) {
            const q = bez(b, u[i]);
            const p = P[first + i];
            const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
            if (d >= mx) { mx = d; split = first + i; }
          }
          return [mx, split];
        }
        function reparam(P, first, last, u, b) {
          const d1 = [0, 1, 2].map((i) => [3 * (b[i + 1][0] - b[i][0]), 3 * (b[i + 1][1] - b[i][1])]);
          const d2 = [0, 1].map((i) => [2 * (d1[i + 1][0] - d1[i][0]), 2 * (d1[i + 1][1] - d1[i][1])]);
          const out = u.slice();
          for (let i = 1; i < u.length - 1; i++) {
            const t = u[i], mt = 1 - t;
            const q = bez(b, t);
            const q1 = [mt * mt * d1[0][0] + 2 * t * mt * d1[1][0] + t * t * d1[2][0], mt * mt * d1[0][1] + 2 * t * mt * d1[1][1] + t * t * d1[2][1]];
            const q2 = [mt * d2[0][0] + t * d2[1][0], mt * d2[0][1] + t * d2[1][1]];
            const p = P[first + i];
            const num = (q[0] - p[0]) * q1[0] + (q[1] - p[1]) * q1[1];
            const den = q1[0] * q1[0] + q1[1] * q1[1] + (q[0] - p[0]) * q2[0] + (q[1] - p[1]) * q2[1];
            let nt = Math.abs(den) < 1e-12 ? t : t - num / den;
            nt = Math.max(0, Math.min(1, nt));
            out[i] = nt;
          }
          for (let i = 1; i < out.length; i++) if (out[i] <= out[i - 1]) return null;
          return out;
        }
      }

      const isRaster = (f) => /\.(png|jpe?g)$/i.test(f.name || '') || /^image\/(png|jpeg)$/i.test(f.type || '');
      const opts = { colors: 'auto', detail: 90, speck: 2, corners: true, keepWhite: false };
      let worker = null;          // null = belum dicoba, false = tidak tersedia (pakai utas utama)
      const pending = new Map();
      let seq = 0;
      let el = null;
      let cur = null;

      /** Hitung di Web Worker agar tampilan tidak macet; cadangan: utas utama. */
      function compute(payload) {
        if (worker === null) {
          try {
            const src = `const kdTraceCore = ${kdTraceCore.toString()};\nself.onmessage = (e) => { let r; try { r = kdTraceCore(e.data); } catch (err) { r = { error: String((err && err.message) || err) }; } self.postMessage({ id: e.data.id, r }); };`;
            worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
            worker.onmessage = (e) => { const p = pending.get(e.data.id); if (p) { pending.delete(e.data.id); p.ok(e.data.r); } };
            worker.onerror = (e) => {
              if (e && e.preventDefault) e.preventDefault();
              worker = false;
              const list = [...pending.values()];
              pending.clear();
              list.forEach((p) => p.ok(local(p.payload)));
            };
          } catch (err) {
            worker = false;
          }
        }
        const id = ++seq;
        if (!worker) return new Promise((ok) => setTimeout(() => ok(local(payload)), 30));
        return new Promise((ok) => {
          pending.set(id, { ok, payload });
          worker.postMessage(Object.assign({ id }, payload));
        });
      }
      function local(payload) {
        try { return kdTraceCore(payload); } catch (err) { return { error: String((err && err.message) || err) }; }
      }

      /** File gambar → piksel kerja (diperbesar bila kecil, diperkecil bila sangat besar). */
      async function decode(file) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        try {
          await img.decode();
        } catch (err) {
          URL.revokeObjectURL(url);
          throw new Error(`${file.name} tidak bisa dibaca sebagai gambar.`);
        }
        const w0 = img.naturalWidth, h0 = img.naturalHeight;
        if (!w0 || !h0) { URL.revokeObjectURL(url); throw new Error(`${file.name} kosong.`); }
        const L = Math.max(w0, h0);
        const scale = L < 1000 ? Math.min(4, 1600 / L) : L > 3000 ? 3000 / L : 1;
        const w = Math.max(1, Math.round(w0 * scale)), h = Math.max(1, Math.round(h0 * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = 'high';
        x.drawImage(img, 0, 0, w, h);
        const data = x.getImageData(0, 0, w, h).data;
        c.width = c.height = 1;
        return { url, w0, h0, w, h, scale: w / w0, data, jpeg: /\.jpe?g$/i.test(file.name || '') || /jpeg/i.test(file.type || '') };
      }

      function mount() {
        if (el) return;
        el = document.createElement('div');
        el.id = 'kd-trace';
        el.className = 'fixed inset-0 z-[76] hidden flex items-center justify-center bg-slate-900/70 p-0 sm:p-4';
        const seg = 'h-7 px-2.5 rounded-md text-xs font-bold';
        el.innerHTML = `
          <div class="bg-white w-full h-full sm:h-auto sm:max-h-[94vh] sm:max-w-5xl sm:rounded-2xl shadow-xl flex flex-col overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="kd-trace-title">
            <div class="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-kd-line">
              <span class="w-8 h-8 shrink-0 rounded-lg bg-kd-brand-light text-kd-brand grid place-items-center">${icon('pen', 'w-4 h-4')}</span>
              <div class="min-w-0 flex-1 leading-tight">
                <b id="kd-trace-title" class="block text-sm text-kd-ink truncate">Tracing gambar ke vektor</b>
                <span id="kd-trace-sub" class="block text-[11px] text-kd-muted truncate"></span>
              </div>
              <button type="button" data-trace="close" class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface" title="Tutup (Esc)" aria-label="Tutup">${icon('close')}</button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_270px]">
              <div class="min-w-0 space-y-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="inline-flex items-center rounded-lg border border-kd-line p-0.5 bg-white" role="group" aria-label="Tampilan">
                    <button type="button" data-trace="view" data-view="result" class="${seg}" title="Hasil vektor">Hasil</button>
                    <button type="button" data-trace="view" data-view="compare" class="${seg}" title="Gambar asli + garis hasil tracing di atasnya">Bandingkan</button>
                    <button type="button" data-trace="view" data-view="outline" class="${seg}" title="Garis tepi saja">Garis</button>
                    <button type="button" data-trace="view" data-view="original" class="${seg}" title="Gambar asli">Asli</button>
                  </span>
                  <span class="flex-1"></span>
                  <button type="button" data-trace="zoom" data-z="out" class="w-8 h-8 rounded-lg border border-kd-line grid place-items-center text-kd-ink hover:border-kd-brand" title="Perkecil" aria-label="Perkecil">${icon('minus', 'w-4 h-4')}</button>
                  <b id="kd-trace-zoom" class="w-12 text-center text-xs tabular-nums text-kd-ink"></b>
                  <button type="button" data-trace="zoom" data-z="in" class="w-8 h-8 rounded-lg border border-kd-line grid place-items-center text-kd-ink hover:border-kd-brand" title="Perbesar" aria-label="Perbesar">${icon('plus', 'w-4 h-4')}</button>
                  <button type="button" data-trace="zoom" data-z="fit" class="h-8 px-2.5 rounded-lg border border-kd-line text-xs font-bold text-kd-ink hover:border-kd-brand" title="Tampilkan utuh">Pas</button>
                </div>
                <div class="relative rounded-xl kd-checker border border-kd-line overflow-hidden">
                  <svg id="kd-trace-view" class="block w-full h-[46vh] sm:h-[58vh] select-none touch-none cursor-grab" xmlns="${SVG_NS}"></svg>
                  <div id="kd-trace-busy" class="hidden absolute inset-0 grid place-items-center bg-white/60 text-xs font-bold text-kd-ink"><span class="flex items-center gap-2"><span class="w-4 h-4 rounded-full border-2 border-kd-brand border-t-transparent animate-spin"></span>Memproses tracing…</span></div>
                </div>
                <p class="text-[11px] text-kd-muted">Gulir untuk zoom, seret untuk menggeser. Periksa ujung goresan &amp; sudut di tampilan <b>Bandingkan</b>.</p>
              </div>
              <div class="space-y-3 text-xs">
                <label class="block">
                  <span class="font-bold text-kd-ink">Warna</span>
                  <select id="kd-trace-colors" class="mt-1 w-full h-9 rounded-lg border border-kd-line px-2 text-xs bg-white">
                    <option value="auto">Otomatis (deteksi warna)</option>
                    <option value="1">1 warna (siluet / brush)</option>
                    ${[2, 3, 4, 5, 6, 8, 10, 12].map((n) => `<option value="${n}">${n} warna</option>`).join('')}
                  </select>
                </label>
                <div>
                  <div class="flex items-center justify-between"><span class="font-bold text-kd-ink">Detail</span><b id="kd-trace-detail-val" class="tabular-nums text-kd-ink"></b></div>
                  <input id="kd-trace-detail" type="range" min="0" max="100" step="1" class="w-full mt-1 accent-[#2563EB]" aria-label="Detail">
                  <div class="flex justify-between text-[10px] text-kd-muted"><span>Halus</span><span>Detail maksimal</span></div>
                </div>
                <div>
                  <div class="flex items-center justify-between"><span class="font-bold text-kd-ink">Abaikan bintik</span><b id="kd-trace-speck-val" class="tabular-nums text-kd-ink"></b></div>
                  <input id="kd-trace-speck" type="range" min="0" max="30" step="0.5" class="w-full mt-1 accent-[#2563EB]" aria-label="Abaikan bintik">
                  <p class="text-[10px] text-kd-muted">Noda lebih kecil dari ukuran ini (piksel gambar asli) dibuang. 0 = semua ikut.</p>
                </div>
                <label class="flex items-start gap-2 cursor-pointer"><input id="kd-trace-corners" type="checkbox" class="mt-0.5 accent-[#2563EB]"><span><b class="text-kd-ink">Pertahankan sudut tajam</b><span class="block text-[10px] text-kd-muted">Ujung runcing kuas &amp; sudut tidak dibulatkan.</span></span></label>
                <label class="flex items-start gap-2 cursor-pointer"><input id="kd-trace-white" type="checkbox" class="mt-0.5 accent-[#2563EB]"><span><b class="text-kd-ink">Isi area putih di dalam objek</b><span class="block text-[10px] text-kd-muted">Mati: putih di dalam ikon jadi lubang transparan.</span></span></label>
                <div id="kd-trace-stats" class="rounded-xl bg-kd-surface p-3 space-y-1"></div>
                <div id="kd-trace-warn" class="space-y-1"></div>
                <p class="text-[10px] text-kd-muted">Latar putih / transparan dibuang otomatis. Jika gambar berisi beberapa ikon, jendela <b>Pisahkan layer</b> terbuka setelah ditambahkan.</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 px-3 sm:px-4 py-3 border-t border-kd-line">
              <button type="button" data-trace="skip" id="kd-trace-skip" class="h-10 px-3 rounded-lg text-sm font-bold text-kd-muted hover:text-kd-ink max-sm:flex-1">Lewati gambar ini</button>
              <span class="flex-1 max-sm:hidden"></span>
              <button type="button" data-trace="all" id="kd-trace-all" class="${CLS.btnOutline} max-sm:flex-1"></button>
              <button type="button" data-trace="ok" id="kd-trace-ok" class="${CLS.btnPrimary} max-sm:flex-1">${icon('check', 'w-4 h-4')}<span></span></button>
            </div>
          </div>`;
        $('#kd-modal').appendChild(el);

        el.addEventListener('click', (e) => {
          if (e.target === el) return finish();
          const b = e.target.closest('[data-trace]');
          if (!b || !cur) return;
          const a = b.dataset.trace;
          if (a === 'close') finish();
          else if (a === 'ok') accept();
          else if (a === 'skip') next();
          else if (a === 'all') acceptAll();
          else if (a === 'view') { cur.view = b.dataset.view; paint(); }
          else if (a === 'zoom') zoomBy(b.dataset.z);
        });
        const changed = () => { readOpts(); schedule(); };
        $('#kd-trace-colors', el).addEventListener('change', changed);
        $('#kd-trace-corners', el).addEventListener('change', changed);
        $('#kd-trace-white', el).addEventListener('change', changed);
        ['#kd-trace-detail', '#kd-trace-speck'].forEach((s) => {
          $(s, el).addEventListener('input', () => { readOpts(); labels(); });
          $(s, el).addEventListener('change', changed);
        });
        document.addEventListener('keydown', (e) => {
          if (!el || el.classList.contains('hidden')) return;
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); }
        }, true);

        // zoom (gulir) & geser (seret)
        const view = $('#kd-trace-view', el);
        view.addEventListener('wheel', (e) => {
          if (!cur) return;
          e.preventDefault();
          const p = svgPt(e);
          zoomAt(p, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025)));
        }, { passive: false });
        let drag = null;
        view.addEventListener('pointerdown', (e) => {
          if (!cur) return;
          drag = { x: e.clientX, y: e.clientY, vb: Object.assign({}, cur.vb) };
          view.setPointerCapture(e.pointerId);
          view.style.cursor = 'grabbing';
        });
        view.addEventListener('pointermove', (e) => {
          if (!drag || !cur) return;
          const r = view.getBoundingClientRect();
          const k = Math.max(drag.vb.w / r.width, drag.vb.h / r.height);
          cur.vb = Object.assign({}, drag.vb, { x: drag.vb.x - (e.clientX - drag.x) * k, y: drag.vb.y - (e.clientY - drag.y) * k });
          setVb();
        });
        const up = () => { drag = null; view.style.cursor = ''; };
        view.addEventListener('pointerup', up);
        view.addEventListener('pointercancel', up);
        view.addEventListener('dblclick', () => zoomBy('fit'));
      }

      function svgPt(e) {
        const view = $('#kd-trace-view');
        return new DOMPoint(e.clientX, e.clientY).matrixTransform(view.getScreenCTM().inverse());
      }
      function zoomAt(p, f) {
        const vb = cur.vb;
        const min = 4, max = Math.max(cur.item.dec.w0, cur.item.dec.h0) * 4;
        const nw = Math.max(min, Math.min(max, vb.w / f));
        const k = nw / vb.w;
        cur.vb = { x: p.x - (p.x - vb.x) * k, y: p.y - (p.y - vb.y) * k, w: vb.w * k, h: vb.h * k };
        setVb();
      }
      function zoomBy(z) {
        if (!cur) return;
        const d = cur.item.dec;
        if (z === 'fit') { cur.vb = { x: 0, y: 0, w: d.w0, h: d.h0 }; return setVb(); }
        zoomAt({ x: cur.vb.x + cur.vb.w / 2, y: cur.vb.y + cur.vb.h / 2 }, z === 'in' ? 1.6 : 1 / 1.6);
      }
      function setVb() {
        const view = $('#kd-trace-view');
        const { x, y, w, h } = cur.vb;
        view.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
        const r = view.getBoundingClientRect();
        const d = cur.item.dec;
        const pct = r.width ? Math.min(r.width / w, r.height / h) : 1;
        $('#kd-trace-zoom').textContent = `${Math.round(pct * 100)}%`;
        // garis tipis tetap 1px layar
        view.style.setProperty('--kd-trace-sw', String(1 / (pct || 1)));
        void d;
      }

      function readOpts() {
        const c = $('#kd-trace-colors').value;
        opts.colors = c === 'auto' ? 'auto' : Number(c);
        opts.detail = Number($('#kd-trace-detail').value);
        opts.speck = Number($('#kd-trace-speck').value);
        opts.corners = $('#kd-trace-corners').checked;
        opts.keepWhite = $('#kd-trace-white').checked;
      }
      function labels() {
        $('#kd-trace-detail-val').textContent = String(opts.detail);
        $('#kd-trace-speck-val').textContent = opts.speck ? `${String(opts.speck).replace('.', ',')} px` : 'mati';
      }
      function writeOpts() {
        $('#kd-trace-colors').value = String(opts.colors);
        $('#kd-trace-detail').value = String(opts.detail);
        $('#kd-trace-speck').value = String(opts.speck);
        $('#kd-trace-corners').checked = opts.corners;
        $('#kd-trace-white').checked = opts.keepWhite;
        labels();
      }

      let timer = 0;
      function schedule() {
        clearTimeout(timer);
        timer = setTimeout(run, 120);
      }
      async function run() {
        if (!cur) return;
        const item = cur.item;
        const token = ++cur.token;
        $('#kd-trace-busy').classList.remove('hidden');
        const d = item.dec;
        const r = await compute({ w: d.w, h: d.h, data: d.data, opt: Object.assign({ scale: d.scale, jpeg: d.jpeg }, opts) });
        if (!cur || token !== cur.token) return;
        $('#kd-trace-busy').classList.add('hidden');
        item.result = r;
        paint();
      }

      /** Gambar pratinjau sesuai mode tampilan + ringkasan. */
      function paint() {
        const view = $('#kd-trace-view');
        const { item } = cur;
        const d = item.dec;
        const r = item.result;
        el.querySelectorAll('[data-trace="view"]').forEach((b) => {
          const on = b.dataset.view === cur.view;
          b.classList.toggle('bg-kd-brand', on);
          b.classList.toggle('text-white', on);
          b.classList.toggle('text-kd-ink', !on);
        });
        let paths = '';
        if (r && r.svg) {
          const body = r.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
          if (cur.view === 'result') paths = body;
          else if (cur.view === 'compare') paths = `<g fill="none" stroke="#06B6D4" vector-effect="non-scaling-stroke">${body.replace(/ fill="[^"]*"/g, '')}</g>`;
          else if (cur.view === 'outline') paths = `<g fill="none" stroke="#0F172A" vector-effect="non-scaling-stroke">${body.replace(/ fill="[^"]*"/g, ' vector-effect="non-scaling-stroke"')}</g>`;
        }
        const showImg = cur.view === 'compare' || cur.view === 'original';
        view.innerHTML = (showImg ? `<image href="${d.url}" x="0" y="0" width="${d.w0}" height="${d.h0}" preserveAspectRatio="none" style="image-rendering:${cur.view === 'compare' ? 'pixelated' : 'auto'}"/>` : '')
          + paths;
        // garis non-scaling untuk path di dalam grup
        view.querySelectorAll('g[vector-effect] path').forEach((p) => {
          p.setAttribute('vector-effect', 'non-scaling-stroke');
          p.setAttribute('stroke-width', cur.view === 'compare' ? '1.5' : '1');
        });
        setVb();

        const st = $('#kd-trace-stats');
        const wn = $('#kd-trace-warn');
        const ok = $('#kd-trace-ok');
        if (!r) { st.innerHTML = '<span class="text-kd-muted">Memproses…</span>'; wn.innerHTML = ''; ok.disabled = true; return; }
        if (r.error) {
          st.innerHTML = '';
          wn.innerHTML = `<p class="rounded-lg bg-[#FEF2F2] text-[#B91C1C] p-2 font-semibold">${esc(r.error)}</p>`;
          ok.disabled = true;
          return;
        }
        ok.disabled = false;
        const s = r.stats;
        const kb = s.bytes < 1024 ? `${s.bytes} B` : `${(s.bytes / 1024).toFixed(s.bytes < 102400 ? 1 : 0).replace('.', ',')} KB`;
        const sw = (r.svg.match(/fill="(#[0-9A-F]{6})"/g) || []).map((m) => m.slice(6, 13));
        const uniq = [...new Set(sw)];
        st.innerHTML = `
          <div class="flex justify-between"><span class="text-kd-muted">Bentuk</span><b class="text-kd-ink tabular-nums">${s.shapes}</b></div>
          <div class="flex justify-between"><span class="text-kd-muted">Titik kurva</span><b class="text-kd-ink tabular-nums">${s.nodes}</b></div>
          <div class="flex justify-between"><span class="text-kd-muted">Ukuran file</span><b class="text-kd-ink tabular-nums">${kb}</b></div>
          <div class="flex justify-between"><span class="text-kd-muted">Latar</span><b class="text-kd-ink">${s.alpha ? 'transparan' : 'warna polos dibuang'}</b></div>
          <div class="flex justify-between items-center gap-2"><span class="text-kd-muted">Warna</span><span class="flex flex-wrap justify-end gap-1">${uniq.slice(0, 12).map((c) => `<span class="w-4 h-4 rounded border border-kd-line" style="background:${c}" title="${c}"></span>`).join('')}</span></div>`;
        const warns = (r.warn || []).slice();
        if (Math.max(d.w0, d.h0) < 300) warns.push(`Gambar kecil (${d.w0}×${d.h0} px) — detail halus terbatas. Pakai gambar ≥ 1000 px untuk hasil terbaik.`);
        wn.innerHTML = warns.map((w) => `<p class="rounded-lg bg-[#FFF7E6] text-[#9A5B00] p-2">${esc(w)}</p>`).join('');
      }
      function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

      async function show(i) {
        cur.index = i;
        const item = cur.queue[i];
        cur.item = item;
        cur.token++;
        const left = cur.queue.length - i;
        $('#kd-trace-sub').textContent = `${item.file.name}${cur.queue.length > 1 ? ` · ${i + 1}/${cur.queue.length}` : ''}`;
        $('#kd-trace-skip').classList.toggle('hidden', cur.queue.length < 2);
        $('#kd-trace-all').classList.toggle('hidden', left < 2);
        $('#kd-trace-all').textContent = `Tambahkan semua (${left})`;
        $('#kd-trace-ok span').textContent = left > 1 ? 'Tambahkan & lanjut' : 'Tambahkan';
        $('#kd-trace-view').innerHTML = '';
        item.result = null;
        if (!item.dec) {
          $('#kd-trace-busy').classList.remove('hidden');
          try {
            item.dec = await decode(item.file);
          } catch (err) {
            cur.errors.push(err.message);
            return next();
          }
        }
        $('#kd-trace-sub').textContent = `${item.file.name} · ${item.dec.w0}×${item.dec.h0} px${cur.queue.length > 1 ? ` · ${i + 1}/${cur.queue.length}` : ''}`;
        cur.vb = { x: 0, y: 0, w: item.dec.w0, h: item.dec.h0 };
        paint();
        run();
      }
      function nameOf(file) { return `${String(file.name || 'ikon').replace(/\.(png|jpe?g)$/i, '')}.svg`; }
      function release(item) {
        if (item && item.dec) { URL.revokeObjectURL(item.dec.url); item.dec.data = null; }
      }
      function accept() {
        const { item } = cur;
        if (!item.result || !item.result.svg) return;
        cur.out.set(item.file, [{ text: item.result.svg, name: nameOf(item.file) }]);
        next();
      }
      function next() {
        release(cur.item);
        if (cur.index + 1 < cur.queue.length) return show(cur.index + 1);
        finish();
      }
      /** Sisa antrean diproses dengan pengaturan yang sama tanpa ditinjau satu per satu. */
      async function acceptAll() {
        const btn = $('#kd-trace-all');
        btn.disabled = true;
        $('#kd-trace-ok').disabled = true;
        const c = cur;
        if (c.item.result && c.item.result.svg) c.out.set(c.item.file, [{ text: c.item.result.svg, name: nameOf(c.item.file) }]);
        release(c.item);
        for (let i = c.index + 1; i < c.queue.length; i++) {
          if (cur !== c) return;
          const it = c.queue[i];
          btn.textContent = `Memproses ${i + 1}/${c.queue.length}…`;
          try {
            it.dec = it.dec || await decode(it.file);
            const r = await compute({ w: it.dec.w, h: it.dec.h, data: it.dec.data, opt: Object.assign({ scale: it.dec.scale, jpeg: it.dec.jpeg }, opts) });
            if (r.error) c.errors.push(`${it.file.name}: ${r.error}`);
            else c.out.set(it.file, [{ text: r.svg, name: nameOf(it.file) }]);
          } catch (err) {
            c.errors.push(err.message);
          }
          release(it);
        }
        btn.disabled = false;
        finish();
      }
      function finish() {
        if (!cur) return;
        const c = cur;
        cur = null;
        c.queue.forEach(release);
        el.classList.add('hidden');
        $('#kd-trace-view').innerHTML = '';
        c.done({ byFile: c.out, errors: c.errors });
      }

      /** Buka jendela tracing untuk daftar file PNG/JPG → { byFile: Map(file → [{text, name}]), errors }. */
      function open(files) {
        mount();
        writeOpts();
        return new Promise((done) => {
          cur = { queue: files.map((file) => ({ file })), index: 0, item: null, out: new Map(), errors: [], view: 'result', vb: null, token: 0, done };
          el.classList.remove('hidden');
          show(0);
        });
      }

      return { isRaster, open, core: kdTraceCore };
    })();

    /* =====================================================================
     * 8h. PISAHKAN LAYER — 1 file SVG berisi beberapa ikon (mis. ekspor
     *     Infinite Design: 1 layer = 1 ikon) dipecah jadi beberapa ikon.
     *     Urutan cara: grup layer (<g>) → bila dilebur, bentuk dikelompokkan
     *     menurut jaraknya. Isi bentuk & warna tidak diubah, hanya dipotong.
     * ===================================================================== */
    const Split = (() => {
      const NON_GRAPHIC = new Set(['defs', 'style', 'title', 'desc', 'metadata', 'script', 'clipPath', 'mask',
        'symbol', 'pattern', 'marker', 'linearGradient', 'radialGradient', 'filter', 'font', 'font-face']);
      const WRAPPERS = new Set(['g', 'a', 'switch']);
      const SMALL = 0.3; // kelompok < 30% ukuran ikon terbesar dianggap bagian ikon lain
      const SHAPES = 'path, rect, circle, ellipse, line, polyline, polygon, text, use, image';
      const COLORS = ['#E11D48', '#2563EB', '#16A34A', '#D97706', '#7C3AED', '#0891B2', '#DB2777', '#4D7C0F', '#9333EA', '#EA580C', '#0D9488', '#4F46E5'];
      let el = null;
      let cur = null; // { item, info, gap, groups, manual, edit, undo, redo, lasso }
      const HIST_MAX = 50;

      const isOpen = () => !!(el && !el.classList.contains('hidden'));
      const graphic = (node) => node.nodeType === 1 && node.namespaceURI === SVG_NS && !NON_GRAPHIC.has(node.localName);

      /** Baca file: cari unit (layer / bentuk) dan ukur kotak batas tiap unit. Hasil disimpan di item. */
      function analyze(item) {
        if (item.split !== undefined) return item.split;
        item.split = null;
        let doc;
        try {
          doc = new DOMParser().parseFromString(String(item.text || ''), 'image/svg+xml');
        } catch (err) {
          return null;
        }
        const root = doc.documentElement;
        if (!root || root.localName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
        root.querySelectorAll('script, foreignObject').forEach((n) => n.remove());
        [root, ...root.querySelectorAll('*')].forEach((n) => [...n.attributes].forEach((a) => {
          if (/^on/i.test(a.localName) || (a.localName === 'href' && /^\s*javascript:/i.test(a.value))) n.removeAttributeNode(a);
        }));

        // Turun melewati pembungkus tunggal (<g> berisi semua layer)
        let box = root;
        for (;;) {
          const kids = [...box.children].filter(graphic);
          if (kids.length === 1 && WRAPPERS.has(kids[0].localName)) box = kids[0];
          else break;
        }
        const units = [...box.children].filter(graphic);
        if (units.length < 2 || units.length > 3000) return null;
        units.forEach((u, i) => u.setAttribute('data-kd-unit', String(i)));

        const vb = (() => {
          const v = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
          if (v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0) return { x: v[0], y: v[1], w: v[2], h: v[3] };
          const w = parseFloat(root.getAttribute('width'));
          const h = parseFloat(root.getAttribute('height'));
          return { x: 0, y: 0, w: w > 0 ? w : 100, h: h > 0 ? h : 100 };
        })();

        // Ukur di DOM tersembunyi (koordinat = ruang viewBox file asli)
        const host = document.createElement('div');
        host.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none';
        const live = document.importNode(root, true);
        live.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
        live.setAttribute('width', String(vb.w));
        live.setAttribute('height', String(vb.h));
        host.appendChild(live);
        document.body.appendChild(host);
        const boxes = [];
        try {
          const inv = live.getScreenCTM().inverse();
          live.querySelectorAll('[data-kd-unit]').forEach((u) => {
            const i = Number(u.getAttribute('data-kd-unit'));
            let b;
            try { b = u.getBBox(); } catch (err) { return; }
            if (!b || (b.width <= 0 && b.height <= 0)) return;
            const m = inv.multiply(u.getScreenCTM());
            const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
              .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
            // Tebal garis (stroke) tidak termasuk getBBox — tambahkan setengahnya
            let pad = 0;
            [u, ...u.querySelectorAll(SHAPES)].forEach((s) => {
              if (!s.matches || !s.matches(SHAPES)) return;
              const cs = getComputedStyle(s);
              if (!cs.stroke || cs.stroke === 'none') return;
              const sm = inv.multiply(s.getScreenCTM());
              pad = Math.max(pad, (parseFloat(cs.strokeWidth) || 0) * Math.max(Math.hypot(sm.a, sm.b), Math.hypot(sm.c, sm.d)) / 2);
            });
            const xs = pts.map((p) => p.x);
            const ys = pts.map((p) => p.y);
            boxes.push({ i, x1: Math.min(...xs) - pad, y1: Math.min(...ys) - pad, x2: Math.max(...xs) + pad, y2: Math.max(...ys) + pad });
          });
        } catch (err) {
          return null;
        } finally {
          host.remove();
        }
        if (boxes.length < 2) return null;

        const all = boxes.reduce((a, b) => ({ x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) }));
        const size = Math.max(all.x2 - all.x1, all.y2 - all.y1) || 1;
        const layers = units.every((u) => WRAPPERS.has(u.localName));
        const info = { doc, vb, all, boxes, size, layers, units: units.length };
        // Layer terpisah: cukup gabungkan yang bertumpuk; bentuk lepas: gabung yang berjarak ≤ 5%
        info.defaultGap = layers ? 0 : 5;
        info.count = cluster(info, info.defaultGap).length;
        // PDF (bentuk dilebur): pisah per baris & kolom yang dibatasi ruang kosong
        if (item.fromPdf && !layers) {
          const n = cluster(info, 'band').length;
          if (n >= 2 || info.count < 2) { info.defaultGap = 'band'; info.count = n; }
        }
        if (info.count < 2) return null;
        item.split = info;
        return info;
      }

      /** Kelompokkan unit: bertumpuk / berjarak ≤ gap% dari ukuran gambar → 1 ikon. Urut baris lalu kolom. */
      function cluster(info, gapPct) {
        const t = (info.size * gapPct) / 100;
        const b = info.ignored && info.ignored.size ? info.boxes.filter((x) => !info.ignored.has(x.i)) : info.boxes;
        if (!b.length) return [];
        if (gapPct === 'band') return attachSmall(bandGroups(b, info.size));
        const parent = b.map((_, i) => i);
        const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
        for (let i = 0; i < b.length; i++) {
          for (let j = i + 1; j < b.length; j++) {
            const dx = Math.max(0, b[j].x1 - b[i].x2, b[i].x1 - b[j].x2);
            const dy = Math.max(0, b[j].y1 - b[i].y2, b[i].y1 - b[j].y2);
            if (Math.max(dx, dy) <= t) parent[find(i)] = find(j);
          }
        }
        const map = new Map();
        b.forEach((box, i) => {
          const r = find(i);
          if (!map.has(r)) map.set(r, { units: [], x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity });
          const g = map.get(r);
          g.units.push(box.i);
          g.x1 = Math.min(g.x1, box.x1); g.y1 = Math.min(g.y1, box.y1);
          g.x2 = Math.max(g.x2, box.x2); g.y2 = Math.max(g.y2, box.y2);
        });
        let groups = [...map.values()];
        // Bagian kecil (titik, garis gerak, kilau) bukan ikon sendiri: tempel ke ikon terdekat
        const dim = (g) => Math.max(g.x2 - g.x1, g.y2 - g.y1);
        const biggest = Math.max(...groups.map(dim));
        const big = groups.filter((g) => dim(g) >= biggest * SMALL);
        groups.filter((g) => dim(g) < biggest * SMALL).forEach((g) => {
          const gap = (q) => Math.max(0, q.x1 - g.x2, g.x1 - q.x2) + Math.max(0, q.y1 - g.y2, g.y1 - q.y2);
          const near = big.reduce((a, q) => (gap(q) < gap(a) ? q : a));
          near.units.push(...g.units);
          near.x1 = Math.min(near.x1, g.x1); near.y1 = Math.min(near.y1, g.y1);
          near.x2 = Math.max(near.x2, g.x2); near.y2 = Math.max(near.y2, g.y2);
        });
        return order(big);
      }

      /** Baris = pita yang dipisah ruang kosong mendatar; kolom = celah lebar (≥ 25% tinggi baris) di dalam baris. */
      function bandGroups(b, size) {
        const minGap = size * 0.004;
        const rows = [];
        let r = null;
        b.slice().sort((p, q) => p.y1 - q.y1).forEach((x) => {
          if (!r || x.y1 > r.y2 + minGap) { r = { items: [x], y1: x.y1, y2: x.y2 }; rows.push(r); } else { r.items.push(x); r.y2 = Math.max(r.y2, x.y2); }
        });
        const cells = [];
        rows.forEach((row) => {
          const colGap = Math.max(minGap, (row.y2 - row.y1) * 0.25);
          let c = null;
          row.items.slice().sort((p, q) => p.x1 - q.x1).forEach((x) => {
            if (!c || x.x1 > c.x2 + colGap) { c = { units: [], x1: x.x1, y1: x.y1, x2: x.x2, y2: x.y2 }; cells.push(c); }
            c.units.push(x.i);
            c.x1 = Math.min(c.x1, x.x1); c.y1 = Math.min(c.y1, x.y1);
            c.x2 = Math.max(c.x2, x.x2); c.y2 = Math.max(c.y2, x.y2);
          });
        });
        return cells;
      }

      /** Kelompok kecil (< 30% ikon terbesar) ditempel ke kelompok terdekat, lalu diurutkan. */
      function attachSmall(groups) {
        if (!groups.length) return groups;
        const dim = (g) => Math.max(g.x2 - g.x1, g.y2 - g.y1);
        const biggest = Math.max(...groups.map(dim));
        const big = groups.filter((g) => dim(g) >= biggest * SMALL);
        groups.filter((g) => dim(g) < biggest * SMALL).forEach((g) => {
          const gap = (q) => Math.max(0, q.x1 - g.x2, g.x1 - q.x2) + Math.max(0, q.y1 - g.y2, g.y1 - q.y2);
          const near = big.reduce((a, q) => (gap(q) < gap(a) ? q : a));
          near.units.push(...g.units);
          near.x1 = Math.min(near.x1, g.x1); near.y1 = Math.min(near.y1, g.y1);
          near.x2 = Math.max(near.x2, g.x2); near.y2 = Math.max(near.y2, g.y2);
        });
        return order(big);
      }

      /** Urutan baca: baris (tengah vertikal berdekatan) lalu kiri → kanan. */
      function order(groups) {
        if (!groups.length) return groups;
        const hs = groups.map((g) => g.y2 - g.y1).sort((p, q) => p - q);
        const rowTol = (hs[Math.floor(hs.length / 2)] || 0) / 2;
        groups.sort((p, q) => ((p.y1 + p.y2) / 2 - (q.y1 + q.y2) / 2));
        let row = 0;
        let rowY = null;
        groups.forEach((g) => {
          const cy = (g.y1 + g.y2) / 2;
          if (rowY !== null && cy - rowY > rowTol) row++;
          if (rowY === null || cy - rowY > rowTol) rowY = cy;
          g.row = row;
        });
        return groups.sort((p, q) => p.row - q.row || p.x1 - q.x1);
      }

      /** Kelompok dari pembagian manual: [[unit, ...], ...] → kotak batas + urutan baca. */
      function groupsOf(info, parts) {
        const byUnit = new Map(info.boxes.map((b) => [b.i, b]));
        const ign = info.ignored || new Set();
        return order(parts.map((units) => units.reduce((g, i) => {
          const b = byUnit.get(i);
          if (!b || ign.has(i)) return g;
          g.units.push(i);
          g.x1 = Math.min(g.x1, b.x1); g.y1 = Math.min(g.y1, b.y1);
          g.x2 = Math.max(g.x2, b.x2); g.y2 = Math.max(g.y2, b.y2);
          return g;
        }, { units: [], x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity })).filter((g) => g.units.length));
      }

      /* ---------- atur manual: lasso, pecah kelompok, urungkan / ulangi ---------- */

      const partsOf = (groups) => groups.map((g) => g.units.slice());
      const copyParts = (parts) => (parts ? parts.map((u) => u.slice()) : null);

      const snap = (label) => ({ manual: copyParts(cur.manual), ignored: [...cur.info.ignored], label });
      /** Simpan keadaan sebelum diubah (satu langkah urungkan) lalu ganti pembagian / bagian yang diabaikan. */
      function setState(parts, ignored, label) {
        cur.undo.push(snap(label));
        if (cur.undo.length > HIST_MAX) cur.undo.shift();
        cur.redo = [];
        cur.manual = parts;
        cur.info.ignored = ignored;
        draw();
      }
      const setManual = (parts, label) => setState(parts, cur.info.ignored, label);
      function step(back) {
        if (!cur) return;
        const from = back ? cur.undo : cur.redo, to = back ? cur.redo : cur.undo;
        const s = from.pop();
        if (!s) return View.toast(back ? 'Tidak ada yang bisa diurungkan.' : 'Tidak ada yang bisa diulangi.', 'error');
        to.push(snap(s.label));
        cur.manual = s.manual;
        cur.info.ignored = new Set(s.ignored);
        draw();
        View.toast(`${back ? 'Diurungkan' : 'Diulangi'}: ${s.label}`);
      }

      /** Titik layar → koordinat file asli. */
      const svgPoint = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform($('#kd-split-view').getScreenCTM().inverse());

      function inPoly(x, y, poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const [xi, yi] = poly[i], [xj, yj] = poly[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
      }

      /** Unit (layer) yang titik tengahnya di dalam lasso. */
      const unitsIn = (poly) => cur.info.boxes.filter((b) => inPoly((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, poly)).map((b) => b.i);

      /** Nomor kelompok di bawah pointer (lingkaran nomor di pojok kiri atas kotak). */
      function badgeAt(p) {
        const r = (cur.info.size / 28) * 0.75 * 1.4;
        const k = cur.groups.findIndex((g) => Math.hypot(p.x - g.x1, p.y - g.y1) <= r);
        return k >= 0 ? k : null;
      }

      const LASSO_COLOR = { join: '#2563EB', ignore: '#DC2626', restore: '#16A34A' };
      function drawLasso() {
        const layer = $('#kd-split-lasso');
        if (!layer) return;
        const lz = cur && cur.lasso;
        if (!lz || lz.pts.length < 2) { layer.innerHTML = ''; return; }
        const sw = cur.info.size / 300;
        const ign = cur.info.ignored;
        const c = LASSO_COLOR[lz.mode] || LASSO_COLOR.join;
        const picked = new Set(unitsIn(lz.pts).filter((i) => (lz.mode === 'restore' ? ign.has(i) : !ign.has(i))));
        layer.innerHTML = cur.info.boxes.filter((b) => picked.has(b.i)).map((b) =>
          `<rect x="${b.x1}" y="${b.y1}" width="${b.x2 - b.x1}" height="${b.y2 - b.y1}" fill="${c}" fill-opacity="0.12" stroke="${c}" stroke-width="${sw}"/>`).join('')
          + `<path d="M${lz.pts.map((q) => `${q[0]} ${q[1]}`).join('L')}Z" fill="${c}" fill-opacity="0.06" stroke="${c}" stroke-width="${sw * 1.5}" stroke-dasharray="${sw * 5} ${sw * 3}"/>`;
      }

      function lassoDown(e) {
        if (!cur || !cur.edit || e.button > 0) return;
        e.preventDefault();
        const p = svgPoint(e);
        // Alt / Option sambil melingkari = Abaikan
        cur.lasso = { id: e.pointerId, pts: [[p.x, p.y]], from: { x: e.clientX, y: e.clientY }, moved: false, mode: e.altKey ? 'ignore' : cur.mode };
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
      }

      function lassoMove(e) {
        const lz = cur && cur.lasso;
        if (!lz || e.pointerId !== lz.id) return;
        if (!lz.moved && Math.hypot(e.clientX - lz.from.x, e.clientY - lz.from.y) < 4) return;
        lz.moved = true;
        const p = svgPoint(e);
        lz.pts.push([p.x, p.y]);
        drawLasso();
      }

      function lassoUp(e) {
        const lz = cur && cur.lasso;
        if (!lz || e.pointerId !== lz.id) return;
        cur.lasso = null;
        drawLasso();
        const parts = partsOf(cur.groups);
        const ign = cur.info.ignored;
        if (!lz.moved || lz.pts.length < 3) {
          const k = badgeAt(svgPoint(e));
          if (k === null) return;
          const g = cur.groups[k];
          // Mode Abaikan: ketuk nomor = abaikan seluruh ikon itu
          if (lz.mode === 'ignore') return setState(cur.manual && parts.filter((_, n) => n !== k), new Set([...ign, ...g.units]), `Abaikan ikon ${k + 1}`);
          if (lz.mode === 'restore') return;
          // Ketuk nomor kelompok = pecah jadi per layer
          if (g.units.length < 2) return View.toast('Kelompok ini hanya 1 layer — tidak bisa dipecah lagi.', 'error');
          parts.splice(k, 1, ...g.units.map((i) => [i])); // parts mengikuti urutan cur.groups
          return setManual(parts, `Pecah ikon ${k + 1}`);
        }
        if (lz.mode === 'ignore') {
          const pick = unitsIn(lz.pts).filter((i) => !ign.has(i));
          if (!pick.length) return View.toast('Tidak ada bagian di dalam lasso.', 'error');
          const set = new Set(pick);
          return setState(cur.manual && cur.manual.map((u) => u.filter((i) => !set.has(i))).filter((u) => u.length),
            new Set([...ign, ...pick]), `Abaikan ${pick.length} bagian`);
        }
        if (lz.mode === 'restore') {
          const pick = unitsIn(lz.pts).filter((i) => ign.has(i));
          if (!pick.length) return View.toast('Tidak ada bagian yang diabaikan di dalam lasso.', 'error');
          const next = new Set(ign);
          pick.forEach((i) => next.delete(i));
          // Manual: bagian yang dikembalikan jadi 1 ikon (bisa digabung lagi dengan lasso)
          return setState(cur.manual && [...cur.manual, pick], next, `Kembalikan ${pick.length} bagian`);
        }
        const chosen = unitsIn(lz.pts).filter((i) => !ign.has(i));
        if (!chosen.length) return View.toast('Tidak ada layer di dalam lasso. Lingkari bagian tengah ikonnya.', 'error');
        const set = new Set(chosen);
        const rest = parts.map((u) => u.filter((i) => !set.has(i))).filter((u) => u.length);
        setManual([...rest, chosen], `Lasso ${chosen.length} layer jadi 1 ikon`);
      }

      function toggleEdit() {
        if (!cur) return;
        cur.edit = !cur.edit;
        cur.lasso = null;
        draw();
      }

      function resetAuto() {
        if (!cur || !cur.manual) return;
        setManual(null, 'Kembali ke deteksi otomatis');
      }

      /** Teks SVG untuk satu kelompok: salinan file asli, unit lain dibuang, viewBox dipotong. */
      function pieceText(info, group) {
        const keep = new Set(group.units.map(String));
        const root = info.doc.documentElement.cloneNode(true);
        root.querySelectorAll('[data-kd-unit]').forEach((u) => {
          if (keep.has(u.getAttribute('data-kd-unit'))) u.removeAttribute('data-kd-unit');
          else u.remove();
        });
        const w = Math.max(group.x2 - group.x1, 0.001);
        const h = Math.max(group.y2 - group.y1, 0.001);
        root.setAttribute('viewBox', `${round(group.x1)} ${round(group.y1)} ${round(w)} ${round(h)}`);
        root.setAttribute('width', String(round(w)));
        root.setAttribute('height', String(round(h)));
        root.removeAttribute('x');
        root.removeAttribute('y');
        root.removeAttribute('style');
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(root);
      }

      const findItem = (id) => state.items.find((it) => String(it.id) === String(id));

      /** Catatan di kartu "Ikon dari Google Drive": file yang berisi beberapa ikon. */
      function renderNote() {
        const box = $('#kd-split-note');
        if (!box) return;
        const found = state.items.map((item, i) => ({ item, i, info: analyze(item) })).filter((x) => x.info);
        box.classList.toggle('hidden', !found.length);
        box.innerHTML = found.map(({ item, i, info }) => `
          <div class="flex flex-wrap items-center gap-2 rounded-xl border border-[#F5C26B] bg-[#FFF5E6] px-3 py-2 text-xs">
            ${icon('squares', 'w-4 h-4 shrink-0 text-[#AA5A00]')}
            <span class="min-w-0 flex-1 text-[#AA5A00]"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) berisi <b>${info.count} ikon</b> dalam 1 file${info.layers ? ` (${info.units} layer)` : ''}.</span>
            <button type="button" data-action="split-open" data-id="${item.id}" class="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#AA5A00] text-white text-[11px] font-bold hover:bg-[#8A4800]">Pisahkan layer</button>
          </div>`).join('');
      }

      function mount() {
        if (el) return;
        el = document.createElement('div');
        el.id = 'kd-split';
        el.className = 'fixed inset-0 z-[75] hidden flex items-center justify-center bg-slate-900/70 p-0 sm:p-4';
        el.innerHTML = `
          <div class="bg-white w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-4xl sm:rounded-2xl shadow-xl flex flex-col overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="kd-split-title">
            <div class="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-kd-line">
              <span class="w-8 h-8 shrink-0 rounded-lg bg-kd-brand-light text-kd-brand grid place-items-center">${icon('squares', 'w-4 h-4')}</span>
              <div class="min-w-0 flex-1 leading-tight">
                <b id="kd-split-title" class="block text-sm text-kd-ink truncate">Pisahkan layer</b>
                <span id="kd-split-sub" class="block text-[11px] text-kd-muted truncate"></span>
              </div>
              <button type="button" data-split="close" class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:text-kd-ink hover:bg-kd-surface" title="Tutup (Esc)" aria-label="Tutup">${icon('close')}</button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
              <div class="rounded-xl kd-checker border border-kd-line p-2 sm:p-3">
                <svg id="kd-split-view" class="block w-full h-[38vh] sm:h-[44vh] select-none" xmlns="${SVG_NS}"></svg>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" data-split="manual" class="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-bold transition-colors" title="Atur sendiri ikon mana yang jadi satu: lasso / ketuk nomor untuk memecah">${icon('lasso', 'w-4 h-4')}<span>Atur manual</span></button>
                <span id="kd-split-modes" class="hidden inline-flex items-center rounded-lg border border-kd-line p-0.5 bg-white" role="group" aria-label="Mode lasso">
                  <button type="button" data-split="mode" data-mode="join" class="h-7 px-2 rounded-md text-xs font-bold" title="Bagian yang dilingkari jadi 1 ikon">Gabung</button>
                  <button type="button" data-split="mode" data-mode="ignore" class="h-7 px-2 rounded-md text-xs font-bold" title="Bagian yang dilingkari tidak dianggap & tidak ikut (atau tahan Alt / Option saat melingkari)">Abaikan</button>
                  <button type="button" data-split="mode" data-mode="restore" class="h-7 px-2 rounded-md text-xs font-bold" title="Pakai lagi bagian yang tadi diabaikan">Kembalikan</button>
                </span>
                <button type="button" data-split="undo" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-kd-line text-kd-ink hover:border-kd-brand hover:text-kd-brand disabled:opacity-40" title="Urungkan (Ctrl/Cmd+Z)" aria-label="Urungkan">${icon('undo', 'w-4 h-4')}</button>
                <button type="button" data-split="redo" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-kd-line text-kd-ink hover:border-kd-brand hover:text-kd-brand disabled:opacity-40" title="Ulangi (Ctrl/Cmd+Shift+Z)" aria-label="Ulangi">${icon('redo', 'w-4 h-4')}</button>
                <button type="button" data-split="reset" class="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-kd-line text-xs font-bold text-kd-ink hover:border-kd-brand hover:text-kd-brand disabled:opacity-40" title="Buang semua pengaturan manual">${icon('refresh', 'w-4 h-4')}Kembali ke deteksi otomatis</button>
                <p id="kd-split-mhint" class="basis-full text-[11px] text-kd-ink"></p>
              </div>
              <div class="rounded-xl bg-kd-surface p-3">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="font-bold text-kd-ink">Jarak gabung</span>
                  <b id="kd-split-gap-val" class="text-kd-ink tabular-nums"></b>
                </div>
                <input id="kd-split-gap" type="range" min="0" max="15" step="0.5" class="w-full mt-1 accent-[#2563EB]" aria-label="Jarak gabung">
                <p id="kd-split-help" class="text-[11px] text-kd-muted"></p>
              </div>
              <div>
                <span id="kd-split-count" class="block text-xs font-bold text-kd-ink mb-2"></span>
                <div id="kd-split-pieces" class="grid grid-cols-4 sm:grid-cols-6 gap-2"></div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 px-3 sm:px-4 py-3 border-t border-kd-line">
              <p class="min-w-0 flex-1 basis-full sm:basis-0 text-[11px] text-kd-muted">Setiap ikon jadi file tersendiri, ukurannya pas dengan bentuknya. Bentuk &amp; warna tidak diubah.</p>
              <button type="button" data-split="close" class="${CLS.btnOutline} max-sm:flex-1">Batal</button>
              <button type="button" id="kd-split-ok" data-split="ok" class="${CLS.btnPrimary} max-sm:flex-1">${icon('squares', 'w-4 h-4')}<span></span></button>
            </div>
          </div>`;
        $('#kd-modal').appendChild(el);
        el.addEventListener('click', (e) => {
          if (e.target === el) return close();
          const b = e.target.closest('[data-split]');
          if (!b) return;
          if (b.dataset.split === 'close') close();
          else if (b.dataset.split === 'ok') apply();
          else if (b.dataset.split === 'manual') toggleEdit();
          else if (b.dataset.split === 'undo') step(true);
          else if (b.dataset.split === 'redo') step(false);
          else if (b.dataset.split === 'reset') resetAuto();
          else if (b.dataset.split === 'mode' && cur) { cur.mode = b.dataset.mode; draw(); }
        });
        $('#kd-split-gap', el).addEventListener('input', (e) => {
          if (!cur) return;
          if (cur.manual) {
            if (!window.confirm('Pengaturan manual akan diganti hasil deteksi otomatis. Lanjutkan?')) {
              e.target.value = cur.gap === 'band' ? '5' : String(cur.gap);
              return;
            }
            setManual(null, 'Kembali ke deteksi otomatis');
          }
          cur.gap = Number(e.target.value);
          draw();
        });
        const view = $('#kd-split-view', el);
        view.addEventListener('pointerdown', lassoDown);
        view.addEventListener('pointermove', lassoMove);
        view.addEventListener('pointerup', lassoUp);
        view.addEventListener('pointercancel', () => { if (cur) { cur.lasso = null; drawLasso(); } });
        document.addEventListener('keydown', (e) => {
          if (!isOpen()) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (cur && cur.lasso) { cur.lasso = null; return drawLasso(); }
            close();
            return;
          }
          // Urungkan / ulangi di jendela ini saja (riwayat penata ikon tidak tersentuh)
          const ctrl = e.ctrlKey || e.metaKey;
          const k = e.key.toLowerCase();
          if (ctrl && !e.altKey && (k === 'z' || k === 'y') && !(e.target.closest && e.target.closest('input[type="text"], textarea'))) {
            e.preventDefault();
            e.stopPropagation();
            step(k === 'z' && !e.shiftKey);
          }
        }, true);
      }

      function open(id) {
        const item = findItem(id);
        const info = item && analyze(item);
        if (!info) return View.toast('File ini hanya berisi 1 ikon — tidak perlu dipisah.', 'error');
        if (Designer.busy()) return View.toast('Tunggu sampai pengiriman ke Drive selesai.', 'error');
        mount();
        info.ignored = new Set();
        cur = { item, info, gap: info.defaultGap, groups: [], urls: [], manual: null, edit: false, undo: [], redo: [], lasso: null, mode: 'join' };
        $('#kd-split-sub').textContent = `${item.name} · ${info.layers ? `${info.units} layer terdeteksi` : info.defaultGap === 'band' ? `${info.units} bentuk ${item.fromTrace ? 'hasil tracing' : 'dari PDF'}, dipisah per baris & kolom` : `${info.units} bentuk lepas, dikelompokkan menurut jarak`}`;
        $('#kd-split-gap').value = cur.gap === 'band' ? '5' : String(cur.gap);
        el.classList.remove('hidden');
        draw();
      }

      /** Lepas URL pratinjau lama sedikit terlambat, agar gambar yang masih dimuat tidak error. */
      function revoke() {
        if (!cur) return;
        const old = cur.urls;
        cur.urls = [];
        setTimeout(() => old.forEach((u) => URL.revokeObjectURL(u)), 3000);
      }

      function close() {
        if (!el) return;
        revoke();
        cur = null;
        el.classList.add('hidden');
      }

      /** Gambar file asli + kotak bernomor per ikon hasil, dan daftar hasilnya. */
      function draw() {
        const { item, info } = cur;
        revoke();
        cur.groups = cur.manual ? groupsOf(info, cur.manual) : cluster(info, cur.gap);
        const n = cur.groups.length;
        const pad = info.size * 0.04;
        const { vb, all } = info;
        const view = $('#kd-split-view');
        // Bingkai ke area ikon saja (kanvas Infinite Design sering jauh lebih besar dari ikonnya)
        view.setAttribute('viewBox', `${all.x1 - pad} ${all.y1 - pad} ${all.x2 - all.x1 + pad * 2} ${all.y2 - all.y1 + pad * 2}`);
        const sw = info.size / 300;
        const fs = info.size / 28;
        const source = URL.createObjectURL(new Blob([item.text], { type: 'image/svg+xml' }));
        cur.urls.push(source);
        view.style.touchAction = cur.edit ? 'none' : '';
        view.style.cursor = cur.edit ? 'crosshair' : '';
        view.innerHTML = `<image href="${source}" x="${vb.x}" y="${vb.y}" width="${vb.w}" height="${vb.h}" preserveAspectRatio="none"/>`
          + (cur.edit ? info.boxes.map((b) => `<rect x="${b.x1}" y="${b.y1}" width="${b.x2 - b.x1}" height="${b.y2 - b.y1}" fill="none" stroke="#64748B" stroke-opacity="0.45" stroke-width="${sw * 0.6}"/>`).join('') : '')
          + cur.groups.map((g, k) => {
            const c = COLORS[k % COLORS.length];
            const r = fs * 0.75;
            return `<rect x="${g.x1}" y="${g.y1}" width="${g.x2 - g.x1}" height="${g.y2 - g.y1}" fill="${c}" fill-opacity="0.06" stroke="${c}" stroke-width="${sw}" stroke-dasharray="${sw * 4} ${sw * 3}"/>`
              + `<circle cx="${g.x1}" cy="${g.y1}" r="${r}" fill="${c}"/>`
              + `<text x="${g.x1}" y="${g.y1}" dy="0.35em" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="sans-serif" fill="#fff">${k + 1}</text>`;
          }).join('')
          + info.boxes.filter((b) => info.ignored.has(b.i)).map((b) =>
            `<rect x="${b.x1}" y="${b.y1}" width="${b.x2 - b.x1}" height="${b.y2 - b.y1}" fill="url(#kd-split-hatch)" stroke="#DC2626" stroke-opacity="0.7" stroke-width="${sw * 0.8}" stroke-dasharray="${sw * 2} ${sw * 2}"/>`).join('')
          + `<defs><pattern id="kd-split-hatch" patternUnits="userSpaceOnUse" width="${sw * 6}" height="${sw * 6}" patternTransform="rotate(45)"><rect width="${sw * 6}" height="${sw * 6}" fill="#FFFFFF" fill-opacity="0.55"/><rect width="${sw * 2}" height="${sw * 6}" fill="#DC2626" fill-opacity="0.45"/></pattern></defs>`
          + '<g id="kd-split-lasso" pointer-events="none"></g>';
        const mb = $('[data-split="manual"]', el);
        mb.className = `inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-bold transition-colors ${cur.edit ? 'border-kd-brand text-kd-brand-dark bg-kd-brand-light' : 'border-kd-line text-kd-ink bg-white hover:border-kd-brand hover:text-kd-brand'}`;
        mb.setAttribute('aria-pressed', String(cur.edit));
        $('[data-split="undo"]', el).disabled = !cur.undo.length;
        $('[data-split="redo"]', el).disabled = !cur.redo.length;
        $('[data-split="reset"]', el).disabled = !cur.manual;
        const modes = $('#kd-split-modes', el);
        modes.classList.toggle('hidden', !cur.edit);
        modes.querySelectorAll('[data-mode]').forEach((btn) => {
          const on = btn.dataset.mode === cur.mode;
          const tone = { join: 'bg-kd-brand text-white', ignore: 'bg-[#DC2626] text-white', restore: 'bg-[#16A34A] text-white' }[btn.dataset.mode];
          btn.className = `h-7 px-2 rounded-md text-xs font-bold ${on ? tone : 'text-kd-ink hover:bg-kd-surface'}`;
          btn.setAttribute('aria-pressed', String(on));
        });
        $('#kd-split-mhint', el).textContent = cur.edit
          ? ({
            join: 'Gabung: seret melingkari 1 ikon (lasso) — bagian yang titik tengahnya di dalam lasso jadi 1 ikon. Ketuk nomor ikon untuk memecahnya per layer. Tahan Alt / Option untuk mengabaikan.',
            ignore: 'Abaikan: lingkari bagian yang tidak dipakai (latar, garis bantu, teks, coretan) — bagian itu tidak dianggap & tidak ikut. Ketuk nomor ikon untuk mengabaikan seluruh ikon itu.',
            restore: 'Kembalikan: lingkari bagian berarsir merah untuk memakainya lagi.'
          })[cur.mode] + ' Garis abu-abu = batas tiap bagian.'
          : cur.manual ? 'Memakai pengaturan manual. Klik "Atur manual" untuk mengubah lagi.'
            : info.ignored.size ? 'Bagian berarsir merah diabaikan. Klik "Atur manual" lalu "Kembalikan" untuk memakainya lagi.' : '';

        $('#kd-split-gap-val').textContent = cur.manual ? 'manual' : cur.gap === 'band' ? 'baris & kolom' : `${cur.gap}%`;
        $('#kd-split-help').textContent = cur.gap === 'band'
          ? 'Dipisah per baris & kolom yang dibatasi ruang kosong. Geser slider bila ingin mengelompokkan menurut jarak.'
          : cur.gap === 0
          ? 'Hanya bagian yang bertumpuk yang digabung jadi 1 ikon.'
          : `Bagian yang berjarak ≤ ${cur.gap}% dari lebar gambar digabung jadi 1 ikon. Geser ke kanan bila 1 ikon terpecah, ke kiri bila 2 ikon tergabung.`;
        $('#kd-split-count').textContent = `Hasil: ${n} ikon${info.ignored.size ? ` · ${info.ignored.size} bagian diabaikan` : ''}`;
        $('#kd-split-pieces').innerHTML = cur.groups.map((g, k) => {
          const url = URL.createObjectURL(new Blob([pieceText(info, g)], { type: 'image/svg+xml' }));
          cur.urls.push(url);
          return `
            <div class="relative aspect-square rounded-lg border-2 kd-checker overflow-hidden" style="border-color:${COLORS[k % COLORS.length]}">
              <img src="${url}" alt="" class="w-full h-full object-contain p-1.5" draggable="false">
              <span class="absolute left-0.5 top-0.5 min-w-[16px] h-4 px-1 rounded-full text-white text-[9px] font-bold grid place-items-center" style="background:${COLORS[k % COLORS.length]}">${k + 1}</span>
            </div>`;
        }).join('');
        const ok = $('#kd-split-ok');
        const can = n >= 2 || (n === 1 && info.ignored.size > 0);
        ok.disabled = !can;
        ok.lastElementChild.textContent = !can ? (n ? 'Tidak ada yang dipisah' : 'Semua bagian diabaikan') : n === 1 ? 'Simpan 1 ikon (tanpa bagian yang diabaikan)' : `Pisahkan jadi ${n} ikon`;
      }

      /** Ganti ikon gabungan dengan ikon-ikon hasil pemisahan, di posisi yang sama. */
      function apply() {
        if (!cur || !cur.groups.length || (cur.groups.length < 2 && !cur.info.ignored.size)) return;
        const { item, info, groups } = cur;
        const index = state.items.indexOf(item);
        if (index < 0) return close();
        const base = String(item.name || 'ikon').replace(/\.svg$/i, '');
        const pieces = [];
        try {
          groups.forEach((g, k) => {
            const piece = SvgAsset.fromText(pieceText(info, g), `${base} ${k + 1}.svg`);
            piece.split = null; // hasil pisah tidak ditawari dipisah lagi
            pieces.push(piece);
          });
        } catch (err) {
          return View.toast(`Gagal memisahkan: ${err.message}`, 'error');
        }
        // Ke Drive: ikon pertama menimpa file gabungan, sisanya jadi file baru
        if (item.driveId) {
          pieces[0].driveId = item.driveId;
          pieces[0].driveName = item.driveName;
          pieces[0].syncedTransform = 'asli';
          pieces[0].syncedColors = '';
          pieces[0].splitPart = true;
        }
        URL.revokeObjectURL(item.thumb);
        state.items.splice(index, 1, ...pieces);
        if (state.selectedId === item.id) state.selectedId = null;
        // Admin: naikkan jumlah per paket bila sebelumnya muat semua
        if (state.mode !== 'designer' && state.items.length - pieces.length + 1 <= state.count && state.items.length > state.count) {
          const fit = COUNT_OPTIONS.map((o) => o.count).find((c) => c >= state.items.length);
          state.count = fit || COUNT_OPTIONS[COUNT_OPTIONS.length - 1].count;
        }
        close();
        App.refresh();
        View.toast(item.driveId
          ? `Dipisah jadi ${pieces.length} ikon. Klik "Ganti nama semua", lalu kirim ke Drive.`
          : `Dipisah jadi ${pieces.length} ikon.`);
      }

      /** File ini berisi lebih dari 1 ikon? */
      const canSplit = (item) => !!(item && analyze(item));

      return { renderNote, open, close, isOpen, canSplit };
    })();

    /* =====================================================================
     * 8i0. URUNGKAN / ULANGI — satu riwayat bersama (maks. 50 langkah) untuk
     *      semua editing: warna (tab Warna ikon, palet, warna per ikon, warna
     *      per bentuk), garis, garis → fill, hapus bagian, titik liar,
     *      transparansi. Semua perubahan dalam satu klik = satu langkah.
     *      Bentuk disimpan tanpa perubahan warna; warna dicatat terpisah.
     * ===================================================================== */
    const History = (() => {
      const LIMIT = 50;
      let undoStack = [];
      let redoStack = [];
      let pending = null;   // langkah yang sedang dikumpulkan (ditutup di akhir tick)
      let colorBase = null; // keadaan warna terakhir yang sudah dicatat
      let restoring = false;

      /** JSON dengan urutan kunci tetap (untuk membandingkan keadaan warna). */
      const stable = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v)
        ? Object.keys(v).sort().reduce((r, key) => { r[key] = v[key]; return r; }, {}) : v));

      function colorState() {
        const overrides = {};
        state.items.forEach((it) => {
          if (it.colorOverrides && Object.keys(it.colorOverrides).length) overrides[it.id] = { ...it.colorOverrides };
        });
        return { colors: { ...state.colors }, overrides };
      }

      function snapItem(item) {
        Colors.forget(item); // simpan bentuk tanpa perubahan warna (diterapkan lagi saat render)
        return {
          node: item.node.cloneNode(true), text: item.text, bbox: item.bbox, hull: item.hull, viewBox: { ...item.viewBox },
          geomEdited: !!item.geomEdited, alphaFixed: !!item.alphaFixed, warnings: (item.warnings || []).slice()
        };
      }

      function restoreItem(item, s) {
        Colors.forget(item);
        item.node = s.node.cloneNode(true);
        item.text = s.text;
        item.viewBox = { ...s.viewBox };
        item.bbox = s.bbox;
        item.hull = s.hull;
        item.geomEdited = s.geomEdited;
        item.alphaFixed = s.alphaFixed;
        item.warnings = s.warnings.slice();
        item.paints = null;
        item.hash = null;
        item.split = undefined;
        item.strays = undefined;
        item.strokes = undefined;
        Cleanup.newThumb(item);
      }

      function applyColors(c) {
        state.colors = { ...c.colors };
        state.items.forEach((it) => { it.colorOverrides = { ...(c.overrides[it.id] || {}) }; });
      }

      function open(label) {
        if (!pending) {
          pending = { label: label || 'Edit ikon', named: !!label, items: new Map(), colors: null };
          Promise.resolve().then(close);
        } else if (label && !pending.named) {
          pending.label = label;
          pending.named = true;
        }
        return pending;
      }

      function close() {
        if (!pending) return;
        const step = pending;
        pending = null;
        if (!step.items.size && !step.colors) return;
        undoStack.push(step);
        if (undoStack.length > LIMIT) undoStack.shift();
        redoStack = [];
        render();
      }

      /** Nama langkah berikutnya (dipanggil sebelum mengubah). */
      function label(text) {
        if (!restoring) open(text);
      }

      /** Catat keadaan ikon sebelum diubah (sekali per langkah). */
      function touch(item) {
        if (restoring || !item) return;
        const step = open();
        if (!step.items.has(item)) step.items.set(item, snapItem(item));
      }

      /** Dipanggil setiap kali perubahan warna diterapkan (Colors.commit). */
      function colorsCommitted() {
        const now = colorState();
        if (!restoring && colorBase && stable(colorBase) !== stable(now)) {
          const step = open('Ubah warna');
          if (!step.colors) step.colors = colorBase;
          if (!step.palette) step.palette = Palette.before();
        }
        colorBase = now;
      }

      function move(from, to, verb) {
        StrokeEdit.commit();
        close();
        const step = from.pop();
        if (!step) return View.toast(verb === 'Diurungkan' ? 'Tidak ada yang bisa diurungkan.' : 'Tidak ada yang bisa diulangi.', 'error');
        if (Designer.busy() || Outline.busy()) {
          from.push(step);
          return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        }
        restoring = true;
        try {
          const items = [...step.items.keys()].filter((it) => state.items.includes(it));
          const back = { label: step.label, named: true, items: new Map(), colors: step.colors ? colorState() : null, palette: step.palette ? Palette.snapshot() : null };
          if (step.palette) Palette.restore(step.palette);
          items.forEach((it) => back.items.set(it, snapItem(it)));
          items.forEach((it) => restoreItem(it, step.items.get(it)));
          to.push(back);
          if (step.colors) {
            applyColors(step.colors);
            Colors.commit(); // terapkan ulang semua warna + thumbnail + render
          } else {
            Cleanup.commit(items);
          }
        } finally {
          restoring = false;
          colorBase = colorState();
        }
        Inspect.refresh();
        render();
        View.toast(`${verb}: ${step.label}`);
      }

      const undo = () => move(undoStack, redoStack, 'Diurungkan');
      const redo = () => move(redoStack, undoStack, 'Diulangi');

      /** Data penata ikon baru dimuat: riwayat dikosongkan. */
      function reset() {
        undoStack = [];
        redoStack = [];
        pending = null;
        colorBase = { colors: {}, overrides: {} };
        render();
      }

      /** Perbarui semua tombol Urungkan / Ulangi (kartu tab & Periksa detail). */
      function render() {
        document.querySelectorAll('[data-hist]').forEach((b) => {
          const isUndo = b.dataset.hist === 'undo';
          const stack = isUndo ? undoStack : redoStack;
          const last = stack[stack.length - 1];
          b.disabled = !last;
          b.classList.toggle('opacity-40', !last);
          b.title = last ? `${isUndo ? 'Urungkan' : 'Ulangi'}: ${last.label} (${isUndo ? 'Ctrl+Z' : 'Ctrl+Shift+Z'})` : (isUndo ? 'Tidak ada yang bisa diurungkan' : 'Tidak ada yang bisa diulangi');
        });
      }

      /** Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y. true bila tombolnya dipakai. */
      function key(e) {
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return false;
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) undo();
        else if ((k === 'z' && e.shiftKey) || (k === 'y' && !e.shiftKey)) redo();
        else return false;
        e.preventDefault();
        e.stopPropagation();
        return true;
      }

      return { label, touch, colorsCommitted, undo, redo, reset, render, key, canUndo: () => undoStack.length > 0 };
    })();

    /* =====================================================================
     * 8i. BERSIHKAN & HAPUS BAGIAN — titik anchor liar (subpath tanpa panjang/
     *     luas, bentuk berukuran nol) dibuang otomatis; bagian lain bisa dipilih
     *     & dihapus manual di "Periksa detail". Satu bagian = satu subpath,
     *     jadi lengkungan bentuk lain tidak berubah. Ada urungkan per ikon.
     * ===================================================================== */
    /* =====================================================================
     * Urutan layer lintas wadah <g>
     *   File SVG biasanya membungkus tiap bentuk dengan beberapa <g> (transform /
     *   style). Supaya Paling depan / Maju dll. berlaku ke urutan tampil seluruh
     *   ikon, bentuk "dikeluarkan" dari wadahnya: wadah disalin (atribut sama,
     *   tanpa id) hanya untuk bentuk itu, jadi tampilan tidak berubah.
     * ===================================================================== */
    const Layers = (() => {
      const PAINTED = 'path, rect, circle, ellipse, line, polyline, polygon';
      const HIDDEN = 'defs, clipPath, mask, symbol, pattern, marker, [data-kd-backgroup]';
      const isPainted = (n) => n.nodeType === 1 && n.matches(PAINTED) && !n.closest(HIDDEN);
      const hasShape = (n) => n.nodeType === 1 && !n.matches(HIDDEN) && (isPainted(n) || [...n.querySelectorAll(PAINTED)].some((x) => !x.closest(HIDDEN)));
      const shapes = (root) => [...root.querySelectorAll(PAINTED)].filter((x) => !x.closest(HIDDEN));

      function wrapperLike(g) {
        const w = g.cloneNode(false);
        w.removeAttribute('id');
        return w;
      }

      /** Buang <g> kosong yang tersisa setelah bentuk dikeluarkan. */
      function prune(g, root) {
        while (g && g !== root && g.localName === 'g' && !g.firstElementChild) {
          const up = g.parentNode;
          g.remove();
          g = up;
        }
      }

      /** Keluarkan n sampai jadi anak langsung `top` (wadah disalin seperlunya). */
      function isolate(n, top, root) {
        let unit = n;
        while (unit.parentNode && unit.parentNode !== top) {
          const p = unit.parentNode;
          const others = [...p.children].some((c) => c !== unit && hasShape(c));
          if (others) {
            const w = wrapperLike(p);
            p.parentNode.insertBefore(w, p.nextSibling);
            w.appendChild(unit);
            unit = w;
          } else unit = p;
        }
        return unit;
      }

      /**
       * Pisahkan wadah t sampai `top` sehingga bentuk sesudah (side 'after') / sebelum ('before') t
       * pindah ke salinan wadah tersendiri; kembalikan anak `top` yang memuat t.
       */
      function splitAround(t, top, side) {
        let unit = t;
        while (unit.parentNode && unit.parentNode !== top) {
          const p = unit.parentNode;
          const sibs = [];
          let s2 = side === 'after' ? unit.nextElementSibling : unit.previousElementSibling;
          while (s2) { sibs.push(s2); s2 = side === 'after' ? s2.nextElementSibling : s2.previousElementSibling; }
          if (sibs.some(hasShape)) {
            const w = wrapperLike(p);
            if (side === 'after') { p.parentNode.insertBefore(w, p.nextSibling); sibs.forEach((x) => w.appendChild(x)); }
            else { p.parentNode.insertBefore(w, p); sibs.reverse().forEach((x) => w.appendChild(x)); }
          }
          unit = p;
        }
        return unit;
      }

      const commonAncestor = (a, b) => {
        const set = new Set();
        for (let x = a; x; x = x.parentNode) set.add(x);
        for (let x = b; x; x = x.parentNode) if (set.has(x)) return x;
        return null;
      };

      /** Pindahkan bentuk n tepat di atas ('up') / di bawah ('down') bentuk t dalam urutan tampil. */
      function placeBy(n, t, root, side) {
        const ca = commonAncestor(n, t);
        if (!ca) return false;
        const oldParent = n.parentNode;
        const unitN = isolate(n, ca, root);
        const unitT = splitAround(t, ca, side === 'up' ? 'after' : 'before');
        if (unitN === unitT) return false;
        ca.insertBefore(unitN, side === 'up' ? unitT.nextSibling : unitT);
        prune(oldParent, root);
        return true;
      }

      function reorder(root, nodes, dir) {
        let moved = false;
        const order = () => shapes(root);
        const sorted = (list) => { const o = order(); return [...list].sort((a, b) => o.indexOf(a) - o.indexOf(b)); };
        const mine = new Set(nodes);
        if (dir === 'top' || dir === 'bottom') {
          const list = dir === 'top' ? sorted(nodes) : sorted(nodes).reverse();
          list.forEach((n) => {
            const oldParent = n.parentNode;
            const unit = isolate(n, root, root);
            if (dir === 'top') root.appendChild(unit);
            else {
              let first = root.firstElementChild;
              while (first && (first === unit || !hasShape(first))) first = first.nextElementSibling;
              if (first) root.insertBefore(unit, first);
            }
            prune(oldParent, root);
            moved = true;
          });
          return moved;
        }
        const list = dir === 'up' ? sorted(nodes).reverse() : sorted(nodes);
        list.forEach((n) => {
          const o = order();
          let i = o.indexOf(n);
          let t = null;
          if (dir === 'up') { for (i += 1; i < o.length; i++) if (!mine.has(o[i])) { t = o[i]; break; } }
          else { for (i -= 1; i >= 0; i--) if (!mine.has(o[i])) { t = o[i]; break; } }
          if (t && placeBy(n, t, root, dir)) moved = true;
        });
        return moved;
      }

      /** Pindahkan beberapa bentuk tepat di depan ('up') / di belakang ('down') bentuk target; urutan relatifnya tetap. */
      function placeMany(root, nodes, target, side) {
        const order = shapes(root);
        const list = nodes.filter((n) => n !== target).sort((a, b) => order.indexOf(a) - order.indexOf(b));
        (side === 'up' ? list.reverse() : list).forEach((n) => placeBy(n, target, root, side));
      }

      return { reorder, placeMany };
    })();

    const Cleanup = (() => {
      const PAINTED = 'path, rect, circle, ellipse, line, polyline, polygon';
      const HIDDEN = 'defs, clipPath, mask, symbol, pattern, marker, [data-kd-backgroup]';
      const ARGS = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
      const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
      const LEAD_M = /^\s*m\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)\s*,?\s*/;

      const revokeLater = (url) => { if (url) setTimeout(() => URL.revokeObjectURL(url), 3000); };
      const shapesOf = (node) => [...node.querySelectorAll(PAINTED)].filter((el) => !el.closest(HIDDEN));

      /** Pecah atribut d per subpath: posisi teks, titik awal absolut, & semua titik (termasuk titik kendali). */
      function subpaths(d) {
        const src = String(d || '');
        const list = [];
        let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '', cur = null;
        const skip = () => { while (i < src.length && /[\s,]/.test(src[i])) i++; };
        const num = () => {
          skip();
          NUM.lastIndex = i;
          const m = NUM.exec(src);
          if (!m) return null;
          i = NUM.lastIndex;
          return Number(m[0]);
        };
        const flag = () => {
          skip();
          return src[i] === '0' || src[i] === '1' ? Number(src[i++]) : null;
        };
        while (i < src.length) {
          skip();
          if (i >= src.length) break;
          const at = i;
          let explicit = false;
          if (/[a-z]/i.test(src[i])) {
            cmd = src[i++];
            explicit = true;
          } else if (!cmd) break;
          const C = cmd.toUpperCase();
          const rel = cmd !== C;
          if (C === 'Z') {
            if (!explicit) break;
            x = sx; y = sy;
            continue;
          }
          const n = ARGS[C];
          if (n === undefined) break;
          if (C === 'M' && explicit) {
            if (cur) cur.end = at;
            cur = { start: at, end: src.length, pts: [], rel };
            list.push(cur);
          } else if (!cur) break; // path tidak diawali M: tidak valid
          const val = [];
          for (let k = 0; k < n; k++) {
            const next = C === 'A' && (k === 3 || k === 4) ? flag() : num();
            if (next === null) break;
            val.push(next);
          }
          if (val.length < n) break;
          const px = x, py = y;
          const pt = (ax, ay) => (rel ? [px + ax, py + ay] : [ax, ay]);
          if (C === 'H') x = rel ? x + val[0] : val[0];
          else if (C === 'V') y = rel ? y + val[0] : val[0];
          else {
            if (C === 'C') cur.pts.push(pt(val[0], val[1]), pt(val[2], val[3]));
            if (C === 'S' || C === 'Q') cur.pts.push(pt(val[0], val[1]));
            [x, y] = pt(val[n - 2], val[n - 1]);
          }
          cur.pts.push([x, y]);
          if (C === 'M') {
            cur.abs = [x, y];
            sx = x; sy = y;
            cmd = rel ? 'l' : 'L';
          }
        }
        return list;
      }

      /** Teks satu subpath; "m" relatif di awal dijadikan "M" absolut agar tetap benar walau subpath lain dibuang. */
      function piece(d, sp) {
        let text = String(d).slice(sp.start, sp.end).trim();
        if (sp.rel && sp.abs) {
          const m = text.match(LEAD_M);
          if (m) {
            const rest = text.slice(m[0].length);
            text = `M${round(sp.abs[0], 6)} ${round(sp.abs[1], 6)}${rest && !/^[a-z]/i.test(rest) ? ' l' : ''} ${rest}`.trim();
          }
        }
        return text;
      }

      const extent = (pts) => {
        if (!pts.length) return 0;
        const xs = pts.map((p) => p[0]);
        const ys = pts.map((p) => p[1]);
        return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      };

      /** Daftar titik liar ikon: [{ index, sub, at }] (sub null = seluruh bentuk). Disimpan di item. */
      function strays(item) {
        if (item.strays) return item.strays;
        const eps = Math.max(1e-4, Math.max(item.viewBox.w, item.viewBox.h) * 0.001);
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        const found = [];
        try {
          const live = shapesOf(clone);
          shapesOf(item.node).forEach((el, index) => {
            const cs = live[index] ? getComputedStyle(live[index]) : null;
            // Garis berujung bulat/kotak tetap tampak sebagai titik — bukan titik liar
            const dot = cs && cs.stroke !== 'none' && cs.strokeLinecap !== 'butt' && parseFloat(cs.strokeWidth) > 0;
            const len = (name) => (el[name] && el[name].baseVal ? el[name].baseVal.value : 0);
            switch (el.localName) {
              case 'path': {
                const subs = subpaths(el.getAttribute('d'));
                if (dot || !subs.length) break;
                const bad = subs.map((sp, k) => (extent(sp.pts) <= eps ? k : -1)).filter((k) => k >= 0);
                if (bad.length === subs.length) subs.forEach((sp, k) => found.push({ index, sub: null, at: sp.pts[0] || [0, 0], n: k ? 0 : subs.length, extra: k > 0 }));
                else bad.forEach((k) => found.push({ index, sub: k, at: subs[k].pts[0] || [0, 0] }));
                break;
              }
              case 'rect':
                if (len('width') <= eps || len('height') <= eps) found.push({ index, sub: null, at: [len('x'), len('y')] });
                break;
              case 'circle':
                if (len('r') <= eps) found.push({ index, sub: null, at: [len('cx'), len('cy')] });
                break;
              case 'ellipse':
                if (len('rx') <= eps || len('ry') <= eps) found.push({ index, sub: null, at: [len('cx'), len('cy')] });
                break;
              case 'line':
                if (!dot && Math.hypot(len('x2') - len('x1'), len('y2') - len('y1')) <= eps) found.push({ index, sub: null, at: [len('x1'), len('y1')] });
                break;
              default: {
                const pts = el.points ? [...el.points].map((p) => [p.x, p.y]) : [];
                if (!dot && pts.length && extent(pts) <= eps) found.push({ index, sub: null, at: pts[0] });
              }
            }
          });
        } finally {
          host.remove();
        }
        item.strays = found;
        return found;
      }

      /** Jumlah titik liar (path yang seluruhnya titik liar dihitung per titiknya). */
      const count = (item) => strays(item).filter((r) => !r.extra).reduce((sum, r) => sum + (r.n || 1), 0);

      /**
       * Garis liar: subpath terbuka (tanpa Z) tanpa garis tepi yang nyaris tanpa luas — sisa coretan / garis
       * bantu yang ikut terekspor. Bentuk tanpa isi & tanpa garis (tak terlihat sama sekali) juga dihitung.
       * Hasil: [{ index, sub, pts }] (sub null = seluruh bentuk). Disimpan per isi file ikon.
       */
      function slivers(item) {
        if (item.slivers && item.sliversFor === item.text) return item.slivers;
        const eps = Math.max(1e-4, Math.max(item.viewBox.w, item.viewBox.h) * 0.001);
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        const found = [];
        try {
          const live = shapesOf(clone);
          shapesOf(item.node).forEach((el, index) => {
            if (el.localName !== 'path' || el.hasAttribute('data-kd-back') || !live[index]) return;
            const cs = getComputedStyle(live[index]);
            const visible = (paint, width, alpha) => paint && paint !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(paint) && width > 0 && alpha > 0;
            if (visible(cs.stroke, parseFloat(cs.strokeWidth), parseFloat(cs.strokeOpacity || 1))) return; // garis tepi terlihat = garis sengaja
            const filled = visible(cs.fill, 1, parseFloat(cs.fillOpacity || 1));
            const d = el.getAttribute('d') || '';
            const subs = subpaths(d);
            // Tertutup = ada Z, atau titik akhir kembali ke titik awal (banyak aplikasi menutup bentuk tanpa Z)
            const isClosed = (sp) => {
              if (/z/i.test(d.slice(sp.start, sp.end))) return true;
              const a = sp.pts[0], b = sp.pts[sp.pts.length - 1];
              return !!(a && b && sp.pts.length > 2 && Math.hypot(a[0] - b[0], a[1] - b[1]) <= eps * 2);
            };
            const closedAny = subs.some(isClosed);
            const bad = [];
            subs.forEach((sp, k) => {
              if (extent(sp.pts) <= eps) return; // titik liar ditangani terpisah
              if (filled && isClosed(sp)) return;
              let len = 0, area = 0;
              sp.pts.forEach((q, i) => {
                const r = sp.pts[(i + 1) % sp.pts.length];
                if (i < sp.pts.length - 1) len += Math.hypot(r[0] - q[0], r[1] - q[1]);
                area += q[0] * r[1] - r[0] * q[1];
              });
              const ratio = len ? Math.abs(area) / 2 / (len * len) : 0;
              if (!filled || ratio < (closedAny ? 0.25 : 0.12)) bad.push(k);
            });
            const whole = bad.length === subs.length;
            bad.forEach((k) => found.push({ index, sub: whole || subs.length < 2 ? null : k, pts: subs[k].pts, extra: whole && k !== bad[0] }));
          });
        } finally {
          host.remove();
        }
        item.slivers = found;
        item.sliversFor = item.text;
        return found;
      }

      const countLines = (item) => slivers(item).length;

      /** id = satu ikon; tanpa id = semua ikon yang punya garis liar. */
      function fixLines(id) {
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : countLines(it) > 0));
        if (!targets.length) return;
        if (Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        History.label('Bersihkan garis liar');
        let total = 0;
        targets.forEach((it) => {
          const list = slivers(it);
          if (!list.length) return;
          total += list.length;
          remove(it, list.filter((r) => !r.extra).map((r) => ({ index: r.index, sub: r.sub })));
        });
        commit(targets);
        Inspect.refresh();
        View.toast(targets.length > 1
          ? `${total} garis liar dibersihkan dari ${targets.length} ikon. Ctrl+Z untuk membatalkan.`
          : `${total} garis liar di ikon ${state.items.indexOf(targets[0]) + 1} dibersihkan. Ctrl+Z untuk membatalkan.`);
      }

      const lineButton = (id, label = 'Bersihkan') => `<button type="button" data-action="lines-fix" ${id ? `data-id="${id}"` : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap"
        title="Buang garis terbuka tanpa garis tepi yang tidak perlu; bentuk lain tidak berubah">${icon('check', 'w-3.5 h-3.5')}${label}</button>`;

      const noteLines = (n) => `punya ${n} garis liar — garis terbuka tanpa garis tepi (sisa coretan) yang mengganggu`;


      /** Jadikan isi baru sebagai "file asli" ikon; ukur ulang batas objek. */
      function finish(item, edited) {
        item.text = Colors.serialize(item).split(`kd${item.id}-`).join('');
        item.hash = null;
        item.split = undefined;
        item.strays = undefined;
        item.strokes = undefined;
        item.geomEdited = edited;
        SvgAsset.remeasure(item);
        revokeLater(item.thumb); // <img> lama masih bisa memuatnya sebentar
        item.thumb = URL.createObjectURL(new Blob([item.text], { type: 'image/svg+xml' }));
      }

      /** Buang bagian ikon: [{ index, sub }] — index = urutan bentuk, sub = urutan subpath (null = seluruh bentuk). */
      function remove(item, parts) {
        if (!item || !parts.length) return false;
        Colors.forget(item); // kerjakan di warna asli; perubahan warna diterapkan lagi sesudahnya
        History.touch(item);

        const shapes = shapesOf(item.node);
        const byShape = new Map();
        parts.forEach((p) => {
          if (!byShape.has(p.index)) byShape.set(p.index, new Set());
          byShape.get(p.index).add(p.sub);
        });
        byShape.forEach((subs, index) => {
          const el = shapes[index];
          if (!el) return;
          if (subs.has(null) || el.localName !== 'path') return el.remove();
          const d = el.getAttribute('d');
          const kept = subpaths(d).filter((_, k) => !subs.has(k));
          if (!kept.length) return el.remove();
          el.setAttribute('d', kept.map((sp) => piece(d, sp)).join(' '));
        });
        // Grup yang jadi kosong ikut dibuang
        [...item.node.querySelectorAll('g, a')].reverse().forEach((g) => { if (!g.firstElementChild) g.remove(); });
        finish(item, true);
        return true;
      }

      /** Ubah bentuk ikon lewat fn() dengan riwayat urungkan yang sama seperti hapus bagian. */
      function edit(item, fn) {
        begin(item);
        fn();
        end(item);
      }

      /** Simpan keadaan sebelum diubah (warna asli) ke riwayat urungkan. */
      function begin(item) {
        Colors.forget(item);
        History.touch(item);
      }

      /** Rapikan grup kosong lalu jadikan isi baru sebagai file ikon. */
      function end(item) {
        StrokeEdit.syncBack(item.node);
        [...item.node.querySelectorAll('g, a')].reverse().forEach((g) => { if (!g.firstElementChild) g.remove(); });
        finish(item, true);
      }

      /** Thumbnail baru dari isi file ikon. */
      function newThumb(item) {
        revokeLater(item.thumb); // <img> lama masih bisa memuatnya sebentar
        item.thumb = URL.createObjectURL(new Blob([item.text], { type: 'image/svg+xml' }));
      }

      /** Render ulang setelah bentuk ikon berubah. */
      function commit(items) {
        App.refresh();
        items.forEach((it) => Preview.refreshArtwork(it));
      }

      /** id = satu ikon; tanpa id = semua ikon yang punya titik liar. */
      function fix(id) {
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : count(it) > 0));
        if (!targets.length) return;
        if (Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        History.label('Bersihkan titik liar');
        let total = 0;
        targets.forEach((it) => {
          const list = strays(it);
          total += list.length;
          remove(it, list);
        });
        commit(targets);
        Inspect.refresh();
        View.toast(targets.length > 1
          ? `${total} titik anchor liar dibersihkan dari ${targets.length} ikon.`
          : `${total} titik anchor liar di ikon ${state.items.indexOf(targets[0]) + 1} dibersihkan.`);
      }

      const button = (id, label = 'Bersihkan') => `<button type="button" data-action="clean-fix" ${id ? `data-id="${id}"` : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap"
        title="Buang titik anchor yang tidak terlihat; bentuk lain tidak berubah">${icon('check', 'w-3.5 h-3.5')}${label}</button>`;

      const note = (n) => `punya ${n} titik anchor liar — tidak terlihat, tapi membuat batas ikon melebar`;

      return { shapesOf, subpaths, piece, strays, count, remove, edit, begin, end, newThumb, commit, fix, button, note, slivers, countLines, fixLines, lineButton, noteLines };
    })();

    /* =====================================================================
     * 8i3. FRAME TERLALU LEBAR — viewBox lebih besar dari gambarnya.
     *      Pangkas = frame dibuat PERSIS seukuran gambar yang tampil: batas
     *      geometri tiap bentuk (kurva dihitung titik ekstremnya), garis
     *      dihitung lengkap dengan tebal, ujung & sudutnya (Paper.js), area
     *      clip ikut membatasi. Tanpa margin, tanpa perkiraan piksel.
     *      Hanya viewBox + width/height yang berubah; bentuk tidak digeser.
     * ===================================================================== */
    const Frame = (() => {
      const PAINTED = 'path, rect, circle, ellipse, line, polyline, polygon';
      const BOXED = 'use, text, image';
      const HIDDEN = 'defs, clipPath, mask, symbol, pattern, marker';
      const TOL = 0.002;   // celah < 0,2% sisi frame dianggap pas (pembulatan angka file)
      let working = false;

      const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
      const union = (a, b) => (!a ? b : !b ? a : (() => {
        const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
        return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
      })());
      const intersect = (a, b) => {
        const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y);
        const x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h);
        return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
      };
      /** Kotak lokal (x, y, w, h) → kotak koordinat ikon lewat matriks m. */
      const mapBox = (b, m) => {
        const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
          .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
        const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
        return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      };

      /** Jalankan fn(clone) pada salinan ikon di wadah tersembunyi (gaya & matriks bisa dibaca). */
      function withClone(item, fn) {
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        try { return fn(clone); } finally { host.remove(); }
      }

      /** Elemen benar-benar tidak tampil? (wadah sengaja disembunyikan, jadi dicek atributnya) */
      function invisible(el, root) {
        for (let n = el; n && n !== root.parentNode; n = n.parentNode) {
          if (n.nodeType !== 1) continue;
          const cs = getComputedStyle(n);
          if (cs.display === 'none' || n.getAttribute('visibility') === 'hidden' || num(cs.opacity, 1) <= 0) return true;
        }
        return false;
      }

      /** Batas area clip yang mengenai elemen (koordinat ikon), atau null bila tidak di-clip. */
      function clipBox(el, root, toRoot) {
        let box = null;
        for (let n = el; n && n !== root.parentNode; n = n.parentNode) {
          if (n.nodeType !== 1) continue;
          const ref = n.getAttribute('clip-path') || n.style.clipPath || '';
          const id = (ref.match(/url\(\s*["']?#([^"')\s]+)/) || [])[1];
          if (!id) continue;
          const cp = [...root.querySelectorAll('clipPath')].find((c) => c.id === id);
          if (!cp || cp.getAttribute('clipPathUnits') === 'objectBoundingBox' || !n.getCTM()) continue;
          const base = toRoot.multiply(n.getCTM());
          let area = null;
          cp.querySelectorAll(`${PAINTED}, ${BOXED}`).forEach((c) => {
            try {
              const t = c.transform && c.transform.baseVal.consolidate();
              area = union(area, mapBox(c.getBBox(), t ? base.multiply(DOMMatrix.fromMatrix(t.matrix)) : base));
            } catch (err) { /* lewati */ }
          });
          if (area) box = box ? intersect(box, area) : area;
        }
        return box;
      }

      /**
       * Batas gambar yang tampil (koordinat ikon). exact = garis dihitung Paper.js
       * (tebal, ujung, sudut runcing); tanpa exact = garis diperkirakan sedikit lebih lebar.
       */
      function drawnBox(item, exact) {
        const P = exact ? window.paper : null;
        return withClone(item, (root) => {
          const rootM = root.getCTM();
          if (!rootM) return null;
          const toRoot = DOMMatrix.fromMatrix(rootM).inverse();
          let box = null;
          root.querySelectorAll(`${PAINTED}, ${BOXED}`).forEach((el) => {
            if (el.closest(HIDDEN) || invisible(el, root) || !el.getCTM()) return;
            const m = toRoot.multiply(el.getCTM());
            const cs = getComputedStyle(el);
            let b = null;
            try {
              if (el.matches(BOXED)) {
                b = mapBox(el.getBBox(), m);
              } else {
                const fill = !!Outline.paintOf(cs.fill) && num(cs.fillOpacity, 1) > 0 && el.localName !== 'line';
                const sw = num(cs.strokeWidth);
                const stroke = !!Outline.paintOf(cs.stroke) && sw > 0 && num(cs.strokeOpacity, 1) > 0;
                if (!fill && !stroke) return;
                const k = cs.vectorEffect === 'non-scaling-stroke' ? 1 / (Math.sqrt(Math.abs(rootM.a * rootM.d - rootM.b * rootM.c)) || 1)
                  : Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
                if (P) {
                  const d = el.localName === 'path' ? el.getAttribute('d') : Outline.geometry(el);
                  if (!d) return;
                  const path = P.PathItem.create(d);
                  if (path.remove) path.remove();
                  path.transform(new P.Matrix(m.a, m.b, m.c, m.d, m.e, m.f));
                  if (stroke) {
                    path.strokeColor = 'black';
                    path.strokeWidth = sw * k;
                    path.strokeCap = cs.strokeLinecap || 'butt';
                    path.strokeJoin = cs.strokeLinejoin || 'miter';
                    path.miterLimit = num(cs.strokeMiterlimit, 4);
                  }
                  const pb = stroke ? path.strokeBounds : path.bounds;
                  b = { x: pb.x, y: pb.y, w: pb.width, h: pb.height };
                } else {
                  b = mapBox(el.getBBox(), m);
                  if (stroke) {
                    const ext = (sw * k) / 2 * (cs.strokeLinejoin === 'miter' || cs.strokeLinecap === 'square' ? 1.42 : 1);
                    b = { x: b.x - ext, y: b.y - ext, w: b.w + 2 * ext, h: b.h + 2 * ext };
                  }
                }
              }
            } catch (err) { return; }
            const clip = clipBox(el, root, toRoot);
            if (clip) b = intersect(b, clip);
            if (b && b.w >= 0 && b.h >= 0) box = union(box, b);
          });
          return box;
        });
      }

      /** Batas gambar cepat untuk deteksi (disimpan per isi file). */
      function quickBox(item) {
        if (item.frameQuick && item.frameQuick.text === item.text) return item.frameQuick.box;
        let box = null;
        try { box = drawnBox(item, false); } catch (err) { box = null; }
        item.frameQuick = { text: item.text, box };
        return box;
      }

      /** Ruang kosong frame di tiap sisi (satuan ikon), atau null bila frame sudah pas dengan gambar. */
      function oversized(item) {
        const vb = item.viewBox;
        if (!vb || item.frameFit === item.text) return null;
        const q = quickBox(item);
        const b = q ? intersect(q, vb) : null;
        if (!b) return null;
        const gap = { top: b.y - vb.y, bottom: vb.y + vb.h - b.y - b.h, left: b.x - vb.x, right: vb.x + vb.w - b.x - b.w };
        const tol = Math.max(vb.w, vb.h) * TOL;
        return Object.values(gap).some((g) => g > tol) ? { gap, box: b, tol } : null;
      }

      /** Frame baru = batas gambar persis (dibulatkan keluar ke 3 desimal agar tepi tidak terpotong). */
      async function frameFor(item) {
        let exact = true;
        try { await Outline.ready(); } catch (err) { exact = false; }
        const box = drawnBox(item, exact);
        const b = box ? intersect(box, item.viewBox) : null;
        if (!b) return null;
        const x = Math.floor(b.x * 1000) / 1000, y = Math.floor(b.y * 1000) / 1000;
        return { x, y, w: Math.ceil((b.x + b.w - x) * 1000) / 1000, h: Math.ceil((b.y + b.h - y) * 1000) / 1000 };
      }

      const same = (a, b) => ['x', 'y', 'w', 'h'].every((k) => Math.abs(a[k] - b[k]) < 2e-3);

      /** id = satu ikon; tanpa id = semua ikon yang frame-nya lebih besar dari gambar. */
      async function fix(id) {
        if (working) return;
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : oversized(it)));
        if (!targets.length) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        working = true;
        try {
          const boxes = [];
          for (const it of targets) boxes.push(await frameFor(it));
          const changes = [];
          targets.forEach((it, i) => {
            const box = boxes[i];
            if (box && !same(box, it.viewBox)) changes.push({ it, box });
            else it.frameFit = it.text; // sudah pas (perkiraan deteksi sedikit berbeda): jangan ditandai lagi
          });
          if (!changes.length) {
            App.refresh();
            Inspect.refresh();
            return View.toast('Frame sudah pas dengan gambar.');
          }
          History.label('Pangkas frame');
          changes.forEach(({ it, box }) => Cleanup.edit(it, () => { it.viewBox = box; }));
          changes.forEach(({ it }) => { it.frameFit = it.text; });
          Cleanup.commit(changes.map((c) => c.it));
          Inspect.refresh();
          const one = changes[0];
          View.toast(changes.length > 1
            ? `Frame ${changes.length} ikon dipangkas persis ke batas gambar.`
            : `Frame ikon ${state.items.indexOf(one.it) + 1} dipangkas persis: ${round(one.box.w, 2)} × ${round(one.box.h, 2)}.`);
        } finally {
          working = false;
        }
      }

      const count = (items) => items.filter((it) => oversized(it)).length;

      const SIDES = { top: 'atas', bottom: 'bawah', left: 'kiri', right: 'kanan' };
      const note = (item) => {
        const o = oversized(item);
        if (!o) return '';
        const vb = item.viewBox;
        const where = Object.keys(SIDES).filter((k) => o.gap[k] > o.tol).map((k) => `${SIDES[k]} ${round(o.gap[k], 2)}`);
        return `frame ${round(vb.w, 2)} × ${round(vb.h, 2)} lebih besar dari gambarnya (±${round(o.box.w, 2)} × ${round(o.box.h, 2)}) — ruang kosong di ${where.join(', ')}`;
      };

      const button = (id, label = 'Pangkas frame') => `<button type="button" data-action="frame-fix" ${id ? `data-id="${id}"` : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap"
        title="Jadikan frame (viewBox) persis seukuran gambar; bentuk tidak berubah">${icon('crop', 'w-3.5 h-3.5')}${label}</button>`;

      return { oversized, fix, count, note, button, busy: () => working };
    })();

    /* =====================================================================
     * 8i4. FLATTEN — mask & clip-path diubah jadi bentuk biasa (seperti
     *      Flatten di Figma): bentuk yang di-mask dipotong sungguhan ke area
     *      mask, lalu mask / clip dibuang. Hanya mask putih / hitam polos
     *      yang bisa (tampilan tetap sama); hasil dibandingkan piksel demi
     *      piksel dengan aslinya sebelum diterapkan. Filter (bayangan, blur)
     *      tidak bisa jadi vektor: boleh dihapus setelah konfirmasi.
     * ===================================================================== */
    /* =====================================================================
     * 8i4. STIKER — seluruh ikon (isi + garis lengkap dengan tebalnya) digabung
     *      jadi satu siluet, dilebarkan keluar dengan sudut membulat, SEMUA
     *      rongga diisi, opsional pinggiran (mis. putih seperti stiker cetak).
     *      Disimpan sebagai <g data-kd-sticker> paling belakang; frame ikon
     *      ikut melebar sehingga ikon otomatis diperkecil di sel paket.
     * ===================================================================== */
    const Sticker = (() => {
      const SEL = '[data-kd-sticker]';
      const SWATCH = ['#E8392A', '#F59E0B', '#16A34A', '#2563EB', '#7C3AED', '#EC4899', '#111827'];
      const EDGE_SWATCH = ['#FFFFFF', '#111827', '#E5E7EB', '#FDE68A'];
      const opt = { color: '#E8392A', size: 4, edge: false, edgeColor: '#FFFFFF', edgeSize: 2, scope: 'all' };
      try { Object.assign(opt, JSON.parse(localStorage.getItem('kd-sticker-opt')) || {}); } catch (e) {}
      let box = null;
      let working = false;
      let progress = '';

      const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
      const hex = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v).toUpperCase() : null);
      const save = () => { try { localStorage.setItem('kd-sticker-opt', JSON.stringify(opt)); } catch (e) {} };
      const has = (item) => !!(item && item.node && item.node.querySelector(SEL));
      const tick = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

      /** Lepas stiker: buang lapisannya & kembalikan frame sebelum stiker dibuat. */
      function strip(item) {
        const g = item.node.querySelector(SEL);
        if (!g) return false;
        const vb = String(g.getAttribute('data-kd-vb') || '').split(' ').map(Number);
        g.remove();
        if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) item.viewBox = { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
        return true;
      }

      /** Daftar bentuk terlihat (geometri + cat) dalam koordinat lokal node, plus batas kasarnya. */
      function shapes(item) {
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        const old = clone.querySelector(SEL);
        if (old) old.remove();
        host.appendChild(clone);
        document.body.appendChild(host);
        try {
          const nodeCTM = clone.getCTM();
          if (!nodeCTM) return null;
          const toNode = DOMMatrix.fromMatrix(nodeCTM).inverse();
          const tr = clone.transform && clone.transform.baseVal && clone.transform.baseVal.consolidate();
          const nodeM = tr ? DOMMatrix.fromMatrix(tr.matrix) : new DOMMatrix();
          const list = [];
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          Cleanup.shapesOf(clone).forEach((el) => {
            const ctm = el.getCTM();
            if (!ctm) return;
            const cs = getComputedStyle(el);
            // Wadah ukur sengaja disembunyikan (visibility:hidden) → cek atribut/style milik ikon sendiri
            for (let n = el; n && n !== host; n = n.parentNode) {
              if (!n.getAttribute) continue;
              const st = (n.getAttribute('style') || '').replace(/\s+/g, '');
              if (n.getAttribute('display') === 'none' || n.getAttribute('visibility') === 'hidden' || /display:none|visibility:hidden/i.test(st)) return;
            }
            if (num(cs.opacity, 1) <= 0) return;
            const d = Outline.geometry(el);
            if (!d) return;
            const m = toNode.multiply(ctm);
            const fill = !!Outline.paintOf(cs.fill) && num(cs.fillOpacity, 1) > 0 && el.localName !== 'line';
            const sw = num(cs.strokeWidth);
            const stroke = !!Outline.paintOf(cs.stroke) && sw > 0 && num(cs.strokeOpacity, 1) > 0;
            if (!fill && !stroke) return;
            const join = cs.strokeLinejoin === 'round' ? 'round' : cs.strokeLinejoin === 'bevel' ? 'bevel' : 'miter';
            const limit = num(cs.strokeMiterlimit, 4);
            let bb = null;
            try { bb = el.getBBox(); } catch (err) { bb = null; }
            if (!bb) return;
            const k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
            const e = stroke ? (sw * k / 2) * (join === 'miter' ? Math.min(4, Math.max(1.5, limit)) : 1.5) : 0;
            [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]].forEach(([x, y]) => {
              const p = new DOMPoint(x, y).matrixTransform(m);
              x0 = Math.min(x0, p.x - e); y0 = Math.min(y0, p.y - e);
              x1 = Math.max(x1, p.x + e); y1 = Math.max(y1, p.y + e);
            });
            list.push({
              d, m: [m.a, m.b, m.c, m.d, m.e, m.f], fill, rule: cs.fillRule === 'evenodd' ? 'evenodd' : 'nonzero',
              sw: stroke ? sw : 0, join, limit,
              cap: cs.strokeLinecap === 'round' ? 'round' : cs.strokeLinecap === 'square' ? 'square' : 'butt'
            });
          });
          if (!list.length || !(x1 > x0) || !(y1 > y0)) return null;
          return { list, nodeM, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
        } finally {
          host.remove();
        }
      }

      /* ---- Peta jarak (piksel) — tahan banting untuk ikon serumit apa pun ---- */
      const BIG = 1e20;
      function dt1(f, d, v, z, n) {
        let k = 0;
        v[0] = 0; z[0] = -BIG; z[1] = BIG;
        for (let q = 1; q < n; q++) {
          let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
          while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
          k++; v[k] = q; z[k] = s; z[k + 1] = BIG;
        }
        k = 0;
        for (let q = 0; q < n; q++) {
          while (z[k + 1] < q) k++;
          const dq = q - v[k];
          d[q] = dq * dq + f[v[k]];
        }
      }
      /** Jarak Euklides tiap piksel ke piksel "fitur" terdekat. */
      function edt(feat, W, H) {
        const n = Math.max(W, H);
        const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
        const out = new Float64Array(W * H);
        for (let i = 0; i < W * H; i++) out[i] = feat[i] ? 0 : BIG;
        for (let x = 0; x < W; x++) {
          for (let y = 0; y < H; y++) f[y] = out[y * W + x];
          dt1(f, d, v, z, H);
          for (let y = 0; y < H; y++) out[y * W + x] = d[y];
        }
        for (let y = 0; y < H; y++) {
          const o = y * W;
          for (let x = 0; x < W; x++) f[x] = out[o + x];
          dt1(f, d, v, z, W);
          for (let x = 0; x < W; x++) out[o + x] = Math.sqrt(d[x]);
        }
        return out;
      }
      /** Piksel di luar bentuk yang tersambung ke tepi kanvas (rongga tertutup = bukan luar). */
      function outside(inside, W, H) {
        const out = new Uint8Array(W * H);
        const st = new Int32Array(W * H);
        let sp = 0;
        const push = (i) => { if (!inside[i] && !out[i]) { out[i] = 1; st[sp++] = i; } };
        for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
        for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
        while (sp) {
          const i = st[--sp], x = i % W;
          if (x > 0) push(i - 1);
          if (x < W - 1) push(i + 1);
          if (i >= W) push(i - W);
          if (i < W * (H - 1)) push(i + W);
        }
        return out;
      }
      /** Garis kontur (marching squares) di nilai `lv` → daftar loop titik piksel. */
      function contours(g, W, H, lv) {
        const pts = new Map();
        const segs = [];
        const at = (key) => {
          let p = pts.get(key);
          if (p) return key;
          const cell = key >> 1, i = cell % W, j = (cell - i) / W;
          const a = g[cell], b = (key & 1) ? g[cell + W] : g[cell + 1];
          const t = Math.min(1, Math.max(0, (lv - a) / (b - a || 1e-12)));
          pts.set(key, (key & 1) ? [i + 0.5, j + 0.5 + t] : [i + 0.5 + t, j + 0.5]);
          return key;
        };
        for (let j = 0; j < H - 1; j++) {
          for (let i = 0; i < W - 1; i++) {
            const c0 = j * W + i;
            const va = g[c0], vb = g[c0 + 1], vc = g[c0 + W + 1], vd = g[c0 + W];
            const idx = (va > lv ? 8 : 0) | (vb > lv ? 4 : 0) | (vc > lv ? 2 : 0) | (vd > lv ? 1 : 0);
            if (idx === 0 || idx === 15) continue;
            const T = c0 * 2, R = (c0 + 1) * 2 + 1, B = (c0 + W) * 2, L = c0 * 2 + 1;
            const add = (p, q) => segs.push([at(p), at(q)]);
            const mid = (va + vb + vc + vd) / 4 > lv;
            switch (idx) {
              case 1: case 14: add(L, B); break;
              case 2: case 13: add(B, R); break;
              case 3: case 12: add(L, R); break;
              case 4: case 11: add(T, R); break;
              case 6: case 9: add(T, B); break;
              case 7: case 8: add(T, L); break;
              case 5: if (mid) { add(T, L); add(B, R); } else { add(T, R); add(L, B); } break;
              case 10: if (mid) { add(T, R); add(L, B); } else { add(T, L); add(B, R); } break;
            }
          }
        }
        const by = new Map();
        segs.forEach((s, n) => s.forEach((k) => { const l = by.get(k); if (l) l.push(n); else by.set(k, [n]); }));
        const used = new Uint8Array(segs.length);
        const loops = [];
        for (let n = 0; n < segs.length; n++) {
          if (used[n]) continue;
          used[n] = 1;
          const start = segs[n][0];
          let cur = segs[n][1];
          const loop = [pts.get(start)];
          for (let guard = 0; guard < segs.length && cur !== start; guard++) {
            loop.push(pts.get(cur));
            const nx = (by.get(cur) || []).find((m) => !used[m]);
            if (nx === undefined) break;
            used[nx] = 1;
            cur = segs[nx][0] === cur ? segs[nx][1] : segs[nx][0];
          }
          if (loop.length >= 4) loops.push(loop);
        }
        return loops;
      }
      const areaOf = (pl) => { let a = 0; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) a += (pl[j][0] + pl[i][0]) * (pl[j][1] - pl[i][1]); return a / 2; };
      const insidePoly = (pt, pl) => {
        let c = false;
        for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) {
          const [xi, yi] = pl[i], [xj, yj] = pl[j];
          if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
        }
        return c;
      };

      /**
       * Haluskan kontur tertutup tanpa "jahitan": simplify Paper.js pada path tertutup
       * merusak lengkung di titik awal/akhir (selalu di puncak stiker). Kontur dibuka,
       * dilebihkan ¼ keliling di kedua ujung, dihaluskan, lalu dipotong & disambung lagi.
       */
      function fitClosed(P, pts, tol) {
        const n = pts.length;
        if (n < 16) return null;
        const m = Math.floor(n / 4);
        const op = new P.Path({ segments: pts.slice(n - m).concat(pts, [pts[0]], pts.slice(1, m)), insert: false });
        op.simplify(tol);
        const q = new P.Point(pts[0]);
        const half = op.length / 2;
        let A = null, B = null, da = Infinity, db = Infinity;
        op.curves.forEach((c) => {
          const loc = c.getNearestLocation(q);
          if (!loc) return;
          const dist = loc.point.getDistance(q);
          if (loc.offset < half) { if (dist < da) { da = dist; A = loc; } }
          else if (dist < db) { db = dist; B = loc; }
        });
        if (!A || !B || da > tol * 10 || db > tol * 10) return null;
        const offA = A.offset, offB = B.offset;
        op.splitAt(op.getLocationAt(offB));
        const mid = op.splitAt(op.getLocationAt(offA));
        if (!mid || mid.segments.length < 3) return null;
        const f = mid.firstSegment, l = mid.lastSegment;
        f.point = f.point.add(l.point).divide(2);
        f.handleIn = l.handleIn.clone();
        l.remove();
        mid.closed = true;
        // Jaga-jaga: bila hasilnya melenceng dari kontur asli, pakai cara lama
        for (let i = 0; i < n; i += 4) {
          const pt = new P.Point(pts[i]);
          if (mid.getNearestPoint(pt).getDistance(pt) > tol * 10) return null;
        }
        return mid;
      }

      /** Siluet ikon → kanvas → bentuk stiker (vektor halus, rongga selalu penuh). */
      function stickerPaths(item) {
        const P = window.paper;
        const sh = shapes(item);
        if (!sh) return null;
        const G = sh.box;
        const unitG = Math.max(G.w, G.h) / 100;
        const padU = (1.6 * (opt.size + (opt.edge ? opt.edgeSize : 0)) + 2) * unitG;
        const N = 1300;
        const s = N / (Math.max(G.w, G.h) + 2 * padU);
        const W = Math.ceil((G.w + 2 * padU) * s) + 4, H = Math.ceil((G.h + 2 * padU) * s) + 4;
        const ox = G.x - padU - 2 / s, oy = G.y - padU - 2 / s; // titik node di piksel (0,0)
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#000';
        ctx.strokeStyle = '#000';
        sh.list.forEach((x) => {
          ctx.setTransform(s, 0, 0, s, -ox * s, -oy * s);
          ctx.transform(...x.m);
          let p2;
          try { p2 = new Path2D(x.d); } catch (err) { return; }
          if (x.fill) ctx.fill(p2, x.rule);
          if (x.sw > 0) {
            ctx.lineWidth = x.sw; ctx.lineJoin = x.join; ctx.lineCap = x.cap; ctx.miterLimit = x.limit;
            ctx.stroke(p2);
          }
        });
        const px = ctx.getImageData(0, 0, W, H).data;
        const base = new Uint8Array(W * H);
        let bx0 = W, by0 = H, bx1 = -1, by1 = -1;
        for (let i = 0; i < W * H; i++) {
          if (px[i * 4 + 3] >= 100) {
            base[i] = 1;
            const x = i % W, y = (i - x) / W;
            if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
          }
        }
        if (bx1 < 0) return null;
        const unit = (Math.max(bx1 - bx0, by1 - by0) + 1) / s / 100;
        const d1 = edt(base, W, H);

        const make = (T) => {
          const R = 0.6 * T;
          const grown = new Uint8Array(W * H);
          const lim = (T + R) * s + 0.5;
          for (let i = 0; i < W * H; i++) grown[i] = d1[i] <= lim ? 1 : 0;
          const out = outside(grown, W, H);       // rongga tertutup ikut terisi
          const d2 = edt(out, W, H);              // jarak ke luar → susutkan R (lekukan dalam membulat)
          const loops = contours(d2, W, H, R * s + 0.5)
            .map((l) => ({ l, a: Math.abs(areaOf(l)) }))
            .filter((o) => o.a > 6)
            .sort((p, q) => q.a - p.a);
          const keep = [];
          loops.forEach((o) => { if (!keep.some((k) => insidePoly(o.l[0], k.l))) keep.push(o); });
          if (!keep.length) return null;
          const kids = keep.map((o) => {
            const pts = o.l.map(([x, y]) => [ox + x / s, oy + y / s]);
            let path = fitClosed(P, pts, 0.4 / s);
            if (!path) {
              path = new P.Path({ segments: pts, closed: true, insert: false });
              path.simplify(0.4 / s);
            }
            if (!path.clockwise) path.reverse();
            return path;
          });
          return kids.length === 1 ? kids[0] : new P.CompoundPath({ children: kids, insert: false });
        };
        const t = Math.max(0.01, opt.size * unit);
        const main = make(t);
        if (!main) return null;
        const edge = opt.edge ? make(t + Math.max(0.01, opt.edgeSize * unit)) : null;
        return { main, edge, nodeM: sh.nodeM };
      }

      /** Buat stiker untuk satu ikon (dipanggil di dalam Cleanup.edit). */
      function build(item) {
        strip(item);
        const res = stickerPaths(item);
        if (!res) return false;
        const { main, edge } = res;
        const sil = { nodeM: res.nodeM };

        const vb = item.viewBox;
        const doc = item.node.ownerDocument;
        const g = doc.createElementNS(SVG_NS, 'g');
        g.setAttribute('data-kd-sticker', '1');
        g.setAttribute('data-kd-vb', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
        const piece = (d, fill) => {
          const p = doc.createElementNS(SVG_NS, 'path');
          p.setAttribute('d', d);
          p.setAttribute('fill', fill);
          p.setAttribute('stroke', 'none');
          p.setAttribute('fill-rule', 'nonzero');
          return p;
        };
        if (edge) g.appendChild(piece(edge.pathData, opt.edgeColor));
        g.appendChild(piece(main.pathData, opt.color));
        item.node.insertBefore(g, item.node.firstChild);

        // Frame ikut melebar mengikuti stiker (dalam koordinat ikon)
        const b = (edge || main).bounds;
        const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
          .map(([x, y]) => new DOMPoint(x, y).matrixTransform(sil.nodeM));
        const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
        const x0 = Math.min(vb.x, ...xs), y0 = Math.min(vb.y, ...ys);
        const x1 = Math.max(vb.x + vb.w, ...xs), y1 = Math.max(vb.y + vb.h, ...ys);
        const fx = Math.floor(x0 * 1000) / 1000, fy = Math.floor(y0 * 1000) / 1000;
        item.viewBox = { x: fx, y: fy, w: Math.ceil((x1 - fx) * 1000) / 1000, h: Math.ceil((y1 - fy) * 1000) / 1000 };
        return true;
      }

      function targets() {
        const items = activeItems();
        if (opt.scope === 'one') {
          const ids = selectedIds();
          return items.filter((it) => ids.includes(it.id));
        }
        return items;
      }

      async function apply() {
        if (working) return;
        const list = targets();
        if (!list.length) {
          return View.toast(opt.scope === 'one' ? 'Klik ikon di pratinjau dulu (aktifkan "Pilih beberapa" untuk lebih dari satu), atau pilih "Semua ikon".' : 'Belum ada ikon di paket.', 'error');
        }
        if (Designer.busy() || Outline.busy() || Frame.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        working = true;
        progress = 'Memuat pustaka…';
        render();
        try {
          try { await Outline.ready(); } catch (err) { return View.toast('Gagal memuat pustaka vektor. Periksa koneksi internet lalu coba lagi.', 'error'); }
          History.label(list.length > 1 ? `Stiker ${list.length} ikon` : 'Stiker ikon');
          const done = [], failed = [];
          for (let i = 0; i < list.length; i++) {
            progress = `Membuat stiker ${i + 1}/${list.length}…`;
            render();
            await tick();
            const it = list[i];
            let ok = false;
            Cleanup.edit(it, () => {
              try { ok = build(it); } catch (err) { console.error('Stiker gagal:', err); ok = false; }
            });
            (ok ? done : failed).push(it);
          }
          Cleanup.commit(list);
          Inspect.refresh();
          if (done.length) View.toast(`Stiker dibuat untuk ${done.length} ikon${failed.length ? ` · ${failed.length} gagal` : ''}. Ctrl+Z untuk membatalkan.`);
          else View.toast('Stiker gagal dibuat — bentuk ikon tidak terbaca.', 'error');
        } finally {
          working = false;
          progress = '';
          render();
        }
      }

      function removeAll() {
        if (working) return;
        const list = targets().filter(has);
        if (!list.length) return View.toast('Tidak ada stiker untuk dilepas.', 'error');
        History.label('Lepas stiker');
        list.forEach((it) => Cleanup.edit(it, () => { strip(it); }));
        Cleanup.commit(list);
        Inspect.refresh();
        View.toast(`Stiker dilepas dari ${list.length} ikon.`);
      }

      const swatches = (list, current, key) => list.map((c) => `
        <button type="button" data-st="swatch" data-key="${key}" data-color="${c}" title="${c}" aria-label="Warna ${c}"
          class="w-6 h-6 rounded-full border ${current === c ? 'ring-2 ring-offset-1 ring-kd-brand border-white' : 'border-black/15'}" style="background:${c}"></button>`).join('');

      function render() {
        if (!box) return;
        const items = activeItems();
        const sel = items.find((it) => it.id === state.selectedId);
        const nPick = selectedIds().length;
        const nWith = targets().filter(has).length;
        const tab = (val, label) => `<button type="button" data-st="scope" data-val="${val}" aria-pressed="${opt.scope === val}"
          class="h-8 rounded-lg text-xs font-bold transition ${opt.scope === val ? 'bg-white text-kd-brand shadow-sm' : 'text-kd-muted hover:text-kd-ink'}">${label}</button>`;
        const sw = (on, act) => `<button type="button" data-st="${act}" role="switch" aria-checked="${on}" class="relative shrink-0 w-11 h-6 min-h-0 p-0 rounded-full transition-colors ${on ? 'bg-kd-brand' : 'bg-[#BFC9D9]'}" style="min-height:24px;height:24px;width:44px;">
            <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform" style="transform:translateX(${on ? 20 : 0}px)"></span></button>`;
        box.innerHTML = `
          <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-kd-surface mb-2.5" title="Latar warna di belakang ikon: sudut membulat, semua rongga terisi. Ikon diperkecil otomatis agar ukuran sel paket tetap.">
            ${tab('all', `Semua ikon (${items.length})`)}${tab('one', nPick > 1 ? `Ikon terpilih (${nPick} ikon)` : sel ? `Ikon terpilih (${state.items.indexOf(sel) + 1})` : 'Ikon terpilih')}
          </div>
          ${opt.scope === 'one' && !nPick ? '<p class="text-[11px] text-[#AA5A00] bg-[#FFF4E5] rounded-lg px-2.5 py-1.5 mb-3">Klik ikon di pratinjau untuk memilihnya. Aktifkan "Pilih beberapa" untuk memilih lebih dari satu.</p>' : ''}
          <div class="space-y-3">
            <div>
              <div class="flex items-center justify-between mb-1.5"><span class="text-xs font-bold text-kd-ink">Warna stiker</span>
                <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-kd-muted cursor-pointer">${escapeHtml(opt.color)}
                  <input type="color" data-st-in="color" value="${opt.color}" class="w-7 h-7 p-0 border border-kd-line rounded cursor-pointer bg-white"></label></div>
              <div class="flex flex-wrap gap-1.5">${swatches(SWATCH, opt.color, 'color')}</div>
            </div>
            <label class="block">
              <span class="flex items-center justify-between text-xs font-bold text-kd-ink mb-1">Ketebalan stiker <b data-st-val="size" class="text-kd-brand">${opt.size}%</b></span>
              <input type="range" data-st-in="size" min="1" max="12" step="0.5" value="${opt.size}" class="w-full accent-[#2563EB]">
            </label>
            <div class="flex items-center justify-between gap-3" title="Garis tepi di luar warna stiker, mis. putih seperti stiker cetak.">
              <span class="text-xs font-bold text-kd-ink">Pinggiran tambahan <span class="kd-info">i</span></span>
              ${sw(!!opt.edge, 'edge')}
            </div>
            ${opt.edge ? `
            <div class="pl-3 border-l-2 border-kd-line space-y-3">
              <div>
                <div class="flex items-center justify-between mb-1.5"><span class="text-xs font-bold text-kd-ink">Warna pinggiran</span>
                  <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-kd-muted cursor-pointer">${escapeHtml(opt.edgeColor)}
                    <input type="color" data-st-in="edgeColor" value="${opt.edgeColor}" class="w-7 h-7 p-0 border border-kd-line rounded cursor-pointer bg-white"></label></div>
                <div class="flex flex-wrap gap-1.5">${swatches(EDGE_SWATCH, opt.edgeColor, 'edgeColor')}</div>
              </div>
              <label class="block">
                <span class="flex items-center justify-between text-xs font-bold text-kd-ink mb-1">Ketebalan pinggiran <b data-st-val="edgeSize" class="text-kd-brand">${opt.edgeSize}%</b></span>
                <input type="range" data-st-in="edgeSize" min="0.5" max="8" step="0.5" value="${opt.edgeSize}" class="w-full accent-[#2563EB]">
              </label>
            </div>` : ''}
          </div>
          <div class="grid grid-cols-1 gap-1.5 mt-3">
            <button type="button" data-st="apply" class="${CLS.btnPrimary} !h-9 w-full" ${working ? 'disabled' : ''}>
              ${working ? `<span class="inline-block w-4 h-4 rounded-full border-2 border-white/50 border-t-white animate-spin"></span>${escapeHtml(progress)}` : `${icon('shapes', 'w-4 h-4')}${nWith ? 'Perbarui stiker' : 'Buat stiker'}`}
            </button>
            ${nWith ? `<button type="button" data-st="remove" class="${CLS.btnOutline} w-full" ${working ? 'disabled' : ''}>Lepas stiker (${nWith} ikon)</button>` : ''}
          </div>`;
      }

      function mount(el) {
        box = el;
        if (!box || box.dataset.bound) return render();
        box.dataset.bound = '1';
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-st]');
          if (!b || !box.contains(b)) return;
          const act = b.dataset.st;
          if (act === 'scope') { opt.scope = b.dataset.val === 'one' ? 'one' : 'all'; save(); render(); }
          else if (act === 'edge') { opt.edge = !opt.edge; save(); render(); }
          else if (act === 'swatch') { const c = hex(b.dataset.color); if (c) { opt[b.dataset.key === 'edgeColor' ? 'edgeColor' : 'color'] = c; save(); render(); } }
          else if (act === 'apply') apply();
          else if (act === 'remove') removeAll();
        });
        box.addEventListener('input', (e) => {
          const inp = e.target.closest('[data-st-in]');
          if (!inp) return;
          const key = inp.dataset.stIn;
          if (key === 'color' || key === 'edgeColor') { const c = hex(inp.value); if (c) opt[key] = c; }
          else {
            opt[key] = num(inp.value, opt[key]);
            const lab = box.querySelector(`[data-st-val="${key}"]`);
            if (lab) lab.textContent = `${opt[key]}%`;
          }
          save();
        });
        box.addEventListener('change', (e) => { if (e.target.closest('[data-st-in="color"], [data-st-in="edgeColor"]')) render(); });
        render();
      }

      return { mount, render, apply, removeAll, has, busy: () => working };
    })();

    /**
     * <use> di dalam <mask>/<clipPath> (pola garis dalam/luar dari Figma) yang hanya merujuk bentuk biasa
     * diganti salinan bentuk itu, supaya mask bisa dihitung seperti bentuk biasa. <use> lain dibiarkan.
     */
    const MaskUse = (() => {
      const SHAPE = 'path, rect, circle, ellipse, line, polyline, polygon';
      const SKIP_ATTR = /^(href|xlink:href|x|y|width|height|id)$/;
      const topOf = (el) => { let n = el; while (n.parentNode && n.parentNode.nodeType === 1) n = n.parentNode; return n; };
      const targetOf = (use, top) => {
        const ref = use.getAttribute('href') || use.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || use.getAttribute('xlink:href') || '';
        const m = /^#(.+)$/.exec(ref.trim());
        if (!m) return null;
        return [...top.querySelectorAll('[id]')].find((n) => n.id === m[1]) || null;
      };
      /** Ganti <use> berisi bentuk biasa di dalam `def`. `top` = akar tempat mencari id (bawaan: akar dokumen def). */
      function resolve(def, top) {
        top = top || topOf(def);
        let changed = 0;
        [...def.querySelectorAll('use')].forEach((use) => {
          const target = targetOf(use, top);
          if (!target || !target.matches(SHAPE)) return;
          const doc = use.ownerDocument;
          const g = doc.createElementNS(SVG_NS, 'g');
          [...use.attributes].forEach((a) => { if (!SKIP_ATTR.test(a.name) && a.name !== 'transform') g.setAttribute(a.name, a.value); });
          const x = parseFloat(use.getAttribute('x')) || 0, y = parseFloat(use.getAttribute('y')) || 0;
          const t = [(use.getAttribute('transform') || '').trim(), x || y ? `translate(${x} ${y})` : ''].filter(Boolean).join(' ');
          if (t) g.setAttribute('transform', t);
          const copy = target.cloneNode(true);
          copy.removeAttribute('id');
          g.appendChild(copy);
          use.replaceWith(g);
          changed++;
        });
        return changed;
      }
      return { resolve, topOf, SHAPE };
    })();

    const Flatten = (() => {
      const PAINTED = 'path, rect, circle, ellipse, line, polyline, polygon';
      const UNSUPPORTED = 'use, text, image, foreignObject';
      const REF = /url\(\s*["']?#([^"')\s]+)["']?\s*\)/;
      const CHECK = 256;          // resolusi pembanding piksel
      const MAX_DIFF = 0.004;     // maks. 0,4% piksel boleh beda (anti-alias tepi)
      let working = false;

      const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
      const refOf = (el, prop) => {
        const v = el.getAttribute(prop) || (el.style && el.style.getPropertyValue(prop)) || '';
        const m = v.match(REF);
        return m ? m[1] : null;
      };
      const dropRef = (el, prop) => { el.removeAttribute(prop); if (el.style) el.style.removeProperty(prop); };
      const inDefs = (el) => !!el.parentElement && !!el.parentElement.closest('defs, mask, clipPath, symbol, pattern, marker');
      const byId = (root, id) => [...root.querySelectorAll('[id]')].find((n) => n.id === id) || null;

      /** Ikon memakai mask / clip-path / filter? */
      function uses(node) {
        return [...node.querySelectorAll('*')].some((el) => !inDefs(el) && (refOf(el, 'mask') || refOf(el, 'clip-path') || refOf(el, 'filter')))
          || !!node.querySelector('mask, filter');
      }
      const needs = (item) => item.warnings.includes(WARN.effect);

      const paperPath = (P, d, m, rule) => {
        const p = P.PathItem.create(d);
        if (p.remove) p.remove();
        p.transform(new P.Matrix(m.a, m.b, m.c, m.d, m.e, m.f));
        p.fillRule = rule === 'evenodd' ? 'evenodd' : 'nonzero';
        if (p.reorient) p.reorient(rule !== 'evenodd', true);
        return p;
      };
      const matOf = (el) => { const t = el.transform && el.transform.baseVal.consolidate(); return t ? DOMMatrix.fromMatrix(t.matrix) : new DOMMatrix(); };

      /** Luminans warna isi mask: 1 = putih, 0 = hitam, null = abu-abu / gradient (tidak bisa). */
      function lum(cs) {
        const p = Outline.paintOf(cs.fill);
        if (!p) return 0; // tanpa isi = tidak menambah area
        if (!/^#/.test(p.paint) || p.alpha < 0.999 || num(cs.fillOpacity, 1) < 0.999 || num(cs.opacity, 1) < 0.999) return null;
        const v = [1, 3, 5].map((i) => parseInt(p.paint.slice(i, i + 2), 16));
        if (v.every((x) => x >= 250)) return 1;
        if (v.every((x) => x <= 5)) return 0;
        return null;
      }

      /** Area clip-path / mask (Paper, koordinat ikon) untuk elemen `owner`. Error berisi alasan bila tidak bisa. */
      function regionOf(P, root, toRoot, owner, kind, id) {
        const def = byId(root, id);
        if (!def) return null; // rujukan rusak: tidak berefek, cukup dibuang
        let base = toRoot.multiply(owner.getCTM());
        const unitsAttr = kind === 'clip' ? 'clipPathUnits' : 'maskContentUnits';
        if (def.getAttribute(unitsAttr) === 'objectBoundingBox') {
          const bb = owner.getBBox();
          base = base.translate(bb.x, bb.y).scale(bb.width, bb.height);
        }
        if (kind === 'mask' && (def.querySelector('linearGradient, radialGradient, filter, mask')
          || [...def.querySelectorAll('*')].some((n) => refOf(n, 'mask') || refOf(n, 'filter')))) {
          throw new Error('mask bergradasi / berefek');
        }
        if (def.querySelector(UNSUPPORTED)) throw new Error(`${kind === 'mask' ? 'mask' : 'clip'} berisi teks / gambar`);
        let area = null;
        def.querySelectorAll(PAINTED).forEach((sh) => {
          const d = Outline.geometry(sh);
          if (!d) return;
          const cs = getComputedStyle(sh);
          // Matriks: dasar × transform tiap leluhur di dalam definisi
          let m = base;
          const chain = [];
          for (let n = sh; n && n !== def; n = n.parentElement) chain.unshift(n);
          chain.forEach((n) => { m = m.multiply(matOf(n)); });
          if (kind === 'clip') {
            const p = paperPath(P, d, m, cs.clipRule);
            area = area ? area.unite(p, { insert: false }) : p;
            return;
          }
          if (Outline.paintOf(cs.stroke) && num(cs.strokeWidth) > 0) throw new Error('mask memakai garis');
          const v = lum(cs);
          if (v === null) throw new Error('mask bergradasi / abu-abu');
          const p = paperPath(P, d, m, cs.fillRule);
          if (v === 1) area = area ? area.unite(p, { insert: false }) : p;
          else if (area && Outline.paintOf(cs.fill)) area = area.subtract(p, { insert: false });
        });
        if (kind === 'mask' && def.getAttribute('maskUnits') === 'userSpaceOnUse' && def.hasAttribute('width') && def.hasAttribute('height')) {
          const r = new P.Path.Rectangle({ point: [num(def.getAttribute('x')), num(def.getAttribute('y'))], size: [num(def.getAttribute('width')), num(def.getAttribute('height'))], insert: false });
          const bm = toRoot.multiply(owner.getCTM());
          r.transform(new P.Matrix(bm.a, bm.b, bm.c, bm.d, bm.e, bm.f));
          area = area ? area.intersect(r, { insert: false }) : null;
        }
        return area || new P.Path({ insert: false }); // kosong = semua tersembunyi
      }

      /** Potong satu bentuk ke area: isi diganti hasil irisan; garis jadi bentuk isi terpisah lalu dipotong. */
      function cutShape(P, root, toRoot, sh, area) {
        const d = Outline.geometry(sh);
        const cs = getComputedStyle(sh);
        const m = toRoot.multiply(sh.getCTM());
        const inv = m.inverse();
        const toLocal = (p) => { p.transform(new P.Matrix(inv.a, inv.b, inv.c, inv.d, inv.e, inv.f)); return p.pathData; };
        const doc = sh.ownerDocument;
        const fill = Outline.paintOf(cs.fill);
        const stroke = Outline.paintOf(cs.stroke) && num(cs.strokeWidth) > 0 ? Outline.paintOf(cs.stroke) : null;
        if (!d) { sh.remove(); return; }
        const out = [];
        if (stroke) {
          if (cs.strokeDasharray && cs.strokeDasharray !== 'none') throw new Error('garis putus-putus di dalam mask — ubah garis ke fill dulu');
          const line = paperPath(P, d, m, 'nonzero');
          const k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
          const ring = window.paperjsOffset.offsetStroke(line, num(cs.strokeWidth) * k / 2, {
            join: cs.strokeLinejoin === 'round' ? 'round' : cs.strokeLinejoin === 'bevel' ? 'bevel' : 'miter',
            cap: cs.strokeLinecap === 'round' ? 'round' : 'butt', limit: num(cs.strokeMiterlimit, 4), insert: false
          });
          const cut = ring ? ring.intersect(area, { insert: false }) : null;
          if (cut && Math.abs(cut.area) > 1e-9) {
            const el = doc.createElementNS(SVG_NS, 'path');
            [...sh.attributes].forEach((a) => { if (!/^(d|x|y|width|height|rx|ry|cx|cy|r|x1|y1|x2|y2|points|id|style|mask|clip-path)$/.test(a.name)) el.setAttribute(a.name, a.value); });
            el.setAttribute('d', toLocal(cut));
            el.setAttribute('fill', stroke.paint);
            el.setAttribute('fill-opacity', String(stroke.alpha * num(cs.strokeOpacity, 1)));
            el.setAttribute('stroke', 'none');
            if (num(cs.opacity, 1) < 1) el.setAttribute('opacity', cs.opacity);
            out.push(el);
          }
        }
        let keep = null;
        if (fill && sh.localName !== 'line') {
          const body = paperPath(P, d, m, cs.fillRule);
          const cut = body.intersect(area, { insert: false });
          if (Math.abs(cut.area) > 1e-9) keep = toLocal(cut);
        }
        out.forEach((el) => sh.parentNode.insertBefore(el, sh.nextSibling));
        if (!keep) { sh.remove(); return; }
        const p = sh.localName === 'path' ? sh : (() => {
          const n = doc.createElementNS(SVG_NS, 'path');
          [...sh.attributes].forEach((a) => { if (!/^(x|y|width|height|rx|ry|cx|cy|r|x1|y1|x2|y2|points)$/.test(a.name)) n.setAttribute(a.name, a.value); });
          sh.replaceWith(n);
          return n;
        })();
        p.setAttribute('d', keep);
        if (stroke) { p.style.setProperty('stroke', 'none'); p.setAttribute('stroke', 'none'); }
        if (cs.fillRule === 'evenodd') p.setAttribute('fill-rule', 'nonzero'); // hasil irisan sudah berarah benar
      }

      /** Flatten di salinan hidup. Hasil: { root, filters } atau Error berisi alasan. */
      function flattenClone(item) {
        const P = window.paper;
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const root = document.importNode(item.node, true);
        host.appendChild(root);
        document.body.appendChild(host);
        try {
          const toRoot = DOMMatrix.fromMatrix(root.getCTM()).inverse(); // DOMMatrix: bisa dikalikan dengan matriks apa pun
          // <use> berisi bentuk biasa di dalam mask/clip (mis. garis dalam dari Figma) dibaca sebagai bentuk biasa
          root.querySelectorAll('mask, clipPath').forEach((def) => MaskUse.resolve(def, root));
          // Dari yang paling dalam dulu, supaya area luar memotong hasil yang sudah bersih
          const owners = [...root.querySelectorAll('*')].filter((el) => !inDefs(el) && el.localName !== 'mask' && el.localName !== 'clipPath'
            && (refOf(el, 'mask') || refOf(el, 'clip-path'))).reverse();
          if (refOf(root, 'mask') || refOf(root, 'clip-path')) owners.push(root);
          owners.forEach((owner) => {
            if (!owner.isConnected) return;
            ['clip-path', 'mask'].forEach((prop) => {
              const id = refOf(owner, prop);
              if (!id || !owner.getCTM()) return;
              const area = regionOf(P, root, toRoot, owner, prop === 'mask' ? 'mask' : 'clip', id);
              if (area) {
                if (owner.matches(UNSUPPORTED) || owner.querySelector(UNSUPPORTED)) throw new Error('bagian yang di-mask berisi teks / gambar');
                const shapes = owner.matches(PAINTED) ? [owner] : [...owner.querySelectorAll(PAINTED)].filter((s) => !inDefs(s));
                shapes.forEach((sh) => { if (sh.getCTM()) cutShape(P, root, toRoot, sh, area); });
              }
              dropRef(owner, prop);
            });
          });
          // Definisi mask / clip yang tidak dipakai lagi dibuang
          root.querySelectorAll('mask, clipPath').forEach((def) => {
            const used = [...root.querySelectorAll('*')].some((el) => refOf(el, 'mask') === def.id || refOf(el, 'clip-path') === def.id);
            if (!used) def.remove();
          });
          const filters = [...root.querySelectorAll('*')].filter((el) => !inDefs(el) && refOf(el, 'filter'));
          root.remove();
          return { root, filters: filters.length };
        } catch (err) {
          root.remove();
          return err instanceof Error ? err : new Error(String(err));
        } finally {
          host.remove();
        }
      }

      /** Gambar node ikon (dengan viewBox ikon) ke piksel untuk dibandingkan. */
      function pixels(node, vb) {
        const k = CHECK / Math.max(vb.w, vb.h);
        const w = Math.max(1, Math.round(vb.w * k)), h = Math.max(1, Math.round(vb.h * k));
        const doc = document.implementation.createDocument(SVG_NS, 'svg', null);
        const r = doc.documentElement;
        r.setAttribute('width', w); r.setAttribute('height', h);
        r.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
        r.appendChild(doc.importNode(node, true));
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' }));
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            try {
              const c = document.createElement('canvas');
              c.width = w; c.height = h;
              const ctx = c.getContext('2d', { willReadFrequently: true });
              ctx.drawImage(img, 0, 0, w, h);
              resolve(ctx.getImageData(0, 0, w, h).data);
            } catch (err) { resolve(null); } finally { URL.revokeObjectURL(url); }
          };
          img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
          img.src = url;
        });
      }

      /** Bagian piksel yang berbeda jelas (0..1); null = tidak bisa dibandingkan. */
      async function difference(a, b, vb) {
        const [pa, pb] = await Promise.all([pixels(a, vb), pixels(b, vb)]);
        if (!pa || !pb || pa.length !== pb.length) return null;
        let diff = 0, ink = 0;
        for (let i = 0; i < pa.length; i += 4) {
          const on = pa[i + 3] > 8 || pb[i + 3] > 8;
          if (!on) continue;
          ink++;
          const da = Math.abs(pa[i + 3] - pb[i + 3]);
          const dc = Math.max(Math.abs(pa[i] - pb[i]), Math.abs(pa[i + 1] - pb[i + 1]), Math.abs(pa[i + 2] - pb[i + 2]));
          if (da > 96 || (pa[i + 3] > 200 && pb[i + 3] > 200 && dc > 96)) diff++;
        }
        return ink ? diff / ink : 0;
      }

      /** Buang semua efek filter (bayangan, blur, dll.). */
      function dropFilters(root) {
        root.querySelectorAll('*').forEach((el) => { if (refOf(el, 'filter')) dropRef(el, 'filter'); });
        if (refOf(root, 'filter')) dropRef(root, 'filter');
        root.querySelectorAll('filter').forEach((f) => f.remove());
      }

      /** id = satu ikon; tanpa id = semua ikon yang memakai mask / filter. */
      async function fix(id) {
        if (working) return;
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : needs(it)));
        if (!targets.length) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        working = true;
        try {
          try { await Outline.ready(); } catch (err) { return View.toast('Alat Flatten gagal dimuat. Periksa koneksi internet lalu coba lagi.', 'error'); }
          const done = [], failed = [];
          let filterItems = [];
          for (const it of targets) {
            Colors.forget(it); // bandingkan & kerjakan di warna asli
            const res = flattenClone(it);
            if (res instanceof Error) { failed.push({ it, why: res.message }); continue; }
            const diff = await difference(it.node, res.root, it.viewBox);
            if (diff === null || diff > MAX_DIFF) {
              failed.push({ it, why: diff === null ? 'hasil tidak bisa diperiksa' : `hasil berbeda ${Math.round(diff * 1000) / 10}% dari aslinya` });
              continue;
            }
            done.push({ it, root: res.root });
            if (res.filters) filterItems.push(state.items.indexOf(it) + 1);
          }
          if (filterItems.length && !window.confirm(`Ikon ${filterItems.join(', ')} memakai efek filter (bayangan / blur) yang tidak bisa dijadikan vektor.\nHapus efeknya? Tampilan ikon akan berubah (bayangan / blur hilang).`)) filterItems = [];
          if (done.length) {
            History.label('Flatten mask');
            done.forEach(({ it, root }) => {
              if (filterItems.includes(state.items.indexOf(it) + 1)) dropFilters(root);
              Cleanup.edit(it, () => {
                const node = it.node.ownerDocument.importNode(root, true);
                [...it.node.attributes].forEach((a) => it.node.removeAttribute(a.name));
                [...node.attributes].forEach((a) => it.node.setAttribute(a.name, a.value));
                it.node.replaceChildren(...node.childNodes);
                if (!uses(it.node)) it.warnings = it.warnings.filter((w) => w !== WARN.effect);
              });
            });
            Cleanup.commit(done.map((x) => x.it));
            Inspect.refresh();
          } else {
            App.refresh();
          }
          const left = done.filter(({ it }) => needs(it)).length;
          const msg = [];
          if (done.length) msg.push(`${done.length} ikon di-flatten${left ? ` (${left} masih punya efek filter)` : ''}.`);
          if (failed.length) msg.push(failed.map(({ it, why }) => `Ikon ${state.items.indexOf(it) + 1}: ${why}`).join(' · '));
          View.toast(msg.join(' '), failed.length && !done.length ? 'error' : undefined);
        } finally {
          working = false;
        }
      }

      const button = (id, label = 'Flatten') => `<button type="button" data-action="flat-fix" ${id ? `data-id="${id}"` : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap"
        title="Ubah mask / clip jadi bentuk biasa (seperti Flatten di Figma); tampilan tetap sama">${icon('shapes', 'w-3.5 h-3.5')}${label}</button>`;

      return { fix, needs, button, busy: () => working };
    })();

    /* =====================================================================
     * 8j. GARIS → FILL — bentuk yang masih memakai stroke (garis belum di-
     *     "outline") dideteksi otomatis, lalu diubah jadi bentuk berisi
     *     (seperti "Outline Stroke" di Illustrator). Warna, tebal, ujung &
     *     sudut garis dipertahankan. Pustaka Paper.js + paperjs-offset baru
     *     dimuat saat tombol pertama kali diklik. Bisa diurungkan (Ctrl+Z).
     * ===================================================================== */
    const Outline = (() => {
      const LIBS = [
        ['paper', 'https://cdnjs.cloudflare.com/ajax/libs/paper.js/0.12.18/paper-core.min.js'],
        ['paperjsOffset', 'https://cdn.jsdelivr.net/npm/paperjs-offset@2.2.2/dist/index.umd.min.js']
      ];
      const COPY = ['transform', 'opacity', 'clip-path', 'mask', 'filter', 'visibility', 'display', 'shape-rendering', 'id'];
      let loading = null;
      let scope = null;
      let working = false;

      function loadScript(src) {
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = resolve;
          s.onerror = () => reject(new Error(`Gagal memuat ${src}`));
          document.head.appendChild(s);
        });
      }

      /** Muat Paper.js + paperjs-offset sekali saja (berurutan: offset butuh paper). */
      function ready() {
        if (scope) return Promise.resolve();
        if (!loading) {
          loading = LIBS.reduce((p, [name, src]) => p.then(() => (window[name] ? null : loadScript(src))), Promise.resolve())
            .then(() => {
              if (!window.paper || !window.paperjsOffset || !window.paperjsOffset.offsetStroke) throw new Error('Pustaka konversi tidak lengkap');
              scope = window.paper;
              if (!scope.project) scope.setup(new scope.Size(1, 1));
            })
            .catch((err) => { loading = null; throw err; });
        }
        return loading;
      }

      /** "rgb(1,2,3)" / "rgba(1,2,3,.5)" → { hex, alpha }; url(#id) dipertahankan; selain itu null. */
      function paintOf(value) {
        const v = String(value || '').trim();
        if (!v || v === 'none') return null;
        if (/^url\(/i.test(v)) {
          const id = v.match(/#([^"')\s]+)/);
          return id ? { paint: `url(#${id[1]})`, alpha: 1 } : null;
        }
        const m = v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+)(%?))?\s*\)$/i);
        if (!m) return null;
        const alpha = m[4] === undefined ? 1 : parseFloat(m[4]) / (m[5] ? 100 : 1);
        if (!(alpha > 0)) return null;
        return { paint: '#' + [m[1], m[2], m[3]].map((x) => Math.round(Number(x)).toString(16).padStart(2, '0')).join(''), alpha };
      }

      const num = (s) => { const n = parseFloat(s); return Number.isFinite(n) ? n : 0; };

      /**
       * Daftar bentuk yang masih bergaris: [{ index, width, cap, join, limit, paint, alpha, dash, dashOffset,
       * fill, strokeFirst, opacity, marker }]. index = urutan bentuk (sama dengan Cleanup.shapesOf).
       */
      function scan(item) {
        if (item.strokes && item.strokesFor === item.text) return item.strokes;
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        const found = [];
        try {
          Cleanup.shapesOf(clone).forEach((el, index) => {
            const cs = getComputedStyle(el);
            // (wadah pengukur sengaja disembunyikan, jadi yang dicek hanya atribut bentuk itu sendiri)
            if (cs.display === 'none' || el.getAttribute('visibility') === 'hidden') return;
            // Lapisan "di belakang": garisnya digambar oleh salinan di lapisan paling bawah
            const token = el.getAttribute('data-kd-back');
            const backEl = token ? clone.querySelector(`[data-kd-backof="${token}"]`) : null;
            const ss = backEl ? getComputedStyle(backEl) : cs;
            const stroke = paintOf(ss.stroke);
            let width = num(ss.strokeWidth);
            const alpha = stroke ? stroke.alpha * (ss.strokeOpacity === '' ? 1 : num(ss.strokeOpacity)) : 0;
            if (!stroke || !(width > 0) || !(alpha > 0)) return;
            if (ss.vectorEffect === 'non-scaling-stroke') {
              const m = (backEl || el).getCTM();
              const k = m ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) : 1;
              if (k > 0) width /= k;
            }
            const fill = paintOf(cs.fill);
            const pos = el.getAttribute('data-kd-pos') || 'center';
            let area = el.localName !== 'line';
            if (area) { try { const b = el.getBBox(); area = b.width > 0 && b.height > 0; } catch (e) { area = true; } }
            const po = String(cs.paintOrder || 'normal');
            const si = po.indexOf('stroke');
            const fi = po.indexOf('fill');
            const dash = ss.strokeDasharray && ss.strokeDasharray !== 'none'
              ? ss.strokeDasharray.split(/[\s,]+/).map(num).filter((x) => x >= 0) : [];
            found.push({
              index,
              width,                                   // tebal yang digambar
              shown: pos === 'center' ? width : width / 2, // tebal seperti di Figma (posisi dalam/luar = 2× lalu dipotong)
              pos,
              layer: backEl ? 'back' : 'front',
              fillRule: cs.fillRule === 'evenodd' ? 'evenodd' : 'nonzero',
              cap: ss.strokeLinecap || 'butt',
              join: ss.strokeLinejoin || 'miter',
              limit: num(ss.strokeMiterlimit) || 4,
              paint: stroke.paint,
              alpha,
              dash: dash.reduce((a, b) => a + b, 0) > 0 ? dash : null,
              dashOffset: num(ss.strokeDashoffset),
              // Isi dianggap ada hanya jika bentuknya punya luas (garis lurus / titik tidak punya isi)
              fill: !!(area && fill && num(cs.fillOpacity === '' ? 1 : cs.fillOpacity) > 0),
              strokeFirst: po !== 'normal' && si >= 0 && (fi < 0 || si < fi),
              opacity: cs.opacity === '' ? 1 : num(cs.opacity),
              marker: [cs.markerStart, cs.markerMid, cs.markerEnd].some((m) => m && m !== 'none')
            });
          });
        } finally {
          host.remove();
        }
        item.strokes = found;
        item.strokesFor = item.text;
        return found;
      }

      /** Jumlah bentuk bergaris yang bisa diubah (yang memakai marker/panah dihitung terpisah). */
      const count = (item) => scan(item).filter((s) => !s.marker).length;
      const markers = (item) => scan(item).filter((s) => s.marker).length;

      /** Geometri bentuk dasar → data path (koordinat lokal bentuk). */
      function geometry(el) {
        const len = (name) => (el[name] && el[name].baseVal ? el[name].baseVal.value : 0);
        const has = (name) => el.hasAttribute(name);
        const f = (n) => round(n, 6);
        switch (el.localName) {
          case 'path': return el.getAttribute('d') || '';
          case 'rect': {
            const x = len('x'), y = len('y'), w = len('width'), h = len('height');
            if (!(w > 0) || !(h > 0)) return '';
            let rx = has('rx') ? len('rx') : has('ry') ? len('ry') : 0;
            let ry = has('ry') ? len('ry') : has('rx') ? len('rx') : 0;
            rx = Math.min(Math.max(rx, 0), w / 2);
            ry = Math.min(Math.max(ry, 0), h / 2);
            if (!(rx > 0) || !(ry > 0)) return `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
            return `M${f(x + rx)} ${f(y)}H${f(x + w - rx)}A${f(rx)} ${f(ry)} 0 0 1 ${f(x + w)} ${f(y + ry)}V${f(y + h - ry)}`
              + `A${f(rx)} ${f(ry)} 0 0 1 ${f(x + w - rx)} ${f(y + h)}H${f(x + rx)}A${f(rx)} ${f(ry)} 0 0 1 ${f(x)} ${f(y + h - ry)}`
              + `V${f(y + ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(x + rx)} ${f(y)}Z`;
          }
          case 'circle': case 'ellipse': {
            const cx = len('cx'), cy = len('cy');
            const rx = el.localName === 'circle' ? len('r') : len('rx');
            const ry = el.localName === 'circle' ? len('r') : len('ry');
            if (!(rx > 0) || !(ry > 0)) return '';
            return `M${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 0 1 ${f(cx)} ${f(cy + ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(cx - rx)} ${f(cy)}`
              + `A${f(rx)} ${f(ry)} 0 0 1 ${f(cx)} ${f(cy - ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(cy)}Z`;
          }
          case 'line': return `M${f(len('x1'))} ${f(len('y1'))}L${f(len('x2'))} ${f(len('y2'))}`;
          default: {
            const pts = el.points ? [...el.points] : [];
            if (!pts.length) return '';
            return pts.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('') + (el.localName === 'polygon' ? 'Z' : '');
          }
        }
      }

      /** Path tertutup dibuka di titik awalnya (bentuknya tetap sama) supaya bisa dipotong per garis putus. */
      function opened(path) {
        const P = scope;
        const c = path.clone({ insert: false });
        if (!c.closed) return c;
        const first = c.firstSegment;
        c.closed = false;
        c.add(new P.Segment(first.point.clone(), first.handleIn.clone(), new P.Point(0, 0)));
        first.handleIn = new P.Point(0, 0);
        return c;
      }

      /** Potong path jadi potongan garis putus-putus; titik nol-panjang dikembalikan terpisah. */
      function dashed(path, dash, offset, dots) {
        const list = dash.length % 2 ? dash.concat(dash) : dash;
        const total = list.reduce((a, b) => a + b, 0);
        const base = opened(path);
        const L = base.length;
        const out = [];
        let pos = -(((offset % total) + total) % total);
        let i = 0;
        while (pos < L && out.length + dots.length < 4000) {
          const len = list[i % list.length];
          if (i % 2 === 0 && pos + len >= 0) {
            const a = Math.max(0, pos), b = Math.min(L, pos + len);
            if (b - a > 1e-6) {
              let piece = base.clone({ insert: false });
              if (b < L - 1e-6) piece.splitAt(b);
              if (a > 1e-6) piece = piece.splitAt(a) || piece;
              out.push(piece);
            } else if (b >= a) {
              const loc = base.getLocationAt(a);
              if (loc) dots.push({ point: loc.point, tangent: base.getTangentAt(a) });
            }
          }
          pos += len;
          i++;
        }
        return out;
      }

      /** Ujung kotak (square) = garis diperpanjang setengah tebal lalu dipotong rata. */
      function extend(path, half) {
        const P = scope;
        if (path.closed || path.segments.length < 2 || !(path.length > 0)) return;
        const t0 = path.getTangentAt(0), t1 = path.getTangentAt(path.length);
        if (!t0 || !t1) return;
        path.firstSegment.handleIn = new P.Point(0, 0);
        path.lastSegment.handleOut = new P.Point(0, 0);
        path.insert(0, new P.Segment(path.firstSegment.point.subtract(t0.normalize(half))));
        path.add(new P.Segment(path.lastSegment.point.add(t1.normalize(half))));
      }

      /** Titik (subpath tanpa panjang) dengan ujung bulat/kotak tetap tampil sebagai titik. */
      function dotShape(dot, s) {
        const P = scope;
        const half = s.width / 2;
        if (s.cap === 'round') return new P.Path.Circle({ center: dot.point, radius: half, insert: false });
        if (s.cap !== 'square') return null;
        const sq = new P.Path.Rectangle({ point: dot.point.subtract(half), size: [s.width, s.width], insert: false });
        if (dot.tangent && dot.tangent.length) sq.rotate(dot.tangent.angle, dot.point);
        return sq;
      }

      /*
       * Cara cadangan Garis → fill: garis dipecah jadi potongan lurus pendek, tiap potongan diberi tebal
       * (persegi panjang), sudut diberi bulatan / runcing / potong sesuai garis aslinya, lalu semuanya disatukan.
       * Lebih lambat, tapi tidak gagal di sudut yang lebih kecil dari tebal garis (mis. stiker "garis dalam" Figma).
       */
      function polyStroke(lines, s, half) {
        const P = scope;
        const pieces = [];
        const tol = Math.max(half / 40, 1e-3);
        const join = s.join === 'round' || s.join === 'arcs' ? 'round' : s.join === 'bevel' ? 'bevel' : 'miter';
        const circle = (c) => new P.Path.Circle({ center: c, radius: half, insert: false });
        const poly = (pts) => new P.Path({ segments: pts, closed: true, insert: false });
        for (const line of lines) {
          if (!(line.length > 1e-6)) continue;
          const f = line.clone({ insert: false });
          f.flatten(tol);
          const raw = f.segments.map((sg) => sg.point.clone());
          const pts = raw.filter((q, i) => i === 0 || q.getDistance(raw[i - 1]) > 1e-7);
          const closed = line.closed;
          if (closed && pts.length > 2 && pts[0].getDistance(pts[pts.length - 1]) < 1e-7) pts.pop();
          const n = pts.length;
          if (n < 2) continue;
          const segN = closed ? n : n - 1;
          const nrm = [];
          for (let i = 0; i < segN; i++) {
            const a = pts[i], b = pts[(i + 1) % n];
            const dir = b.subtract(a);
            const u = new P.Point(-dir.y, dir.x).normalize(half);
            nrm.push(u);
            pieces.push(poly([a.add(u), b.add(u), b.subtract(u), a.subtract(u)]));
          }
          for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
            const at = pts[i];
            if (join === 'round') { pieces.push(circle(at)); continue; }
            const u1 = nrm[(i - 1 + segN) % segN], u2 = nrm[i % segN];
            const d1 = new P.Point(u1.y, -u1.x), d2 = new P.Point(u2.y, -u2.x);
            const cross = d1.x * d2.y - d1.y * d2.x;
            if (Math.abs(cross) < 1e-12 * half * half && d1.dot(d2) > 0) continue;
            const o = cross > 0 ? -1 : 1; // sisi luar belokan
            const a1 = at.add(u1.multiply(o)), a2 = at.add(u2.multiply(o));
            const cosA = Math.max(-1, Math.min(1, u1.dot(u2) / (half * half)));
            const c2 = Math.sqrt((1 + cosA) / 2);
            if (join === 'miter' && c2 > 1e-9 && 1 / c2 <= (s.limit || 4)) {
              pieces.push(poly([at, a1, at.add(u1.add(u2).normalize(half / c2).multiply(o)), a2]));
            } else {
              pieces.push(poly([at, a1, a2]));
            }
          }
          if (!closed && s.cap === 'round') { pieces.push(circle(pts[0])); pieces.push(circle(pts[n - 1])); }
        }
        if (!pieces.length || pieces.length > 4000) return null;
        let list = pieces;
        while (list.length > 1) {
          const next = [];
          for (let i = 0; i < list.length; i += 2) next.push(i + 1 < list.length ? list[i].unite(list[i + 1], { insert: false }) : list[i]);
          list = next;
        }
        return list[0];
      }

      const MISS = 0.06; // batas selisih hasil vs garis asli (6% luas garis)
      let probeHost = null;
      let maskArea = null; // area mask sederhana terakhir (dipakai saat mencocokkan hasil)

      /**
       * Selisih hasil Garis → fill dibanding garis aslinya yang digambar browser. Titik diambil di sepanjang garis:
       * di dalam tebal garis dan di luarnya (kiri & kanan), pita tepi garis dilewati agar selisih pembulatan kecil
       * tidak dihitung. Tiap titik dicek "di dalam garis asli?" vs "di dalam hasil?". 0 = sama; 0.2 = meleset 20%.
       */
      function mismatch(d, s, outD, area) {
        const P = scope;
        if (typeof SVGGeometryElement === 'undefined' || !SVGGeometryElement.prototype.isPointInStroke) return 0;
        if (!probeHost || !probeHost.isConnected) {
          probeHost = document.createElementNS(SVG_NS, 'svg');
          probeHost.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none');
          document.body.appendChild(probeHost);
        }
        const ref = document.createElementNS(SVG_NS, 'path');
        const attrs = {
          d, fill: '#000', 'fill-rule': s.fillRule || 'nonzero', stroke: '#000', 'stroke-width': s.width,
          'stroke-linecap': s.cap || 'butt', 'stroke-linejoin': s.join || 'miter', 'stroke-miterlimit': s.limit || 4
        };
        Object.entries(attrs).forEach(([k, val]) => ref.setAttribute(k, val));
        probeHost.appendChild(ref);
        try {
          P.activate();
          const cand = P.PathItem.create(outD);
          if (cand.remove) cand.remove();
          cand.fillRule = 'nonzero';
          const L = ref.getTotalLength();
          const half = s.width / 2;
          if (!(L > 0) || !(half > 0)) return 0;
          const n = Math.max(24, Math.min(600, Math.ceil(L / (half * 0.8))));
          const eps = Math.min(L / n, half) * 0.25;
          const OFFS = [0.35, -0.35, 0.7, -0.7, 1.45, -1.45, 2.1, -2.1]; // garis tengah dilewati (= tepi bentuk pada garis dalam / luar)
          const side = s.fill && (s.pos === 'inside' || s.pos === 'outside') ? s.pos : null;
          const pt = new DOMPoint(0, 0);
          let inRef = 0, bad = 0;
          for (let k = 0; k < n; k++) {
            const t = (k + 0.5) * L / n;
            const p0 = ref.getPointAtLength(t);
            const a = ref.getPointAtLength(Math.max(0, t - eps)), b = ref.getPointAtLength(Math.min(L, t + eps));
            let tx = b.x - a.x, ty = b.y - a.y;
            const tl = Math.hypot(tx, ty);
            if (!(tl > 0)) continue;
            tx /= tl; ty /= tl;
            for (const o of OFFS) {
              const x = p0.x - ty * o * half, y = p0.y + tx * o * half;
              pt.x = x; pt.y = y;
              let r = ref.isPointInStroke(pt);
              if (r && side) { const f = ref.isPointInFill(pt); r = side === 'inside' ? f : !f; }
              const q = new P.Point(x, y);
              if (r && area) r = area.contains(q);
              const c = cand.contains(q);
              if (r) inRef++;
              if (r !== c) bad++;
            }
          }
          return inRef ? bad / inRef : (bad ? 1 : 0);
        } finally {
          ref.remove();
        }
      }

      /** Data path garis → data path bentuk berisi (koordinat lokal yang sama). poly = cara cadangan (potongan lurus). */
      function outlineD(d, s, poly) {
        const P = scope;
        P.activate();
        const src = P.PathItem.create(d);
        if (src.remove) src.remove();
        const kids = (src.children ? src.children.slice() : [src]).filter((p) => p.segments && p.segments.length);
        const half = s.width / 2;
        const lines = [];
        const dots = [];
        kids.forEach((p) => {
          if (!(p.length > 1e-6)) {
            if (p.segments.length) dots.push({ point: p.firstSegment.point, tangent: null });
            return;
          }
          (s.dash ? dashed(p, s.dash, s.dashOffset, dots) : [p.clone({ insert: false })]).forEach((piece) => lines.push(piece));
        });
        // Handle di luar ujung path terbuka tidak tampil di SVG, tapi mengacaukan offset — dinolkan
        lines.forEach((p) => {
          if (p.closed) return;
          p.firstSegment.handleIn = new P.Point(0, 0);
          p.lastSegment.handleOut = new P.Point(0, 0);
        });
        if (s.cap === 'square') lines.forEach((p) => extend(p, half));
        const shapes = [];
        if (lines.length) {
          const group = lines.length === 1 ? lines[0] : new P.CompoundPath({ children: lines, insert: false });
          const join = s.join === 'round' ? 'round' : s.join === 'bevel' ? 'bevel' : 'miter';
          const res = poly ? polyStroke(lines, s, half) : window.paperjsOffset.offsetStroke(group, half, {
            join, cap: s.cap === 'round' ? 'round' : 'butt', limit: s.limit, insert: false
          });
          if (res) shapes.push(res);
        }
        dots.forEach((dot) => { const sh = dotShape(dot, s); if (sh) shapes.push(sh); });
        if (!shapes.length) return '';
        let out = shapes[0];
        for (let i = 1; i < shapes.length; i++) out = out.unite(shapes[i], { insert: false });
        // Posisi dalam = garis ∩ bentuk; luar = garis − bentuk (hanya bentuk yang punya isi)
        if (s.fill && (s.pos === 'inside' || s.pos === 'outside')) {
          const body = P.PathItem.create(d);
          if (body.remove) body.remove();
          body.fillRule = s.fillRule;
          out = s.pos === 'inside' ? out.intersect(body, { insert: false }) : out.subtract(body, { insert: false });
        }
        // Buang serpihan sangat kecil hasil perhitungan offset (bisa jadi titik anchor liar)
        const eps = Math.max(1e-3, s.width * 0.05);
        (out.children ? out.children.slice() : [out]).forEach((k) => {
          const b = k.bounds;
          if ((b.width < eps && b.height < eps) || Math.abs(k.area) < eps * eps) {
            if (k === out) out = null;
            else k.remove();
          }
        });
        if (!out) return '';
        const data = out.getPathData(null, 4);
        return /[0-9]/.test(data) ? data : '';
      }

      /**
       * Mask sederhana milik elemen bergaris (hanya bentuk putih/hitam polos, mis. garis dalam/luar dari Figma):
       * hasil garis langsung dipotong mask agar bagian tersembunyi tidak ikut jadi bentuk. null = biarkan seperti biasa.
       */
      function applySimpleMask(el, d) {
        const v = el.getAttribute('mask') || (el.style && el.style.getPropertyValue('mask')) || '';
        const m = /url\(\s*["']?#([^"')\s]+)["']?\s*\)/.exec(v);
        if (!m) return null;
        const top = MaskUse.topOf(el);
        const def = [...top.querySelectorAll('mask[id]')].find((n) => n.id === m[1]);
        if (!def || def.getAttribute('maskContentUnits') === 'objectBoundingBox') return null;
        const work = def.cloneNode(true);
        MaskUse.resolve(work, top);
        const kids = [...work.querySelectorAll('*')];
        if (kids.some((n) => !(n.localName === 'g' || n.matches(MaskUse.SHAPE)))) return null;
        const attr = (n, name) => (n.style && n.style.getPropertyValue(name)) || n.getAttribute(name);
        const inherit = (n, name) => { for (let k = n; k && k !== work.parentNode; k = k.parentNode) { const a = k.nodeType === 1 && attr(k, name); if (a) return a.trim().toLowerCase(); } return null; };
        const WHITE = /^(white|#fff|#ffffff|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))$/;
        const BLACK = /^(black|#000|#000000|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))$/;
        const P = scope;
        P.activate();
        let area = null;
        for (const sh of kids.filter((n) => n.matches(MaskUse.SHAPE))) {
          for (let k = sh; k && k !== work.parentNode; k = k.parentNode) {
            if (k.nodeType !== 1) continue;
            const o = attr(k, 'opacity'), fo = attr(k, 'fill-opacity');
            if ((o && parseFloat(o) < 0.999) || (fo && parseFloat(fo) < 0.999)) return null;
            if (attr(k, 'mask') || attr(k, 'filter') || attr(k, 'clip-path')) return null;
          }
          const stroke = inherit(sh, 'stroke');
          if (stroke && stroke !== 'none') return null;
          const fill = inherit(sh, 'fill') || 'black';
          if (fill === 'none') continue;
          const white = WHITE.test(fill);
          if (!white && !BLACK.test(fill)) return null;
          const gd = geometry(sh);
          if (!gd) continue;
          let mat = new DOMMatrix();
          const chain = [];
          for (let k = sh; k && k !== work; k = k.parentNode) chain.unshift(k);
          chain.forEach((k) => { const t = k.transform && k.transform.baseVal.consolidate(); if (t) mat = mat.multiply(DOMMatrix.fromMatrix(t.matrix)); });
          const path = P.PathItem.create(gd);
          if (path.remove) path.remove();
          path.transform(new P.Matrix(mat.a, mat.b, mat.c, mat.d, mat.e, mat.f));
          const rule = inherit(sh, 'fill-rule') === 'evenodd' ? 'evenodd' : 'nonzero';
          path.fillRule = rule;
          if (path.reorient) path.reorient(rule !== 'evenodd', true);
          if (white) area = area ? area.unite(path, { insert: false }) : path;
          else if (area) area = area.subtract(path, { insert: false });
        }
        if (!area) return null;
        const line = P.PathItem.create(d);
        if (line.remove) line.remove();
        line.fillRule = 'nonzero';
        maskArea = area;
        const cut = line.intersect(area, { insert: false });
        if (!cut || Math.abs(cut.area) < 1e-9) return null;
        const data = cut.getPathData(null, 4);
        return /[0-9]/.test(data) ? data : null;
      }

      /** Ganti satu bentuk bergaris: garis jadi path berisi; isi asli (jika ada) tetap, garisnya dimatikan. */
      function convertEl(el, s) {
        const geo = geometry(el);
        // Hasil dicocokkan dengan garis aslinya; meleset → dihitung ulang dengan cara cadangan; tetap meleset → bentuk dilewati (garis dibiarkan)
        const attempt = (poly) => {
          let dd = '';
          try { dd = outlineD(geo, s, poly); } catch (err) { return null; }
          if (!dd) return null;
          maskArea = null;
          let mk = null;
          try { mk = applySimpleMask(el, dd); } catch (err) { mk = null; }
          const unresolved = !mk && !!(el.getAttribute('mask') || (el.style && el.style.getPropertyValue('mask')));
          let bad = 0;
          if (!unresolved && !s.dash) { try { bad = mismatch(geo, s, mk || dd, mk ? maskArea : null); } catch (err) { bad = 0; } }
          return { d: dd, masked: mk, bad };
        };
        let res = attempt(false);
        if (!res || res.bad > MISS) {
          const alt = attempt(true);
          if (alt && (!res || alt.bad < res.bad)) res = alt;
        }
        if (!res || res.bad > MISS) return false;
        const d = res.d;
        const shape = el.ownerDocument.createElementNS(SVG_NS, 'path');
        const ownClip = el.getAttribute('data-kd-clip');
        COPY.forEach((a) => { if (el.hasAttribute(a) && !(a === 'id' && s.fill) && !(a === 'clip-path' && ownClip)) shape.setAttribute(a, el.getAttribute(a)); });
        if (ownClip && el.getAttribute('data-kd-clip-prev')) shape.setAttribute('clip-path', el.getAttribute('data-kd-clip-prev'));
        const masked = res.masked;
        shape.setAttribute('d', masked || d);
        if (masked) { shape.removeAttribute('mask'); shape.style.removeProperty('mask'); }
        // Style inline (tanpa !important) mengalahkan aturan class di file, tapi mode Outline tetap bisa menimpanya
        shape.style.setProperty('fill', s.paint);
        if (s.alpha < 1) shape.style.setProperty('fill-opacity', String(round(s.alpha, 4)));
        shape.style.setProperty('fill-rule', 'nonzero');
        shape.style.setProperty('stroke', 'none');
        if (!el.hasAttribute('opacity') && s.opacity < 1) shape.style.setProperty('opacity', String(round(s.opacity, 4)));
        const back = StrokeEdit.backOf(el);
        StrokeEdit.clearPos(null, el); // posisi dalam/luar sudah jadi bentuk; buang clip-path & paint-order bantu
        if (back) {
          // Lapisan belakang: bentuk garis menggantikan salinannya (di bawah semua isi)
          const t = back.getAttribute('transform');
          if (t) shape.setAttribute('transform', t);
          else shape.removeAttribute('transform');
          shape.removeAttribute('id');
          const group = back.parentNode;
          group.parentNode.insertBefore(shape, group);
          back.remove();
          if (!group.firstElementChild) group.remove();
          el.removeAttribute('data-kd-back');
          el.removeAttribute('data-kd-layer');
          el.style.setProperty('stroke', 'none');
          return true;
        }
        if (s.fill) {
          el.style.setProperty('stroke', 'none');
          el.parentNode.insertBefore(shape, s.strokeFirst ? el : el.nextSibling);
        } else {
          el.replaceWith(shape);
        }
        return true;
      }

      /** id = satu ikon; tanpa id = semua ikon yang masih bergaris. */
      async function fix(id, only) {
        const pick = (s) => !s.marker && (!only || only.includes(s.index));
        const targets = state.items.filter((it) => (id ? String(it.id) === String(id) : count(it) > 0));
        if (!targets.length || working) return;
        if (Designer.busy()) return View.toast('Tunggu pengiriman ke Drive selesai.', 'error');
        working = true;
        render();
        try {
          if (!scope) View.toast('Menyiapkan alat konversi garis…');
          await ready();
        } catch (err) {
          working = false;
          render();
          return View.toast('Alat konversi garis gagal dimuat. Periksa koneksi internet lalu coba lagi.', 'error');
        }
        let done = 0, failed = 0;
        const changed = [];
        History.label(only ? 'Garis → fill (bagian terpilih)' : 'Garis → fill');
        targets.forEach((it) => {
          if (!scan(it).some(pick)) return;
          Cleanup.edit(it, () => {
            // Dihitung ulang di warna asli (perubahan warna diterapkan lagi sesudahnya)
            it.strokes = undefined;
            const list = scan(it).filter(pick);
            const els = Cleanup.shapesOf(it.node);
            list.forEach((s) => {
              try {
                if (els[s.index] && convertEl(els[s.index], s)) done++;
                else failed++;
              } catch (err) {
                failed++;
                console.warn('Garis → fill gagal:', err);
              }
            });
          });
          changed.push(it);
        });
        working = false;
        if (!changed.length) return render();
        Cleanup.commit(changed);
        Inspect.refresh();
        const where = changed.length > 1 ? `di ${changed.length} ikon` : `di ikon ${state.items.indexOf(changed[0]) + 1}`;
        View.toast(failed
          ? `${done} garis diubah jadi fill ${where}; ${failed} bentuk dilewati karena hasilnya tidak akurat (garisnya dibiarkan) — periksa di Periksa detail.`
          : `${done} garis diubah jadi fill ${where}. Ctrl+Z / tombol Urungkan untuk membatalkan.`, failed ? 'error' : undefined);
      }

      const busy = () => working;

      /** Tombol diperbarui saat konversi berjalan (cegah klik ganda). */
      function render() {
        document.querySelectorAll('[data-action="stroke-fix"], [data-ins="stroke"]').forEach((b) => {
          b.disabled = working;
          b.classList.toggle('opacity-50', working);
        });
      }

      const button = (id, label = 'Ubah ke fill') => `<button type="button" data-action="stroke-fix" ${id ? `data-id="${id}"` : ''} ${working ? 'disabled' : ''}
        class="shrink-0 ml-auto inline-flex items-center gap-1 h-6 px-2 rounded-md border border-[#FFB766] bg-white text-[11px] font-bold text-[#AA5A00] hover:bg-[#FFE7C7] whitespace-nowrap ${working ? 'opacity-50' : ''}"
        title="Ubah garis (stroke) jadi bentuk berisi (fill); warna & tebal tetap sama">${icon('outline', 'w-3.5 h-3.5')}${label}</button>`;

      const note = (n, m = 0) => [
        n ? `masih memakai garis (stroke) di ${n} bentuk — belum di-outline ke fill` : '',
        m ? `${n ? '' : 'punya '}${m} garis berpanah (marker) yang tidak bisa diubah otomatis — ubah ke fill di aplikasi desain` : ''
      ].filter(Boolean).join('; ');

      return { scan, count, markers, fix, busy, button, note, render, paintOf, geometry, ready };
    })();

    /* =====================================================================
     * 8k. EDIT GARIS — ubah tebal, warna, posisi (tengah/dalam/luar), gaya
     *     (solid/putus-putus/titik), ujung & sudut garis seperti panel Stroke
     *     di Figma. Massal (tab "Garis (stroke)" di samping tab Warna ikon)
     *     atau hanya garis yang diklik (panel "Garis" di Periksa detail).
     *     Posisi dalam = garis 2× tebal dipotong bentuknya sendiri (clip-path);
     *     luar = garis 2× tebal digambar di belakang isi (paint-order).
     *     Hanya untuk bentuk yang punya isi (fill) + garis. Bisa diurungkan.
     * ===================================================================== */
    const StrokeEdit = (() => {
      const session = new Map(); // item -> Map(el -> Map(key -> op)) selama slider/warna digeser
      let open = false;
      let frame = 0;
      const scopeItems = () => (state.mode === 'designer' ? state.items : activeItems());
      const STYLE = [['solid', 'Solid'], ['dash', 'Putus-putus'], ['dot', 'Titik']];
      const CAPS = [['butt', 'Rata', 'M3 12h14'], ['round', 'Bulat', 'M3 12h14'], ['square', 'Kotak', 'M3 12h14']];
      const POS = [['center', 'Tengah', 'Center: separuh garis di luar, separuh di dalam bentuk'], ['inside', 'Dalam', 'Inside: seluruh garis di dalam bentuk'], ['outside', 'Luar', 'Outside: seluruh garis di luar bentuk']];
      const GEOM = ['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points'];
      const LAYER = [['back', 'Belakang', 'Di belakang semua isi: garis tidak menimpa bentuk lain (seperti outline stiker)'], ['front', 'Depan', 'Di depan: garis digambar bersama bentuknya, bisa menimpa bentuk di bawahnya']];
      const STROKE_PROPS = ['stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'vector-effect'];
      const factor = (pos) => (pos === 'inside' || pos === 'outside' ? 2 : 1);
      const posOf = (el) => el.getAttribute('data-kd-pos') || 'center';

      function rootOf(el) {
        let r = el;
        while (r.parentNode && r.parentNode.nodeType === 1) r = r.parentNode;
        return r;
      }

      /** Posisi dalam: potong garis dengan bentuknya sendiri (clipPath di <defs> ikon). */
      function setClip(item, el, on) {
        const root = rootOf(el);
        const old = el.getAttribute('data-kd-clip');
        if (!on) {
          if (old) {
            const cp = root.querySelector(`[id="${old}"]`);
            if (cp) cp.remove();
            el.removeAttribute('data-kd-clip');
            const prev = el.getAttribute('data-kd-clip-prev');
            if (prev) el.setAttribute('clip-path', prev);
            else el.removeAttribute('clip-path');
            el.removeAttribute('data-kd-clip-prev');
          }
          return;
        }
        if (old && root.querySelector(`[id="${old}"]`)) return;
        let defs = [...root.children].find((c) => c.localName === 'defs');
        if (!defs) {
          defs = el.ownerDocument.createElementNS(SVG_NS, 'defs');
          root.insertBefore(defs, root.firstChild);
        }
        let n = 1;
        const base = `kd${item.id}-kdpos`;
        while (root.querySelector(`[id="${base}${n}"]`)) n++;
        const cp = el.ownerDocument.createElementNS(SVG_NS, 'clipPath');
        cp.setAttribute('id', `${base}${n}`);
        cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
        const geo = el.ownerDocument.createElementNS(SVG_NS, el.localName);
        GEOM.forEach((a) => { if (el.hasAttribute(a)) geo.setAttribute(a, el.getAttribute(a)); });
        const rule = el.getAttribute('fill-rule') || el.style.getPropertyValue('fill-rule');
        if (rule) geo.setAttribute('clip-rule', rule);
        cp.appendChild(geo);
        defs.appendChild(cp);
        if (el.hasAttribute('clip-path')) el.setAttribute('data-kd-clip-prev', el.getAttribute('clip-path'));
        el.setAttribute('clip-path', `url(#${base}${n})`);
        el.setAttribute('data-kd-clip', `${base}${n}`);
      }

      /* ---------- lapisan garis: di belakang semua isi ---------- */

      /** Salinan garis milik bentuk ini (lapisan belakang), atau null. */
      function backOf(el) {
        const token = el && el.getAttribute && el.getAttribute('data-kd-back');
        return token ? rootOf(el).querySelector(`[data-kd-backof="${token}"]`) : null;
      }

      /** Gabungan transform dari grup induk sampai bentuk (agar salinan di lapisan bawah tetap di posisi sama). */
      function chain(el, root) {
        const list = [];
        for (let n = el; n && n !== root; n = n.parentNode) {
          const t = n.getAttribute && n.getAttribute('transform');
          if (t) list.unshift(t);
        }
        return list.join(' ');
      }

      const backGroup = (root) => [...root.children].find((c) => c.hasAttribute('data-kd-backgroup')) || null;

      /** Setelah bentuk berubah: salinan ikut geometri & urutan bentuk aslinya; yatim dibuang. */
      function syncBack(root) {
        const group = backGroup(root);
        const originals = [...root.querySelectorAll('[data-kd-back]')];
        if (!group) {
          originals.forEach((el) => { el.removeAttribute('data-kd-back'); el.removeAttribute('data-kd-layer'); });
          return;
        }
        const byToken = new Map(originals.map((el) => [el.getAttribute('data-kd-back'), el]));
        [...group.children].forEach((c) => {
          const el = byToken.get(c.getAttribute('data-kd-backof'));
          if (!el) return c.remove();
          GEOM.forEach((a) => { if (el.hasAttribute(a)) c.setAttribute(a, el.getAttribute(a)); else c.removeAttribute(a); });
          const t = chain(el, root);
          if (t) c.setAttribute('transform', t);
          else c.removeAttribute('transform');
        });
        originals.forEach((el) => {
          const c = group.querySelector(`[data-kd-backof="${el.getAttribute('data-kd-back')}"]`);
          if (c) group.appendChild(c);
        });
        if (!group.firstElementChild) group.remove();
        if (root.contains(group) && group !== root.firstElementChild) {
          const defs = [...root.children].find((c) => c.localName === 'defs');
          root.insertBefore(group, defs ? defs.nextSibling : root.firstChild);
        }
      }

      /** Gaya garis yang benar-benar tampil, per urutan bentuk (dibaca di wadah tersembunyi). */
      function computedStrokes(item) {
        const host = svgEl(document, 'svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden' });
        const clone = document.importNode(item.node, true);
        host.appendChild(clone);
        document.body.appendChild(host);
        try {
          return Cleanup.shapesOf(clone).map((el) => {
            const cs = getComputedStyle(el);
            const out = {};
            STROKE_PROPS.forEach((p) => { out[p] = cs.getPropertyValue(p); });
            return out;
          });
        } finally {
          host.remove();
        }
      }

      function toBack(item, el, cs) {
        const root = item.node;
        let group = backGroup(root);
        if (!group) {
          group = el.ownerDocument.createElementNS(SVG_NS, 'g');
          group.setAttribute('data-kd-backgroup', '1');
          const defs = [...root.children].find((c) => c.localName === 'defs');
          root.insertBefore(group, defs ? defs.nextSibling : root.firstChild);
        }
        let n = 1;
        while (root.querySelector(`[data-kd-back="b${n}"]`)) n++;
        const token = `b${n}`;
        const c = el.ownerDocument.createElementNS(SVG_NS, el.localName);
        GEOM.forEach((a) => { if (el.hasAttribute(a)) c.setAttribute(a, el.getAttribute(a)); });
        const t = chain(el, root);
        if (t) c.setAttribute('transform', t);
        c.setAttribute('data-kd-backof', token);
        c.style.setProperty('fill', 'none');
        const paint = Outline.paintOf(cs.stroke);
        if (paint) c.style.setProperty('stroke', paint.paint);
        const so = (paint ? paint.alpha : 1) * (cs['stroke-opacity'] === '' ? 1 : parseFloat(cs['stroke-opacity']));
        if (so < 1) c.style.setProperty('stroke-opacity', String(round(so, 4)));
        c.style.setProperty('stroke-width', String(parseFloat(cs['stroke-width']) || 1));
        ['stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dashoffset'].forEach((p) => { if (cs[p]) c.style.setProperty(p, cs[p]); });
        if (cs['stroke-dasharray'] && cs['stroke-dasharray'] !== 'none') c.style.setProperty('stroke-dasharray', cs['stroke-dasharray']);
        if (cs['vector-effect'] === 'non-scaling-stroke') c.style.setProperty('vector-effect', 'non-scaling-stroke');
        group.appendChild(c);
        el.setAttribute('data-kd-layer', 'back');
        el.setAttribute('data-kd-back', token);
        el.style.setProperty('stroke', 'none');
        el.style.removeProperty('paint-order');
      }

      function toFront(el) {
        const c = backOf(el);
        if (c) {
          STROKE_PROPS.forEach((p) => {
            const v = c.style.getPropertyValue(p);
            if (v) el.style.setProperty(p, v);
            else if (p !== 'stroke') el.style.removeProperty(p);
          });
          const group = c.parentNode;
          c.remove();
          if (group && !group.firstElementChild) group.remove();
        }
        el.removeAttribute('data-kd-back');
        el.removeAttribute('data-kd-layer');
        if (posOf(el) === 'outside') el.style.setProperty('paint-order', 'stroke fill markers');
      }

      /** Pindahkan garis bentuk ber-isi ke lapisan belakang / depan (satu langkah urungkan per ikon). */
      function setLayer(targets, layer) {
        commit();
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        const items = [];
        targets.forEach(({ item, indices }) => {
          const info = new Map(Outline.scan(item).map((x) => [x.index, x]));
          const want = indices.filter((i) => {
            const x = info.get(i);
            return x && x.fill && x.pos !== 'inside' && x.layer !== layer;
          });
          if (!want.length) return;
          History.label(layer === 'back' ? 'Garis ke belakang' : 'Garis ke depan');
          Cleanup.edit(item, () => {
            const css = layer === 'back' ? computedStrokes(item) : [];
            const els = Cleanup.shapesOf(item.node);
            want.forEach((i) => {
              if (!els[i]) return;
              if (layer === 'back') toBack(item, els[i], css[i]);
              else toFront(els[i]);
            });
          });
          items.push(item);
        });
        if (!items.length) return;
        Cleanup.commit(items);
        Inspect.refresh();
      }

      /** Buang semua jejak posisi (dipakai saat garis diubah jadi fill). */
      function clearPos(item, el) {
        setClip(item, el, false);
        el.removeAttribute('data-kd-pos');
        el.style.removeProperty('paint-order');
      }

      const JOINS = [['miter', 'Runcing', 'M4 18L12 6l8 12'], ['round', 'Bulat', 'M4 18L12 6l8 12'], ['bevel', 'Potong', 'M4 18L12 6l8 12']];

      /** Target: [{ item, indices }] — indices = urutan bentuk (Cleanup.shapesOf). */
      function allTargets(items) {
        return items.map((item) => ({ item, indices: Outline.scan(item).map((s) => s.index) })).filter((t) => t.indices.length);
      }

      /** Ringkasan nilai garis target (null = campuran). */
      function summary(targets) {
        const list = [];
        targets.forEach(({ item, indices }) => {
          const by = new Map(Outline.scan(item).map((s) => [s.index, s]));
          indices.forEach((i) => { if (by.has(i)) list.push(by.get(i)); });
        });
        const same = (fn) => {
          const vals = [...new Set(list.map(fn))];
          return vals.length === 1 ? vals[0] : null;
        };
        const styleOf = (s) => (!s.dash ? 'solid' : s.dash[0] === 0 ? 'dot' : 'dash');
        const dashed = list.find((s) => s.dash);
        return {
          count: list.length,
          shapes: targets.reduce((n, t) => n + t.indices.length, 0),
          width: list.length ? same((s) => round(s.shown, 2)) : 1,
          pos: (() => { const v = [...new Set(list.filter((s) => s.fill).map((s) => s.pos))]; return v.length === 1 ? v[0] : null; })(),
          canPos: list.some((s) => s.fill),
          layer: (() => { const v = [...new Set(list.filter((s) => s.fill && s.pos !== 'inside').map((s) => s.layer))]; return v.length === 1 ? v[0] : null; })(),
          canLayer: list.some((s) => s.fill && s.pos !== 'inside'),
          color: list.length ? same((s) => (/^#/.test(s.paint) ? s.paint : '')) : '#000000',
          style: list.length ? same(styleOf) : 'solid',
          dash: dashed ? round(dashed.dash[0] || 4, 2) : 4,
          gap: dashed ? round(dashed.dash[1] === undefined ? dashed.dash[0] : dashed.dash[1], 2) : 3,
          cap: list.length ? same((s) => s.cap) : 'butt',
          join: list.length ? same((s) => s.join) : 'miter'
        };
      }

      /**
       * Perubahan → operasi per elemen: { k: 'style' | 'attr' | 'clip', n, v }.
       * ctx = { has (sudah bergaris), fill (punya isi), pos (posisi sekarang), width (tebal tampil sekarang) }.
       */
      function opsFor(change, ctx, sum) {
        const out = [];
        const st = (n, v) => out.push({ k: 'style', n, v });
        const f = factor(ctx.pos);
        if ('width' in change) {
          const w = Math.max(0, Number(change.width) || 0);
          if (w === 0) st('stroke', 'none');
          else if (!ctx.has) st('stroke', sum.color || '#000000');
          st('stroke-width', String(round(w * f, 4)));
        }
        if ('color' in change) {
          st('stroke', change.color);
          if (!ctx.has) st('stroke-width', String(round((sum.width || 1) * f, 4)));
        }
        if ('pos' in change && ctx.fill && ctx.has) {
          const pos = change.pos;
          st('stroke-width', String(round(ctx.width * factor(pos), 4)));
          out.push({ k: 'attr', n: 'data-kd-pos', v: pos === 'center' ? null : pos });
          st('paint-order', pos === 'outside' ? 'stroke fill markers' : null);
          out.push({ k: 'clip', n: 'clip', v: pos === 'inside' });
        }
        if ('style' in change) {
          const d = Math.max(0, Number(change.dash) || 0), g = Math.max(0, Number(change.gap) || 0);
          if (change.style === 'solid') st('stroke-dasharray', 'none');
          else if (change.style === 'dot') {
            st('stroke-dasharray', `0 ${g || 3}`);
            st('stroke-linecap', 'round');
          } else st('stroke-dasharray', `${d || 4} ${g || 3}`);
        }
        if ('cap' in change) st('stroke-linecap', change.cap);
        if ('join' in change) st('stroke-linejoin', change.join);
        return out;
      }

      function runOp(item, el, op, live) {
        const back = backOf(el);
        if (op.k === 'style') {
          if (back && op.n === 'paint-order') return; // lapisan belakang: isi semua bentuk sudah di atas garis
          const tgt = back && /^stroke/.test(op.n) ? back : el;
          if (op.v === null || op.v === '') tgt.style.removeProperty(op.n);
          else tgt.style.setProperty(op.n, op.v, live && op.n === 'stroke' ? 'important' : '');
        } else if (op.k === 'attr') {
          if (op.v === null) el.removeAttribute(op.n);
          else el.setAttribute(op.n, op.v);
        } else if (op.k === 'clip' && !back) setClip(item, el, op.v);
      }

      /** Terapkan perubahan. live = sedang menggeser (simpan riwayat sekali, tulis file saat commit). */
      function apply(targets, change, live) {
        if (!targets.length) return;
        if (Designer.busy() || Outline.busy()) return View.toast('Tunggu proses yang sedang berjalan selesai.', 'error');
        if (change.pos === 'inside') setLayer(targets, 'front'); // garis dalam tidak keluar dari bentuknya
        if (change.pos === 'outside') {
          applyNow(targets, change, false);
          return setLayer(targets, 'back'); // luar: otomatis di belakang semua isi
        }
        applyNow(targets, change, live);
      }

      function applyNow(targets, change, live) {
        const sum = summary(targets);
        targets.forEach(({ item, indices }) => {
          if (!session.has(item)) {
            History.label('Ubah garis');
            Cleanup.begin(item);
            Colors.sync(); // warna yang sedang diubah tetap tampil selama mengedit
            session.set(item, new Map());
          }
          const edits = session.get(item);
          const info = new Map(Outline.scan(item).map((x) => [x.index, x]));
          const els = Cleanup.shapesOf(item.node);
          indices.forEach((i) => {
            const el = els[i];
            if (!el) return;
            const s0 = info.get(i);
            const pos = posOf(el);
            const src = backOf(el) || el;
            const drawn = parseFloat(src.style.getPropertyValue('stroke-width'));
            const ctx = {
              has: !!s0 || (src.style.getPropertyValue('stroke') && src.style.getPropertyValue('stroke') !== 'none'),
              fill: s0 ? s0.fill : false,
              pos,
              width: (Number.isFinite(drawn) ? drawn : s0 ? s0.width : 1) / factor(pos)
            };
            if (!edits.has(el)) edits.set(el, new Map());
            opsFor(change, ctx, sum).forEach((op) => {
              edits.get(el).set(`${op.k}:${op.n}`, op);
              runOp(item, el, op, true);
            });
          });
        });
        if (live) {
          if (!frame) {
            frame = requestAnimationFrame(() => {
              frame = 0;
              session.forEach((_, item) => Preview.refreshArtwork(item));
              Inspect.refresh();
            });
          }
          return;
        }
        commit();
      }

      /** Tulis perubahan ke file ikon (bisa diurungkan) lalu render ulang. */
      function commit() {
        if (!session.size) return;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        const items = [...session.keys()];
        session.forEach((edits, item) => {
          Colors.forget(item);
          edits.forEach((ops, el) => ops.forEach((op) => runOp(item, el, op, false)));
          Cleanup.end(item);
        });
        session.clear();
        Cleanup.commit(items);
        Inspect.refresh();
      }

      const live = () => session.size > 0;

      /* ---------- tampilan kontrol (dipakai kartu utama & Periksa detail) ---------- */

      const seg = (key, list, active, glyph, full) => `<div class="${full ? 'flex w-full' : 'inline-flex'} rounded-lg border border-kd-line bg-white p-0.5" role="group">${list.map(([v, label, d]) => `
        <button type="button" data-stk="${key}" data-value="${v}" aria-pressed="${active === v}" title="${glyph ? label : d || label}"
          class="inline-flex items-center ${full ? 'flex-1 min-w-0 justify-center' : ''} gap-1 h-7 px-2 rounded-md text-[11px] font-bold ${active === v ? 'bg-kd-brand-light text-kd-brand-dark' : 'text-kd-ink hover:text-kd-brand'}">${glyph ? `<svg viewBox="0 0 20 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="${key === 'cap' ? v : 'butt'}" stroke-linejoin="${key === 'join' ? v : 'miter'}"><path d="${d}"/></svg>` : ''}<span class="${glyph && !full ? 'max-sm:hidden' : 'truncate'}">${label}</span></button>`).join('')}</div>`;

      const field = 'h-8 rounded-md border border-kd-line px-2 text-xs font-semibold text-kd-ink bg-white outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20';

      /** Varian panel samping Periksa detail (lebar 300px): satu kolom, label di atas, kontrol selebar panel. */
      function controlsCompact(sum) {
        const color = sum.color || '#000000';
        const maxW = Math.max(20, Math.ceil((sum.width || 1) * 2));
        const head = (text, note) => `<div class="flex items-baseline justify-between gap-2 mb-1"><span class="text-[11px] font-bold text-kd-muted">${text}</span>${note ? `<span class="text-[10px] text-kd-muted truncate">${note}</span>` : ''}</div>`;
        return `
          <div class="space-y-3 text-xs">
            <div>
              ${head('Warna')}
              <div class="flex items-center gap-2">
                <label class="relative w-8 h-8 shrink-0 rounded-lg border border-kd-line cursor-pointer overflow-hidden ${sum.color === null ? 'kd-checker' : ''}" style="${sum.color === null ? '' : `background:${color}`}" title="Klik untuk mengubah warna garis">
                  <input type="color" data-stk="color" value="${color}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Warna garis">
                </label>
                <input type="text" data-stk="hex" value="${sum.color === null ? '' : color.toUpperCase()}" placeholder="Campur" title="Campuran: tiap garis beda warna" maxlength="7" spellcheck="false" aria-label="Kode warna garis" class="${field} min-w-0 flex-1 font-mono uppercase">
              </div>
            </div>
            <div>
              ${head('Tebal')}
              <div class="flex items-center gap-2">
                <input type="range" data-stk="width-range" min="0" max="${maxW}" step="0.5" value="${sum.width === null ? 1 : sum.width}" aria-label="Tebal garis" class="min-w-0 flex-1 accent-[#2563EB]">
                <input type="number" data-stk="width" min="0" step="0.5" value="${sum.width === null ? '' : sum.width}" placeholder="Campur" title="Campuran: tiap garis beda tebal" aria-label="Tebal garis (angka)" class="${field} w-16 shrink-0">
              </div>
            </div>
            ${sum.canPos ? `<div title="Untuk bentuk yang punya isi (fill) + garis">${head('Posisi', 'bentuk ber-fill')}${seg('pos', POS, sum.pos, false, true)}</div>` : ''}
            ${sum.canLayer ? `<div title="Belakang = garis di bawah semua isi, tidak menimpa bentuk lain">${head('Lapisan', 'Belakang = tidak menimpa isi')}${seg('layer', LAYER, sum.layer, false, true)}</div>` : ''}
            <div>
              ${head('Gaya')}
              ${seg('style', STYLE, sum.style, false, true)}
              ${sum.style === 'dash' || sum.style === 'dot' ? `<div class="grid grid-cols-2 gap-2 mt-2">
                ${sum.style === 'dash' ? `<label class="flex items-center gap-1.5 text-kd-muted">Garis <input type="number" data-stk="dash" min="0" step="0.5" value="${sum.dash}" class="${field} min-w-0 flex-1"></label>` : '<span></span>'}
                <label class="flex items-center gap-1.5 text-kd-muted">Jarak <input type="number" data-stk="gap" min="0" step="0.5" value="${sum.gap}" class="${field} min-w-0 flex-1"></label>
              </div>` : ''}
            </div>
            <div>${head('Ujung')}${seg('cap', CAPS, sum.cap, true, true)}</div>
            <div>${head('Sudut')}${seg('join', JOINS, sum.join, true, true)}</div>
          </div>`;
      }

      function controls(sum) {
        const color = sum.color || '#000000';
        const maxW = Math.max(20, Math.ceil((sum.width || 1) * 2));
        return `
          <div class="grid sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            <div class="flex items-center gap-2">
              <span class="w-14 shrink-0 text-kd-muted">Warna</span>
              <label class="relative w-8 h-8 shrink-0 rounded-lg border border-kd-line cursor-pointer overflow-hidden ${sum.color === null ? 'kd-checker' : ''}" style="${sum.color === null ? '' : `background:${color}`}" title="Klik untuk mengubah warna garis">
                <input type="color" data-stk="color" value="${color}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Warna garis">
              </label>
              <input type="text" data-stk="hex" value="${sum.color === null ? '' : color.toUpperCase()}" placeholder="Campur" title="Campuran: tiap garis beda warna" maxlength="7" spellcheck="false" aria-label="Kode warna garis" class="${field} w-[92px] font-mono uppercase">
            </div>
            <div class="flex items-center gap-2">
              <span class="w-14 shrink-0 text-kd-muted">Tebal</span>
              <input type="range" data-stk="width-range" min="0" max="${maxW}" step="0.5" value="${sum.width === null ? 1 : sum.width}" aria-label="Tebal garis" class="min-w-0 flex-1 accent-[#2563EB]">
              <input type="number" data-stk="width" min="0" step="0.5" value="${sum.width === null ? '' : sum.width}" placeholder="Campur" title="Campuran: tiap garis beda tebal" aria-label="Tebal garis (angka)" class="${field} w-20">
            </div>
            ${sum.canPos ? `<div class="flex flex-wrap items-center gap-2 sm:col-span-2">
              <span class="w-14 shrink-0 text-kd-muted">Posisi</span>
              ${seg('pos', POS, sum.pos)}
              <span class="text-[11px] text-kd-muted">untuk bentuk yang punya isi (fill) + garis</span>
            </div>` : ''}
            ${sum.canLayer ? `<div class="flex flex-wrap items-center gap-2 sm:col-span-2">
              <span class="w-14 shrink-0 text-kd-muted">Lapisan</span>
              ${seg('layer', LAYER, sum.layer)}
              <span class="text-[11px] text-kd-muted">Belakang = garis di bawah semua isi, tidak menimpa bentuk lain</span>
            </div>` : ''}
            <div class="flex flex-wrap items-center gap-2 sm:col-span-2">
              <span class="w-14 shrink-0 text-kd-muted">Gaya</span>
              ${seg('style', STYLE, sum.style)}
              ${sum.style === 'dash' || sum.style === 'dot' ? `
                ${sum.style === 'dash' ? `<label class="inline-flex items-center gap-1 text-kd-muted">Garis <input type="number" data-stk="dash" min="0" step="0.5" value="${sum.dash}" class="${field} w-16"></label>` : ''}
                <label class="inline-flex items-center gap-1 text-kd-muted">Jarak <input type="number" data-stk="gap" min="0" step="0.5" value="${sum.gap}" class="${field} w-16"></label>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="w-14 shrink-0 text-kd-muted">Ujung</span>
              ${seg('cap', CAPS, sum.cap, true)}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="w-14 shrink-0 text-kd-muted">Sudut</span>
              ${seg('join', JOINS, sum.join, true)}
            </div>
          </div>`;
      }

      /** Hubungkan kontrol di dalam `box` ke daftar target (dibaca ulang tiap perubahan). */
      function wire(box, getTargets) {
        if (box.dataset.stkWired) return;
        box.dataset.stkWired = '1';
        const read = (key) => { const el = box.querySelector(`[data-stk="${key}"]`); return el ? el.value : ''; };
        const run = (change, isLive) => apply(getTargets(), change, isLive);
        box.addEventListener('click', (e) => {
          const b = e.target.closest('[data-stk][data-value]');
          if (!b) return;
          const key = b.dataset.stk, value = b.dataset.value;
          if (key === 'layer') return setLayer(getTargets(), value);
          if (key === 'style') run({ style: value, dash: read('dash') || 4, gap: read('gap') || 3 });
          else run({ [key]: value });
        });
        box.addEventListener('input', (e) => {
          const key = e.target.dataset.stk;
          if (key === 'width-range') {
            const num = box.querySelector('[data-stk="width"]');
            if (num) num.value = e.target.value;
            run({ width: e.target.value }, true);
          } else if (key === 'color') {
            const label = e.target.closest('label');
            label.style.background = e.target.value;
            label.classList.remove('kd-checker');
            box.querySelector('[data-stk="hex"]').value = e.target.value.toUpperCase();
            run({ color: e.target.value }, true);
          }
        });
        box.addEventListener('change', (e) => {
          const key = e.target.dataset.stk;
          if (key === 'width-range' || key === 'color') return commit();
          if (key === 'width') {
            if (e.target.value === '') return;
            run({ width: e.target.value });
          } else if (key === 'hex') {
            const m = String(e.target.value).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
            if (!m) return View.toast('Kode warna tidak valid. Contoh: #31353B', 'error');
            const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
            run({ color: `#${h.toLowerCase()}` });
          } else if (key === 'dash' || key === 'gap') {
            const style = box.querySelector('[data-stk="style"][aria-pressed="true"]');
            run({ style: style ? style.dataset.value : 'dash', dash: read('dash'), gap: read('gap') });
          }
        });
      }

      /* ---------- kartu utama (massal) ---------- */

      /** Tab Warna ikon / Garis (stroke). force: true = tab Garis, false = tab Warna. */
      function toggle(force) {
        if (live()) commit();
        open = typeof force === 'boolean' ? force : !open;
        render();
      }

      function render() {
        const panel = $('#kd-tabpanel-stroke');
        if (!panel || live()) return;
        const items = scopeItems();
        const targets = allTargets(items);
        const sum = summary(targets);
        const count = $('#kd-stk-count');
        count.textContent = targets.length ? `${sum.count}` : '0';
        count.className = `${CLS.chip} !py-0 !px-1.5 !text-[10px] ${targets.length ? '!bg-[#FFF5E6] !text-[#AA5A00]' : ''}`;
        count.title = targets.length ? `${sum.count} garis (stroke) di ${targets.length} ikon` : 'Tidak ada garis';
        [['colors', !open], ['stroke', open]].forEach(([key, on]) => {
          const tab = $(`#kd-tab-${key}`);
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
          tab.className = `inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap -mb-px px-2 py-2 border-b-2 text-[13px] font-bold transition-colors ${on ? 'border-kd-brand text-kd-ink' : 'border-transparent text-kd-muted hover:text-kd-ink'}`;
          $(`#kd-tabpanel-${key}`).classList.toggle('hidden', !on);
        });
        if (!open) return;
        panel.innerHTML = !targets.length
          ? `<p class="text-xs text-kd-muted">Tidak ada garis (stroke) di ikon — semua bentuk sudah berupa fill. Untuk menambah garis di bentuk tertentu, buka <b>Periksa detail</b> → <b>Garis</b>.</p>`
          : `<p class="text-xs text-kd-muted mb-3">Berlaku ke <b class="text-kd-ink">${sum.count} garis di ${targets.length} ikon</b>. Untuk garis tertentu saja, buka <b>Periksa detail</b> → <b>Garis</b> lalu klik garisnya.</p>
            <div id="kd-stk-controls">${controls(sum)}</div>
            <div class="flex flex-wrap items-center gap-2 mt-3">
              <span class="flex-1"></span>
              ${Outline.button(null, 'Ubah semua garis ke fill')}
            </div>`;
        const ctl = $('#kd-stk-controls');
        if (ctl) wire(ctl, () => allTargets(scopeItems()));
      }

      /* ---------- panel di Periksa detail ---------- */

      /** item = ikon yang dibuka; picked = urutan bentuk yang dipilih (kosong = semua garis ikon ini). */
      function renderInspect(box, item, picked) {
        if (!box || live()) return;
        const targets = !item ? [] : picked.length ? [{ item, indices: picked }] : allTargets([item]);
        const sum = summary(targets);
        const noStroke = picked.length && !sum.count;
        const hint = !item ? '' : picked.length
          ? (noStroke ? `${picked.length} bentuk dipilih — belum bergaris. Atur tebal / warna untuk menambahkan garis.` : `${picked.length} bentuk dipilih (merah). Aktifkan "Pilih banyak" (atau Shift+klik) untuk menambah; "Batal pilih" untuk kembali ke semua garis.`)
          : targets.length ? `Berlaku ke semua ${sum.count} garis di ikon ini. Klik garis tertentu untuk mengedit itu saja.` : 'Ikon ini tidak punya garis. Klik bentuk untuk menambahkan garis.';
        box.innerHTML = `<p class="text-[11px] font-bold text-kd-ink mb-1">Garis (stroke)</p><p class="text-[11px] text-kd-muted mb-3">${hint}</p>${targets.length || picked.length ? `<div data-stk-box>${controlsCompact(sum)}</div>` : ''}`;
        const ctl = box.querySelector('[data-stk-box]');
        if (ctl) wire(ctl, () => (picked.length ? [{ item, indices: picked }] : allTargets([item])));
      }

      return { toggle, render, renderInspect, commit, live, clearPos, backOf, syncBack, isOpen: () => open };
    })();

    /* =====================================================================
     * 8c. MODE DESAINER — ganti nama, cek error, kirim & revisi file di Drive
     *     Semua aksi tulis lewat Apps Script; server memeriksa sesi login
     *     Supabase + ID proyek, jadi hanya folder milik proyek ini yang bisa diubah.
     * ===================================================================== */
    const Designer = (() => {
      const REVISI = ' (revisi)';
      const BACKGROUNDS = [
        { value: 'checker', label: 'Transparan' },
        { value: '#FFFFFF', label: 'Putih' },
        { value: '#000000', label: 'Hitam' },
        { value: '#FF00FF', label: 'Magenta' },
        { value: '#00FF00', label: 'Hijau' }
      ];
      const TONES = {
        ok: 'text-kd-brand-dark',
        ready: 'text-kd-ink',
        queued: 'text-kd-muted',
        sending: 'text-kd-brand',
        warn: 'text-[#AA5A00]',
        error: 'text-kd-danger'
      };
      let customColor = '#3B82F6';

      const dz = () => state.dz;
      const isDesigner = () => state.mode === 'designer';
      const byId = (id) => state.items.find((it) => String(it.id) === String(id));

      /** Huruf kecil, tanpa karakter terlarang nama file, spasi dirapikan. */
      const cleanPart = (s) => String(s || '').toLowerCase()
        .replace(/[\\/:*?"<>|#%{}~&]+/g, ' ').replace(/\s+/g, ' ').trim();
      const stem = (name) => String(name || '').replace(/\.svg$/i, '');
      const baseOf = (name) => stem(name).replace(/\s*\(revisi\)\s*$/i, '').trim();

      /** Nama tema & style; "Search Bar (glyph)" → tema "search bar", style "glyph". */
      function parts() {
        const p = state.project || {};
        let theme = String(p.title || '');
        let style = String(p.style || '');
        const m = theme.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
        if (m) {
          theme = m[1];
          if (!style) style = m[2];
        }
        return { theme: cleanPart(theme), style: cleanPart(style), designer: cleanPart(p.designer) };
      }

      /** {nomor urut} {nama tema} {style} {nama desainer} [+ " (revisi)"] — tanpa .svg */
      function formatName(index, item) {
        const { theme, style, designer } = parts();
        const base = [String(index + 1), theme, style, designer].filter(Boolean).join(' ');
        return item && item.replaceOf ? base + REVISI : base;
      }

      const orderKey = () => state.items.map((it) => it.id).join(',');
      /** Rotasi/flip ikut tersimpan ke file; tanpa transform, file asli dikirim apa adanya. */
      const transformKey = (item) => (item.rotation || item.flipX || item.flipY
        ? `${item.rotation || 0}|${item.flipX}|${item.flipY}|${state.settings.trim}`
        : 'asli');

      /** Sidik isi file (FNV-1a) untuk mendeteksi file duplikat. */
      function hashOf(item) {
        if (!item.hash) {
          const s = String(item.text || '').replace(/\s+/g, ' ').trim();
          let h = 0x811c9dc5;
          for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
          }
          item.hash = `${(h >>> 0).toString(16)}:${s.length}`;
        }
        return item.hash;
      }

      /** Warna dengan alpha (rgba/hsla, #RRGGBBAA) atau "transparent" pada fill/stroke. */
      function hasAlphaColor(text) {
        const src = String(text || '');
        for (const m of src.matchAll(/(?:rgba|hsla)\(([^)]*)\)/gi)) {
          const a = m[1].split(/[\s,/]+/).filter(Boolean)[3];
          if (a !== undefined && (a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a)) < 1) return true;
        }
        for (const m of src.matchAll(/(?:fill|stroke|stop-color|color)\s*[:=]\s*["']?\s*#([0-9a-f]{8}|[0-9a-f]{4})\b/gi)) {
          const alpha = m[1].length === 8 ? m[1].slice(6) : m[1].slice(3);
          if (!/^f+$/i.test(alpha)) return true;
        }
        return /(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*transparent/i.test(src);
      }

      const needsSync = (item) => !item.driveId || !!item.replaceOf
        || item.fileName !== item.driveName || transformKey(item) !== item.syncedTransform
        || Colors.keyOf(item) !== (item.syncedColors || '') || !!item.alphaFixed || !!item.splitPart || !!item.geomEdited;

      /** Wajib "Ganti nama semua" setelah urutan / daftar ikon berubah. */
      const named = () => !!state.items.length && dz().namedOrder === orderKey()
        && state.items.every((it) => it.fileName);

      function issues() {
        const items = state.items;
        const list = [];
        const total = Number(state.project && state.project.total) || 0;
        if (total && items.length && items.length !== total) {
          list.push({ level: 'warn', text: `Proyek ini ${total} ikon, yang dimuat ${items.length} ikon.` });
        }

        const groups = (keyOf) => {
          const map = new Map();
          items.forEach((it, i) => {
            const key = keyOf(it);
            if (!key) return;
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(i + 1);
          });
          return [...map.entries()].filter(([, nums]) => nums.length > 1);
        };
        groups(hashOf).forEach(([, nums]) => list.push({ level: 'error', text: `File duplikat: ikon ${nums.join(' & ')} isinya sama persis.` }));
        groups((it) => it.fileName && it.fileName.toLowerCase()).forEach(([name, nums]) =>
          list.push({ level: 'error', text: `Nama "${name}.svg" dipakai ikon ${nums.join(' & ')}.` }));

        items.forEach((it, i) => {
          const notes = it.warnings.slice();
          if (!notes.includes(WARN.opacity) && hasAlphaColor(it.text)) notes.push('memakai warna transparan (rgba / alpha)');
          notes.forEach((w) => list.push({ level: 'warn', text: `Ikon ${i + 1} ${w}.`,
            fix: w === WARN.opacity || !it.warnings.includes(w) ? it.id : null, flat: w === WARN.effect ? it.id : null }));
          const strays = Cleanup.count(it);
          if (strays) list.push({ level: 'warn', text: `Ikon ${i + 1} ${Cleanup.note(strays)}.`, clean: it.id });
          const loose = Cleanup.countLines(it);
          if (loose) list.push({ level: 'warn', text: `Ikon ${i + 1} ${Cleanup.noteLines(loose)}.`, lines: it.id });
          const lines = Outline.count(it), marked = Outline.markers(it);
          if (lines || marked) list.push({ level: 'warn', text: `Ikon ${i + 1} ${Outline.note(lines, marked)}.`, stroke: lines ? it.id : null });
          if (Frame.oversized(it)) list.push({ level: 'warn', text: `Ikon ${i + 1} ${Frame.note(it)}.`, frame: it.id });
        });
        return list;
      }

      function statusOf(item) {
        const u = item.upload || {};
        if (u.status === 'sending') return { tone: 'sending', text: 'Mengirim…' };
        if (u.status === 'queued') return { tone: 'queued', text: 'Menunggu antrean' };
        if (!item.fileName) return { tone: 'warn', text: 'Belum diberi nama' };
        if (!needsSync(item)) return { tone: 'ok', text: u.status === 'done' ? 'Terkirim ke Drive' : 'Sudah ada di Drive' };
        if (u.status === 'error') return { tone: 'error', text: `Gagal: ${u.message}` };
        if (item.replaceOf) return { tone: 'ready', text: `Revisi — menggantikan ${item.replaceOf.name}.svg` };
        if (item.splitPart) return { tone: 'ready', text: `Hasil pisah layer — menimpa ${item.driveName}.svg` };
        return { tone: 'ready', text: item.driveId ? 'Ada perubahan — siap dikirim' : 'Siap dikirim' };
      }

      /* ---------- render ---------- */

      function renderBackground() {
        const current = state.background;
        const swatch = (b) => {
          const active = current === b.value;
          return `
            <button type="button" data-action="dz-bg" data-bg="${b.value}" aria-pressed="${active}" title="Latar cek: ${b.label}" aria-label="Latar ${b.label}"
              class="w-7 h-7 shrink-0 rounded-full grid place-items-center transition-colors ${active ? 'ring-2 ring-kd-brand ring-offset-1' : 'hover:ring-2 hover:ring-kd-line'}">
              <span class="w-5 h-5 rounded-full border border-kd-line ${b.value === 'checker' ? 'kd-checker' : ''}" ${b.value === 'checker' ? '' : `style="background:${b.value}"`}></span>
            </button>`;
        };
        const customActive = !BACKGROUNDS.some((b) => b.value === current);
        $('#kd-bg').innerHTML = `
          ${BACKGROUNDS.map(swatch).join('')}
          <label title="Latar cek: warna lain" class="relative w-7 h-7 shrink-0 rounded-full grid place-items-center cursor-pointer ${customActive ? 'ring-2 ring-kd-brand ring-offset-1' : 'hover:ring-2 hover:ring-kd-line'}">
            <span class="w-5 h-5 rounded-full border border-kd-line" style="background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)"></span>
            <input type="color" id="kd-bg-custom" value="${customColor}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Latar warna lain">
          </label>${state.mode === 'designer' ? '' : `
          <label title="${current === 'checker' ? 'Sertakan latar di file ekspor — pilih warna latar dulu (bukan Transparan)' : 'Sertakan latar di file ekspor: kotak latar seukuran frame ditaruh di lapisan paling bawah file SVG/EPS'}" class="inline-flex items-center gap-1 h-7 px-2 rounded-full border text-[11px] font-semibold whitespace-nowrap ${current === 'checker' ? 'border-kd-line text-kd-muted opacity-60 cursor-not-allowed' : state.bgExport ? 'border-[#D97706] bg-[#FFF5E6] text-[#AA5A00] cursor-pointer' : 'border-kd-line text-kd-ink hover:border-kd-brand cursor-pointer'}">
            <input type="checkbox" id="kd-bg-export" class="accent-[#D97706]" ${state.bgExport ? 'checked' : ''} ${current === 'checker' ? 'disabled' : ''}>Ekspor latar
          </label>`}`;
        const bg = exportBackground();
        const chip = $('#kd-bg-chip');
        if (chip) chip.innerHTML = bg
          ? `<span class="w-3 h-3 rounded-sm border border-kd-line" style="background:${bg}"></span><b class="text-[#AA5A00]">Latar ${bg} ikut ekspor</b>`
          : '<span class="kd-checker w-3 h-3 rounded-sm border border-kd-line"></span>Latar transparan';
      }

      function setBgExport(on) {
        state.bgExport = !!on;
        renderBackground();
        App.refresh();
      }

      function row(item, i) {
        const d = dz();
        const st = statusOf(item);
        const sending = st.tone === 'sending';
        const icons = { ok: 'check', error: 'warning', warn: 'warning' };
        const renamedOnDrive = item.driveId && item.driveName && item.fileName !== item.driveName && !item.replaceOf;
        const actions = item.driveId && !item.replaceOf ? `
            <button type="button" data-action="dz-revise" data-id="${item.id}" ${d.sending ? 'disabled' : ''}
              class="inline-flex items-center gap-1 h-8 sm:h-7 px-2 rounded-md border border-kd-brand text-kd-brand text-[11px] font-bold hover:bg-kd-brand-light disabled:opacity-40">${icon('refresh', 'w-3.5 h-3.5')}Revisi</button>
            <button type="button" data-action="dz-trash" data-id="${item.id}" ${d.sending ? 'disabled' : ''}
              class="inline-flex items-center gap-1 h-8 sm:h-7 px-2 rounded-md border border-kd-line text-kd-danger text-[11px] font-bold hover:bg-rose-50 disabled:opacity-40">${icon('trash', 'w-3.5 h-3.5')}Hapus</button>` : '';
        return `
          <div class="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-2 py-2.5">
            <span class="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-lg border border-kd-line kd-checker overflow-hidden">
              <img src="${item.thumb}" alt="" class="w-full h-full object-contain p-1.5" draggable="false">
              <span class="absolute left-0.5 top-0.5 min-w-[16px] h-4 px-1 rounded-full bg-kd-brand text-white text-[9px] font-bold grid place-items-center">${i + 1}</span>
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1">
                <input type="text" data-dz-name="${item.id}" value="${escapeHtml(item.fileName || '')}" placeholder="Belum diberi nama" spellcheck="false" ${d.sending ? 'disabled' : ''}
                  class="min-w-0 flex-1 h-9 sm:h-8 rounded-md border border-kd-line px-2 text-xs max-sm:font-medium sm:font-semibold text-kd-ink outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20 disabled:bg-kd-surface" aria-label="Nama file ikon ${i + 1}">
                <span class="hidden sm:inline text-xs text-kd-muted">.svg</span>
              </div>
              <div class="mt-1 flex items-center gap-1 text-[11px] font-semibold ${TONES[st.tone]}">
                ${icons[st.tone] ? icon(icons[st.tone], 'w-3.5 h-3.5 shrink-0') : ''}<span class="truncate" title="${escapeHtml(st.text)}">${escapeHtml(st.text)}</span>
              </div>
              ${renamedOnDrive ? `<div class="text-[10px] text-kd-muted truncate">Di Drive: ${escapeHtml(item.driveName)}.svg</div>` : ''}
              ${sending ? '<div class="kd-bar-indeterminate mt-1 h-1 rounded-full bg-kd-surface"></div>' : ''}
            </div>
            ${actions ? `<div class="flex sm:flex-col gap-1.5 sm:gap-1 shrink-0 w-full sm:w-auto pl-[52px] sm:pl-0 [&>button]:flex-1 sm:[&>button]:flex-none [&>button]:justify-center">${actions}</div>` : ''}
          </div>`;
      }

      function render() {
        if (!$('#kd-dz-list')) return;
        const d = dz();
        const items = state.items;
        const ready = named();
        const list = issues();
        const errors = list.filter((x) => x.level === 'error');
        const pending = items.filter(needsSync);
        const driveReady = state.drive.status === 'success';
        const { theme, style, designer } = parts();

        renderBackground();

        $('#kd-dz-format').innerHTML = `
          <span class="block text-kd-muted">Format nama file (nomor mengikuti urutan pratinjau)</span>
          <b class="block text-kd-ink break-all">{nomor} ${escapeHtml(theme || '{tema}')} ${escapeHtml(style || '{style}')} ${escapeHtml(designer || '{desainer}')}.svg</b>
          <span class="block text-kd-muted mt-1">Contoh: <b class="text-kd-ink">${escapeHtml(formatName(0, null))}.svg</b> · revisi: <b class="text-kd-ink">${escapeHtml(formatName(0, { replaceOf: true }))}.svg</b></span>
          ${style ? '' : `<span class="flex items-center gap-1 mt-1 text-[#AA5A00] font-semibold">${icon('warning', 'w-4 h-4 shrink-0')}Style proyek tidak ditemukan — nama file tanpa style.</span>`}
          ${items.length ? `<span class="flex items-center gap-1 mt-1 font-semibold ${ready ? 'text-kd-brand-dark' : 'text-[#AA5A00]'}">${icon(ready ? 'check' : 'warning', 'w-4 h-4 shrink-0')}${ready ? 'Nama file sudah diperbarui sesuai urutan.' : 'Urutan / daftar ikon berubah — klik "Ganti nama semua" (wajib).'}</span>` : ''}`;

        $('#kd-dz-issues').innerHTML = !items.length ? '' : list.length
          ? (() => {
            const alphaAll = list.filter((x) => x.fix).length > 1 && !d.sending;
            const cleanAll = list.filter((x) => x.clean).length > 1 && !d.sending;
            const strokeAll = list.filter((x) => x.stroke).length > 1 && !d.sending;
            const linesAll = list.filter((x) => x.lines).length > 1 && !d.sending;
            const frameAll = list.filter((x) => x.frame).length > 1 && !d.sending;
            const flatAll = list.filter((x) => x.flat).length > 1 && !d.sending;
            return alphaAll || cleanAll || strokeAll || linesAll || frameAll || flatAll ? `<li class="flex flex-wrap justify-end gap-1.5">${flatAll ? Flatten.button(null, `Flatten semua (${list.filter((x) => x.flat).length})`) : ''}${alphaAll ? Alpha.button(null, 'Hilangkan semua transparansi') : ''}${cleanAll ? Cleanup.button(null, 'Bersihkan semua titik liar') : ''}${linesAll ? Cleanup.lineButton(null, 'Bersihkan semua garis liar') : ''}${strokeAll ? Outline.button(null, 'Ubah semua garis ke fill') : ''}${frameAll ? Frame.button(null, `Pangkas semua frame (${list.filter((x) => x.frame).length})`) : ''}</li>` : '';
          })()
            + list.map((x) => `<li class="flex flex-wrap items-start gap-1.5 text-xs rounded-lg px-2.5 py-1.5 ${x.level === 'error' ? 'text-kd-danger bg-rose-50 font-semibold' : 'text-[#AA5A00] bg-[#FFF5E6]'}">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1">${escapeHtml(x.text)}</span>${x.fix && !d.sending ? Alpha.button(x.fix, 'Hilangkan') : ''}${x.clean && !d.sending ? Cleanup.button(x.clean, 'Bersihkan') : ''}${x.stroke && !d.sending ? Outline.button(x.stroke, 'Ubah ke fill') : ''}${x.lines && !d.sending ? Cleanup.lineButton(x.lines, 'Bersihkan') : ''}${x.frame && !d.sending ? Frame.button(x.frame) : ''}${x.flat && !d.sending ? Flatten.button(x.flat) : ''}</li>`).join('')
          : `<li class="flex items-center gap-1.5 text-xs font-semibold text-kd-brand-dark bg-kd-brand-light rounded-lg px-2.5 py-1.5">${icon('check', 'w-4 h-4 shrink-0')}Tidak ada error: bebas transparansi, gradient, dan duplikat.</li>`;

        $('#kd-dz-list').innerHTML = items.length
          ? items.map(row).join('')
          : '<p class="py-6 text-center text-xs text-kd-muted">Belum ada ikon. Muat dari Drive atau tambah SVG manual.</p>';
        const count = $('#kd-dz-count');
        // Admin: kartu terlipat — chip oranye bila ada file yang belum sama dengan Drive
        const alert = !isDesigner() && items.length > 0 && pending.length > 0;
        count.textContent = alert ? `${pending.length} belum dikirim` : `${items.length - pending.length}/${items.length} di Drive`;
        count.classList.toggle('!bg-[#FFF5E6]', alert);
        count.classList.toggle('!text-[#AA5A00]', alert);
        renderToggle();

        const p = d.progress;
        $('#kd-dz-progress').classList.toggle('hidden', !p);
        if (p) {
          const pct = Math.round((p.done / p.total) * 100);
          $('#kd-dz-progress-text').textContent = d.sending
            ? `Mengirim ${Math.min(p.done + 1, p.total)} dari ${p.total} file…`
            : `Selesai: ${p.ok} terkirim${p.fail ? `, ${p.fail} gagal` : ''}`;
          $('#kd-dz-progress-pct').textContent = `${pct}%`;
          const bar = $('#kd-dz-bar');
          bar.style.width = `${pct}%`;
          bar.classList.toggle('bg-kd-danger', !d.sending && p.fail > 0);
          bar.classList.toggle('bg-kd-brand', d.sending || !p.fail);
        }

        const send = $('#kd-dz-send');
        // Semua file sudah di Drive → tombol berubah jadi "Selesai" (aktif, menutup modal)
        const done = items.length > 0 && !pending.length && !d.sending;
        send.dataset.action = done ? 'dz-done' : 'dz-send';
        send.innerHTML = `${icon(done ? 'check' : 'upload', 'w-4 h-4')}<span></span>`;
        send.disabled = !done && (d.sending || !items.length || !ready || errors.length > 0 || !pending.length || !driveReady);
        send.lastElementChild.textContent = done ? 'Selesai' : d.sending ? 'Mengirim…' : pending.length ? `Kirim ${pending.length} file ke Drive` : 'Kirim ke Drive';
        const ren = $('#kd-dz-rename');
        ren.disabled = d.sending || !items.length;
        const renDone = ready && items.length > 0;
        ren.classList.toggle('kd-rename-todo', !renDone);
        ren.classList.toggle('kd-rename-done', renDone);
        ren.querySelector('.kd-rename-label').textContent = renDone ? 'Nama file sudah diganti' : 'Ganti nama semua';
        ren.querySelector('.kd-rename-tag').textContent = renDone ? 'beres' : 'wajib';
        ren.firstElementChild.outerHTML = icon(renDone ? 'check' : 'adjust', 'w-4 h-4');
        const failed = items.some((it) => it.upload && it.upload.status === 'error' && needsSync(it));
        $('#kd-dz-retry').classList.toggle('hidden', d.sending || !failed);

        const hint = $('#kd-dz-hint');
        const [tone, text] = !items.length ? ['muted', '']
          : !driveReady ? ['warn', 'Folder Drive belum terbaca — klik Muat ulang di bagian 1 sebelum mengirim.']
          : !ready ? ['warn', 'Klik "Ganti nama semua" dulu (wajib) sebelum mengirim.']
          : errors.length ? ['error', 'Perbaiki error di atas dulu (ganti / hapus file duplikat, nama kembar).']
          : !pending.length ? ['ok', isDesigner() ? 'Semua file sudah ada di Drive. Jika sudah lengkap, tutup lalu klik "Sudah Upload".' : 'Semua file sudah ada di Drive.']
          : ['ok', `${pending.length} file siap dikirim. Revisi: file lama dipindah ke Sampah Drive.`];
        hint.className = `mt-2 text-xs ${{ muted: 'text-kd-muted', warn: 'text-[#AA5A00] font-semibold', error: 'text-kd-danger font-semibold', ok: 'text-kd-brand-dark font-semibold' }[tone]}`;
        hint.textContent = text;
      }

      /** Admin: judul kartu jadi tombol buka/tutup; desainer: kartu selalu terbuka. */
      function renderToggle() {
        const head = $('#kd-dz-head');
        if (!head) return;
        const admin = !isDesigner();
        const open = !admin || dz().open;
        $('#kd-dz-body').classList.toggle('hidden', !open);
        head.classList.toggle('cursor-pointer', admin);
        head.classList.toggle('mb-3', open);
        if (admin) {
          head.dataset.action = 'dz-toggle';
          head.setAttribute('role', 'button');
          head.setAttribute('tabindex', '0');
          head.setAttribute('aria-expanded', String(open));
          head.title = open ? 'Tutup' : 'Buka untuk ganti nama & kirim ke Drive';
        } else {
          delete head.dataset.action;
          ['role', 'tabindex', 'aria-expanded', 'title'].forEach((a) => head.removeAttribute(a));
        }
        const chev = $('#kd-dz-chevron');
        chev.classList.toggle('hidden', !admin);
        chev.classList.toggle('rotate-180', open);
      }

      function toggle(force) {
        if (isDesigner()) return;
        dz().open = typeof force === 'boolean' ? force : !dz().open;
        renderToggle();
      }

      /* ---------- API ---------- */

      async function api(action, extra = {}) {
        let token = '';
        try {
          if (typeof supabaseClient !== 'undefined') {
            const { data } = await supabaseClient.auth.getSession();
            token = (data && data.session && data.session.access_token) || '';
          }
        } catch (err) { /* ditangani di bawah */ }
        if (!token) throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
        return DriveSource.post({ action, project_id: state.project.id, access_token: token, ...extra });
      }

      async function list() {
        const data = await api('designer_list_svg');
        if (!Array.isArray(data.files)) throw new Error('Apps Script belum diperbarui: aksi mode desainer belum di-deploy.');
        return data;
      }

      /** Tandai aset hasil muat dari Drive (nama & isi sama dengan file di Drive). */
      function adopt(asset, file) {
        asset.driveId = file.id;
        asset.driveName = stem(file.name);
        asset.fileName = asset.driveName;
        asset.syncedTransform = 'asli';
        asset.syncedColors = '';
      }

      /** Setelah memuat Drive: nama yang ada dianggap sudah sesuai urutan. */
      function loaded() {
        dz().namedOrder = orderKey();
        dz().progress = null;
      }

      /** Isi file yang dikirim: asli, atau SVG baru bila ikon diputar / dibalik. */
      /** File tiap ikon disimpan dengan lebar seragam; tinggi mengikuti bentuk ikon. */
      const SAVE_WIDTH = 100;
      function contentOf(item) {
        const trim = state.settings.trim;
        const slot = Layout.sizeOf(item, SAVE_WIDTH, trim);
        const doc = document.implementation.createDocument(SVG_NS, 'svg', null);
        const root = doc.documentElement;
        root.setAttribute('version', '1.1');
        root.setAttribute('width', round(slot.w));
        root.setAttribute('height', round(slot.h));
        root.setAttribute('viewBox', `0 0 ${round(slot.w)} ${round(slot.h)}`);
        root.appendChild(buildArtwork(doc, item, slot));
        // Penanda stiker tetap disimpan agar "Lepas stiker" masih muncul saat file dibuka lagi.
        // Frame asli (data-kd-vb) dikonversi ke koordinat file baru (lebar 100).
        const tf = document.createElementNS(SVG_NS, 'g');
        tf.setAttribute('transform', artworkTransform(slot));
        const tc = tf.transform.baseVal.consolidate();
        const tm = tc ? DOMMatrix.fromMatrix(tc.matrix) : new DOMMatrix();
        root.querySelectorAll('[data-kd-sticker]').forEach((el) => {
          const v = String(el.getAttribute('data-kd-vb') || '').split(' ').map(Number);
          if (!(v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0)) { el.removeAttribute('data-kd-vb'); return; }
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          [[v[0], v[1]], [v[0] + v[2], v[1]], [v[0], v[1] + v[3]], [v[0] + v[2], v[1] + v[3]]].forEach(([x, y]) => {
            const q = new DOMPoint(x, y).matrixTransform(tm);
            x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
          });
          el.setAttribute('data-kd-vb', [x0, y0, x1 - x0, y1 - y0].map((n) => round(n, 4)).join(' '));
        });
        doc.querySelectorAll('[data-kd-net]').forEach((el) => { el.removeAttribute('data-kd-net'); el.removeAttribute('data-kd-net-sig'); });
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(doc);
      }

      /* ---------- aksi ---------- */

      function renameAll() {
        if (!state.items.length) return View.toast('Belum ada ikon untuk diganti nama.', 'error');
        const { theme, designer } = parts();
        if (!theme || !designer) return View.toast('Nama tema atau nama desainer kosong.', 'error');
        state.items.forEach((it, i) => { it.fileName = formatName(i, it); });
        dz().namedOrder = orderKey();
        render();
        View.toast(`${state.items.length} file diganti nama sesuai urutan.`);
        // Langsung arahkan ke tombol Kirim
        const send = $('#kd-dz-send');
        if (send) {
          send.scrollIntoView({ block: 'center', behavior: 'smooth' });
          if (!send.disabled) {
            send.focus({ preventScroll: true });
            send.classList.remove('kd-send-flash');
            void send.offsetWidth;
            send.classList.add('kd-send-flash');
            setTimeout(() => send.classList.remove('kd-send-flash'), 2600);
          }
        }
      }

      function renameOne(id, value) {
        const item = byId(id);
        if (!item) return;
        const name = cleanPart(stem(value));
        if (name) item.fileName = name;
        else View.toast('Nama file tidak boleh kosong.', 'error');
        render();
      }

      function startRevision(id) {
        if (dz().sending) return;
        dz().revising = id;
        $('#kd-dz-revise-file').click();
      }

      async function applyRevision(file) {
        const id = dz().revising;
        dz().revising = null;
        const old = byId(id);
        if (!file || !old) return;
        if (!/\.svg$/i.test(file.name) && file.type !== 'image/svg+xml') return View.toast('Hanya file .svg yang didukung.', 'error');

        let asset;
        try {
          asset = await SvgAsset.fromFile(file);
        } catch (err) {
          return View.toast(err.message, 'error');
        }
        const index = state.items.indexOf(old);
        if (index < 0) return;
        const wasNamed = named();
        asset.replaceOf = { id: old.driveId, name: old.driveName };
        asset.fileName = `${baseOf(old.fileName || old.driveName)}${REVISI}`;
        URL.revokeObjectURL(old.thumb);
        state.items[index] = asset;
        if (state.selectedId === old.id) state.selectedId = null;
        if (wasNamed) dz().namedOrder = orderKey();
        App.refresh();
        View.toast(`Siap direvisi: ${asset.fileName}.svg — klik Kirim ke Drive.`);
      }

      async function trash(id) {
        const item = byId(id);
        if (!item || !item.driveId || dz().sending) return;
        const ok = await confirmDialog('Hapus dari Drive',
          `Pindahkan "${item.driveName}.svg" ke Sampah Google Drive?\n\nFile masih bisa dipulihkan dari Sampah Drive selama 30 hari.`);
        if (!ok) return;

        item.upload = { status: 'sending' };
        render();
        try {
          await api('designer_trash_svg', { file_id: item.driveId });
          const index = state.items.indexOf(item);
          if (index >= 0) App.removeItem(index);
          View.toast(`${item.driveName}.svg dipindah ke Sampah Drive.`);
        } catch (err) {
          item.upload = { status: 'error', message: err.message };
          render();
          View.toast(err.message, 'error');
        }
      }

      async function send(onlyFailed = false) {
        const d = dz();
        if (d.sending) return;
        if (state.drive.status !== 'success') return View.toast('Folder Drive belum terbaca. Klik Muat ulang dulu.', 'error');
        if (!named()) return View.toast('Klik "Ganti nama semua" dulu (wajib).', 'error');
        const found = issues();
        const errors = found.filter((x) => x.level === 'error');
        if (errors.length) return View.toast(errors[0].text, 'error');

        const targets = state.items.filter((it) => needsSync(it) && (!onlyFailed || (it.upload && it.upload.status === 'error')));
        if (!targets.length) return View.toast('Semua file sudah ada di Drive.');

        const warns = found.filter((x) => x.level === 'warn');
        if (warns.length) {
          const shown = warns.slice(0, 6).map((w) => `• ${w.text}`).join('\n');
          const ok = await confirmDialog('Ada peringatan',
            `${warns.length} peringatan terdeteksi:\n\n${shown}${warns.length > 6 ? '\n…' : ''}\n\nTetap kirim ke Drive?`);
          if (!ok) return;
        }

        d.sending = true;
        d.progress = { done: 0, ok: 0, fail: 0, total: targets.length };
        targets.forEach((it) => { it.upload = { status: 'queued' }; });
        render();

        for (const item of targets) {
          if (state.items.includes(item)) {
            item.upload = { status: 'sending' };
            render();
            try {
              const res = await api('designer_save_svg', {
                file_name: `${item.fileName}.svg`,
                content: contentOf(item),
                file_id: item.replaceOf ? '' : (item.driveId || ''),
                replace_file_id: item.replaceOf ? item.replaceOf.id : ''
              });
              item.driveId = res.file.id;
              item.driveName = stem(res.file.name);
              item.fileName = item.driveName;
              item.replaceOf = null;
              item.syncedTransform = transformKey(item);
              item.syncedColors = Colors.keyOf(item);
              item.alphaFixed = false;
              item.splitPart = false;
              item.geomEdited = false;
              item.upload = { status: 'done' };
              d.progress.ok++;
            } catch (err) {
              item.upload = { status: 'error', message: err.message };
              d.progress.fail++;
            }
          }
          d.progress.done++;
          render();
        }

        d.sending = false;
        render();
        const { ok, fail } = d.progress;
        View.toast(fail ? `${ok} terkirim, ${fail} gagal — klik "Kirim ulang yang gagal".` : `${ok} file terkirim ke Drive.`, fail ? 'error' : 'info');
      }

      /** Muat ulang membuang perubahan yang belum dikirim — tanyakan dulu. */
      async function confirmReload() {
        if (!isDesigner()) return true;
        if (dz().sending) {
          View.toast('Tunggu sampai pengiriman ke Drive selesai.', 'error');
          return false;
        }
        const unsent = state.items.filter(needsSync).length;
        return !unsent || confirmDialog('Muat ulang dari Drive',
          `${unsent} perubahan belum dikirim ke Drive dan akan hilang. Lanjutkan muat ulang?`);
      }

      function setBackground(value, opt = {}) {
        if (!value) return;
        if (value !== 'checker' && !BACKGROUNDS.some((b) => b.value === value)) customColor = value;
        state.background = value;
        Preview.sync();
        // Saat warna sedang digeser, jangan gambar ulang tombol latar: pemilih warna yang terbuka ikut terhapus & panelnya tertutup.
        if (!opt.live) renderBackground();
      }

      function reset() {
        state.background = 'checker';
        state.dz = { namedOrder: null, sending: false, revising: null, progress: null, open: false };
      }

      return {
        render, list, adopt, loaded, reset, renameAll, renameOne, startRevision, applyRevision,
        trash, send, confirmReload, setBackground, setBgExport, renderBackground, hasAlphaColor, toggle,
        busy: () => dz().sending
      };
    })();

    /* =====================================================================
     * 9. TAMPILAN (VIEW)
     * ===================================================================== */
    /* =====================================================================
     * POP-UP WARNA (gaya Canva) — menggantikan pemilih warna bawaan browser di semua
     * pengaturan warna Penata Icon. Input warna asli tetap dipakai (logika lama tidak
     * berubah): pop-up hanya mengisi nilainya. Selama diseret = event "input" (realtime),
     * saat pop-up ditutup = event "change" (disimpan, 1 langkah urungkan).
     * Hanya warna solid: EPS 10 Adobe Stock tidak mendukung gradasi & transparansi.
     * ===================================================================== */
    const ColorPop = (() => {
      const ROOTS = '#kd-modal, #kd-inspect';
      const RECENT_KEY = 'kd-warna-terakhir';
      let pop = null, cur = null, raf = 0;

      const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
      const norm = (value) => {
        const m = String(value || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (!m) return null;
        return '#' + (m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]).toLowerCase();
      };
      function hexToHsv(hex) {
        const n = parseInt(hex.slice(1), 16);
        const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        let h = 0;
        if (d) {
          if (max === r) h = ((g - b) / d) % 6;
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60;
          if (h < 0) h += 360;
        }
        return { h, s: max ? d / max : 0, v: max };
      }
      function hsvToHex(h, s, v) {
        const f = (n) => {
          const k = (n + h / 60) % 6;
          return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
        };
        return '#' + [f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('');
      }
      const recent = () => { try { return (JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') || []).filter((h) => norm(h)); } catch (e) { return []; } };
      function remember(hex) {
        try {
          const list = [hex, ...recent().filter((h) => h !== hex)].slice(0, 12);
          localStorage.setItem(RECENT_KEY, JSON.stringify(list));
        } catch (e) { /* abaikan */ }
      }

      function css() {
        if (document.getElementById('kd-cpop-css')) return;
        const st = document.createElement('style');
        st.id = 'kd-cpop-css';
        st.textContent = `
          #kd-cpop{position:fixed;z-index:10070;width:272px;background:#fff;border:1px solid #E5E7E9;border-radius:16px;box-shadow:0 12px 36px rgba(15,23,42,.22);padding:12px 14px 14px;font-family:inherit;color:#31353B;user-select:none;-webkit-user-select:none}
          #kd-cpop .cp-tab{display:flex;justify-content:center;margin:0 0 10px}
          #kd-cpop .cp-tab span{font-size:13px;font-weight:700;padding:2px 4px 8px;border-bottom:3px solid #2563EB;border-radius:0}
          #kd-cpop .cp-sv{position:relative;height:148px;border-radius:12px;cursor:crosshair;touch-action:none;background-image:linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,rgba(255,255,255,0))}
          #kd-cpop .cp-hue{position:relative;height:14px;margin-top:12px;border-radius:999px;cursor:pointer;touch-action:none;background:linear-gradient(to right,#f00 0%,#ff0 16.66%,#0f0 33.33%,#0ff 50%,#00f 66.66%,#f0f 83.33%,#f00 100%)}
          #kd-cpop .cp-dot{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 2px 6px rgba(0,0,0,.35);pointer-events:none}
          #kd-cpop .cp-hue .cp-dot{top:50%}
          #kd-cpop .cp-row{display:flex;gap:8px;margin-top:12px}
          #kd-cpop .cp-hexbox{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:40px;border:1px solid #E5E7E9;border-radius:10px;padding:0 10px}
          #kd-cpop .cp-hexbox:focus-within{border-color:#2563EB;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
          #kd-cpop .cp-chip{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
          #kd-cpop .cp-hex{flex:1;min-width:0;border:0;outline:0;background:transparent;font:600 13px ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;color:#31353B}
          #kd-cpop .cp-pip{width:40px;height:40px;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid #E5E7E9;border-radius:10px;background:#fff;cursor:pointer;color:#31353B}
          #kd-cpop .cp-pip:hover{background:#F3F4F5}
          #kd-cpop .cp-sec{margin-top:12px}
          #kd-cpop .cp-lbl{font-size:11px;font-weight:600;color:#6D7588;margin-bottom:6px}
          #kd-cpop .cp-sw{display:flex;flex-wrap:wrap;gap:6px}
          #kd-cpop .cp-s{position:relative;flex:none;box-sizing:border-box;width:26px;height:26px;min-width:26px;min-height:26px;max-width:26px;max-height:26px;aspect-ratio:1/1;padding:0;margin:0;border:0;border-radius:50%;-webkit-appearance:none;appearance:none;line-height:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
          #kd-cpop .cp-s:hover{transform:scale(1.08)}
          #kd-cpop .cp-s.on{box-shadow:0 0 0 2px #fff,0 0 0 4px #2563EB}
          #kd-cpop .cp-s i{position:absolute;top:-5px;right:-5px;min-width:14px;height:14px;padding:0 2px;border-radius:999px;background:#fff;border:1px solid #E5E7E9;font:700 8px/12px sans-serif;font-style:normal;color:#31353B;text-align:center}
          #kd-cpop .cp-note{margin-top:10px;font-size:10.5px;color:#6D7588;line-height:1.35}`;
        document.head.appendChild(st);
      }

      function sources() {
        let ini = [], lain = [], judulIni = 'Warna di ikon ini';
        const fromInspect = (typeof Inspect !== 'undefined' && Inspect.isOpen && Inspect.isOpen()) ? Inspect.colorSources() : null;
        if (fromInspect) { ini = fromInspect.ini; lain = fromInspect.lain; }
        else {
          try {
            const gaya = Colors.styleColors().map((h) => h.toLowerCase());
            ini = [...new Set([...gaya, ...Colors.paletteHex().map((c) => c.hex)])].slice(0, 24);
          } catch (e) { ini = []; }
          judulIni = 'Warna di ikon-ikon';
        }
        return { ini, lain, judulIni, terakhir: recent() };
      }

      function swatches(list, withCount) {
        return list.map((c) => {
          const hex = withCount ? c.hex : c;
          const tip = withCount ? `${hex.toUpperCase()} · dipakai di ${c.n} ikon lain` : hex.toUpperCase();
          return `<button type="button" class="cp-s${cur && cur.hex === hex ? ' on' : ''}" data-cp-hex="${hex}" style="background:${hex}" title="${tip}" aria-label="Pakai ${tip}">${withCount ? `<i>${c.n}</i>` : ''}</button>`;
        }).join('');
      }

      function build() {
        const src = sources();
        const sec = (label, html) => (html ? `<div class="cp-sec"><div class="cp-lbl">${label}</div><div class="cp-sw">${html}</div></div>` : '');
        const pip = typeof window.EyeDropper === 'function'
          ? `<button type="button" class="cp-pip" data-cp="pip" title="Ambil warna dari layar (pipet)" aria-label="Ambil warna dari layar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>`
          : '';
        pop.innerHTML = `
          <div class="cp-tab"><span>Warna solid</span></div>
          <div class="cp-sv" data-cp="sv"><div class="cp-dot" data-cp="svdot"></div></div>
          <div class="cp-hue" data-cp="hue"><div class="cp-dot" data-cp="huedot"></div></div>
          <div class="cp-row">
            <label class="cp-hexbox"><span class="cp-chip" data-cp="chip"></span><input class="cp-hex" data-cp="hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Kode warna HEX"></label>
            ${pip}
          </div>
          ${sec(src.judulIni, swatches(src.ini, false))}
          ${sec('Warna di ikon lain (rekomendasi agar seragam)', swatches(src.lain, true))}
          ${sec('Terakhir dipakai', swatches(src.terakhir, false))}
          <div class="cp-note">Perubahan langsung terlihat. Klik di luar / Esc untuk selesai. Hanya warna solid (EPS 10 Adobe Stock tidak mendukung gradasi & transparansi).</div>`;
      }

      function paint() {
        if (!pop || !cur) return;
        const { h, s, v } = cur.hsv;
        const sv = pop.querySelector('[data-cp="sv"]');
        sv.style.backgroundColor = hsvToHex(h, 1, 1);
        Object.assign(pop.querySelector('[data-cp="svdot"]').style, { left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: cur.hex });
        Object.assign(pop.querySelector('[data-cp="huedot"]').style, { left: `${h / 360 * 100}%`, background: hsvToHex(h, 1, 1) });
        pop.querySelector('[data-cp="chip"]').style.background = cur.hex;
        const hx = pop.querySelector('[data-cp="hex"]');
        if (document.activeElement !== hx) hx.value = cur.hex.toUpperCase();
        pop.querySelectorAll('.cp-s').forEach((b) => b.classList.toggle('on', b.dataset.cpHex === cur.hex));
      }

      /** Input asli yang dituju; bila sudah diganti (panel digambar ulang), cari penggantinya. */
      function target() {
        if (cur.input.isConnected) return cur.input;
        const alt = cur.sel ? document.querySelector(cur.sel) : null;
        if (alt) cur.input = alt;
        return cur.input;
      }

      function push(hex, now) {
        cur.hex = hex;
        paint();
        const send = () => {
          raf = 0;
          const inp = target();
          if (!inp || inp.value === cur.hex) return;
          inp.value = cur.hex;
          const lab = inp.closest('label');
          if (lab && lab.style && lab.style.background) { lab.style.background = cur.hex; lab.classList.remove('kd-checker'); }
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        };
        if (now) { if (raf) cancelAnimationFrame(raf); send(); }
        else if (!raf) raf = requestAnimationFrame(send);
      }

      function setHex(hex) {
        const h = norm(hex);
        if (!h) return false;
        const keepHue = cur.hsv.h;
        cur.hsv = hexToHsv(h);
        if (cur.hsv.s === 0 || cur.hsv.v === 0) cur.hsv.h = keepHue;
        push(h, true);
        return true;
      }

      function drag(el, onMove, e) {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const r = el.getBoundingClientRect();
          onMove(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1));
        };
        move(e);
        const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      }

      function place(anchor) {
        const r = (anchor.closest('label') || anchor).getBoundingClientRect();
        const W = pop.offsetWidth, H = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
        let left = r.left, top = r.bottom + 8;
        if (top + H > vh - 8) top = r.top - H - 8;
        if (top < 8) top = clamp(vh - H - 8, 8, vh);
        left = clamp(left, 8, Math.max(8, vw - W - 8));
        pop.style.left = `${left}px`;
        pop.style.top = `${top}px`;
      }

      function selectorOf(inp) {
        if (inp.id) return `#${CSS.escape(inp.id)}`;
        const a = [...inp.attributes].find((x) => x.name.startsWith('data-'));
        return a ? `input[type="color"][${a.name}="${CSS.escape(a.value)}"]` : null;
      }

      function open(inp) {
        if (cur) close();
        css();
        const start = norm(inp.value) || '#000000';
        cur = { input: inp, sel: selectorOf(inp), start, hex: start, hsv: hexToHsv(start) };
        pop = document.createElement('div');
        pop.id = 'kd-cpop';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', 'Pilih warna');
        build();
        (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(pop);
        place(inp);
        paint();
        pop.addEventListener('pointerdown', (e) => {
          const sv = e.target.closest('[data-cp="sv"]'), hue = e.target.closest('[data-cp="hue"]');
          if (sv) drag(sv, (x, y) => { cur.hsv.s = x; cur.hsv.v = 1 - y; push(hsvToHex(cur.hsv.h, cur.hsv.s, cur.hsv.v)); }, e);
          else if (hue) drag(hue, (x) => { cur.hsv.h = Math.min(359.9, x * 360); push(hsvToHex(cur.hsv.h, cur.hsv.s, cur.hsv.v)); }, e);
        });
        pop.addEventListener('click', async (e) => {
          const sw = e.target.closest('[data-cp-hex]');
          if (sw) return setHex(sw.dataset.cpHex);
          if (e.target.closest('[data-cp="pip"]')) {
            try {
              const res = await new window.EyeDropper().open();
              if (res && res.sRGBHex) setHex(res.sRGBHex);
            } catch (err) { /* dibatalkan */ }
          }
        });
        const hx = pop.querySelector('[data-cp="hex"]');
        hx.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); if (!setHex(hx.value)) View.toast('Kode warna tidak valid. Contoh: #31353B', 'error'); }
        });
        hx.addEventListener('input', () => { if (/^#?[0-9a-f]{6}$/i.test(hx.value.trim())) setHex(hx.value); });
        hx.addEventListener('blur', () => { hx.value = cur ? cur.hex.toUpperCase() : hx.value; });
      }

      function close() {
        if (!cur) return;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        const c = cur;
        cur = null;
        if (pop) { pop.remove(); pop = null; }
        const inp = c.input.isConnected ? c.input : (c.sel ? document.querySelector(c.sel) : null);
        if (c.hex !== c.start && inp) {
          if (inp.value !== c.hex) { inp.value = c.hex; inp.dispatchEvent(new Event('input', { bubbles: true })); }
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          remember(c.hex);
        }
      }

      // Klik input warna di Penata Icon → buka pop-up (pemilih bawaan browser tidak dibuka)
      document.addEventListener('click', (e) => {
        const inp = e.target;
        if (!(inp instanceof HTMLInputElement) || inp.type !== 'color' || !inp.closest(ROOTS) || inp.disabled) return;
        e.preventDefault();
        if (cur && cur.input === inp) return close();
        open(inp);
      }, true);
      // Klik di luar pop-up = selesai (perubahan disimpan)
      document.addEventListener('pointerdown', (e) => {
        if (!cur || !pop || pop.contains(e.target)) return;
        const lab = cur.input.closest('label');
        if (e.target === cur.input || (lab && lab.contains(e.target))) return;
        close();
      }, true);
      document.addEventListener('keydown', (e) => {
        if (!cur || e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        close();
      }, true);
      window.addEventListener('resize', () => { if (cur) close(); });

      return { open, close, isOpen: () => !!cur };
    })();

    /* =====================================================================
     * LAYAR PENUH (seperti Canva): Penata Ikon + Periksa detail memenuhi layar.
     * Tombol di header, atau Ctrl + Alt + P (Mac: ⌥ ⌘ P). Esc / tombol yang sama = keluar.
     * ===================================================================== */
    const Fullscreen = {
      mac: /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || ''),
      keys() { return this.mac ? '⌥ ⌘ P' : 'Ctrl + Alt + P'; },
      target() { return document.getElementById('kd-modal'); },
      supported() {
        const t = this.target() || document.documentElement;
        return !!(t.requestFullscreen || t.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
      },
      current() { return document.fullscreenElement || document.webkitFullscreenElement || null; },
      active() { const t = this.target(); return !!t && this.current() === t; },
      button() {
        return `<button type="button" data-fs aria-pressed="false" class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:bg-kd-surface hover:text-kd-ink transition-colors" title="Tampilkan layar penuh (${this.keys()})" aria-label="Tampilkan layar penuh">${icon('fsIn', 'w-5 h-5')}</button>`;
      },
      async enter() {
        const t = this.target();
        if (!t || this.active()) return;
        try {
          if (t.requestFullscreen) await t.requestFullscreen({ navigationUI: 'hide' });
          else if (t.webkitRequestFullscreen) t.webkitRequestFullscreen();
        } catch (err) {
          View.toast('Browser menolak layar penuh. Coba lagi dengan mengklik tombolnya.', 'error');
        }
      },
      async exit() {
        if (!this.active()) return;
        try {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch (err) { /* sudah keluar */ }
      },
      toggle() {
        if (!this.supported()) return View.toast('Browser ini belum mendukung layar penuh (mis. Safari di iPhone). Gunakan Chrome / Safari di iPad atau komputer.', 'error');
        return this.active() ? this.exit() : this.enter();
      },
      /** Samakan tampilan tombol & kelas modal dengan keadaan layar penuh sekarang. */
      sync() {
        const t = this.target();
        if (!t) return;
        const on = this.active();
        t.classList.toggle('kd-fs', on);
        t.querySelectorAll('[data-fs]').forEach((b) => {
          b.classList.toggle('hidden', !this.supported());
          b.setAttribute('aria-pressed', String(on));
          const label = on ? 'Keluar dari layar penuh' : 'Tampilkan layar penuh';
          b.title = `${label} (${on ? `Esc / ${this.keys()}` : this.keys()})`;
          b.setAttribute('aria-label', label);
          b.innerHTML = icon(on ? 'fsOut' : 'fsIn', 'w-5 h-5');
        });
      },
      init() {
        if (this.ready) return this.sync();
        this.ready = true;
        ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, () => this.sync()));
        document.addEventListener('click', (e) => {
          const b = e.target.closest && e.target.closest('#kd-modal [data-fs]');
          if (!b) return;
          e.preventDefault();
          e.stopPropagation();
          this.toggle();
        }, true);
        document.addEventListener('keydown', (e) => {
          const t = this.target();
          if (!t || t.classList.contains('hidden')) return;
          if (e.code === 'KeyP' && e.altKey && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            this.toggle();
          }
        }, true);
        this.sync();
      }
    };

    const View = {
      shell() {
        const sec = (key, title, ico, body, extra = '') => `
                <section class="kd-sec px-3 py-3 border-b border-kd-line" data-sec="${key}" ${extra}>
                  <button type="button" data-action="kd-sec" data-sec="${key}" class="kd-sec-head w-full flex items-center justify-between gap-2" aria-expanded="true">
                    <span class="kd-sec-title">${icon(ico, 'w-4 h-4 text-kd-brand')}${title}</span>
                    <span class="kd-sec-chev text-kd-muted">${icon('chevronDown', 'w-4 h-4')}</span>
                  </button>
                  <div class="kd-sec-body mt-2.5">${body}</div>
                </section>`;
        const nav = (key, ico, label, extra = '') => `<button type="button" data-action="kd-nav" data-nav="${key}" ${extra} class="kd-nav-btn" title="${label}" aria-label="${label}">${icon(ico, 'w-5 h-5')}<span>${label}</span></button>`;
        return `
        <div class="bg-kd-surface w-full max-w-[1680px] h-full sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="kd-title">
          <header class="bg-white px-2.5 sm:px-4 py-2 flex items-center gap-2 border-b border-kd-line">
            <button type="button" data-action="ui-toggle" id="kd-ui-toggle" class="hidden lg:grid w-9 h-9 shrink-0 rounded-lg place-items-center text-kd-muted hover:bg-kd-surface hover:text-kd-ink" title="Sembunyikan / tampilkan panel (Ctrl/Cmd + \\)" aria-label="Sembunyikan / tampilkan panel" aria-pressed="false">${icon('sidebar', 'w-5 h-5')}</button>
            <span class="hidden sm:grid w-8 h-8 shrink-0 rounded-lg bg-kd-brand text-white grid place-items-center">${icon('squares', 'w-4 h-4')}</span>
            <div class="min-w-0 flex-1 leading-tight">
              <h2 id="kd-title" class="font-extrabold text-sm sm:text-base text-kd-ink truncate">Penata Ikon</h2>
              <p id="kd-subtitle" class="text-[11px] text-kd-muted truncate">Kekal Designer</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-action="export-eps" data-export data-admin-only class="${CLS.btnOutline} !h-9 !px-3" title="EPS 10 untuk Shutterstock, Freepik, dll.">
                ${icon('download', 'w-4 h-4')}<span>EPS</span>
              </button>
              <button type="button" data-action="export-svg" data-export data-admin-only class="${CLS.btnPrimary} !h-9 !px-3" title="SVG untuk Adobe Stock">
                ${icon('download', 'w-4 h-4')}<span>SVG</span>
              </button>
              ${window.klTema ? `<button type="button" data-kl-tema class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:bg-kd-surface hover:text-kd-ink transition-colors" title="${window.klTema.gelap() ? 'Mode terang' : 'Mode gelap'}" aria-label="${window.klTema.gelap() ? 'Mode terang' : 'Mode gelap'}" aria-pressed="${window.klTema.gelap()}"><i class="fa-solid ${window.klTema.gelap() ? 'fa-sun text-amber-400' : 'fa-moon'}"></i></button>` : ''}
              ${Fullscreen.button()}
              <button type="button" data-action="close" class="w-9 h-9 shrink-0 rounded-lg grid place-items-center text-kd-muted hover:bg-kd-surface hover:text-kd-ink transition-colors" aria-label="Tutup penata ikon">
                ${icon('close')}
              </button>
            </div>
          </header>

          <div class="kd-body flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden overscroll-contain">
            <nav class="kd-rail hidden lg:flex flex-col items-stretch gap-1 w-[68px] shrink-0 bg-white border-r border-kd-line py-2 px-1.5" data-ui-panel aria-label="Alat penata ikon">
              ${nav('ikon', 'folder', 'Ikon')}
              ${nav('tata', 'squares', 'Tata letak')}
              ${nav('warna', 'swatch', 'Warna')}
              ${nav('garis', 'adjust', 'Garis')}
              ${nav('stiker', 'shapes', 'Stiker')}
              ${nav('kirim', 'upload', 'Kirim')}
              ${nav('ekspor', 'download', 'Ekspor', 'data-admin-only')}
            </nav>

            <aside id="kd-left" class="kd-panel lg:w-[272px] shrink-0 bg-white lg:border-r border-kd-line lg:overflow-y-auto min-w-0 p-3" data-ui-panel>
              <div class="flex items-center justify-between gap-2 mb-2">
                <h3 class="kd-sec-title">${icon('folder', 'w-4 h-4 text-kd-brand')}Ikon <span id="kd-upload-count" class="${CLS.chip} !py-0.5"></span></h3>
                <span class="flex items-center gap-2">
                  <a id="kd-drive-link" target="_blank" rel="noopener" class="hidden inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-kd-brand hover:underline" title="Buka folder Google Drive">
                    ${icon('external', 'w-3.5 h-3.5')}Drive
                  </a>
                  <button type="button" data-action="clear" class="inline-flex items-center gap-1 text-[11px] font-bold text-kd-danger hover:underline" title="Hapus semua ikon yang dimuat">${icon('trash', 'w-3.5 h-3.5')}Hapus</button>
                </span>
              </div>
              <div id="kd-drive-status" class="rounded-lg bg-kd-surface p-2 text-[11px]"></div>
              <div id="kd-split-note" class="hidden mt-2 space-y-2"></div>
              <div id="kd-slots" class="grid gap-1.5 mt-2"></div>
              <label id="kd-drop" class="mt-2 flex items-center gap-2 rounded-lg border-2 border-dashed border-kd-brand/40 bg-kd-brand-light/40 px-2.5 py-2 cursor-pointer hover:bg-kd-brand-light transition-colors" title="Tambah SVG / PDF / PNG / JPG manual">
                <span class="w-7 h-7 shrink-0 rounded-full bg-white text-kd-brand grid place-items-center shadow-kd-card">${icon('upload', 'w-4 h-4')}</span>
                <span class="min-w-0">
                  <span class="block text-xs font-bold text-kd-ink">Tambah SVG / PDF / PNG / JPG</span>
                  <span id="kd-upload-hint" class="block text-[10.5px] text-kd-muted truncate"></span>
                </span>
                <input id="kd-file" type="file" accept=".svg,image/svg+xml,.pdf,application/pdf,.png,image/png,.jpg,.jpeg,image/jpeg" multiple class="sr-only">
              </label>
              <div class="-mx-3 mt-3 border-t border-kd-line">
${sec('tata', 'Tata letak', 'squares', `
                  <div class="kd-lbl">Ikon per paket</div>
                  <div id="kd-counts" class="grid grid-cols-4 gap-1.5"></div>
                  <div class="grid grid-cols-3 gap-2 mt-2.5">
                    ${this.settingField('width', 'Lebar')}
                    ${this.settingField('gap', 'Jarak')}
                    ${this.settingField('padding', 'Tepi')}
                  </div>
                  <div class="flex items-center justify-between gap-3 mt-2.5" title="Ruang kosong di dalam viewBox diabaikan, jadi jarak diukur dari tepi gambar.">
                    <span class="text-xs font-semibold text-kd-ink">Pangkas ke batas objek <span class="kd-info">i</span></span>
                    <button type="button" id="kd-trim" role="switch" data-action="trim" class="relative shrink-0 self-center w-11 h-6 min-h-0 p-0 rounded-full transition-colors" style="min-height:24px;height:24px;width:44px;">
                      <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"></span>
                    </button>
                  </div>`)}
              </div>
            </aside>

            <main class="kd-center flex-1 min-w-0 flex flex-col bg-kd-surface lg:min-h-0">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-3 pt-2.5">
                <span class="text-[11px] text-kd-muted whitespace-nowrap" title="Ukuran frame · susunan">Frame <b id="kd-frame-size" class="text-kd-ink"></b> · <span id="kd-grid-info"></span></span>
                <span id="kd-bg-chip" class="inline-flex items-center gap-1 text-[11px] text-kd-muted whitespace-nowrap"><span class="kd-checker w-3 h-3 rounded-sm border border-kd-line"></span>Latar transparan</span>
                <div id="kd-bg" class="flex flex-wrap items-center gap-1"></div>
                <span class="flex-1"></span>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" id="kd-outline-btn" data-action="outline" aria-pressed="false" title="Outline: tampilkan garis bentuk saja untuk semua ikon" aria-label="Outline" class="w-8 h-8 shrink-0 rounded-lg border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand">${icon('outline', 'w-4 h-4')}</button>
                  <button type="button" id="kd-multi-btn" data-action="multi-toggle" aria-pressed="false" title="Pilih beberapa ikon sekaligus (bisa juga Shift / Ctrl + klik)" aria-label="Pilih beberapa" class="w-8 h-8 shrink-0 rounded-lg border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand">${icon('squares', 'w-4 h-4')}</button>
                  <button type="button" data-action="inspect" title="Periksa detail: zoom & edit tiap ikon (atau klik dua kali ikon)" aria-label="Periksa detail" class="w-8 h-8 shrink-0 rounded-lg border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand">${icon('search', 'w-4 h-4')}</button>
                  <span class="w-px h-5 bg-kd-line mx-0.5"></span>
                  <button type="button" data-action="reset-order" title="Urutan awal: kembalikan urutan ikon seperti semula" aria-label="Urutan awal" class="w-8 h-8 shrink-0 rounded-lg border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand">${icon('refresh', 'w-4 h-4')}</button>
                  <button type="button" data-action="shuffle" title="Acak urutan ikon" aria-label="Acak urutan" class="w-8 h-8 shrink-0 rounded-lg border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand !bg-kd-brand-light">${icon('shuffle', 'w-4 h-4')}</button>
                  <span id="kd-preview-info" class="kd-info !w-5 !h-5 !text-[10px] ml-0.5" title="">i</span>
                  <span id="kd-preview-hint" class="sr-only"></span>
                </div>
              </div>
              <div id="kd-stage" class="kd-stage flex-1 min-h-[260px] lg:min-h-0 m-3 rounded-xl bg-white/60 p-3 sm:p-5 flex items-center justify-center"></div>
            </main>

            <aside id="kd-right" class="kd-panel overflow-y-auto lg:w-[340px] shrink-0 bg-white lg:border-l border-kd-line min-w-0" data-ui-panel>
                <section class="kd-sec px-3 py-3 border-b border-kd-line" data-sec="warna">
                  <div class="flex items-end gap-0.5 border-b border-kd-line mb-2.5" role="tablist" aria-label="Warna & garis ikon">
                    <button type="button" id="kd-tab-colors" data-action="kd-tab" data-tab="colors" role="tab" aria-controls="kd-tabpanel-colors" aria-selected="true"
                      class="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap -mb-px px-2 py-2 border-b-2 border-kd-brand text-[13px] font-bold text-kd-ink">
                      ${icon('swatch', 'w-4 h-4 text-kd-brand shrink-0')}<span>Warna</span><span id="kd-colors-count" class="${CLS.chip} !py-0 !px-1.5 !text-[10px]"></span>
                    </button>
                    <button type="button" id="kd-tab-stroke" data-action="kd-tab" data-tab="stroke" role="tab" aria-controls="kd-tabpanel-stroke" aria-selected="false" tabindex="-1"
                      class="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap -mb-px px-2 py-2 border-b-2 border-transparent text-[13px] font-bold text-kd-muted hover:text-kd-ink">
                      ${icon('adjust', 'w-4 h-4 text-kd-brand shrink-0')}<span>Garis</span><span id="kd-stk-count" class="${CLS.chip} !py-0 !px-1.5 !text-[10px]"></span>
                    </button>
                    <span class="ml-auto inline-flex items-center gap-1 pb-1 shrink-0">
                      <button type="button" data-action="hist-undo" data-hist="undo" disabled class="w-7 h-7 rounded-md border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand opacity-40" aria-label="Urungkan" title="Urungkan (Ctrl/Cmd+Z)">${icon('undo', 'w-4 h-4')}</button>
                      <button type="button" data-action="hist-redo" data-hist="redo" disabled class="w-7 h-7 rounded-md border border-kd-line bg-white grid place-items-center text-kd-ink hover:border-kd-brand hover:text-kd-brand opacity-40" aria-label="Ulangi" title="Ulangi">${icon('redo', 'w-4 h-4')}</button>
                    </span>
                  </div>
                  <div id="kd-item-colors" class="hidden mb-2.5 rounded-lg border border-kd-line bg-kd-surface/60 p-2"></div>
                  <div id="kd-tabpanel-colors" role="tabpanel" aria-labelledby="kd-tab-colors">
                    <div id="kd-palette" class="mb-2.5"></div>
                    <div class="flex items-center gap-2 mb-1.5">
                      <p id="kd-colors-note" class="text-xs text-kd-muted min-w-0 flex-1"></p>
                      <button type="button" id="kd-colors-reset" data-action="colors-reset" class="hidden inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-kd-brand hover:underline" title="Kembalikan semua warna">${icon('refresh', 'w-3.5 h-3.5')}Kembalikan</button>
                    </div>
                    <div id="kd-colors"></div>
                  </div>
                  <div id="kd-tabpanel-stroke" role="tabpanel" aria-labelledby="kd-tab-stroke" class="hidden"></div>
                </section>
${sec('stiker', 'Stiker', 'shapes', '<div id="kd-sticker"></div>')}
                <section id="kd-dz-card" class="kd-sec px-3 py-3 border-b border-kd-line" data-sec="kirim">
                  <div id="kd-dz-head" class="flex flex-wrap items-center justify-between gap-2 mb-3 select-none outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-kd-brand/30">
                    <h3 class="kd-sec-title">${icon('folder', 'w-4 h-4 text-kd-brand')}Nama file &amp; kirim ke Drive</h3>
                    <span class="flex items-center gap-1.5">
                      <span id="kd-dz-count" class="${CLS.chip}"></span>
                      <span id="kd-dz-chevron" class="hidden w-7 h-7 rounded-md grid place-items-center text-kd-muted transition-transform">${icon('chevronDown', 'w-4 h-4')}</span>
                    </span>
                  </div>
                  <div id="kd-dz-body">
                  <div id="kd-dz-format" class="rounded-xl bg-kd-surface p-3 text-xs"></div>
                  <button type="button" id="kd-dz-rename" data-action="dz-rename-all" class="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg font-bold text-sm transition-colors w-full mt-3 kd-rename-todo">
                    ${icon('adjust', 'w-4 h-4')}<span class="kd-rename-label">Ganti nama semua</span><span class="kd-rename-tag text-[10px] font-extrabold uppercase rounded px-1.5 py-0.5">wajib</span>
                  </button>
                  <ul id="kd-dz-issues" class="mt-3 space-y-1"></ul>
                  <div id="kd-dz-list" class="mt-2 divide-y divide-kd-line"></div>
                  <div id="kd-dz-progress" class="hidden mt-4">
                    <div class="flex justify-between gap-2 text-xs font-semibold text-kd-muted mb-1"><span id="kd-dz-progress-text"></span><span id="kd-dz-progress-pct"></span></div>
                    <div class="h-2 rounded-full bg-kd-surface overflow-hidden"><div id="kd-dz-bar" class="h-full rounded-full bg-kd-brand transition-all duration-300" style="width:0%"></div></div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 mt-4">
                    <button type="button" id="kd-dz-send" data-action="dz-send" class="${CLS.btnPrimary} flex-1 max-sm:basis-full">${icon('upload', 'w-4 h-4')}<span>Kirim ke Drive</span></button>
                    <button type="button" id="kd-dz-retry" data-action="dz-retry" class="hidden ${CLS.btnOutline} max-sm:w-full">${icon('refresh', 'w-4 h-4')}Kirim ulang yang gagal</button>
                  </div>
                  <p id="kd-dz-hint" class="mt-2 text-xs"></p>
                  <input id="kd-dz-revise-file" type="file" accept=".svg,image/svg+xml" class="sr-only">
                  </div>
                </section>

${sec('ekspor', 'Ekspor untuk microstock', 'download', `
                  <div class="grid gap-2 items-start">
                    <label class="block">
                      <span class="block text-xs text-kd-muted mb-1">Ukuran ekspor</span>
                      <select id="kd-scale" class="w-full h-10 rounded-lg border border-kd-line px-3 text-sm font-semibold text-kd-ink bg-white outline-none focus:border-kd-brand focus:ring-2 focus:ring-kd-brand/20">
                        <option value="auto">Otomatis (min. ${STOCK_MP.min} MP)</option>
                        ${EXPORT_SCALES.map((s) => `<option value="${s}">Skala ${s}×</option>`).join('')}
                      </select>
                    </label>
                    <div class="rounded-xl bg-kd-surface px-3 py-2 text-xs text-kd-muted space-y-1">
                      <div class="flex justify-between gap-2"><span>Artboard</span><b id="kd-output-size" class="text-kd-ink"></b></div>
                      <div class="flex justify-between gap-2"><span>Artwork</span><b id="kd-artwork-size" class="text-kd-ink"></b></div>
                      <div id="kd-mp-status" class="flex items-center gap-1 font-semibold"></div>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2 mt-3">
                    <button type="button" data-action="export-svg" data-export class="flex flex-col items-center justify-center gap-0.5 py-2.5 rounded-lg bg-kd-brand text-white font-bold text-sm hover:bg-kd-brand-dark disabled:bg-[#BFC9D9] disabled:cursor-not-allowed transition-colors">
                      <span class="inline-flex items-center gap-2">${icon('download')}Ekspor SVG</span>
                      <span class="text-[11px] font-semibold opacity-90">Adobe Stock</span>
                    </button>
                    <button type="button" data-action="export-eps" data-export class="flex flex-col items-center justify-center gap-0.5 py-2.5 rounded-lg border border-kd-brand text-kd-brand font-bold text-sm hover:bg-kd-brand-light disabled:border-[#BFC9D9] disabled:text-[#BFC9D9] disabled:bg-white disabled:cursor-not-allowed transition-colors">
                      <span class="inline-flex items-center gap-2">${icon('download')}Ekspor EPS 10</span>
                      <span class="text-[11px] font-semibold opacity-90">Shutterstock, Freepik, dll.</span>
                    </button>
                  </div>
                  <p id="kd-export-hint" class="flex items-center gap-1.5 mt-3 text-xs"></p>
                  <ul id="kd-warnings" class="mt-2 space-y-1 lg:max-h-72 lg:overflow-y-auto lg:pr-1"></ul>
                  <div id="kd-adobe" class="mt-4 rounded-xl border border-rose-200 bg-rose-50/60 p-3"></div>
`, 'data-admin-only')}
            </aside>
          </div>
        </div>

        <div id="kd-toast" role="status" aria-live="polite" class="fixed left-1/2 bottom-6 z-[80] -translate-x-1/2 translate-y-4 opacity-0 pointer-events-none px-4 py-2.5 rounded-lg text-white text-sm font-semibold shadow-lg transition-all"></div>`;
      },

      previewHint() {
        const items = activeItems();
        const index = items.findIndex((it) => it.id === state.selectedId);
        const nSel = selectedIds().length;
        const link = (act, label) => `<button type="button" data-action="${act}" class="font-bold text-kd-brand hover:underline">${label}</button>`;
        if (state.multiMode || nSel > 1) {
          $('#kd-preview-hint').innerHTML = `<b class="text-kd-ink">${nSel ? `${nSel} ikon terpilih` : 'Pilih beberapa aktif'}</b> — klik ikon untuk menambah / mengurangi pilihan. Warna ikon terpilih &amp; Stiker "Ikon terpilih" hanya mengenai ikon ini. ${link('multi-all', 'Pilih semua')} · ${link('multi-clear', 'Batal pilih')}`;
          return;
        }
        $('#kd-preview-hint').innerHTML = index < 0
          ? 'Klik ikon untuk memutar. Seret ikon ke posisi ikon lain untuk menukar urutan — jarak tetap sesuai aturan. Klik dua kali ikon untuk zoom &amp; periksa detail.'
          : `<b class="text-kd-ink">Ikon ${index + 1} · ${items[index].rotation || 0}°${items[index].flipX ? ' · dibalik horizontal' : ''}${items[index].flipY ? ' · dibalik vertikal' : ''}</b> — seret bulatan untuk memutar (Shift = kelipatan 15°, tombol [ ] = 1°). Tombol flip atau H / V untuk membalik. Klik label derajat untuk kembali ke 0°, Esc untuk selesai.`;
      },

      adobe() {
        const project = state.project || {};
        const payload = AdobeBridge.payload(project);
        const { keywordsMin, keywordsMax } = AdobeBridge.LIMITS;
        const count = payload.keywords.length;
        const notes = [
          !payload.title ? 'Judul tema belum diisi di Kelola Stok Tema.' : '',
          count < keywordsMin ? `Keyword baru ${count}, Adobe Stock minta minimal ${keywordsMin}.` : '',
          payload.droppedKeywords ? `${payload.droppedKeywords} keyword terakhir dibuang (maks. ${keywordsMax}).` : ''
        ].filter(Boolean);

        $('#kd-adobe').innerHTML = `
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1 text-xs">
              <span class="block font-bold text-ink">Upload ke Adobe Stock</span>
              <span class="block text-muted truncate">Judul: <b class="text-ink">${escapeHtml(payload.title || '-')}</b></span>
              <span class="block text-muted">Keyword: <b class="text-ink">${count}</b> / ${keywordsMax}</span>
            </div>
            <button type="button" data-action="upload-adobe" class="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 disabled:bg-[#BFC9D9] disabled:cursor-not-allowed transition-colors" ${payload.title ? '' : 'disabled'}>
              ${icon('external', 'w-4 h-4')}${project.adobeInfo ? 'Buka Adobe lagi' : 'Upload Adobe'}
            </button>
          </div>
          ${notes.map((t) => `<p class="flex items-start gap-1.5 mt-2 text-xs text-[#AA5A00]">${icon('warning', 'w-4 h-4 shrink-0')}${escapeHtml(t)}</p>`).join('')}
          ${project.adobeInfo
            ? `<p class="flex items-start gap-1.5 mt-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">${icon('check', 'w-4 h-4 shrink-0 text-rose-600')}${escapeHtml(project.adobeInfo)}</p>`
            : `<p class="mt-2 text-[11px] text-muted">Ekspor SVG dulu → unggah file di Adobe Stock → klik <b>Isi Metadata</b> pada panel KEKAL Adobe Helper.</p>`}`;
      },

      drive() {
        const { status, message, folderName, total, skipped = [], invalid = 0 } = state.drive;
        const url = state.project && state.project.folderUrl;
        const link = $('#kd-drive-link');
        link.classList.toggle('hidden', !hasDriveFolder(url));
        if (hasDriveFolder(url)) link.href = url;
        // Mode desainer: tautan cadangan — lebih kecil, abu-abu, dengan keterangan saat disorot
        const designer = state.mode === 'designer';
        [['text-kd-brand', !designer], ['font-bold', !designer], ['text-xs', !designer],
          ['text-kd-muted', designer], ['hover:text-kd-ink', designer], ['font-semibold', designer], ['text-[11px]', designer]]
          .forEach(([cls, on]) => link.classList.toggle(cls, on));
        link.firstElementChild.setAttribute('class', designer ? 'w-3.5 h-3.5' : 'w-4 h-4');
        link.title = designer ? 'Untuk cek manual, hapus file non-SVG, atau pulihkan dari Sampah' : '';

        const reload = `<button type="button" data-action="drive-reload" class="shrink-0 inline-flex items-center gap-1 font-bold text-kd-brand hover:underline">${icon('refresh', 'w-4 h-4')}Muat ulang</button>`;
        const notes = [
          total > 12 ? `${total} file SVG ditemukan, 12 pertama dimuat` : '',
          skipped.length ? `${skipped.length} file bukan SVG dilewati` : '',
          invalid ? `${invalid} file SVG rusak/tidak valid` : ''
        ].filter(Boolean).map((t) => `<span class="block text-[#AA5A00] mt-0.5">${escapeHtml(t)}</span>`).join('');

        const views = {
          idle: `<span class="text-kd-muted">Baris ini belum punya folder Drive. Tambahkan file SVG secara manual.</span>`,
          loading: `<span class="flex items-center gap-2 text-kd-muted"><span class="w-4 h-4 rounded-full border-2 border-kd-brand border-t-transparent animate-spin"></span>Membaca file SVG dari Google Drive…</span>`,
          success: `
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="flex items-center gap-1.5 font-bold text-kd-ink">${icon('folder', 'w-4 h-4 shrink-0 text-kd-brand')}<span class="truncate">${escapeHtml(folderName || 'Folder Drive')}</span></span>
                <span class="block text-kd-muted mt-0.5">${total} file SVG di folder</span>${notes}
              </div>${reload}
            </div>`,
          error: `<div class="flex items-start justify-between gap-2"><span class="text-kd-danger font-semibold">${escapeHtml(message || 'Gagal membaca Drive.')}</span>${reload}</div>`
        };
        $('#kd-drive-status').innerHTML = views[status] || views.idle;
      },

      settingField(key, label) {
        const [min, max] = SETTING_LIMITS[key];
        return `
          <label class="block">
            <span class="block text-[11px] text-kd-muted mb-0.5">${label}</span>
            <span class="relative block">
              <input data-setting="${key}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${state.settings[key]}" class="${CLS.input} !h-8 !pl-2 !pr-7 !text-xs">
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-kd-muted pointer-events-none">px</span>
            </span>
          </label>`;
      },

      counts() {
        $('#kd-counts').innerHTML = COUNT_OPTIONS.map(({ count, grid }) => {
          const active = count === state.count;
          const tone = active
            ? 'border-kd-brand bg-kd-brand-light text-kd-brand-dark'
            : 'border-kd-line text-kd-ink hover:border-kd-brand';
          return `
            <button type="button" data-action="count" data-count="${count}" aria-pressed="${active}"
              class="rounded-lg border py-1.5 text-center transition-colors ${tone}" title="${count} ikon · ${grid}">
              <span class="block text-sm font-extrabold leading-none">${count}</span>
              <span class="block text-[10px] mt-0.5 ${active ? '' : 'text-kd-muted'}">${grid}</span>
            </button>`;
        }).join('');
      },

      slots() {
        const { cols } = Layout.gridFor(state.count);
        const total = Math.max(state.count, state.items.length);
        const box = $('#kd-slots');
        box.className = `grid gap-2 ${cols === 4 ? 'grid-cols-4' : 'grid-cols-3'}`;

        box.innerHTML = Array.from({ length: total }, (_, i) => {
          const item = state.items[i];
          if (!item) {
            return `
              <button type="button" data-action="pick" class="aspect-square rounded-lg border border-dashed border-[#BFC9D9] text-[#BFC9D9] grid place-items-center hover:border-kd-brand hover:text-kd-brand transition-colors" aria-label="Tambah ikon ${i + 1}">
                ${icon('plus')}
              </button>`;
          }
          const unused = i >= state.count;
          return `
            <div class="relative aspect-square rounded-lg border ${unused ? 'border-dashed border-kd-line opacity-50' : 'border-kd-line'} kd-checker overflow-hidden group" title="${escapeHtml(item.name)}">
              <img src="${item.thumb}" alt="${escapeHtml(item.name)}" class="w-full h-full object-contain p-2" draggable="false">
              <span class="absolute left-1 top-1 min-w-[18px] h-[18px] px-1 rounded-full ${unused ? 'bg-kd-muted' : 'bg-kd-brand'} text-white text-[10px] font-bold grid place-items-center">${unused ? '–' : i + 1}</span>
              ${item.warnings.length || Frame.oversized(item) ? `<span class="absolute left-1 bottom-1 flex items-center gap-0.5">
                ${item.warnings.length ? `<span class="text-[#FF7A00]" title="${escapeHtml(item.warnings.join(', '))}">${icon('warning', 'w-4 h-4')}</span>` : ''}
                ${Frame.oversized(item) ? `<button type="button" data-action="frame-fix" data-id="${item.id}" class="w-5 h-5 rounded-full bg-[#FFF5E6] border border-[#FFB766] text-[#AA5A00] hover:bg-[#FFE7C7] grid place-items-center shadow-kd-card" title="Frame terlalu lebar — klik untuk memangkas ke batas gambar" aria-label="Pangkas frame ikon ${i + 1}">${icon('crop', 'w-3 h-3')}</button>` : ''}
              </span>` : ''}
              <button type="button" data-action="inspect" data-id="${item.id}" class="absolute right-1 bottom-1 w-5 h-5 rounded-full bg-white/90 text-kd-muted hover:text-kd-brand grid place-items-center shadow-kd-card" title="Periksa detail (zoom &amp; outline)" aria-label="Periksa detail ${escapeHtml(item.name)}">
                ${icon('search', 'w-3.5 h-3.5')}
              </button>
              <button type="button" data-action="remove" data-index="${i}" class="absolute right-1 top-1 w-5 h-5 rounded-full bg-white/90 text-kd-muted hover:text-kd-danger grid place-items-center shadow-kd-card" aria-label="Hapus ${escapeHtml(item.name)}">
                ${icon('close', 'w-3.5 h-3.5')}
              </button>
            </div>`;
        }).join('');

        const used = activeItems().length;
        const extra = state.items.length - used;
        $('#kd-upload-count').textContent = `${used}/${state.count}`;
        $('#kd-upload-hint').textContent = extra > 0
          ? `${extra} ikon di luar jumlah terpilih tidak masuk frame`
          : `Butuh ${state.count} ikon · bisa pilih beberapa sekaligus`;
      },

      trim() {
        const on = state.settings.trim;
        const btn = $('#kd-trim');
        btn.setAttribute('aria-checked', String(on));
        btn.classList.toggle('bg-kd-brand', on);
        btn.classList.toggle('bg-[#BFC9D9]', !on);
        btn.firstElementChild.style.transform = on ? 'translateX(20px)' : 'translateX(0)';
      },

      stats() {
        const { frameW, frameH, cols, rows } = state.layout;
        const size = ExportSize.summary();
        const missing = state.count - activeItems().length;

        $('#kd-frame-size').textContent = `${round(frameW, 2)} × ${round(frameH, 2)}`;
        $('#kd-grid-info').textContent = `${rows} baris × ${cols} kolom`;
        $('#kd-output-size').textContent = `${size.frameW} × ${size.frameH} px`;
        $('#kd-artwork-size').textContent = `${size.artW} × ${size.artH} px · ${size.artMp.toFixed(2)} MP`;
        const mp = $('#kd-mp-status');
        const okMp = size.status === 'ok';
        mp.className = `flex items-center gap-1 font-semibold ${okMp ? 'text-kd-brand-dark' : 'text-[#AA5A00]'}`;
        mp.innerHTML = okMp
          ? `${icon('check', 'w-4 h-4')}Memenuhi syarat Shutterstock (${STOCK_MP.min}–${STOCK_MP.max} MP)`
          : `${icon('warning', 'w-4 h-4')}${size.status === 'small' ? `Artwork di bawah ${STOCK_MP.min} MP — naikkan skala` : `Artwork di atas ${STOCK_MP.max} MP — turunkan skala`}`;
        document.querySelectorAll('[data-export]').forEach((btn) => { btn.disabled = missing > 0; });

        const hint = $('#kd-export-hint');
        hint.className = `flex items-center gap-1.5 mt-3 text-xs ${missing > 0 ? 'text-kd-muted' : 'text-kd-brand-dark font-semibold'}`;
        hint.innerHTML = missing > 0
          ? `${icon('warning', 'w-4 h-4')}Unggah ${missing} ikon lagi untuk mengaktifkan ekspor.`
          : exportBackground()
            ? `${icon('warning', 'w-4 h-4 text-[#AA5A00]')}<span class="text-[#AA5A00]">Siap diekspor dengan latar ${exportBackground()} (lapisan paling bawah), tanpa elemen bantu.</span>`
            : `${icon('check', 'w-4 h-4')}Siap diekspor: latar transparan, tanpa elemen bantu.`;

        const alphaCount = activeItems().filter((item) => item.warnings.includes(WARN.opacity)).length;
        const strayItems = activeItems().map((item, i) => ({ item, i, n: Cleanup.count(item) })).filter((x) => x.n);
        const lineItems = activeItems().map((item, i) => ({ item, i, n: Cleanup.countLines(item) })).filter((x) => x.n);
        const strokeItems = activeItems().map((item, i) => ({ item, i, n: Outline.count(item), m: Outline.markers(item) })).filter((x) => x.n || x.m);
        const strokeFixable = strokeItems.filter((x) => x.n).length;
        const frameItems = activeItems().map((item, i) => ({ item, i })).filter((x) => Frame.oversized(x.item));
        const flatCount = activeItems().filter((item) => Flatten.needs(item)).length;
        $('#kd-warnings').innerHTML = (alphaCount > 1 || strayItems.length > 1 || strokeFixable > 1 || lineItems.length > 1 || frameItems.length > 1 || flatCount > 1
          ? `<li class="flex flex-wrap justify-end gap-1.5">${flatCount > 1 ? Flatten.button(null, `Flatten semua (${flatCount})`) : ''}${alphaCount > 1 ? Alpha.button(null, 'Hilangkan semua transparansi') : ''}${strayItems.length > 1 ? Cleanup.button(null, 'Bersihkan semua titik liar') : ''}${lineItems.length > 1 ? Cleanup.lineButton(null, 'Bersihkan semua garis liar') : ''}${strokeFixable > 1 ? Outline.button(null, 'Ubah semua garis ke fill') : ''}${frameItems.length > 1 ? Frame.button(null, `Pangkas semua frame (${frameItems.length})`) : ''}</li>` : '')
          + frameItems.map(({ item, i }) =>
            `<li class="flex flex-wrap items-start gap-1.5 text-xs text-[#AA5A00] bg-[#FFF5E6] rounded-lg px-2.5 py-1.5">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) ${escapeHtml(Frame.note(item))}.</span>${Frame.button(item.id)}</li>`).join('')
          + strokeItems.map(({ item, i, n, m }) =>
            `<li class="flex flex-wrap items-start gap-1.5 text-xs text-[#AA5A00] bg-[#FFF5E6] rounded-lg px-2.5 py-1.5">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) ${escapeHtml(Outline.note(n, m))}.</span>${n ? Outline.button(item.id, 'Ubah ke fill') : ''}</li>`).join('')
          + lineItems.map(({ item, i, n }) =>
            `<li class="flex flex-wrap items-start gap-1.5 text-xs text-[#AA5A00] bg-[#FFF5E6] rounded-lg px-2.5 py-1.5">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) ${escapeHtml(Cleanup.noteLines(n))}.</span>${Cleanup.lineButton(item.id, 'Bersihkan')}</li>`).join('')
          + strayItems.map(({ item, i, n }) =>
            `<li class="flex flex-wrap items-start gap-1.5 text-xs text-[#AA5A00] bg-[#FFF5E6] rounded-lg px-2.5 py-1.5">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) ${escapeHtml(Cleanup.note(n))}.</span>${Cleanup.button(item.id, 'Bersihkan')}</li>`).join('')
          + activeItems()
          .map((item, i) => item.warnings.map((w) =>
            `<li class="flex flex-wrap items-start gap-1.5 text-xs text-[#AA5A00] bg-[#FFF5E6] rounded-lg px-2.5 py-1.5">${icon('warning', 'w-4 h-4 shrink-0')}<span class="min-w-0 flex-1"><b>Ikon ${i + 1}</b> (${escapeHtml(item.name)}) ${escapeHtml(w)}.</span>${w === WARN.opacity ? Alpha.button(item.id, 'Hilangkan') : ''}${w === WARN.effect ? Flatten.button(item.id) : ''}</li>`
          ).join('')).join('');
      },

      toast: (() => {
        let timer = null;
        return (message, type = 'info') => {
          const el = $('#kd-toast');
          el.textContent = message;
          el.classList.toggle('bg-kd-danger', type === 'error');
          el.classList.toggle('bg-kd-ink', type !== 'error');
          el.classList.remove('opacity-0', 'translate-y-4');
          clearTimeout(timer);
          timer = setTimeout(() => el.classList.add('opacity-0', 'translate-y-4'), 2800);
        };
      })()
    };

    /* =====================================================================
     * 10. CONTROLLER (APP)
     * ===================================================================== */
    const App = {
      modal: null,
      requestSeq: 0,
      previousOverflow: '',

      /** Bangun modal sekali saja, saat pertama kali dibuka. */
      mount() {
        if (this.modal) return;
        const style = document.createElement('style');
        style.id = 'kd-styles';
        style.textContent = STYLES;
        document.head.appendChild(style);

        this.modal = document.createElement('div');
        this.modal.id = 'kd-modal';
        this.modal.className = 'fixed inset-0 z-[70] hidden flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4';
        this.modal.innerHTML = View.shell();
        document.body.appendChild(this.modal);

        $('#kd-scale').value = String(state.settings.scale);
        Preview.mount($('#kd-stage'));
        this.bindEvents(this.modal);
        this.uiRestore();
        View.trim();
        Sticker.mount($('#kd-sticker'));
        Fullscreen.init();
      },

      /** Buka modal untuk satu baris laporan dan muat ikon dari folder Drive-nya. */
      open(project = {}) {
        this.mount();
        state.project = {
          id: String(project.id || ''),
          folderUrl: String(project.folderUrl || ''),
          title: String(project.title || ''),
          designer: String(project.designer || ''),
          judul: String(project.judul || ''),
          keyword: String(project.keyword || ''),
          adobeInfo: String(project.adobeInfo || ''),
          onAdobeUpload: typeof project.onAdobeUpload === 'function' ? project.onAdobeUpload : null,
          style: String(project.style || ''),
          total: Number(project.count) || 0
        };
        // Mode desainer: tanpa ekspor microstock, dengan ganti nama & kirim ke Drive
        state.mode = project.mode === 'designer' ? 'designer' : 'admin';
        Komen.mulai(project);
        state.colors = {};
        Designer.reset();
        this.modal.querySelectorAll('[data-admin-only]').forEach((el) => el.classList.toggle('hidden', state.mode !== 'admin'));
        this.modal.querySelectorAll('[data-designer-only]').forEach((el) => el.classList.toggle('hidden', state.mode !== 'designer'));
        state.count = pickCount(Number(project.count) || 0);
        this.resetItems();

        $('#kd-title').textContent = state.project.title ? `Penata Ikon · ${state.project.title}` : 'Penata Ikon';
        $('#kd-subtitle').textContent = [state.project.designer, `Nilai ${Number(project.count) || 0} ikon`].filter(Boolean).join(' · ');

        this.previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        this.modal.classList.remove('hidden');
        this.modal.querySelector('.overflow-y-auto').scrollTop = 0;
        this.refresh();
        View.adobe();

        if (hasDriveFolder(state.project.folderUrl)) {
          this.loadFromDrive();
        } else {
          state.drive = { status: 'idle' };
          View.drive();
        }
      },

      close() {
        if (!this.modal || this.modal.classList.contains('hidden')) return;
        if (Designer.busy()) return View.toast('Tunggu sampai pengiriman ke Drive selesai.', 'error');
        this.requestSeq++; // batalkan pemuatan Drive yang masih berjalan
        Inspect.close();
        Split.close();
        Fullscreen.exit();
        Komen.berhenti();
        this.modal.classList.add('hidden');
        document.body.style.overflow = this.previousOverflow;
      },

      /** Buka halaman upload Adobe Stock + kirim metadata; catat status sekali saja. */
      async uploadAdobe() {
        const project = state.project;
        const payload = AdobeBridge.payload(project);
        if (!payload.title) return View.toast('Judul tema belum diisi.', 'error');

        const firstUpload = !project.adobeInfo;
        if (firstUpload) {
          const ok = await confirmDialog('Konfirmasi Upload Adobe',
            `Buka Adobe Stock untuk "${project.title || payload.title}" dan tandai sebagai sudah diupload?\n\nWaktu upload akan dicatat.`);
          if (!ok) return;
        }

        AdobeBridge.open(payload);
        if (!firstUpload || !project.onAdobeUpload) return;

        try {
          const info = await project.onAdobeUpload(project.id, payload);
          if (info) project.adobeInfo = info;
          View.adobe();
          View.toast('Status upload Adobe dicatat.');
        } catch (err) {
          View.toast(`Gagal mencatat status Adobe: ${err.message}`, 'error');
        }
      },

      async loadFromDrive() {
        const request = ++this.requestSeq;
        state.drive = { status: 'loading' };
        View.drive();

        try {
          const designer = state.mode === 'designer';
          const data = designer ? await Designer.list() : await DriveSource.list(state.project.folderUrl);
          if (request !== this.requestSeq) return;

          this.resetItems();
          state.colors = {};
          let invalid = 0;
          data.files.forEach((file) => {
            try {
              const asset = SvgAsset.fromText(file.content, file.name);
              if (file.id) Designer.adopt(asset, file);
              state.items.push(asset);
            } catch (err) {
              invalid++;
            }
          });
          Designer.loaded();

          state.drive = { status: 'success', folderName: data.folder_name, total: data.total_svg, skipped: data.skipped || [], invalid };
          this.refresh();
          View.drive();
          Komen.setelahMuat();
          View.toast(state.items.length ? `${state.items.length} ikon dimuat dari Drive.` : 'Tidak ada file SVG di folder ini.', state.items.length ? 'info' : 'error');
        } catch (err) {
          if (request !== this.requestSeq) return;
          state.drive = { status: 'error', message: err.message };
          View.drive();
        }
      },

      /** Hitung ulang tata letak rapi untuk urutan saat ini lalu render semua bagian. */
      refresh() {
        Colors.sync();
        state.layout = Layout.compute(activeItems(), state.count, state.settings);
        View.counts();
        View.slots();
        View.stats();
        Preview.sync();
        View.previewHint();
        Colors.render();
        StrokeEdit.render();
        History.render();
        Designer.render();
        Split.renderNote();
        Sticker.render();
      },

      /** Pilih ikon untuk dirotasi (null = batal pilih). */
      select(id) {
        state.selectedId = id;
        state.multi = [];
        this.refreshSelection();
      },

      /** Tambah / kurangi satu ikon dari pilihan (mode Pilih beberapa atau Shift / Ctrl+klik). */
      toggleMulti(id) {
        let ids = selectedIds();
        ids = ids.includes(id) ? ids.filter((x) => x !== id) : ids.concat(id);
        state.multi = ids.length > 1 ? ids : [];
        state.selectedId = ids.length === 1 ? ids[0] : null;
        this.refreshSelection();
      },

      setMultiMode(on) {
        state.multiMode = !!on;
        this.refreshSelection();
      },

      selectAll() {
        const ids = activeItems().map((it) => it.id);
        if (!ids.length) return;
        state.multiMode = true;
        state.multi = ids.length > 1 ? ids : [];
        state.selectedId = ids.length === 1 ? ids[0] : null;
        this.refreshSelection();
      },

      refreshSelection() {
        const btn = $('#kd-multi-btn');
        if (btn) {
          btn.setAttribute('aria-pressed', String(state.multiMode));
          btn.classList.toggle('!bg-kd-brand', state.multiMode);
          btn.classList.toggle('!text-white', state.multiMode);
        }
        Preview.sync();
        View.previewHint();
        Colors.renderItem();
        Sticker.render();
      },

      /** Putar ikon; tata letak & jarak dihitung ulang langsung. `live` = sedang diseret. */
      rotateItem(id, angle, { live = false } = {}) {
        const item = activeItems().find((it) => it.id === id);
        if (!item) return;
        item.rotation = normalizeAngle(angle);
        state.layout = Layout.compute(activeItems(), state.count, state.settings);
        Preview.sync();
        View.previewHint();
        if (!live) {
          View.stats();
          Designer.render();
        }
      },

      /**
       * Balik ikon seperti cermin di layar. Karena flip diterapkan sebelum rotasi,
       * sudut ikut dibalik tandanya agar hasilnya sama persis dengan yang terlihat.
       */
      flipItem(id, axis) {
        const item = activeItems().find((it) => it.id === id);
        if (!item) return;
        if (axis === 'x') item.flipX = !item.flipX;
        else item.flipY = !item.flipY;
        this.rotateItem(id, -(item.rotation || 0));
      },

      /** Ganti urutan ikon aktif; ikon di luar jumlah terpilih tetap di belakang. */
      setOrder(active) {
        state.items = active.concat(inactiveItems());
        this.refresh();
      },

      /** Pindahkan ikon dari slot `from` ke slot `to`; ikon lain bergeser. */
      reorder(from, to) {
        if (from === to) return this.refresh();
        this.setOrder(moveIndex(activeItems(), from, to));
      },

      shuffle() {
        const active = activeItems();
        if (active.length < 2) return View.toast('Unggah minimal 2 ikon untuk mengacak urutan.', 'error');
        const current = active.map((it) => it.id).join();
        let next = shuffled(active);
        for (let tries = 0; tries < 10 && next.map((it) => it.id).join() === current; tries++) next = shuffled(active);
        this.setOrder(next);
        View.toast('Urutan ikon diacak.');
      },

      resetOrder() {
        this.setOrder(activeItems().slice().sort((a, b) => a.id - b.id));
        View.toast('Urutan dikembalikan sesuai urutan unggah.');
      },

      async addFiles(fileList) {
        const files = [...fileList].filter((f) => /\.svg$/i.test(f.name) || f.type === 'image/svg+xml' || PdfImport.isPdf(f) || RasterTrace.isRaster(f));
        if (!files.length) return View.toast('Hanya file .svg, .pdf, .png, atau .jpg yang didukung.', 'error');

        // Mode desainer: semua ikon proyek dikirim, walau melebihi jumlah per paket
        const capacity = state.mode === 'designer' ? Math.max(state.count, state.project.total || 0) : state.count;
        const free = capacity - state.items.length;
        if (free <= 0) return View.toast(`Slot penuh (${capacity} ikon). Hapus ikon atau pilih jumlah lebih besar.`, 'error');

        // PDF: tiap halaman berisi vektor jadi 1 file SVG
        const errors = [];
        const notes = [];
        const sources = [];
        // PNG / JPG: ditracing dulu jadi vektor (jendela pratinjau & pengaturan)
        const rasters = files.filter((f) => RasterTrace.isRaster(f));
        const traced = rasters.length ? await RasterTrace.open(rasters) : null;
        if (traced) errors.push(...traced.errors);
        const hasPdf = files.some((f) => PdfImport.isPdf(f));
        if (hasPdf) View.toast('Membaca PDF…');
        for (const f of files) {
          if (traced && RasterTrace.isRaster(f)) {
            (traced.byFile.get(f) || []).forEach((t) => sources.push({ text: t.text, name: t.name, pdf: true, traced: true }));
            continue;
          }
          if (!PdfImport.isPdf(f)) { sources.push({ file: f }); continue; }
          try {
            const { pages, warn } = await PdfImport.convert(f);
            pages.forEach((pg) => sources.push({ text: pg.text, name: pg.name, pdf: true }));
            const note = PdfImport.noteOf(warn);
            if (note) notes.push(`${f.name}: ${note}`);
          } catch (err) {
            errors.push(err.message);
          }
        }

        const results = await Promise.allSettled(sources.slice(0, free).map((src) => (src.file ? SvgAsset.fromFile(src.file) : Promise.resolve().then(() => {
          const it = SvgAsset.fromText(src.text, src.name);
          it.fromPdf = true;
          if (src.traced) it.fromTrace = true;
          return it;
        }))));
        const added = [];
        results.forEach((r) => (r.status === 'fulfilled' ? (state.items.push(r.value), added.push(r.value)) : errors.push(r.reason.message)));
        // semua gambar tracing dibatalkan & tidak ada file lain: tidak perlu notifikasi
        if (!sources.length && !errors.length) return;
        this.refresh();

        if (errors.length) View.toast(errors[0], 'error');
        else if (sources.length > free) View.toast(`${sources.length - free} ikon diabaikan karena slot sudah penuh.`, 'error');
        else if (notes.length) View.toast(`${added.length} ikon ditambahkan. ${notes[0]}`, 'error');
        else View.toast(`${added.length} ikon ditambahkan.`);

        // PDF 1 halaman berisi banyak ikon: langsung buka "Pisahkan layer"
        const multi = added.filter((it) => it.fromPdf && Split.canSplit(it));
        if (multi.length === 1 && !errors.length) Split.open(multi[0].id);
      },

      removeItem(index) {
        const [item] = state.items.splice(index, 1);
        if (item) URL.revokeObjectURL(item.thumb);
        this.refresh();
      },

      /** Kosongkan daftar ikon tanpa render ulang. */
      resetItems() {
        History.reset();
        state.items.forEach((item) => URL.revokeObjectURL(item.thumb));
        state.items = [];
        state.selectedId = null;
        state.multi = [];
      },

      clearItems() {
        if (!state.items.length) return;
        this.resetItems();
        this.refresh();
      },

      updateSetting(input, commit) {
        const key = input.dataset.setting;
        const [min, max] = SETTING_LIMITS[key];
        const value = Number(input.value);
        const valid = input.value !== '' && Number.isFinite(value) && value >= min && value <= max;
        input.classList.toggle('border-kd-danger', !valid);

        if (!valid && !commit) return;
        const next = valid ? value : clamp(Number.isFinite(value) ? value : state.settings[key], min, max);
        input.value = next;
        input.classList.remove('border-kd-danger');
        if (next === state.settings[key]) return;
        state.settings[key] = next;
        this.refresh();
      },

      async exportAs(format) {
        const missing = state.count - activeItems().length;
        if (missing > 0) return View.toast(`Unggah ${missing} ikon lagi sebelum mengekspor.`, 'error');
        const exporter = format === 'eps' ? EpsExporter : SvgExporter;
        try {
          const bg = exportBackground();
          if ((await exporter.download()) !== false) View.toast(`${format.toUpperCase()} berhasil diekspor${bg ? ` dengan latar ${bg}` : ''}.`);
        } catch (err) {
          View.toast(`Gagal mengekspor: ${err.message}`, 'error');
        }
      },

      /* ---------- tata letak gaya Figma: panel ringkas / penuh, seksi lipat, rel navigasi ---------- */
      uiStore(key, val) {
        try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; }
        return null;
      },

      uiToggle(force) {
        const min = typeof force === 'boolean' ? force : !this.modal.classList.contains('kd-ui-min');
        this.modal.classList.toggle('kd-ui-min', min);
        const b = $('#kd-ui-toggle');
        if (b) { b.setAttribute('aria-pressed', String(min)); b.title = `${min ? 'Tampilkan' : 'Sembunyikan'} panel (Ctrl/Cmd + \\)`; }
        this.uiStore('kd-ui-min', min);
        requestAnimationFrame(() => Preview.sync());
      },

      secToggle(key, open) {
        const el = this.modal.querySelector(`.kd-sec[data-sec="${key}"]`);
        if (!el || !el.querySelector('.kd-sec-head')) return;
        const willOpen = typeof open === 'boolean' ? open : el.classList.contains('kd-collapsed');
        el.classList.toggle('kd-collapsed', !willOpen);
        el.querySelector('.kd-sec-head').setAttribute('aria-expanded', String(willOpen));
        const shut = new Set(this.uiStore('kd-sec-tutup') || []);
        if (willOpen) shut.delete(key); else shut.add(key);
        this.uiStore('kd-sec-tutup', [...shut]);
      },

      navTo(key) {
        if (this.modal.classList.contains('kd-ui-min')) this.uiToggle(false);
        this.modal.querySelectorAll('[data-nav]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.nav === key)));
        if (key === 'ikon') {
          const left = $('#kd-left');
          if (left) left.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const secKey = key === 'garis' ? 'warna' : key;
        const el = this.modal.querySelector(`.kd-sec[data-sec="${secKey}"]`);
        if (!el) return;
        this.secToggle(secKey, true);
        if (key === 'garis' && !StrokeEdit.isOpen()) StrokeEdit.toggle(true);
        if (key === 'warna' && StrokeEdit.isOpen()) StrokeEdit.toggle(false);
        if (key === 'kirim' && state.mode === 'admin') Designer.toggle(true);
        const right = el.closest('#kd-left, #kd-right');
        if (right && getComputedStyle(right).overflowY !== 'visible' && right.scrollHeight > right.clientHeight) {
          right.scrollTo({ top: right.scrollTop + el.getBoundingClientRect().top - right.getBoundingClientRect().top, behavior: 'smooth' });
        } else el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      },

      uiRestore() {
        (this.uiStore('kd-sec-tutup') || []).forEach((k) => this.secToggle(k, false));
        if (this.uiStore('kd-ui-min')) this.uiToggle(true);
        const hint = $('#kd-preview-hint');
        if (hint && window.MutationObserver) {
          const info = $('#kd-preview-info');
          const sync = () => { hint.title = hint.textContent.trim(); if (info) info.title = hint.title; };
          new MutationObserver(sync).observe(hint, { childList: true, subtree: true, characterData: true });
          sync();
        }
      },

      bindEvents(root) {
        const fileInput = $('#kd-file');
        const dropzone = $('#kd-drop');

        root.addEventListener('click', (e) => {
          const target = e.target.closest('[data-action]');
          if (!target) return;
          const action = target.dataset.action;
          const actions = {
            count: () => {
              state.count = Number(target.dataset.count);
              this.refresh();
            },
            pick: () => fileInput.click(),
            remove: () => this.removeItem(Number(target.dataset.index)),
            clear: () => this.clearItems(),
            trim: () => {
              state.settings.trim = !state.settings.trim;
              View.trim();
              this.refresh();
            },
            shuffle: () => this.shuffle(),
            'reset-order': () => this.resetOrder(),
            'export-svg': () => this.exportAs('svg'),
            'export-eps': () => this.exportAs('eps'),
            'drive-reload': async () => {
              if (await Designer.confirmReload()) this.loadFromDrive();
            },
            'dz-rename-all': () => Designer.renameAll(),
            'dz-send': () => Designer.send(false),
            'dz-retry': () => Designer.send(true),
            'dz-done': () => (state.mode === 'designer' ? this.close() : Designer.toggle(false)),
            'dz-toggle': () => Designer.toggle(),
            'split-open': () => Split.open(target.dataset.id),
            'color-reset': () => Colors.reset(target.dataset.hex),
            'colors-reset': () => Colors.reset(),
            'alpha-fix': () => Alpha.fix(target.dataset.id),
            'clean-fix': () => Cleanup.fix(target.dataset.id),
            'lines-fix': () => Cleanup.fixLines(target.dataset.id),
            'frame-fix': () => Frame.fix(target.dataset.id),
            'flat-fix': () => Flatten.fix(target.dataset.id),
            'stroke-fix': () => Outline.fix(target.dataset.id),
            'kd-tab': () => StrokeEdit.toggle(target.dataset.tab === 'stroke'),
            'ui-toggle': () => this.uiToggle(),
            'kd-sec': () => this.secToggle(target.dataset.sec),
            'kd-nav': () => this.navTo(target.dataset.nav),
            'hist-undo': () => History.undo(),
            'hist-redo': () => History.redo(),
            'pal-generate': () => Palette.generate(),
            'pal-prev': () => Palette.previous(),
            'item-pipette': () => Colors.togglePipette(target.dataset.hex),
            'color-scope': () => Colors.setScope(target.dataset.scope),
            'item-colors-reset': () => Colors.resetItems(selectedIds()),
            'item-shuffle': () => Colors.shuffleItems(),
            'item-style': () => Colors.applyStyle(),
            'multi-toggle': () => this.setMultiMode(!state.multiMode),
            'multi-all': () => this.selectAll(),
            'multi-clear': () => this.select(null),
            'pal-flip': () => Palette.flip(),
            'pal-pick': () => Palette.pick(target.dataset.hex),
            'pal-copy': () => Palette.copy(target.dataset.hex),
            'pal-apply': () => Palette.applyAll(),
            'pal-var-toggle': () => Palette.varToggle(),
            'pal-take': () => Palette.takeFromIcons(),
            'pal-unlink': () => Palette.unlink(),
            'pal-var-tab': () => Palette.varSetTab(target.dataset.tab),
            'pal-var': () => Palette.varPick(target.dataset.varI, target.dataset.hex, target.dataset.row),
            'pal-var-row': () => Palette.varRow(target.dataset.row),
            inspect: () => Inspect.open(target.dataset.id ? Number(target.dataset.id) : state.selectedId),
            outline: () => {
              state.outline = !state.outline;
              target.setAttribute('aria-pressed', String(state.outline));
              target.classList.toggle('!bg-kd-brand-light', state.outline);
              target.classList.toggle('!text-kd-brand-dark', state.outline);
              Preview.sync();
            },
            'dz-revise': () => Designer.startRevision(target.dataset.id),
            'dz-trash': () => Designer.trash(target.dataset.id),
            'dz-bg': () => Designer.setBackground(target.dataset.bg),
            'upload-adobe': () => this.uploadAdobe(),
            close: () => this.close()
          };
          if (actions[action]) actions[action]();
        });

        fileInput.addEventListener('change', () => {
          this.addFiles(fileInput.files);
          fileInput.value = '';
        });

        root.addEventListener('input', (e) => {
          if (e.target.matches('[data-setting]')) this.updateSetting(e.target, false);
          if (e.target.id === 'kd-bg-custom') Designer.setBackground(e.target.value, { live: true });
          if (e.target.id === 'kd-bg-export') Designer.setBgExport(e.target.checked);
          if (e.target.matches('[data-color-from]')) Colors.set(e.target.dataset.colorFrom, e.target.value, { live: true });
          if (e.target.matches('[data-item-color]')) Colors.setItems(selectedIds(), e.target.dataset.itemColor, e.target.value, { live: true });
        });
        root.addEventListener('change', (e) => {
          if (e.target.matches('[data-setting]')) this.updateSetting(e.target, true);
          if (e.target.matches('[data-dz-name]')) Designer.renameOne(e.target.dataset.dzName, e.target.value);
          if (e.target.id === 'kd-bg-custom') Designer.setBackground(e.target.value);
          if (e.target.matches('[data-color-from]')) Colors.set(e.target.dataset.colorFrom, e.target.value);
          if (e.target.matches('[data-color-hex]')) Colors.set(e.target.dataset.colorHex, e.target.value);
          if (e.target.matches('[data-item-color]')) Colors.setItems(selectedIds(), e.target.dataset.itemColor, e.target.value);
          if (e.target.matches('[data-item-hex]')) Colors.setItems(selectedIds(), e.target.dataset.itemHex, e.target.value);
          if (e.target.id === 'kd-dz-revise-file') {
            Designer.applyRevision(e.target.files[0]);
            e.target.value = '';
          }
          if (e.target.id === 'kd-scale') {
            state.settings.scale = e.target.value === 'auto' ? 'auto' : Number(e.target.value);
            View.stats();
          }
        });

        // Seret & lepas file SVG di mana saja di dalam modal
        const hasFiles = (e) => [...(e.dataTransfer ? e.dataTransfer.types : [])].includes('Files');
        const highlight = (on) => {
          dropzone.classList.toggle('ring-2', on);
          dropzone.classList.toggle('ring-kd-brand', on);
        };
        root.addEventListener('dragover', (e) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          highlight(true);
        });
        root.addEventListener('dragleave', (e) => {
          if (!root.contains(e.relatedTarget)) highlight(false);
        });
        root.addEventListener('drop', (e) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          highlight(false);
          this.addFiles(e.dataTransfer.files);
        });

        // Tutup dengan klik latar gelap atau tombol Escape
        root.addEventListener('click', (e) => {
          if (e.target === root) this.close();
        });
        document.addEventListener('keydown', (e) => {
          if (!this.modal || this.modal.classList.contains('hidden') || Inspect.isOpen() || Split.isOpen()) return;
          if ((e.ctrlKey || e.metaKey) && (e.code === 'Backslash' || e.key === '\\')) { e.preventDefault(); return this.uiToggle(); }
          if (!(e.target.closest && e.target.closest('input, textarea, select')) && History.key(e)) return;
          if (e.target.id === 'kd-dz-head' && (e.key === 'Enter' || e.key === ' ') && e.target.dataset.action) {
            e.preventDefault();
            return Designer.toggle();
          }
          if ((e.target.id === 'kd-tab-colors' || e.target.id === 'kd-tab-stroke') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            StrokeEdit.toggle(e.target.id === 'kd-tab-colors');
            return $(StrokeEdit.isOpen() ? '#kd-tab-stroke' : '#kd-tab-colors').focus();
          }
          const selected = activeItems().find((it) => it.id === state.selectedId);
          if (e.key === 'Escape') {
            if (Colors.pipetteCancel()) return;
            if (Palette.cancel()) return;
            if (state.multi.length || state.multiMode) { state.multiMode = false; return this.select(null); }
            if (selected) this.select(null);
            else this.close();
          } else if (selected && (e.key === '[' || e.key === ']') && !(e.target.closest && e.target.closest('input, textarea, select'))) {
            e.preventDefault();
            const step = e.shiftKey ? 15 : 1;
            this.rotateItem(selected.id, (selected.rotation || 0) + (e.key === ']' ? step : -step));
          } else if (selected && e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey
            && !(e.target.closest && e.target.closest('input, textarea, select, button, a, [contenteditable="true"], [role="button"]'))) {
            e.preventDefault();
            Inspect.open(selected.id); // ikon aktif + Enter = Periksa detail
          } else if (selected && /^[hv]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey
            && !(e.target.closest && e.target.closest('input, textarea, select'))) {
            e.preventDefault();
            this.flipItem(selected.id, e.key.toLowerCase() === 'h' ? 'x' : 'y');
          }
        });
      }
    };


    /* =====================================================================
     * KOMENTAR PIN (1.0.42) — seperti 99designs: admin memberi pin titik pada
     * ikon + catatan perbaikan; desainer membalas di bubble chat. Realtime
     * (Supabase), tersimpan di tabel icon_komentar (sql-komentar-ikon.sql).
     * Saat proyek di-Approve admin, semua komentar dihapus otomatis oleh database.
     * ===================================================================== */
    const Komen = (() => {
      const SUARA = 'https://ia601004.us.archive.org/0/items/chat_20261205/chat.mp3';
      const K = { pid: '', rows: [], ch: null, siap: null, tabelAda: true, mode: false, buka: null, draf: null, fokus: null,
        saya: null, lapis: null, view: null, v: null, item: null, index: 0, audio: null, seq: 0, kirim: false };
      const sb = () => (typeof supabaseClient !== 'undefined' && supabaseClient ? supabaseClient : null);
      const adm = () => state.mode === 'admin';
      const h = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const dasar = (n) => String(n || '').replace(/\.svg$/i, '').replace(/\s*\(revisi\)\s*$/i, '').trim().toLowerCase();
      const namaIkon = (it) => String(it.driveName || it.fileName || it.name || '').replace(/\.svg$/i, '');
      const cocok = (r, it) => !!it && ((r.icon_key && it.driveId && r.icon_key === it.driveId) || (!!r.icon_nama && dasar(r.icon_nama) === dasar(namaIkon(it))));
      const urut = (a, b) => String(a.created_at).localeCompare(String(b.created_at)) || a.id - b.id;
      const akar = () => K.rows.filter((r) => !r.induk_id).sort(urut);
      const balasan = (id) => K.rows.filter((r) => r.induk_id === id).sort(urut);
      const pinIkon = (it) => akar().filter((r) => cocok(r, it));
      const baris = (id) => K.rows.find((r) => r.id === id);
      const jam = (t) => { try { return new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };

      function css() {
        if (document.getElementById('kd-km-css')) return;
        const st = document.createElement('style');
        st.id = 'kd-km-css';
        st.textContent = `
          .kd-km-lapis{position:absolute;inset:0;z-index:6;pointer-events:none}
          .kd-km-lapis.on{pointer-events:auto;cursor:crosshair}
          .kd-km-hint{position:absolute;pointer-events:none;transform:translate(16px,-50%);background:#fff;color:#111827;font:600 12px/1 system-ui,sans-serif;padding:7px 10px;border-radius:6px;box-shadow:0 4px 14px rgba(15,23,42,.18);white-space:nowrap;opacity:0;transition:opacity .15s}
          .kd-km-lapis.on:hover .kd-km-hint{opacity:1}
          .kd-km-pin{position:absolute;pointer-events:auto;width:30px;height:30px;margin:-30px 0 0 -4px;border-radius:50% 50% 50% 4px;background:#EF4444;color:#fff;border:2px solid #fff;box-shadow:0 4px 12px rgba(15,23,42,.35);font:800 12px/26px system-ui,sans-serif;text-align:center;cursor:pointer;transition:transform .15s;transform-origin:4px 30px}
          .kd-km-pin:hover,.kd-km-pin.aktif{transform:scale(1.15)}
          .kd-km-pin.aktif{background:#2563EB}
          .kd-km-pin.ok{background:#10B981}
          .kd-km-pin.draf{background:#2563EB;animation:kdKmDenyut 1.2s ease-in-out infinite}
          .kd-km-pin .n{position:absolute;top:-7px;right:-7px;min-width:16px;height:16px;border-radius:8px;background:#F59E0B;font-size:9px;line-height:16px;padding:0 3px;border:1.5px solid #fff}
          @keyframes kdKmDenyut{50%{box-shadow:0 0 0 7px rgba(37,99,235,.25)}}
          .kd-km-bub{position:absolute;pointer-events:auto;width:300px;max-width:calc(100% - 16px);background:#fff;color:#1f2937;border-radius:14px;box-shadow:0 18px 40px -10px rgba(15,23,42,.45),0 0 0 1px rgba(15,23,42,.06);font:13px/1.45 system-ui,sans-serif;cursor:default;display:flex;flex-direction:column;max-height:min(440px,calc(100% - 16px));animation:kdKmMasuk .18s ease-out}
          @keyframes kdKmMasuk{from{opacity:0;transform:translateY(6px) scale(.98)}}
          .kd-km-bub header{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid #eef0f3;font-weight:700;font-size:12px}
          .kd-km-bub header b{flex:1;min-width:0}
          .kd-km-bub header .st{font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:#FEE2E2;color:#B91C1C}
          .kd-km-bub header .st.ok{background:#D1FAE5;color:#047857}
          .kd-km-bub header button{width:24px;height:24px;border-radius:6px;color:#6b7280;font-size:16px;line-height:1}
          .kd-km-bub header button:hover{background:#f3f4f6;color:#111827}
          .kd-km-isi{overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px;min-height:0}
          .kd-km-msg{max-width:88%;align-self:flex-start}
          .kd-km-msg.saya{align-self:flex-end}
          .kd-km-msg .t{padding:7px 10px;border-radius:12px 12px 12px 4px;background:#F3F4F6;white-space:pre-wrap;word-break:break-word}
          .kd-km-msg.saya .t{background:#2563EB;color:#fff;border-radius:12px 12px 4px 12px}
          .kd-km-msg .m{font-size:10px;color:#9ca3af;margin:2px 4px 0;display:flex;gap:6px;align-items:center}
          .kd-km-msg.saya .m{justify-content:flex-end}
          .kd-km-msg .r{font-weight:700;color:#6b7280}
          .kd-km-msg .r.admin{color:#DC2626}
          .kd-km-tulis{border-top:1px solid #eef0f3;padding:8px;display:flex;gap:6px;align-items:flex-end}
          .kd-km-tulis textarea{flex:1;min-width:0;resize:none;border:1px solid #e5e7eb;border-radius:10px;padding:7px 9px;font:inherit;max-height:110px;outline:none;background:#fff;color:#111827}
          .kd-km-tulis textarea:focus{border-color:#2563EB;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
          .kd-km-tulis button{height:34px;padding:0 12px;border-radius:10px;background:#2563EB;color:#fff;font-weight:700;font-size:12px}
          .kd-km-tulis button:disabled{opacity:.5}
          .kd-km-aksi{display:flex;gap:6px;padding:0 8px 8px}
          .kd-km-aksi button{flex:1;height:30px;border-radius:8px;font-size:11px;font-weight:700;border:1px solid #e5e7eb;color:#374151;background:#fff}
          .kd-km-aksi button:hover{background:#f9fafb}
          .kd-km-aksi button.hapus{color:#DC2626}
          .kd-km-kosong{font-size:12px;color:#6b7280}
          html.kl-dark .kd-km-bub{background:#1e293b;color:#e2e8f0;box-shadow:0 18px 40px -10px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08)}
          html.kl-dark .kd-km-bub header,html.kl-dark .kd-km-tulis{border-color:#334155}
          html.kl-dark .kd-km-msg .t{background:#334155}
          html.kl-dark .kd-km-tulis textarea,html.kl-dark .kd-km-aksi button{background:#0f172a;border-color:#334155;color:#e2e8f0}`;
        document.head.appendChild(st);
      }

      async function sayaAmbil() {
        if (K.saya) return K.saya;
        try {
          const { data } = await sb().auth.getSession();
          const u = data && data.session && data.session.user;
          if (!u) return null;
          const peta = typeof userProfilesMap !== 'undefined' ? userProfilesMap : {};
          const meta = u.user_metadata || {};
          K.saya = { id: u.id, nama: peta[u.id] || meta.full_name || (adm() ? 'Admin' : (state.project && state.project.designer) || String(u.email || '').split('@')[0]) };
        } catch (e) { return null; }
        return K.saya;
      }

      function bunyi() {
        const t = Date.now();
        if (t - (window.__klChatBunyi || 0) < 4000) return;   // dashboard sudah membunyikan
        window.__klChatBunyi = t;
        try {
          if (!K.audio) { K.audio = new Audio(SUARA); K.audio.preload = 'auto'; }
          K.audio.currentTime = 0;
          const p = K.audio.play(); if (p && p.catch) p.catch(() => {});
        } catch (e) {}
      }

      function berhenti() {
        if (K.ch && sb()) { try { sb().removeChannel(K.ch); } catch (e) {} }
        K.ch = null; K.rows = []; K.buka = null; K.draf = null; K.mode = false; K.pid = '';
        tombolCat();
      }

      function mulai(project) {
        berhenti();
        css();
        K.pid = String((project && project.id) || '');
        K.fokus = (project && project.fokusKomentar) || null;
        K.tabelAda = true;
        const seq = ++K.seq;
        if (!K.pid || !sb()) { K.siap = Promise.resolve(); return; }
        sayaAmbil();
        K.siap = (async () => {
          try {
            const { data, error } = await sb().from('icon_komentar').select('*').eq('project_id', K.pid).order('created_at', { ascending: true });
            if (seq !== K.seq) return;
            if (error) throw error;
            K.rows = data || [];
          } catch (e) { if (seq === K.seq) K.tabelAda = false; }
          gambarUlang();
        })();
        try {
          const f = 'project_id=eq.' + K.pid;
          K.ch = sb().channel('kd-komen-' + K.pid + '-' + Date.now())
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'icon_komentar', filter: f }, (p) => masuk(p.new, true))
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'icon_komentar', filter: f }, (p) => masuk(p.new, false))
            .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'icon_komentar' }, (p) => hapusLokal(p.old && p.old.id))
            .subscribe();
        } catch (e) {}
      }

      /** Baris baru / berubah dari realtime atau dari kiriman sendiri. */
      function masuk(r, baru) {
        if (!r || String(r.project_id) !== K.pid) return;
        const i = K.rows.findIndex((x) => x.id === r.id);
        if (i >= 0) K.rows[i] = r; else K.rows.push(r);
        if (baru && i < 0 && (!K.saya || r.penulis_id !== K.saya.id)) {
          bunyi();
          const it = state.items.find((x) => cocok(r.induk_id ? (baris(r.induk_id) || r) : r, x));
          const no = it ? state.items.indexOf(it) + 1 : 0;
          View.toast(`💬 ${r.penulis_nama || (r.peran === 'admin' ? 'Admin' : 'Desainer')}${no ? ' · Ikon ' + no : ''}: ${String(r.teks).slice(0, 80)}`, 'info');
        }
        gambarUlang();
      }
      function hapusLokal(id) {
        if (id == null) return;
        const ada = K.rows.some((x) => x.id === id || x.induk_id === id);
        if (!ada) return;
        K.rows = K.rows.filter((x) => x.id !== id && x.induk_id !== id);
        if (K.buka === id) K.buka = null;
        gambarUlang();
      }

      function tombolCat() {
        const terbuka = akar().filter((r) => !r.selesai).length;
        document.querySelectorAll('[data-ins="komen"]').forEach((b) => {
          b.style.borderColor = K.mode ? '#2563EB' : '';
          b.style.background = K.mode ? '#EFF6FF' : '';
          b.style.color = K.mode ? '#1D4ED8' : '';
          b.setAttribute('aria-pressed', String(K.mode));
          const j = b.querySelector('[data-km-jml]');
          if (j) { j.textContent = terbuka; j.classList.toggle('hidden', !terbuka); }
        });
      }

      /** Tombol Komentar: admin = mode beri pin; desainer = lompat ke komentar terbuka berikutnya. */
      function tombol() {
        if (!K.tabelAda) return View.toast('Fitur komentar belum aktif di database. Jalankan sql-komentar-ikon.sql di Supabase.', 'error');
        if (adm()) {
          K.mode = !K.mode;
          if (!K.mode && K.buka === 'draf') { K.buka = null; K.draf = null; }
          if (K.mode) View.toast('Klik titik pada ikon yang perlu diperbaiki untuk memberi komentar. Scroll untuk zoom.', 'info');
          gambarUlang();
          return;
        }
        const daftar = akar().filter((r) => !r.selesai);
        if (!daftar.length) return View.toast('Belum ada komentar perbaikan dari admin.', 'info');
        const mulaiDari = daftar.findIndex((r) => r.id === K.buka);
        bukaThread(daftar[(mulaiDari + 1) % daftar.length].id);
      }

      /** Buka bubble thread (pindah ke ikonnya bila perlu, membuka Periksa detail bila belum terbuka). */
      function bukaThread(id) {
        const r = baris(id);
        if (!r) return false;
        const it = state.items.find((x) => cocok(r, x));
        if (!it) { View.toast('Ikon untuk komentar ini tidak ditemukan (mungkin sudah diganti / dihapus).', 'error'); return false; }
        K.buka = id; K.draf = null;
        if (!Inspect.isOpen() || !K.item || K.item.id !== it.id) Inspect.open(it.id);
        gambarUlang();
        requestAnimationFrame(() => { posisi(); const ta = K.lapis && K.lapis.querySelector('.kd-km-bub textarea'); if (ta) ta.focus({ preventScroll: true }); });
        return true;
      }

      /** Setelah ikon dimuat dari Drive: buka komentar dari notifikasi, atau beri tahu desainer. */
      async function setelahMuat() {
        const seq = K.seq;
        await K.siap;
        if (seq !== K.seq) return;
        const f = K.fokus; K.fokus = null;
        if (f) {
          const id = f.induk_id || f.komentar_id;
          if (id && baris(id)) { bukaThread(id); return; }
          const it = state.items.find((x) => cocok({ icon_key: f.icon_key, icon_nama: f.icon_nama }, x));
          if (it) { Inspect.open(it.id); return View.toast('Komentar ini sudah dihapus / diselesaikan.', 'info'); }
        }
        const n = akar().filter((r) => !r.selesai).length;
        if (n && !adm()) View.toast(`Ada ${n} komentar perbaikan dari admin. Buka Periksa detail ikon lalu klik tombol Komentar.`, 'info');
        tombolCat();
      }

      /** Dipanggil Periksa detail setiap ikon digambar. */
      function gambar(view, v, item, index) {
        K.view = view; K.v = v; K.item = item; K.index = index;
        if (K.buka && K.buka !== 'draf') { const r = baris(K.buka); if (!r || !cocok(r, item)) K.buka = null; }
        if (K.buka === 'draf' && (!K.draf || K.draf.itemId !== item.id)) { K.buka = null; K.draf = null; }
        if (!K.lapis) {
          K.lapis = document.createElement('div');
          K.lapis.className = 'kd-km-lapis';
          pasangEvent(K.lapis);
        }
        if (K.lapis.parentNode !== view) view.appendChild(K.lapis);
        gambarUlang();
      }
      function tutupInspeksi() {
        K.item = null; K.v = null; K.mode = false;
        if (K.buka === 'draf') { K.buka = null; K.draf = null; }
        if (K.lapis) K.lapis.remove();
        tombolCat();
      }

      const keLayar = (nx, ny) => {
        const v = K.v, vw = K.view.clientWidth || 1, vh = K.view.clientHeight || 1;
        return { x: (nx * v.w - v.cx) * v.s + vw / 2, y: (ny * v.h - v.cy) * v.s + vh / 2 };
      };
      const dariLayar = (px, py) => {
        const v = K.v, vw = K.view.clientWidth || 1, vh = K.view.clientHeight || 1;
        return { x: ((px - vw / 2) / v.s + v.cx) / v.w, y: ((py - vh / 2) / v.s + v.cy) / v.h };
      };

      function gambarUlang() {
        tombolCat();
        const L = K.lapis;
        if (!L || !K.item || !K.v || !L.isConnected) return;
        L.classList.toggle('on', K.mode && adm());
        const pins = pinIkon(K.item);
        const bub = K.buka ? bubbleHtml(pins) : '';
        L.innerHTML = (K.mode && adm() ? '<div class="kd-km-hint">+ Klik untuk komentar</div>' : '')
          + pins.map((r, i) => {
            const n = balasan(r.id).length;
            return `<button type="button" class="kd-km-pin${r.selesai ? ' ok' : ''}${K.buka === r.id ? ' aktif' : ''}" data-km-pin="${r.id}" title="${h(r.teks.slice(0, 80))}">${r.selesai ? '✓' : i + 1}${n ? `<span class="n">${n}</span>` : ''}</button>`;
          }).join('')
          + (K.buka === 'draf' && K.draf ? '<span class="kd-km-pin draf" data-km-draf>+</span>' : '')
          + bub;
        posisi();
        const isi = L.querySelector('.kd-km-isi');
        if (isi) isi.scrollTop = isi.scrollHeight;
      }

      function bubbleHtml(pins) {
        const draf = K.buka === 'draf';
        const r = draf ? null : baris(K.buka);
        if (!draf && !r) return '';
        const no = draf ? pins.length + 1 : pins.indexOf(r) + 1;
        const msgs = draf ? [] : [r, ...balasan(r.id)];
        const sayaId = K.saya && K.saya.id;
        const isi = msgs.map((m) => `<div class="kd-km-msg${m.penulis_id === sayaId ? ' saya' : ''}">
            <div class="t">${h(m.teks)}</div>
            <div class="m"><span class="r ${m.peran === 'admin' ? 'admin' : ''}">${h(m.penulis_nama || (m.peran === 'admin' ? 'Admin' : 'Desainer'))}</span><span>${jam(m.created_at)}</span>${m.id !== r.id && (adm() || m.penulis_id === sayaId) ? `<button type="button" data-km-hapusmsg="${m.id}" title="Hapus pesan ini" style="color:#9ca3af">hapus</button>` : ''}</div>
          </div>`).join('');
        return `<div class="kd-km-bub" data-km-bub>
          <header><b>${draf ? 'Komentar baru' : 'Komentar #' + no} · Ikon ${K.index + 1}</b>${draf ? '' : `<span class="st${r.selesai ? ' ok' : ''}">${r.selesai ? 'Selesai' : 'Perlu diperbaiki'}</span>`}<button type="button" data-km="tutup" title="Tutup" aria-label="Tutup">×</button></header>
          ${draf ? '<div class="kd-km-isi"><div class="kd-km-kosong">Tulis bagian yang perlu diperbaiki di titik ini. Desainer akan mendapat notifikasi.</div></div>' : `<div class="kd-km-isi">${isi}</div>`}
          <div class="kd-km-tulis"><textarea rows="2" maxlength="1000" placeholder="${draf ? 'Mis. sudut garis ini belum rapi…' : 'Tulis balasan…'}" data-km-teks></textarea><button type="button" data-km="kirim">Kirim</button></div>
          ${!draf && adm() ? `<div class="kd-km-aksi"><button type="button" data-km="selesai">${r.selesai ? '↺ Buka lagi' : '✓ Tandai selesai'}</button><button type="button" data-km="hapus" class="hapus">Hapus pin</button></div>` : ''}
        </div>`;
      }

      function posisi() {
        const L = K.lapis;
        if (!L || !K.v || !K.view || !L.isConnected) return;
        L.querySelectorAll('[data-km-pin]').forEach((el) => {
          const r = baris(Number(el.dataset.kmPin));
          if (!r) return;
          const p = keLayar(r.x, r.y);
          el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
        });
        const d = L.querySelector('[data-km-draf]');
        if (d && K.draf) { const p = keLayar(K.draf.x, K.draf.y); d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; }
        const bub = L.querySelector('[data-km-bub]');
        if (bub) {
          const r = K.buka === 'draf' ? K.draf : baris(K.buka);
          if (!r) return;
          const p = keLayar(r.x, r.y), vw = K.view.clientWidth, vh = K.view.clientHeight;
          const bw = bub.offsetWidth || 300, bh = bub.offsetHeight || 200;
          let x = p.x + 34, y = p.y - 34;
          if (x + bw > vw - 8) x = p.x - bw - 14;
          x = Math.max(8, Math.min(x, vw - bw - 8));
          y = Math.max(8, Math.min(y, vh - bh - 8));
          bub.style.left = x + 'px'; bub.style.top = y + 'px';
        }
      }

      async function kirim() {
        const L = K.lapis, ta = L && L.querySelector('[data-km-teks]');
        const teks = ta ? ta.value.trim() : '';
        if (!teks || K.kirim) return;
        const me = await sayaAmbil();
        if (!me) return View.toast('Sesi login tidak ditemukan. Silakan login ulang.', 'error');
        const it = K.item;
        const dasarBaris = { project_id: Number(K.pid) || K.pid, icon_key: it.driveId || '', icon_nama: namaIkon(it), teks, penulis_nama: me.nama, peran: adm() ? 'admin' : 'desainer' };
        let data;
        if (K.buka === 'draf') {
          if (!adm() || !K.draf) return;
          data = Object.assign(dasarBaris, { x: K.draf.x, y: K.draf.y });
        } else {
          const r = baris(K.buka);
          if (!r) return;
          data = Object.assign(dasarBaris, { induk_id: r.id, icon_key: r.icon_key, icon_nama: r.icon_nama });
        }
        K.kirim = true;
        const tombolK = L.querySelector('[data-km="kirim"]'); if (tombolK) { tombolK.disabled = true; tombolK.textContent = '…'; }
        try {
          const { data: hasil, error } = await sb().from('icon_komentar').insert([data]).select('*').single();
          if (error) throw error;
          K.draf = null;
          if (!hasil.induk_id) K.buka = hasil.id;
          masuk(hasil, false);
        } catch (e) {
          const m = String((e && e.message) || e);
          View.toast(/relation|does not exist|schema cache/i.test(m) ? 'Tabel komentar belum ada. Jalankan sql-komentar-ikon.sql di Supabase.' : 'Gagal mengirim: ' + m, 'error');
          if (tombolK) { tombolK.disabled = false; tombolK.textContent = 'Kirim'; }
        } finally { K.kirim = false; }
      }

      async function ubah(aksi, id) {
        const r = baris(id == null ? K.buka : id);
        if (!r) return;
        try {
          if (aksi === 'selesai') {
            const { data, error } = await sb().from('icon_komentar').update({ selesai: !r.selesai }).eq('id', r.id).select('*').single();
            if (error) throw error;
            masuk(data, false);
          } else {
            if (aksi === 'hapus' && !window.confirm('Hapus pin komentar ini beserta semua balasannya?')) return;
            const { error } = await sb().from('icon_komentar').delete().eq('id', r.id);
            if (error) throw error;
            hapusLokal(r.id);
          }
        } catch (e) { View.toast('Gagal: ' + String((e && e.message) || e), 'error'); }
      }

      function pasangEvent(L) {
        // klik di lapisan (mode komentar) = pin baru; klik pin / bubble tidak diteruskan ke kanvas
        L.addEventListener('pointerdown', (e) => {
          if (e.target.closest('[data-km-pin], [data-km-bub]') || (K.mode && adm())) e.stopPropagation();
        });
        L.addEventListener('wheel', (e) => { if (e.target.closest('.kd-km-isi, textarea')) e.stopPropagation(); }, { passive: true });
        L.addEventListener('keydown', (e) => {
          e.stopPropagation();   // ketik di bubble tidak memicu pintasan penata (← →, Delete, dst.)
          if (e.key === 'Escape') { K.buka = null; K.draf = null; gambarUlang(); }
          if (e.key === 'Enter' && !e.shiftKey && e.target.matches('[data-km-teks]')) { e.preventDefault(); kirim(); }
        });
        L.addEventListener('pointermove', (e) => {
          const t = L.querySelector('.kd-km-hint');
          if (!t) return;
          const b = L.getBoundingClientRect();
          t.style.left = (e.clientX - b.left) + 'px'; t.style.top = (e.clientY - b.top) + 'px';
          t.style.display = e.target === L || e.target === t ? '' : 'none';
        });
        L.addEventListener('click', (e) => {
          e.stopPropagation();
          const pin = e.target.closest('[data-km-pin]');
          if (pin) { const id = Number(pin.dataset.kmPin); K.buka = K.buka === id ? null : id; K.draf = null; gambarUlang(); const ta = L.querySelector('[data-km-teks]'); if (ta) ta.focus({ preventScroll: true }); return; }
          const b = e.target.closest('[data-km]');
          if (b) {
            const a = b.dataset.km;
            if (a === 'tutup') { K.buka = null; K.draf = null; gambarUlang(); }
            else if (a === 'kirim') kirim();
            else if (a === 'selesai' || a === 'hapus') ubah(a);
            return;
          }
          const hm = e.target.closest('[data-km-hapusmsg]');
          if (hm) return ubah('hapusmsg', Number(hm.dataset.kmHapusmsg));
          if (e.target.closest('[data-km-bub]')) return;
          if (!(K.mode && adm()) || !K.v) { if (K.buka) { K.buka = null; K.draf = null; gambarUlang(); } return; }
          const bx = L.getBoundingClientRect();
          const p = dariLayar(e.clientX - bx.left, e.clientY - bx.top);
          if (p.x < -0.05 || p.y < -0.05 || p.x > 1.05 || p.y > 1.05) return View.toast('Klik di dalam area ikon.', 'info');
          K.draf = { x: Math.round(p.x * 10000) / 10000, y: Math.round(p.y * 10000) / 10000, itemId: K.item.id };
          K.buka = 'draf';
          gambarUlang();
          const ta = L.querySelector('[data-km-teks]'); if (ta) ta.focus({ preventScroll: true });
        });
        L.addEventListener('input', (e) => {
          if (!e.target.matches('[data-km-teks]')) return;
          e.target.style.height = 'auto'; e.target.style.height = Math.min(110, e.target.scrollHeight) + 'px';
        });
      }

      return { mulai, berhenti, gambar, posisi, tutupInspeksi, tombol, setelahMuat };
    })();

    return {
      open: (project) => App.open(project),
      close: () => App.close()
    };
  })();
window.KL_PENATA_VERSION = '1.0.43';
