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
  btn.textContent = 'View';
  btn.style.cssText = "position:absolute;bottom:14px;right:14px;background:var(--accent,#D4147F);color:#fff;font-family:'Poppins',sans-serif;font-weight:600;font-size:13px;padding:8px 16px;letter-spacing:.02em;box-shadow:3px 3px 0 #111;pointer-events:none;z-index:2;";
  slot.appendChild(btn);

  slot.addEventListener('mouseenter', () => { mediaEl.style.transform = 'scale(1.03)'; });
  slot.addEventListener('mouseleave', () => { mediaEl.style.transform = 'scale(1)'; });
  slot.addEventListener('click', () => { window.open(src, '_blank', 'noopener'); });

     const cardWrapper = slot.closest('a, [style*="border"]') || slot.parentElement;
  if (cardWrapper && !cardWrapper.dataset.springBound) {
    cardWrapper.dataset.springBound = '1';
    const allSlots = Array.from(document.querySelectorAll('[data-slot]'));
    const cardIndex = Math.max(0, allSlots.indexOf(slot));
    const palette = ['#FF1493', '#12B8D8', '#F2E100'];
    const cardColor = palette[cardIndex % palette.length];

    cardWrapper.style.setProperty('border', '2px solid #2A2A2A', 'important');
    cardWrapper.style.setProperty('box-shadow', `6px 6px 0 ${cardColor}`, 'important');
    cardWrapper.style.setProperty('transition', 'transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)', 'important');

    cardWrapper.addEventListener('mouseenter', () => {
      cardWrapper.style.setProperty('transform', 'translate(-6px, -6px)', 'important');
      cardWrapper.style.setProperty('box-shadow', `12px 12px 0 ${cardColor}`, 'important');
    });
    cardWrapper.addEventListener('mouseleave', () => {
      cardWrapper.style.setProperty('transform', 'translate(0, 0)', 'important');
      cardWrapper.style.setProperty('box-shadow', `6px 6px 0 ${cardColor}`, 'important');
    });
  }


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
/* -------- Protected View-Only PDF Lightbox & Poppins "View" Badge Across All Pages -------- */
(function() {
  if (window.__viewOnlyPdfReady) return;
  window.__viewOnlyPdfReady = true;

  const cdnHost = 'cdnjs.cloudflare' + '.com';
  const cdnBase = 'https://' + cdnHost + '/ajax/libs/pdf.js/3.11.174';

  function renameBadges() {
    document.querySelectorAll('span, div, a, button').forEach((el) => {
      if (el.children.length === 0 && el.textContent.trim().toUpperCase().includes('VIEW PDF')) {
        el.textContent = 'View';
        el.style.fontFamily = "'Poppins', sans-serif";
        el.style.fontWeight = '600';
        el.style.letterSpacing = '0.02em';
        el.style.textTransform = 'none';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renameBadges);
  } else {
    renameBadges();
  }
  setTimeout(renameBadges, 400);
  setTimeout(renameBadges, 1200);

  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,5,5,0.96);display:none;flex-direction:column;align-items:center;overflow-y:auto;padding:76px 20px 48px;font-family:"Poppins",sans-serif;';
  modal.innerHTML = `
    <div style="position:fixed;top:0;left:0;right:0;height:60px;background:#0E0E0E;border-bottom:1px solid #2A2A2A;display:flex;align-items:center;justify-content:space-between;padding:0 28px;z-index:100000;">
      <span id="vo-pdf-title" style="color:#EFEBE4;font-weight:600;font-size:15px;">Project Preview</span>
      <button id="vo-pdf-close" style="background:#D4147F;color:#FFF;border:none;padding:8px 20px;font-family:'Poppins',sans-serif;font-weight:600;font-size:13px;cursor:pointer;">✕ Close</button>
    </div>
    <div id="vo-pdf-pages" style="display:flex;flex-direction:column;gap:20px;width:100%;max-width:920px;align-items:center;"></div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('contextmenu', (e) => e.preventDefault());

  const closeModal = () => {
    modal.style.display = 'none';
    document.getElementById('vo-pdf-pages').innerHTML = '';
    document.body.style.overflow = '';
  };
  document.getElementById('vo-pdf-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  function getPdfLib() {
    return new Promise((resolve, reject) => {
      if (window.pdfjsLib) return resolve(window.pdfjsLib);
      const s = document.createElement('script');
      s.src = cdnBase + '/pdf.min.js';
      s.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = cdnBase + '/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function openViewOnlyPdf(pdfUrl, title) {
    document.getElementById('vo-pdf-title').textContent = title || 'Project Preview';
    const container = document.getElementById('vo-pdf-pages');
    container.innerHTML = '<p style="color:#CFCBD6;font-size:15px;margin-top:40px;">Loading pages...</p>';
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    try {
      const pdfjs = await getPdfLib();
      const pdf = await pdfjs.getDocument(pdfUrl).promise;
      container.innerHTML = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.cssText = 'width:100%;height:auto;display:block;box-shadow:0 8px 30px rgba(0,0,0,0.6);pointer-events:none;user-select:none;-webkit-user-select:none;';
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        container.appendChild(canvas);
      }
    } catch (err) {
      container.innerHTML = '<p style="color:#FF6B6B;font-size:14px;margin-top:40px;">Unable to load preview.</p>';
    }
  }

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href$=".pdf" i]');
    if (anchor) {
      e.preventDefault();
      e.stopPropagation();
      const h3 = anchor.querySelector('h3');
      openViewOnlyPdf(anchor.getAttribute('href'), h3 ? h3.textContent : 'Project Preview');
      return;
    }
    const card = e.target.closest('[onclick*=".pdf" i], [data-pdf]');
    if (card) {
      e.preventDefault();
      e.stopPropagation();
      const raw = card.getAttribute('data-pdf') || card.getAttribute('onclick') || '';
      const match = raw.match(/([^'"()]+\.pdf)/i);
      if (match) {
        const h3 = card.querySelector('h3');
        openViewOnlyPdf(match[1], h3 ? h3.textContent : 'Project Preview');
      }
    }
  }, true);

  const origOpen = window.open;
  window.open = function(url) {
    if (typeof url === 'string' && url.toLowerCase().includes('.pdf')) {
      const cleanName = decodeURIComponent(url.split('/').pop().replace(/\.pdf$/i, '').replace(/_/g, ' '));
      openViewOnlyPdf(url, cleanName);
      return null;
    }
    return origOpen.apply(this, arguments);
  };
})();
/* -------- Category Pages: Two-Way Scroll Fade-In / Fade-Out Across Every Section -------- */
(function() {
  if (window.__catScrollSystemReady) return;
  window.__catScrollSystemReady = true;

  function initCategorySectionsReveal() {
    if (document.getElementById('top')) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        } else {
          entry.target.classList.remove('is-visible');
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });

    const bodyChildren = Array.from(document.body.children).filter(
      (el) => !['SCRIPT', 'STYLE'].includes(el.tagName) && el.id !== 'pdf-view-only-modal' && !el.classList.contains('tw')
    );
    const rootContainer = bodyChildren.length === 1 ? bodyChildren[0] : document.body;

    const sections = Array.from(rootContainer.children).filter((el) => {
      if (['SCRIPT', 'STYLE', 'FOOTER'].includes(el.tagName)) return false;
      const style = el.getAttribute('style') || '';
      if (style.includes('background:#0E0E0E') || style.includes('linear-gradient')) return false;
      return true;
    });

    sections.forEach((section) => {
      const flexRow = section.querySelector('div[style*="display:flex"], div[style*="display: flex"]');
      const gridRow = section.querySelector('div[style*="grid"]');

      if (gridRow && gridRow.children.length > 0) {
        const heading = section.querySelector('h2');
        if (heading && !heading.classList.contains('cat-reveal')) {
          heading.classList.add('cat-reveal');
          observer.observe(heading);
        }
        Array.from(gridRow.children).forEach((card, idx) => {
          if (!card.classList.contains('cat-reveal')) {
            card.classList.add('cat-reveal');
            card.style.transitionDelay = `${(idx % 3) * 95}ms`;
            observer.observe(card);
          }
        });
      } else if (flexRow && flexRow.children.length > 1) {
        Array.from(flexRow.children).forEach((col, idx) => {
          if (!col.classList.contains('cat-reveal')) {
            col.classList.add('cat-reveal');
            col.style.transitionDelay = `${idx * 90}ms`;
            observer.observe(col);
          }
        });
      } else if (!section.classList.contains('cat-reveal')) {
        section.classList.add('cat-reveal');
        observer.observe(section);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCategorySectionsReveal);
  } else {
    initCategorySectionsReveal();
  }
  setTimeout(initCategorySectionsReveal, 300);
  setTimeout(initCategorySectionsReveal, 900);
})();

