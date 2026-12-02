// CarPool Static Interactive Application (Buyer, Dealer, Admin with Full Module Access)

const DATA = window.CARPOOL_DATA;

const state = {
  loginRole: 'buyer',
  currentRole: null, // 'buyer' | 'dealer' | 'admin'
  currentRoute: 'buyer-location',
  currentBuyerId: 'u1',
  selectedZoneId: 'pune-west',
  selectedPoolId: 'pool-nexon',
  adminUserFilter: '',
  filters: {
    segment: 'All',
    fuel: 'All',
    budget: 'All'
  },
  checkout: {
    loanPreApproval: true,
    paymentMethod: 'upi',
    upiId: 'rohan.kulkarni@okhdfcbank',
    lockedPoolIds: []
  },
  deliveryBookings: {},
  pdiReady: { 'Rohan Kulkarni': true, 'Sneha Deshmukh': true }
};

function loadNormalUsers() {
  try {
    const saved = localStorage.getItem('carpool_normal_users_v1');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) DATA.normalUsers = parsed;
    }
  } catch (e) { /* ignore storage errors */ }
}

function saveNormalUsers() {
  try {
    localStorage.setItem('carpool_normal_users_v1', JSON.stringify(DATA.normalUsers));
  } catch (e) { /* ignore storage errors */ }
}

function getCurrentBuyer() {
  return DATA.normalUsers.find(u => u.id === state.currentBuyerId) || DATA.normalUsers[0];
}

loadNormalUsers();

// ---------------- HELPERS ----------------
function inr(num) {
  return '₹' + Number(num).toLocaleString('en-IN');
}

function getZone(zoneId = state.selectedZoneId) {
  return DATA.zones.find(z => z.id === zoneId) || DATA.zones[0];
}

function getPool(poolId = state.selectedPoolId) {
  return DATA.pools.find(p => p.id === poolId) || DATA.pools[0];
}

function getCurrentTierDiscount(pool) {
  let unlocked = 0;
  for (const t of pool.tiers) {
    if (pool.currentJoined >= t.minBuyers) unlocked = t.discount;
  }
  return unlocked;
}

function getMaxTierDiscount(pool) {
  return pool.tiers[pool.tiers.length - 1].discount;
}

function carSvg(color = '#1E3A8A') {
  return `
    <svg width="160" height="72" viewBox="0 0 180 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="70" rx="74" ry="6" fill="rgba(15,23,42,0.12)"/>
      <path d="M22 50L34 27C37 22 43 19 49 19H114C122 19 130 23 136 30L158 43C163 45 166 50 166 55V58C166 61 163 63 160 63H24C20 63 18 60 18 56V54C18 52 19 51 22 50Z" fill="${color}"/>
      <path d="M44 25H110C116 25 123 28 128 34L135 41H38L44 25Z" fill="#E2E8F0"/>
      <rect x="74" y="25" width="4" height="16" fill="${color}"/>
      <circle cx="48" cy="62" r="12" fill="#0F172A"/>
      <circle cx="48" cy="62" r="6" fill="#94A3B8"/>
      <circle cx="136" cy="62" r="12" fill="#0F172A"/>
      <circle cx="136" cy="62" r="6" fill="#94A3B8"/>
      <rect x="155" y="47" width="9" height="5" rx="2" fill="#FDE68A"/>
    </svg>
  `;
}

function showToast(message) {
  const root = document.getElementById('toast-root');
  root.className = 'toast';
  root.innerHTML = `<span>✓</span><span>${message}</span>`;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    root.className = 'hidden';
  }, 3200);
}

function openModal(html) {
  const root = document.getElementById('modal-root');
  root.className = 'modal-backdrop';
  root.innerHTML = `<div class="modal-card">${html}</div>`;
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.className = 'hidden';
  root.innerHTML = '';
}

// ---------------- LOGIN & AUTH ----------------
const ROLE_PROFILES = {
  buyer: {
    email: 'rohan.kulkarni@gmail.com',
    name: 'Rohan Kulkarni',
    sub: 'Normal User • Pune West',
    badge: 'NORMAL USER (BUYER)',
    badgeClass: 'pill-navy',
    defaultRoute: 'buyer-location',
    btnLabel: 'Normal User (Buyer)',
    hintTitle: 'Buyer Portal Access',
    hintDesc: 'Includes Location & Zone Onboarding, Car Discovery + Segment Pools, Live Pool Dashboard, ₹5,000 Token Lock, and Deal Unlock.'
  },
  dealer: {
    email: 'fleet@garvetata.in',
    name: 'Vikram Joshi',
    sub: 'Garve Tata Motors • MH-12',
    badge: 'DEALER PORTAL',
    badgeClass: 'pill-emerald',
    defaultRoute: 'dealer-overview',
    btnLabel: 'Dealer',
    hintTitle: 'Dealer Portal Access',
    hintDesc: 'View regional buyer pool RFQs in MH-12, submit competitive fleet bids, inspect verified cohorts, and schedule deliveries.'
  },
  admin: {
    email: 'admin@carpoolcoop.in',
    name: 'Soham Khule',
    sub: 'Super Admin • All Modules',
    badge: 'ADMIN • ALL MODULES',
    badgeClass: 'pill-amber',
    defaultRoute: 'admin-overview',
    btnLabel: 'Admin (All Modules)',
    hintTitle: 'Admin Full-Platform Access',
    hintDesc: 'Full access to Control Tower, Geo-Pools, RTO Zones, Reverse Auctions, Escrow Ledger, Dealer KYC, PLUS Buyer & Dealer views.'
  }
};

function selectLoginRole(role) {
  state.loginRole = role;
  document.querySelectorAll('.role-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.role === role);
  });
  const prof = ROLE_PROFILES[role];
  document.getElementById('login-email').value = prof.email;
  document.getElementById('login-btn-role-label').textContent = prof.btnLabel;
  document.getElementById('login-role-hint').innerHTML = `
    <div class="text-xs font-semibold text-primary">${prof.hintTitle}</div>
    <div class="text-xs text-secondary mt-1">${prof.hintDesc}</div>
  `;
}

function handleLoginSubmit(e) {
  e.preventDefault();
  if (state.loginRole === 'buyer') {
    const input = (document.getElementById('login-email').value || '').trim();
    if (input) {
      let existing = DATA.normalUsers.find(u => u.email.toLowerCase() === input.toLowerCase() || u.phone === input);
      if (!existing) {
        const displayName = input.includes('@')
          ? input.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
          : input;
        existing = {
          id: 'u-' + Date.now(),
          name: displayName,
          email: input.includes('@') ? input : `${displayName.toLowerCase().replace(/\s+/g, '.')}@carpool.in`,
          phone: input.includes('@') ? '+91 98000 00000' : input,
          zoneId: state.selectedZoneId,
          dreamCar: 'Not Chosen Yet',
          dreamVariant: '—',
          dreamBudget: '—',
          poolStatus: 'Signed Up',
          updatedAt: 'Just now'
        };
        DATA.normalUsers.unshift(existing);
        saveNormalUsers();
      }
      state.currentBuyerId = existing.id;
    }
  }
  quickLogin(state.loginRole);
}

function quickLogin(role) {
  state.currentRole = role;
  const prof = ROLE_PROFILES[role];
  state.currentRoute = prof.defaultRoute;

  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  const badge = document.getElementById('topbar-role-badge');
  badge.textContent = prof.badge;
  badge.className = `pill ${prof.badgeClass}`;

  const buyer = role === 'buyer' ? getCurrentBuyer() : null;
  document.getElementById('topbar-user-name').textContent = buyer ? buyer.name : prof.name;
  document.getElementById('topbar-user-sub').textContent = buyer ? `Normal User • ${getZone(buyer.zoneId).city}` : prof.sub;

  const adminSwitcher = document.getElementById('admin-quick-switcher');
  adminSwitcher.classList.toggle('hidden', role !== 'admin');

  updateTopbarZone();
  renderSidebar();
  renderRoute();
  showToast(`Signed in as ${prof.name} (${role.toUpperCase()})`);
}

function logout() {
  state.currentRole = null;
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
  selectLoginRole(state.loginRole);
}

function goHomeForRole() {
  if (!state.currentRole) return;
  navigate(ROLE_PROFILES[state.currentRole].defaultRoute);
}

function updateTopbarZone() {
  const z = getZone();
  document.getElementById('topbar-zone-pill').innerHTML =
    `<span>📍 ${z.city} • ${z.pincode} (${z.zoneName} • ${z.rto})</span>`;
}

