/* ==========================================================
 * Переглядач фото та відео (lightbox), без залежностей.
 * Вигляд — кадр «Gallerey» з Figma (стилі в lightbox.css).
 *
 * На сторінках кейсів (body.case-page) працює сам: будь-яке фото чи відео
 * в <main> відкривається кліком, і всі вони гортаються в порядку на сторінці
 * (разом зі схованими слайдами слайдерів). Живі прототипи в <iframe> сюди
 * не потрапляють — вони клікаються як і раніше. Замість прототипу в галереї можна
 * показати статичну картинку: прихований елемент <span hidden data-lb-src="шлях">
 * на місці прототипу (однакові картинки показуються лише раз). Щоб виключити картинку,
 * дайте їй або обгортці атрибут data-lb-ignore.
 *
 * Деінде можна позначити елемент вручну атрибутом data-lb.
 *   <a href="big.jpg" data-lb="work"><img src="thumb.jpg" alt=""></a>
 *   <a href="clip.mp4" data-lb="work" data-poster="poster.jpg"><img src="poster.jpg" alt=""></a>
 *   <div data-lb="work" data-src="big.jpg" data-type="image">…</div>
 * Значення data-lb — назва групи: гортаються лише елементи однієї групи, у порядку на сторінці.
 * Клікабельні прототипи просто не позначайте data-lb (або дайте data-lb-ignore) —
 * вони працюють як звичайні посилання. Елементи з <iframe> всередині пропускаються автоматично.
 *
 * data-lb-download="імʼя-файлу.webp" — у переглядачі праворуч від масштабу з'являється іконка «Завантажити»
 * (лише там, де цей атрибут є: адоптам його не даємо).
 *
 * Керування: → та ↓ — далі, ← та ↑ — назад, Esc або клік по фону — закрити.
 * Подвійний клік по фото — приблизити в точці кліку, тягнути долонею; ще подвійний — віддалити.
 * Панель знизу «− 100% +» (або клавіші + / − / 0) наближає і віддаляє фото кроками;
 * клік по відсотках повертає 100%. Для відео панель схована.
 */
