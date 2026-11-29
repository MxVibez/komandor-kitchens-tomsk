const root=document.documentElement,hero=document.querySelector('.hero-scroll'),stage=document.querySelector('.hero-stage'),art=document.querySelector('.hero-art'),word=document.querySelector('.desktop-art .kitchen-word'),mobileWord=document.querySelector('.mobile-word'),founder=document.querySelector('.founder'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
root.dataset.theme='evening';
let frame=0,current=0,target=0,mobile=false;
const clamp=v=>Math.max(0,Math.min(1,v));
function layout(){const r=stage.getBoundingClientRect();mobile=r.width<=760;let height=1536*r.height/r.width;art.setAttribute('viewBox',`0 ${Math.max(0,1024-height)} 1536 ${height}`);word.setAttribute('x','768');word.setAttribute('font-size','190');word.setAttribute('textLength','1190');schedule()}
function update(){frame=0;updateProcessTimeline();let rect=hero.getBoundingClientRect(),distance=mobile?stage.offsetHeight*.55:Math.max(1,hero.offsetHeight-stage.offsetHeight);target=reduced.matches?0:clamp(-rect.top/distance);current=reduced.matches?0:Math.abs(current-target)<.0002?target:current+(target-current)*.16;let eased=current*current*(3-2*current);word.setAttribute('y',String(584+eased*370));mobileWord.setAttribute('y',String(760+eased*320));hero.dataset.progress=current.toFixed(4);const f=founder.getBoundingClientRect();let p=clamp((innerHeight-f.top)/(innerHeight+f.height));founder.style.setProperty('--name-drift',`${reduced.matches?0:(.5-p)*160}px`);founder.style.setProperty('--portrait-drift',`${reduced.matches?0:(.5-p)*38}px`);if(current!==target)frame=requestAnimationFrame(update)}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',layout);reduced.addEventListener('change',layout);layout();document.fonts.ready.then(layout);
const menu=document.querySelector('.menu-dialog');document.querySelector('.menu-open').addEventListener('click',()=>menu.showModal());document.querySelectorAll('.dialog-close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('click',e=>{let r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})});menu.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>menu.close()));
const photo=document.querySelector('.photo-dialog');document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{photo.querySelector('img').src=`assets/${b.dataset.photo}`;photo.querySelector('img').alt=b.dataset.title;photo.querySelector('h2').textContent=b.dataset.title;photo.showModal()}));document.querySelector('[data-legal]').addEventListener('click',()=>document.querySelector('.legal-dialog').showModal());

const projectGallery = document.querySelector('#project-gallery');
const projectCards = [...projectGallery.children];
const galleryCount = document.querySelector('.gallery-count strong');
const galleryPagination = [...document.querySelectorAll('[data-gallery-index]')];
let galleryIndex = 0;

function projectScrollPositions() {
  const maxScroll = projectGallery.scrollWidth - projectGallery.clientWidth;
  const firstOffset = projectCards[0].offsetLeft;
  return projectCards.map(card => Math.min(maxScroll, card.offsetLeft - firstOffset));
}

function syncProjectGallery() {
  const positions = projectScrollPositions();
  const currentScroll = projectGallery.scrollLeft;
  const nextIndex = positions.reduce((closest, position, index) =>
    Math.abs(position - currentScroll) < Math.abs(positions[closest] - currentScroll)
      ? index
      : closest, 0);

  if (nextIndex === galleryIndex) return;
  projectCards[galleryIndex].classList.remove('is-current');
  galleryPagination[galleryIndex].removeAttribute('aria-current');
  projectCards[nextIndex].classList.add('is-current');
  galleryPagination[nextIndex].setAttribute('aria-current', 'true');
  galleryIndex = nextIndex;
  galleryCount.textContent = String(galleryIndex + 1).padStart(2, '0');
}

projectGallery.addEventListener('scroll', syncProjectGallery, { passive: true });
window.addEventListener('resize', syncProjectGallery);
galleryPagination.forEach(button => button.addEventListener('click', () => {
  const nextIndex = Number(button.dataset.galleryIndex);
  projectGallery.scrollTo({
    left: projectScrollPositions()[nextIndex],
    behavior: reduced.matches ? 'instant' : 'smooth',
  });
}));
syncProjectGallery();

const processSteps = [...document.querySelectorAll('.process-step')];
const processMarkers = processSteps.map(step => step.querySelector('.step-number'));

