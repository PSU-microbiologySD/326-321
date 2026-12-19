/* ==========================================================================
   326-321 Food Microbiology and Safety System - Interactive & Preferences Engine
   ========================================================================== */

const FONT_SCALES = [14.5, 16, 18, 20]; // 90%, 100%, 112.5%, 125%

function getLang() {
  return localStorage.getItem('psu326_lang') || 'th';
}

document.addEventListener('DOMContentLoaded', () => {
  initPreferences();
  initMobileNav();
  initAccordions();
  initGrowthSimulator();
  initMicrobeExplorer();
  initHaccpStepper();
  initTdtCalculator();
  initFermentFilter();
  initLectureSchedule();
  initLabSchedule();
  initQuiz();
  initCourseChatbot();
});

/* 0. Preferences: Day/Night Mode, Template, Font Size, TH/EN Language */
function initPreferences() {
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const templateSel = document.getElementById('templateSelect');
  const langThBtn = document.getElementById('langThBtn');
  const langEnBtn = document.getElementById('langEnBtn');
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontResetBtn = document.getElementById('fontResetBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');

  // Snapshot original Thai DOM strings before any translation
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!el.dataset.thHtml) el.dataset.thHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    if (!el.dataset.thPlaceholder) el.dataset.thPlaceholder = el.getAttribute('placeholder') || '';
  });

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem('psu326_theme', theme);
    if (themeBtn) {
      const lang = getLang();
      if (theme === 'dark') {
        themeBtn.innerHTML = lang === 'en' ? '🌙 <span>Night</span>' : '🌙 <span>กลางคืน</span>';
        themeBtn.classList.add('active');
      } else {
        themeBtn.innerHTML = lang === 'en' ? '☀️ <span>Day</span>' : '☀️ <span>กลางวัน</span>';
        themeBtn.classList.remove('active');
      }
    }
  }

  function applyTemplate(tpl) {
    htmlEl.setAttribute('data-template', tpl);
    localStorage.setItem('psu326_template', tpl);
    if (templateSel) templateSel.value = tpl;
  }

  function applyFontIndex(idx) {
    const clamped = Math.max(0, Math.min(FONT_SCALES.length - 1, idx));
    htmlEl.style.fontSize = `${FONT_SCALES[clamped]}px`;
    localStorage.setItem('psu326_fontIdx', String(clamped));
    if (fontResetBtn) {
      const pct = Math.round((FONT_SCALES[clamped] / 16) * 100);
      fontResetBtn.textContent = `A (${pct}%)`;
    }
  }

  function applyLanguage(lang) {
    localStorage.setItem('psu326_lang', lang);
    htmlEl.setAttribute('lang', lang);
    const dict = window.I18N_EN || {};

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (lang === 'en' && dict[key]) {
        el.innerHTML = dict[key];
      } else if (el.dataset.thHtml !== undefined) {
        el.innerHTML = el.dataset.thHtml;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (lang === 'en' && dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      } else if (el.dataset.thPlaceholder !== undefined) {
        el.setAttribute('placeholder', el.dataset.thPlaceholder);
      }
    });

    if (langThBtn && langEnBtn) {
      langThBtn.classList.toggle('active', lang === 'th');
      langEnBtn.classList.toggle('active', lang === 'en');
    }

    // Update theme label in current language
    applyTheme(localStorage.getItem('psu326_theme') || 'light');
    window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  // Restore persisted state
  applyTemplate(localStorage.getItem('psu326_template') || 'bio-teal');
  applyFontIndex(parseInt(localStorage.getItem('psu326_fontIdx') || '1', 10));
  applyLanguage(localStorage.getItem('psu326_lang') || 'th');

  // Event listeners
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });
  }

  if (templateSel) {
    templateSel.addEventListener('change', (e) => applyTemplate(e.target.value));
  }

  if (langThBtn) langThBtn.addEventListener('click', () => applyLanguage('th'));
  if (langEnBtn) langEnBtn.addEventListener('click', () => applyLanguage('en'));

  if (fontDecBtn) {
    fontDecBtn.addEventListener('click', () => {
      const cur = parseInt(localStorage.getItem('psu326_fontIdx') || '1', 10);
      applyFontIndex(cur - 1);
    });
  }
  if (fontResetBtn) {
    fontResetBtn.addEventListener('click', () => applyFontIndex(1));
  }
  if (fontIncBtn) {
    fontIncBtn.addEventListener('click', () => {
      const cur = parseInt(localStorage.getItem('psu326_fontIdx') || '1', 10);
      applyFontIndex(cur + 1);
    });
  }
}

/* 1. Mobile Navigation */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

/* 2. ELO Accordions */
function initAccordions() {
  document.querySelectorAll('.accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      if (item) item.classList.toggle('open');
    });
  });
}

/* 3. Microbial Growth Simulator (microbiology.html) */
function initGrowthSimulator() {
  const tempInput = document.getElementById('simTemp');
  const phInput = document.getElementById('simPh');
  const awInput = document.getElementById('simAw');
  if (!tempInput || !phInput || !awInput) return;

  const tempVal = document.getElementById('simTempVal');
  const phVal = document.getElementById('simPhVal');
  const awVal = document.getElementById('simAwVal');
  const marker = document.getElementById('tempMarker');
  const zoneBadge = document.getElementById('simZoneBadge');
  const summaryTitle = document.getElementById('simSummaryTitle');
  const summaryText = document.getElementById('simSummaryText');
  const chipsEl = document.getElementById('simPathogenChips');
  const resultBox = document.getElementById('simResultBox');

  const pathogenLimits = [
    { name: 'Salmonella spp.', minT: 7, maxT: 49, minPh: 3.8, minAw: 0.94 },
    { name: 'Listeria monocytogenes', minT: -0.4, maxT: 45, minPh: 4.3, minAw: 0.92 },
    { name: 'Staphylococcus aureus (Toxin)', minT: 10, maxT: 46, minPh: 4.5, minAw: 0.86 },
    { name: 'Clostridium botulinum (Proteolytic)', minT: 10, maxT: 48, minPh: 4.6, minAw: 0.94 },
    { name: 'Bacillus cereus', minT: 4, maxT: 55, minPh: 4.9, minAw: 0.93 },
    { name: 'Vibrio parahaemolyticus', minT: 5, maxT: 43, minPh: 4.8, minAw: 0.94 },
    { name: 'Aspergillus / Penicillium (Molds)', minT: 0, maxT: 45, minPh: 2.5, minAw: 0.80 }
  ];

  function update() {
    const en = getLang() === 'en';
    const t = parseFloat(tempInput.value);
    const ph = parseFloat(phInput.value);
    const aw = parseFloat(awInput.value);

    tempVal.textContent = `${t} °C`;
    phVal.textContent = ph.toFixed(1);
    awVal.textContent = aw.toFixed(2);

    const pct = ((t - (-18)) / (75 - (-18))) * 100;
    marker.style.left = `${Math.max(2, Math.min(98, pct))}%`;

    resultBox.className = 'callout';
    if (t < 0) {
      zoneBadge.textContent = en ? 'Freezing Zone (< 0°C)' : 'โซนแช่เยือกแข็ง (< 0°C)';
      zoneBadge.className = 'badge badge-navy';
    } else if (t <= 4) {
      zoneBadge.textContent = en ? 'Chilling Zone (0–4°C)' : 'โซนแช่เย็น (0–4°C)';
      zoneBadge.className = 'badge badge-teal';
    } else if (t <= 60) {
      zoneBadge.textContent = 'Temperature Danger Zone (5–60°C)';
      zoneBadge.className = 'badge badge-rose';
      resultBox.classList.add('callout-danger');
    } else {
      zoneBadge.textContent = en ? 'Hot Holding / Thermal Kill (> 60°C)' : 'โซนความร้อน (> 60°C)';
      zoneBadge.className = 'badge badge-emerald';
    }

    const active = pathogenLimits.filter(
      (p) => t >= p.minT && t <= p.maxT && ph >= p.minPh && aw >= p.minAw
    );

    if (aw < 0.80) {
      summaryTitle.textContent = en ? 'Low-Moisture Condition (a_w < 0.80)' : 'สภาวะความชื้นต่ำมาก (Low-Moisture Food)';
      summaryText.textContent = en
        ? 'Most microorganisms cannot replicate at a_w < 0.80. However, Salmonella can survive long-term in dry foods with markedly increased thermal resistance.'
        : 'จุลินทรีย์ส่วนใหญ่ไม่สามารถแบ่งตัวได้ (a_w < 0.80) อย่างไรก็ตามเชื้อก่อโรคอย่าง Salmonella ยังสามารถอยู่รอดในสภาวะแห้งและทนความร้อนได้สูงขึ้น';
    } else if (ph <= 4.6) {
      summaryTitle.textContent = en ? 'High-Acid Condition (pH ≤ 4.6)' : 'อาหารกรดสูง (High-Acid Condition, pH ≤ 4.6)';
      summaryText.textContent = en
        ? 'Inhibits Clostridium botulinum spore germination and toxin production, though yeasts, molds, acid-tolerant bacteria, and acid-adapted E. coli O157:H7 remain concerns.'
        : 'ยับยั้งการงอกและสร้างสารพิษของ Clostridium botulinum ได้ แต่ยังต้องระวังยีสต์ รา และเชื้อก่อโรคที่รอดชีวิตในสภาวะกรด (เช่น E. coli O157:H7 ในน้ำผลไม้)';
    } else if (t >= 5 && t <= 60) {
      summaryTitle.textContent = en
        ? `High Risk: Rapid Microbial Growth (${active.length} target groups can grow)`
        : `ความเสี่ยงสูง: เชื้อเจริญได้ดี (${active.length} กลุ่มสามารถเพิ่มจำนวนได้)`;
      summaryText.textContent = en
        ? 'Temperature lies inside the Danger Zone with pH > 4.6 and high a_w. Strict time-temperature controls under GHP/HACCP are mandatory.'
        : 'อุณหภูมิอยู่ในช่วง Temperature Danger Zone ร่วมกับ pH > 4.6 และ a_w สูง ต้องควบคุมเวลา-อุณหภูมิอย่างเข้มงวดตามหลัก GHP/HACCP';
    } else if (t >= 0 && t < 5) {
      summaryTitle.textContent = en ? 'Chilled Storage: Watch for Psychrotrophs' : 'สภาวะแช่เย็น (Chilled Storage): ระวัง Psychrotrophs';
      summaryText.textContent = en
        ? 'Mesophiles are suppressed, but psychrotrophic Listeria monocytogenes and spoilage Pseudomonas spp. can still multiply slowly.'
        : 'ชะลอเชื้อ Mesophiles ได้ดี แต่ Listeria monocytogenes และแบคทีเรียก่อการเน่าเสียเช่น Pseudomonas ยังสามารถเจริญช้าๆ ได้';
    } else if (t < 0) {
      summaryTitle.textContent = en ? 'Frozen Storage: Growth Halted, Cells Survive' : 'สภาวะแช่เยือกแข็ง (Frozen): หยุดการเจริญแต่ไม่ฆ่าเชื้อทั้งหมด';
      summaryText.textContent = en
        ? 'Metabolism ceases, yet spores and many vegetative cells survive and resume growth upon thawing.'
        : 'จุลินทรีย์หยุดเมแทบอลิซึม แต่สปอร์และเซลล์ส่วนใหญ่ยังรอดชีวิตและกลับมาเจริญได้เมื่อละลาย (Thawing)';
    } else {
      summaryTitle.textContent = en ? 'Thermal Zone (> 60°C): Vegetative Cell Inactivation' : 'สภาวะความร้อน (> 60°C): ยับยั้งและทำลายเซลล์ปกติ';
      summaryText.textContent = en
        ? 'Vegetative pathogens are inactivated according to D/Z kinetics; however, preformed heat-stable toxins (S. aureus SE) and bacterial spores persist.'
        : 'เซลล์ Vegetative ของเชื้อก่อโรคถูกทำลายตามค่า D และ Z อย่างไรก็ตามสารพิษทนร้อนที่สร้างไว้ก่อนหน้า (เช่น SE ของ S. aureus) และสปอร์ยังคงอยู่ได้';
    }

    chipsEl.innerHTML = '';
    if (active.length === 0) {
      chipsEl.innerHTML = `<span class="badge badge-emerald">${en ? 'No target organisms replicate under these parameters' : 'ไม่มีเชื้อเป้าหมายในรายการที่แบ่งตัวได้ในสภาวะนี้'}</span>`;
    } else {
      active.forEach((p) => {
        const span = document.createElement('span');
        span.className = 'badge badge-rose';
        span.textContent = `${en ? 'Can grow' : 'เจริญได้'}: ${p.name}`;
        chipsEl.appendChild(span);
      });
    }
  }

  [tempInput, phInput, awInput].forEach((el) => el.addEventListener('input', update));
  window.addEventListener('langchange', update);
  update();
}

