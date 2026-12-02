/* Shared script for every page of the site.

   ---- 1. Anj's links: edit these in one place for the whole site ----
   Leave a value as '' to hide that icon.
   whatsapp:  number with country code, digits only
   booking:   every BOOK A CALL / WORK WITH ME button opens the intake form from
              this page in a pop-up (it is also its own page, as a fallback)
   calendly:  shown after someone sends the intake form, so they can pick a time
   formEmail: where intake-form answers are emailed (sent through formsubmit.co) */
var SITE_LINKS = {
  instagram: 'https://www.instagram.com/anj.urservice',
  linkedin:  'https://www.linkedin.com/in/anj-tino/',
  whatsapp:  '639701171976',
  email:     't.angelasheriza@gmail.com',
  booking:   'book.html',
  calendly:  'https://calendly.com/t-angelasheriza/anj-discovery-call',
  formEmail: 't.angelasheriza@gmail.com'
};

/* ---- 2. Fill in every [data-link] inside a part of the page ---- */
function fillLinks(root) {
  var L = SITE_LINKS;
  var url = {
    instagram: L.instagram,
    linkedin: L.linkedin,
    whatsapp: L.whatsapp && 'https://wa.me/' + String(L.whatsapp).replace(/\D/g, ''),
    email: L.email && 'mailto:' + L.email,
    booking: L.booking || L.calendly || (L.email && 'mailto:' + L.email),
    calendly: L.calendly
  };
  root.querySelectorAll('[data-link]').forEach(function (a) {
    var key = a.getAttribute('data-link'), href = url[key];
    if (href) {
      a.href = href;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    } else if (key !== 'booking') {
      a.hidden = true;
    }
  });
}
fillLinks(document);

/* ---- 3. Real photos: any photo frame or portrait with data-img="assets/photos/name.jpg"
   shows that photo once the file exists; until then the placeholder stays.
   If a .jpg isn't there, it also tries .png, .jpeg and .webp with the same name. ---- */
/* Screenshot and design frames take the shape of their photo, so the picture
   fills the frame with no empty bars. Tall pictures are capped in height and the
   frame narrows to match. A before/after pair changes shape along with the photo
   it is showing (see .is-pair in components.css). */
function fitFrame(slot, img) {
  var frame = slot.closest('.ds-snapshot, .gallery .snap');
  if (!frame) return;
  var maxH = frame.classList.contains('snap') ? 380 : 420;
  var ratio = img.naturalWidth / img.naturalHeight;
  var pair = slot.closest('.ds-ba');
  if (pair) {
    var i = Array.prototype.indexOf.call(pair.children, slot);
    var r = (pair._ratios = pair._ratios || []);
    r[i] = ratio;
    if (r[0] === undefined || r[1] === undefined) return;
    frame._fit = { pair: pair, ratios: r };
    sizeFrame(frame);
    pair.classList.add('is-pair');
    frame.classList.add('is-fit', 'is-pair');
    /* restart the photo fade so it stays in step with the frame */
    var top = pair.lastElementChild;
    top.style.animation = 'none'; void top.offsetWidth; top.style.animation = '';
    var wrap = frame.parentElement; if (wrap && wrap.classList.contains('lead-wrap')) wrap.querySelectorAll('.deco').forEach(function (d) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; });
    return;
  }
  /* a photo pinned inside a .shot box: the box takes the photo's shape */
  var box = slot.parentElement.classList.contains('shot') ? slot.parentElement : slot;
  if (frame.closest('.trio')) maxH = 260;
  box.style.height = 'auto';
  box.style.aspectRatio = String(ratio);
  frame.classList.add('is-fit');
  frame._fit = { box: box, ratio: ratio, maxH: maxH };
  sizeFrame(frame);
}

/* Works out a fitted frame's size from the space it has right now.
   Runs again whenever the window changes size. */
function sizeFrame(frame) {
  var f = frame._fit;
  frame.style.width = '100%';
  frame.style.marginLeft = frame.style.marginRight = 'auto';
  frame.style.maxWidth = 'none';
  if (f.pair) {
    /* one fixed height for both photos (so nothing around it moves);
       only the frame's width changes to fit whichever photo is showing */
    var r = f.ratios, pair = f.pair;
    var pad = frame.offsetWidth - pair.offsetWidth, w = pair.offsetWidth;
    var h = Math.min(320, w / Math.max(r[0], r[1]));
    h = Math.round(Math.max(h, w < 500 ? 150 : 190));
    pair.style.setProperty('--h', h + 'px');
    [0, 1].forEach(function (k) {
      frame.style.setProperty('--mw' + (k ? 'b' : 'a'), Math.round(Math.min(h * r[k], w) + pad) + 'px');
    });
    frame.style.maxWidth = '';
    return;
  }
  var bw = f.box.offsetWidth, padS = frame.offsetWidth - bw;
  frame.style.maxWidth = bw / f.ratio > f.maxH ? Math.round(f.maxH * f.ratio + padS) + 'px' : '';
}

