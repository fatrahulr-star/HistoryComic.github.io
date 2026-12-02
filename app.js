import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { 
    getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
    GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
    getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// =========================================================================
// TEMPELKAN KODE firebaseConfig DARI FIREBASE CONSOLE KAMU DI BAWAH INI:
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCFPKNQAZRTlWLi25SssXuAyTd9vY0UyXA",
  authDomain: "historycomic.firebaseapp.com",
  projectId: "historycomic",
  storageBucket: "historycomic.firebasestorage.app",
  messagingSenderId: "749295013287",
  appId: "1:749295013287:web:11afd45556353395903a82"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Fungsi Anti-XSS untuk keamanan teks
function bersihkanTeks(teks) {
    const div = document.createElement('div');
    div.textContent = teks || '';
    return div.innerHTML;
}

// Elemen DOM
const modalAuth = document.getElementById('modal-auth');
const formAuth = document.getElementById('form-auth');
const inputEmail = document.getElementById('email-user');
const inputPassword = document.getElementById('password-user');
const pesanAuth = document.getElementById('pesan-auth');
const judulModalAuth = document.getElementById('judul-modal-auth');
const btnSubmitAuth = document.getElementById('btn-submit-auth');
const linkGantiMode = document.getElementById('link-ganti-mode');
const teksBantuanAuth = document.getElementById('teks-bantuan-auth');

const btnBukaLogin = document.getElementById('btn-buka-login');
const btnBukaShinigami = document.getElementById('btn-buka-shinigami');
const btnTutupShinigami = document.getElementById('btn-tutup-shinigami');
const panelShinigami = document.getElementById('panel-shinigami');
const formShinigamiUrl = document.getElementById('form-shinigami-url');
const inputUrlShinigami = document.getElementById('input-url-shinigami');
const inputJudulShinigami = document.getElementById('input-judul-shinigami');
const inputChapterShinigami = document.getElementById('input-chapter-shinigami');
const datalistJudulKomik = document.getElementById('daftar-judul-komik-user');
const btnSimpanShinigami = document.getElementById('btn-simpan-shinigami');
const linkBookmarkletShinigami = document.getElementById('link-bookmarklet-shinigami');
const btnSalinBookmarklet = document.getElementById('btn-salin-bookmarklet');
const notifAutosave = document.getElementById('notif-autosave');
const teksNotifAutosave = document.getElementById('teks-notif-autosave');
const btnTutupNotif = document.getElementById('btn-tutup-notif');

const btnBukaTambah = document.getElementById('btn-buka-tambah');
const btnTutupTambah = document.getElementById('btn-tutup-tambah');
const panelTambah = document.getElementById('panel-tambah');
const inputAutofillLink = document.getElementById('input-autofill-link');
const btnAmbilAutofill = document.getElementById('btn-ambil-autofill');
const statusAutofillLink = document.getElementById('status-autofill-link');
const infoAkunNav = document.getElementById('info-akun-nav');
const teksUser = document.getElementById('teks-user');
const btnKeluar = document.getElementById('btn-keluar');

const formKomik = document.getElementById('form-komik');
const judulFormTambah = document.getElementById('judul-form-tambah');
const inputKategori = document.getElementById('kategori');
const labelJudul = document.getElementById('label-judul');
const inputJudul = document.getElementById('judul');
const wadahVolume = document.getElementById('wadah-volume');
const inputVolume = document.getElementById('volume');
const wadahChapter = document.getElementById('wadah-chapter');
const inputChapter = document.getElementById('chapter');
const wadahHalamanBuku = document.getElementById('wadah-halaman-buku');
const inputHalamanAwal = document.getElementById('halaman-awal');
const inputHalamanAkhir = document.getElementById('halaman-akhir');
const wadahLaguSosmed = document.getElementById('wadah-lagu-sosmed');
const inputArtisLagu = document.getElementById('artis-lagu');
const inputTimestampLagu = document.getElementById('timestamp-lagu');
const inputPlatformLagu = document.getElementById('platform-lagu');
const inputLinkLagu = document.getElementById('link-lagu');
const inputCatatanLagu = document.getElementById('catatan-lagu');
const labelStatus = document.getElementById('label-status');
const inputStatus = document.getElementById('status');
const optStatusReading = document.getElementById('opt-status-reading');
const optStatusCompleted = document.getElementById('opt-status-completed');
const optStatusPlan = document.getElementById('opt-status-plan');
const labelSampul = document.getElementById('label-sampul');
const inputSampul = document.getElementById('sampul');
const previewSampulWadah = document.getElementById('preview-sampul-wadah');
const previewSampulImg = document.getElementById('preview-sampul-img');
const btnUbahSampulForm = document.getElementById('btn-ubah-sampul-form');
const btnHapusSampulForm = document.getElementById('btn-hapus-sampul-form');
const inputGantiSampul = document.getElementById('input-ganti-sampul');
const showcaseAudioWadah = document.getElementById('showcase-audio-wadah');

const modalEdit = document.getElementById('modal-edit');
const judulModalEdit = document.getElementById('judul-modal-edit');
const btnTutupEdit = document.getElementById('btn-tutup-edit');
const formEditInfo = document.getElementById('form-edit-info');
const labelEditJudul = document.getElementById('label-edit-judul');
const inputEditJudul = document.getElementById('input-edit-judul');
const grupEditChapter = document.getElementById('grup-edit-chapter');
const inputTambahChapter = document.getElementById('input-tambah-chapter');
const teksChLama = document.getElementById('teks-ch-lama');
const teksChBaru = document.getElementById('teks-ch-baru');
const grupEditHalaman = document.getElementById('grup-edit-halaman');
const editHalamanAwal = document.getElementById('edit-halaman-awal');
const editHalamanAkhir = document.getElementById('edit-halaman-akhir');
const inputTambahHalaman = document.getElementById('input-tambah-halaman');
const teksHalPreview = document.getElementById('teks-hal-preview');
const grupEditLagu = document.getElementById('grup-edit-lagu');
const editArtisLagu = document.getElementById('edit-artis-lagu');
const editTimestampLagu = document.getElementById('edit-timestamp-lagu');
const editPlatformLagu = document.getElementById('edit-platform-lagu');
const editLinkLagu = document.getElementById('edit-link-lagu');
const editCatatanLagu = document.getElementById('edit-catatan-lagu');
const editStatusLagu = document.getElementById('edit-status-lagu');
const btnSimpanEdit = document.getElementById('btn-simpan-edit');

const btnSimpanKomik = document.getElementById('btn-simpan-komik');
const wadahDaftar = document.getElementById('daftar-komik');
const judulDaftar = document.getElementById('judul-daftar');
const totalKomikBadge = document.getElementById('total-komik');
const inputCari = document.getElementById('input-cari');
const filterBtns = document.querySelectorAll('.filter-btn');
const filterReadingBtn = document.getElementById('filter-reading');
const filterCompletedBtn = document.getElementById('filter-completed');
const filterPlanBtn = document.getElementById('filter-plan');

const tabKomik = document.getElementById('tab-komik');
const tabNovel = document.getElementById('tab-novel');
const tabBuku = document.getElementById('tab-buku');
const tabLagu = document.getElementById('tab-lagu');
const cabangNovelBar = document.getElementById('cabang-novel-bar');
const subNovelBtns = document.querySelectorAll('.sub-novel-btn');

let modeDaftar = false;
let filterAktif = 'Semua';
let filterPlatformSosmed = 'All';
let kategoriAktif = 'Komik';
let subNovelAktif = 'Light Novel';
let userSaatIni = null;
let koleksiKomik = [];
let idKomikGantiPoster = null;
let tombolPosterAktif = null;
let komikSedangDiedit = null;
let sedangMemprosesAutosave = false;
let sampulOtomatisUrl = null;
let linkBacaOtomatis = null;

const SESSION_AUTOSAVE_KEY = 'historysaver_pending_autosave';

// =========================================================================
// FITUR AUTO-SAVE & PARSER DARI SHINIGAMI (s1.shinigami.mx)
// =========================================================================
function tangkapParameterAutoSaveUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autosave') === '1') {
        const judul = (params.get('judul') || '').trim();
        const chRaw = params.get('chapter');
        const chapter = chRaw !== null ? parseFloat(String(chRaw).replace(',', '.')) : null;
        const urlAsal = (params.get('url') || '').trim();
        const autoclose = params.get('autoclose') === '1';

        if (judul && chapter !== null && !isNaN(chapter)) {
            sessionStorage.setItem(SESSION_AUTOSAVE_KEY, JSON.stringify({
                judul,
                chapter,
                urlAsal,
                autoclose
            }));
        }

        // Bersihkan query URL agar tidak tersimpan ganda saat di-refresh
        const urlBersih = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, urlBersih);
    }
}

tangkapParameterAutoSaveUrl();

function normalisasiJudulKomik(teks) {
    return (teks || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function slugKeJudulKomik(slug) {
    if (!slug) return '';
    return slug
        .replace(/-(bahasa-indonesia|sub-indo|indo)$/i, '')
        .replace(/-chapter-\d+.*$/i, '')
        .split('-')
        .filter(Boolean)
        .map((k) => k.charAt(0).toUpperCase() + k.slice(1))
        .join(' ');
}

function ekstrakInfoDariUrlShinigami(urlInput) {
    let judul = '';
    let chapter = null;

    if (!urlInput) return { judul, chapter };

    try {
        const parsed = new URL(urlInput);
        const path = decodeURIComponent(parsed.pathname);

        // Deteksi nomor chapter dari URL
        const matchCh = path.match(/(?:chapter|ch)[-_/](\d+(?:[.,]\d+)?)/i) ||
            parsed.search.match(/[?&]chapter=(\d+(?:[.,]\d+)?)/i);
        if (matchCh) {
            chapter = parseFloat(matchCh[1].replace(',', '.'));
        }

        // Deteksi slug judul dari /series/nama-komik/... atau /komik/nama-komik/...
        const matchSeries = path.match(/\/(?:series|komik|manga|manhwa|manhua)\/([^/]+)/i);
        if (matchSeries && !/^[0-9a-f-]{24,}$/i.test(matchSeries[1])) {
            judul = slugKeJudulKomik(matchSeries[1]);
        }

        // Jika format /chapter/nama-komik-chapter-110/
        if (!judul) {
            const segmenList = path.split('/').filter(Boolean);
            for (const seg of segmenList) {
                if (/chapter-\d+/i.test(seg) && !/^chapter-\d+$/i.test(seg)) {
                    const kandidat = slugKeJudulKomik(seg);
                    if (kandidat && kandidat.length > 2) {
                        judul = kandidat;
                        break;
                    }
                }
            }
        }

        // Cek apakah URL tersebut cocok dengan linkBaca komik yang sudah ada di koleksi
        if (!judul && koleksiKomik.length > 0) {
            const cocokLink = koleksiKomik.find((item) => item.linkBaca && urlInput.includes(item.linkBaca));
            if (cocokLink) {
                judul = cocokLink.judul;
            }
        }
    } catch (e) {
        // Jika bukan URL penuh, coba ekstrak langsung dari teks
        const matchChTeks = urlInput.match(/(?:chapter|ch\.?)\s*[-_/]?\s*(\d+(?:[.,]\d+)?)/i);
        if (matchChTeks) {
            chapter = parseFloat(matchChTeks[1].replace(',', '.'));
        }
    }

    return { judul, chapter };
}

function tampilkanNotifAutoSave(pesanHTML) {
    teksNotifAutosave.innerHTML = pesanHTML;
    notifAutosave.style.display = 'flex';
}

btnTutupNotif.addEventListener('click', () => {
    notifAutosave.style.display = 'none';
});

async function catatAtauPerbaruiKomikShinigami(judulInput, chapterInput, urlAsal = '', autoclose = false) {
    if (!userSaatIni) return;

    const judulBersih = judulInput.trim();
    const chapterAngka = Number(chapterInput) || 0;
    const targetNorm = normalisasiJudulKomik(judulBersih);

    // Cari apakah komik sudah ada di koleksi user
    const komikLama = koleksiKomik.find((item) => {
        const tipe = normalisasiKategori(item.kategori);
        if (tipe !== 'Komik') return false;
        const normItem = normalisasiJudulKomik(item.judul);
        return normItem === targetNorm || (normItem.length > 4 && (normItem.includes(targetNorm) || targetNorm.includes(normItem)));
    });

    if (komikLama) {
        const chSebelumnya = Number(komikLama.chapter) || 0;
        const dataUpdate = {
            chapter: chapterAngka
        };
        if (urlAsal) {
            dataUpdate.linkBaca = urlAsal;
        }

        await updateDoc(doc(db, "koleksi_komik", komikLama.id), dataUpdate);
        tampilkanNotifAutoSave(
            `⚡ <strong>Tercatat Otomatis dari Shinigami:</strong> Komik <strong>${bersihkanTeks(komikLama.judul)}</strong> diperbarui dari <strong>Ch. ${chSebelumnya}</strong> ➔ <strong>Ch. ${chapterAngka}</strong>!`
        );
    } else {
        await addDoc(collection(db, "koleksi_komik"), {
            uid: userSaatIni.uid,
            kategori: 'Komik',
            judul: judulBersih,
            volume: null,
            chapter: chapterAngka,
            halamanAwal: null,
            halamanAkhir: null,
            status: 'Sedang Dibaca',
            linkBaca: urlAsal || null,
            sampul: null
        });
        tampilkanNotifAutoSave(
            `⚡ <strong>Tercatat Otomatis dari Shinigami:</strong> Komik baru <strong>${bersihkanTeks(judulBersih)}</strong> (<strong>Ch. ${chapterAngka}</strong>) otomatis ditambahkan ke koleksimu!`
        );
    }

    sinkronkanTabDenganKategori('Komik');
    await muatKomikDariCloud();

    if (autoclose) {
        setTimeout(() => {
            window.close();
        }, 1800);
    }
}

async function prosesAntrianAutoSave() {
    if (!userSaatIni || sedangMemprosesAutosave) return;
    const raw = sessionStorage.getItem(SESSION_AUTOSAVE_KEY);
    if (!raw) return;

    sessionStorage.removeItem(SESSION_AUTOSAVE_KEY);
    sedangMemprosesAutosave = true;

    try {
        const data = JSON.parse(raw);
        if (data && data.judul && data.chapter !== null) {
            await catatAtauPerbaruiKomikShinigami(data.judul, data.chapter, data.urlAsal || '', Boolean(data.autoclose));
        }
    } catch (e) {
        // Abaikan jika JSON rusak
    } finally {
        sedangMemprosesAutosave = false;
    }
}

// Buat Kode Bookmarklet 1-Klik Dinamis menuju URL HistorySaver saat ini
function bangunKodeBookmarklet() {
    const baseAppUrl = window.location.origin + window.location.pathname;
    const kodeJS = `(function(){` +
        `var u=location.href,p=location.pathname,t=document.title||'';` +
        `var m=p.match(/chapter[-_/](\\d+(?:[.,]\\d+)?)/i)||u.match(/[?&]chapter=(\\d+(?:[.,]\\d+)?)/i)||t.match(/(?:chapter|ch\\.?)\\s*(\\d+(?:[.,]\\d+)?)/i);` +
        `var c=m?m[1].replace(',','.'):prompt('Masukkan Nomor Chapter yang selesai dibaca:','1');` +
        `if(!c)return;` +
        `var j='';` +
        `var els=document.querySelectorAll('a[href*="/series/"],a[href*="/komik/"],a[href*="/manga/"],.breadcrumb a');` +
        `for(var i=0;i<els.length;i++){` +
        `var tx=(els[i].textContent||'').trim();` +
        `if(tx.length>2&&!/^(home|beranda|series|komik|manga|chapter)/i.test(tx)){j=tx;break;}` +
        `}` +
        `if(!j){j=t.replace(/^(baca\\s+komik|baca)\\s+/i,'').replace(/\\s*[-–|:]?\\s*(chapter|ch\\.?)\\s*\\d+.*$/i,'').replace(/\\s*[-–|]\\s*shinigami.*$/i,'').trim();}` +
        `if(!j||/shinigami/i.test(j)){j=prompt('Judul Komik:',j||'');}` +
        `if(!j)return;` +
        `window.open('${baseAppUrl}?autosave=1&judul='+encodeURIComponent(j)+'&chapter='+encodeURIComponent(c)+'&url='+encodeURIComponent(u),'_blank');` +
        `})();`;
    return `javascript:${kodeJS}`;
}

function inisialisasiBookmarkletUI() {
    const kode = bangunKodeBookmarklet();
    if (linkBookmarkletShinigami) {
        linkBookmarkletShinigami.href = kode;
    }
    if (btnSalinBookmarklet) {
        btnSalinBookmarklet.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(kode);
                const asli = btnSalinBookmarklet.textContent;
                btnSalinBookmarklet.textContent = '✅ Kode Bookmark Tersalin!';
                setTimeout(() => {
                    btnSalinBookmarklet.textContent = asli;
                }, 2000);
            } catch (e) {
                prompt('Salin kode bookmarklet ini:', kode);
            }
        });
    }
}

