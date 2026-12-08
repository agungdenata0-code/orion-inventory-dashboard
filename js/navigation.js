

const OrionNav = {
  init() {
    this.sidebar = document.getElementById('orionSidebar');
    this.bookToggleBtn = document.getElementById('sidebarBookToggle');
    this.bottomNav = document.getElementById('orionBottomNav');
    this.bottomIndicator = document.getElementById('bottomNavIndicator');

    this.bindSpaNavigation();
    this.bindBookSidebarToggle();
    this.bindKeyboardShortcuts();
    this.bindExportAndActions();

    this.updateBottomIndicator();
    window.addEventListener('resize', () => this.updateBottomIndicator());
  },

  
  bindSpaNavigation() {
    const navTriggers = document.querySelectorAll('[data-nav]');
    navTriggers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = btn.getAttribute('data-nav');
        this.switchPage(targetPage);
      });
    });
  },

  switchPage(pageId) {
    document.querySelectorAll('.spa-page').forEach((sec) => {
      sec.classList.remove('active');
    });

    const targetSection = document.getElementById(`page-${pageId}`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    
    document.querySelectorAll('.nav-item-btn').forEach((item) => {
      item.classList.toggle('active', item.getAttribute('data-nav') === pageId);
    });

    
    document.querySelectorAll('.bottom-nav-item').forEach((item) => {
      item.classList.toggle('active', item.getAttribute('data-nav') === pageId);
    });

    this.updateBottomIndicator();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  
  updateBottomIndicator() {
    if (!this.bottomNav || !this.bottomIndicator) return;
    const items = Array.from(this.bottomNav.querySelectorAll('.bottom-nav-item'));
    const activeIndex = items.findIndex((el) => el.classList.contains('active'));

    if (activeIndex >= 0) {
      const widthPercent = 100 / items.length;
      this.bottomIndicator.style.width = `${widthPercent}%`;
      this.bottomIndicator.style.transform = `translateX(${activeIndex * 100}%)`;
      this.bottomIndicator.style.opacity = '1';
    } else {
      this.bottomIndicator.style.opacity = '0';
    }
  },

  
  bindBookSidebarToggle() {
    if (!this.bookToggleBtn || !this.sidebar) return;

    this.bookToggleBtn.addEventListener('click', () => {
      this.toggleBookSidebar();
    });
  },

  toggleBookSidebar() {
    this.sidebar.classList.toggle('collapsed');
    const isCollapsed = this.sidebar.classList.contains('collapsed');

    const openIcon = this.bookToggleBtn.querySelector('.icon-book-open');
    const closedIcon = this.bookToggleBtn.querySelector('.icon-book-closed');

    if (openIcon && closedIcon) {
      openIcon.classList.toggle('d-none', isCollapsed);
      closedIcon.classList.toggle('d-none', !isCollapsed);
    }
  },

  
  bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        this.toggleBookSidebar();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        const searchInput = document.getElementById('globalSearchInput');
        if (searchInput && window.innerWidth >= 992) {
          e.preventDefault();
          searchInput.focus();
        }
      }
    });
  },

  
  bindExportAndActions() {
    const btnCsv = document.getElementById('btnExportCsv');
    if (btnCsv) {
      btnCsv.addEventListener('click', () => {
        const csvContent =
          'Channel,Pelanggan,Transaksi,Jangkauan,Pertumbuhan\n' +
          'Shopee,54000,12300,430000,+9%\n' +
          'Tokopedia,36000,8200,310000,+6%\n' +
          'TikTok Shop,22000,15100,520000,+8%\n' +
          'Kasir Offline,12000,2400,120000,+4%';

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'orion-dashboard-report.csv';
        link.click();
        URL.revokeObjectURL(url);

        this.showToast('Laporan CSV Orion berhasil diunduh!');
      });
    }

    const btnShare = document.getElementById('btnSharePage');
    if (btnShare) {
      btnShare.addEventListener('click', () => {
        this.showToast('Link laporan Orion berhasil disalin!');
      });
    }
  },

  showToast(message) {
    const toast = document.getElementById('orionToast');
    const msgEl = document.getElementById('orionToastMsg');
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
};