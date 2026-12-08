

const OrionI18n = {
  currentLang: 'ID',
  isTranslating: false,
  observer: null,
  originalTextMap: new WeakMap(),
  originalAttrMap: new WeakMap(),

  
  DICT: {
    
    'MENU UTAMA': 'MAIN MENU',
    'OPERASIONAL': 'OPERATIONS',
    'OPERASIONAL & AUDIT': 'OPERATIONS & AUDIT',
    'Produk': 'Products',
    'Penjualan': 'Sales',
    'Pembelian': 'Purchasing',
    'Stok': 'Inventory',
    'Riwayat Transaksi': 'Transaction History',
    'Arus Kas': 'Cash Flow',
    'Audit Fisik': 'Physical Audit',
    'Navigasi Lengkap & Operasional': 'Full Navigation & Operations',
    'Semua data tersimpan otomatis di perangkat Anda.': 'All data is automatically saved on your device.',

    
    'Cari produk, transaksi, channel...': 'Search products, transactions, channels...',
    'Pesan & Koordinasi': 'Messages & Coordination',
    'Tandai dibaca': 'Mark all read',
    'Tandai Dibaca': 'Mark all read',
    'Semua pesan sudah dibaca': 'All messages read',
    'Tanya Orion Asisten untuk Tindak Lanjut': 'Ask Orion Assistant for Follow-Up',
    'Notifikasi Sistem': 'System Notifications',
    'Memantau stok & transaksi': 'Monitoring stock & transactions',
    'Bersihkan titik': 'Clear dot',
    'Lihat Semua Log & Riwayat Transaksi': 'View All Logs & Transaction History',
    'CADANGKAN & PULIHKAN DATA': 'BACKUP & RESTORE DATA',
    'Backup Data (JSON)': 'Backup Data (JSON)',
    'Unduh salinan seluruh data toko': 'Download a copy of all store data',
    'Restore Data (JSON)': 'Restore Data (JSON)',
    'Pulihkan data dari file backup': 'Restore data from a backup file',
    'PENGATURAN SISTEM': 'SYSTEM SETTINGS',
    'Reset Data ke Semula': 'Reset Data to Default',
    'Hapus perubahan & muat data awal': 'Clear changes & load initial data',

    
    'Dashboard Analisis': 'Analytics Dashboard',
    'Pantau performa penjualan, pergerakan stok, dan tren transaksi bisnis Anda dalam satu layar.':
      'Monitor sales performance, inventory movement, and business transaction trends in one screen.',
    'Total Pelanggan': 'Total Customers',
    'Total Transaksi': 'Total Transactions',
    'Total Kunjungan': 'Total Visits',
    'Produk Terjual': 'Products Sold',
    'dari bulan lalu': 'from last month',
    'Tren Pertumbuhan': 'Growth Trend',
    'Klik batang bulan untuk detail': 'Click a monthly bar for details',
    '6 Bulan': '6 Months',
    '12 Bulan': '12 Months',
    'Masuk': 'Inflow',
    'Retur': 'Returns',
    'Segmen Pembeli': 'Buyer Segments',
    'Minggu Ini': 'This Week',
    'Bulan Ini': 'This Month',
    'Bulan Lalu': 'Last Month',
    'Ulasan Pelanggan': 'Customer Reviews',
    'Ulasan Positif': 'Positive Reviews',
    'Ulasan Netral': 'Neutral Reviews',
    'Ulasan Negatif': 'Negative Reviews',
    'Performa Channel Penjualan': 'Sales Channel Performance',
    'Pelanggan': 'Customers',
    'Transaksi': 'Transactions',
    'Jangkauan': 'Reach',
    'Pertumbuhan': 'Growth',
    'Jam Ramai Transaksi': 'Peak Transaction Hours',
    'Hari Ini': 'Today',

    
    'Katalog Produk': 'Product Catalog',
    'Kelola daftar produk, foto, harga jual, dan stok dengan tampilan List atau Card.':
      'Manage product lists, photos, selling prices, and stock in List or Card view.',
    'Cari nama / SKU...': 'Search name / SKU...',
    'Semua Kategori': 'All Categories',
    'Minuman': 'Beverages',
    'Makanan': 'Food',
    'Alat Seduh': 'Brewing Gear',
    'Tambah Produk': 'Add Product',
    'Harga Jual': 'Selling Price',
    'Status & Aksi': 'Status & Actions',
    'Stok Aman': 'In Stock',
    'Stok Menipis': 'Low Stock',
    'Stok Habis': 'Out of Stock',

    
    'Data & Kasir Penjualan': 'Sales Data & POS',
    'Catat transaksi penjualan, pantau status pembayaran, dan potong stok gudang secara otomatis.':
      'Record sales transactions, track payment status, and deduct warehouse stock automatically.',
    'Cari no. invoice / pelanggan...': 'Search invoice no. / customer...',
    'Buat Penjualan': 'Create Sale',
    'Omzet Lunas Hari Ini': 'Paid Revenue Today',
    'Invoice Lunas': 'Paid Invoices',
    'Menunggu Bayar': 'Awaiting Payment',
    'Menunggu': 'Pending',
    'Lunas': 'Paid',
    'Daftar Invoice Penjualan': 'Sales Invoice List',
    'Klik baris invoice untuk melihat struk, lunasi tagihan, atau batalkan pesanan':
      'Click an invoice row to view receipt, settle payment, or cancel order',
    'Semua Status': 'All Statuses',
    'Semua Channel': 'All Channels',
    'No. Invoice': 'Invoice No.',
    'Pelanggan & Waktu': 'Customer & Time',
    'Item Dibeli': 'Items Purchased',
    'Channel & Metode': 'Channel & Method',
    'Aksi': 'Actions',
    'Lunasi': 'Settle',
    'Analitik Penjualan': 'Sales Analytics',
    'Grafik Omzet Penjualan': 'Sales Revenue Chart',
    'Otomatis terbarui saat transaksi lunas': 'Automatically updates when sales are paid',
    '7 Hari Terakhir': 'Last 7 Days',
    'Per Channel': 'By Channel',
    'Performa Item & Pembayaran': 'Item & Payment Performance',
    'Berdasarkan volume transaksi tercatat': 'Based on recorded transaction volume',
    'Produk Terlaris': 'Top Products',
    'Metode Bayar': 'Payment Methods',

    
    'Pembelian & Restock Supplier': 'Purchasing & Supplier Restock',
    'Kelola Purchase Order (PO), lacak pengiriman pemasok, dan tambah stok gudang otomatis saat barang tiba.':
      'Manage Purchase Orders (PO), track supplier deliveries, and add stock automatically upon arrival.',
    'Cari no. PO / supplier...': 'Search PO no. / supplier...',
    'Buat PO Baru': 'Create New PO',
    'Total Belanja PO': 'Total PO Spend',
    'Dalam Perjalanan': 'In Transit',
    'Sudah Diterima': 'Received',
    'Diterima': 'Received',
    'Diproses': 'Processing',
    'Dibatalkan': 'Cancelled',
    'Tagihan Tempo': 'Payable / Due',
    'Rekomendasi Restock Otomatis': 'Auto Restock Recommendation',
    'Buat PO Produk Menipis': 'Create PO for Low Stock',
    'Daftar Purchase Order (PO)': 'Purchase Order (PO) List',
    'Klik baris PO untuk melihat rincian, konfirmasi barang tiba, atau salin ke supplier':
      'Click a PO row to view details, confirm arrival, or copy to supplier',
    'Semua Status PO': 'All PO Statuses',
    'Semua Pembayaran': 'All Payments',
    'Belum Lunas / Tempo': 'Unpaid / Term',
    'Belum Lunas': 'Unpaid',
    'Supplier & ETA': 'Supplier & ETA',
    'Item Restock': 'Restock Items',
    'Total Tagihan': 'Total Bill',
    'Pembayaran': 'Payment',
    'Status Pengiriman': 'Shipping Status',
    'Terima': 'Receive',
    'Kirim': 'Ship',
    'Analitik Pembelian & Supplier': 'Purchasing & Supplier Analytics',
    'Tren Pengeluaran Pembelian': 'Purchasing Spend Trend',
    'Total nilai PO berdasarkan tanggal transaksi': 'Total PO value by transaction date',
    'PO Terbaru': 'Recent POs',
    'Per Status PO': 'By PO Status',
    'Alokasi Belanja Supplier': 'Supplier Spend Allocation',
    'Pemasok dengan kontribusi stok terbesar': 'Suppliers with largest stock contribution',
    'Per Supplier': 'By Supplier',
    'Status Tagihan': 'Billing Status',

    
    'Monitoring & Estimasi Stok': 'Stock Monitoring & Valuation',
    'Klik kartu ringkasan untuk menyaring cepat atau ubah jumlah stok secara langsung.':
      'Click summary cards to filter quickly or adjust stock quantities directly.',
    'Cari produk / SKU...': 'Search product / SKU...',
    'Perlu Restock': 'Needs Restock',
    'Stok Ideal': 'Ideal Stock',
    'Stok Berlebih': 'Overstock',
    'Total Unit Fisik': 'Total Physical Units',
    'Di bawah batas aman': 'Below safety threshold',
    'Estimasi Nilai Aset Stok': 'Estimated Stock Asset Value',
    'Berdasarkan harga jual katalog': 'Based on catalog selling price',
    'Prioritas Restock': 'Restock Priority',
    'Produk menipis yang perlu segera ditambah': 'Low-stock products needing immediate restock',
    'Isi Ideal Semua': 'Fill All to Ideal',

    
    'Riwayat Transaksi & Arus Kas': 'Transaction History & Cash Flow',
    'Log terpadu seluruh pemasukan penjualan, pengeluaran PO supplier, dan biaya operasional.':
      'Unified log of all sales income, supplier PO expenses, and operational costs.',
    'Cari ID, pelanggan, supplier...': 'Search ID, customer, supplier...',
    'Catat Mutasi': 'Record Entry',
    'Total Pemasukan': 'Total Income',
    'Total Pengeluaran': 'Total Expenses',
    'Selisih Arus Kas': 'Net Cash Flow',
    'Log Mutasi Transaksi': 'Transaction Mutation Log',
    'Semua Jenis': 'All Types',
    'Operasional / Manual': 'Operational / Manual',
    'Lunas / Selesai': 'Paid / Completed',
    'Menunggu / Tempo': 'Pending / Term',
    'Semua Metode': 'All Methods',
    'Tunai / Cash': 'Cash',
    'Tunai': 'Cash',
    'ID & Waktu': 'ID & Time',
    'Jenis & Pihak': 'Type & Party',
    'Keterangan': 'Description',
    'Metode': 'Method',
    'Nominal': 'Amount',
    'Bukti': 'Receipt',
    'Analitik Arus Kas & Metode': 'Cash Flow & Method Analytics',
    'Perbandingan Pemasukan & Pengeluaran': 'Income vs Expense Comparison',
    'Akumulasi arus kas masuk vs keluar': 'Accumulated cash inflow vs outflow',
    'Masuk vs Keluar': 'Inflow vs Outflow',
    'Per Kategori': 'By Category',
    'Proporsi Metode Pembayaran': 'Payment Method Share',
    'Persentase frekuensi penggunaan metode': 'Payment method usage frequency percentage',
    'Status Lunas vs Tempo': 'Paid vs Term Status',

    
    'Stock Opname & Audit Fisik': 'Stock Opname & Physical Audit',
    'Cocokkan jumlah stok fisik gudang dengan catatan sistem Orion dan simpan berita acara penyesuaian.':
      'Reconcile physical warehouse stock counts with Orion system records and save adjustment reports.',
    'Simpan Opname': 'Save Opname',
    'Total SKU Diaudit': 'Total Audited SKUs',
    'Stok Sesuai': 'Matched Stock',
    'Terdapat Selisih': 'Discrepancies Found',
    'Nilai Selisih Aset': 'Discrepancy Asset Value',
    'Belum ada opname tersimpan': 'No saved opname yet',
    'Lembar Kerja Stock Opname': 'Stock Opname Worksheet',
    'Semua Hasil Hitung': 'All Count Results',
    'Ada Selisih (!= 0)': 'Has Variance (!= 0)',
    'Selisih Kurang (-)': 'Shortage (-)',
    'Selisih Lebih (+)': 'Surplus (+)',
    'Stok Sesuai (0)': 'Matched Stock (0)',
    'Produk & SKU': 'Product & SKU',
    'Stok Sistem': 'System Stock',
    'Stok Fisik': 'Physical Stock',
    'Selisih': 'Variance',
    'Nilai Selisih': 'Variance Value',
    'Catatan / Penyebab': 'Notes / Cause',
    'Riwayat Berita Acara Stock Opname': 'Stock Opname Report History',
    'Catatan audit stok yang telah disinkronkan ke inventori Orion':
      'Stock audit records synced to Orion inventory',
    'No. Audit & Waktu': 'Audit No. & Time',
    'Petugas': 'Officer',
    'SKU Diaudit': 'Audited SKUs',
    'Penyesuaian': 'Adjustments',
    'Dampak Nilai': 'Value Impact',
    'Detail': 'Details',

    
    'Tanya Orion': 'Ask Orion',
    'Orion Asisten AI': 'Orion AI Assistant',
    'AI Aktif': 'AI Active',
    'Mode Lokal': 'Local Mode',
    'Cek stok, omzet & insight tanpa pindah halaman': 'Check stock, revenue & insights without switching pages',
    'Ketik pertanyaan ke Orion...': 'Ask Orion anything...',
    'Cek stok menipis': 'Check low stock',
    'Omzet & tagihan': 'Revenue & bills',
    'Draf tagih WA': 'WA billing draft',
    'Status opname & PO': 'Opname & PO status',
    'Salin jawaban': 'Copy answer',
    'Salin Draf': 'Copy Draft',
    'Draf Pesan': 'Message Draft',
    'Batal': 'Cancel',
    'Tutup': 'Close',
    'Simpan': 'Save',
    'Pulihkan Sekarang': 'Restore Now',
    'Reset Sekarang': 'Reset Now'
  },

  
  DYNAMIC_PATTERNS: [
    [/^Dari (\d+) transaksi lunas$/i, 'From $1 paid transactions'],
    [/^Rata-rata keranjang (.+)$/i, 'Average basket $1'],
    [/^Dari (\d+) Purchase Order$/i, 'From $1 Purchase Orders'],
    [/^Senilai (.+)$/i, 'Worth $1'],
    [/^(\d+) unit masuk stok$/i, '$1 units added to stock'],
    [/^(\d+) PO belum lunas$/i, '$1 unpaid POs'],
    [/^Dari (\d+) SKU aktif$/i, 'From $1 active SKUs'],
    [/^(\d+) transaksi masuk$/i, '$1 incoming transactions'],
    [/^(\d+) transaksi keluar$/i, '$1 outgoing transactions'],
    [/^Total (\d+) mutasi tercatat$/i, 'Total $1 entries recorded'],
    [/^(\d+) transaksi tertunda$/i, '$1 pending transactions'],
    [/^(\d+) unit tercatat di sistem$/i, '$1 units recorded in system'],
    [/^(\d+)% akurasi stok$/i, '$1% stock accuracy'],
    [/^(\d+) unit selisih fisik$/i, '$1 units physical variance'],
    [/^(\d+) item tersimpan$/i, '$1 items saved'],
    [/^(\d+) pembaruan sistem aktif$/i, '$1 active system updates'],
    [/^(\d+) pesan belum dibaca$/i, '$1 unread messages'],
    [/^Bersih (.+) • Retur (.+)$/i, 'Net $1 • Return $2']
  ],

 init() {
    window.OrionI18n = this;
    this.currentLang = localStorage.getItem('orion_active_lang') || 'ID';
    this.startObserver();

    document.addEventListener('click', (e) => {
      const langBtn = e.target.closest('.lang-option');
      if (!langBtn) return;
      const selectedCode = langBtn.getAttribute('data-lang') || 'ID';
      this.setLanguage(selectedCode);
    });

    if (this.currentLang === 'EN') {
      this.applyToDocument('EN');
    }
  },

  t(rawText) {
    if (!rawText || typeof rawText !== 'string') return rawText;
    const trimmed = rawText.trim();
    if (!trimmed) return rawText;

    if (this.DICT[trimmed]) {
      return this.DICT[trimmed];
    }

    for (const [regex, replacement] of this.DYNAMIC_PATTERNS) {
      if (regex.test(trimmed)) {
        return trimmed.replace(regex, replacement);
      }
    }

    return trimmed;
  },

  setLanguage(langCode) {
    const code = langCode === 'EN' ? 'EN' : 'ID';
    this.currentLang = code;
    localStorage.setItem('orion_active_lang', code);
    document.documentElement.lang = code.toLowerCase();
    this.applyToDocument(code);
  },

  applyToDocument(langCode, rootNode = document.body) {
    if (!rootNode) return;
    this.isTranslating = true;

    try {
      
      const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') {
            return NodeFilter.FILTER_REJECT;
          }
          
          if (parent.closest('.bot-reply-content')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const textNodes = [];
      let current;
      while ((current = walker.nextNode())) {
        textNodes.push(current);
      }

      textNodes.forEach((node) => {
        const val = node.nodeValue;
        if (!val || !val.trim()) return;

        if (!this.originalTextMap.has(node)) {
          this.originalTextMap.set(node, val);
        }

        const origVal = this.originalTextMap.get(node);

        if (langCode === 'ID') {
          if (node.nodeValue !== origVal) {
            node.nodeValue = origVal;
          }
        } else {
          const leading = origVal.match(/^\s*/)[0];
          const trailing = origVal.match(/\s*$/)[0];
          const trimmed = origVal.trim();
          const translated = this.t(trimmed);

          if (translated !== trimmed) {
            node.nodeValue = `${leading}${translated}${trailing}`;
          }
        }
      });

      
      const elements = rootNode.querySelectorAll
        ? [rootNode, ...rootNode.querySelectorAll('[placeholder], [title]')]
        : [];

      elements.forEach((el) => {
        if (!el || !el.getAttribute) return;

        if (!this.originalAttrMap.has(el)) {
          this.originalAttrMap.set(el, {
            placeholder: el.getAttribute('placeholder'),
            title: el.getAttribute('title')
          });
        }

        const origAttrs = this.originalAttrMap.get(el);

        if (origAttrs.placeholder !== null) {
          el.setAttribute(
            'placeholder',
            langCode === 'ID' ? origAttrs.placeholder : this.t(origAttrs.placeholder)
          );
        }

        if (origAttrs.title !== null) {
          el.setAttribute(
            'title',
            langCode === 'ID' ? origAttrs.title : this.t(origAttrs.title)
          );
        }
      });
    } finally {
      this.isTranslating = false;
    }
  },

  startObserver() {
    if (this.observer || !document.body) return;

    this.observer = new MutationObserver((mutations) => {
      if (this.isTranslating || this.currentLang !== 'EN') return;

      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((added) => {
          if (added.nodeType === Node.ELEMENT_NODE) {
            this.applyToDocument('EN', added);
          } else if (added.nodeType === Node.TEXT_NODE && added.parentElement) {
            this.applyToDocument('EN', added.parentElement);
          }
        });
      });
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  OrionI18n.init();
});