inisialisasiBookmarkletUI();

btnBukaShinigami.addEventListener('click', () => {
    if (panelShinigami.style.display === 'none') {
        panelTambah.style.display = 'none';
        panelShinigami.style.display = 'block';
    } else {
        panelShinigami.style.display = 'none';
    }
});

btnTutupShinigami.addEventListener('click', () => {
    panelShinigami.style.display = 'none';
});

inputUrlShinigami.addEventListener('input', async () => {
    const url = inputUrlShinigami.value.trim();
    const hasil = ekstrakInfoDariUrlShinigami(url);
    if (hasil.judul) {
        inputJudulShinigami.value = hasil.judul;
    }
    if (hasil.chapter !== null && !isNaN(hasil.chapter)) {
        inputChapterShinigami.value = hasil.chapter;
    }
    // Jika URL Shinigami memakai format kode/UUID tanpa nama komik di slug, ambil judul langsung dari metadata halaman
    if (url.startsWith('http') && (!hasil.judul || hasil.chapter === null)) {
        const meta = await ambilMetadataWebUniversal(url);
        if (meta && meta.title) {
            const bersih = bersihkanJudulBacaanDariWeb(meta.title);
            if (bersih && !inputJudulShinigami.value) {
                inputJudulShinigami.value = bersih;
            }
            const chMeta = ekstrakNomorChapterDariTeks(meta.title);
            if (chMeta !== null && !inputChapterShinigami.value) {
                inputChapterShinigami.value = chMeta;
            }
        }
    }
});

formShinigamiUrl.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSimpanShinigami.textContent = 'Menyimpan ke Cloud...';
    btnSimpanShinigami.disabled = true;

    try {
        await catatAtauPerbaruiKomikShinigami(
            inputJudulShinigami.value,
            inputChapterShinigami.value,
            inputUrlShinigami.value.trim(),
            false
        );
        formShinigamiUrl.reset();
        panelShinigami.style.display = 'none';
    } finally {
        btnSimpanShinigami.textContent = '⚡ Catat Selesai Baca ke Koleksi';
        btnSimpanShinigami.disabled = false;
    }
});

function perbaruiDatalistJudulKomik() {
    if (!datalistJudulKomik) return;
    const daftarKomikSaja = koleksiKomik.filter((k) => normalisasiKategori(k.kategori) === 'Komik');
    datalistJudulKomik.innerHTML = daftarKomikSaja
        .map((k) => `<option value="${bersihkanTeks(k.judul)}"></option>`)
        .join('');
}

function normalisasiKategori(kategoriData) {
    if (!kategoriData) return 'Komik';
    if (kategoriData === 'Novel') return 'Light Novel';
    return kategoriData;
}

function perbaruiLabelStatusUI(tipe) {
    const isLagu = tipe === 'Lagu / Soundtrack';
    if (isLagu) {
        labelStatus.textContent = 'Status Audio Sosmed';
        optStatusReading.textContent = '🎧 Favorit / Sering Dipakai (On Repeat)';
        optStatusCompleted.textContent = '✅ Sudah Dipakai di Status (Used)';
        optStatusPlan.textContent = '📌 Siap Dipakai Status (Saved)';
    } else {
        labelStatus.textContent = 'Status Baca';
        optStatusReading.textContent = 'Sedang Dibaca (Reading)';
        optStatusCompleted.textContent = 'Sudah Tamat (Completed)';
        optStatusPlan.textContent = 'Rencana Baca (Plan)';
    }
}

function perbaruiLabelFilterTab(tipe) {
    const isLagu = tipe === 'Lagu / Soundtrack';
    if (isLagu) {
        filterReadingBtn.textContent = '🎧 Favorit';
        filterCompletedBtn.textContent = '✅ Sudah Dipakai';
        filterPlanBtn.textContent = '📌 Siap Pakai';
    } else {
        filterReadingBtn.textContent = 'Reading';
        filterCompletedBtn.textContent = 'Completed';
        filterPlanBtn.textContent = 'Plan to Read';
    }
}

// Sesuaikan tampilan form berdasarkan pilihan Komik, Light Novel, Novel Biasa, Buku Bacaan Biasa, atau Lagu / Soundtrack
function sesuaikanFormKategori(tipe) {
    inputKategori.value = tipe;
    perbaruiLabelStatusUI(tipe);

    if (tipe === 'Light Novel') {
        judulFormTambah.textContent = 'Tambah Light Novel Baru';
        labelJudul.textContent = 'Judul Light Novel';
        inputJudul.placeholder = 'Contoh: Omniscient Reader / Overlord';
        wadahVolume.style.display = 'block';
        wadahChapter.style.display = 'block';
        inputChapter.required = true;
        wadahHalamanBuku.style.display = 'none';
        inputHalamanAwal.required = false;
        inputHalamanAkhir.required = false;
        wadahLaguSosmed.style.display = 'none';
        labelSampul.textContent = 'Poster / Sampul Light Novel';
    } else if (tipe === 'Novel Biasa') {
        judulFormTambah.textContent = 'Tambah Novel Biasa Baru';
        labelJudul.textContent = 'Judul Novel Biasa';
        inputJudul.placeholder = 'Contoh: Bumi / Laut Bercerita';
        wadahVolume.style.display = 'none';
        inputVolume.value = '';
        wadahChapter.style.display = 'block';
        inputChapter.required = true;
        wadahHalamanBuku.style.display = 'none';
        inputHalamanAwal.required = false;
        inputHalamanAkhir.required = false;
        wadahLaguSosmed.style.display = 'none';
        labelSampul.textContent = 'Poster / Sampul Novel Biasa';
    } else if (tipe === 'Buku Bacaan Biasa') {
        judulFormTambah.textContent = 'Tambah Buku Bacaan Biasa';
        labelJudul.textContent = 'Judul Buku Bacaan';
        inputJudul.placeholder = 'Contoh: Atomic Habits / Filosofi Teras';
        wadahVolume.style.display = 'none';
        inputVolume.value = '';
        wadahChapter.style.display = 'none';
        inputChapter.required = false;
        wadahHalamanBuku.style.display = 'grid';
        inputHalamanAwal.required = true;
        inputHalamanAkhir.required = true;
        wadahLaguSosmed.style.display = 'none';
        labelSampul.textContent = 'Poster / Sampul Buku Bacaan';
    } else if (tipe === 'Lagu / Soundtrack') {
        judulFormTambah.textContent = 'Tambah Lagu / Soundtrack Status Sosmed';
        labelJudul.textContent = 'Judul Lagu / Soundtrack';
        inputJudul.placeholder = 'Contoh: Deep Down / Sparkle (Ost. Your Name)';
        wadahVolume.style.display = 'none';
        inputVolume.value = '';
        wadahChapter.style.display = 'none';
        inputChapter.required = false;
        wadahHalamanBuku.style.display = 'none';
        inputHalamanAwal.required = false;
        inputHalamanAkhir.required = false;
        wadahLaguSosmed.style.display = 'grid';
        labelSampul.textContent = 'Cover Album / Thumbnail Audio (Opsional)';
    } else {
        judulFormTambah.textContent = 'Tambah Komik Baru';
        labelJudul.textContent = 'Judul Komik';
        inputJudul.placeholder = 'Contoh: Solo Leveling';
        wadahVolume.style.display = 'none';
        inputVolume.value = '';
        wadahChapter.style.display = 'block';
        inputChapter.required = true;
        wadahHalamanBuku.style.display = 'none';
        inputHalamanAwal.required = false;
        inputHalamanAkhir.required = false;
        wadahLaguSosmed.style.display = 'none';
        labelSampul.textContent = 'Poster / Sampul Komik';
    }
}

inputKategori.addEventListener('change', () => {
    sesuaikanFormKategori(inputKategori.value);
});

// Pengaturan Tab Modal Login
linkGantiMode.addEventListener('click', (e) => {
    e.preventDefault();
    modeDaftar = !modeDaftar;
    pesanAuth.textContent = '';

    if (modeDaftar) {
        judulModalAuth.textContent = 'Mengatur Password Akun';
        btnSubmitAuth.textContent = 'Buat Akun & Masuk';
        teksBantuanAuth.textContent = 'Sudah punya akun?';
        linkGantiMode.textContent = 'Kembali ke Login';
    } else {
        judulModalAuth.textContent = 'Login with Password';
        btnSubmitAuth.textContent = 'Login';
        teksBantuanAuth.textContent = 'Untuk mendapatkan password lihat tutorial ini:';
        linkGantiMode.textContent = 'Mengatur Password';
    }
});

document.getElementById('tab-social').addEventListener('click', () => {
    document.getElementById('tab-social').classList.add('active');
    document.getElementById('tab-password').classList.remove('active');
    document.getElementById('konten-social').style.display = 'block';
    document.getElementById('konten-password').style.display = 'none';
});

document.getElementById('tab-password').addEventListener('click', () => {
    document.getElementById('tab-password').classList.add('active');
    document.getElementById('tab-social').classList.remove('active');
    document.getElementById('konten-password').style.display = 'block';
    document.getElementById('konten-social').style.display = 'none';
});

btnBukaLogin.addEventListener('click', () => modalAuth.style.display = 'flex');

// 1. LOGIN & DAFTAR DENGAN EMAIL/PASSWORD (SERVER FIREBASE)
formAuth.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = inputEmail.value.trim();
    const pass = inputPassword.value;
    pesanAuth.textContent = 'Memproses...';

    try {
        if (modeDaftar) {
            await createUserWithEmailAndPassword(auth, email, pass);
        } else {
            await signInWithEmailAndPassword(auth, email, pass);
        }
        formAuth.reset();
        pesanAuth.textContent = '';
    } catch (error) {
        pesanAuth.textContent = 'Gagal: Email/Password salah atau akun sudah terdaftar.';
    }
});

// 2. LOGIN DENGAN GOOGLE (TAB SOCIAL)
document.getElementById('btn-login-google').addEventListener('click', async () => {
    try {
        await signInWithPopup(auth, googleProvider);
    } catch (error) {
        pesanAuth.textContent = 'Gagal masuk dengan Google.';
    }
});

// 3. LOGOUT
btnKeluar.addEventListener('click', () => signOut(auth));

// 4. PANTAU STATUS LOGIN PENGGUNA
onAuthStateChanged(auth, async (user) => {
    if (user) {
        userSaatIni = user;
        modalAuth.style.display = 'none';
        btnBukaLogin.style.display = 'none';
        btnBukaShinigami.style.display = 'inline-block';
        btnBukaTambah.style.display = 'inline-block';
        infoAkunNav.style.display = 'flex';
        teksUser.textContent = user.email;
        await muatKomikDariCloud();
        await prosesAntrianAutoSave();
    } else {
        userSaatIni = null;
        koleksiKomik = [];
        modalAuth.style.display = 'flex';
        btnBukaLogin.style.display = 'inline-block';
        btnBukaShinigami.style.display = 'none';
        btnBukaTambah.style.display = 'none';
        infoAkunNav.style.display = 'none';
        panelTambah.style.display = 'none';
        panelShinigami.style.display = 'none';
        showcaseAudioWadah.style.display = 'none';
        wadahDaftar.innerHTML = '';
        totalKomikBadge.textContent = `0 ${kategoriAktif}`;
    }
});