(function () {
  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      document.querySelectorAll('.ds-snapshot, .gallery .snap').forEach(function (fr) { if (fr._fit) sizeFrame(fr); });
    }, 120);
  });
})();

document.querySelectorAll('.ds-photo[data-img], .ds-portrait[data-img]').forEach(function (slot) {
  var src = slot.getAttribute('data-img');
  var base = src.replace(/\.[a-z0-9]+$/i, '');
  var tries = [src].concat(['.jpg', '.png', '.jpeg', '.webp', '.JPG', '.PNG'].map(function (x) { return base + x; }).filter(function (x) { return x !== src; }));
  var img = new Image();
  img.alt = slot.getAttribute('data-alt') || '';
  img.onload = function () {
    slot.appendChild(img);
    slot.classList.add('has-photo');
    var placeholder = slot.querySelector('.ds-photo__label, :scope > svg');
    if (placeholder) placeholder.style.visibility = 'hidden';
    fitFrame(slot, img);
  };
  img.onerror = function () { tries.shift(); if (tries.length) img.src = tries[0]; };
  img.src = tries[0];
});

/* Designs page: tap a design to see it bigger */
(function () {
  var imgs = document.querySelectorAll('.wall .snap img');
  if (!imgs.length || !window.HTMLDialogElement) return;
  var box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML = '<button class="close" type="button" aria-label="Close">×</button><img alt="">';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  box.querySelector('.close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === big) box.close(); });
  imgs.forEach(function (im) {
    im.addEventListener('click', function () { big.src = im.src; big.alt = im.alt; box.showModal(); });
  });
})();

/* Home page: service flashcards flip on tap, click, Enter or Space */
document.querySelectorAll('.flip[role="button"]').forEach(function (card) {
  function flip() { var on = card.classList.toggle('is-flipped'); card.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  card.addEventListener('click', flip);
  card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
});

/* Designs page: fill the empty space beside a short last row with a note or doodle.
   Each .deco holds options; the first one whose data-min fits the free width is shown. */
(function () {
  var groups = document.querySelectorAll('.group');
  if (!groups.length) return;
  function place() {
    groups.forEach(function (g) {
      var decos = g.querySelectorAll('.deco'); if (!decos.length) return;
      var items = [].slice.call(g.querySelectorAll('.wall .snap')); if (!items.length) return;
      var lastTop = items[items.length - 1].offsetTop;
      var row = items.filter(function (i) { return Math.abs(i.offsetTop - lastTop) < 6; });
      var gr = g.getBoundingClientRect();
      var rects = row.map(function (i) { return i.getBoundingClientRect(); });
      var top = Math.min.apply(null, rects.map(function (r) { return r.top; })) - gr.top;
      var bottom = Math.max.apply(null, rects.map(function (r) { return r.bottom; })) - gr.top;
      var gapL = rects[0].left - gr.left - 20, gapR = gr.right - rects[rects.length - 1].right - 20;
      decos.forEach(function (d) {
        var right = d.classList.contains('deco--r'), w = right ? gapR : gapL;
        d.style.top = top + 'px'; d.style.height = (bottom - top) + 'px'; d.style.width = Math.max(w, 0) + 'px';
        d.style.left = right ? '' : '0'; d.style.right = right ? '0' : '';
        var picked = false;
        [].forEach.call(d.children, function (c) {
          var fits = !picked && w >= (+c.getAttribute('data-min') || 110);
          c.classList.toggle('is-shown', fits); if (fits) picked = true;
        });
      });
    });
  }
  var t; function later() { clearTimeout(t); t = setTimeout(place, 120); }
  window.addEventListener('resize', later);
  window.addEventListener('load', place);
  document.querySelectorAll('.wall img').forEach(function (im) { if (!im.complete) im.addEventListener('load', later); });
  document.querySelectorAll('.wall video').forEach(function (v) { v.addEventListener('loadedmetadata', later); });
  place();
})();

/* ---- 4. Scroll reveals and the rotating testimonials ---- */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('.ds-reveal:not(.is-in)');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); }
  else {
    var io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('is-in'); }); }, 4000);
  }
  document.querySelectorAll('[data-rotate]').forEach(function (rot) {
    var items = rot.querySelectorAll('.ds-rotator__item');
    var dots = rot.parentNode.querySelectorAll('[data-dots] button');
    var n = 0, timer;
    function show(k) { n = k; items.forEach(function (it, i) { it.classList.toggle('is-on', i === k); }); dots.forEach(function (d, i) { d.classList.toggle('is-on', i === k); }); }
    function start() { if (!reduce) timer = setInterval(function () { show((n + 1) % items.length); }, 7000); }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { clearInterval(timer); show(i); start(); }); });
    start();
  });
})();

