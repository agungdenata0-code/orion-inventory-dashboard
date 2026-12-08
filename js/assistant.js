


const OrionAssistant = {
  
  DEFAULT_API_KEY: '',
  MODEL_NAME: 'openai/gpt-oss-120b',
  FALLBACK_MODELS: ['llama-3.3-70b-versatile', 'openai/gpt-oss-20b'],
  chatHistory: [],
  initialized: false,

  init() {
    if (this.initialized) return;

    this.toggleBtn = document.getElementById('btnTanyaOrion');
    this.modalEl = document.getElementById('orionAssistantModal');
    this.chatBody = document.getElementById('assistantChatBody');
    this.chatForm = document.getElementById('assistantChatForm');
    this.chatInput = document.getElementById('assistantInput');
    this.sendBtn = this.chatForm ? this.chatForm.querySelector('button[type="submit"]') : null;
    this.modeBadge = document.getElementById('aiModeBadge');

    if (!this.toggleBtn || !this.modalEl || !this.chatBody) return;
    this.initialized = true;

    this.modalInstance = bootstrap.Modal.getOrCreateInstance(this.modalEl);
    this.syncStatusBadge();

    
    this.toggleBtn.addEventListener('click', () => {
      this.syncStatusBadge();
      this.modalInstance.show();
    });

    
    this.modalEl.addEventListener('shown.bs.modal', () => {
      if (this.chatInput) this.chatInput.focus();
    });

    
    this.chatBody.addEventListener('click', (e) => {
      const copyDraftBtn = e.target.closest('.btn-copy-quote');
      if (copyDraftBtn) {
        const quoteBox = copyDraftBtn.closest('.ai-quote-box');
        const textEl = quoteBox ? quoteBox.querySelector('.ai-quote-text') : null;
        if (textEl) {
          this.copyTextToClipboard(textEl.innerText.trim(), copyDraftBtn, 'Tersalin!');
        }
        return;
      }

      const copyAllBtn = e.target.closest('.btn-copy-bot-msg');
      if (copyAllBtn) {
        const bubble = copyAllBtn.closest('.chat-bubble.bot');
        const contentEl = bubble ? bubble.querySelector('.bot-reply-content') : null;
        if (contentEl) {
          this.copyTextToClipboard(contentEl.innerText.trim(), copyAllBtn, 'Jawaban disalin');
        }
      }
    });

    
    const quickContainer = document.getElementById('assistantQuickPrompts');
    if (quickContainer) {
      quickContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.quick-chip');
        if (!chip) return;
        const text = chip.getAttribute('data-prompt') || chip.textContent.trim();
        this.handleUserQuestion(text);
      });
    }

    
    if (this.chatForm) {
      this.chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = this.chatInput.value.trim();
        if (!text) return;
        this.chatInput.value = '';
        this.handleUserQuestion(text);
      });
    }
  },

  copyTextToClipboard(text, btnEl, successLabel) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      const originalHtml = btnEl.innerHTML;
      btnEl.innerHTML = `<i class="bi bi-check2 me-1"></i>${successLabel}`;
      btnEl.classList.add('copied');
      setTimeout(() => {
        btnEl.innerHTML = originalHtml;
        btnEl.classList.remove('copied');
      }, 1800);

      if (typeof OrionNav !== 'undefined' && typeof OrionNav.showToast === 'function') {
        OrionNav.showToast('Teks berhasil disalin ke clipboard!');
      }
    });
  },

  isHostedEnv() {
    const host = window.location.hostname;
    return (
      window.location.protocol.startsWith('http') &&
      !['localhost', '127.0.0.1', ''].includes(host)
    );
  },

  getApiKey() {
    const key = (this.DEFAULT_API_KEY || '').trim();
    if (!key || key === 'TEMPEL_API_KEY_GEMINI_KAMU_DI_SINI') return '';
    return key;
  },

  syncStatusBadge() {
    if (!this.modeBadge) return;
    const isOnline = this.getApiKey().length > 10 || this.isHostedEnv();
    const isEn = (localStorage.getItem('orion_active_lang') || 'ID') === 'EN';
    this.modeBadge.textContent = isOnline
      ? isEn
        ? 'AI Active'
        : 'AI Aktif'
      : isEn
      ? 'Local Mode'
      : 'Mode Lokal';
    this.modeBadge.classList.toggle('is-online', isOnline);
  },

  
  getLiveStoreSnapshot() {
    const products =
      typeof OrionProduk !== 'undefined' && Array.isArray(OrionProduk.products)
        ? OrionProduk.products
        : [];
    const sales =
      typeof OrionPenjualan !== 'undefined' && Array.isArray(OrionPenjualan.sales)
        ? OrionPenjualan.sales
        : [];
    const orders =
      typeof OrionPembelian !== 'undefined' && Array.isArray(OrionPembelian.orders)
        ? OrionPembelian.orders
        : [];
    const opnameHistory =
      typeof OrionOpname !== 'undefined' && Array.isArray(OrionOpname.history)
        ? OrionOpname.history
        : [];
    const riwayatList =
      typeof OrionRiwayat !== 'undefined' && Array.isArray(OrionRiwayat.transactions)
        ? OrionRiwayat.transactions
        : [];

    const totalStock = products.reduce((sum, p) => sum + (Number(p.stok) || 0), 0);
    const lowStock = products.filter((p) => (Number(p.stok) || 0) <= 15);

    const paidSales = sales.filter((s) => String(s.status || '').toLowerCase() === 'lunas');
    const pendingSales = sales.filter((s) => String(s.status || '').toLowerCase() === 'menunggu');

    const paidRevenue = paidSales.reduce(
      (sum, s) => sum + (Number(s.total || s.grandTotal || 0) || 0),
      0
    );
    const pendingRevenue = pendingSales.reduce(
      (sum, s) => sum + (Number(s.total || s.grandTotal || 0) || 0),
      0
    );

    const activePos = orders.filter(
      (o) => !['diterima', 'dibatalkan'].includes(String(o.status || '').toLowerCase())
    );
    const unpaidPos = orders.filter(
      (o) =>
        String(o.paymentStatus || '').toLowerCase().includes('belum') &&
        String(o.status || '').toLowerCase() !== 'dibatalkan'
    );

    return {
      products,
      totalStock,
      lowStock,
      sales,
      paidSales,
      pendingSales,
      paidRevenue,
      pendingRevenue,
      orders,
      activePos,
      unpaidPos,
      opnameHistory,
      riwayatList
    };
  },

  buildSystemPrompt() {
    const activeLang = localStorage.getItem('orion_active_lang') || 'ID';
    const langRule =
      activeLang === 'EN'
        ? '1. Always reply in clear, friendly, concise English (straight to the point).'
        : '1. Selalu jawab dalam Bahasa Indonesia yang ramah, ringkas, dan langsung ke inti (tanpa basa-basi panjang).';
    const snap = this.getLiveStoreSnapshot();

    const catalogLines = snap.products
      .slice(0, 25)
      .map(
        (p) =>
          `- ${p.nama} [${p.sku}] (${p.kategori || 'Umum'}): stok ${p.stok} unit, harga Rp ${(
            Number(p.harga) || 0
          ).toLocaleString('id-ID')}`
      )
      .join('\n');

    const lowStockLines = snap.lowStock
      .map((p) => `- ${p.nama} (${p.sku}): sisa ${p.stok} unit`)
      .join('\n');

    const pendingInvoiceLines = snap.pendingSales
      .map((s) => {
        const itemsDesc = Array.isArray(s.items)
          ? s.items.map((it) => `${it.nama} x${it.qty}`).join(', ')
          : '';
        return `- ${s.id || 'INV'} | Pelanggan: ${s.customer || 'Umum'} | Channel: ${
          s.channel || 'Kasir Offline'
        } | Nominal: Rp ${(Number(s.total || 0)).toLocaleString('id-ID')}${
          itemsDesc ? ` | Item: ${itemsDesc}` : ''
        }`;
      })
      .join('\n');

    const activePoLines = snap.activePos
      .map(
        (o) =>
          `- ${o.id || 'PO'} ke ${o.supplier}: status ${o.status}, pembayaran ${
            o.paymentStatus || '-'
          }, total Rp ${(Number(o.total || 0)).toLocaleString('id-ID')}`
      )
      .join('\n');

    const lastOpname = snap.opnameHistory[0];
    const opnameSummary = lastOpname
      ? `Audit terakhir (${lastOpname.id || 'OPN'} pada ${lastOpname.date || '-'}): ${
          lastOpname.diffCount ?? 0
        } SKU selisih, dampak nilai Rp ${(Number(lastOpname.diffValue) || 0).toLocaleString('id-ID')}.`
      : 'Belum ada riwayat berita acara stock opname tersimpan.';

    return `Kamu adalah Orion Asisten AI, asisten operasional, inventori, dan kasir untuk aplikasi bisnis "Orion".
Aturan format & gaya jawaban:
${langRule}
2. Jangan gunakan garis pemisah (---) atau baris kutipan kosong (>).
3. Jika membuatkan draf pesan (seperti pesan WhatsApp penagihan atau pesan ke supplier), bungkus seluruh isi draf pesan tersebut dengan awalan "> " pada setiap barisnya agar tampil dalam kotak salin otomatis.
4. Gunakan daftar poin ("- ") atau angka ("1. ") secara rapi bila merinci data.

DATA TOKO REAL-TIME SAAT INI:
[KATALOG & STOK]
- Total SKU aktif: ${snap.products.length} produk (${snap.totalStock} unit fisik)
- Daftar produk:
${catalogLines || '- Belum ada produk'}
- Produk stok menipis (<= 15 unit):
${lowStockLines || '- Semua stok produk aman (> 15 unit)'}

[PENJUALAN & KASIR]
- Transaksi Lunas: ${snap.paidSales.length} transaksi (Omzet Lunas: Rp ${snap.paidRevenue.toLocaleString('id-ID')})
- Menunggu Pembayaran: ${snap.pendingSales.length} invoice (Total Tertunda: Rp ${snap.pendingRevenue.toLocaleString('id-ID')})
${pendingInvoiceLines ? 'Detail invoice menunggu bayar:\n' + pendingInvoiceLines : ''}

[PEMBELIAN / PURCHASE ORDER]
- Total PO tercatat: ${snap.orders.length} PO (${snap.unpaidPos.length} PO tagihan tempo/belum lunas)
${activePoLines ? 'PO aktif dalam proses/perjalanan:\n' + activePoLines : '- Tidak ada PO aktif yang tertunda'}

[STOCK OPNAME & ARUS KAS]
- ${opnameSummary}
- Total mutasi tercatat di Riwayat Transaksi: ${snap.riwayatList.length} entri`;
  },

  async handleUserQuestion(question) {
    this.appendMessage(this.escapeHtml(question), 'user');
    this.setLoadingState(true);
    const typingEl = this.appendTypingIndicator();

    const apiKey = this.getApiKey();
    const canCallOnlineAi = Boolean(apiKey) || this.isHostedEnv();

    try {
      let replyHtml = '';
      if (canCallOnlineAi) {
        const mdReply = await this.callGroqApi(apiKey, question);
        replyHtml = this.formatMarkdownToHtml(mdReply);
      } else {
        await new Promise((r) => setTimeout(r, 350));
        replyHtml = this.generateSmartReply(question);
      }

      typingEl.remove();
      this.appendMessage(replyHtml, 'bot', true);
    } catch (err) {
      console.error('[Orion Groq AI Error]:', err.message);
      typingEl.remove();
      const fallbackHtml = this.generateSmartReply(question);
      const activeLang = localStorage.getItem('orion_active_lang') || 'ID';
      const isBusy = /rate limit|overloaded|503|429|quota/i.test(err.message || '');

      const noticeText =
        activeLang === 'EN'
          ? isBusy
            ? 'AI server is temporarily busy. Showing quick summary from local data:'
            : 'AI connection interrupted. Showing summary from local data:'
          : isBusy
          ? 'Server AI sedang padat sementara. Menampilkan ringkasan cepat dari data lokal:'
          : 'Koneksi AI sedang gangguan. Menampilkan ringkasan dari data lokal:';

      this.appendMessage(
        `<div class="text-warning-emphasis small mb-1"><i class="bi bi-info-circle-fill me-1"></i>${noticeText}</div>${fallbackHtml}`,
        'bot',
        true
      );
    } finally {
      this.setLoadingState(false);
    }
  },

  async callGroqApi(apiKey, userText) {
    const modelsToTry = [
      this.MODEL_NAME,
      ...(this.FALLBACK_MODELS || []).filter((m) => m !== this.MODEL_NAME)
    ];

    const messagesPayload = [
      { role: 'system', content: this.buildSystemPrompt() },
      ...this.chatHistory.slice(-8),
      { role: 'user', content: userText }
    ];

    const useServerProxy = this.isHostedEnv() || !apiKey;
    let lastError = null;

    for (let i = 0; i < modelsToTry.length; i++) {
      const model = modelsToTry[i];

      const directBody = {
        model,
        messages: messagesPayload,
        temperature: 1,
        max_completion_tokens: 2048,
        top_p: 1,
        stream: false
      };
      if (model.startsWith('openai/gpt-oss')) {
        directBody.reasoning_effort = 'medium';
      }

      const response = useServerProxy
        ? await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model, messages: messagesPayload })
          })
        : await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify(directBody)
          });

      const data = await response.json();

      if (!response.ok) {
        const apiMsg = data?.error?.message || `HTTP ${response.status}`;
        lastError = new Error(apiMsg);

        const isRetryable =
          [400, 404, 429, 500, 503].includes(response.status) ||
          /rate limit|overloaded|unavailable|capacity/i.test(apiMsg);

        if (isRetryable && i < modelsToTry.length - 1) {
          await new Promise((r) => setTimeout(r, 600));
          continue;
        }
        throw lastError;
      }

      const replyText =
        data?.choices?.[0]?.message?.content?.trim() ||
        'Maaf, tidak ada respons yang diterima dari AI.';

      this.chatHistory.push(
        { role: 'user', content: userText },
        { role: 'assistant', content: replyText }
      );

      return replyText;
    }

    throw lastError || new Error('Server AI sedang padat sementara.');
  },

  
  generateSmartReply(query) {
    const q = query.toLowerCase();
    const snap = this.getLiveStoreSnapshot();

    if (q.includes('stok') || q.includes('menipis') || q.includes('restock')) {
      if (snap.lowStock.length === 0) {
        return 'Semua stok produk saat ini aman (di atas 15 unit).';
      }
      const items = snap.lowStock
        .map(
          (p) =>
            `<li><strong>${this.escapeHtml(p.nama)}</strong> (${this.escapeHtml(
              p.sku
            )}) — sisa <strong>${p.stok} unit</strong></li>`
        )
        .join('');
      return `Ada <strong>${snap.lowStock.length} produk</strong> dengan stok menipis:<ul>${items}</ul>Anda bisa langsung membuat PO restock di menu <strong>Pembelian</strong>.`;
    }

    if (q.includes('draf') || q.includes('wa') || q.includes('whatsapp')) {
      const targetInv = snap.pendingSales[0];
      if (!targetInv) {
        return 'Saat ini tidak ada invoice yang berstatus <strong>Menunggu Pembayaran</strong>.';
      }
      const draftMd = `Berikut draf pesan WhatsApp untuk menagih invoice tertunda:\n> Halo Kak ${
        targetInv.customer || ''
      }, terima kasih telah berbelanja di toko kami! 😊\n> Kami ingin mengonfirmasi pesanan Anda yang saat ini masih menunggu pembayaran:\n> • No. Invoice: ${
        targetInv.id
      }\n> • Total Tagihan: Rp ${(Number(targetInv.total) || 0).toLocaleString(
        'id-ID'
      )}\n> Mohon konfirmasinya apabila pembayaran sudah dilakukan agar pesanan segera kami proses. Terima kasih! 🙏`;
      return this.formatMarkdownToHtml(draftMd);
    }

    if (q.includes('penjualan') || q.includes('omzet') || q.includes('tagih') || q.includes('invoice')) {
      return `Ringkasan penjualan saat ini:<ul>
        <li><strong>Omzet Lunas:</strong> Rp ${snap.paidRevenue.toLocaleString('id-ID')} (${
        snap.paidSales.length
      } transaksi)</li>
        <li><strong>Menunggu Bayar:</strong> ${
          snap.pendingSales.length
        } invoice senilai <strong>Rp ${snap.pendingRevenue.toLocaleString('id-ID')}</strong></li>
      </ul>`;
    }

    if (q.includes('opname') || q.includes('selisih')) {
      const last = snap.opnameHistory[0];
      if (!last) {
        return 'Belum ada berita acara <em>Stock Opname</em> yang disimpan. Buka menu <strong>Stock Opname</strong> untuk mulai mencocokkan stok fisik gudang.';
      }
      return `Catatan <em>Stock Opname</em> terakhir (<strong>${this.escapeHtml(
        last.id || 'OPN'
      )}</strong>) mencatat <strong>${last.diffCount || 0} SKU selisih</strong> dengan dampak nilai <strong>Rp ${(
        Number(last.diffValue) || 0
      ).toLocaleString('id-ID')}</strong>.`;
    }

    return `Ringkasan toko saat ini: <strong>${snap.products.length} SKU aktif</strong> (${
      snap.lowStock.length
    } stok menipis), omzet lunas <strong>Rp ${snap.paidRevenue.toLocaleString(
      'id-ID'
    )}</strong>, dan <strong>${snap.activePos.length} PO</strong> sedang berjalan.`;
  },

  appendMessage(htmlContent, sender, withCopyFooter = false) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;

    if (sender === 'bot' && withCopyFooter) {
      bubble.innerHTML = `
        <div class="bot-reply-content">${htmlContent}</div>
        <div class="bot-reply-actions">
          <button type="button" class="btn-copy-bot-msg" title="Salin seluruh jawaban">
            <i class="bi bi-copy me-1"></i>Salin jawaban
          </button>
        </div>
      `;
    } else {
      bubble.innerHTML = htmlContent;
    }

    this.chatBody.appendChild(bubble);
    this.chatBody.scrollTop = this.chatBody.scrollHeight;
  },

  appendTypingIndicator() {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble bot';
    bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    this.chatBody.appendChild(bubble);
    this.chatBody.scrollTop = this.chatBody.scrollHeight;
    return bubble;
  },

  setLoadingState(isLoading) {
    if (this.chatInput) this.chatInput.disabled = isLoading;
    if (this.sendBtn) this.sendBtn.disabled = isLoading;
    if (!isLoading && this.chatInput) this.chatInput.focus();
  },

  formatInlineMarkdown(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1<em>$2</em>')
      .replace(/`([^`]+?)`/g, '<code class="ai-inline-code">$1</code>');
  },

  formatMarkdownToHtml(md) {
    const safe = this.escapeHtml(md);
    const lines = safe.split('\n');
    let html = '';
    let listType = null;
    let quoteLines = [];

    const closeList = () => {
      if (listType) {
        html += `</${listType}>`;
        listType = null;
      }
    };

    const flushQuote = () => {
      if (!quoteLines.length) return;
      while (quoteLines.length && quoteLines[0] === '') quoteLines.shift();
      while (quoteLines.length && quoteLines[quoteLines.length - 1] === '') quoteLines.pop();

      if (quoteLines.length) {
        const renderedQuote = quoteLines
          .map((qLine) => (qLine === '' ? '<div class="my-1"></div>' : this.formatInlineMarkdown(qLine)))
          .join('<br>');

        html += `
          <div class="ai-quote-box">
            <div class="ai-quote-header">
              <span><i class="bi bi-chat-square-text-fill me-1"></i>Draf Pesan</span>
              <button type="button" class="btn-copy-quote" title="Salin draf pesan">
                <i class="bi bi-clipboard me-1"></i>Salin Draf
              </button>
            </div>
            <div class="ai-quote-text">${renderedQuote}</div>
          </div>
        `;
      }
      quoteLines = [];
    };

    lines.forEach((rawLine) => {
      const line = rawLine.trim();

      if (/^&gt;\s?(.*)$/.test(line)) {
        closeList();
        const qContent = line.replace(/^&gt;\s?/, '').trim();
        quoteLines.push(qContent);
        return;
      }

      flushQuote();

      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
        closeList();
        return;
      }

      if (/^#{1,4}\s+(.+)$/.test(line)) {
        closeList();
        const titleText = line.replace(/^#{1,4}\s+/, '');
        html += `<div class="fw-bold text-dark mt-2 mb-1">${this.formatInlineMarkdown(titleText)}</div>`;
        return;
      }

      if (/^[-*•]\s+(.+)$/.test(line)) {
        if (listType !== 'ul') {
          closeList();
          html += '<ul>';
          listType = 'ul';
        }
        const itemText = line.replace(/^[-*•]\s+/, '');
        html += `<li>${this.formatInlineMarkdown(itemText)}</li>`;
        return;
      }

      if (/^\d+\.\s+(.+)$/.test(line)) {
        if (listType !== 'ol') {
          closeList();
          html += '<ol>';
          listType = 'ol';
        }
        const itemText = line.replace(/^\d+\.\s+/, '');
        html += `<li>${this.formatInlineMarkdown(itemText)}</li>`;
        return;
      }

      closeList();
      if (line.length > 0) {
        html += `<p class="mb-1">${this.formatInlineMarkdown(line)}</p>`;
      }
    });

    flushQuote();
    closeList();
    return html || safe;
  },

  escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }
};

document.addEventListener('DOMContentLoaded', () => {
  OrionAssistant.init();
});

function buildOrionAiContext() {
  const lang = typeof OrionModalI18n !== 'undefined' ? OrionModalI18n.getLang() : 'ID';
  const activePage = document.querySelector('.spa-page.active')?.id?.replace('page-', '') || 'dashboard';

  
  const snap = typeof OrionCharts !== 'undefined' && typeof OrionCharts.getStoreSnapshot === 'function'
    ? OrionCharts.getStoreSnapshot()
    : { products: [], validSales: [], paidSales: [], pendingSales: [], orders: [], liveUnitsSold: 0, totalStockUnits: 0 };

  const omzetLunas = snap.paidSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
  const tagihanPending = snap.pendingSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  
  const lowStockList = snap.products
    .filter((p) => Number(p.stok ?? p.stock ?? 0) <= 20)
    .map((p) => `${p.nama} (${p.sku}: sisa ${p.stok ?? p.stock} pcs)`);

  
  const opnameSummary = typeof OrionOpname !== 'undefined' && typeof OrionOpname.getSummary === 'function'
    ? OrionOpname.getSummary()
    : null;

  const opnameInfo = opnameSummary
    ? `Total SKU diaudit: ${opnameSummary.totalSku}, SKU berselisih saat ini: ${opnameSummary.diffCount}` +
      (opnameSummary.lastReport
        ? `, Berita Acara terakhir: ${opnameSummary.lastReport.id} (${opnameSummary.lastReport.date}, selisih nilai Rp ${Number(opnameSummary.lastReport.netDiffValue || 0).toLocaleString('id-ID')})`
        : '')
    : 'Belum ada data opname';

  
  const peakInfo = typeof ORION_DATA !== 'undefined'
    ? 'Jam puncak transaksi: Jumat & Sabtu pukul 12:00–20:00; segmen pembeli terbesar: usia 25-34 tahun (46%).'
    : '';

  return [
    `Bahasa aktif: ${lang} | Halaman dibuka user: ${activePage}`,
    `Ringkasan Keuangan: Omzet Lunas Rp ${omzetLunas.toLocaleString('id-ID')} (${snap.paidSales.length} invoice), Tagihan Pending Rp ${tagihanPending.toLocaleString('id-ID')} (${snap.pendingSales.length} invoice), Total unit terjual: ${snap.liveUnitsSold} pcs.`,
    `Ringkasan Gudang: ${snap.products.length} SKU (total ${snap.totalStockUnits} unit). Stok perlu perhatian: ${lowStockList.length ? lowStockList.join(', ') : 'Semua aman'}.`,
    `Status Stock Opname: ${opnameInfo}.`,
    peakInfo
  ].filter(Boolean).join('\n');
}