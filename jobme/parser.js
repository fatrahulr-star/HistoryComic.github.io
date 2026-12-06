(function (global) {
  'use strict';

  // Lines that are clearly headers, totals, metadata, or notes — NOT item entries
  const SKIP_PATTERNS = [
    /^total(\s+keseluruhan|\s+semua|\s+item|\s+order|\s+pesanan|\s+kue|\s+snack)?\s*[:=\-—]/i,
    /^grand\s*total\b/i,
    /^sub\s*total\b/i,
    /^jumlah\s*(total|keseluruhan)\b/i,
    /^rekap(itulasi)?\b/i,
    /^berikut\s+adalah\b/i,
    /^total\s+keseluruhan\s+dari\b/i,
    /^\(catatan\s*:/i,
    /^catatan\s*:/i,
    /^note\s*:/i,
    /^tanggal\s*[:=\-]/i,
    /^tgl\s*[:=\-]/i,
    /^hari\s*[:=\-]/i,
    /^cabang\s*[:=\-]/i,
    /^outlet\s*[:=\-]/i,
    /^store\s*[:=\-]/i,
    /^admin\s*[:=\-]/i,
    /^nama\s*(pemesan|klien|customer|pengirim|penerima)\s*[:=\-]/i,
    /^alamat\s*[:=\-]/i,
    /^no\.?\s*(hp|wa|telp)\s*[:=\-]/i,
    /^jam\s*(ambil|kirim|antar)\s*[:=\-]/i,
    /^===+|^---+|^___+|^\*\*\*+/,
    /^\[\d{1,2}[:.]\d{2}(?:,\s*\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})?\]/,
    /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4},?\s+\d{1,2}[:.]\d{2}/
  ];

  // Category heading pattern like "1. Kue Ulang Tahun (Birthday Cake) — Total: 158"
  const CATEGORY_HEADER_RE = /^\d+\.\s+.+[—\-–]\s*total\s*[:=]?\s*\d+/i;

  // Quantity unit words common in Indonesian bakery / retail orders
  const UNIT_WORDS = '(?:pcs|pc|buah|bh|biji|bj|box|boks|dus|pack|pak|bungkus|bks|loyang|lyg|slice|potong|ptg|cup|botol|btl|set|item|ikat|pax|toples|jar|ekor|lembar|lbr|kantong|ktg|bag)';

  const CHECK_EMOJI_RE = /(?:✅|☑️|✔️|✔|✓|☑)\uFE0F?/g;
  const CROSS_EMOJI_RE = /(?:❌|❎|✖️|✖|✗|✘)\uFE0F?/g;

  // Detect and extract ✅ / ❌ emojis anywhere in a line while preserving tabs
  function extractStatusEmojis(text) {
    const checkMatches = text.match(CHECK_EMOJI_RE);
    const crossMatches = text.match(CROSS_EMOJI_RE);
    const checkCount = checkMatches ? checkMatches.length : 0;
    const crossCount = crossMatches ? crossMatches.length : 0;
    let cleaned = text;
    if (checkCount > 0 || crossCount > 0) {
      cleaned = cleaned
        .replace(CHECK_EMOJI_RE, ' ')
        .replace(CROSS_EMOJI_RE, ' ')
        .replace(/\uFE0F/g, '')
        .replace(/[^\S\t]+/g, ' ')
        .trim();
    }
    return {
      cleaned,
      checkCount,
      crossCount,
      totalEmojiCount: checkCount + crossCount
    };
  }

  // Strip leading bullets or list numbering like "• ", "- ", "* ", "1. ", "1) ", "👉 "
  function stripLeadingMarkers(line) {
    let s = line.trim();
    const waPrefix = s.match(/^(?:\[\d{1,2}[:.]\d{2}(?:,\s*[\d\/\-]+)?\]|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:\s*[AP]M)?\s*-)\s*[^:]{1,40}:\s*(.+)$/i);
    if (waPrefix && waPrefix[1]) {
      s = waPrefix[1].trim();
    }
    // Strip bullet characters
    s = s.replace(/^[•●▪▸►‣⁃\-\*\+\>👉🔸🔹▫️▪️]+\s*/, '');
    // Strip numbered list prefix like "1. " or "12) " (must have dot or paren so we don't strip "5 Slice Coklat")
    s = s.replace(/^\d{1,3}[\.\)]\s+/, '');
    return s.trim();
  }

  // Evaluate simple addition expressions like "10 + 10" or "5+3+2"
  function parseSumExpression(expr) {
    const cleaned = expr.trim();
    if (/^\d+(?:\s*\+\s*\d+)+$/.test(cleaned)) {
      return cleaned.split('+').reduce((sum, n) => sum + parseInt(n.trim(), 10), 0);
    }
    if (/^\d+$/.test(cleaned)) {
      return parseInt(cleaned, 10);
    }
    return null;
  }

  // Extract item name and quantity from a single cleaned line.
  // Returns { name, qty, note } or null if no valid quantity found.
  function parseSingleLine(rawLine, options) {
    const opts = options || {};
    const trimmed = rawLine.trim();
    if (!trimmed) return { skipped: true, reason: 'Baris kosong' };

    // Extract ✅ / ❌ emojis from anywhere on the line (leading, middle, or trailing)
    const emojiInfo = extractStatusEmojis(trimmed);
    const cleanedRaw = emojiInfo.cleaned;
    if (!cleanedRaw) return { skipped: true, reason: 'Baris kosong' };

    if (CATEGORY_HEADER_RE.test(cleanedRaw)) {
      return { skipped: true, reason: 'Judul kategori / subtotal' };
    }

    for (const pattern of SKIP_PATTERNS) {
      if (pattern.test(cleanedRaw)) {
        return { skipped: true, reason: 'Header / total / catatan' };
      }
    }

    // Check if it looks like a pure heading ending with ":" and no quantity (e.g. "Orderan Cabang A:")
    if (emojiInfo.totalEmojiCount === 0 && /^[^:\d]{2,60}:$/.test(cleanedRaw)) {
      return { skipped: true, reason: 'Judul bagian' };
    }

    const line = stripLeadingMarkers(cleanedRaw);
    if (!line) return { skipped: true, reason: 'Baris kosong' };

    // Re-check skip after stripping bullets (e.g. "- Total: 50")
    for (const pattern of SKIP_PATTERNS) {
      if (pattern.test(line)) {
        return { skipped: true, reason: 'Header / total / catatan' };
      }
    }

    let name = null;
    let qty = null;
    let extraNote = '';

    // 1. Tab-separated (pasted from Excel / Google Sheets): "Item Name\t12" or "12\tItem Name"
    if (line.includes('\t')) {
      const cols = line.split('\t').map(c => c.trim()).filter(Boolean);
      if (cols.length >= 2) {
        // Check last column for qty
        const lastColClean = cols[cols.length - 1].replace(new RegExp('\\s*' + UNIT_WORDS + '\\.?$', 'i'), '').trim();
        const lastQty = parseSumExpression(lastColClean);
        if (lastQty !== null && lastQty > 0) {
          qty = lastQty;
          name = cols.slice(0, -1).join(' ').trim();
        } else {
          // Check first column for qty (if not just a row number when there are 3+ cols)
          const firstColClean = cols[0].replace(new RegExp('\\s*' + UNIT_WORDS + '\\.?$', 'i'), '').trim();
          const firstQty = parseSumExpression(firstColClean);
          if (cols.length === 2 && firstQty !== null && firstQty > 0) {
            qty = firstQty;
            name = cols[1].trim();
          } else if (cols.length >= 3) {
            // Maybe col 0 is row number, col 1 is name, col 2 is qty
            const col2Clean = cols[2].replace(new RegExp('\\s*' + UNIT_WORDS + '\\.?$', 'i'), '').trim();
            const col2Qty = parseSumExpression(col2Clean);
            if (col2Qty !== null && col2Qty > 0) {
              qty = col2Qty;
              name = cols[1].trim();
            }
          }
        }
      }
    }

    // 2. Explicit separator with colon or equals:
    //    "Bdy Uk 12 Bulat (⚫): 91"
    //    "Topi HBD 5k: 20 (10 + tambahan 10)"
    //    "Bolu Gulung Coklat: 2 (terpisah dari Gulung Coklat biasa)"
    //    "Slice Coklat = 5 pcs"
    //    "Slice Coklat : 3 + 2"
    if (qty === null) {
      const sepRe = new RegExp(
        '^(.+?)\\s*[:=]\\s*(\\d+(?:\\s*\\+\\s*\\d+)*)\\s*(?:' + UNIT_WORDS + '\\.?)?(?:\\s*\\(([^)]*)\\))?\\s*$',
        'i'
      );
      const m = line.match(sepRe);
      if (m) {
        const parsedQty = parseSumExpression(m[2]);
        if (parsedQty !== null && parsedQty > 0) {
          name = m[1].trim();
          qty = parsedQty;
          extraNote = m[3] ? m[3].trim() : '';
        }
      }
    }

    // 3. Dash/em-dash separator: "Slice Coklat - 5" or "Slice Coklat — 5 pcs"
    //    Guard against catalog names like "Free Candles - 5" or "KOGEN Number Candles - 9"
    if (qty === null) {
      const dashRe = new RegExp(
        '^(.+?)\\s+[\\-–—|]\\s+(\\d+(?:\\s*\\+\\s*\\d+)*)\\s*(?:' + UNIT_WORDS + '\\.?)?(?:\\s*\\(([^)]*)\\))?\\s*$',
        'i'
      );
      const m = line.match(dashRe);
      if (m) {
        const isCandleNumberName = /\b(?:candles?|candels?)\s*$/i.test(m[1].trim()) && /^\d$/.test(m[2].trim());
        const parsedQty = parseSumExpression(m[2]);
        if (!isCandleNumberName && parsedQty !== null && parsedQty > 0) {
          name = m[1].trim();
          qty = parsedQty;
          extraNote = m[3] ? m[3].trim() : '';
        }
      }
    }

    // 4. Prefix multiplier: "5x Slice Coklat" or "5 x Slice Coklat" or "5 pcs Slice Coklat"
    if (qty === null) {
      const prefixMultRe = new RegExp(
        '^(\\d+)\\s*(?:x|×|' + UNIT_WORDS + '\\.?)\\s+(.+)$',
        'i'
      );
      const m = line.match(prefixMultRe);
      if (m) {
        const parsedQty = parseInt(m[1], 10);
        if (parsedQty > 0 && m[2].trim().length >= 2) {
          qty = parsedQty;
          name = m[2].trim();
        }
      }
    }

    // 5. Suffix multiplier: "Slice Coklat x5", "Slice Coklat x 5", "Slice Coklat 5x", "Slice Coklat 5 pcs"
    if (qty === null) {
      const suffixMultRe = new RegExp(
        '^(.+?)\\s+(?:(?:x|×)\\s*(\\d+)|(\\d+)\\s*(?:x|×|' + UNIT_WORDS + '\\.?))(?:\\s*\\(([^)]*)\\))?\\s*$',
        'i'
      );
      const m = line.match(suffixMultRe);
      if (m) {
        const numStr = m[2] || m[3];
        const parsedQty = parseInt(numStr, 10);
        if (parsedQty > 0 && m[1].trim().length >= 2) {
          name = m[1].trim();
          qty = parsedQty;
          extraNote = m[4] ? m[4].trim() : '';
        }
      }
    }

    // 6. Suffix quantity in parentheses/brackets at end: "Slice Coklat (5)" or "Slice Coklat [5]"
    //    (Avoid matching price like "(50k)" or "(Rp 50.000)")
    if (qty === null) {
      const parenQtyRe = new RegExp(
        '^(.+?)\\s*[\\(\\[]\\s*(\\d+(?:\\s*\\+\\s*\\d+)*)\\s*(?:' + UNIT_WORDS + '\\.?)?\\s*[\\)\\]]\\s*$',
        'i'
      );
      const m = line.match(parenQtyRe);
      if (m) {
        const parsedQty = parseSumExpression(m[2]);
        if (parsedQty !== null && parsedQty > 0 && m[1].trim().length >= 2) {
          name = m[1].trim();
          qty = parsedQty;
        }
      }
    }

    // 7. Trailing addition expression or standalone number:
    //    "Bdy Uk 12 ⚫ 15" or "Topi HBD 5k 10 + 10" or "Slice Coklat 5"
    //    Guard against product numbers like "Uk 12", "Isi 3", "No 5", "50k", "Premium 100", "Free Candles - 5"
    if (qty === null) {
      const trailingRe = /^(.+?)\s+(\d+(?:\s*\+\s*\d+)*)$/;
      const m = line.match(trailingRe);
      if (m) {
        const candidateName = m[1].trim();
        const candidateNumStr = m[2].trim();
        // Check if candidateName ends with a size/specifier keyword that makes the number part of the name
        const endsWithSpec = /(?:^|\s)(?:uk|ukuran|size|isi|no|nomor|#|tier|tingkat|lapis|level|type|tipe|kode|rp|idr|angka)\.?\s*$/i.test(candidateName);
        const isPremium100 = /\bball?on\s+premium$/i.test(candidateName) && candidateNumStr === '100';
        const isCandleDigit = /\b(?:candles?|candels?)\s*-$/i.test(candidateName) && /^\d$/.test(candidateNumStr);
        if (!endsWithSpec && !isPremium100 && !isCandleDigit && candidateName.length >= 2) {
          const parsedQty = parseSumExpression(candidateNumStr);
          if (parsedQty !== null && parsedQty > 0) {
            name = candidateName;
            qty = parsedQty;
          }
        }
      }
    }

    // 8. Leading standalone integer: "5 Slice Coklat" or "10 Papan Coklat Free"
    //    Only if the remainder starts with a letter (not "12 Bulat")
    if (qty === null) {
      const leadingNumRe = /^(\d+)\s+([A-Za-z].+)$/;
      const m = line.match(leadingNumRe);
      if (m) {
        const parsedQty = parseInt(m[1], 10);
        if (parsedQty > 0 && m[2].trim().length >= 2) {
          qty = parsedQty;
          name = m[2].trim();
        }
      }
    }

    // 9. Emoji tally fallback: if the line has ✅ or ❌ emojis without an explicit number,
    //    count each emoji (e.g., "Bdy 12 ✅" = 1, "Bdy 12 ❌" = 1, "Bdy 12 ✅✅✅" = 3, "Bdy 12 ❌❌" = 2)
    let countedByEmojiTally = false;
    if (qty === null && emojiInfo.totalEmojiCount > 0) {
      const cleanCandidate = line.replace(/[\s,:\-–—]+$/, '').trim();
      const isKnownCategoryHeading = /^(?:lapis cake|pudding cake|dessert cake|coffe|coffee|slice cake|layer pancake|bolu|dessert|fusion by chef|kerupuk\s*&\s*cookies|lilin jual|bucket|perlengkapan ulang tahun|snack\s*&\s*cookies)$/i.test(cleanCandidate);
      if (!isKnownCategoryHeading && (/[a-zA-Z]{2,}/.test(cleanCandidate) || /^[0-9]$/.test(cleanCandidate)) && cleanCandidate.length <= 85 && !/[?!]$/.test(cleanCandidate)) {
        name = cleanCandidate;
        qty = emojiInfo.totalEmojiCount;
        countedByEmojiTally = true;
      }
    }

    // 10. Optional fallback: if assumeOneIfNoQty is enabled and line looks like a real item name
    if (qty === null && opts.assumeOneIfNoQty) {
      const isKnownCategoryHeading = /^(?:lapis cake|pudding cake|dessert cake|coffe|coffee|slice cake|layer pancake|bolu|dessert|fusion by chef|kerupuk\s*&\s*cookies|lilin jual|bucket|perlengkapan ulang tahun|snack\s*&\s*cookies)$/i.test(line);
      // Must contain at least 2 letters (or single digit 0-9 candle) and not be a category heading
      if (!isKnownCategoryHeading && (/[a-zA-Z]{2,}/.test(line) || /^[0-9]$/.test(line)) && line.length <= 75 && !/[?!]$/.test(line)) {
        name = line;
        qty = 1;
      }
    }

    if (name && qty !== null && qty > 0) {
      // Clean trailing punctuation left on name
      name = name.replace(/[\s,:\-–—]+$/, '').trim();
      if (!name) {
        return { skipped: true, reason: 'Nama item kosong' };
      }
      let checkQty = 0;
      let crossQty = 0;
      if (countedByEmojiTally) {
        checkQty = emojiInfo.checkCount;
        crossQty = emojiInfo.crossCount;
      } else if (emojiInfo.checkCount > 0 && emojiInfo.crossCount === 0) {
        checkQty = qty;
      } else if (emojiInfo.crossCount > 0 && emojiInfo.checkCount === 0) {
        crossQty = qty;
      } else if (emojiInfo.checkCount > 0 && emojiInfo.crossCount > 0) {
        checkQty = emojiInfo.checkCount;
        crossQty = emojiInfo.crossCount;
      }
      return {
        skipped: false,
        name,
        qty,
        checkQty,
        crossQty,
        note: extraNote
      };
    }

    return { skipped: true, reason: 'Jumlah tidak terdeteksi' };
  }

  // Try splitting a line by comma or semicolon ONLY if every segment parses as a valid item+qty
  function splitInlineMultiItems(rawLine) {
    const trimmed = rawLine.trim();
    if (!trimmed) return [rawLine];
    // Don't split category headers or lines with colons at the end
    if (CATEGORY_HEADER_RE.test(trimmed)) return [rawLine];
    if (!trimmed.includes(',') && !trimmed.includes(';')) return [rawLine];

    const sep = trimmed.includes(';') ? ';' : ',';
    const parts = trimmed.split(sep).map(p => p.trim()).filter(Boolean);
    if (parts.length < 2) return [rawLine];

    // Check if EVERY part parses cleanly with a quantity (without assumeOne)
    const parsedAll = parts.every(p => {
      const res = parseSingleLine(p, { assumeOneIfNoQty: false });
      return !res.skipped && res.qty > 0;
    });

    return parsedAll ? parts : [rawLine];
  }

  // Expand common Indonesian bakery WhatsApp shorthand / typos when smartNormalize is enabled
  function expandCommonShorthand(text) {
    return text
      .replace(/\bcklt\b/gi, 'coklat')
      .replace(/\bstrwbrry\b|\bstwbrry\b|\bstrwbery\b/gi, 'strawberry')
      .replace(/\brainbw\b|\brnbw\b/gi, 'rainbow')
      .replace(/\bpancke\b|\bpancak\b|\bpncke\b/gi, 'pancake')
      .replace(/\bcheescke\b|\bcheescake\b|\bcheeseke\b|\bchescke\b/gi, 'cheesecake');
  }

  // Broad catalog section titles that should NOT be prepended onto already-complete child items
  const NON_PREFIX_HEADERS_RE = /^(?:kue ulang tahun|birthday cake|kerupuk\s*&\s*cookies|snack\s*&\s*cookies|lilin jual|perlengkapan ulang tahun|perlengkapan|fusion by chef|coffee\s*&\s*minuman)$/i;

  // Check if a raw line is a bullet/dash sub-item line (e.g. "- kelapa 3✅️", "• soya 3")
  function isBulletSubItemLine(rawLine) {
    return /^\s*[\-–—•●▪▸►‣⁃\*]\s+/.test(rawLine);
  }

  // Check if a raw line can serve as a parent variant group header (e.g. "Puding", "Dessert", "Gulung 95k", "slice cake")
  function extractParentHeader(rawLine) {
    const trimmed = rawLine.trim();
    if (!trimmed) return null;
    if (isBulletSubItemLine(trimmed)) return null;
    if (CATEGORY_HEADER_RE.test(trimmed)) return null;
    for (const pattern of SKIP_PATTERNS) {
      if (pattern.test(trimmed)) return null;
    }
    const emojiInfo = extractStatusEmojis(trimmed);
    // If it has ✅/❌ emojis, it's an item line itself (not a group heading)
    if (emojiInfo.totalEmojiCount > 0) return null;

    // If it already parses as an item with a quantity, it's an item line, not a group heading
    const testParse = parseSingleLine(trimmed, { assumeOneIfNoQty: false });
    if (!testParse.skipped) return null;

    const cleanHeader = trimmed.replace(/[:\-–—]+$/, '').trim();
    if (!cleanHeader || cleanHeader.length < 2 || cleanHeader.length > 50) return null;
    if (!/[a-zA-Z]{2,}/.test(cleanHeader)) return null;
    if (/[?!]$/.test(cleanHeader)) return null;
    if (NON_PREFIX_HEADERS_RE.test(cleanHeader)) return null;

    return cleanHeader;
  }

  // Combine a parent header (e.g. "Puding", "Gulung 95k") with a bullet sub-item name (e.g. "kelapa", "nanas")
  function combineParentAndChild(parentHeader, childName) {
    if (!parentHeader) return childName;
    const parentClean = parentHeader.trim();
    const childClean = childName.trim();
    const childLower = childClean.toLowerCase();

    // Extract optional trailing price from parent header (e.g. "Gulung 95k" -> base="Gulung", price="95k")
    const priceMatch = parentClean.match(/^(.+?)\s+(\d+k|\d+\.\d{3}|rp\.?\s*\d[\d.]*)$/i);
    const parentBase = priceMatch ? priceMatch[1].trim() : parentClean;
    const parentPrice = priceMatch ? priceMatch[2].trim() : '';

    // Avoid duplicating if child already starts with or includes the parent base word
    const baseFirstWord = expandCommonShorthand(parentBase).toLowerCase().split(/\s+/)[0];
    const childExpandedLower = expandCommonShorthand(childClean).toLowerCase();
    if (baseFirstWord.length >= 3 && childExpandedLower.includes(baseFirstWord)) {
      // Only append parent price if child doesn't already have a price
      if (parentPrice && !/\b\d+k\b|\b\d+\.\d{3}\b/i.test(childLower)) {
        return `${childClean} ${parentPrice}`;
      }
      return childClean;
    }

    // If parent is "Slice Cake" and child already says "Cake Potongan ...", don't duplicate
    if (/^slice\s+cake$/i.test(parentBase) && /\bcake\s+potongan\b|\bslice\b/i.test(childLower)) {
      return childClean;
    }

    if (parentPrice && !/\b\d+k\b|\b\d+\.\d{3}\b/i.test(childLower)) {
      return `${parentBase} ${childClean} ${parentPrice}`;
    }
    return `${parentBase} ${childClean}`;
  }

  // Normalize variant name for smart grouping
  function buildNormalizationKey(name, smartNormalize) {
    let key = name.trim().replace(/\s+/g, ' ');
    if (!smartNormalize) {
      return key.toLowerCase();
    }

    let n = expandCommonShorthand(key).toLowerCase();

    // Normalize common circle/square/love emojis and shorthand for Birthday Cakes
    n = n.replace(/[●◉⚫⭕⚪]/g, '⚫');
    n = n.replace(/[■⬛◼▪⬜]/g, '⬛');

    // Normalize "bdy 12" -> "bdy uk 12", "bdy 15" -> "bdy uk 15", "bdy 20" -> "bdy uk 20", "bdy 24" -> "bdy uk 24"
    n = n.replace(/\bbdy\s+(?=(?:12|14|15|16|18|20|22|24)\b)/g, 'bdy uk ');

    // Normalize "uk. 12" or "uk12" -> "uk 12"
    n = n.replace(/\buk\.?\s*(\d+)/g, 'uk $1');

    if (/\bbdy\b/.test(n)) {
      // Handle "(⚫ k)" or "⚫ k" or "karakter ⚫"
      n = n.replace(/\(\s*⚫\s*k\s*\)|(?<=\s)⚫\s*k\b/g, ' karakter (⚫ k)');
      n = n.replace(/\bkarakter\s+karakter\b/g, 'karakter');
      // If it has ⚫ (and not ⚫ k), normalize "⚫ (bulat)", "bulat (⚫)", "bulat ⚫", or bare "⚫"
      if (n.includes('⚫') && !n.includes('⚫ k')) {
        n = n.replace(/⚫\s*\(\s*bulat\s*\)|\b(?:bulat|blt)\s*(?:\(\s*⚫\s*\)|⚫)/g, 'bulat (⚫)');
        if (!/\bbulat\b/.test(n)) {
          n = n.replace(/\(\s*⚫\s*\)|⚫/g, ' bulat (⚫)');
        }
      } else if (/\b(?:bulat|blt)$/.test(n)) {
        n = n.replace(/\b(?:bulat|blt)$/, 'bulat (⚫)');
      }
      // If it has ⬛, normalize "⬛ (kotak)", "kotak (⬛)", or bare "⬛"
      if (n.includes('⬛')) {
        n = n.replace(/⬛\s*\(\s*kotak\s*\)|\b(?:kotak|ktk)\s*(?:\(\s*⬛\s*\)|⬛)/g, 'kotak (⬛)');
        if (!/\bkotak\b/.test(n)) {
          n = n.replace(/\(\s*⬛\s*\)|⬛/g, ' kotak (⬛)');
        }
      } else if (/\b(?:kotak|ktk)$/.test(n)) {
        n = n.replace(/\b(?:kotak|ktk)$/, 'kotak (⬛)');
      }
      // If it has 🤍 (Love)
      if (n.includes('🤍')) {
        n = n.replace(/🤍\s*\(\s*love\s*\)|\blove\s*(?:\(\s*🤍\s*\)|🤍)/g, 'love (🤍)');
      }
    }

    // Normalize "cokelat" -> "coklat"
    n = n.replace(/\bcokelat\b/g, 'coklat');
    // Normalize "stroberi" vs "strawberry"? Keep separate unless merged, or normalize spacing
    n = n.replace(/\s+/g, ' ').trim();
    return n;
  }

  // Format a clean display label when creating a new group from raw text
  function formatDisplayName(rawName, smartNormalize) {
    let s = rawName.trim().replace(/\s+/g, ' ');
    if (!smartNormalize) return s;

    // Expand common WA shorthand/typos cleanly (cklt -> Coklat, pancke -> Pancake, etc.)
    s = expandCommonShorthand(s);

    // Normalize uppercase price K (e.g. "6K" -> "6k", "165K" -> "165k" except when already kept)
    s = s.replace(/\b(\d+)K\b/g, '$1k');

    // Standardize circle/square symbols cleanly (preserve ⚪/⬜ when paired with "(Bulat)"/"(Kotak)")
    s = s.replace(/[●◉⚫⭕]/g, '⚫');
    s = s.replace(/[■⬛◼▪]/g, '⬛');

    // If all lowercase, all uppercase, or mixed shorthand from parent+child, apply clean Title Case
    const letters = s.replace(/[^a-zA-Z]/g, '');
    const isAllLower = letters.length > 0 && letters === letters.toLowerCase();
    const isAllUpper = letters.length > 3 && letters === letters.toUpperCase();
    const hasLowerWordAfterSpace = /\s+[a-z]{2,}/.test(s);

    if (isAllLower || isAllUpper || hasLowerWordAfterSpace) {
      const keepUpper = new Set(['HBD', 'PC', 'VIP', 'XL', 'XXL', 'OK', 'WA', 'MRC', 'KOGEN', 'UK']);
      const keepLower = new Set(['dan', 'dari', 'ke', 'di', 'with', 'by', 'k', 'k)']);
      s = s.split(' ').map((word, idx) => {
        if (!word) return word;
        const bare = word.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        if (keepUpper.has(bare) && word === word.toUpperCase()) return word;
        if (bare === 'HBD' || bare === 'MRC' || bare === 'KOGEN') return word.toUpperCase();
        if (/^\d+k$/i.test(word)) return word.toLowerCase();
        if (idx > 0 && keepLower.has(word.toLowerCase())) return word.toLowerCase();
        // Preserve already-capitalized/mixed words unless whole string was ALL CAPS
        if (!isAllUpper && /[A-Z]/.test(word)) return word;
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      }).join(' ');
    }

    // Standardize "Bdy 12" -> "Bdy Uk 12"
    s = s.replace(/\bBdy\s+(?=(?:12|14|15|16|18|20|22|24)\b)/gi, 'Bdy Uk ');
    s = s.replace(/\bUk\.?\s*(\d+)/gi, 'Uk $1');

    // Only normalize bare ⚫/⬛ or trailing bulat/kotak if not already using ⚪ (Bulat) / ⬜ (Kotak)
    if (/\bbdy\b/i.test(s) && !/⚫\s*k/i.test(s) && !s.includes('⚪')) {
      if (s.includes('⚫')) {
        if (!/\bbulat\b/i.test(s)) {
          s = s.replace(/\(\s*⚫\s*\)|⚫/, ' Bulat (⚫)');
        } else {
          s = s.replace(/\bbulat\s*(?:\(\s*⚫\s*\)|⚫)/i, 'Bulat (⚫)');
        }
      } else if (/\b(?:bulat|blt)$/i.test(s)) {
        s = s.replace(/\b(?:bulat|blt)$/i, 'Bulat (⚫)');
      }
    }
    if (/\bbdy\b/i.test(s) && !s.includes('⬜')) {
      if (s.includes('⬛')) {
        if (!/\bkotak\b/i.test(s)) {
          s = s.replace(/\(\s*⬛\s*\)|⬛/, ' Kotak (⬛)');
        } else {
          s = s.replace(/\bkotak\s*(?:\(\s*⬛\s*\)|⬛)/i, 'Kotak (⬛)');
        }
      } else if (/\b(?:kotak|ktk)$/i.test(s)) {
        s = s.replace(/\b(?:kotak|ktk)$/i, 'Kotak (⬛)');
      }
    }

    return s.replace(/\s+/g, ' ').trim();
  }

  /**
   * Main parse & aggregate function.
   * @param {string} rawText
   * @param {object} config
   *   - smartNormalize: boolean (default true)
   *   - assumeOneIfNoQty: boolean (default false)
   *   - aliases: Record<string, string> (normalized source key -> target display name)
   *   - categoryOverrides: Record<string, string> (lowercase display name -> categoryId)
   *   - categories: Array<Category>
   *   - sortBy: 'qty_desc' | 'qty_asc' | 'name_asc'
   */
  function parseAndAggregate(rawText, config) {
    const cfg = Object.assign({
      smartNormalize: true,
      assumeOneIfNoQty: false,
      statusFilter: 'all', // 'all' | 'check' | 'cross'
      aliases: {},
      categoryOverrides: {},
      categories: global.RekapCategorizer ? global.RekapCategorizer.DEFAULT_CATEGORIES : [],
      sortBy: 'qty_desc'
    }, config || {});

    const rawLines = (rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const itemMap = new Map();
    const skippedLines = [];
    let parsedEntryCount = 0;
    let checkTotal = 0;
    let crossTotal = 0;

    let activeParentHeader = null;

    rawLines.forEach((rawLine, idx) => {
      const lineNumber = idx + 1;
      // Blank line always ends any active parent variant group!
      // So "- conveti 30k 6✅️" after a blank line is treated as a standalone item, NOT part of the previous group.
      if (!rawLine.trim()) {
        activeParentHeader = null;
        return;
      }

      // Check if this line is a parent group header (e.g. "Puding", "Dessert", "slice cake", "kopi", "Gulung 95k")
      // immediately followed by a bullet sub-item line ("- ...")
      const nextLine = idx + 1 < rawLines.length ? rawLines[idx + 1] : '';
      const candidateParent = extractParentHeader(rawLine);
      if (candidateParent && isBulletSubItemLine(nextLine)) {
        activeParentHeader = candidateParent;
        return;
      }

      const isBullet = isBulletSubItemLine(rawLine);
      // Any non-bullet line (a new standalone item or metadata header) resets the parent group
      if (!isBullet) {
        activeParentHeader = null;
      }

      const segments = splitInlineMultiItems(rawLine);
      segments.forEach(segment => {
        const res = parseSingleLine(segment, { assumeOneIfNoQty: cfg.assumeOneIfNoQty });
        if (res.skipped) {
          if (res.reason !== 'Baris kosong') {
            skippedLines.push({
              lineNumber,
              text: segment.trim(),
              reason: res.reason
            });
          }
          return;
        }

        const effectiveName = (isBullet && activeParentHeader)
          ? combineParentAndChild(activeParentHeader, res.name)
          : res.name;

        checkTotal += res.checkQty || 0;
        crossTotal += res.crossQty || 0;

        // Apply optional status filter ('check' = only ✅, 'cross' = only ❌)
        let effectiveQty = res.qty;
        if (cfg.statusFilter === 'check') {
          if (!res.checkQty) return;
          effectiveQty = res.checkQty;
        } else if (cfg.statusFilter === 'cross') {
          if (!res.crossQty) return;
          effectiveQty = res.crossQty;
        }

        parsedEntryCount++;
        let displayName = formatDisplayName(effectiveName, cfg.smartNormalize);
        let normKey = buildNormalizationKey(displayName, cfg.smartNormalize);

        // Apply alias mapping (support chaining up to 3 hops safely)
        if (cfg.aliases) {
          let hops = 0;
          while (hops < 3) {
            const aliasTarget = cfg.aliases[normKey] || cfg.aliases[effectiveName.trim().toLowerCase()];
            if (!aliasTarget) break;
            const nextKey = buildNormalizationKey(aliasTarget, cfg.smartNormalize);
            if (nextKey === normKey && aliasTarget === displayName) break;
            displayName = aliasTarget;
            normKey = nextKey;
            hops++;
          }
        }

        if (itemMap.has(normKey)) {
          const existing = itemMap.get(normKey);
          existing.qty += effectiveQty;
          existing.checkQty += res.checkQty || 0;
          existing.crossQty += res.crossQty || 0;
          existing.entries.push({
            lineNumber,
            raw: segment.trim(),
            qty: effectiveQty,
            checkQty: res.checkQty || 0,
            crossQty: res.crossQty || 0,
            note: res.note
          });
          if (res.note && !existing.notes.includes(res.note)) {
            existing.notes.push(res.note);
          }
          // Prefer a nicer displayName if existing had no symbols and new has prettier casing
          if (existing.displayName.length < displayName.length && displayName.includes('(')) {
            existing.displayName = displayName;
          }
        } else {
          itemMap.set(normKey, {
            key: normKey,
            displayName,
            qty: effectiveQty,
            checkQty: res.checkQty || 0,
            crossQty: res.crossQty || 0,
            entries: [{
              lineNumber,
              raw: segment.trim(),
              qty: effectiveQty,
              checkQty: res.checkQty || 0,
              crossQty: res.crossQty || 0,
              note: res.note
            }],
            notes: res.note ? [res.note] : []
          });
        }
      });
    });

    // Classify every aggregated item
    const categoriesOrder = global.RekapCategorizer
      ? global.RekapCategorizer.getCategoryDisplayOrder(cfg.categories)
      : cfg.categories;

    const categoryBuckets = new Map();
    categoriesOrder.forEach(cat => {
      categoryBuckets.set(cat.id, {
        id: cat.id,
        name: cat.name,
        group: cat.group || 'food',
        color: cat.color || '#64748B',
        total: 0,
        items: []
      });
    });

    itemMap.forEach(item => {
      const catId = global.RekapCategorizer
        ? global.RekapCategorizer.classifyItem(item.displayName, cfg.categoryOverrides, cfg.categories)
        : 'lainnya';
      const bucket = categoryBuckets.get(catId) || categoryBuckets.get('lainnya');
      item.categoryId = bucket.id;
      bucket.items.push(item);
      bucket.total += item.qty;
    });

    // Sort items inside each bucket
    const sortFn = (a, b) => {
      if (cfg.sortBy === 'name_asc') {
        return a.displayName.localeCompare(b.displayName, 'id');
      }
      if (cfg.sortBy === 'qty_asc') {
        if (a.qty !== b.qty) return a.qty - b.qty;
        return a.displayName.localeCompare(b.displayName, 'id');
      }
      // default: qty_desc then alphabetical
      if (b.qty !== a.qty) return b.qty - a.qty;
      return a.displayName.localeCompare(b.displayName, 'id');
    };

    const activeCategories = [];
    let grandTotal = 0;
    let foodTotal = 0;
    let accessoryTotal = 0;
    let uniqueVariants = 0;

    categoryBuckets.forEach(bucket => {
      if (bucket.items.length === 0) return;
      bucket.items.sort(sortFn);
      activeCategories.push(bucket);
      grandTotal += bucket.total;
      uniqueVariants += bucket.items.length;
      if (bucket.group === 'accessory') {
        accessoryTotal += bucket.total;
      } else {
        foodTotal += bucket.total;
      }
    });

    return {
      grandTotal,
      foodTotal,
      accessoryTotal,
      checkTotal,
      crossTotal,
      uniqueVariants,
      parsedEntryCount,
      categories: activeCategories,
      allItems: Array.from(itemMap.values()),
      skippedLines
    };
  }

  // Format aggregated result into clean WhatsApp-ready Indonesian recap text
  function formatRecapText(result, options) {
    const opts = Object.assign({ includeIntro: true, includeBreakdown: false }, options || {});
    if (!result || result.grandTotal === 0) return '';

    const lines = [];
    if (opts.includeIntro) {
      const parts = [];
      if (result.foodTotal > 0) parts.push(`${result.foodTotal.toLocaleString('id-ID')} kue/snack`);
      if (result.accessoryTotal > 0) parts.push(`${result.accessoryTotal.toLocaleString('id-ID')} perlengkapan/aksesori`);
      const detail = parts.length > 0 ? ` (terdiri dari ${parts.join(' dan ')})` : '';
      lines.push(`Total keseluruhan dari semua varian dan perlengkapan adalah ${result.grandTotal.toLocaleString('id-ID')} item${detail}.`);
      lines.push('Berikut adalah rekapitulasi lengkap yang sudah digabungkan berdasarkan jenisnya:');
      lines.push('');
    }

    result.categories.forEach((cat, index) => {
      lines.push(`${index + 1}. ${cat.name} — Total: ${cat.total.toLocaleString('id-ID')}`);
      lines.push('');
      cat.items.forEach(item => {
        let suffix = '';
        if (opts.includeBreakdown && item.entries.length > 1) {
          const breakdown = item.entries.map(e => e.qty).join(' + ');
          suffix = ` (${breakdown})`;
        }
        lines.push(`• ${item.displayName}: ${item.qty.toLocaleString('id-ID')}${suffix}`);
      });
      lines.push('');
    });

    return lines.join('\n').trim();
  }

  // Format a single category for quick copy
  function formatSingleCategoryText(cat, indexNumber) {
    const lines = [];
    const prefix = indexNumber ? `${indexNumber}. ` : '';
    lines.push(`${prefix}${cat.name} — Total: ${cat.total.toLocaleString('id-ID')}`);
    lines.push('');
    cat.items.forEach(item => {
      lines.push(`• ${item.displayName}: ${item.qty.toLocaleString('id-ID')}`);
    });
    return lines.join('\n');
  }

  // Export CSV with UTF-8 BOM for Excel
  function formatCsv(result) {
    const rows = [['No', 'Kategori', 'Kelompok', 'Nama Varian', 'Jumlah', 'Jumlah Baris Sumber', 'Rincian Sumber']];
    let no = 1;
    result.categories.forEach(cat => {
      const groupLabel = cat.group === 'accessory' ? 'Perlengkapan/Aksesori' : 'Kue/Snack';
      cat.items.forEach(item => {
        const detail = item.entries.map(e => `${e.qty} (baris ${e.lineNumber})`).join('; ');
        rows.push([
          no++,
          cat.name,
          groupLabel,
          item.displayName,
          item.qty,
          item.entries.length,
          detail
        ]);
      });
    });

    const csvLines = rows.map(row =>
      row.map(cell => {
        const s = String(cell ?? '');
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
      }).join(',')
    );

    return '\uFEFF' + csvLines.join('\r\n');
  }

  global.RekapParser = {
    parseSingleLine,
    buildNormalizationKey,
    formatDisplayName,
    parseAndAggregate,
    formatRecapText,
    formatSingleCategoryText,
    formatCsv
  };
})(typeof window !== 'undefined' ? window : globalThis);
