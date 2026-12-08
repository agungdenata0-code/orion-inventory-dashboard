

const OrionStok = {
  filterStatus: 'ALL',
  searchQuery: '',
  viewMode: 'table', 

  init() {
    this.container = document.getElementById('stokListContainer');
    this.filterSelect = document.getElementById('filterStatusStok');
    this.searchInput = document.getElementById('searchStokInput');
    this.btnTableMode = document.getElementById('btnStokTableMode');
    this.btnGridMode = document.getElementById('btnStokGridMode');
    this.btnRestockAll = document.getElementById('btnRestockAllUrgent');
    const btnSearchStok = document.getElementById('btnSearchStok');

    if (!this.container) return;

    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => this.setSearch(e.target.value));
      this.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.setSearch(this.searchInput.value);
        }
      });
    }

    if (btnSearchStok && this.searchInput) {
      btnSearchStok.addEventListener('click', () => {
        this.setSearch(this.searchInput.value);
        this.searchInput.focus();
      });
    }

    if (this.filterSelect) {
      this.filterSelect.addEventListener('change', (e) => {
        this.setFilterStatus(e.target.value);
      });
    }

    if (this.btnTableMode && this.btnGridMode) {
      this.btnTableMode.addEventListener('click', () => this.setViewMode('table'));
      this.btnGridMode.addEventListener('click', () => this.setViewMode('grid'));
    }

    if (this.btnRestockAll) {
      this.btnRestockAll.addEventListener('click', () => this.restockAllUrgent());
    }

    document.querySelectorAll('.stok-kpi-filter').forEach((card) => {
      card.addEventListener('click', () => {
        const status = card.getAttribute('data-stok-filter') || 'ALL';
        this.setFilterStatus(status);
      });
    });

    this.render();
  },
  
  setFilterStatus(status) {
    this.filterStatus = status;
    if (this.filterSelect) this.filterSelect.value = status;

    document.querySelectorAll('.stok-kpi-filter').forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-stok-filter') === status);
    });

    this.render();
  },

  setSearch(query) {
    this.searchQuery = (query || '').trim().toLowerCase();
    if (this.searchInput && this.searchInput.value.toLowerCase() !== this.searchQuery) {
      this.searchInput.value = query || '';
    }
    this.render();
  },

  setViewMode(mode) {
    this.viewMode = mode;
    if (this.btnTableMode && this.btnGridMode) {
      this.btnTableMode.classList.toggle('active', mode === 'table');
      this.btnGridMode.classList.toggle('active', mode === 'grid');
    }
    this.render();
  },

  getEstimate(item) {
    let dailyEst = 4;
    if (item.kategori === 'Minuman' || item.kategori === 'Makanan') {
      dailyEst = item.harga <= 100000 ? 8 : 5;
    } else if (item.kategori === 'Merchandise' || item.kategori === 'Alat Seduh') {
      dailyEst = item.harga <= 130000 ? 4 : 3;
    }

    const idealStock = dailyEst * 14;
    const minStock = Math.ceil(dailyEst * 4);
    const maxHealthy = Math.ceil(idealStock * 1.5);
    const restockNeeded = Math.max(0, idealStock - item.stok);
    const pct = Math.min(100, Math.round((item.stok / idealStock) * 100));

    if (item.stok <= minStock) {
      return {
        code: 'LOW',
        dailyEst,
        idealStock,
        restockNeeded,
        pct,
        barColor: '#FF7A45',
        badgeHtml: `<span class="badge rounded-pill bg-danger-subtle text-danger">Perlu Restock</span>`,
        shortHint: `Ideal ${idealStock} pcs (+${restockNeeded})`
      };
    }

    if (item.stok <= maxHealthy) {
      return {
        code: 'IDEAL',
        dailyEst,
        idealStock,
        restockNeeded,
        pct: Math.max(pct, 65),
        barColor: '#5CE18E',
        badgeHtml: `<span class="kpi-growth positive">Ideal</span>`,
        shortHint: restockNeeded > 0 ? `Ideal ${idealStock} pcs (+${restockNeeded})` : `Optimal (${idealStock}–${maxHealthy})`
      };
    }

    return {
      code: 'OVER',
      dailyEst,
      idealStock,
      restockNeeded: 0,
      pct: 100,
      barColor: '#D95BFF',
      badgeHtml: `<span class="badge rounded-pill bg-secondary-subtle text-secondary">Berlebih</span>`,
      shortHint: `Ideal ${idealStock}–${maxHealthy} pcs`
    };
  },

  adjustStock(id, delta) {
    const product = OrionProduk.products.find((p) => p.id === id);
    if (!product) return;
    this.updateStock(id, Math.max(0, product.stok + delta));
  },

  updateStock(id, rawValue, silent = false) {
    const product = OrionProduk.products.find((p) => p.id === id);
    if (!product) return;

    const parsed = parseInt(rawValue, 10);
    product.stok = isNaN(parsed) ? 0 : Math.max(0, parsed);

    OrionProduk.saveProducts();
    OrionProduk.renderAll();
    this.render();

    if (!silent) {
      OrionNav.showToast(`Stok "${product.nama}" diperbarui menjadi ${product.stok} pcs`);
    }
  },

  restockAllUrgent() {
    let updatedCount = 0;
    OrionProduk.products.forEach((p) => {
      const est = this.getEstimate(p);
      if (est.code === 'LOW') {
        p.stok = est.idealStock;
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      OrionProduk.saveProducts();
      OrionProduk.renderAll();
      this.render();
      OrionNav.showToast(`${updatedCount} produk menipis berhasil diisi ke stok ideal!`);
    }
  },

  renderUrgentBanner(urgentItems) {
    const banner = document.getElementById('stokUrgentBanner');
    const listEl = document.getElementById('stokUrgentList');
    const subEl = document.getElementById('stokUrgentSubtitle');
    if (!banner || !listEl) return;

    if (urgentItems.length === 0) {
      banner.classList.add('d-none');
      return;
    }

    banner.classList.remove('d-none');
    if (subEl) subEl.textContent = `${urgentItems.length} produk di bawah batas aman harian`;

    listEl.innerHTML = urgentItems
      .map(({ item, est }) => `
        <div class="urgent-chip-card">
          <div class="text-truncate">
            <div class="fw-bold text-truncate" style="font-size: 0.82rem;">${item.nama}</div>
            <div class="text-danger fw-semibold" style="font-size: 0.72rem;">Sisa ${item.stok} pcs • Ideal ${est.idealStock}</div>
          </div>
          <button type="button" class="btn-set-ideal flex-shrink-0" onclick="OrionStok.updateStock(${item.id}, ${est.idealStock})" title="Set ke stok ideal">
            +${est.restockNeeded}
          </button>
        </div>
      `)
      .join('');
  },

  render() {
    if (!this.container || typeof OrionProduk === 'undefined') return;

    const allProducts = OrionProduk.products;
    let totalUnit = 0;
    let totalNilai = 0;
    const urgentItems = [];

    allProducts.forEach((p) => {
      totalUnit += p.stok;
      totalNilai += p.stok * p.harga;
      const est = this.getEstimate(p);
      if (est.code === 'LOW') urgentItems.push({ item: p, est });
    });

    const unitEl = document.getElementById('stokTotalUnit');
    const skuEl = document.getElementById('stokTotalSku');
    const lowEl = document.getElementById('stokPerluRestockCount');
    const valEl = document.getElementById('stokTotalNilai');

    if (unitEl) unitEl.textContent = `${totalUnit.toLocaleString('id-ID')} pcs`;
    if (skuEl) skuEl.textContent = `Dari ${allProducts.length} SKU di katalog`;
    if (lowEl) lowEl.textContent = `${urgentItems.length} SKU`;
    if (valEl) valEl.textContent = `Rp ${totalNilai.toLocaleString('id-ID')}`;

    this.renderUrgentBanner(urgentItems);

    
    const filtered = allProducts.filter((item) => {
      const est = this.getEstimate(item);
      const matchStatus = this.filterStatus === 'ALL' || est.code === this.filterStatus;
      if (!matchStatus) return false;
      if (!this.searchQuery) return true;
      return (
        item.nama.toLowerCase().includes(this.searchQuery) ||
        item.sku.toLowerCase().includes(this.searchQuery) ||
        item.kategori.toLowerCase().includes(this.searchQuery)
      );
    });

    if (filtered.length === 0) {
      this.container.innerHTML = `
        <div class="orion-card text-center py-4 text-muted">
          Tidak ada produk yang cocok dengan filter atau pencarian ini.
        </div>
      `;
      return;
    }

    if (this.viewMode === 'table') {
      this.renderCompactTable(filtered);
    } else {
      this.renderCompactGrid(filtered);
    }
  },

  
  renderCompactTable(items) {
    const rows = items
      .map((item) => {
        const est = this.getEstimate(item);
        const thumbHtml = item.foto
          ? `<img src="${item.foto}" alt="${item.nama}" class="product-thumb-img" style="width:36px;height:36px;" />`
          : `<span class="product-thumb-fallback" style="width:36px;height:36px;font-size:0.95rem;"><i class="bi ${OrionProduk.getCategoryIcon(item.kategori)}"></i></span>`;

        const quickBtn =
          item.stok !== est.idealStock
            ? `<button type="button" class="btn-set-ideal" onclick="OrionStok.updateStock(${item.id}, ${est.idealStock})">Set ${est.idealStock}</button>`
            : `<span class="text-success small fw-semibold"><i class="bi bi-check2"></i> Pas</span>`;

        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                ${thumbHtml}
                <div>
                  <div class="fw-bold" style="font-size:0.84rem;">${item.nama}</div>
                  <small class="text-muted">${item.sku} • ${item.kategori}</small>
                </div>
              </div>
            </td>
            <td style="min-width: 140px;">
              <div class="d-flex justify-content-between small mb-1">
                <strong>${item.stok} pcs</strong>
                <span class="text-muted">${est.pct}%</span>
              </div>
              <div class="progress rounded-pill" style="height: 6px;">
                <div class="progress-bar" style="width: ${est.pct}%; background: ${est.barColor};"></div>
              </div>
            </td>
            <td>
              <span class="compact-advice-pill">
                <i class="bi bi-lightbulb-fill text-warning"></i> ${est.shortHint}
              </span>
            </td>
            <td>${est.badgeHtml}</td>
            <td class="text-end">
              <div class="d-inline-flex align-items-center gap-2">
                <div class="stock-stepper">
                  <button type="button" class="stock-step-btn" onclick="OrionStok.adjustStock(${item.id}, -1)">−</button>
                  <input type="number" class="stock-step-input" value="${item.stok}" min="0" onchange="OrionStok.updateStock(${item.id}, this.value)" />
                  <button type="button" class="stock-step-btn" onclick="OrionStok.adjustStock(${item.id}, 1)">+</button>
                </div>
                ${quickBtn}
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="orion-card">
        <div class="table-responsive">
          <table class="table orion-table align-middle mb-0">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kapasitas Stok</th>
                <th>Perkiraan Ideal (14 Hari)</th>
                <th>Status</th>
                <th class="text-end">Ubah Stok Cepat</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  
  renderCompactGrid(items) {
    const cards = items
      .map((item) => {
        const est = this.getEstimate(item);
        const quickBtn =
          item.stok !== est.idealStock
            ? `<button type="button" class="btn-set-ideal" onclick="OrionStok.updateStock(${item.id}, ${est.idealStock})">Ideal (${est.idealStock})</button>`
            : `<span class="text-success small fw-semibold"><i class="bi bi-check2-circle"></i> Pas</span>`;

        return `
          <div class="col-12 col-md-6 col-xl-4">
            <div class="compact-stock-card">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div class="text-truncate">
                  <div class="fw-bold text-truncate" style="font-size:0.88rem;">${item.nama}</div>
                  <small class="text-muted">${item.sku} • ${est.shortHint}</small>
                </div>
                ${est.badgeHtml}
              </div>
              <div class="progress rounded-pill mb-2" style="height: 6px;">
                <div class="progress-bar" style="width: ${est.pct}%; background: ${est.barColor};"></div>
              </div>
              <div class="d-flex align-items-center justify-content-between gap-2 pt-1">
                <div class="stock-stepper">
                  <button type="button" class="stock-step-btn" onclick="OrionStok.adjustStock(${item.id}, -1)">−</button>
                  <input type="number" class="stock-step-input" value="${item.stok}" min="0" onchange="OrionStok.updateStock(${item.id}, this.value)" />
                  <button type="button" class="stock-step-btn" onclick="OrionStok.adjustStock(${item.id}, 1)">+</button>
                </div>
                ${quickBtn}
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `<div class="row g-3">${cards}</div>`;
  }
};