function openZoneQuickSwitch() {
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Select Regional RTO Zone</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p class="text-sm text-secondary mb-4">Zones aggregate nearby pincodes so RTO registration and dealer bidding remain uniform.</p>
    <div class="flex-col gap-2">
      ${DATA.zones.map(z => `
        <button class="card card-hover w-full flex items-center justify-between" style="text-align:left; cursor:pointer; padding:14px; border-color:${z.id === state.selectedZoneId ? 'var(--primary)' : 'var(--border)'}" onclick="setZone('${z.id}'); closeModal();">
          <div>
            <div class="font-bold">${z.city} — ${z.pincode} (${z.zoneName})</div>
            <div class="text-xs text-muted mt-1">RTO ${z.rto} • Pincodes: ${z.coveredPincodes.join(', ')}</div>
          </div>
          <span class="pill pill-emerald">${z.dealersCount} Dealers</span>
        </button>
      `).join('')}
    </div>
  `);
}

function setZone(zoneId) {
  state.selectedZoneId = zoneId;
  updateTopbarZone();
  renderRoute();
  showToast(`Switched zone to ${getZone(zoneId).zoneName}`);
}

// ---------------- SIDEBAR & ROUTING ----------------
function getSidebarSections() {
  const buyerSection = {
    title: state.currentRole === 'admin' ? 'Buyer Portal Module' : 'Car Buyer Flow',
    items: [
      { id: 'buyer-location', label: '1. Location & Zone', badge: getZone().rto },
      { id: 'buyer-discover', label: '2. Car Discovery & Pools', badge: DATA.pools.length },
      { id: 'buyer-pool', label: '3. Live Group Pool', badge: `${getPool().currentJoined}/${getPool().targetBuyers}` },
      { id: 'buyer-checkout', label: '4. Token Lock Checkout', badge: '₹5k' },
      { id: 'buyer-unlock', label: '5. Dealer Bid & Unlock', badge: 'Deal' },
      { id: 'buyer-my-pools', label: 'My Joined Pools', badge: state.checkout.lockedPoolIds.length || 1 }
    ]
  };

  const dealerSection = {
    title: state.currentRole === 'admin' ? 'Dealer Portal Module' : 'Dealer Workspace',
    items: [
      { id: 'dealer-overview', label: 'Dealer Overview' },
      { id: 'dealer-rfqs', label: 'Live Pool RFQs & Bids', badge: DATA.pools.length },
      { id: 'dealer-allocations', label: 'Won Cohorts & Delivery', badge: '10' },
      { id: 'dealer-profile', label: 'Showroom & Zone Setup' }
    ]
  };

  const adminSection = {
    title: 'Admin Control Center',
    items: [
      { id: 'admin-overview', label: 'Control Tower Overview' },
      { id: 'admin-pools', label: 'Geo-Pools & Fallbacks', badge: DATA.pools.length },
      { id: 'admin-zones', label: 'Municipal Zones & RTOs', badge: DATA.zones.length },
      { id: 'admin-bids', label: 'Reverse Auctions & Bids', badge: DATA.dealerBids.length },
      { id: 'admin-escrow', label: 'Escrow & Loan Pre-Approval', badge: DATA.escrowLedger.length },
      { id: 'admin-users', label: 'Users & Dealer KYC', badge: DATA.dealers.length }
    ]
  };

  const weeklyAuctionSection = {
    title: 'Auctions',
    items: [
      { id: 'weekly-auction', label: 'Weekly Auction', badge: 'LIVE' }
    ]
  };

  if (state.currentRole === 'buyer') return [buyerSection, weeklyAuctionSection];
  if (state.currentRole === 'dealer') return [dealerSection, weeklyAuctionSection];
  return [adminSection, weeklyAuctionSection, buyerSection, dealerSection];
}

function renderSidebar() {
  const sections = getSidebarSections();
  const sidebar = document.getElementById('sidebar');
  sidebar.innerHTML = sections.map(sec => `
    <div>
      <div class="sidebar-section-title">${sec.title}</div>
      <div class="nav-list">
        ${sec.items.map(item => `
          <button type="button" class="nav-item ${state.currentRoute === item.id ? 'active' : ''}" onclick="navigate('${item.id}')">
            <span class="nav-left">${item.label}</span>
            ${item.badge !== undefined ? `<span class="pill pill-slate" style="padding:2px 7px; font-size:11px;">${item.badge}</span>` : ''}
          </button>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function navigate(route) {
  state.currentRoute = route;
  renderSidebar();
  renderRoute();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderRoute() {
  const main = document.getElementById('main-content');
  const routes = {
    'buyer-location': renderBuyerLocation,
    'buyer-discover': renderBuyerDiscover,
    'buyer-pool': renderBuyerPool,
    'buyer-checkout': renderBuyerCheckout,
    'buyer-unlock': renderBuyerUnlock,
    'buyer-my-pools': renderBuyerMyPools,
    'weekly-auction': renderWeeklyAuction,
    'dealer-overview': renderDealerOverview,
    'dealer-rfqs': renderDealerRfqs,
    'dealer-allocations': renderDealerAllocations,
    'dealer-profile': renderDealerProfile,
    'admin-overview': renderAdminOverview,
    'admin-pools': renderAdminPools,
    'admin-zones': renderAdminZones,
    'admin-bids': renderAdminBids,
    'admin-escrow': renderAdminEscrow,
    'admin-users': renderAdminUsers
  };
  const fn = routes[state.currentRoute] || renderBuyerLocation;
  main.innerHTML = fn();
}

// ---------------- BUYER FLOW BREADCRUMB ----------------
function buyerFlowHeader(activeStep) {
  const steps = [
    { num: 1, id: 'buyer-location', title: '1. Location & Zone' },
    { num: 2, id: 'buyer-discover', title: '2. Car Discovery' },
    { num: 3, id: 'buyer-pool', title: '3. Live Group Pool' },
    { num: 4, id: 'buyer-checkout', title: '4. Token Lock' },
    { num: 5, id: 'buyer-unlock', title: '5. Dealer Bid & Unlock' }
  ];
  return `
    <div class="flow-steps">
      ${steps.map(s => {
        const cls = s.num === activeStep ? 'active' : (s.num < activeStep ? 'done' : '');
        return `<button type="button" class="flow-step-btn ${cls}" onclick="navigate('${s.id}')">${s.num < activeStep ? '✓ ' : ''}${s.title}</button>`;
      }).join('')}
    </div>
  `;
}

// ---------------- BUYER SCREEN 1: ONBOARDING & LOCATION ----------------
function renderBuyerLocation() {
  const z = getZone();
  return `
    ${buyerFlowHeader(1)}
    <div class="grid-split">
      <div class="card">
        <span class="pill pill-emerald">Step 1 • Regional RTO Lock</span>
        <h1 class="text-2xl font-bold mt-3">Where will you register your new car?</h1>
        <p class="text-secondary mt-2">
          CarPool groups local buyers into municipal RTO zones so authorized dealerships can bid on guaranteed bulk orders with uniform delivery &amp; registration.
        </p>

        <div class="mt-5">
          <label class="field-label" for="pincode-search">City or Pincode</label>
          <div class="flex gap-2">
            <input id="pincode-search" class="input" type="text" value="${z.city} - ${z.pincode}" placeholder="Enter city or 6-digit pincode (e.g. Pune - 411036)" />
            <button type="button" class="btn btn-outline" onclick="detectGpsMock()">📍 Auto-Detect GPS</button>
          </div>
        </div>

        <div class="mt-4">
          <div class="text-xs font-semibold text-muted mb-2">Quick Select Regional Clusters</div>
          <div class="flex gap-2 flex-wrap">
            ${DATA.zones.map(zone => `
              <button type="button" class="btn btn-sm ${zone.id === z.id ? 'btn-navy' : 'btn-outline'}" onclick="setZone('${zone.id}')">
                ${zone.city} • ${zone.pincode} (${zone.zoneName})
              </button>
            `).join('')}
          </div>
        </div>

        <div class="mt-6 flex items-center gap-3">
          <button type="button" class="btn btn-primary btn-lg" onclick="navigate('buyer-discover')">
            Explore Active Pools in ${z.city} →
          </button>
          <span class="text-xs text-muted">Free to browse • No spam calls</span>
        </div>
      </div>

      <div class="card card-highlight-emerald">
        <div class="flex items-center justify-between">
          <span class="pill pill-navy">Zone Aggregation Active</span>
          <span class="pill pill-emerald">RTO ${z.rto}</span>
        </div>
        <h3 class="text-xl font-bold mt-3">${z.zoneName}</h3>
        <p class="text-sm text-secondary mt-1">
          Nearby pincodes are merged into one wholesale zone so dealers compete on a single delivery cluster.
        </p>

        <div class="card mt-4" style="padding: 14px;">
          <div class="text-xs text-muted font-semibold">COVERED PINCODES</div>
          <div class="flex gap-2 flex-wrap mt-2">
            ${z.coveredPincodes.map(pc => `<span class="pill pill-slate">${pc}</span>`).join('')}
          </div>
        </div>

        <div class="grid-2 mt-4" style="gap: 12px;">
          <div class="card" style="padding: 14px;">
            <div class="text-xs text-muted">Verified Dealers Bidding</div>
            <div class="font-display text-xl font-bold text-primary mt-1 tabular">${z.dealersCount} Showrooms</div>
          </div>
          <div class="card" style="padding: 14px;">
            <div class="text-xs text-muted">Avg. Zone Savings</div>
            <div class="font-display text-xl font-bold text-emerald mt-1 tabular">${inr(z.avgSavings)}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function detectGpsMock() {
  setZone('pune-west');
  showToast('GPS detected: Pune - 411036 (Western Suburbs • RTO MH-12)');
}

// ---------------- BUYER SCREEN 2: CAR SELECTION & DISCOVERY ----------------
function renderBuyerDiscover() {
  const z = getZone();
  const buyer = getCurrentBuyer();
  const modelPools = DATA.pools.filter(p => p.type === 'model').filter(p => {
    const segOk = state.filters.segment === 'All' || p.segment === state.filters.segment;
    const fuelOk = state.filters.fuel === 'All' || p.fuel === state.filters.fuel;
    const budOk = state.filters.budget === 'All' || p.budget === state.filters.budget;
    return segOk && fuelOk && budOk;
  });
  const segmentPools = DATA.pools.filter(p => p.type === 'segment');

  return `
    ${buyerFlowHeader(2)}
    <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
      <div>
        <h1 class="text-2xl font-bold">Active Car Pools in ${z.zoneName}</h1>
        <p class="text-sm text-secondary mt-1">Join an existing local buyer pool, start a new one, or choose your Dream Car.</p>
      </div>
      <div class="flex gap-2 flex-wrap">
        <button type="button" class="btn btn-outline" onclick="openZoneQuickSwitch()">📍 ${z.city} • ${z.pincode}</button>
        <button type="button" class="btn btn-emerald" onclick="openDreamCarModal()">★ Choose Dream Car</button>
        <button type="button" class="btn btn-primary" onclick="openStartPoolModal()">+ Start a New Pool</button>
      </div>
    </div>

    <div class="card card-highlight-emerald flex items-center justify-between flex-wrap gap-3 mb-4" style="padding: 14px 18px;">
      <div class="flex items-center gap-3 flex-wrap">
        <span class="pill pill-emerald">★ Your Dream Car</span>
        <div>
          <span class="font-bold text-base">${buyer.dreamCar}</span>
          <span class="text-xs text-secondary" style="margin-left: 8px;">${buyer.dreamVariant !== '—' ? buyer.dreamVariant : ''} ${buyer.dreamBudget !== '—' ? '• Budget: ' + buyer.dreamBudget : ''}</span>
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="openDreamCarModal()">Change / Enter Custom Dream Car</button>
    </div>

    <div class="card mb-5" style="padding: 14px 18px;">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-muted">SEGMENT:</span>
          ${['All', 'Compact SUV', 'Mid-Size SUV'].map(seg => `
            <button class="btn btn-sm ${state.filters.segment === seg ? 'btn-navy' : 'btn-outline'}" onclick="setFilter('segment', '${seg}')">${seg}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-muted">FUEL:</span>
          ${['All', 'Petrol', 'Diesel', 'EV'].map(f => `
            <button class="btn btn-sm ${state.filters.fuel === f ? 'btn-navy' : 'btn-outline'}" onclick="setFilter('fuel', '${f}')">${f}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-muted">BUDGET:</span>
          ${[{ k: 'All', l: 'All' }, { k: 'under-12', l: 'Under ₹12L' }, { k: '12-18', l: '₹12L–₹18L' }].map(b => `
            <button class="btn btn-sm ${state.filters.budget === b.k ? 'btn-navy' : 'btn-outline'}" onclick="setFilter('budget', '${b.k}')">${b.l}</button>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="grid-3">
      ${modelPools.length ? modelPools.map(p => {
        const pct = Math.min(100, Math.round((p.currentJoined / p.targetBuyers) * 100));
        const maxSave = getMaxTierDiscount(p);
        return `
          <div class="card card-hover flex-col justify-between">
            <div>
              <div class="car-visual">
                <span class="pill pill-emerald car-visual-badge">Active Pool • ${p.currentJoined}/${p.targetBuyers} in ${z.city}</span>
                ${carSvg(p.colorHex)}
                <span class="pill pill-slate car-visual-timer">⏱ ${p.closesIn}</span>
              </div>
              <div class="flex items-center justify-between mt-3">
                <span class="pill pill-navy">${p.segment}</span>
                <span class="text-xs text-muted">${p.fuel}</span>
              </div>
              <h3 class="text-lg font-bold mt-2">${p.model}</h3>
              <p class="text-xs text-muted">${p.variant}</p>

              <div class="flex items-center justify-between mt-3" style="padding-top:10px; border-top:1px solid var(--border);">
                <div>
                  <div class="text-xs text-muted">Showroom On-Road</div>
                  <div class="font-bold tabular">${inr(p.showroomPrice)}</div>
                </div>
                <span class="pill pill-emerald">Save up to ${inr(maxSave)}</span>
              </div>

              <div class="mt-3">
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold">${p.currentJoined}/${p.targetBuyers} Buyers Joined</span>
                  <span class="text-emerald font-bold">${pct}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              </div>
            </div>

            <div class="flex gap-2 mt-4">
              <button type="button" class="btn btn-primary w-full" onclick="openPool('${p.id}')">
                View Live Pool →
              </button>
              <button type="button" class="btn ${buyer.dreamCar === p.model ? 'btn-emerald' : 'btn-outline'} btn-sm" title="Choose as Dream Car" onclick="setDreamCarQuick('${p.model}', '${p.variant}', '${inr(p.showroomPrice)}')">
                ${buyer.dreamCar === p.model ? '★ Dream' : '☆ Dream'}
              </button>
            </div>
          </div>
        `;
      }).join('') : `<div class="card" style="grid-column:1/-1; text-align:center; padding:32px;">No exact model pools match those filters. Try resetting filters or join a Segment Pool below.</div>`}
    </div>

    <!-- Low-Density Fallback: Segment Pool -->
    <div class="mt-6">
      ${segmentPools.map(sp => `
        <div class="card card-highlight-emerald flex items-center justify-between flex-wrap gap-4">
          <div style="max-width: 680px;">
            <div class="flex items-center gap-2">
              <span class="pill pill-emerald">Low-Density Fallback • Segment Pooling</span>
              <span class="pill pill-navy">${z.zoneName}</span>
            </div>
            <h3 class="text-xl font-bold mt-2">${sp.model}</h3>
            <p class="text-sm text-secondary mt-1">
              Fewer buyers for your exact variant? Pool across brands (${sp.variant}) in ${z.zoneName} to negotiate blanket fleet discounts with multi-brand dealer groups.
            </p>
            <div class="flex items-center gap-4 mt-3 text-sm">
              <span><strong>${sp.currentJoined}/${sp.targetBuyers}</strong> Buyers Joined</span>
              <span class="text-emerald font-bold">Save up to ${inr(getMaxTierDiscount(sp))}</span>
              <span class="text-muted">⏱ Closes in ${sp.closesIn}</span>
            </div>
          </div>
          <button type="button" class="btn btn-emerald btn-lg" onclick="openPool('${sp.id}')">
            Join Segment Pool →
          </button>
        </div>
      `).join('')}
    </div>
  `;
}

function setFilter(key, val) {
  state.filters[key] = val;
  renderRoute();
}

function openPool(poolId) {
  state.selectedPoolId = poolId;
  navigate('buyer-pool');
}

function setDreamCarQuick(model, variant, budget) {
  const buyer = getCurrentBuyer();
  buyer.dreamCar = model;
  buyer.dreamVariant = variant || 'Standard';
  buyer.dreamBudget = budget || 'Flexible';
  buyer.zoneId = state.selectedZoneId;
  buyer.updatedAt = 'Just now';
  saveNormalUsers();
  renderRoute();
  showToast(`Saved "${model}" as your Dream Car! Visible to Admin.`);
}

function openDreamCarModal() {
  const buyer = getCurrentBuyer();
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Choose Your Dream Car</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p class="text-sm text-secondary mb-3">Pick a popular model or type any custom car you want CarPool to source in your zone.</p>

    <div class="mb-3">
      <div class="text-xs font-bold text-muted mb-2">POPULAR MODELS</div>
      <div class="flex gap-2 flex-wrap">
        ${DATA.dreamCarCatalog.map(car => `
          <button type="button" class="btn btn-sm ${buyer.dreamCar === car ? 'btn-emerald' : 'btn-outline'}" onclick="document.getElementById('dream-car-name').value='${car}'">${car}</button>
        `).join('')}
      </div>
    </div>

    <form onsubmit="saveDreamCarForm(event)">
      <div class="mb-3">
        <label class="field-label" for="dream-car-name">Dream Car Brand &amp; Model</label>
        <input id="dream-car-name" class="input" required value="${buyer.dreamCar === 'Not Chosen Yet' ? '' : buyer.dreamCar}" placeholder="e.g. Mahindra Thar ROXX AX7L" />
      </div>
      <div class="grid-2 mb-4">
        <div>
          <label class="field-label" for="dream-car-variant">Preferred Variant / Fuel</label>
          <input id="dream-car-variant" class="input" value="${buyer.dreamVariant === '—' ? '' : buyer.dreamVariant}" placeholder="e.g. Diesel AT / EV" />
        </div>
        <div>
          <label class="field-label" for="dream-car-budget">Target On-Road Budget</label>
          <input id="dream-car-budget" class="input" value="${buyer.dreamBudget === '—' ? '' : buyer.dreamBudget}" placeholder="e.g. ₹15L–₹18L" />
        </div>
      </div>
      <div class="flex justify-between gap-2">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-emerald">Save Dream Car →</button>
      </div>
    </form>
  `);
}

function saveDreamCarForm(e) {
  e.preventDefault();
  const model = document.getElementById('dream-car-name').value.trim();
  const variant = document.getElementById('dream-car-variant').value.trim() || 'Preferred Variant';
  const budget = document.getElementById('dream-car-budget').value.trim() || 'Flexible';
  closeModal();
  setDreamCarQuick(model, variant, budget);
}

function openStartPoolModal() {
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Initiate a New Geo-Located Pool</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <form onsubmit="createCustomPool(event)">
      <div class="mb-3">
        <label class="field-label">Car Brand &amp; Model</label>
        <input id="new-pool-model" class="input" required placeholder="e.g. Kia Seltos HTX" />
      </div>
      <div class="grid-2 mb-3">
        <div>
          <label class="field-label">Segment</label>
          <select id="new-pool-seg" class="select">
            <option>Compact SUV</option>
            <option selected>Mid-Size SUV</option>
          </select>
        </div>
        <div>
          <label class="field-label">Showroom On-Road (₹)</label>
          <input id="new-pool-price" class="input" type="number" required value="1520000" />
        </div>
      </div>
      <div class="mb-4">
        <label class="field-label">Target Group Size</label>
        <input id="new-pool-target" class="input" type="number" min="3" max="25" value="8" />
      </div>
      <div class="flex justify-between gap-2">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Launch Pool in ${getZone().city} →</button>
      </div>
    </form>
  `);
}

function createCustomPool(e) {
  e.preventDefault();
  const model = document.getElementById('new-pool-model').value.trim();
  const segment = document.getElementById('new-pool-seg').value;
  const price = Number(document.getElementById('new-pool-price').value) || 1500000;
  const target = Number(document.getElementById('new-pool-target').value) || 8;
  const id = 'pool-' + Date.now();
  DATA.pools.unshift({
    id,
    type: 'model',
    brand: model.split(' ')[0] || 'Custom',
    model,
    variant: 'User-Initiated Variant',
    segment,
    fuel: 'Petrol',
    budget: price < 1200000 ? 'under-12' : '12-18',
    zoneId: state.selectedZoneId,
    showroomPrice: price,
    currentJoined: 1,
    targetBuyers: target,
    closesIn: '6d 23h 59m',
    tokenAmount: 5000,
    colorHex: '#1E3A8A',
    status: 'Active',
    tiers: [
      { minBuyers: 3, discount: 20000, label: 'Tier 1' },
      { minBuyers: 5, discount: 35000, label: 'Tier 2' },
      { minBuyers: target, discount: 55000, label: 'Tier 3 (Max)' }
    ],
    members: [{ name: 'Rohan Kulkarni (You)', area: getZone().zoneName, tokenPaid: false, loanPreApproved: false }],
    winningBid: {
      dealerName: 'Authorized Zone Dealership',
      branch: getZone().zoneName,
      rating: 4.7,
      reviews: 320,
      fleetDiscount: 55000,
      waiverDiscount: 10000,
      deliveryDays: 10,
      fleetManager: 'Zone Fleet Desk',
      competingDealers: 3,
      perks: ['Priority Allocation', 'Zero Handling Fee']
    }
  });
  state.selectedPoolId = id;
  closeModal();
  renderSidebar();
  navigate('buyer-pool');
  showToast(`Started new pool for ${model}`);
}

// ---------------- BUYER SCREEN 3: LIVE GROUP POOL DASHBOARD ----------------
function renderBuyerPool() {
  const p = getPool();
  const z = getZone(p.zoneId);
  const pct = Math.min(100, Math.round((p.currentJoined / p.targetBuyers) * 100));
  const unlockedDiscount = getCurrentTierDiscount(p);
  const maxDiscount = getMaxTierDiscount(p);
  const spotsLeft = Math.max(0, p.targetBuyers - p.currentJoined);
  const currentPrice = p.showroomPrice - unlockedDiscount;
  const targetPrice = p.showroomPrice - maxDiscount;

  return `
    ${buyerFlowHeader(3)}
    <div class="grid-split">
      <div class="flex-col gap-5">
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-3">
            <div class="flex items-center gap-3">
              <div style="background:var(--bg-muted); border-radius:10px; padding:8px;">${carSvg(p.colorHex)}</div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="pill pill-navy">📍 ${z.zoneName} (${z.rto})</span>
                  <span class="pill pill-amber">⏱ Closes in ${p.closesIn}</span>
                </div>
                <h1 class="text-xl font-bold mt-2">${p.model}</h1>
                <p class="text-xs text-muted">${p.variant}</p>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="simulateNewJoin('${p.id}')">+ Simulate Co-Buyer Join</button>
          </div>
        </div>

        <!-- Capacity Progress Bar -->
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-muted">POOL CAPACITY TRACKER</div>
              <div class="font-display text-2xl font-bold mt-1 tabular">
                ${p.currentJoined} / ${p.targetBuyers} Buyers Joined
              </div>
            </div>
            <span class="pill ${spotsLeft === 0 ? 'pill-emerald' : 'pill-navy'}">
              ${spotsLeft === 0 ? 'Target Reached! Max Tier Unlocked' : `${spotsLeft} spots left for max tier`}
            </span>
          </div>

          <div class="progress-track mt-4" style="height: 14px;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>

          <div class="mt-4">
            <div class="text-xs font-bold text-muted mb-2">DYNAMIC DISCOUNT TIERS (MILESTONE STEPPER)</div>
            <div class="stepper">
              ${p.tiers.map((t, idx) => {
                const reached = p.currentJoined >= t.minBuyers;
                const nextGoal = !reached && (idx === 0 || p.currentJoined >= p.tiers[idx - 1].minBuyers);
                return `
                  <div class="step-box ${reached ? 'unlocked' : (nextGoal ? 'active-goal' : '')}">
                    <div class="flex items-center justify-between text-xs font-bold">
                      <span>${t.label}</span>
                      <span>${reached ? '✓ Unlocked' : (nextGoal ? 'Next Goal' : 'Locked')}</span>
                    </div>
                    <div class="font-display text-lg font-bold mt-1 tabular ${reached ? 'text-emerald' : ''}">${inr(t.discount)} off</div>
                    <div class="text-xs text-muted mt-1">At ${t.minBuyers} buyers</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Local Buyer Cohort Preview -->
        <div class="card">
          <h3 class="text-base font-bold mb-3">Verified Local Buyers in This Cohort (${p.members.length})</h3>
          <div class="flex gap-2 flex-wrap">
            ${p.members.map(m => `
              <span class="pill pill-slate">👤 ${m.name} • ${m.area}</span>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Right Action Panel -->
      <div class="card" style="position: sticky; top: 84px;">
        <span class="pill pill-emerald">Live Group Pricing</span>
        <h3 class="text-lg font-bold mt-2">Estimated Price Breakdown</h3>

        <div class="flex-col gap-3 mt-4" style="padding-bottom: 14px; border-bottom: 1px solid var(--border);">
          <div class="flex justify-between text-sm">
            <span class="text-secondary">Showroom On-Road Price</span>
            <span class="strike tabular">${inr(p.showroomPrice)}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-secondary">Currently Unlocked Discount</span>
            <span class="text-emerald font-bold tabular">-${inr(unlockedDiscount)}</span>
          </div>
          <div class="flex justify-between text-base font-bold">
            <span>Current Unlocked Price</span>
            <span class="tabular">${inr(currentPrice)}</span>
          </div>
        </div>

        <div class="card card-highlight-emerald mt-4" style="padding: 14px;">
          <div class="text-xs font-bold text-emerald">IF POOL HITS ${p.targetBuyers} BUYERS</div>
          <div class="flex items-center justify-between mt-1">
            <span class="font-display text-xl font-bold tabular">${inr(targetPrice)}</span>
            <span class="pill pill-emerald">Save ${inr(maxDiscount)}</span>
          </div>
        </div>

        <div class="flex-col gap-2 mt-5">
          <button type="button" class="btn btn-emerald btn-lg w-full" onclick="openWhatsAppShareModal('${p.id}')">
            Invite Friends / Share Pool on WhatsApp
          </button>
          <button type="button" class="btn btn-primary btn-lg w-full" onclick="navigate('buyer-checkout')">
            Lock My Spot (${inr(p.tokenAmount)} Refundable Token) →
          </button>
        </div>

        <p class="text-xs text-muted mt-3" style="text-align:center;">
          100% refundable escrow deposit • Zero dealership spam until bid wins
        </p>
      </div>
    </div>
  `;
}

function simulateNewJoin(poolId) {
  const p = getPool(poolId);
  if (p.currentJoined < p.targetBuyers) {
    p.currentJoined += 1;
    p.members.push({ name: `Pune Buyer #${p.currentJoined}`, area: getZone(p.zoneId).zoneName, tokenPaid: true, loanPreApproved: true });
    renderSidebar();
    renderRoute();
    showToast(`New buyer joined! Pool is now ${p.currentJoined}/${p.targetBuyers}`);
  } else {
    showToast('Pool is already at 100% capacity!');
  }
}

function openWhatsAppShareModal(poolId) {
  const p = getPool(poolId);
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Share Pool on WhatsApp</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p class="text-sm text-secondary mb-3">Help fill the remaining spots to unlock the maximum ${inr(getMaxTierDiscount(p))} fleet discount!</p>
    <div class="card mb-4" style="background: #ecfdf5; border-color: #a7f3d0;">
      <div class="text-xs font-bold text-emerald mb-1">PRE-FILLED WHATSAPP MESSAGE</div>
      <p class="text-sm">Hey! I'm buying a <strong>${p.model}</strong> in ${getZone(p.zoneId).zoneName} via CarPool. We already have ${p.currentJoined}/${p.targetBuyers} local buyers pooled to unlock up to ${inr(getMaxTierDiscount(p))} fleet discount. Join my pool here: https://carpool.in/pool/${p.id}</p>
    </div>
    <div class="flex justify-between gap-2">
      <button class="btn btn-outline" onclick="closeModal()">Close</button>
      <button class="btn btn-emerald" onclick="closeModal(); showToast('Pool invite link copied for WhatsApp!');">Copy WhatsApp Invite Link</button>
    </div>
  `);
}

// ---------------- BUYER SCREEN 4: COMMITMENT & TOKEN LOCK ----------------
function renderBuyerCheckout() {
  const p = getPool();
  const z = getZone(p.zoneId);
  const maxSave = getMaxTierDiscount(p);
  const currentSave = getCurrentTierDiscount(p);
  const alreadyLocked = state.checkout.lockedPoolIds.includes(p.id);

  return `
    ${buyerFlowHeader(4)}
    <div class="grid-split">
      <div class="flex-col gap-5">
        <div class="card">
          <div class="flex items-center justify-between">
            <span class="pill pill-navy">Verified Commitment • Escrow Protected</span>
            <span class="pill pill-emerald">100% Refundable</span>
          </div>
          <h1 class="text-2xl font-bold mt-3">Lock Your Pool Spot</h1>
          <p class="text-sm text-secondary mt-1">
            A small refundable token prevents last-minute drop-outs so dealers give binding wholesale quotes.
          </p>

          <div class="card mt-4" style="background: var(--bg-canvas);">
            <div class="flex items-center gap-3">
              <span class="pill pill-emerald">🛡️ Nodal Escrow Guarantee</span>
              <span class="font-bold text-base">${inr(p.tokenAmount)} Refundable Token Deposit</span>
            </div>
            <ul class="text-sm text-secondary mt-3" style="padding-left: 18px; margin: 10px 0 0;">
              <li>100% automatic refund if the pool doesn't close or you reject the winning dealer bid.</li>
              <li>Held safely in RBI-regulated nodal escrow — never shared with dealers until acceptance.</li>
              <li>Adjusted directly into your final on-road vehicle invoice.</li>
            </ul>
          </div>
        </div>

        <!-- Instant Loan Pre-Approval Toggle -->
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold">Instant Loan Pre-Approval Check</h3>
              <p class="text-xs text-muted mt-1">Soft credit check only • Zero CIBIL score impact • Speeds up dealer bidding</p>
            </div>
            <label class="switch" aria-label="Instant Loan Pre-Approval Toggle">
              <input type="checkbox" ${state.checkout.loanPreApproval ? 'checked' : ''} onchange="toggleLoanPreApproval(this.checked)" />
              <span class="slider"></span>
            </label>
          </div>
          ${state.checkout.loanPreApproval ? `
            <div class="card card-highlight-emerald mt-4" style="padding: 14px;">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span class="pill pill-emerald">✓ Pre-Approved Eligibility Ready</span>
                  <div class="font-display text-lg font-bold mt-2 tabular">Up to ₹11,50,000 @ 8.65% p.a.</div>
                  <div class="text-xs text-secondary">Partner Banks: HDFC Bank / Tata Capital</div>
                </div>
                <div class="text-right">
                  <div class="text-xs text-muted">Est. Monthly EMI</div>
                  <div class="font-display text-lg font-bold text-primary tabular">₹18,450/mo</div>
                  <div class="text-xs text-muted">60 months tenure</div>
                </div>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Payment Method -->
        <div class="card">
          <h3 class="text-base font-bold mb-3">Select Payment Method</h3>
          <div class="flex gap-2 mb-4 flex-wrap">
            ${[
              { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
              { id: 'netbanking', label: 'Net Banking' },
              { id: 'card', label: 'Credit / Debit Card' }
            ].map(pm => `
              <button type="button" class="btn btn-sm ${state.checkout.paymentMethod === pm.id ? 'btn-navy' : 'btn-outline'}" onclick="setPaymentMethod('${pm.id}')">
                ${pm.label}
              </button>
            `).join('')}
          </div>
          ${state.checkout.paymentMethod === 'upi' ? `
            <div>
              <label class="field-label">UPI ID</label>
              <input class="input" type="text" value="${state.checkout.upiId}" onchange="state.checkout.upiId = this.value" />
            </div>
          ` : `<div class="text-sm text-secondary">Instant 256-bit SSL payment gateway ready for ${state.checkout.paymentMethod.toUpperCase()}.</div>`}
        </div>
      </div>

      <!-- Sticky Order Summary -->
      <div class="card" style="position: sticky; top: 84px;">
        <h3 class="text-lg font-bold">Order Summary</h3>
        <div class="mt-3" style="padding-bottom: 12px; border-bottom: 1px solid var(--border);">
          <div class="font-bold">${p.model}</div>
          <div class="text-xs text-muted">${p.variant} • ${z.zoneName} (${z.rto})</div>
          <div class="mt-2"><span class="pill pill-navy">${p.currentJoined}/${p.targetBuyers} Buyers Joined</span></div>
        </div>

        <div class="flex-col gap-2 mt-3 text-sm">
          <div class="flex justify-between">
            <span class="text-secondary">Showroom On-Road</span>
            <span class="tabular">${inr(p.showroomPrice)}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-secondary">Est. Group Discount</span>
            <span class="text-emerald font-bold tabular">-${inr(currentSave)} to -${inr(maxSave)}</span>
          </div>
          <div class="flex justify-between font-bold text-base mt-2" style="padding-top: 10px; border-top: 1px solid var(--border);">
            <span>Refundable Token Due Today</span>
            <span class="text-primary tabular">${inr(p.tokenAmount)}</span>
          </div>
        </div>

        <button type="button" class="btn ${alreadyLocked ? 'btn-emerald' : 'btn-primary'} btn-lg w-full mt-5" onclick="completeTokenPayment('${p.id}')">
          ${alreadyLocked ? '✓ Spot Locked! View Winning Dealer Bid →' : `Pay ${inr(p.tokenAmount)} Refundable Token →`}
        </button>
      </div>
    </div>
  `;
}

function toggleLoanPreApproval(val) {
  state.checkout.loanPreApproval = val;
  renderRoute();
}

function setPaymentMethod(method) {
  state.checkout.paymentMethod = method;
  renderRoute();
}

function completeTokenPayment(poolId) {
  if (!state.checkout.lockedPoolIds.includes(poolId)) {
    state.checkout.lockedPoolIds.push(poolId);
    const p = getPool(poolId);
    DATA.escrowLedger.unshift({
      id: 'ESC-' + Math.floor(1000 + Math.random() * 9000),
      buyer: 'Rohan Kulkarni',
      pool: p.model,
      amount: p.tokenAmount,
      method: state.checkout.paymentMethod.toUpperCase(),
      loanPreApproved: state.checkout.loanPreApproval ? '₹11.5L @ 8.65%' : 'Not Opted',
      status: 'Locked in Nodal Escrow'
    });
  }
  renderSidebar();
  navigate('buyer-unlock');
  showToast('₹5,000 Refundable Token locked in escrow! Dealer bid unlocked.');
}

// ---------------- BUYER SCREEN 5: DEALER BID & DEAL UNLOCK ----------------
function renderBuyerUnlock() {
  const p = getPool();
  const b = p.winningBid;
  const totalSavings = b.fleetDiscount + b.waiverDiscount;
  const unlockedPrice = p.showroomPrice - totalSavings;
  const booking = state.deliveryBookings[p.id];

  return `
    ${buyerFlowHeader(5)}
    <div class="card card-highlight-navy mb-5">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <span class="pill" style="background: rgba(16,185,129,0.22); color: #6ee7b7; border: 1px solid rgba(110,231,183,0.4);">
            🎉 Reverse Auction Closed • Winning Bid Unlocked
          </span>
          <h1 class="text-2xl font-bold mt-2">${p.model} — Deal Unlocked!</h1>
          <p class="text-sm mt-1" style="color: #cbd5e1;">
            ${b.dealerName} outbid ${b.competingDealers} local dealerships in ${getZone(p.zoneId).zoneName} to win your cohort order.
          </p>
        </div>
        <div class="hero-stat-box" style="min-width: 210px; text-align: right;">
          <div class="text-xs" style="color: #94a3b8;">Total Unlocked Savings</div>
          <div class="font-display text-2xl font-bold tabular" style="color: #6ee7b7;">${inr(totalSavings)}</div>
        </div>
      </div>
    </div>

    <div class="grid-split">
      <div class="flex-col gap-5">
        <!-- Winning Dealership Card -->
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span class="pill pill-emerald">🏆 Official Winning Dealership</span>
              <h2 class="text-xl font-bold mt-2">${b.dealerName}</h2>
              <p class="text-sm text-secondary">${b.branch} • ⭐ ${b.rating} (${b.reviews}+ verified reviews)</p>
            </div>
            <span class="pill pill-navy">⚡ Priority ${b.deliveryDays}-Day Delivery</span>
          </div>

          <div class="flex gap-2 flex-wrap mt-4">
            ${b.perks.map(pk => `<span class="pill pill-slate">✓ ${pk}</span>`).join('')}
          </div>
          <div class="text-xs text-muted mt-3">Dedicated Fleet Manager: <strong>${b.fleetManager}</strong></div>
        </div>

        <!-- Price Comparison Card -->
        <div class="card">
          <h3 class="text-lg font-bold mb-3">Transparent Price Comparison</h3>
          <div class="flex-col gap-3 text-sm">
            <div class="flex justify-between">
              <span class="text-secondary">Standard Showroom On-Road Price</span>
              <span class="strike tabular font-semibold">${inr(p.showroomPrice)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-secondary">CarPool Unlocked Fleet Discount</span>
              <span class="text-emerald font-bold tabular">-${inr(b.fleetDiscount)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-secondary">Insurance &amp; Handling Waiver</span>
              <span class="text-emerald font-bold tabular">-${inr(b.waiverDiscount)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-secondary">Escrow Token Already Paid (Adjusted)</span>
              <span class="text-primary font-semibold tabular">-${inr(p.tokenAmount)}</span>
            </div>
            <div class="card card-highlight-emerald flex items-center justify-between mt-2" style="padding: 16px;">
              <div>
                <div class="text-xs font-bold text-emerald">UNLOCKED GROUP ON-ROAD PRICE</div>
                <div class="font-display text-2xl font-bold tabular mt-1">${inr(unlockedPrice)}</div>
              </div>
              <span class="pill pill-emerald">Net Payable After Token: ${inr(unlockedPrice - p.tokenAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Fulfillment Panel -->
      <div class="card">
        <h3 class="text-lg font-bold">Next Steps: Fulfillment</h3>
        <p class="text-sm text-secondary mt-1">Lock in your delivery preference directly with ${b.dealerName}.</p>

        ${booking ? `
          <div class="card card-highlight-emerald mt-4" style="padding: 14px;">
            <div class="text-xs font-bold text-emerald">✓ BOOKING CONFIRMED</div>
            <div class="font-bold mt-1">${booking.mode}</div>
            <div class="text-xs text-secondary mt-1">Scheduled: ${booking.date}</div>
          </div>
        ` : ''}

        <div class="flex-col gap-2 mt-4">
          <button type="button" class="btn btn-primary btn-lg w-full" onclick="bookDelivery('${p.id}', 'Showroom Visit & Key Handover')">
            Schedule Showroom Visit
          </button>
          <button type="button" class="btn btn-outline btn-lg w-full" onclick="bookDelivery('${p.id}', 'Doorstep Delivery & KYC')">
            Request Doorstep Delivery
          </button>
          <button type="button" class="btn btn-ghost w-full" onclick="openProformaModal('${p.id}')">
            📄 View Official Proforma Quote
          </button>
        </div>
      </div>
    </div>
  `;
}

function bookDelivery(poolId, mode) {
  state.deliveryBookings[poolId] = { mode, date: 'Saturday, 11:00 AM' };
  renderRoute();
  showToast(`${mode} scheduled!`);
}

function openProformaModal(poolId) {
  const p = getPool(poolId);
  const b = p.winningBid;
  const net = p.showroomPrice - b.fleetDiscount - b.waiverDiscount;
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Official CarPool Proforma Quote</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <div class="card" style="background: var(--bg-canvas);">
      <div class="text-xs text-muted">QUOTE ID: CP-MH12-2026-884</div>
      <div class="font-bold text-base mt-1">${p.model} (${p.variant})</div>
      <div class="text-xs text-secondary">Dealership: ${b.dealerName} • ${b.branch}</div>
      <hr style="border:none; border-top:1px solid var(--border); margin:12px 0;" />
      <div class="flex justify-between text-sm"><span>On-Road Baseline:</span><span class="tabular">${inr(p.showroomPrice)}</span></div>
      <div class="flex justify-between text-sm text-emerald mt-1"><span>Fleet &amp; Waiver Savings:</span><span class="tabular">-${inr(b.fleetDiscount + b.waiverDiscount)}</span></div>
      <div class="flex justify-between text-base font-bold mt-2"><span>Locked Group Price:</span><span class="tabular">${inr(net)}</span></div>
    </div>
    <button class="btn btn-primary w-full mt-4" onclick="closeModal(); showToast('Proforma Quote saved.');">Done</button>
  `);
}

function renderBuyerMyPools() {
  return `
    <h1 class="text-2xl font-bold mb-4">My Joined Pools &amp; Token Receipts</h1>
    <div class="grid-2">
      ${DATA.pools.slice(0, 2).map(p => {
        const locked = state.checkout.lockedPoolIds.includes(p.id) || p.id === 'pool-nexon';
        return `
          <div class="card">
            <div class="flex justify-between items-center">
              <span class="pill ${locked ? 'pill-emerald' : 'pill-navy'}">${locked ? 'Token Locked (₹5,000)' : 'Watching Pool'}</span>
              <span class="text-xs text-muted">${p.currentJoined}/${p.targetBuyers} Buyers</span>
            </div>
            <h3 class="text-lg font-bold mt-2">${p.model}</h3>
            <p class="text-xs text-muted">${getZone(p.zoneId).zoneName}</p>
            <div class="flex gap-2 mt-4">
              <button class="btn btn-outline btn-sm" onclick="openPool('${p.id}')">Open Dashboard</button>
              <button class="btn btn-primary btn-sm" onclick="state.selectedPoolId='${p.id}'; navigate('buyer-unlock')">View Winning Bid</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ---------------- WEEKLY AUCTION MODULE (ALL ROLES) ----------------
function renderWeeklyAuction() {
  const wa = DATA.weeklyAuction;
  const totalBuyers = wa.lots.reduce((sum, l) => sum + l.committedBuyers, 0);
  const role = state.currentRole;

  return `
    <div class="card card-highlight-navy mb-5">
      <div class="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span class="pill" style="background: rgba(16,185,129,0.22); color: #6ee7b7; border: 1px solid rgba(110,231,183,0.4);">
            ⏱ LIVE WEEKLY REVERSE AUCTION
          </span>
          <h1 class="text-2xl font-bold mt-2">${wa.cycleTitle}</h1>
          <p class="text-sm mt-1" style="color: #cbd5e1;">
            Every week, pooled city buyers compete for the lowest binding dealer on-road price. Closes ${wa.endsAt}.
          </p>
        </div>
        <div class="flex items-center gap-3 flex-wrap">
          <div class="hero-stat-box" style="min-width: 170px;">
            <div class="text-xs" style="color: #94a3b8;">Time Remaining</div>
            <div class="font-display text-xl font-bold tabular" style="color: #6ee7b7;">${wa.closesIn}</div>
          </div>
          <div class="hero-stat-box" style="min-width: 140px;">
            <div class="text-xs" style="color: #94a3b8;">Weekly Buyers</div>
            <div class="font-display text-xl font-bold tabular">${totalBuyers} Joined</div>
          </div>
          ${role === 'admin' ? `<button type="button" class="btn btn-emerald" onclick="openNewWeeklyLotModal()">+ Schedule Weekly Lot</button>` : ''}
        </div>
      </div>
    </div>

    <div class="grid-3">
      ${wa.lots.map(lot => {
        const savings = lot.showroomPrice - lot.currentLowestBid;
        const z = getZone(lot.zoneId);
        const isClosed = lot.status === 'Awarded';
        return `
          <div class="card card-hover flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="pill ${isClosed ? 'pill-navy' : (lot.status === 'Closing Soon' ? 'pill-amber' : 'pill-emerald')}">${lot.status}</span>
                <span class="text-xs text-muted">${lot.committedBuyers} Buyers</span>
              </div>
              <h3 class="text-lg font-bold mt-3">${lot.model}</h3>
              <p class="text-xs text-muted">${lot.variant} • ${z.zoneName} (${z.rto})</p>

              <div class="card mt-3" style="padding: 12px; background: var(--bg-canvas);">
                <div class="flex justify-between text-xs">
                  <span class="text-muted">Showroom On-Road</span>
                  <span class="strike tabular">${inr(lot.showroomPrice)}</span>
                </div>
                <div class="flex justify-between items-center mt-2">
                  <span class="text-xs font-semibold text-secondary">Lowest Weekly Bid</span>
                  <span class="font-display text-xl font-bold text-emerald tabular">${inr(lot.currentLowestBid)}</span>
                </div>
                <div class="flex justify-between items-center mt-1">
                  <span class="text-xs text-muted">Leading: <strong>${lot.leadingDealer}</strong></span>
                  <span class="pill pill-emerald" style="font-size:11px;">Save ${inr(savings)}</span>
                </div>
              </div>

              <div class="text-xs text-secondary mt-3">🎁 ${lot.perks}</div>

              <div class="mt-3" style="border-top: 1px solid var(--border); padding-top: 10px;">
                <div class="text-xs font-bold text-muted mb-1">RECENT BIDS (${lot.bids.length})</div>
                ${lot.bids.slice(0, 2).map(b => `
                  <div class="flex justify-between text-xs mt-1">
                    <span>${b.dealer}</span>
                    <span class="font-semibold tabular">${inr(b.price)} <span class="text-muted">(${b.time})</span></span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="flex-col gap-2 mt-4">
              ${(role === 'buyer' || role === 'admin') ? `
                <button type="button" class="btn ${lot.joinedByCurrentUser ? 'btn-emerald' : 'btn-primary'} w-full" ${isClosed ? 'disabled' : ''} onclick="joinWeeklyLot('${lot.id}')">
                  ${lot.joinedByCurrentUser ? '✓ Joined This Week\'s Lot' : 'Join Weekly Auction Lot →'}
                </button>
              ` : ''}
              ${(role === 'dealer' || role === 'admin') ? `
                <button type="button" class="btn btn-navy w-full" ${isClosed ? 'disabled' : ''} onclick="openWeeklyBidModal('${lot.id}')">
                  Place Lower Weekly Bid →
                </button>
              ` : ''}
              ${role === 'admin' ? `
                <button type="button" class="btn btn-outline btn-sm w-full" ${isClosed ? 'disabled' : ''} onclick="awardWeeklyLot('${lot.id}')">
                  ${isClosed ? '✓ Weekly Winner Awarded' : 'Award & Close Lot'}
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function joinWeeklyLot(lotId) {
  const lot = DATA.weeklyAuction.lots.find(l => l.id === lotId);
  if (!lot) return;
  if (!lot.joinedByCurrentUser) {
    lot.joinedByCurrentUser = true;
    lot.committedBuyers += 1;
    renderRoute();
    showToast(`Joined Weekly Auction for ${lot.model}!`);
  }
}

function openWeeklyBidModal(lotId) {
  const lot = DATA.weeklyAuction.lots.find(l => l.id === lotId);
  if (!lot) return;
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Place Weekly Reverse Bid — ${lot.model}</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p class="text-sm text-secondary mb-3">Current lowest weekly bid is <strong>${inr(lot.currentLowestBid)}</strong> by ${lot.leadingDealer}. Beat it to take the lead!</p>
    <form onsubmit="submitWeeklyBid(event, '${lot.id}')">
      <div class="mb-3">
        <label class="field-label">Your Binding On-Road Bid (₹)</label>
        <input id="wa-bid-price" class="input" type="number" required max="${lot.currentLowestBid - 1000}" value="${lot.currentLowestBid - 10000}" />
      </div>
      <div class="mb-4">
        <label class="field-label">Included Weekly Perks</label>
        <input id="wa-bid-perks" class="input" required value="${lot.perks}" />
      </div>
      <div class="flex justify-between gap-2">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-emerald">Submit Weekly Bid</button>
      </div>
    </form>
  `);
}

function submitWeeklyBid(e, lotId) {
  e.preventDefault();
  const lot = DATA.weeklyAuction.lots.find(l => l.id === lotId);
  const price = Number(document.getElementById('wa-bid-price').value);
  const perks = document.getElementById('wa-bid-perks').value.trim();
  if (!lot || !price) return;
  const dealerName = state.currentRole === 'dealer' ? 'Garve Tata Motors' : 'Admin Test Dealership';
  lot.currentLowestBid = price;
  lot.leadingDealer = dealerName;
  lot.perks = perks;
  lot.bids.unshift({ dealer: dealerName, price, time: 'Just now' });
  closeModal();
  renderRoute();
  showToast(`New lowest weekly bid ${inr(price)} placed for ${lot.model}!`);
}

function awardWeeklyLot(lotId) {
  const lot = DATA.weeklyAuction.lots.find(l => l.id === lotId);
  if (!lot) return;
  lot.status = 'Awarded';
  renderRoute();
  showToast(`Awarded Weekly Auction lot (${lot.model}) to ${lot.leadingDealer}!`);
}

function openNewWeeklyLotModal() {
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Schedule New Weekly Auction Lot</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <form onsubmit="createWeeklyLot(event)">
      <div class="mb-3">
        <label class="field-label">Car Model</label>
        <input id="wa-new-model" class="input" required placeholder="e.g. Kia Seltos HTX" />
      </div>
      <div class="grid-2 mb-3">
        <div>
          <label class="field-label">Showroom Price (₹)</label>
          <input id="wa-new-showroom" class="input" type="number" required value="1540000" />
        </div>
        <div>
          <label class="field-label">Starting Bid Cap (₹)</label>
          <input id="wa-new-bid" class="input" type="number" required value="1475000" />
        </div>
      </div>
      <div class="flex justify-between gap-2">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Add to Weekly Auction</button>
      </div>
    </form>
  `);
}

function createWeeklyLot(e) {
  e.preventDefault();
  const model = document.getElementById('wa-new-model').value.trim();
  const showroomPrice = Number(document.getElementById('wa-new-showroom').value) || 1500000;
  const currentLowestBid = Number(document.getElementById('wa-new-bid').value) || 1450000;
  DATA.weeklyAuction.lots.unshift({
    id: 'wa-' + Date.now(),
    model,
    variant: 'Weekly Fleet Batch',
    zoneId: state.selectedZoneId,
    committedBuyers: 5,
    showroomPrice,
    currentLowestBid,
    leadingDealer: 'Authorized Zone Dealer',
    perks: 'Priority 7-Day Delivery + Free Accessories',
    status: 'Live Bidding',
    joinedByCurrentUser: false,
    bids: [{ dealer: 'Authorized Zone Dealer', price: currentLowestBid, time: 'Just now' }]
  });
  closeModal();
  renderRoute();
  showToast(`Added ${model} to Week #48 Auction!`);
}

// ---------------- DEALER PORTAL ----------------
function renderDealerOverview() {
  return `
    <div class="flex items-center justify-between flex-wrap gap-3 mb-5">
      <div>
        <span class="pill pill-emerald">Verified Partner • Garve Tata Motors</span>
        <h1 class="text-2xl font-bold mt-2">Dealer Bidding &amp; Fulfillment Portal</h1>
        <p class="text-sm text-secondary mt-1">Zone: Pune Western Suburbs (RTO MH-12) • Receive guaranteed bulk buyer cohorts with pre-verified tokens.</p>
      </div>
      <button class="btn btn-primary" onclick="navigate('dealer-rfqs')">Go to Live Pool RFQs →</button>
    </div>

    <div class="grid-4">
      <div class="card"><div class="text-xs text-muted">Active Zone RFQs</div><div class="font-display text-2xl font-bold mt-1 tabular">${DATA.pools.length}</div></div>
      <div class="card"><div class="text-xs text-muted">Leading Bids</div><div class="font-display text-2xl font-bold text-emerald mt-1 tabular">${DATA.dealerBids.filter(b => b.status === 'Leading Bid').length}</div></div>
      <div class="card"><div class="text-xs text-muted">Token-Verified Buyers</div><div class="font-display text-2xl font-bold text-primary mt-1 tabular">29</div></div>
      <div class="card"><div class="text-xs text-muted">Dealership Rating</div><div class="font-display text-2xl font-bold mt-1 tabular">⭐ 4.8</div></div>
    </div>

    <div class="card mt-5">
      <h3 class="text-lg font-bold mb-3">Recent Submitted Bulk Bids</h3>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Pool</th><th>Dealership</th><th>Fleet Discount</th><th>Waiver</th><th>SLA</th><th>Status</th></tr></thead>
          <tbody>
            ${DATA.dealerBids.map(b => `
              <tr>
                <td class="font-semibold">${getPool(b.poolId).model}</td>
                <td>${b.dealerName}</td>
                <td class="text-emerald font-bold tabular">${inr(b.fleetDiscount)}</td>
                <td class="tabular">${inr(b.waiver)}</td>
                <td>${b.deliveryDays} days</td>
                <td><span class="pill ${b.status === 'Leading Bid' ? 'pill-emerald' : 'pill-rose'}">${b.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDealerRfqs() {
  return `
    <h1 class="text-2xl font-bold mb-2">Live Regional Pool RFQs (MH-12)</h1>
    <p class="text-sm text-secondary mb-5">Bid on aggregated local demand. Winning bids lock the entire verified buyer cohort.</p>
    <div class="grid-2">
      ${DATA.pools.map(p => `
        <div class="card">
          <div class="flex justify-between items-center">
            <span class="pill ${p.type === 'segment' ? 'pill-emerald' : 'pill-navy'}">${p.type === 'segment' ? 'Segment Pool RFQ' : 'Model Pool RFQ'}</span>
            <span class="text-xs text-muted">⏱ Closes in ${p.closesIn}</span>
          </div>
          <h3 class="text-lg font-bold mt-2">${p.model}</h3>
          <p class="text-xs text-muted">${p.variant} • ${getZone(p.zoneId).zoneName}</p>
          <div class="grid-3 mt-4" style="gap: 10px;">
            <div class="card" style="padding:10px;"><div class="text-xs text-muted">Buyers</div><div class="font-bold tabular">${p.currentJoined}/${p.targetBuyers}</div></div>
            <div class="card" style="padding:10px;"><div class="text-xs text-muted">Current Best</div><div class="font-bold text-emerald tabular">${inr(p.winningBid.fleetDiscount)}</div></div>
            <div class="card" style="padding:10px;"><div class="text-xs text-muted">Delivery SLA</div><div class="font-bold">${p.winningBid.deliveryDays} days</div></div>
          </div>
          <button class="btn btn-primary w-full mt-4" onclick="openDealerBidModal('${p.id}')">Submit / Update Bulk Bid →</button>
        </div>
      `).join('')}
    </div>
  `;
}

function openDealerBidModal(poolId) {
  const p = getPool(poolId);
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-bold">Submit Bulk Bid — ${p.model}</h3>
      <button class="btn btn-ghost btn-sm" onclick="closeModal()">✕</button>
    </div>
    <form onsubmit="submitDealerBid(event, '${p.id}')">
      <div class="mb-3">
        <label class="field-label">Per-Car Fleet Discount (₹)</label>
        <input id="bid-discount" class="input" type="number" required value="${p.winningBid.fleetDiscount + 5000}" />
      </div>
      <div class="grid-2 mb-4">
        <div>
          <label class="field-label">Insurance/Accessory Waiver (₹)</label>
          <input id="bid-waiver" class="input" type="number" required value="${p.winningBid.waiverDiscount}" />
        </div>
        <div>
          <label class="field-label">Delivery SLA (Days)</label>
          <input id="bid-days" class="input" type="number" required value="${p.winningBid.deliveryDays}" />
        </div>
      </div>
      <div class="flex justify-between gap-2">
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-emerald">Submit Binding Bid</button>
      </div>
    </form>
  `);
}

function submitDealerBid(e, poolId) {
  e.preventDefault();
  const discount = Number(document.getElementById('bid-discount').value);
  const waiver = Number(document.getElementById('bid-waiver').value);
  const days = Number(document.getElementById('bid-days').value);
  const p = getPool(poolId);
  p.winningBid.fleetDiscount = discount;
  p.winningBid.waiverDiscount = waiver;
  p.winningBid.deliveryDays = days;
  DATA.dealerBids.unshift({
    id: 'bid-' + Date.now(),
    poolId,
    dealerName: 'Garve Tata Motors',
    zone: getZone(p.zoneId).zoneName,
    fleetDiscount: discount,
    waiver,
    deliveryDays: days,
    status: 'Leading Bid',
    submittedAt: 'Just now'
  });
  closeModal();
  renderRoute();
  showToast(`Submitted ${inr(discount)} fleet discount bid for ${p.model}`);
}

function renderDealerAllocations() {
  const p = getPool('pool-nexon');
  return `
    <h1 class="text-2xl font-bold mb-2">Won Cohort Allocations — ${p.model}</h1>
    <p class="text-sm text-secondary mb-4">All buyers below have locked ₹5,000 refundable tokens in escrow. Manage 40-point PDI &amp; delivery slots.</p>
    <div class="card">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Buyer</th><th>Area / Pincode</th><th>Escrow Token</th><th>Loan Pre-Approval</th><th>PDI Status</th><th>Action</th></tr></thead>
          <tbody>
            ${p.members.map(m => {
              const ready = !!state.pdiReady[m.name];
              return `
                <tr>
                  <td class="font-semibold">${m.name}</td>
                  <td>${m.area}</td>
                  <td><span class="pill pill-emerald">✓ ₹5,000 Locked</span></td>
                  <td><span class="pill ${m.loanPreApproved ? 'pill-navy' : 'pill-slate'}">${m.loanPreApproved ? 'Pre-Approved' : 'Cash / Self'}</span></td>
                  <td><span class="pill ${ready ? 'pill-emerald' : 'pill-amber'}">${ready ? '40-Pt PDI Passed' : 'PDI Scheduled'}</span></td>
                  <td><button class="btn btn-outline btn-sm" onclick="togglePdi('${m.name}')">${ready ? 'View Slot' : 'Mark PDI Ready'}</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function togglePdi(name) {
  state.pdiReady[name] = true;
  renderRoute();
  showToast(`40-Point PDI marked ready for ${name}`);
}

function renderDealerProfile() {
  return `
    <h1 class="text-2xl font-bold mb-4">Showroom &amp; RTO Zone Profile</h1>
    <div class="card" style="max-width: 680px;">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-bold">Garve Tata Motors — Baner</h3>
          <p class="text-sm text-secondary mt-1">Mumbai-Bangalore Highway, Baner, Pune 411045</p>
        </div>
        <span class="pill pill-emerald">✓ KYC Verified</span>
      </div>
      <div class="grid-2 mt-4">
        <div class="card" style="padding:14px;"><div class="text-xs text-muted">Authorized Zone</div><div class="font-bold mt-1">Pune Western Suburbs (MH-12)</div></div>
        <div class="card" style="padding:14px;"><div class="text-xs text-muted">Fleet Desk Lead</div><div class="font-bold mt-1">Vikram Joshi • +91 98220 44110</div></div>
      </div>
    </div>
  `;
}

// ---------------- ADMIN PORTAL (ALL MODULES ACCESS) ----------------
function renderAdminOverview() {
  const totalEscrow = DATA.escrowLedger.reduce((acc, e) => acc + e.amount, 0);
  return `
    <div class="flex items-center justify-between flex-wrap gap-3 mb-5">
      <div>
        <span class="pill pill-amber">Super Admin • Full All-Module Access</span>
        <h1 class="text-2xl font-bold mt-2">CarPool Control Tower</h1>
        <p class="text-sm text-secondary mt-1">Manage geo-pools, municipal RTO zones, reverse auctions, escrow ledger, dealer KYC, and directly operate Buyer &amp; Dealer modules.</p>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-outline" onclick="navigate('buyer-discover')">Open Buyer Module</button>
        <button class="btn btn-primary" onclick="navigate('dealer-rfqs')">Open Dealer Module</button>
      </div>
    </div>

    <div class="grid-4">
      <div class="card"><div class="text-xs text-muted">Active Geo &amp; Segment Pools</div><div class="font-display text-2xl font-bold mt-1 tabular">${DATA.pools.length}</div></div>
      <div class="card"><div class="text-xs text-muted">Normal Users (Dream Cars)</div><div class="font-display text-2xl font-bold text-primary mt-1 tabular">${DATA.normalUsers.length}</div></div>
      <div class="card"><div class="text-xs text-muted">Nodal Escrow Held</div><div class="font-display text-2xl font-bold text-emerald mt-1 tabular">${inr(totalEscrow)}</div></div>
      <div class="card"><div class="text-xs text-muted">Verified Dealers</div><div class="font-display text-2xl font-bold mt-1 tabular">${DATA.dealers.filter(d => d.kyc === 'Verified').length} / ${DATA.dealers.length}</div></div>
    </div>

    <div class="card mt-5">
      <h3 class="text-lg font-bold mb-3">All Platform Modules (1-Click Access)</h3>
      <div class="grid-3">
        ${[
          { r: 'admin-pools', t: 'Geo-Pools & Segment Fallbacks', d: 'Manage model pools, discount tier steppers, and low-density segment pools.' },
          { r: 'admin-zones', t: 'Municipal Zones & RTOs', d: 'Aggregate pincodes into uniform dealer bidding & delivery clusters.' },
          { r: 'admin-bids', t: 'Reverse Auctions & Dealer Bids', d: 'Audit competing dealership fleet offers and award winning bids.' },
          { r: 'admin-escrow', t: 'Escrow & Loan Pre-Approvals', d: 'Monitor ₹5,000 refundable tokens and trigger instant refunds.' },
          { r: 'admin-users', t: 'Users & Dealership KYC', d: 'Approve pending dealership partners and oversee RBAC access.' },
          { r: 'buyer-location', t: 'Buyer Experience (Screens 1–5)', d: 'Inspect and test the full 5-screen car buyer journey end-to-end.' }
        ].map(m => `
          <div class="card card-hover" style="cursor:pointer;" onclick="navigate('${m.r}')">
            <div class="font-bold text-base text-primary">${m.t}</div>
            <p class="text-xs text-secondary mt-1">${m.d}</p>
            <div class="text-xs font-semibold mt-3">Open Module →</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderAdminPools() {
  return `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold">Geo-Pools &amp; Segment Fallbacks</h1>
        <p class="text-sm text-secondary">Configure model pools, low-density segment fallbacks, and inspect any pool in Buyer View.</p>
      </div>
      <button class="btn btn-primary" onclick="openStartPoolModal()">+ Create Pool</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Pool Name</th><th>Type</th><th>Zone</th><th>Progress</th><th>Max Discount</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${DATA.pools.map(p => `
              <tr>
                <td><div class="font-bold">${p.model}</div><div class="text-xs text-muted">${p.variant}</div></td>
                <td><span class="pill ${p.type === 'segment' ? 'pill-emerald' : 'pill-navy'}">${p.type === 'segment' ? 'Segment Fallback' : 'Model Pool'}</span></td>
                <td>${getZone(p.zoneId).zoneName}</td>
                <td class="tabular font-semibold">${p.currentJoined}/${p.targetBuyers}</td>
                <td class="text-emerald font-bold tabular">${inr(getMaxTierDiscount(p))}</td>
                <td><span class="pill pill-emerald">${p.status}</span></td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="openPool('${p.id}')">Inspect</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminZones() {
  return `
    <h1 class="text-2xl font-bold mb-2">Municipal Zones &amp; RTO Aggregation</h1>
    <p class="text-sm text-secondary mb-4">Group nearby pincodes into uniform RTO registration zones for dealer bidding.</p>
    <div class="grid-2">
      ${DATA.zones.map(z => `
        <div class="card">
          <div class="flex justify-between items-center">
            <span class="pill pill-navy">RTO ${z.rto}</span>
            <span class="pill pill-emerald">${z.dealersCount} Dealers</span>
          </div>
          <h3 class="text-lg font-bold mt-2">${z.city} — ${z.zoneName}</h3>
          <div class="text-xs text-muted mt-2">Pincodes: ${z.coveredPincodes.join(', ')}</div>
          <div class="text-sm mt-3">Avg. Savings: <strong class="text-emerald tabular">${inr(z.avgSavings)}</strong></div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderAdminBids() {
  return `
    <h1 class="text-2xl font-bold mb-2">Reverse Auctions &amp; Dealer Bids</h1>
    <p class="text-sm text-secondary mb-4">Compare competing dealer quotes and award the winning bulk allocation.</p>
    <div class="card">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Pool</th><th>Dealership</th><th>Fleet Discount</th><th>Waiver</th><th>Delivery</th><th>Status</th><th>Admin Action</th></tr></thead>
          <tbody>
            ${DATA.dealerBids.map(b => `
              <tr>
                <td class="font-semibold">${getPool(b.poolId).model}</td>
                <td>${b.dealerName}</td>
                <td class="text-emerald font-bold tabular">${inr(b.fleetDiscount)}</td>
                <td class="tabular">${inr(b.waiver)}</td>
                <td>${b.deliveryDays} days</td>
                <td><span class="pill ${b.status === 'Leading Bid' ? 'pill-emerald' : (b.status === 'Awarded' ? 'pill-navy' : 'pill-slate')}">${b.status}</span></td>
                <td><button class="btn btn-primary btn-sm" onclick="awardBid('${b.id}')">Award Bid</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function awardBid(bidId) {
  const b = DATA.dealerBids.find(x => x.id === bidId);
  if (b) {
    b.status = 'Awarded';
    renderRoute();
    showToast(`Awarded winning allocation to ${b.dealerName}`);
  }
}

function renderAdminEscrow() {
  return `
    <h1 class="text-2xl font-bold mb-2">Escrow Tokens &amp; Loan Pre-Approvals</h1>
    <p class="text-sm text-secondary mb-4">Audit ₹5,000 refundable deposits in nodal escrow and issue instant refunds if needed.</p>
    <div class="card">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Escrow ID</th><th>Buyer</th><th>Pool</th><th>Amount</th><th>Method</th><th>Loan Pre-Approval</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${DATA.escrowLedger.map(e => `
              <tr>
                <td class="font-bold">${e.id}</td>
                <td>${e.buyer}</td>
                <td>${e.pool}</td>
                <td class="tabular font-semibold">${inr(e.amount)}</td>
                <td>${e.method}</td>
                <td>${e.loanPreApproved}</td>
                <td><span class="pill ${e.status.includes('Refunded') ? 'pill-slate' : 'pill-emerald'}">${e.status}</span></td>
                <td><button class="btn btn-outline btn-sm" onclick="refundEscrow('${e.id}')">Issue Refund</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function refundEscrow(escId) {
  const row = DATA.escrowLedger.find(x => x.id === escId);
  if (row) {
    row.status = 'Refunded to Source';
    renderRoute();
    showToast(`Instant refund triggered for ${escId}`);
  }
}

function renderAdminUsers() {
  const q = (state.adminUserFilter || '').toLowerCase();
  const filteredUsers = DATA.normalUsers.filter(u =>
    !q || u.name.toLowerCase().includes(q) || u.dreamCar.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  );

  return `
    <h1 class="text-2xl font-bold mb-2">Normal Users (Dream Cars) &amp; Dealership KYC</h1>
    <p class="text-sm text-secondary mb-5">Track every normal user's chosen Dream Car to launch new geo-pools, and approve dealerships for regional bidding.</p>

    <div class="card mb-5">
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h3 class="text-lg font-bold">Normal Users &amp; Chosen Dream Cars (${filteredUsers.length})</h3>
          <p class="text-xs text-muted">Live list of buyers and the Dream Car each user selected</p>
        </div>
        <input class="input" style="max-width: 280px;" type="text" placeholder="Search user or dream car..." value="${state.adminUserFilter}" oninput="state.adminUserFilter=this.value; renderRoute();" />
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>User</th><th>Contact</th><th>Regional Zone</th><th>Chosen Dream Car</th><th>Budget</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead>
          <tbody>
            ${filteredUsers.map(u => {
              const matchedPool = DATA.pools.find(p => p.model.toLowerCase() === u.dreamCar.toLowerCase());
              return `
                <tr>
                  <td class="font-bold">${u.name}</td>
                  <td><div class="text-xs">${u.email}</div><div class="text-xs text-muted">${u.phone}</div></td>
                  <td>${getZone(u.zoneId).zoneName}</td>
                  <td>
                    <span class="pill pill-emerald">★ ${u.dreamCar}</span>
                    <div class="text-xs text-muted mt-1">${u.dreamVariant}</div>
                  </td>
                  <td class="tabular">${u.dreamBudget}</td>
                  <td><span class="pill pill-navy">${u.poolStatus}</span></td>
                  <td class="text-xs text-muted">${u.updatedAt}</td>
                  <td>
                    ${matchedPool
                      ? `<button class="btn btn-outline btn-sm" onclick="openPool('${matchedPool.id}')">Open Pool</button>`
                      : `<button class="btn btn-primary btn-sm" onclick="launchPoolFromDreamCar('${u.id}')">+ Launch Pool</button>`}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3 class="text-lg font-bold mb-3">Dealership Verification (RBAC)</h3>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Dealership</th><th>Zone</th><th>Brands</th><th>Rating</th><th>KYC Status</th><th>Action</th></tr></thead>
          <tbody>
            ${DATA.dealers.map(d => `
              <tr>
                <td class="font-bold">${d.name}</td>
                <td>${d.zone}</td>
                <td>${d.brands}</td>
                <td>⭐ ${d.rating}</td>
                <td><span class="pill ${d.kyc === 'Verified' ? 'pill-emerald' : 'pill-amber'}">${d.kyc}</span></td>
                <td>
                  ${d.kyc !== 'Verified'
                    ? `<button class="btn btn-emerald btn-sm" onclick="approveDealer('${d.id}')">Approve KYC</button>`
                    : `<span class="text-xs text-muted">Active</span>`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function launchPoolFromDreamCar(userId) {
  const u = DATA.normalUsers.find(x => x.id === userId);
  if (!u || u.dreamCar === 'Not Chosen Yet') return;
  const id = 'pool-' + Date.now();
  DATA.pools.unshift({
    id,
    type: 'model',
    brand: u.dreamCar.split(' ')[0] || 'Custom',
    model: u.dreamCar,
    variant: u.dreamVariant || 'Standard',
    segment: 'Mid-Size SUV',
    fuel: 'Petrol',
    budget: '12-18',
    zoneId: u.zoneId,
    showroomPrice: 1550000,
    currentJoined: 1,
    targetBuyers: 8,
    closesIn: '6d 23h 59m',
    tokenAmount: 5000,
    colorHex: '#1E3A8A',
    status: 'Active',
    tiers: [
      { minBuyers: 3, discount: 20000, label: 'Tier 1' },
      { minBuyers: 5, discount: 35000, label: 'Tier 2' },
      { minBuyers: 8, discount: 55000, label: 'Tier 3 (Max)' }
    ],
    members: [{ name: u.name, area: getZone(u.zoneId).zoneName, tokenPaid: false, loanPreApproved: false }],
    winningBid: {
      dealerName: 'Authorized Zone Dealership',
      branch: getZone(u.zoneId).zoneName,
      rating: 4.7,
      reviews: 320,
      fleetDiscount: 55000,
      waiverDiscount: 10000,
      deliveryDays: 10,
      fleetManager: 'Zone Fleet Desk',
      competingDealers: 3,
      perks: ['Priority Allocation', 'Zero Handling Fee']
    }
  });
  u.poolStatus = 'Pool Created (1/8)';
  saveNormalUsers();
  renderSidebar();
  renderRoute();
  showToast(`Launched new pool for ${u.name}'s Dream Car: ${u.dreamCar}`);
}

function approveDealer(dealerId) {
  const d = DATA.dealers.find(x => x.id === dealerId);
  if (d) {
    d.kyc = 'Verified';
    renderRoute();
    showToast(`${d.name} approved for regional bidding!`);
  }
}

// Init login screen default
selectLoginRole('buyer');
