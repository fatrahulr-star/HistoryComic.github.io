// ==UserScript==
// @name         HistorySaver - Auto Catat Bacaan Shinigami
// @namespace    https://fatrahulr-star.github.io/HistoryComic.github.io/
// @version      1.0.0
// @description  Otomatis mencatat judul komik dan chapter terakhir ke web HistorySaver saat selesai membaca (scroll sampai bawah) di Shinigami (s1.shinigami.mx).
// @author       HistorySaver
// @match        *://*.shinigami.mx/*
// @match        *://*.shinigami.id/*
// @match        *://*.shinigami.moe/*
// @match        *://*.shinigami.sh/*
// @match        *://*.shinigami.asia/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const HISTORY_SAVER_URL = 'https://fatrahulr-star.github.io/HistoryComic.github.io/';
    const STORAGE_KEY = 'historysaver_shinigami_logged_chapters';

    function rapikanJudul(teks) {
        if (!teks) return '';
        return teks
            .replace(/^(baca\s+komik|baca\s+manga|baca\s+manhwa|baca\s+manhua|baca)\s+/i, '')
            .replace(/\s*[-–|:]?\s*(chapter|ch\.?)\s*\d+([.,]\d+)?.*$/i, '')
            .replace(/\s*[-–|]\s*shinigami.*$/i, '')
            .replace(/\s+(bahasa\s+indonesia|sub\s+indo|indo)$/i, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function slugKeJudul(slug) {
        if (!slug) return '';
        return slug
            .replace(/-(bahasa-indonesia|sub-indo)$/i, '')
            .replace(/-chapter-\d+.*$/i, '')
            .split('-')
            .filter(Boolean)
            .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
            .join(' ');
    }

    function deteksiKomikDanChapter() {
        const url = window.location.href;
        const path = window.location.pathname;
        const rawTitle = document.title || '';

        let chapter = null;
        let judul = '';

        // 1. Cari nomor chapter dari URL atau Title atau Heading
        const matchChUrl = path.match(/chapter[-_/](\d+(?:[.,]\d+)?)/i) || url.match(/[?&]chapter=(\d+(?:[.,]\d+)?)/i);
        if (matchChUrl) {
            chapter = parseFloat(matchChUrl[1].replace(',', '.'));
        }

        if (chapter === null || isNaN(chapter)) {
            const matchChTitle = rawTitle.match(/(?:chapter|ch\.?)\s*(\d+(?:[.,]\d+)?)/i);
            if (matchChTitle) {
                chapter = parseFloat(matchChTitle[1].replace(',', '.'));
            }
        }

        if (chapter === null || isNaN(chapter)) {
            const h1 = document.querySelector('h1, .chapter-title, .entry-title');
            if (h1 && h1.textContent) {
                const matchH1 = h1.textContent.match(/(?:chapter|ch\.?)\s*(\d+(?:[.,]\d+)?)/i);
                if (matchH1) {
                    chapter = parseFloat(matchH1[1].replace(',', '.'));
                }
            }
        }

        // 2. Cari judul komik dari elemen link series / breadcrumb di halaman Shinigami
        const selektorJudul = [
            'a[href*="/series/"]',
            'a[href*="/komik/"]',
            'a[href*="/manga/"]',
            '.breadcrumb a:nth-last-child(2)',
            '.allc a',
            '.headpost a'
        ];

        for (const sel of selektorJudul) {
            const elemenList = document.querySelectorAll(sel);
            for (const el of elemenList) {
                const kandidat = rapikanJudul(el.textContent || '');
                if (
                    kandidat &&
                    kandidat.length > 2 &&
                    !/^(home|beranda|series|daftar|komik|manga|manhwa|manhua|chapter)$/i.test(kandidat)
                ) {
                    judul = kandidat;
                    break;
                }
            }
            if (judul) break;
        }

        // 3. Jika belum dapat judul dari DOM, ambil dari H1 atau document.title
        if (!judul) {
            const h1 = document.querySelector('h1, .entry-title');
            if (h1 && h1.textContent) {
                judul = rapikanJudul(h1.textContent);
            }
        }

        if (!judul && rawTitle) {
            judul = rapikanJudul(rawTitle);
        }

        // 4. Fallback dari slug URL jika format /series/nama-komik/chapter-10
        if (!judul) {
            const matchSeriesSlug = path.match(/\/(?:series|komik|manga)\/([^/]+)/i);
            if (matchSeriesSlug && !/^[0-9a-f-]{20,}$/i.test(matchSeriesSlug[1])) {
                judul = slugKeJudul(matchSeriesSlug[1]);
            } else {
                const segmen = path.split('/').filter(Boolean);
                for (const seg of segmen) {
                    if (/chapter-\d+/i.test(seg)) {
                        const kandidatSlug = slugKeJudul(seg);
                        if (kandidatSlug.length > 2) {
                            judul = kandidatSlug;
                            break;
                        }
                    }
                }
            }
        }

        return {
            judul: judul,
            chapter: chapter,
            url: url,
            isHalamanChapter: chapter !== null && !isNaN(chapter) && Boolean(judul)
        };
    }

    function sudahTercatatLokal(judul, chapter) {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            const kunci = `${judul.toLowerCase()}__${chapter}`;
            return Boolean(data[kunci]);
        } catch (e) {
            return false;
        }
    }

    function tandaiTercatatLokal(judul, chapter) {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            const kunci = `${judul.toLowerCase()}__${chapter}`;
            data[kunci] = Date.now();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            // Abaikan jika storage penuh
        }
    }

    function kirimKeHistorySaver(judul, chapter, urlAsal, elemenStatus) {
        tandaiTercatatLokal(judul, chapter);
        const targetUrl = `${HISTORY_SAVER_URL}?autosave=1&judul=${encodeURIComponent(judul)}&chapter=${encodeURIComponent(chapter)}&url=${encodeURIComponent(urlAsal)}&autoclose=1`;

        if (elemenStatus) {
            elemenStatus.textContent = `✅ Menyimpan Ch. ${chapter} ke HistorySaver...`;
            elemenStatus.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        }

        window.open(targetUrl, 'HistorySaverAutoSync', 'width=460,height=560,menubar=no,toolbar=no,location=no,status=no');
    }

    // Buat Widget Melayang di Pojok Kanan Bawah Halaman Shinigami
    let widget = null;
    let teksInfoWidget = null;
    let btnCatatWidget = null;
    let sedangMemantauKey = '';

    function pastikanWidget() {
        if (widget) return;
        widget = document.createElement('div');
        widget.id = 'historysaver-floating-widget';
        widget.style.cssText = [
            'position: fixed',
            'bottom: 18px',
            'right: 18px',
            'z-index: 999999',
            'background: rgba(18, 18, 25, 0.95)',
            'border: 1px solid #6c47ff',
            'border-radius: 12px',
            'padding: 10px 13px',
            'color: #f4f4f6',
            'font-family: Segoe UI, Inter, sans-serif',
            'font-size: 12px',
            'box-shadow: 0 10px 28px rgba(0,0,0,0.65)',
            'display: none',
            'align-items: center',
            'gap: 10px',
            'backdrop-filter: blur(8px)',
            'max-width: 330px'
        ].join(';');

        teksInfoWidget = document.createElement('div');
        teksInfoWidget.style.cssText = 'flex: 1; line-height: 1.35; overflow: hidden; text-overflow: ellipsis;';

        btnCatatWidget = document.createElement('button');
        btnCatatWidget.type = 'button';
        btnCatatWidget.textContent = '⚡ Catat';
        btnCatatWidget.style.cssText = [
            'background: #6c47ff',
            'color: #fff',
            'border: none',
            'border-radius: 8px',
            'padding: 7px 11px',
            'font-size: 12px',
            'font-weight: 700',
            'cursor: pointer',
            'white-space: nowrap'
        ].join(';');

        widget.appendChild(teksInfoWidget);
        widget.appendChild(btnCatatWidget);
        document.body.appendChild(widget);
    }

    function evaluasiHalaman() {
        const info = deteksiKomikDanChapter();
        pastikanWidget();

        if (!info.isHalamanChapter) {
            if (widget) widget.style.display = 'none';
            return;
        }

        widget.style.display = 'flex';
        const sudahDisimpan = sudahTercatatLokal(info.judul, info.chapter);
        const keySekarang = `${info.judul}__${info.chapter}`;

        if (keySekarang !== sedangMemantauKey) {
            sedangMemantauKey = keySekarang;
        }

        if (sudahDisimpan) {
            teksInfoWidget.innerHTML = `<strong style="color:#34d399;">✅ Tercatat di HistorySaver</strong><br><span style="color:#d4d4d8;">${info.judul} • Ch. ${info.chapter}</span>`;
            btnCatatWidget.textContent = '🔄 Catat Ulang';
            btnCatatWidget.style.background = '#272733';
        } else {
            teksInfoWidget.innerHTML = `<strong style="color:#a78bfa;">⚡ HistorySaver Aktif</strong><br><span style="color:#d4d4d8;">${info.judul} • Ch. ${info.chapter}</span>`;
            btnCatatWidget.textContent = '⚡ Catat Selesai';
            btnCatatWidget.style.background = '#6c47ff';
        }

        btnCatatWidget.onclick = () => {
            kirimKeHistorySaver(info.judul, info.chapter, info.url, btnCatatWidget);
            setTimeout(evaluasiHalaman, 1500);
        };
    }

    // Deteksi Otomatis Saat Selesai Membaca (Scroll Mencapai 85% Halaman Bawah)
    let timerScroll = null;
    window.addEventListener('scroll', () => {
        if (timerScroll) clearTimeout(timerScroll);
        timerScroll = setTimeout(() => {
            const info = deteksiKomikDanChapter();
            if (!info.isHalamanChapter) return;
            if (sudahTercatatLokal(info.judul, info.chapter)) return;

            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const tinggiLayar = window.innerHeight || document.documentElement.clientHeight;
            const tinggiTotal = Math.max(
                document.body.scrollHeight,
                document.documentElement.scrollHeight
            );

            // Jika halaman sudah cukup panjang dan pengguna scroll melewati 85% halaman chapter
            if (tinggiTotal > tinggiLayar * 1.4 && (scrollTop + tinggiLayar) / tinggiTotal >= 0.85) {
                kirimKeHistorySaver(info.judul, info.chapter, info.url, btnCatatWidget);
                setTimeout(evaluasiHalaman, 1500);
            }
        }, 700);
    }, { passive: true });

    // Pantau perubahan halaman (termasuk navigasi Next Chapter SPA di Shinigami)
    setInterval(evaluasiHalaman, 2000);
    setTimeout(evaluasiHalaman, 1000);
})();