// 5. AMBIL DATA KOLEKSI DARI CLOUD FIRESTORE
async function muatKomikDariCloud() {
    wadahDaftar.innerHTML = `<p style="color:#a1a1aa; grid-column: 1/-1; text-align:center; padding: 40px 0;">Memuat koleksi dari Cloud...</p>`;
    const q = query(collection(db, "koleksi_komik"), where("uid", "==", userSaatIni.uid));
    const snapshot = await getDocs(q);

    koleksiKomik = [];
    snapshot.forEach((dokumen) => {
        koleksiKomik.push({ id: dokumen.id, ...dokumen.data() });
    });

    perbaruiDatalistJudulKomik();
    tampilkanKomik();
}

// Render Showcase Kartu 2x2 "🎵 Audio" ala Koleksi Sosmed (Khusus Tab Lagu / Soundtrack)
function renderShowcaseAudio(semuaLaguUser) {
    if (kategoriAktif !== 'Lagu / Soundtrack') {
        showcaseAudioWadah.style.display = 'none';
        return;
    }

    showcaseAudioWadah.style.display = 'block';

    // Ambil maksimal 4 gambar sampul dari koleksi lagu untuk membuat 2x2 collage seperti gambar contoh
    const laguDenganSampul = semuaLaguUser.filter((item) => Boolean(item.sampul));
    const ikonFallback = ['🎵', '🎧', '🎶', '✨'];
    let cellsHTML = '';

    for (let i = 0; i < 4; i++) {
        if (laguDenganSampul[i]) {
            cellsHTML += `
                <div class="audio-collage-cell">
                    <img src="${laguDenganSampul[i].sampul}" alt="${bersihkanTeks(laguDenganSampul[i].judul)}">
                </div>
            `;
        } else {
            cellsHTML += `<div class="audio-collage-cell">${ikonFallback[i]}</div>`;
        }
    }

    const jmlSiapPakai = semuaLaguUser.filter((l) => l.status === 'Rencana Baca').length;
    const jmlFavorit = semuaLaguUser.filter((l) => l.status === 'Sedang Dibaca').length;
    const jmlSudahDipakai = semuaLaguUser.filter((l) => l.status === 'Tamat').length;

    const daftarPilihanPills = [
        { nilai: 'All', label: 'All' },
        { nilai: 'Instagram Story / Reels', label: '📸 Reels & Story' },
        { nilai: 'TikTok Sound', label: '🎵 TikTok' },
        { nilai: 'WhatsApp Status', label: '💬 WA Status' },
        { nilai: 'YouTube Shorts', label: '🎬 Shorts' },
        { nilai: 'Vibe Aesthetic / Chill', label: '✨ Aesthetic / Chill' },
        { nilai: 'Vibe Hype / Anime / Gaming', label: '🔥 Hype / Anime' }
    ];

    const pillsHTML = daftarPilihanPills.map((p) => {
        const kelasAktif = filterPlatformSosmed === p.nilai ? 'active' : '';
        return `<button type="button" class="sosmed-pill ${kelasAktif}" onclick="pilihFilterPlatform('${p.nilai}')">${p.label}</button>`;
    }).join('');

    showcaseAudioWadah.innerHTML = `
        <div class="sosmed-pills-bar">
            ${pillsHTML}
        </div>
        <div class="audio-collection-row">
            <div class="audio-folder-card">
                <div class="audio-collage-grid">
                    ${cellsHTML}
                </div>
                <div class="audio-folder-label">
                    <span>🎵</span>
                    <span>Audio</span>
                </div>
            </div>
            <div class="audio-collection-info">
                <h3>Koleksi Lagu & Soundtrack Status Sosmed</h3>
                <p>Simpan backsound, lagu favorit, potongan detik reff, dan link audio untuk kebutuhan Instagram Story, Reels, TikTok, maupun WhatsApp Status.</p>
                <div class="audio-stats-badges">
                    <span class="audio-stat-chip">🎵 Total: ${semuaLaguUser.length} Audio</span>
                    <span class="audio-stat-chip">🎧 Favorit: ${jmlFavorit}</span>
                    <span class="audio-stat-chip">📌 Siap Pakai: ${jmlSiapPakai}</span>
                    <span class="audio-stat-chip">✅ Sudah Dipakai: ${jmlSudahDipakai}</span>
                </div>
            </div>
        </div>
    `;
}

window.pilihFilterPlatform = (nilaiPlatform) => {
    filterPlatformSosmed = nilaiPlatform;
    tampilkanKomik();
};

// 6. TAMPILKAN GRID KOLEKSI SESUAI TAB AKTIF
function tampilkanKomik() {
    wadahDaftar.innerHTML = '';
    const kataKunci = inputCari.value.toLowerCase();

    perbaruiLabelFilterTab(kategoriAktif);

    // Update teks UI berdasarkan tab yang aktif
    const labelTombolTambah = kategoriAktif === 'Lagu / Soundtrack' ? 'Lagu / Audio' : kategoriAktif;
    btnBukaTambah.textContent = `+ Tambah ${labelTombolTambah}`;
    inputCari.placeholder = kategoriAktif === 'Lagu / Soundtrack'
        ? 'Cari judul lagu, penyanyi, atau catatan vibe status...'
        : `Cari judul ${kategoriAktif.toLowerCase()} di koleksimu...`;
    judulDaftar.textContent = `Daftar Koleksi ${kategoriAktif}`;

    const semuaLaguUser = koleksiKomik.filter((item) => normalisasiKategori(item.kategori) === 'Lagu / Soundtrack');
    renderShowcaseAudio(semuaLaguUser);

    const komikTersaring = koleksiKomik.filter((komik) => {
        const tipeBacaan = normalisasiKategori(komik.kategori);
        const teksPencarianGabungan = `${komik.judul || ''} ${komik.artisLagu || ''} ${komik.catatanLagu || ''} ${komik.platformLagu || ''}`.toLowerCase();
        const cocokJudul = teksPencarianGabungan.includes(kataKunci);
        const cocokStatus = filterAktif === 'Semua' || komik.status === filterAktif;
        const cocokKategori = tipeBacaan === kategoriAktif;

        let cocokPlatform = true;
        if (kategoriAktif === 'Lagu / Soundtrack' && filterPlatformSosmed !== 'All') {
            cocokPlatform = (komik.platformLagu || 'Semua Sosmed') === filterPlatformSosmed;
        }

        return cocokJudul && cocokStatus && cocokKategori && cocokPlatform;
    });

    totalKomikBadge.textContent = `${komikTersaring.length} ${labelTombolTambah}`;

    if (komikTersaring.length === 0) {
        wadahDaftar.innerHTML = `<p style="color:#a1a1aa; grid-column: 1/-1; text-align:center; padding: 40px 0;">Belum ada ${kategoriAktif.toLowerCase()} yang ditemukan.</p>`;
        return;
    }

    komikTersaring.forEach((komik) => {
        const kartu = document.createElement('div');
        const tipeBacaan = normalisasiKategori(komik.kategori);
        const isLightNovel = tipeBacaan === 'Light Novel';
        const isNovelBiasa = tipeBacaan === 'Novel Biasa';
        const isBukuBiasa = tipeBacaan === 'Buku Bacaan Biasa';
        const isLagu = tipeBacaan === 'Lagu / Soundtrack';

        kartu.className = isLagu ? 'comic-card audio-card' : 'comic-card';

        let kelasTipe = 'type-komik';
        let ikonTipe = '📘';
        let labelBadgeTipe = tipeBacaan;

        if (isLightNovel) {
            kelasTipe = 'type-novel';
            ikonTipe = '✨';
        } else if (isNovelBiasa) {
            kelasTipe = 'type-novel-biasa';
            ikonTipe = '📖';
        } else if (isBukuBiasa) {
            kelasTipe = 'type-buku';
            ikonTipe = '📕';
        } else if (isLagu) {
            kelasTipe = 'type-lagu';
            ikonTipe = '🎵';
            labelBadgeTipe = komik.platformLagu || 'Soundtrack';
        }

        let kelasStatus = 'status-reading';
        let labelStatusKartu = isLagu ? 'Favorit' : 'Reading';
        if (komik.status === 'Tamat') {
            kelasStatus = 'status-tamat';
            labelStatusKartu = isLagu ? 'Sudah Dipakai' : 'Completed';
        } else if (komik.status === 'Rencana Baca') {
            kelasStatus = 'status-rencana';
            labelStatusKartu = isLagu ? 'Siap Pakai' : 'Plan';
        }

        const posterHTML = komik.sampul
            ? `<img src="${komik.sampul}" alt="${bersihkanTeks(komik.judul)}">`
            : `<div class="poster-placeholder">${ikonTipe}</div>`;

        // Format teks progress bacaan atau detail lagu status sosmed
        let teksChapter = '';
        let aksiTambahHTML = '';
        let labelEditCabang = '📝 Edit Nama & Chapter';
        let infoTambahanLaguHTML = '';

        const tombolBukaLinkBacaHTML = (!isLagu && komik.linkBaca)
            ? `<a href="${bersihkanTeks(komik.linkBaca)}" target="_blank" rel="noopener noreferrer" class="btn-aksi-lagu" title="Buka Halaman Baca (Shinigami)">🔗</a>`
            : '';

        if (isLagu) {
            const jmlDipakai = Number(komik.chapter) || 0;
            const bagianDetik = komik.timestampLagu ? `⏱️ ${bersihkanTeks(komik.timestampLagu)}` : `🎵 Dipakai ${jmlDipakai}x`;
            teksChapter = bagianDetik;
            labelEditCabang = '📝 Edit Info Lagu';

            const teksArtis = komik.artisLagu ? `🎤 ${bersihkanTeks(komik.artisLagu)}` : '🎤 Audio / Soundtrack Sosmed';
            const teksCatatan = komik.catatanLagu
                ? `<div class="song-note">💡 ${bersihkanTeks(komik.catatanLagu)}</div>`
                : '';

            infoTambahanLaguHTML = `
                <div class="song-artist" title="${teksArtis}">${teksArtis}</div>
                ${teksCatatan}
            `;

            const tombolLinkHTML = komik.linkLagu
                ? `<a href="${bersihkanTeks(komik.linkLagu)}" target="_blank" rel="noopener noreferrer" class="btn-aksi-lagu" title="Buka Link Audio / Lagu">▶️</a>`
                : '';

            aksiTambahHTML = `
                ${tombolLinkHTML}
                <button type="button" class="btn-aksi-lagu" onclick="salinInfoLagu('${komik.id}', this)" title="Salin Judul & Detik Lagu untuk Status Sosmed">📋</button>
                <button type="button" class="btn-plus-ch" onclick="tambahChapter('${komik.id}', ${jmlDipakai})" title="Tambah +1 Kali Dipakai di Status">+1</button>
            `;
        } else if (isBukuBiasa) {
            const halAwal = komik.halamanAwal || 1;
            const halAkhir = komik.halamanAkhir || komik.chapter || 1;
            teksChapter = `Hal. ${halAwal} - ${halAkhir}`;
            aksiTambahHTML = `${tombolBukaLinkBacaHTML}<button class="btn-plus-ch" onclick="tambahHalaman('${komik.id}', ${halAkhir})" title="Tambah 1 Halaman">+1</button>`;
            labelEditCabang = '📝 Edit Nama & Halaman';
        } else if (isLightNovel && komik.volume) {
            teksChapter = `Vol. ${komik.volume} • Ch. ${komik.chapter}`;
            aksiTambahHTML = `${tombolBukaLinkBacaHTML}<button class="btn-plus-ch" onclick="tambahChapter('${komik.id}', ${komik.chapter})" title="Tambah 1 Chapter">+1</button>`;
        } else {
            teksChapter = `Ch. ${komik.chapter}`;
            aksiTambahHTML = `${tombolBukaLinkBacaHTML}<button class="btn-plus-ch" onclick="tambahChapter('${komik.id}', ${komik.chapter})" title="Tambah 1 Chapter">+1</button>`;
        }

        kartu.innerHTML = `
            <div class="poster-wrapper">
                ${posterHTML}
                <span class="status-pill ${kelasStatus}">${labelStatusKartu}</span>
                <span class="type-pill ${kelasTipe}">${ikonTipe} ${bersihkanTeks(labelBadgeTipe)}</span>
                <button class="btn-hapus-card" onclick="hapusKomik('${komik.id}')" title="Hapus ${tipeBacaan}">🗑️</button>
                <button class="btn-menu-edit" onclick="toggleMenuEdit(event, '${komik.id}')" title="Menu Edit ${tipeBacaan}">✏️</button>
                <div id="menu-edit-${komik.id}" class="cabang-edit-menu">
                    <button type="button" class="cabang-edit-item" onclick="pilihGambarBaru('${komik.id}', this)">📷 Edit Foto</button>
                    <button type="button" class="cabang-edit-item" onclick="bukaModalEdit('${komik.id}')">${labelEditCabang}</button>
                </div>
            </div>
            <div class="card-body">
                <h3 class="comic-title" title="${bersihkanTeks(komik.judul)}">${bersihkanTeks(komik.judul)}</h3>
                ${infoTambahanLaguHTML}
                <div class="chapter-row">
                    <span class="chapter-badge" title="${teksChapter}">${teksChapter}</span>
                    ${aksiTambahHTML}
                </div>
            </div>
        `;
        wadahDaftar.appendChild(kartu);
    });
}

// Salin Info Lagu ke Clipboard untuk Memudahkan Cari Sound saat Bikin Status Sosmed
window.salinInfoLagu = async (idDokumen, elemenTombol) => {
    const item = koleksiKomik.find((k) => k.id === idDokumen);
    if (!item) return;

    const bagianArtis = item.artisLagu ? ` - ${item.artisLagu}` : '';
    const bagianDetik = item.timestampLagu ? ` (${item.timestampLagu})` : '';
    const teksSalin = `${item.judul}${bagianArtis}${bagianDetik}`;

    try {
        await navigator.clipboard.writeText(teksSalin);
        const teksAsli = elemenTombol.textContent;
        elemenTombol.textContent = '✅';
        setTimeout(() => {
            elemenTombol.textContent = teksAsli;
        }, 1200);
    } catch (err) {
        alert(`Disalin: ${teksSalin}`);
    }
};