/* ---- 5. Intake form: emails the answers to SITE_LINKS.formEmail through
   formsubmit.co, then offers the Calendly link to pick a time.
   The very first time it is used, formsubmit.co emails Anj an "Activate form"
   link; after she clicks it once, every answer arrives in her inbox. ---- */
function initIntake(root) {
  var form = root.querySelector('#intake-form');
  if (!form || form.dataset.ready) return;
  form.dataset.ready = '1';
  var done = root.querySelector('#intake-done');
  var err = root.querySelector('#intake-error');
  var btn = form.querySelector('[type="submit"]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.querySelector('[name="_honey"]').value) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    err.textContent = '';
    var data = {};
    new FormData(form).forEach(function (v, k) {
      if (k === '_honey') return;
      data[k] = data[k] ? data[k] + ', ' + v : v;
    });
    data._subject = 'New intake form: ' + (data['Name'] || 'website visitor');
    data._template = 'table';
    if (data['Email']) data._replyto = data['Email'];
    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Sending…';
    fetch('https://formsubmit.co/ajax/' + encodeURIComponent(SITE_LINKS.formEmail), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'failed'); }); })
      .then(function () {
        form.hidden = true;
        var later = root.querySelector('.later');
        if (later) later.hidden = true;
        done.classList.add('is-on');
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = label;
        err.innerHTML = 'Sorry, that didn’t go through. Please try again, or email me at <a href="mailto:' + SITE_LINKS.email + '">' + SITE_LINKS.email + '</a>.';
      });
  });
}
initIntake(document);

/* ---- 6. BOOK A CALL opens just the intake form, in a pop-up on the same page.
   The form itself lives in book.html; it is fetched once and reused. If it can't
   be loaded (for example when the file is opened without a web server), the
   button simply goes to book.html instead. ---- */
(function () {
  if (SITE_LINKS.booking !== 'book.html' || !window.HTMLDialogElement || !window.fetch) return;
  var onBookPage = /(^|\/)book\.html$/.test(location.pathname);
  var dialog = null, loading = null;

  function build() {
    if (loading) return loading;
    loading = fetch('book.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var col = doc.querySelector('.intake > div');
      if (!col) throw new Error('no form');
      dialog = document.createElement('dialog');
      dialog.className = 'intake-modal';
      dialog.setAttribute('aria-labelledby', 'intake-title');
      dialog.innerHTML =
        '<div class="ds-card ds-paper-grid">' +
          '<button class="close" type="button" aria-label="Close">×</button>' +
          '<h2 class="ds-card__title" id="intake-title">Book a call</h2>' +
          '<p class="sub">Tell me a little about you and your business. Once you send it, you can pick a time for our call.</p>' +
          col.innerHTML +
          '<p class="later">Prefer to skip the form? <a href="#" data-link="calendly">Pick a time on my calendar</a></p>' +
        '</div>';
      document.body.appendChild(dialog);
      fillLinks(dialog);
      initIntake(dialog);
      dialog.querySelector('.close').addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', function () { document.documentElement.classList.remove('modal-open'); });
      return dialog;
    });
    loading.catch(function () { loading = null; });
    return loading;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-link="booking"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (onBookPage) {
      var f = document.getElementById('intake-form');
      if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'start' }); f.querySelector('input').focus({ preventScroll: true }); }
      return;
    }
    build().then(function (d) {
      document.documentElement.classList.add('modal-open');
      d.showModal();
      var first = d.querySelector('#intake-form input');
      if (first) first.focus();
    }).catch(function () { location.href = a.getAttribute('href') || 'book.html'; });
  });

  /* load the form in the background so the pop-up opens instantly */
  if (!onBookPage) {
    var warm = function () { build().catch(function () {}); };
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
  }
})();
