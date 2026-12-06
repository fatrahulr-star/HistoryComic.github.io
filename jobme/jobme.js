(function () {
  'use strict';

  const STORAGE_KEYS = {
    DRAFT: 'jobme_rekap_draft_v1',
    ALIASES: 'jobme_rekap_aliases_v1',
    CAT_OVERRIDES: 'jobme_rekap_cat_overrides_v1',
    HISTORY: 'jobme_rekap_history_v1',
    SETTINGS: 'jobme_rekap_settings_v1'
  };

  const state = {
    rawText: '',
    smartNormalize: true,
    assumeOneIfNoQty: false,
    sortBy: 'qty_desc',
    activeTab: 'cards',
    mobileSection: 'input',
    activeCategoryFilter: 'all',
    statusFilter: 'all',
    searchQuery: '',
    mergeMode: false,
    selectedMergeKeys: new Set(),
    expandedBreakdownKeys: new Set(),
    sessionAliases: {},
    savedAliases: {},
    categoryOverrides: {},
    history: [],
    textIncludeIntro: true,
    textIncludeBreakdown: false,
    lastResult: null,
    initialized: false
  };

  const el = {};

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function copyToClipboard(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('jm-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('jm-hidden'), 2600);
  }

  function buildTemplate() {
    return `
      <div class="jobme-root">
        <div class="jm-header-bar">
          <div class="jm-header-left">
            <div class="jm-header-icon" aria-hidden="true">💼</div>
            <div>
              <h2 class="jm-header-title">Job Me — Rekap Otomatis Varian</h2>
              <p class="jm-header-sub">Tempel copy-an WhatsApp/Excel → langsung terjumlah ke 15 kategori (386 varian terdaftar)</p>
            </div>
          </div>
          <div class="jm-header-actions">
            <button type="button" id="jmBtnCatalog" class="jm-btn jm-btn-ghost jm-btn-sm">
              📖 Katalog <span id="jmCatalogBadge" class="jm-pill-badge jm-pill-soft">15</span>
            </button>
            <button type="button" id="jmBtnSample" class="jm-btn jm-btn-ghost jm-btn-sm">📄 Contoh</button>
            <button type="button" id="jmBtnHistory" class="jm-btn jm-btn-ghost jm-btn-sm">
              🕒 Riwayat <span id="jmHistoryBadge" class="jm-pill-badge jm-hidden">0</span>
            </button>
            <button type="button" id="jmBtnRules" class="jm-btn jm-btn-ghost jm-btn-sm">⚙️ Aturan</button>
          </div>
        </div>

        <!-- Mobile Switcher (Tempel / Hasil) -->
        <div class="jm-mobile-switcher">
          <button type="button" id="jmMobTabInput" class="jm-mob-tab active">📋 Tempel</button>
          <button type="button" id="jmMobTabOutput" class="jm-mob-tab">
            📊 Hasil <span id="jmMobTotalBadge" class="jm-pill-badge jm-hidden">0</span>
          </button>
        </div>

        <div id="jmWorkspace" class="jm-workspace jm-mobile-input">
          <!-- Left: Input Area -->
          <div id="jmPanelInput" class="jm-panel jm-panel-input">
            <div>
              <h3 class="jm-panel-title">1. Tempel Hasil Copy-an</h3>
              <p class="jm-panel-desc">Dukung format WA, grup tanda <code>-</code>, simbol ⚪/⬜/⚫/⬛/✅/❌, serta <code>10 + 10</code></p>
            </div>

            <div class="jm-input-toolbar">
              <button type="button" id="jmBtnPasteReplace" class="jm-btn jm-btn-primary jm-btn-sm">📋 Tempel</button>
              <button type="button" id="jmBtnPasteAppend" class="jm-btn jm-btn-secondary jm-btn-sm">➕ Tambah</button>
              <button type="button" id="jmBtnClear" class="jm-btn jm-btn-danger jm-btn-sm" title="Bersihkan teks">🗑 <span>Bersihkan</span></button>
            </div>

            <textarea
              id="jmRawInput"
              class="jm-textarea"
              spellcheck="false"
              placeholder="Tempel (Ctrl+V / Paste) daftar orderan WhatsApp atau Excel di sini...&#10;&#10;Contoh:&#10;Puding&#10;- kelapa 3✅&#10;- soya 3✅&#10;Bdy 20 ⚪ (Bulat) 240k: 2&#10;Topi HBD 5k: 10 + 10"
            ></textarea>

            <div class="jm-options-row">
              <label class="jm-toggle-chip">
                <input type="checkbox" id="jmOptNormalize" checked />
                <span>Normalisasi Pintar</span>
              </label>
              <label class="jm-toggle-chip">
                <input type="checkbox" id="jmOptAssumeOne" />
                <span>Tanpa angka = 1</span>
              </label>
              <div class="jm-sort-control">
                <label for="jmOptSort">Urut:</label>
                <select id="jmOptSort" class="jm-select-inline">
                  <option value="qty_desc">Terbanyak</option>
                  <option value="name_asc">A – Z</option>
                  <option value="qty_asc">Tersedikit</option>
                </select>
              </div>
            </div>

            <div id="jmStatusBar" class="jm-parse-status jm-hidden">
              <div class="jm-status-pills">
                <span class="jm-status-badge jm-status-ok">✓ <span id="jmStatParsed">0</span> entri</span>
                <span id="jmStatCheckBadge" class="jm-status-badge jm-status-check jm-hidden">✅ <span id="jmStatCheckTotal">0</span></span>
                <span id="jmStatCrossBadge" class="jm-status-badge jm-status-cross jm-hidden">❌ <span id="jmStatCrossTotal">0</span></span>
                <button type="button" id="jmBtnToggleSkipped" class="jm-status-badge jm-status-warn jm-hidden">
                  ⚠ <span id="jmStatSkipped">0</span> diabaikan
                </button>
              </div>
              <div id="jmSkippedDrawer" class="jm-skipped-drawer jm-hidden">
                <div class="jm-skipped-header">Baris yang tidak ikut dihitung (header, total lama, atau tanpa angka):</div>
                <ul id="jmSkippedList" class="jm-skipped-list"></ul>
              </div>
            </div>

            <button type="button" id="jmBtnMobGoResults" class="jm-mobile-jump-cta jm-hidden">
              <div class="jm-mobile-jump-text">
                <strong id="jmMobJumpSummary">0 item terhitung</strong>
                <span>Ketuk untuk lihat rekap &amp; salin ke WA</span>
              </div>
              <span class="jm-mobile-jump-arrow">Lihat Hasil →</span>
            </button>
          </div>

          <!-- Right: Results Area -->
          <div id="jmPanelOutput" class="jm-panel">
            <div class="jm-kpi-grid">
              <div class="jm-kpi-card jm-kpi-total">
                <span class="jm-kpi-label">Total Keseluruhan</span>
                <div class="jm-kpi-value-row"><strong id="jmKpiGrand" class="jm-kpi-value">0</strong><span class="jm-kpi-unit">item</span></div>
                <span id="jmKpiSub" class="jm-kpi-sub">Siap menghitung otomatis</span>
              </div>
              <div class="jm-kpi-card">
                <span class="jm-kpi-label">Kue &amp; Snack</span>
                <div class="jm-kpi-value-row"><strong id="jmKpiFood" class="jm-kpi-value">0</strong><span class="jm-kpi-unit">item</span></div>
                <span id="jmKpiFoodPct" class="jm-kpi-sub">0% dari total</span>
              </div>
              <div class="jm-kpi-card">
                <span class="jm-kpi-label">Perlengkapan</span>
                <div class="jm-kpi-value-row"><strong id="jmKpiAcc" class="jm-kpi-value">0</strong><span class="jm-kpi-unit">item</span></div>
                <span id="jmKpiAccPct" class="jm-kpi-sub">0% dari total</span>
              </div>
              <div class="jm-kpi-card">
                <span class="jm-kpi-label">Varian Unik</span>
                <div class="jm-kpi-value-row"><strong id="jmKpiUnique" class="jm-kpi-value">0</strong><span class="jm-kpi-unit">jenis</span></div>
                <span id="jmKpiCatCount" class="jm-kpi-sub">0 kategori aktif</span>
              </div>
            </div>

            <div class="jm-output-toolbar">
              <div class="jm-view-tabs">
                <button type="button" id="jmTabCards" class="jm-tab-btn active">Daftar Kategori</button>
                <button type="button" id="jmTabText" class="jm-tab-btn">Teks Siap Copy</button>
              </div>
              <div class="jm-export-actions">
                <button type="button" id="jmBtnCopyRecap" class="jm-btn jm-btn-primary jm-btn-sm" disabled>📋 Salin Rekap WA</button>
                <button type="button" id="jmBtnShareRecap" class="jm-btn jm-btn-success jm-btn-sm jm-hidden" disabled>📤 Bagikan WA</button>
                <button type="button" id="jmBtnExportCsv" class="jm-btn jm-btn-secondary jm-btn-sm" disabled>📥 CSV / Excel</button>
                <button type="button" id="jmBtnSaveHistory" class="jm-btn jm-btn-ghost jm-btn-sm" disabled>💾 Simpan</button>
              </div>
            </div>

            <div id="jmEmptyState" class="jm-empty-state">
              <div class="jm-empty-icon">📋</div>
              <h3>Tempel daftar orderan Anda</h3>
              <p>Semua varian yang sama akan langsung dijumlahkan dan dikelompokkan otomatis ke 15 kategori.</p>
              <button type="button" id="jmBtnEmptySample" class="jm-btn jm-btn-secondary">Coba Data Contoh Order Kue</button>
            </div>

            <div id="jmCardsContainer" class="jm-hidden">
              <div class="jm-filter-bar">
                <div class="jm-search-box">
                  <span>🔍</span>
                  <input type="search" id="jmSearchVariant" placeholder="Cari varian (mis. Bdy 12, Puding, Kopi)..." />
                </div>
                <button type="button" id="jmBtnToggleMerge" class="jm-btn jm-btn-ghost jm-btn-sm">🔗 Gabung</button>
              </div>

              <div id="jmEmojiFilterBar" class="jm-emoji-filter-bar jm-hidden">
                <span class="jm-emoji-filter-label">Emote:</span>
                <button type="button" class="jm-chip active" data-jm-status="all">Semua</button>
                <button type="button" class="jm-chip" data-jm-status="check">Hanya ✅ <span id="jmFilterCheckCnt" class="jm-chip-qty">0</span></button>
                <button type="button" class="jm-chip" data-jm-status="cross">Hanya ❌ <span id="jmFilterCrossCnt" class="jm-chip-qty">0</span></button>
              </div>

              <div id="jmCategoryChips" class="jm-category-chips"></div>

              <div id="jmMergeBar" class="jm-merge-bar jm-hidden">
                <span><strong id="jmMergeCount">0</strong> varian dipilih untuk digabung</span>
                <div class="jm-merge-bar-actions">
                  <button type="button" id="jmBtnExecMerge" class="jm-btn jm-btn-primary jm-btn-sm" disabled>Gabungkan</button>
                  <button type="button" id="jmBtnCancelMerge" class="jm-btn jm-btn-ghost jm-btn-sm">Batal</button>
                </div>
              </div>

              <div id="jmCategoriesList" class="jm-categories-list"></div>
            </div>

            <div id="jmTextContainer" class="jm-hidden">
              <div class="jm-text-controls">
                <label class="jm-toggle-chip">
                  <input type="checkbox" id="jmOptTextIntro" checked />
                  <span>Sertakan ringkasan pembuka</span>
                </label>
                <label class="jm-toggle-chip">
                  <input type="checkbox" id="jmOptTextBreakdown" />
                  <span>Tampilkan rincian angka (10 + 10)</span>
                </label>
              </div>
              <pre id="jmTextPreview" class="jm-text-pre"></pre>
            </div>
          </div>
        </div>

        <!-- Modal: Merge -->
        <div id="jmModalMerge" class="jm-modal-backdrop jm-hidden">
          <div class="jm-modal-card">
            <div class="jm-modal-header">
              <h3>Gabungkan Varian yang Dipilih</h3>
              <button type="button" class="jm-icon-close" data-jm-close="jmModalMerge">&times;</button>
            </div>
            <div class="jm-modal-body">
              <p class="jm-modal-hint">Varian berikut akan digabungkan jumlahnya menjadi satu nama:</p>
              <ul id="jmMergePreviewList" class="jm-merge-preview-list"></ul>
              <label class="jm-field-label" for="jmMergeTargetName">Nama varian hasil gabungan:</label>
              <input type="text" id="jmMergeTargetName" class="jm-text-input" />
              <div id="jmMergeQuickPicks" class="jm-quick-picks"></div>
              <label class="jm-toggle-chip">
                <input type="checkbox" id="jmMergeRemember" checked />
                <span>Ingat aturan gabungan ini otomatis untuk tempelan berikutnya</span>
              </label>
            </div>
            <div class="jm-modal-footer">
              <button type="button" class="jm-btn jm-btn-ghost" data-jm-close="jmModalMerge">Batal</button>
              <button type="button" id="jmBtnConfirmMerge" class="jm-btn jm-btn-primary">Gabungkan Varian</button>
            </div>
          </div>
        </div>

        <!-- Modal: History -->
        <div id="jmModalHistory" class="jm-modal-backdrop jm-hidden">
          <div class="jm-modal-card jm-modal-lg">
            <div class="jm-modal-header">
              <h3>Riwayat Rekap Job Me</h3>
              <button type="button" class="jm-icon-close" data-jm-close="jmModalHistory">&times;</button>
            </div>
            <div class="jm-modal-body">
              <div id="jmHistoryList" class="jm-history-list"></div>
            </div>
            <div class="jm-modal-footer">
              <button type="button" id="jmBtnClearHistory" class="jm-btn jm-btn-danger">Hapus Semua</button>
              <button type="button" class="jm-btn jm-btn-secondary" data-jm-close="jmModalHistory">Tutup</button>
            </div>
          </div>
        </div>

        <!-- Modal: Rules -->
        <div id="jmModalRules" class="jm-modal-backdrop jm-hidden">
          <div class="jm-modal-card jm-modal-lg">
            <div class="jm-modal-header">
              <h3>Aturan Gabung Varian &amp; Kategori</h3>
              <button type="button" class="jm-icon-close" data-jm-close="jmModalRules">&times;</button>
            </div>
            <div class="jm-modal-body">
              <div class="jm-rules-section">
                <h4>Aturan Gabung Varian (Alias)</h4>
                <p class="jm-modal-hint">Teks kiri otomatis dijumlahkan ke nama tujuan di sebelah kanan.</p>
                <div class="jm-add-alias-row">
                  <input type="text" id="jmNewAliasFrom" class="jm-text-input" placeholder="Nama asal (mis. Bdy 15 polos)" />
                  <input type="text" id="jmNewAliasTo" class="jm-text-input" placeholder="Gabung ke (mis. Bdy Uk 15 Bulat (⚫))" />
                  <button type="button" id="jmBtnAddAlias" class="jm-btn jm-btn-primary jm-btn-sm">Tambah</button>
                </div>
                <ul id="jmAliasList" class="jm-rules-list"></ul>
              </div>
              <div class="jm-rules-section">
                <h4>Penyesuaian Kategori Varian</h4>
                <ul id="jmOverridesList" class="jm-rules-list"></ul>
              </div>
            </div>
            <div class="jm-modal-footer">
              <button type="button" id="jmBtnResetRules" class="jm-btn jm-btn-danger">Reset Semua</button>
              <button type="button" class="jm-btn jm-btn-secondary" data-jm-close="jmModalRules">Selesai</button>
            </div>
          </div>
        </div>

        <!-- Modal: Catalog -->
        <div id="jmModalCatalog" class="jm-modal-backdrop jm-hidden">
          <div class="jm-modal-card jm-modal-xl">
            <div class="jm-modal-header">
              <div>
                <h3>Katalog 15 Kategori &amp; Varian Terdaftar</h3>
                <p id="jmCatalogSummary" class="jm-modal-hint" style="margin-top:2px;"></p>
              </div>
              <button type="button" class="jm-icon-close" data-jm-close="jmModalCatalog">&times;</button>
            </div>
            <div class="jm-modal-body">
              <div class="jm-search-box">
                <span>🔍</span>
                <input type="search" id="jmCatalogSearch" placeholder="Cari varian di katalog (mis. Bdy 24, Mooncake, Lilin, Bucket)..." />
              </div>
              <div id="jmCatalogList" class="jm-catalog-list"></div>
            </div>
            <div class="jm-modal-footer">
              <button type="button" class="jm-btn jm-btn-secondary" data-jm-close="jmModalCatalog">Tutup</button>
            </div>
          </div>
        </div>

        <div id="jmToast" class="jm-toast jm-hidden" role="status" aria-live="polite"></div>
      </div>
    `;
  }

  function cacheElements() {
    const map = {
      workspace: 'jmWorkspace',
      rawInput: 'jmRawInput',
      btnCatalog: 'jmBtnCatalog',
      catalogBadge: 'jmCatalogBadge',
      btnSample: 'jmBtnSample',
      btnEmptySample: 'jmBtnEmptySample',
      btnHistory: 'jmBtnHistory',
      historyBadge: 'jmHistoryBadge',
      btnRules: 'jmBtnRules',
      mobTabInput: 'jmMobTabInput',
      mobTabOutput: 'jmMobTabOutput',
      mobTotalBadge: 'jmMobTotalBadge',
      btnMobGoResults: 'jmBtnMobGoResults',
      mobJumpSummary: 'jmMobJumpSummary',
      btnPasteReplace: 'jmBtnPasteReplace',
      btnPasteAppend: 'jmBtnPasteAppend',
      btnClear: 'jmBtnClear',
      optNormalize: 'jmOptNormalize',
      optAssumeOne: 'jmOptAssumeOne',
      optSort: 'jmOptSort',
      statusBar: 'jmStatusBar',
      statParsed: 'jmStatParsed',
      statCheckBadge: 'jmStatCheckBadge',
      statCheckTotal: 'jmStatCheckTotal',
      statCrossBadge: 'jmStatCrossBadge',
      statCrossTotal: 'jmStatCrossTotal',
      btnToggleSkipped: 'jmBtnToggleSkipped',
      statSkipped: 'jmStatSkipped',
      skippedDrawer: 'jmSkippedDrawer',
      skippedList: 'jmSkippedList',
      kpiGrand: 'jmKpiGrand',
      kpiSub: 'jmKpiSub',
      kpiFood: 'jmKpiFood',
      kpiFoodPct: 'jmKpiFoodPct',
      kpiAcc: 'jmKpiAcc',
      kpiAccPct: 'jmKpiAccPct',
      kpiUnique: 'jmKpiUnique',
      kpiCatCount: 'jmKpiCatCount',
      tabCards: 'jmTabCards',
      tabText: 'jmTabText',
      btnCopyRecap: 'jmBtnCopyRecap',
      btnShareRecap: 'jmBtnShareRecap',
      btnExportCsv: 'jmBtnExportCsv',
      btnSaveHistory: 'jmBtnSaveHistory',
      emptyState: 'jmEmptyState',
      cardsContainer: 'jmCardsContainer',
      textContainer: 'jmTextContainer',
      searchVariant: 'jmSearchVariant',
      btnToggleMerge: 'jmBtnToggleMerge',
      emojiFilterBar: 'jmEmojiFilterBar',
      filterCheckCnt: 'jmFilterCheckCnt',
      filterCrossCnt: 'jmFilterCrossCnt',
      categoryChips: 'jmCategoryChips',
      mergeBar: 'jmMergeBar',
      mergeCount: 'jmMergeCount',
      btnExecMerge: 'jmBtnExecMerge',
      btnCancelMerge: 'jmBtnCancelMerge',
      categoriesList: 'jmCategoriesList',
      optTextIntro: 'jmOptTextIntro',
      optTextBreakdown: 'jmOptTextBreakdown',
      textPreview: 'jmTextPreview',
      modalMerge: 'jmModalMerge',
      mergePreviewList: 'jmMergePreviewList',
      mergeTargetName: 'jmMergeTargetName',
      mergeQuickPicks: 'jmMergeQuickPicks',
      mergeRemember: 'jmMergeRemember',
      btnConfirmMerge: 'jmBtnConfirmMerge',
      modalHistory: 'jmModalHistory',
      historyList: 'jmHistoryList',
      btnClearHistory: 'jmBtnClearHistory',
      modalRules: 'jmModalRules',
      newAliasFrom: 'jmNewAliasFrom',
      newAliasTo: 'jmNewAliasTo',
      btnAddAlias: 'jmBtnAddAlias',
      aliasList: 'jmAliasList',
      overridesList: 'jmOverridesList',
      btnResetRules: 'jmBtnResetRules',
      modalCatalog: 'jmModalCatalog',
      catalogSummary: 'jmCatalogSummary',
      catalogSearch: 'jmCatalogSearch',
      catalogList: 'jmCatalogList',
      toast: 'jmToast'
    };
    Object.entries(map).forEach(([k, id]) => {
      el[k] = document.getElementById(id);
    });
  }

  function loadPersisted() {
    state.savedAliases = loadJson(STORAGE_KEYS.ALIASES, {});
    state.categoryOverrides = loadJson(STORAGE_KEYS.CAT_OVERRIDES, {});
    state.history = loadJson(STORAGE_KEYS.HISTORY, []);
    const settings = loadJson(STORAGE_KEYS.SETTINGS, {});
    if (typeof settings.smartNormalize === 'boolean') state.smartNormalize = settings.smartNormalize;
    if (typeof settings.assumeOneIfNoQty === 'boolean') state.assumeOneIfNoQty = settings.assumeOneIfNoQty;
    if (settings.sortBy) state.sortBy = settings.sortBy;
    const draft = localStorage.getItem(STORAGE_KEYS.DRAFT);
    if (draft) state.rawText = draft;
  }

  function persistSettings() {
    saveJson(STORAGE_KEYS.SETTINGS, {
      smartNormalize: state.smartNormalize,
      assumeOneIfNoQty: state.assumeOneIfNoQty,
      sortBy: state.sortBy
    });
  }

  function setMobileSection(sec) {
    state.mobileSection = sec === 'output' ? 'output' : 'input';
    el.workspace.classList.toggle('jm-mobile-input', state.mobileSection === 'input');
    el.workspace.classList.toggle('jm-mobile-output', state.mobileSection === 'output');
    el.mobTabInput.classList.toggle('active', state.mobileSection === 'input');
    el.mobTabOutput.classList.toggle('active', state.mobileSection === 'output');
  }

  function updateHistoryBadge() {
    const count = state.history.length;
    el.historyBadge.textContent = String(count);
    el.historyBadge.classList.toggle('jm-hidden', count === 0);
  }

  function recalculate() {
    const result = window.RekapParser.parseAndAggregate(state.rawText, {
      smartNormalize: state.smartNormalize,
      assumeOneIfNoQty: state.assumeOneIfNoQty,
      statusFilter: state.statusFilter,
      aliases: Object.assign({}, state.savedAliases, state.sessionAliases),
      categoryOverrides: state.categoryOverrides,
      categories: window.RekapCategorizer.DEFAULT_CATEGORIES,
      sortBy: state.sortBy
    });

    if (state.statusFilter !== 'all' && result.checkTotal === 0 && result.crossTotal === 0) {
      state.statusFilter = 'all';
      return recalculate();
    }

    state.lastResult = result;

    const validKeys = new Set(result.allItems.map(i => i.key));
    for (const k of Array.from(state.selectedMergeKeys)) {
      if (!validKeys.has(k)) state.selectedMergeKeys.delete(k);
    }

    if (state.activeCategoryFilter !== 'all' && !result.categories.some(c => c.id === state.activeCategoryFilter)) {
      state.activeCategoryFilter = 'all';
    }

    renderStatus(result);
    renderKpis(result);
    renderOutputs(result);
    updateHistoryBadge();
  }

  function renderStatus(result) {
    const hasText = state.rawText.trim().length > 0;
    el.statusBar.classList.toggle('jm-hidden', !hasText);
    if (!hasText) return;

    el.statParsed.textContent = result.parsedEntryCount.toLocaleString('id-ID');
    el.statCheckBadge.classList.toggle('jm-hidden', result.checkTotal === 0);
    el.statCheckTotal.textContent = result.checkTotal.toLocaleString('id-ID');
    el.statCrossBadge.classList.toggle('jm-hidden', result.crossTotal === 0);
    el.statCrossTotal.textContent = result.crossTotal.toLocaleString('id-ID');

    const hasEmoji = result.checkTotal > 0 || result.crossTotal > 0;
    el.emojiFilterBar.classList.toggle('jm-hidden', !hasEmoji);
    if (hasEmoji) {
      el.filterCheckCnt.textContent = result.checkTotal.toLocaleString('id-ID');
      el.filterCrossCnt.textContent = result.crossTotal.toLocaleString('id-ID');
      el.emojiFilterBar.querySelectorAll('[data-jm-status]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-jm-status') === state.statusFilter);
      });
    }

    const skipCount = result.skippedLines.length;
    el.btnToggleSkipped.classList.toggle('jm-hidden', skipCount === 0);
    el.statSkipped.textContent = skipCount.toLocaleString('id-ID');
    if (skipCount === 0) {
      el.skippedDrawer.classList.add('jm-hidden');
      el.skippedList.innerHTML = '';
    } else {
      el.skippedList.innerHTML = result.skippedLines.map(s => `
        <li class="jm-skipped-item">
          <span class="jm-line-num">B${s.lineNumber}</span>
          <span class="jm-skipped-text" title="${escapeHtml(s.text)}">${escapeHtml(s.text)}</span>
          <span class="jm-skipped-reason">${escapeHtml(s.reason)}</span>
        </li>
      `).join('');
    }
  }

  function renderKpis(result) {
    const total = result.grandTotal;
    el.kpiGrand.textContent = total.toLocaleString('id-ID');
    el.kpiFood.textContent = result.foodTotal.toLocaleString('id-ID');
    el.kpiAcc.textContent = result.accessoryTotal.toLocaleString('id-ID');
    el.kpiUnique.textContent = result.uniqueVariants.toLocaleString('id-ID');

    if (total === 0) {
      el.kpiSub.textContent = 'Siap menghitung otomatis';
      el.kpiFoodPct.textContent = '0% dari total';
      el.kpiAccPct.textContent = '0% dari total';
      el.kpiCatCount.textContent = '0 kategori aktif';
    } else {
      const fPct = Math.round((result.foodTotal / total) * 100);
      const aPct = Math.round((result.accessoryTotal / total) * 100);
      el.kpiSub.textContent = `Dari ${result.parsedEntryCount.toLocaleString('id-ID')} baris`;
      el.kpiFoodPct.textContent = `${fPct}% dari total`;
      el.kpiAccPct.textContent = `${aPct}% dari total`;
      el.kpiCatCount.textContent = `${result.categories.length} kategori aktif`;
    }

    const hasResult = total > 0;
    el.btnCopyRecap.disabled = !hasResult;
    el.btnShareRecap.disabled = !hasResult;
    el.btnExportCsv.disabled = !hasResult;
    el.btnSaveHistory.disabled = !hasResult;

    el.btnMobGoResults.classList.toggle('jm-hidden', !hasResult);
    el.mobTotalBadge.classList.toggle('jm-hidden', !hasResult);
    if (hasResult) {
      el.mobJumpSummary.textContent = `${total.toLocaleString('id-ID')} item terhitung (${result.uniqueVariants} varian)`;
      el.mobTotalBadge.textContent = total > 999 ? '999+' : String(total);
    }
  }

  function renderOutputs(result) {
    const hasResult = result.grandTotal > 0;
    el.emptyState.classList.toggle('jm-hidden', hasResult);
    if (!hasResult) {
      el.cardsContainer.classList.add('jm-hidden');
      el.textContainer.classList.add('jm-hidden');
      return;
    }

    el.cardsContainer.classList.toggle('jm-hidden', state.activeTab !== 'cards');
    el.textContainer.classList.toggle('jm-hidden', state.activeTab !== 'text');

    if (state.activeTab === 'cards') {
      renderCategoryChips(result);
      renderMergeBar();
      renderCategoryCards(result);
    } else {
      el.textPreview.textContent = window.RekapParser.formatRecapText(result, {
        includeIntro: state.textIncludeIntro,
        includeBreakdown: state.textIncludeBreakdown
      });
    }
  }

  function renderCategoryChips(result) {
    const chips = [
      `<button type="button" class="jm-chip ${state.activeCategoryFilter === 'all' ? 'active' : ''}" data-jm-cat="all">
        Semua <span class="jm-chip-qty">${result.grandTotal.toLocaleString('id-ID')}</span>
      </button>`
    ];
    result.categories.forEach(cat => {
      const shortName = cat.name.split('(')[0].trim();
      chips.push(`
        <button type="button" class="jm-chip ${state.activeCategoryFilter === cat.id ? 'active' : ''}" data-jm-cat="${escapeHtml(cat.id)}">
          ${escapeHtml(shortName)} <span class="jm-chip-qty">${cat.total.toLocaleString('id-ID')}</span>
        </button>
      `);
    });
    el.categoryChips.innerHTML = chips.join('');
  }

  function renderMergeBar() {
    el.btnToggleMerge.classList.toggle('active-mode', state.mergeMode);
    el.mergeBar.classList.toggle('jm-hidden', !state.mergeMode);
    const cnt = state.selectedMergeKeys.size;
    el.mergeCount.textContent = String(cnt);
    el.btnExecMerge.disabled = cnt < 2;
  }

  function renderCategoryCards(result) {
    const query = state.searchQuery.trim().toLowerCase();
    const allCats = window.RekapCategorizer.DEFAULT_CATEGORIES;
    const parts = [];

    result.categories.forEach((cat, idx) => {
      if (state.activeCategoryFilter !== 'all' && state.activeCategoryFilter !== cat.id) return;
      const items = query ? cat.items.filter(i => i.displayName.toLowerCase().includes(query)) : cat.items;
      if (items.length === 0) return;

      const filteredTotal = items.reduce((s, i) => s + i.qty, 0);
      const maxQty = Math.max(...items.map(i => i.qty), 1);

      const rowsHtml = items.map(item => {
        const pct = Math.max(4, Math.round((item.qty / maxQty) * 100));
        const isSel = state.selectedMergeKeys.has(item.key);
        const isExp = state.expandedBreakdownKeys.has(item.key);
        const multi = item.entries.length;

        const catOpts = allCats.map(c =>
          `<option value="${escapeHtml(c.id)}" ${c.id === cat.id ? 'selected' : ''}>${escapeHtml(c.name.split('(')[0].trim())}</option>`
        ).join('');

        const breakdownHtml = isExp ? `
          <div class="jm-breakdown">
            <ul class="jm-breakdown-list">
              ${item.entries.map(e => `
                <li class="jm-breakdown-item">
                  <span><span class="jm-line-num">Baris ${e.lineNumber}:</span> <span class="jm-breakdown-raw">${escapeHtml(e.raw)}</span></span>
                  <span class="jm-breakdown-qty">+${e.qty.toLocaleString('id-ID')}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        ` : '';

        return `
          <li class="jm-variant-row ${isSel ? 'selected-for-merge' : ''}" data-jm-key="${escapeHtml(item.key)}">
            <div class="jm-variant-main">
              <div class="jm-variant-left">
                ${state.mergeMode ? `<input type="checkbox" class="jm-merge-checkbox" data-jm-merge="${escapeHtml(item.key)}" ${isSel ? 'checked' : ''} />` : ''}
                <div class="jm-variant-info">
                  <div class="jm-variant-name-line">
                    <span class="jm-variant-name">${escapeHtml(item.displayName)}</span>
                    ${item.checkQty > 0 ? `<span class="jm-mini-badge jm-mini-check">✅ ${item.checkQty.toLocaleString('id-ID')}</span>` : ''}
                    ${item.crossQty > 0 ? `<span class="jm-mini-badge jm-mini-cross">❌ ${item.crossQty.toLocaleString('id-ID')}</span>` : ''}
                    <button type="button" class="jm-source-btn" data-jm-breakdown="${escapeHtml(item.key)}">
                      ${multi > 1 ? `${multi} baris ${isExp ? '▴' : '▾'}` : `baris ${item.entries[0].lineNumber}`}
                    </button>
                  </div>
                  <div class="jm-bar-track"><div class="jm-bar-fill" style="width:${pct}%; background:${escapeHtml(cat.color)};"></div></div>
                </div>
              </div>
              <div class="jm-variant-right">
                <select class="jm-cat-move-select" data-jm-move="${escapeHtml(item.displayName)}" title="Pindah kategori">${catOpts}</select>
                <span class="jm-variant-qty">${item.qty.toLocaleString('id-ID')}</span>
              </div>
            </div>
            ${breakdownHtml}
          </li>
        `;
      }).join('');

      parts.push(`
        <article class="jm-cat-card">
          <div class="jm-cat-header">
            <div class="jm-cat-title-wrap">
              <span class="jm-cat-dot" style="background:${escapeHtml(cat.color)};"></span>
              <h4 class="jm-cat-title">${idx + 1}. ${escapeHtml(cat.name)}</h4>
            </div>
            <div class="jm-cat-right">
              <span class="jm-cat-total">Total: ${filteredTotal.toLocaleString('id-ID')}</span>
              <button type="button" class="jm-btn-copy-cat" data-jm-copycat="${escapeHtml(cat.id)}" data-jm-catnum="${idx + 1}">Salin</button>
            </div>
          </div>
          <ul class="jm-variant-list">${rowsHtml}</ul>
        </article>
      `);
    });

    el.categoriesList.innerHTML = parts.length
      ? parts.join('')
      : `<div class="jm-empty-state" style="padding:26px;"><p>Tidak ada varian cocok dengan "<strong>${escapeHtml(state.searchQuery)}</strong>".</p></div>`;
  }

  function renderCatalogModal(filterText) {
    const q = (filterText || '').trim().toLowerCase();
    const cats = window.RekapCategorizer.DEFAULT_CATEGORIES.filter(c => c.id !== 'lainnya');
    const totalVars = cats.reduce((s, c) => s + (c.catalog ? c.catalog.length : 0), 0);
    el.catalogBadge.textContent = String(cats.length);
    el.catalogSummary.textContent = `${cats.length} kategori • ${totalVars.toLocaleString('id-ID')} varian terdaftar (klik varian untuk tambah +1 ke input)`;

    const html = [];
    cats.forEach((cat, idx) => {
      const items = (cat.catalog || []).filter(n => !q || n.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q));
      if (!items.length) return;
      html.push(`
        <section class="jm-catalog-group">
          <div class="jm-catalog-group-header">
            <div class="jm-catalog-group-title">
              <span class="jm-cat-dot" style="background:${escapeHtml(cat.color)};"></span>
              <span>${idx + 1}. ${escapeHtml(cat.name)}</span>
            </div>
            <span class="jm-catalog-group-meta">${items.length} varian</span>
          </div>
          <div class="jm-catalog-tags">
            ${items.map(it => `<button type="button" class="jm-catalog-tag" data-jm-quickadd="${escapeHtml(it)}">${escapeHtml(it)}</button>`).join('')}
          </div>
        </section>
      `);
    });
    el.catalogList.innerHTML = html.length ? html.join('') : `<p class="jm-rule-empty">Varian "${escapeHtml(filterText)}" tidak ditemukan.</p>`;
  }

  function renderHistoryModal() {
    if (!state.history.length) {
      el.historyList.innerHTML = '<p class="jm-rule-empty">Belum ada riwayat rekap tersimpan.</p>';
      return;
    }
    el.historyList.innerHTML = state.history.map(h => {
      const dt = new Date(h.savedAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      return `
        <div class="jm-history-card">
          <div class="jm-history-meta">
            <h4>${escapeHtml(h.label)}</h4>
            <p>${dt} • <strong>${h.grandTotal.toLocaleString('id-ID')} item</strong> (${h.uniqueVariants} varian)</p>
          </div>
          <div class="jm-history-actions">
            <button type="button" class="jm-btn jm-btn-secondary jm-btn-sm" data-jm-loadhist="${escapeHtml(h.id)}">Muat</button>
            <button type="button" class="jm-btn jm-btn-danger jm-btn-sm" data-jm-delhist="${escapeHtml(h.id)}">Hapus</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderRulesModal() {
    const aliases = Object.entries(state.savedAliases);
    el.aliasList.innerHTML = aliases.length
      ? aliases.map(([k, v]) => `
          <li class="jm-rule-item">
            <span><code>${escapeHtml(k)}</code> → <strong>${escapeHtml(v)}</strong></span>
            <button type="button" class="jm-btn jm-btn-danger jm-btn-sm" data-jm-delalias="${escapeHtml(k)}">Hapus</button>
          </li>
        `).join('')
      : '<li class="jm-rule-empty">Belum ada aturan gabung varian.</li>';

    const catMap = new Map(window.RekapCategorizer.DEFAULT_CATEGORIES.map(c => [c.id, c.name]));
    const overrides = Object.entries(state.categoryOverrides);
    el.overridesList.innerHTML = overrides.length
      ? overrides.map(([k, cid]) => `
          <li class="jm-rule-item">
            <span><strong>${escapeHtml(k)}</strong> → ${escapeHtml(catMap.get(cid) || cid)}</span>
            <button type="button" class="jm-btn jm-btn-danger jm-btn-sm" data-jm-delovr="${escapeHtml(k)}">Reset</button>
          </li>
        `).join('')
      : '<li class="jm-rule-empty">Belum ada kategori varian yang diubah manual.</li>';
  }

  let debounceTimer = null;
  function handleTextChange(immediate) {
    state.rawText = el.rawInput.value;
    try { localStorage.setItem(STORAGE_KEYS.DRAFT, state.rawText); } catch {}
    clearTimeout(debounceTimer);
    if (immediate) recalculate();
    else debounceTimer = setTimeout(recalculate, 90);
  }

  function bindEvents() {
    el.rawInput.addEventListener('input', () => handleTextChange(false));
    el.rawInput.addEventListener('paste', () => setTimeout(() => handleTextChange(true), 10));

    el.btnPasteReplace.addEventListener('click', async () => {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt || !txt.trim()) { showToast('Clipboard kosong.'); return; }
        el.rawInput.value = txt;
        handleTextChange(true);
        showToast('Teks ditempel & langsung dijumlahkan!');
      } catch {
        el.rawInput.focus();
        showToast('Tekan tahan / Ctrl+V di kotak teks untuk menempel.');
      }
    });

    el.btnPasteAppend.addEventListener('click', async () => {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt || !txt.trim()) { showToast('Clipboard kosong.'); return; }
        const cur = el.rawInput.value.trim();
        el.rawInput.value = cur ? `${cur}\n\n${txt}` : txt;
        handleTextChange(true);
        showToast('Tempelan ditambahkan & dijumlahkan!');
      } catch {
        el.rawInput.focus();
        showToast('Tempel di baris paling bawah kotak teks.');
      }
    });

    el.btnClear.addEventListener('click', () => {
      if (!el.rawInput.value.trim()) return;
      el.rawInput.value = '';
      state.sessionAliases = {};
      state.selectedMergeKeys.clear();
      state.expandedBreakdownKeys.clear();
      state.mergeMode = false;
      state.statusFilter = 'all';
      handleTextChange(true);
      showToast('Input dibersihkan.');
    });

    const loadSample = () => {
      el.rawInput.value = window.RekapSamples.SAMPLE_RAW_WA;
      handleTextChange(true);
      showToast('Data contoh dimuat & langsung dijumlahkan!');
      if (window.innerWidth <= 768) setMobileSection('output');
    };
    el.btnSample.addEventListener('click', loadSample);
    el.btnEmptySample.addEventListener('click', loadSample);

    el.mobTabInput.addEventListener('click', () => setMobileSection('input'));
    el.mobTabOutput.addEventListener('click', () => setMobileSection('output'));
    el.btnMobGoResults.addEventListener('click', () => setMobileSection('output'));

    el.optNormalize.addEventListener('change', () => { state.smartNormalize = el.optNormalize.checked; persistSettings(); recalculate(); });
    el.optAssumeOne.addEventListener('change', () => { state.assumeOneIfNoQty = el.optAssumeOne.checked; persistSettings(); recalculate(); });
    el.optSort.addEventListener('change', () => { state.sortBy = el.optSort.value; persistSettings(); recalculate(); });
    el.btnToggleSkipped.addEventListener('click', () => el.skippedDrawer.classList.toggle('jm-hidden'));

    el.tabCards.addEventListener('click', () => {
      state.activeTab = 'cards';
      el.tabCards.classList.add('active');
      el.tabText.classList.remove('active');
      if (state.lastResult) renderOutputs(state.lastResult);
    });
    el.tabText.addEventListener('click', () => {
      state.activeTab = 'text';
      el.tabText.classList.add('active');
      el.tabCards.classList.remove('active');
      if (state.lastResult) renderOutputs(state.lastResult);
    });

    el.optTextIntro.addEventListener('change', () => { state.textIncludeIntro = el.optTextIntro.checked; if (state.lastResult) renderOutputs(state.lastResult); });
    el.optTextBreakdown.addEventListener('change', () => { state.textIncludeBreakdown = el.optTextBreakdown.checked; if (state.lastResult) renderOutputs(state.lastResult); });

    el.btnCopyRecap.addEventListener('click', async () => {
      if (!state.lastResult || !state.lastResult.grandTotal) return;
      const txt = window.RekapParser.formatRecapText(state.lastResult, {
        includeIntro: state.textIncludeIntro,
        includeBreakdown: state.textIncludeBreakdown
      });
      const ok = await copyToClipboard(txt);
      showToast(ok ? 'Rekap disalin! Siap ditempel ke WhatsApp.' : 'Gagal menyalin.');
    });

    if (navigator.share) {
      el.btnShareRecap.classList.remove('jm-hidden');
      const wrap = el.btnShareRecap.closest('.jm-export-actions');
      if (wrap) wrap.classList.add('has-share');
    }
    el.btnShareRecap.addEventListener('click', async () => {
      if (!state.lastResult || !state.lastResult.grandTotal) return;
      const txt = window.RekapParser.formatRecapText(state.lastResult, {
        includeIntro: state.textIncludeIntro,
        includeBreakdown: state.textIncludeBreakdown
      });
      try {
        await navigator.share({ title: 'Rekap Varian Order', text: txt });
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          await copyToClipboard(txt);
          showToast('Rekap disalin ke clipboard!');
        }
      }
    });

    el.btnExportCsv.addEventListener('click', () => {
      if (!state.lastResult || !state.lastResult.grandTotal) return;
      const csv = window.RekapParser.formatCsv(state.lastResult);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rekap-jobme-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('File CSV berhasil diunduh!');
    });

    el.btnSaveHistory.addEventListener('click', () => {
      if (!state.lastResult || !state.lastResult.grandTotal) return;
      const now = new Date();
      const def = `Rekap ${now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })} ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
      const label = window.prompt('Nama riwayat rekap:', def);
      if (label === null) return;
      state.history.unshift({
        id: Date.now().toString(36),
        label: label.trim() || def,
        savedAt: now.toISOString(),
        grandTotal: state.lastResult.grandTotal,
        uniqueVariants: state.lastResult.uniqueVariants,
        rawText: state.rawText
      });
      if (state.history.length > 30) state.history.pop();
      saveJson(STORAGE_KEYS.HISTORY, state.history);
      updateHistoryBadge();
      showToast('Rekap disimpan ke Riwayat!');
    });

    el.searchVariant.addEventListener('input', () => {
      state.searchQuery = el.searchVariant.value;
      if (state.lastResult) renderCategoryCards(state.lastResult);
    });

    el.emojiFilterBar.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-status]');
      if (!btn) return;
      state.statusFilter = btn.getAttribute('data-jm-status');
      recalculate();
    });

    el.categoryChips.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-cat]');
      if (!btn) return;
      state.activeCategoryFilter = btn.getAttribute('data-jm-cat');
      if (state.lastResult) {
        renderCategoryChips(state.lastResult);
        renderCategoryCards(state.lastResult);
      }
    });

    el.btnToggleMerge.addEventListener('click', () => {
      state.mergeMode = !state.mergeMode;
      if (!state.mergeMode) state.selectedMergeKeys.clear();
      renderMergeBar();
      if (state.lastResult) renderCategoryCards(state.lastResult);
    });

    el.btnCancelMerge.addEventListener('click', () => {
      state.mergeMode = false;
      state.selectedMergeKeys.clear();
      renderMergeBar();
      if (state.lastResult) renderCategoryCards(state.lastResult);
    });

    el.btnExecMerge.addEventListener('click', () => {
      if (!state.lastResult || state.selectedMergeKeys.size < 2) return;
      const sel = state.lastResult.allItems.filter(i => state.selectedMergeKeys.has(i.key)).sort((a, b) => b.qty - a.qty);
      const sum = sel.reduce((s, i) => s + i.qty, 0);
      el.mergePreviewList.innerHTML = sel.map(i => `<li><span>${escapeHtml(i.displayName)}</span><strong>${i.qty.toLocaleString('id-ID')}</strong></li>`).join('')
        + `<li style="border-top:1px solid #323242; padding-top:6px; color:#c4b5fd;"><strong>Total setelah digabung</strong><strong>${sum.toLocaleString('id-ID')}</strong></li>`;
      el.mergeTargetName.value = sel[0].displayName;
      el.mergeQuickPicks.innerHTML = sel.map(i => `<button type="button" class="jm-quick-pick-btn" data-jm-pick="${escapeHtml(i.displayName)}">Pakai: ${escapeHtml(i.displayName)}</button>`).join('');
      el.modalMerge.classList.remove('jm-hidden');
    });

    el.mergeQuickPicks.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-pick]');
      if (btn) el.mergeTargetName.value = btn.getAttribute('data-jm-pick');
    });

    el.btnConfirmMerge.addEventListener('click', () => {
      const target = el.mergeTargetName.value.trim();
      if (!target) { showToast('Isi nama tujuan terlebih dahulu.'); return; }
      const rem = el.mergeRemember.checked;
      const tKey = window.RekapParser.buildNormalizationKey(target, state.smartNormalize);
      state.selectedMergeKeys.forEach(k => {
        if (k === tKey) return;
        if (rem) state.savedAliases[k] = target;
        else state.sessionAliases[k] = target;
      });
      if (rem) saveJson(STORAGE_KEYS.ALIASES, state.savedAliases);
      state.selectedMergeKeys.clear();
      state.mergeMode = false;
      el.modalMerge.classList.add('jm-hidden');
      recalculate();
      showToast(`Digabungkan menjadi "${target}"`);
    });

    el.categoriesList.addEventListener('click', async e => {
      const copyBtn = e.target.closest('[data-jm-copycat]');
      if (copyBtn && state.lastResult) {
        const cid = copyBtn.getAttribute('data-jm-copycat');
        const num = Number(copyBtn.getAttribute('data-jm-catnum'));
        const cat = state.lastResult.categories.find(c => c.id === cid);
        if (cat) {
          await copyToClipboard(window.RekapParser.formatSingleCategoryText(cat, num));
          showToast(`Kategori "${cat.name}" disalin!`);
        }
        return;
      }
      const bBtn = e.target.closest('[data-jm-breakdown]');
      if (bBtn) {
        const k = bBtn.getAttribute('data-jm-breakdown');
        if (state.expandedBreakdownKeys.has(k)) state.expandedBreakdownKeys.delete(k);
        else state.expandedBreakdownKeys.add(k);
        if (state.lastResult) renderCategoryCards(state.lastResult);
        return;
      }
      if (state.mergeMode && !e.target.closest('select') && !e.target.closest('button')) {
        const row = e.target.closest('.jm-variant-row');
        if (row && e.target.type !== 'checkbox') {
          const k = row.getAttribute('data-jm-key');
          if (state.selectedMergeKeys.has(k)) state.selectedMergeKeys.delete(k);
          else state.selectedMergeKeys.add(k);
          renderMergeBar();
          if (state.lastResult) renderCategoryCards(state.lastResult);
        }
      }
    });

    el.categoriesList.addEventListener('change', e => {
      if (e.target.matches('.jm-merge-checkbox')) {
        const k = e.target.getAttribute('data-jm-merge');
        if (e.target.checked) state.selectedMergeKeys.add(k);
        else state.selectedMergeKeys.delete(k);
        renderMergeBar();
        const row = e.target.closest('.jm-variant-row');
        if (row) row.classList.toggle('selected-for-merge', e.target.checked);
        return;
      }
      if (e.target.matches('[data-jm-move]')) {
        const name = e.target.getAttribute('data-jm-move');
        state.categoryOverrides[name.trim().toLowerCase()] = e.target.value;
        saveJson(STORAGE_KEYS.CAT_OVERRIDES, state.categoryOverrides);
        recalculate();
        showToast(`"${name}" dipindahkan & diingat!`);
      }
    });

    // Catalog modal
    el.btnCatalog.addEventListener('click', () => {
      el.catalogSearch.value = '';
      renderCatalogModal('');
      el.modalCatalog.classList.remove('jm-hidden');
    });
    el.catalogSearch.addEventListener('input', () => renderCatalogModal(el.catalogSearch.value));
    el.catalogList.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-quickadd]');
      if (!btn) return;
      const item = btn.getAttribute('data-jm-quickadd');
      const cur = el.rawInput.value.trim();
      el.rawInput.value = cur ? `${cur}\n• ${item}: 1` : `• ${item}: 1`;
      handleTextChange(true);
      showToast(`Ditambahkan: ${item} (+1)`);
    });

    // History modal
    el.btnHistory.addEventListener('click', () => { renderHistoryModal(); el.modalHistory.classList.remove('jm-hidden'); });
    el.historyList.addEventListener('click', e => {
      const loadBtn = e.target.closest('[data-jm-loadhist]');
      if (loadBtn) {
        const f = state.history.find(h => h.id === loadBtn.getAttribute('data-jm-loadhist'));
        if (f) {
          el.rawInput.value = f.rawText;
          handleTextChange(true);
          el.modalHistory.classList.add('jm-hidden');
          showToast(`Memuat "${f.label}"`);
        }
        return;
      }
      const delBtn = e.target.closest('[data-jm-delhist]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-jm-delhist');
        state.history = state.history.filter(h => h.id !== id);
        saveJson(STORAGE_KEYS.HISTORY, state.history);
        updateHistoryBadge();
        renderHistoryModal();
      }
    });
    el.btnClearHistory.addEventListener('click', () => {
      if (!state.history.length || !window.confirm('Hapus semua riwayat Job Me?')) return;
      state.history = [];
      saveJson(STORAGE_KEYS.HISTORY, []);
      updateHistoryBadge();
      renderHistoryModal();
    });

    // Rules modal
    el.btnRules.addEventListener('click', () => { renderRulesModal(); el.modalRules.classList.remove('jm-hidden'); });
    el.btnAddAlias.addEventListener('click', () => {
      const f = el.newAliasFrom.value.trim();
      const t = el.newAliasTo.value.trim();
      if (!f || !t) { showToast('Isi nama asal dan tujuan.'); return; }
      const fk = window.RekapParser.buildNormalizationKey(f, state.smartNormalize);
      state.savedAliases[fk] = t;
      saveJson(STORAGE_KEYS.ALIASES, state.savedAliases);
      el.newAliasFrom.value = '';
      el.newAliasTo.value = '';
      renderRulesModal();
      recalculate();
      showToast('Aturan ditambahkan!');
    });
    el.aliasList.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-delalias]');
      if (!btn) return;
      delete state.savedAliases[btn.getAttribute('data-jm-delalias')];
      saveJson(STORAGE_KEYS.ALIASES, state.savedAliases);
      renderRulesModal();
      recalculate();
    });
    el.overridesList.addEventListener('click', e => {
      const btn = e.target.closest('[data-jm-delovr]');
      if (!btn) return;
      delete state.categoryOverrides[btn.getAttribute('data-jm-delovr')];
      saveJson(STORAGE_KEYS.CAT_OVERRIDES, state.categoryOverrides);
      renderRulesModal();
      recalculate();
    });
    el.btnResetRules.addEventListener('click', () => {
      if (!window.confirm('Reset semua aturan gabungan & kategori Job Me?')) return;
      state.savedAliases = {};
      state.sessionAliases = {};
      state.categoryOverrides = {};
      saveJson(STORAGE_KEYS.ALIASES, {});
      saveJson(STORAGE_KEYS.CAT_OVERRIDES, {});
      renderRulesModal();
      recalculate();
      showToast('Aturan direset.');
    });

    // Close modals
    document.querySelectorAll('[data-jm-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-jm-close');
        const m = document.getElementById(id);
        if (m) m.classList.add('jm-hidden');
      });
    });
    document.querySelectorAll('.jm-modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => { if (e.target === bd) bd.classList.add('jm-hidden'); });
    });
  }

  function initJobMe() {
    if (state.initialized) return;
    const mount = document.getElementById('panel-jobme');
    if (!mount) return;
    state.initialized = true;
    mount.innerHTML = buildTemplate();
    cacheElements();
    loadPersisted();
    el.optNormalize.checked = state.smartNormalize;
    el.optAssumeOne.checked = state.assumeOneIfNoQty;
    el.optSort.value = state.sortBy;
    el.rawInput.value = state.rawText;
    bindEvents();
    recalculate();
  }

  window.JobMeApp = { init: initJobMe };
  document.addEventListener('DOMContentLoaded', initJobMe);
})();
