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
/* -------- Protected View-Only PDF Lightbox & Poppins "View" Badge -------- */
function initViewOnlyPdfs() {
  const updateBadges = () => {
    document.querySelectorAll('span, div, a, button').forEach((el) => {
      if (el.children.length === 0 && el.textContent.trim().toUpperCase().includes('VIEW PDF')) {
        el.textContent = 'View';
        el.style.fontFamily = "'Poppins', sans-serif";
        el.style.fontWeight = '600';
        el.style.letterSpacing = '0.02em';
        el.style.textTransform = 'none';
      }
    });
  };

  updateBadges();
  setTimeout(updateBadges, 300);
  setTimeout(updateBadges, 1000);

  // Strip target="_blank" and download from all PDF links so Chrome never opens its native PDF viewer
  document.querySelectorAll('a[href$=".pdf" i]').forEach((link) => {
    link.removeAttribute('target');
    link.removeAttribute('download');
  });

  let modal = document.getElementById('pdf-view-only-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'pdf-view-only-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,5,5,0.96);display:none;flex-direction:column;align-items:center;overflow-y:auto;padding:76px 20px 48px;font-family:"Poppins",sans-serif;';
    modal.innerHTML = `
      <div style="position:fixed;top:0;left:0;right:0;height:60px;background:#0E0E0E;border-bottom:1px solid #2A2A2A;display:flex;align-items:center;justify-content:space-between;padding:0 28px;z-index:100000;">
        <span id="pdf-modal-title" style="color:#EFEBE4;font-weight:600;font-size:15px;">Project Preview</span>
        <button id="pdf-modal-close" style="background:#D4147F;color:#FFF;border:none;padding:8px 20px;font-family:'Poppins',sans-serif;font-weight:600;font-size:13px;cursor:pointer;">✕ Close</button>
      </div>
      <div id="pdf-modal-pages" style="display:flex;flex-direction:column;gap:20px;width:100%;max-width:920px;align-items:center;"></div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('contextmenu', (e) => e.preventDefault());
    document.getElementById('pdf-modal-close').addEventListener('click', () => {
      modal.style.display = 'none';
      document.getElementById('pdf-modal-pages').innerHTML = '';
      document.body.style.overflow = '';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') {
        modal.style.display = 'none';
        document.getElementById('pdf-modal-pages').innerHTML = '';
        document.body.style.overflow = '';
      }
    });
  }

  const getPdfLib = () => new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve(window.pdfjsLib);
const cdnHost = 'cdnjs.cloudflare' + '.com';
const cdnBase = 'https://' + cdnHost + '/ajax/libs/pdf.js/3.11.174';
    const s = document.createElement('script');
    s.src = cdnBase + '/pdf.min.js';
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = cdnBase + '/pdf.worker.min.js';
      resolve(window.pdfjsLib);
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });

  // Global capture-phase click interceptor blocks any PDF link from opening a new tab
  document.addEventListener('click', async (e) => {
    const link = e.target.closest('a[href$=".pdf" i]');
    if (!link) return;

    e.preventDefault();
    e.stopPropagation();

    const pdfUrl = link.getAttribute('href');
    const titleEl = link.querySelector('h3');
    document.getElementById('pdf-modal-title').textContent = titleEl ? titleEl.textContent : 'Project Preview';
    const pagesContainer = document.getElementById('pdf-modal-pages');
    pagesContainer.innerHTML = '<p style="color:#CFCBD6;font-size:15px;margin-top:40px;">Loading pages...</p>';
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    try {
      const pdfjs = await getPdfLib();
      const pdf = await pdfjs.getDocument(pdfUrl).promise;
      pagesContainer.innerHTML = '';

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.cssText = 'width:100%;height:auto;display:block;box-shadow:0 8px 30px rgba(0,0,0,0.6);pointer-events:none;user-select:none;-webkit-user-select:none;';
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        pagesContainer.appendChild(canvas);
      }
    } catch (err) {
      pagesContainer.innerHTML = '<p style="color:#FF6B6B;font-size:14px;margin-top:40px;">Unable to load preview.</p>';
    }
  }, true);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initViewOnlyPdfs);
} else {
  initViewOnlyPdfs();
}


