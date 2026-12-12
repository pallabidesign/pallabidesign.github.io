/* Mona portfolio: Tweaks panel + project file slots. No libraries needed. */
const SHOW_TWEAKS = true; // set to false to hide the colour panel from visitors

/* ---------- Tweaks: accent colour ---------- */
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
document.addEventListener('DOMContentLoaded', () => { if (SHOW_TWEAKS) buildTweaks(); setAccent(saved); fillSlots(); });

/* ---------- Project slots ----------
   In a category page, give a slot a file:  data-src="media/ui-ux/my-project.pdf"
   Optional: data-poster="media/ui-ux/cover.jpg" (cover image for a PDF or TIFF)
   Supported: pdf, tif/tiff, mp4, png, jpg/jpeg, gif */
function fillSlots(){
  document.querySelectorAll('[data-slot]').forEach(slot => {
    const src = (slot.dataset.src || '').trim();
    if (!src) return;
    const ext = src.split('?')[0].split('.').pop().toLowerCase();
    const poster = (slot.dataset.poster || '').trim();
    const label = ext.toUpperCase();
    let html = '';
    if (['png','jpg','jpeg','gif'].includes(ext)) html = '<img class="m" src="'+src+'" alt="'+(slot.dataset.alt || '')+'" loading="lazy">';
    else if (ext === 'mp4') html = '<video class="m" src="'+src+'"'+(poster ? ' poster="'+poster+'"' : '')+' controls playsinline preload="metadata"></video>';
    else if (ext === 'pdf') html = (poster ? '<img class="m" src="'+poster+'" alt="" style="object-fit:cover;opacity:.55">' : '') +
      '<div class="cover"><a class="mbtn" href="'+src+'" target="_blank" rel="noopener">VIEW PDF →</a></div>';
    else if (ext === 'tif' || ext === 'tiff') html = '<canvas class="m" data-tif="'+src+'"></canvas><div class="cover" style="display:none"><a class="mbtn" href="'+src+'" download>DOWNLOAD TIFF ↓</a></div>';
    else return;
    slot.classList.add('filled');
    slot.innerHTML = '<span class="badge">'+label+'</span>' + html;
    const c = slot.querySelector('canvas[data-tif]');
    if (c) drawTiff(c, slot);
  });
}
function drawTiff(canvas, slot){
  const fail = () => { canvas.remove(); slot.querySelector('.cover').style.display = 'flex'; };
  fetch(canvas.dataset.tif).then(r => r.arrayBuffer()).then(buf => {
    if (typeof UTIF === 'undefined') return fail();
    const ifds = UTIF.decode(buf); UTIF.decodeImage(buf, ifds[0]);
    const g = ifds[0]; canvas.width = g.width; canvas.height = g.height;
    const ctx = canvas.getContext('2d'), d = ctx.createImageData(g.width, g.height);
    d.data.set(UTIF.toRGBA8(g)); ctx.putImageData(d, 0, 0);
  }).catch(fail);
}
