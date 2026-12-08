

const OrionSearch = {
  init() {
    this.input = document.getElementById('globalSearchInput');
    if (!this.input) return;

    this.wrap = this.input.closest('.topbar-search');
    this.clearBtn = document.getElementById('btnClearGlobalSearch');
    this.kbdBadge = document.getElementById('globalSearchKbd');

    this.createDropdown();
    this.bindEvents();
    this.syncControls();
  },

  createDropdown() {
    if (!this.wrap) return;
    this.dropdown = document.createElement('div');
    this.dropdown.className = 'global-search-dropdown d-none';
    this.wrap.appendChild(this.dropdown);
  },

  syncControls() {
    const hasText = this.input.value.trim().length > 0;
    if (this.clearBtn) this.clearBtn.hidden = !hasText;
    if (this.kbdBadge) this.kbdBadge.hidden = hasText;
  },

  bindEvents() {
    const btnSearch = document.getElementById('btnGlobalSearch');

    
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        this.input.focus();
        this.input.select();
      } else if (e.key === 'Escape') {
        this.hideDropdown();
      }
    });

    
    this.input.addEventListener('input', (e) => {
      this.syncControls();
      this.applySearch(e.target.value);
    });

    
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.submitSearch();
      }
    });

    
    if (btnSearch) {
      btnSearch.addEventListener('click', (e) => {
        e.preventDefault();
        this.submitSearch();
      });
    }

    
    if (this.clearBtn) {
      this.clearBtn.addEventListener('click', () => {
        this.input.value = '';
        this.syncControls();
        this.applySearch('');
        this.input.focus();
      });
    }

    this.input.addEventListener('focus', () => {
      const q = this.input.value.trim();
      if (q.length > 0) {
        this.renderQuickProductDropdown(q);
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (this.wrap && !this.wrap.contains(e.target)) {
        this.hideDropdown();
      }
    });
  },

  submitSearch() {
    const rawQuery = this.input.value.trim();
    this.applySearch(rawQuery);

    if (!rawQuery) {
      this.input.focus();
      if (typeof OrionNav !== 'undefined') {
        OrionNav.showToast('Ketik nama produk, SKU, transaksi, atau channel.');
      }
      return;
    }

    const q = rawQuery.toLowerCase();
    const activePage = document.querySelector('.spa-page.active');
    const activePageId = activePage ? activePage.id : 'page-dashboard';

    
    this.hideDropdown();

    
    if (activePageId !== 'page-dashboard') {
      const activeContainer = activePage.querySelector('.table-responsive, #produkGridView, #stokListContainer');
      if (activeContainer) {
        activeContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (typeof OrionNav !== 'undefined') {
        OrionNav.showToast(`Menyaring hasil "${rawQuery}" di halaman ini.`);
      }
      return;
    }

    
    if (q.startsWith('inv-')) {
      this.jumpTo('penjualan');
      if (typeof OrionNav !== 'undefined') OrionNav.showToast(`Mencari invoice "${rawQuery}"`);
      return;
    }

    if (q.startsWith('po-')) {
      this.jumpTo('pembelian');
      if (typeof OrionNav !== 'undefined') OrionNav.showToast(`Mencari PO "${rawQuery}"`);
      return;
    }

    if (q.startsWith('trx-')) {
      this.jumpTo('riwayat-transaksi');
      if (typeof OrionNav !== 'undefined') OrionNav.showToast(`Mencari transaksi "${rawQuery}"`);
      return;
    }

    
    const channelRows = Array.from(document.querySelectorAll('#platformTableBody tr'));
    const matchedChannelRow = channelRows.find(
      (row) => row.style.display !== 'none' && row.textContent.toLowerCase().includes(q)
    );

    if (matchedChannelRow) {
      matchedChannelRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
      matchedChannelRow.style.backgroundColor = '#FFF3ED';
      setTimeout(() => {
        matchedChannelRow.style.backgroundColor = '';
      }, 2200);
      if (typeof OrionNav !== 'undefined') OrionNav.showToast(`Menampilkan channel "${rawQuery}"`);
      return;
    }

    
    this.jumpTo('produk');
    if (typeof OrionNav !== 'undefined') {
      OrionNav.showToast(`Menampilkan hasil pencarian "${rawQuery}"`);
    }
  },

  applySearch(rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();

    
    if (typeof OrionProduk !== 'undefined') {
      OrionProduk.setSearch(rawQuery);
    }

    
    if (typeof OrionStok !== 'undefined') {
      OrionStok.setSearch(rawQuery);
    }

    
    const tableSelectors = [
      '#platformTableBody tr',
      '#page-pembelian tbody tr',
      '#page-riwayat-transaksi tbody tr',
      '#page-stock-opname tbody tr'
    ];

    tableSelectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });

    
    if (typeof OrionPenjualan !== 'undefined') {
      OrionPenjualan.setSearch(rawQuery);
    }

    
    if (q.length > 0) {
      this.renderQuickProductDropdown(rawQuery);
    } else {
      this.hideDropdown();
    }
  },

  renderQuickProductDropdown(rawQuery) {
    if (!this.dropdown || typeof OrionProduk === 'undefined') return;

    const q = (rawQuery || '').trim().toLowerCase();

    const matches = OrionProduk.products.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.kategori.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      this.dropdown.innerHTML = `
        <div class="px-3 py-2 small text-muted">
          Tidak ada produk cocok dengan "<strong>${this.escapeHtml(rawQuery)}</strong>". Tekan cari untuk cek halaman lain.
        </div>
      `;
      this.dropdown.classList.remove('d-none');
      return;
    }

    this.dropdown.innerHTML = matches
      .slice(0, 5)
      .map(
        (item) => `
        <div class="search-result-item">
          <div class="text-truncate">
            <div class="fw-bold text-truncate">${item.nama}</div>
            <small class="text-muted">${item.sku} • Rp ${item.harga.toLocaleString('id-ID')} • Stok: ${item.stok}</small>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button type="button" class="btn-set-ideal" onclick="OrionSearch.jumpTo('produk')">Produk</button>
            <button type="button" class="btn-set-ideal" onclick="OrionSearch.jumpTo('stok')">Stok</button>
          </div>
        </div>
      `
      )
      .join('');

    this.dropdown.classList.remove('d-none');
  },

  jumpTo(pageName) {
    this.hideDropdown();
    const navBtn = document.querySelector(`[data-nav="${pageName}"]`);
    if (navBtn) navBtn.click();
  },

  hideDropdown() {
    if (this.dropdown) this.dropdown.classList.add('d-none');
  },

  escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
};