// 7. KOMPRES FOTO SAMPUL & SIMPAN KE CLOUD
function kecilkanFoto(fileGambar) {
    return new Promise((resolve) => {
        const pembaca = new FileReader();
        pembaca.readAsDataURL(fileGambar);
        pembaca.onload = (event) => {
            const gambar = new Image();
            gambar.src = event.target.result;
            gambar.onload = () => {
                const canvas = document.createElement('canvas');
                const lebarMaks = 240;
                const skala = lebarMaks / gambar.width;
                canvas.width = lebarMaks;
                canvas.height = gambar.height * skala;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(gambar, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        };
    });
}

// Preview & Ganti Gambar Poster saat memilih file di Form Tambah
function resetPreviewSampulForm() {
    inputSampul.value = '';
    sampulOtomatisUrl = null;
    linkBacaOtomatis = null;
    previewSampulImg.src = '';
    previewSampulWadah.style.display = 'none';
}

function kecilkanFotoDariUrl(urlGambar) {
    return new Promise((resolve) => {
        if (!urlGambar) {
            resolve(null);
            return;
        }
        const gambar = new Image();
        gambar.crossOrigin = 'anonymous';
        const timer = setTimeout(() => resolve(urlGambar), 3500);

        gambar.onload = () => {
            clearTimeout(timer);
            try {
                const canvas = document.createElement('canvas');
                const lebarMaks = 260;
                const skala = lebarMaks / (gambar.width || lebarMaks);
                canvas.width = lebarMaks;
                canvas.height = (gambar.height || lebarMaks) * skala;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(gambar, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.75));
            } catch (err) {
                // Jika server gambar membatasi ekspor canvas (CORS), gunakan URL gambar langsung
                resolve(urlGambar);
            }
        };
        gambar.onerror = () => {
            clearTimeout(timer);
            resolve(urlGambar);
        };
        gambar.src = urlGambar;
    });
}

async function terapkanSampulOtomatisDariUrl(urlGambar) {
    if (!urlGambar) return;
    // Hanya timpa jika user belum memilih file lokal sendiri
    if (inputSampul.files && inputSampul.files[0]) return;

    sampulOtomatisUrl = await kecilkanFotoDariUrl(urlGambar);
    if (sampulOtomatisUrl) {
        previewSampulImg.src = sampulOtomatisUrl;
        previewSampulWadah.style.display = 'flex';
    }
}

// =========================================================================
// 7B. MESIN PINTAR AUTO-FILL FORM DARI LINK (YOUTUBE, SPOTIFY, SHINIGAMI, DLL.)
// =========================================================================
function setStatusAutofill(pesan, kelas = '') {
    if (!statusAutofillLink) return;
    statusAutofillLink.textContent = pesan;
    statusAutofillLink.className = `status-autofill-link ${kelas}`.trim();
}

function ekstrakIdVideoYouTube(urlInput) {
    try {
        const u = new URL(urlInput);
        const host = u.hostname.toLowerCase();
        if (host.includes('youtu.be')) {
            return u.pathname.split('/').filter(Boolean)[0] || null;
        }
        if (host.includes('youtube.com')) {
            if (u.searchParams.get('v')) return u.searchParams.get('v');
            const matchPath = u.pathname.match(/\/(?:shorts|embed|live)\/([^/?#]+)/i);
            if (matchPath) return matchPath[1];
        }
    } catch (e) {
        // Abaikan
    }
    return null;
}

function formatDetikKeMenit(totalDetik) {
    const menit = Math.floor(totalDetik / 60);
    const detik = Math.floor(totalDetik % 60);
    return `${menit}:${detik < 10 ? '0' : ''}${detik}`;
}

function ekstrakTimestampDariUrl(urlInput) {
    try {
        const u = new URL(urlInput);
        const rawT = u.searchParams.get('t') || u.searchParams.get('start') || '';
        if (!rawT) return '';

        let detikMulai = 0;
        const matchMenitDetik = rawT.match(/(?:(\d+)m)?(?:(\d+)s)?/i);
        if (/^\d+$/.test(rawT)) {
            detikMulai = parseInt(rawT, 10);
        } else if (matchMenitDetik && (matchMenitDetik[1] || matchMenitDetik[2])) {
            detikMulai = (parseInt(matchMenitDetik[1] || '0', 10) * 60) + parseInt(matchMenitDetik[2] || '0', 10);
        }

        if (detikMulai > 0) {
            return `${formatDetikKeMenit(detikMulai)} - ${formatDetikKeMenit(detikMulai + 30)}`;
        }
    } catch (e) {
        // Abaikan
    }
    return '';
}

function bersihkanJudulLagu(teks) {
    if (!teks) return '';
    return teks
        .replace(/\s*[\[(](?:official\s*(?:music\s*)?(?:video|audio|lyric\s*video|mv|visualizer)|lyrics?|lirik|hd|4k|audio|mv|full\s*ver\.?)[\])]/gi, '')
        .replace(/\s*[-|–—]\s*(?:youtube|spotify|tiktok|soundcloud|official\s*music\s*video).*$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function bersihkanNamaArtis(teks) {
    if (!teks) return '';
    return teks
        .replace(/\s*-\s*topic$/i, '')
        .replace(/vevo$/i, '')
        .replace(/\s*official$/i, '')
        .trim();
}

function uraiJudulDanArtisLagu(rawTitle, rawAuthor = '', rawDescription = '') {
    let judul = bersihkanJudulLagu(rawTitle || '');
    let artis = bersihkanNamaArtis(rawAuthor || '');

    // Jika judul berformat "Nama Artis - Judul Lagu" atau "Nama Artis – Judul Lagu"
    const pemisahMatch = judul.match(/^(.+?)\s+[-–—]\s+(.+)$/);
    if (pemisahMatch) {
        const bagianKiri = pemisahMatch[1].trim();
        const bagianKanan = bersihkanJudulLagu(pemisahMatch[2].trim());
        if (!artis || bagianKiri.toLowerCase().includes(artis.toLowerCase()) || artis.toLowerCase().includes(bagianKiri.toLowerCase())) {
            artis = bagianKiri;
            judul = bagianKanan;
        } else {
            // Kadang formatnya "Judul Lagu - Nama Artis" atau tetap "Artis - Judul"
            artis = bagianKiri;
            judul = bagianKanan;
        }
    }

    // Jika dari Spotify description terdapat pola "Song · Artist · 2024" atau "Artist · Song"
    if (!artis && rawDescription) {
        const parts = rawDescription.split('·').map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 2) {
            artis = parts[1].replace(/^by\s+/i, '').trim();
        }
    }

    return { judul: judul || rawTitle || '', artis };
}

function deteksiPlatformAtauVibeLagu(urlInput, teksGabungan) {
    const u = (urlInput || '').toLowerCase();
    const t = (teksGabungan || '').toLowerCase();

    if (u.includes('tiktok.com')) return 'TikTok Sound';
    if (u.includes('instagram.com')) return 'Instagram Story / Reels';
    if (u.includes('youtube.com/shorts/')) return 'YouTube Shorts';
    if (/\b(ost|anime|opening|ending|phonk|remix|hype|gaming|amv)\b/i.test(t)) {
        return 'Vibe Hype / Anime / Gaming';
    }
    if (/\b(chill|lofi|lo-fi|aesthetic|sad|galau|acoustic|slowed|reverb|night|rain)\b/i.test(t)) {
        return 'Vibe Aesthetic / Chill';
    }
    return 'Semua Sosmed';
}

function deteksiKategoriDariUrl(urlInput) {
    const u = (urlInput || '').toLowerCase();
    if (/(youtube\.com|youtu\.be|spotify\.com|spotify\.link|tiktok\.com|soundcloud\.com|instagram\.com|music\.apple\.com|deezer\.com)/.test(u)) {
        return 'Lagu / Soundtrack';
    }
    if (/(goodreads\.com|books\.google|gramedia\.com|openlibrary\.org)/.test(u)) {
        return 'Buku Bacaan Biasa';
    }
    if (/(novelupdates\.com|webnovel\.com|syosetu\.com|kakuyomu\.jp|wuxiaworld|lightnovel|ln-)/.test(u)) {
        return 'Light Novel';
    }
    if (/(wattpad\.com|royalroad\.com|\/novel\/)/.test(u)) {
        return 'Novel Biasa';
    }
    if (/(shinigami|komik|manga|manhwa|manhua|webtoons\.com|mangadex|kiryuu|bato\.to|asura|\/series\/)/.test(u)) {
        return 'Komik';
    }
    return inputKategori.value || kategoriAktif || 'Komik';
}

function bersihkanJudulBacaanDariWeb(rawTitle) {
    if (!rawTitle) return '';
    return rawTitle
        .replace(/^(?:baca\s+komik|baca\s+manga|baca\s+manhwa|baca\s+manhua|baca\s+novel|baca)\s+/i, '')
        .replace(/\s*[-–|:]?\s*(?:chapter|ch\.?|bab|episode|ep\.?)\s*\d+(?:[.,]\d+)?.*$/i, '')
        .replace(/\s*[-–|]\s*(?:shinigami|komiku|kiryuu|komikcast|komikindo|mgkomik|mangadex|webtoon|wattpad|goodreads).*$/i, '')
        .replace(/\s+(?:bahasa\s+indonesia|sub\s+indo|indo)$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function ekstrakNomorChapterDariTeks(teks) {
    if (!teks) return null;
    const m = teks.match(/(?:chapter|ch\.?|bab|episode|ep\.?)\s*[-_:#]?\s*(\d+(?:[.,]\d+)?)/i);
    return m ? parseFloat(m[1].replace(',', '.')) : null;
}

function ekstrakNomorVolumeDariTeks(teks) {
    if (!teks) return null;
    const m = teks.match(/(?:volume|vol\.?)\s*[-_:#]?\s*(\d+)/i);
    return m ? parseInt(m[1], 10) : null;
}

async function fetchDenganTimeout(url, ms = 5500) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), ms);
    try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(id);
        return res;
    } catch (e) {
        clearTimeout(id);
        throw e;
    }
}

async function ambilMetadataWebUniversal(urlInput) {
    const hasil = {
        title: '',
        author: '',
        description: '',
        image: ''
    };

    const uLower = urlInput.toLowerCase();

    // 1. Coba oEmbed cepat untuk YouTube, Spotify, TikTok, SoundCloud
    try {
        let oembedUrl = '';
        if (uLower.includes('youtube.com') || uLower.includes('youtu.be')) {
            oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(urlInput)}&format=json`;
        } else if (uLower.includes('spotify.com')) {
            oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(urlInput)}`;
        } else if (uLower.includes('soundcloud.com') || uLower.includes('tiktok.com')) {
            oembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(urlInput)}`;
        }

        if (oembedUrl) {
            const res = await fetchDenganTimeout(oembedUrl, 4500);
            if (res.ok) {
                const data = await res.json();
                if (data.title) hasil.title = data.title;
                if (data.author_name) hasil.author = data.author_name;
                if (data.thumbnail_url) hasil.image = data.thumbnail_url;
            }
        }
    } catch (e) {
        // Lanjut ke fallback berikutnya
    }

    // Fallback thumbnail instan untuk YouTube jika belum dapat
    if (!hasil.image && (uLower.includes('youtube.com') || uLower.includes('youtu.be'))) {
        const ytId = ekstrakIdVideoYouTube(urlInput);
        if (ytId) {
            hasil.image = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        }
    }

    // 2. Jika judul atau gambar atau author belum lengkap, gunakan Microlink OpenGraph API
    if (!hasil.title || !hasil.image || (uLower.includes('spotify.com') && !hasil.author)) {
        try {
            const resMl = await fetchDenganTimeout(`https://api.microlink.io/?url=${encodeURIComponent(urlInput)}`, 5500);
            if (resMl.ok) {
                const jsonMl = await resMl.json();
                const d = jsonMl && jsonMl.data ? jsonMl.data : null;
                if (d) {
                    if (!hasil.title && d.title) hasil.title = d.title;
                    if (!hasil.author && d.author) hasil.author = d.author;
                    if (!hasil.description && d.description) hasil.description = d.description;
                    if (!hasil.image && d.image && d.image.url) hasil.image = d.image.url;
                }
            }
        } catch (e) {
            // Lanjut ke fallback berikutnya
        }
    }

    // 3. Fallback AllOrigins HTML OpenGraph Parser jika masih belum mendapatkan judul
    if (!hasil.title) {
        try {
            const resAo = await fetchDenganTimeout(`https://api.allorigins.win/get?url=${encodeURIComponent(urlInput)}`, 6000);
            if (resAo.ok) {
                const jsonAo = await resAo.json();
                if (jsonAo && jsonAo.contents) {
                    const docHtml = new DOMParser().parseFromString(jsonAo.contents, 'text/html');
                    const ogTitle = docHtml.querySelector('meta[property="og:title"], meta[name="twitter:title"]');
                    const ogImage = docHtml.querySelector('meta[property="og:image"], meta[name="twitter:image"]');
                    const ogDesc = docHtml.querySelector('meta[property="og:description"], meta[name="description"]');
                    const metaAuthor = docHtml.querySelector('meta[name="author"]');
                    const h1 = docHtml.querySelector('h1');

                    hasil.title = (ogTitle && ogTitle.getAttribute('content')) ||
                        (h1 && h1.textContent) ||
                        docHtml.title || '';
                    if (!hasil.image && ogImage) {
                        hasil.image = ogImage.getAttribute('content') || '';
                    }
                    if (!hasil.description && ogDesc) {
                        hasil.description = ogDesc.getAttribute('content') || '';
                    }
                    if (!hasil.author && metaAuthor) {
                        hasil.author = metaAuthor.getAttribute('content') || '';
                    }
                }
            }
        } catch (e) {
            // Abaikan
        }
    }

    return hasil;
}

async function isiFormOtomatisDariUrl(urlMentah) {
    const urlInput = (urlMentah || '').trim();
    if (!urlInput || !/^https?:\/\//i.test(urlInput)) {
        setStatusAutofill('⚠️ Masukkan link website yang valid (diawali https:// atau http://).', 'peringatan');
        return;
    }

    setStatusAutofill('⏳ Sedang mengambil informasi otomatis dari link...', 'loading');
    if (btnAmbilAutofill) btnAmbilAutofill.disabled = true;

    try {
        // 1. Deteksi kategori otomatis berdasarkan domain/URL
        const tipeTerdeteksi = deteksiKategoriDariUrl(urlInput);
        sesuaikanFormKategori(tipeTerdeteksi);

        // 2. Ekstraksi instan dari struktur URL (slug & parameter)
        const infoUrl = ekstrakInfoDariUrlShinigami(urlInput);
        const timestampUrl = ekstrakTimestampDariUrl(urlInput);
        const volUrl = ekstrakNomorVolumeDariTeks(urlInput);

        if (tipeTerdeteksi === 'Lagu / Soundtrack') {
            inputLinkLagu.value = urlInput;
            if (timestampUrl) {
                inputTimestampLagu.value = timestampUrl;
            }
            const ytId = ekstrakIdVideoYouTube(urlInput);
            if (ytId) {
                terapkanSampulOtomatisDariUrl(`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`);
            }
        } else {
            linkBacaOtomatis = urlInput;
            if (infoUrl.judul) inputJudul.value = infoUrl.judul;
            if (infoUrl.chapter !== null && !isNaN(infoUrl.chapter)) {
                if (tipeTerdeteksi === 'Buku Bacaan Biasa') {
                    inputHalamanAwal.value = inputHalamanAwal.value || 1;
                    inputHalamanAkhir.value = infoUrl.chapter;
                } else {
                    inputChapter.value = infoUrl.chapter;
                }
            }
            if (volUrl && tipeTerdeteksi === 'Light Novel') {
                inputVolume.value = volUrl;
            }
        }

        // 3. Ambil metadata lengkap (Judul asli, Penyanyi/Artis, Chapter, & Thumbnail/Poster) dari halaman tersebut
        const meta = await ambilMetadataWebUniversal(urlInput);

        if (tipeTerdeteksi === 'Lagu / Soundtrack') {
            const { judul, artis } = uraiJudulDanArtisLagu(meta.title, meta.author, meta.description);
            if (judul) inputJudul.value = judul;
            if (artis) inputArtisLagu.value = artis;

            const platformTerdeteksi = deteksiPlatformAtauVibeLagu(urlInput, `${meta.title} ${meta.description}`);
            inputPlatformLagu.value = platformTerdeteksi;

            if (!inputCatatanLagu.value && meta.title) {
                inputCatatanLagu.value = `Sumber: ${meta.title}`;
            }
        } else {
            // Untuk Komik, Light Novel, Novel Biasa, atau Buku Bacaan Biasa
            const judulWeb = bersihkanJudulBacaanDariWeb(meta.title);
            if (judulWeb && (!inputJudul.value || inputJudul.value.length < 3)) {
                inputJudul.value = judulWeb;
            }

            const chWeb = ekstrakNomorChapterDariTeks(meta.title) || ekstrakNomorChapterDariTeks(meta.description);
            if (chWeb !== null && !inputChapter.value) {
                inputChapter.value = chWeb;
            }
            if (!inputChapter.value && tipeTerdeteksi !== 'Buku Bacaan Biasa') {
                inputChapter.value = 1;
            }
            if (tipeTerdeteksi === 'Buku Bacaan Biasa') {
                if (!inputHalamanAwal.value) inputHalamanAwal.value = 1;
                if (!inputHalamanAkhir.value) inputHalamanAkhir.value = chWeb || 1;
            }

            const volWeb = ekstrakNomorVolumeDariTeks(meta.title);
            if (volWeb && tipeTerdeteksi === 'Light Novel' && !inputVolume.value) {
                inputVolume.value = volWeb;
            }
        }

        if (meta.image) {
            await terapkanSampulOtomatisDariUrl(meta.image);
        }

        if (inputJudul.value) {
            setStatusAutofill(`✅ Berhasil mengisi data otomatis untuk "${inputJudul.value}"! Silakan cek atau langsung klik Simpan.`, 'sukses');
        } else {
            setStatusAutofill('ℹ️ Link berhasil ditempel. Sebagian info telah disesuaikan, silakan lengkapi judul jika diperlukan.', 'peringatan');
        }
    } catch (err) {
        setStatusAutofill('⚠️ Sebagian data diambil dari link. Silakan periksa kolom di bawah sebelum menyimpan.', 'peringatan');
    } finally {
        if (btnAmbilAutofill) btnAmbilAutofill.disabled = false;
    }
}

let timerDebounceAutofill = null;
if (inputAutofillLink) {
    inputAutofillLink.addEventListener('input', () => {
        if (timerDebounceAutofill) clearTimeout(timerDebounceAutofill);
        const val = inputAutofillLink.value.trim();
        if (!val) {
            setStatusAutofill('Tempelkan link agar Judul, Artis/Chapter, Platform, dan Gambar Sampul terisi otomatis tanpa mengetik.');
            return;
        }
        if (/^https?:\/\/.+/i.test(val)) {
            timerDebounceAutofill = setTimeout(() => {
                isiFormOtomatisDariUrl(val);
            }, 350);
        }
    });
}

if (btnAmbilAutofill) {
    btnAmbilAutofill.addEventListener('click', () => {
        isiFormOtomatisDariUrl(inputAutofillLink ? inputAutofillLink.value : '');
    });
}

// Jika pengguna langsung menempelkan link di kolom "Link Audio / Lagu (Opsional)", otomatis ambil juga datanya!
if (inputLinkLagu) {
    inputLinkLagu.addEventListener('input', () => {
        const val = inputLinkLagu.value.trim();
        if (/^https?:\/\/.+/i.test(val) && !inputJudul.value.trim()) {
            if (inputAutofillLink) inputAutofillLink.value = val;
            if (timerDebounceAutofill) clearTimeout(timerDebounceAutofill);
            timerDebounceAutofill = setTimeout(() => {
                isiFormOtomatisDariUrl(val);
            }, 350);
        }
    });
}

inputSampul.addEventListener('change', () => {
    if (inputSampul.files && inputSampul.files[0]) {
        const pembaca = new FileReader();
        pembaca.onload = (e) => {
            previewSampulImg.src = e.target.result;
            previewSampulWadah.style.display = 'flex';
        };
        pembaca.readAsDataURL(inputSampul.files[0]);
    } else {
        previewSampulImg.src = '';
        previewSampulWadah.style.display = 'none';
    }
});

btnUbahSampulForm.addEventListener('click', () => {
    inputSampul.click();
});

btnHapusSampulForm.addEventListener('click', () => {
    resetPreviewSampulForm();
});

btnBukaTambah.addEventListener('click', () => {
    if (panelTambah.style.display === 'none') {
        panelShinigami.style.display = 'none';
        sesuaikanFormKategori(kategoriAktif);
        panelTambah.style.display = 'block';
    } else {
        panelTambah.style.display = 'none';
    }
});
btnTutupTambah.addEventListener('click', () => panelTambah.style.display = 'none');

function sinkronkanTabDenganKategori(tipe) {
    kategoriAktif = tipe;
    tabKomik.classList.remove('active');
    tabNovel.classList.remove('active');
    tabBuku.classList.remove('active');
    tabLagu.classList.remove('active');

    if (tipe === 'Komik') {
        tabKomik.classList.add('active');
        cabangNovelBar.style.display = 'none';
    } else if (tipe === 'Buku Bacaan Biasa') {
        tabBuku.classList.add('active');
        cabangNovelBar.style.display = 'none';
    } else if (tipe === 'Lagu / Soundtrack') {
        tabLagu.classList.add('active');
        cabangNovelBar.style.display = 'none';
    } else {
        subNovelAktif = tipe;
        tabNovel.classList.add('active');
        cabangNovelBar.style.display = 'grid';
        subNovelBtns.forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-subnovel') === subNovelAktif);
        });
    }
    sesuaikanFormKategori(kategoriAktif);
}

formKomik.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSimpanKomik.textContent = 'Menyimpan ke Cloud...';
    btnSimpanKomik.disabled = true;

    const tipeDipilih = inputKategori.value;
    const nilaiVolume = (tipeDipilih === 'Light Novel' && inputVolume.value.trim() !== '')
        ? Number(inputVolume.value)
        : null;

    const isBukuBiasa = tipeDipilih === 'Buku Bacaan Biasa';
    const isLagu = tipeDipilih === 'Lagu / Soundtrack';
    const halAwal = isBukuBiasa ? (Number(inputHalamanAwal.value) || 1) : null;
    const halAkhir = isBukuBiasa ? (Number(inputHalamanAkhir.value) || 1) : null;
    const nilaiChapter = isBukuBiasa
        ? halAkhir
        : (isLagu ? 0 : (Number(inputChapter.value) || 0));

    let dataFoto = sampulOtomatisUrl || null;
    if (inputSampul.files && inputSampul.files[0]) {
        dataFoto = await kecilkanFoto(inputSampul.files[0]);
    }

    const linkBacaSimpan = (!isLagu && (linkBacaOtomatis || (inputAutofillLink && inputAutofillLink.value.trim())))
        ? (linkBacaOtomatis || inputAutofillLink.value.trim())
        : null;

    await addDoc(collection(db, "koleksi_komik"), {
        uid: userSaatIni.uid,
        kategori: tipeDipilih,
        judul: inputJudul.value.trim(),
        volume: nilaiVolume,
        chapter: nilaiChapter,
        halamanAwal: halAwal,
        halamanAkhir: halAkhir,
        artisLagu: isLagu ? inputArtisLagu.value.trim() : null,
        timestampLagu: isLagu ? inputTimestampLagu.value.trim() : null,
        platformLagu: isLagu ? inputPlatformLagu.value : null,
        linkLagu: isLagu ? inputLinkLagu.value.trim() : null,
        catatanLagu: isLagu ? inputCatatanLagu.value.trim() : null,
        linkBaca: linkBacaSimpan,
        status: inputStatus.value,
        sampul: dataFoto
    });

    formKomik.reset();
    if (inputAutofillLink) inputAutofillLink.value = '';
    setStatusAutofill('Tempelkan link agar Judul, Artis/Chapter, Platform, dan Gambar Sampul terisi otomatis tanpa mengetik.');
    resetPreviewSampulForm();
    btnSimpanKomik.textContent = 'Simpan ke Koleksi';
    btnSimpanKomik.disabled = false;
    panelTambah.style.display = 'none';

    // Pindahkan ke tab sesuai item yang baru disimpan
    sinkronkanTabDenganKategori(tipeDipilih);
    muatKomikDariCloud();
});

// 8. MENU EDIT BERCABANG (1. EDIT FOTO, 2. EDIT NAMA & CHAPTER / HALAMAN / INFO LAGU) & HAPUS DI CLOUD
function tutupSemuaMenuEdit() {
    document.querySelectorAll('.cabang-edit-menu.terbuka').forEach((menu) => {
        menu.classList.remove('terbuka');
    });
    document.querySelectorAll('.btn-menu-edit.active').forEach((btn) => {
        btn.classList.remove('active');
    });
}

window.toggleMenuEdit = (event, idDokumen) => {
    event.stopPropagation();
    const menuTarget = document.getElementById(`menu-edit-${idDokumen}`);
    const tombolKlik = event.currentTarget;
    const sedangTerbuka = menuTarget && menuTarget.classList.contains('terbuka');

    tutupSemuaMenuEdit();

    if (menuTarget && !sedangTerbuka) {
        menuTarget.classList.add('terbuka');
        tombolKlik.classList.add('active');
    }
};

document.addEventListener('click', () => {
    tutupSemuaMenuEdit();
});

// Cabang 1: Edit Foto Poster / Cover Album
window.pilihGambarBaru = (idDokumen, elemenTombol) => {
    tutupSemuaMenuEdit();
    idKomikGantiPoster = idDokumen;
    tombolPosterAktif = elemenTombol;
    inputGantiSampul.value = '';
    inputGantiSampul.click();
};

inputGantiSampul.addEventListener('change', async () => {
    if (!inputGantiSampul.files || !inputGantiSampul.files[0] || !idKomikGantiPoster) return;

    if (tombolPosterAktif) {
        tombolPosterAktif.textContent = '⏳ Menyimpan...';
        tombolPosterAktif.disabled = true;
    }

    try {
        const fotoBaru = await kecilkanFoto(inputGantiSampul.files[0]);
        await updateDoc(doc(db, "koleksi_komik", idKomikGantiPoster), {
            sampul: fotoBaru
        });
        await muatKomikDariCloud();
    } catch (error) {
        if (tombolPosterAktif) {
            tombolPosterAktif.textContent = '📷 Edit Foto';
            tombolPosterAktif.disabled = false;
        }
    } finally {
        idKomikGantiPoster = null;
        tombolPosterAktif = null;
        inputGantiSampul.value = '';
    }
});

// Cabang 2: Edit Nama & Tambahan Chapter / Rentang Halaman / Info Lagu
function updatePreviewHalamanEdit() {
    const awal = Math.max(1, Number(editHalamanAwal.value) || 1);
    const akhirDasar = Math.max(1, Number(editHalamanAkhir.value) || 1);
    const tambahan = Math.max(0, Number(inputTambahHalaman.value) || 0);
    const akhirTotal = akhirDasar + tambahan;
    teksHalPreview.textContent = `Hal. ${awal} - ${akhirTotal}`;
}

window.bukaModalEdit = (idDokumen) => {
    tutupSemuaMenuEdit();
    const data = koleksiKomik.find((item) => item.id === idDokumen);
    if (!data) return;

    komikSedangDiedit = data;
    const tipe = normalisasiKategori(data.kategori);
    judulModalEdit.textContent = `Edit ${tipe}`;
    labelEditJudul.textContent = `Nama / Judul ${tipe}`;
    inputEditJudul.value = data.judul || '';

    if (tipe === 'Buku Bacaan Biasa') {
        grupEditChapter.style.display = 'none';
        grupEditHalaman.style.display = 'block';
        grupEditLagu.style.display = 'none';
        editHalamanAwal.value = data.halamanAwal || 1;
        editHalamanAkhir.value = data.halamanAkhir || data.chapter || 1;
        inputTambahHalaman.value = 0;
        updatePreviewHalamanEdit();
    } else if (tipe === 'Lagu / Soundtrack') {
        grupEditChapter.style.display = 'none';
        grupEditHalaman.style.display = 'none';
        grupEditLagu.style.display = 'block';
        editArtisLagu.value = data.artisLagu || '';
        editTimestampLagu.value = data.timestampLagu || '';
        editPlatformLagu.value = data.platformLagu || 'Semua Sosmed';
        editLinkLagu.value = data.linkLagu || '';
        editCatatanLagu.value = data.catatanLagu || '';
        editStatusLagu.value = data.status || 'Rencana Baca';
    } else {
        grupEditChapter.style.display = 'block';
        grupEditHalaman.style.display = 'none';
        grupEditLagu.style.display = 'none';
        inputTambahChapter.value = 0;
        teksChLama.textContent = `Ch. ${data.chapter}`;
        teksChBaru.textContent = `Ch. ${data.chapter}`;
    }

    modalEdit.style.display = 'flex';
};

inputTambahChapter.addEventListener('input', () => {
    if (!komikSedangDiedit) return;
    const tambahan = Math.max(0, Number(inputTambahChapter.value) || 0);
    const totalBaru = Number(komikSedangDiedit.chapter) + tambahan;
    teksChBaru.textContent = `Ch. ${totalBaru}`;
});

editHalamanAwal.addEventListener('input', updatePreviewHalamanEdit);
editHalamanAkhir.addEventListener('input', updatePreviewHalamanEdit);
inputTambahHalaman.addEventListener('input', updatePreviewHalamanEdit);

btnTutupEdit.addEventListener('click', () => {
    modalEdit.style.display = 'none';
    komikSedangDiedit = null;
});

modalEdit.addEventListener('click', (e) => {
    if (e.target === modalEdit) {
        modalEdit.style.display = 'none';
        komikSedangDiedit = null;
    }
});

formEditInfo.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!komikSedangDiedit) return;

    btnSimpanEdit.textContent = 'Menyimpan...';
    btnSimpanEdit.disabled = true;

    const judulBaru = inputEditJudul.value.trim();
    const tipe = normalisasiKategori(komikSedangDiedit.kategori);

    try {
        if (tipe === 'Buku Bacaan Biasa') {
            const awalBaru = Math.max(1, Number(editHalamanAwal.value) || 1);
            const akhirDasar = Math.max(1, Number(editHalamanAkhir.value) || 1);
            const tambahanHal = Math.max(0, Number(inputTambahHalaman.value) || 0);
            const akhirBaru = akhirDasar + tambahanHal;

            await updateDoc(doc(db, "koleksi_komik", komikSedangDiedit.id), {
                kategori: 'Buku Bacaan Biasa',
                judul: judulBaru,
                halamanAwal: awalBaru,
                halamanAkhir: akhirBaru,
                chapter: akhirBaru
            });
        } else if (tipe === 'Lagu / Soundtrack') {
            await updateDoc(doc(db, "koleksi_komik", komikSedangDiedit.id), {
                kategori: 'Lagu / Soundtrack',
                judul: judulBaru,
                artisLagu: editArtisLagu.value.trim(),
                timestampLagu: editTimestampLagu.value.trim(),
                platformLagu: editPlatformLagu.value,
                linkLagu: editLinkLagu.value.trim(),
                catatanLagu: editCatatanLagu.value.trim(),
                status: editStatusLagu.value
            });
        } else {
            const tambahanCh = Math.max(0, Number(inputTambahChapter.value) || 0);
            const chapterBaru = Number(komikSedangDiedit.chapter) + tambahanCh;

            await updateDoc(doc(db, "koleksi_komik", komikSedangDiedit.id), {
                judul: judulBaru,
                chapter: chapterBaru
            });
        }

        modalEdit.style.display = 'none';
        komikSedangDiedit = null;
        await muatKomikDariCloud();
    } finally {
        btnSimpanEdit.textContent = 'Simpan Perubahan';
        btnSimpanEdit.disabled = false;
    }
});

