

const OrionPembelian = {
  STORAGE_KEY: 'orion_pembelian_v1',
  orders: [],
  cart: [],
  activePoId: null,
  spendChart: null,
  supplierChart: null,

  init() {
    this.loadOrders();
    this.bindEvents();
    this.renderAll();
  },

  formatRupiah(num) {
    return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
  },

  getCatalogProducts() {
    const catalog =
      typeof OrionProduk !== 'undefined' && Array.isArray(OrionProduk.products)
        ? OrionProduk.products
        : window.OrionProduk && Array.isArray(window.OrionProduk.products)
        ? window.OrionProduk.products
        : null;

    if (catalog && catalog.length) {
      return catalog;
    }

    try {
      const saved = localStorage.getItem('orion_katalog_produk_v2');
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (_) {}

    return [
      { id: 1, nama: 'Kopi Arabika Gayo 250g', sku: 'ORN-001', kategori: 'Minuman', harga: 85000, stok: 142 },
      { id: 2, nama: 'Matcha Latte Ceremonial 100g', sku: 'ORN-002', kategori: 'Minuman', harga: 135000, stok: 14 },
      { id: 3, nama: 'Tumbler Stainless Orion 500ml', sku: 'ORN-003', kategori: 'Merchandise', harga: 165000, stok: 64 },
      { id: 4, nama: 'Dripper V60 Ceramic Putih', sku: 'ORN-004', kategori: 'Alat Seduh', harga: 120000, stok: 12 }
    ];
  },

  loadOrders() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          this.orders = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn('Gagal membaca storage pembelian:', e);
    }

    
    this.orders = [
      {
        id: 'PO-2026-881',
        supplier: 'PT Nusantara Roastery',
        tanggal: '06 Des 2026',
        eta: '07 Des 2026',
        metode: 'Transfer Bank',
        bayarStatus: 'Lunas',
        status: 'Diterima',
        ongkir: 50000,
        diskon: 150000,
        items: [
          { sku: 'ORN-001', nama: 'Kopi Arabika Gayo 250g', qty: 125, hargaBeli: 52000 }
        ]
      },
      {
        id: 'PO-2026-882',
        supplier: 'CV Kemasan Prima',
        tanggal: '07 Des 2026',
        eta: '09 Des 2026',
        metode: 'Virtual Account',
        bayarStatus: 'Lunas',
        status: 'Dalam Perjalanan',
        ongkir: 50000,
        diskon: 0,
        items: [
          { sku: 'ORN-003', nama: 'Tumbler Stainless Orion 500ml', qty: 20, hargaBeli: 105000 }
        ]
      },
      {
        id: 'PO-2026-883',
        supplier: 'Kyoto Tea Importir',
        tanggal: '07 Des 2026',
        eta: '10 Des 2026',
        metode: 'Tempo Net 14',
        bayarStatus: 'Belum Lunas',
        status: 'Diproses',
        ongkir: 100000,
        diskon: 0,
        items: [
          { sku: 'ORN-002', nama: 'Matcha Latte Ceremonial 100g', qty: 40, hargaBeli: 85000 },
          { sku: 'ORN-004', nama: 'Dripper V60 Ceramic Putih', qty: 20, hargaBeli: 70000 }
        ]
      }
    ];
    this.saveOrders();
  },

  saveOrders() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.orders));
    } catch (e) {
      console.warn('Gagal menyimpan data pembelian:', e);
    }
  },

  calcOrderTotals(order) {
    const subtotal = (order.items || []).reduce((sum, it) => sum + it.qty * it.hargaBeli, 0);
    const ongkir = Number(order.ongkir) || 0;
    const diskon = Number(order.diskon) || 0;
    const total = Math.max(0, subtotal + ongkir - diskon);
    return { subtotal, ongkir, diskon, total };
  },

  bindEvents() {
    
    const btnOpen = document.getElementById('btnOpenBuatPembelian');
    if (btnOpen) {
      btnOpen.addEventListener('click', () => this.openCreateModal(false));
    }

    
    const btnAutoRestock = document.getElementById('btnAutoCreateRestockPo');
    if (btnAutoRestock) {
      btnAutoRestock.addEventListener('click', () => this.openCreateModal(true));
    }

    
    const btnModalFillLow = document.getElementById('btnPoFillLowStock');
    if (btnModalFillLow) {
      btnModalFillLow.addEventListener('click', () => {
        this.fillLowStockToCart();
        this.renderCart();
      });
    }

    
    const supplierSelect = document.getElementById('poSupplierPreset');
    const supplierCustom = document.getElementById('poSupplierCustomInput');
    if (supplierSelect && supplierCustom) {
      supplierSelect.addEventListener('change', () => {
        if (supplierSelect.value === 'CUSTOM') {
          supplierCustom.classList.remove('d-none');
          supplierCustom.focus();
        } else {
          supplierCustom.classList.add('d-none');
        }
      });
    }

    
    const prodSelect = document.getElementById('poProductSelect');
    if (prodSelect) {
      prodSelect.addEventListener('change', () => this.syncDefaultUnitCost());
    }

    
    const btnAddItem = document.getElementById('btnPoAddItem');
    if (btnAddItem) {
      btnAddItem.addEventListener('click', () => this.handleAddCartItem());
    }

    
    ['poShippingInput', 'poDiscountInput'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.updateCartSummary());
    });

    
    const formPo = document.getElementById('formBuatPembelian');
    if (formPo) {
      formPo.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmitNewPo();
      });
    }

    
    const searchInput = document.getElementById('searchPembelianInput');
    const btnSearch = document.getElementById('btnSearchPembelian');
    const filterStatus = document.getElementById('filterStatusPembelian');
    const filterBayar = document.getElementById('filterBayarPembelian');

    if (searchInput) searchInput.addEventListener('input', () => this.renderTable());
    if (btnSearch) btnSearch.addEventListener('click', () => this.renderTable());
    if (filterStatus) {
      filterStatus.addEventListener('change', () => {
        this.syncKpiActiveState(filterStatus.value);
        this.renderTable();
      });
    }
    if (filterBayar) filterBayar.addEventListener('change', () => this.renderTable());

    
    document.querySelectorAll('.po-kpi-card').forEach((card) => {
      card.addEventListener('click', () => {
        const filterVal = card.getAttribute('data-po-filter') || 'ALL';
        this.syncKpiActiveState(filterVal);

        if (filterVal === 'UNPAID') {
          if (filterStatus) filterStatus.value = 'ALL';
          if (filterBayar) filterBayar.value = 'Belum Lunas';
        } else {
          if (filterBayar) filterBayar.value = 'ALL';
          if (filterStatus) filterStatus.value = filterVal;
        }
        this.renderTable();
      });
    });

    
    const btnExport = document.getElementById('btnExportPembelianCsv');
    if (btnExport) {
      btnExport.addEventListener('click', () => this.exportCsv());
    }

    
    const btnReceive = document.getElementById('btnPoReceiveGoods');
    const btnShipped = document.getElementById('btnPoMarkShipped');
    const btnPaid = document.getElementById('btnPoMarkPaid');
    const btnCancel = document.getElementById('btnPoCancelOrder');
    const btnCopyWa = document.getElementById('btnPoCopyWhatsapp');

    if (btnReceive) {
      btnReceive.addEventListener('click', () => {
        if (this.activePoId) this.receivePoGoods(this.activePoId);
      });
    }
    if (btnShipped) {
      btnShipped.addEventListener('click', () => {
        if (this.activePoId) this.updatePoStatus(this.activePoId, 'Dalam Perjalanan');
      });
    }
    if (btnPaid) {
      btnPaid.addEventListener('click', () => {
        if (this.activePoId) this.markPoPaid(this.activePoId);
      });
    }
    if (btnCancel) {
      btnCancel.addEventListener('click', () => {
        if (this.activePoId) this.updatePoStatus(this.activePoId, 'Dibatalkan');
      });
    }
    if (btnCopyWa) {
      btnCopyWa.addEventListener('click', () => {
        if (this.activePoId) this.copyPoToClipboard(this.activePoId);
      });
    }

    
    const spendSelect = document.getElementById('poSpendChartSelect');
    const supplierChartSelect = document.getElementById('poSupplierChartSelect');
    if (spendSelect) spendSelect.addEventListener('change', (e) => this.renderSpendChart(e.target.value));
    if (supplierChartSelect) supplierChartSelect.addEventListener('change', (e) => this.renderSupplierChart(e.target.value));

    
    this.initChartCarousel();

    
    document.querySelectorAll('[data-nav="pembelian"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => this.renderAll(), 60);
      });
    });
  },

  initChartCarousel() {
    const scrollTrack = document.getElementById('poChartsScrollTrack');
    const btnLeft = document.getElementById('btnScrollPoLeft');
    const btnRight = document.getElementById('btnScrollPoRight');
    const dots = document.querySelectorAll('#poCarouselDots .sales-dot-btn');
    const counterBadge = document.getElementById('poCarouselCounter');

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

  syncKpiActiveState(activeVal) {
    document.querySelectorAll('.po-kpi-card').forEach((c) => {
      c.classList.toggle('active', c.getAttribute('data-po-filter') === activeVal);
    });
  },

  renderAll() {
    this.renderKpis();
    this.renderSmartRestockBanner();
    this.renderTable();
    const spendMode = document.getElementById('poSpendChartSelect')?.value || 'recent';
    const supMode = document.getElementById('poSupplierChartSelect')?.value || 'supplier';
    this.renderSpendChart(spendMode);
    this.renderSupplierChart(supMode);
  },

  renderKpis() {
    const validOrders = this.orders.filter((o) => o.status !== 'Dibatalkan');
    const totalSpend = validOrders.reduce((acc, o) => acc + this.calcOrderTotals(o).total, 0);

    const inTransit = validOrders.filter((o) => o.status === 'Dalam Perjalanan');
    const inTransitNominal = inTransit.reduce((acc, o) => acc + this.calcOrderTotals(o).total, 0);

    const received = validOrders.filter((o) => o.status === 'Diterima');
    const receivedUnits = received.reduce(
      (acc, o) => acc + o.items.reduce((s, it) => s + Number(it.qty || 0), 0),
      0
    );

    const unpaid = validOrders.filter((o) => o.bayarStatus === 'Belum Lunas');
    const unpaidNominal = unpaid.reduce((acc, o) => acc + this.calcOrderTotals(o).total, 0);

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('poTotalSpend', this.formatRupiah(totalSpend));
    setEl('poTotalCountSub', `Dari ${validOrders.length} Purchase Order aktif`);
    setEl('poInTransitCount', `${inTransit.length} PO`);
    setEl('poInTransitNominal', `Senilai ${this.formatRupiah(inTransitNominal)}`);
    setEl('poReceivedCount', `${received.length} PO`);
    setEl('poReceivedUnits', `${receivedUnits.toLocaleString('id-ID')} unit masuk stok`);
    setEl('poUnpaidNominal', this.formatRupiah(unpaidNominal));
    setEl('poUnpaidCount', `${unpaid.length} PO belum lunas`);
  },

  renderSmartRestockBanner() {
    const banner = document.getElementById('poSmartRestockBanner');
    const textEl = document.getElementById('poSmartRestockText');
    if (!banner || !textEl) return;

    const lowProducts = this.getCatalogProducts().filter((p) => Number(p.stok) <= 20);
    if (!lowProducts.length) {
      banner.classList.add('d-none');
      return;
    }

    banner.classList.remove('d-none');
    const names = lowProducts.slice(0, 2).map((p) => `${p.nama} (${p.stok} pcs)`).join(', ');
    const extra = lowProducts.length > 2 ? ` & ${lowProducts.length - 2} produk lainnya` : '';
    textEl.innerHTML = `Stok menipis pada <strong>${names}${extra}</strong>. Siap dibuatkan PO otomatis.`;
  },

  getStatusBadgeHtml(status) {
    const t = (k) => (window.OrionModalI18n ? OrionModalI18n.t(k) : status);
    if (status === 'Diterima') {
      return `<span class="kpi-growth positive"><i class="bi bi-check-circle-fill me-1"></i>${t('po.stReceived')}</span>`;
    }
    if (status === 'Dalam Perjalanan') {
      return `<span class="badge rounded-pill bg-primary-subtle text-primary px-2 py-1"><i class="bi bi-truck me-1"></i>${t('po.stInTransit')}</span>`;
    }
    if (status === 'Dibatalkan') {
      return `<span class="badge rounded-pill bg-danger-subtle text-danger px-2 py-1">${t('po.stCancelled')}</span>`;
    }
    return `<span class="badge rounded-pill bg-warning-subtle text-warning-emphasis px-2 py-1"><i class="bi bi-hourglass-split me-1"></i>${t('po.stProcessing')}</span>`;
  },

  renderTable() {
    const tbody = document.getElementById('pembelianTableBody');
    if (!tbody) return;

    const keyword = (document.getElementById('searchPembelianInput')?.value || '').trim().toLowerCase();
    const statusFilter = document.getElementById('filterStatusPembelian')?.value || 'ALL';
    const bayarFilter = document.getElementById('filterBayarPembelian')?.value || 'ALL';

    const filtered = this.orders.filter((o) => {
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchBayar = bayarFilter === 'ALL' || o.bayarStatus === bayarFilter;
      const itemNames = (o.items || []).map((i) => i.nama.toLowerCase()).join(' ');
      const matchQuery =
        !keyword ||
        o.id.toLowerCase().includes(keyword) ||
        o.supplier.toLowerCase().includes(keyword) ||
        itemNames.includes(keyword);
      return matchStatus && matchBayar && matchQuery;
    });

    if (!filtered.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-4">
            <i class="bi bi-inbox fs-4 d-block mb-1"></i>
            Tidak ada Purchase Order yang sesuai filter.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map((o) => {
        const { total } = this.calcOrderTotals(o);
        const totalQty = o.items.reduce((s, it) => s + Number(it.qty || 0), 0);
        const firstItem = o.items[0] ? `${o.items[0].nama} (${o.items[0].qty} pcs)` : '-';
        const moreText = o.items.length > 1 ? ` +${o.items.length - 1} item lainnya` : '';

        const payBadge =
          o.bayarStatus === 'Lunas'
            ? `<span class="badge rounded-pill bg-success-subtle text-success">Lunas</span>`
            : `<span class="badge rounded-pill bg-danger-subtle text-danger">Belum Lunas</span>`;

        const quickReceiveBtn =
          o.status !== 'Diterima' && o.status !== 'Dibatalkan'
            ? `<button type="button" class="btn-quick-receive" data-quick-receive="${o.id}" title="Konfirmasi barang tiba & tambah stok">
                 <i class="bi bi-box-arrow-in-down"></i>
                 <span>Terima</span>
               </button>`
            : '';

        return `
          <tr data-po-id="${o.id}">
            <td>
              <strong class="text-dark">#${o.id}</strong>
              <div class="text-muted fw-normal" style="font-size: 0.72rem;">${o.tanggal}</div>
            </td>
            <td>
              <div class="fw-bold text-dark">${o.supplier}</div>
              <div class="text-muted fw-normal" style="font-size: 0.72rem;">ETA: ${o.eta || '-'}</div>
            </td>
            <td>
              <div class="text-dark" style="font-size: 0.82rem;">${firstItem}<span class="text-muted">${moreText}</span></div>
              <div class="text-muted fw-normal" style="font-size: 0.72rem;">Total ${totalQty} unit</div>
            </td>
            <td class="fw-bold text-dark">${this.formatRupiah(total)}</td>
            <td>
              ${payBadge}
              <div class="text-muted fw-normal mt-1" style="font-size: 0.7rem;">${o.metode}</div>
            </td>
            <td>${this.getStatusBadgeHtml(o.status)}</td>
            <td class="text-end" onclick="event.stopPropagation();">
              <div class="po-table-actions">
                ${quickReceiveBtn}
                <button type="button" class="btn-po-eye" data-open-po="${o.id}" title="Lihat Detail PO" aria-label="Lihat Detail PO">
                  <i class="bi bi-eye"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
    
    tbody.querySelectorAll('tr[data-po-id]').forEach((row) => {
      row.addEventListener('click', () => {
        this.openDetailModal(row.getAttribute('data-po-id'));
      });
    });

    tbody.querySelectorAll('[data-open-po]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openDetailModal(btn.getAttribute('data-open-po'));
      });
    });

    tbody.querySelectorAll('[data-quick-receive]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.receivePoGoods(btn.getAttribute('data-quick-receive'));
      });
    });
  },

  openCreateModal(autoFillLowStock = false) {
    this.cart = [];
    this.populateProductDropdown();

    
    const etaInput = document.getElementById('poEtaDate');
    if (etaInput) {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      etaInput.value = d.toISOString().split('T')[0];
    }

    const shipInput = document.getElementById('poShippingInput');
    const discInput = document.getElementById('poDiscountInput');
    if (shipInput) shipInput.value = '0';
    if (discInput) discInput.value = '0';

    if (autoFillLowStock) {
      this.fillLowStockToCart();
    }

    this.renderCart();

    const modalEl = document.getElementById('modalBuatPembelian');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  },

  populateProductDropdown() {
    const select = document.getElementById('poProductSelect');
    if (!select) return;

    const remLabel = window.OrionModalI18n ? OrionModalI18n.t('po.remStock') : 'Sisa Stok';
    const products = this.getCatalogProducts();
    select.innerHTML = products
      .map(
        (p) =>
          `<option value="${p.sku}" data-harga="${p.harga}" data-nama="${p.nama}">
            ${p.nama} (${remLabel}: ${p.stok})
          </option>`
      )
      .join('');

    this.syncDefaultUnitCost();
  },

  syncDefaultUnitCost() {
    const select = document.getElementById('poProductSelect');
    const costInput = document.getElementById('poUnitCostInput');
    if (!select || !costInput) return;

    const opt = select.options[select.selectedIndex];
    const sellPrice = Number(opt?.getAttribute('data-harga')) || 50000;
    
    costInput.value = Math.round((sellPrice * 0.6) / 500) * 500;
  },

  fillLowStockToCart() {
    const products = this.getCatalogProducts();
    const lowItems = products.filter((p) => Number(p.stok) <= 20);

    if (!lowItems.length) {
      if (window.OrionNav) OrionNav.showToast('Semua stok produk saat ini dalam kondisi aman!');
      return;
    }

    lowItems.forEach((p) => {
      const targetIdeal = 50;
      const neededQty = Math.max(10, targetIdeal - Number(p.stok || 0));
      const estCost = Math.round((Number(p.harga || 50000) * 0.6) / 500) * 500;

      const existing = this.cart.find((c) => c.sku === p.sku);
      if (existing) {
        existing.qty = neededQty;
      } else {
        this.cart.push({
          sku: p.sku,
          nama: p.nama,
          qty: neededQty,
          hargaBeli: estCost
        });
      }
    });

    if (window.OrionNav) {
      OrionNav.showToast(`${lowItems.length} produk menipis otomatis dimasukkan ke daftar PO!`);
    }
  },

  handleAddCartItem() {
    const select = document.getElementById('poProductSelect');
    const qtyInput = document.getElementById('poProductQty');
    const costInput = document.getElementById('poUnitCostInput');
    if (!select || !qtyInput || !costInput) return;

    const sku = select.value;
    const opt = select.options[select.selectedIndex];
    const nama = opt?.getAttribute('data-nama') || sku;
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const hargaBeli = Math.max(0, parseInt(costInput.value, 10) || 0);

    const existing = this.cart.find((c) => c.sku === sku);
    if (existing) {
      existing.qty += qty;
      existing.hargaBeli = hargaBeli;
    } else {
      this.cart.push({ sku, nama, qty, hargaBeli });
    }

    qtyInput.value = '10';
    this.renderCart();
  },

  renderCart() {
    const container = document.getElementById('poCartContainer');
    if (!container) return;

    const t = (k) => (window.OrionModalI18n ? OrionModalI18n.t(k) : '');
    if (!this.cart.length) {
      container.innerHTML = `<div class="text-center text-muted py-3 small">${t('po.emptyCart')}</div>`;
      this.updateCartSummary();
      return;
    }

    container.innerHTML = this.cart
      .map(
        (item, idx) => `
        <div class="pos-cart-item">
          <div>
            <div class="fw-bold text-dark" style="font-size: 0.84rem;">${item.nama}</div>
            <div class="text-muted" style="font-size: 0.72rem;">SKU: ${item.sku} • ${t('po.costUnit')} ${this.formatRupiah(item.hargaBeli)}/unit</div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <div class="stock-stepper">
              <button type="button" class="stock-step-btn" data-po-dec="${idx}">-</button>
              <input type="number" class="stock-step-input" value="${item.qty}" min="1" data-po-qty="${idx}" />
              <button type="button" class="stock-step-btn" data-po-inc="${idx}">+</button>
            </div>
            <strong class="text-dark" style="text-align: right; font-size: 0.84rem;">
              ${this.formatRupiah(item.qty * item.hargaBeli)}
            </strong>
            <button type="button" class="btn-delete-row" data-po-del="${idx}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-po-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-po-dec'));
        if (this.cart[i].qty > 1) {
          this.cart[i].qty -= 1;
          this.renderCart();
        }
      });
    });

    container.querySelectorAll('[data-po-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-po-inc'));
        this.cart[i].qty += 1;
        this.renderCart();
      });
    });

    container.querySelectorAll('[data-po-qty]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const i = Number(inp.getAttribute('data-po-qty'));
        this.cart[i].qty = Math.max(1, parseInt(inp.value, 10) || 1);
        this.renderCart();
      });
    });

    container.querySelectorAll('[data-po-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-po-del'));
        this.cart.splice(i, 1);
        this.renderCart();
      });
    });

    this.updateCartSummary();
  },

  updateCartSummary() {
    const subtotal = this.cart.reduce((s, it) => s + it.qty * it.hargaBeli, 0);
    const ongkir = Math.max(0, Number(document.getElementById('poShippingInput')?.value) || 0);
    const diskon = Math.max(0, Number(document.getElementById('poDiscountInput')?.value) || 0);
    const grandTotal = Math.max(0, subtotal + ongkir - diskon);

    const subEl = document.getElementById('poSubtotalText');
    const grandEl = document.getElementById('poGrandTotalText');
    if (subEl) subEl.textContent = this.formatRupiah(subtotal);
    if (grandEl) grandEl.textContent = this.formatRupiah(grandTotal);
  },

  handleSubmitNewPo() {
    if (!this.cart.length) {
      if (window.OrionNav) OrionNav.showToast('Tambahkan minimal 1 produk ke dalam Purchase Order!');
      return;
    }

    const preset = document.getElementById('poSupplierPreset')?.value || 'PT Nusantara Roastery';
    const customName = (document.getElementById('poSupplierCustomInput')?.value || '').trim();
    const supplier = preset === 'CUSTOM' ? customName || 'Supplier Umum' : preset;

    const etaRaw = document.getElementById('poEtaDate')?.value || '';
    const etaFormatted = etaRaw
      ? new Date(etaRaw).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'Segera';

    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    const status = document.getElementById('poInitialStatus')?.value || 'Diproses';
    const metode = document.getElementById('poPaymentMethod')?.value || 'Transfer Bank';
    const bayarStatus = document.getElementById('poPaymentStatus')?.value || 'Lunas';
    const ongkir = Math.max(0, Number(document.getElementById('poShippingInput')?.value) || 0);
    const diskon = Math.max(0, Number(document.getElementById('poDiscountInput')?.value) || 0);

    const nextNum = 884 + this.orders.length;
    const newPo = {
      id: `PO-2026-${nextNum}`,
      supplier,
      tanggal: todayFormatted,
      eta: etaFormatted,
      metode,
      bayarStatus,
      status,
      ongkir,
      diskon,
      items: this.cart.map((c) => ({ ...c }))
    };

    this.orders.unshift(newPo);
    this.saveOrders();

    
    if (status === 'Diterima') {
      this.applyStockAddition(newPo.items);
    }

    const modalEl = document.getElementById('modalBuatPembelian');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    }

    this.renderAll();
    if (window.OrionNav) {
      const msg =
        status === 'Diterima'
          ? `PO #${newPo.id} disimpan & stok gudang otomatis bertambah!`
          : `Purchase Order #${newPo.id} berhasil diterbitkan!`;
      OrionNav.showToast(msg);
    }
  },

  applyStockAddition(items) {
    const prodRef =
      typeof OrionProduk !== 'undefined' && Array.isArray(OrionProduk.products)
        ? OrionProduk
        : window.OrionProduk;
    if (!prodRef || !Array.isArray(prodRef.products)) return;

    items.forEach((it) => {
      const prod = prodRef.products.find(
        (p) => p.sku.toLowerCase() === it.sku.toLowerCase() || p.nama.toLowerCase() === it.nama.toLowerCase()
      );
      if (prod) {
        prod.stok = Number(prod.stok || 0) + Number(it.qty || 0);
      }
    });

    if (typeof prodRef.saveProducts === 'function') {
      prodRef.saveProducts();
    } else {
      try {
        localStorage.setItem('orion_katalog_produk_v2', JSON.stringify(prodRef.products));
      } catch (_) {}
    }

    if (typeof prodRef.renderAll === 'function') prodRef.renderAll();
    if (typeof OrionStok !== 'undefined' && typeof OrionStok.render === 'function') OrionStok.render();
    if (typeof OrionOpname !== 'undefined' && typeof OrionOpname.render === 'function') OrionOpname.render();
  },
  
  receivePoGoods(poId) {
    const po = this.orders.find((o) => o.id === poId);
    if (!po || po.status === 'Diterima' || po.status === 'Dibatalkan') return;

    po.status = 'Diterima';
    this.applyStockAddition(po.items);
    this.saveOrders();
    this.renderAll();

    if (this.activePoId === poId) {
      this.openDetailModal(poId);
    }

    const totalAdded = po.items.reduce((s, i) => s + Number(i.qty || 0), 0);
    if (window.OrionNav) {
      OrionNav.showToast(`Barang #${po.id} diterima! +${totalAdded} unit ditambahkan ke stok gudang.`);
    }
  },

  updatePoStatus(poId, newStatus) {
    const po = this.orders.find((o) => o.id === poId);
    if (!po) return;

    po.status = newStatus;
    this.saveOrders();
    this.renderAll();

    if (this.activePoId === poId) {
      this.openDetailModal(poId);
    }

    if (window.OrionNav) {
      OrionNav.showToast(`Status #${po.id} diperbarui menjadi "${newStatus}".`);
    }
  },

  markPoPaid(poId) {
    const po = this.orders.find((o) => o.id === poId);
    if (!po) return;

    po.bayarStatus = 'Lunas';
    this.saveOrders();
    this.renderAll();

    if (this.activePoId === poId) {
      this.openDetailModal(poId);
    }

    if (window.OrionNav) {
      OrionNav.showToast(`Tagihan #${po.id} telah ditandai Lunas!`);
    }
  },

  openDetailModal(poId) {
    const po = this.orders.find((o) => o.id === poId);
    if (!po) return;

    const t = (k) => (window.OrionModalI18n ? OrionModalI18n.t(k) : k);
    this.activePoId = poId;
    const { subtotal, ongkir, diskon, total } = this.calcOrderTotals(po);

    const subEl = document.getElementById('poDetailSubtitle');
    if (subEl) subEl.textContent = `#${po.id} • ${po.supplier}`;

    const payStatusLabel = po.bayarStatus === 'Lunas' ? t('common.paid') : t('poDetail.unpaid');

    const bodyEl = document.getElementById('poDetailBody');
    if (bodyEl) {
      const itemsHtml = po.items
        .map(
          (it) => `
          <div class="receipt-line">
            <div>
              <div class="fw-semibold text-dark">${it.nama}</div>
              <div class="text-muted" style="font-size: 0.72rem;">${it.qty} pcs × ${this.formatRupiah(it.hargaBeli)}</div>
            </div>
            <strong class="text-dark">${this.formatRupiah(it.qty * it.hargaBeli)}</strong>
          </div>
        `
        )
        .join('');

      bodyEl.innerHTML = `
        <div class="d-flex justify-content-between align-items-start border-bottom pb-2 mb-2">
          <div>
            <div class="fw-extrabold text-dark fs-6">PURCHASE ORDER</div>
            <div class="text-muted" style="font-size: 0.75rem;">${t('poDetail.date')}: ${po.tanggal} • ETA: ${po.eta || '-'}</div>
          </div>
          <div>${this.getStatusBadgeHtml(po.status)}</div>
        </div>

        <div class="mb-2 pb-2 border-bottom">
          <div class="receipt-line"><span class="text-muted">${t('poDetail.supplier')}</span><strong>${po.supplier}</strong></div>
          <div class="receipt-line"><span class="text-muted">${t('poDetail.payment')}</span><span>${po.metode} (${payStatusLabel})</span></div>
        </div>

        <div class="mb-2 pb-2 border-bottom">
          ${itemsHtml}
        </div>

        <div>
          <div class="receipt-line text-muted"><span>${t('po.subtotalLabel')}</span><span>${this.formatRupiah(subtotal)}</span></div>
          <div class="receipt-line text-muted"><span>${t('poDetail.shipping')}</span><span>+ ${this.formatRupiah(ongkir)}</span></div>
          <div class="receipt-line text-success"><span>${t('po.discountLabel')}</span><span>- ${this.formatRupiah(diskon)}</span></div>
          <div class="receipt-line pt-2 mt-1 border-top">
            <strong class="text-dark">${t('po.grandTotalLabel')}</strong>
            <strong class="fs-5 text-danger">${this.formatRupiah(total)}</strong>
          </div>
        </div>
      `;
    }

    const btnReceive = document.getElementById('btnPoReceiveGoods');
    const btnShipped = document.getElementById('btnPoMarkShipped');
    const btnPaid = document.getElementById('btnPoMarkPaid');
    const btnCancel = document.getElementById('btnPoCancelOrder');

    const isDone = po.status === 'Diterima' || po.status === 'Dibatalkan';
    if (btnReceive) btnReceive.classList.toggle('d-none', isDone);
    if (btnShipped) btnShipped.classList.toggle('d-none', po.status !== 'Diproses');
    if (btnPaid) btnPaid.classList.toggle('d-none', po.bayarStatus === 'Lunas' || po.status === 'Dibatalkan');
    if (btnCancel) btnCancel.classList.toggle('d-none', isDone);

    const modalEl = document.getElementById('modalDetailPembelian');
    if (modalEl && typeof bootstrap !== 'undefined') {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  },

  copyPoToClipboard(poId) {
    const po = this.orders.find((o) => o.id === poId);
    if (!po) return;

    const { total } = this.calcOrderTotals(po);
    const lines = [
      `*PURCHASE ORDER ORION — #${po.id}*`,
      `Kepada: ${po.supplier}`,
      `Tanggal: ${po.tanggal} | Target Tiba: ${po.eta || '-'}`,
      `--------------------------------`,
      ...po.items.map((it) => `• ${it.nama} (${it.qty} pcs) = ${this.formatRupiah(it.qty * it.hargaBeli)}`),
      `--------------------------------`,
      `*Total Tagihan: ${this.formatRupiah(total)}* (${po.metode} - ${po.bayarStatus})`,
      `Mohon konfirmasi ketersediaan & jadwal kirim. Terima kasih!`
    ].join('\n');

    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines);
    }
    if (window.OrionNav) {
      OrionNav.showToast(`Format PO #${po.id} disalin! Siap ditempel ke WhatsApp supplier.`);
    }
  },

  exportCsv() {
    const headers = ['No PO', 'Tanggal', 'ETA', 'Supplier', 'Jumlah Item', 'Total Tagihan', 'Metode', 'Status Bayar', 'Status Pengiriman'];
    const rows = this.orders.map((o) => {
      const { total } = this.calcOrderTotals(o);
      const totalUnit = o.items.reduce((s, it) => s + Number(it.qty || 0), 0);
      return [
        o.id,
        o.tanggal,
        o.eta || '-',
        `"${o.supplier}"`,
        totalUnit,
        total,
        o.metode,
        o.bayarStatus,
        o.status
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'laporan-pembelian-orion.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (window.OrionNav) OrionNav.showToast('Laporan Pembelian CSV berhasil diunduh!');
  },

  renderSpendChart(mode = 'recent') {
    const canvas = document.getElementById('pembelianSpendChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const validOrders = this.orders.filter((o) => o.status !== 'Dibatalkan');

    if (mode === 'status') {
      const statuses = ['Diproses', 'Dalam Perjalanan', 'Diterima'];
      const totals = statuses.map((st) =>
        validOrders
          .filter((o) => o.status === st)
          .reduce((sum, o) => sum + this.calcOrderTotals(o).total, 0)
      );

      this.spendChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: statuses,
          datasets: [
            {
              label: 'Nilai PO (Rp)',
              data: totals,
              backgroundColor: ['#FF9A5A', '#29C5F6', '#5CE18E'],
              borderRadius: 10,
              barThickness: 34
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
                label: (ctx) => this.formatRupiah(ctx.raw)
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (v) => 'Rp ' + (v / 1000000).toFixed(1) + ' jt'
              }
            },
            x: { grid: { display: false } }
          }
        }
      });
      return;
    }

    
    const recent = [...validOrders].slice(0, 6).reverse();
    this.spendChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: recent.map((o) => `#${o.id.replace('PO-2026-', '')}`),
        datasets: [
          {
            label: 'Total Tagihan PO',
            data: recent.map((o) => this.calcOrderTotals(o).total),
            backgroundColor: '#FF7A45',
            hoverBackgroundColor: '#FF6B35',
            borderRadius: 10,
            barThickness: 30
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
              label: (ctx) => `${recent[ctx.dataIndex]?.supplier}: ${this.formatRupiah(ctx.raw)}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => 'Rp ' + (v / 1000000).toFixed(1) + ' jt'
            }
          },
          x: { grid: { display: false } }
        }
      }
    });
  },

  renderSupplierChart(mode = 'supplier') {
    const canvas = document.getElementById('pembelianSupplierChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();

    const validOrders = this.orders.filter((o) => o.status !== 'Dibatalkan');

    
    const doughnutPercentPlugin = {
      id: 'poDoughnutPercentLabels',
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

    if (mode === 'payment') {
      const lunasTotal = validOrders
        .filter((o) => o.bayarStatus === 'Lunas')
        .reduce((s, o) => s + this.calcOrderTotals(o).total, 0);
      const tempoTotal = validOrders
        .filter((o) => o.bayarStatus === 'Belum Lunas')
        .reduce((s, o) => s + this.calcOrderTotals(o).total, 0);

      const values = [lunasTotal, tempoTotal];
      const grand = lunasTotal + tempoTotal;
      const baseLabels = ['Sudah Lunas', 'Belum Lunas / Tempo'];

      this.supplierChart = new Chart(canvas, {
        type: 'doughnut',
        plugins: [doughnutPercentPlugin],
        data: {
          labels: baseLabels.map((lbl, i) => {
            const pct = grand > 0 ? Math.round((values[i] / grand) * 100) : 0;
            return `${lbl} (${pct}%)`;
          }),
          datasets: [
            {
              data: values,
              backgroundColor: ['#5CE18E', '#FF7A45'],
              borderWidth: 2,
              borderColor: '#FFFFFF'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '60%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, font: { size: 11 } }
            },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const val = Number(ctx.raw) || 0;
                  const pct = grand > 0 ? ((val / grand) * 100).toFixed(1) : '0.0';
                  return ` ${this.formatRupiah(val)} (${pct}%)`;
                }
              }
            }
          }
        }
      });
      return;
    }

    
    const supplierMap = {};
    validOrders.forEach((o) => {
      supplierMap[o.supplier] = (supplierMap[o.supplier] || 0) + this.calcOrderTotals(o).total;
    });

    const entries = Object.entries(supplierMap).sort((a, b) => b[1] - a[1]);
    const totalAll = entries.reduce((sum, [, val]) => sum + val, 0);

    this.supplierChart = new Chart(canvas, {
      type: 'doughnut',
      plugins: [doughnutPercentPlugin],
      data: {
        labels: entries.map(([sup, val]) => {
          const pct = totalAll > 0 ? Math.round((val / totalAll) * 100) : 0;
          return `${sup} (${pct}%)`;
        }),
        datasets: [
          {
            data: entries.map(([, val]) => val),
            backgroundColor: ['#FF7A45', '#29C5F6', '#5CE18E', '#D95BFF', '#FDBA9A'],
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
                return ` ${this.formatRupiah(val)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  OrionPembelian.init();
});