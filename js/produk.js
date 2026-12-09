

const OrionProduk = {
  STORAGE_KEY: 'orion_katalog_produk_v2',
  VIEW_KEY: 'orion_produk_view_mode',
  compressedPhotoBase64: null,
  currentView: 'grid',
  selectedKategori: 'ALL',
  searchQuery: '',
  origTextMap: new WeakMap(),

  defaultProducts: [
    {
      id: 1,
      sku: 'ORN-001',
      nama: 'Kopi Arabika Gayo 250g',
      kategori: 'Minuman',
      harga: 85000,
      stok: 142,
      catatan: 'Medium Roast • Whole Bean',
      foto: null
    },
    {
      id: 2,
      sku: 'ORN-002',
      nama: 'Tumbler Stainless Orion 500ml',
      kategori: 'Merchandise',
      harga: 149000,
      stok: 64,
      catatan: 'Double Wall • Matte Orange',
      foto: null
    },
    {
      id: 3,
      sku: 'ORN-003',
      nama: 'Matcha Ceremonial Tin 100g',
      kategori: 'Minuman',
      harga: 175000,
      stok: 12,
      catatan: 'First Harvest Uji Kyoto',
      foto: null
    },
    {
      id: 4,
      sku: 'ORN-004',
      nama: 'Dripper V60 Ceramic White',
      kategori: 'Alat Seduh',
      harga: 120000,
      stok: 38,
      catatan: 'Ukuran 02 (1–4 Cups)',
      foto: null
    }
  ],

  isEn() {
    return (localStorage.getItem('orion_active_lang') || 'ID') === 'EN';
  },

  trCategory(cat) {
    if (!this.isEn()) return cat;
    const map = {
      Minuman: 'Beverages',
      Makanan: 'Food',
      Merchandise: 'Merchandise',
      'Alat Seduh': 'Brewing Gear',
      Lainnya: 'Others'
    };
    return map[cat] || cat;
  },

  syncLanguage() {
    const en = this.isEn();
    const textDict = {
      'Tambah Produk Baru': 'Add New Product',
      'Tambah Produk': 'Add Product',
      'Isi detail produk untuk ditambahkan ke katalog Orion': 'Fill in product details to add to the Orion catalog',
      'Foto Produk': 'Product Photo',
      'Foto Produk (Opsional)': 'Product Photo (Optional)',
      'Upload Foto': 'Upload Photo',
      'Pilih Foto': 'Choose Photo',
      'Format JPG/PNG, otomatis dikompresi agar ringan.': 'JPG/PNG format, automatically compressed for fast loading.',
      'Otomatis dikompresi agar hemat penyimpanan browser.': 'Automatically compressed to save browser storage.',
      'Nama Produk': 'Product Name',
      'Nama Produk *': 'Product Name *',
      'Kode SKU': 'SKU Code',
      'Kode SKU *': 'SKU Code *',
      'Kode SKU sudah digunakan produk lain.': 'SKU code is already used by another product.',
      'Kategori': 'Category',
      'Kategori *': 'Category *',
      'Semua Kategori': 'All Categories',
      'Minuman': 'Beverages',
      'Makanan': 'Food',
      'Merchandise': 'Merchandise',
      'Alat Seduh': 'Brewing Gear',
      'Lainnya': 'Others',
      'Harga Jual': 'Selling Price',
      'Harga Jual (Rp)': 'Selling Price (Rp)',
      'Harga Jual (Rp) *': 'Selling Price (Rp) *',
      'Stok Awal': 'Initial Stock',
      'Stok Awal (pcs)': 'Initial Stock (pcs)',
      'Stok Awal *': 'Initial Stock *',
      'Catatan / Varian': 'Notes / Variant',
      '(Opsional)':'(Optional)',
      'Catatan / Deskripsi': 'Notes / Description',
      'Catatan Produk': 'Product Notes',
      'Catatan': 'Notes',
      'Batal': 'Cancel',
      'Simpan Produk': 'Save Product',
      'Simpan': 'Save'
    };

    const placeholderDict = {
      'Contoh: Kopi Arabika Gayo 250g': 'e.g., Gayo Arabica Coffee 250g',
      'Contoh: Kopi Susu Aren 250ml': 'e.g., Palm Sugar Iced Coffee 250ml',
      'Contoh: Medium Roast • Whole Bean': 'e.g., Medium Roast • Whole Bean',
      'Contoh: Ukuran 250ml / Varian Pedas': 'e.g., 250ml size / Spicy variant',
      'Opsional: ukuran, rasa, atau kemasan': 'Optional: size, flavor, or packaging',
      'Cari nama produk atau SKU...': 'Search product name or SKU...'
    };

    const roots = [this.modalEl, document.getElementById('page-produk')].filter(Boolean);
    roots.forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA'].includes(parent.tagName)) continue;
        if (parent.closest('#produkTableBody, #produkGridContainer')) continue;

        const raw = node.nodeValue;
        const trimmed = raw.trim();
        if (!trimmed) continue;

        if (!this.origTextMap.has(node) && textDict[trimmed]) {
          this.origTextMap.set(node, trimmed);
        }

        const orig = this.origTextMap.get(node);
        if (orig && textDict[orig]) {
          const target = en ? textDict[orig] : orig;
          if (trimmed !== target) {
            node.nodeValue = raw.replace(trimmed, target);
          }
        }
      }

      root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((inp) => {
        if (!inp.dataset.orionOrigPh) {
          inp.dataset.orionOrigPh = inp.getAttribute('placeholder') || '';
        }
        const origPh = inp.dataset.orionOrigPh;
        if (placeholderDict[origPh]) {
          inp.setAttribute('placeholder', en ? placeholderDict[origPh] : origPh);
        }
      });
    });
  },

  init() {
    this.tbody = document.getElementById('produkTableBody');
    this.gridContainer = document.getElementById('produkGridContainer');
    this.gridViewWrap = document.getElementById('produkGridView');
    this.listViewWrap = document.getElementById('produkListView');

    this.btnViewList = document.getElementById('btnViewList');
    this.btnViewGrid = document.getElementById('btnViewGrid');
    this.filterSelect = document.getElementById('filterKategoriProduk');

    this.btnOpen = document.getElementById('btnOpenTambahProduk');
    this.modalEl = document.getElementById('modalTambahProduk');
    this.form = document.getElementById('formTambahProduk');
    this.fotoInput = document.getElementById('inputProdukFoto');
    this.previewBox = document.getElementById('produkPhotoPreview');

    if (!this.tbody || !this.gridContainer) return;

    this.products = this.loadProducts();
    this.currentView = localStorage.getItem(this.VIEW_KEY) || 'grid';

    this.bindEvents();
    this.applyViewMode(this.currentView);
    this.syncLanguage();
    this.renderAll();
  },

  loadProducts() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : [...this.defaultProducts];
    } catch (e) {
      return [...this.defaultProducts];
    }
  },

  saveProducts() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.products));
      if (typeof OrionStok !== 'undefined') OrionStok.render();
      if (typeof OrionOpname !== 'undefined' && typeof OrionOpname.render === 'function') {
        OrionOpname.render();
      }
      if (typeof OrionPembelian !== 'undefined' && typeof OrionPembelian.renderAll === 'function') {
        OrionPembelian.renderAll();
      }
    } catch (e) {
      OrionNav.showToast(
        this.isEn()
          ? 'Browser storage is full, please remove some old items.'
          : 'Penyimpanan browser penuh, hapus beberapa item lama.'
      );
    }
  },

  isSkuDuplicate(sku) {
    const cleanSku = sku.trim().toLowerCase();
    return this.products.some((p) => p.sku.trim().toLowerCase() === cleanSku);
  },

  bindEvents() {
    const searchInput = document.getElementById('searchProdukInput');
    const btnSearchProduk = document.getElementById('btnSearchProduk');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.setSearch(e.target.value));
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.setSearch(searchInput.value);
        }
      });
    }
    if (btnSearchProduk && searchInput) {
      btnSearchProduk.addEventListener('click', () => {
        this.setSearch(searchInput.value);
        searchInput.focus();
      });
    }

    if (this.btnViewList) {
      this.btnViewList.addEventListener('click', () => this.applyViewMode('list'));
    }

    if (this.btnViewGrid) {
      this.btnViewGrid.addEventListener('click', () => this.applyViewMode('grid'));
    }

    if (this.filterSelect) {
      this.filterSelect.addEventListener('change', (e) => {
        this.selectedKategori = e.target.value;
        this.renderAll();
      });
    }

    if (this.btnOpen && this.modalEl) {
      this.modalInstance = new bootstrap.Modal(this.modalEl);
      this.btnOpen.addEventListener('click', () => {
        this.resetForm();
        this.syncLanguage();
        this.modalInstance.show();
      });
      this.modalEl.addEventListener('show.bs.modal', () => this.syncLanguage());
    }

    const skuInput = document.getElementById('inputProdukSku');
    if (skuInput) {
      skuInput.addEventListener('input', () => {
        if (this.isSkuDuplicate(skuInput.value)) {
          skuInput.classList.add('is-invalid');
        } else {
          skuInput.classList.remove('is-invalid');
        }
      });
    }

    if (this.fotoInput) {
      this.fotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) {
          this.compressedPhotoBase64 = null;
          this.previewBox.innerHTML = '<i class="bi bi-camera text-muted fs-4"></i>';
          return;
        }
        this.compressImage(file, 260, 0.8, (base64Result) => {
          this.compressedPhotoBase64 = base64Result;
          this.previewBox.innerHTML = `<img src="${base64Result}" alt="Preview" />`;
        });
      });
    }

    if (this.form) {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const en = this.isEn();
        const nama = document.getElementById('inputProdukNama').value.trim();
        const skuField = document.getElementById('inputProdukSku');
        const sku = skuField.value.trim().toUpperCase();

        if (this.isSkuDuplicate(sku)) {
          skuField.classList.add('is-invalid');
          skuField.focus();
          OrionNav.showToast(
            en
              ? `Failed: SKU code "${sku}" is already in use!`
              : `Gagal: Kode SKU "${sku}" sudah digunakan!`
          );
          return;
        }

        const kategori = document.getElementById('inputProdukKategori').value;
        const harga = parseInt(document.getElementById('inputProdukHarga').value, 10) || 0;
        const stok = parseInt(document.getElementById('inputProdukStok').value, 10) || 0;
        const catatan =
          document.getElementById('inputProdukCatatan').value.trim() ||
          (en ? 'Orion Standard Product' : 'Produk Standar Orion');

        const newItem = {
          id: Date.now(),
          sku,
          nama,
          kategori,
          harga,
          stok,
          catatan,
          foto: this.compressedPhotoBase64
        };

        this.products.unshift(newItem);
        this.saveProducts();
        this.renderAll();
        this.modalInstance.hide();
        OrionNav.showToast(
          en
            ? `Product "${nama}" added successfully!`
            : `Produk "${nama}" berhasil ditambahkan!`
        );
      });
    }

    
    document.addEventListener('click', (e) => {
      if (e.target.closest('.lang-option')) {
        setTimeout(() => {
          this.syncLanguage();
          this.renderAll();
        }, 25);
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'orion_active_lang') {
        this.syncLanguage();
        this.renderAll();
      }
    });
  },

  applyViewMode(mode) {
    this.currentView = mode;
    localStorage.setItem(this.VIEW_KEY, mode);

    if (mode === 'grid') {
      this.btnViewGrid.classList.add('active');
      this.btnViewList.classList.remove('active');
      this.gridViewWrap.classList.remove('d-none');
      this.listViewWrap.classList.add('d-none');
    } else {
      this.btnViewList.classList.add('active');
      this.btnViewGrid.classList.remove('active');
      this.listViewWrap.classList.remove('d-none');
      this.gridViewWrap.classList.add('d-none');
    }
  },

  compressImage(file, maxSize, quality, callback) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  },

  resetForm() {
    if (this.form) this.form.reset();
    this.compressedPhotoBase64 = null;
    if (this.previewBox) {
      this.previewBox.innerHTML = '<i class="bi bi-camera text-muted fs-4"></i>';
    }

    const skuInput = document.getElementById('inputProdukSku');
    if (skuInput) {
      skuInput.classList.remove('is-invalid');
      let counter = 1;
      let candidate = '';
      do {
        candidate = `ORN-${String(counter).padStart(3, '0')}`;
        counter++;
      } while (this.isSkuDuplicate(candidate));
      skuInput.value = candidate;
    }
  },

  getCategoryIcon(kategori) {
    const map = {
      Minuman: 'bi-cup-hot',
      Makanan: 'bi-egg-fried',
      Merchandise: 'bi-bag-heart',
      'Alat Seduh': 'bi-funnel'
    };
    return map[kategori] || 'bi-box-seam';
  },

  setSearch(query) {
    this.searchQuery = (query || '').trim().toLowerCase();
    const localInput = document.getElementById('searchProdukInput');
    if (localInput && localInput.value.toLowerCase() !== this.searchQuery) {
      localInput.value = query || '';
    }
    this.renderAll();
  },

  getFilteredProducts() {
    return this.products.filter((p) => {
      const matchKat = this.selectedKategori === 'ALL' || p.kategori === this.selectedKategori;
      if (!matchKat) return false;
      if (!this.searchQuery) return true;
      return (
        p.nama.toLowerCase().includes(this.searchQuery) ||
        p.sku.toLowerCase().includes(this.searchQuery) ||
        p.kategori.toLowerCase().includes(this.searchQuery) ||
        (p.catatan && p.catatan.toLowerCase().includes(this.searchQuery))
      );
    });
  },

  renderAll() {
    const items = this.getFilteredProducts();
    this.renderGridCards(items);
    this.renderListTable(items);
  },

  renderGridCards(items) {
    const en = this.isEn();
    if (items.length === 0) {
      this.gridContainer.innerHTML = `
        <div class="col-12">
          <div class="orion-card text-center py-5 text-muted">
            ${
              en
                ? 'No matching products found. Click <strong>+ Add Product</strong> to add one.'
                : 'Belum ada produk yang cocok. Klik <strong>+ Tambah Produk</strong> untuk menambahkan.'
            }
          </div>
        </div>
      `;
      return;
    }

    this.gridContainer.innerHTML = items
      .map((item) => {
        const mediaHtml = item.foto
          ? `<img src="${item.foto}" alt="${item.nama}" />`
          : `<i class="bi ${this.getCategoryIcon(item.kategori)} fallback-big-icon"></i>`;

        const statusBadge =
          item.stok <= 15
            ? `<span class="badge rounded-pill bg-warning text-dark">${en ? 'Low Stock' : 'Menipis'}</span>`
            : `<span class="kpi-growth positive">${en ? 'Active' : 'Aktif'}</span>`;

        return `
          <div class="col-6 col-md-4 col-xl-3">
            <div class="product-grid-card">
              <div class="product-card-media">
                ${mediaHtml}
                <span class="product-card-sku">${item.sku}</span>
                <div class="product-card-status">${statusBadge}</div>
              </div>
              <div class="product-card-body">
                <div class="product-card-cat">${this.trCategory(item.kategori)}</div>
                <div class="product-card-title">${item.nama}</div>
                <div class="product-card-note">${item.catatan || ''}</div>
                <div class="product-card-footer">
                  <div>
                    <div class="product-card-price">Rp ${item.harga.toLocaleString('id-ID')}</div>
                    <div class="product-card-stock">${en ? 'Stock' : 'Stok'}: ${item.stok} pcs</div>
                  </div>
                  <button class="btn-delete-row" onclick="OrionProduk.deleteProduct(${item.id})" title="${en ? 'Delete Product' : 'Hapus Produk'}">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  },

  renderListTable(items) {
    const en = this.isEn();
    if (items.length === 0) {
      this.tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-muted">
            ${en ? 'No matching products found.' : 'Belum ada produk yang cocok.'}
          </td>
        </tr>
      `;
      return;
    }

    this.tbody.innerHTML = items
      .map((item) => {
        const thumbHtml = item.foto
          ? `<img src="${item.foto}" alt="${item.nama}" class="product-thumb-img" />`
          : `<span class="product-thumb-fallback"><i class="bi ${this.getCategoryIcon(item.kategori)}"></i></span>`;

        const statusBadge =
          item.stok <= 15
            ? `<span class="badge rounded-pill bg-warning-subtle text-warning-emphasis">${en ? 'Low Stock' : 'Menipis'}</span>`
            : `<span class="kpi-growth positive">${en ? 'Active' : 'Aktif'}</span>`;

        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                ${thumbHtml}
                <div>
                  <div class="fw-bold">${item.nama}</div>
                  <small class="text-muted fw-normal">${item.catatan || ''}</small>
                </div>
              </div>
            </td>
            <td><span class="badge bg-light text-dark border">${item.sku}</span></td>
            <td>${this.trCategory(item.kategori)}</td>
            <td>Rp ${item.harga.toLocaleString('id-ID')}</td>
            <td>${item.stok} pcs</td>
            <td class="text-end">
              <div class="d-inline-flex align-items-center gap-2">
                ${statusBadge}
                <button class="btn-delete-row" onclick="OrionProduk.deleteProduct(${item.id})" title="${en ? 'Delete Product' : 'Hapus Produk'}">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  },

  deleteProduct(id) {
    this.products = this.products.filter((p) => p.id !== id);
    this.saveProducts();
    this.renderAll();
    OrionNav.showToast(
      this.isEn() ? 'Product removed from catalog.' : 'Produk dihapus dari katalog.'
    );
  }
};

window.OrionProduk = OrionProduk;