window.tambahChapter = async (idDokumen, chapterSekarang) => {
    await updateDoc(doc(db, "koleksi_komik", idDokumen), {
        chapter: chapterSekarang + 1
    });
    muatKomikDariCloud();
};

window.tambahHalaman = async (idDokumen, halamanAkhirSekarang) => {
    const baru = halamanAkhirSekarang + 1;
    await updateDoc(doc(db, "koleksi_komik", idDokumen), {
        halamanAkhir: baru,
        chapter: baru
    });
    muatKomikDariCloud();
};

window.hapusKomik = async (idDokumen) => {
    await deleteDoc(doc(db, "koleksi_komik", idDokumen));
    muatKomikDariCloud();
};

inputCari.addEventListener('input', () => {
    const teksKetik = inputCari.value.trim().toLowerCase();
    // Pemicu Rahasia 2: Ketik /diary, /rahasia, atau /hariini di kolom pencarian
    if (teksKetik === '/diary' || teksKetik === '/rahasia' || teksKetik === '/hariini') {
        inputCari.value = '';
        tampilkanKomik();
        bukaRuangDiaryRahasia();
        return;
    }
    tampilkanKomik();
});
filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterAktif = btn.getAttribute('data-filter');
        tampilkanKomik();
    });
});

// Navigasi 4 Tab Utama: Komik, Novel (Bercabang: Light Novel & Novel Biasa), Buku Bacaan Biasa, dan Lagu / Soundtrack
tabKomik.addEventListener('click', () => {
    sinkronkanTabDenganKategori('Komik');
    tampilkanKomik();
});