/* 4. Microbe Explorer (microbiology.html) */
function initMicrobeExplorer() {
  const grid = document.getElementById('microbeGrid');
  if (!grid) return;

  const microbes = [
    {
      name: 'Salmonella spp.',
      type: 'infection',
      badge: 'Infection • Gram-negative rod',
      lab: 'Lab 11',
      foods: 'เนื้อสัตว์ปีก ไข่ดิบ น้ำนมดิบ อาหารความชื้นต่ำ (เครื่องเทศ/ถั่ว)',
      foodsEn: 'Poultry, raw eggs, raw milk, low-moisture foods (spices, nuts)',
      limits: 'T: 7–49°C | min pH: 3.8 | min a_w: 0.94',
      media: 'Pre-enrichment (BPW) → RV / TT broth → XLD / HE / BS agar (H2S+ โคโลนีดำ)',
      mediaEn: 'Pre-enrichment (BPW) → RV / TT broth → XLD / HE / BS agar (black H2S+ colonies)'
    },
    {
      name: 'Escherichia coli O157:H7',
      type: 'infection',
      badge: 'Infection (STEC) • Gram-negative rod',
      lab: 'Lab 14 (IMS)',
      foods: 'เนื้อบดปรุงไม่สุก ผักสด น้ำผลไม้ไม่พาสเจอร์ไรส์ (ทนกรดได้ดี)',
      foodsEn: 'Undercooked ground beef, fresh produce, unpasteurized juice (acid tolerant)',
      limits: 'T: 7–46°C | min pH: 4.0 | min a_w: 0.95',
      media: 'Immunomagnetic Separation (IMS) + CT-SMAC agar (Sorbitol-negative โคโลนีใส), ยีน stx1/stx2',
      mediaEn: 'Immunomagnetic Separation (IMS) + CT-SMAC agar (colorless sorbitol-negative colonies), stx1/stx2'
    },
    {
      name: 'Listeria monocytogenes',
      type: 'infection',
      badge: 'Infection (Psychrotroph) • Gram-positive rod',
      lab: 'Lab 13',
      foods: 'อาหารพร้อมบริโภคแช่เย็น (RTE) นมพาสเจอร์ไรส์ปนเปื้อนซ้ำ เนื้อแปรรูป',
      foodsEn: 'Chilled RTE foods, post-pasteurization contaminated dairy, deli meats',
      limits: 'T: -0.4–45°C | min pH: 4.3 | min a_w: 0.92 (10% NaCl)',
      media: 'Fraser / UVM broth → PALCAM / Oxford agar (Esculin hydrolysis ดำ), CAMP test+, Tumbling motility',
      mediaEn: 'Fraser / UVM broth → PALCAM / Oxford agar (black esculin halo), CAMP+, tumbling motility'
    },
    {
      name: 'Vibrio parahaemolyticus & V. cholerae',
      type: 'infection',
      badge: 'Infection / Toxicoinfection • Gram-negative curved rod',
      lab: 'Lab 11',
      foods: 'อาหารทะเลดิบหรือลวกไม่สุก หอยนางรม กุ้ง ปู น้ำปนเปื้อน',
      foodsEn: 'Raw/undercooked seafood, oysters, shrimp, crab, contaminated water',
      limits: 'T: 5–43°C | min pH: 4.8 | Halophilic (NaCl required)',
      media: 'Alkaline Peptone Water (APW) → TCBS agar (V. cholerae เหลือง; V. parahaemolyticus เขียว), Kanagawa+',
      mediaEn: 'Alkaline Peptone Water (APW) → TCBS agar (yellow V. cholerae; green V. parahaemolyticus), Kanagawa+'
    },
    {
      name: 'Staphylococcus aureus',
      type: 'intoxication',
      badge: 'Intoxication (Heat-stable Enterotoxin) • Gram-positive cocci',
      lab: 'Lab 11',
      foods: 'อาหารที่ใช้มือสัมผัสมาก ข้าวปั้น สลัด ครีมคัสตาร์ด แฮม',
      foodsEn: 'Hand-manipulated foods, rice balls, salads, cream pastries, ham',
      limits: 'T: 7–48°C (Toxin ≥ 10°C) | min pH: 4.0 | min a_w: 0.83–0.86',
      media: 'Baird-Parker agar (โคโลนีดำมันวาว มีวงใส Lecithinase + วงขุ่น), Coagulase positive',
      mediaEn: 'Baird-Parker agar (jet-black glossy colonies with clear + opaque lecithinase zones), Coagulase+'
    },
    {
      name: 'Clostridium botulinum',
      type: 'intoxication',
      badge: 'Intoxication (Neurotoxin) • Gram-positive spore-forming anaerobe',
      lab: 'Lab 10 / 27',
      foods: 'อาหารกระป๋องกรดต่ำ (pH > 4.6) ที่ฆ่าเชื้อไม่พอ หน่อไม้ปี๊บ ปลาร้า/หมักไร้ออกซิเจน',
      foodsEn: 'Under-processed low-acid canned food (pH > 4.6), canned bamboo shoots, anaerobic fermented fish',
      limits: 'T: 10–48°C (Grp I) / 3.3°C (Grp II) | min pH: 4.6 | min a_w: 0.94',
      media: 'Cooked Meat Medium (CMM) ไร้ออกซิเจน, สปอร์ทนร้อน (12D target ที่ 121.1°C)',
      mediaEn: 'Anaerobic Cooked Meat Medium (CMM), heat-resistant spores (12D target at 121.1°C)'
    },
    {
      name: 'Bacillus cereus',
      type: 'toxicoinfection',
      badge: 'Intoxication (Emetic) & Toxicoinfection (Diarrheal)',
      lab: 'Lab 11',
      foods: 'ข้าวผัด/พาสต้าทิ้งไว้ที่อุณหภูมิห้อง (Emetic Cereulide ทนร้อน) ซุป เนื้อสัตว์ นมถั่วเหลือง',
      foodsEn: 'Temp-abused fried rice/pasta (heat-stable cereulide), soups, meats, soy milk',
      limits: 'T: 4–55°C | min pH: 4.9 | min a_w: 0.93',
      media: 'MYP agar (Mannitol negative โคโลนีชมพู + Lecithinase positive วงขุ่น)',
      mediaEn: 'MYP agar (pink mannitol-negative colonies + opaque lecithinase precipitation)'
    },
    {
      name: 'Coliforms & Escherichia coli (Indicator)',
      type: 'indicator',
      badge: 'Hygiene & Fecal Indicator • Gram-negative rod',
      lab: 'Lab 12',
      foods: 'น้ำดื่ม น้ำแข็ง น้ำนม อาหารพร้อมบริโภค พื้นผิวสัมผัสอาหาร (โรงช้าง ม.อ.)',
      foodsEn: 'Drinking water, ice, milk, RTE foods, food-contact surfaces (PSU Rong Chang survey)',
      limits: 'Lactose fermentation (Acid + Gas) at 35–37°C; Fecal coliforms at 44.5°C',
      media: 'LST → BGLB / EC broth (MPN), EMB agar (Green metallic sheen), IMViC (++--)',
      mediaEn: 'LST → BGLB / EC broth (MPN), EMB agar (green metallic sheen), IMViC (++--)'
    }
  ];

  const searchInput = document.getElementById('microbeSearch');
  const filterBtns = document.querySelectorAll('#microbeFilters button');
  let activeType = 'all';

  function render() {
    const en = getLang() === 'en';
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const filtered = microbes.filter((m) => {
      const matchType = activeType === 'all' || m.type === activeType;
      const haystack = `${m.name} ${m.foods} ${m.foodsEn} ${m.media} ${m.mediaEn} ${m.badge}`.toLowerCase();
      return matchType && (!q || haystack.includes(q));
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p style="margin:0; color:var(--text-muted);">${en ? 'No matching organisms found.' : 'ไม่พบเชื้อจุลินทรีย์ที่ตรงกับคำค้นหา'}</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (m) => `
      <div class="card card-accent-${m.type === 'indicator' ? 'teal' : m.type === 'intoxication' ? 'amber' : 'rose'}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
          <span class="badge badge-${m.type === 'indicator' ? 'teal' : m.type === 'intoxication' ? 'amber' : 'rose'}">${m.badge}</span>
          <span class="mono" style="font-size:0.78rem; color:var(--text-light);">${m.lab}</span>
        </div>
        <h4 style="font-size:1.05rem; margin-bottom:0.35rem;"><em>${m.name}</em></h4>
        <p style="font-size:0.86rem; color:var(--text-muted); margin-bottom:0.35rem;"><strong>${en ? 'High-risk foods' : 'อาหารเสี่ยง'}:</strong> ${en ? m.foodsEn : m.foods}</p>
        <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:0.35rem;"><strong>${en ? 'Growth limits' : 'ขีดจำกัดการเจริญ'}:</strong> <span class="mono">${m.limits}</span></p>
        <p style="font-size:0.84rem; color:var(--accent-main); margin-bottom:0;"><strong>${en ? 'Detection & Media' : 'การตรวจวิเคราะห์'}:</strong> ${en ? m.mediaEn : m.media}</p>
      </div>
    `
      )
      .join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeType = btn.dataset.filter;
      render();
    });
  });

  if (searchInput) searchInput.addEventListener('input', render);
  window.addEventListener('langchange', render);
  render();
}

