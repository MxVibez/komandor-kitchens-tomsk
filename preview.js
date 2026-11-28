const root=document.documentElement,hero=document.querySelector('.hero-scroll'),stage=document.querySelector('.hero-stage'),art=document.querySelector('.hero-art'),word=document.querySelector('.desktop-art .kitchen-word'),mobileWord=document.querySelector('.mobile-word'),founder=document.querySelector('.founder'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let mode=new URLSearchParams(location.search).get('theme');try{mode=mode||localStorage.getItem('komandor-design-theme')||'auto'}catch{mode=mode||'auto'}if(!['auto','day','evening'].includes(mode))mode='auto';
function setTheme(next=mode){mode=next;let hour=new Date().getHours();root.dataset.theme=mode==='auto'?(hour>=7&&hour<19?'day':'evening'):mode;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))}setTheme();document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{setTheme(b.dataset.mode);try{localStorage.setItem('komandor-design-theme',mode)}catch{}}));setInterval(()=>{if(mode==='auto')setTheme()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTheme()});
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

function selectMaterial(tab) {
  materialStage.dataset.view = tab.dataset.material;
  materialHotspots.hidden = tab.dataset.material !== 'overview';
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

const form=document.querySelector('form');form.querySelector('[type=file]').addEventListener('change',e=>{const files=[...e.target.files];form.querySelector('.file-status').textContent=files.length?files.map(f=>f.name).join(' · '):''});form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.form-result').textContent='Это демонстрация формы. Заявка не отправлена. Подключение приёма заявок будет следующим этапом.'});

const founderVisibility=new IntersectionObserver(([entry])=>{founder.classList.toggle("in-view",entry.isIntersecting)});founderVisibility.observe(founder);