function updateProcessTimeline() {
  const markerCenters = processMarkers.map(marker => {
    const { top, height } = marker.getBoundingClientRect();
    return top + height / 2;
  });
  const readingLine = innerHeight * .76;
  const desktopTravel = Math.min(520, innerHeight * .55);
  const desktopProgress = clamp((readingLine - markerCenters[0]) / desktopTravel);

  processSteps.forEach((step, index) => {
    const distance = readingLine - markerCenters[index];
    const desktopStage = desktopProgress * (processSteps.length - 1);
    const lit = reduced.matches || (mobile ? distance >= 0 : desktopStage >= index && readingLine >= markerCenters[0]);
    step.classList.toggle('is-lit', lit);
    if (index === processSteps.length - 1) return;

    const progress = mobile
      ? clamp(distance / (markerCenters[index + 1] - markerCenters[index]))
      : clamp(desktopStage - index);
    step.style.setProperty('--step-progress', String(reduced.matches ? 1 : progress));
  });
}

const cookieNotice = document.querySelector('#cookie-notice');
const cookieOpen = document.querySelector('[data-cookie-open]');
const cookieClose = cookieNotice.querySelector('.cookie-close');
let cookieReturnFocus = null;

function setCookieNotice(open) {
  cookieNotice.hidden = !open;
  cookieOpen.setAttribute('aria-expanded', String(open));
}

function dismissCookieNotice() {
  setCookieNotice(false);
  cookieReturnFocus?.focus({ preventScroll: true });
  cookieReturnFocus = null;
}

cookieOpen.addEventListener('click', () => {
  cookieReturnFocus = cookieOpen;
  setCookieNotice(true);
  cookieClose.focus({ preventScroll: true });
});
cookieClose.addEventListener('click', dismissCookieNotice);
cookieNotice.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismissCookieNotice();
});
if (new URLSearchParams(location.search).get('cookies') === '1') setCookieNotice(true);

const materialStage = document.querySelector('.material-stage');
const materialTabs = [...document.querySelectorAll('.material-options [role="tab"]')];
const materialHotspots = document.querySelector('.material-hotspots');

const materialHudLabel = document.querySelector('#material-hud-label');
const materialHudNames = {
  overview: 'РЕЖИМ: ОБЩИЙ РАЗРЕЗ',
  edge: 'МАКРО 01 · PUR-КРОМКА · ПАР 100°C',
  top: 'МАКРО 02 · МОНОЛИТНАЯ СТОЛЕШНИЦА',
  drawer: 'МАКРО 03 · 50 000 ЦИКЛОВ · ЕВРОВИНТ',
};
let scanTimer = 0;

function selectMaterial(tab) {
  const view = tab.dataset.material;
  const changed = materialStage.dataset.view !== view;
  materialStage.dataset.view = view;
  materialHotspots.hidden = view !== 'overview';
  if (materialHudLabel) materialHudLabel.textContent = materialHudNames[view] || 'РЕЖИМ: РАЗРЕЗ';
  if (changed && !reduced.matches) {
    materialStage.classList.remove('is-scanning');
    void materialStage.offsetWidth;
    materialStage.classList.add('is-scanning');
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => materialStage.classList.remove('is-scanning'), 920);
  }
  for (const option of materialTabs) {
    const selected = option === tab;
    option.setAttribute('aria-selected', String(selected));
    option.tabIndex = selected ? 0 : -1;
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  }
}

materialTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectMaterial(tab));
  tab.addEventListener('keydown', event => {
    const last = materialTabs.length - 1;
    const destinations = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const destination = materialTabs[destinations[event.key]];
    selectMaterial(destination);
    destination.focus();
  });
});

materialHotspots.querySelectorAll('button').forEach(hotspot => {
  hotspot.addEventListener('click', () => {
    const tab = materialTabs.find(option => option.dataset.material === hotspot.dataset.materialOpen);
    selectMaterial(tab);
    tab.focus({ preventScroll: true });
  });
});

