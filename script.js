/* Portfolio: Tweaks panel + automatic PDF Page 1 covers + multi-format project slots */
const SHOW_TWEEKS = false;

const ACCENTS = [['Pink','#D4147F'],['Purple','#7C3AED'],['Orange','#E8590C'],['Green','#0E9F6E']];
function setAccent(v){
  document.documentElement.style.setProperty('--accent', v);
  document.querySelectorAll('.sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === v));
  try { localStorage.setItem('accent', v); } catch (e) {}
}
function buildTweaks(){
  const tw = document.createElement('div');
  tw.className = 'tw';
  tw.innerHTML = '<div class="tw-p" id="twp"><small>ACCENT COLOUR</small><div class="sw">' +
    ACCENTS.map(a => '<button type="button" data-c="'+a[1]+'" aria-label="'+a[0]+'" aria-pressed="false" style="background:'+a[1]+'"></button>').join('') +
    '</div></div><button class="tw-b" type="button" aria-expanded="false" aria-controls="twp">TWEAKS</button>';
  document.body.appendChild(tw);
  const btn = tw.querySelector('.tw-b');
  btn.onclick = () => btn.setAttribute('aria-expanded', tw.classList.toggle('open'));
  tw.querySelector('.sw').onclick = e => { const b = e.target.closest('button'); if (b) setAccent(b.dataset.c); };
}
let saved = '#D4147F';
try { saved = localStorage.getItem('accent') || saved; } catch (e) {}
document.addEventListener('DOMContentLoaded', () => { if (SHOW_TWEEKS) buildTweaks(); setAccent(saved); fillSlots(); });

/* -------- Automatic PDF Page 1 Renderer + All Media Formats -------- */
const CDN_BASE = ['https:/', 'cdnjs.cloudflare.com', 'ajax', 'libs', 'pdf.js', '3.11.174'].join('/');
const PDFJS_URL = CDN_BASE + '/pdf.min.js';
const PDFJS_WORKER = CDN_BASE + '/pdf.worker.min.js';

let pdfLibPromise = null;
function getPdfJs() {
  if (pdfLibPromise) return pdfLibPromise;
  pdfLibPromise = new Promise((resolve, reject) => {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return resolve(window.pdfjsLib);
    }
    const s = document.createElement('script');
    s.src = PDFJS_URL;
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      resolve(window.pdfjsLib);
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return pdfLibPromise;
}

async function renderPdfFirstPage(slot, src, poster) {
  slot.innerHTML = '';
  slot.style.position = 'relative';
  slot.style.overflow = 'hidden';
  slot.style.cursor = 'pointer';
  slot.style.borderStyle = 'solid';
  slot.style.borderColor = '#2A2A2A';

  const mediaEl = poster ? document.createElement('img') : document.createElement('canvas');
  if (poster) {
    mediaEl.src = poster;
    mediaEl.alt = 'Project preview';
  }
  mediaEl.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s ease;';
  slot.appendChild(mediaEl);

  const btn = document.createElement('span');
  btn.textContent = 'VIEW PDF →';
  btn.style.cssText = 'position:absolute;bottom:14px;right:14px;background:var(--accent,#D4147F);color:#fff;font-weight:700;font-size:13px;padding:8px 16px;letter-spacing:.04em;box-shadow:3px 3px 0 #111;pointer-events:none;z-index:2;';
  slot.appendChild(btn);

  slot.addEventListener('mouseenter', () => { mediaEl.style.transform = 'scale(1.03)'; });
  slot.addEventListener('mouseleave', () => { mediaEl.style.transform = 'scale(1)'; });
  slot.addEventListener('click', () => { window.open(src, '_blank', 'noopener'); });

  if (!poster) {
    try {
      const pdfjsLib = await getPdfJs();
      const pdf = await pdfjsLib.getDocument(src).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1.5 });
      mediaEl.width = viewport.width;
      mediaEl.height = viewport.height;
      await page.render({ canvasContext: mediaEl.getContext('2d'), viewport }).promise;
    } catch (err) {
      console.error('Could not render PDF cover:', err);
    }
  }
}

function fillSlots(){
  document.querySelectorAll('[data-slot]').forEach(slot => {
    const src = (slot.dataset.src || '').trim();
    const poster = (slot.dataset.poster || '').trim();
    if (!src) return;
    const ext = src.split('?')[0].split('.').pop().toLowerCase();

    if (ext === 'pdf') {
      renderPdfFirstPage(slot, src, poster);
    } else if (ext === 'mp4') {
      slot.innerHTML = '<video src="'+src+'" controls playsinline muted loop style="width:100%;height:100%;object-fit:cover;display:block;"></video>';
      slot.style.borderStyle = 'solid';
    } else if (['png','jpg','jpeg','gif','webp'].includes(ext)) {
      slot.innerHTML = '<img src="'+src+'" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">';
      slot.style.borderStyle = 'solid';
    }
  });
}
/* -------- Smooth Scroll Reveal for Cards & Sections -------- */
function initScrollReveals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = document.querySelectorAll('#work > div, #work .jump-btn, #about > div > *, #about a, #contact > div > div');
  if (!targets.length) return;

  targets.forEach((el, idx) => {
    el.classList.add('reveal-up');
    if (el.classList.contains('jump-btn')) {
      el.style.transitionDelay = ((idx % 3) * 75) + 'ms';
    } else if (el.closest('#about')) {
      el.style.transitionDelay = ((idx % 6) * 80) + 'ms';
    }
  });


    const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
}, { threshold: 0.05, rootMargin: '20px 0px 20px 0px' });


  targets.forEach((el) => observer.observe(el));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollReveals);
} else {
  initScrollReveals();
}
/* -------- Active Navbar Pink Dash Across All Pages -------- */
function initActiveNav() {
  const navLinks = Array.from(document.querySelectorAll('div[style*="background:#0E0E0E"] a[href*="index.html"]'));
  if (!navLinks.length) return;

  const setActive = (key) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const isMatch =
        (key === 'home' && href === 'index.html') ||
        (key !== 'home' && href.endsWith('#' + key));
      link.classList.toggle('nav-active', isMatch);
    });
  };

  const path = window.location.pathname.toLowerCase();
  const isCategoryPage = !path.endsWith('/') && !path.endsWith('index.html');

  if (isCategoryPage) {
    setActive('work');
    return;
  }

  const sections = ['contact', 'about', 'work']
    .map((id) => ({ id, el: document.getElementById(id) }))
    .filter((item) => item.el);

  const updateOnScroll = () => {
    const scrollMarker = window.scrollY + window.innerHeight * 0.35;
    let current = 'home';
    for (const sec of sections) {
      if (scrollMarker >= sec.el.offsetTop) {
        current = sec.id;
        break;
      }
    }
    setActive(current);
  };

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initActiveNav);
} else {
  initActiveNav();
}
