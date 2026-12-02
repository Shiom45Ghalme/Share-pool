// Static prototype state & domain data for CarPool (Geo-Located Car Group-Buying Platform)

window.CARPOOL_DATA = {
  zones: [
    {
      id: 'pune-west',
      city: 'Pune',
      pincode: '411036',
      zoneName: 'Pune Western Suburbs',
      rto: 'MH-12',
      coveredPincodes: ['411036', '411045', '411021', '411057'],
      dealersCount: 14,
      avgSavings: 58000,
      status: 'Active'
    },
    {
      id: 'pune-east',
      city: 'Pune',
      pincode: '411014',
      zoneName: 'Pune Eastern Corridor',
      rto: 'MH-12',
      coveredPincodes: ['411014', '411028', '411001'],
      dealersCount: 11,
      avgSavings: 52000,
      status: 'Active'
    },
    {
      id: 'mumbai-central',
      city: 'Mumbai',
      pincode: '400013',
      zoneName: 'Mumbai South-Central',
      rto: 'MH-01',
      coveredPincodes: ['400013', '400018', '400025'],
      dealersCount: 18,
      avgSavings: 68000,
      status: 'Active'
    },
    {
      id: 'bengaluru-east',
      city: 'Bengaluru',
      pincode: '560066',
      zoneName: 'Bengaluru Whitefield-ORR',
      rto: 'KA-03',
      coveredPincodes: ['560066', '560037', '560048'],
      dealersCount: 16,
      avgSavings: 62000,
      status: 'Active'
    }
  ],

  pools: [
    {
      id: 'pool-nexon',
      type: 'model',
      brand: 'Tata',
      model: 'Tata Nexon Creative+ S',
      variant: '1.2L Turbo DCA Petrol',
      segment: 'Compact SUV',
      fuel: 'Petrol',
      budget: '12-18',
      zoneId: 'pune-west',
      showroomPrice: 1245000,
      currentJoined: 7,
      targetBuyers: 10,
      closesIn: '4d 12h 38m',
      tokenAmount: 5000,
      colorHex: '#1E3A8A',
      status: 'Active',
      tiers: [
        { minBuyers: 3, discount: 15000, label: 'Tier 1' },
        { minBuyers: 5, discount: 35000, label: 'Tier 2' },
        { minBuyers: 10, discount: 60000, label: 'Tier 3 (Max)' }
      ],
      members: [
        { name: 'Rohan Kulkarni', area: 'Baner (411045)', tokenPaid: true, loanPreApproved: true },
        { name: 'Sneha Deshmukh', area: 'Wakad (411057)', tokenPaid: true, loanPreApproved: true },
        { name: 'Amit Joshi', area: 'Kothrud (411038)', tokenPaid: true, loanPreApproved: false },
        { name: 'Priya Nair', area: 'Bavdhan (411021)', tokenPaid: true, loanPreApproved: true },
        { name: 'Vikramaditya Patil', area: 'Pashan (411021)', tokenPaid: true, loanPreApproved: true },
        { name: 'Karan Mehta', area: 'Aundh (411007)', tokenPaid: true, loanPreApproved: false },
        { name: 'Neha Gokhale', area: 'Kharadi (411036)', tokenPaid: true, loanPreApproved: true }
      ],
      winningBid: {
        dealerName: 'Garve Tata Motors',
        branch: 'Baner Highway (Western Suburbs)',
        rating: 4.8,
        reviews: 820,
        fleetDiscount: 60000,
        waiverDiscount: 12500,
        deliveryDays: 7,
        fleetManager: 'Vikram Joshi',
        competingDealers: 4,
        perks: ['Priority 7-Day Fast Track', 'Free 3-Yr Extended Warranty', 'Complimentary Teflon Coating']
      }
    },
    {
      id: 'pool-creta',
      type: 'model',
      brand: 'Hyundai',
      model: 'Hyundai Creta SX Tech',
      variant: '1.5L MPi IVT',
      segment: 'Mid-Size SUV',
      fuel: 'Petrol',
      budget: '12-18',
      zoneId: 'pune-west',
      showroomPrice: 1680000,
      currentJoined: 6,
      targetBuyers: 10,
      closesIn: '3d 08h 15m',
      tokenAmount: 5000,
      colorHex: '#0F172A',
      status: 'Active',
      tiers: [
        { minBuyers: 3, discount: 25000, label: 'Tier 1' },
        { minBuyers: 5, discount: 45000, label: 'Tier 2' },
        { minBuyers: 10, discount: 75000, label: 'Tier 3 (Max)' }
      ],
      members: [
        { name: 'Siddharth Rao', area: 'Baner (411045)', tokenPaid: true, loanPreApproved: true },
        { name: 'Ananya Verma', area: 'Aundh (411007)', tokenPaid: true, loanPreApproved: true },
        { name: 'Pratik Shinde', area: 'Bavdhan (411021)', tokenPaid: true, loanPreApproved: true },
        { name: 'Gaurav Sane', area: 'Wakad (411057)', tokenPaid: true, loanPreApproved: false },
        { name: 'Meera Kapoor', area: 'Kothrud (411038)', tokenPaid: true, loanPreApproved: true },
        { name: 'Nikhil Bhosale', area: 'Pashan (411021)', tokenPaid: true, loanPreApproved: false }
      ],
      winningBid: {
        dealerName: 'Kothari Hyundai',
        branch: 'Wakad West (MH-12)',
        rating: 4.7,
        reviews: 640,
        fleetDiscount: 75000,
        waiverDiscount: 15000,
        deliveryDays: 10,
        fleetManager: 'Suresh Kulkarni',
        competingDealers: 3,
        perks: ['Zero Handling Charges', 'Free Ceramic Package', '10-Day Priority Allotment']
      }
    },
    {
      id: 'pool-3xo',
      type: 'model',
      brand: 'Mahindra',
      model: 'Mahindra XUV 3XO AX5',
      variant: '1.2L TCMPFi AT',
      segment: 'Compact SUV',
      fuel: 'Petrol',
      budget: 'under-12',
      zoneId: 'pune-west',
      showroomPrice: 1190000,
      currentJoined: 4,
      targetBuyers: 8,
      closesIn: '5d 18h 10m',
      tokenAmount: 5000,
      colorHex: '#047857',
      status: 'Active',
      tiers: [
        { minBuyers: 3, discount: 15000, label: 'Tier 1' },
        { minBuyers: 5, discount: 30000, label: 'Tier 2' },
        { minBuyers: 8, discount: 45000, label: 'Tier 3 (Max)' }
      ],
      members: [
        { name: 'Omkar Pawar', area: 'Baner (411045)', tokenPaid: true, loanPreApproved: true },
        { name: 'Tanvi Kale', area: 'Bavdhan (411021)', tokenPaid: true, loanPreApproved: false },
        { name: 'Ritesh Jain', area: 'Kharadi (411036)', tokenPaid: true, loanPreApproved: true },
        { name: 'Pooja Sawant', area: 'Wakad (411057)', tokenPaid: true, loanPreApproved: true }
      ],
      winningBid: {
        dealerName: 'Sahyadri Motors Mahindra',
        branch: 'Pashan-Sus Road',
        rating: 4.6,
        reviews: 510,
        fleetDiscount: 45000,
        waiverDiscount: 10000,
        deliveryDays: 12,
        fleetManager: 'Mahesh Kale',
        competingDealers: 3,
        perks: ['Free Genuine Mat & Mudflap Kit', 'Express RTO Processing']
      }
    },
    {
      id: 'pool-segment-suv',
      type: 'segment',
      brand: 'Multi-Brand',
      model: 'Segment Pool: Mid-Size SUVs (₹12L–₹18L)',
      variant: 'Low-Density Fallback • Creta / Seltos / Grand Vitara / Elevate',
      segment: 'Mid-Size SUV',
      fuel: 'All',
      budget: '12-18',
      zoneId: 'pune-west',
      showroomPrice: 1550000,
      currentJoined: 12,
      targetBuyers: 15,
      closesIn: '2d 06h 40m',
      tokenAmount: 5000,
      colorHex: '#059669',
      status: 'Active',
      tiers: [
        { minBuyers: 5, discount: 25000, label: 'Tier 1' },
        { minBuyers: 10, discount: 40000, label: 'Tier 2' },
        { minBuyers: 15, discount: 55000, label: 'Tier 3 (Max)' }
      ],
      members: [
        { name: '12 Verified Segment Buyers', area: 'Pune Western Suburbs (MH-12)', tokenPaid: true, loanPreApproved: true }
      ],
      winningBid: {
        dealerName: 'Sahyadri Multi-Brand Dealer Group',
        branch: 'Western Suburbs Consortium (MH-12)',
        rating: 4.8,
        reviews: 1120,
        fleetDiscount: 55000,
        waiverDiscount: 11000,
        deliveryDays: 9,
        fleetManager: 'Rajesh Deshpande',
        competingDealers: 5,
        perks: ['Blanket Fleet Rebate Across 4 Brands', 'Uniform MH-12 RTO Registration']
      }
    }
  ],

  dealerBids: [
    {
      id: 'bid-101',
      poolId: 'pool-nexon',
      dealerName: 'Garve Tata Motors',
      zone: 'Pune Western Suburbs (MH-12)',
      fleetDiscount: 60000,
      waiver: 12500,
      deliveryDays: 7,
      status: 'Leading Bid',
      submittedAt: '2 hrs ago'
    },
    {
      id: 'bid-102',
      poolId: 'pool-nexon',
      dealerName: 'Panchjanya Tata',
      zone: 'Pune Western Suburbs (MH-12)',
      fleetDiscount: 52000,
      waiver: 8000,
      deliveryDays: 12,
      status: 'Outbid',
      submittedAt: '5 hrs ago'
    },
    {
      id: 'bid-103',
      poolId: 'pool-creta',
      dealerName: 'Kothari Hyundai',
      zone: 'Pune Western Suburbs (MH-12)',
      fleetDiscount: 75000,
      waiver: 15000,
      deliveryDays: 10,
      status: 'Leading Bid',
      submittedAt: '1 day ago'
    }
  ],

  dealers: [
    { id: 'd1', name: 'Garve Tata Motors', zone: 'Pune Western Suburbs (MH-12)', brands: 'Tata Motors', rating: 4.8, kyc: 'Verified', activeBids: 3 },
    { id: 'd2', name: 'Kothari Hyundai', zone: 'Pune Western Suburbs (MH-12)', brands: 'Hyundai', rating: 4.7, kyc: 'Verified', activeBids: 2 },
    { id: 'd3', name: 'Sahyadri Motors Mahindra', zone: 'Pune Western Suburbs (MH-12)', brands: 'Mahindra', rating: 4.6, kyc: 'Verified', activeBids: 1 },
    { id: 'd4', name: 'Apex Multi-Brand Consortium', zone: 'Mumbai South-Central (MH-01)', brands: 'Multi-Brand', rating: 4.5, kyc: 'Pending Audit', activeBids: 0 }
  ],

  escrowLedger: [
    { id: 'ESC-9921', buyer: 'Rohan Kulkarni', pool: 'Tata Nexon Creative+ S', amount: 5000, method: 'UPI (GPay)', loanPreApproved: '₹11.5L @ 8.65%', status: 'Locked in Nodal Escrow' },
    { id: 'ESC-9922', buyer: 'Sneha Deshmukh', pool: 'Tata Nexon Creative+ S', amount: 5000, method: 'UPI (PhonePe)', loanPreApproved: '₹10.8L @ 8.75%', status: 'Locked in Nodal Escrow' },
    { id: 'ESC-9923', buyer: 'Siddharth Rao', pool: 'Hyundai Creta SX Tech', amount: 5000, method: 'NetBanking (HDFC)', loanPreApproved: '₹14.2L @ 8.50%', status: 'Locked in Nodal Escrow' },
    { id: 'ESC-9924', buyer: 'Tanvi Kale', pool: 'Mahindra XUV 3XO AX5', amount: 5000, method: 'Credit Card', loanPreApproved: 'Not Opted', status: 'Refundable Hold' }
  ],

  dreamCarCatalog: [
    'Tata Nexon Creative+ S',
    'Hyundai Creta SX Tech',
    'Mahindra XUV 3XO AX5',
    'Kia Seltos HTX',
    'Maruti Suzuki Grand Vitara Alpha',
    'Honda Elevate ZX CVT',
    'Tata Harrier Fearless+',
    'Mahindra Scorpio-N Z8L'
  ],

  normalUsers: [
    {
      id: 'u1',
      name: 'Rohan Kulkarni',
      email: 'rohan.kulkarni@gmail.com',
      phone: '+91 98230 11223',
      zoneId: 'pune-west',
      dreamCar: 'Tata Nexon Creative+ S',
      dreamVariant: '1.2L Turbo DCA Petrol',
      dreamBudget: '₹12L–₹14L',
      poolStatus: 'Pool Joined (7/10)',
      updatedAt: 'Today'
    },
    {
      id: 'u2',
      name: 'Sneha Deshmukh',
      email: 'sneha.d@gmail.com',
      phone: '+91 98501 44512',
      zoneId: 'pune-west',
      dreamCar: 'Hyundai Creta SX Tech',
      dreamVariant: '1.5L MPi IVT',
      dreamBudget: '₹16L–₹18L',
      poolStatus: 'Token Locked (₹5,000)',
      updatedAt: '2 hrs ago'
    },
    {
      id: 'u3',
      name: 'Siddharth Rao',
      email: 'siddharth.rao@gmail.com',
      phone: '+91 97654 33210',
      zoneId: 'mumbai-central',
      dreamCar: 'Kia Seltos HTX',
      dreamVariant: '1.5L Petrol IVT',
      dreamBudget: '₹15L–₹17L',
      poolStatus: 'Dream Car Watchlist',
      updatedAt: 'Yesterday'
    },
    {
      id: 'u4',
      name: 'Ananya Verma',
      email: 'ananya.v@gmail.com',
      phone: '+91 99100 77821',
      zoneId: 'bengaluru-east',
      dreamCar: 'Tata Harrier Fearless+',
      dreamVariant: '2.0L Kryotec AT',
      dreamBudget: '₹22L–₹26L',
      poolStatus: 'Dream Car Watchlist',
      updatedAt: '2 days ago'
    }
  ],

  weeklyAuction: {
    cycleTitle: 'Week #48 Mega Fleet Reverse Auction',
    endsAt: 'Sunday, 8:00 PM IST',
    closesIn: '02d : 14h : 22m',
    lots: [
      {
        id: 'wa-1',
        model: 'Tata Nexon Creative+ S',
        variant: '1.2L Turbo DCA Petrol',
        zoneId: 'pune-west',
        committedBuyers: 14,
        showroomPrice: 1245000,
        currentLowestBid: 1172500,
        leadingDealer: 'Garve Tata Motors',
        perks: 'Free 3-Yr Extended Warranty + 7-Day Delivery',
        status: 'Live Bidding',
        joinedByCurrentUser: false,
        bids: [
          { dealer: 'Garve Tata Motors', price: 1172500, time: '18 mins ago' },
          { dealer: 'Panchjanya Tata', price: 1185000, time: '1 hr ago' }
        ]
      },
      {
        id: 'wa-2',
        model: 'Hyundai Creta SX Tech',
        variant: '1.5L MPi IVT',
        zoneId: 'pune-west',
        committedBuyers: 11,
        showroomPrice: 1680000,
        currentLowestBid: 1592000,
        leadingDealer: 'Kothari Hyundai',
        perks: 'Zero Handling Fee + Ceramic Coating',
        status: 'Live Bidding',
        joinedByCurrentUser: false,
        bids: [
          { dealer: 'Kothari Hyundai', price: 1592000, time: '42 mins ago' },
          { dealer: 'Garve Hyundai Fleet', price: 1605000, time: '3 hrs ago' }
        ]
      },
      {
        id: 'wa-3',
        model: 'Mahindra XUV 3XO AX5',
        variant: '1.2L TCMPFi AT',
        zoneId: 'mumbai-central',
        committedBuyers: 9,
        showroomPrice: 1190000,
        currentLowestBid: 1135000,
        leadingDealer: 'Sahyadri Motors Mahindra',
        perks: 'Free Accessory Kit + Express RTO',
        status: 'Closing Soon',
        joinedByCurrentUser: false,
        bids: [
          { dealer: 'Sahyadri Motors Mahindra', price: 1135000, time: '1 hr ago' }
        ]
      }
    ]
  }
};
