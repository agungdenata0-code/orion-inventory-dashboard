

const OrionRiwayat = {
  STORAGE_KEY: 'orion_riwayat_manual_v1',
  manualEntries: [],
  kpiFilter: 'ALL',
  activeDetailId: null,
  flowChart: null,
  methodChart: null,

  init() {
    this.loadManualEntries();
    this.hookCrossModules();
    this.bindEvents();
    this.renderAll();
  },

  formatRupiah(num) {
    return 'Rp ' + Math.round(Math.abs(Number(num) || 0)).toLocaleString('id-ID');
  },

  loadManualEntries() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          this.manualEntries = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn('Gagal memuat catatan mutasi manual:', e);
    }

    
    this.manualEntries = [
      {
        id: 'OPR-2026-01',
        tanggal: '07 Des 2026',
        waktu: '09:15',
        jenis: 'Operasional',
        arah: 'KELUAR',
        pihak: 'PLN & Internet Toko',
        keterangan: 'Pembayaran listrik & Wi-Fi operasional bulan ini',
        metode: 'Transfer Bank',
        status: 'Lunas',
        nominal: 450000,
        isManual: true
      }
    ];
    this.saveManualEntries();
  },

  saveManualEntries() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.manualEntries));
    } catch (e) {
      console.warn('Gagal menyimpan mutasi manual:', e);
    }
  },

  
  hookCrossModules() {
    if (window.OrionPenjualan) {
      window.OrionPenjualan.syncToRiwayatTransaksi = () => {
        this.renderAll();
      };
    }
  },

  
  getUnifiedTransactions() {
    const unified = [];

    
    const salesList =
      window.OrionPenjualan && Array.isArray(window.OrionPenjualan.sales)
        ? window.OrionPenjualan.sales
        : this.readStorageFallback('orion_penjualan_v1');

    salesList.forEach((s) => {
      const isPaid = s.status === 'Lunas';
      const itemSummary = Array.isArray(s.items)
        ? s.items.map((it) => `${it.nama} (${it.qty}x)`).join(', ')
        : 'Transaksi Kasir';

      unified.push({
        id: s.invoice || `INV-${s.id}`,
        tanggal: s.tanggal || 'Hari ini',
        waktu: s.waktu || '12:00',
        jenis: 'Penjualan',
        arah: 'MASUK',
        pihak: s.customer || 'Pelanggan Umum',
        keterangan: `${s.channel || 'Kasir'} • ${itemSummary}`,
        metode: s.metode || 'QRIS',
        status: isPaid ? 'Lunas' : 'Pending',
        nominal: Number(s.total) || 0,
        isManual: false,
        rawItems: s.items || []
      });
    });

    
    const poList =
      window.OrionPembelian && Array.isArray(window.OrionPembelian.orders)
        ? window.OrionPembelian.orders
        : this.readStorageFallback('orion_pembelian_v1');

    poList
      .filter((o) => o.status !== 'Dibatalkan')
      .forEach((o) => {
        const subtotal = (o.items || []).reduce((sum, it) => sum + it.qty * it.hargaBeli, 0);
        const totalPo = Math.max(0, subtotal + (Number(o.ongkir) || 0) - (Number(o.diskon) || 0));
        const itemSummary = Array.isArray(o.items)
          ? o.items.map((it) => `${it.nama} (${it.qty} pcs)`).join(', ')
          : 'Restock Barang';

        unified.push({
          id: o.id,
          tanggal: o.tanggal || 'Hari ini',
          waktu: `ETA ${o.eta || '-'}`,
          jenis: 'Pembelian',
          arah: 'KELUAR',
          pihak: o.supplier || 'Supplier',
          keterangan: `PO (${o.status}) • ${itemSummary}`,
          metode: o.metode || 'Transfer Bank',
          status: o.bayarStatus === 'Lunas' ? 'Lunas' : 'Pending',
          nominal: totalPo,
          isManual: false,
          rawItems: o.items || []
        });
      });

    
    this.manualEntries.forEach((m) => {
      unified.push({ ...m });
    });

    return unified;
  },

  readStorageFallback(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  },

  bindEvents() {
    
    const btnOpen = document.getElementById('btnOpenCatatMutasi');
    if (btnOpen) {
      btnOpen.addEventListener('click', () => {
        const form = document.getElementById('formCatatMutasi');
        if (form) form.reset();
        const modalEl = document.getElementById('modalCatatMutasi');
        if (modalEl && typeof bootstrap !== 'undefined') {
          bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
      });
    }

    
    const formMutasi = document.getElementById('formCatatMutasi');
    if (formMutasi) {
      formMutasi.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleAddManualEntry();
      });
    }

    const amountInput = document.getElementById('mutasiAmount');
    if (amountInput) {
      amountInput.addEventListener('input', (e) => {
        const digits = e.target.value.replace(/\D/g, '');
        e.target.value = digits ? Number(digits).toLocaleString('id-ID') : '';
      });
    }

    
    document.querySelectorAll('.riwayat-kpi-card').forEach((card) => {
      card.addEventListener('click', () => {
        const val = card.getAttribute('data-riwayat-filter') || 'ALL';
        this.kpiFilter = val;
        document.querySelectorAll('.riwayat-kpi-card').forEach((c) => {
          c.classList.toggle('active', c.getAttribute('data-riwayat-filter') === val);
        });

        const statusSel = document.getElementById('filterStatusRiwayat');
        if (statusSel) {
          statusSel.value = val === 'PENDING' ? 'Pending' : 'ALL';
        }
        this.renderTable();
      });
    });

    
    const searchInput = document.getElementById('searchRiwayatInput');
    const btnSearch = document.getElementById('btnSearchRiwayat');
    const filterJenis = document.getElementById('filterJenisRiwayat');
    const filterStatus = document.getElementById('filterStatusRiwayat');
    const filterMetode = document.getElementById('filterMetodeRiwayat');

    if (searchInput) searchInput.addEventListener('input', () => this.renderTable());
    if (btnSearch) btnSearch.addEventListener('click', () => this.renderTable());
    if (filterJenis) filterJenis.addEventListener('change', () => this.renderTable());
    if (filterStatus) {
      filterStatus.addEventListener('change', () => {
        if (filterStatus.value === 'Pending') {
          this.kpiFilter = 'PENDING';
        } else if (this.kpiFilter === 'PENDING') {
          this.kpiFilter = 'ALL';
        }
        this.renderTable();
      });
    }
    if (filterMetode) filterMetode.addEventListener('change', () => this.renderTable());

    
    const btnExport = document.getElementById('btnExportRiwayatCsv');
    if (btnExport) {
      btnExport.addEventListener('click', () => this.exportCsv());
    }

    
    const btnCopySlip = document.getElementById('btnCopyRiwayatSlip');
    const btnDelManual = document.getElementById('btnDeleteManualRiwayat');
    if (btnCopySlip) {
      btnCopySlip.addEventListener('click', () => {
        if (this.activeDetailId) this.copyAuditSlip(this.activeDetailId);
      });
    }
    if (btnDelManual) {
      btnDelManual.addEventListener('click', () => {
        if (this.activeDetailId) this.deleteManualEntry(this.activeDetailId);
      });
    }

    
    const flowSel = document.getElementById('riwayatFlowChartSelect');
    const methodSel = document.getElementById('riwayatMethodChartSelect');
    if (flowSel) flowSel.addEventListener('change', (e) => this.renderFlowChart(e.target.value));
    if (methodSel) methodSel.addEventListener('change', (e) => this.renderMethodChart(e.target.value));

    
    this.initCarousel();

    
    document.querySelectorAll('[data-nav="riwayat-transaksi"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => this.renderAll(), 60);
      });
    });
  },


  initCarousel() {
    const scrollTrack = document.getElementById('riwayatChartsScrollTrack');
    const btnLeft = document.getElementById('btnScrollRiwayatLeft');
    const btnRight = document.getElementById('btnScrollRiwayatRight');
    const dots = document.querySelectorAll('#riwayatCarouselDots .sales-dot-btn');
    const counterBadge = document.getElementById('riwayatCarouselCounter');

    if (!scrollTrack) return;

    const goToSlide = (index) => {
      const slides = scrollTrack.querySelectorAll('.sales-carousel-slide');
      const target = slides[index];
      if (target) {
        scrollTrack.scrollTo({ left: target.offsetLeft - scrollTrack.offsetLeft, behavior: 'smooth' });
      }
    };

    const syncIndicators = () => {
      const slideWidth = scrollTrack.clientWidth || 1;
      const activeIdx = Math.min(1, Math.max(0, Math.round(scrollTrack.scrollLeft / slideWidth)));
      dots.forEach((dot, idx) => dot.classList.toggle('active', idx === activeIdx));
      if (counterBadge) counterBadge.textContent = `${activeIdx + 1} / ${dots.length || 2}`;
    };

    if (btnLeft) {
      btnLeft.addEventListener('click', () => {
        const current = Math.round(scrollTrack.scrollLeft / (scrollTrack.clientWidth || 1));
        goToSlide(current <= 0 ? 1 : current - 1);
      });
    }

    if (btnRight) {
      btnRight.addEventListener('click', () => {
        const current = Math.round(scrollTrack.scrollLeft / (scrollTrack.clientWidth || 1));
        goToSlide(current >= 1 ? 0 : current + 1);
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-slide'), 10) || 0;
        goToSlide(idx);
      });
    });

    let ticking = false;
    scrollTrack.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          syncIndicators();
          ticking = false;
        });
        ticking = true;
      }
    });
  },

  handleAddManualEntry() {
    const arah = document.getElementById('mutasiDirection')?.value || 'KELUAR';
    const status = document.getElementById('mutasiStatus')?.value || 'Lunas';
    const pihak = (document.getElementById('mutasiParty')?.value || '').trim();
    const metode = document.getElementById('mutasiMethod')?.value || 'Transfer Bank';
    const keterangan = (document.getElementById('mutasiNote')?.value || '').trim();
    const rawAmount = String(document.getElementById('mutasiAmount')?.value || '').replace(/\D/g, '');
    const nominal = Math.max(0, Number(rawAmount) || 0);

    if (!pihak || nominal <= 0) return;

    const now = new Date();
    const tanggal = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    const waktu = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');

    const newEntry = {
      id: `OPR-2026-${String(this.manualEntries.length + 2).padStart(2, '0')}`,
      tanggal,
      waktu,
      jenis: 'Operasional',
      arah,
      pihak,
      keterangan,
      metode,
      status,
      nominal,
      isManual: true
    };

    this.manualEntries.unshift(newEntry);
    this.saveManualEntries();

    const modalEl = document.getElementById('modalCatatMutasi');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    }

    this.renderAll();
    if (window.OrionNav) {
      OrionNav.showToast(`Mutasi #${newEntry.id} berhasil dicatat ke riwayat!`);
    }
  },

  deleteManualEntry(id) {
    this.manualEntries = this.manualEntries.filter((m) => m.id !== id);
    this.saveManualEntries();

    const modalEl = document.getElementById('modalDetailRiwayat');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    }

    this.renderAll();
    if (window.OrionNav) {
      OrionNav.showToast(`Catatan manual #${id} telah dihapus.`);
    }
  },

  renderAll() {
    const allData = this.getUnifiedTransactions();
    this.renderKpis(allData);
    this.renderTable(allData);
    const flowMode = document.getElementById('riwayatFlowChartSelect')?.value || 'summary';
    const methodMode = document.getElementById('riwayatMethodChartSelect')?.value || 'method';
    this.renderFlowChart(flowMode, allData);
    this.renderMethodChart(methodMode, allData);
  },

  renderKpis(dataList) {
    const list = dataList || this.getUnifiedTransactions();

    const masukLunas = list.filter((t) => t.arah === 'MASUK' && t.status === 'Lunas');
    const keluarLunas = list.filter((t) => t.arah === 'KELUAR' && t.status === 'Lunas');
    const pendingList = list.filter((t) => t.status === 'Pending');

    const sumMasuk = masukLunas.reduce((s, t) => s + t.nominal, 0);
    const sumKeluar = keluarLunas.reduce((s, t) => s + t.nominal, 0);
    const netFlow = sumMasuk - sumKeluar;
    const sumPending = pendingList.reduce((s, t) => s + t.nominal, 0);

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setEl('riwayatTotalMasuk', `+ ${this.formatRupiah(sumMasuk)}`);
    setEl('riwayatCountMasuk', `${masukLunas.length} transaksi masuk lunas`);
    setEl('riwayatTotalKeluar', `- ${this.formatRupiah(sumKeluar)}`);
    setEl('riwayatCountKeluar', `${keluarLunas.length} transaksi keluar lunas`);

    const netEl = document.getElementById('riwayatNetCashflow');
    if (netEl) {
      netEl.textContent = `${netFlow < 0 ? '- ' : ''}${this.formatRupiah(netFlow)}`;
      netEl.classList.toggle('text-success', netFlow > 0);
      netEl.classList.toggle('text-danger', netFlow < 0);
    }
    setEl('riwayatTotalAllCount', `Total ${list.length} mutasi tercatat`);

    setEl('riwayatPendingNominal', this.formatRupiah(sumPending));
    setEl('riwayatPendingCount', `${pendingList.length} transaksi belum lunas`);
  },

  renderTable(dataList) {
    const tbody = document.getElementById('riwayatTableBody');
    if (!tbody) return;

    const list = dataList || this.getUnifiedTransactions();
    const keyword = (document.getElementById('searchRiwayatInput')?.value || '').trim().toLowerCase();
    const jenisFilter = document.getElementById('filterJenisRiwayat')?.value || 'ALL';
    const statusFilter = document.getElementById('filterStatusRiwayat')?.value || 'ALL';
    const metodeFilter = document.getElementById('filterMetodeRiwayat')?.value || 'ALL';

    const filtered = list.filter((t) => {
      if (this.kpiFilter === 'MASUK' && t.arah !== 'MASUK') return false;
      if (this.kpiFilter === 'KELUAR' && t.arah !== 'KELUAR') return false;
      if (this.kpiFilter === 'PENDING' && t.status !== 'Pending') return false;

      if (jenisFilter !== 'ALL' && t.jenis !== jenisFilter) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (metodeFilter !== 'ALL' && !t.metode.toLowerCase().includes(metodeFilter.toLowerCase())) return false;

      if (!keyword) return true;
      return (
        t.id.toLowerCase().includes(keyword) ||
        t.pihak.toLowerCase().includes(keyword) ||
        t.keterangan.toLowerCase().includes(keyword) ||
        t.metode.toLowerCase().includes(keyword)
      );
    });

    if (!filtered.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-4">
            <i class="bi bi-journal-x fs-4 d-block mb-1"></i>
            Tidak ada riwayat transaksi yang cocok dengan filter.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map((t) => {
        const jenisBadge =
          t.jenis === 'Penjualan'
            ? `<span class="kpi-growth positive">Penjualan</span>`
            : t.jenis === 'Pembelian'
            ? `<span class="badge rounded-pill bg-primary-subtle text-primary">Pembelian PO</span>`
            : `<span class="badge rounded-pill bg-secondary-subtle text-secondary">Operasional</span>`;

        const statusBadge =
          t.status === 'Lunas'
            ? `<span class="badge rounded-pill bg-success-subtle text-success">Lunas</span>`
            : `<span class="badge rounded-pill bg-warning-subtle text-warning-emphasis">Menunggu</span>`;

        const nominalHtml =
          t.arah === 'MASUK'
            ? `<span class="text-success fw-bold">+ ${this.formatRupiah(t.nominal)}</span>`
            : `<span class="text-danger fw-bold">- ${this.formatRupiah(t.nominal)}</span>`;

        const shortDesc = t.keterangan.length > 44 ? t.keterangan.slice(0, 44) + '…' : t.keterangan;

        return `
          <tr data-riwayat-id="${t.id}">
            <td>
              <strong class="text-dark">#${t.id}</strong>
              <div class="text-muted fw-normal" style="font-size: 0.72rem;">${t.tanggal} • ${t.waktu}</div>
            </td>
            <td>
              <div class="mb-1">${jenisBadge}</div>
              <div class="fw-bold text-dark" style="font-size: 0.82rem;">${t.pihak}</div>
            </td>
            <td>
              <span class="text-secondary fw-normal" style="font-size: 0.82rem;">${shortDesc}</span>
            </td>
            <td><span class="small text-dark">${t.metode}</span></td>
            <td>${statusBadge}</td>
            <td class="text-end">${nominalHtml}</td>
            <td class="text-end" onclick="event.stopPropagation();">
              <button type="button" class="btn-po-eye" data-open-riwayat="${t.id}" title="Lihat Bukti Audit">
                <i class="bi bi-eye"></i>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('tr[data-riwayat-id]').forEach((row) => {
      row.addEventListener('click', () => {
        this.openDetailModal(row.getAttribute('data-riwayat-id'));
      });
    });

    tbody.querySelectorAll('[data-open-riwayat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openDetailModal(btn.getAttribute('data-open-riwayat'));
      });
    });
  },

  openDetailModal(id) {
    const trx = this.getUnifiedTransactions().find((t) => t.id === id);
    if (!trx) return;

    const t = (k) => (window.OrionModalI18n ? OrionModalI18n.t(k) : k);
    this.activeDetailId = id;

    const jenisLabel =
      trx.jenis === 'Penjualan'
        ? t('audit.typeSale')
        : trx.jenis === 'Pembelian'
        ? t('audit.typePurchase')
        : t('audit.typeOps');

    const statusLabel = trx.status === 'Lunas' ? t('common.paid') : t('audit.pending');
    const arahLabel = trx.arah === 'MASUK' ? t('audit.in') : t('audit.out');

    const subEl = document.getElementById('riwayatDetailSubtitle');
    if (subEl) subEl.textContent = `#${trx.id} • ${jenisLabel}`;

    const bodyEl = document.getElementById('riwayatDetailBody');
    if (bodyEl) {
      const itemsSection =
        Array.isArray(trx.rawItems) && trx.rawItems.length
          ? `<div class="mb-2 pb-2 border-bottom">
              <div class="small fw-bold text-muted mb-1">${t('audit.items')}</div>
              ${trx.rawItems
                .map((it) => {
                  const unitPrice = it.harga || it.hargaBeli || 0;
                  return `<div class="receipt-line">
                    <span>${it.nama} (${it.qty}x)</span>
                    <strong>${this.formatRupiah(it.qty * unitPrice)}</strong>
                  </div>`;
                })
                .join('')}
            </div>`
          : '';

      const amountColor = trx.arah === 'MASUK' ? 'text-success' : 'text-danger';
      const prefix = trx.arah === 'MASUK' ? '+ ' : '- ';

      bodyEl.innerHTML = `
        <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
          <div>
            <div class="fw-extrabold text-dark">${t('audit.paperHeader')}</div>
            <div class="text-muted" style="font-size: 0.74rem;">${trx.tanggal} (${trx.waktu})</div>
          </div>
          <span class="badge rounded-pill ${trx.status === 'Lunas' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning-emphasis'}">
            ${statusLabel}
          </span>
        </div>

        <div class="mb-2 pb-2 border-bottom">
          <div class="receipt-line"><span class="text-muted">${t('audit.source')}</span><strong>${jenisLabel}</strong></div>
          <div class="receipt-line"><span class="text-muted">${t('audit.party')}</span><strong>${trx.pihak}</strong></div>
          <div class="receipt-line"><span class="text-muted">${t('audit.method')}</span><span>${trx.metode}</span></div>
        </div>

        ${itemsSection}

        <div class="mb-2 pb-2 border-bottom">
          <div class="text-muted small mb-1">${t('audit.note')}</div>
          <div class="text-dark small">${trx.keterangan}</div>
        </div>

        <div class="receipt-line pt-1">
          <strong class="text-dark">${t('audit.total')} (${arahLabel})</strong>
          <strong class="fs-5 ${amountColor}">${prefix}${this.formatRupiah(trx.nominal)}</strong>
        </div>
      `;
    }

    const btnDel = document.getElementById('btnDeleteManualRiwayat');
    if (btnDel) {
      btnDel.classList.toggle('d-none', !trx.isManual);
    }

    const modalEl = document.getElementById('modalDetailRiwayat');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  },
  
  copyAuditSlip(id) {
    const trx = this.getUnifiedTransactions().find((t) => t.id === id);
    if (!trx) return;

    const text = [
      `*BUKTI TRANSAKSI ORION — #${trx.id}*`,
      `Waktu: ${trx.tanggal} (${trx.waktu})`,
      `Kategori: ${trx.jenis} (${trx.arah})`,
      `Pihak: ${trx.pihak}`,
      `Metode: ${trx.metode} | Status: ${trx.status}`,
      `Keterangan: ${trx.keterangan}`,
      `*Nominal: ${trx.arah === 'MASUK' ? '+' : '-'} ${this.formatRupiah(trx.nominal)}*`
    ].join('\n');

    if (navigator.clipboard) navigator.clipboard.writeText(text);
    if (window.OrionNav) OrionNav.showToast(`Bukti transaksi #${trx.id} disalin!`);
  },

  exportCsv() {
    const list = this.getUnifiedTransactions();
    const headers = ['ID Transaksi', 'Tanggal', 'Waktu', 'Jenis', 'Arah', 'Pihak Terkait', 'Keterangan', 'Metode', 'Status', 'Nominal'];
    const rows = list.map((t) => [
      t.id,
      t.tanggal,
      t.waktu,
      t.jenis,
      t.arah,
      `"${t.pihak.replace(/"/g, '""')}"`,
      `"${t.keterangan.replace(/"/g, '""')}"`,
      t.metode,
      t.status,
      t.arah === 'MASUK' ? t.nominal : -t.nominal
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'riwayat-transaksi-orion.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (window.OrionNav) OrionNav.showToast('Riwayat Transaksi CSV berhasil diunduh!');
  },

  renderFlowChart(mode = 'summary', dataList) {
    const canvas = document.getElementById('riwayatCashflowChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const list = dataList || this.getUnifiedTransactions();

    let labels = ['Pemasukan Lunas', 'Pengeluaran Lunas', 'Menunggu / Tempo'];
    let values = [
      list.filter((t) => t.arah === 'MASUK' && t.status === 'Lunas').reduce((s, t) => s + t.nominal, 0),
      list.filter((t) => t.arah === 'KELUAR' && t.status === 'Lunas').reduce((s, t) => s + t.nominal, 0),
      list.filter((t) => t.status === 'Pending').reduce((s, t) => s + t.nominal, 0)
    ];
    let colors = ['#5CE18E', '#FF7A45', '#29C5F6'];

    if (mode === 'category') {
      labels = ['Penjualan (POS)', 'Pembelian (PO)', 'Biaya Operasional'];
      values = [
        list.filter((t) => t.jenis === 'Penjualan').reduce((s, t) => s + t.nominal, 0),
        list.filter((t) => t.jenis === 'Pembelian').reduce((s, t) => s + t.nominal, 0),
        list.filter((t) => t.jenis === 'Operasional').reduce((s, t) => s + t.nominal, 0)
      ];
      colors = ['#5CE18E', '#D95BFF', '#FF9A5A'];
    }

    this.flowChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total Nominal (Rp)',
            data: values,
            backgroundColor: colors,
            borderRadius: 10,
            barThickness: 36
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${this.formatRupiah(ctx.raw)}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => (v >= 1000000 ? `Rp ${(v / 1000000).toFixed(1)} jt` : `Rp ${Math.round(v / 1000)} rb`)
            }
          },
          x: { grid: { display: false } }
        }
      }
    });
  },

  renderMethodChart(mode = 'method', dataList) {
    const canvas = document.getElementById('riwayatMethodChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const list = dataList || this.getUnifiedTransactions();

    const doughnutPercentPlugin = {
      id: 'riwayatDoughnutPercentLabels',
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        const dataset = chart.data.datasets[0];
        if (!dataset || !Array.isArray(dataset.data)) return;

        const visibleTotal = dataset.data.reduce((sum, val, idx) => {
          if (typeof chart.getDataVisibility === 'function' && !chart.getDataVisibility(idx)) return sum;
          return sum + (Number(val) || 0);
        }, 0);
        if (visibleTotal <= 0) return;

        const meta = chart.getDatasetMeta(0);
        ctx.save();
        meta.data.forEach((arc, index) => {
          if (typeof chart.getDataVisibility === 'function' && !chart.getDataVisibility(index)) return;
          const value = Number(dataset.data[index]) || 0;
          const pct = (value / visibleTotal) * 100;
          if (pct < 6) return;

          const pos = arc.tooltipPosition();
          ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
          ctx.shadowBlur = 4;
          ctx.fillText(`${Math.round(pct)}%`, pos.x, pos.y);
        });
        ctx.restore();
      }
    };

    let baseLabels = [];
    let counts = [];

    if (mode === 'status') {
      baseLabels = ['Lunas / Selesai', 'Menunggu / Tempo'];
      counts = [
        list.filter((t) => t.status === 'Lunas').length,
        list.filter((t) => t.status === 'Pending').length
      ];
    } else {
      const methodMap = {};
      list.forEach((t) => {
        const key = t.metode || 'Lainnya';
        methodMap[key] = (methodMap[key] || 0) + 1;
      });
      const entries = Object.entries(methodMap).sort((a, b) => b[1] - a[1]);
      baseLabels = entries.map(([k]) => k);
      counts = entries.map(([, v]) => v);
    }

    const totalAll = counts.reduce((s, v) => s + v, 0);

    this.methodChart = new Chart(canvas, {
      type: 'doughnut',
      plugins: [doughnutPercentPlugin],
      data: {
        labels: baseLabels.map((lbl, idx) => {
          const pct = totalAll > 0 ? Math.round((counts[idx] / totalAll) * 100) : 0;
          return `${lbl} (${pct}%)`;
        }),
        datasets: [
          {
            data: counts,
            backgroundColor: ['#FF7A45', '#5CE18E', '#29C5F6', '#D95BFF', '#FDBA9A'],
            borderWidth: 2,
            borderColor: '#FFFFFF'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '58%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 11, font: { size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.raw) || 0;
                const pct = totalAll > 0 ? ((val / totalAll) * 100).toFixed(1) : '0.0';
                return ` ${val} transaksi (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  OrionRiwayat.init();
});