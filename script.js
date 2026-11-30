/**
 * Bank of Abyssinia — Start, Renew & Grow III Campaign
 * Interactive Light-Mode Landing Page & Dynamic CRM Lead Engine
 */
(function () {
  'use strict';

  const $ = (sel) => document.querySelector(sel);

  // -------------------------------------------------------------
  // 1. City & Branch Network Data
  // -------------------------------------------------------------
  const CITIES_DATA = {
    "Addis Ababa": [
      "Legehar Main Branch",
      "Ras Branch",
      "Bole Medhanialem Branch",
      "Kazanchis Branch",
      "Piassa Branch",
      "Arat Kilo Branch",
      "Mexico Square Branch",
      "Megenagna Branch",
      "Sarbet Branch",
      "CMC Branch",
      "Gerji Branch",
      "22 Mazoria Branch",
      "Gotera Branch"
    ],
    "Hawassa": ["Hawassa Central Branch", "Tabor Branch", "Menhariya Branch"],
    "Adama": ["Adama Main Branch", "Posta Bet Branch", "Boku Branch"],
    "Bahir Dar": ["Tana Branch", "Belay Zeleke Branch", "Gish Abay Branch"],
    "Dire Dawa": ["Dire Dawa Main Branch", "Megala Branch", "Kezira Branch"],
    "Gondar": ["Fasil Branch", "Arada Branch", "Maraki Branch"],
    "Mekelle": ["Mekelle Main Branch", "Hawelti Branch", "Ayder Branch"],
    "Jimma": ["Abba Jifar Branch", "Hermata Branch", "Hanto Branch"],
    "Bishoftu": ["Bishoftu Main Branch", "Babogaya Branch"]
  };

  // -------------------------------------------------------------
  // 2. Exact Salesforce CRM Product Catalog (Section 4)
  // -------------------------------------------------------------
  const PRODUCT_CATALOG = {
    conv: {
      deposit: [
        { id: "Saving Accounts", name: "Saving Accounts", category: "Deposit Account" },
        { id: "Current Accounts", name: "Current Accounts", category: "Deposit Account" }
      ]
    },
    ifb: {
      deposit: [
        { id: "Interest-Free Saving Account", name: "Interest-Free Saving Account", category: "IFB Deposit Account" },
        { id: "Interest-Free Current Account", name: "Interest-Free Current Account", category: "IFB Deposit Account" }
      ]
    },
    foreignCurrency: [
      { id: "Foreign Currency Products", name: "Foreign Currency Products", category: "FCY Account / Diaspora" }
    ],
    digitalCardIndividual: [
      { id: "Mobile Banking", name: "Mobile Banking", category: "Digital Services" },
      { id: "ATM Card", name: "ATM Card", category: "Debit Card" },
      { id: "International Card", name: "International Card", category: "Visa / Mastercard" },
      { id: "USSD", name: "USSD (*815#)", category: "Feature Phone Banking" }
    ],
    businessMerchant: [
      {
        id: "Merchant QR",
        name: "Merchant QR",
        category: "Merchant Payments",
        helper: "Includes Digital SME Loan eligibility for qualified merchants"
      },
      { id: "POS", name: "POS", category: "Point of Sale Terminal" },
      { id: "Mobile Banking", name: "Mobile Banking", category: "Business Digital Banking" }
    ]
  };

  // -------------------------------------------------------------
  // 3. Application State
  // -------------------------------------------------------------
  const state = {
    theme: 'conv',               // 'conv' | 'ifb'
    wizardView: 'screen1',       // 'screen1' | 'screen2a' | 'form' | 'guide'
    hasAccount: null,            // 'yes' | 'no' | null
    existingChoice: null,        // 'option1' | 'option2' | null
    currentFlow: 'screen2b',     // 'screen2b' | 'screen2a_opt1' | 'screen2a_opt2'
    step: 1,                     // 1 | 2
    applicantCategory: 'Individual',
    locationType: 'Addis Ababa',
    selectedCity: 'Addis Ababa',
    selectedProducts: []
  };

  // -------------------------------------------------------------
  // 4. IFB 8-Point Star Mark & Header Toggle
  // -------------------------------------------------------------
  function initStarLogo() {
    const starEl = $('#star');
    if (!starEl) return;
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const r = i % 2 ? 17 : 46;
      pts.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1));
    }
    const innerPts = pts.map((s) => {
      const [x, y] = s.split(',').map(Number);
      return (x * 0.45).toFixed(1) + ',' + (y * 0.45).toFixed(1);
    });
    starEl.innerHTML =
      `<polygon points="${pts.join(' ')}" fill="#e7bd47"/>` +
      `<polygon points="${innerPts.join(' ')}" fill="#07533d"/>`;
  }

  const tog = $('#tog');
  const ind = tog ? tog.querySelector('.ind') : null;

  function placeToggleIndicator() {
    if (!tog || !ind) return;
    const activeBtn = tog.querySelector('button.on');
    if (!activeBtn) return;
    ind.style.left = activeBtn.offsetLeft + 'px';
    ind.style.width = activeBtn.offsetWidth + 'px';
  }

  function setTheme(theme) {
    state.theme = theme;
    document.body.dataset.theme = theme;
    if (tog) {
      tog.querySelectorAll('button').forEach((b) => {
        const isMatch = b.dataset.t === theme;
        b.classList.toggle('on', isMatch);
        b.setAttribute('aria-selected', String(isMatch));
      });
    }
    placeToggleIndicator();
    resetForm();
  }

  function initLangDropdown() {
    const lang = $('#lang');
    if (!lang) return;
    const btn = lang.querySelector('button');
    const lbl = $('#langLbl');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = lang.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    lang.querySelectorAll('.menu button').forEach((item) => {
      item.addEventListener('click', () => {
        lang.querySelectorAll('.menu button').forEach((x) => x.classList.remove('sel'));
        item.classList.add('sel');
        if (lbl) lbl.textContent = item.dataset.l;
        lang.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', () => {
      lang.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  // -------------------------------------------------------------
  // 5. Prize Structure Rendering (Conventional Only, Light Mode)
  // -------------------------------------------------------------
  let barUid = 0;
  function createGoldBarSVG(wt, sc) {
    const id = 'b' + barUid++;
    const F1 = [112, 118], F2 = [262, 118], B2 = [312, 78], B1 = [162, 78];
    const G1 = [88, 172], G2 = [282, 172], H2 = [334, 128];
    const P = (a) => a.join(',');
    const tx = B1[0], ty = B1[1];
    return `<svg viewBox="0 0 420 240" xmlns="http://www.w3.org/2000/svg" aria-label="${wt} g gold bar">
      <defs>
        <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6b8"/><stop offset=".35" stop-color="#f3d466"/><stop offset=".62" stop-color="#e2b23a"/><stop offset="1" stop-color="#f7dd7a"/></linearGradient>
        <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c94c"/><stop offset=".22" stop-color="#d9a22b"/><stop offset=".5" stop-color="#e9bd45"/><stop offset=".62" stop-color="#b9791a"/><stop offset="1" stop-color="#8a4f0b"/></linearGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8801c"/><stop offset=".5" stop-color="#8d5509"/><stop offset="1" stop-color="#5e3003"/></linearGradient>
        <linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}ref" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient>
        <filter id="${id}b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
        <clipPath id="${id}ct"><polygon points="${P(F1)} ${P(F2)} ${P(B2)} ${P(B1)}"/></clipPath>
        <clipPath id="${id}cf"><polygon points="${P(F1)} ${P(F2)} ${P(G2)} ${P(G1)}"/></clipPath>
      </defs>
      <g transform="translate(210 120) scale(${sc}) translate(-210 -120)">
        <polygon points="78,180 296,180 350,136 154,136" fill="#7a5200" opacity=".28" filter="url(#${id}b)"/>
        <polygon points="${P(F2)} ${P(B2)} ${P(H2)} ${P(G2)}" fill="url(#${id}s)"/>
        <polygon points="${P(F1)} ${P(F2)} ${P(G2)} ${P(G1)}" fill="url(#${id}f)"/>
        <g clip-path="url(#${id}cf)">
          <polygon points="${F1[0] - 30},124 ${F2[0] + 30},124 ${G2[0] + 30},138 ${G1[0] - 30},138" fill="#ffe9a0" opacity=".38"/>
          <polygon points="150,${F1[1]} 190,${F1[1]} 150,${G1[1]} 110,${G1[1]}" fill="url(#${id}ref)" opacity=".5"/>
        </g>
        <polygon points="${P(F1)} ${P(F2)} ${P(B2)} ${P(B1)}" fill="url(#${id}t)"/>
        <g clip-path="url(#${id}ct)">
          <polygon points="150,80 205,80 168,118 112,118" fill="url(#${id}sh)" opacity=".55"/>
          <polygon points="238,80 262,80 232,118 208,118" fill="#fff" opacity=".28"/>
          <g transform="matrix(1 0 -1.25 1 ${tx + 6} ${ty + 5})">
            <rect x="14" y="4" width="122" height="31" rx="2" fill="#c9972a" opacity=".22"/>
            <rect x="14" y="4" width="122" height="31" rx="2" fill="none" stroke="#9b6a12" stroke-opacity=".55" stroke-width="1"/>
            <g font-family="Inter,Arial,sans-serif" font-weight="800" text-anchor="middle">
              <text x="76" y="15.8" font-size="9" fill="#fff6c4" opacity=".9" letter-spacing="1.5">FINE GOLD</text>
              <text x="75.4" y="15" font-size="9" fill="#8a5a0a" letter-spacing="1.5">FINE GOLD</text>
              <text x="76" y="31.1" font-size="12.5" fill="#fff6c4" opacity=".9">${wt} g</text>
              <text x="75.4" y="30.4" font-size="12.5" fill="#7a4c06">${wt} g</text>
            </g>
            <text x="76" y="22.6" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="4.6" letter-spacing="1.2" fill="#8a5a0a">999.9 · BANK OF ABYSSINIA</text>
          </g>
        </g>
        <polyline points="${P(F1)} ${P(F2)} ${P(B2)}" fill="none" stroke="#fffbd0" stroke-width="1.6" stroke-linejoin="round" opacity=".95"/>
        <polyline points="${P(B1)} ${P(F1)} ${P(G1)}" fill="none" stroke="#fff3b0" stroke-width="1.2" opacity=".7"/>
        <line x1="${F2[0]}" y1="${F2[1]}" x2="${G2[0]}" y2="${G2[1]}" stroke="#7a4300" stroke-width="1.2" opacity=".7"/>
      </g>
    </svg>`;
  }

  function renderPrizes() {
    const bwEl = $('#bw');
    const gfEl = $('#gf');

    const bwItems = [
      {
        visual: '<img src="assets/prize-tv.png" alt="4K Smart TV Prize">',
        title: 'Smart TVs',
        desc: 'Upgrade your living room. Lucky winners are drawn every two weeks.'
      },
      {
        visual: '<img src="assets/prize-phone.png" alt="Smartphone Prize">',
        title: 'Mobile phones',
        desc: 'The latest smartphones go to our customers, drawn every two weeks.'
      },
      {
        visual: '<img src="assets/prize-giftcard.png" alt="Prepaid Gift Card Prize">',
        title: 'Prepaid gift cards',
        desc: 'Spend them your way. Winners are drawn every two weeks.'
      }
    ];

    if (bwEl) {
      bwEl.innerHTML = bwItems
        .map(
          (item, i) => `
          <article class="pc" data-draw-idx="${i}" data-pos="${i === 0 ? 'center' : i === 1 ? 'right' : 'left'}">
            <span class="draw-pill">WEEKLY DRAW</span>
            <div class="img">${item.visual}</div>
            <div class="tx">
              <small>DRAW 0${i + 1}</small>
              <h3>${item.title}</h3>
              <p>${item.desc}</p>
            </div>
          </article>`
        )
        .join('');
    }

    // Grand Finale: 2nd Prize (Left, 60g), 1st Prize (Center Prominent Dark+Gold+Galaxy, 100g), 3rd Prize (Right, 40g)
    const gfItems = [
      { wt: 60, rank: '2ND PRIZE', img: 'assets/60g gold bar.png', cls: '' },
      { wt: 100, rank: '1ST PRIZE', img: 'assets/100g gold bar.png', cls: 'first' },
      { wt: 40, rank: '3RD PRIZE', img: 'assets/40g Gold Bar.png', cls: '' }
    ];

    if (gfEl) {
      gfEl.innerHTML = gfItems
        .map(
          (g) => `
          <article class="gc ${g.cls}">
            ${g.cls === 'first' ? '<canvas class="galaxy card-galaxy" id="cardGalaxyCanvas"></canvas>' : ''}
            <div class="rank">${g.rank}</div>
            <img src="${g.img}" alt="${g.wt} g Bank of Abyssinia Fine Gold Bar" class="gold-bar-photo">
            <div class="w">${g.wt} g</div>
            <div class="u">Pure Gold</div>
          </article>`
        )
        .join('');
    }
  }

  // -------------------------------------------------------------
  // 5b. Bi-Weekly Draw Rotating Spotlight
  // -------------------------------------------------------------
  function initDrawRotation() {
    const bwEl = $('#bw');
    const dotsWrap = $('#drawDots');
    const prevBtn = $('#drawPrev');
    const nextBtn = $('#drawNext');
    if (!bwEl || !dotsWrap) return;

    const cards = [...bwEl.querySelectorAll('.pc')];
    const dots = [...dotsWrap.querySelectorAll('button')];
    if (!cards.length) return;

    let activeIdx = 0;
    let timer = null;

    function setSpotlight(idx, syncScroll = true) {
      activeIdx = (idx + cards.length) % cards.length;
      const leftIdx = (activeIdx - 1 + cards.length) % cards.length;
      const rightIdx = (activeIdx + 1) % cards.length;
      cards.forEach((c, i) => {
        if (i === activeIdx) c.setAttribute('data-pos', 'center');
        else if (i === leftIdx) c.setAttribute('data-pos', 'left');
        else if (i === rightIdx) c.setAttribute('data-pos', 'right');
      });
      dots.forEach((d, i) => d.classList.toggle('on', i === activeIdx));
      if (syncScroll && window.matchMedia('(max-width: 860px)').matches) {
        const card = cards[activeIdx];
        bwEl.scrollTo({ left: card.offsetLeft - (bwEl.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
      }
    }

    function startTimer() {
      stopTimer();
      if (window.matchMedia('(max-width: 860px)').matches) return;
      timer = setInterval(() => setSpotlight(activeIdx + 1), 3600);
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        setSpotlight(i);
        startTimer();
      });
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        setSpotlight(i);
        startTimer();
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        setSpotlight(activeIdx - 1);
        startTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        setSpotlight(activeIdx + 1);
        startTimer();
      });
    }

    bwEl.addEventListener('mouseenter', stopTimer);
    bwEl.addEventListener('mouseleave', startTimer);

    let swipeTimer = null;
    bwEl.addEventListener('scroll', () => {
      if (!window.matchMedia('(max-width: 860px)').matches) return;
      clearTimeout(swipeTimer);
      stopTimer();
      swipeTimer = setTimeout(() => {
        const center = bwEl.scrollLeft + bwEl.clientWidth / 2;
        const nearest = cards.reduce((best, card, i) => {
          const cardCenter = card.offsetLeft + card.clientWidth / 2;
          return Math.abs(cardCenter - center) < Math.abs(cards[best].offsetLeft + cards[best].clientWidth / 2 - center) ? i : best;
        }, 0);
        setSpotlight(nearest, false);
        startTimer();
      }, 120);
    }, { passive: true });

    setSpotlight(0);
    startTimer();
  }

  // -------------------------------------------------------------
  // 6. Hero & 100g Card Milky-Way / Space Dots & Lines Animation
  // -------------------------------------------------------------
  function runGalaxyCanvas(canvas, starCount, connectCount) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const particles = Array.from({ length: starCount }, (_, idx) => {
      const isNode = idx < connectCount;
      const tintPick = Math.random();
      const colorRgb = tintPick < 0.55
        ? '246, 216, 104'
        : tintPick < 0.8
          ? '255, 246, 225'
          : '190, 215, 255';
      return {
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * (isNode ? 0.00042 : 0.00022),
        vy: (Math.random() - 0.5) * (isNode ? 0.00042 : 0.00022),
        r: isNode ? Math.random() * 1.6 + 1.1 : Math.pow(Math.random(), 2) * 1.4 + 0.45,
        a: 0.25 + Math.random() * 0.65,
        isNode,
        colorRgb
      };
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame() {
      if (width && height && canvas.offsetParent) {
        ctx.clearRect(0, 0, width, height);

        // Soft diagonal milky-way golden haze
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(-0.42);
        const L = Math.hypot(width, height);
        const g = ctx.createLinearGradient(0, -height * 0.32, 0, height * 0.32);
        g.addColorStop(0, 'rgba(255, 214, 120, 0)');
        g.addColorStop(0.5, 'rgba(255, 214, 120, 0.075)');
        g.addColorStop(1, 'rgba(255, 214, 120, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(-L, -height * 0.32, L * 2, height * 0.64);
        ctx.restore();

        // Update & draw space stars and constellation lines
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > 1) p.vx *= -1;
          if (p.y < 0 || p.y > 1) p.vy *= -1;

          const px = p.x * width;
          const py = p.y * height;

          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.colorRgb}, ${p.a})`;
          ctx.fill();

          if (p.isNode) {
            for (let j = i + 1; j < connectCount; j++) {
              const p2 = particles[j];
              const dx = px - p2.x * width;
              const dy = py - p2.y * height;
              const dist = Math.hypot(dx, dy);
              if (dist < 135) {
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(p2.x * width, p2.y * height);
                ctx.strokeStyle = `rgba(241, 171, 21, ${(1 - dist / 135) * 0.22})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
              }
            }
          }
        }
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  function initHeroCanvas() {
    runGalaxyCanvas($('#heroCanvas'), 165, 42);
    runGalaxyCanvas($('#cardGalaxyCanvas'), 75, 16);
  }

  // -------------------------------------------------------------
  // 7. Dynamic Form Flow Controller (Screen 1 -> 2A / 2B)
  // -------------------------------------------------------------
  const screen1Gate = $('#screen1Gate');
  const cardAccountYes = $('#cardAccountYes');
  const cardAccountNo = $('#cardAccountNo');
  const existingChoiceBox = $('#existingChoiceBox');
  const existingOpt1 = $('#existingOpt1');
  const existingOpt2 = $('#existingOpt2');
  const inlineGuideCard = $('#inlineGuideCard');
  const formContainerCard = $('#formContainerCard');
  const activeFlowTag = $('#activeFlowTag');
  const formTitle = $('#formTitle');
  const formSubtitle = $('#formSubtitle');
  const productsGrid = $('#productsGrid');
  const smePromoCallout = $('#smePromoCallout');
  const productSelectionError = $('#productSelectionError');

  const crmLeadForm = $('#crmLeadForm');
  const step1Content = $('#step1Content');
  const step2Content = $('#step2Content');
  const progressFill = $('#progressFill');
  const stepCounter = $('#stepCounter');
  const fullNameInput = $('#fullName');
  const mobileInput = $('#mobileNumber');
  const emailInput = $('#emailAddress');
  const citySelect = $('#citySelect');
  const branchSelect = $('#branchSelect');
  const confirmationView = $('#confirmationView');
  const confirmTitle = $('#confirmTitle');
  const confirmMsgEn = $('#confirmMsgEn');
  const confirmLeadMeta = $('#confirmLeadMeta');

  function updateFlowUI() {
    // Wizard-style replacement: only ONE view is visible at a time
    screen1Gate.style.display = state.wizardView === 'screen1' ? 'block' : 'none';
    existingChoiceBox.style.display = state.wizardView === 'screen2a' ? 'block' : 'none';
    inlineGuideCard.style.display = state.wizardView === 'guide' ? 'block' : 'none';
    formContainerCard.style.display = state.wizardView === 'form' ? 'block' : 'none';

    cardAccountYes.classList.toggle('on', state.hasAccount === 'yes');
    cardAccountNo.classList.toggle('on', state.hasAccount === 'no');
    existingOpt1.classList.toggle('on', state.existingChoice === 'option1');
    existingOpt2.classList.toggle('on', state.existingChoice === 'option2');

    if (state.hasAccount === 'no') {
      state.currentFlow = 'screen2b';
      activeFlowTag.textContent = 'NEW CUSTOMER ACQUISITION';
      formTitle.textContent = 'To get started, fill the form below';
      formSubtitle.textContent =
        state.theme === 'conv'
          ? 'New customer onboarding for Bank of Abyssinia Conventional Banking'
          : 'New customer onboarding for AbyssiniAmeen Interest-Free Banking (IFB)';
    } else if (state.existingChoice === 'option1') {
      state.currentFlow = 'screen2a_opt1';
      activeFlowTag.textContent = 'EXISTING CUSTOMER CROSS-SELL';
      formTitle.textContent = 'Request Digital, ATM, or FCY Products';
      formSubtitle.textContent =
        'Add new digital, card, or foreign currency services to your existing BoA account.';
    } else if (state.existingChoice === 'option2') {
      state.currentFlow = 'screen2a_opt2';
    }

    renderProducts();
  }

  function populateCities() {
    citySelect.innerHTML = '';
    if (state.locationType === 'Addis Ababa') {
      const opt = document.createElement('option');
      opt.value = 'Addis Ababa';
      opt.textContent = 'Addis Ababa';
      citySelect.appendChild(opt);
      state.selectedCity = 'Addis Ababa';
    } else {
      const others = Object.keys(CITIES_DATA).filter((c) => c !== 'Addis Ababa');
      others.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        citySelect.appendChild(opt);
      });
      state.selectedCity = others[0];
    }
    populateBranches();
  }

  function populateBranches() {
    branchSelect.innerHTML = '<option value="">Select Branch Area...</option>';
    const branches = CITIES_DATA[state.selectedCity] || [];
    branches.forEach((b) => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      branchSelect.appendChild(opt);
    });
  }

  function renderProducts() {
    productsGrid.innerHTML = '';
    state.selectedProducts = [];
    productSelectionError.style.display = 'none';

    const list = [];

    // Deposit accounts ONLY on New Customer path (Screen 2B)
    if (state.currentFlow === 'screen2b') {
      list.push(...PRODUCT_CATALOG[state.theme].deposit);
    }

    // Foreign Currency on both New and Existing paths
    list.push(...PRODUCT_CATALOG.foreignCurrency);

    // Individual vs Business Products
    if (state.applicantCategory === 'Individual') {
      list.push(...PRODUCT_CATALOG.digitalCardIndividual);
      smePromoCallout.style.display = 'none';
    } else {
      list.push(...PRODUCT_CATALOG.businessMerchant);
      smePromoCallout.style.display = 'block';
    }

    list.forEach((prod) => {
      const card = document.createElement('div');
      card.className = 'product-checkbox-card';
      card.innerHTML = `
        <div class="custom-checkbox">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div>
          <div class="prod-name">${prod.name}</div>
          <div class="prod-cat">${prod.category}</div>
          ${prod.helper ? `<div class="prod-helper">${prod.helper}</div>` : ''}
        </div>
      `;
      card.addEventListener('click', () => {
        const idx = state.selectedProducts.indexOf(prod.id);
        if (idx > -1) {
          state.selectedProducts.splice(idx, 1);
          card.classList.remove('selected');
        } else {
          state.selectedProducts.push(prod.id);
          card.classList.add('selected');
          productSelectionError.style.display = 'none';
        }
      });
      productsGrid.appendChild(card);
    });
  }

  function validateStep1() {
    let valid = true;

    const nameVal = fullNameInput.value.trim();
    const nameGroup = fullNameInput.closest('.form-group');
    if (!nameVal || !/^[A-Za-z\u1200-\u137F\s]{2,60}$/.test(nameVal)) {
      nameGroup.classList.add('has-error');
      valid = false;
    } else {
      nameGroup.classList.remove('has-error');
    }

    const phoneVal = mobileInput.value.trim().replace(/\s+/g, '');
    const mobileGroup = mobileInput.closest('.form-group');
    if (!phoneVal || !/^(?:\+251|0)?(9\d{8}|7\d{8})$/.test(phoneVal)) {
      mobileGroup.classList.add('has-error');
      valid = false;
    } else {
      mobileGroup.classList.remove('has-error');
    }

    const emailVal = emailInput.value.trim();
    const emailGroup = emailInput.closest('.form-group');
    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailGroup.classList.add('has-error');
      valid = false;
    } else {
      emailGroup.classList.remove('has-error');
    }

    const branchGroup = branchSelect.closest('.form-group');
    if (!branchSelect.value) {
      branchGroup.classList.add('has-error');
      valid = false;
    } else {
      branchGroup.classList.remove('has-error');
    }

    return valid;
  }

  function goToStep2() {
    if (!validateStep1()) return;
    state.step = 2;
    step1Content.style.display = 'none';
    step2Content.style.display = 'block';
    formContainerCard.classList.add('products-step');
    progressFill.style.width = '100%';
    stepCounter.textContent = 'STEP 2 OF 2';
  }

  function goToStep1() {
    state.step = 1;
    step2Content.style.display = 'none';
    step1Content.style.display = 'block';
    formContainerCard.classList.remove('products-step');
    progressFill.style.width = '50%';
    stepCounter.textContent = 'STEP 1 OF 2';
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (state.selectedProducts.length === 0) {
      productSelectionError.style.display = 'block';
      return;
    }

    const payload = {
      bankingTheme: state.theme === 'conv' ? 'Conventional Banking' : 'Interest-Free Banking (AbyssiniAmeen)',
      leadType: state.currentFlow === 'screen2b' ? 'New Customer (Screen 2B)' : 'Existing Customer Cross-Sell (Screen 2A Option 1)',
      applicantCategory: state.applicantCategory,
      fullName: fullNameInput.value.trim(),
      mobileNumber: mobileInput.value.trim(),
      email: emailInput.value.trim() || 'N/A',
      city: citySelect.value,
      branch: branchSelect.value,
      productsOfInterest: state.selectedProducts
    };

    console.log('[Salesforce CRM Lead Payload]', payload);

    // Section 3.3 Confirmation Message (English only)
    confirmTitle.textContent = 'Request received';
    confirmMsgEn.textContent =
      state.theme === 'conv'
        ? 'Thank you for choosing Bank of Abyssinia! We have received your request to participate in our “Gold for Our Gold Customers” campaign. Our team will contact you shortly.'
        : 'Thank you for choosing Bank of Abyssinia! We have successfully received your request. Our team will contact you shortly.';
    const confirmNoticeEn = $('#confirmNoticeEn');
    if (confirmNoticeEn) {
      confirmNoticeEn.textContent =
        state.theme === 'conv'
          ? 'You will receive an SMS confirmation with a link to review and sign your request.'
          : 'You will receive an SMS with a link to review and sign your request.';
    }

    confirmLeadMeta.innerHTML = `
      <div><strong>Name</strong><span>${payload.fullName}</span></div>
      <div><strong>Mobile</strong><span>${payload.mobileNumber}</span></div>
      <div><strong>Branch</strong><span>${payload.branch}, ${payload.city}</span></div>
      <div><strong>Products</strong><span>${payload.productsOfInterest.join(', ')}</span></div>
    `;

    formContainerCard.style.display = 'none';
    confirmationView.style.display = 'grid';
  }

  function resetForm() {
    crmLeadForm.reset();
    state.applicantCategory = 'Individual';
    state.locationType = 'Addis Ababa';
    $('#labelCatIndividual').classList.add('active');
    $('#labelCatBusiness').classList.remove('active');
    $('#labelLocAddis').classList.add('active');
    $('#labelLocOther').classList.remove('active');
    populateCities();
    goToStep1();
    confirmationView.style.display = 'none';
    formContainerCard.style.display = 'block';
    crmLeadForm.style.display = 'block';
    state.wizardView = 'screen1';
    state.hasAccount = null;
    state.existingChoice = null;
    updateFlowUI();
  }

  // -------------------------------------------------------------
  // 8. Event Bindings & Init
  // -------------------------------------------------------------
  function bindEvents() {
    if (tog) {
      tog.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (b) setTheme(b.dataset.t);
      });
    }
    window.addEventListener('resize', placeToggleIndicator);

    cardAccountYes.addEventListener('click', () => {
      state.hasAccount = 'yes';
      if (state.theme === 'ifb') {
        // IFB has no Option 2 (Campaign Rewards), go directly to Cross-Sell Form
        state.existingChoice = 'option1';
        state.wizardView = 'form';
        goToStep1();
        confirmationView.style.display = 'none';
        crmLeadForm.style.display = 'block';
      } else {
        state.existingChoice = null;
        state.wizardView = 'screen2a';
      }
      updateFlowUI();
    });

    cardAccountNo.addEventListener('click', () => {
      state.hasAccount = 'no';
      state.existingChoice = null;
      state.wizardView = 'form';
      goToStep1();
      confirmationView.style.display = 'none';
      crmLeadForm.style.display = 'block';
      updateFlowUI();
    });

    existingOpt1.addEventListener('click', () => {
      state.existingChoice = 'option1';
      state.wizardView = 'form';
      goToStep1();
      confirmationView.style.display = 'none';
      crmLeadForm.style.display = 'block';
      updateFlowUI();
    });

    existingOpt2.addEventListener('click', () => {
      state.existingChoice = 'option2';
      state.wizardView = 'guide';
      updateFlowUI();
    });

    $('#btnBackFrom2A').addEventListener('click', () => {
      state.wizardView = 'screen1';
      updateFlowUI();
    });

    $('#btnBackFromGuide').addEventListener('click', () => {
      state.wizardView = 'screen2a';
      updateFlowUI();
    });

    $('#btnBackToPrevScreen').addEventListener('click', () => {
      if (state.hasAccount === 'yes' && state.theme === 'conv') {
        state.wizardView = 'screen2a';
      } else {
        state.wizardView = 'screen1';
      }
      updateFlowUI();
    });

    $('#btnSwitchToOpt1').addEventListener('click', () => {
      state.existingChoice = 'option1';
      state.wizardView = 'form';
      goToStep1();
      confirmationView.style.display = 'none';
      crmLeadForm.style.display = 'block';
      updateFlowUI();
    });

    document.querySelectorAll('input[name="applicantCategory"]').forEach((r) => {
      r.addEventListener('change', (e) => {
        state.applicantCategory = e.target.value;
        $('#labelCatIndividual').classList.toggle('active', state.applicantCategory === 'Individual');
        $('#labelCatBusiness').classList.toggle('active', state.applicantCategory === 'Business');
        renderProducts();
      });
    });

    document.querySelectorAll('input[name="locationType"]').forEach((r) => {
      r.addEventListener('change', (e) => {
        state.locationType = e.target.value;
        $('#labelLocAddis').classList.toggle('active', state.locationType === 'Addis Ababa');
        $('#labelLocOther').classList.toggle('active', state.locationType === 'Other Cities');
        populateCities();
      });
    });

    citySelect.addEventListener('change', (e) => {
      state.selectedCity = e.target.value;
      populateBranches();
    });

    $('#btnNextStep').addEventListener('click', goToStep2);
    $('#btnPrevStep').addEventListener('click', goToStep1);
    crmLeadForm.addEventListener('submit', handleFormSubmit);
    $('#btnResetForm').addEventListener('click', resetForm);

    [fullNameInput, mobileInput, emailInput, branchSelect].forEach((el) => {
      el.addEventListener('input', () => {
        const grp = el.closest('.form-group');
        if (grp) grp.classList.remove('has-error');
      });
    });
  }

  function initStickyHeader() {
    const header = $('header');
    if (!header) return;
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const activeHero = document.body.dataset.theme === 'ifb' ? $('.hero-i') : $('.hero-c');
      const heroBottom = activeHero ? activeHero.offsetTop + activeHero.offsetHeight : 640;

      if (y <= 80) {
        header.classList.remove('hd-hidden', 'hd-stuck');
      } else if (y < heroBottom - 80 && y > lastY) {
        // Scrolling down inside hero: hide smoothly upward
        header.classList.add('hd-hidden');
        header.classList.remove('hd-stuck');
      } else {
        // Past the hero or scrolling back up: slide smoothly downward and stick
        header.classList.remove('hd-hidden');
        header.classList.add('hd-stuck');
      }
      lastY = y;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init() {
    initStarLogo();
    initLangDropdown();
    initStickyHeader();
    placeToggleIndicator();
    if (document.fonts) document.fonts.ready.then(placeToggleIndicator);
    renderPrizes();
    initDrawRotation();
    initHeroCanvas();
    populateCities();
    updateFlowUI();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