const form=document.querySelector('form');
form.querySelectorAll('.quiz-chip').forEach(chip=>{
  chip.addEventListener('click',()=>{
    const key=chip.dataset.quiz;
    form.querySelectorAll(`.quiz-chip[data-quiz="${key}"]`).forEach(b=>b.classList.remove('is-active'));
    chip.classList.add('is-active');
    const hidden=form.querySelector(`input[name="quiz_${key}"]`);
    if(hidden)hidden.value=chip.dataset.value;
  });
});
form.querySelector('[type=file]').addEventListener('change',e=>{const files=[...e.target.files];form.querySelector('.file-status').textContent=files.length?files.map(f=>f.name).join(' · '):''});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const type=form.querySelector('input[name="quiz_type"]')?.value||'Кухня';
  const stage=form.querySelector('input[name="quiz_stage"]')?.value||'';
  const format=form.querySelector('input[name="quiz_format"]')?.value||'';
  form.querySelector('.form-result').textContent=`Выбрано: ${type} (${stage}, ${format}). Это демонстрация формы, данные пока не отправляются на сервер. Подключение приёма заявок и выдачи PDF-шпаргалки в Telegram/CRM будет следующим этапом.`;
});

const founderVisibility=new IntersectionObserver(([entry])=>{founder.classList.toggle("in-view",entry.isIntersecting)});founderVisibility.observe(founder);

/* --- v13: 21st.dev interactive & scroll polish --- */

// 1. Top Scroll Progress Ribbon + Floating Glass Dock + Active Section
const progressBar = document.querySelector('.scroll-progress-bar');
const floatingDock = document.querySelector('.floating-dock');
const dockLinks = [...document.querySelectorAll('.dock-link')];
const parallaxImgs = [...document.querySelectorAll('.other > img')];

// 2. Scroll-Scrubbed Word Reveal on Founder Quote
const quoteP = document.querySelector('.founder-quote blockquote p');
let quoteWords = [];
if (quoteP && !reduced.matches) {
  const words = quoteP.textContent.trim().split(/\s+/);
  quoteP.innerHTML = words.map(w => `<span class="scroll-word">${w}</span>`).join(' ');
  quoteWords = [...quoteP.querySelectorAll('.scroll-word')];
}

function updateScrollPolish() {
  const docHeight = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const scrollPct = clamp(scrollY / docHeight);
  if (progressBar) progressBar.style.transform = `scaleX(${scrollPct})`;

  if (floatingDock) {
    const heroBottom = hero.getBoundingClientRect().bottom;
    const contactTop = document.querySelector('#contact')?.getBoundingClientRect().top ?? 9999;
    const showDock = heroBottom < innerHeight * 0.45 && contactTop > innerHeight * 0.72;
    floatingDock.classList.toggle('is-visible', showDock);
    floatingDock.setAttribute('aria-hidden', String(!showDock));
  }

  // Active link in dock
  if (dockLinks.length) {
    let activeId = '';
    for (const link of dockLinks) {
      const sec = document.querySelector(link.getAttribute('href'));
      if (sec && sec.getBoundingClientRect().top <= innerHeight * 0.45) {
        activeId = link.getAttribute('href');
      }
    }
    dockLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === activeId));
  }

  // Scroll-scrubbed word illumination in founder quote
  if (quoteWords.length && quoteP) {
    const qr = quoteP.getBoundingClientRect();
    const qProgress = clamp((innerHeight * 0.82 - qr.top) / (innerHeight * 0.55));
    const litCount = Math.round(qProgress * quoteWords.length);
    quoteWords.forEach((span, i) => span.classList.toggle('is-lit', i < litCount));
  }

  // Subtle vertical parallax on secondary photos
  if (!reduced.matches && !mobile) {
    parallaxImgs.forEach(img => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5;
      img.style.transform = `translateY(${(p * -28).toFixed(1)}px)`;
    });
  }
}
addEventListener('scroll', () => requestAnimationFrame(updateScrollPolish), { passive: true });
addEventListener('resize', updateScrollPolish);
updateScrollPolish();

// 3. 21st.dev Spotlight Card cursor tracking
document.querySelectorAll('.pain-card, .ergo-widget, .honest-filter').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// 4. Subtle Magnetic Pull on primary CTA buttons (desktop only)
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced.matches) {
  document.querySelectorAll('.button').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

// 5. Staggered Blur-Fade Scroll Reveals (excluding sticky deck cards which have their own 3D stack engine)
const revealTargets = [
  ...document.querySelectorAll('.ergo-widget, .pains-after, .project-grid figure, .honest-filter, .budget-included li, .budget-value, .faq details, .lead-magnet-box, .contact-form')
];
if (!reduced.matches && 'IntersectionObserver' in window) {
  revealTargets.forEach((el, idx) => {
    el.classList.add('reveal-item');
    const siblingDelay = (idx % 4) * 75;
    el.style.setProperty('--reveal-delay', `${siblingDelay}ms`);
  });
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));
}

