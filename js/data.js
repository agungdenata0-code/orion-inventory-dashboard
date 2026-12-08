

const ORION_DATA = {
  
  growthTrend: {
    '6m': {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
      fullMonths: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'],
      gained: [3200, 2900, 5100, 2600, 2400, 2950],
      lost: [700, 650, 920, 540, 610, 680]
    },
    '12m': {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      fullMonths: [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember'
      ],
      gained: [3200, 2900, 5100, 2600, 2400, 2950, 3800, 4200, 3900, 5600, 4900, 6100],
      lost: [700, 650, 920, 540, 610, 680, 620, 710, 590, 840, 730, 890]
    }
  },

  
  audienceInsights: {
    week: {
      labels: ['18-24 Thn', '25-34 Thn', '35-44 Thn', '45+ Thn'],
      values: [32, 46, 15, 7],
      colors: ['#D95BFF', '#FF7A45', '#6CE58E', '#29C5F6']
    },
    month: {
      labels: ['18-24 Thn', '25-34 Thn', '35-44 Thn', '45+ Thn'],
      values: [27, 48, 16, 9],
      colors: ['#D95BFF', '#FF7A45', '#6CE58E', '#29C5F6']
    }
  },

  
  platforms: {
    thisMonth: [
      {
        name: 'Kasir Offline',
        badgeClass: 'pill-instagram',
        followers: '12.4K',
        engagement: '4.2K',
        reach: '185K',
        growth: '+9%'
      },
      {
        name: 'WhatsApp',
        badgeClass: 'pill-facebook',
        followers: '18.2K',
        engagement: '6.8K',
        reach: '240K',
        growth: '+12%'
      },
      {
        name: 'Marketplace',
        badgeClass: 'pill-tiktok',
        followers: '45.0K',
        engagement: '14.5K',
        reach: '510K',
        growth: '+11%'
      },
      {
        name: 'Delivery App',
        badgeClass: 'pill-linkedin',
        followers: '28.5K',
        engagement: '9.1K',
        reach: '330K',
        growth: '+7%'
      }
    ],
    lastMonth: [
      {
        name: 'Kasir Offline',
        badgeClass: 'pill-instagram',
        followers: '11.5K',
        engagement: '3.8K',
        reach: '170K',
        growth: '+6%'
      },
      {
        name: 'WhatsApp',
        badgeClass: 'pill-facebook',
        followers: '16.4K',
        engagement: '6.0K',
        reach: '215K',
        growth: '+9%'
      },
      {
        name: 'Marketplace',
        badgeClass: 'pill-tiktok',
        followers: '41.2K',
        engagement: '13.1K',
        reach: '475K',
        growth: '+8%'
      },
      {
        name: 'Delivery App',
        badgeClass: 'pill-linkedin',
        followers: '26.8K',
        engagement: '8.4K',
        reach: '305K',
        growth: '+5%'
      }
    ]
  },
  
  
  heatmap: {
    days: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    times: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
    today: [
      [0, 1, 2, 1, 2, 2, 1, 0], 
      [0, 1, 3, 2, 2, 3, 2, 1], 
      [0, 1, 2, 1, 2, 2, 1, 0], 
      [1, 1, 3, 2, 2, 3, 2, 1], 
      [1, 2, 3, 3, 3, 3, 2, 1], 
      [1, 2, 3, 2, 2, 3, 3, 2], 
      [0, 1, 2, 2, 2, 3, 2, 1]  
    ],
    week: [
      [0, 1, 2, 2, 2, 3, 2, 1], 
      [1, 1, 2, 3, 2, 3, 2, 1], 
      [0, 1, 2, 2, 3, 3, 2, 1], 
      [1, 2, 3, 3, 3, 3, 2, 1], 
      [1, 2, 3, 3, 3, 3, 3, 2], 
      [1, 2, 3, 3, 2, 3, 3, 2], 
      [1, 1, 2, 2, 2, 3, 2, 1]  
    ]
  }
};