tabNovel.addEventListener('click', () => {
    sinkronkanTabDenganKategori(subNovelAktif);
    tampilkanKomik();
});

tabBuku.addEventListener('click', () => {
    sinkronkanTabDenganKategori('Buku Bacaan Biasa');
    tampilkanKomik();
});

tabLagu.addEventListener('click', () => {
    sinkronkanTabDenganKategori('Lagu / Soundtrack');
    tampilkanKomik();
});

subNovelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const pilihan = btn.getAttribute('data-subnovel');
        sinkronkanTabDenganKategori(pilihan);
        tampilkanKomik();
    });
});

// =========================================================================
// 9. FITUR TERSEMBUNYI: RUANG RAHASIA CERITA & KEJADIAN HARI INI (DIARY)
// =========================================================================
const KATEGORI_DIARY_RAHASIA = '__DIARY_RAHASIA__';

const navBrandRahasia = document.getElementById('nav-brand-rahasia');
const modalDiaryRahasia = document.getElementById('modal-diary-rahasia');
const layarPinDiary = document.getElementById('layar-pin-diary');
const kontenUtamaDiary = document.getElementById('konten-utama-diary');
const formBukaPinDiary = document.getElementById('form-buka-pin-diary');
const inputPinDiary = document.getElementById('input-pin-diary');
const pesanErrorPin = document.getElementById('pesan-error-pin');
const btnBatalPinDiary = document.getElementById('btn-batal-pin-diary');
const btnAturPinDiary = document.getElementById('btn-atur-pin-diary');
const btnTutupDiary = document.getElementById('btn-tutup-diary');

const formDiaryRahasia = document.getElementById('form-diary-rahasia');
const inputTanggalDiary = document.getElementById('tanggal-diary');
const inputJudulDiary = document.getElementById('judul-diary');
const pilihanMoodDiary = document.querySelectorAll('#pilihan-mood-diary .mood-pill');
const inputIsiDiary = document.getElementById('isi-diary');
const inputLaguDiary = document.getElementById('lagu-diary');
const datalistLaguKoleksiDiary = document.getElementById('daftar-lagu-koleksi-diary');
const selectKualitasAudioDiary = document.getElementById('kualitas-audio-diary');
const barPlayerDiary = document.getElementById('bar-player-diary');
const ikonGelombangDiary = document.getElementById('ikon-gelombang-diary');
const judulPlayerDiary = document.getElementById('judul-player-diary');
const badgeBitrateDiary = document.getElementById('badge-bitrate-diary');
const subPlayerDiary = document.getElementById('sub-player-diary');
const btnTogglePlayDiary = document.getElementById('btn-toggle-play-diary');
const sliderVolumeDiary = document.getElementById('volume-backsound-diary');
const btnPilihFileAudioDiary = document.getElementById('btn-pilih-file-audio-diary');
const inputFileAudioDiary = document.getElementById('input-file-audio-diary');
const barProgressAudioDiary = document.getElementById('bar-progress-audio-diary');
const waktuJalanDiary = document.getElementById('waktu-jalan-diary');
const sliderSeekDiary = document.getElementById('slider-seek-diary');
const waktuTotalDiary = document.getElementById('waktu-total-diary');
const wadahEmbedAudioDiary = document.getElementById('wadah-embed-audio-diary');
const inputFotoDiary = document.getElementById('foto-diary');
const previewFotoDiaryWadah = document.getElementById('preview-foto-diary-wadah');
const previewFotoDiaryImg = document.getElementById('preview-foto-diary-img');
const btnHapusFotoDiary = document.getElementById('btn-hapus-foto-diary');
const btnSimpanDiary = document.getElementById('btn-simpan-diary');
const btnBatalEditDiary = document.getElementById('btn-batal-edit-diary');

const inputCariDiary = document.getElementById('cari-diary');
const selectFilterMoodDiary = document.getElementById('filter-mood-diary');
const totalDiaryBadge = document.getElementById('total-diary-badge');
const wadahDaftarDiary = document.getElementById('daftar-diary-rahasia');

let moodDiaryAktif = '😊 Senang';
let diarySedangDiedit = null;
let fotoDiarySaatIni = null;

// =========================================================================
// 9A. AUTO-CAPITALIZE SETELAH TANDA "." DAN "ENTER" DI RUANG TERSEMBUNYI
// =========================================================================
function otomatisHurufBesarDiary(elemen) {
    if (!elemen) return;
    const teksLama = elemen.value;
    if (!teksLama) return;

    const posAwal = elemen.selectionStart;
    const posAkhir = elemen.selectionEnd;

    const teksBaru = teksLama
        // 1. Huruf pertama di awal kalimat utama
        .replace(/^(\s*)([a-z])/g, (m, spasi, huruf) => spasi + huruf.toUpperCase())
        // 2. Huruf pertama setelah menekan Enter (baris baru)
        .replace(/(\n\s*)([a-z])/g, (m, prefix, huruf) => prefix + huruf.toUpperCase())
        // 3. Huruf pertama setelah tanda titik diikuti spasi (". a" -> ". A")
        .replace(/(\.\s+)([a-z])/g, (m, prefix, huruf) => prefix + huruf.toUpperCase())
        // 4. Huruf pertama langsung setelah tanda titik (".a" -> ".A"), kecuali jika sedang mengetik link URL
        .replace(/(\.)([a-z])/g, (m, titik, huruf, offset, str) => {
            const sebelum = str.slice(Math.max(0, offset - 15), offset).toLowerCase();
            if (/(https?:\/\/\S*|www\.\S*|[a-z0-9-]+\.(com|id|mx|net|org|io|co))$/i.test(sebelum)) {
                return m;
            }
            return titik + huruf.toUpperCase();
        });

    if (teksBaru !== teksLama) {
        elemen.value = teksBaru;
        if (typeof posAwal === 'number' && typeof posAkhir === 'number') {
            elemen.setSelectionRange(posAwal, posAkhir);
        }
    }
}

if (inputIsiDiary) {
    inputIsiDiary.addEventListener('input', () => otomatisHurufBesarDiary(inputIsiDiary));
}
if (inputJudulDiary) {
    inputJudulDiary.addEventListener('input', () => otomatisHurufBesarDiary(inputJudulDiary));
}

// =========================================================================
// 9B. MESIN PEMUTAR BACKSOUND OTOMATIS & FREKUENSI EMOSI (WEB AUDIO + MP3)
// =========================================================================
let audioCtxDiary = null;
let masterGainDiary = null;
let padOscillatorsDiary = [];
let timerArpeggioDiary = null;
let rainNoiseNodeDiary = null;
let audioFilePlayerDiary = new Audio();
audioFilePlayerDiary.loop = true;
let sedangMemutarBacksoundDiary = false;
let backsoundDiPauseManual = false;
let indeksNadaArpeggio = 0;

function perbaruiDatalistLaguDiary() {
    if (!datalistLaguKoleksiDiary) return;
    const presetEmosi = [
        '🌌 Backsound Nostalgia Malam (432 Hz Deep Emotion)',
        '🌧️ Rintik Hujan & Piano Melankolis (396 Hz Sad & Calm)',
        '✨ Alunan Syukur & Ketenangan Hati (528 Hz Healing)',
        '💜 Kenangan Hangat Hari Ini (639 Hz Heart Resonance)'
    ];
    const laguKoleksi = koleksiKomik
        .filter((k) => normalisasiKategori(k.kategori) === 'Lagu / Soundtrack')
        .map((k) => k.artisLagu ? `${k.judul} - ${k.artisLagu}` : k.judul);

    const gabungan = [...new Set([...presetEmosi, ...laguKoleksi])];
    datalistLaguKoleksiDiary.innerHTML = gabungan
        .map((judul) => `<option value="${bersihkanTeks(judul)}"></option>`)
        .join('');
}