// 8. Pinned Sticky 3D Card Stack (#pains) + Scroll-Scrubbed Cutaway (#details)
const painsTrack = document.querySelector('.pains-scroll-track');
const deckCards = [...document.querySelectorAll('[data-deck-card]')];
const painStepBtns = [...document.querySelectorAll('[data-pain-jump]')];
const painsProgressFill = document.querySelector('.pains-progress-fill');

const materialsTrack = document.querySelector('.materials-scroll-track');
const materialScrollFill = document.querySelector('.material-scroll-fill');
const materialOrder = ['overview', 'edge', 'top', 'drawer'];

let painsTarget = 0, painsCurrent = 0, stickyRaf = 0;
let lastMaterialIdx = 0;

function updateStickyScenes() {
  stickyRaf = 0;

  // --- Scene A: Pinned 3D Stacked Card Deck (#pains) ---
  if (painsTrack && deckCards.length && !reduced.matches) {
    const r = painsTrack.getBoundingClientRect();
    const travel = Math.max(1, painsTrack.offsetHeight - innerHeight);
    painsTarget = clamp(-r.top / travel) * (deckCards.length - 1);
    painsCurrent = Math.abs(painsCurrent - painsTarget) < 0.001
      ? painsTarget
      : painsCurrent + (painsTarget - painsCurrent) * 0.18;

    const activeIdx = Math.min(deckCards.length - 1, Math.round(painsCurrent));
    painStepBtns.forEach((btn, idx) => btn.classList.toggle('is-active', idx === activeIdx));
    if (painsProgressFill) {
      const fill = 0.25 + (painsCurrent / (deckCards.length - 1)) * 0.75;
      painsProgressFill.style.transform = `scaleX(${fill.toFixed(4)})`;
    }

    deckCards.forEach((card, i) => {
      const diff = i - painsCurrent;
      if (diff <= 0) {
        // Active or already stacked behind in 3D depth
        const depth = Math.min(3, -diff);
        const scale = 1 - depth * 0.055;
        const y = -depth * 24;
        const z = -depth * 65;
        const rx = depth * 3.5;
        const brightness = Math.max(0.52, 1 - depth * 0.16);
        card.style.transform = `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = String(depth > 2.6 ? Math.max(0, 1 - (depth - 2.6) * 2.5) : 1);
        card.style.filter = `brightness(${brightness.toFixed(3)})`;
        card.style.zIndex = String(10 + i);
        card.style.pointerEvents = Math.abs(diff) < 0.45 ? 'auto' : 'none';
      } else {
        // Volumetric 3D emerge towards viewer from below
        const enter = clamp(diff);
        const yPct = enter * 108;
        const z = enter * 90;
        const rx = -enter * 16;
        const scale = 1.04 - (1 - enter) * 0.04;
        const opacity = enter > 0.92 ? 0 : 1;
        card.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = String(opacity);
        card.style.filter = 'brightness(1)';
        card.style.zIndex = String(10 + i);
        card.style.pointerEvents = 'none';
      }
    });

    if (Math.abs(painsCurrent - painsTarget) > 0.001) {
      stickyRaf = requestAnimationFrame(updateStickyScenes);
    }
  }

  // --- Scene B: Scroll-Scrubbed Cutaway (#details, desktop >= 901px) ---
  if (materialsTrack && !reduced.matches && innerWidth > 900) {
    const mr = materialsTrack.getBoundingClientRect();
    const mTravel = Math.max(1, materialsTrack.offsetHeight - innerHeight);
    if (mr.top <= innerHeight * 0.25 && mr.bottom >= innerHeight * 0.25) {
      const mProgress = clamp(-mr.top / mTravel);
      if (materialScrollFill) {
        materialScrollFill.style.transform = `scaleX(${(0.15 + mProgress * 0.85).toFixed(4)})`;
      }
      const idx = Math.min(materialOrder.length - 1, Math.floor(mProgress * materialOrder.length * 0.999));
      if (idx !== lastMaterialIdx) {
        lastMaterialIdx = idx;
        const tab = materialTabs.find(t => t.dataset.material === materialOrder[idx]);
        if (tab) selectMaterial(tab);
      }
    }
  }
}

function scheduleSticky() {
  if (!stickyRaf) stickyRaf = requestAnimationFrame(updateStickyScenes);
}
addEventListener('scroll', scheduleSticky, { passive: true });
addEventListener('resize', scheduleSticky);
scheduleSticky();

// Click stepper buttons in #pains to smoothly jump to that card's scroll stop
painStepBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (!painsTrack) return;
    const idx = Number(btn.dataset.painJump);
    const travel = Math.max(1, painsTrack.offsetHeight - innerHeight);
    const trackTop = painsTrack.getBoundingClientRect().top + scrollY;
    const targetY = trackTop + (idx / (deckCards.length - 1)) * travel;
    window.scrollTo({ top: targetY, behavior: reduced.matches ? 'instant' : 'smooth' });
  });
});

// When clicking a material tab on desktop sticky mode, sync scroll position too
materialTabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => {
    lastMaterialIdx = idx;
    if (materialsTrack && innerWidth > 900 && !reduced.matches) {
      const travel = Math.max(1, materialsTrack.offsetHeight - innerHeight);
      const trackTop = materialsTrack.getBoundingClientRect().top + scrollY;
      const targetY = trackTop + ((idx + 0.15) / materialOrder.length) * travel;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  });
});

// 6. Interactive Ergonomics Countertop Height Calculator
const ergoInput = document.querySelector('#ergo-height');
const ergoHeightVal = document.querySelector('#ergo-height-val');
const ergoCm = document.querySelector('#ergo-cm');
const ergoDiff = document.querySelector('#ergo-diff');
if (ergoInput && ergoHeightVal && ergoCm && ergoDiff) {
  function updateErgo(animate = false) {
    const h = Number(ergoInput.value);
    const pct = ((h - 150) / (195 - 150)) * 100;
    ergoInput.style.setProperty('--pct', `${pct.toFixed(1)}%`);
    // Calibrated ergonomic formula: 160->82, 170->89, 180->93
    const ideal = Math.round(h * 0.55 - 5.5);
    ergoHeightVal.textContent = `${h} см`;
    ergoCm.textContent = `${ideal} см`;
    const delta = ideal - 85;
    if (delta > 0) {
      ergoDiff.textContent = `На +${delta} см выше стандарта 85 см`;
    } else if (delta < 0) {
      ergoDiff.textContent = `На ${delta} см ниже стандарта 85 см`;
    } else {
      ergoDiff.textContent = 'Совпадает со стандартом 85 см';
    }
    if (animate) {
      ergoCm.classList.remove('is-bump');
      void ergoCm.offsetWidth;
      ergoCm.classList.add('is-bump');
      setTimeout(() => ergoCm.classList.remove('is-bump'), 180);
    }
  }
  ergoInput.addEventListener('input', () => updateErgo(true));
  updateErgo(false);
}

// 7. Animated Number Counter for 20+ years and 10 000 ₽
if (!reduced.matches && 'IntersectionObserver' in window) {
  const animateNumber = (el, end, suffix, formatter) => {
    const start = performance.now();
    const duration = 950;
    const step = now => {
      const t = clamp((now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * end);
      el.innerHTML = formatter ? formatter(val) : `${val}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const expEl = document.querySelector('.founder-experience strong');
  const monthlyEl = document.querySelector('.budget-monthly strong');
  const numObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (entry.target === expEl) animateNumber(expEl, 20, '', v => `${v}<sup>+</sup>`);
      if (entry.target === monthlyEl) animateNumber(monthlyEl, 10000, '', v => `${v.toLocaleString('ru-RU')} ₽`);
      numObs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  if (expEl) numObs.observe(expEl);
  if (monthlyEl) numObs.observe(monthlyEl);
}

// 9. Interactive 3D Pointer Tilt + Glare on volumetric cards (.tilt-card)
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced.matches) {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      if (!card.hasAttribute('data-deck-card')) {
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      }
    });
    card.addEventListener('pointerleave', () => {
      if (!card.hasAttribute('data-deck-card')) card.style.transform = '';
    });
  });
}

// 10. Factory Video Showcase: auto-reveal <video> when assets/factory-video.mp4 exists + modal player
const factoryVideo = document.querySelector('.factory-video');
if (factoryVideo) {
  factoryVideo.addEventListener('canplay', () => factoryVideo.classList.add('is-ready'));
}
const videoDialog = document.querySelector('.video-dialog');
const factoryReelBtn = document.querySelector('[data-factory-reel]');
if (videoDialog && factoryReelBtn) {
  factoryReelBtn.addEventListener('click', () => videoDialog.showModal());
  videoDialog.addEventListener('close', () => {
    const v = videoDialog.querySelector('video');
    if (v) v.pause();
  });
}
