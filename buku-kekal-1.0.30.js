/*! KEKAL Buku v1.0.30 | pembaca buku dari postingan Blogger (format Obsidian), dimuat saat tab Buku dibuka */
(function () {
  'use strict';
  if (window.KekalBuku && window.KekalBuku.versi) return;
  const VERSI = '1.0.30';
  const KATA_PER_HALAMAN = 300;

  /* ===================== UTILITAS ===================== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RE_AR = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
  const RE_AR_RUN = /([؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿][؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿ً-ٰٟ\s،؛؟.!:()«»"'\-]*[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿ً-ٰٟ])/g;
  const hitungKata = (t) => (String(t || '').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’\-]*/gu) || []).length;
  const angka = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString('id-ID');
  function dekode(t) {
    const d = document.createElement('textarea');
    d.innerHTML = t;
    return d.value;
  }
  function amanUrl(u) {
    const s = String(u || '').trim();
    return /^(https?:|mailto:|#)/i.test(s) ? s : '#';
  }
  /** HTML dari postingan (mis. kode gambar Blogger): buang script, event & javascript:. */
  function bersihkanHtml(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    tpl.content.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta').forEach((n) => n.remove());
    tpl.content.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((a) => {
        const n = a.name.toLowerCase();
        if (n.startsWith('on') || n === 'style' && /expression|url\s*\(/i.test(a.value)) el.removeAttribute(a.name);
        if ((n === 'href' || n === 'src') && !/^(https?:|mailto:|#|data:image\/)/i.test(a.value.trim())) el.removeAttribute(a.name);
      });
      if (el.tagName === 'A') { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
      if (el.tagName === 'IMG') { el.setAttribute('loading', 'lazy'); el.removeAttribute('width'); el.removeAttribute('height'); }
    });
    return tpl.innerHTML;
  }

  /* ===================== INLINE MARKDOWN ===================== */
  function inline(teks, ctx) {
    let s = esc(teks);
    const simpan = [];
    const taruh = (h) => { simpan.push(h); return '\u0000' + (simpan.length - 1) + '\u0000'; };
    s = s.replace(/`([^`]+)`/g, (_, k) => taruh(`<code>${k}</code>`));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, alt, url) => taruh(`<img src="${esc(amanUrl(dekode(url)))}" alt="${alt}" loading="lazy">`));
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, judul, alias) => {
      const target = dekode(judul).trim();
      return taruh(`<a href="#" class="kb-wiki" data-wiki="${esc(target)}">${alias || judul}</a>`);
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, url) => taruh(`<a href="${esc(amanUrl(dekode(url)))}" target="_blank" rel="noopener">${t}</a>`));
    s = s.replace(/\[\^([^\]]+)\]/g, (_, id) => {
      if (!ctx.catatan.has(id)) ctx.urutCatatan.push(id);
      ctx.catatan.add(id);
      const no = ctx.urutCatatan.indexOf(id) + 1;
      return taruh(`<sup class="kb-fn" data-fn="${esc(id)}">${no}</sup>`);
    });
    s = s.replace(/==([^=]+)==/g, '<mark>$1</mark>');
    // tebal boleh berisi miring utuh, mis. **kotoran *syahwat*** atau **(*HR. Muslim*)**
    s = s.replace(/\*\*((?:[^*]|\*[^*]+\*)+?)\*\*(?!\*)|__((?:[^_]|_[^_]+_)+?)__(?!_)/g, (_, a, b) => `<strong>${a || b}</strong>`);
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_\w])_([^_\s][^_]*?)_(?!_)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/(^|\s)#([\p{L}][\p{L}\p{N}_\-/]*)/gu, '$1<span class="kb-tag">#$2</span>');
    s = s.replace(RE_AR_RUN, '<span class="kb-ar" dir="rtl" lang="ar">$1</span>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => simpan[+i]);
    return s;
  }
  /** Baris dalam blok ">" / callout: baris yang seluruhnya Arab → blok rata kanan (RTL). */
  function barisKutip(baris, ctx) {
    const arab = (x) => RE_AR.test(x) && !/[a-zA-Z]{3,}/.test(x);
    const out = []; let run = null;
    baris.forEach((x) => {
      const a = arab(x);
      if (!run || run.a !== a) { run = { a, isi: [] }; out.push(run); }
      run.isi.push(inline(x, ctx));
    });
    return out.map((r) => r.a ? `<span class="kb-ar-kt" dir="rtl" lang="ar">${r.isi.join('<br>')}</span>` : r.isi.join('<br>')).join('');
  }
  /** Teks polos (untuk hitung kata & dibacakan suara). */
  function polos(teks) {
    return String(teks)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a)
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\[\^[^\]]+\]/g, '')
      .replace(/[*_~=`>#|]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  /* ===================== BLOK MARKDOWN (OBSIDIAN) ===================== */
  const CALLOUT = {
    note: ['Catatan', 'fa-pen', '#2563eb'], info: ['Info', 'fa-circle-info', '#2563eb'], tip: ['Tips', 'fa-lightbulb', '#0d9488'], hint: ['Tips', 'fa-lightbulb', '#0d9488'],
    important: ['Penting', 'fa-star', '#0d9488'], success: ['Berhasil', 'fa-check', '#16a34a'], check: ['Berhasil', 'fa-check', '#16a34a'], done: ['Selesai', 'fa-check', '#16a34a'],
    question: ['Pertanyaan', 'fa-circle-question', '#d97706'], help: ['Pertanyaan', 'fa-circle-question', '#d97706'], faq: ['FAQ', 'fa-circle-question', '#d97706'],
    warning: ['Perhatian', 'fa-triangle-exclamation', '#ea580c'], caution: ['Perhatian', 'fa-triangle-exclamation', '#ea580c'], attention: ['Perhatian', 'fa-triangle-exclamation', '#ea580c'],
    failure: ['Gagal', 'fa-xmark', '#dc2626'], danger: ['Bahaya', 'fa-bolt', '#dc2626'], error: ['Kesalahan', 'fa-bolt', '#dc2626'], bug: ['Bug', 'fa-bug', '#dc2626'],
    example: ['Contoh', 'fa-list', '#7c3aed'], quote: ['Kutipan', 'fa-quote-left', '#64748b'], cite: ['Kutipan', 'fa-quote-left', '#64748b'],
    abstract: ['Ringkasan', 'fa-clipboard-list', '#0891b2'], summary: ['Ringkasan', 'fa-clipboard-list', '#0891b2'], tldr: ['Ringkasan', 'fa-clipboard-list', '#0891b2'], todo: ['Tugas', 'fa-circle-check', '#2563eb']
  };

  /** Isi postingan Blogger → teks Markdown (mode HTML: apa adanya; mode tulis: <br>/<div> jadi baris). */
  function keMarkdown(isi) {
    let t = String(isi || '').replace(/\r\n?/g, '\n');
    const adaBaris = (t.match(/\n/g) || []).length;
    const blokHtml = (t.match(/<(div|p|br)\b/gi) || []).length;
    if (adaBaris < 3 && blokHtml > 3) {   // ditulis di mode "Tampilan Menulis"
      t = t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|h[1-6]|li)>/gi, '\n').replace(/<(div|p)\b[^>]*>/gi, '');
      t = t.replace(/<(?!img\b|a\b|\/a\b)[^>]+>/gi, '');
    }
    return t;
  }

  /** Baris blok [!kuis] → soal pilihan ganda. Format:
   *  1. Pertanyaan            - [ ] pilihan salah      - [x] pilihan benar      ? Penjelasan: … (opsional) */
  function bacaKuis(baris, daftar) {
    let q = daftar[daftar.length - 1] || null;
    baris.forEach((x) => {
      const t = x.trim();
      if (!t) return;
      let m;
      if ((m = /^\d+[.)]\s+(.*)$/.exec(t))) { q = { soal: m[1], opsi: [], benar: -1, jelas: '' }; daftar.push(q); return; }
      if (!q) { q = { soal: '', opsi: [], benar: -1, jelas: '' }; daftar.push(q); }
      if ((m = /^[-*+]\s+\[([ xX])\]\s*(.*)$/.exec(t))) { if (m[1].trim() && q.benar < 0) q.benar = q.opsi.length; q.opsi.push(m[2]); return; }
      if ((m = /^[-*+]\s+(.*)$/.exec(t))) { q.opsi.push(m[1]); return; }
      if ((m = /^\?\s*(.*)$/.exec(t))) { q.jelas += (q.jelas ? ' ' : '') + m[1].replace(/^penjelasan\s*:\s*/i, ''); return; }
      if (!q.opsi.length) q.soal += (q.soal ? ' ' : '') + t;
    });
  }

  /** Untuk sampul: nama ustadz/penulis (baris "Ustadz: …", "Penulis: …", dll.) & perintah "sampul: teks". */
  function infoSampul(isi) {
    const lines = keMarkdown(isi).split('\n');
    let penulis = null, sampulTeks = false;
    for (const l of lines) {
      if (/^\s*sampul\s*:\s*teks\s*$/i.test(l)) sampulTeks = true;
      if (penulis) continue;
      const m = /^[\s>*_\-]*(ustadzah|ustadz|ustaz|penulis|pemateri|pengarang|oleh)\s*[*_]*\s*:\s*(.+)$/i.exec(l);
      if (!m) continue;
      let v = polos(m[2]).replace(/[*_]+/g, '').replace(/\s+/g, ' ').trim();
      if (!v || v.length > 120) continue;
      const lbl = m[1].toLowerCase();
      v = v.replace(/^(al-)?ustadzah\s+/i, 'Ustzh. ').replace(/^(al-)?ustad[z]?\s+/i, 'Ust. ');
      if (/^ustadzah$/.test(lbl) && !/^ustzh\./i.test(v)) v = 'Ustzh. ' + v;
      if (/^usta/.test(lbl) && lbl !== 'ustadzah' && !/^ust\.?\s/i.test(v)) v = 'Ust. ' + v;
      penulis = v;
    }
    return { penulis, sampul_teks: sampulTeks };
  }
  function parse(isi) {
    const lines = keMarkdown(isi).split('\n');
    const ctx = { catatan: new Set(), urutCatatan: [], isiCatatan: {}, kuis: [] };
    const blok = [];
    let gambarPertama = null;
    let i = 0;
    const push = (b) => { b.kata = hitungKata(b.teks || ''); blok.push(b); };
    // frontmatter (boleh didahului kode gambar Blogger)
    let j = 0;
    while (j < lines.length && (!lines[j].trim() || /^\s*</.test(lines[j]))) j++;
    let lewati = null;
    if (j < lines.length && /^---\s*$/.test(lines[j])) {
      const k = lines.findIndex((l, x) => x > j && /^---\s*$/.test(l));
      if (k > j) lewati = [j, k];
    }
    // catatan kaki
    lines.forEach((l) => { const m = /^\[\^([^\]]+)\]:\s*(.*)$/.exec(l); if (m) ctx.isiCatatan[m[1]] = m[2]; });

    while (i < lines.length) {
      if (lewati && i >= lewati[0] && i <= lewati[1]) { i = lewati[1] + 1; continue; }
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (/^\[\^([^\]]+)\]:/.test(l)) { i++; continue; }
      if (/^\s*sampul\s*:\s*(teks|gambar)\s*$/i.test(l)) { i++; continue; }   // perintah sampul, tidak ditampilkan
      // HTML mentah (kode gambar Blogger, dll.)
      if (/^\s*</.test(l)) {
        const kumpul = [];
        while (i < lines.length && /^\s*</.test(lines[i]) && !(lewati && i >= lewati[0] && i <= lewati[1])) { kumpul.push(lines[i]); i++; }
        const html = bersihkanHtml(kumpul.join('\n'));
        const m = /<img[^>]+src="([^"]+)"/i.exec(html);
        if (m && !gambarPertama) gambarPertama = m[1];
        const tpl = document.createElement('template'); tpl.innerHTML = html;
        push({ tipe: 'html', html, teks: tpl.content.textContent || '' });
        continue;
      }
      let m;
      if ((m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(l))) {
        const no = /^(\[\d{1,3}\]\.?|\d{1,3}[.)]|[a-zA-Z][.)])\s+(\S[\s\S]*)$/.exec(m[2]);
        // "# 2. Judul" → BAB 2 (baris sendiri) + judul di bawahnya, rata tengah
        const nBab = m[1].length === 1 && no ? /^\[?(\d{1,3})\]?[.)]?$/.exec(no[1]) : null;
        const hj = nBab ? `<span class="kb-bab">BAB ${nBab[1]}</span><span class="kb-btx">${inline(no[2], ctx)}</span>`
          : no ? `<span class="kb-hno">${esc(no[1])}</span><span class="kb-htx">${inline(no[2], ctx)}</span>` : inline(m[2], ctx);
        push({ tipe: 'judul', level: m[1].length, html: hj, teks: polos(m[2]), judul: nBab ? `Bab ${nBab[1]} · ${polos(no[2])}` : polos(m[2]), bernomor: !!no && !nBab, judulBab: !!nBab });
        i++; continue;
      }
      if (/^\]\]/.test(l)) {
        const baris = [];
        while (i < lines.length && /^\]\]/.test(lines[i])) { baris.push(lines[i].replace(/^\]\]\s?/, '')); i++; }
        push({ tipe: 'arab', html: baris.map((b) => esc(b)).join('<br>'), teks: baris.join(' '), arab: true });
        continue;
      }
      if (/^```/.test(l)) {
        const kode = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { kode.push(lines[i]); i++; }
        i++;
        push({ tipe: 'kode', html: `<pre><code>${esc(kode.join('\n'))}</code></pre>`, teks: kode.join(' ') });
        continue;
      }
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { push({ tipe: 'garis', html: '<hr>', teks: '' }); i++; continue; }
      if (/^\s*>/.test(l)) {
        const baris = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { baris.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        const c = /^\[!(\w+)\]([+-]?)\s*(.*)$/.exec(baris[0] || '');
        if (c && /^(kuis|quiz)$/i.test(c[1])) {
          // kuis akhir buku: tidak ditampilkan di halaman baca & tidak dihitung sebagai bacaan
          bacaKuis(baris.slice(1), ctx.kuis);
          for (;;) {   // soal berikutnya boleh berupa blok > terpisah (dipisah baris kosong)
            let j2 = i; while (j2 < lines.length && !lines[j2].trim()) j2++;
            if (j2 >= lines.length || !/^\s*>\s*(\d+[.)]\s+|[-*+]\s+\[[ xX]\]|\?)/.test(lines[j2])) break;
            const lanjut = []; i = j2;
            while (i < lines.length && /^\s*>/.test(lines[i])) { lanjut.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
            bacaKuis(lanjut, ctx.kuis);
          }
          continue;
        }
        if (c) {
          const jenis = c[1].toLowerCase(), info = CALLOUT[jenis] || CALLOUT.note;
          const judul = c[3] || info[0];
          const isiC = baris.slice(1).join('\n');
          const htmlIsi = isiC.split(/\n{2,}/).map((p) => `<p>${barisKutip(p.split('\n'), ctx)}</p>`).join('');
          const lipat = c[2] === '-';
          push({ tipe: 'callout', html: `<details class="kb-callout" style="--kb-c:${info[2]}" ${lipat ? '' : 'open'}><summary><i class="fa-solid ${info[1]}"></i> ${inline(judul, ctx)}</summary><div class="kb-callout-isi">${htmlIsi}</div></details>`, teks: polos(judul + ' ' + isiC) });
        } else {
          push({ tipe: 'kutipan', html: `<blockquote>${barisKutip(baris, ctx)}</blockquote>`, teks: polos(baris.join(' ')) });
        }
        continue;
      }
      if (/\|/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
        const sel = (x) => x.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c2) => c2.trim());
        const kepala = sel(l); i += 2;
        const isiT = [];
        while (i < lines.length && /\|/.test(lines[i]) && lines[i].trim()) { isiT.push(sel(lines[i])); i++; }
        const html = `<div class="kb-tabel"><table><thead><tr>${kepala.map((h) => `<th>${inline(h, ctx)}</th>`).join('')}</tr></thead><tbody>${isiT.map((r) => `<tr>${r.map((c2) => `<td>${inline(c2, ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        push({ tipe: 'tabel', html, teks: polos([kepala.join(' '), ...isiT.map((r) => r.join(' '))].join(' ')) });
        continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
        const item = [];
        while (i < lines.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && item.length))) {
          const mm = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(lines[i]);
          if (mm) item.push({ indent: mm[1].replace(/\t/g, '    ').length, urut: /\d/.test(mm[2]), isi: mm[3] });
          else item[item.length - 1].isi += ' ' + lines[i].trim();
          i++;
        }
        const render = (daftar, mulai, indent) => {
          let html = '', k = mulai;
          const urut = daftar[mulai].urut;
          html += urut ? '<ol>' : '<ul>';
          while (k < daftar.length && daftar[k].indent >= indent) {
            if (daftar[k].indent > indent) { const r = render(daftar, k, daftar[k].indent); html = html.replace(/<\/li>$/, r.html + '</li>'); k = r.k; continue; }
            let isiI = daftar[k].isi, kelas = '';
            const t = /^\[([ xX])\]\s+(.*)$/.exec(isiI);
            if (t) { kelas = ' class="kb-tugas"'; isiI = `<input type="checkbox" disabled ${t[1].trim() ? 'checked' : ''}> ` + inline(t[2], ctx); }
            else isiI = inline(isiI, ctx);
            html += `<li${kelas}>${isiI}</li>`;
            k++;
          }
          html += urut ? '</ol>' : '</ul>';
          return { html, k };
        };
        push({ tipe: 'daftar', html: render(item, 0, item[0].indent).html, teks: polos(item.map((x) => x.isi.replace(/^\[[ xX]\]\s+/, '')).join(' ')) });
        continue;
      }
      // paragraf
      const baris = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>|\]\]|```|\s*([-*+]|\d+[.)])\s+|\[\^[^\]]+\]:)/.test(lines[i]) && !/^\s*</.test(lines[i])
             && !(/\|/.test(lines[i]) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1]))) {
        if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])) break;
        baris.push(lines[i]); i++;
      }
      const teks = baris.join(' ');
      const arabPenuh = RE_AR.test(teks) && !/[a-zA-Z]{3,}/.test(teks);
      push({ tipe: 'paragraf', html: `<p${arabPenuh ? ' dir="rtl" class="kb-ar-p"' : ''}>${baris.map((x) => inline(x, ctx)).join('<br>')}</p>`, teks: polos(teks), arab: arabPenuh });
    }

    // catatan kaki di akhir buku
    if (ctx.urutCatatan.length) {
      const isiFn = ctx.urutCatatan.map((id, n) => `<li id="kb-fn-${esc(id)}"><b>${n + 1}.</b> ${ctx.isiCatatan[id] != null ? inline(ctx.isiCatatan[id], ctx) : '<i>(catatan kaki belum diisi)</i>'}</li>`).join('');
      push({ tipe: 'catatan', html: `<div class="kb-catatan"><div class="kb-catatan-h">Catatan kaki</div><ol>${isiFn}</ol></div>`, teks: polos(ctx.urutCatatan.map((id) => ctx.isiCatatan[id] || '').join(' ')) });
    }

    // bab: judul level 1 (jika tidak ada, level 2); halaman ±300 kata, selalu mulai baru di awal bab
    const levelBab = blok.some((b) => b.tipe === 'judul' && b.level === 1) ? 1 : blok.some((b) => b.tipe === 'judul' && b.level === 2) ? 2 : 0;
    const bab = [];
    let babNow = { no: 0, judul: 'Pembuka', mulai: 0 };
    let kata = 0, hal = 1, kataHal = 0;
    blok.forEach((b, idx) => {
      if (levelBab && b.tipe === 'judul' && b.level === levelBab) {
        if (idx > 0 && (babNow.no > 0 || kata > 0)) bab.push(babNow);
        babNow = { no: (babNow.no || 0) + 1, judul: b.judul, mulai: kata, blok: idx };
        if (kataHal > 0) { hal++; kataHal = 0; b.halBaru = true; }
      } else if (kataHal >= KATA_PER_HALAMAN) { hal++; kataHal = 0; b.halBaru = true; }
      b.bab = babNow.no || 0;
      b.hal = hal;
      b.kataAwal = kata;
      kata += b.kata;
      kataHal += b.kata;
    });
    bab.push(babNow);
    const daftarBab = bab.filter((b) => b.no > 0 || blok.some((x) => x.bab === 0 && x.kata > 0));
    const kuis = ctx.kuis.filter((q) => q.soal && q.opsi.length >= 2 && q.benar >= 0)
      .map((q) => ({ soal: inline(q.soal, ctx), opsi: q.opsi.map((o) => inline(o, ctx)), benar: q.benar, jelas: q.jelas ? inline(q.jelas, ctx) : '' }));
    return { blok, bab: daftarBab, totalKata: kata, totalHal: hal, gambar: gambarPertama, kuis };
  }

  /* ===================== CSS ===================== */
  const GAYA_CSS = `
  .kb-wrap{font-family:inherit}
  .kb-wrap .grid > [data-kb-buka]{align-self:start}
  .kb-segar-lap{position:absolute;inset:0;z-index:3;pointer-events:none;display:grid;place-items:center;background:linear-gradient(110deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.28) 50%,rgba(255,255,255,0) 70%) 0 0/250% 100%,rgba(15,23,42,.28);animation:kbKilau 1.3s linear infinite;opacity:0;transition:opacity .35s ease}
  .kb-segar-lap.on{opacity:1}
  .kb-segar-lap i{width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.35);border-top-color:#fff;animation:kbPutar .8s linear infinite;box-shadow:0 4px 14px rgba(0,0,0,.25)}
  @keyframes kbKilau{from{background-position:120% 0,0 0}to{background-position:-120% 0,0 0}}
  @keyframes kbPutar{to{transform:rotate(360deg)}}
  .kb-bar-anim{transition:width .8s cubic-bezier(.22,.8,.3,1)}
  .kb-cover{aspect-ratio:3/4;border-radius:12px;overflow:hidden;position:relative;background:linear-gradient(135deg,var(--kb-c1,#2563eb),var(--kb-c2,#7c3aed));box-shadow:0 6px 18px -8px rgba(15,23,42,.35)}
  .kb-cover img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .45s ease}
  .kb-cover img.kb-siap{opacity:1}
  /* efek memuat per buku: kilau + putaran, sampai font sampul / gambar siap (font asli tidak sempat terlihat) */
  .kb-muat{position:absolute;inset:0;z-index:1;display:grid;place-items:center;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%) 0 0/250% 100%;animation:kb-kilau 1.3s linear infinite;transition:opacity .45s ease,visibility 0s .45s}
  .kb-muat i{width:22%;aspect-ratio:1;border-radius:50%;border:2.5px solid rgba(255,255,255,.22);border-top-color:rgba(255,255,255,.85);animation:kb-putar .8s linear infinite}
  html.kb-font-siap .kb-cover-teks .kb-muat,.kb-cover img.kb-siap ~ .kb-muat{opacity:0;visibility:hidden;animation:none}
  html.kb-font-siap .kb-cover-teks .kb-muat i,.kb-cover img.kb-siap ~ .kb-muat i{animation:none}
  /* 1.0.25 hemat baterai: saat buku dibuka, rak di belakangnya tidak dihitung/dianimasikan sama sekali */
  html.kb-sedang-baca .kb-muat,html.kb-sedang-baca .kb-muat i,html.kb-sedang-baca .kb-segar-lap,html.kb-sedang-baca .kb-segar-lap i{animation:none!important}
  html.kb-sedang-baca .kb-wrap{content-visibility:hidden}
  .kb-cover-teks .kb-ct{transition:opacity .55s ease,transform .55s cubic-bezier(.2,.8,.3,1)}
  html:not(.kb-font-siap) .kb-cover-teks .kb-ct{opacity:0;transform:translateY(6px) scale(.98)}
  .kb-wrap .grid > :nth-child(2) :is(.kb-ct,.kb-muat,img){transition-delay:.07s}
  .kb-wrap .grid > :nth-child(3) :is(.kb-ct,.kb-muat,img){transition-delay:.14s}
  .kb-wrap .grid > :nth-child(4) :is(.kb-ct,.kb-muat,img){transition-delay:.21s}
  .kb-wrap .grid > :nth-child(5) :is(.kb-ct,.kb-muat,img){transition-delay:.28s}
  .kb-wrap .grid > :nth-child(n+6) :is(.kb-ct,.kb-muat,img){transition-delay:.35s}
  @keyframes kb-kilau{from{background-position:150% 0}to{background-position:-100% 0}}
  @keyframes kb-putar{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion:reduce){.kb-muat,.kb-muat i{animation:none}}
  .kb-cover{container-type:inline-size;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .kb-cover-teks{background:radial-gradient(120% 80% at 50% 0%,rgba(255,255,255,.14),transparent 60%),linear-gradient(165deg,var(--kb-s1),var(--kb-s2))}
  .kb-cover-teks::before{content:'';position:absolute;inset:3.75% 5%;border:1px solid rgba(250,236,210,.4);border-radius:3px;pointer-events:none}
  .kb-cover-teks::after{content:'';position:absolute;left:0;top:0;bottom:0;width:4.5%;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.06) 70%,transparent);pointer-events:none}
  .kb-ct{position:absolute;inset:9% 11%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#faecd2;font-family:'Bebas Kai','Bebas Neue',Impact,'Arial Narrow',sans-serif;font-weight:400;text-transform:uppercase;overflow:hidden}
  .kb-ct-atas{font-size:8cqw;line-height:1.1;letter-spacing:.24em;text-indent:.24em;opacity:.82}
  .kb-ct-judul{font-size:var(--kb-fs,14cqw);line-height:1.02;letter-spacing:.08em;text-indent:.08em;max-width:100%;overflow-wrap:normal;word-break:normal;hyphens:none;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:7;overflow:hidden;text-shadow:0 2px 10px rgba(0,0,0,.25)}
  .kb-ct-oleh{font-size:6.6cqw;line-height:1.25;letter-spacing:.14em;text-indent:.14em;opacity:.85;max-width:100%}
  .kb-ct-garis{display:block;width:14cqw;height:1px;background:currentColor;opacity:.55;margin:5.5cqw auto;flex:none}
  .kb-terkunci .kb-cover{filter:grayscale(1);opacity:.55}
  .kb-terkunci{cursor:not-allowed}
  .kb-lainnya,.kb-rak-ringkas,.kb-rak-semua{display:none}
  @media (max-width:639px){
    .kb-rakk.kb-tutup .kb-p3{display:none}
    .kb-rakk.kb-tutup .kb-l3{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:8px;color:#fff;background:rgba(15,23,42,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
    .kb-rakk.kb-tutup .kb-rak-semua.kb-b3,.kb-rakk:not(.kb-tutup) .kb-rak-ringkas.kb-b3{display:inline-flex}
  }
  @media (min-width:640px) and (max-width:1023px){
    .kb-rakk.kb-tutup .kb-p4{display:none}
    .kb-rakk.kb-tutup .kb-l4{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:8px;color:#fff;background:rgba(15,23,42,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
    .kb-rakk.kb-tutup .kb-rak-semua.kb-b4,.kb-rakk:not(.kb-tutup) .kb-rak-ringkas.kb-b4{display:inline-flex}
  }
  @media (min-width:1024px){
    .kb-rakk.kb-tutup .kb-p6{display:none}
    .kb-rakk.kb-tutup .kb-l6{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:8px;color:#fff;background:rgba(15,23,42,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
    .kb-rakk.kb-tutup .kb-rak-semua.kb-b6,.kb-rakk:not(.kb-tutup) .kb-rak-ringkas.kb-b6{display:inline-flex}
  }
  .kb-lainnya b{font-size:clamp(18px,7cqw,26px);line-height:1;font-weight:800}
  .kb-lainnya span{font-size:clamp(10px,4.2cqw,13px);font-weight:700;line-height:1.2}
  .kb-lainnya:hover{background:rgba(29,78,216,.82)!important}
  [data-kba-label] .kb-mata-off,[data-kba-label] .kb-lbl-tag{display:none}
  [data-kba-label] [data-sembunyi="1"]{background:#fff;border-style:dashed}
  [data-kba-label] [data-sembunyi="1"] .kb-lbl-nama{color:#94a3b8;text-decoration:line-through}
  [data-kba-label] [data-sembunyi="1"] .kb-mata-on{display:none}
  [data-kba-label] [data-sembunyi="1"] .kb-mata-off,[data-kba-label] [data-sembunyi="1"] .kb-lbl-tag{display:inline}
  .kb-pager{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #f1f5f9}
  .kb-pager-info{font-size:11px;color:#94a3b8;font-weight:600;font-variant-numeric:tabular-nums}
  .kb-pager-nav{display:flex;align-items:center;gap:4px}
  .kb-pg{min-width:30px;height:30px;padding:0 8px;border-radius:9px;font-size:11px;font-weight:700;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;font-variant-numeric:tabular-nums;transition:background .15s,color .15s,border-color .15s,transform .1s}
  .kb-pg:hover:not(:disabled){background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8}
  .kb-pg:active:not(:disabled){transform:scale(.94)}
  .kb-pg[aria-current="page"]{background:#2563eb;border-color:#2563eb;color:#fff;box-shadow:0 4px 10px -4px rgba(37,99,235,.6)}
  .kb-pg:disabled{opacity:.35;cursor:not-allowed}
  .kb-pg-gap{min-width:18px;text-align:center;color:#cbd5e1;font-weight:800;font-size:11px}
  .kb-tabel{transition:opacity .15s}
  .kb-tabel.kb-muat{opacity:.45}
  .kb-live{display:none;align-items:center;gap:5px;margin-left:8px;padding:2px 8px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:10px;font-weight:800;vertical-align:middle}
  .kb-live.on{display:inline-flex}
  .kb-live i{width:6px;height:6px;border-radius:50%;background:#10b981;animation:kb-denyut 1.6s ease-out infinite}
  @keyframes kb-denyut{0%{box-shadow:0 0 0 0 rgba(16,185,129,.55)}100%{box-shadow:0 0 0 7px rgba(16,185,129,0)}}
  tr.kb-baru>td{animation:kb-sorot 2.4s ease-out}
  @keyframes kb-sorot{0%,35%{background:#eff6ff}100%{background:transparent}}
  @media (prefers-reduced-motion:reduce){.kb-live i,tr.kb-baru>td{animation:none}}
  .kb-gembok{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px;color:#fff;background:rgba(15,23,42,.35);text-shadow:0 2px 6px rgba(0,0,0,.4)}
  .kb-cover .kb-cover-t{position:absolute;inset:auto 0 0 0;padding:10px;color:#fff;font-weight:800;font-size:13px;line-height:1.25;background:linear-gradient(transparent,rgba(0,0,0,.65))}
  .kb-reader{position:fixed;inset:0;z-index:10040;display:flex;flex-direction:column;background:var(--kb-bg);color:var(--kb-fg)}
  .kb-reader[data-tema="terang"]{--kb-acc-lembut:rgba(37,99,235,.09);--kb-bg:#ffffff;--kb-fg:#1e293b;--kb-mute:#64748b;--kb-line:#e2e8f0;--kb-soft:#f8fafc;--kb-acc:#2563eb}
  .kb-reader[data-tema="sepia"]{--kb-acc-lembut:rgba(154,91,19,.11);--kb-bg:#f6efe1;--kb-fg:#433422;--kb-mute:#7c6a52;--kb-line:#e4d6bd;--kb-soft:#efe5d2;--kb-acc:#9a5b13}
  .kb-reader[data-tema="gelap"]{--kb-acc-lembut:rgba(96,165,250,.14);--kb-bg:#0f172a;--kb-fg:#e2e8f0;--kb-mute:#94a3b8;--kb-line:#1e293b;--kb-soft:#111c33;--kb-acc:#60a5fa}
  .kb-bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--kb-line);background:var(--kb-bg);flex-wrap:wrap}
  .kb-bar.bawah{border-top:1px solid var(--kb-line);border-bottom:0}
  .kb-btn{height:34px;min-width:34px;padding:0 10px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:700;font-size:12px;color:var(--kb-fg);background:transparent;border:1px solid transparent;cursor:pointer}
  .kb-btn:hover{background:var(--kb-soft);border-color:var(--kb-line)}
  .kb-btn.on{background:var(--kb-acc);color:#fff}
  .kb-btn:disabled{opacity:.4;cursor:default}
  .kb-judul{flex:1;min-width:0}
  .kb-judul b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .kb-judul span{font-size:11px;color:var(--kb-mute)}
  .kb-sesi{padding:6px 14px 8px;border-bottom:1px solid var(--kb-line);font-size:11px;color:var(--kb-mute)}
  .kb-sesi .kb-pg{height:5px;border-radius:9px;background:var(--kb-line);overflow:hidden;margin-top:4px}
  .kb-sesi .kb-pg > div{height:100%;background:var(--kb-acc);transition:width .6s}
  .kb-sesi.ok{color:#16a34a}.kb-sesi.ok .kb-pg > div{background:#16a34a}
  .kb-isi{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;scroll-behavior:auto}
  .kb-teks{max-width:calc(720px / var(--kb-mg,1));margin:0 auto;padding:calc(28px * var(--kb-mv,1)) calc(20px * var(--kb-mg,1)) 45vh;font-size:var(--kb-fs,17px);line-height:var(--kb-lh,1.75)}
  .kb-teks h1,.kb-teks h2,.kb-teks h3,.kb-teks h4{font-weight:800;line-height:1.3;margin:1.6em 0 .6em}
  .kb-pemisah{display:flex;justify-content:center;margin:1.8em 0 1.2em;break-inside:avoid;break-before:avoid;pointer-events:none;-webkit-user-select:none;user-select:none}
  .kb-pemisah img,.kb-bk-on .kb-teks .kb-pemisah img{width:min(200px,55%);height:auto;max-height:none;opacity:.62}
  .kb-reader[data-tema="sepia"] .kb-pemisah img{opacity:.55;filter:sepia(.6)}
  .kb-reader[data-tema="gelap"] .kb-pemisah img{filter:invert(1);opacity:.5}
  .kb-teks h1{font-size:1.55em}.kb-teks h2{font-size:1.3em}.kb-teks h3{font-size:1.12em}.kb-teks h4{font-size:1em}
  .kb-teks .kb-hnum{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.4em;align-items:baseline}
  .kb-teks .kb-hnum .kb-hno{white-space:nowrap}
  .kb-teks h1.kb-hbab,.kb-bk-on .kb-teks h1.kb-hbab{text-align:center;text-wrap:balance}
  .kb-teks .kb-hbab .kb-bab{display:block;font-size:.82em;font-weight:800;letter-spacing:.16em;line-height:1.2;margin-bottom:.3em}
  .kb-teks .kb-hbab .kb-btx{display:block}
  .kb-teks :is(h1,h2,h3,h4):has(.kb-ar){line-height:1.75}
  .kb-teks p{margin:0 0 1em}
.kb-teks .kb-par>p{text-indent:1.6em}
  .kb-teks ul,.kb-teks ol{margin:0 0 1em 1.4em;padding:0}
  .kb-teks ul{list-style:disc}.kb-teks ol{list-style:decimal}
  .kb-teks li{margin:.2em 0}
  .kb-teks li.kb-tugas{list-style:none;margin-left:-1.3em}
  .kb-teks mark{background:#fde68a;color:inherit;padding:0 .15em;border-radius:3px}
  .kb-reader[data-tema="gelap"] .kb-teks mark{background:#854d0e;color:#fef3c7}
  .kb-teks blockquote{margin:0 0 1em;padding:.6em 1em;border-left:4px solid var(--kb-line);color:var(--kb-mute);background:var(--kb-soft);border-radius:0 10px 10px 0}
  .kb-teks img{max-width:100%;height:auto;border-radius:10px;display:block;margin:0 auto}
  .kb-teks a{color:var(--kb-acc);text-decoration:underline}
  .kb-teks code{font-family:ui-monospace,monospace;font-size:.88em;background:var(--kb-soft);padding:.1em .35em;border-radius:5px}
  .kb-teks pre{background:var(--kb-soft);padding:12px;border-radius:10px;overflow-x:auto;margin:0 0 1em}
  .kb-teks hr{border:0;border-top:1px solid var(--kb-line);margin:1.6em 0}
  .kb-tabel{overflow-x:auto;margin:0 0 1em}
  .kb-teks table{border-collapse:collapse;width:100%;font-size:.92em}
  .kb-teks th,.kb-teks td{border:1px solid var(--kb-line);padding:.45em .7em;text-align:left}
  .kb-teks th{background:var(--kb-soft);font-weight:800}
  .kb-ar,.kb-ar-p,.kb-arab{font-family:'Amiri','Traditional Arabic',serif}
  .kb-ar{font-size:1.22em}
  .kb-arab{direction:rtl;text-align:right;font-size:1.55em;line-height:2.1;margin:0 0 .7em;padding:.7em 1em;border-right:4px solid var(--kb-acc);background:var(--kb-soft);border-radius:10px 0 0 10px}
  .kb-ar-p{text-align:right;font-size:1.3em;line-height:2}
  .kb-ar-kt{display:block;direction:rtl;text-align:right;text-align-last:right}
  .kb-callout{margin:0 0 1em;border-radius:10px;border:1px solid color-mix(in srgb,var(--kb-c) 35%,transparent);background:color-mix(in srgb,var(--kb-c) 9%,transparent)}
  .kb-callout summary{cursor:pointer;padding:.55em .9em;font-weight:800;color:var(--kb-c);list-style:none}
  .kb-callout summary::-webkit-details-marker{display:none}
  .kb-callout-isi{padding:0 .9em .4em}
  .kb-fn{color:var(--kb-acc);font-weight:800;cursor:pointer;padding:0 .1em}
  .kb-catatan{border-top:1px solid var(--kb-line);margin-top:2em;padding-top:1em;font-size:.9em;color:var(--kb-mute)}
  .kb-catatan-h{font-weight:800;margin-bottom:.4em}
  .kb-catatan ol{list-style:none;margin:0}
  .kb-tag{display:inline-block;font-size:.78em;font-weight:700;color:var(--kb-acc);background:var(--kb-soft);border-radius:999px;padding:0 .5em}
  .kb-hal{display:flex;align-items:center;gap:10px;color:var(--kb-mute);font-size:11px;font-weight:700;margin:1.4em 0;letter-spacing:.04em}
  .kb-hal::before,.kb-hal::after{content:'';flex:1;border-top:1px dashed var(--kb-line)}
  .kb-blok-aktif{background:color-mix(in srgb,var(--kb-acc) 12%,transparent);border-radius:8px;box-shadow:0 0 0 6px color-mix(in srgb,var(--kb-acc) 12%,transparent)}
  .kb-toast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:10050;background:#1e293b;color:#fff;padding:9px 16px;border-radius:999px;font-weight:700;font-size:13px;box-shadow:0 10px 30px -10px rgba(0,0,0,.5);max-width:90vw;text-align:center}
  .kb-toast.peringatan{background:#d97706}.kb-toast.ok{background:#16a34a}
  .kb-ingat{position:fixed;inset:0;z-index:10060;background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;animation:kb-ingat-fade .2s ease}
  .kb-ingat-kartu{width:min(400px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#1e293b;border-radius:22px;padding:26px 22px 20px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);animation:kb-ingat-naik .35s cubic-bezier(.2,1.3,.4,1);font-family:inherit}
  .kb-ingat-ikon{width:58px;height:58px;margin:0 auto 12px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;background:#fef3c7}
  .kb-ingat-ikon.kunci{background:#e0e7ff}.kb-ingat-ikon.galat{background:#fee2e2}
  .kb-ingat-judul{font-size:18px;font-weight:800;margin:0 0 8px;line-height:1.3}
  .kb-ingat-teks{font-size:14.5px;line-height:1.6;color:#475569;margin:0 0 20px;word-wrap:break-word}
  .kb-ingat-ok{display:block;width:100%;border:0;border-radius:14px;padding:13px 16px;background:#2563eb;color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 10px 22px -10px rgba(37,99,235,.7)}
  .kb-ingat-ok:hover{background:#1d4ed8}.kb-ingat-ok:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
  @keyframes kb-ingat-fade{from{opacity:0}to{opacity:1}}
  @keyframes kb-ingat-naik{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
  .kb-pop{position:absolute;right:10px;top:52px;z-index:5;width:min(330px,92vw);background:var(--kb-bg);color:var(--kb-fg);border:1px solid var(--kb-line);border-radius:12px;box-shadow:0 18px 40px -12px rgba(0,0,0,.35);padding:12px;font-size:12px;max-height:70vh;overflow:auto}
  .kb-pop h4{font-weight:800;font-size:12px;margin:0 0 8px}
  .kb-toc-btn{max-width:230px;border-color:var(--kb-line);gap:8px;padding:0 10px 0 11px}
  .kb-toc-btn-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
  .kb-toc-panah{font-size:9px;opacity:.55;transition:transform .22s ease}
  .kb-toc-btn.buka{background:var(--kb-soft);border-color:var(--kb-acc)}
  .kb-toc-btn.buka .kb-toc-panah{transform:rotate(180deg)}
  .kb-toc{padding:0;max-height:min(68vh,520px);overflow:auto;overscroll-behavior:contain;border-radius:14px;box-shadow:0 24px 48px -16px rgba(0,0,0,.38),0 2px 6px rgba(0,0,0,.06);animation:kb-toc-buka .22s cubic-bezier(.2,.9,.3,1.15) both}
  .kb-toc.tutup{animation:kb-toc-tutup .16s ease forwards;pointer-events:none}
  @keyframes kb-toc-buka{from{opacity:0;transform:translateY(-8px) scale(.96)}to{opacity:1;transform:none}}
  @keyframes kb-toc-tutup{to{opacity:0;transform:translateY(-6px) scale(.97)}}
  .kb-toc-kepala{position:sticky;top:0;z-index:1;display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:13px 16px 10px;background:var(--kb-bg);border-bottom:1px solid var(--kb-line)}
  .kb-toc-kepala b{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
  .kb-toc-kepala span{font-size:11px;color:var(--kb-mute);font-weight:600}
  .kb-toc-daftar{list-style:none;margin:0;padding:6px 8px 10px}
  .kb-toc-daftar li{position:relative;margin:0;animation:kb-toc-muncul .28s ease both;animation-delay:calc(var(--i) * 18ms)}
  @keyframes kb-toc-muncul{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
  .kb-toc-daftar button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-radius:9px;color:var(--kb-fg);font:inherit;cursor:pointer;padding:8px 10px;transition:background .15s}
  .kb-toc-daftar button:hover{background:var(--kb-soft)}
  .kb-toc-daftar button:focus-visible{outline:2px solid var(--kb-acc);outline-offset:-2px}
  .kb-toc-j{flex:1;min-width:0;line-height:1.35}
  .kb-toc-hal{font-size:10.5px;color:var(--kb-mute);font-variant-numeric:tabular-nums;opacity:.8}
  .kb-toc-no{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:7px;background:var(--kb-soft);border:1px solid var(--kb-line);font-size:11px;font-weight:800;color:var(--kb-mute)}
  .kb-toc-no-i{font-size:10px}
  .kb-toc-l0{margin-top:4px!important}
  .kb-toc-l0:not(:first-child){border-top:1px dashed var(--kb-line);padding-top:4px}
  .kb-toc-l0 .kb-toc-j{font-size:13.5px;font-weight:800}
  .kb-toc-l1 button{padding-left:44px;font-size:12.5px;font-weight:600}
  .kb-toc-l2 button{padding-left:64px;font-size:12px;color:var(--kb-mute)}
  .kb-toc-l3 button{padding-left:82px;font-size:11.5px;color:var(--kb-mute)}
  .kb-toc-l1::before,.kb-toc-l2::before,.kb-toc-l3::before{content:"";position:absolute;top:0;bottom:0;left:22px;border-left:1px solid var(--kb-line)}
  .kb-toc-l2 button::before,.kb-toc-l3 button::before{content:"";flex:none;width:5px;height:5px;border-radius:50%;background:var(--kb-line);margin-left:-13px;margin-right:2px}
  .kb-toc-l3 button::before{width:4px;height:4px;background:none;border:1px solid var(--kb-mute)}
  .kb-toc-daftar li.aktif>button{background:var(--kb-acc-lembut);color:var(--kb-acc)}
  .kb-toc-daftar li.aktif .kb-toc-no{background:var(--kb-acc);border-color:var(--kb-acc);color:#fff}
  .kb-toc-daftar li.aktif>button::after{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--kb-acc)}
  .kb-toc-kosong{padding:14px 10px;color:var(--kb-mute)}
  @media (prefers-reduced-motion:reduce){.kb-toc,.kb-toc-daftar li{animation:none!important}}
  .kb-opsi{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  .kb-pop h4 .kb-nilai{float:right;font-weight:700;color:var(--kb-mute);font-variant-numeric:tabular-nums}
  .kb-geser{display:flex;align-items:center;gap:8px;margin-bottom:8px}
  .kb-geser input[type=range]{flex:1;min-width:0;accent-color:var(--kb-acc);cursor:pointer;height:22px}
  .kb-geser button{flex:none;width:38px;height:32px;border-radius:8px;border:1px solid var(--kb-line);background:var(--kb-soft);color:var(--kb-fg);font-weight:800;cursor:pointer}
  .kb-geser button:active{transform:scale(.94)}
  .kb-opsi button{flex:1;min-width:48px;padding:7px;border-radius:8px;border:1px solid var(--kb-line);background:var(--kb-soft);color:var(--kb-fg);font-weight:700;cursor:pointer}
  .kb-opsi button.on{border-color:var(--kb-acc);box-shadow:0 0 0 2px var(--kb-acc) inset}
  .kb-kec{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--kb-mute)}
  .kb-kec input{width:110px}
  .kb-pos{margin-left:auto;font-size:11px;color:var(--kb-mute);font-weight:700;white-space:nowrap}
  @media (max-width:640px){.kb-teks{padding:calc(20px * var(--kb-mv,1)) calc(16px * var(--kb-mg,1)) 45vh}.kb-sembunyi-hp{display:none!important}.kb-kec input{width:80px}}
  `;
  /* ---------- sampul buku ---------- */
  // folder kekal-assets (tempat modul ini dimuat) — untuk file font Bebas Kai (opsional)
  const ASET_DASAR = ((document.currentScript && document.currentScript.src) || '').replace(/[^/?#]*([?#].*)?$/, '') || 'https://kekaldesainer.github.io/kekal-assets/';
  const PALET_SAMPUL = [['#1e3a5f', '#0b1a2e'], ['#14532d', '#062a17'], ['#6b1d2a', '#350a12'], ['#3b1f5c', '#1a0c2e'], ['#134e4a', '#062624'], ['#4a2c1a', '#22130a'], ['#2b2f36', '#111317'], ['#1f3b73', '#0d1b3a'], ['#5b2333', '#2a0d17'], ['#2f4a2a', '#132212']];
  function hashTeks(t) { let h = 0; for (const c of String(t)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; }
  /** "Halaqah 01 ~ Pengagungan …" → { atas: 'Halaqah 01', judul: 'Pengagungan …' } */
  function pecahJudul(j) {
    const m = /^(.{1,40}?)\s*(?:~|\s[–—-]\s|:)\s*(.+)$/.exec(String(j || '').trim());
    return m && m[2].trim() ? { atas: m[1].trim(), judul: m[2].trim() } : { atas: '', judul: String(j || '').trim() };
  }
  /** Postingan bergambar → gambar saja; tanpa gambar / "sampul: teks" → sampul teks rata tengah. */
  function sampulHtml(b, info) {
    info = info || {};
    if (b.sampul && !info.sampul_teks) return `<img src="${esc(b.sampul)}" alt="" loading="lazy" onload="this.classList.add('kb-siap')" onerror="this.classList.add('kb-siap')">`;
    const p = pecahJudul(b.judul);
    const n = p.judul.length, kataTerpanjang = Math.max(1, ...p.judul.split(/[\s\-–—/]+/).map((k) => k.length));
    // ukuran dari panjang judul, dibatasi kata terpanjang agar muat satu baris (sama di HP & desktop)
    const fs = Math.min(n <= 12 ? 18 : n <= 22 ? 15.5 : n <= 34 ? 13 : n <= 50 ? 11.2 : n <= 75 ? 9.6 : 8.2, 140 / kataTerpanjang);
    return `<div class="kb-ct" style="--kb-fs:${fs.toFixed(2)}cqw">${p.atas ? `<div class="kb-ct-atas">${esc(p.atas)}</div><i class="kb-ct-garis"></i>` : ''}<div class="kb-ct-judul">${esc(p.judul)}</div>${info.penulis ? `<i class="kb-ct-garis"></i><div class="kb-ct-oleh">${esc(info.penulis)}</div>` : ''}</div>`;
  }
  function warnaSampul(b) { const [s1, s2] = PALET_SAMPUL[hashTeks(b.id || b.judul) % PALET_SAMPUL.length]; return `--kb-s1:${s1};--kb-s2:${s2}`; }

  function pasangGaya() {
    if (!document.getElementById('kb-css')) {
      const s = document.createElement('style'); s.id = 'kb-css'; s.textContent = GAYA_CSS; document.head.appendChild(s);
    }
    if (!document.getElementById('kb-font-sampul')) {   // Bebas Kai (diunggah ke kekal-assets) → cadangan Bebas Neue (Google Fonts)
      const s = document.createElement('style'); s.id = 'kb-font-sampul';
      s.textContent = `@font-face{font-family:'Bebas Kai';src:url('${ASET_DASAR}BebasKai.woff2') format('woff2'),url('${ASET_DASAR}BebasKai.otf') format('opentype'),url('${ASET_DASAR}BebasKai.ttf') format('truetype');font-display:swap}`;
      document.head.appendChild(s);
      const l = document.createElement('link'); l.id = 'kb-font-neue'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap';
      document.head.appendChild(l);
    }
    if (!document.getElementById('kb-amiri')) {
      const l = document.createElement('link'); l.id = 'kb-amiri'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&display=swap';
      document.head.appendChild(l);
    }
    tungguFont();
  }
  /** Gerbang font: sampul & pembaca baru tampil setelah Bebas Kai/Bebas Neue & Amiri siap (paling lama 3,5 detik). */
  var janjiFont = null;   // var: aman bila pasangGaya() terpanggil sebelum baris ini dijalankan
  function tungguFont() {
    if (janjiFont) return janjiFont;
    const siap = () => document.documentElement.classList.add('kb-font-siap');
    if (!document.fonts || !document.fonts.load) { siap(); return (janjiFont = Promise.resolve()); }
    const tungguLink = (id) => new Promise((ok) => {
      const l = document.getElementById(id);
      if (!l || l.sheet) return ok();
      l.addEventListener('load', ok, { once: true }); l.addEventListener('error', ok, { once: true });
    });
    const muat = (f, t) => document.fonts.load(f, t).catch(() => []);
    const semua = Promise.all([
      muat("400 40px 'Bebas Kai'", 'AB'),
      tungguLink('kb-font-neue').then(() => muat("400 40px 'Bebas Neue'", 'AB')),
      tungguLink('kb-amiri').then(() => muat('400 24px Amiri', 'بسم'))
    ]);
    janjiFont = Promise.race([semua, new Promise((ok) => setTimeout(ok, 3500))]).then(siap);
    return janjiFont;
  }
  /** Kecilkan huruf judul sampul bila kata terpanjang masih melebihi lebar sampul (diukur dengan font asli). */
  let ioSampul = null;
  function pasSatuJudul(j) {
    if (j.dataset.pas || !j.clientWidth) return;
    const ct = j.parentElement, fs = parseFloat(ct.style.getPropertyValue('--kb-fs')) || 14;
    if (j.scrollWidth > j.clientWidth + 1) ct.style.setProperty('--kb-fs', (fs * j.clientWidth / j.scrollWidth * 0.97).toFixed(2) + 'cqw');
    j.dataset.pas = '1';
  }
  function pasJudulSampul(akar) {
    if (!akar) return;
    tungguFont().then(() => {
      const daftar = [...akar.querySelectorAll('.kb-ct-judul:not([data-pas])')];
      if (!daftar.length) return;
      if (!('IntersectionObserver' in window)) { daftar.forEach(pasSatuJudul); return; }
      ioSampul = ioSampul || new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        pasSatuJudul(e.target);
        if (e.target.dataset.pas) ioSampul.unobserve(e.target);
      }), { rootMargin: '300px 0px' });
      daftar.forEach((j) => ioSampul.observe(j));
    });
  }
  /* Peringatan = pop-up putih dengan tombol OK (wajib ditekan; tidak bertumpuk) */
  function popPeringatan(teks) {
    if (document.getElementById('kb-ingat')) return; // satu pop-up saja sampai OK ditekan
    teks = String(teks || '');
    let ikon = '⚠️', judul = 'Perhatian', kelas = 'galat';
    if (/terkunci|KL_TERKUNCI|🔒/i.test(teks)) { ikon = '🔒'; judul = 'Masih terkunci'; kelas = 'kunci'; }
    else if (/perlahan|terlalu cepat/i.test(teks)) { ikon = '⏳'; judul = 'Mohon baca perlahan'; kelas = ''; }
    else if (/dijeda/i.test(teks)) { ikon = '⏸️'; judul = 'Bacaan dijeda'; kelas = ''; }
    else if (/dilanjutkan dari/i.test(teks)) { ikon = '📖'; judul = 'Melanjutkan bacaan'; kelas = ''; }
    const bersih = teks.replace(/\s*🔒\s*(?=\S)/g, '. ').replace(/\s*🔒\s*/g, '').replace(/\s+/g, ' ').replace(/^[.\s]+/, '').replace(/\.\s*\./g, '.').trim();
    const isiPesan = bersih.toLowerCase().startsWith(judul.toLowerCase()) ? bersih.slice(judul.length).replace(/^[\s🙏.!,]+/u, '') || bersih : bersih;
    const el = document.createElement('div');
    el.id = 'kb-ingat'; el.className = 'kb-ingat';
    el.innerHTML = '<div class="kb-ingat-kartu" role="alertdialog" aria-modal="true" aria-labelledby="kb-ingat-j" aria-describedby="kb-ingat-t">'
      + '<div class="kb-ingat-ikon ' + kelas + '"></div><h3 class="kb-ingat-judul" id="kb-ingat-j"></h3><p class="kb-ingat-teks" id="kb-ingat-t"></p>'
      + '<button type="button" class="kb-ingat-ok">OK</button></div>';
    el.querySelector('.kb-ingat-ikon').textContent = ikon;
    el.querySelector('.kb-ingat-judul').textContent = judul;
    el.querySelector('.kb-ingat-teks').textContent = isiPesan;
    const tutup = () => { el.remove(); document.removeEventListener('keydown', tahanTombol, true); };
    const tahanTombol = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } }; // hanya OK yang menutup
    el.querySelector('.kb-ingat-ok').addEventListener('click', tutup);
    document.addEventListener('keydown', tahanTombol, true);
    document.body.appendChild(el);
    try { el.querySelector('.kb-ingat-ok').focus({ preventScroll: true }); } catch (e) {}
  }
  function toast(teks, jenis, ms) {
    if (jenis === 'peringatan') { const lama = document.getElementById('kb-toast'); if (lama) lama.remove(); popPeringatan(teks); return; }
    let t = document.getElementById('kb-toast');
    if (!t) { t = document.createElement('div'); t.id = 'kb-toast'; document.body.appendChild(t); }
    t.className = 'kb-toast' + (jenis ? ' ' + jenis : '');
    t.textContent = teks;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.remove(), ms || 3200);
  }

  /* ===================== DATA: FEED BLOGGER ===================== */
  const PALET = [['#2563eb', '#7c3aed'], ['#0d9488', '#2563eb'], ['#ea580c', '#db2777'], ['#16a34a', '#0d9488'], ['#7c3aed', '#db2777'], ['#0891b2', '#4f46e5']];
  function kategoriDari(labels) {
    const l = (labels || []).find((x) => /^kekal\s+/i.test(x));
    return l ? l.replace(/^kekal\s+/i, '').trim() : 'Umum';
  }
  function idPost(e) { return String((e.id && e.id.$t) || '').split('post-').pop(); }
  function sampul(url, ukuran) { return url ? url.replace(/\/s\d+(-c)?\//, `/s${ukuran || 600}/`).replace(/=s\d+(-c)?$/, `=s${ukuran || 600}`) : null; }
  async function ambilDaftar(base) {
    const out = [];
    for (let mulai = 1, n = 0; n < 20; n++) {
      const r = await fetch(`${base}/feeds/posts/summary?alt=json&max-results=150&start-index=${mulai}&_=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) throw new Error('Daftar buku gagal dimuat dari Blogger (' + r.status + ').');
      const j = await r.json();
      const e = (j.feed && j.feed.entry) || [];
      e.forEach((x) => {
        const labels = (x.category || []).map((c) => c.term);
        out.push({ id: idPost(x), judul: (x.title && x.title.$t) || '(Tanpa judul)', label: labels, kategori: kategoriDari(labels),
          terbit: (x.published && x.published.$t) || '', sampul: sampul(x.media$thumbnail && x.media$thumbnail.url, 600) });
      });
      if (e.length < 150) break;
      mulai += 150;
    }
    const wkt = (x) => Date.parse(x.terbit) || 0;   // urut waktu terbit sebenarnya (zona waktu ikut dihitung), sama dengan urutan di database
    out.sort((a, b) => (a.kategori === b.kategori ? wkt(a) - wkt(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : a.kategori === 'Umum' ? 1 : b.kategori === 'Umum' ? -1 : a.kategori.localeCompare(b.kategori)));
    return out;
  }
  async function ambilIsi(base, id) {
    const r = await fetch(`${base}/feeds/posts/default/${encodeURIComponent(id)}?alt=json&_=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw new Error('Isi buku gagal dimuat dari Blogger (' + r.status + ').');
    const j = await r.json();
    const e = j.entry || {};
    return { judul: (e.title && e.title.$t) || '', isi: (e.content && e.content.$t) || (e.summary && e.summary.$t) || '', label: (e.category || []).map((c) => c.term) };
  }

  /* ===================== STATUS & PERPUSTAKAAN ===================== */
  let O = null;            // opsi dari dashboard
  let S = { daftar: [], posisi: {}, status: null, wadah: null, bukuDb: {}, urutSiap: false, urut: false, urutLabel: false, labelUrut: [], labelBuka: new Set(), rakBuka: new Set(), labelSembunyi: new Set(), adminCh: null, adminTimer: 0 };
  let R = null;            // keadaan pembaca yang sedang terbuka

  async function rpc(nama, args) {
    const { data, error } = await O.sb.rpc(nama, args || {});
    if (error) throw error;
    return data;
  }
  async function muatStatus() {
    try { S.status = await rpc('kl_baca_status'); } catch (e) { S.status = null; }
    if (O.onStatus) try { O.onStatus(S.status); } catch (e) {}
    return S.status;
  }
  async function muatPosisi() {
    S.posisi = {};
    try {
      const { data } = await O.sb.from('baca_posisi').select('*').eq('user_id', O.userId);
      (data || []).forEach((p) => { S.posisi[p.buku_id] = p; });
    } catch (e) { /* tabel belum dibuat */ }
    // baca berurutan (sql-urut-buku.sql): status "Selesai" dari bacaan sah + kunci urutan per label
    S.bukuDb = {}; S.urutSiap = false; S.urut = false; S.urutLabel = false; S.labelUrut = []; S.labelBuka = new Set();
    try {
      const [c, d, l] = await Promise.all([O.sb.from('baca_pengaturan').select('*').eq('id', 1).limit(1), O.sb.from('baca_buku').select('*'),
        O.sb.from('baca_label_buka').select('*').eq('user_id', O.userId)]);
      const cfg = c && !c.error && c.data && c.data[0];
      S.labelSembunyi = new Set((cfg && cfg.label_sembunyi) || []);   // label yang disembunyikan admin (nama lengkap "KEKAL …")
      if (cfg && 'urut_wajib' in cfg) { S.urutSiap = true; S.urut = !!cfg.urut_wajib; S.urutLabel = !!cfg.urut_label; S.labelUrut = cfg.label_urut || []; }
      if (d && !d.error) (d.data || []).forEach((b) => { S.bukuDb[b.buku_id] = b; });
      if (l && !l.error) (l.data || []).forEach((x) => S.labelBuka.add(x.kategori));
    } catch (e) {}
  }
  async function muatPosisiBuku(id) {   // segarkan kemajuan sah satu buku (dihitung database)
    if (!S.urutSiap || O.isAdmin) return S.posisi[id];
    try {
      const { data } = await O.sb.from('baca_posisi').select('*').eq('user_id', O.userId).eq('buku_id', id).limit(1);
      if (data && data[0]) S.posisi[id] = Object.assign(S.posisi[id] || {}, data[0]);
    } catch (e) {}
    return S.posisi[id];
  }

  /** admin: salin daftar & urutan buku (+ jumlah soal kuis) ke database untuk kunci urutan di server */
  async function sinkronBuku() {
    if (!O.isAdmin || !S.urutSiap) return;
    try {
      const isi = {};
      for (let mulai = 1, n = 0; n < 20; n++) {
        const r = await fetch(`${O.feedBase}/feeds/posts/default?alt=json&max-results=150&start-index=${mulai}&_=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) return;
        const j = await r.json(), e = (j.feed && j.feed.entry) || [];
        e.forEach((x) => { isi[idPost(x)] = (x.content && x.content.$t) || ''; });
        if (e.length < 150) break;
        mulai += 150;
      }
      const daftar = S.daftar.filter((b) => b.terbit).map((b) => {
        const lama = S.bukuDb[b.id] || {}, ada = isi[b.id] != null, sp = ada ? infoSampul(isi[b.id]) : { penulis: lama.penulis || null, sampul_teks: !!lama.sampul_teks };
        return { buku_id: b.id, judul: b.judul, kategori: b.kategori === 'Umum' ? 'Umum' : 'KEKAL ' + b.kategori, terbit: b.terbit,
          jumlah_kuis: ada ? parse(isi[b.id]).kuis.length : (lama.jumlah_kuis || 0), penulis: sp.penulis, sampul_teks: sp.sampul_teks };
      });
      const lama = Object.values(S.bukuDb).filter((x) => x.aktif);
      const sama = daftar.length === lama.length && daftar.every((d) => { const x = S.bukuDb[d.buku_id];
        return x && x.aktif && x.judul === d.judul && x.kategori === d.kategori && x.jumlah_kuis === d.jumlah_kuis && (x.penulis || null) === d.penulis && !!x.sampul_teks === d.sampul_teks && new Date(x.terbit).getTime() === new Date(d.terbit).getTime(); });
      if (sama) return;
      await rpc('kl_buku_sinkron', { p_daftar: daftar });
      daftar.forEach((d) => { S.bukuDb[d.buku_id] = Object.assign({ aktif: true }, d); });
      if (S.wadah && S.wadah.isConnected && !R) renderPerpustakaan();   // sampul ikut diperbarui
    } catch (e) { /* dicoba lagi saat admin membuka tab Buku berikutnya */ }
  }

  /* --- status buku: belum / sedang / tinggal kuis / selesai / terkunci --- */
  function jumlahKuisBuku(id) {
    if (R && R.id === id && R.buku && R.buku.kuis) return R.buku.kuis.length;
    return (S.bukuDb[id] && S.bukuDb[id].jumlah_kuis) || 0;
  }
  function bacaTuntas(id) {
    const p = S.posisi[id];
    if (!p) return false;
    if (!S.urutSiap) return Number(p.persen) >= 100;
    const t = Number(p.total_kata) || 0;
    return t > 0 && !!p.akhir_at && (Number(p.kata_sah) || 0) >= Math.floor(t * 0.9);
  }
  const kuisBukuLulus = (id) => !!(S.posisi[id] && S.posisi[id].kuis_lulus_at);
  function bukuSelesai(id) { return bacaTuntas(id) && (!S.urutSiap || !jumlahKuisBuku(id) || kuisBukuLulus(id)); }
  function persenSah(id) {
    const p = S.posisi[id];
    if (!p) return 0;
    if (!S.urutSiap) return Math.round(Number(p.persen) || 0);
    const t = Number(p.total_kata) || 0;
    return t ? Math.min(100, Math.round((Number(p.kata_sah) || 0) * 100 / t)) : 0;
  }
  /* --- urutan antarlabel (setelan admin) --- */
  const namaLabel = (k) => (k === 'Umum' ? 'Umum' : 'KEKAL ' + k);
  /** urutan label: sesuai susunan admin; label yang belum disusun di belakang (abjad) */
  function urutanLabel(daftarLabel, susunan) {
    const urut = (susunan || []).map((x) => String(x).toLowerCase());
    const rank = (k) => { const i = urut.indexOf(namaLabel(k).toLowerCase()); return i < 0 ? 1e6 : i; };
    return [...new Set(daftarLabel)].filter((k) => k !== 'Umum').sort((a, b) => rank(a) - rank(b) || namaLabel(a).localeCompare(namaLabel(b)));
  }
  /** label sebelumnya yang belum tuntas → label ini terkunci ({ kategori, selesai, total }) */
  function labelPenghalang(kat) {
    if (O.isAdmin || !S.urutSiap || !S.urutLabel || !kat || kat === 'Umum') return null;
    const urut = urutanLabel(S.daftar.map((b) => b.kategori), S.labelUrut);
    let prev = null, prevBuka = true;
    for (const k of urut) {
      const isi = prev ? S.daftar.filter((b) => b.kategori === prev) : [];
      const selesai = isi.filter((b) => bukuSelesai(b.id)).length;
      const buka = !prev || S.labelBuka.has(namaLabel(k)) || (prevBuka && selesai === isi.length);
      if (k === kat) return buka ? null : { kategori: prev, selesai, total: isi.length };
      prev = k; prevBuka = buka;
    }
    return null;
  }
  /** buku sebelumnya (label yang sama) yang belum selesai → buku ini terkunci */
  function penghalang(id) {
    const b0 = S.daftar.find((x) => x.id === id);
    const lp = b0 && labelPenghalang(b0.kategori);
    if (lp) return { judul: namaLabel(lp.kategori), labelKunci: lp };
    if (O.isAdmin || !S.urutSiap || !S.urut) return null;
    const b = b0;
    if (!b || b.kategori === 'Umum') return null;
    for (const x of S.daftar) {
      if (x.id === id) return null;
      if (x.kategori === b.kategori && !bukuSelesai(x.id)) return x;
    }
    return null;
  }

  function htmlStatus() {
    const st = S.status;
    if (!st) return `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold"><i class="fa-solid fa-circle-info"></i> Pencatatan baca belum aktif di database. ${O.isAdmin ? 'Jalankan <b>sql-buku-kekal.sql</b> di Supabase.' : 'Hubungi admin.'}</div>`;
    if (O.isAdmin) return '';
    if (!st.aktif) return `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600"><i class="fa-solid fa-book-open text-blue-600"></i> Selamat membaca. Posisi baca Anda tersimpan otomatis.</div>`;
    if (st.hsi) return `<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold"><i class="fa-solid fa-graduation-cap"></i> NIP Santri HSI terverifikasi untuk klaim berikutnya · ${esc(st.hsi.target)}</div>`;
    const s = st.sesi;
    if (s && s.status === 'kuis') return `<div class="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900"><div class="flex items-center justify-between gap-3 flex-wrap"><div class="min-w-0"><div class="text-sm font-extrabold"><i class="fa-solid fa-clipboard-question"></i> Target baca terpenuhi · tinggal kuis</div><div class="text-[11px] mt-1">Kerjakan kuis buku <b>${esc(s.buku_judul || '')}</b> untuk membuka klaim tema (minimal ${st.kuis_min_persen || 60}% benar).</div></div><button type="button" data-kb-kuis="${esc(s.buku_id || '')}" class="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0"><i class="fa-solid fa-play"></i> Kerjakan kuis</button></div></div>`;
    if (s && s.status === 'selesai') return `<div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900"><div class="text-sm font-extrabold"><i class="fa-solid fa-circle-check"></i> Syarat baca terpenuhi. Silakan klaim tema.</div><div class="text-[11px] mt-1">${esc(s.ringkasan || '')}${s.kuis_status === 'lulus' ? ` · Kuis ${s.kuis_benar}/${s.kuis_jumlah}` : ''}</div></div>`;
    const sah = s ? s.kata_sah : 0, tgt = (s && s.target_kata) || st.target_kata || 1260;
    const persen = Math.min(100, Math.round(sah * 100 / tgt));
    return `<div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
      <div class="flex items-center justify-between gap-2"><div class="text-sm font-extrabold"><i class="fa-solid fa-book-open-reader"></i> Wajib baca sebelum klaim tema berikutnya</div><div class="text-xs font-bold tabular-nums">${angka(sah)} / ${angka(tgt)} kata</div></div>
      <div class="h-2 rounded-full bg-blue-100 overflow-hidden mt-2"><div class="h-full bg-blue-600" style="width:${persen}%"></div></div>
      <div class="text-[11px] mt-1.5">Baca dengan tenang (±${Math.ceil(tgt / (st.normal_wpm || 180))} menit). Jika buku lebih pendek, cukup sampai akhir buku. Santri HSI aktif bisa verifikasi NIP di form klaim sebagai gantinya.</div>
      ${st.gagal_kuis ? `<div class="text-[11px] mt-1.5 font-semibold text-amber-700"><i class="fa-solid fa-rotate-left"></i> Kesempatan kuis buku "${esc(st.gagal_kuis.buku_judul || '')}" sudah habis. Silakan baca ulang sampai target, lalu kerjakan kuisnya lagi.</div>` : ''}
    </div>`;
  }

  const RAK_KOLOM = [3, 4, 6]; // kolom grid: HP, tablet / iPad, desktop — rak tertutup = 1 baris
  /** Buku yang bacaannya sudah dipakai untuk klaim → { buku_id, project_id } atau null. */
  const bukuKlaim = (id) => ((S.status && S.status.buku_klaim) || []).find((x) => x.buku_id === id) || null;
  function kartuBuku(b, i, rak) {
    const p = S.posisi[b.id];
    const persen = persenSah(b.id), kunci = penghalang(b.id), selesai = p && bukuSelesai(b.id);
    const tinggalKuis = p && !selesai && S.urutSiap && bacaTuntas(b.id);
    const [c1, c2] = PALET[i % PALET.length];
    const ket = kunci ? `<span class="font-bold text-slate-500"><i class="fa-solid fa-lock"></i> ${kunci.labelKunci ? 'Label terkunci' : `Selesaikan "${esc(kunci.judul)}" dulu`}</span>`
      : !p ? 'Belum dibaca'
      : selesai ? '<span class="font-bold text-emerald-600"><i class="fa-solid fa-circle-check"></i> Selesai dibaca</span>'
      : tinggalKuis ? '<span class="font-bold text-amber-600"><i class="fa-solid fa-clipboard-question"></i> Tinggal kerjakan kuis</span>'
      : S.urutSiap ? `<span class="font-semibold text-blue-600">Sedang membaca</span> · ${persen}%`
      : `${persen}% · Bab ${p.bab || 1} hal. ${p.halaman || 1}`;
    const lebih = rak ? RAK_KOLOM.filter((c) => rak.pos >= c).map((c) => ` kb-p${c}`).join('') : '';
    const tirai = rak ? RAK_KOLOM.filter((c) => rak.pos === c - 1 && rak.total > c)
      .map((c) => `<div class="kb-lainnya kb-l${c}" data-kb-lainnya="${esc(rak.kat)}"><b>+${rak.total - (c - 1)}</b><span>Lihat buku lainnya…</span></div>`).join('') : '';
    return `<button type="button" data-kb-buka="${esc(b.id)}" class="text-left group${kunci ? ' kb-terkunci' : ''}${lebih}">
      ${(() => { const info = S.bukuDb[b.id] || {}, gbr = b.sampul && !info.sampul_teks;
        return `<div class="kb-cover${gbr ? '' : ' kb-cover-teks'}" style="--kb-c1:${c1};--kb-c2:${c2};${gbr ? '' : warnaSampul(b)}">${sampulHtml(b, info)}<span class="kb-muat" aria-hidden="true"><i></i></span>${kunci ? '<div class="kb-gembok"><i class="fa-solid fa-lock"></i></div>' : ''}${tirai}</div>`; })()}
      <div class="mt-2 text-xs font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-blue-700">${esc(b.judul)}</div>
      <div class="mt-1 h-1.5 rounded-full bg-slate-200 overflow-hidden"><div class="h-full ${selesai || (!S.urutSiap && persen >= 100) ? 'bg-emerald-500' : tinggalKuis ? 'bg-amber-500' : 'bg-blue-500'}" style="width:${kunci ? 0 : persen}%"></div></div>
      <div class="text-[10px] text-slate-400 mt-0.5">${ket}</div>
      ${!O.isAdmin && bukuKlaim(b.id) ? `<div class="text-[10px] font-bold text-amber-700 mt-0.5" title="Bacaan buku ini sudah dipakai untuk klaim. Membaca & kuis latihan tetap boleh, tapi tidak dihitung untuk klaim baru."><i class="fa-solid fa-bookmark"></i> Sudah dipakai klaim${bukuKlaim(b.id).project_id ? ' #' + bukuKlaim(b.id).project_id : ''}</div>` : ''}
    </button>`;
  }

  /** Kartu buku di rak berdasarkan id. */
  const kartuDi = (akar, id) => id ? [...akar.querySelectorAll('[data-kb-buka]')].find((x) => x.dataset.kbBuka === String(id)) : null;
  /** Loading lembut di sampul satu buku (rak tetap di tempat, tidak berkedip). */
  function segarMulai(id) {
    const c = kartuDi(S.wadah, id), cv = c && c.querySelector('.kb-cover');
    if (!cv || cv.querySelector('.kb-segar-lap')) return;
    const l = document.createElement('span'); l.className = 'kb-segar-lap'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<i></i>';
    cv.appendChild(l); requestAnimationFrame(() => l.classList.add('on'));
  }
  function segarSelesai(akar) {
    akar.querySelectorAll('.kb-segar-lap').forEach((l) => { l.classList.remove('on'); setTimeout(() => l.remove(), 400); });
  }
  let renderAntre = null;
  async function renderPerpustakaan() {
    if (renderAntre) return renderAntre;   // panggilan beruntun digabung
    renderAntre = renderRak().finally(() => { renderAntre = null; });
    return renderAntre;
  }
  async function renderRak() {
    const w = S.wadah;
    const lamaWrap = w.querySelector(':scope > .kb-wrap');
    const halus = !!(lamaWrap && lamaWrap.querySelector('[data-kb-buka]'));
    if (halus) segarMulai(S.bukuTerakhir);
    else w.innerHTML = `<div class="kb-wrap space-y-4"><div id="kb-status">${htmlStatus()}</div><div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 text-sm text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i> Memuat buku dari blog…</div></div>`;
    try {
      [S.daftar] = await Promise.all([ambilDaftar(O.feedBase), muatPosisi()]);
      if (!O.isAdmin && S.labelSembunyi.size) S.daftar = S.daftar.filter((b) => !S.labelSembunyi.has(namaLabel(b.kategori)));
    } catch (e) {
      if (halus) { segarSelesai(w); return; }   // rak lama tetap tampil
      w.querySelector('.kb-wrap').lastElementChild.innerHTML = `<span class="text-rose-600 font-semibold">${esc(e.message)}</span>`;
      return;
    }
    const kat = {};
    S.daftar.forEach((b) => { (kat[b.kategori] = kat[b.kategori] || []).push(b); });
    const terakhir = Object.values(S.posisi).filter((p) => (S.urutSiap ? !bukuSelesai(p.buku_id) && !penghalang(p.buku_id) : Number(p.persen) < 100) && S.daftar.some((b) => b.id === p.buku_id))
      .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))[0];
    let n = 0;
    const tpl = document.createElement('template');
    tpl.innerHTML = `<div class="kb-wrap space-y-4">
      <div id="kb-status">${htmlStatus()}</div>
      ${terakhir ? `<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0"><i class="fa-solid fa-bookmark"></i></div><div class="flex-1 min-w-0"><div class="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Lanjutkan membaca</div><div class="text-sm font-extrabold text-slate-800 truncate">${esc(terakhir.judul || '')}</div><div class="text-[11px] text-slate-500">${esc(terakhir.kategori || '')} · Bab ${terakhir.bab || 1} hal. ${terakhir.halaman || 1} · ${persenSah(terakhir.buku_id)}%</div></div><button type="button" data-kb-buka="${esc(terakhir.buku_id)}" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0">Lanjutkan</button></div>` : ''}
      ${S.daftar.length ? (S.urutSiap && S.urutLabel ? urutanLabel(Object.keys(kat), S.labelUrut).concat(kat.Umum ? ['Umum'] : []) : Object.keys(kat)).map((k) => { const lp = labelPenghalang(k); return `<div class="kb-rakk${kat[k].length > RAK_KOLOM[0] && !S.rakBuka.has(k) ? ' kb-tutup' : ''} bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5" data-kb-rakisi="${esc(k)}">
          <div class="flex items-center justify-between gap-2 mb-3"><h3 class="min-w-0 font-extrabold ${lp ? 'text-slate-400' : 'text-slate-800'}"><i class="fa-solid ${lp ? 'fa-lock' : 'fa-book text-blue-600'}"></i> ${k === 'Umum' ? 'Umum' : 'KEKAL ' + esc(k)}${O.isAdmin && S.labelSembunyi.has(namaLabel(k)) ? ' <span class="ml-1 align-middle text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500"><i class="fa-solid fa-eye-slash"></i> Disembunyikan dari desainer</span>' : ''}</h3><span class="shrink-0 flex items-center gap-3 text-[11px] text-slate-400 font-semibold">${kat[k].length} buku${(() => {
            const bb = RAK_KOLOM.filter((c) => kat[k].length > c).map((c) => ` kb-b${c}`).join('');
            return bb ? `<button type="button" data-kb-rak="${esc(k)}" class="kb-rak-semua${bb} items-center gap-1 text-blue-600 hover:text-blue-700 font-bold whitespace-nowrap">Lihat semua <i class="fa-solid fa-chevron-down"></i></button><button type="button" data-kb-rak="${esc(k)}" class="kb-rak-ringkas${bb} items-center gap-1 text-blue-600 hover:text-blue-700 font-bold whitespace-nowrap"><span class="sm:hidden">Ringkas</span><span class="hidden sm:inline">Tampilkan lebih sedikit</span> <i class="fa-solid fa-chevron-up"></i></button>` : '';
          })()}</span></div>
          ${lp ? `<div class="mb-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-600"><i class="fa-solid fa-lock"></i> Selesaikan dulu semua buku <b>${esc(namaLabel(lp.kategori))}</b> (${lp.selesai}/${lp.total} selesai) untuk membuka label ini.</div>` : ''}
          <div class="kb-rak grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">${kat[k].map((b, pos) => kartuBuku(b, n++, { kat: k, pos, total: kat[k].length })).join('')}</div>
        </div>`; }).join('') : '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 text-sm text-slate-500">Belum ada buku. Admin dapat memposting buku di Blogger dengan label <b>KEKAL …</b> (mis. KEKAL Aqidah).</div>'}
      ${O.isAdmin ? '<div id="kb-admin"></div>' : ''}
    </div>`;
    const baruWrap = tpl.content.firstElementChild;
    baruWrap.querySelectorAll('.kb-cover').forEach((cv) => { cv.dataset.kbSidik = cv.outerHTML; });
    let adminLama = null;
    if (halus) {
      // jangkar posisi: kartu buku yang barusan ditutup (atau kartu pertama yang terlihat)
      const jangkar = kartuDi(lamaWrap, S.bukuTerakhir) || [...lamaWrap.querySelectorAll('[data-kb-buka]')].find((x) => x.getBoundingClientRect().bottom > 0);
      const idJ = jangkar && jangkar.dataset.kbBuka, atasLama = jangkar ? jangkar.getBoundingClientRect().top : 0;
      // sampul yang tidak berubah dipakai ulang → gambar/teks sampul tidak berkedip
      const barLama = {};
      lamaWrap.querySelectorAll('[data-kb-buka]').forEach((c) => {
        const bar = c.querySelector('.h-1\\.5 > div'); if (bar) barLama[c.dataset.kbBuka] = bar.style.width;
        const cvL = c.querySelector('.kb-cover'), cB = kartuDi(baruWrap, c.dataset.kbBuka), cvB = cB && cB.querySelector('.kb-cover');
        if (cvL && cvB && cvL.dataset.kbSidik === cvB.dataset.kbSidik) cvB.replaceWith(cvL);
      });
      // panel admin dipertahankan (tidak dimuat ulang)
      adminLama = O.isAdmin ? lamaWrap.querySelector('#kb-admin') : null;
      if (adminLama) baruWrap.querySelector('#kb-admin').replaceWith(adminLama);
      w.replaceChildren(baruWrap);
      if (idJ) {
        const jB = kartuDi(baruWrap, idJ);
        if (jB) { const d = jB.getBoundingClientRect().top - atasLama; if (Math.abs(d) > 1) window.scrollBy(0, d); }
      }
      // bar kemajuan bergerak halus dari nilai lama ke nilai baru
      baruWrap.querySelectorAll('[data-kb-buka]').forEach((c) => {
        const bar = c.querySelector('.h-1\\.5 > div'), lama = barLama[c.dataset.kbBuka];
        if (!bar || lama == null || lama === bar.style.width) return;
        const baru = bar.style.width; bar.style.width = lama; bar.getBoundingClientRect();
        bar.classList.add('kb-bar-anim'); requestAnimationFrame(() => { bar.style.width = baru; });
      });
      segarSelesai(baruWrap);
    } else w.replaceChildren(baruWrap);
    pasJudulSampul(w);
    const aturRak = (k, buka) => {
      if (buka) S.rakBuka.add(k); else S.rakBuka.delete(k);
      const isi = [...w.querySelectorAll('[data-kb-rakisi]')].find((x) => x.dataset.kbRakisi === k);
      if (!isi) return;
      isi.classList.toggle('kb-tutup', !buka);
      if (!buka && isi.getBoundingClientRect().top < 0) isi.scrollIntoView({ block: 'start', behavior: 'smooth' }); // kembali ke judul rak bila sudah terlewat
    };
    w.querySelectorAll('[data-kb-buka]').forEach((b) => b.addEventListener('click', (e) => {
      const tirai = e.target.closest('[data-kb-lainnya]');
      if (tirai && getComputedStyle(tirai).display !== 'none') return aturRak(tirai.dataset.kbLainnya, true); // tirai tampil = rak tertutup
      bukaBuku(b.dataset.kbBuka);
    }));
    w.querySelectorAll('[data-kb-rak]').forEach((b) => b.addEventListener('click', () => aturRak(b.dataset.kbRak, b.classList.contains('kb-rak-semua'))));
    w.querySelector('#kb-status').addEventListener('click', (e) => {   // tombol "Kerjakan kuis" (kartu status digambar ulang)
      const b = e.target.closest('[data-kb-kuis]');
      if (b && b.dataset.kbKuis) bukaBuku(b.dataset.kbKuis).then(() => bukaKuis());
    });
    if (O.isAdmin) { if (!adminLama) renderAdmin(); sinkronBuku(); }
  }
  function segarkanStatusKartu() {
    const el = S.wadah && S.wadah.querySelector('#kb-status');
    if (el) el.innerHTML = htmlStatus();
  }

  /* ===================== PEMBACA ===================== */
  const PREF_KEY = 'kl_buku_tampilan';
  const FS_MIN = 12, FS_MAX = 26, MG_MIN = 0.5, MG_MAX = 1.8, MV_MIN = 0.6, MV_MAX = 2.5;
  function pref() {
    const awal = { tema: 'terang', fs: 17, lh: 1.75, mg: 1, mv: 1, wpm: 0, suara: false };
    let p; try { p = Object.assign(awal, JSON.parse(localStorage.getItem(PREF_KEY)) || {}); } catch (e) { p = awal; }
    p.fs = Math.min(FS_MAX, Math.max(FS_MIN, +p.fs || 17));
    p.mg = Math.min(MG_MAX, Math.max(MG_MIN, +p.mg || 1));
    p.mv = Math.min(MV_MAX, Math.max(MV_MIN, +p.mv || 1));
    return p;
  }
  function simpanPref() { try { localStorage.setItem(PREF_KEY, JSON.stringify(R.pref)); } catch (e) {} }

  async function bukaBuku(id) {
    S.bukuTerakhir = id;
    const info = S.daftar.find((b) => b.id === id) || { id, judul: '', kategori: 'Umum' };
    const kunci = penghalang(id);
    if (kunci) {
      toast(kunci.labelKunci ? `Label ini masih terkunci 🔒 Selesaikan dulu semua buku ${kunci.judul} (${kunci.labelKunci.selesai}/${kunci.labelKunci.total} selesai).`
        : `Buku ini masih terkunci 🔒 Selesaikan dulu "${kunci.judul}" (buku di label ini dibaca berurutan).`, 'peringatan', 5000);
      return;
    }
    toast('Membuka buku…', '', 1500);
    let data;
    try { data = await ambilIsi(O.feedBase, id); } catch (e) { toast(e.message, 'peringatan', 5000); return; }
    await tungguFont();   // pembaca tampil langsung dengan font aslinya (tidak berkedip dari font cadangan)
    const hasil = parse(data.isi);
    tutupPembaca(true);
    R = {
      id, judul: data.judul || info.judul, kategori: kategoriDari(data.label.length ? data.label : info.label), buku: hasil,
      pref: pref(), elBlok: [], posKirim: null, jeda: true, interaksi: Date.now(), auto: false, raf: 0, tts: null,
      kecepatanCepat: [], sesi: null, timer: 0, ttsPos: null
    };
    if (!R.pref.wpm) R.pref.wpm = (S.status && S.status.normal_wpm) || 180;
    bangunPembaca();
    const p = S.posisi[id];
    if (p && S.urutSiap && !O.isAdmin && !bacaTuntas(id) && p.kata_posisi > (Number(p.kata_sah) || 0) + 30) {
      lompatKe(Number(p.kata_sah) || 0, false);   // bagian setelah batas sah belum terhitung: lanjut dari batas itu
      toast('Dilanjutkan dari bacaan sah terakhir. Bagian setelahnya belum terhitung karena terlalu cepat.', 'peringatan', 5000);
    } else if (p && p.kata_posisi > 0 && Number(p.persen) < 100) lompatKe(p.kata_posisi, false); else R.isi.scrollTop = 0;
    R.posKirim = posisiSekarang();
    perbaruiPosisi();
    R.timer = setInterval(detak, 5000);
    R.onVis = () => { if (document.visibilityState !== 'visible') jedaBaca(); };
    R.onBlur = () => jedaBaca();
    document.addEventListener('visibilitychange', R.onVis);
    window.addEventListener('blur', R.onBlur);
    if (S.status && S.status.aktif && !O.isAdmin) catat(0);   // mulai / lanjutkan sesi
    if (wajib() && bukuKlaim(R.id)) setTimeout(() => toast('🔖 Buku ini sudah pernah dipakai untuk klaim. Silakan membaca ulang atau berlatih kuis, tetapi bacaannya tidak dihitung untuk klaim baru, pilih buku lain untuk klaim berikutnya.', 'peringatan', 7000), 600);
  }

  const PEMISAH_SVG = 'https://svgsilh.com/svg/3166168.svg';
  function bangunPembaca() {
    const el = document.createElement('div');
    el.className = 'kb-reader';
    el.dataset.tema = R.pref.tema;
    const b = R.buku;
    let isiHtml = '';
    let adaIsi = false;
    b.blok.forEach((x, i) => {
      // divider ornamen di akhir bagian, sebelum setiap sub baru "#"
      if (x.tipe === 'judul' && x.level === 1 && adaIsi) isiHtml += `<div class="kb-pemisah" aria-hidden="true"><img src="${PEMISAH_SVG}" alt="" width="1707" height="853" decoding="async"></div>`;
      adaIsi = true;
      if (x.halBaru) isiHtml += `<div class="kb-hal" data-kb-hal="${x.hal}">Halaman ${x.hal}</div>`;
      let kelas = x.tipe === 'arab' ? 'kb-arab' : '';
      const tag = x.tipe === 'judul' ? 'h' + Math.min(4, x.level) : 'div';
      if (x.bernomor) kelas += ' kb-hnum';
      if (x.judulBab) kelas += ' kb-hbab';
      if (x.tipe === 'paragraf' && !x.arab) kelas += ' kb-par';
      isiHtml += `<${tag} class="kb-blok ${kelas}" data-kb-i="${i}"${x.tipe === 'arab' ? ' dir="rtl" lang="ar"' : ''}>${x.html}</${tag}>`;
    });
    if (b.kuis && b.kuis.length) {
      gayaKuis();
      const jk = b.kuis.length;   // muncul (dengan animasi) setelah digulir sampai ujung buku
      isiHtml += `<div class="kb-kuis-akhir" data-kb-akhir><div class="kq-ak-emoji">📝</div><h4>Kuis Buku Ini</h4><p>${jk} soal pilihan ganda${kuisWajib() ? ` · minimal ${minBenar(jk)} benar untuk membuka klaim tema` : S.urutSiap && S.urut && !O.isAdmin ? ` · minimal ${minBenar(jk)} benar untuk membuka buku berikutnya` : ''}</p><button type="button" class="kq-ak-btn" data-kb="kuis"><i class="fa-solid fa-rocket"></i> Kerjakan Kuis Sekarang</button></div>`;
    }
    el.innerHTML = `
      <div class="kb-bar">
        <button class="kb-btn" data-kb="tutup" title="Kembali ke daftar buku"><i class="fa-solid fa-arrow-left"></i></button>
        <div class="kb-judul"><b>${esc(R.judul)}</b><span>${R.kategori === 'Umum' ? 'Umum' : 'KEKAL ' + esc(R.kategori)} · ${angka(b.totalKata)} kata · ${b.totalHal} halaman</span></div>
        <button class="kb-btn kb-toc-btn" data-kb="daftar" title="Daftar isi" aria-haspopup="true" aria-expanded="false"><i class="fa-solid fa-list-ul"></i><span class="kb-toc-btn-t kb-sembunyi-hp" data-kb-bab>${esc(b.bab[0] ? b.bab[0].judul : 'Daftar isi')}</span><i class="fa-solid fa-chevron-down kb-toc-panah"></i></button>
        <button class="kb-btn" data-kb="penanda" title="Penanda baca"><i class="fa-solid fa-bookmark"></i></button>
        <button class="kb-btn kb-bk-tb" data-kb="modebuku" title="Mode buku (2 halaman)"><i class="fa-solid fa-book-open"></i></button>
        <button class="kb-btn kb-cetak-tb" data-kb="cetak" title="Cetak PDF (sesuai tampilan)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg><span class="kb-sembunyi-hp">PDF</span></button>
        <button class="kb-btn" data-kb="tampilan" title="Mode baca"><span style="font-weight:800">Aa</span></button>
        <button class="kb-btn kb-sembunyi-hp" data-kb="penuh" title="Layar penuh"><i class="fa-solid fa-expand"></i></button>
      </div>
      <div class="kb-sesi" data-kb="sesi" style="${S.status && S.status.aktif && !O.isAdmin ? '' : 'display:none'}"></div>
      <div class="kb-isi" data-kb="isi"><article class="kb-teks" style="--kb-fs:${R.pref.fs}px;--kb-lh:${R.pref.lh};--kb-mg:${R.pref.mg};--kb-mv:${R.pref.mv}">${b.gambar && !b.blok.some((x) => x.tipe === 'html') ? `<img src="${esc(b.gambar)}" alt="">` : ''}${isiHtml}</article></div>
      <div class="kb-bar bawah">
        <button class="kb-btn" data-kb="play" title="Gulir otomatis"><i class="fa-solid fa-play"></i> <span class="kb-sembunyi-hp">Play</span></button>
        <button class="kb-btn ${R.pref.suara ? 'on' : ''}" data-kb="suara" title="Dibacakan suara (kecepatan normal)"><i class="fa-solid fa-volume-high"></i></button>
        <label class="kb-kec" title="Kecepatan gulir otomatis"><i class="fa-solid fa-gauge"></i><input type="range" min="120" max="250" step="10" value="${R.pref.wpm}" data-kb="wpm"><span data-kb="wpm-t">${R.pref.wpm}</span><span class="kb-sembunyi-hp">kata/menit</span></label>
        <span class="kb-pos" data-kb="pos"></span>
      </div>`;
    document.body.appendChild(el);
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.classList.add('kb-sedang-baca');
    R.el = el;
    R.isi = el.querySelector('[data-kb="isi"]');
    R.elBlok = [...el.querySelectorAll('[data-kb-i]')].map((n) => ({ el: n, b: b.blok[+n.dataset.kbI] }));
    renderSesi();

    const tandaiInteraksi = () => { R.interaksi = Date.now(); };
    const hentikanAuto = () => { tandaiInteraksi(); if (R.auto) setAuto(false); };   // menggulir sendiri = ambil alih dari play otomatis / suara
    R.isi.addEventListener('scroll', () => { tandaiInteraksi(); perbaruiPosisi(); cekUjungKuis(); }, { passive: true });
    requestAnimationFrame(cekUjungKuis);   // buku pendek yang muat satu layar
    R.isi.addEventListener('wheel', hentikanAuto, { passive: true });
    R.isi.addEventListener('touchstart', hentikanAuto, { passive: true });
    R.isi.addEventListener('pointerdown', tandaiInteraksi);
    el.addEventListener('keydown', tandaiInteraksi);
    el.addEventListener('click', onKlik);
    el.querySelector('[data-kb="wpm"]').addEventListener('input', (e) => { R.pref.wpm = +e.target.value; el.querySelector('[data-kb="wpm-t"]').textContent = R.pref.wpm; simpanPref(); });
    bkMulai();
  }

  function onKlik(e) {
    const a = e.target.closest('[data-kb]');
    const wiki = e.target.closest('[data-wiki]');
    const fn = e.target.closest('[data-fn]');
    if (wiki) {
      e.preventDefault();
      const t = S.daftar.find((b) => b.judul.trim().toLowerCase() === wiki.dataset.wiki.toLowerCase());
      if (t) bukaBuku(t.id); else toast('Buku "' + wiki.dataset.wiki + '" belum tersedia.', '', 2500);
      return;
    }
    if (fn) { const t = R.el.querySelector('#kb-fn-' + CSS.escape(fn.dataset.fn)); if (t) { if (R.bk && R.bk.aktif) bkKeElemen(t); else t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.style.background = 'var(--kb-soft)'; setTimeout(() => { t.style.background = ''; }, 1800); } return; }
    const AKSI = ['tutup', 'play', 'suara', 'penuh', 'tampilan', 'penanda', 'kuis', 'daftar', 'modebuku', 'cetak'];
    if (!a || !AKSI.includes(a.dataset.kb)) { if (!e.target.closest('.kb-pop')) tutupPop(); return; }
    const k = a.dataset.kb;
    if (k === 'tutup') return mintaTutup();
    if (k === 'play') return setAuto(!R.auto);
    if (k === 'suara') { R.pref.suara = !R.pref.suara; simpanPref(); a.classList.toggle('on', R.pref.suara); if (R.auto) { setAuto(false); setAuto(true); } return; }
    if (k === 'penuh') { if (document.fullscreenElement) document.exitFullscreen(); else if (R.el.requestFullscreen) R.el.requestFullscreen().catch(() => {}); return; }
    if (k === 'modebuku') { R.pref.buku = !(R.bk && R.bk.aktif); simpanPref(); bkSesuaikan(); toast(R.pref.buku ? (bkSatuLayar() ? '📖 Mode buku: 1 halaman' : '📖 Mode buku: 2 halaman') : '📜 Mode gulir', '', 1400); return; }
    if (k === 'cetak') return bkCetak();
    if (k === 'tampilan') return popTampilan();
    if (k === 'penanda') return popPenanda();
    if (k === 'kuis') return kuisDariTombol();
    if (k === 'daftar') return (R.pop && R.pop.classList.contains('kb-toc')) ? tutupPop() : popDaftar(a);
  }
  function tutupPop() {
    if (!R || !R.pop) return;
    const p = R.pop; R.pop = null;
    const tb = R.el.querySelector('[data-kb="daftar"]'); if (tb) { tb.setAttribute('aria-expanded', 'false'); tb.classList.remove('buka'); }
    if (p.classList.contains('kb-toc')) { p.classList.add('tutup'); setTimeout(() => p.remove(), 160); } else p.remove();
  }

  /* --- daftar isi: # bab, ## sub-bab (menjorok), ### lebih menjorok --- */
  function daftarIsi() {
    if (R.toc) return R.toc;
    const b = R.buku, judul = b.blok.filter((x) => x.tipe === 'judul' && x.judul);
    const minLv = judul.length ? Math.min(...judul.map((x) => x.level)) : 1;
    const isi = judul.map((x) => ({ lv: Math.min(3, x.level - minLv), judul: x.judul, pos: x.kataAwal, hal: x.hal, bab: x.bab }));
    if (b.blok.some((x) => x.tipe !== 'judul' && x.kata > 0 && (!judul.length || x.kataAwal < judul[0].kataAwal)))
      isi.unshift({ lv: 0, judul: 'Pembuka', pos: 0, hal: 1, bab: 0, pembuka: true });
    return (R.toc = isi);
  }
  function popDaftar(tombol) {
    tutupPop();
    const isi = daftarIsi(), pos = R.bk && R.bk.aktif ? bkPosTampil() : posisiSekarang();
    let aktif = -1; isi.forEach((x, i) => { if (x.pos <= pos) aktif = i; });
    const p = document.createElement('div');
    p.className = 'kb-pop kb-toc';
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Daftar isi');
    const nBab = isi.filter((x) => x.lv === 0 && !x.pembuka).length;
    p.innerHTML = `<div class="kb-toc-kepala"><b>Daftar isi</b><span>${nBab ? nBab + ' bab · ' : ''}${R.bk && R.bk.aktif ? R.bk.n : R.buku.totalHal} halaman</span></div>
      <ol class="kb-toc-daftar" role="list">${isi.map((x, i) => {
        const no = x.lv === 0 && x.bab && !/^bab\s*\d/i.test(x.judul) ? `<span class="kb-toc-no">${x.bab}</span>` : x.lv === 0 ? `<span class="kb-toc-no kb-toc-no-i"><i class="fa-solid fa-${x.pembuka ? 'book-open' : 'bookmark'}"></i></span>` : '';
        return `<li class="kb-toc-l${x.lv}${i === aktif ? ' aktif' : ''}" style="--i:${Math.min(i, 14)}"><button type="button" data-toc="${i}"${i === aktif ? ' aria-current="true"' : ''}>${no}<span class="kb-toc-j">${esc(x.judul)}</span><span class="kb-toc-hal">${R.bk && R.bk.aktif ? bkHalDariPos(x.pos) + 1 : x.hal}</span></button></li>`;
      }).join('') || '<li class="kb-toc-kosong">Buku ini belum punya judul bab.</li>'}</ol>`;
    // posisikan tepat di bawah tombol
    const rEl = R.el.getBoundingClientRect(), rT = tombol.getBoundingClientRect();
    const lebar = Math.min(360, rEl.width - 16);
    p.style.width = lebar + 'px'; p.style.right = 'auto';
    p.style.left = Math.max(8, Math.min(rT.left - rEl.left, rEl.width - lebar - 8)) + 'px';
    p.style.top = (rT.bottom - rEl.top + 8) + 'px';
    p.style.transformOrigin = Math.max(16, Math.min(lebar - 16, rT.left - rEl.left - parseFloat(p.style.left) + rT.width / 2)) + 'px 0';
    const tombolToc = () => [...p.querySelectorAll('[data-toc]')];
    p.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-toc]'); if (!t) return;
      lompatKe(isi[+t.dataset.toc].pos, true); tutupPop(); tombol.focus({ preventScroll: true });
    });
    p.addEventListener('keydown', (e) => {
      const d = tombolToc(), i = d.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutupPop(); tombol.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const j = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + d.length) % d.length; d[j].focus(); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); d[e.key === 'Home' ? 0 : d.length - 1].focus(); }
    });
    R.el.appendChild(p); R.pop = p;
    tombol.setAttribute('aria-expanded', 'true'); tombol.classList.add('buka');
    const akt = p.querySelector('li.aktif');
    if (akt) p.scrollTop = Math.max(0, akt.offsetTop - p.clientHeight / 2 + akt.offsetHeight);
    const fokus = (akt && akt.querySelector('button')) || tombolToc()[0];
    if (fokus) fokus.focus({ preventScroll: true });
  }

  function namaMg(v) { return v <= 0.75 ? 'Sempit · ' + Math.round(v * 100) + '%' : v >= 1.25 ? 'Lebar · ' + Math.round(v * 100) + '%' : Math.round(v * 100) + '%'; }
  function namaMv(v) { return v <= 0.8 ? 'Sempit · ' + Math.round(v * 100) + '%' : v >= 1.3 ? 'Lebar · ' + Math.round(v * 100) + '%' : Math.round(v * 100) + '%'; }
  function popTampilan() {
    tutupPop();
    const p = document.createElement('div');
    p.className = 'kb-pop';
    const render = () => {
      p.innerHTML = `<h4>Mode baca</h4>
        <div class="kb-opsi">${[['terang', 'Terang'], ['sepia', 'Sepia'], ['gelap', 'Gelap']].map(([v, t]) => `<button data-t="${v}" class="${R.pref.tema === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <h4>Ukuran huruf <span class="kb-nilai" data-fs-t>${R.pref.fs}px</span></h4>
        <div class="kb-geser"><button data-fs-l="-1" title="Perkecil" aria-label="Perkecil huruf">A−</button><input type="range" data-fs-r min="${FS_MIN}" max="${FS_MAX}" step="0.5" value="${R.pref.fs}" aria-label="Ukuran huruf"><button data-fs-l="1" title="Perbesar" aria-label="Perbesar huruf">A+</button></div>
        <div class="kb-opsi">${[[13, 'A--'], [15, 'A-'], [17, 'A'], [19, 'A+'], [22, 'A++']].map(([v, t]) => `<button data-f="${v}" class="${R.pref.fs === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <h4>Jarak kiri-kanan <span class="kb-nilai" data-mg-t>${namaMg(R.pref.mg)}</span></h4>
        <div class="kb-geser"><button data-mg-l="-0.1" title="Tepi lebih sempit" aria-label="Tepi lebih sempit">−</button><input type="range" data-mg-r min="${MG_MIN}" max="${MG_MAX}" step="0.1" value="${R.pref.mg}" aria-label="Jarak tepi"><button data-mg-l="0.1" title="Tepi lebih lebar" aria-label="Tepi lebih lebar">+</button></div>
        <div class="kb-opsi">${[[0.6, 'Sempit'], [1, 'Normal'], [1.4, 'Lebar']].map(([v, t]) => `<button data-m="${v}" class="${R.pref.mg === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <h4>Jarak atas-bawah <span class="kb-nilai" data-mv-t>${namaMv(R.pref.mv)}</span></h4>
        <div class="kb-geser"><button data-mv-l="-0.1" title="Atas-bawah lebih sempit" aria-label="Atas-bawah lebih sempit">−</button><input type="range" data-mv-r min="${MV_MIN}" max="${MV_MAX}" step="0.1" value="${R.pref.mv}" aria-label="Jarak atas-bawah"><button data-mv-l="0.1" title="Atas-bawah lebih lebar" aria-label="Atas-bawah lebih lebar">+</button></div>
        <div class="kb-opsi">${[[0.7, 'Sempit'], [1, 'Normal'], [1.6, 'Lebar']].map(([v, t]) => `<button data-v="${v}" class="${R.pref.mv === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <h4>Jarak baris</h4>
        <div class="kb-opsi">${[[1.55, 'Rapat'], [1.75, 'Normal'], [2.05, 'Lega']].map(([v, t]) => `<button data-l="${v}" class="${R.pref.lh === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        ${R.bk && R.bk.aktif ? `<h4>Penunjuk kata saat Play</h4>
        <div class="kb-opsi">${[['1', 'Aktif'], ['0', 'Mati']].map(([v, t]) => `<button data-pk="${v}" class="${(R.pref.penunjuk !== false) === (v === '1') ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}`;
    };
    render();
    const bulat = (v, d) => Math.round(v * d) / d;
    // terapkan ukuran / jarak ke halaman (posisi baca dipertahankan)
    let posTahan = null, tTata = 0;
    const terapkan = (segera) => {
      if (posTahan == null) posTahan = posisiSekarang();
      const art = R.el.querySelector('.kb-teks');
      art.style.setProperty('--kb-fs', R.pref.fs + 'px'); art.style.setProperty('--kb-lh', R.pref.lh); art.style.setProperty('--kb-mg', R.pref.mg); art.style.setProperty('--kb-mv', R.pref.mv);
      clearTimeout(tTata);
      const jalan = () => {
        if (!R) return;
        const pos = posTahan; posTahan = null;
        if (R.bk && R.bk.aktif) bkTata(); else lompatKe(pos, false);
        R.posKirim = posisiSekarang();
        simpanPref();
      };
      if (segera) jalan(); else tTata = setTimeout(jalan, 160);
    };
    const segarkanLabel = () => {
      const t1 = p.querySelector('[data-fs-t]'); if (t1) t1.textContent = R.pref.fs + 'px';
      const t2 = p.querySelector('[data-mg-t]'); if (t2) t2.textContent = namaMg(R.pref.mg);
      const t3 = p.querySelector('[data-mv-t]'); if (t3) t3.textContent = namaMv(R.pref.mv);
      p.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', +x.dataset.v === R.pref.mv));
      p.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', +x.dataset.f === R.pref.fs));
      p.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', +x.dataset.m === R.pref.mg));
    };
    // slider: digeser langsung, tanpa menggambar ulang panel
    p.addEventListener('input', (e) => {
      const r = e.target;
      if (r.matches('[data-fs-r]')) R.pref.fs = Math.min(FS_MAX, Math.max(FS_MIN, bulat(+r.value, 2)));
      else if (r.matches('[data-mg-r]')) R.pref.mg = Math.min(MG_MAX, Math.max(MG_MIN, bulat(+r.value, 10)));
      else if (r.matches('[data-mv-r]')) R.pref.mv = Math.min(MV_MAX, Math.max(MV_MIN, bulat(+r.value, 10)));
      else return;
      segarkanLabel(); terapkan(false);
    });
    p.addEventListener('click', (e) => {
      e.stopPropagation();   // isi popup digambar ulang; jangan sampai dianggap klik di luar popup
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t) { R.pref.tema = b.dataset.t; R.el.dataset.tema = R.pref.tema; simpanPref(); render(); return; }
      if (b.dataset.pk) { R.pref.penunjuk = b.dataset.pk === '1'; bkPenunjukHapus(); simpanPref(); render(); return; }
      if (b.dataset.f) R.pref.fs = +b.dataset.f;
      if (b.dataset.fsL) R.pref.fs = Math.min(FS_MAX, Math.max(FS_MIN, bulat(R.pref.fs + +b.dataset.fsL, 2)));
      if (b.dataset.l) R.pref.lh = +b.dataset.l;
      if (b.dataset.m) R.pref.mg = +b.dataset.m;
      if (b.dataset.v) R.pref.mv = +b.dataset.v;
      if (b.dataset.mvL) R.pref.mv = Math.min(MV_MAX, Math.max(MV_MIN, bulat(R.pref.mv + +b.dataset.mvL, 10)));
      if (b.dataset.mgL) R.pref.mg = Math.min(MG_MAX, Math.max(MG_MIN, bulat(R.pref.mg + +b.dataset.mgL, 10)));
      terapkan(true); render();
    });
    R.el.appendChild(p); R.pop = p;
  }

  async function popPenanda() {
    tutupPop();
    const p = document.createElement('div');
    p.className = 'kb-pop';
    R.el.appendChild(p); R.pop = p;
    const render = async () => {
      let daftar = [];
      try { const { data } = await O.sb.from('baca_penanda').select('*').eq('buku_id', R.id).order('kata_posisi', { ascending: true }); daftar = data || []; } catch (e) {}
      if (!R || R.pop !== p) return;
      p.innerHTML = `<h4>Penanda baca</h4>
        <div style="display:flex;gap:6px;margin-bottom:10px"><input data-cat placeholder="Catatan (opsional)" style="flex:1;min-width:0;padding:7px 9px;border-radius:8px;border:1px solid var(--kb-line);background:var(--kb-soft);color:var(--kb-fg)"><button class="kb-btn on" data-tambah><i class="fa-solid fa-plus"></i></button></div>
        ${daftar.length ? daftar.map((x) => `<div style="display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px solid var(--kb-line)"><button data-loncat="${x.kata_posisi}" style="flex:1;text-align:left;background:none;border:0;color:var(--kb-fg);cursor:pointer"><b>Bab ${x.bab || 1} · hal. ${x.halaman || 1}</b><div style="color:var(--kb-mute)">${esc(x.catatan || '')}</div></button><button data-hapus="${x.id}" class="kb-btn" title="Hapus"><i class="fa-solid fa-trash"></i></button></div>`).join('') : '<div style="color:var(--kb-mute)">Belum ada penanda di buku ini.</div>'}`;
    };
    p.addEventListener('click', async (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-tambah]'), l = e.target.closest('[data-loncat]'), h = e.target.closest('[data-hapus]');
      if (t) {
        const pos = R.bk && R.bk.aktif ? Math.round(bkPosTampil()) : posisiSekarang(), bh = babHal(pos);
        const { error } = await O.sb.from('baca_penanda').insert([{ user_id: O.userId, buku_id: R.id, kata_posisi: pos, bab: bh.bab, halaman: bh.hal, catatan: p.querySelector('[data-cat]').value.trim() || null }]);
        if (error) toast('Penanda gagal disimpan: ' + error.message, 'peringatan', 4000); else { toast('Penanda disimpan', 'ok'); render(); }
      }
      if (l) { lompatKe(+l.dataset.loncat, true); tutupPop(); }
      if (h) { await O.sb.from('baca_penanda').delete().eq('id', h.dataset.hapus); render(); }
    });
    render();
  }

  /* --- posisi baca (berdasarkan garis baca 35% dari atas layar) --- */
  function posisiSekarang() {
    if (!R) return 0;
    if (R.tts && R.ttsPos != null) { if (R.bk) R.bk.ptr = Math.max(R.bk.ptr, R.ttsPos); return Math.round(R.ttsPos); }
    if (R.bk && R.bk.aktif) { bkMaju(); return Math.max(0, Math.min(R.buku.totalKata, Math.round(R.bk.ptr))); }
    const isi = R.isi, total = R.buku.totalKata;
    if (isi.scrollTop + isi.clientHeight >= isi.scrollHeight - 4) return total;
    const garis = isi.scrollTop + isi.clientHeight * 0.35;
    let pos = 0;
    for (const { el, b } of R.elBlok) {
      const atas = el.offsetTop, tinggi = el.offsetHeight || 1;
      if (garis < atas) break;
      pos = b.kataAwal + b.kata * Math.min(1, (garis - atas) / tinggi);
    }
    return Math.max(0, Math.min(total, Math.round(pos)));
  }
  function babHal(pos) {
    let bab = 1, hal = 1;
    for (const x of R.buku.blok) { if (x.kataAwal > pos) break; bab = x.bab || 1; hal = x.hal; }
    return { bab, hal };
  }
  function lompatKe(pos, halus) {
    if (R.bk && R.bk.aktif) return bkLompat(pos, halus);
    const t = R.elBlok.find(({ b }) => b.kataAwal + b.kata > pos) || R.elBlok[R.elBlok.length - 1];
    if (!t) return;
    const frac = t.b.kata ? (pos - t.b.kataAwal) / t.b.kata : 0;
    const y = t.el.offsetTop + t.el.offsetHeight * Math.max(0, frac) - R.isi.clientHeight * 0.35;
    R.isi.scrollTo({ top: Math.max(0, y), behavior: halus ? 'smooth' : 'auto' });
    if (halus) R.posKirim = null;   // lompat bab/penanda tidak dihitung sebagai bacaan
  }
  function perbaruiPosisi() {
    if (!R) return;
    const pos = posisiSekarang(), bh = babHal(pos), persen = R.buku.totalKata ? Math.round(pos * 100 / R.buku.totalKata) : 0;
    const el = R.el.querySelector('[data-kb="pos"]');
    const buku = R.bk && R.bk.aktif, pv = buku ? bkPosTampil() : pos;
    if (el) { const t = buku ? bkTeksPos(persen) : `Bab ${bh.bab} · hal. ${bh.hal}/${R.buku.totalHal} · ${persen}%`; if (el.textContent !== t) el.textContent = t; }
    const lbl = R.el.querySelector('[data-kb-bab]');
    if (lbl) { const cur = R.buku.bab.filter((x) => x.mulai <= pv).pop() || R.buku.bab[0]; const t = cur ? cur.judul : 'Daftar isi'; if (lbl.textContent !== t) lbl.textContent = t; }
  }

  /* ===================== MODE BUKU (1.0.12): 2 halaman berdampingan + balik halaman 3D =====================
     Aktif otomatis di layar mendatar yang cukup lebar (iPad landscape / laptop). Isi dipecah menjadi
     halaman sungguhan (CSS multi-kolom: 1 kolom = 1 halaman), 2 halaman tampil berdampingan.
     Posisi baca = "penunjuk" yang maju sesuai kecepatan kata/menit selama halaman terbuka & fokus,
     sehingga pencatatan ke server tetap bertahap (sama seperti menggulir) dan tidak dianggap terlalu cepat. */
  const BK_CSS = `
  .kb-reader{--kb-meja:#e2e6ec;--kb-lipat:rgba(15,23,42,.12)}
  .kb-reader[data-tema="sepia"]{--kb-meja:#dccbaa;--kb-lipat:rgba(80,55,20,.17)}
  .kb-reader[data-tema="gelap"]{--kb-meja:#040814;--kb-lipat:rgba(0,0,0,.5)}
  .kb-reader:not(.kb-bk-bisa) .kb-bk-tb{display:none}
  .kb-reader.kb-bk-on .kb-isi{overflow:hidden;background:var(--kb-meja);position:relative}
  .kb-bk-meja{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;-webkit-user-select:text;user-select:text}
  .kb-bk-buku{position:relative;flex:none;perspective:2800px;-webkit-perspective:2800px}
  .kb-bk-kertas,.kb-bk-hal{position:absolute;top:0;width:var(--bk-w);height:var(--bk-h);background:var(--kb-bg);color:var(--kb-fg);overflow:hidden}
  .kb-bk-kertas.kiri,.kb-bk-hal.kiri{left:0;border-radius:6px 1px 1px 6px}
  .kb-bk-kertas.kanan,.kb-bk-hal.kanan{left:var(--bk-w);border-radius:1px 6px 6px 1px}
  .kb-bk-kertas{overflow:visible}
  .kb-bk-kertas.kiri{box-shadow:-1px 1px 0 var(--kb-line),-3px 2px 0 -1px var(--kb-bg),-4px 2px 0 -1px var(--kb-line),-6px 3px 0 -2px var(--kb-bg),-7px 3px 0 -2px var(--kb-line),-6px 24px 40px -18px rgba(15,23,42,.5)}
  .kb-bk-kertas.kanan{box-shadow:1px 1px 0 var(--kb-line),3px 2px 0 -1px var(--kb-bg),4px 2px 0 -1px var(--kb-line),6px 3px 0 -2px var(--kb-bg),7px 3px 0 -2px var(--kb-line),6px 24px 40px -18px rgba(15,23,42,.5)}
  .kb-bk-kertas.kosong .kb-bk-no::before{content:'✦';opacity:.35}
  .kb-bk-kepala{position:absolute;top:0;left:var(--bk-px);right:var(--bk-px);height:var(--bk-pt);line-height:var(--bk-pt);text-align:center;font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--kb-mute);opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .kb-bk-no{position:absolute;bottom:0;left:0;right:0;height:var(--bk-pb);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:var(--kb-mute);font-variant-numeric:tabular-nums}
  .kb-bk-isi{position:absolute;left:var(--bk-px);top:var(--bk-pt);width:var(--bk-cw);height:var(--bk-jh);overflow:hidden}
  .kb-bk-hal.kiri::after,.kb-bk-hal.kanan::after{content:'';position:absolute;top:0;bottom:0;width:12%;pointer-events:none}
  .kb-bk-hal.kiri::after{right:0;background:linear-gradient(to left,var(--kb-lipat),transparent)}
  .kb-bk-hal.kanan::after{left:0;background:linear-gradient(to right,var(--kb-lipat),transparent)}
  .kb-bk-jendela{position:absolute;left:var(--bk-px);top:var(--bk-pt);width:calc(2 * var(--bk-w) - 2 * var(--bk-px));height:var(--bk-jh);overflow:hidden;z-index:2}
  .kb-bk-lipat{position:absolute;top:0;height:var(--bk-h);left:calc(var(--bk-w) * .88);width:calc(var(--bk-w) * .24);z-index:3;pointer-events:none;
    background:linear-gradient(to right,transparent,var(--kb-lipat) 47%,rgba(0,0,0,.06) 50%,var(--kb-lipat) 53%,transparent)}
  .kb-bk-zona{position:absolute;top:0;height:var(--bk-h);width:calc(var(--bk-px) + 4px);z-index:6;cursor:pointer;transition:background .2s}
  .kb-bk-zona.kiri{left:-4px;border-radius:6px 0 0 6px}.kb-bk-zona.kanan{right:-4px;border-radius:0 6px 6px 0}
  .kb-bk-zona.kiri:hover{background:linear-gradient(to right,rgba(15,23,42,.07),transparent)}
  .kb-bk-zona.kanan:hover{background:linear-gradient(to left,rgba(15,23,42,.07),transparent)}
  .kb-bk-nav{position:absolute;top:50%;z-index:7;width:44px;height:44px;margin-top:-22px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.5);color:#fff;font-size:16px;cursor:pointer;box-shadow:0 6px 16px -6px rgba(0,0,0,.45);transition:background .15s,opacity .2s,transform .12s}
  .kb-bk-nav:hover:not(:disabled){background:rgba(15,23,42,.75)}.kb-bk-nav:active:not(:disabled){transform:scale(.92)}
  .kb-bk-nav.sebelum{left:12px}.kb-bk-nav.sesudah{right:12px}
  .kb-bk-nav:disabled{opacity:.22;cursor:default}
  .kb-bk-daun{position:absolute;top:0;width:var(--bk-w);height:var(--bk-h);z-index:8;pointer-events:none;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;will-change:transform}
  .kb-bk-daun.kanan{left:var(--bk-w);transform-origin:0 50%}
  .kb-bk-daun.kiri{left:0;transform-origin:100% 50%}
  .kb-bk-daun>.kb-bk-hal{left:0;-webkit-backface-visibility:hidden;backface-visibility:hidden;-webkit-transform-style:flat;transform-style:flat}
  .kb-bk-daun>.kb-bk-hal.depan{transform:rotateY(0deg)}
  .kb-bk-hal .kb-bk-isi>.kb-teks{transform:none!important;will-change:auto}
  .kb-bk-daun>.kb-bk-hal.belakang{transform:rotateY(180deg)}
  .kb-bk-daun>.kb-bk-hal.depan.kanan{border-radius:1px 6px 6px 1px}.kb-bk-daun>.kb-bk-hal.depan.kiri{border-radius:6px 1px 1px 6px}
  .kb-bk-tutup{z-index:4;pointer-events:none}
  .kb-bk-bayang{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2}
  .kb-bk-hal.kanan>.kb-bk-bayang{background:linear-gradient(to right,rgba(0,0,0,.28),rgba(0,0,0,.08) 55%,rgba(255,255,255,.06))}
  .kb-bk-hal.kiri>.kb-bk-bayang{background:linear-gradient(to left,rgba(0,0,0,.28),rgba(0,0,0,.08) 55%,rgba(255,255,255,.06))}
  .kb-bk-jatuh{position:absolute;top:0;width:var(--bk-w);height:var(--bk-h);z-index:5;pointer-events:none}
  .kb-bk-jatuh.kanan{left:var(--bk-w);background:linear-gradient(to right,rgba(0,0,0,.3),rgba(0,0,0,.06) 45%,transparent 70%)}
  .kb-bk-jatuh.kiri{left:0;background:linear-gradient(to left,rgba(0,0,0,.3),rgba(0,0,0,.06) 45%,transparent 70%)}
  .kb-bk-on .kb-teks{position:absolute;left:0;top:0;width:calc(2 * var(--bk-w) - 2 * var(--bk-px));height:var(--bk-jh);max-width:none;margin:0;padding:0;
    -webkit-column-count:2;column-count:2;-webkit-column-gap:calc(2 * var(--bk-px));column-gap:calc(2 * var(--bk-px));column-fill:auto;orphans:2;widows:2;text-align:justify;text-wrap:pretty}
  .kb-bk-on .kb-teks>:first-child{margin-top:0}
  .kb-bk-on .kb-teks :is(h1,h2,h3,h4){break-after:avoid;break-inside:avoid;text-align:left}
  .kb-bk-on .kb-teks h1.kb-blok:not(:first-child){break-before:column}
  .kb-bk-on .kb-teks img{max-height:calc(var(--bk-jh) * .86);width:auto;max-width:100%;break-inside:avoid}
  .kb-bk-on .kb-tabel{overflow:visible}
  .kb-bk-on .kb-teks table{table-layout:auto}
  .kb-bk-on .kb-teks :is(th,td){overflow-wrap:break-word}
  .kb-bk-on .kb-teks table.kb-sempit{table-layout:fixed}
  .kb-bk-on .kb-teks table.kb-sempit :is(th,td){overflow-wrap:anywhere}
  .kb-bk-on .kb-teks tr,.kb-bk-on .kb-teks li{break-inside:avoid}
  .kb-bk-on .kb-teks pre{white-space:pre-wrap;overflow:visible}
  .kb-bk-on .kb-teks .kb-hal{display:none}
  .kb-bk-on .kb-teks .kb-callout summary{pointer-events:none}
  .kb-bk-on .kb-teks .kb-kuis-akhir{break-inside:avoid;margin-top:1.2em;text-align:center}
  .kb-bk-on .kb-teks .kb-kuis-akhir h4{text-align:center}
  .kb-bk-on .kb-teks .kb-ar-p,.kb-bk-on .kb-teks .kb-arab{text-align:right}
  /* HP portrait: satu halaman (1.0.24) — geser datar dalam satu bentangan, lembar dibalik 3D antar bentangan */
  .kb-bk-satu .kb-bk-buku{perspective:1600px;-webkit-perspective:1600px}
  .kb-bk-satu .kb-bk-kertas{left:0}
  .kb-bk-satu .kb-bk-kertas.k2,.kb-bk-satu .kb-bk-lipat{display:none}
  .kb-bk-satu .kb-bk-kertas.kiri::after,.kb-bk-satu .kb-bk-kertas.kanan::after{content:'';position:absolute;top:0;bottom:0;width:12%;pointer-events:none}
  .kb-bk-satu .kb-bk-kertas.kiri::after{right:0;background:linear-gradient(to left,var(--kb-lipat),transparent)}
  .kb-bk-satu .kb-bk-kertas.kanan::after{left:0;background:linear-gradient(to right,var(--kb-lipat),transparent)}
  .kb-bk-satu .kb-bk-jendela{width:calc(var(--bk-w) - 2 * var(--bk-px))}
  .kb-bk-on.kb-bk-satu .kb-teks{width:calc(var(--bk-w) - 2 * var(--bk-px));-webkit-column-count:1;column-count:1}
  .kb-bk-satu .kb-bk-zona{width:calc(var(--bk-px) + 2px)}
  .kb-bk-satu .kb-bk-zona.kiri{left:0}.kb-bk-satu .kb-bk-zona.kanan{right:0}
  .kb-bk-satu .kb-bk-nav{top:auto;margin:0;width:34px;height:34px;font-size:13px;bottom:calc(50% - var(--bk-h) / 2 + (var(--bk-pb) - 34px) / 2)}
  .kb-bk-satu .kb-bk-nav.sebelum{left:calc(50% - var(--bk-w) / 2 + 8px)}
  .kb-bk-satu .kb-bk-nav.sesudah{right:calc(50% - var(--bk-w) / 2 + 8px)}
  .kb-bk-satu .kb-bk-nav.kunci{background:rgba(15,23,42,.28);cursor:not-allowed}
  .kb-bk-satu .kb-bk-hal.salin{z-index:7;pointer-events:none;will-change:transform}
  .kb-cetak{display:none}
  @media print{
    html.kb-mencetak,html.kb-mencetak body{overflow:visible!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;background:#fff!important}
    html.kb-mencetak body>*:not(.kb-reader){display:none!important}
    html.kb-mencetak .kb-reader{position:static!important;inset:auto!important;display:block!important;background:none!important}
    html.kb-mencetak .kb-reader>*:not(.kb-cetak){display:none!important}
    html.kb-mencetak .kb-cetak{display:block!important}
    html.kb-mencetak body,html.kb-mencetak .kb-reader,html.kb-mencetak .kb-cetak,html.kb-mencetak .kb-cetak *{visibility:visible}
    html.kb-mencetak .kb-cetak .kb-kuis-akhir:not(.muncul){display:none!important}
    .kb-cetak>.kb-bk-hal{position:relative!important;left:0!important;top:0!important;border-radius:0!important;break-inside:avoid;break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .kb-cetak>.kb-bk-hal:last-child{break-after:auto;page-break-after:auto}
    .kb-cetak>.kb-bk-hal::after,.kb-cetak .kb-bk-bayang{display:none!important}
    .kb-cetak.gulir>.kb-teks{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .kb-cetak.gulir :is(h1,h2,h3,h4,h5){break-after:avoid;page-break-after:avoid}
    .kb-cetak.gulir :is(img,tr,li,blockquote,pre,.kb-callout,.kb-pemisah){break-inside:avoid;page-break-inside:avoid}
    .kb-cetak.gulir .kb-kuis-akhir:not(.muncul){display:none!important}
  }
  .kb-bk-satu .kb-bk-daun{left:0}
  .kb-bk-satu .kb-bk-jatuh{left:0}
  .kb-bk-buku.kb-bk-tutupi>.kb-bk-kertas,.kb-bk-buku.kb-bk-tutupi>.kb-bk-jendela{visibility:hidden}
  `;
  const bkGerakHalus = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /** Layar mendatar & cukup lebar untuk 2 halaman. */
  function bkBisa() {
    const w = window.innerWidth, h = window.innerHeight;
    return (w >= 900 && h >= 520 && w > h * 1.15) || bkSatuLayar();
  }
  /** HP / layar tegak: mode buku satu halaman. */
  function bkSatuLayar() {
    const w = window.innerWidth, h = window.innerHeight;
    return w < 900 && h >= w && w >= 280 && h >= 420;
  }
  /** Jumlah halaman per tampilan: 2 (bentangan) atau 1 (HP portrait). s = indeks tampilan. */
  const bkK = () => (R && R.bk && R.bk.satu ? 1 : 2);
  const bkAwal = (s) => R.bk.awal[Math.max(0, Math.min(R.bk.n - 1, bkK() * s))] || 0;
  const bkAkhir = (s) => R.bk.akhir[Math.min(R.bk.n - 1, bkK() * s + bkK() - 1)] || 0;
  function bkPosTampil() { return R && R.bk && R.bk.awal ? bkAwal(R.bk.s) : 0; }
  function bkHalDariPos(pos) {
    const bk = R.bk; if (!bk || !bk.akhir) return 0;
    for (let p = 0; p < bk.n; p++) if (pos < bk.akhir[p]) return p;
    return bk.n - 1;
  }
  /** Selama penunjuk baca masih di halaman yang terbuka (atau satu bentang sebelumnya), waktu dihitung membaca. */
  function bkBolehMaju() { const bk = R.bk; return bk.ptr < bkAkhir(bk.s) - 0.01 && bk.ptr >= bkAwal(Math.max(0, bk.s - 1)) - 2; }
  function bkMasihMembaca() { return !R.bk.anim && bkBolehMaju(); }
  const bkBebas = () => !wajib() || !!bukuKlaim(R.id);   // admin / fitur nonaktif / buku sudah dipakai klaim: bebas membalik
  function bkMaju() {
    const bk = R.bk, kini = performance.now();
    const dt = Math.min(2, Math.max(0, (kini - (bk.t || kini)) / 1000)); bk.t = kini;
    if (R.jeda || R.tts || bk.anim || !fokus() || !bkBolehMaju()) return;
    if (document.querySelector('.kb-ingat') || R.el.querySelector('.kq-latar')) return;   // peringatan / kuis terbuka: slider ikut berhenti
    const wpm = Math.min(R.pref.wpm || 180, ((S.status && S.status.maks_wpm) || 300) * 0.92);
    bk.ptr = Math.min(bkAkhir(bk.s), bk.ptr + wpm / 60 * dt);
  }
  function bkTeksPos(persen) {
    const bk = R.bk, a = bkK() * bk.s + 1, b = Math.min(bkK() * bk.s + bkK(), bk.n);
    return `Bab ${babHal(bkPosTampil()).bab} · hal. ${a}${b > a ? '–' + b : ''}/${bk.n} · ${persen}%`;
  }
  function bkCss() {
    if (document.getElementById('kb-bk-css')) return;
    const st = document.createElement('style'); st.id = 'kb-bk-css'; st.textContent = BK_CSS; document.head.appendChild(st);
  }

  /** Dipanggil sekali saat pembaca dibangun: pantau ukuran layar, keyboard, font & gambar. */
  function bkMulai() {
    bkCss();
    const r = R;
    let t = 0;
    const ulang = () => { clearTimeout(t); t = setTimeout(() => { if (R === r) bkSesuaikan(); }, 180); };
    const tombol = (e) => {
      if (R !== r || !r.bk || !r.bk.aktif || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target && e.target.closest ? e.target : null;
      if (el && (el.closest('input,textarea,select,[contenteditable="true"],.kb-pop') || (e.key === ' ' && el.closest('button')))) return;
      if (r.el.querySelector('.kq-latar') || document.querySelector('.kb-ingat')) return;
      const k = e.key;
      const arah = k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? -1 : 0;
      if (!arah) return;
      e.preventDefault(); r.interaksi = Date.now(); bkBalik(arah);
    };
    window.addEventListener('resize', ulang);
    document.addEventListener('keydown', tombol);
    const fonts = document.fonts && document.fonts.addEventListener ? document.fonts : null;
    if (fonts) fonts.addEventListener('loadingdone', ulang);
    r.el.querySelectorAll('.kb-teks img').forEach((img) => { if (!img.complete) img.addEventListener('load', ulang, { once: true }); });
    r.bkLepas = () => {
      bkPenunjukHapus();
      window.removeEventListener('resize', ulang); document.removeEventListener('keydown', tombol);
      if (fonts) fonts.removeEventListener('loadingdone', ulang);
      clearTimeout(t); if (r.bk) clearInterval(r.bk.tick);
    };
    bkSesuaikan();
  }
  /** Nyalakan / matikan / susun ulang sesuai layar & pilihan pengguna. */
  function bkSesuaikan() {
    if (!R) return;
    const bisa = bkBisa(), mau = bisa && R.pref.buku !== false;
    R.el.classList.toggle('kb-bk-bisa', bisa);
    const tb = R.el.querySelector('[data-kb="modebuku"]');
    if (tb) { tb.classList.toggle('on', mau); tb.title = mau ? 'Ganti ke mode gulir' : bkSatuLayar() ? 'Mode buku (1 halaman)' : 'Mode buku (2 halaman)'; }
    const play = R.el.querySelector('[data-kb="play"]'); if (play) play.title = mau ? 'Balik halaman otomatis' : 'Gulir otomatis';
    if (mau && !(R.bk && R.bk.aktif)) bkNyalakan();
    else if (!mau && R.bk && R.bk.aktif) bkMatikan();
    else if (mau) bkTata();
    if (R.bkTip) bkTipLetak();
  }
  function bkNyalakan() {
    const pos = posisiSekarang();
    const art = R.el.querySelector('.kb-isi > .kb-teks');
    if (!art) return;
    R.isi.scrollTop = 0;
    const meja = document.createElement('div');
    meja.className = 'kb-bk-meja';
    meja.innerHTML = `<button type="button" class="kb-bk-nav sebelum" data-bk="-1" aria-label="Halaman sebelumnya" title="Halaman sebelumnya (←)"><i class="fa-solid fa-chevron-left"></i></button>
      <div class="kb-bk-buku">
        <div class="kb-bk-kertas kiri k1"><div class="kb-bk-kepala"></div><div class="kb-bk-no"></div></div>
        <div class="kb-bk-kertas kanan k2"><div class="kb-bk-kepala"></div><div class="kb-bk-no"></div></div>
        <div class="kb-bk-jendela"></div>
        <div class="kb-bk-lipat"></div>
        <div class="kb-bk-zona kiri" data-bk="-1" title="Halaman sebelumnya"></div>
        <div class="kb-bk-zona kanan" data-bk="1" title="Halaman berikutnya"></div>
        <div class="kb-bk-waktu" aria-hidden="true"><i></i></div>
      </div>
      <button type="button" class="kb-bk-nav sesudah" data-bk="1" aria-label="Halaman berikutnya" title="Halaman berikutnya (→)"><i class="fa-solid fa-chevron-right"></i></button>`;
    meja.querySelector('.kb-bk-jendela').appendChild(art);
    R.isi.appendChild(meja);
    R.el.classList.add('kb-bk-on');
    art.querySelectorAll('details').forEach((d) => { d.open = true; });
    const jdl = R.el.querySelector('.kb-judul span');
    R.bk = { aktif: true, art, meja, buku: meja.querySelector('.kb-bk-buku'), ptr: pos, s: 0, t: performance.now(), anim: false, judulAsli: jdl ? jdl.textContent : '' };
    const bk = R.bk;
    meja.addEventListener('click', (e) => {
      const b = e.target.closest('[data-bk]');
      if (b && R && R.bk === bk) { R.interaksi = Date.now(); bkBalik(+b.dataset.bk); }
    });
    let x0 = null, y0 = 0;
    meja.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    meja.addEventListener('touchend', (e) => {
      if (x0 == null || !R || R.bk !== bk || bk.satu) return;
      const tc = e.changedTouches[0], dx = tc.clientX - x0, dy = tc.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { R.interaksi = Date.now(); bkBalik(dx < 0 ? 1 : -1); }
    }, { passive: true });
    let akum = 0, tRoda = 0, tBalik = 0;
    meja.addEventListener('wheel', (e) => {
      if (!R || R.bk !== bk || e.ctrlKey) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, kini = performance.now();
      if (kini - tRoda > 400) akum = 0;
      tRoda = kini; akum += d;
      if (Math.abs(akum) > 110 && !bk.anim && kini - tBalik > 900) { tBalik = kini; R.interaksi = Date.now(); bkBalik(akum > 0 ? 1 : -1); akum = 0; }
    }, { passive: true });
    bkSeretSatu(meja, bk);
    bk.tick = setInterval(() => { if (R && R.bk === bk && !bk.anim) { perbaruiPosisi(); bkWaktu(); } }, 1000);
    bkTata(pos);
    if (!R.bkTipSudah && !O.isAdmin) { R.bkTipSudah = true; setTimeout(bkTip, 700); }
  }
  function bkMatikan() {
    const bk = R.bk; if (!bk) return;
    bkTipTutup(); bkPenunjukHapus(); bkSalinHapus(bk);
    R.el.classList.remove('kb-bk-satu');
    const pos = bk.ptr;
    clearInterval(bk.tick);
    bk.art.style.transform = '';
    R.isi.insertBefore(bk.art, R.isi.firstChild);
    bk.meja.remove();
    R.el.classList.remove('kb-bk-on');
    const jdl = R.el.querySelector('.kb-judul span'); if (jdl && bk.judulAsli) jdl.textContent = bk.judulAsli;
    R.bk = null;
    lompatKe(pos, false);
    perbaruiPosisi();
  }
  /** Ukur halaman: ukuran kertas dari layar, lalu catat rentang kata tiap halaman. */
  function bkTata(posT) {
    const bk = R.bk; if (!bk) return;
    if (bk.anim) { bk.tataLagi = true; return; }
    if (posT == null) posT = bk.jangkar != null ? bk.jangkar : bk.awal ? bkPosTampil() : bk.ptr;
    bk.satu = bkSatuLayar();
    R.el.classList.toggle('kb-bk-satu', bk.satu);
    const iw = R.isi.clientWidth, ih = R.isi.clientHeight;
    const H = Math.max(320, ih - 30);
    const W = bk.satu ? Math.max(240, Math.floor(Math.min(iw - 20, H * 0.8)))
      : Math.max(260, Math.floor(Math.min((iw - 2 * 66) / 2, H * 0.76)));
    const mg = (R.pref && R.pref.mg) || 1;
    const padX = Math.round(Math.max(10, Math.min(W * 0.2, Math.max(22, Math.min(46, W * 0.085)) * mg)));
    const mv = (R.pref && R.pref.mv) || 1, vMax = Math.round(H * 0.2);
    const padT = Math.round(Math.min(vMax, Math.max(26, 38 * mv))), padB = Math.round(Math.min(vMax, Math.max(26, 40 * mv)));
    Object.assign(bk, { W, H, padX, cw: W - 2 * padX, jh: H - padT - padB });
    const st = bk.buku.style;
    st.width = (bk.satu ? W : 2 * W) + 'px'; st.height = H + 'px';
    [['--bk-w', W], ['--bk-h', H], ['--bk-px', padX], ['--bk-pt', padT], ['--bk-pb', padB], ['--bk-cw', W - 2 * padX], ['--bk-jh', H - padT - padB]]
      .forEach(([k, v]) => { st.setProperty(k, v + 'px'); bk.meja.style.setProperty(k, v + 'px'); });
    const art = bk.art;
    art.style.transform = 'none';
    // tabel yang lebih lebar dari halaman → kolom dibagi rata (cadangan agar tidak meluber)
    // (tabel yang terbagi ke beberapa halaman diukur per potongan, bukan gabungan semua halaman)
    const tabel = [...art.querySelectorAll('table')];
    tabel.forEach((t) => { t.classList.remove('kb-sempit'); if (t.parentElement) t.parentElement.style.breakBefore = ''; });
    tabel.forEach((t) => { const lebar = Math.max(0, ...[...t.getClientRects()].map((r) => r.width)); if (lebar > W - 2 * padX + 1) t.classList.add('kb-sempit'); });
    const aL = art.getBoundingClientRect().left;
    const halDari = (r) => Math.max(0, Math.floor((r.left - aL + padX) / W));
    // kepala tabel jangan tertinggal sendirian di bawah halaman: tabel dimulai di halaman berikutnya
    tabel.forEach((t) => {
      const kp = t.tHead && t.tHead.getClientRects()[0], b1 = t.tBodies[0] && t.tBodies[0].rows[0] && t.tBodies[0].rows[0].getClientRects()[0];
      if (kp && b1 && halDari(b1) !== halDari(kp) && t.parentElement) t.parentElement.style.breakBefore = 'column';
    });
    const rect = (el) => [...el.getClientRects()].filter((r) => r.width > 0 || r.height > 0);
    let n = 1;
    for (const c of art.children) for (const r of rect(c)) n = Math.max(n, halDari(r) + 1);
    const awal = new Array(n).fill(Infinity), akhir = new Array(n).fill(-1);
    for (const { el, b } of R.elBlok) {
      const rs = rect(el); if (!rs.length) continue;
      const tot = rs.reduce((a, r) => a + Math.max(1, r.height), 0);
      let kum = 0;
      for (const r of rs) {
        const p = Math.min(n - 1, halDari(r)), f0 = kum / tot; kum += Math.max(1, r.height);
        const a = b.kataAwal + b.kata * f0, z = b.kataAwal + b.kata * (kum / tot);
        awal[p] = Math.min(awal[p], a); akhir[p] = Math.max(akhir[p], z);
      }
    }
    let lalu = 0;
    for (let p = 0; p < n; p++) {
      if (akhir[p] < 0) { awal[p] = akhir[p] = lalu; continue; }
      awal[p] = Math.max(lalu, Math.min(awal[p], akhir[p])); lalu = akhir[p];
    }
    awal[0] = 0;
    for (let p = n - 1; p >= 0; p--) if (akhir[p] > 0 || p === 0) { akhir[p] = Math.max(akhir[p], R.buku.totalKata); break; }
    Object.assign(bk, { n, nS: Math.ceil(n / bkK()), awal, akhir });
    const kotak = art.querySelector('[data-kb-akhir]');
    bk.halKuis = kotak ? Math.max(...rect(kotak).map(halDari), 0) : Infinity;
    const jdl = R.el.querySelector('.kb-judul span');
    if (jdl && bk.judulAsli) jdl.textContent = bk.judulAsli.replace(/\d[\d.]*\s+halaman\s*$/, n + ' halaman');
    bkTampil(Math.floor(bkHalDariPos(posT) / bkK()), true);
    bk.jangkar = posT;   // ubah huruf / ukuran layar berkali-kali tidak menggeser halaman
  }
  function bkJudulBab(p) {
    const a = R.bk.awal[p] || 0;
    const cur = R.buku.bab.filter((x) => x.mulai <= a + 0.5).pop() || R.buku.bab[0];
    return cur && cur.judul !== 'Pembuka' ? cur.judul : R.judul;
  }
  function bkHias(el, p) {
    const bk = R.bk, ada = p < bk.n;
    el.querySelector('.kb-bk-kepala').textContent = !ada ? '' : p % 2 === 0 ? R.judul : bkJudulBab(p);
    el.querySelector('.kb-bk-no').textContent = ada ? String(p + 1) : '';
    el.classList.toggle('kosong', !ada);
  }
  /** Tampilkan bentang s (halaman 2s & 2s+1) tanpa animasi. */
  function bkTampil(s, tetapJangkar) {
    const bk = R.bk;
    s = Math.max(0, Math.min(bk.nS - 1, s));
    bk.s = s;
    if (!tetapJangkar) bk.jangkar = bkAwal(s);
    bk.art.style.transform = `translateX(${-bkK() * s * bk.W}px)`;
    const [ki, ka] = bk.buku.querySelectorAll('.kb-bk-kertas');
    if (bk.satu) {
      // satu halaman: kertas mengikuti sisi halaman (genap = kiri, ganjil = kanan) agar punggung buku di sisi yang benar
      ki.classList.toggle('kiri', s % 2 === 0); ki.classList.toggle('kanan', s % 2 === 1);
      bkHias(ki, s);
    } else {
      ki.classList.add('kiri'); ki.classList.remove('kanan');
      bkHias(ki, 2 * s); bkHias(ka, 2 * s + 1);
    }
    const [nv1, nv2] = bk.meja.querySelectorAll('.kb-bk-nav');
    nv1.disabled = s <= 0; nv2.disabled = s >= bk.nS - 1;
    cekUjungKuis(); perbaruiPosisi(); bkWaktu(true);
  }
  /** Salinan satu halaman (untuk lembar yang sedang dibalik). */
  function bkHalaman(p, sisi, kelas) {
    const bk = R.bk, d = document.createElement('div');
    d.className = `kb-bk-hal ${sisi} ${kelas || ''}`;
    d.innerHTML = '<div class="kb-bk-kepala"></div><div class="kb-bk-isi"></div><div class="kb-bk-no"></div><div class="kb-bk-bayang"></div>';
    d.setAttribute('aria-hidden', 'true');
    bkHias(d, p);
    if (p < bk.n) {
      const c = bk.art.cloneNode(true);
      c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
      c.style.transform = 'none';
      c.style.left = (-p * bk.W) + 'px';   // 1.0.26: bukan transform → tidak membuat lapisan selebar seluruh buku di dalam lembar 3D (iPhone/iPad)
      c.setAttribute('inert', '');
      // 1.0.26: gambar di salinan memakai ukuran yang sudah tampil, agar paragraf/tabel tidak bergeser selagi gambar didekode ulang
      const asli = bk.art.querySelectorAll('img'), ukur = [...asli].map((o) => [o.offsetWidth, o.offsetHeight]);
      c.querySelectorAll('img').forEach((im, i) => {
        const u = ukur[i]; im.loading = 'eager'; im.decoding = 'sync';
        if (u && u[0] && u[1]) { im.style.width = u[0] + 'px'; im.style.height = u[1] + 'px'; im.style.maxWidth = 'none'; }
      });
      d.querySelector('.kb-bk-isi').appendChild(c);
    }
    return d;
  }
  /* 1.0.29: Cetak PDF — setiap halaman mode buku dicetak persis seperti tampilannya
     (huruf, ukuran, spasi, margin, tema, kepala & nomor halaman), satu halaman buku = satu lembar PDF */
  function bkCetakBersih() {
    document.querySelectorAll('.kb-cetak,#kb-cetak-hal').forEach((x) => x.remove());
    document.documentElement.classList.remove('kb-mencetak');
  }
  /* 1.0.30: Cetak PDF di mode gulir — isi dicetak dengan lebar kolom, huruf, spasi & tema yang sama seperti di layar */
  function gulirSiapCetak() {
    const art = R.el.querySelector('.kb-isi > .kb-teks'); if (!art) return false;
    if (R.auto) setAuto(false);
    bkCetakBersih();
    const cs = getComputedStyle(art), lebar = Math.round(art.getBoundingClientRect().width);
    const atas = Math.round(parseFloat(cs.paddingTop) || 28), tinggi = Math.round(lebar * 1.4142);
    const wadah = document.createElement('div');
    wadah.className = 'kb-cetak gulir'; wadah.setAttribute('aria-hidden', 'true');
    const c = art.cloneNode(true);
    c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    c.setAttribute('inert', '');
    Object.assign(c.style, { boxSizing: 'border-box', width: lebar + 'px', maxWidth: 'none', margin: '0', paddingTop: '0', paddingBottom: '0' });
    const asli = art.querySelectorAll('img'), ukur = [...asli].map((o) => [o.offsetWidth, o.offsetHeight]);
    c.querySelectorAll('img').forEach((im, i) => {
      const u = ukur[i]; im.loading = 'eager'; im.decoding = 'sync';
      if (u && u[0] && u[1]) { im.style.width = u[0] + 'px'; im.style.height = u[1] + 'px'; im.style.maxWidth = 'none'; }
    });
    wadah.appendChild(c);
    R.el.appendChild(wadah);
    const latar = getComputedStyle(R.el).backgroundColor;
    const hal = document.createElement('style'); hal.id = 'kb-cetak-hal';
    hal.textContent = `@page{size:${lebar}px ${tinggi}px;margin:${atas}px 0;background:${latar}}@media print{html.kb-mencetak,html.kb-mencetak body{background:${latar}!important}}`;
    document.head.appendChild(hal);
    document.documentElement.classList.add('kb-mencetak');
    return true;
  }
  function bkSiapCetak() {
    const bk = R && R.bk;
    if (!bk || !bk.aktif) return gulirSiapCetak();
    if (R.auto) setAuto(false);
    bkCetakBersih();
    const wadah = document.createElement('div');
    wadah.className = 'kb-cetak'; wadah.setAttribute('aria-hidden', 'true');
    ['--bk-w', '--bk-h', '--bk-px', '--bk-pt', '--bk-pb', '--bk-cw', '--bk-jh'].forEach((k) => wadah.style.setProperty(k, bk.buku.style.getPropertyValue(k)));
    for (let p = 0; p < bk.n; p++) wadah.appendChild(bkHalaman(p, p % 2 ? 'kanan' : 'kiri', 'kb-cetak-hal'));
    R.el.appendChild(wadah);
    const hal = document.createElement('style'); hal.id = 'kb-cetak-hal';
    hal.textContent = `@page{size:${bk.W}px ${bk.H}px;margin:0}`;
    document.head.appendChild(hal);
    document.documentElement.classList.add('kb-mencetak');
    return true;
  }
  async function bkCetak() {
    if (!R || (R.bk && R.bk.aktif && R.bk.anim)) return;
    if (!bkSiapCetak()) return;
    toast('Menyiapkan halaman untuk dicetak…', '', 1600);
    const wadah = R.el.querySelector('.kb-cetak');
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}
    await Promise.all([...wadah.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    await bkDuaFrame();
    window.print();
  }
  // cetak lewat menu peramban (Ctrl/Cmd+P) saat buku terbuka juga menghasilkan cetakan yang sama
  window.addEventListener('beforeprint', () => { if (R && R.el && R.el.isConnected && !document.documentElement.classList.contains('kb-mencetak')) bkSiapCetak(); });
  window.addEventListener('afterprint', () => setTimeout(bkCetakBersih, 300));
  /** Balik satu bentang dengan efek 3D (arah 1 = maju, -1 = mundur). */
  function bkAnim(dir) {
    if (R.bk.satu) return bkAnimSatu(dir);
    const bk = R.bk, s0 = bk.s, s1 = s0 + dir, maju = dir > 0;
    bk.anim = true;
    const tutup = bkHalaman(maju ? 2 * s0 : 2 * s0 + 1, maju ? 'kiri' : 'kanan', 'kb-bk-tutup');
    const daun = document.createElement('div');
    daun.className = 'kb-bk-daun ' + (maju ? 'kanan' : 'kiri');
    const depan = bkHalaman(maju ? 2 * s0 + 1 : 2 * s0, maju ? 'kanan' : 'kiri', 'depan');
    const belakang = bkHalaman(maju ? 2 * s1 : 2 * s1 + 1, maju ? 'kiri' : 'kanan', 'belakang');
    daun.append(depan, belakang);
    const jatuh = document.createElement('div');
    jatuh.className = 'kb-bk-jatuh ' + (maju ? 'kanan' : 'kiri');
    jatuh.style.opacity = '0';
    bk.buku.append(tutup, jatuh, daun);
    bkBalikDua(bk, s1, tutup, daun, jatuh, depan, belakang, maju);
  }
  async function bkBalikDua(bk, s1, tutup, daun, jatuh, depan, belakang, maju) {
    await bkDuaFrame();   // 1.0.26: salinan sudah tergambar sebelum bentang di bawahnya diganti
    if (!R || R.bk !== bk) { tutup.remove(); daun.remove(); jatuh.remove(); return; }
    bkTampil(s1);   // di bawah lembar: bentang baru sudah siap
    const dur = 760, opt = { duration: dur, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }, sudut = maju ? -180 : 180;
    let beres = false;
    const selesai = async () => {
      if (beres) return; beres = true;
      await bkDuaFrame();   // bentang baru di bawah lembar sudah tergambar
      tutup.remove(); daun.remove(); jatuh.remove();
      if (!R || R.bk !== bk) return;
      bk.anim = false; bk.t = performance.now();
      if (bk.tataLagi) { bk.tataLagi = false; bkTata(); }
      if (bk.antre) { const d = bk.antre; bk.antre = 0; bkBalik(d); }
    };
    try {
      const a = daun.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${sudut / 2}deg) translateZ(2px)`, offset: 0.5 }, { transform: `rotateY(${sudut}deg)` }], opt);
      depan.querySelector('.kb-bk-bayang').animate([{ opacity: 0 }, { opacity: 0.6 }], opt);
      belakang.querySelector('.kb-bk-bayang').animate([{ opacity: 0.6 }, { opacity: 0 }], opt);
      jatuh.animate([{ opacity: 1 }, { opacity: 0 }], opt);
      a.onfinish = selesai;
    } catch (e) { selesai(); return; }
    setTimeout(selesai, dur + 400);
  }
  function bkKe(s, animasi) {
    const bk = R.bk;
    s = Math.max(0, Math.min(bk.nS - 1, s));
    if (s === bk.s) return;
    if (animasi && Math.abs(s - bk.s) === 1 && bkGerakHalus() && !bk.anim) bkAnim(s - bk.s); else bkTampil(s);
  }
  /** Tombol / geser / klik tepi halaman / keyboard. */
  function bkBalik(dir) {
    const bk = R && R.bk; if (!bk || !bk.aktif) return;
    if (bk.anim) { bk.antre = dir; return; }
    bkTipTutup();
    const t = bk.s + dir;
    if (t < 0) return;
    if (dir > 0 && !bkBebas() && bk.ptr < bkAkhir(bk.s) - 0.5) {
      // slider belum penuh: tetap / kembali ke halaman tempat slider berjalan
      const sp = Math.floor(bkHalDariPos(bk.ptr) / bkK());
      if (sp !== bk.s) bkKe(sp, Math.abs(sp - bk.s) === 1);
      toast('Mohon baca perlahan 🙏 Selesaikan dulu halaman ini sampai garis waktu di bawah buku penuh. Jika Anda membaca lebih cepat, naikkan kecepatan kata/menit.', 'peringatan', 4500);
      const gw = bk.buku.querySelector('.kb-bk-waktu');
      if (gw && gw.animate) gw.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 420 });
      return;
    }
    if (t >= bk.nS) { toast(R.kuisMuncul ? 'Ini halaman terakhir. Silakan kerjakan kuisnya 📝' : 'Ini halaman terakhir.', '', 1800); return; }
    if (bkBebas()) bk.ptr = bkAwal(t);
    bkKe(t, true);
  }
  /** Lompat (daftar isi, penanda, lanjut membaca, dikembalikan ke bacaan normal). */
  function bkLompat(pos, halus) {
    const bk = R.bk;
    bk.ptr = Math.max(0, Math.min(R.buku.totalKata, pos || 0));
    bk.t = performance.now();
    bkKe(Math.floor(bkHalDariPos(bk.ptr) / bkK()), halus);
    bk.jangkar = bk.ptr;
    perbaruiPosisi();
    if (halus) R.posKirim = null;   // lompat bab/penanda tidak dihitung sebagai bacaan
  }
  function bkKePos(pos) { bkKe(Math.floor(bkHalDariPos(pos) / bkK()), true); }
  function bkKeElemen(el) {
    const bk = R.bk, r = el.getClientRects()[0]; if (!r) return;
    const p = Math.max(0, Math.floor((r.left - bk.art.getBoundingClientRect().left + bk.padX) / bk.W));
    bkKe(Math.floor(p / bkK()), true);
  }
  /** Play di mode buku: penunjuk maju sesuai kata/menit, lalu halaman dibalik otomatis. */
  function bkAutoLangkah() {
    const bk = R.bk; if (bk.anim) return;
    bkMaju();
    if (bk.ptr >= bkAkhir(bk.s) - 0.5) {
      if (bk.s >= bk.nS - 1) return 'akhir';
      const kini = performance.now();
      if (!bk.tunggu) bk.tunggu = kini;
      else if (kini - bk.tunggu > 1100) { bk.tunggu = 0; bkBalik(1); }
    } else bk.tunggu = 0;
  }

  /* ===================== MODE BUKU 1.0.24: HP portrait, satu halaman (efek seperti mushaf) =====================
     Halaman genap = sisi kiri bentangan, ganjil = sisi kanan (buku dibaca kiri → kanan).
     · Dalam satu bentangan (1 → 2): kedua halaman bergeser datar sebagai satu buku terbuka (ikut jari).
     · Antar bentangan (2 → 3): lembar dibalik 3D pada punggung, lalu bentangan baru bergeser masuk.
     Aturan progres tetap: halaman berikutnya terkunci sampai garis waktu baca penuh (bkBalik). */
  const bkTunda = (ms) => new Promise((ok) => setTimeout(ok, ms));
  /** 1.0.26: tunggu 2 frame agar lapisan baru sudah digambar → tidak ada kedipan saat ditukar. */
  const bkDuaFrame = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  /** Lepas salinan dengan aman: kertas asli dimunculkan dulu di bawah salinan, baru salinan dibuang 2 frame kemudian. */
  async function bkSalinLepas(bk) {
    if (!bk || !bk.buku) return;
    const lama = [...bk.buku.querySelectorAll('.kb-bk-hal.salin,.kb-bk-daun,.kb-bk-jatuh')];
    bk.buku.classList.remove('kb-bk-tutupi');
    bk.buku.style.transform = ''; bk.buku.style.transition = '';
    await bkDuaFrame();
    lama.forEach((x) => x.remove());
  }
  function bkSalinHapus(bk) {
    if (!bk || !bk.buku) return;
    bk.buku.querySelectorAll('.kb-bk-hal.salin,.kb-bk-daun,.kb-bk-jatuh').forEach((x) => x.remove());
    bk.buku.classList.remove('kb-bk-tutupi');
    bk.buku.style.transform = ''; bk.buku.style.transition = '';
  }
  /** Salinan halaman p di posisi x (relatif kiri buku). */
  function bkSalin(p, x) {
    const bk = R.bk, d = bkHalaman(p, p % 2 === 0 ? 'kiri' : 'kanan', 'salin');
    d.style.left = x + 'px';
    bk.buku.appendChild(d);
    return d;
  }
  /** Bentangan (halaman kiri genap + kanan ganjil) sebagai satu buku terbuka; b = posisi halaman kiri. */
  function bkBentang(pKiri, b) {
    const bk = R.bk;
    return { ki: pKiri >= 0 ? bkSalin(pKiri, b) : null, ka: pKiri + 1 < Math.max(bk.n, pKiri + 2) ? bkSalin(pKiri + 1, b + bk.W) : null, W: bk.W, dx: 0 };
  }
  // 1.0.28: lengkung cekung saat digeser — punggung buku masuk menjauh, tepi luar halaman mendekat
  function bkBentangPos(G, dx) {
    const p = Math.min(1, Math.abs(dx) / G.W), sd = 9 * Math.sin(p * Math.PI);
    if (G.ki) { G.ki.style.transformOrigin = 'right center'; G.ki.style.transform = `perspective(1500px) translateX(${dx.toFixed(2)}px) rotateY(${sd.toFixed(2)}deg)`; }
    if (G.ka) { G.ka.style.transformOrigin = 'left center'; G.ka.style.transform = `perspective(1500px) translateX(${dx.toFixed(2)}px) rotateY(${(-sd).toFixed(2)}deg)`; }
    G.dx = dx;
  }
  function bkBentangJalan(G, ke, lama, halus) {
    const dari = G.dx || 0, mulai = performance.now();
    lama = lama || Math.round(380 + 420 * Math.min(1, Math.abs(ke - dari) / G.W));
    const ease = halus ? (t) => (1 - Math.cos(Math.PI * t)) / 2 : (t) => 1 - Math.pow(1 - t, 2.2);
    return new Promise((ok) => {
      const langkah = (n) => {
        const t = Math.min(1, (n - mulai) / lama);
        bkBentangPos(G, dari + (ke - dari) * ease(t));
        if (t < 1) requestAnimationFrame(langkah); else ok();
      };
      requestAnimationFrame(langkah);
    });
  }
  const bkSatuBentang = (a, b) => Math.floor(a / 2) === Math.floor(b / 2);
  async function bkAnimSelesai(bk) {
    if (bk.selesai) return; bk.selesai = true;
    await bkSalinLepas(bk);
    if (!R || R.bk !== bk) return;
    bk.anim = false; bk.t = performance.now();
    bkWaktu(true);
    if (bk.tataLagi) { bk.tataLagi = false; bkTata(); }
    if (bk.antre) { const d = bk.antre; bk.antre = 0; bkBalik(d); }
  }
  async function bkAnimSatu(dir) {
    const bk = R.bk, p0 = bk.s, p1 = p0 + dir, W = bk.W;
    bk.anim = true; bk.selesai = false;
    bkSalinHapus(bk);
    const jaga = setTimeout(() => bkAnimSelesai(bk), 4000);
    const batal = () => !R || R.bk !== bk;
    try {
      if (bkSatuBentang(p0, p1)) {
        // geser datar: 1 → 2 (bentangan bergeser ke kiri) / 2 → 1 (ke kanan)
        const pKiri = p0 - (p0 % 2);
        const G = bkBentang(pKiri, p0 % 2 ? -W : 0);
        bkBentangPos(G, 0);
        await bkDuaFrame();   // salinan (isinya sama dengan yang tampil) sudah tergambar
        if (batal()) return;
        bk.buku.classList.add('kb-bk-tutupi');
        bkTampil(p1);
        await bkBentangJalan(G, -dir * W, 860, true);
      } else {
        // balik lembar: maju dari halaman kanan (ganjil), mundur dari halaman kiri (genap)
        const maju = dir > 0;
        const pBawah = maju ? p1 + 1 : p1 - 1;          // halaman yang terlihat di bawah lembar
        const bawah = bkSalin(pBawah, 0);
        bawah.style.zIndex = '0'; bk.buku.insertBefore(bawah, bk.buku.firstChild);   // digambar dulu di bawah kertas
        const jatuh = document.createElement('div');
        jatuh.style.opacity = '0';
        jatuh.className = 'kb-bk-jatuh ' + (maju ? 'kanan' : 'kiri');
        jatuh.style.background = `linear-gradient(${maju ? 'to right' : 'to left'},rgba(0,0,0,.34),rgba(0,0,0,.1) 35%,transparent 75%)`;
        const daun = document.createElement('div');
        daun.className = 'kb-bk-daun ' + (maju ? 'kanan' : 'kiri');
        daun.style.transformOrigin = maju ? '0 50%' : '100% 50%';
        const depan = bkHalaman(p0, maju ? 'kanan' : 'kiri', 'depan');
        const belakang = bkHalaman(p1, maju ? 'kiri' : 'kanan', 'belakang');
        daun.append(depan, belakang);
        bk.buku.append(jatuh, daun);
        await bkDuaFrame();   // lembar & halaman bawah sudah tergambar sebelum kertas asli disembunyikan
        if (batal()) return;
        bawah.style.zIndex = '4';
        bk.buku.classList.add('kb-bk-tutupi');
        bkTampil(p1);
        const t = 860, sudut = maju ? -180 : 180;
        const a = daun.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${sudut / 2}deg) translateZ(2px)`, offset: 0.5 }, { transform: `rotateY(${sudut}deg)` }],
          { duration: t, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
        depan.querySelector('.kb-bk-bayang').animate([{ opacity: 0 }, { opacity: 0.6 }], { duration: t / 2, easing: 'ease-in', fill: 'forwards' });
        belakang.querySelector('.kb-bk-bayang').animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: t, easing: 'ease-out', fill: 'forwards' });
        jatuh.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: t, easing: 'ease-in-out', fill: 'forwards' });
        try { await a.finished; } catch (e) {}
        if (batal()) return;
        // lembar sudah rebah di seberang punggung: ganti dengan bentangan datar yang sama, lalu geser masuk
        const G = maju ? bkBentang(p1, -W) : bkBentang(p1 - 1, 0);
        bkBentangPos(G, 0);
        await bkDuaFrame();   // bentangan pengganti sudah tergambar di bawah lembar
        if (batal()) return;
        daun.remove(); jatuh.remove(); bawah.remove();
        await bkTunda(90);
        if (batal()) return;
        await bkBentangJalan(G, dir * -(-W), 820, true);
      }
    } finally {
      clearTimeout(jaga);
      bkAnimSelesai(bk);
    }
  }
  /** Seret dengan jari (mode satu halaman): dalam satu bentangan halaman ikut jari; antar bentangan dibalik 3D. */
  function bkSeretSatu(meja, bk) {
    let S = null;
    const siapkan = (arah) => {
      bkSalinHapus(bk);
      S.arah = arah; S.tujuan = bk.s + arah; S.G = null;
      const terkunci = arah > 0 && !bkBebas() && bk.ptr < bkAkhir(bk.s) - 0.5;
      if (S.tujuan < 0 || S.tujuan >= bk.nS || terkunci) { S.mode = 'tepi'; S.terkunci = terkunci; return; }
      if (!bkSatuBentang(bk.s, S.tujuan) || !bkGerakHalus()) { S.mode = 'balik'; return; }
      const pKiri = bk.s - (bk.s % 2);
      const G = S.G = bkBentang(pKiri, bk.s % 2 ? -bk.W : 0);
      bkBentangPos(G, 0);
      const z = S;
      bkDuaFrame().then(() => { if (z === S && z.G === G && G.ki && G.ki.isConnected) bk.buku.classList.add('kb-bk-tutupi'); });
      S.mode = 'geser';
    };
    meja.addEventListener('touchstart', (e) => {
      if (!bk.satu || !R || R.bk !== bk || e.touches.length !== 1 || bk.anim || (S && S.sibuk)) return;
      if (e.target.closest('.kb-bk-nav,a,button,input,textarea,select,.kb-pop')) { S = null; return; }
      S = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, t0: Date.now(), arah: 0, mode: null, dx: 0 };
    }, { passive: true });
    meja.addEventListener('touchmove', (e) => {
      if (!S || S.sibuk || e.touches.length !== 1 || !R || R.bk !== bk) return;
      const dx = e.touches[0].clientX - S.x0, dy = e.touches[0].clientY - S.y0;
      if (!S.mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) < Math.abs(dy) * 1.2) { S = null; return; }
        bkTipTutup(); R.interaksi = Date.now(); bk.anim = true;
      }
      const arah = dx < 0 ? 1 : -1;   // jari ke kiri = halaman berikutnya (buku dibuka dari kiri)
      if (arah !== S.arah) siapkan(arah);
      S.dx = dx;
      if (S.mode === 'geser') { bkBentangPos(S.G, Math.max(-bk.W, Math.min(bk.W, dx))); return; }
      bk.buku.style.transition = 'none';
      bk.buku.style.transform = `translateX(${(dx * (S.mode === 'tepi' ? 0.18 : 0.1)).toFixed(1)}px)`;
    }, { passive: true });
    const lepas = async () => {
      if (!S || !S.mode || S.sibuk) { S = null; return; }
      const z = S; z.sibuk = true;
      const dt = Math.max(1, Date.now() - z.t0), v = Math.abs(z.dx) / dt;
      const cukup = Math.abs(z.dx) > 70 || (v > 0.45 && Math.abs(z.dx) > 30);
      if (z.mode === 'geser') {
        const jadi = Math.abs(z.dx) > bk.W * 0.22 || (v > 0.45 && Math.abs(z.dx) > 30);
        await bkBentangJalan(z.G, jadi ? -z.arah * bk.W : 0);
        if (R && R.bk === bk && jadi) { if (bkBebas()) bk.ptr = bkAwal(z.tujuan); bkTampil(z.tujuan); }
        await bkSalinLepas(bk);
        bk.anim = false; bk.t = performance.now(); bkWaktu(true);
      } else {
        bk.buku.style.transition = 'transform .22s ease'; bk.buku.style.transform = '';
        bk.anim = false; bk.t = performance.now();
        if (cukup) {
          // balik antar bentangan, atau tunjukkan pesan "selesaikan dulu" bila masih terkunci
          if (z.mode === 'balik') await bkTunda(120);
          bk.buku.style.transition = '';
          if (z.mode === 'balik' || z.terkunci) bkBalik(z.arah);
        }
      }
      if (S === z) S = null;
    };
    meja.addEventListener('touchend', lepas, { passive: true });
    meja.addEventListener('touchcancel', lepas, { passive: true });
  }


  /* ===================== MODE BUKU 1.0.13: ajakan Play · penunjuk kata · slider waktu baca ===================== */
  const BK2_CSS = `
  .kb-bk-waktu{position:absolute;left:4px;right:4px;top:calc(var(--bk-h) + 7px);height:3px;border-radius:9px;background:color-mix(in srgb,var(--kb-fg) 10%,transparent);overflow:hidden;transition:opacity .35s;pointer-events:none}
  .kb-bk-waktu>i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);border-radius:9px;background:linear-gradient(90deg,color-mix(in srgb,var(--kb-acc) 55%,transparent),var(--kb-acc));transition:none}   /* 1.0.26 hemat baterai: melompat tiap detik, bukan animasi terus-menerus */
  .kb-bk-waktu.penuh>i{animation:kb-bk-penuh 1.8s ease-in-out 3}
  @keyframes kb-bk-penuh{50%{filter:brightness(1.25);box-shadow:0 0 10px var(--kb-acc)}}
  .kb-auto .kb-bk-waktu{opacity:0}
  .kb-bk-nav.siap{background:var(--kb-acc);animation:kb-bk-siap 1.8s ease-out 3}
  @keyframes kb-bk-siap{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--kb-acc) 55%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
  .kb-auto .kb-bk-nav.siap{animation:none}
  .kb-reader ::highlight(kb-kata){background-color:rgba(37,99,235,.17);text-decoration:underline 2px rgba(37,99,235,.75);text-underline-offset:4px}
  .kb-reader[data-tema="sepia"] ::highlight(kb-kata){background-color:rgba(154,91,19,.17);text-decoration:underline 2px rgba(154,91,19,.8);text-underline-offset:4px}
  .kb-reader[data-tema="gelap"] ::highlight(kb-kata){background-color:rgba(96,165,250,.22);text-decoration:underline 2px rgba(96,165,250,.85);text-underline-offset:4px}
  .kb-bk-tip{position:absolute;z-index:30;width:min(300px,80vw);padding:13px 34px 13px 15px;border-radius:16px;background:var(--kb-acc);color:#fff;font-size:12.5px;line-height:1.5;box-shadow:0 18px 40px -14px rgba(0,0,0,.45);animation:kb-bk-tip-in .45s cubic-bezier(.2,1.4,.4,1) both,kb-bk-tip-apung 2.6s 0.5s ease-in-out 4}
  .kb-bk-tip b{display:block;font-size:14px;font-weight:800;margin-bottom:3px}
  .kb-bk-tip::after{content:'';position:absolute;left:26px;bottom:-7px;width:14px;height:14px;background:inherit;transform:rotate(45deg);border-radius:0 0 3px 0}
  .kb-bk-tip-x{position:absolute;right:6px;top:5px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:#fff;opacity:.8;font-size:18px;line-height:1;cursor:pointer}
  .kb-bk-tip-x:hover{opacity:1;background:rgba(255,255,255,.15)}
  .kb-bk-tip.tutup{animation:kb-bk-tip-out .2s ease forwards}
  @keyframes kb-bk-tip-in{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}
  @keyframes kb-bk-tip-apung{50%{transform:translateY(-4px)}}
  @keyframes kb-bk-tip-out{to{opacity:0;transform:translateY(6px) scale(.96)}}
  [data-kb="play"].kb-tip-sorot{box-shadow:0 0 0 2px var(--kb-acc);animation:kb-bk-siap 1.6s ease-out 4}
  @media (prefers-reduced-motion:reduce){.kb-bk-tip,.kb-bk-waktu.penuh>i,.kb-bk-nav.siap,[data-kb="play"].kb-tip-sorot{animation:none!important}}
  `;
  function bk2Css() {
    if (document.getElementById('kb-bk2-css')) return;
    const st = document.createElement('style'); st.id = 'kb-bk2-css'; st.textContent = BK2_CSS; document.head.appendChild(st);
  }
  /** Slider waktu baca (tanpa angka): penuh setelah semua kata di 2 halaman ini terbaca sesuai kecepatan kata/menit. */
  function bkWaktu(langsung) {
    const bk = R && R.bk; if (!bk || !bk.aktif || !bk.awal) return;
    bk2Css();
    const el = bk.buku.querySelector('.kb-bk-waktu'); if (!el) return;
    const a = bkAwal(bk.s), z = bkAkhir(bk.s);
    const p = z - a < 1 ? 1 : Math.max(0, Math.min(1, (bk.ptr - a) / (z - a)));
    const isi = el.firstElementChild, lalu = bk.waktuLalu == null ? -1 : bk.waktuLalu;
    if (langsung || p < lalu - 0.02) { isi.style.transition = 'none'; isi.style.transform = `scaleX(${p})`; void isi.offsetWidth; isi.style.transition = ''; }
    else isi.style.transform = `scaleX(${p})`;
    bk.waktuLalu = p;
    const cukup = z - a < 1 || bk.ptr >= z - 0.5;
    const penuh = cukup && bk.s < bk.nS - 1;
    el.classList.toggle('penuh', cukup);
    const nx = bk.meja.querySelector('.kb-bk-nav.sesudah');
    if (nx) {
      nx.classList.toggle('siap', penuh);
      const kunci = bk.satu && !cukup && !bkBebas() && bk.s < bk.nS - 1;
      nx.classList.toggle('kunci', kunci);
      nx.setAttribute('aria-disabled', kunci ? 'true' : 'false');
      nx.title = kunci ? 'Selesaikan halaman ini dulu' : 'Halaman berikutnya (→)';
    }
  }

  /* --- penunjuk kata saat Play (CSS Custom Highlight: teks tidak diubah, tata letak tidak bergeser) --- */
  const bkKataCache = new WeakMap();
  function bkKataBlok(el) {
    let d = bkKataCache.get(el);
    if (d) return d;
    d = [];
    const jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const pola = /[\p{L}\p{N}][\p{L}\p{N}\p{M}'’\-]*/gu;
    for (let n = jalan.nextNode(); n; n = jalan.nextNode()) {
      pola.lastIndex = 0; let m;
      while ((m = pola.exec(n.nodeValue))) d.push([n, m.index, m.index + m[0].length]);
    }
    bkKataCache.set(el, d);
    return d;
  }
  function bkPenunjukHapus() {
    try { if (window.CSS && CSS.highlights) CSS.highlights.delete('kb-kata'); } catch (e) {}
    if (R) R.bkKataAkhir = null;
  }
  function bkPenunjuk() {
    if (!R || !R.bk || !R.bk.aktif || !R.auto || R.tts || R.pref.penunjuk === false) return;
    if (!(window.CSS && CSS.highlights && window.Highlight)) return;
    bk2Css();
    const pos = R.bk.ptr;
    const t = R.elBlok.find(({ b }) => b.kata > 0 && pos >= b.kataAwal && pos < b.kataAwal + b.kata)
      || R.elBlok.find(({ b }) => b.kata > 0 && b.kataAwal >= pos);
    if (!t) return bkPenunjukHapus();
    const kata = bkKataBlok(t.el); if (!kata.length) return;
    const j = Math.max(0, Math.min(kata.length - 1, Math.floor(Math.max(0, pos - t.b.kataAwal) * kata.length / t.b.kata)));
    const kunci = t.b.kataAwal + ':' + j;
    if (R.bkKataAkhir === kunci) return;
    R.bkKataAkhir = kunci;
    try {
      const [n, a, z] = kata[j], rg = document.createRange();
      rg.setStart(n, a); rg.setEnd(n, z);
      CSS.highlights.set('kb-kata', new Highlight(rg));
    } catch (e) {}
  }

  /* --- ajakan "klik Play" di awal membuka buku (mode buku) --- */
  function bkTip() {
    if (!R || !R.bk || !R.bk.aktif || R.auto || R.bkTip) return;
    bk2Css();
    const tip = document.createElement('div');
    tip.className = 'kb-bk-tip'; tip.setAttribute('role', 'note');
    tip.innerHTML = `<button type="button" class="kb-bk-tip-x" aria-label="Tutup">×</button>
      <b><i class="fa-solid fa-play"></i>&nbsp; Klik Play untuk mulai membaca</b>
      Atur kecepatan baca dengan penggeser <i class="fa-solid fa-gauge"></i> sesuai kemampuan baca Anda. Kata yang sedang dibaca akan ditandai dan halaman berbalik sendiri.`;
    tip.querySelector('.kb-bk-tip-x').addEventListener('click', (e) => { e.stopPropagation(); bkTipTutup(); });
    R.el.appendChild(tip); R.bkTip = tip;
    const play = R.el.querySelector('[data-kb="play"]'); if (play) play.classList.add('kb-tip-sorot');
    bkTipLetak();
  }
  function bkTipLetak() {
    const tip = R && R.bkTip, play = R && R.el.querySelector('[data-kb="play"]');
    if (!tip || !play) return;
    const re = R.el.getBoundingClientRect(), rp = play.getBoundingClientRect();
    tip.style.left = Math.max(8, rp.left - re.left) + 'px';
    tip.style.bottom = (re.bottom - rp.top + 14) + 'px';
  }
  function bkTipTutup() {
    if (!R || !R.bkTip) return;
    const tip = R.bkTip; R.bkTip = null;
    const play = R.el.querySelector('[data-kb="play"]'); if (play) play.classList.remove('kb-tip-sorot');
    tip.classList.add('tutup'); setTimeout(() => tip.remove(), 220);
  }

  /* ===================== KUIS AKHIR BUKU ===================== */
  // Soal ditulis di postingan (blok > [!kuis]). Database hanya menyimpan skor (sql-kuis-buku.sql).
  const KUIS_CSS = `
  .kq-latar{position:absolute;inset:0;z-index:20;background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;animation:kq-fade .25s ease}
  .kq-kartu{position:relative;width:min(460px,100%);max-height:calc(100% - 16px);overflow:auto;background:#fff;color:#1e293b;border-radius:22px;padding:22px 20px 18px;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);animation:kq-naik .45s cubic-bezier(.2,1.4,.4,1)}
  .kb-reader[data-tema="gelap"] .kq-kartu{background:#1e293b;color:#e2e8f0}
  .kq-x{position:absolute;right:10px;top:8px;width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:#94a3b8;font-size:22px;line-height:1;cursor:pointer;z-index:3}
  .kq-hero{text-align:center}
  .kq-emoji{font-size:56px;line-height:1;margin:4px 0 10px}
  .kq-pop{animation:kq-pop .7s cubic-bezier(.2,1.6,.4,1) both}
  .kq-hero h3{font-size:22px;font-weight:900;margin:0}
  .kq-hero p{margin:6px 0 0;color:#64748b;font-size:14px;line-height:1.5}
  .kq-ringkas{margin-top:12px;font-size:11px;color:#64748b;background:rgba(100,116,139,.1);border-radius:10px;padding:8px 10px;line-height:1.5}
  .kq-teks{text-align:center;font-size:14px;line-height:1.5;margin:14px 0 0}
  .kq-aksi{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}
  .kq-tombol{flex:1;min-width:140px;height:46px;border-radius:14px;border:1.5px solid rgba(100,116,139,.3);background:transparent;color:inherit;font-weight:800;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:transform .15s,opacity .2s}
  .kq-tombol:active:not(:disabled){transform:scale(.96)}
  .kq-tombol.utama{background:linear-gradient(135deg,#2563eb,#7c3aed);border-color:transparent;color:#fff;box-shadow:0 10px 20px -10px #4f46e5}
  .kq-tombol:disabled{opacity:.35;cursor:default}
  .kq-link{display:block;margin:12px auto 0;background:none;border:0;color:#94a3b8;font-weight:700;font-size:12px;cursor:pointer;text-decoration:underline}
  .kq-kepala{display:flex;align-items:center;gap:10px;margin:0 34px 14px 0}
  .kq-label{font-size:11px;font-weight:800;color:#7c3aed;text-transform:uppercase;letter-spacing:.06em;flex:1}
  .kq-titik{display:flex;gap:6px}
  .kq-titik i{width:9px;height:9px;border-radius:50%;background:rgba(100,116,139,.25);transition:all .3s}
  .kq-titik i.n{background:#7c3aed;transform:scale(1.3)}.kq-titik i.b{background:#22c55e}.kq-titik i.s{background:#ef4444}
  .kq-info{font-size:11px;background:#fef3c7;color:#92400e;border-radius:10px;padding:7px 10px;margin-bottom:12px}
  .kq-soal{font-size:17px;font-weight:800;line-height:1.45;margin-bottom:14px}
  .kq-masuk{animation:kq-geser .4s ease both}
  .kq-daftar{display:flex;flex-direction:column;gap:9px}
  .kq-o{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:12px 12px 12px 12px;border-radius:14px;border:1.5px solid rgba(100,116,139,.25);background:rgba(100,116,139,.06);color:inherit;font:inherit;font-size:14px;font-weight:600;line-height:1.4;cursor:pointer;animation:kq-muncul .45s cubic-bezier(.2,1.4,.4,1) both;transition:transform .15s,border-color .2s,opacity .35s}
  .kq-o:hover:not(:disabled){border-color:#a78bfa;transform:translateY(-1px)}
  .kq-o:active:not(:disabled){transform:scale(.98)}
  .kq-o:disabled{cursor:default}
  .kq-isi{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(124,58,237,.12);transition:width .75s cubic-bezier(.2,1,.3,1)}
  .kq-o > span:not(.kq-isi){position:relative}
  .kq-huruf{width:26px;height:26px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;border:1.5px solid rgba(100,116,139,.35);color:#64748b;transition:all .3s}
  .kq-t{flex:1}
  .kq-ikon{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;transform:scale(0)}
  .kq-o.dipilih .kq-isi{width:100%}
  .kq-o.benar{border-color:#22c55e}.kq-o.benar .kq-isi{background:rgba(34,197,94,.2)}
  .kq-o.benar .kq-huruf{background:#22c55e;border-color:#22c55e;color:#fff}
  .kq-o.benar .kq-ikon{background:#22c55e;animation:kq-pop .5s .3s cubic-bezier(.2,1.8,.4,1) forwards}
  .kq-o.salah{border-color:#ef4444}.kq-o.salah .kq-isi{background:rgba(239,68,68,.18)}
  .kq-o.salah .kq-huruf{background:#ef4444;border-color:#ef4444;color:#fff}
  .kq-o.salah .kq-ikon{background:#ef4444;animation:kq-pop .5s .3s cubic-bezier(.2,1.8,.4,1) forwards}
  .kq-o.goyang{animation:kq-goyang .55s cubic-bezier(.36,.07,.19,.97) both}
  .kq-o.kunci{border-color:#22c55e;border-style:dashed;opacity:1}
  .kq-o.redup{opacity:.45}
  .kq-jelas{margin-top:12px;font-size:13px;line-height:1.55;padding:10px 12px;border-radius:12px;background:rgba(34,197,94,.12);color:#15803d;animation:kq-geser .35s ease both}
  .kq-jelas.salah{background:rgba(239,68,68,.1);color:#dc2626}
  .kq-skor{font-size:48px;font-weight:900;line-height:1.1;margin:6px 0 0;background:linear-gradient(135deg,#2563eb,#7c3aed);-webkit-background-clip:text;background-clip:text;color:transparent}
  .kq-gagal .kq-skor{background:linear-gradient(135deg,#f97316,#ef4444);-webkit-background-clip:text;background-clip:text}
  .kq-konfeti{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
  .kb-kuis-akhir{margin:2.5em 0 1em;padding:24px 18px 26px;border-radius:22px;text-align:center;background:linear-gradient(135deg,rgba(37,99,235,.1),rgba(124,58,237,.15));border:1.5px solid rgba(124,58,237,.35);opacity:0;visibility:hidden;transform:translateY(26px) scale(.95);transition:opacity .5s,transform .65s cubic-bezier(.2,1.4,.4,1),visibility 0s .65s}
  .kb-kuis-akhir.muncul{opacity:1;visibility:visible;transform:none;transition:opacity .5s,transform .65s cubic-bezier(.2,1.4,.4,1)}
  .kb-kuis-akhir .kq-ak-emoji{font-size:46px;line-height:1}
  .kb-kuis-akhir.muncul .kq-ak-emoji{animation:kq-pop .7s .2s cubic-bezier(.2,1.6,.4,1) both}
  .kb-kuis-akhir h4{margin:10px 0 4px;font-size:1.2em;font-weight:900;line-height:1.3}
  .kb-kuis-akhir p{margin:0 0 18px;color:var(--kb-mute);font-size:.82em;line-height:1.5}
  .kq-ak-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:min(100%,380px);height:64px;border:0;border-radius:20px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-family:inherit;font-size:19px;font-weight:900;cursor:pointer;box-shadow:0 14px 28px -12px #4f46e5;transition:filter .2s}
  .kq-ak-btn:hover{filter:brightness(1.1)}
  .kb-kuis-akhir.muncul .kq-ak-btn{animation:kq-denyut 1.66s ease-out .9s 3}   /* 1.0.27: berdenyut ±5 detik lalu diam (hemat baterai) */
  .kb-sesi.kuis{color:#b45309}
  .kb-sesi.terpakai{color:#92400e;background:#fffbeb}
  .kb-sesi.terpakai b{color:#b45309}
  .kb-sesi .kb-kuis-btn{height:26px;margin-left:6px;padding:0 10px;font-size:11px}
  @keyframes kq-fade{from{opacity:0}}
  @keyframes kq-denyut{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(124,58,237,.55),0 14px 28px -12px #4f46e5}45%{transform:scale(1.045)}70%{box-shadow:0 0 0 20px rgba(124,58,237,0),0 14px 28px -12px #4f46e5}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(124,58,237,0),0 14px 28px -12px #4f46e5}}
  @keyframes kq-naik{from{opacity:0;transform:translateY(30px) scale(.94)}}
  @keyframes kq-pop{0%{transform:scale(0) rotate(-20deg)}100%{transform:scale(1) rotate(0)}}
  @keyframes kq-muncul{from{opacity:0;transform:translateY(12px) scale(.96)}}
  @keyframes kq-geser{from{opacity:0;transform:translateX(18px)}}
  @keyframes kq-goyang{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-8px)}40%,60%{transform:translateX(8px)}}
  @media (prefers-reduced-motion:reduce){.kb-kuis-akhir,.kb-kuis-akhir *,.kq-latar,.kq-latar *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
  `;
  let K = null;   // kuis yang sedang terbuka

  function gayaKuis() {
    if (document.getElementById('kb-kuis-css')) return;
    const s = document.createElement('style'); s.id = 'kb-kuis-css'; s.textContent = KUIS_CSS; document.head.appendChild(s);
  }
  const kuisWajib = () => !!(S.status && S.status.kuis_wajib) && wajib();
  const minBenar = (jml) => Math.max(1, Math.ceil(jml * ((S.status && S.status.kuis_min_persen) || 60) / 100));
  function acak(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /** resmi = skor dicatat untuk klaim · latihan / pratinjau = tidak dicatat · tolak = belum boleh. */
  function modeKuis() {
    if (O.isAdmin) return { mode: 'pratinjau' };
    const md = modeKuisKlaim();
    if (md.mode === 'resmi' || !S.urutSiap || kuisBukuLulus(R.id)) return md;
    if (bacaTuntas(R.id)) return { mode: 'buku', info: 'Skor dicatat. Lulus = buku ini selesai' + (S.urut ? ' dan buku berikutnya di label ini terbuka.' : '.') };
    if (md.mode === 'latihan' && !md.info) return { mode: 'latihan', info: 'Latihan: skor belum dicatat karena buku ini belum selesai dibaca dengan tenang sampai akhir.' };
    return md;
  }
  function modeKuisKlaim() {
    if (!wajib()) return { mode: 'latihan' };
    const s = S.status && S.status.sesi;
    const siap = s && (s.status === 'selesai' || s.status === 'kuis');
    if (!siap) return kuisWajib() ? { tolak: 'Kuis terbuka setelah target baca terpenuhi. Lanjutkan membaca dulu ya 📖' } : { mode: 'latihan', info: 'Latihan: skor belum dicatat karena target baca belum terpenuhi.' };
    if (s.kuis_status) return { mode: 'latihan', info: 'Kuis untuk klaim berikutnya sudah ' + (s.kuis_status === 'lulus' ? 'lulus' : 'selesai') + '. Ini hanya latihan.' };
    if (s.buku_id !== R.id) {
      const pesan = `Kuis yang dihitung adalah kuis buku "${s.buku_judul || '-'}" (buku terakhir yang Anda baca saat target terpenuhi).`;
      return kuisWajib() ? { tolak: pesan } : { mode: 'latihan', info: pesan + ' Ini hanya latihan.' };
    }
    return { mode: 'resmi' };
  }

  function overlayKuis() {
    gayaKuis();
    tutupKuis();
    if (R.auto) setAuto(false);
    const el = document.createElement('div');
    el.className = 'kq-latar';
    el.innerHTML = '<div class="kq-kartu" role="dialog" aria-modal="true"></div><canvas class="kq-konfeti"></canvas>';
    el.addEventListener('click', (e) => e.stopPropagation());   // jangan diteruskan ke tombol-tombol pembaca
    R.el.appendChild(el);
    K = { el, kartu: el.querySelector('.kq-kartu'), cv: el.querySelector('canvas'), partikel: [] };
    K.kartu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-q]');
      if (!b || b.disabled || !K) return;
      const q = b.dataset.q;
      if (q === 'tutup') tutupKuis();
      else if (q === 'mulai') mulaiKuis();
      else if (q === 'ulang') ulangiPelajaran();
      else if (q === 'opsi') jawabKuis(+b.dataset.o);
      else if (q === 'lanjut') lanjutKuis();
      else if (q === 'kirim') kirimSkor();
      else if (q === 'keluar') tutupPembaca();
      else if (q === 'ulangbaca') ulangiBacaCepat();
    });
    return K;
  }
  function isiKartu(html, kelas) {
    if (!K) return;
    K.kartu.className = 'kq-kartu' + (kelas ? ' ' + kelas : '');
    K.kartu.innerHTML = '<button type="button" class="kq-x" data-q="tutup" title="Tutup" aria-label="Tutup">×</button>' + html;
    K.kartu.scrollTop = 0;
  }
  function tutupKuis() {
    if (!K) return;
    cancelAnimationFrame(K.rafK);
    K.el.remove();
    K = null;
  }

  /** Dipanggil sekali saat target baca baru saja terpenuhi (buku sedang terbuka). */
  async function setelahTargetTercapai() {
    if (!R || O.isAdmin) return;
    const adaKuis = R.buku.kuis && R.buku.kuis.length;
    const s = S.status && S.status.sesi;
    if (!adaKuis && s && s.status === 'kuis' && s.buku_id === R.id) {   // buku tanpa kuis: langsung lolos
      try { await rpc('kl_kuis_kirim', { p_buku_id: R.id, p_jumlah: 0, p_benar: 0 }); await muatStatus(); segarkanStatusKartu(); renderSesi(); } catch (e) {}
    }
    layarSelamat(!!adaKuis);
  }

  function layarSelamat(adaKuis) {
    const k = overlayKuis();
    const s = (S.status && S.status.sesi) || {};
    const jml = adaKuis ? R.buku.kuis.length : 0, wjb = kuisWajib();
    isiKartu(`
      <div class="kq-hero"><div class="kq-emoji kq-pop">🎉</div><h3>Selamat!</h3><p>Anda telah menyelesaikan target baca.</p>
        ${s.ringkasan ? `<div class="kq-ringkas">${esc(s.ringkasan)}</div>` : ''}</div>
      ${adaKuis
        ? `<p class="kq-teks">${wjb ? `Kerjakan kuis singkat <b>${jml} soal</b> untuk membuka klaim tema.<br>Minimal <b>${minBenar(jml)} jawaban benar</b>.` : `Uji pemahaman Anda dengan kuis singkat <b>${jml} soal</b>.`}</p>
           <div class="kq-aksi"><button type="button" class="kq-tombol" data-q="ulang"><i class="fa-solid fa-rotate-left"></i> Ulangi Pelajaran</button><button type="button" class="kq-tombol utama" data-q="mulai"><i class="fa-solid fa-play"></i> Kerjakan Kuis</button></div>
           ${wjb ? '' : '<button type="button" class="kq-link" data-q="tutup">Nanti saja</button>'}`
        : `<p class="kq-teks">Klaim tema sudah terbuka. Semoga ilmunya berkah 🤲</p>
           <div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="tutup">Tutup</button></div>`}`);
    konfeti(80);
    return k;
  }

  /** Tombol "Kerjakan kuis" (di akhir buku, bilah sesi, atau daftar buku). */
  async function bukaKuis() {
    if (!R) return;
    if (!O.isAdmin && wajib()) await muatStatus();
    if (R) await muatPosisiBuku(R.id);
    if (!R) return;
    const md = modeKuis();
    if (md.tolak) { toast(md.tolak, 'peringatan', 5000); return; }
    if (!R.buku.kuis || !R.buku.kuis.length) {
      if (md.mode === 'resmi') { await setelahTargetTercapai(); return; }
      toast('Buku ini tidak memiliki kuis.', '', 3000);
      return;
    }
    overlayKuis();
    mulaiKuis();
  }
  function kuisDariTombol() {
    const s = S.status && S.status.sesi;
    if (!O.isAdmin && wajib() && s && s.status === 'kuis' && s.buku_id && s.buku_id !== R.id) { bukaBuku(s.buku_id).then(() => bukaKuis()); return; }
    bukaKuis();
  }

  async function mulaiKuis() {
    if (!R) return;
    const md = modeKuis();
    if (md.tolak) { tutupKuis(); toast(md.tolak, 'peringatan', 5000); return; }
    if (!K) overlayKuis();
    K.mode = md.mode; K.info = md.info || '';
    K.sisa = null;
    if (md.mode === 'resmi') {   // setiap mulai = 1 kesempatan (dicatat database)
      isiKartu('<div class="kq-hero"><div class="kq-emoji kq-pop">📝</div><p>Menyiapkan kuis…</p></div>');
      try {
        const r = await rpc('kl_kuis_mulai', { p_buku_id: R.id });
        if (!K) return;
        if (!r || r.ok === false) throw new Error((r && r.pesan) || 'Kuis gagal dimulai.');
        if (r.ulang_baca) { await muatStatus(); R.sesi = null; segarkanStatusKartu(); renderSesi(); return tampilHasil({ lulus: false, ulang_baca: true, kata_awal: r.kata_awal, tanpaSkor: true }); }
        if (r.sudah) { await muatStatus(); K.mode = 'latihan'; K.info = 'Kuis untuk klaim berikutnya sudah lulus. Ini hanya latihan.'; }
        K.sisa = r.sisa_coba;
      } catch (e) {
        if (!K) return;
        isiKartu(`<div class="kq-hero"><div class="kq-emoji">⚠️</div><h3>Kuis belum bisa dimulai</h3><p>${esc(e.message || String(e))}</p></div><div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="mulai">Coba lagi</button></div>`);
        return;
      }
    }
    K.soal = R.buku.kuis.map((q) => {
      const urut = acak(q.opsi.map((_, i) => i));   // urutan pilihan diacak setiap percobaan
      return { soal: q.soal, opsi: urut.map((i) => q.opsi[i]), benar: urut.indexOf(q.benar), jelas: q.jelas };
    });
    K.idx = 0; K.skor = 0; K.hasil = [];
    if (K.mode === 'resmi' && K.sisa != null) K.info = K.sisa > 0 ? `Sisa kesempatan setelah ini: ${K.sisa}x. Menutup kuis di tengah jalan tetap terhitung.` : 'Ini kesempatan terakhir Anda. Menutup kuis di tengah jalan tetap terhitung.';
    tampilSoal();
  }

  function tampilSoal() {
    const q = K.soal[K.idx], n = K.soal.length;
    K.terjawab = false;
    const label = K.mode === 'resmi' || K.mode === 'buku' ? 'Kuis' : K.mode === 'pratinjau' ? 'Pratinjau kuis' : 'Latihan kuis';
    isiKartu(`
      <div class="kq-kepala"><span class="kq-label">${label} · Soal ${K.idx + 1}/${n}</span>
        <div class="kq-titik">${K.soal.map((_, i) => `<i class="${i < K.idx ? (K.hasil[i] ? 'b' : 's') : i === K.idx ? 'n' : ''}"></i>`).join('')}</div></div>
      ${K.info && K.idx === 0 ? `<div class="kq-info">${esc(K.info)}</div>` : ''}
      <div class="kq-soal kq-masuk">${q.soal}</div>
      <div class="kq-daftar">${q.opsi.map((o, i) => `<button type="button" class="kq-o" data-q="opsi" data-o="${i}" style="animation-delay:${90 + i * 70}ms"><span class="kq-isi"></span><span class="kq-huruf">${'ABCDEFGHIJ'[i] || i + 1}</span><span class="kq-t">${o}</span><span class="kq-ikon"></span></button>`).join('')}</div>
      <div class="kq-jelas" hidden></div>
      <div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="lanjut" disabled>${K.idx + 1 < n ? 'Lanjut <i class="fa-solid fa-arrow-right"></i>' : 'Lihat hasil <i class="fa-solid fa-flag-checkered"></i>'}</button></div>`);
  }

  function jawabKuis(i) {
    if (!K || K.terjawab) return;
    K.terjawab = true;
    const q = K.soal[K.idx], benar = i === q.benar;
    K.hasil[K.idx] = benar;
    if (benar) K.skor++;
    const tombol = [...K.kartu.querySelectorAll('.kq-o')];
    tombol.forEach((b, j) => {
      b.disabled = true;
      b.style.animationDelay = '0ms';
      if (j === i) b.classList.add('dipilih', benar ? 'benar' : 'salah');
      else if (K.mode === 'pratinjau' && !benar && j === q.benar) b.classList.add('kunci');
      else b.classList.add('redup');
    });
    const b = tombol[i];
    b.querySelector('.kq-ikon').innerHTML = `<i class="fa-solid ${benar ? 'fa-check' : 'fa-xmark'}"></i>`;
    const titik = K.kartu.querySelectorAll('.kq-titik i')[K.idx];
    if (titik) titik.className = benar ? 'b' : 's';
    if (benar) {
      setTimeout(() => konfeti(70, b), 250);
    } else {
      b.classList.remove('goyang'); void b.offsetWidth; b.classList.add('goyang');
      try { if (navigator.vibrate) navigator.vibrate([90, 50, 90]); } catch (e) {}
    }
    const j = K.kartu.querySelector('.kq-jelas');
    if (benar) {
      if (q.jelas) { j.hidden = false; j.innerHTML = '<b>💡 Benar!</b> ' + q.jelas; }
      else { j.hidden = false; j.innerHTML = '<b>✨ Benar!</b> Masya Allah, mantap.'; }
    } else {
      j.hidden = false; j.className = 'kq-jelas salah';
      j.innerHTML = K.mode === 'pratinjau' ? '<b>Belum tepat.</b> Jawaban benar ditandai garis hijau.' + (q.jelas ? ' ' + q.jelas : '') : '<b>Belum tepat.</b> Tetap semangat! 💪';
    }
    K.kartu.querySelector('[data-q="lanjut"]').disabled = false;
  }

  function lanjutKuis() {
    if (!K) return;
    K.idx++;
    if (K.idx < K.soal.length) tampilSoal(); else kirimSkor();
  }

  async function kirimSkor() {
    if (!K) return;
    const n = K.soal.length, skor = K.skor;
    let h = { lulus: skor >= minBenar(n), benar: skor, jumlah: n, min_benar: minBenar(n) };
    if (K.mode === 'resmi') {
      isiKartu('<div class="kq-hero"><div class="kq-emoji kq-pop">⏳</div><p>Menyimpan skor…</p></div>');
      try {
        const r = await rpc('kl_kuis_kirim', { p_buku_id: R.id, p_jumlah: n, p_benar: skor });
        if (!K) return;
        if (!r || r.ok === false) throw new Error((r && r.pesan) || 'Skor gagal disimpan.');
        h = Object.assign(h, r);
      } catch (e) {
        if (!K) return;
        isiKartu(`<div class="kq-hero"><div class="kq-emoji">⚠️</div><h3>Skor belum tersimpan</h3><p>${esc(e.message || String(e))}</p></div><div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="kirim">Kirim ulang skor</button></div>`);
        return;
      }
      await muatStatus();
      if (h.ulang_baca) R.sesi = null;
      segarkanStatusKartu(); renderSesi();
      if (h.lulus && R) await muatPosisiBuku(R.id);   // lulus kuis klaim = lulus kuis buku ini juga
      if (!K) return;
    }
    if (K.mode === 'buku') {   // kuis per buku (baca berurutan): hanya skor yang disimpan
      isiKartu('<div class="kq-hero"><div class="kq-emoji kq-pop">⏳</div><p>Menyimpan skor…</p></div>');
      try {
        const r = await rpc('kl_kuis_buku', { p_buku_id: R.id, p_jumlah: n, p_benar: skor });
        if (!K) return;
        if (!r || r.ok === false) throw new Error((r && r.pesan) || 'Skor gagal disimpan.');
        h = Object.assign(h, r);
      } catch (e) {
        if (!K) return;
        isiKartu(`<div class="kq-hero"><div class="kq-emoji">⚠️</div><h3>Skor belum tersimpan</h3><p>${esc(e.message || String(e))}</p></div><div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="kirim">Kirim ulang skor</button></div>`);
        return;
      }
      if (R) await muatPosisiBuku(R.id);
      if (!K) return;
    }
    tampilHasil(h);
  }

  function tampilHasil(h) {
    if (!K) return;
    const resmi = K.mode === 'resmi', wjb = kuisWajib();
    const skor = h.tanpaSkor ? '' : `<div class="kq-skor">${h.benar}/${h.jumlah}</div>`;
    if (h.lulus) {
      const pesan = resmi ? (wjb ? 'Klaim tema sudah terbuka. Barakallahu fiikum!' : 'Skor tersimpan. Barakallahu fiikum!') : K.mode === 'buku' ? (S.urut ? 'Buku ini selesai ✓ Buku berikutnya di label ini sudah terbuka 🔓' : 'Buku ini selesai ✓ Barakallahu fiikum!') : K.mode === 'pratinjau' ? 'Pratinjau selesai (tidak disimpan).' : 'Latihan selesai (tidak dicatat).';
      isiKartu(`<div class="kq-hero"><div class="kq-emoji kq-pop">${h.benar === h.jumlah ? '🏆' : '🎉'}</div><h3>${h.benar === h.jumlah ? 'Sempurna!' : 'Lulus!'}</h3>${skor}<p>${pesan}</p></div>
        <div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="tutup">Selesai</button></div>`);
      konfeti(170);
      return;
    }
    K.kataAwal = h.kata_awal;
    if (h.ulang_baca) {
      isiKartu(`<div class="kq-hero"><div class="kq-emoji kq-pop">📖</div><h3>Kesempatan kuis habis</h3>${skor}
          <p>${h.tanpaSkor ? '' : `Minimal ${h.min_benar} benar. `}Silakan baca ulang bagian ini sampai target terpenuhi, lalu kerjakan kuisnya lagi. Semangat! 💪</p></div>
        <div class="kq-aksi"><button type="button" class="kq-tombol utama" data-q="ulang"><i class="fa-solid fa-rotate-left"></i> Ulangi Pelajaran</button></div>`, 'kq-gagal');
      return;
    }
    const sisa = h.sisa_coba != null ? `<br>Sisa kesempatan: <b>${h.sisa_coba}x</b>` : '';
    isiKartu(`<div class="kq-hero"><div class="kq-emoji kq-pop">💪</div><h3>Belum lulus</h3>${skor}
        <p>${resmi || K.mode !== 'pratinjau' ? `Minimal <b>${h.min_benar} benar</b>.` : ''}${resmi ? sisa : ''}<br>Coba ulangi pelajarannya agar lebih paham, atau coba lagi.</p></div>
      <div class="kq-aksi"><button type="button" class="kq-tombol" data-q="ulang"><i class="fa-solid fa-rotate-left"></i> Ulangi Pelajaran</button><button type="button" class="kq-tombol utama" data-q="mulai"><i class="fa-solid fa-rotate-right"></i> Coba Lagi</button></div>`, 'kq-gagal');
  }

  function ulangiPelajaran() {
    if (!R) return;
    const s = S.status && S.status.sesi, g = S.status && S.status.gagal_kuis;
    let pos = K && K.kataAwal != null ? K.kataAwal
      : s && s.buku_id === R.id && s.buku_kata_awal != null ? s.buku_kata_awal
      : g && g.buku_id === R.id ? g.kata_awal : 0;
    tutupKuis();
    lompatKe(Math.max(0, pos || 0), true);
    toast('Silakan baca ulang dengan tenang 📖', '', 3000);
  }

  /* ---------- kartu kuis di ujung buku ---------- */
  function cekUjungKuis() {
    if (!R || R.kuisMuncul) return;
    const box = R.el.querySelector('[data-kb-akhir]'), isi = R.isi;
    if (!box || (R.bk && R.bk.aktif ? bkK() * R.bk.s + bkK() - 1 < R.bk.halKuis : isi.scrollTop + isi.clientHeight < isi.scrollHeight - 40)) return;
    R.kuisMuncul = true;
    box.classList.add('muncul');
  }

  /* ---------- konfirmasi saat menekan tombol kembali ---------- */
  function tandaiCepat(pos) {
    if (!R) return;
    R.cepat = true;
    pos = Math.max(0, pos || 0);
    if (R.titikCepat == null || pos < R.titikCepat) R.titikCepat = pos;
  }
  /** null = boleh langsung keluar · 'kuis' = target terpenuhi tapi kuis belum · 'cepat' = ada bacaan terlalu cepat / sampai ujung tapi target belum */
  function alasanBelumTuntas() {
    if (!R || O.isAdmin) return null;
    const adaKuis = R.buku.kuis && R.buku.kuis.length;
    if (S.urutSiap) {   // status buku ini sendiri (baca berurutan)
      const p = S.posisi[R.id];
      if (bacaTuntas(R.id)) { if (adaKuis && !kuisBukuLulus(R.id)) return 'kuis'; }
      else if (R.cepat || R.akhirTercapai || (p && p.akhir_at)) return 'cepat';
    }
    if (!wajib() || (S.status && S.status.hsi)) return null;
    const s = S.status && S.status.sesi;
    if (s && s.status === 'kuis') return adaKuis && s.buku_id === R.id ? 'kuis' : null;
    if ((s && s.status === 'selesai') || (R.sesi && R.sesi.status === 'selesai')) return null;
    return !S.urutSiap && (R.cepat || R.akhirTercapai) ? 'cepat' : null;
  }
  async function mintaTutup() {
    if (R && S.urutSiap && !O.isAdmin) await muatPosisiBuku(R.id);
    if (!R) return;
    const alasan = alasanBelumTuntas();
    if (!alasan) return tutupPembaca();
    overlayKuis();
    const kw = kuisWajib() && R.buku.kuis && R.buku.kuis.length;
    if (alasan === 'kuis') {
      isiKartu(`<div class="kq-hero"><div class="kq-emoji kq-pop">📝</div><h3>Yakin keluar dari buku ini?</h3>
          <p>${S.urutSiap && bacaTuntas(R.id) && !(S.status && S.status.sesi && S.status.sesi.status === 'kuis' && S.status.sesi.buku_id === R.id)
            ? `Bacaan buku ini sudah tuntas, tetapi <b>kuisnya belum dikerjakan</b>. Buku ini baru berstatus selesai${S.urut ? ' (dan buku berikutnya terbuka)' : ''} setelah lulus kuis (minimal ${minBenar(R.buku.kuis.length)} benar).`
            : `Target bacaan Anda sudah terpenuhi, tetapi <b>kuisnya belum dikerjakan</b>. Klaim tema baru terbuka setelah lulus kuis (minimal ${minBenar(R.buku.kuis.length)} benar).`}</p></div>
        <div class="kq-aksi"><button type="button" class="kq-tombol" data-q="keluar"><i class="fa-solid fa-arrow-right-from-bracket"></i> Keluar saja</button><button type="button" class="kq-tombol utama" data-q="mulai"><i class="fa-solid fa-play"></i> Siap, kerjakan kuis</button></div>`);
      return;
    }
    const s = R.sesi || (S.status && S.status.sesi) || {};
    const tgt = s.target_kata || (S.status && S.status.target_kata) || 1260;
    const pb = S.urutSiap ? (S.posisi[R.id] || {}) : null, totalBuku = R.buku.totalKata;
    isiKartu(`<div class="kq-hero"><div class="kq-emoji kq-pop">🤔</div><h3>Yakin keluar dari buku ini?</h3>
        <p>Anda <b>belum menyelesaikan target bacaan</b> buku ini karena ada bagian yang dibaca <b>terlalu cepat</b> sehingga tidak dihitung${kw ? ', dan <b>kuisnya belum dikerjakan</b>' : ''}.</p>
        <div class="kq-ringkas">${pb ? `Bacaan sah buku ini: <b>${angka(Math.min(pb.kata_sah || 0, totalBuku))} / ${angka(totalBuku)} kata</b> (perlu 90%)` : `Bacaan sah: <b>${angka(s.kata_sah || 0)} / ${angka(tgt)} kata</b>`}</div></div>
      <div class="kq-aksi"><button type="button" class="kq-tombol" data-q="keluar"><i class="fa-solid fa-arrow-right-from-bracket"></i> Keluar saja</button><button type="button" class="kq-tombol utama" data-q="ulangbaca"><i class="fa-solid fa-rotate-left"></i> Siap, saya ulangi lagi</button></div>`, 'kq-gagal');
  }
  function ulangiBacaCepat() {
    if (!R) return;
    const pb = S.urutSiap && S.posisi[R.id];
    const pos = pb ? Number(pb.kata_sah) || 0 : R.titikCepat != null ? R.titikCepat : 0;   // kembali ke batas bacaan sah
    tutupKuis();
    lompatKe(pos, true);
    toast('Silakan baca ulang dengan tenang dari bagian yang terlewat 📖', '', 3500);
  }

  /* konfeti ringan (canvas, tanpa pustaka luar) */
  function konfeti(jumlah, dari) {
    if (!K || !K.cv) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = K.cv, w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    let ox = w / 2, oy = h * 0.42;
    if (dari) { const a = dari.getBoundingClientRect(), b = cv.getBoundingClientRect(); ox = a.left - b.left + a.width / 2; oy = a.top - b.top + a.height / 2; }
    const warna = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#facc15'];
    for (let n = 0; n < jumlah; n++) {
      const sudut = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15, v = 5 + Math.random() * (dari ? 7 : 11);
      K.partikel.push({ x: ox, y: oy, vx: Math.cos(sudut) * v, vy: Math.sin(sudut) * v, r: 5 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        w: warna[(Math.random() * warna.length) | 0], kotak: Math.random() < 0.6, umur: 0 });
    }
    if (K.rafK) return;
    const P = K.partikel, kk = K;
    const langkah = () => {
      if (K !== kk) return;
      c.clearRect(0, 0, w, h);
      for (const p of P) {
        p.umur++; p.vy += 0.3; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        c.save(); c.globalAlpha = Math.max(0, 1 - p.umur / 140); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.w;
        if (p.kotak) c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { c.beginPath(); c.arc(0, 0, p.r / 2.4, 0, 7); c.fill(); }
        c.restore();
      }
      for (let i = P.length - 1; i >= 0; i--) if (P[i].umur > 140 || P[i].y > h + 30) P.splice(i, 1);
      if (P.length) kk.rafK = requestAnimationFrame(langkah); else { kk.rafK = 0; c.clearRect(0, 0, w, h); }
    };
    K.rafK = requestAnimationFrame(langkah);
  }


  /* ===================== PENCATATAN BACA ===================== */
  const wajib = () => !!(S.status && S.status.aktif && !O.isAdmin);
  const fokus = () => document.visibilityState === 'visible' && document.hasFocus();

  function jedaBaca(alasan) {
    if (!R || R.jeda) return;
    R.jeda = true;
    if (R.auto && alasan !== 'diam') setAuto(false);
    if (wajib()) toast(alasan === 'diam' ? 'Bacaan dijeda karena tidak ada aktivitas. Gulir lagi untuk melanjutkan.' : 'Bacaan dijeda karena Anda meninggalkan halaman. Waktu tidak fokus tidak dihitung.', 'peringatan', 4000);
  }
  async function detak() {
    if (!R) return;
    const diam = Date.now() - R.interaksi > 60000 && !R.auto && !(R.bk && R.bk.aktif && bkMasihMembaca());
    if (!fokus() || diam) { jedaBaca(diam ? 'diam' : 'fokus'); return; }
    if (R.jeda) { R.jeda = false; R.posKirim = posisiSekarang(); if (!O.isAdmin) catat(-1); return; }
    const pos = posisiSekarang();
    if (R.posKirim == null) { R.posKirim = pos; return; }
    const delta = Math.max(0, pos - R.posKirim);
    R.posKirim = pos;
    const batas = ((S.status && S.status.maks_wpm) || 300) / 12 + 15;
    if (delta > batas && wajib()) tandaiCepat(pos - delta);
    if (delta > batas && wajib()) kembalikanKeNormal(pos - delta);
    if (delta > 0 || R.akhirBelumTerkirim) catat(delta, pos);
  }
  /* terlalu cepat → layar dikembalikan ke baris terakhir yang dibaca normal + pop-up OK */
  function kembalikanKeNormal(titik) {
    if (!R) return;
    titik = Math.max(0, Math.round(titik || 0));
    if (!R.tts && !R.auto && posisiSekarang() > titik + 5) {
      lompatKe(titik, false);
      R.posKirim = titik;   // lompatan mundur ini bukan bacaan
      perbaruiPosisi();
      toast('Mohon baca perlahan 🙏 Anda dikembalikan ke baris terakhir yang dibaca dengan normal. Bagian yang dilewati terlalu cepat tidak dihitung.', 'peringatan', 3500);
    } else toast('Mohon baca perlahan 🙏 Bagian yang dilewati terlalu cepat tidak dihitung.', 'peringatan', 3500);
  }
  async function catat(delta, pos) {
    if (!R || O.isAdmin) return;
    pos = pos == null ? posisiSekarang() : pos;
    const bh = babHal(pos), total = R.buku.totalKata, id = R.id;
    const kategori = R.kategori === 'Umum' ? 'Umum' : 'KEKAL ' + R.kategori;
    const akhir = pos >= total - 3;
    try {
      const r = await rpc('kl_baca_catat', { p_buku_id: id, p_judul: R.judul, p_kategori: kategori, p_total_kata: total, p_kata_baru: delta, p_posisi: pos, p_bab: bh.bab, p_halaman: bh.hal, p_akhir_buku: akhir });
      if (!R || R.id !== id) return;
      R.akhirBelumTerkirim = false;
      const sebelum = R.sesi && R.sesi.status;
      R.sesi = r;
      const lama = S.posisi[id] || {};
      S.posisi[id] = Object.assign(lama, { buku_id: id, judul: R.judul, kategori, bab: bh.bab, halaman: bh.hal, kata_posisi: pos,
        persen: Math.max(Number(lama.persen) || 0, total ? Math.round(pos * 100 / total) : 0), updated_at: new Date().toISOString() });
      if (akhir) R.akhirTercapai = true;
      if (r && r.terlalu_cepat && wajib()) tandaiCepat(pos - delta);
      if (r && r.terlalu_cepat && wajib()) kembalikanKeNormal(pos - delta);
      if (r && r.status === 'selesai' && sebelum && sebelum !== 'selesai' && wajib()) {
        // modal "Selamat" + arahan kuis / ulangi pelajaran (menggantikan notifikasi singkat)
        muatStatus().then(() => { segarkanStatusKartu(); renderSesi(); if (R && R.id === id) setelahTargetTercapai(); });
      }
      renderSesi();
    } catch (e) {
      if (/KL_TERKUNCI/.test((e && e.message) || '')) {   // buku terkunci (urutan per label): bacaan tidak dihitung
        if (R && !R.kunciDiberitahu) { R.kunciDiberitahu = true; toast(String(e.message).replace(/^.*KL_TERKUNCI:\s*/, '🔒 ') + ' Bacaan di buku ini belum dihitung.', 'peringatan', 6000); }
        return;
      }
      if (akhir) R.akhirBelumTerkirim = true;   // coba lagi di detak berikutnya
    }
  }
  function renderSesi() {
    if (!R) return;
    const el = R.el.querySelector('[data-kb="sesi"]');
    if (!el) return;
    if (!wajib()) { el.style.display = 'none'; return; }
    el.style.display = '';
    const st = S.status;
    if (st && st.hsi) { el.className = 'kb-sesi ok'; el.innerHTML = '<b>✓ NIP Santri HSI terverifikasi</b> untuk klaim berikutnya. Silakan tetap membaca.'; return; }
    const s = R.sesi || (st && st.sesi) || { kata_sah: 0, target_kata: (st && st.target_kata) || 1260, detik: 0 };
    const ss = st && st.sesi;
    if (ss && ss.status === 'kuis' && (!R.sesi || R.sesi.status === 'selesai')) {
      el.className = 'kb-sesi kuis';
      el.innerHTML = `<b>✓ Target baca terpenuhi</b> · kerjakan kuis${ss.buku_id === R.id ? '' : ' buku "' + esc(ss.buku_judul || '') + '"'} untuk membuka klaim<button class="kb-btn on kb-kuis-btn" data-kb="kuis"><i class="fa-solid fa-play"></i> Kerjakan kuis</button>`;
      return;
    }
    if (s.status === 'selesai') { el.className = 'kb-sesi ok'; el.innerHTML = `<b>✓ Syarat baca terpenuhi</b> · klaim tema sudah terbuka<div class="kb-pg"><div style="width:100%"></div></div>`; return; }
    const sudahKlaim = (R.sesi && R.sesi.buku_terpakai) || bukuKlaim(R.id);
    if (sudahKlaim) {
      const no = (R.sesi && R.sesi.klaim_project_id) || (bukuKlaim(R.id) || {}).project_id;
      const tgt0 = s.target_kata || 1260;
      el.className = 'kb-sesi terpakai';
      el.innerHTML = `<b>🔖 Buku ini sudah dipakai untuk klaim${no ? ' #' + no : ''}.</b> Membaca ulang & kuis latihan boleh, tetapi tidak dihitung untuk klaim baru — baca buku lain. Syarat klaim saat ini: ${angka(s.kata_sah || 0)} / ${angka(tgt0)} kata<div class="kb-pg"><div style="width:${Math.min(100, Math.round((s.kata_sah || 0) * 100 / tgt0))}%"></div></div>`;
      return;
    }
    const tgt = s.target_kata || 1260, persen = Math.min(100, Math.round((s.kata_sah || 0) * 100 / tgt));
    const sisaBuku = s.sisa_buku != null && s.sisa_buku < tgt - (s.kata_sah || 0) ? ` · atau selesaikan buku ini (±${angka(s.sisa_buku)} kata lagi)` : '';
    el.className = 'kb-sesi';
    el.innerHTML = `Syarat baca untuk klaim: <b>${angka(s.kata_sah || 0)} / ${angka(tgt)} kata</b> · ${Math.floor((s.detik || 0) / 60)} mnt ${(s.detik || 0) % 60} dtk${sisaBuku}<div class="kb-pg"><div style="width:${persen}%"></div></div>`;
  }

  /* ===================== PLAY OTOMATIS & SUARA ===================== */
  function setAuto(on) {
    if (!R) return;
    R.auto = on;
    const btn = R.el.querySelector('[data-kb="play"]');
    if (btn) { btn.classList.toggle('on', on); btn.innerHTML = `<i class="fa-solid ${on ? 'fa-pause' : 'fa-play'}"></i> <span class="kb-sembunyi-hp">${on ? 'Jeda' : 'Play'}</span>`; }
    cancelAnimationFrame(R.raf);
    hentikanSuara();
    R.el.classList.toggle('kb-auto', on);
    bkPenunjukHapus();
    if (on) bkTipTutup();
    if (!on) { if (R.bk && R.bk.aktif) bkWaktu(); return; }
    R.interaksi = Date.now();
    if (R.jeda && fokus()) { R.jeda = false; R.posKirim = posisiSekarang(); catat(-1); }
    if (R.pref.suara && 'speechSynthesis' in window) { mulaiSuara(); return; }
    let t0 = performance.now(), sisaPx = 0;
    const langkah = (t) => {
      if (!R || !R.auto) return;
      const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
      if (!R.jeda && R.bk && R.bk.aktif) {
        if (bkAutoLangkah() === 'akhir') { setAuto(false); toast('Sudah sampai akhir buku.', 'ok'); return; }
        R.interaksi = Date.now();
        bkPenunjuk();
      } else if (!R.jeda) {
        const garis = R.isi.scrollTop + R.isi.clientHeight * 0.35;
        const blk = R.elBlok.find(({ el }) => el.offsetTop + el.offsetHeight > garis);
        const pxPerKata = blk && blk.b.kata > 3 ? blk.el.offsetHeight / blk.b.kata : 6;
        sisaPx += (R.pref.wpm / 60) * pxPerKata * dt;
        if (sisaPx >= 1) { const n = Math.floor(sisaPx); R.isi.scrollTop += n; sisaPx -= n; }
        if (R.isi.scrollTop + R.isi.clientHeight >= R.isi.scrollHeight - 2) { setAuto(false); toast('Sudah sampai akhir buku.', 'ok'); return; }
        R.interaksi = Date.now();
      }
      R.raf = requestAnimationFrame(langkah);
    };
    R.raf = requestAnimationFrame(langkah);
  }
  function hentikanSuara() {
    if (!R || !R.tts) return;
    R.tts = null;
    R.ttsPos = null;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    R.elBlok.forEach((x) => x.el.classList.remove('kb-blok-aktif'));
  }
  function mulaiSuara() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const pilihSuara = () => synth.getVoices().find((v) => /^id([-_]|$)/i.test(v.lang)) || null;
    let idx = R.elBlok.findIndex(({ b }) => b.kataAwal + b.kata > posisiSekarang());
    if (idx < 0) idx = 0;
    const sesiTts = { idx };
    R.tts = sesiTts;
    const bacakanBlok = () => {
      if (!R || R.tts !== sesiTts) return;
      while (sesiTts.idx < R.elBlok.length) {
        const b = R.elBlok[sesiTts.idx].b;
        if (b.arab || !b.kata || b.tipe === 'garis' || b.tipe === 'html') sesiTts.idx++;
        else break;
      }
      if (sesiTts.idx >= R.elBlok.length) { setAuto(false); toast('Selesai dibacakan.', 'ok'); return; }
      const { el, b } = R.elBlok[sesiTts.idx];
      R.elBlok.forEach((x) => x.el.classList.remove('kb-blok-aktif'));
      el.classList.add('kb-blok-aktif');
      R.ttsPos = b.kataAwal;
      if (R.bk && R.bk.aktif) bkKePos(b.kataAwal); else R.isi.scrollTo({ top: Math.max(0, el.offsetTop - R.isi.clientHeight * 0.3), behavior: 'smooth' });
      // per kalimat, agar suara tidak terpotong pada teks panjang
      const kalimat = b.teks.match(/[^.!?…]+[.!?…]*\s*/g) || [b.teks];
      let k = 0, kataSebelum = 0;
      const suara = pilihSuara();
      if (!suara && !R.peringatanSuara) { R.peringatanSuara = true; toast('Suara bahasa Indonesia tidak ditemukan di perangkat ini, memakai suara bawaan.', '', 4000); }
      const ucap = () => {
        if (!R || R.tts !== sesiTts) return;
        if (k >= kalimat.length) { R.ttsPos = b.kataAwal + b.kata; sesiTts.idx++; bacakanBlok(); return; }
        const teks = kalimat[k];
        const u = new SpeechSynthesisUtterance(teks);
        u.lang = 'id-ID'; if (suara) u.voice = suara; u.rate = 1;
        const mulai = performance.now(), nKata = hitungKata(teks);
        let adaBatas = false;
        u.onboundary = (ev) => { adaBatas = true; R.ttsPos = b.kataAwal + Math.min(b.kata, kataSebelum + hitungKata(teks.slice(0, ev.charIndex))); R.interaksi = Date.now(); };
        const cadangan = setInterval(() => {
          if (!R || R.tts !== sesiTts) return clearInterval(cadangan);
          R.interaksi = Date.now();
          if (!adaBatas) R.ttsPos = b.kataAwal + Math.min(b.kata, kataSebelum + Math.min(nKata, Math.floor((performance.now() - mulai) / 1000 * 2.6)));
        }, 1000);
        u.onend = () => { clearInterval(cadangan); kataSebelum += nKata; k++; ucap(); };
        u.onerror = (ev) => {
          clearInterval(cadangan);
          if (!R || R.tts !== sesiTts || ev.error === 'interrupted' || ev.error === 'canceled') return;
          // suara ditolak / tidak tersedia: hentikan dengan rapi, lanjut gulir otomatis tanpa suara
          hentikanSuara();
          R.pref.suara = false; simpanPref();
          const bs = R.el.querySelector('[data-kb="suara"]'); if (bs) bs.classList.remove('on');
          toast('Suara tidak bisa diputar di perangkat ini. Dilanjutkan dengan gulir otomatis tanpa suara.', 'peringatan', 4500);
          setAuto(true);
        };
        synth.speak(u);
      };
      ucap();
    };
    bacakanBlok();
  }

  function tutupPembaca(diam) {
    if (!R) return;
    tutupKuis();
    const r = R;
    if (!r.jeda && fokus() && r.posKirim != null && !O.isAdmin) {
      const pos = posisiSekarang(), delta = Math.max(0, pos - r.posKirim);
      if (delta > 0) catat(delta, pos);
    }
    setAuto(false);
    clearInterval(r.timer);
    document.removeEventListener('visibilitychange', r.onVis);
    window.removeEventListener('blur', r.onBlur);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (r.bkLepas) r.bkLepas();
    r.el.remove();
    document.documentElement.style.overflow = '';
    document.documentElement.classList.remove('kb-sedang-baca');
    R = null;
    if (!diam && S.wadah && S.wadah.isConnected) { muatStatus().then(() => renderPerpustakaan()); }
  }

  /* ===================== ADMIN ===================== */
  /** Tabel rekap admin: dimuat per 10 baris (paginasi server), diperbarui realtime. */
  const TABEL_ADMIN = {
    sesi: { tabel: 'baca_sesi', urut: 'id', judul: '<i class="fa-solid fa-list-check text-blue-600"></i> Rekap sesi baca' },
    posisi: { tabel: 'baca_posisi', urut: 'updated_at', judul: '<i class="fa-solid fa-location-dot text-blue-600"></i> Posisi baca desainer' },
    hsi: { tabel: 'hsi_lolos', urut: 'id', judul: '<i class="fa-solid fa-graduation-cap text-emerald-600"></i> Verifikasi Santri HSI' }
  };
  async function renderAdmin() {
    const box = S.wadah.querySelector('#kb-admin');
    if (!box) return;
    box.innerHTML = '<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 text-sm text-slate-400">Memuat pengaturan & rekap baca…</div>';
    let cfg = null;
    try {
      const a = await O.sb.from('baca_pengaturan').select('*').eq('id', 1).limit(1);
      if (a.error) throw a.error;
      cfg = a.data && a.data[0];
    } catch (e) {
      box.innerHTML = `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">Fitur Buku belum aktif di database. Jalankan <b>sql-buku-kekal.sql</b> di Supabase › SQL Editor. <span class="font-normal">${esc(e.message || '')}</span></div>`;
      return;
    }
    if (!cfg) { box.innerHTML = '<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">Baris pengaturan belum ada. Jalankan ulang sql-buku-kekal.sql.</div>'; return; }
    const nama = (id) => esc((O.nama && O.nama(id)) || String(id).slice(0, 8));
    const waktu = (t) => t ? new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) : '-';
    const lbl = { aktif: ['Sedang membaca', 'bg-blue-50 text-blue-700'], selesai: ['Siap klaim', 'bg-emerald-50 text-emerald-700'], terpakai: ['Dipakai klaim', 'bg-slate-100 text-slate-600'], gagal_kuis: ['Kesempatan kuis habis', 'bg-rose-50 text-rose-700'], kuis: ['Menunggu kuis', 'bg-amber-50 text-amber-700'], batal: ['Batal · buku sudah dipakai', 'bg-slate-100 text-slate-500'] };
    const adaKuis = 'kuis_wajib' in cfg;
    const statusSesi = (s) => (s.status === 'selesai' && cfg.kuis_wajib && !s.kuis_status ? 'kuis' : s.status);
    const infoKuis = (s) => {
      if (!adaKuis) return '';
      if (s.kuis_status === 'lulus') return `<div class="mt-0.5 text-emerald-700 font-bold">Kuis ${s.kuis_benar}/${s.kuis_jumlah}${s.kuis_coba > 1 ? ` · ${s.kuis_coba}x coba` : ''}</div>`;
      if (s.kuis_status === 'tanpa_kuis') return '<div class="mt-0.5 text-slate-400">Buku tanpa kuis</div>';
      if (s.kuis_coba) return `<div class="mt-0.5 text-amber-700 font-bold">Kuis ${s.kuis_benar != null ? s.kuis_benar + '/' + s.kuis_jumlah + ' · ' : ''}${s.kuis_coba}x coba</div>`;
      return '';
    };
    box.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
        <h3 class="font-extrabold text-slate-800"><i class="fa-solid fa-sliders text-blue-600"></i> Pengaturan wajib baca</h3>
        <label class="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer"><input type="checkbox" data-kba="aktif" ${cfg.aktif ? 'checked' : ''} class="w-4 h-4 accent-blue-600"> Wajib baca buku sebelum setiap klaim tema (santri HSI aktif boleh verifikasi NIP sebagai gantinya)</label>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label class="block"><span class="font-bold text-slate-500">Target per klaim (kata)</span><input type="number" min="50" step="10" data-kba="target_kata" value="${cfg.target_kata}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold"><span class="text-[10px] text-slate-400">±${Math.round(cfg.target_kata / cfg.normal_wpm)} menit pada kecepatan normal. Buku lebih pendek cukup dibaca sampai akhir.</span></label>
          <label class="block"><span class="font-bold text-slate-500">Batas kecepatan (kata/menit)</span><input type="number" min="100" step="10" data-kba="maks_wpm" value="${cfg.maks_wpm}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold"><span class="text-[10px] text-slate-400">Lebih cepat dari ini = "Mohon baca perlahan" dan tidak dihitung.</span></label>
          <label class="block"><span class="font-bold text-slate-500">Kecepatan play otomatis (kata/menit)</span><input type="number" min="60" step="10" data-kba="normal_wpm" value="${cfg.normal_wpm}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold"></label>
        </div>
        ${adaKuis ? `<div class="border-t border-slate-100 pt-3 space-y-2">
          <div class="text-xs font-extrabold text-slate-700"><i class="fa-solid fa-clipboard-question text-amber-500"></i> Kuis akhir buku <span class="font-normal text-slate-400">(soal ditulis di postingan dengan blok <code>&gt; [!kuis]</code>)</span></div>
          <label class="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer"><input type="checkbox" data-kba="kuis_wajib" ${cfg.kuis_wajib ? 'checked' : ''} class="w-4 h-4 accent-amber-500"> Wajib lulus kuis sebelum klaim tema (buku tanpa kuis tidak terpengaruh)</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label class="block"><span class="font-bold text-slate-500">Skor minimal (%)</span><input type="number" min="1" max="100" step="1" data-kba="kuis_min_persen" value="${cfg.kuis_min_persen}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold"><span class="text-[10px] text-slate-400">3 soal → minimal ${Math.max(1, Math.ceil(3 * cfg.kuis_min_persen / 100))} benar.</span></label>
            <label class="block"><span class="font-bold text-slate-500">Kesempatan mengerjakan kuis</span><input type="number" min="0" max="20" step="1" data-kba="kuis_maks_coba" value="${cfg.kuis_maks_coba}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-bold"><span class="text-[10px] text-slate-400">Habis tanpa lulus = wajib baca ulang. 0 = tanpa batas.</span></label>
          </div></div>` : '<div class="text-[11px] text-amber-700 font-semibold border-t border-slate-100 pt-3"><i class="fa-solid fa-circle-info"></i> Kuis akhir buku belum aktif di database. Jalankan <b>sql-kuis-buku.sql</b> di Supabase › SQL Editor.</div>'}
        ${'urut_wajib' in cfg ? `<div class="border-t border-slate-100 pt-3"><label class="flex items-start gap-2 text-sm font-bold text-slate-700 cursor-pointer"><input type="checkbox" data-kba="urut_wajib" ${cfg.urut_wajib ? 'checked' : ''} class="w-4 h-4 mt-0.5 accent-blue-600"><span>Buku di dalam satu label wajib dibaca berurutan <span class="block text-[11px] font-normal text-slate-500">Urutan = tanggal terbit postingan (yang lama dulu). Buku berikutnya terbuka setelah buku sebelumnya selesai: bacaan sah ≥ 90%, sampai akhir, dan lulus kuisnya (jika ada). Label Umum tidak diurutkan.</span></span></label>
          <label class="flex items-start gap-2 text-sm font-bold text-slate-700 cursor-pointer mt-3"><input type="checkbox" data-kba="urut_label" ${cfg.urut_label ? 'checked' : ''} class="w-4 h-4 mt-0.5 accent-blue-600"><span>Antarlabel juga berurutan <span class="block text-[11px] font-normal text-slate-500">Label berikutnya terbuka setelah semua buku di label sebelumnya selesai. Label yang sudah terbuka untuk seorang desainer tetap terbuka walaupun nanti ada buku baru di label sebelumnya.</span></span></label>
          <div class="mt-2 ml-6"><div class="text-[11px] font-bold text-slate-500 mb-1">${'label_sembunyi' in cfg ? 'Urutan & visibilitas label (atas = pertama)' : 'Urutan label (atas = pertama)'}</div><div data-kba-label class="space-y-1 max-w-sm">${urutanLabel(S.daftar.map((b) => b.kategori).concat((cfg.label_urut || []).map((x) => String(x).replace(/^kekal\s+/i, '').trim())), cfg.label_urut).filter((k) => S.daftar.some((b) => b.kategori === k)).map((k) => `<div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700" data-label="${esc(namaLabel(k))}" data-sembunyi="${'label_sembunyi' in cfg && (cfg.label_sembunyi || []).includes(namaLabel(k)) ? 1 : 0}"><span class="flex-1 min-w-0"><span class="kb-lbl-nama">${esc(namaLabel(k))}</span> <span class="kb-lbl-tag text-[10px] font-semibold text-slate-400 no-underline">· disembunyikan</span></span>${'label_sembunyi' in cfg ? `<button type="button" data-lihat class="w-6 h-6 rounded hover:bg-white text-slate-500" title="Sembunyikan / tampilkan label ini (beserta semua bukunya) untuk desainer" aria-label="Sembunyikan / tampilkan label ${esc(namaLabel(k))}"><i class="kb-mata-on fa-solid fa-eye"></i><i class="kb-mata-off fa-solid fa-eye-slash"></i></button>` : ''}<button type="button" data-naik class="w-6 h-6 rounded hover:bg-white text-slate-500" title="Naikkan"><i class="fa-solid fa-chevron-up"></i></button><button type="button" data-turun class="w-6 h-6 rounded hover:bg-white text-slate-500" title="Turunkan"><i class="fa-solid fa-chevron-down"></i></button></div>`).join('') || '<div class="text-[11px] text-slate-400">Belum ada label KEKAL.</div>'}</div><div class="text-[10px] text-slate-400 mt-1">Label Umum tidak diurutkan.${'label_sembunyi' in cfg ? ' 👁 = tampil untuk desainer; label yang disembunyikan beserta isinya tidak terlihat desainer & dilewati dalam urutan antarlabel. Simpan pengaturan untuk menerapkan.' : ' <span class="text-amber-700 font-semibold">Fitur sembunyikan label: jalankan <b>sql-label-sembunyi.sql</b> di Supabase › SQL Editor.</span>'}</div></div></div>` : '<div class="text-[11px] text-amber-700 font-semibold border-t border-slate-100 pt-3"><i class="fa-solid fa-circle-info"></i> Baca berurutan & status "Selesai dibaca" yang sah belum aktif di database. Jalankan <b>sql-urut-buku.sql</b> di Supabase › SQL Editor.</div>'}
        <div class="flex items-center gap-2"><button type="button" data-kba-simpan class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg"><i class="fa-solid fa-floppy-disk"></i> Simpan pengaturan</button><span class="text-[11px] text-slate-400">NIP HSI diatur per desainer di Daftar Kelola Desainer › Edit Profil.</span></div>
      </div>
      ${['sesi', 'posisi', 'hsi'].map((k) => `${k === 'posisi' ? '<div class="grid lg:grid-cols-2 gap-4">' : ''}<div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 min-w-0" data-kbt="${k}">
        <h3 class="font-extrabold text-slate-800 mb-2">${TABEL_ADMIN[k].judul}<span class="kb-live" title="Diperbarui otomatis saat ada data baru"><i></i>Langsung</span></h3>
        <div class="kb-tabel overflow-x-auto" data-kbt-isi><div class="py-3 text-[11px] text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i> Memuat…</div></div>
        <div data-kbt-pager></div>
      </div>${k === 'hsi' ? '</div>' : ''}`).join('')}      </div>`;
    const baris = {
      sesi: (s) => `<tr data-kunci="${s.id}"><td class="py-1.5 pr-2 font-bold text-slate-800 whitespace-nowrap">${nama(s.user_id)}</td><td class="py-1.5 px-2"><span class="px-1.5 py-0.5 rounded font-bold whitespace-nowrap ${(lbl[statusSesi(s)] || lbl.aktif)[1]}">${(lbl[statusSesi(s)] || lbl.aktif)[0]}</span>${s.project_id ? ` <span class="text-slate-400">#${s.project_id}</span>` : ''}${infoKuis(s)}</td><td class="py-1.5 px-2 text-slate-600">${esc(s.ringkasan || `${s.buku_kategori || ''} – ${s.buku_judul || '-'} (Bab ${s.bab_akhir || 1} hal. ${s.hal_akhir || 1})`)}</td><td class="py-1.5 px-2 text-right tabular-nums">${angka(s.kata_sah)} / ${angka(s.target_kata)}${s.kata_cepat ? `<div class="text-amber-600">${angka(s.kata_cepat)} terlalu cepat</div>` : ''}</td><td class="py-1.5 px-2 text-right tabular-nums whitespace-nowrap">${Math.floor(s.detik / 60)}m ${s.detik % 60}d</td><td class="py-1.5 pl-2 whitespace-nowrap text-slate-500">${waktu(s.terakhir_at)}</td></tr>`,
      posisi: (p) => `<tr data-kunci="${esc(String(p.id != null ? p.id : p.user_id + '|' + p.buku_id))}|${esc(String(p.updated_at || ''))}"><td class="py-1.5 pr-2 font-bold text-slate-800 whitespace-nowrap">${nama(p.user_id)}</td><td class="py-1.5 px-2 text-slate-600">${esc(p.kategori || '')} – ${esc(p.judul || '')}</td><td class="py-1.5 px-2 whitespace-nowrap">Bab ${p.bab || 1} · hal. ${p.halaman || 1}</td><td class="py-1.5 pl-2 text-right font-bold">${Math.round(Number(p.persen) || 0)}%</td></tr>`,
      hsi: (h) => `<tr data-kunci="${h.id}|${h.project_id || ''}|${h.terpakai_at || ''}"><td class="py-1.5 pr-2 font-bold text-slate-800 whitespace-nowrap">${nama(h.user_id)}</td><td class="py-1.5 px-2 text-slate-600">${esc(h.target)}</td><td class="py-1.5 pl-2 whitespace-nowrap text-slate-500">${h.project_id ? 'Klaim #' + h.project_id : h.terpakai_at ? 'Diganti' : 'Belum dipakai'} · ${waktu(h.created_at)}</td></tr>`
    };
    const kepala = { sesi: '<thead><tr class="text-left text-[10px] uppercase tracking-wide text-slate-400 border-b"><th class="py-1.5 pr-2">Desainer</th><th class="py-1.5 px-2">Status</th><th class="py-1.5 px-2">Bacaan</th><th class="py-1.5 px-2 text-right">Kata</th><th class="py-1.5 px-2 text-right">Durasi</th><th class="py-1.5 pl-2">Waktu</th></tr></thead>' };
    const kosong = { sesi: 'Belum ada sesi baca.', posisi: 'Belum ada.', hsi: 'Belum ada.' };
    const hal = { sesi: 0, posisi: 0, hsi: 0 }, kunciLama = {}, permintaan = {};
    const PER_HAL = 10;
    /** Ambil satu halaman (10 baris) dari server; diam = penyegaran otomatis (tanpa efek memuat, baris baru disorot). */
    async function muatTabel(k, diam) {
      const kartu = box.querySelector(`[data-kbt="${k}"]`);
      if (!kartu) return;
      const isi = kartu.querySelector('[data-kbt-isi]'), pager = kartu.querySelector('[data-kbt-pager]');
      const no = (permintaan[k] = (permintaan[k] || 0) + 1);
      if (!diam) isi.classList.add('kb-muat');
      const dari = hal[k] * PER_HAL;
      const t = TABEL_ADMIN[k];
      let r;
      try { r = await O.sb.from(t.tabel).select('*', { count: 'exact' }).order(t.urut, { ascending: false }).range(dari, dari + PER_HAL - 1); }
      catch (e) { r = { error: e }; }
      if (no !== permintaan[k] || !box.isConnected) return;   // ada permintaan yang lebih baru
      isi.classList.remove('kb-muat');
      if (r.error) { isi.innerHTML = `<div class="py-3 text-[11px] text-rose-600 font-semibold">Gagal memuat: ${esc(r.error.message || String(r.error))}</div>`; return; }
      const total = Number(r.count) || 0, jmlHal = Math.max(1, Math.ceil(total / PER_HAL));
      if (hal[k] > jmlHal - 1) { hal[k] = jmlHal - 1; return muatTabel(k, diam); }   // data berkurang: pindah ke halaman terakhir
      const data = r.data || [];
      isi.innerHTML = `<table class="w-full text-[11px]">${kepala[k] || ''}<tbody class="divide-y divide-slate-100">${data.length ? data.map(baris[k]).join('') : `<tr><td colspan="6" class="py-3 text-slate-400">${kosong[k]}</td></tr>`}</tbody></table>`;
      const kini = new Set([...isi.querySelectorAll('tr[data-kunci]')].map((tr) => tr.dataset.kunci));
      if (diam && kunciLama[k]) isi.querySelectorAll('tr[data-kunci]').forEach((tr) => { if (!kunciLama[k].has(tr.dataset.kunci)) tr.classList.add('kb-baru'); });
      kunciLama[k] = kini;
      pager.innerHTML = total > PER_HAL ? htmlPager(hal[k], jmlHal, dari + 1, Math.min(total, dari + PER_HAL), total) : (total ? `<div class="kb-pager"><span class="kb-pager-info">${angka(total)} data</span></div>` : '');
    }
    function htmlPager(h, n, a, b2, total) {
      const nomor = [];
      const tambah = (i) => { if (i >= 0 && i < n && !nomor.includes(i)) nomor.push(i); };
      [0, h - 1, h, h + 1, n - 1].forEach(tambah);
      if (h <= 2) [1, 2, 3].forEach(tambah);
      if (h >= n - 3) [n - 2, n - 3, n - 4].forEach(tambah);
      nomor.sort((x, y) => x - y);
      let html = '', sebelum = -1;
      nomor.forEach((i) => {
        if (i - sebelum > 1) html += '<span class="kb-pg-gap">…</span>';
        html += `<button type="button" class="kb-pg" data-kbt-hal="${i}" ${i === h ? 'aria-current="page"' : ''} aria-label="Halaman ${i + 1}">${i + 1}</button>`;
        sebelum = i;
      });
      return `<div class="kb-pager"><span class="kb-pager-info">${angka(a)}–${angka(b2)} dari ${angka(total)}</span>
        <nav class="kb-pager-nav" aria-label="Halaman"><button type="button" class="kb-pg" data-kbt-hal="${h - 1}" ${h <= 0 ? 'disabled' : ''} aria-label="Sebelumnya"><i class="fa-solid fa-chevron-left"></i></button>${html}<button type="button" class="kb-pg" data-kbt-hal="${h + 1}" ${h >= n - 1 ? 'disabled' : ''} aria-label="Berikutnya"><i class="fa-solid fa-chevron-right"></i></button></nav></div>`;
    }
    if (box._kbtKlik) box.removeEventListener('click', box._kbtKlik);   // panel digambar ulang: lepas pendengar lama
    box._kbtKlik = (e) => {
      const b = e.target.closest('[data-kbt-hal]');
      if (!b || b.disabled) return;
      const k = b.closest('[data-kbt]').dataset.kbt;
      hal[k] = Number(b.dataset.kbtHal);
      muatTabel(k);
    };
    box.addEventListener('click', box._kbtKlik);
    ['sesi', 'posisi', 'hsi'].forEach((k) => muatTabel(k));
    // Realtime (Supabase): data baru langsung tampil. Cadangan: segarkan tiap 30 detik bila realtime belum aktif.
    if (S.adminCh) { try { O.sb.removeChannel(S.adminCh); } catch (e) { /* abaikan */ } S.adminCh = null; }
    clearInterval(S.adminTimer);
    const tunda = {};
    const segarkan = (k) => { clearTimeout(tunda[k]); tunda[k] = setTimeout(() => { if (box.isConnected) muatTabel(k, true); }, 500); };
    const berhenti = () => { clearInterval(S.adminTimer); if (S.adminCh) { try { O.sb.removeChannel(S.adminCh); } catch (e) { /* abaikan */ } S.adminCh = null; } };
    if (O.sb.channel) {
      try {
        const ch = O.sb.channel('kb-admin-' + Date.now());
        Object.keys(TABEL_ADMIN).forEach((k) => ch.on('postgres_changes', { event: '*', schema: 'public', table: TABEL_ADMIN[k].tabel }, () => segarkan(k)));
        ch.subscribe((st) => { if (st === 'SUBSCRIBED') box.querySelectorAll('.kb-live').forEach((x) => x.classList.add('on')); });
        S.adminCh = ch;
      } catch (e) { S.adminCh = null; }
    }
    S.adminTimer = setInterval(() => {
      if (!box.isConnected) return berhenti();
      if (document.visibilityState === 'visible') Object.keys(TABEL_ADMIN).forEach((k) => muatTabel(k, true));
    }, 30000);
    const kotakLabel = box.querySelector('[data-kba-label]');
    if (kotakLabel) kotakLabel.addEventListener('click', (e) => {
      const r = e.target.closest('[data-label]'); if (!r) return;
      if (e.target.closest('[data-lihat]')) { r.dataset.sembunyi = r.dataset.sembunyi === '1' ? '0' : '1'; return; }
      if (e.target.closest('[data-naik]') && r.previousElementSibling) r.parentNode.insertBefore(r, r.previousElementSibling);
      if (e.target.closest('[data-turun]') && r.nextElementSibling) r.parentNode.insertBefore(r.nextElementSibling, r);
    });
    box.querySelector('[data-kba-simpan]').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      const v = (k) => box.querySelector(`[data-kba="${k}"]`);
      const data = { aktif: v('aktif').checked, target_kata: Math.round(+v('target_kata').value), maks_wpm: Math.round(+v('maks_wpm').value), normal_wpm: Math.round(+v('normal_wpm').value), updated_at: new Date().toISOString(), updated_by: (O.nama && O.nama(O.userId)) || 'Admin' };
      try {
        if (!(data.target_kata >= 50 && data.maks_wpm >= 100 && data.normal_wpm >= 60 && data.normal_wpm < data.maks_wpm)) throw new Error('Periksa angka: target ≥ 50 kata, batas kecepatan ≥ 100, dan kecepatan play otomatis harus di bawah batas kecepatan.');
        if (adaKuis) {
          Object.assign(data, { kuis_wajib: v('kuis_wajib').checked, kuis_min_persen: Math.round(+v('kuis_min_persen').value), kuis_maks_coba: Math.round(+v('kuis_maks_coba').value) });
          if (!(data.kuis_min_persen >= 1 && data.kuis_min_persen <= 100 && data.kuis_maks_coba >= 0 && data.kuis_maks_coba <= 20)) throw new Error('Periksa angka kuis: skor minimal 1–100%, kesempatan 0–20 kali.');
        }
        if ('urut_wajib' in cfg) data.urut_wajib = v('urut_wajib').checked;
        if ('urut_label' in cfg) { data.urut_label = v('urut_label').checked; data.label_urut = [...box.querySelectorAll('[data-kba-label] [data-label]')].map((r) => r.dataset.label); }
        if ('label_sembunyi' in cfg) data.label_sembunyi = [...box.querySelectorAll('[data-kba-label] [data-sembunyi="1"]')].map((r) => r.dataset.label);
        const gantiLihat = 'label_sembunyi' in data && data.label_sembunyi.slice().sort().join('|') !== (cfg.label_sembunyi || []).slice().sort().join('|');
        const { data: hasil, error } = await O.sb.from('baca_pengaturan').update(data).eq('id', 1).select('id');
        if (error) throw error;
        if (!hasil || !hasil.length) throw new Error('Perubahan tidak tersimpan (cek izin admin).');
        if (O.log) O.log('BUKU_SETELAN', `Mengubah pengaturan wajib baca (${data.aktif ? 'aktif' : 'mati'}, ${data.target_kata} kata${adaKuis ? `, kuis ${data.kuis_wajib ? 'wajib ' + data.kuis_min_persen + '% / ' + data.kuis_maks_coba + 'x' : 'tidak wajib'}` : ''}${'urut_wajib' in data ? `, baca berurutan ${data.urut_wajib ? 'aktif' : 'mati'}` : ''}${'urut_label' in data ? `, antarlabel ${data.urut_label ? 'berurutan (' + data.label_urut.join(' → ') + ')' : 'bebas'}` : ''}${'label_sembunyi' in data ? `, label disembunyikan: ${data.label_sembunyi.length ? data.label_sembunyi.join(', ') : 'tidak ada'}` : ''}).`);
        await O.alert('Tersimpan', `Pengaturan wajib baca tersimpan (${data.aktif ? 'aktif' : 'mati'}).`, 'success');
        await muatStatus();
        if (gantiLihat) { S.labelSembunyi = new Set(data.label_sembunyi); renderPerpustakaan().then(() => renderAdmin()); }   // tanda "Disembunyikan" di rak ikut diperbarui
        else renderAdmin();
      } catch (err) { await O.alert('Gagal Menyimpan', err.message || String(err), 'error'); }
      finally { btn.disabled = false; }
    });
  }

  /* ===================== API ===================== */
  window.KekalBuku = {
    versi: VERSI,
    parse,
    async buka(wadah, opsi) {
      pasangGaya();
      O = Object.assign({ feedBase: '' }, opsi || {});
      S.wadah = wadah;
      await muatStatus();
      await renderPerpustakaan();
    },
    status: muatStatus,
    tutup: () => tutupPembaca(true),
    sedangMembaca: () => !!R
  };
})();