(function () {
  'use strict';
  var VIDEO_RE = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;
  var opts = { loop: false, selector: '[data-lb]', auto: '.case-page main img, .case-page main video, .case-page main [data-lb-src]' };
  var root, stage, frame, prevBtn, nextBtn, zoomOut, zoomIn, zoomVal, saveLink;
  var ZOOM_STEP = 1.5;                     // на скільки разів змінює масштаб одне натискання + / −
  var items = [], index = 0, media = null, opener = null, isOpen = false;
  var z = { s: 1, tx: 0, ty: 0 };          // стан зуму
  var drag = null, lastTap = { t: 0, x: 0, y: 0 }, swipe = null, suppressClick = false;
  var savedOverflow = '', pausedOnPage = [];

  var chevron = function (dir) {
    var d = dir === 'prev' ? 'M34 1 L2 36 L34 71' : 'M2 1 L34 36 L2 71';
    return '<svg viewBox="0 0 36 72" aria-hidden="true"><path d="' + d + '"/></svg>';
  };

  function build() {
    root = document.createElement('div');
    root.className = 'lb';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Перегляд медіа');
    root.innerHTML =
      '<div class="lb__stage"><div class="lb__frame"></div></div>' +
      '<button class="lb__arrow lb__arrow--prev" type="button" aria-label="Попереднє">' + chevron('prev') + '</button>' +
      '<button class="lb__arrow lb__arrow--next" type="button" aria-label="Наступне">' + chevron('next') + '</button>' +
      // Панель масштабу: − / відсотки / +
      '<div class="lb__zoom" role="group" aria-label="Масштаб">' +
        '<button class="lb__zoom-btn lb__zoom-out" type="button" aria-label="Зменшити"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12"/></svg></button>' +
        '<button class="lb__zoom-val" type="button" aria-label="Повернути 100%">100%</button>' +
        '<button class="lb__zoom-btn lb__zoom-in" type="button" aria-label="Збільшити"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2v12"/></svg></button>' +
      '</div>' +
      '<a class="lb__save" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v12M6.5 10.5 12 16l5.5-5.5M4 20.5h16"/></svg><span class="lb__tip" aria-hidden="true"></span></a>';
    document.body.appendChild(root);
    stage = root.querySelector('.lb__stage');
    frame = root.querySelector('.lb__frame');
    prevBtn = root.querySelector('.lb__arrow--prev');
    nextBtn = root.querySelector('.lb__arrow--next');
    zoomOut = root.querySelector('.lb__zoom-out');
    zoomIn  = root.querySelector('.lb__zoom-in');
    zoomVal = root.querySelector('.lb__zoom-val');
    saveLink = root.querySelector('.lb__save');
    zoomOut.addEventListener('click', function (e) { e.stopPropagation(); zoomBy(-1); });
    zoomIn.addEventListener('click', function (e) { e.stopPropagation(); zoomBy(1); });
    zoomVal.addEventListener('click', function (e) { e.stopPropagation(); resetZoom(true); });

    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); go(1); });
    stage.addEventListener('click', onStageClick);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('dblclick', onDbl);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', function () { if (isOpen) applyZoom(true); });
  }

  /* ---------- збір елементів ---------- */
  function describe(el) {
    // Статична картинка замість прототипу (видно лише в переглядачі)
    if (el.dataset.lbSrc) {
      if (el.closest('[data-lb-ignore], .lb')) return null;
      var box = el.closest('.velox-media, .velox-mob, figure') || el.parentNode;
      return { el: el, src: el.dataset.lbSrc, type: 'image', alt: el.dataset.lbAlt || '', poster: '', thumb: box, loop: false };
    }
    // Прев'ю карток проєктів («Наступний проєкт») у галерею не потрапляють
    if (el.closest('[data-lb-ignore], .case-socials, .portfolio-card, .lb') || el.querySelector('iframe') || el.dataset.type === 'prototype') return null;
    if (!el.hasAttribute('data-lb') && el.closest('a[href]')) return null;              // картинка-посилання веде своєю дорогою
    if (el.tagName === 'IMG' && el.complete && el.naturalWidth && el.naturalWidth < 80) return null; // іконки
    var inner = el.matches('img,video') ? el : el.querySelector('img,video');
    var own = el.hasAttribute('data-lb');
    var src = (own && (el.dataset.src || el.getAttribute('href'))) ||
      (inner && (inner.currentSrc || inner.getAttribute('src')));
    if (!src) return null;
    var type = (own && el.dataset.type) || ((VIDEO_RE.test(src) || (inner && inner.tagName === 'VIDEO')) ? 'video' : 'image');
    if (type !== 'image' && type !== 'video') return null;   // лише фото та відео
    var alt = el.dataset.alt || (inner && inner.getAttribute('alt')) || el.getAttribute('aria-label') || '';
    var poster = el.dataset.poster || (inner && inner.tagName === 'VIDEO' ? inner.getAttribute('poster') : inner && inner.getAttribute('src')) || '';
    // data-lb-crop="x y ширина висота" + data-lb-sheet="ширина висота" — показати лише шматок довгої картинки (у її пікселях)
    var crop = own && el.dataset.lbCrop && el.dataset.lbSheet
      ? el.dataset.lbCrop.trim().split(/\s+/).concat(el.dataset.lbSheet.trim().split(/\s+/)).map(Number) : null;
    return { el: el, src: src, type: type, alt: alt, poster: poster, thumb: inner || el, loop: !!(inner && inner.loop), crop: crop };
  }

  function groupOf(el) {
    if (el.hasAttribute('data-lb')) return el.getAttribute('data-lb') || '';
    return opts.auto && el.matches(opts.auto) ? '\u0000auto' : null;
  }
  function allSelector() { return opts.auto ? opts.selector + ', ' + opts.auto : opts.selector; }

  function collect(group) {
    var out = [], seen = {};
    document.querySelectorAll(allSelector()).forEach(function (el) {
      if (groupOf(el) !== group) return;
      var d = describe(el);
      if (!d) return;
      var abs = new URL(d.src, location.href).href.split('#')[0] + (d.crop ? '|' + d.crop.join(' ') : '');
      if (seen[abs]) return;                       // та сама картинка вдруге — пропускаємо
      seen[abs] = true;
      out.push(d);
    });
    // data-lb-order — порядок у галереї, коли він не збігається з порядком у HTML (презентація My Art)
    if (out.length && out.every(function (d) { return d.el.dataset.lbOrder; })) {
      out.sort(function (a, b) { return a.el.dataset.lbOrder - b.el.dataset.lbOrder; });
    }
    return out;
  }

  /* ---------- відкриття / закриття ---------- */
  function open(el, thumb) {
    var group = groupOf(el);
    if (group === null) return;
    items = collect(group);
    index = items.findIndex(function (i) { return i.el === el; });
    if (index < 0) {
      // Та сама картинка вже є в галереї раніше (напр. статичний знімок прототипу й той же слайд-фото) —
      // відкриваємо на ній, а анімацію ведемо від фото, по якому клікнули
      var d = describe(el);
      var abs = d && new URL(d.src, location.href).href.split('#')[0];
      index = abs ? items.findIndex(function (i) { return new URL(i.src, location.href).href.split('#')[0] === abs; }) : -1;
      if (index < 0) return;
      if (!thumb) thumb = d.thumb;
    }
    if (thumb) items[index].thumb = thumb;   // анімація появи — з того місця, по якому клікнули
    opener = el;
    isOpen = true;
    pausedOnPage = [];
    document.querySelectorAll('video').forEach(function (v) {
      if (!root.contains(v) && !v.paused) { v.pause(); pausedOnPage.push(v); }
    });
    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    root.hidden = false;
    root.classList.toggle('is-single', items.length < 2);
    void root.offsetWidth;
    root.classList.add('is-open');
    show(0, true);
    document.addEventListener('keydown', onKey, true);
    nextBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    document.removeEventListener('keydown', onKey, true);
    if (media && media.tagName === 'VIDEO') media.pause();
    var thumb = items[index] && items[index].thumb;
    if (z.s === 1 && thumb && inView(thumb)) flipTo(thumb.getBoundingClientRect());
    root.classList.remove('is-open');
    setTimeout(function () {
      root.hidden = true;
      frame.innerHTML = ''; media = null;
      frame.style.transform = ''; frame.style.opacity = '';
      frame.className = 'lb__frame';
      root.classList.remove('is-tall');
      resetZoom(false);
      document.documentElement.style.overflow = savedOverflow;
      if (opener && opener.focus) opener.focus({ preventScroll: true });
      pausedOnPage.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      pausedOnPage = [];
    }, 320);
  }

  function inView(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  }

  /* ---------- показ слайда ---------- */
  function show(dir, fromThumb) {
    var it = items[index];
    if (media && media.tagName === 'VIDEO') media.pause();
    resetZoom(false);
    frame.innerHTML = '';
    var m;
    if (it.type === 'video') {
      m = document.createElement('video');
      m.src = it.src; m.controls = true; m.playsInline = true; m.preload = 'auto'; m.loop = it.loop;
      if (it.poster && it.poster !== it.src) m.poster = it.poster;
      m.setAttribute('aria-label', it.alt);
    } else {
      m = document.createElement('img');
      if (it.crop) {
        // Шматок: порожня SVG задає розмір, а сама картинка лежить тлом — зум і перетягування працюють як завжди
        var c = it.crop;
        m.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + c[2] + '" height="' + c[3] + '"/>');
        m.style.backgroundImage = 'url("' + it.src + '")';
        m.style.backgroundRepeat = 'no-repeat';
        m.style.backgroundSize = (c[4] / c[2] * 100) + '% ' + (c[5] / c[3] * 100) + '%';
        m.style.backgroundPosition = (c[4] > c[2] ? c[0] / (c[4] - c[2]) * 100 : 0) + '% ' + (c[5] > c[3] ? c[1] / (c[5] - c[3]) * 100 : 0) + '%';
      } else {
        m.src = it.src;
      }
      m.alt = it.alt; m.draggable = false; m.decoding = 'async';
    }
    m.className = 'lb__media';
    frame.appendChild(m);
    media = m;
    // data-lb-plain — у файлі вже є прозорі поля й своя тінь, тож тінь переглядача не потрібна
    root.classList.toggle('is-plain', it.el.dataset.lbPlain !== undefined);
    root.classList.toggle('is-video', it.type === 'video');   // для відео панель масштабу ховаємо
    updateZoomBar();
    updateSave(it);
    updateArrows();
    preload();
    // Сторінка може показати свій підпис до слайда (gallery.js)
    document.dispatchEvent(new CustomEvent('lbshow', { detail: { el: it.el, root: root } }));

    var ready = it.type === 'video'
      ? new Promise(function (r) { if (m.readyState >= 1) r(); else { m.addEventListener('loadedmetadata', r, { once: true }); m.addEventListener('error', r, { once: true }); } })
      : (m.decode ? m.decode().catch(function () {}) : Promise.resolve());
    var timeout = new Promise(function (r) { setTimeout(r, 600); });

    frame.className = 'lb__frame';
    frame.style.opacity = '0';
    root.classList.remove('is-tall');
    stage.scrollTop = 0;
    Promise.race([ready, timeout]).then(function () {
      if (media !== m) return;
      // Довгий макет (мобільна сторінка цілком): не стискаємо до висоти екрана в тонку смужку,
      // а показуємо в нормальну ширину — його гортають коліщатком, пальцем або клавішами ↑ ↓
      if (m.tagName === 'IMG' && m.naturalWidth && m.naturalHeight / m.naturalWidth > 2.2) root.classList.add('is-tall');
      if (fromThumb && inView(it.thumb)) {
        flipFrom(it.thumb.getBoundingClientRect());
      } else {
        frame.style.opacity = '';
        frame.style.setProperty('--lb-dx', (dir * 60) + 'px');
        frame.classList.add('is-enter');
        void frame.offsetWidth;
        frame.classList.add('is-anim');
        frame.classList.remove('is-enter');
      }
      if (it.type === 'video') {
        var p = m.play();
        if (p && p.catch) p.catch(function () { m.muted = true; m.play().catch(function () {}); });
      }
    });
  }

  // Анімація появи з мініатюри (FLIP)
  function flipFrom(r) {
    frame.classList.remove('is-anim');
    frame.style.opacity = '';
    var f = frame.getBoundingClientRect();
    if (!f.width) return;
    var s = Math.min(r.width / f.width, r.height / f.height);
    var dx = (r.left + r.width / 2) - (f.left + f.width / 2);
    var dy = (r.top + r.height / 2) - (f.top + f.height / 2);
    frame.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
    frame.style.opacity = '.4';
    void frame.offsetWidth;
    frame.classList.add('is-anim');
    frame.style.transform = '';
    frame.style.opacity = '';
  }
  function flipTo(r) {
    var f = frame.getBoundingClientRect();
    if (!f.width) return;
    var s = Math.min(r.width / f.width, r.height / f.height);
    var dx = (r.left + r.width / 2) - (f.left + f.width / 2);
    var dy = (r.top + r.height / 2) - (f.top + f.height / 2);
    frame.classList.add('is-anim');
    frame.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
    frame.style.opacity = '0';
  }

  function go(step) {
    if (!isOpen || items.length < 2) return;
    var n = index + step;
    if (n < 0 || n >= items.length) {
      if (!opts.loop) return;
      n = (n + items.length) % items.length;
    }
    index = n;
    show(step, false);
  }

  // Іконка «Завантажити»: підпис — мовою сайту
  function updateSave(it) {
    var name = it.el.dataset.lbDownload;
    saveLink.hidden = !name;
    root.classList.toggle('has-save', !!name);
    if (!name) return;
    var label = window.SiteI18n ? window.SiteI18n.t('lb.download') : 'Download';
    saveLink.href = it.src;
    saveLink.download = name;
    saveLink.setAttribute('aria-label', label);
    saveLink.querySelector('.lb__tip').textContent = label;
  }

  function updateArrows() {
    prevBtn.disabled = !opts.loop && index === 0;
    nextBtn.disabled = !opts.loop && index === items.length - 1;
  }

  function preload() {
    [index - 1, index + 1].forEach(function (i) {
      var it = items[i];
      if (it && it.type === 'image') { var im = new Image(); im.src = it.src; }
    });
  }

  /* ---------- зум і перетягування ---------- */
  function canZoom() { return media && media.tagName === 'IMG'; }

  function bounds() {
    var w = media.offsetWidth * z.s, h = media.offsetHeight * z.s;
    return { x: Math.max(0, (w - innerWidth) / 2), y: Math.max(0, (h - innerHeight) / 2) };
  }
  function clamp() {
    var b = bounds();
    z.tx = Math.max(-b.x, Math.min(b.x, z.tx));
    z.ty = Math.max(-b.y, Math.min(b.y, z.ty));
  }
  function applyZoom(doClamp) {
    if (!media) return;
    if (doClamp) clamp();
    media.style.transform = z.s === 1 ? '' : 'translate(' + z.tx + 'px,' + z.ty + 'px) scale(' + z.s + ')';
    root.classList.toggle('is-zoomed', z.s > 1);
    updateZoomBar();
  }

  // Найбільше наближення: щонайменше ×4, або до справжнього розміру великої картинки
  function maxScale() {
    if (!canZoom() || !media.offsetWidth) return 4;
    return Math.max(4, media.naturalWidth / media.offsetWidth);
  }

  function updateZoomBar() {
    if (!zoomVal) return;
    zoomVal.textContent = Math.round(z.s * 100) + '%';
    zoomOut.disabled = !canZoom() || z.s <= 1;
    zoomIn.disabled = !canZoom() || z.s >= maxScale() - 0.01;
    zoomVal.disabled = !canZoom() || z.s === 1;
  }

  // Крок масштабу відносно центру екрана: видима ділянка лишається на місці
  function zoomBy(dir) {
    if (!canZoom()) return;
    var ns = dir > 0 ? Math.min(maxScale(), z.s * ZOOM_STEP) : z.s / ZOOM_STEP;
    if (ns < 1.05) { resetZoom(true); return; }
    z.tx *= ns / z.s; z.ty *= ns / z.s; z.s = ns;
    frame.classList.remove('is-anim');
    applyZoom(true);
  }
  function resetZoom(animate) {
    z.s = 1; z.tx = 0; z.ty = 0;
    if (media && !animate) media.style.transition = 'none';
    applyZoom(false);
    if (media && !animate) { void media.offsetWidth; media.style.transition = ''; }
  }

  function toggleZoom(x, y) {
    if (!canZoom()) return;
    if (z.s > 1) { resetZoom(true); return; }
    var r = media.getBoundingClientRect();
    var nat = media.naturalWidth / r.width || 1;
    var s = Math.min(4, Math.max(2.2, nat));
    var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    z.s = s; z.tx = dx * (1 - s); z.ty = dy * (1 - s);
    frame.classList.remove('is-anim');
    applyZoom(true);
  }

  function onDbl(e) {
    if (!canZoom() || (e.target !== media && z.s === 1)) return;
    if (lastPointerType === 'touch') return;   // на сенсорі — власна обробка подвійного тапу
    e.preventDefault();
    toggleZoom(e.clientX, e.clientY);
  }

  var lastPointerType = 'mouse';
  function onDown(e) {
    lastPointerType = e.pointerType;
    suppressClick = false;
    if (e.target.closest('.lb__arrow')) return;
    if (z.s > 1 && e.target === media) {
      e.preventDefault();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: z.tx, ty: z.ty, moved: false };
      media.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
    } else if (z.s === 1 && e.pointerType !== 'mouse') {
      swipe = { x: e.clientX, y: e.clientY, t: Date.now() };
    }
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    z.tx = drag.tx + dx; z.ty = drag.ty + dy;
    applyZoom(true);
  }
  function onUp(e) {
    if (drag && e.pointerId === drag.id) {
      if (drag.moved) suppressClick = true;
      drag = null;
      root.classList.remove('is-dragging');
    }
    if (e.pointerType === 'touch' && e.type === 'pointerup') {
      // свайп
      if (swipe) {
        var sx = e.clientX - swipe.x, sy = e.clientY - swipe.y;
        var s = swipe; swipe = null;
        if (Math.abs(sx) > 50 && Math.abs(sx) > Math.abs(sy) * 1.3 && Date.now() - s.t < 600) {
          suppressClick = true; go(sx < 0 ? 1 : -1); return;
        }
      }
      // подвійний тап
      var now = Date.now();
      if (e.target === media && now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        suppressClick = true; lastTap.t = 0;
        toggleZoom(e.clientX, e.clientY);
      } else {
        lastTap = { t: now, x: e.clientX, y: e.clientY };
      }
    }
  }
  function onWheel(e) {
    if (z.s === 1 && root.classList.contains('is-tall')) return;   // довгий макет гортається сам
    if (z.s > 1) {
      e.preventDefault();
      root.classList.add('is-dragging');
      z.tx -= e.deltaX; z.ty -= e.deltaY;
      applyZoom(true);
      clearTimeout(onWheel.t);
      onWheel.t = setTimeout(function () { root.classList.remove('is-dragging'); }, 120);
    } else {
      e.preventDefault();
    }
  }

  function onStageClick(e) {
    if (suppressClick) { suppressClick = false; return; }
    if (z.s === 1 && (e.target === stage || e.target === frame)) close();   // клік по фону закриває
  }

  /* ---------- клавіатура ---------- */
  function onKey(e) {
    if (!isOpen) return;
    switch (e.key) {
      case 'ArrowDown': case 'ArrowUp':
        e.preventDefault(); e.stopPropagation();
        // У довгому макеті ↑ ↓ гортають його, в інших — перемикають фото
        if (z.s === 1 && root.classList.contains('is-tall')) stage.scrollBy({ top: e.key === 'ArrowDown' ? 160 : -160, behavior: 'smooth' });
        else go(e.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'ArrowRight': e.preventDefault(); e.stopPropagation(); go(1); break;
      case 'ArrowLeft': e.preventDefault(); e.stopPropagation(); go(-1); break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(); break;
      case '+': case '=': e.preventDefault(); zoomBy(1); break;
      case '-': case '_': e.preventDefault(); zoomBy(-1); break;
      case '0': e.preventDefault(); resetZoom(true); break;
      case ' ': case 'Spacebar': // пробіл керує відео в переглядачі, а не на сторінці
        if (document.activeElement === media) return;
        e.preventDefault(); e.stopPropagation();
        if (media && media.tagName === 'VIDEO') { if (media.paused) media.play().catch(function () {}); else media.pause(); }
        break;
      case 'Tab': // фокус лишається в переглядачі
        var f = [prevBtn, nextBtn, zoomOut, zoomVal, zoomIn, saveLink].filter(function (b) { return !b.disabled && b.offsetParent; });
        if (media && media.tagName === 'VIDEO') f.push(media);
        if (!f.length) { e.preventDefault(); return; }
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        break;
    }
  }

  /* ---------- запуск ---------- */
  function onDocClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // data-lb-open="шлях" — клік відкриває галерею одразу на картинці з таким data-lb-src
    // (напр. телефон із довгим макетом → цілий макет у переглядачі; далі гортаються решта фото)
    var link = e.target.closest('[data-lb-open]');
    if (link && !(root && root.contains(link)) && link.getAttribute('data-lb-open')) {
      var src = link.getAttribute('data-lb-open');
      var target = Array.prototype.find.call(document.querySelectorAll('[data-lb-src]'), function (s) { return s.dataset.lbSrc === src; });
      if (target && describe(target)) { e.preventDefault(); open(target, link); return; }
    }
    var el = e.target.closest(allSelector());
    if (!el || (root && root.contains(el)) || !describe(el)) return;
    e.preventDefault();
    open(el);
  }

  function init(o) {
    if (o) for (var k in o) opts[k] = o[k];
    if (!root) build();
    document.addEventListener('click', onDocClick);
  }

  window.EchoLightbox = { init: init, open: open, close: close, next: function () { go(1); }, prev: function () { go(-1); } };
  if (!document.currentScript || document.currentScript.dataset.manual === undefined) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
    else init();
  }
})();