function dapatkanKonfigurasiFrekuensiEmosi() {
    const pilFrek = selectFrekuensiDiary ? Number(selectFrekuensiDiary.value) : 432;
    const teksLagu = (inputLaguDiary ? inputLaguDiary.value : '').toLowerCase();

    // Sesuaikan nuansa kord & frekuensi dengan pilihan frekuensi atau mood/judul backsound
    if (pilFrek === 396 || /sedih|hujan|galau|lelah|rain|sad|cry|rindu/.test(teksLagu) || moodDiaryAktif.includes('Sedih') || moodDiaryAktif.includes('Lelah')) {
        return {
            baseHz: 198, // Sub-harmonic dari 396 Hz
            binauralOffset: 3.5, // Gelombang Theta (3.5 Hz) untuk pelepasan emosi mendalam
            labelFrek: '396 Hz • Melancholy Piano & Rain Resonance',
            pakaiHujanLembut: true,
            nadaArpeggio: [198.0, 237.6, 297.0, 356.4, 396.0, 356.4, 297.0, 264.0]
        };
    }
    if (pilFrek === 528 || /syukur|tenang|senang|bahagia|peace|happy|pagi/.test(teksLagu) || moodDiaryAktif.includes('Senang')) {
        return {
            baseHz: 264, // Sub-harmonic dari 528 Hz
            binauralOffset: 4.5,
            labelFrek: '528 Hz • Warm Peace & Gratitude Frequency',
            pakaiHujanLembut: false,
            nadaArpeggio: [264.0, 330.0, 396.0, 495.0, 528.0, 495.0, 396.0, 330.0]
        };
    }
    if (pilFrek === 639) {
        return {
            baseHz: 213, // Sub-harmonic dari 639 Hz
            binauralOffset: 4.0,
            labelFrek: '639 Hz • Heart & Memory Resonance',
            pakaiHujanLembut: false,
            nadaArpeggio: [213.0, 266.25, 319.5, 399.3, 426.0, 399.3, 319.5, 266.25]
        };
    }
    // Default 432 Hz Deep Emotional & Nostalgia
    return {
        baseHz: 216, // Sub-harmonic dari 432 Hz (A4 = 432 Hz)
        binauralOffset: 4.0, // Theta-Alpha border (membuat perasaan tenang & hanyut dalam cerita)
        labelFrek: '432 Hz • Deep Emotional & Nostalgia Resonance',
        pakaiHujanLembut: moodDiaryAktif.includes('Tenang'),
        nadaArpeggio: [216.0, 256.87, 324.0, 385.3, 432.0, 385.3, 324.0, 288.0]
    };
}

function bersihkanNodeAudioSintesis() {
    if (timerArpeggioDiary) {
        clearInterval(timerArpeggioDiary);
        timerArpeggioDiary = null;
    }
    padOscillatorsDiary.forEach((osc) => {
        try {
            osc.stop();
            osc.disconnect();
        } catch (e) {
            // Abaikan
        }
    });
    padOscillatorsDiary = [];

    if (rainNoiseNodeDiary) {
        try {
            rainNoiseNodeDiary.stop();
            rainNoiseNodeDiary.disconnect();
        } catch (e) {
            // Abaikan
        }
        rainNoiseNodeDiary = null;
    }
}

function mainkanDentinganPianoEmosi(konfig) {
    if (!audioCtxDiary || !masterGainDiary || !sedangMemutarBacksoundDiary) return;
    const now = audioCtxDiary.currentTime;
    const daftarNada = konfig.nadaArpeggio;
    const freqNada = daftarNada[indeksNadaArpeggio % daftarNada.length];
    indeksNadaArpeggio++;

    const osc = audioCtxDiary.createOscillator();
    const oscHarmonik = audioCtxDiary.createOscillator();
    const gainNada = audioCtxDiary.createGain();
    const filter = audioCtxDiary.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqNada, now);

    oscHarmonik.type = 'triangle';
    oscHarmonik.frequency.setValueAtTime(freqNada * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);

    // Envelope lembut seperti dentingan piano/rhodes hangat yang menyentuh perasaan
    gainNada.gain.setValueAtTime(0.0001, now);
    gainNada.gain.linearRampToValueAtTime(0.16, now + 0.35);
    gainNada.gain.exponentialRampToValueAtTime(0.0008, now + 3.6);

    const gainHarmonik = audioCtxDiary.createGain();
    gainHarmonik.gain.setValueAtTime(0.03, now);

    osc.connect(filter);
    oscHarmonik.connect(gainHarmonik);
    gainHarmonik.connect(filter);
    filter.connect(gainNada);
    gainNada.connect(masterGainDiary);

    osc.start(now);
    oscHarmonik.start(now);
    osc.stop(now + 3.7);
    oscHarmonik.stop(now + 3.7);
}

function buatSuaraHujanLembut() {
    if (!audioCtxDiary || !masterGainDiary) return;
    const bufferSize = audioCtxDiary.sampleRate * 2;
    const buffer = audioCtxDiary.createBuffer(1, bufferSize, audioCtxDiary.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0;

    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        b3 = 0.850 * b3 + white * 0.055;
        output[i] = (b0 + b1 + b2 + b3) * 0.12;
    }

    const whiteNoise = audioCtxDiary.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;

    const filter = audioCtxDiary.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, audioCtxDiary.currentTime);

    const gainRain = audioCtxDiary.createGain();
    gainRain.gain.setValueAtTime(0.14, audioCtxDiary.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gainRain);
    gainRain.connect(masterGainDiary);
    whiteNoise.start(0);
    rainNoiseNodeDiary = whiteNoise;
}

function perbaruiTampilanPlayerDiary(namaBacksound, konfig) {
    if (!barPlayerDiary) return;
    barPlayerDiary.style.display = 'flex';
    const judulTampil = namaBacksound || 'Alunan Frekuensi Emosi';
    if (judulPlayerDiary) {
        judulPlayerDiary.textContent = `🎵 ${judulTampil}`;
    }
    if (subPlayerDiary) {
        subPlayerDiary.textContent = sedangMemutarBacksoundDiary
            ? `Memutar otomatis (${konfig.labelFrek})`
            : '⏸️ Backsound sedang di-pause';
    }
    if (btnTogglePlayDiary) {
        if (sedangMemutarBacksoundDiary) {
            btnTogglePlayDiary.textContent = '⏸️ Pause';
            btnTogglePlayDiary.classList.remove('sedang-pause');
        } else {
            btnTogglePlayDiary.textContent = '▶️ Putar';
            btnTogglePlayDiary.classList.add('sedang-pause');
        }
    }
    if (ikonGelombangDiary) {
        ikonGelombangDiary.classList.toggle('paused', !sedangMemutarBacksoundDiary);
    }
}

function mulaiPutarBacksoundDiary(namaBacksoundInput = '') {
    const namaBacksound = (namaBacksoundInput || (inputLaguDiary ? inputLaguDiary.value.trim() : '')).trim();
    if (!namaBacksound && !audioFilePlayerDiary.src) return;

    const konfig = dapatkanKonfigurasiFrekuensiEmosi();

    if (!audioCtxDiary) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            audioCtxDiary = new AudioContextClass();
            masterGainDiary = audioCtxDiary.createGain();
            masterGainDiary.connect(audioCtxDiary.destination);
        }
    }

    if (audioCtxDiary && audioCtxDiary.state === 'suspended') {
        audioCtxDiary.resume();
    }

    bersihkanNodeAudioSintesis();
    sedangMemutarBacksoundDiary = true;
    backsoundDiPauseManual = false;

    const nilaiVol = sliderVolumeDiary ? (Number(sliderVolumeDiary.value) / 100) : 0.55;
    if (masterGainDiary && audioCtxDiary) {
        masterGainDiary.gain.setValueAtTime(Math.max(0.01, nilaiVol * 0.45), audioCtxDiary.currentTime);
    }

    // Jika pengguna memilih file MP3 lokal atau menempelkan link file audio langsung (.mp3/.ogg/.wav)
    if (audioFilePlayerDiary.src) {
        audioFilePlayerDiary.volume = nilaiVol;
        audioFilePlayerDiary.play().catch(() => {});
    } else if (/^https?:\/\/.+\.(mp3|ogg|wav|m4a)(\?.*)?$/i.test(namaBacksound)) {
        audioFilePlayerDiary.src = namaBacksound;
        audioFilePlayerDiary.volume = nilaiVol;
        audioFilePlayerDiary.play().catch(() => {});
    }

    // Cek apakah backsound merujuk ke link YouTube (atau cocok dengan lagu di koleksi yang punya link YouTube)
    let urlYoutubeBacksound = '';
    if (ekstrakIdVideoYouTube(namaBacksound)) {
        urlYoutubeBacksound = namaBacksound;
    } else {
        const laguCocok = koleksiKomik.find((k) => {
            if (normalisasiKategori(k.kategori) !== 'Lagu / Soundtrack' || !k.linkLagu) return false;
            return namaBacksound.toLowerCase().includes((k.judul || '').toLowerCase());
        });
        if (laguCocok && ekstrakIdVideoYouTube(laguCocok.linkLagu)) {
            urlYoutubeBacksound = laguCocok.linkLagu;
        }
    }

    if (wadahEmbedAudioDiary) {
        const ytId = ekstrakIdVideoYouTube(urlYoutubeBacksound);
        if (ytId) {
            wadahEmbedAudioDiary.style.display = 'block';
            wadahEmbedAudioDiary.innerHTML = `<iframe width="100%" height="68" src="https://www.youtube.com/embed/${ytId}?autoplay=1&loop=1&playlist=${ytId}" title="Backsound YouTube" frameborder="0" allow="autoplay; encrypted-media" style="border-radius:10px;"></iframe>`;
        } else {
            wadahEmbedAudioDiary.style.display = 'none';
            wadahEmbedAudioDiary.innerHTML = '';
        }
    }

    // Jalankan lapisan frekuensi emosional (Ambient Pad + Binaural Warmth + Dentingan Piano Emosi)
    if (audioCtxDiary && masterGainDiary) {
        const now = audioCtxDiary.currentTime;
        const frekKiri = konfig.baseHz;
        const frekKanan = konfig.baseHz + konfig.binauralOffset;

        const osc1 = audioCtxDiary.createOscillator();
        const osc2 = audioCtxDiary.createOscillator();
        const gainPad = audioCtxDiary.createGain();
        const filterPad = audioCtxDiary.createBiquadFilter();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(frekKiri, now);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(frekKanan, now);

        filterPad.type = 'lowpass';
        filterPad.frequency.setValueAtTime(420, now);

        gainPad.gain.setValueAtTime(0.001, now);
        gainPad.gain.linearRampToValueAtTime(0.18, now + 1.5);

        osc1.connect(filterPad);
        osc2.connect(filterPad);
        filterPad.connect(gainPad);
        gainPad.connect(masterGainDiary);

        osc1.start(now);
        osc2.start(now);
        padOscillatorsDiary.push(osc1, osc2);

        if (konfig.pakaiHujanLembut) {
            buatSuaraHujanLembut();
        }

        mainkanDentinganPianoEmosi(konfig);
        timerArpeggioDiary = setInterval(() => {
            mainkanDentinganPianoEmosi(konfig);
        }, 2800);
    }

    perbaruiTampilanPlayerDiary(namaBacksound, konfig);
}

function pauseBacksoundDiary(manual = true) {
    sedangMemutarBacksoundDiary = false;
    if (manual) backsoundDiPauseManual = true;

    bersihkanNodeAudioSintesis();
    try {
        audioFilePlayerDiary.pause();
    } catch (e) {
        // Abaikan
    }
    if (wadahEmbedAudioDiary) {
        wadahEmbedAudioDiary.innerHTML = '';
        wadahEmbedAudioDiary.style.display = 'none';
    }

    const konfig = dapatkanKonfigurasiFrekuensiEmosi();
    const namaBacksound = inputLaguDiary ? inputLaguDiary.value.trim() : '';
    perbaruiTampilanPlayerDiary(namaBacksound, konfig);
}

if (btnTogglePlayDiary) {
    btnTogglePlayDiary.addEventListener('click', () => {
        if (sedangMemutarBacksoundDiary) {
            pauseBacksoundDiary(true);
        } else {
            if (inputLaguDiary && !inputLaguDiary.value.trim()) {
                inputLaguDiary.value = '🌌 Alunan Frekuensi Emosi (432 Hz)';
            }
            mulaiPutarBacksoundDiary();
        }
    });
}

if (sliderVolumeDiary) {
    sliderVolumeDiary.addEventListener('input', () => {
        const nilaiVol = Number(sliderVolumeDiary.value) / 100;
        if (masterGainDiary && audioCtxDiary) {
            masterGainDiary.gain.setValueAtTime(Math.max(0.001, nilaiVol * 0.45), audioCtxDiary.currentTime);
        }
        audioFilePlayerDiary.volume = nilaiVol;
    });
}

let timerAutoPlayInputLagu = null;
if (inputLaguDiary) {
    inputLaguDiary.addEventListener('input', () => {
        if (timerAutoPlayInputLagu) clearTimeout(timerAutoPlayInputLagu);
        const teks = inputLaguDiary.value.trim();
        if (!teks) {
            pauseBacksoundDiary(false);
            if (barPlayerDiary) barPlayerDiary.style.display = 'none';
            return;
        }
        // Otomatis putar begitu backsound ditambahkan/diketik!
        timerAutoPlayInputLagu = setTimeout(() => {
            mulaiPutarBacksoundDiary(teks);
        }, 420);
    });
}

if (selectFrekuensiDiary) {
    selectFrekuensiDiary.addEventListener('change', () => {
        if (inputLaguDiary && !inputLaguDiary.value.trim()) {
            const labelPilihan = selectFrekuensiDiary.options[selectFrekuensiDiary.selectedIndex].text;
            inputLaguDiary.value = labelPilihan;
        }
        mulaiPutarBacksoundDiary();
    });
}

if (btnPilihFileAudioDiary && inputFileAudioDiary) {
    btnPilihFileAudioDiary.addEventListener('click', () => inputFileAudioDiary.click());
    inputFileAudioDiary.addEventListener('change', () => {
        if (inputFileAudioDiary.files && inputFileAudioDiary.files[0]) {
            const file = inputFileAudioDiary.files[0];
            audioFilePlayerDiary.src = URL.createObjectURL(file);
            if (inputLaguDiary && !inputLaguDiary.value.trim()) {
                inputLaguDiary.value = file.name.replace(/\.[^/.]+$/, '');
            }
            mulaiPutarBacksoundDiary(inputLaguDiary.value);
        }
    });
}

function dapatkanTanggalHariIniISO() {
    const skrg = new Date();
    const yyyy = skrg.getFullYear();
    const mm = String(skrg.getMonth() + 1).padStart(2, '0');
    const dd = String(skrg.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function formatTanggalcantikIndonesia(isoDate) {
    if (!isoDate) return 'Hari Ini';
    try {
        const [y, m, d] = isoDate.split('-').map(Number);
        const tgl = new Date(y, (m || 1) - 1, d || 1);
        return tgl.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    } catch (e) {
        return isoDate;
    }
}

function dapatkanKeyPinDiary() {
    const uid = userSaatIni ? userSaatIni.uid : 'guest';
    return `historysaver_diary_pin_${uid}`;
}

function setMoodDiaryPilihan(mood) {
    moodDiaryAktif = mood || '😊 Senang';
    pilihanMoodDiary.forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-mood') === moodDiaryAktif);
    });
    if (sedangMemutarBacksoundDiary) {
        mulaiPutarBacksoundDiary();
    }
}