/* 5. HACCP 7 Principles Stepper (safety-systems.html) */
function initHaccpStepper() {
  const nav = document.getElementById('haccpNav');
  const detailBox = document.getElementById('haccpDetailBox');
  if (!nav || !detailBox) return;

  let currentStep = '1';

  const steps = {
    1: {
      th: {
        title: 'หลักการที่ 1: การวิเคราะห์อันตราย (Conduct a Hazard Analysis)',
        desc: 'ระบุอันตรายทางชีวภาพ (B) เคมี (C) และกายภาพ (P) ในทุกขั้นตอนจากวัตถุดิบจนถึงผู้บริโภค ประเมินความรุนแรง (Severity) และโอกาสเกิด (Likelihood) พร้อมกำหนดมาตรการควบคุม',
        example: 'ตัวอย่างนมพาสเจอร์ไรส์: ขั้นตอนรับน้ำนมดิบมีอันตรายทางชีวภาพคือ Salmonella, L. monocytogenes, Coxiella burnetii และยาปฏิชีวนะตกค้าง (C)'
      },
      en: {
        title: 'Principle 1: Conduct a Hazard Analysis',
        desc: 'Identify biological (B), chemical (C), and physical (P) hazards across all steps from raw materials to consumption, evaluate severity and likelihood, and specify control measures.',
        example: 'Pasteurized Milk Example: Raw milk receiving poses biological hazards (Salmonella, L. monocytogenes, Coxiella burnetii) and chemical antibiotic residues.'
      }
    },
    2: {
      th: {
        title: 'หลักการที่ 2: การกำหนดจุดวิกฤตที่ต้องควบคุม (Determine CCPs)',
        desc: 'ใช้ Decision Tree พิจารณาขั้นตอนที่สามารถควบคุม ป้องกัน หรือขจัดอันตรายให้อยู่ในระดับปลอดภัย และไม่มีขั้นตอนถัดไปมาควบคุมแทนได้แล้ว',
        example: 'ตัวอย่างอาหารกระป๋องกรดต่ำ: ขั้นตอนการฆ่าเชื้อด้วยความร้อน (Retort Sterilization) และการตรวจตะเข็บกระป๋อง (Double Seam) เป็น CCP'
      },
      en: {
        title: 'Principle 2: Determine Critical Control Points (CCPs)',
        desc: 'Apply the Codex Decision Tree to locate steps where control is essential to prevent, eliminate, or reduce a food safety hazard to an acceptable level.',
        example: 'Low-Acid Canned Food Example: Thermal Retort Sterilization and Double Seam Integrity inspection function as critical CCPs.'
      }
    },
    3: {
      th: {
        title: 'หลักการที่ 3: การกำหนดค่าวิกฤต (Establish Critical Limits)',
        desc: 'กำหนดเกณฑ์ที่วัดผลได้ชัดเจนเพื่อแยกความแตกต่างระหว่างผลิตภัณฑ์ที่ปลอดภัยและไม่ปลอดภัย (เช่น อุณหภูมิ เวลา pH, a_w, ค่าคลอรีนอิสระ)',
        example: 'ตัวอย่าง HTST Pasteurization: อุณหภูมิไม่ต่ำกว่า 72°C เป็นเวลาอย่างน้อย 15 วินาที หรือ Retort ที่ 121.1°C ให้ได้ค่า F₀ ≥ 3.0 นาที'
      },
      en: {
        title: 'Principle 3: Establish Critical Limits',
        desc: 'Set measurable criteria separating acceptability from unacceptability (e.g., temperature, holding time, pH, a_w, free residual chlorine).',
        example: 'HTST Pasteurization Example: ≥ 72°C for ≥ 15 s; or Low-acid Retort sterilization at 121.1°C achieving F₀ ≥ 3.0 min.'
      }
    },
    4: {
      th: {
        title: 'หลักการที่ 4: การจัดทำระบบเฝ้าระวัง (Establish Monitoring Procedures)',
        desc: 'กำหนดวิธีการตรวจวัดจุด CCP (What, How, Frequency, Who) อย่างต่อเนื่องหรือเป็นระยะที่ทันท่วงที เพื่อตรวจจับก่อนค่าหลุดจากเกณฑ์วิกฤต',
        example: 'ตัวอย่าง: บันทึกกราฟอุณหภูมิและความดันของเครื่อง Retort แบบต่อเนื่องตลอดรอบการผลิต และตรวจวัด Flow rate ในท่อ Holding tube'
      },
      en: {
        title: 'Principle 4: Establish Monitoring Procedures',
        desc: 'Define scheduled observations or continuous measurements (What, How, Frequency, Who) at each CCP to detect any loss of control in real time.',
        example: 'Example: Continuous temperature/pressure chart recording throughout the retort cycle and calibrated flow-rate monitoring in the holding tube.'
      }
    },
    5: {
      th: {
        title: 'หลักการที่ 5: การกำหนดการแก้ไขเมื่อเบี่ยงเบน (Corrective Actions)',
        desc: 'กำหนดแนวทางปฏิบัติทันทีเมื่อผลการเฝ้าระวังเบี่ยงเบนจาก Critical Limit ทั้งการปรับกระบวนการให้กลับสู่ปกติ และการกักกัน/จัดการผลิตภัณฑ์ล็อตที่สงสัย',
        example: 'ตัวอย่าง: หากอุณหภูมิพาสเจอร์ไรส์ต่ำกว่า 72°C วาล์ว Flow Diversion Valve (FDV) ต้องดีดน้ำนมกลับเข้าถังสมดุลเพื่อฆ่าเชื้อใหม่ทันที'
      },
      en: {
        title: 'Principle 5: Establish Corrective Actions',
        desc: 'Specify immediate actions taken when monitoring indicates a deviation from a critical limit, including process restoration and affected product disposition.',
        example: 'Example: If pasteurization drops below 72°C, the Flow Diversion Valve (FDV) automatically diverts milk back to the balance tank for reprocessing.'
      }
    },
    6: {
      th: {
        title: 'หลักการที่ 6: การจัดทำขั้นตอนการทวนสอบ (Verification Procedures)',
        desc: 'ยืนยันว่าระบบ HACCP ทำงานได้อย่างมีประสิทธิภาพตามแผน เช่น การสอบเทียบเครื่องมือวัด (Calibration), การสุ่มตรวจจุลินทรีย์ในผลิตภัณฑ์สุดท้าย และการ Audit ระบบ',
        example: 'ตัวอย่าง: ทดสอบ Heat Penetration / Temperature Distribution ของหม้อนึ่งความดัน และสุ่มตรวจ Commercial sterility (incubation test) ในอาหารกระป๋อง'
      },
      en: {
        title: 'Principle 6: Establish Verification Procedures',
        desc: 'Apply methods, audits, instrument calibration, and end-product microbiological testing to verify that the HACCP system operates effectively.',
        example: 'Example: Retort heat-penetration/temperature distribution studies and commercial sterility incubation tests on canned batches.'
      }
    },
    7: {
      th: {
        title: 'หลักการที่ 7: การจัดทำระบบบันทึกและเอกสาร (Documentation & Records)',
        desc: 'จัดเก็บเอกสารแผน HACCP, ผลการวิเคราะห์อันตราย, บันทึกการเฝ้าระวัง CCP, บันทึกการแก้ไข และการทวนสอบ เพื่อการตรวจสอบย้อนกลับ (Traceability) และส่ง Lab 6–8',
        example: 'ตัวอย่าง: แฟ้มประวัติ Batch Record เชื่อมโยงรหัสล็อตวัตถุดิบ พารามิเตอร์ CCP และผลการปล่อยผ่าน (QA Release)'
      },
      en: {
        title: 'Principle 7: Establish Documentation & Record Keeping',
        desc: 'Maintain comprehensive HACCP plans, hazard analysis worksheets, CCP monitoring logs, corrective action records, and verification audits for traceability (Labs 6–8).',
        example: 'Example: Complete batch records linking raw material lot codes, CCP charts, and final QA release approval.'
      }
    }
  };

  function renderStep() {
    const lang = getLang();
    const s = steps[currentStep][lang];
    detailBox.innerHTML = `
      <div class="callout-title">${s.title}</div>
      <p style="font-size:0.92rem; margin-bottom:0.5rem;">${s.desc}</p>
      <p style="font-size:0.88rem; color:var(--accent-main); margin-bottom:0;"><strong>${lang === 'en' ? 'Application' : 'การประยุกต์ใช้'}:</strong> ${s.example}</p>
    `;
  }

  nav.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.querySelectorAll('.step-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentStep = btn.dataset.step;
      renderStep();
    });
  });

  window.addEventListener('langchange', renderStep);
  renderStep();
}

/* 6. Thermal Death Time (D, Z, F0) Calculator (safety-systems.html) */
function initTdtCalculator() {
  const dRefEl = document.getElementById('calcDref');
  const zEl = document.getElementById('calcZ');
  const tempEl = document.getElementById('calcTemp');
  const logEl = document.getElementById('calcLogRed');
  const resEl = document.getElementById('tdtResult');
  if (!dRefEl || !zEl || !tempEl || !logEl || !resEl) return;

  function calc() {
    const en = getLang() === 'en';
    const dRef = Math.max(0.001, parseFloat(dRefEl.value) || 0.21);
    const z = Math.max(1, parseFloat(zEl.value) || 10);
    const t = parseFloat(tempEl.value) || 121.1;
    const nD = Math.max(1, parseFloat(logEl.value) || 12);

    const dAtT = dRef * Math.pow(10, (121.1 - t) / z);
    const processTimeMin = dAtT * nD;
    const processTimeSec = processTimeMin * 60;
    const lethalRate = Math.pow(10, (t - 121.1) / z);
    const f0Achieved = processTimeMin * lethalRate;

    resEl.innerHTML = `
      <div class="callout-title">${en ? 'Thermal Process Kinetics Output' : 'ผลการคำนวณ Thermal Process Kinetics'}</div>
      <div class="grid-3" style="margin-top:0.5rem;">
        <div>
          <span style="font-size:0.8rem; color:var(--text-light);">${en ? `D-value at ${t.toFixed(1)} °C` : `ค่า D ที่ ${t.toFixed(1)} °C`}</span>
          <div class="mono" style="font-size:1.25rem; font-weight:700; color:var(--text-heading);">${dAtT < 0.01 ? dAtT.toExponential(2) : dAtT.toFixed(3)} ${en ? 'min' : 'นาที'}</div>
        </div>
        <div>
          <span style="font-size:0.8rem; color:var(--text-light);">${en ? `Process Time for ${nD}D Reduction` : `เวลาที่ใช้ลดเชื้อ ${nD}D (Thermal Death Time)`}</span>
          <div class="mono" style="font-size:1.25rem; font-weight:700; color:var(--accent-main);">${processTimeMin.toFixed(2)} ${en ? 'min' : 'นาที'} <small>(${processTimeSec.toFixed(1)} ${en ? 'sec' : 'วินาที'})</small></div>
        </div>
        <div>
          <span style="font-size:0.8rem; color:var(--text-light);">${en ? 'Equivalent Lethality (F₀ at 121.1°C)' : 'ค่าความรุนแรงเทียบเท่า (F₀ ที่ 121.1°C)'}</span>
          <div class="mono" style="font-size:1.25rem; font-weight:700; color:var(--emerald-safe);">${f0Achieved.toFixed(2)} ${en ? 'min' : 'นาที'}</div>
        </div>
      </div>
    `;
  }

  [dRefEl, zEl, tempEl, logEl].forEach((el) => el.addEventListener('input', calc));
  window.addEventListener('langchange', calc);
  calc();
}

/* 7. Fermented Foods Filter (fermentation.html) */
function initFermentFilter() {
  const bar = document.getElementById('fermentFilters');
  const items = document.querySelectorAll('.ferment-item');
  if (!bar || items.length === 0) return;

  bar.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      bar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.ferment;
      items.forEach((card) => {
        card.style.display = target === 'all' || card.dataset.type === target ? 'block' : 'none';
      });
    });
  });
}

/* 8. Lecture Schedule Table (schedule-lab.html) */
function initLectureSchedule() {
  const tbody = document.getElementById('lectureTableBody');
  const partFilter = document.getElementById('lecturePartFilter');
  const examFilter = document.getElementById('lectureExamFilter');
  if (!tbody) return;

  const lectures = [
    { hr: '1', date: 'อ. 17-11-69', time: '10.00-11.00', part: 'Part 1', topic: 'Introduction to Food microbiology', inst: 'ผศ.ดร.สาวิตรี', exam: 'none', note: 'บทนำรายวิชา', noteEn: 'Course Intro' },
    { hr: '2', date: 'อ. 17-11-69', time: '11.00-12.00', part: 'Part 1', topic: 'Important microorganisms in food', inst: 'ผศ.ดร.วิลานี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '3', date: 'พฤ. 19-11-69', time: '11.00-12.00', part: 'Part 1', topic: 'Sources of microorganisms in food', inst: 'ผศ.ดร.วิลานี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '4', date: 'ศ. 20-11-69', time: '10.00-11.00', part: 'Part 1', topic: 'Factors affecting the growth of microorganisms in food (1)', inst: 'ผศ.ดร.วิลานี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '5', date: 'อ. 24-11-69', time: '10.00-11.00', part: 'Part 1', topic: 'Factors affecting the growth of microorganisms in food (2)', inst: 'ผศ.ดร.วิลานี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '6', date: 'อ. 24-11-69', time: '11.00-12.00', part: 'Part 1', topic: 'Brainstorming Session 1: Microorganisms and foods (1%)', inst: 'ผศ.ดร.วิลานี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '7', date: 'พฤ. 26-11-69', time: '11.00-12.00', part: 'Part 2', topic: 'Biological, Chemical & Physical Hazards (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '8', date: 'ศ. 27-11-69', time: '11.00-12.00', part: 'Part 2', topic: 'Biological, Chemical & Physical Hazards (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '9', date: 'อ. 01-12-69', time: '10.00-11.00', part: 'Part 2', topic: 'Food safety: GHP (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '10', date: 'อ. 01-12-69', time: '11.00-12.00', part: 'Part 2', topic: 'Food safety: GHP (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '11*', date: 'พ. 02-12-69', time: '13.00-14.00', part: 'Part 2', topic: 'Food safety: HACCP (1) *เรียนชดในชั่วโมงปฏิบัติการ', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '12', date: 'พฤ. 03-12-69', time: '11.00-12.00', part: 'Part 2', topic: 'Food safety: HACCP (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '13', date: 'ศ. 04-12-69', time: '11.00-12.00', part: 'Part 2', topic: 'Food safety: HACCP (3)', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '14', date: 'อ. 08-12-69', time: '10.00-11.00', part: 'Part 2', topic: 'Food safety: Risk assessment', inst: 'รศ.ดร.พิมลศรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '15', date: 'อ. 08-12-69', time: '11.00-12.00', part: 'Part 2', topic: 'Shelf-life evaluation in food', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '16*', date: 'พ. 09-12-69', time: '13.00-14.00', part: 'Part 2', topic: 'Brainstorming Session 2: Food safety system (1%) *เรียนชดใน Lab', inst: 'ผศ.ดร.สาวิตรี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '17', date: 'ศ. 11-12-69', time: '11.00-12.00', part: 'Part 3', topic: 'General principle of food spoilage; Cereal & cereal products, sugars', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '18', date: 'อ. 15-12-69', time: '10.00-11.00', part: 'Part 3', topic: 'Spoilage of specific food groups: Vegetables and fruits', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '19', date: 'อ. 15-12-69', time: '11.00-12.00', part: 'Part 3', topic: 'Spoilage of meat and meat product, milk', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '20', date: 'พฤ. 17-12-69', time: '11.00-12.00', part: 'Part 3', topic: 'Spoilage of poultry, eggs, fish and seafood, canned food', inst: 'ผศ.ดร.สาวิตรี', exam: 'midterm', note: 'สอบกลางภาค', noteEn: 'Midterm' },
    { hr: '21', date: 'ศ. 18-12-69', time: '11.00-12.00', part: 'Part 3', topic: 'Brainstorming Session 3: Food spoilage (1%)', inst: 'ผศ.ดร.สาวิตรี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '22', date: 'อ. 22-12-69', time: '10.00-11.00', part: 'Part 4', topic: 'Microbial foodborne diseases (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '23', date: 'อ. 22-12-69', time: '11.00-12.00', part: 'Part 4', topic: 'Microbial foodborne diseases (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '24', date: 'พฤ. 24-12-69', time: '11.00-12.00', part: 'Part 4', topic: 'Microbial detection: sampling for microbial analysis (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '25', date: 'ศ. 25-12-69', time: '11.00-12.00', part: 'Part 4', topic: 'Microbial detection: sampling for microbial analysis (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '26', date: 'อ. 29-12-69', time: '10.00-11.00', part: 'Part 4', topic: 'Microbial detection: standard and recommended methods', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '27', date: 'อ. 29-12-69', time: '11.00-12.00', part: 'Part 4', topic: 'Microbial detection: rapid methods (1)', inst: 'รศ.ดร.พิมลศรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '28', date: 'อ. 05-01-70', time: '10.00-11.00', part: 'Part 4', topic: 'Microbial detection: rapid methods (2)', inst: 'รศ.ดร.พิมลศรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '29', date: 'อ. 05-01-70', time: '11.00-12.00', part: 'Part 4', topic: 'Brainstorming Session 4: Microbial foodborne diseases and detection (1%)', inst: 'รศ.ดร.พิมลศรี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '30', date: 'พฤ. 07-01-70', time: '11.00-12.00', part: 'Part 5', topic: 'Functional ingredients in food: prebiotics & probiotics (1)', inst: 'ผศ.ดร.วิลานี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '31', date: 'ศ. 08-01-70', time: '11.00-12.00', part: 'Part 5', topic: 'Functional ingredients in food: prebiotics & probiotics (2)', inst: 'ผศ.ดร.วิลานี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '32', date: 'อ. 19-01-70', time: '10.00-11.00', part: 'Part 5', topic: 'Application of microbial enzymes in food industry (1)', inst: 'ผศ.ดร.วิลานี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '33', date: 'อ. 19-01-70', time: '11.00-12.00', part: 'Part 5', topic: 'Application of microbial enzymes in food industry (2)', inst: 'ผศ.ดร.วิลานี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '34', date: 'พฤ. 21-01-70', time: '11.00-12.00', part: 'Part 5', topic: 'Brainstorming Session 5: Microbial products (1%)', inst: 'ผศ.ดร.วิลานี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '35', date: 'ศ. 22-01-70', time: '11.00-12.00', part: 'Part 6', topic: 'Introduction to control of microorganisms', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '36', date: 'อ. 26-01-70', time: '10.00-11.00', part: 'Part 6', topic: 'Control by heat', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '37', date: 'อ. 26-01-70', time: '11.00-12.00', part: 'Part 6', topic: 'Control by low temperature', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '38', date: 'พฤ. 28-01-70', time: '11.00-12.00', part: 'Part 6', topic: 'Control by irradiation', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '39', date: 'ศ. 29-01-70', time: '11.00-12.00', part: 'Part 6', topic: 'Control by drying', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '40', date: 'อ. 02-02-70', time: '10.00-11.00', part: 'Part 6', topic: 'Control by preservatives', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '41', date: 'อ. 02-02-70', time: '11.00-12.00', part: 'Part 6', topic: 'Control by a combination of methods (Hurdle concept)', inst: 'ผศ.ดร.สาวิตรี', exam: 'exam2', note: 'สอบครั้งที่ 2', noteEn: 'Exam 2' },
    { hr: '42', date: 'พฤ. 04-02-70', time: '11.00-12.00', part: 'Part 6', topic: 'Brainstorming Session 6: Control of microorganisms in food (1%)', inst: 'ผศ.ดร.สาวิตรี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' },
    { hr: '43', date: 'ศ. 05-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Sanitation in the food industry', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '44', date: 'อ. 09-02-70', time: '10.00-11.00', part: 'Part 7', topic: 'Relationship of microorganisms to sanitation (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '45', date: 'อ. 09-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Relationship of microorganisms to sanitation (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '46', date: 'พฤ. 11-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Water sanitation', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '47', date: 'ศ. 12-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Cleaning compound', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '48', date: 'อ. 16-02-70', time: '10.00-11.00', part: 'Part 7', topic: 'Sanitizer', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '49', date: 'อ. 16-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Sanitation equipment', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '50*', date: 'พ. 17-02-70', time: '13.00-14.00', part: 'Part 7', topic: 'Pest control *เรียนชดในชั่วโมงปฏิบัติการ', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '51', date: 'พฤ. 18-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Wastewater treatment system for food industry (1)', inst: 'รศ.ดร.อรมาศ', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '52', date: 'ศ. 19-02-70', time: '11.00-12.00', part: 'Part 7', topic: 'Wastewater treatment system for food industry (2)', inst: 'รศ.ดร.อรมาศ', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '53', date: 'อ. 23-02-70', time: '10.00-11.00', part: 'Part 7', topic: 'Brainstorming Session 7: Sanitation (1%)', inst: 'รศ.ดร.อรมาศ', exam: 'brainstorm', note: 'Active Learning 1% / ปลายภาค', noteEn: 'Active Learning / Final' },
    { hr: '54', date: 'อ. 23-02-70', time: '11.00-12.00', part: 'Part 8', topic: 'Principles and Role of microorganism in food fermentation', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '55', date: 'พฤ. 25-02-70', time: '11.00-12.00', part: 'Part 8', topic: 'Inoculum in fermented foods', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '56', date: 'ศ. 26-02-70', time: '11.00-12.00', part: 'Part 8', topic: 'Microbiology of fermented food production: Plant based (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '57', date: 'อ. 02-03-70', time: '10.00-11.00', part: 'Part 8', topic: 'Microbiology of fermented food production: Plant based (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '58', date: 'อ. 02-03-70', time: '11.00-12.00', part: 'Part 8', topic: 'Microbiology of fermented food production: Animal based (1)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '59', date: 'พฤ. 04-03-70', time: '11.00-12.00', part: 'Part 8', topic: 'Microbiology of fermented food production: Animal based (2)', inst: 'ผศ.ดร.สาวิตรี', exam: 'final', note: 'สอบปลายภาค', noteEn: 'Final' },
    { hr: '60', date: 'ศ. 05-03-70', time: '11.00-12.00', part: 'Part 8', topic: 'Brainstorming Session 8: Fermented foods (1%)', inst: 'ผศ.ดร.สาวิตรี', exam: 'brainstorm', note: 'Active Learning 1%', noteEn: 'Active Learning 1%' }
  ];

  function render() {
    const en = getLang() === 'en';
    const p = partFilter ? partFilter.value : 'all';
    const e = examFilter ? examFilter.value : 'all';
    const rows = lectures.filter((l) => (p === 'all' || l.part === p) && (e === 'all' || l.exam === e));

    tbody.innerHTML = rows
      .map(
        (l) => `
      <tr class="${l.exam === 'brainstorm' ? 'row-highlight' : ''}">
        <td class="mono"><strong>${l.hr}</strong></td>
        <td style="white-space:nowrap;">${l.date}</td>
        <td style="white-space:nowrap;">${l.time}</td>
        <td><span class="badge badge-navy">${l.part}</span></td>
        <td>${l.topic}</td>
        <td style="white-space:nowrap;">${l.inst}</td>
        <td><span class="badge badge-${l.exam === 'brainstorm' ? 'teal' : l.exam === 'midterm' ? 'amber' : l.exam === 'exam2' ? 'indigo' : 'emerald'}">${en ? l.noteEn : l.note}</span></td>
      </tr>
    `
      )
      .join('');
  }

  if (partFilter) partFilter.addEventListener('change', render);
  if (examFilter) examFilter.addEventListener('change', render);
  window.addEventListener('langchange', render);
  render();
}

/* 9. Laboratory Schedule Table (schedule-lab.html) */
function initLabSchedule() {
  const tbody = document.getElementById('labTableBody');
  const filterBar = document.getElementById('labFilters');
  if (!tbody) return;

  const labs = [
    { no: '1', date: '18-11-69', time: '13.00-17.00', title: 'Lab 1 บทนำสู่บทปฏิบัติการ', titleEn: 'Lab 1 Introduction to Food Microbiology Lab', cat: 'analysis', label: 'พื้นฐาน Lab', labelEn: 'Lab Intro', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '2', date: '24-11-69', time: '13.00-17.00', title: 'Lab 2 แบคทีเรีย รา และยีสต์ที่มีความสำคัญด้านอาหาร', titleEn: 'Lab 2 Food-Important Bacteria, Molds & Yeasts', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '3', date: '25-11-69', time: '13.00-17.00', title: 'Lab 3 การนับจำนวนจุลินทรีย์ทั้งหมดในอาหาร', titleEn: 'Lab 3 Total Plate Count in Foods', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '4', date: '01-12-69', time: '17.00-19.00', title: 'Lab 4 การจัดทำเอกสารระบบสุขลักษณะที่ดีในการผลิตอาหาร GHP (1)', titleEn: 'Lab 4 GHP Documentation Workshop (1)', cat: 'safety', label: 'GHP / HACCP', labelEn: 'GHP / HACCP', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '5*', date: '02-12-69', time: '14.00-18.00', title: 'Lab 5 การจัดทำเอกสารระบบสุขลักษณะที่ดีในการผลิตอาหาร GHP (2)', titleEn: 'Lab 5 GHP Documentation Workshop (2)', cat: 'safety', label: 'GHP / HACCP', labelEn: 'GHP / HACCP', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '6', date: '08-12-69', time: '13.00-17.00', title: 'Lab 6 การจัดทำเอกสารระบบ HACCP (1)', titleEn: 'Lab 6 HACCP Documentation Workshop (1)', cat: 'safety', label: 'GHP / HACCP', labelEn: 'GHP / HACCP', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '7*', date: '09-12-69', time: '14.00-18.00', title: 'Lab 7 การจัดทำเอกสารระบบ HACCP (2)', titleEn: 'Lab 7 HACCP Documentation Workshop (2)', cat: 'safety', label: 'GHP / HACCP', labelEn: 'GHP / HACCP', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '8', date: '15-12-69', time: '13.00-17.00', title: 'Lab 8 การจัดทำเอกสารระบบ HACCP (3) - Preparation document', titleEn: 'Lab 8 HACCP Documentation (3) - Preparation Document', cat: 'safety', label: 'GHP / HACCP', labelEn: 'GHP / HACCP', inst: 'ผศ.ดร.สาวิตรี' },
    { no: '9', date: '16-12-69', time: '13.00-17.00', title: 'Lab 9 จุลินทรีย์ที่เกี่ยวข้องกับการเน่าเสียของอาหาร', titleEn: 'Lab 9 Food Spoilage Microorganisms', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '10', date: '22-12-69', time: '13.00-17.00', title: 'Lab 10 จุลินทรีย์ในอาหารกระป๋อง', titleEn: 'Lab 10 Microorganisms in Canned Foods', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '11', date: '23-12-69', time: '13.00-17.00', title: 'Lab 11 แบคทีเรียก่อโรคติดต่อทางอาหาร (Bacillus cereus, S. aureus, Vibrio spp., Salmonella spp.)', titleEn: 'Lab 11 Foodborne Pathogens (B. cereus, S. aureus, Vibrio spp., Salmonella spp.)', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '12', date: '29-12-69', time: '13.00-17.00', title: 'Lab 12 จุลินทรีย์บ่งชี้สุขลักษณะของอาหาร E. coli และ Coliforms ควบ Lab 13 การตรวจวิเคราะห์คุณภาพน้ำนมและการวิเคราะห์หาเชื้อ Listeria monocytogenes', titleEn: 'Lab 12 Hygiene Indicators (E. coli & Coliforms) + Lab 13 Milk Quality & Listeria monocytogenes', cat: 'analysis', label: 'ตรวจวิเคราะห์เชื้อ', labelEn: 'Detection', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '13', date: '05-01-70', time: '13.00-17.00', title: 'Lab 14 การตรวจจุลินทรีย์ในอาหารแบบเร็ว พร้อมสาธิตการตรวจวิเคราะห์หาเชื้อ E. coli O157:H7 และวิธี Immunomagnetic separation', titleEn: 'Lab 14 Rapid Microbial Detection + E. coli O157:H7 & Immunomagnetic Separation Demo', cat: 'analysis', label: 'Rapid Method', labelEn: 'Rapid Method', inst: 'รศ.ดร.พิมลศรี / ผศ.ดร.สาวิตรี' },
    { no: '14', date: '06-01-70', time: '13.00-17.00', title: 'Lab 15 ผลของเครื่องเทศและสารกันเสียต่อจุลินทรีย์ในอาหาร', titleEn: 'Lab 15 Antimicrobial Effects of Spices & Preservatives', cat: 'safety', label: 'ควบคุมจุลินทรีย์', labelEn: 'Control', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '15', date: '19-01-70', time: '13.00-17.00', title: 'Lab 16 การสำรวจสภาพสุขาภิบาลร้านอาหาร (ศูนย์อาหารโรงช้าง ม.อ.)', titleEn: 'Lab 16 Food Sanitation Field Survey (PSU Rong Chang Food Court)', cat: 'field', label: 'ภาคสนาม', labelEn: 'Field Survey', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '16', date: '20-01-70', time: '13.00-17.00', title: 'Lab 18 ทัศนศึกษานอกสถานที่ (1) บริษัท แมนเอ โฟรสเซนฟูดส์ จำกัด', titleEn: 'Lab 18 Field Trip (1): Man A Frozen Foods Co., Ltd.', cat: 'field', label: 'ทัศนศึกษา', labelEn: 'Field Trip', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '17', date: '26-01-70', time: '13.00-17.00', title: 'Lab 17 การหาค่า TDT และค่า Z', titleEn: 'Lab 17 Determination of TDT and Z-value', cat: 'safety', label: 'ควบคุมจุลินทรีย์', labelEn: 'Thermal Kinetics', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '18', date: '27-01-70', time: '13.00-17.00', title: 'Lab 19 ผลิตภัณฑ์อาหารหมักจากจุลินทรีย์และการเตรียมกล้าเชื้อดั้งเดิม', titleEn: 'Lab 19 Fermented Food Products & Traditional Starter Preparation', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '19', date: '02-02-70', time: '13.00-17.00', title: 'Lab 20 ทัศนศึกษานอกสถานที่ (2) โรงงานซีอิ๊ว ตราดอกบัว', titleEn: 'Lab 20 Field Trip (2): Lotus Brand Soy Sauce Factory', cat: 'field', label: 'ทัศนศึกษา', labelEn: 'Field Trip', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '20', date: '03-02-70', time: '13.00-17.00', title: 'Lab 21 ผลิตภัณฑ์อาหารหมักจากธัญพืช: ไอศกรีมกะทิข้าวหมาก', titleEn: 'Lab 21 Cereal-Based Fermented Food: Coconut Milk Khao Mak Ice Cream', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '21', date: '09-02-70', time: '13.00-17.00', title: 'Lab 22 ผลิตภัณฑ์อาหารหมักจากผัก: กิมจิ', titleEn: 'Lab 22 Vegetable-Based Fermented Food: Kimchi', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '22', date: '10-02-70', time: '13.00-17.00', title: 'Lab 23 ผลิตภัณฑ์อาหารหมักจากธัญพืช: ขนมปังชิโอะปัง', titleEn: 'Lab 23 Cereal-Based Fermented Food: Shio Pan Bread', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'รศ.ดร.ณัฐวรรณ / ผศ.ดร.สาวิตรี' },
    { no: '23', date: '16-02-70', time: '13.00-17.00', title: 'Lab 24 ผลิตภัณฑ์อาหารหมักจากเนื้อสัตว์: ไส้กรอกเปรี้ยวจากอกไก่', titleEn: 'Lab 24 Meat-Based Fermented Food: Fermented Chicken Breast Sausage', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '24*', date: '17-02-70', time: '14.00-18.00', title: 'Lab 25 ผลิตภัณฑ์อาหารหมักจากนม: กรีกโยเกิร์ต', titleEn: 'Lab 25 Dairy-Based Fermented Food: Greek Yogurt', cat: 'ferment', label: 'อาหารหมัก', labelEn: 'Fermentation', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '25', date: '23-02-70', time: '13.00-17.00', title: 'Lab 26 การนำเสนอกรณีศึกษา GHP & HACCP: 1) Poultry, 2) Frozen seafood, 3) Dairy - Pasteurized', titleEn: 'Lab 26 GHP & HACCP Case Studies: 1) Poultry, 2) Frozen Seafood, 3) Pasteurized Dairy', cat: 'safety', label: 'Case Study', labelEn: 'Case Study', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '26', date: '24-02-70', time: '13.00-17.00', title: 'Lab 27 การนำเสนอกรณีศึกษา GHP & HACCP: 4) Dairy - UHT, 5) Low Acid Canned Food (pH > 4.6), 6) High Acid Canned Food (pH < 4.6)', titleEn: 'Lab 27 GHP & HACCP Case Studies: 4) UHT Dairy, 5) Low-Acid Canned Food (pH > 4.6), 6) High-Acid Canned Food (pH < 4.6)', cat: 'safety', label: 'Case Study', labelEn: 'Case Study', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '27', date: '02-03-70', time: '13.00-17.00', title: 'Lab 28 การนำเสนอกรณีศึกษา GHP & HACCP: 7) Ready to eat, 8) Low-moisture food (low a_w)', titleEn: 'Lab 28 GHP & HACCP Case Studies: 7) Ready-to-Eat, 8) Low-Moisture Food (low a_w)', cat: 'safety', label: 'Case Study', labelEn: 'Case Study', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' },
    { no: '28', date: '03-03-70', time: '13.00-17.00', title: 'Lab 29 การนำเสนอกรณีศึกษา GHP & HACCP: 9) Fruit & vegetable juice, 10) Soy milk', titleEn: 'Lab 29 GHP & HACCP Case Studies: 9) Fruit & Vegetable Juice, 10) Soy Milk', cat: 'safety', label: 'Case Study', labelEn: 'Case Study', inst: 'ผศ.ดร.สาวิตรี / ผศ.ดร.วิลานี' }
  ];

  let activeCat = 'all';

  function render() {
    const en = getLang() === 'en';
    const rows = labs.filter((l) => activeCat === 'all' || l.cat === activeCat);
    tbody.innerHTML = rows
      .map(
        (l) => `
      <tr class="${l.cat === 'field' ? 'row-highlight' : ''}">
        <td class="mono"><strong>${l.no}</strong></td>
        <td style="white-space:nowrap;">${l.date}</td>
        <td style="white-space:nowrap;">${l.time}</td>
        <td>${en ? l.titleEn : l.title}</td>
        <td><span class="badge badge-${l.cat === 'field' ? 'teal' : l.cat === 'ferment' ? 'emerald' : l.cat === 'safety' ? 'navy' : 'amber'}">${en ? l.labelEn : l.label}</span></td>
        <td>${l.inst}</td>
      </tr>
    `
      )
      .join('');
  }

  if (filterBar) {
    filterBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBar.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.dataset.lab;
        render();
      });
    });
  }

  window.addEventListener('langchange', render);
  render();
}

/* 10. Interactive Self-Assessment Quiz (schedule-lab.html) */
function initQuiz() {
  const container = document.getElementById('quizContainer');
  const submitBtn = document.getElementById('submitQuizBtn');
  const resetBtn = document.getElementById('resetQuizBtn');
  const scoreBadge = document.getElementById('quizScoreBadge');
  const resultText = document.getElementById('quizResultText');
  if (!container || !submitBtn) return;

  const questions = [
    {
      q: '1. เชื้อก่อโรคใดที่สามารถเจริญได้ในอาหารแช่เย็น (0–4°C) และมักตรวจคัดกรองในผลิตภัณฑ์พร้อมบริโภค (RTE) และน้ำนมพาสเจอร์ไรส์ (Lab 13)?',
      qEn: '1. Which pathogen can grow at refrigeration temperatures (0–4°C) and is routinely screened in RTE foods and pasteurized milk (Lab 13)?',
      options: ['Staphylococcus aureus', 'Listeria monocytogenes', 'Clostridium perfringens', 'Bacillus cereus'],
      optionsEn: ['Staphylococcus aureus', 'Listeria monocytogenes', 'Clostridium perfringens', 'Bacillus cereus'],
      ans: 1,
      explain: 'Listeria monocytogenes เป็น Psychrotroph ที่เจริญได้ตั้งแต่อุณหภูมิ -0.4°C ถึง 45°C จึงเป็นอันตรายสำคัญในผลิตภัณฑ์ RTE แช่เย็น',
      explainEn: 'Listeria monocytogenes is a psychrotroph capable of growing from -0.4°C to 45°C, making it a critical hazard in chilled RTE products.'
    },
    {
      q: '2. ค่า pH วิกฤตที่ใช้แบ่งอาหารกระป๋องกรดต่ำ (Low-acid) และกรดสูง (High-acid) เพื่อควบคุมการงอกสปอร์ของ Clostridium botulinum คือข้อใด?',
      qEn: '2. What critical pH threshold divides low-acid and high-acid canned foods to control Clostridium botulinum spore germination?',
      options: ['pH 3.5', 'pH 4.0', 'pH 4.6', 'pH 5.2'],
      optionsEn: ['pH 3.5', 'pH 4.0', 'pH 4.6', 'pH 5.2'],
      ans: 2,
      explain: 'สปอร์ของ C. botulinum ไม่สามารถงอกและสร้างสารพิษได้เมื่อ pH ≤ 4.6 ดังนั้นอาหารกระป๋องที่มี pH > 4.6 ต้องผ่านการฆ่าเชื้อระดับ 12D',
      explainEn: 'C. botulinum spores cannot germinate or produce neurotoxin at pH ≤ 4.6; low-acid canned foods (pH > 4.6) require a 12D commercial sterilization.'
    },
    {
      q: '3. การเน่าเสียของอาหารกระป๋องแบบ "Flat Sour" ที่กระป๋องไม่บวมแต่มีรสเปรี้ยวเกิดจากสปอร์ของเชื้อเทอร์โมฟิลิกชนิดใด?',
      qEn: '3. Which thermophilic spore-former causes "Flat Sour" spoilage in canned foods (souring without gas swelling)?',
      options: ['Geobacillus stearothermophilus', 'Desulfotomaculum nigrificans', 'Thermoanaerobacterium thermosaccharolyticum', 'Vibrio parahaemolyticus'],
      optionsEn: ['Geobacillus stearothermophilus', 'Desulfotomaculum nigrificans', 'Thermoanaerobacterium thermosaccharolyticum', 'Vibrio parahaemolyticus'],
      ans: 0,
      explain: 'Geobacillus stearothermophilus หมักคาร์โบไฮเดรตเกิดกรดโดยไม่เกิดแก๊ส (Flat sour) ส่วน Desulfotomaculum เกิด Sulfide stinker และ Thermoanaerobacterium ทำให้กระป๋องบวม',
      explainEn: 'Geobacillus stearothermophilus ferments carbohydrates to acid without gas, whereas Desulfotomaculum causes sulfide stinkers and Thermoanaerobacterium causes hard swells.'
    },
    {
      q: '4. เทคนิค Immunomagnetic Separation (IMS) ใน Lab 14 ใช้หลักการใดในการตรวจหาเชื้อ E. coli O157:H7?',
      qEn: '4. What is the working principle of Immunomagnetic Separation (IMS) used for E. coli O157:H7 detection in Lab 14?',
      options: ['ย้อมสีแกรมร่วมกับเอนไซม์ไลโซไซม์', 'ใช้เม็ดแม่เหล็กเคลือบแอนติบอดีจำเพาะจับเชื้อเป้าหมายออกจากแมทริกซ์อาหาร', 'กรองผ่านเมมเบรนขนาด 0.22 ไมโครเมตรแล้ววัดค่า OD', 'วัดการเรืองแสงของ ATP ด้วยเอนไซม์ Luciferase'],
      optionsEn: ['Gram staining combined with lysozyme digestion', 'Antibody-coated paramagnetic beads capturing target cells from food matrices', '0.22 µm membrane filtration followed by OD600 reading', 'ATP bioluminescence using luciferase'],
      ans: 1,
      explain: 'IMS ใช้ Paramagnetic beads ที่เคลือบแอนติบอดีจำเพาะต่อแอนติเจน O157 เพื่อแยกและเพิ่มความเข้มข้นของเชื้อเป้าหมายก่อนนำไปเพาะบน CT-SMAC หรือทำ PCR',
      explainEn: 'IMS uses anti-O157 antibody-coated magnetic beads to selectively capture and concentrate target cells prior to CT-SMAC plating or PCR.'
    },
    {
      q: '5. ในระบบ HACCP หลักการที่ 4 คือขั้นตอนใด?',
      qEn: '5. Which activity corresponds to Principle 4 of the HACCP system?',
      options: ['การวิเคราะห์อันตราย (Hazard analysis)', 'การกำหนดค่าวิกฤต (Critical limits)', 'การกำหนดระบบเฝ้าระวัง (Monitoring procedures)', 'การทวนสอบระบบ (Verification)'],
      optionsEn: ['Conduct a hazard analysis', 'Establish critical limits', 'Establish monitoring procedures', 'Establish verification procedures'],
      ans: 2,
      explain: 'หลักการทั้ง 7 ของ HACCP เรียงตามลำดับ: 1.วิเคราะห์อันตราย → 2.หา CCP → 3.กำหนดค่าวิกฤต → 4.เฝ้าระวัง → 5.แก้ไขเมื่อเบี่ยงเบน → 6.ทวนสอบ → 7.จัดทำเอกสาร',
      explainEn: 'The 7 HACCP principles follow: 1. Hazard analysis → 2. CCPs → 3. Critical limits → 4. Monitoring → 5. Corrective actions → 6. Verification → 7. Documentation.'
    },
    {
      q: '6. หากสปอร์แบคทีเรียมีค่า D₁₂₁.₁°C = 0.21 นาที การฆ่าเชื้อระดับ 12D ที่อุณหภูมิ 121.1°C ต้องใช้เวลาอย่างน้อยเท่าใด?',
      qEn: '6. If bacterial spores have D₁₂₁.₁°C = 0.21 min, what minimum holding time at 121.1°C achieves a 12D reduction?',
      options: ['1.26 นาที', '2.52 นาที', '5.04 นาที', '12.0 นาที'],
      optionsEn: ['1.26 min', '2.52 min', '5.04 min', '12.0 min'],
      ans: 1,
      explain: 't = 12 × D₁₂₁.₁°C = 12 × 0.21 = 2.52 นาที (ในทางปฏิบัติอุตสาหกรรมมักกำหนด F₀ ≥ 3.0 นาทีเพื่อความปลอดภัย)',
      explainEn: 't = 12 × D₁₂₁.₁°C = 12 × 0.21 = 2.52 min (industrial thermal processes commonly target F₀ ≥ 3.0 min).'
    },
    {
      q: '7. ข้อใดกล่าวถูกต้องเกี่ยวกับ Biofilm ในสุขาภิบาลโรงงานอาหาร (Part 7)?',
      qEn: '7. Which statement accurately describes microbial biofilms in food plant sanitation (Part 7)?',
      options: ['Biofilm คือชั้นโปรตีนที่ไม่มีจุลินทรีย์อาศัยอยู่', 'ใช้ Sanitizer เพียงอย่างเดียวโดยไม่ต้องล้าง (Cleaning) ก็สามารถกำจัด Biofilm ได้สมบูรณ์', 'จุลินทรีย์ใน EPS matrix ของ Biofilm มีความทนทานต่อสารฆ่าเชื้อสูงกว่าเซลล์อิสระ', 'Alkaline cleaner เหมาะสำหรับขจัดคราบหินปูนและแร่ธาตุเป็นหลัก'],
      optionsEn: ['Biofilms are sterile protein layers without microbes', 'Sanitizers alone completely eliminate biofilms without prior cleaning', 'Cells embedded in an EPS biofilm matrix exhibit higher resistance to sanitizers', 'Alkaline cleaners primarily remove inorganic mineral milkstone'],
      ans: 2,
      explain: 'EPS matrix ของ Biofilm ช่วยป้องกันการแพร่ของสารฆ่าเชื้อ จึงต้องทำความสะอาดขจัด Soil/Biofilm (Mechanical + Alkaline/Acid cleaning) ก่อนใช้ Sanitizer เสมอ',
      explainEn: 'The EPS matrix shields embedded cells from sanitizers; mechanical/chemical cleaning must precede sanitization.'
    },
    {
      q: '8. ระบบบำบัดน้ำเสียแบบไม่ใช้ออกซิเจน (Anaerobic treatment เช่น UASB) มีข้อดีหลักอย่างไรสำหรับน้ำเสียโรงงานอาหาร?',
      qEn: '8. What is the key advantage of anaerobic treatment (e.g., UASB) for food processing wastewater?',
      options: ['เหมาะกับน้ำเสียที่มีค่า BOD สูงมาก และได้ก๊าซชีวภาพ (CH₄) เป็นพลังงาน', 'ใช้กำจัดเฉพาะเศษโลหะและก้อนกรวด', 'ต้องเติมออกซิเจนปริมาณมหาศาลตลอดเวลา', 'ใช้แทนบ่อดักไขมันได้โดยไม่ต้องแยกไขมันออกก่อน'],
      optionsEn: ['Handles high-BOD effluent efficiently and generates methane biogas (CH₄)', 'Removes only heavy metals and grit', 'Requires continuous intensive aeration', 'Replaces grease traps without prior fat separation'],
      ans: 0,
      explain: 'น้ำเสียโรงงานอาหารมักมี BOD/COD สูง ระบบ Anaerobic (เช่น UASB) จึงช่วยลดภาระสารอินทรีย์ได้มาก ใช้พลังงานต่ำกว่า และผลิตก๊าซมีเทนได้',
      explainEn: 'High-strength food effluent is well suited to UASB anaerobic reactors, reducing high BOD loads with lower energy demand and producing biogas.'
    },
    {
      q: '9. สารใดจัดเป็น Prebiotic ที่ถูกเลือกหมักโดยจุลินทรีย์ที่มีประโยชน์ในลำไส้ใหญ่ (Part 5)?',
      qEn: '9. Which compound functions as a Prebiotic selectively utilized by beneficial colonic microbiota (Part 5)?',
      options: ['Lacticaseibacillus rhamnosus', 'Fructooligosaccharides (FOS) และ Inulin', 'Transglutaminase', 'Sodium benzoate'],
      optionsEn: ['Lacticaseibacillus rhamnosus', 'Fructooligosaccharides (FOS) and Inulin', 'Transglutaminase', 'Sodium benzoate'],
      ans: 1,
      explain: 'FOS, Inulin, GOS และ XOS เป็นคาร์โบไฮเดรตที่ไม่ถูกย่อยในลำไส้เล็กและทำหน้าที่เป็นสารตั้งต้นให้ Probiotics หมักเกิดกรดไขมันสายสั้น (SCFAs)',
      explainEn: 'FOS, Inulin, GOS, and XOS escape upper-GI digestion and are selectively fermented by commensals/probiotics into short-chain fatty acids (SCFAs).'
    },
    {
      q: '10. เอนไซม์ Microbial Rennet ที่ใช้จับลิ่มโปรตีนเคซีนในการผลิตเนยแข็งนิยมผลิตจากเชื้อราชนิดใด?',
      qEn: '10. Which fungus is widely used to produce microbial rennet for casein coagulation in cheesemaking?',
      options: ['Rhizomucor miehei', 'Aspergillus flavus', 'Saccharomyces cerevisiae', 'Leuconostoc mesenteroides'],
      optionsEn: ['Rhizomucor miehei', 'Aspergillus flavus', 'Saccharomyces cerevisiae', 'Leuconostoc mesenteroides'],
      ans: 0,
      explain: 'Rhizomucor miehei (และ R. pusillus) ผลิต Protease ที่มีความจำเพาะต่อพันธะ Phe105–Met106 ของ k-casein คล้าย Chymosin จากลูกวัว',
      explainEn: 'Rhizomucor miehei produces an aspartic protease that selectively cleaves the Phe105–Met106 bond of kappa-casein.'
    },
    {
      q: '11. ในการผลิตซีอิ๊ว (Lab 20) ขั้นตอนการทำ Koji อาศัยเอนไซม์จากจุลินทรีย์ชนิดใดเป็นหลัก?',
      qEn: '11. In soy sauce production (Lab 20), which microorganism drives the Koji solid-state fermentation stage?',
      options: ['Streptococcus thermophilus', 'Aspergillus oryzae / Aspergillus sojae', 'Clostridium botulinum', 'Pseudomonas aeruginosa'],
      optionsEn: ['Streptococcus thermophilus', 'Aspergillus oryzae / Aspergillus sojae', 'Clostridium botulinum', 'Pseudomonas aeruginosa'],
      ans: 1,
      explain: 'ขั้น Koji ใช้เชื้อรา Aspergillus oryzae หรือ A. sojae เจริญบนถั่วเหลืองนึ่งและข้าวสาลีคั่วเพื่อผลิต Protease และ Amylase ย่อยโปรตีนและแป้งก่อนเข้าสู่ขั้น Moromi',
      explainEn: 'Aspergillus oryzae / A. sojae secrete proteases and amylases during Koji fermentation prior to Moromi brine fermentation.'
    },
    {
      q: '12. ข้อใดอธิบายความสัมพันธ์แบบ Proto-cooperation ในกล้าเชื้อกรีกโยเกิร์ต (Lab 25) ได้ถูกต้อง?',
      qEn: '12. Which statement accurately describes the proto-cooperation in Greek yogurt starter cultures (Lab 25)?',
      options: ['S. thermophilus สร้างกรดแล็กติกเพียงอย่างเดียวโดยไม่ส่งผลต่อ L. bulgaricus', 'L. delbrueckii subsp. bulgaricus มี Protease ย่อยเคซีนให้เพปไทด์แก่ S. thermophilus ขณะที่ S. thermophilus สร้าง Formic acid และ CO₂ กระตุ้น L. bulgaricus', 'เชื้อทั้งสองแข่งขันกันจนเหลือเพียงสายพันธุ์เดียวตั้งแต่ชั่วโมงแรก', 'ใช้ยีสต์ Saccharomyces cerevisiae ร่วมกับรา Rhizopus'],
      optionsEn: ['S. thermophilus produces lactic acid alone without affecting L. bulgaricus', 'L. bulgaricus hydrolyzes casein into peptides for S. thermophilus, while S. thermophilus produces formic acid and CO₂ stimulating L. bulgaricus', 'Both strains compete until one dies off in hour 1', 'Saccharomyces cerevisiae is paired with Rhizopus molds'],
      ans: 1,
      explain: 'S. thermophilus และ L. delbrueckii subsp. bulgaricus ส่งเสริมการเจริญซึ่งกันและกัน ทำให้ผลิตกรดแล็กติกและสารให้กลิ่นรส (เช่น Acetaldehyde) ได้รวดเร็วกว่าการเพาะเลี้ยงเดี่ยว',
      explainEn: 'Their mutual stimulation accelerates acidification and flavor generation compared with single-strain cultures.'
    }
  ];

  const userAns = new Array(questions.length).fill(null);
  let submitted = false;

  function renderQuiz() {
    const en = getLang() === 'en';
    container.innerHTML = questions
      .map(
        (item, idx) => {
          const opts = en ? item.optionsEn : item.options;
          return `
      <div class="quiz-card" data-q="${idx}">
        <h4 style="font-size:0.98rem; margin-bottom:0.5rem;">${en ? item.qEn : item.q}</h4>
        <div class="quiz-options">
          ${opts
            .map((opt, oIdx) => {
              let cls = 'quiz-option';
              if (userAns[idx] === oIdx) cls += ' selected';
              if (submitted) {
                if (oIdx === item.ans) cls += ' correct';
                else if (userAns[idx] === oIdx) cls += ' wrong';
              }
              return `
            <button type="button" class="${cls}" data-q="${idx}" data-opt="${oIdx}">
              <span class="mono">${String.fromCharCode(65 + oIdx)}.</span>
              <span>${opt}</span>
            </button>
          `;
            })
            .join('')}
        </div>
        <div class="quiz-explain ${submitted ? 'show' : ''}" id="explain-${idx}">
          <strong>${en ? 'Explanation' : 'คำอธิบาย'}:</strong> ${en ? item.explainEn : item.explain}
        </div>
      </div>
    `;
        }
      )
      .join('');

    container.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qIdx = parseInt(btn.dataset.q, 10);
        const oIdx = parseInt(btn.dataset.opt, 10);
        userAns[qIdx] = oIdx;
        const card = btn.closest('.quiz-card');
        card.querySelectorAll('.quiz-option').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    updateScoreUI();
  }

  function updateScoreUI() {
    const en = getLang() === 'en';
    if (!submitted) {
      scoreBadge.textContent = en ? 'Not submitted' : 'ยังไม่ได้ตรวจคำตอบ';
      scoreBadge.className = 'badge badge-teal';
      resultText.textContent = '';
      submitBtn.textContent = en ? 'Check Answers & Explanations' : 'ตรวจคำตอบและดูเฉลย';
      if (resetBtn) resetBtn.textContent = en ? 'Reset Quiz' : 'ทำแบบทดสอบใหม่';
      return;
    }
    const score = questions.reduce((acc, q, i) => acc + (userAns[i] === q.ans ? 1 : 0), 0);
    const pct = Math.round((score / questions.length) * 100);
    scoreBadge.textContent = en ? `Score ${score}/${questions.length} (${pct}%)` : `คะแนน ${score}/${questions.length} (${pct}%)`;
    scoreBadge.className = `badge ${pct >= 80 ? 'badge-emerald' : pct >= 60 ? 'badge-teal' : 'badge-amber'}`;
    resultText.textContent = en
      ? `You scored ${score} out of ${questions.length} (${pct}%)`
      : `ได้คะแนน ${score} จาก ${questions.length} ข้อ (${pct}%)`;
  }

  submitBtn.addEventListener('click', () => {
    submitted = true;
    renderQuiz();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      submitted = false;
      userAns.fill(null);
      renderQuiz();
    });
  }

  window.addEventListener('langchange', renderQuiz);
  renderQuiz();
}

/* 11. Bottom-Right Course Q&A Chatbot (All Pages) */
function initCourseChatbot() {
  if (document.getElementById('courseChatbotRoot')) return;

  const root = document.createElement('div');
  root.id = 'courseChatbotRoot';
  root.className = 'chatbot-root';
  root.innerHTML = `
    <div class="chatbot-window" id="chatbotWindow" role="dialog" aria-label="Course Q&A Assistant">
      <div class="chatbot-header">
        <div>
          <div class="chatbot-title" id="chatbotTitle">ผู้ช่วยถาม-ตอบรายวิชา 326-321</div>
          <div class="chatbot-sub" id="chatbotSub">ผศ.ดร.สาวิตรี ดือราแม · ห้อง PR527</div>
        </div>
        <button type="button" class="chatbot-close" id="chatbotClose" aria-label="ปิดหน้าต่างแชท">✕</button>
      </div>
      <div class="chatbot-messages" id="chatbotMessages"></div>
      <div class="chatbot-chips" id="chatbotChips"></div>
      <form class="chatbot-form" id="chatbotForm">
        <input type="text" class="chatbot-input" id="chatbotInput" placeholder="พิมพ์คำถามเกี่ยวกับรายวิชา 326-321..." autocomplete="off">
        <button type="submit" class="chatbot-send" id="chatbotSend">ส่ง</button>
      </form>
    </div>
    <button type="button" class="chatbot-fab" id="chatbotFab" aria-expanded="false" aria-controls="chatbotWindow">
      <span class="chatbot-fab-dot" aria-hidden="true"></span>
      <span id="chatbotFabLabel">ถาม-ตอบรายวิชา</span>
    </button>
  `;
  document.body.appendChild(root);

  const fab = document.getElementById('chatbotFab');
  const fabLabel = document.getElementById('chatbotFabLabel');
  const win = document.getElementById('chatbotWindow');
  const closeBtn = document.getElementById('chatbotClose');
  const titleEl = document.getElementById('chatbotTitle');
  const subEl = document.getElementById('chatbotSub');
  const messagesEl = document.getElementById('chatbotMessages');
  const chipsEl = document.getElementById('chatbotChips');
  const form = document.getElementById('chatbotForm');
  const input = document.getElementById('chatbotInput');
  const sendBtn = document.getElementById('chatbotSend');

  const kb = [
    {
      keys: ['อาจารย์', 'ผู้สอน', 'สาวิตรี', 'ติดต่อ', 'ห้องพัก', 'pr527', 'email', 'อีเมล', 'เมล', 'ประสาน', 'instructor', 'contact', 'sawitree', 'office', 'room', 'วิลานี', 'พิมลศรี', 'อรมาศ', 'ณัฐวรรณ'],
      th: '<strong>อาจารย์ผู้ประสานรายวิชา:</strong> ผศ.ดร.สาวิตรี ดือราแม<br>สาขาวิทยาศาสตร์ชีวภาพ หลักสูตรจุลชีววิทยา คณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์<br><strong>ข้อมูลติดต่อ:</strong> ห้อง <strong>PR527</strong> · Email: <a href="mailto:sawitree.d@psu.ac.th">sawitree.d@psu.ac.th</a><br><strong>คณาจารย์ผู้ร่วมสอน:</strong> ผศ.ดร.วิลานี, รศ.ดร.พิมลศรี, รศ.ดร.อรมาศ, รศ.ดร.ณัฐวรรณ',
      en: '<strong>Course Coordinator:</strong> Asst. Prof. Dr. Sawitree Dueramae<br>Division of Biological Science, Microbiology Program, Faculty of Science, Prince of Songkla University<br><strong>Contact:</strong> Room <strong>PR527</strong> · Email: <a href="mailto:sawitree.d@psu.ac.th">sawitree.d@psu.ac.th</a><br><strong>Co-instructors:</strong> Asst. Prof. Dr. Wilanee, Assoc. Prof. Dr. Pimolsri, Assoc. Prof. Dr. Oramas, Assoc. Prof. Dr. Nattawan'
    },
    {
      keys: ['รหัสวิชา', 'หน่วยกิต', 'บังคับก่อน', 'prerequisite', 'เวลาเรียน', 'ห้องเรียน', 'วท.604', 'วท. 604', 'วท.621', 'วท. 621', 'talk lab', 'ตารางเรียน', 'credit', 'schedule', 'classroom'],
      th: '<strong>ชุดวิชา 326-321</strong> จุลชีววิทยาทางอาหารและระบบความปลอดภัย (6 หน่วยกิต 6(4-6-8), ภาค 2/2569)<br><strong>วิชาบังคับก่อน:</strong> 326-202 และ 327-202<br><strong>บรรยาย (ห้อง วท. 604):</strong> อังคาร 10.00–11.50 น., พฤหัสบดี 11.00–11.50 น., ศุกร์ 11.00–11.50 น.<br><strong>ปฏิบัติการ (อ., พ.):</strong> Talk Lab 13.00–13.50 น. (วท. 604) และ Lab 13.50–16.50 น. (วท. 621) · <a href="schedule-lab.html">ดูตาราง 60 ชม.</a>',
      en: '<strong>Course 326-321:</strong> Food Microbiology &amp; Safety System (6 Credits 6(4-6-8), Sem 2/2569)<br><strong>Prerequisites:</strong> 326-202 &amp; 327-202<br><strong>Lectures (Sci. 604):</strong> Tue 10.00–11.50, Thu 11.00–11.50, Fri 11.00–11.50<br><strong>Lab (Tue, Wed):</strong> Talk Lab 13.00–13.50 (Sci. 604), Lab 13.50–16.50 (Sci. 621) · <a href="schedule-lab.html">Full Schedule</a>'
    },
    {
      keys: ['สอบ', 'คะแนน', 'เกรด', 'วัดผล', 'ประเมิน', 'กลางภาค', 'ปลายภาค', 'นอกตาราง', 'brainstorm', 'case study', 'exam', 'midterm', 'final', 'grading', 'score', 'weight'],
      th: '<strong>สัดส่วนคะแนน (100%):</strong> ทฤษฎี 60% (3 ครั้ง), ปฏิบัติการ 15%, เข้าชั้นเรียน 3%, Active Learning 22% (Brainstorming 8 ครั้ง = 8% + Case Study GHP/HACCP = 14%)<br><strong>กำหนดสอบ:</strong> กลางภาค 9–17 ม.ค. 70 | นอกตาราง 27 ก.พ. 70 | ปลายภาค 14–25 มี.ค.<br><strong>เกณฑ์เกรด:</strong> A ≥ 80%, B+ 75–79, B 70–74, C+ 60–69, C 50–59, D+ 45–49, D 40–44, E &lt; 40% · <a href="index.html#assessment">รายละเอียด</a>',
      en: '<strong>Assessment (100%):</strong> Theory 60% (3 exams), Lab 15%, Attendance 3%, Active Learning 22% (8× Brainstorming 8% + GHP/HACCP Case Study 14%).<br><strong>Exams:</strong> Midterm 9–17 Jan 2570 | Exam 2: 27 Feb 2570 | Final: 14–25 Mar.<br><strong>Grades:</strong> A ≥ 80%, B+ 75–79, B 70–74, C+ 60–69, C 50–59, D+ 45–49, D 40–44, E &lt; 40% · <a href="index.html#assessment">View Details</a>'
    },
    {
      keys: ['haccp', 'ghp', 'gmp', 'ccp', 'อันตราย', 'hazard', 'risk assessment', 'shelf', '7 หลักการ', 'หลักการ'],
      th: '<strong>Part 2 ระบบความปลอดภัยอาหาร:</strong> ครอบคลุมอันตราย 3 ด้าน (Biological, Chemical, Physical), GHP/GMP, <strong>HACCP 12 ขั้นตอน</strong> (5 ขั้นเบื้องต้น + 7 หลักการ: วิเคราะห์อันตราย → หา CCP → กำหนดค่าวิกฤต → เฝ้าระวัง → แก้ไข → ทวนสอบ → เอกสาร), การประเมินความเสี่ยง (MRA 4 ขั้น) และ Shelf-life · <a href="safety-systems.html#haccp-stepper">ทดลอง HACCP Stepper</a>',
      en: '<strong>Part 2 Food Safety Systems:</strong> Covers B/C/P hazards, GHP/GMP, <strong>12-step HACCP</strong> (5 preliminary + 7 principles: Hazard analysis → CCP → Critical limits → Monitoring → Corrective actions → Verification → Documentation), MRA (4 steps), and Shelf-life · <a href="safety-systems.html#haccp-stepper">Open HACCP Stepper</a>'
    },
    {
      keys: ['tdt', 'd-value', 'z-value', 'f0', '12d', 'hurdle', 'ความร้อน', 'ฆ่าเชื้อ', 'thermal', 'pasteur', 'retort', 'irradiation', 'รังสี'],
      th: '<strong>Part 6 การควบคุมจุลินทรีย์ (Lab 17):</strong><br>• <strong>D-value:</strong> เวลาลดเชื้อลง 90% (1 log) ที่อุณหภูมิคงที่<br>• <strong>Z-value:</strong> ช่วงอุณหภูมิที่ทำให้ค่า D เปลี่ยน 10 เท่า<br>• <strong>12D (Low-acid canned food):</strong> ลดสปอร์ <em>C. botulinum</em> 12 log (ที่ 121.1°C, D≈0.21 นาที → ≥ 2.52–3 นาที)<br>• <strong>Hurdle Concept:</strong> ผสานความร้อนอ่อน, pH, a<sub>w</sub>, ความเย็น และสารกันเสีย · <a href="safety-systems.html#part6">เปิดเครื่องคำนวณ TDT</a>',
      en: '<strong>Part 6 Microbial Control (Lab 17):</strong><br>• <strong>D-value:</strong> Time for a 1-log (90%) reduction at constant T.<br>• <strong>Z-value:</strong> °C change shifting D-value 10-fold.<br>• <strong>12D Process:</strong> 12-log reduction of <em>C. botulinum</em> spores in low-acid canned food.<br>• <strong>Hurdle Concept:</strong> Combined mild preservation factors · <a href="safety-systems.html#part6">Open TDT Calculator</a>'
    },
    {
      keys: ['fattom', 'aw', 'water activity', 'ph', '4.6', 'danger zone', 'ปัจจัย', 'eh', 'redox', 'intrinsic', 'extrinsic', 'growth'],
      th: '<strong>Part 1 ปัจจัยการเจริญของจุลินทรีย์:</strong><br>• <strong>Intrinsic:</strong> a<sub>w</sub> (แบคทีเรีย ≥0.91, ยีสต์ ≥0.88, รา ≥0.80), pH (เกณฑ์อาหารกระป๋อง <strong>pH 4.6</strong>), Redox potential (E<sub>h</sub>), สารต้านเชื้อธรรมชาติ<br>• <strong>Extrinsic:</strong> อุณหภูมิ (<strong>Danger Zone 5–60°C</strong>), RH, MAP<br>• <a href="microbiology.html#growth-sim">ทดลองตัวจำลอง pH / a<sub>w</sub> / อุณหภูมิ</a>',
      en: '<strong>Part 1 Growth Factors:</strong><br>• <strong>Intrinsic:</strong> a<sub>w</sub> (bacteria ≥0.91, yeasts ≥0.88, molds ≥0.80), pH (canned cutoff <strong>pH 4.6</strong>), E<sub>h</sub>, antimicrobials.<br>• <strong>Extrinsic:</strong> Temperature (<strong>Danger Zone 5–60°C</strong>), RH, MAP.<br>• <a href="microbiology.html#growth-sim">Open Growth Simulator</a>'
    },
    {
      keys: ['เน่าเสีย', 'spoilage', 'flat sour', 'กระป๋อง', 'canned', 'tma', 'pseudomonas', 'ta spoilage', 'sulfide'],
      th: '<strong>Part 3 การเน่าเสียของอาหาร (Lab 9–10):</strong> เกิดเมื่อเชื้อเพิ่มจำนวน (~10<sup>6</sup>–10<sup>8</sup> CFU/g) และสร้างเอนไซม์ย่อยอาหาร เช่น Soft rot ในผัก (<em>Pectobacterium</em>), TMA/H<sub>2</sub>S ในอาหารทะเล (<em>Shewanella</em>), และอาหารกระป๋อง: <strong>Flat sour</strong> (<em>Geobacillus stearothermophilus</em>), <strong>TA</strong> (<em>Thermoanaerobacterium</em>), <strong>Sulfide stinker</strong> (<em>Desulfotomaculum</em>) · <a href="microbiology.html#part3">อ่านเพิ่มเติม</a>',
      en: '<strong>Part 3 Food Spoilage (Labs 9–10):</strong> Occurs at ~10<sup>6</sup>–10<sup>8</sup> CFU/g via extracellular enzymes: vegetable soft rot (<em>Pectobacterium</em>), seafood TMA (<em>Shewanella</em>), and canned spoilage: <strong>Flat sour</strong> (<em>G. stearothermophilus</em>), <strong>TA</strong> (<em>Thermoanaerobacterium</em>), <strong>Sulfide stinker</strong> (<em>Desulfotomaculum</em>) · <a href="microbiology.html#part3">Read more</a>'
    },
    {
      keys: ['ก่อโรค', 'pathogen', 'salmonella', 'listeria', 'staphylococcus', 'botulinum', 'bacillus', 'vibrio', 'o157', 'ims', 'rapid', 'icmsf', 'coliform', 'ตรวจวิเคราะห์', 'foodborne'],
      th: '<strong>Part 4 โรคอาหาร &amp; การตรวจวิเคราะห์ (Lab 11–14):</strong> แบ่งเป็น Infection (<em>Salmonella</em>, <em>L. monocytogenes</em>, <em>E. coli</em> O157:H7), Intoxication (<em>S. aureus</em>, <em>C. botulinum</em>), Toxicoinfection (<em>B. cereus</em>) และการตรวจด้วยแผนสุ่ม ICMSF, MPN/APC รวมถึง <strong>Immunomagnetic Separation (IMS)</strong> &amp; qPCR · <a href="microbiology.html#part4">ค้นหาใน Microbe Explorer</a>',
      en: '<strong>Part 4 Pathogens &amp; Detection (Labs 11–14):</strong> Covers Infection (<em>Salmonella</em>, <em>L. monocytogenes</em>, <em>E. coli</em> O157:H7), Intoxication (<em>S. aureus</em>, <em>C. botulinum</em>), Toxicoinfection (<em>B. cereus</em>), ICMSF sampling, standard plating, and rapid assays like <strong>IMS</strong> &amp; qPCR · <a href="microbiology.html#part4">Open Microbe Explorer</a>'
    },
    {
      keys: ['หมัก', 'ferment', 'prebiotic', 'probiotic', 'enzyme', 'เอนไซม์', 'ข้าวหมาก', 'กิมจิ', 'ชิโอะปัง', 'ซีอิ๊ว', 'ไส้กรอก', 'โยเกิร์ต', 'koji', 'moromi', 'กล้าเชื้อ'],
      th: '<strong>Parts 5 &amp; 8 สารเชิงหน้าที่และอาหารหมัก (Lab 19–25):</strong> Prebiotics (FOS, Inulin), Probiotics (≥10<sup>6</sup>–10<sup>7</sup> CFU/g), เอนไซม์ (Lactase, Rennet, Transglutaminase) และอาหารหมักใน Lab: ข้าวหมาก/ไอศกรีมกะทิข้าวหมาก, กิมจิ (<em>Leuconostoc</em> → <em>L. plantarum</em>), ชิโอะปัง, ซีอิ๊ว (Koji <em>A. oryzae</em> → Moromi), ไส้กรอกเปรี้ยว, กรีกโยเกิร์ต · <a href="fermentation.html">เปิด Module 3</a>',
      en: '<strong>Parts 5 &amp; 8 Functional Foods &amp; Fermentation (Labs 19–25):</strong> Prebiotics (FOS, Inulin), Probiotics, industrial enzymes, and fermented foods: Khao Mak, Kimchi, Shio Pan, Soy Sauce (Koji <em>A. oryzae</em> → Moromi), fermented chicken sausage, Greek yogurt · <a href="fermentation.html">Open Module 3</a>'
    },
    {
      keys: ['สุขาภิบาล', 'biofilm', 'sanitizer', 'cleaning', 'น้ำเสีย', 'wastewater', 'uasb', 'bod', 'cod', 'cip', 'pest', 'โรงช้าง', 'sanitation'],
      th: '<strong>Part 7 สุขาภิบาลและบำบัดน้ำเสีย (Lab 16):</strong> ควบคุม <strong>Biofilm</strong> โดยใช้ Cleaning compounds (Alkaline/Acid) ขจัดคราบก่อนใช้ Sanitizers (Chlorine, QACs, PAA), ระบบ CIP, IPM ควบคุมสัตว์พาหะ, สำรวจร้านอาหารโรงช้าง ม.อ. และบำบัดน้ำเสีย (Grease trap → Anaerobic <strong>UASB</strong> → Aerobic Activated Sludge) · <a href="safety-systems.html#part7">อ่านเพิ่มเติม</a>',
      en: '<strong>Part 7 Sanitation &amp; Wastewater (Lab 16):</strong> Control <strong>biofilms</strong> via alkaline/acid cleaning before sanitizing (Chlorine, QACs, PAA), CIP, IPM, PSU Rong Chang survey, and high-BOD effluent treatment (Grease trap → Anaerobic <strong>UASB</strong> → Aerobic Activated Sludge) · <a href="safety-systems.html#part7">Read more</a>'
    },
    {
      keys: ['lab', 'ปฏิบัติการ', 'ทัศนศึกษา', 'แมนเอ', 'ดอกบัว', 'กรณีศึกษา', 'field trip', 'survey', 'quiz', 'ข้อสอบ', 'แบบทดสอบ'],
      th: '<strong>ปฏิบัติการ 28 ครั้ง (Lab 1–29):</strong> ตรวจเชื้อก่อโรค/ตัวบ่งชี้ (Lab 11–14), สำรวจสุขาภิบาลโรงช้าง ม.อ. (Lab 16), หาค่า TDT/Z (Lab 17), <strong>ทัศนศึกษา</strong> บ.แมนเอ โฟรสเซนฟูดส์ จำกัด (Lab 18) และโรงงานซีอิ๊วตราดอกบัว (Lab 20), อาหารหมัก (Lab 19–25) และนำเสนอ Case Study 10 อุตสาหกรรม (Lab 26–29) · <a href="schedule-lab.html">ดูตาราง Lab &amp; ทำ Quiz</a>',
      en: '<strong>28 Lab Sessions (Labs 1–29):</strong> Pathogen/indicator assays (Labs 11–14), Rong Chang sanitation survey (Lab 16), TDT/Z kinetics (Lab 17), <strong>Field Trips</strong> to Man A Frozen Foods (Lab 18) &amp; Lotus Soy Sauce Factory (Lab 20), fermented foods (Labs 19–25), and 10 industry case studies (Labs 26–29) · <a href="schedule-lab.html">Labs &amp; Quiz</a>'
    }
  ];

  const chips = [
    { th: 'ติดต่ออาจารย์ผู้สอน', en: 'Instructor & Contact', qTh: 'ติดต่ออาจารย์ผู้สอน ห้องพักและอีเมล', qEn: 'Who is the instructor and contact info?' },
    { th: 'ห้องเรียน & เวลาเรียน', en: 'Schedule & Rooms', qTh: 'เวลาเรียน ห้องเรียน และวิชาบังคับก่อน', qEn: 'What is the class schedule and classroom?' },
    { th: 'การสอบ & สัดส่วนคะแนน', en: 'Exams & Grading', qTh: 'กำหนดการสอบและสัดส่วนคะแนน', qEn: 'What are the exam dates and grading weights?' },
    { th: 'HACCP 7 หลักการ', en: 'HACCP 7 Principles', qTh: 'สรุป GHP และ HACCP 7 หลักการ', qEn: 'Explain GHP and 7 HACCP principles' },
    { th: 'ค่า D, Z, F₀ & Hurdle', en: 'D, Z, F₀ & Hurdle', qTh: 'ค่า D-value Z-value 12D และ Hurdle concept', qEn: 'Explain D-value, Z-value, 12D and Hurdle concept' },
    { th: 'ปฏิบัติการ & ทัศนศึกษา', en: 'Labs & Field Trips', qTh: 'ตารางปฏิบัติการ 29 Lab และทัศนศึกษา', qEn: 'Tell me about the 29 labs and field trips' }
  ];

  function addMessage(html, sender) {
    const div = document.createElement('div');
    div.className = `chat-msg ${sender === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`;
    if (sender === 'user') div.textContent = html;
    else div.innerHTML = html;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function findAnswer(query) {
    const en = getLang() === 'en';
    const q = query.toLowerCase();
    let best = null;
    let bestScore = 0;

    kb.forEach((entry) => {
      let score = 0;
      entry.keys.forEach((k) => {
        if (q.includes(k)) score += k.length > 4 ? 2 : 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });

    if (best && bestScore > 0) {
      return en ? best.en : best.th;
    }

    return en
      ? 'I can answer questions about <strong>326-321</strong>: instructor contact (Room PR527), timetable, exam scope &amp; grading, FATTOM, spoilage, pathogens, GHP/HACCP, TDT (D/Z/F₀), sanitation/wastewater, fermented foods, and the 29 lab sessions. Try clicking a quick topic below!'
      : 'สามารถสอบถามข้อมูลรายวิชา <strong>326-321</strong> ได้ทุกหัวข้อ เช่น ข้อมูลติดต่ออาจารย์ (ห้อง PR527), ตารางเรียน, กำหนดสอบ-คะแนน, ปัจจัยการเจริญ (pH/a<sub>w</sub>), เชื้อก่อโรค, GHP/HACCP, ค่า D/Z/F₀, สุขาภิบาล-น้ำเสีย, อาหารหมัก หรือตาราง Lab 1–29 โดยคลิกปุ่มลัดด้านล่างได้เลยครับ';
  }

  function renderChrome() {
    const en = getLang() === 'en';
    fabLabel.textContent = en ? 'Course Q&A Bot' : 'ถาม-ตอบรายวิชา';
    titleEl.textContent = en ? '326-321 Course Assistant' : 'ผู้ช่วยถาม-ตอบรายวิชา 326-321';
    subEl.textContent = en ? 'Asst. Prof. Dr. Sawitree D. · Room PR527' : 'ผศ.ดร.สาวิตรี ดือราแม · ห้อง PR527';
    input.placeholder = en ? 'Ask about 326-321 syllabus, labs, HACCP...' : 'พิมพ์คำถามเกี่ยวกับรายวิชา 326-321...';
    sendBtn.textContent = en ? 'Send' : 'ส่ง';

    chipsEl.innerHTML = '';
    chips.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chatbot-chip';
      btn.textContent = en ? c.en : c.th;
      btn.addEventListener('click', () => {
        const prompt = en ? c.qEn : c.qTh;
        addMessage(prompt, 'user');
        addMessage(findAnswer(prompt), 'bot');
      });
      chipsEl.appendChild(btn);
    });
  }

  function postWelcome() {
    if (messagesEl.children.length > 0) return;
    const en = getLang() === 'en';
    addMessage(
      en
        ? 'Hello! Welcome to <strong>326-321 Food Microbiology &amp; Safety System</strong> (PSU Science). Ask me about instructor contact (Room PR527), syllabus, exams, labs, or any lecture topic.'
        : 'สวัสดีครับ! ยินดีต้อนรับสู่รายวิชา <strong>326-321 จุลชีววิทยาทางอาหารและระบบความปลอดภัย</strong> สามารถถามข้อมูลติดต่ออาจารย์ (ห้อง PR527), ตารางเรียน, การสอบ, บทเรียน หรือปฏิบัติการ 29 Lab ได้เลยครับ',
      'bot'
    );
  }

  function toggleChat(forceOpen) {
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : !win.classList.contains('open');
    win.classList.toggle('open', isOpen);
    fab.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      postWelcome();
      input.focus();
    }
  }

  fab.addEventListener('click', () => toggleChat());
  closeBtn.addEventListener('click', () => toggleChat(false));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    addMessage(val, 'user');
    input.value = '';
    addMessage(findAnswer(val), 'bot');
  });

  window.addEventListener('langchange', () => {
    renderChrome();
    if (messagesEl.children.length === 1) {
      messagesEl.innerHTML = '';
      postWelcome();
    }
  });

  renderChrome();
}