pilihanMoodDiary.forEach((btn) => {
    btn.addEventListener('click', () => {
        setMoodDiaryPilihan(btn.getAttribute('data-mood'));
    });
});

function resetFormDiary() {
    if (!formDiaryRahasia) return;
    formDiaryRahasia.reset();
    if (inputTanggalDiary) inputTanggalDiary.value = dapatkanTanggalHariIniISO();
    setMoodDiaryPilihan('😊 Senang');
    diarySedangDiedit = null;
    fotoDiarySaatIni = null;
    audioFilePlayerDiary.src = '';
    pauseBacksoundDiary(false);
    if (barPlayerDiary) barPlayerDiary.style.display = 'none';
    if (previewFotoDiaryImg) previewFotoDiaryImg.src = '';
    if (previewFotoDiaryWadah) previewFotoDiaryWadah.style.display = 'none';
    if (btnSimpanDiary) btnSimpanDiary.textContent = '✨ Simpan Cerita Hari Ini';
    if (btnBatalEditDiary) btnBatalEditDiary.style.display = 'none';
}

function bukaRuangDiaryRahasia() {
    if (!userSaatIni) {
        modalAuth.style.display = 'flex';
        return;
    }
    if (!modalDiaryRahasia) return;

    if (!diarySedangDiedit && inputTanggalDiary && !inputTanggalDiary.value) {
        inputTanggalDiary.value = dapatkanTanggalHariIniISO();
    }

    perbaruiDatalistLaguDiary();

    const pinTersimpan = localStorage.getItem(dapatkanKeyPinDiary());
    modalDiaryRahasia.style.display = 'flex';

    if (pinTersimpan) {
        layarPinDiary.style.display = 'block';
        kontenUtamaDiary.style.display = 'none';
        inputPinDiary.value = '';
        pesanErrorPin.textContent = '';
        setTimeout(() => inputPinDiary.focus(), 80);
    } else {
        layarPinDiary.style.display = 'none';
        kontenUtamaDiary.style.display = 'block';
        tampilkanDaftarDiary();
    }
}

function tutupRuangDiaryRahasia() {
    if (!modalDiaryRahasia) return;
    pauseBacksoundDiary(false);
    modalDiaryRahasia.style.display = 'none';
    inputPinDiary.value = '';
    pesanErrorPin.textContent = '';
}

// Pemicu Rahasia 1: Klik 3x Cepat (Triple-Tap / Triple-Click) pada Logo "⚡ HistorySaver"
let jumlahKlikRahasia = 0;
let timerKlikRahasia = null;

if (navBrandRahasia) {
    navBrandRahasia.addEventListener('click', () => {
        jumlahKlikRahasia++;
        if (timerKlikRahasia) clearTimeout(timerKlikRahasia);

        if (jumlahKlikRahasia >= 3) {
            jumlahKlikRahasia = 0;
            bukaRuangDiaryRahasia();
        } else {
            timerKlikRahasia = setTimeout(() => {
                jumlahKlikRahasia = 0;
            }, 900);
        }
    });
}

// Pemicu Rahasia 3: Shortcut Keyboard Ctrl + Shift + D (atau Esc untuk langsung menyembunyikan)
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        if (modalDiaryRahasia && modalDiaryRahasia.style.display === 'flex') {
            tutupRuangDiaryRahasia();
        } else {
            bukaRuangDiaryRahasia();
        }
    } else if (e.key === 'Escape' && modalDiaryRahasia && modalDiaryRahasia.style.display === 'flex') {
        tutupRuangDiaryRahasia();
    }
});

if (btnTutupDiary) {
    btnTutupDiary.addEventListener('click', tutupRuangDiaryRahasia);
}

if (btnBatalPinDiary) {
    btnBatalPinDiary.addEventListener('click', tutupRuangDiaryRahasia);
}

if (modalDiaryRahasia) {
    modalDiaryRahasia.addEventListener('click', (e) => {
        if (e.target === modalDiaryRahasia) {
            tutupRuangDiaryRahasia();
        }
    });
}

if (formBukaPinDiary) {
    formBukaPinDiary.addEventListener('submit', (e) => {
        e.preventDefault();
        const pinTersimpan = localStorage.getItem(dapatkanKeyPinDiary());
        if (inputPinDiary.value === pinTersimpan) {
            layarPinDiary.style.display = 'none';
            kontenUtamaDiary.style.display = 'block';
            pesanErrorPin.textContent = '';
            tampilkanDaftarDiary();
        } else {
            pesanErrorPin.textContent = 'PIN tidak cocok. Coba lagi.';
        }
    });
}

if (btnAturPinDiary) {
    btnAturPinDiary.addEventListener('click', () => {
        const keyPin = dapatkanKeyPinDiary();
        const pinLama = localStorage.getItem(keyPin);

        if (pinLama) {
            const konfirmasiPin = prompt('Masukkan PIN saat ini untuk mengubah atau menghapus PIN:');
            if (konfirmasiPin === null) return;
            if (konfirmasiPin !== pinLama) {
                alert('PIN saat ini salah.');
                return;
            }
        }

        const pinBaru = prompt('Masukkan PIN baru untuk mengunci Ruang Rahasia (kosongkan jika ingin mematikan kunci PIN):', '');
        if (pinBaru === null) return;

        if (pinBaru.trim() === '') {
            localStorage.removeItem(keyPin);
            alert('🔓 Kunci PIN Ruang Rahasia telah dimatikan.');
        } else {
            localStorage.setItem(keyPin, pinBaru.trim());
            alert('🔒 Kunci PIN Ruang Rahasia berhasil diaktifkan!');
        }
    });
}

if (inputFotoDiary) {
    inputFotoDiary.addEventListener('change', async () => {
        if (inputFotoDiary.files && inputFotoDiary.files[0]) {
            fotoDiarySaatIni = await kecilkanFoto(inputFotoDiary.files[0]);
            previewFotoDiaryImg.src = fotoDiarySaatIni;
            previewFotoDiaryWadah.style.display = 'flex';
        }
    });
}

if (btnHapusFotoDiary) {
    btnHapusFotoDiary.addEventListener('click', () => {
        inputFotoDiary.value = '';
        fotoDiarySaatIni = null;
        previewFotoDiaryImg.src = '';
        previewFotoDiaryWadah.style.display = 'none';
    });
}

if (btnBatalEditDiary) {
    btnBatalEditDiary.addEventListener('click', resetFormDiary);
}

if (formDiaryRahasia) {
    formDiaryRahasia.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!userSaatIni) return;

        btnSimpanDiary.textContent = 'Menyimpan Cerita...';
        btnSimpanDiary.disabled = true;

        const dataSimpan = {
            uid: userSaatIni.uid,
            kategori: KATEGORI_DIARY_RAHASIA,
            tanggalDiary: inputTanggalDiary.value || dapatkanTanggalHariIniISO(),
            judul: inputJudulDiary.value.trim(),
            moodDiary: moodDiaryAktif,
            isiDiary: inputIsiDiary.value.trim(),
            laguDiary: inputLaguDiary.value.trim() || null,
            frekuensiDiary: selectFrekuensiDiary ? selectFrekuensiDiary.value : '432',
            sampul: fotoDiarySaatIni || null,
            waktuUpdate: Date.now()
        };

        try {
            if (diarySedangDiedit) {
                await updateDoc(doc(db, "koleksi_komik", diarySedangDiedit.id), dataSimpan);
            } else {
                dataSimpan.waktuDibuat = Date.now();
                await addDoc(collection(db, "koleksi_komik"), dataSimpan);
            }

            resetFormDiary();
            await muatKomikDariCloud();
            tampilkanDaftarDiary();
        } finally {
            btnSimpanDiary.textContent = '✨ Simpan Cerita Hari Ini';
            btnSimpanDiary.disabled = false;
        }
    });
}

function tampilkanDaftarDiary() {
    if (!wadahDaftarDiary) return;
    wadahDaftarDiary.innerHTML = '';

    const kataKunci = (inputCariDiary ? inputCariDiary.value : '').toLowerCase();
    const filterMood = selectFilterMoodDiary ? selectFilterMoodDiary.value : 'Semua';

    const semuaDiary = koleksiKomik
        .filter((item) => item.kategori === KATEGORI_DIARY_RAHASIA)
        .sort((a, b) => {
            const tglA = a.tanggalDiary || '';
            const tglB = b.tanggalDiary || '';
            if (tglA !== tglB) return tglB.localeCompare(tglA);
            return (b.waktuDibuat || 0) - (a.waktuDibuat || 0);
        });

    const diaryTersaring = semuaDiary.filter((d) => {
        const gabunganTeks = `${d.judul || ''} ${d.isiDiary || ''} ${d.laguDiary || ''} ${d.tanggalDiary || ''}`.toLowerCase();
        const cocokKata = gabunganTeks.includes(kataKunci);
        const cocokMood = filterMood === 'Semua' || d.moodDiary === filterMood;
        return cocokKata && cocokMood;
    });

    if (totalDiaryBadge) {
        totalDiaryBadge.textContent = `${diaryTersaring.length} Cerita`;
    }

    if (diaryTersaring.length === 0) {
        wadahDaftarDiary.innerHTML = `<p style="color:#a1a1aa; text-align:center; padding: 30px 0;">Belum ada cerita harian yang tercatat. Yuk, ceritakan kejadian hari ini di atas!</p>`;
        return;
    }

    diaryTersaring.forEach((item) => {
        const kartu = document.createElement('div');
        kartu.className = 'diary-entry-card';

        const tanggalCantik = formatTanggalcantikIndonesia(item.tanggalDiary);
        const fotoHTML = item.sampul
            ? `<img src="${item.sampul}" alt="Foto Kenangan" class="diary-entry-photo">`
            : '';
        const frekLabel = item.frekuensiDiary ? `${item.frekuensiDiary} Hz` : '432 Hz';
        const laguHTML = item.laguDiary
            ? `<button type="button" class="diary-entry-song" onclick="putarBacksoundRiwayatDiary('${item.id}')" style="cursor:pointer;" title="Klik untuk Memutar / Pause Backsound Cerita Ini">🎵 ${bersihkanTeks(item.laguDiary)} (${frekLabel}) • ▶️/⏸️</button>`
            : '';

        kartu.innerHTML = `
            <div class="diary-entry-top">
                <div class="diary-entry-meta">
                    <span class="diary-date-badge">📅 ${bersihkanTeks(tanggalCantik)}</span>
                    <span class="diary-mood-badge">${bersihkanTeks(item.moodDiary || '😊 Senang')}</span>
                </div>
                <div class="diary-entry-actions">
                    <button type="button" class="btn-aksi-lagu" onclick="editCeritaDiary('${item.id}')" title="Edit Cerita Ini">✏️</button>
                    <button type="button" class="btn-aksi-lagu" onclick="hapusCeritaDiary('${item.id}')" title="Hapus Cerita Ini">🗑️</button>
                </div>
            </div>
            <h4 class="diary-entry-title">${bersihkanTeks(item.judul)}</h4>
            <div class="diary-entry-story">${bersihkanTeks(item.isiDiary)}</div>
            ${laguHTML}
            ${fotoHTML}
        `;
        wadahDaftarDiary.appendChild(kartu);
    });
}

window.putarBacksoundRiwayatDiary = (idDokumen) => {
    const data = koleksiKomik.find((d) => d.id === idDokumen && d.kategori === KATEGORI_DIARY_RAHASIA);
    if (!data || !data.laguDiary) return;

    if (sedangMemutarBacksoundDiary && inputLaguDiary && inputLaguDiary.value === data.laguDiary) {
        pauseBacksoundDiary(true);
        return;
    }

    if (inputLaguDiary) inputLaguDiary.value = data.laguDiary;
    if (selectFrekuensiDiary && data.frekuensiDiary) {
        selectFrekuensiDiary.value = data.frekuensiDiary;
    }
    setMoodDiaryPilihan(data.moodDiary || '😊 Senang');
    mulaiPutarBacksoundDiary(data.laguDiary);
};

window.editCeritaDiary = (idDokumen) => {
    const data = koleksiKomik.find((d) => d.id === idDokumen && d.kategori === KATEGORI_DIARY_RAHASIA);
    if (!data) return;

    diarySedangDiedit = data;
    inputTanggalDiary.value = data.tanggalDiary || dapatkanTanggalHariIniISO();
    inputJudulDiary.value = data.judul || '';
    setMoodDiaryPilihan(data.moodDiary || '😊 Senang');
    inputIsiDiary.value = data.isiDiary || '';
    inputLaguDiary.value = data.laguDiary || '';
    if (selectFrekuensiDiary && data.frekuensiDiary) {
        selectFrekuensiDiary.value = data.frekuensiDiary;
    }
    if (data.laguDiary) {
        mulaiPutarBacksoundDiary(data.laguDiary);
    }
    fotoDiarySaatIni = data.sampul || null;

    if (fotoDiarySaatIni) {
        previewFotoDiaryImg.src = fotoDiarySaatIni;
        previewFotoDiaryWadah.style.display = 'flex';
    } else {
        previewFotoDiaryImg.src = '';
        previewFotoDiaryWadah.style.display = 'none';
    }

    btnSimpanDiary.textContent = '💾 Simpan Perubahan Cerita';
    btnBatalEditDiary.style.display = 'inline-block';
    formDiaryRahasia.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.hapusCeritaDiary = async (idDokumen) => {
    if (!confirm('Hapus cerita hari ini dari Ruang Rahasia?')) return;
    await deleteDoc(doc(db, "koleksi_komik", idDokumen));
    await muatKomikDariCloud();
    tampilkanDaftarDiary();
};

if (inputCariDiary) {
    inputCariDiary.addEventListener('input', tampilkanDaftarDiary);
}
if (selectFilterMoodDiary) {
    selectFilterMoodDiary.addEventListener('change', tampilkanDaftarDiary);
}